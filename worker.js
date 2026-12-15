/**
 * PDF Studio — Cloudflare Workers Full-Stack Edge Entry Point
 * Serves static assets from ./dist via env.ASSETS and executes all /api/* routes
 * (PDF encryption/unlock, PKCS#7 digital signature verification, XML/DOCX integrity,
 * OCR, and Gemini signature comparison) natively on Cloudflare Workers with nodejs_compat.
 */
import crypto from "node:crypto";
import forge from "node-forge";
import { PDFDocument as CantooPDFDocument } from "@cantoo/pdf-lib";
import { GoogleGenAI, Type } from "@google/genai";

const MAX_FILE_BYTES = 15 * 1024 * 1024;

const KNOWN_TRUSTED_CAS = [
  "emudhra", "safescrypt", "sify", "capricorn", "nic", "national informatics",
  "cdac", "c-dac", "nsdl", "verasys", "pantasign", "idrbt", "cca india",
  "controller of certifying", "digicert", "globalsign", "entrust", "sectigo",
  "adobe", "docusign", "verisign", "quovadis", "swisssign",
  "mudhra", "vsign", "xtra", "care4sign", "prodigisign"
];

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

function getGeminiClient(env) {
  const apiKey = env?.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build"
      }
    }
  });
}

function formatDnAttributes(attrs = []) {
  const map = {};
  const parts = [];
  for (const a of attrs) {
    const key = a.shortName || a.name || a.type;
    if (key && a.value) {
      map[key] = String(a.value);
      parts.push(`${key}=${a.value}`);
    }
  }
  return { map, summary: parts.join(", ") || "Unknown" };
}

function verifyPdfCryptography(buffer) {
  const sha256Doc = crypto.createHash("sha256").update(buffer).digest("hex");
  const sha512Doc = crypto.createHash("sha512").update(buffer).digest("hex");
  const latin1 = buffer.toString("latin1");

  const signatures = [];
  const byteRangeRegex = /\/ByteRange\s*\[\s*(\d+)\s+(\d+)\s+(\d+)\s+(\d+)\s*\]/g;
  let match;
  let sigIndex = 0;

  while ((match = byteRangeRegex.exec(latin1)) !== null) {
    sigIndex += 1;
    const a = parseInt(match[1], 10);
    const b = parseInt(match[2], 10);
    const c = parseInt(match[3], 10);
    const d = parseInt(match[4], 10);

    const coversFullFile = (a === 0) && (c + d === buffer.length);
    const validBounds = a >= 0 && b > 0 && c > a + b && (c + d) <= buffer.length;

    const entry = {
      index: sigIndex,
      byte_range: [a, b, c, d],
      covers_full_document: coversFullFile,
      is_intact: false,
      is_valid_crypto: false,
      trusted_ca_match: false,
      signer_common_name: "Unknown",
      signer_email: null,
      signer_organization: null,
      issuer_ca: "Unknown",
      serial_number: null,
      valid_from: null,
      valid_to: null,
      cert_expired_now: null,
      signing_time: null,
      digest_algorithm: null,
      revocation_note: "Offline check — CRL/OCSP live revocation lookup requires CA network endpoint",
      status: "PARSE_FAILED"
    };

    if (!validBounds) {
      entry.status = "INVALID_BYTE_RANGE";
      signatures.push(entry);
      continue;
    }

    try {
      const gapStr = latin1.slice(a + b, c);
      const hexMatch = gapStr.match(/<([0-9a-fA-F\s]+)>/);
      if (!hexMatch) {
        entry.status = "MISSING_CONTENTS_HEX";
        signatures.push(entry);
        continue;
      }

      const rawHex = hexMatch[1].replace(/\s+/g, "");
      const derBytes = Buffer.from(rawHex, "hex");
      const asn1 = forge.asn1.fromDer(forge.util.createBuffer(derBytes.toString("binary")), { strict: false });
      const p7 = forge.pkcs7.messageFromAsn1(asn1);

      const signedSlice1 = buffer.subarray(a, a + b);
      const signedSlice2 = buffer.subarray(c, c + d);
      const computedSha256 = crypto.createHash("sha256").update(signedSlice1).update(signedSlice2).digest("hex");
      const computedSha1 = crypto.createHash("sha1").update(signedSlice1).update(signedSlice2).digest("hex");
      const computedSha384 = crypto.createHash("sha384").update(signedSlice1).update(signedSlice2).digest("hex");
      const computedSha512 = crypto.createHash("sha512").update(signedSlice1).update(signedSlice2).digest("hex");

      const certs = Array.isArray(p7.certificates) ? p7.certificates : [];
      if (certs.length > 0) {
        const leaf = certs[0];
        const subj = formatDnAttributes(leaf.subject?.attributes);
        const iss = formatDnAttributes(leaf.issuer?.attributes);

        entry.signer_common_name = subj.map.CN || subj.summary;
        entry.signer_email = subj.map.E || subj.map.emailAddress || null;
        entry.signer_organization = subj.map.O || subj.map.OU || null;
        entry.issuer_ca = iss.map.CN || iss.map.O || iss.summary;
        entry.serial_number = leaf.serialNumber || null;
        entry.valid_from = leaf.validity?.notBefore ? leaf.validity.notBefore.toISOString() : null;
        entry.valid_to = leaf.validity?.notAfter ? leaf.validity.notAfter.toISOString() : null;
        if (leaf.validity?.notAfter) {
          entry.cert_expired_now = leaf.validity.notAfter.getTime() < Date.now();
        }
        const issuerLower = (iss.summary || "").toLowerCase();
        entry.trusted_ca_match = KNOWN_TRUSTED_CAS.some((ca) => issuerLower.includes(ca));
        entry.cert_chain_length = certs.length;
      }

      const authAttrs = p7.rawCapture?.authenticatedAttributes || [];
      let embeddedDigestHex = null;
      let signingTimeVal = null;

      for (const attr of authAttrs) {
        if (!attr?.value || !Array.isArray(attr.value) || attr.value.length < 2) continue;
        try {
          const oid = forge.asn1.derToOid(attr.value[0].value);
          if (oid === "1.2.840.113549.1.9.4") {
            const setVal = attr.value[1]?.value?.[0]?.value;
            if (typeof setVal === "string") embeddedDigestHex = Buffer.from(setVal, "binary").toString("hex");
          }
          if (oid === "1.2.840.113549.1.9.5") {
            const tNode = attr.value[1]?.value?.[0];
            if (tNode?.value) {
              if (tNode.type === forge.asn1.Type.UTCTIME) signingTimeVal = forge.asn1.utcTimeToDate(tNode.value).toISOString();
              else if (tNode.type === forge.asn1.Type.GENERALIZEDTIME) signingTimeVal = forge.asn1.generalizedTimeToDate(tNode.value).toISOString();
            }
          }
        } catch {}
      }

      if (!signingTimeVal) {
        const nearby = latin1.slice(Math.max(0, match.index - 400), Math.min(latin1.length, match.index + 800));
        const pdfDate = nearby.match(/\/M\s*\(D:(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/);
        if (pdfDate) signingTimeVal = `${pdfDate[1]}-${pdfDate[2]}-${pdfDate[3]}T${pdfDate[4]}:${pdfDate[5]}:${pdfDate[6]}Z`;
      }

      entry.signing_time = signingTimeVal;

      if (embeddedDigestHex) {
        if (embeddedDigestHex === computedSha256) {
          entry.is_intact = true; entry.is_valid_crypto = true; entry.digest_algorithm = "SHA-256";
        } else if (embeddedDigestHex === computedSha1) {
          entry.is_intact = true; entry.is_valid_crypto = true; entry.digest_algorithm = "SHA-1";
        } else if (embeddedDigestHex === computedSha384) {
          entry.is_intact = true; entry.is_valid_crypto = true; entry.digest_algorithm = "SHA-384";
        } else if (embeddedDigestHex === computedSha512) {
          entry.is_intact = true; entry.is_valid_crypto = true; entry.digest_algorithm = "SHA-512";
        } else {
          entry.digest_algorithm = "MISMATCH";
        }
      } else {
        entry.digest_algorithm = "UNAVAILABLE";
      }

      if (entry.is_intact && entry.trusted_ca_match && coversFullFile) entry.status = "VALID_AND_TRUSTED";
      else if (entry.is_intact && coversFullFile) entry.status = "INTACT_UNVERIFIED_ROOT";
      else if (entry.is_intact && !coversFullFile) entry.status = "INCREMENTAL_UPDATE_DETECTED";
      else entry.status = "TAMPERED_OR_INVALID";
    } catch (err) {
      entry.status = "CRYPTO_PARSE_ERROR";
      entry.error = err instanceof Error ? err.message : "Unable to decode PKCS#7 payload";
    }

    signatures.push(entry);
  }

  const hasVisualStamp = latin1.includes("DIGITALLY STAMPED:") || latin1.includes("PDF STUDIO VERIFIED");

  if (signatures.length === 0) {
    return {
      has_cryptographic_signature: false,
      signature_count: 0,
      has_visual_stamp: hasVisualStamp,
      is_intact: false,
      is_valid_crypto: false,
      trusted_ca: false,
      signer_common_name: null,
      issuer_ca: null,
      signing_time: null,
      sha256: sha256Doc,
      sha512: sha512Doc,
      signatures: [],
      audit_trail: [
        { step: 1, action: "Document hashed (SHA-256)", detail: sha256Doc.slice(0, 24) + "...", timestamp: new Date().toISOString() },
        { step: 2, action: "PKCS#7 / ByteRange scan", detail: hasVisualStamp ? "Visual stamp detected; no embedded PKCS#7 certificate found" : "No embedded cryptographic digital signature found", timestamp: new Date().toISOString() }
      ],
      status: hasVisualStamp ? "VISUAL_STAMP_ONLY" : "NO_DIGITAL_SIGNATURE_FOUND"
    };
  }

  const primary = signatures[signatures.length - 1];
  const allIntact = signatures.every((s) => s.is_intact);
  const anyTrusted = signatures.some((s) => s.trusted_ca_match);

  return {
    has_cryptographic_signature: true,
    signature_count: signatures.length,
    has_visual_stamp: hasVisualStamp,
    is_intact: allIntact,
    is_valid_crypto: allIntact,
    trusted_ca: anyTrusted,
    signer_common_name: primary.signer_common_name,
    signer_email: primary.signer_email,
    signer_organization: primary.signer_organization,
    issuer_ca: primary.issuer_ca,
    signing_time: primary.signing_time,
    sha256: sha256Doc,
    sha512: sha512Doc,
    signatures,
    audit_trail: [
      { step: 1, action: "Document SHA-256 computed", detail: sha256Doc.slice(0, 32) + "...", timestamp: new Date().toISOString() },
      ...signatures.map((s, idx) => ({
        step: idx + 2,
        action: `Signature #${s.index} — ${s.signer_common_name}`,
        detail: `${s.status} · Issuer: ${s.issuer_ca} · Digest: ${s.digest_algorithm || "N/A"}`,
        timestamp: s.signing_time || "Timestamp not embedded"
      }))
    ],
    status: allIntact ? (anyTrusted ? "VALID_AND_TRUSTED" : "INTACT_UNTRUSTED_ROOT") : "TAMPERED_OR_INVALID"
  };
}

function extractCertificateDetailsFree(buffer, clientExtractedText = "") {
  let fullText = String(clientExtractedText || "").trim();
  if (!fullText) {
    const raw = buffer.toString("latin1");
    const chunks = raw.match(/\(([^()\\]{3,160})\)/g) || [];
    fullText = chunks.map((s) => s.slice(1, -1)).join(" ");
  }
  const clean = fullText.replace(/\r/g, "\n");
  const certNo = clean.match(/(?:Certificate\s*(?:No|Number|ID)|Application\s*(?:No|Number|ID)|Reg\.?\s*(?:No|Number)|Cert\.?\s*No)[:\s\-#]*([A-Z0-9][A-Z0-9\-\/]{3,40})/i);
  const certType = clean.match(/(Income\s+Certificate|Community\s+Certificate|Caste\s+Certificate|Birth\s+Certificate|Death\s+Certificate|Nativity\s+Certificate|Domicile\s+Certificate|Residence\s+Certificate|Degree\s+Certificate|Provisional\s+Certificate|Transfer\s+Certificate|Bonafide\s+Certificate|Marriage\s+Certificate)/i);
  const holder = clean.match(/(?:Name\s*of\s*(?:the\s*)?(?:Applicant|Candidate|Student|Holder)|This\s+is\s+to\s+certify\s+that|Certified\s+that|Applicant\s*Name)[:\s\-]*([A-Za-z][A-Za-z\s\.]{2,60})/i);
  const parent = clean.match(/(?:Father(?:'s)?\s*Name|Mother(?:'s)?\s*Name|Parent\/Spouse\s*Name|S\/O|D\/O|W\/O)[:\s\-]*([A-Za-z][A-Za-z\s\.]{2,60})/i);
  const authority = clean.match(/(?:Issuing\s*Authority|Department\s*of|Government\s*of\s+[A-Za-z\s]+|Tahsildar|Revenue\s*Department|University\s*of\s+[A-Za-z\s]+|Municipal\s*Corporation)[:\s\-]*([A-Za-z0-9\s,\.&]{0,80})/i);
  const issueDate = clean.match(/(?:Date\s*of\s*Issue|Issued\s*On|Issue\s*Date|Date)[:\s\-]*(\d{2}[\-\/\.]\d{2}[\-\/\.]\d{4}|\d{4}-\d{2}-\d{2})/i);
  const validTill = clean.match(/(?:Valid\s*(?:Till|Upto|Up\s*to|Until)|Expiry\s*Date|Expires\s*On)[:\s\-]*(\d{2}[\-\/\.]\d{2}[\-\/\.]\d{4}|\d{4}-\d{2}-\d{2})/i);
  const verifyUrl = clean.match(/(https?:\/\/[^\s"'<>()]+)/i);
  const signedBy = clean.match(/(?:Digitally\s*signed\s*by|Signed\s*by)[:\s\-]*([A-Za-z0-9\s\.\-_]{2,80})/i);

  let validityStatus = "PERMANENT_OR_NOT_SPECIFIED";
  let isExpired = false;
  const validTillStr = validTill ? validTill[1].trim() : null;
  if (validTillStr) {
    let parsedDate = null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(validTillStr)) {
      parsedDate = new Date(validTillStr + "T23:59:59Z");
    } else {
      const parts = validTillStr.split(/[\-\/\.]/).map(Number);
      if (parts.length === 3 && parts[2] > 1900) parsedDate = new Date(parts[2], parts[1] - 1, parts[0], 23, 59, 59);
    }
    if (parsedDate && !Number.isNaN(parsedDate.getTime())) {
      isExpired = parsedDate.getTime() < Date.now();
      validityStatus = isExpired ? "EXPIRED" : "ACTIVE";
    }
  }

  return {
    certificate_number: certNo ? certNo[1].trim() : "Not detected",
    certificate_type: certType ? certType[1].trim() : "General Document / e-Certificate",
    holder_name: holder ? holder[1].trim().split("\n")[0].trim() : "Not detected",
    parent_or_spouse_name: parent ? parent[1].trim().split("\n")[0].trim() : "N/A",
    issuing_authority: authority ? authority[0].trim().split("\n")[0].trim() : "Not detected",
    issue_date: issueDate ? issueDate[1].trim() : "N/A",
    valid_till: validTillStr || "N/A",
    is_expired: isExpired,
    validity_status: validityStatus,
    visible_signer_text: signedBy ? signedBy[1].trim().split("\n")[0].trim() : null,
    verification_url: verifyUrl ? verifyUrl[1].trim() : null,
    word_count: clean ? clean.split(/\s+/).filter(Boolean).length : 0,
    raw_text_preview: clean.slice(0, 500).trim()
  };
}

async function readUploadedFile(formData, fieldName) {
  const file = formData.get(fieldName);
  if (!file || typeof file === "string") return null;
  if (file.size > MAX_FILE_BYTES) {
    throw Object.assign(new Error("File exceeds the 15 MB upload limit."), { status: 413 });
  }
  const ab = await file.arrayBuffer();
  return {
    originalname: file.name || "document",
    mimetype: file.type || "application/octet-stream",
    size: file.size,
    buffer: Buffer.from(ab)
  };
}

const workerPresenceSessions = new Map();
let workerPresencePeakDate = new Date().toISOString().slice(0, 10);
let workerPresencePeakToday = 0;
const WORKER_PRESENCE_TTL_MS = 35_000;

function sanitizeWorkerSid(raw) {
  if (typeof raw !== "string") return "";
  return raw.trim().replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 64);
}

function updateWorkerPresence(sid, mode = "touch") {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== workerPresencePeakDate) {
    workerPresencePeakDate = today;
    workerPresencePeakToday = 0;
  }
  const now = Date.now();
  for (const [id, lastSeen] of workerPresenceSessions.entries()) {
    if (now - lastSeen > WORKER_PRESENCE_TTL_MS) {
      workerPresenceSessions.delete(id);
    }
  }
  if (sid) {
    if (mode === "leave") {
      workerPresenceSessions.delete(sid);
    } else {
      workerPresenceSessions.set(sid, now);
    }
  }
  if (workerPresenceSessions.size > workerPresencePeakToday) {
    workerPresencePeakToday = workerPresenceSessions.size;
  }
  return {
    online: workerPresenceSessions.size,
    peak: workerPresencePeakToday,
    ts: now,
  };
}

async function handleApi(request, env, pathname) {
  const url = new URL(request.url);

  if (pathname === "/api/health" && request.method === "GET") {
    return jsonResponse({ ok: true, ...updateWorkerPresence("", "read") });
  }

  if (pathname === "/api/presence/stream" && request.method === "GET") {
    const sid = sanitizeWorkerSid(url.searchParams.get("sid") || "") || crypto.randomUUID();
    const snapshot = updateWorkerPresence(sid, "touch");
    const payload = `retry: 4000\nevent: presence\ndata: ${JSON.stringify(snapshot)}\n\n`;
    return new Response(payload, {
      status: 200,
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-transform",
      },
    });
  }

  if (pathname === "/api/presence/ping" && (request.method === "GET" || request.method === "POST")) {
    let sid = sanitizeWorkerSid(url.searchParams.get("sid") || "");
    if (!sid && request.method === "POST") {
      try {
        const body = await request.json();
        sid = sanitizeWorkerSid(String(body?.sid || ""));
      } catch {}
    }
    if (!sid) sid = crypto.randomUUID();
    return jsonResponse(updateWorkerPresence(sid, "touch"));
  }

  if (pathname === "/api/presence/leave" && request.method === "POST") {
    let sid = sanitizeWorkerSid(url.searchParams.get("sid") || "");
    if (!sid) {
      try {
        const body = await request.json();
        sid = sanitizeWorkerSid(String(body?.sid || ""));
      } catch {}
    }
    if (sid) updateWorkerPresence(sid, "leave");
    return new Response(null, { status: 204 });
  }

  if (request.method !== "POST") {
    return jsonResponse({ error: "Method not allowed" }, 405);
  }

  try {
    const formData = await request.formData();

    if (pathname === "/api/verify-certificate") {
      const file = await readUploadedFile(formData, "file");
      if (!file) return jsonResponse({ error: "Please upload a PDF or image file to verify." }, 400);

      const allowedMimes = ["application/pdf", "image/png", "image/jpeg", "image/webp"];
      const mimeType = file.mimetype || "application/pdf";
      if (!allowedMimes.includes(mimeType)) {
        return jsonResponse({ error: "Unsupported file format. Please upload a PDF, PNG, JPG, or WebP file." }, 400);
      }

      const mode = String(formData.get("mode") || "hybrid").toLowerCase();
      const extractedText = String(formData.get("extractedText") || "").slice(0, 60000);
      const metadataNotes = String(formData.get("metadata") || "").slice(0, 2000);
      const isPdf = mimeType === "application/pdf";

      const cryptoResult = isPdf
        ? verifyPdfCryptography(file.buffer)
        : {
            has_cryptographic_signature: false,
            signature_count: 0,
            is_intact: false,
            trusted_ca: false,
            sha256: crypto.createHash("sha256").update(file.buffer).digest("hex"),
            sha512: crypto.createHash("sha512").update(file.buffer).digest("hex"),
            signatures: [],
            audit_trail: [{ step: 1, action: "Image SHA-256 computed", detail: "Image files do not embed PDF PKCS#7 signatures.", timestamp: new Date().toISOString() }],
            status: "IMAGE_DOCUMENT_NO_PKCS7"
          };

      const freeDetails = extractCertificateDetailsFree(file.buffer, extractedText);

      if (mode === "offline") {
        const overallStatus = freeDetails.is_expired
          ? "EXPIRED"
          : cryptoResult.status === "VALID_AND_TRUSTED"
            ? "VALID_FORMAT"
            : cryptoResult.status === "TAMPERED_OR_INVALID"
              ? "SUSPICIOUS"
              : "NEEDS_MANUAL_CHECK";

        return jsonResponse({
          mode: "offline",
          filename: file.originalname,
          file_size: file.size,
          verified_at: new Date().toISOString(),
          cryptographic_verification: cryptoResult,
          offline_certificate_details: freeDetails,
          ai_certificate_analysis: {
            verification_status: overallStatus,
            certificate_details: {
              certificate_number: freeDetails.certificate_number,
              certificate_type: freeDetails.certificate_type,
              holder_name: freeDetails.holder_name,
              issuing_authority: freeDetails.issuing_authority,
              issue_date: freeDetails.issue_date,
              valid_till: freeDetails.valid_till
            },
            validity_status: {
              is_expired: freeDetails.is_expired,
              remarks: freeDetails.validity_status === "EXPIRED"
                ? `Certificate expired on ${freeDetails.valid_till}.`
                : freeDetails.validity_status === "ACTIVE"
                  ? `Certificate is active until ${freeDetails.valid_till}.`
                  : "No expiry date detected (permanent or not specified)."
            },
            signature_analysis: {
              digital_signature_present: cryptoResult.has_cryptographic_signature || Boolean(freeDetails.visible_signer_text),
              signer_name: cryptoResult.signer_common_name || freeDetails.visible_signer_text || "Not detected",
              signing_timestamp: cryptoResult.signing_time || "Not detected",
              trust_note: cryptoResult.has_cryptographic_signature
                ? (cryptoResult.trusted_ca ? "Signed by a recognized CA; confirm revocation via CA portal." : "Cryptographic signature intact; issuer CA root requires manual verification.")
                : "No embedded cryptographic DSC found; verify certificate ID on issuing portal."
            },
            tamper_check: {
              anomalies_detected: cryptoResult.status === "TAMPERED_OR_INVALID",
              notes: cryptoResult.status === "TAMPERED_OR_INVALID"
                ? "Cryptographic digest mismatch detected — document bytes were altered after signing."
                : "Offline cryptographic hash & text regex checks completed."
            }
          }
        });
      }

      const ai = getGeminiClient(env);
      let aiResult = null;
      let aiError = null;
      if (!ai) {
        aiError = "AI analysis key is not configured on this worker. Showing cryptographic and offline extraction results.";
      } else {
        try {
          const response = await ai.models.generateContent({
            model: "gemini-4-hydrogen",
            contents: {
              parts: [
                { inlineData: { mimeType, data: file.buffer.toString("base64") } },
                {
                  text: [
                    "Analyze this uploaded e-Certificate / document and return the structured JSON verification report.",
                    metadataNotes ? `User-provided metadata: ${metadataNotes}` : "",
                    `Cryptographic pre-scan status: ${cryptoResult.status} (signatures: ${cryptoResult.signature_count}, intact: ${cryptoResult.is_intact}).`
                  ].filter(Boolean).join("\n")
                }
              ]
            },
            config: {
              systemInstruction: `You are an automated Online e-Certificate Signature & Validity Verification Engine. Today's date is ${new Date().toISOString().split("T")[0]}. Extract certificate details, check expiry, inspect digital signature indicators, screen for tamper anomalies, and return ONLY valid JSON.`,
              responseMimeType: "application/json",
              responseSchema: {
                type: Type.OBJECT,
                properties: {
                  verification_status: { type: Type.STRING },
                  certificate_details: {
                    type: Type.OBJECT,
                    properties: {
                      certificate_number: { type: Type.STRING },
                      certificate_type: { type: Type.STRING },
                      holder_name: { type: Type.STRING },
                      parent_or_spouse_name: { type: Type.STRING },
                      issuing_authority: { type: Type.STRING },
                      issue_date: { type: Type.STRING },
                      valid_till: { type: Type.STRING },
                      verification_url: { type: Type.STRING }
                    }
                  },
                  validity_status: {
                    type: Type.OBJECT,
                    properties: { is_expired: { type: Type.BOOLEAN }, remarks: { type: Type.STRING } }
                  },
                  signature_analysis: {
                    type: Type.OBJECT,
                    properties: {
                      digital_signature_present: { type: Type.BOOLEAN },
                      signer_name: { type: Type.STRING },
                      signing_timestamp: { type: Type.STRING },
                      trust_note: { type: Type.STRING }
                    }
                  },
                  tamper_check: {
                    type: Type.OBJECT,
                    properties: { anomalies_detected: { type: Type.BOOLEAN }, notes: { type: Type.STRING } }
                  }
                }
              }
            }
          });
          aiResult = JSON.parse((response.text || "{}").trim());
        } catch (err) {
          aiError = err instanceof Error ? err.message : "AI analysis failed";
        }
      }

      return jsonResponse({
        mode: "hybrid",
        filename: file.originalname,
        file_size: file.size,
        verified_at: new Date().toISOString(),
        cryptographic_verification: cryptoResult,
        offline_certificate_details: freeDetails,
        ai_certificate_analysis: aiResult,
        ai_error: aiError
      });
    }

    if (pathname === "/api/compare-signatures") {
      const refFile = await readUploadedFile(formData, "reference");
      const qFile = await readUploadedFile(formData, "questioned");
      if (!refFile || !qFile) return jsonResponse({ error: "Please upload both a Reference Signature and a Questioned Signature." }, 400);
      const ai = getGeminiClient(env);
      if (!ai) return jsonResponse({ error: "AI comparison service is unavailable because GEMINI_API_KEY is not configured." }, 503);

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: {
          parts: [
            { inlineData: { mimeType: refFile.mimetype || "image/png", data: refFile.buffer.toString("base64") } },
            { inlineData: { mimeType: qFile.mimetype || "image/png", data: qFile.buffer.toString("base64") } },
            { text: "Image 1 is the Reference Signature. Image 2 is the Questioned Signature. Compare stroke geometry, slant, rhythm, pressure variations, hesitation marks, and cut-and-paste artifacts. Return structured JSON." }
          ]
        },
        config: {
          systemInstruction: "You are a forensic visual signature comparison engine. Provide an objective visual similarity assessment.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              verdict: { type: Type.STRING },
              similarity_score: { type: Type.NUMBER },
              stroke_analysis: { type: Type.STRING },
              pressure_and_rhythm: { type: Type.STRING },
              fraud_indicators: { type: Type.ARRAY, items: { type: Type.STRING } },
              cut_paste_suspected: { type: Type.BOOLEAN },
              summary_recommendation: { type: Type.STRING }
            }
          }
        }
      });

      return jsonResponse({
        reference_file: refFile.originalname,
        questioned_file: qFile.originalname,
        analyzed_at: new Date().toISOString(),
        analysis: JSON.parse((response.text || "{}").trim())
      });
    }

    if (pathname === "/api/pdf-ocr") {
      const file = await readUploadedFile(formData, "file");
      if (!file) return jsonResponse({ error: "Please upload a PDF or image for OCR." }, 400);
      const ai = getGeminiClient(env);
      if (!ai) return jsonResponse({ error: "OCR service is unavailable because GEMINI_API_KEY is not configured." }, 503);

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: {
          parts: [
            { inlineData: { mimeType: file.mimetype || "application/pdf", data: file.buffer.toString("base64") } },
            { text: "Transcribe all visible text accurately preserving paragraphs, headings, and tables. Output only the extracted plain text." }
          ]
        }
      });
      const text = (response.text || "").trim();
      return jsonResponse({
        filename: file.originalname,
        text,
        word_count: text ? text.split(/\s+/).filter(Boolean).length : 0,
        char_count: text.length
      });
    }

    if (pathname === "/api/ai-portrait-advisor") {
      const personFile = await readUploadedFile(formData, "person");
      const garmentFile = await readUploadedFile(formData, "garment");
      if (!personFile) return jsonResponse({ error: "Please upload a person portrait photo first." }, 400);
      const allowedImg = ["image/png", "image/jpeg", "image/webp"];
      if (!allowedImg.includes(personFile.mimetype || "image/jpeg")) {
        return jsonResponse({ error: "Unsupported person image format. Use PNG, JPG, or WebP." }, 400);
      }
      const ai = getGeminiClient(env);
      if (!ai) {
        return jsonResponse({ error: "Gemini Vision advisor is unavailable because GEMINI_API_KEY is not configured on this worker." }, 503);
      }

      const goal = String(formData.get("goal") || "Balanced natural studio portrait and realistic outfit blend").slice(0, 300);
      const parts = [
        { inlineData: { mimeType: personFile.mimetype || "image/jpeg", data: personFile.buffer.toString("base64") } }
      ];
      if (garmentFile && allowedImg.includes(garmentFile.mimetype || "image/jpeg")) {
        parts.push({ inlineData: { mimeType: garmentFile.mimetype || "image/jpeg", data: garmentFile.buffer.toString("base64") } });
      }
      parts.push({
        text: [
          garmentFile
            ? "Image 1 is the target person portrait. Image 2 is the reference dress/outfit."
            : "Image 1 is the target person portrait to retouch and style.",
          `User styling goal: ${goal}`,
          "Analyze face lighting, skin warmth, under-eye shadows, and outfit harmony, then return recommended calibration settings as JSON."
        ].join("\n")
      });

      const response = await ai.models.generateContent({
        model: "gemini-4-hydrogen",
        contents: { parts },
        config: {
          systemInstruction:
            "You are a professional fashion portrait retoucher and studio lighting director. Return realistic, flattering calibration numbers within each range.",
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              style_summary: { type: Type.STRING },
              lighting_match_score: { type: Type.NUMBER },
              color_harmony_note: { type: Type.STRING },
              recommended_settings: {
                type: Type.OBJECT,
                properties: {
                  skinSmooth: { type: Type.NUMBER },
                  faceGlow: { type: Type.NUMBER },
                  underEyeLift: { type: Type.NUMBER },
                  skinWarmth: { type: Type.NUMBER },
                  eyeClarity: { type: Type.NUMBER },
                  cheekBlush: { type: Type.NUMBER },
                  studioLight: { type: Type.NUMBER },
                  dressLightingMatch: { type: Type.NUMBER },
                  bokehBlur: { type: Type.NUMBER },
                  studioBgHex: { type: Type.STRING }
                }
              }
            }
          }
        }
      });

      return jsonResponse({
        model: "gemini-4-hydrogen",
        analyzed_at: new Date().toISOString(),
        advisor: JSON.parse((response.text || "{}").trim())
      });
    }

    if (pathname === "/api/verify-document-integrity") {
      const file = await readUploadedFile(formData, "file");
      if (!file) return jsonResponse({ error: "Please upload a PDF, XML, or DOCX file." }, 400);
      const buf = file.buffer;
      const name = file.originalname;
      const ext = name.includes(".") ? "." + name.split(".").pop().toLowerCase() : "";
      const sha256 = crypto.createHash("sha256").update(buf).digest("hex");
      const sha512 = crypto.createHash("sha512").update(buf).digest("hex");

      if (ext === ".pdf") {
        return jsonResponse({ file_type: "PDF", filename: name, size: file.size, sha256, sha512, details: verifyPdfCryptography(buf) });
      }
      if (ext === ".xml") {
        const xml = buf.toString("utf8");
        const hasXmlSig = /<(?:[a-zA-Z0-9_-]+:)?Signature[\s>]/i.test(xml);
        const certMatches = [...xml.matchAll(/<(?:[a-zA-Z0-9_-]+:)?X509Certificate>([\s\S]*?)<\/(?:[a-zA-Z0-9_-]+:)?X509Certificate>/gi)];
        const certs = certMatches.map((cm) => {
          try {
            const pem = `-----BEGIN CERTIFICATE-----\n${cm[1].replace(/\s+/g, "")}\n-----END CERTIFICATE-----`;
            const cert = forge.pki.certificateFromPem(pem);
            return {
              subject: formatDnAttributes(cert.subject.attributes).summary,
              issuer: formatDnAttributes(cert.issuer.attributes).summary,
              valid_from: cert.validity.notBefore.toISOString(),
              valid_to: cert.validity.notAfter.toISOString(),
              expired: cert.validity.notAfter.getTime() < Date.now()
            };
          } catch {
            return { parse_error: "Malformed X509Certificate block" };
          }
        });
        return jsonResponse({
          file_type: "XML",
          filename: name,
          size: file.size,
          sha256,
          sha512,
          details: {
            has_cryptographic_signature: hasXmlSig,
            signature_format: hasXmlSig ? "XMLDSig (W3C)" : "None",
            certificates_found: certs.length,
            certificates: certs,
            status: hasXmlSig ? "XMLDSIG_DETECTED" : "NO_SIGNATURE_FOUND"
          }
        });
      }

      const rawStr = buf.toString("latin1");
      const hasOoxmlSig = rawStr.includes("_xmlsignatures/") || rawStr.includes("digital-signature");
      return jsonResponse({
        file_type: ext === ".docx" ? "DOCX" : "BINARY",
        filename: name,
        size: file.size,
        sha256,
        sha512,
        details: {
          has_cryptographic_signature: hasOoxmlSig,
          signature_format: hasOoxmlSig ? "OOXML Digital Signature (_xmlsignatures)" : "None",
          status: hasOoxmlSig ? "OOXML_SIGNATURE_DETECTED" : "NO_SIGNATURE_FOUND"
        }
      });
    }

    if (pathname === "/api/pdf/protect") {
      const file = await readUploadedFile(formData, "file");
      if (!file) return jsonResponse({ error: "Please upload a PDF file." }, 400);
      const userPassword = String(formData.get("userPassword") || "").trim();
      const ownerPassword = String(formData.get("ownerPassword") || userPassword).trim();
      if (!userPassword) return jsonResponse({ error: "Please provide a password to encrypt the PDF." }, 400);

      const allowPrint = String(formData.get("allowPrint")) === "true";
      const allowCopy = String(formData.get("allowCopy")) === "true";
      const allowModify = String(formData.get("allowModify")) === "true";

      const pdfDoc = await CantooPDFDocument.load(file.buffer, { ignoreEncryption: true });
      pdfDoc.encrypt({
        userPassword,
        ownerPassword,
        permissions: {
          printing: allowPrint ? "highResolution" : false,
          modifying: allowModify,
          copying: allowCopy,
          annotating: allowModify,
          fillingForms: allowModify,
          contentAccessibility: true,
          documentAssembly: allowModify
        }
      });
      const encryptedBytes = await pdfDoc.save({ useObjectStreams: false });
      return new Response(encryptedBytes, {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": 'attachment; filename="protected.pdf"'
        }
      });
    }

    if (pathname === "/api/pdf/unlock") {
      const file = await readUploadedFile(formData, "file");
      if (!file) return jsonResponse({ error: "Please upload an encrypted PDF file." }, 400);
      const password = String(formData.get("password") || "");
      let srcDoc;
      try {
        srcDoc = await CantooPDFDocument.load(file.buffer, { password, ignoreEncryption: !password });
      } catch {
        return jsonResponse({ error: "Incorrect password or unsupported encryption algorithm." }, 422);
      }
      const unlockedDoc = await CantooPDFDocument.create();
      const copiedPages = await unlockedDoc.copyPages(srcDoc, srcDoc.getPageIndices());
      copiedPages.forEach((p) => unlockedDoc.addPage(p));
      const unlockedBytes = await unlockedDoc.save();
      return new Response(unlockedBytes, {
        status: 200,
        headers: {
          "Content-Type": "application/pdf",
          "Content-Disposition": 'attachment; filename="unlocked.pdf"'
        }
      });
    }

    return jsonResponse({ error: "API route not found" }, 404);
  } catch (err) {
    const status = err?.status || 500;
    return jsonResponse({ error: err instanceof Error ? err.message : "Request failed" }, status);
  }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname.startsWith("/api/")) {
      return handleApi(request, env, url.pathname);
    }
    return env.ASSETS.fetch(request);
  }
};
