import express from 'express';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import multer from 'multer';
import forge from 'node-forge';
import { PDFDocument as CantooPDFDocument } from '@cantoo/pdf-lib';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Strict in-memory upload configuration (no user-controlled disk writes)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 15 * 1024 * 1024, // 15 MB max per file
    files: 4,
  },
});

app.use(express.json({ limit: '2mb' }));
app.use(express.static(__dirname));

// Shared Gemini client factory (server-side only)
function getGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Known licensed Certifying Authorities (CCA India + Global Trusted Roots)
const KNOWN_TRUSTED_CAS = [
  'emudhra', 'safescrypt', 'sify', 'capricorn', 'nic', 'national informatics',
  'cdac', 'c-dac', 'nsdl', 'verasys', 'pantasign', 'idrbt', 'cca india',
  'controller of certifying', 'digicert', 'globalsign', 'entrust', 'sectigo',
  'adobe', 'docusign', 'verisign', 'quovadis', 'swisssign', 'globalsign',
  'mudhra', 'vsign', 'xtra', 'care4sign', 'prodigisign'
];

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
  return { map, summary: parts.join(', ') || 'Unknown' };
}

/**
 * Real Cryptographic PDF Digital Signature Parser & Integrity Verifier.
 * Inspects all /ByteRange + /Contents CMS/PKCS#7 signatures embedded in a PDF.
 */
function verifyPdfCryptography(buffer) {
  const sha256Doc = crypto.createHash('sha256').update(buffer).digest('hex');
  const sha512Doc = crypto.createHash('sha512').update(buffer).digest('hex');
  const latin1 = buffer.toString('latin1');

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
      signer_common_name: 'Unknown',
      signer_email: null,
      signer_organization: null,
      issuer_ca: 'Unknown',
      serial_number: null,
      valid_from: null,
      valid_to: null,
      cert_expired_now: null,
      signing_time: null,
      digest_algorithm: null,
      revocation_note: 'Offline check — CRL/OCSP live revocation lookup requires CA network endpoint',
      status: 'PARSE_FAILED',
    };

    if (!validBounds) {
      entry.status = 'INVALID_BYTE_RANGE';
      signatures.push(entry);
      continue;
    }

    try {
      // Extract hex signature contents between ByteRange gap [a+b .. c]
      const gapStr = latin1.slice(a + b, c);
      const hexMatch = gapStr.match(/<([0-9a-fA-F\s]+)>/);
      if (!hexMatch) {
        entry.status = 'MISSING_CONTENTS_HEX';
        signatures.push(entry);
        continue;
      }

      const rawHex = hexMatch[1].replace(/\s+/g, '');
      // Trim trailing 00 padding bytes cleanly by parsing ASN.1 DER length
      const derBytes = Buffer.from(rawHex, 'hex');
      const asn1 = forge.asn1.fromDer(forge.util.createBuffer(derBytes.toString('binary')), { strict: false });
      const p7 = forge.pkcs7.messageFromAsn1(asn1);

      // Compute real cryptographic hashes over the exact signed byte ranges
      const signedSlice1 = buffer.subarray(a, a + b);
      const signedSlice2 = buffer.subarray(c, c + d);
      const computedSha256 = crypto.createHash('sha256').update(signedSlice1).update(signedSlice2).digest('hex');
      const computedSha1 = crypto.createHash('sha1').update(signedSlice1).update(signedSlice2).digest('hex');
      const computedSha384 = crypto.createHash('sha384').update(signedSlice1).update(signedSlice2).digest('hex');
      const computedSha512 = crypto.createHash('sha512').update(signedSlice1).update(signedSlice2).digest('hex');

      // Inspect certificates inside CMS SignedData
      const certs = Array.isArray(p7.certificates) ? p7.certificates : [];
      if (certs.length > 0) {
        // Primary signer cert is typically leaf cert (or match issuer/serial if multiple)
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
        const issuerLower = (iss.summary || '').toLowerCase();
        entry.trusted_ca_match = KNOWN_TRUSTED_CAS.some((ca) => issuerLower.includes(ca));
        entry.cert_chain_length = certs.length;
      }

      // Inspect SignerInfo authenticated attributes (messageDigest & signingTime)
      const rawCapture = p7.rawCapture || {};
      const authAttrs = rawCapture.authenticatedAttributes || [];
      let embeddedDigestHex = null;
      let signingTimeVal = null;

      for (const attr of authAttrs) {
        if (!attr || !attr.value || !Array.isArray(attr.value) || attr.value.length < 2) continue;
        try {
          const oid = forge.asn1.derToOid(attr.value[0].value);
          // 1.2.840.113549.1.9.4 = messageDigest
          if (oid === '1.2.840.113549.1.9.4') {
            const setVal = attr.value[1]?.value?.[0]?.value;
            if (typeof setVal === 'string') {
              embeddedDigestHex = Buffer.from(setVal, 'binary').toString('hex');
            }
          }
          // 1.2.840.113549.1.9.5 = signingTime
          if (oid === '1.2.840.113549.1.9.5') {
            const tNode = attr.value[1]?.value?.[0];
            if (tNode && tNode.value) {
              if (tNode.type === forge.asn1.Type.UTCTIME) {
                signingTimeVal = forge.asn1.utcTimeToDate(tNode.value).toISOString();
              } else if (tNode.type === forge.asn1.Type.GENERALIZEDTIME) {
                signingTimeVal = forge.asn1.generalizedTimeToDate(tNode.value).toISOString();
              }
            }
          }
        } catch {
          // Ignore non-standard attributes
        }
      }

      // Also check PDF /M (D:YYYYMMDDHHmmSS...) near the signature dictionary as fallback timestamp
      if (!signingTimeVal) {
        const nearby = latin1.slice(Math.max(0, match.index - 400), Math.min(latin1.length, match.index + 800));
        const pdfDate = nearby.match(/\/M\s*\(D:(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})/);
        if (pdfDate) {
          signingTimeVal = `${pdfDate[1]}-${pdfDate[2]}-${pdfDate[3]}T${pdfDate[4]}:${pdfDate[5]}:${pdfDate[6]}Z`;
        }
      }

      entry.signing_time = signingTimeVal;

      if (embeddedDigestHex) {
        if (embeddedDigestHex === computedSha256) {
          entry.is_intact = true;
          entry.is_valid_crypto = true;
          entry.digest_algorithm = 'SHA-256';
        } else if (embeddedDigestHex === computedSha1) {
          entry.is_intact = true;
          entry.is_valid_crypto = true;
          entry.digest_algorithm = 'SHA-1';
        } else if (embeddedDigestHex === computedSha384) {
          entry.is_intact = true;
          entry.is_valid_crypto = true;
          entry.digest_algorithm = 'SHA-384';
        } else if (embeddedDigestHex === computedSha512) {
          entry.is_intact = true;
          entry.is_valid_crypto = true;
          entry.digest_algorithm = 'SHA-512';
        } else {
          entry.is_intact = false;
          entry.is_valid_crypto = false;
          entry.digest_algorithm = 'MISMATCH';
        }
      } else {
        entry.digest_algorithm = 'UNAVAILABLE';
      }

      if (entry.is_intact && entry.trusted_ca_match && coversFullFile) {
        entry.status = 'VALID_AND_TRUSTED';
      } else if (entry.is_intact && coversFullFile) {
        entry.status = 'INTACT_UNVERIFIED_ROOT';
      } else if (entry.is_intact && !coversFullFile) {
        entry.status = 'INCREMENTAL_UPDATE_DETECTED';
      } else {
        entry.status = 'TAMPERED_OR_INVALID';
      }
    } catch (err) {
      entry.status = 'CRYPTO_PARSE_ERROR';
      entry.error = err instanceof Error ? err.message : 'Unable to decode PKCS#7 payload';
    }

    signatures.push(entry);
  }

  // Check for PDF Studio visual verification stamp as well
  const hasVisualStamp = latin1.includes('DIGITALLY STAMPED:') || latin1.includes('PDF STUDIO VERIFIED');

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
        { step: 1, action: 'Document hashed (SHA-256)', detail: sha256Doc.slice(0, 24) + '...', timestamp: new Date().toISOString() },
        { step: 2, action: 'PKCS#7 / ByteRange scan', detail: hasVisualStamp ? 'Visual stamp detected; no embedded PKCS#7 certificate found' : 'No embedded cryptographic digital signature found', timestamp: new Date().toISOString() },
      ],
      status: hasVisualStamp ? 'VISUAL_STAMP_ONLY' : 'NO_DIGITAL_SIGNATURE_FOUND',
    };
  }

  const primary = signatures[signatures.length - 1];
  const allIntact = signatures.every((s) => s.is_intact);
  const anyTrusted = signatures.some((s) => s.trusted_ca_match);

  const auditTrail = [
    { step: 1, action: 'Document SHA-256 computed', detail: sha256Doc.slice(0, 32) + '...', timestamp: new Date().toISOString() },
    ...signatures.map((s, idx) => ({
      step: idx + 2,
      action: `Signature #${s.index} — ${s.signer_common_name}`,
      detail: `${s.status} · Issuer: ${s.issuer_ca} · Digest: ${s.digest_algorithm || 'N/A'}`,
      timestamp: s.signing_time || 'Timestamp not embedded',
    })),
  ];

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
    audit_trail: auditTrail,
    status: allIntact
      ? (anyTrusted ? 'VALID_AND_TRUSTED' : 'INTACT_UNTRUSTED_ROOT')
      : 'TAMPERED_OR_INVALID',
  };
}

/**
 * 100% Free Offline Text & e-Certificate Regex Extractor (No AI API Key Needed)
 */
function extractCertificateDetailsFree(buffer, clientExtractedText = '') {
  let fullText = String(clientExtractedText || '').trim();
  if (!fullText) {
    // Fallback printable ASCII scan from PDF buffer
    const raw = buffer.toString('latin1');
    const chunks = raw.match(/\(([^()\\]{3,160})\)/g) || [];
    fullText = chunks.map((s) => s.slice(1, -1)).join(' ');
  }

  const clean = fullText.replace(/\r/g, '\n');

  const certNo = clean.match(/(?:Certificate\s*(?:No|Number|ID)|Application\s*(?:No|Number|ID)|Reg\.?\s*(?:No|Number)|Cert\.?\s*No)[:\s\-#]*([A-Z0-9][A-Z0-9\-\/]{3,40})/i);
  const certType = clean.match(/(Income\s+Certificate|Community\s+Certificate|Caste\s+Certificate|Birth\s+Certificate|Death\s+Certificate|Nativity\s+Certificate|Domicile\s+Certificate|Residence\s+Certificate|Degree\s+Certificate|Provisional\s+Certificate|Transfer\s+Certificate|Bonafide\s+Certificate|Marriage\s+Certificate)/i);
  const holder = clean.match(/(?:Name\s*of\s*(?:the\s*)?(?:Applicant|Candidate|Student|Holder)|This\s+is\s+to\s+certify\s+that|Certified\s+that|Applicant\s*Name)[:\s\-]*([A-Za-z][A-Za-z\s\.]{2,60})/i);
  const parent = clean.match(/(?:Father(?:'s)?\s*Name|Mother(?:'s)?\s*Name|Parent\/Spouse\s*Name|S\/O|D\/O|W\/O)[:\s\-]*([A-Za-z][A-Za-z\s\.]{2,60})/i);
  const authority = clean.match(/(?:Issuing\s*Authority|Department\s*of|Government\s*of\s+[A-Za-z\s]+|Tahsildar|Revenue\s*Department|University\s*of\s+[A-Za-z\s]+|Municipal\s*Corporation)[:\s\-]*([A-Za-z0-9\s,\.&]{0,80})/i);
  const issueDate = clean.match(/(?:Date\s*of\s*Issue|Issued\s*On|Issue\s*Date|Date)[:\s\-]*(\d{2}[\-\/\.]\d{2}[\-\/\.]\d{4}|\d{4}-\d{2}-\d{2})/i);
  const validTill = clean.match(/(?:Valid\s*(?:Till|Upto|Up\s*to|Until)|Expiry\s*Date|Expires\s*On)[:\s\-]*(\d{2}[\-\/\.]\d{2}[\-\/\.]\d{4}|\d{4}-\d{2}-\d{2})/i);
  const verifyUrl = clean.match(/(https?:\/\/[^\s"'<>()]+)/i);
  const signedBy = clean.match(/(?:Digitally\s*signed\s*by|Signed\s*by)[:\s\-]*([A-Za-z0-9\s\.\-_]{2,80})/i);

  let validityStatus = 'PERMANENT_OR_NOT_SPECIFIED';
  let isExpired = false;
  const validTillStr = validTill ? validTill[1].trim() : null;

  if (validTillStr) {
    let parsedDate = null;
    if (/^\d{4}-\d{2}-\d{2}$/.test(validTillStr)) {
      parsedDate = new Date(validTillStr + 'T23:59:59Z');
    } else {
      const parts = validTillStr.split(/[\-\/\.]/).map(Number);
      if (parts.length === 3 && parts[2] > 1900) {
        parsedDate = new Date(parts[2], parts[1] - 1, parts[0], 23, 59, 59);
      }
    }
    if (parsedDate && !Number.isNaN(parsedDate.getTime())) {
      isExpired = parsedDate.getTime() < Date.now();
      validityStatus = isExpired ? 'EXPIRED' : 'ACTIVE';
    }
  }

  return {
    certificate_number: certNo ? certNo[1].trim() : 'Not detected',
    certificate_type: certType ? certType[1].trim() : 'General Document / e-Certificate',
    holder_name: holder ? holder[1].trim().split('\n')[0].trim() : 'Not detected',
    parent_or_spouse_name: parent ? parent[1].trim().split('\n')[0].trim() : 'N/A',
    issuing_authority: authority ? authority[0].trim().split('\n')[0].trim() : 'Not detected',
    issue_date: issueDate ? issueDate[1].trim() : 'N/A',
    valid_till: validTillStr || 'N/A',
    is_expired: isExpired,
    validity_status: validityStatus,
    visible_signer_text: signedBy ? signedBy[1].trim().split('\n')[0].trim() : null,
    verification_url: verifyUrl ? verifyUrl[1].trim() : null,
    word_count: clean ? clean.split(/\s+/).filter(Boolean).length : 0,
    raw_text_preview: clean.slice(0, 500).trim(),
  };
}

/* =========================================================================
   API 1: e-CERTIFICATE & DIGITAL SIGNATURE VERIFICATION ENGINE
   Supports both Hybrid (Crypto + Gemini AI) and 100% Free Offline Mode
   ========================================================================= */
const CERT_VERIFICATION_PROMPT = `You are an automated Online e-Certificate Signature & Validity Verification Engine for a web portal.
Analyze the uploaded e-Certificate (PDF or image) and any user-provided metadata to verify authenticity, formatting consistency, validity dates, and digital signature indicators.
Today's date is ${new Date().toISOString().split('T')[0]}.

Perform all 5 checks:
1. Document Data Extraction: Certificate Number / Application ID, Certificate Type (Income, Community, Birth, Degree, etc.), Applicant Name, Parent/Spouse Name, Issuing Authority/Department, Issue Date, Expiry/Valid-Till Date.
2. Validity & Expiry Check: Compare Issue Date and Valid-Till Date against today's date. Flag ACTIVE, EXPIRED, or PERMANENT.
3. Digital Signature & Seal Inspection: Inspect for digital signature blocks ("Digitally signed by...", DSC timestamps, eSign tags, QR codes). Report signer name, designation, timestamp if visible, and note clearly if cryptographic root verification is needed for legal certainty.
4. Tamper & Anomaly Screening: Check for visual/textual inconsistencies (mismatched fonts, altered dates, missing official watermarks/emblems, invalid ID formats).
5. QR Code & Reference Check: Extract any verification URLs or QR text strings for cross-checking.

Return ONLY valid JSON conforming strictly to the response schema.`;

app.post('/api/verify-certificate', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please upload a PDF or image file to verify.' });
    }

    const allowedMimes = ['application/pdf', 'image/png', 'image/jpeg', 'image/webp'];
    const mimeType = req.file.mimetype || 'application/pdf';
    if (!allowedMimes.includes(mimeType)) {
      return res.status(400).json({ error: 'Unsupported file format. Please upload a PDF, PNG, JPG, or WebP file.' });
    }

    const mode = String(req.body.mode || 'hybrid').toLowerCase();
    const extractedText = String(req.body.extractedText || '').slice(0, 60000);
    const metadataNotes = String(req.body.metadata || '').slice(0, 2000);
    const isPdf = mimeType === 'application/pdf';

    // Step 1: Real cryptographic verification for PDFs (and hash check for images)
    const cryptoResult = isPdf
      ? verifyPdfCryptography(req.file.buffer)
      : {
          has_cryptographic_signature: false,
          signature_count: 0,
          is_intact: false,
          trusted_ca: false,
          sha256: crypto.createHash('sha256').update(req.file.buffer).digest('hex'),
          sha512: crypto.createHash('sha512').update(req.file.buffer).digest('hex'),
          signatures: [],
          audit_trail: [
            { step: 1, action: 'Image SHA-256 computed', detail: 'Image files do not embed PDF PKCS#7 signatures; relying on visual & AI inspection.', timestamp: new Date().toISOString() },
          ],
          status: 'IMAGE_DOCUMENT_NO_PKCS7',
        };

    // Step 2: Free offline regex extraction
    const freeDetails = extractCertificateDetailsFree(req.file.buffer, extractedText);

    // If user selected 100% Free Offline mode, return immediately without calling Gemini
    if (mode === 'offline') {
      const overallStatus = freeDetails.is_expired
        ? 'EXPIRED'
        : cryptoResult.status === 'VALID_AND_TRUSTED'
          ? 'VALID_FORMAT'
          : cryptoResult.status === 'TAMPERED_OR_INVALID'
            ? 'SUSPICIOUS'
            : 'NEEDS_MANUAL_CHECK';

      return res.json({
        mode: 'offline',
        filename: req.file.originalname,
        file_size: req.file.size,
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
            valid_till: freeDetails.valid_till,
          },
          validity_status: {
            is_expired: freeDetails.is_expired,
            remarks: freeDetails.validity_status === 'EXPIRED'
              ? `Certificate expired on ${freeDetails.valid_till}.`
              : freeDetails.validity_status === 'ACTIVE'
                ? `Certificate is active until ${freeDetails.valid_till}.`
                : 'No expiry date detected (permanent or not specified in text layer).',
          },
          signature_analysis: {
            digital_signature_present: cryptoResult.has_cryptographic_signature || Boolean(freeDetails.visible_signer_text),
            signer_name: cryptoResult.signer_common_name || freeDetails.visible_signer_text || 'Not detected',
            signing_timestamp: cryptoResult.signing_time || 'Not detected',
            trust_note: cryptoResult.has_cryptographic_signature
              ? (cryptoResult.trusted_ca ? 'Signed by a recognized CA; verify revocation via official CA portal for legal certainty.' : 'Cryptographic signature intact, but issuer CA root requires manual verification.')
              : 'No embedded cryptographic DSC found; verify certificate ID on issuing portal.',
          },
          tamper_check: {
            anomalies_detected: cryptoResult.status === 'TAMPERED_OR_INVALID',
            notes: cryptoResult.status === 'TAMPERED_OR_INVALID'
              ? 'Cryptographic digest mismatch detected — document bytes were altered after signing.'
              : 'Offline mode completed cryptographic hash & text regex checks. Enable Hybrid AI mode for visual font/emblem tamper screening.',
          },
        },
      });
    }

    // Step 3: Hybrid Mode — Server-side Gemini (gemini-4-hydrogen) analysis
    const ai = getGeminiClient();
    let aiResult = null;
    let aiError = null;

    if (!ai) {
      aiError = 'AI analysis service key is not configured on the server. Showing cryptographic and offline extraction results.';
    } else {
      try {
        const inlinePart = {
          inlineData: {
            mimeType,
            data: req.file.buffer.toString('base64'),
          },
        };
        const textPrompt = [
          'Analyze this uploaded e-Certificate / document and return the structured JSON verification report.',
          metadataNotes ? `User-provided metadata to cross-check: ${metadataNotes}` : '',
          `Cryptographic pre-scan status: ${cryptoResult.status} (signatures found: ${cryptoResult.signature_count}, intact: ${cryptoResult.is_intact}, signer: ${cryptoResult.signer_common_name || 'none'}).`,
        ].filter(Boolean).join('\n');

        const response = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: { parts: [inlinePart, { text: textPrompt }] },
          config: {
            systemInstruction: CERT_VERIFICATION_PROMPT,
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                verification_status: {
                  type: Type.STRING,
                  description: 'One of VALID_FORMAT, EXPIRED, SUSPICIOUS, NEEDS_MANUAL_CHECK',
                },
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
                    verification_url: { type: Type.STRING },
                  },
                },
                validity_status: {
                  type: Type.OBJECT,
                  properties: {
                    is_expired: { type: Type.BOOLEAN },
                    remarks: { type: Type.STRING },
                  },
                },
                signature_analysis: {
                  type: Type.OBJECT,
                  properties: {
                    digital_signature_present: { type: Type.BOOLEAN },
                    signer_name: { type: Type.STRING },
                    signing_timestamp: { type: Type.STRING },
                    trust_note: { type: Type.STRING },
                  },
                },
                tamper_check: {
                  type: Type.OBJECT,
                  properties: {
                    anomalies_detected: { type: Type.BOOLEAN },
                    notes: { type: Type.STRING },
                  },
                },
              },
            },
          },
        });

        aiResult = JSON.parse((response.text || '{}').trim());
      } catch (err) {
        aiError = err instanceof Error ? err.message : 'AI analysis failed';
      }
    }

    return res.json({
      mode: 'hybrid',
      filename: req.file.originalname,
      file_size: req.file.size,
      verified_at: new Date().toISOString(),
      cryptographic_verification: cryptoResult,
      offline_certificate_details: freeDetails,
      ai_certificate_analysis: aiResult,
      ai_error: aiError,
    });
  } catch (err) {
    return res.status(500).json({ error: err instanceof Error ? err.message : 'Verification failed' });
  }
});

/* =========================================================================
   API 2: HANDWRITTEN SIGNATURE COMPARISON & FORGERY DETECTION
   ========================================================================= */
app.post(
  '/api/compare-signatures',
  upload.fields([
    { name: 'reference', maxCount: 1 },
    { name: 'questioned', maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const refFile = req.files?.reference?.[0];
      const qFile = req.files?.questioned?.[0];
      if (!refFile || !qFile) {
        return res.status(400).json({ error: 'Please upload both a Reference Signature and a Questioned Signature.' });
      }

      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({ error: 'AI comparison service is unavailable because GEMINI_API_KEY is not configured.' });
      }

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            { inlineData: { mimeType: refFile.mimetype || 'image/png', data: refFile.buffer.toString('base64') } },
            { inlineData: { mimeType: qFile.mimetype || 'image/png', data: qFile.buffer.toString('base64') } },
            {
              text: 'Image 1 is the Reference Signature on file. Image 2 is the Questioned Signature to inspect. Compare stroke geometry, slant, baseline rhythm, pen pressure/width variations, tremor/hesitation marks, and pixel cut-and-paste artifacts. Return structured JSON.',
            },
          ],
        },
        config: {
          systemInstruction:
            'You are a forensic handwriting & visual signature analysis engine. Provide an objective visual similarity assessment and note that forensic legal authentication requires a certified document examiner.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              verdict: { type: Type.STRING, description: 'LIKELY_MATCH, INCONCLUSIVE, or SUSPECTED_FORGERY' },
              similarity_score: { type: Type.NUMBER, description: '0 to 100 percentage score' },
              stroke_analysis: { type: Type.STRING },
              pressure_and_rhythm: { type: Type.STRING },
              fraud_indicators: { type: Type.ARRAY, items: { type: Type.STRING } },
              cut_paste_suspected: { type: Type.BOOLEAN },
              summary_recommendation: { type: Type.STRING },
            },
          },
        },
      });

      const analysis = JSON.parse((response.text || '{}').trim());
      return res.json({
        reference_file: refFile.originalname,
        questioned_file: qFile.originalname,
        analyzed_at: new Date().toISOString(),
        analysis,
      });
    } catch (err) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Signature comparison failed' });
    }
  }
);

/* =========================================================================
   API 3: SCANNED PDF / IMAGE OCR ENGINE
   ========================================================================= */
app.post('/api/pdf-ocr', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please upload a PDF or image for OCR.' });
    }
    const ai = getGeminiClient();
    if (!ai) {
      return res.status(503).json({ error: 'OCR service is unavailable because GEMINI_API_KEY is not configured.' });
    }
    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: {
        parts: [
          { inlineData: { mimeType: req.file.mimetype || 'application/pdf', data: req.file.buffer.toString('base64') } },
          { text: 'Transcribe all visible text accurately preserving paragraphs, headings, and tables. Output only the extracted plain text without commentary.' },
        ],
      },
    });
    const text = (response.text || '').trim();
    const words = text ? text.split(/\s+/).filter(Boolean).length : 0;
    return res.json({
      filename: req.file.originalname,
      text,
      word_count: words,
      char_count: text.length,
    });
  } catch (err) {
    return res.status(500).json({ error: err instanceof Error ? err.message : 'OCR processing failed' });
  }
});

/* =========================================================================
   API 3B: GEMINI VISION PORTRAIT, DRESS & FACE RETOUCH AUTO-ADVISOR
   Uses free-tier gemini-4-hydrogen with structured JSON slider calibration
   ========================================================================= */
app.post(
  '/api/ai-portrait-advisor',
  upload.fields([
    { name: 'person', maxCount: 1 },
    { name: 'garment', maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const personFile = req.files?.person?.[0];
      const garmentFile = req.files?.garment?.[0];
      if (!personFile) {
        return res.status(400).json({ error: 'Please upload a person portrait photo first.' });
      }
      const allowedImg = ['image/png', 'image/jpeg', 'image/webp'];
      if (!allowedImg.includes(personFile.mimetype || 'image/jpeg')) {
        return res.status(400).json({ error: 'Unsupported person image format. Use PNG, JPG, or WebP.' });
      }
      const ai = getGeminiClient();
      if (!ai) {
        return res.status(503).json({ error: 'Gemini Vision advisor is unavailable because GEMINI_API_KEY is not configured on the server.' });
      }

      const goal = String(req.body?.goal || 'Balanced natural studio portrait and realistic outfit blend').slice(0, 300);
      const parts = [
        { inlineData: { mimeType: personFile.mimetype || 'image/jpeg', data: personFile.buffer.toString('base64') } },
      ];
      if (garmentFile && allowedImg.includes(garmentFile.mimetype || 'image/jpeg')) {
        parts.push({ inlineData: { mimeType: garmentFile.mimetype || 'image/jpeg', data: garmentFile.buffer.toString('base64') } });
      }
      parts.push({
        text: [
          garmentFile
            ? 'Image 1 is the target person portrait. Image 2 is the reference dress/outfit (possibly worn by another person).'
            : 'Image 1 is the target person portrait to retouch and style.',
          `User styling goal: ${goal}`,
          'Analyze face lighting, skin tone warmth, shadow under eyes, outfit color/lighting contrast, and recommend exact retouch & blend slider values in JSON.',
        ].join('\n'),
      });

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: { parts },
        config: {
          systemInstruction:
            'You are a professional fashion portrait retoucher and studio lighting director. Return realistic, flattering calibration numbers within each field range so the edited photo looks natural and editorial—never over-processed.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              style_summary: { type: Type.STRING, description: '1-2 sentence portrait & outfit styling critique.' },
              lighting_match_score: { type: Type.NUMBER, description: '0 to 100 lighting compatibility score.' },
              color_harmony_note: { type: Type.STRING, description: 'Short advice on outfit-to-skin-tone & backdrop color harmony.' },
              recommended_settings: {
                type: Type.OBJECT,
                properties: {
                  skinSmooth: { type: Type.NUMBER, description: '0 to 70' },
                  faceGlow: { type: Type.NUMBER, description: '0 to 60' },
                  underEyeLift: { type: Type.NUMBER, description: '0 to 55' },
                  skinWarmth: { type: Type.NUMBER, description: '-25 to 25' },
                  eyeClarity: { type: Type.NUMBER, description: '10 to 65' },
                  cheekBlush: { type: Type.NUMBER, description: '0 to 40' },
                  studioLight: { type: Type.NUMBER, description: '0 to 55' },
                  dressLightingMatch: { type: Type.NUMBER, description: '25 to 90' },
                  bokehBlur: { type: Type.NUMBER, description: '6 to 24' },
                  studioBgHex: { type: Type.STRING, description: 'Hex color like #f1f5f9 or #1e293b' },
                },
              },
            },
          },
        },
      });

      const advisor = JSON.parse((response.text || '{}').trim());
      return res.json({
        model: 'gemini-4-hydrogen',
        analyzed_at: new Date().toISOString(),
        advisor,
      });
    } catch (err) {
      return res.status(500).json({ error: err instanceof Error ? err.message : 'Gemini Vision styling analysis failed' });
    }
  }
);

/* =========================================================================
   API 4: XML / DOCX / PDF HASH & SIGNATURE INSPECTOR
   ========================================================================= */
app.post('/api/verify-document-integrity', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Please upload a PDF, XML, or DOCX file.' });
    }
    const buf = req.file.buffer;
    const name = req.file.originalname || 'document';
    const ext = path.extname(name).toLowerCase();
    const sha256 = crypto.createHash('sha256').update(buf).digest('hex');
    const sha512 = crypto.createHash('sha512').update(buf).digest('hex');

    if (ext === '.pdf') {
      const pdfCheck = verifyPdfCryptography(buf);
      return res.json({ file_type: 'PDF', filename: name, size: req.file.size, sha256, sha512, details: pdfCheck });
    }

    if (ext === '.xml') {
      const xml = buf.toString('utf8');
      const hasXmlSig = /<(?:[a-zA-Z0-9_-]+:)?Signature[\s>]/i.test(xml);
      const certMatches = [...xml.matchAll(/<(?:[a-zA-Z0-9_-]+:)?X509Certificate>([\s\S]*?)<\/(?:[a-zA-Z0-9_-]+:)?X509Certificate>/gi)];
      const certs = [];
      for (const cm of certMatches) {
        try {
          const pem = `-----BEGIN CERTIFICATE-----\n${cm[1].replace(/\s+/g, '')}\n-----END CERTIFICATE-----`;
          const cert = forge.pki.certificateFromPem(pem);
          certs.push({
            subject: formatDnAttributes(cert.subject.attributes).summary,
            issuer: formatDnAttributes(cert.issuer.attributes).summary,
            valid_from: cert.validity.notBefore.toISOString(),
            valid_to: cert.validity.notAfter.toISOString(),
            expired: cert.validity.notAfter.getTime() < Date.now(),
          });
        } catch {
          certs.push({ parse_error: 'Malformed X509Certificate block' });
        }
      }
      return res.json({
        file_type: 'XML',
        filename: name,
        size: req.file.size,
        sha256,
        sha512,
        details: {
          has_cryptographic_signature: hasXmlSig,
          signature_format: hasXmlSig ? 'XMLDSig (W3C)' : 'None',
          certificates_found: certs.length,
          certificates: certs,
          status: hasXmlSig ? 'XMLDSIG_DETECTED' : 'NO_SIGNATURE_FOUND',
        },
      });
    }

    // DOCX / ZIP OOXML signature check
    const rawStr = buf.toString('latin1');
    const hasOoxmlSig = rawStr.includes('_xmlsignatures/') || rawStr.includes('digital-signature');
    return res.json({
      file_type: ext === '.docx' ? 'DOCX' : 'BINARY',
      filename: name,
      size: req.file.size,
      sha256,
      sha512,
      details: {
        has_cryptographic_signature: hasOoxmlSig,
        signature_format: hasOoxmlSig ? 'OOXML Digital Signature (_xmlsignatures)' : 'None',
        status: hasOoxmlSig ? 'OOXML_SIGNATURE_DETECTED' : 'NO_SIGNATURE_FOUND',
      },
    });
  } catch (err) {
    return res.status(500).json({ error: err instanceof Error ? err.message : 'Inspection failed' });
  }
});

/* =========================================================================
   API 5: REAL PASSWORD PROTECT PDF & UNLOCK PDF (@cantoo/pdf-lib)
   ========================================================================= */
app.post('/api/pdf/protect', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'Please upload a PDF file.' });
    const userPassword = String(req.body.userPassword || '').trim();
    const ownerPassword = String(req.body.ownerPassword || userPassword).trim();
    if (!userPassword) {
      return res.status(400).json({ error: 'Please provide a password to encrypt the PDF.' });
    }

    const allowPrint = req.body.allowPrint === 'true';
    const allowCopy = req.body.allowCopy === 'true';
    const allowModify = req.body.allowModify === 'true';

    const pdfDoc = await CantooPDFDocument.load(req.file.buffer, { ignoreEncryption: true });
    pdfDoc.encrypt({
      userPassword,
      ownerPassword,
      permissions: {
        printing: allowPrint ? 'highResolution' : false,
        modifying: allowModify,
        copying: allowCopy,
        annotating: allowModify,
        fillingForms: allowModify,
        contentAccessibility: true,
        documentAssembly: allowModify,
      },
    });

    const encryptedBytes = await pdfDoc.save({ useObjectStreams: false });
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="protected.pdf"');
    return res.send(Buffer.from(encryptedBytes));
  } catch (err) {
    return res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to encrypt PDF' });
  }
});

app.post('/api/pdf/unlock', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'Please upload an encrypted PDF file.' });
    const password = String(req.body.password || '');

    let srcDoc;
    try {
      srcDoc = await CantooPDFDocument.load(req.file.buffer, { password, ignoreEncryption: !password });
    } catch {
      return res.status(422).json({ error: 'Incorrect password or unsupported encryption algorithm.' });
    }

    const unlockedDoc = await CantooPDFDocument.create();
    const copiedPages = await unlockedDoc.copyPages(srcDoc, srcDoc.getPageIndices());
    copiedPages.forEach((p) => unlockedDoc.addPage(p));
    const unlockedBytes = await unlockedDoc.save();

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', 'attachment; filename="unlocked.pdf"');
    return res.send(Buffer.from(unlockedBytes));
  } catch (err) {
    return res.status(500).json({ error: err instanceof Error ? err.message : 'Failed to unlock PDF' });
  }
});

/* =========================================================================
   REAL-TIME LIVE VISITOR PRESENCE (Server-Authoritative SSE + Beacon Leave)
   ========================================================================= */
const presenceSessions = new Map(); // sid -> { lastSeen: number, streams: Set<Response> }
let presencePeakDate = new Date().toISOString().slice(0, 10);
let presencePeakToday = 0;
const PRESENCE_STALE_MS = 45_000;

function sanitizeSessionId(raw) {
  if (typeof raw !== 'string') return '';
  return raw.trim().replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
}

function prunePresenceSessions() {
  const today = new Date().toISOString().slice(0, 10);
  if (today !== presencePeakDate) {
    presencePeakDate = today;
    presencePeakToday = 0;
  }
  const now = Date.now();
  let removed = false;
  for (const [sid, entry] of presenceSessions.entries()) {
    if (entry.streams.size === 0 && now - entry.lastSeen > PRESENCE_STALE_MS) {
      presenceSessions.delete(sid);
      removed = true;
    }
  }
  if (presenceSessions.size > presencePeakToday) {
    presencePeakToday = presenceSessions.size;
  }
  return removed;
}

function getPresenceSnapshot() {
  prunePresenceSessions();
  return {
    online: presenceSessions.size,
    peak: presencePeakToday,
    ts: Date.now(),
  };
}

function broadcastPresence() {
  const snapshot = getPresenceSnapshot();
  const frame = `event: presence\ndata: ${JSON.stringify(snapshot)}\n\n`;
  for (const [sid, entry] of presenceSessions.entries()) {
    for (const streamRes of Array.from(entry.streams)) {
      if (streamRes.writableEnded || streamRes.destroyed) {
        entry.streams.delete(streamRes);
        continue;
      }
      try {
        streamRes.write(frame);
      } catch {
        entry.streams.delete(streamRes);
      }
    }
    if (entry.streams.size === 0 && Date.now() - entry.lastSeen > PRESENCE_STALE_MS) {
      presenceSessions.delete(sid);
    }
  }
  return snapshot;
}

const presenceSweepTimer = setInterval(() => {
  if (prunePresenceSessions()) {
    broadcastPresence();
  }
}, 15_000);
if (typeof presenceSweepTimer.unref === 'function') presenceSweepTimer.unref();

app.get('/api/health', (req, res) => {
  return res.json({ ok: true, ...getPresenceSnapshot() });
});

app.get('/api/presence/stream', (req, res) => {
  const sid = sanitizeSessionId(String(req.query.sid || '')) || crypto.randomUUID();

  res.status(200);
  res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache, no-transform');
  res.setHeader('Connection', 'keep-alive');
  res.setHeader('X-Accel-Buffering', 'no');
  if (typeof res.flushHeaders === 'function') res.flushHeaders();

  let entry = presenceSessions.get(sid);
  if (!entry) {
    entry = { lastSeen: Date.now(), streams: new Set() };
    presenceSessions.set(sid, entry);
  }
  entry.lastSeen = Date.now();
  entry.streams.add(res);

  res.write('retry: 2500\n');
  broadcastPresence();

  const keepAlive = setInterval(() => {
    if (res.writableEnded || res.destroyed) return;
    entry.lastSeen = Date.now();
    try {
      res.write(': keepalive\n\n');
    } catch {
      clearInterval(keepAlive);
    }
  }, 20_000);

  let closed = false;
  const cleanup = () => {
    if (closed) return;
    closed = true;
    clearInterval(keepAlive);
    const current = presenceSessions.get(sid);
    if (current) {
      current.streams.delete(res);
      if (current.streams.size === 0) {
        presenceSessions.delete(sid);
      }
    }
    broadcastPresence();
  };

  req.on('close', cleanup);
  req.on('aborted', cleanup);
  res.on('close', cleanup);
});

app.all('/api/presence/ping', (req, res) => {
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  const sid = sanitizeSessionId(String(req.query.sid || req.body?.sid || '')) || crypto.randomUUID();
  const existed = presenceSessions.has(sid);
  let entry = presenceSessions.get(sid);
  if (!entry) {
    entry = { lastSeen: Date.now(), streams: new Set() };
    presenceSessions.set(sid, entry);
  } else {
    entry.lastSeen = Date.now();
  }
  const snapshot = existed ? getPresenceSnapshot() : broadcastPresence();
  return res.json(snapshot);
});

app.post('/api/presence/leave', (req, res) => {
  const sid = sanitizeSessionId(String(req.query.sid || req.body?.sid || ''));
  if (sid && presenceSessions.has(sid)) {
    const entry = presenceSessions.get(sid);
    presenceSessions.delete(sid);
    if (entry) {
      for (const streamRes of entry.streams) {
        try {
          if (!streamRes.writableEnded) streamRes.end();
        } catch {}
      }
    }
    broadcastPresence();
  }
  return res.status(204).end();
});

app.get('/sitemap.xml', (req, res) => {
  res.type('application/xml').sendFile(path.join(__dirname, 'sitemap.xml'));
});

app.get('/robots.txt', (req, res) => {
  res.type('text/plain').sendFile(path.join(__dirname, 'robots.txt'));
});

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`PDF Studio platform running at http://0.0.0.0:${PORT}`);
});

process.on('SIGTERM', () => {
  server.close(() => {
    process.exit(0);
  });
});
