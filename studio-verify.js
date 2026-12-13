/**
 * PDF Studio — Digital Signature & Online e-Certificate Verification Engine UI
 * 1. verify-pdf-signature: Hybrid Cryptographic + AI & 100% Free Offline e-Certificate Verifier
 * 2. verify-handwritten-signature: Visual Handwritten Signature Comparison & Forgery Detection
 * 3. verify-xml-docx-integrity: PDF / XML / DOCX Cryptographic Hash & Signature Inspector
 */

const VERIFY_STUDIO_IDS = new Set([
  "verify-pdf-signature",
  "verify-handwritten-signature",
  "verify-xml-docx-integrity"
]);

window.isVerificationTool = (id) => VERIFY_STUDIO_IDS.has(id);

window.renderVerificationTool = function (tool) {
  if (tool.id === "verify-pdf-signature") return renderCertSignatureVerifier(tool);
  if (tool.id === "verify-handwritten-signature") return renderHandwrittenSigComparer(tool);
  if (tool.id === "verify-xml-docx-integrity") return renderXmlDocxIntegrityTool(tool);
  return false;
};

/* Helper: Extract plain text from PDF client-side via PDF.js for 100% free regex parser */
async function extractPdfTextClientSide(file) {
  if (file.type !== "application/pdf") return "";
  try {
    const ab = await file.arrayBuffer();
    const jsDoc = await pdfjsLib.getDocument({ data: new Uint8Array(ab) }).promise;
    const chunks = [];
    const maxPages = Math.min(jsDoc.numPages, 15);
    for (let i = 1; i <= maxPages; i++) {
      const p = await jsDoc.getPage(i);
      const tc = await p.getTextContent();
      chunks.push(tc.items.map((it) => it.str).join(" "));
    }
    return chunks.join("\n");
  } catch {
    return "";
  }
}

/* Helper: Build a clean downloadable Verification Audit Report PDF */
async function buildVerificationReportPdf(title, statusLabel, lines) {
  const doc = await PDFLib.PDFDocument.create();
  const fontBold = await doc.embedFont(PDFLib.StandardFonts.HelveticaBold);
  const fontReg = await doc.embedFont(PDFLib.StandardFonts.Helvetica);
  const fontMono = await doc.embedFont(PDFLib.StandardFonts.Courier);

  let page = doc.addPage([595.28, 841.89]);
  const { width, height } = page.getSize();

  // Header Banner
  page.drawRectangle({ x: 0, y: height - 92, width, height: 92, color: PDFLib.rgb(0.05, 0.07, 0.11) });
  page.drawText("PDF STUDIO — VERIFICATION AUDIT REPORT", { x: 40, y: height - 38, size: 14, font: fontBold, color: PDFLib.rgb(1, 1, 1) });
  page.drawText(title.slice(0, 76), { x: 40, y: height - 58, size: 10, font: fontReg, color: PDFLib.rgb(0.65, 0.72, 0.84) });
  page.drawText(`Generated: ${new Date().toISOString()}`, { x: 40, y: height - 74, size: 8.5, font: fontMono, color: PDFLib.rgb(0.55, 0.62, 0.74) });

  // Status Pill
  const isOk = /VALID|MATCH|INTACT/i.test(statusLabel) && !/INVALID|TAMPERED|EXPIRED|SUSPICIOUS|FORGERY/i.test(statusLabel);
  const isBad = /INVALID|TAMPERED|EXPIRED|SUSPICIOUS|FORGERY/i.test(statusLabel);
  const stColor = isOk ? PDFLib.rgb(0.06, 0.62, 0.36) : isBad ? PDFLib.rgb(0.82, 0.18, 0.18) : PDFLib.rgb(0.82, 0.52, 0.05);
  page.drawRectangle({ x: 40, y: height - 134, width: width - 80, height: 28, color: stColor });
  page.drawText(`VALIDATION STATUS: ${statusLabel}`, { x: 52, y: height - 124, size: 11, font: fontBold, color: PDFLib.rgb(1, 1, 1) });

  let y = height - 162;
  for (const rawLine of lines) {
    const safe = String(rawLine || "").replace(/[^\x20-\x7E]/g, " ");
    const wrapped = safe.match(/.{1,82}(\s|$)/g) || [safe];
    for (const seg of wrapped) {
      if (y < 48) {
        page = doc.addPage([595.28, 841.89]);
        y = height - 48;
      }
      const isHeading = seg.startsWith("## ");
      page.drawText(isHeading ? seg.slice(3) : seg.trimEnd(), {
        x: 40,
        y,
        size: isHeading ? 11.5 : 9.5,
        font: isHeading ? fontBold : fontMono,
        color: isHeading ? PDFLib.rgb(0.14, 0.38, 0.85) : PDFLib.rgb(0.12, 0.14, 0.18)
      });
      y -= isHeading ? 18 : 14;
    }
  }
  return await doc.save();
}

/* Helper: Stamp verification status onto copy of uploaded PDF */
async function buildStampedVerificationPdf(origBytes, statusLabel, sha256) {
  const doc = await PDFLib.PDFDocument.load(origBytes, { ignoreEncryption: true });
  const fontBold = await doc.embedFont(PDFLib.StandardFonts.HelveticaBold);
  const first = doc.getPages()[0];
  if (first) {
    const { width } = first.getSize();
    const isOk = /VALID|INTACT/i.test(statusLabel) && !/INVALID|TAMPERED|EXPIRED|SUSPICIOUS/i.test(statusLabel);
    const isBad = /INVALID|TAMPERED|EXPIRED|SUSPICIOUS/i.test(statusLabel);
    const col = isOk ? PDFLib.rgb(0.06, 0.62, 0.36) : isBad ? PDFLib.rgb(0.82, 0.18, 0.18) : PDFLib.rgb(0.82, 0.52, 0.05);
    first.drawRectangle({ x: 24, y: 14, width: width - 48, height: 24, color: PDFLib.rgb(0.96, 0.97, 0.99), borderColor: col, borderWidth: 1.2 });
    const line = `PDF STUDIO VERIFICATION: ${statusLabel} | SHA256:${String(sha256 || "").slice(0, 16)} | ${new Date().toISOString().split("T")[0]}`;
    first.drawText(line.slice(0, 96), { x: 32, y: 22, size: 8.5, font: fontBold, color: col });
  }
  return await doc.save();
}

/* =========================================================================
   1. DIGITAL SIGNATURE & ONLINE e-CERTIFICATE VERIFICATION ENGINE
   ========================================================================= */
function renderCertSignatureVerifier(tool) {
  let uploadedFile = null;
  let uploadedPdfBytes = null;
  let lastResult = null;

  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="file-workspace">
        <!-- LEFT PANEL: UPLOAD & MODE -->
        <div class="panel">
          <div class="panel-head"><span>1. Upload Signed PDF / e-Certificate</span><span id="vf-sz" class="mono-num" style="font-size:11.5px;color:var(--text-muted)">No file</span></div>
          <div class="panel-body form-card">
            <div class="drop-zone" id="vf-drop">
              <b>Drop Signed PDF or e-Certificate Image</b>
              <small>Supports DSC/eSign PDFs, Indian e-District certificates, degrees &amp; scans</small>
              <input type="file" id="vf-inp" accept="application/pdf,image/png,image/jpeg,image/webp" hidden>
            </div>
            <div id="vf-fname" style="font-size:13px;color:var(--text-muted)"></div>

            <div class="form-field">
              <label>Verification Engine Mode</label>
              <select id="vf-mode">
                <option value="hybrid">Hybrid Mode (Cryptographic PKCS#7 + AI Document &amp; Tamper Analysis)</option>
                <option value="offline">100% Free Offline Mode (Cryptographic Hash + Regex Extraction)</option>
              </select>
            </div>

            <div class="form-field">
              <label>Optional Reference Metadata to Cross-Check</label>
              <textarea id="vf-meta" rows="3" style="background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:10px;font-size:13px" placeholder="Optional: Certificate No, Applicant Name, or Issuing Authority to verify against document..."></textarea>
            </div>

            <button type="button" class="cta-pill" id="vf-run-btn" style="width:100%;justify-content:center">Verify Signature &amp; Certificate <span>→</span></button>
            <div id="vf-err" class="form-feedback err" style="display:none"></div>
          </div>
        </div>

        <!-- RIGHT PANEL: VERIFICATION DASHBOARD & DOWNLOADS -->
        <div class="panel">
          <div class="panel-head">
            <span>2. Verification &amp; Audit Report</span>
            <div class="panel-actions" id="vf-dl-actions" style="display:none">
              <button type="button" class="panel-btn" id="vf-copy-json">Copy JSON</button>
            </div>
          </div>
          <div class="panel-body" id="vf-results">
            <div style="padding:48px 20px;text-align:center;color:var(--text-muted);font-size:14px">
              Upload a signed PDF or e-Certificate on the left to inspect cryptographic integrity, CA chain, validity dates, tamper anomalies, multi-signature audit trail, and download a verification report or stamped PDF copy.
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  const drop = $("#vf-drop"), inp = $("#vf-inp");
  const pick = async (f) => {
    uploadedFile = f;
    uploadedPdfBytes = f.type === "application/pdf" ? new Uint8Array(await f.arrayBuffer()) : null;
    $("#vf-sz").textContent = formatSize(f.size);
    $("#vf-fname").textContent = `Loaded: ${f.name}`;
  };
  drop.onclick = () => inp.click();
  inp.onchange = (e) => { if (e.target.files[0]) pick(e.target.files[0]); };
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add("dragover"); };
  drop.ondragleave = () => drop.classList.remove("dragover");
  drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove("dragover"); if (e.dataTransfer.files[0]) pick(e.dataTransfer.files[0]); };

  $("#vf-run-btn").onclick = async () => {
    if (!uploadedFile) { showToast("Upload a PDF or e-Certificate image first"); return; }
    const btn = $("#vf-run-btn"), errBox = $("#vf-err");
    errBox.style.display = "none";
    btn.disabled = true; btn.textContent = "Verifying document...";

    try {
      const clientText = await extractPdfTextClientSide(uploadedFile);
      const fd = new FormData();
      fd.append("file", uploadedFile);
      fd.append("mode", $("#vf-mode").value);
      fd.append("metadata", $("#vf-meta").value.trim());
      fd.append("extractedText", clientText);

      const res = await fetch("/api/verify-certificate", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Verification failed");
      lastResult = data;
      renderVerificationDashboard(data);
      showToast("Verification complete ✓");
    } catch (err) {
      errBox.style.display = "block";
      errBox.textContent = err.message;
    } finally {
      btn.disabled = false;
      btn.innerHTML = 'Verify Signature &amp; Certificate <span>→</span>';
    }
  };

  function renderVerificationDashboard(data) {
    const crypto = data.cryptographic_verification || {};
    const ai = data.ai_certificate_analysis || {};
    const off = data.offline_certificate_details || {};
    const cert = ai.certificate_details || off;
    const val = ai.validity_status || { is_expired: off.is_expired, remarks: off.validity_status };
    const sigAn = ai.signature_analysis || {};
    const tamper = ai.tamper_check || {};

    // Determine primary visual Validation Status Indicator
    let badgeClass = "warn", badgeIcon = "!", badgeTitle = "NEEDS MANUAL CHECK", badgeSub = "Verify certificate number on issuing authority portal.";
    if (crypto.status === "TAMPERED_OR_INVALID" || ai.verification_status === "SUSPICIOUS" || tamper.anomalies_detected) {
      badgeClass = "bad"; badgeIcon = "✕"; badgeTitle = "INVALID / TAMPERED / SUSPICIOUS";
      badgeSub = tamper.notes || "Integrity mismatch or document anomaly detected.";
    } else if (val.is_expired || ai.verification_status === "EXPIRED") {
      badgeClass = "bad"; badgeIcon = "✕"; badgeTitle = "EXPIRED CERTIFICATE";
      badgeSub = val.remarks || `Valid till ${cert.valid_till || "unknown"} has passed.`;
    } else if (crypto.status === "VALID_AND_TRUSTED" || (ai.verification_status === "VALID_FORMAT" && !data.ai_error)) {
      badgeClass = "ok"; badgeIcon = "✓"; badgeTitle = crypto.status === "VALID_AND_TRUSTED" ? "VALID & CRYPTOGRAPHICALLY INTACT" : "VALID FORMAT — VERIFIED";
      badgeSub = crypto.trusted_ca ? `Signed by ${crypto.signer_common_name} via ${crypto.issuer_ca}` : (sigAn.trust_note || "Formatting, expiry, and visible indicators passed checks.");
    } else if (crypto.status === "INTACT_UNTRUSTED_ROOT") {
      badgeClass = "warn"; badgeIcon = "!"; badgeTitle = "INTACT — UNKNOWN CA IDENTITY";
      badgeSub = `Document is unmodified since signing by ${crypto.signer_common_name}, but CA root needs manual trust check.`;
    }

    const colMap = {
      ok: { bg: "var(--green-soft)", fg: "var(--green)", bd: "rgba(16,185,129,0.35)" },
      warn: { bg: "var(--amber-soft)", fg: "var(--amber)", bd: "rgba(245,158,11,0.35)" },
      bad: { bg: "var(--danger-soft)", fg: "var(--danger)", bd: "rgba(239,68,68,0.35)" }
    }[badgeClass];

    const sigs = crypto.signatures || [];
    const audit = crypto.audit_trail || [];
    const cleanJsonStr = JSON.stringify({
      verification_status: ai.verification_status || badgeTitle,
      certificate_details: {
        certificate_number: cert.certificate_number || "Not detected",
        certificate_type: cert.certificate_type || "Not detected",
        holder_name: cert.holder_name || "Not detected",
        issuing_authority: cert.issuing_authority || "Not detected",
        issue_date: cert.issue_date || "N/A",
        valid_till: cert.valid_till || "N/A"
      },
      validity_status: {
        is_expired: Boolean(val.is_expired),
        remarks: val.remarks || ""
      },
      signature_analysis: {
        digital_signature_present: Boolean(crypto.has_cryptographic_signature || sigAn.digital_signature_present),
        signer_name: crypto.signer_common_name || sigAn.signer_name || "Not detected",
        signing_timestamp: crypto.signing_time || sigAn.signing_timestamp || "Not detected",
        trust_note: sigAn.trust_note || ""
      },
      tamper_check: {
        anomalies_detected: Boolean(tamper.anomalies_detected || crypto.status === "TAMPERED_OR_INVALID"),
        notes: tamper.notes || ""
      },
      cryptographic_verification: {
        status: crypto.status,
        is_intact: crypto.is_intact,
        trusted_ca: crypto.trusted_ca,
        signature_count: crypto.signature_count,
        sha256: crypto.sha256
      }
    }, null, 2);

    $("#vf-dl-actions").style.display = "flex";
    $("#vf-copy-json").onclick = () => { navigator.clipboard.writeText(cleanJsonStr); showToast("JSON copied ✓"); };

    const baseName = (data.filename || "document").replace(/\.[^.]+$/, "");

    $("#vf-results").innerHTML = `
      <!-- STATUS INDICATOR -->
      <div style="display:flex;align-items:center;gap:14px;padding:16px 18px;border-radius:12px;background:${colMap.bg};border:1px solid ${colMap.bd}">
        <div style="width:38px;height:38px;border-radius:50%;background:${colMap.fg};color:#fff;display:grid;place-items:center;font-weight:800;font-size:18px;flex:none">${badgeIcon}</div>
        <div>
          <div style="font-family:var(--font-display);font-weight:800;font-size:15.5px;color:${colMap.fg}">${escapeHtml(badgeTitle)}</div>
          <div style="font-size:13px;color:var(--text);opacity:0.9">${escapeHtml(badgeSub)}</div>
        </div>
      </div>

      ${data.ai_error ? `<div class="form-feedback err">AI Engine Note: ${escapeHtml(data.ai_error)}</div>` : ""}

      <!-- DOWNLOAD BAR WITH CUSTOM FILENAME (REPORT PDF, STAMPED PDF, JSON) -->
      <div style="padding:14px 16px;border:1px solid var(--line-strong);border-radius:10px;background:var(--bg)">
        <div style="font-size:12px;font-family:var(--font-mono);color:var(--text-muted);margin-bottom:8px">DOWNLOAD VERIFICATION OUTPUTS</div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
          <input type="text" id="vf-custom-fn" value="${escapeHtml(baseName)}-verified" style="flex:1;min-width:170px;background:var(--surface);border:1px solid var(--line);border-radius:8px;padding:7px 11px;font-size:13px" placeholder="Output base filename">
          <button type="button" class="panel-btn primary" id="vf-dl-report-pdf">Download Audit Report PDF</button>
          ${uploadedPdfBytes ? `<button type="button" class="panel-btn" id="vf-dl-stamped-pdf">Download Stamped PDF Copy</button>` : ""}
          <button type="button" class="panel-btn" id="vf-dl-json">Download JSON</button>
        </div>
      </div>

      <!-- TWO-COLUMN DETAILS -->
      <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px">
        <div class="arch-card" style="padding:16px">
          <div class="arch-card-num">01 · CRYPTOGRAPHIC &amp; CA CHAIN</div>
          <div style="font-size:12.5px;display:flex;flex-direction:column;gap:6px">
            <div><span style="color:var(--text-muted)">Status:</span> <b class="mono-num">${escapeHtml(crypto.status || "N/A")}</b></div>
            <div><span style="color:var(--text-muted)">Integrity (Intact):</span> <b>${crypto.has_cryptographic_signature ? (crypto.is_intact ? "Yes — Unmodified" : "No — Altered") : "No embedded PKCS#7"}</b></div>
            <div><span style="color:var(--text-muted)">Signer Identity:</span> <b>${escapeHtml(crypto.signer_common_name || sigAn.signer_name || "Not detected")}</b></div>
            <div><span style="color:var(--text-muted)">Issuer CA:</span> <b>${escapeHtml(crypto.issuer_ca || "Not detected")}</b></div>
            <div><span style="color:var(--text-muted)">Trusted CA Match:</span> <b>${crypto.trusted_ca ? "Recognized Licensed CA" : "Manual Root Check Required"}</b></div>
            <div><span style="color:var(--text-muted)">Signing Timestamp:</span> <b class="mono-num">${escapeHtml(crypto.signing_time || sigAn.signing_timestamp || "Not embedded")}</b></div>
            <div style="word-break:break-all"><span style="color:var(--text-muted)">SHA-256:</span> <span class="mono-num" style="font-size:11px">${escapeHtml(crypto.sha256 || "")}</span></div>
          </div>
        </div>

        <div class="arch-card" style="padding:16px">
          <div class="arch-card-num">02 · e-CERTIFICATE &amp; VALIDITY</div>
          <div style="font-size:12.5px;display:flex;flex-direction:column;gap:6px">
            <div><span style="color:var(--text-muted)">Certificate No:</span> <b class="mono-num">${escapeHtml(cert.certificate_number || "Not detected")}</b></div>
            <div><span style="color:var(--text-muted)">Type:</span> <b>${escapeHtml(cert.certificate_type || "General Document")}</b></div>
            <div><span style="color:var(--text-muted)">Holder Name:</span> <b>${escapeHtml(cert.holder_name || "Not detected")}</b></div>
            <div><span style="color:var(--text-muted)">Issuing Authority:</span> <b>${escapeHtml(cert.issuing_authority || "Not detected")}</b></div>
            <div><span style="color:var(--text-muted)">Issue Date:</span> <b class="mono-num">${escapeHtml(cert.issue_date || "N/A")}</b></div>
            <div><span style="color:var(--text-muted)">Valid Till:</span> <b class="mono-num">${escapeHtml(cert.valid_till || "N/A")}</b></div>
            <div><span style="color:var(--text-muted)">Expiry Check:</span> <b style="color:${val.is_expired ? "var(--danger)" : "var(--green)"}">${val.is_expired ? "EXPIRED" : "ACTIVE / NO EXPIRY"}</b></div>
            ${(cert.verification_url || off.verification_url) ? `<div><span style="color:var(--text-muted)">Verify URL:</span> <span class="mono-num" style="color:var(--accent);word-break:break-all">${escapeHtml(cert.verification_url || off.verification_url)}</span></div>` : ""}
          </div>
        </div>
      </div>

      <!-- TAMPER CHECK & MULTI-SIGNATURE AUDIT TRAIL -->
      <div class="arch-card" style="padding:16px">
        <div class="arch-card-num">03 · TAMPER SCREENING &amp; AUDIT TRAIL (${sigs.length} SIGNATURE${sigs.length === 1 ? "" : "S"})</div>
        <p style="font-size:13px;color:var(--text-muted);margin-bottom:10px">${escapeHtml(tamper.notes || "No tamper anomalies flagged.")}</p>
        <div style="display:flex;flex-direction:column;gap:6px">
          ${audit.map((a) => `
            <div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;padding:8px 10px;border:1px solid var(--line);border-radius:8px;background:var(--bg);font-size:12px">
              <div><b>#${a.step} ${escapeHtml(a.action)}</b> — <span style="color:var(--text-muted)">${escapeHtml(a.detail)}</span></div>
              <span class="mono-num" style="color:var(--text-subtle)">${escapeHtml(a.timestamp)}</span>
            </div>
          `).join("")}
        </div>
      </div>

      <!-- CLEAN STRUCTURED JSON -->
      <details>
        <summary style="cursor:pointer;font-size:12.5px;font-family:var(--font-mono);color:var(--accent);margin-bottom:8px">View Structured JSON Response</summary>
        <pre class="code-block" style="margin:0;max-height:260px">${escapeHtml(cleanJsonStr)}</pre>
      </details>
    `;

    // Wire 3 download buttons
    $("#vf-dl-json").onclick = () => {
      const fn = ($("#vf-custom-fn").value.trim() || `${baseName}-verified`) + ".json";
      const blob = new Blob([cleanJsonStr], { type: "application/json" });
      const u = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = u; a.download = fn; a.click(); URL.revokeObjectURL(u);
      showToast(`Downloaded ${fn} ✓`);
    };

    $("#vf-dl-report-pdf").onclick = async () => {
      const fn = ($("#vf-custom-fn").value.trim() || `${baseName}-verified`) + "-report.pdf";
      const lines = [
        `Document: ${data.filename}`,
        `Mode: ${data.mode.toUpperCase()}`,
        `SHA-256: ${crypto.sha256 || "N/A"}`,
        "",
        "## CRYPTOGRAPHIC & CA VALIDATION",
        `Crypto Status: ${crypto.status || "N/A"}`,
        `Document Intact: ${crypto.is_intact ? "YES" : "NO / NO EMBEDDED SIG"}`,
        `Signer Common Name: ${crypto.signer_common_name || sigAn.signer_name || "Not detected"}`,
        `Issuer CA: ${crypto.issuer_ca || "Not detected"}`,
        `Signing Timestamp: ${crypto.signing_time || sigAn.signing_timestamp || "Not detected"}`,
        "",
        "## CERTIFICATE DETAILS & VALIDITY",
        `Certificate No: ${cert.certificate_number || "Not detected"}`,
        `Certificate Type: ${cert.certificate_type || "N/A"}`,
        `Holder Name: ${cert.holder_name || "Not detected"}`,
        `Issuing Authority: ${cert.issuing_authority || "Not detected"}`,
        `Issue Date: ${cert.issue_date || "N/A"}`,
        `Valid Till: ${cert.valid_till || "N/A"}`,
        `Expired: ${val.is_expired ? "YES (EXPIRED)" : "NO (ACTIVE/PERMANENT)"}`,
        `Remarks: ${val.remarks || "N/A"}`,
        "",
        "## TAMPER & ANOMALY NOTES",
        `${tamper.notes || "No anomalies detected."}`
      ];
      const pdfBytesOut = await buildVerificationReportPdf(data.filename, badgeTitle, lines);
      downloadBinary(pdfBytesOut, fn);
      showToast(`Downloaded ${fn} ✓`);
    };

    const stampedBtn = $("#vf-dl-stamped-pdf");
    if (stampedBtn && uploadedPdfBytes) {
      stampedBtn.onclick = async () => {
        const fn = ($("#vf-custom-fn").value.trim() || `${baseName}-verified`) + "-stamped.pdf";
        const stamped = await buildStampedVerificationPdf(uploadedPdfBytes, badgeTitle, crypto.sha256);
        downloadBinary(stamped, fn);
        showToast(`Downloaded ${fn} ✓`);
      };
    }
  }
}

/* =========================================================================
   2. HANDWRITTEN SIGNATURE COMPARISON & FORGERY DETECTION
   ========================================================================= */
function renderHandwrittenSigComparer(tool) {
  let refFile = null, qFile = null;
  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="file-workspace">
        <div class="panel">
          <div class="panel-head"><span>1. Upload Reference &amp; Questioned Signatures</span></div>
          <div class="panel-body form-card">
            <div class="drop-zone" id="hs-ref-drop" style="padding:20px">
              <b>Reference Signature (Known Genuine)</b>
              <small id="hs-ref-lbl">PNG, JPG, or PDF scan on file</small>
              <input type="file" id="hs-ref-inp" accept="image/*,application/pdf" hidden>
            </div>
            <div class="drop-zone" id="hs-q-drop" style="padding:20px">
              <b>Questioned Signature (To Verify)</b>
              <small id="hs-q-lbl">PNG, JPG, or PDF scan to compare</small>
              <input type="file" id="hs-q-inp" accept="image/*,application/pdf" hidden>
            </div>
            <button type="button" class="cta-pill" id="hs-run" style="width:100%;justify-content:center">Compare &amp; Screen for Forgery <span>→</span></button>
            <div id="hs-err" class="form-feedback err" style="display:none"></div>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><span>2. Forensic Visual Comparison Result</span></div>
          <div class="panel-body" id="hs-out">
            <div style="padding:48px 20px;text-align:center;color:var(--text-muted);font-size:14px">
              Upload both a Reference Signature and a Questioned Signature to analyze stroke geometry, pen pressure rhythm, and cut-and-paste forgery indicators.
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  $("#hs-ref-drop").onclick = () => $("#hs-ref-inp").click();
  $("#hs-q-drop").onclick = () => $("#hs-q-inp").click();
  $("#hs-ref-inp").onchange = (e) => { if (e.target.files[0]) { refFile = e.target.files[0]; $("#hs-ref-lbl").textContent = `Loaded: ${refFile.name}`; } };
  $("#hs-q-inp").onchange = (e) => { if (e.target.files[0]) { qFile = e.target.files[0]; $("#hs-q-lbl").textContent = `Loaded: ${qFile.name}`; } };

  $("#hs-run").onclick = async () => {
    const errEl = $("#hs-err"), btn = $("#hs-run");
    errEl.style.display = "none";
    if (!refFile || !qFile) { showToast("Upload both signatures first"); return; }
    btn.disabled = true; btn.textContent = "Analyzing stroke patterns...";
    try {
      const fd = new FormData();
      fd.append("reference", refFile);
      fd.append("questioned", qFile);
      const res = await fetch("/api/compare-signatures", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Comparison failed");
      const a = data.analysis || {};
      const verdict = a.verdict || "INCONCLUSIVE";
      const score = Number(a.similarity_score ?? 0);
      const col = verdict === "LIKELY_MATCH" ? "var(--green)" : verdict === "SUSPECTED_FORGERY" ? "var(--danger)" : "var(--amber)";

      $("#hs-out").innerHTML = `
        <div class="kpi-grid">
          <div class="kpi-card"><small>VERDICT</small><b style="color:${col};font-size:18px">${escapeHtml(verdict)}</b></div>
          <div class="kpi-card"><small>SIMILARITY SCORE</small><b>${score}%</b></div>
          <div class="kpi-card"><small>CUT &amp; PASTE FLAG</small><b style="font-size:18px;color:${a.cut_paste_suspected ? "var(--danger)" : "var(--green)"}">${a.cut_paste_suspected ? "SUSPECTED" : "NOT DETECTED"}</b></div>
        </div>
        <div class="arch-card" style="padding:16px">
          <div class="arch-card-num">STROKE &amp; PRESSURE ANALYSIS</div>
          <p style="font-size:13.5px;margin-bottom:8px"><b>Stroke Patterns:</b> ${escapeHtml(a.stroke_analysis || "")}</p>
          <p style="font-size:13.5px;margin-bottom:8px"><b>Pressure &amp; Rhythm:</b> ${escapeHtml(a.pressure_and_rhythm || "")}</p>
          <p style="font-size:13.5px"><b>Recommendation:</b> ${escapeHtml(a.summary_recommendation || "")}</p>
        </div>
        ${(a.fraud_indicators && a.fraud_indicators.length) ? `
          <div class="arch-card" style="padding:16px">
            <div class="arch-card-num">ANOMALY / FRAUD INDICATORS</div>
            <ul style="margin-left:18px;font-size:13px;color:var(--text-muted);line-height:1.65">
              ${a.fraud_indicators.map((x) => `<li>${escapeHtml(x)}</li>`).join("")}
            </ul>
          </div>
        ` : ""}
        ${renderDownloadCardHtml("hs", "signature-comparison-report.pdf")}
      `;
      const pdfReport = await buildVerificationReportPdf(
        `${refFile.name} vs ${qFile.name}`,
        `${verdict} (${score}%)`,
        [
          `Reference File: ${refFile.name}`,
          `Questioned File: ${qFile.name}`,
          `Similarity Score: ${score}%`,
          `Cut-and-Paste Suspected: ${a.cut_paste_suspected ? "YES" : "NO"}`,
          "",
          "## STROKE ANALYSIS",
          a.stroke_analysis || "N/A",
          "",
          "## PRESSURE & RHYTHM",
          a.pressure_and_rhythm || "N/A",
          "",
          "## RECOMMENDATION",
          a.summary_recommendation || "N/A"
        ]
      );
      bindDownloadCard("hs", pdfReport, "signature-comparison-report.pdf", `Audit Report PDF · ${formatSize(pdfReport.length)}`);
      showToast("Signature comparison complete ✓");
    } catch (err) {
      errEl.style.display = "block"; errEl.textContent = err.message;
    } finally {
      btn.disabled = false; btn.innerHTML = 'Compare &amp; Screen for Forgery <span>→</span>';
    }
  };
}

/* =========================================================================
   3. DOCUMENT HASH & SIGNATURE INSPECTOR (PDF / XML / DOCX)
   ========================================================================= */
function renderXmlDocxIntegrityTool(tool) {
  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="file-workspace">
        <div class="panel">
          <div class="panel-head"><span>Upload PDF, XML, or DOCX</span></div>
          <div class="panel-body">
            <div class="drop-zone" id="xd-drop">
              <b>Drop Signed PDF, XML (XMLDSig), or DOCX</b>
              <small>Computes SHA-256 / SHA-512 hashes &amp; inspects embedded signatures</small>
              <input type="file" id="xd-inp" accept=".pdf,.xml,.docx" hidden>
            </div>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><span>Cryptographic Integrity Report</span></div>
          <div class="panel-body" id="xd-out">
            <div style="color:var(--text-muted);padding:32px;text-align:center">Drop a PDF, XML, or DOCX file to inspect hashes and embedded digital certificates.</div>
          </div>
        </div>
      </div>
    </div>
  `;

  const inspect = async (f) => {
    showToast(`Inspecting ${f.name}...`);
    const fd = new FormData(); fd.append("file", f);
    const res = await fetch("/api/verify-document-integrity", { method: "POST", body: fd });
    const data = await res.json();
    if (!res.ok) { showToast(data.error || "Failed"); return; }
    const jsonStr = JSON.stringify(data, null, 2);
    $("#xd-out").innerHTML = `
      <div class="kpi-grid">
        <div class="kpi-card"><small>FILE TYPE</small><b>${escapeHtml(data.file_type)}</b></div>
        <div class="kpi-card"><small>SIGNATURE STATUS</small><b style="font-size:15px">${escapeHtml(data.details?.status || "N/A")}</b></div>
      </div>
      <pre class="code-block" style="max-height:300px">${escapeHtml(jsonStr)}</pre>
      ${renderDownloadCardHtml("xd", `${f.name.replace(/\.[^.]+$/, "")}-integrity-report.json`)}
    `;
    bindDownloadCard("xd", new Blob([jsonStr], { type: "application/json" }), `${f.name.replace(/\.[^.]+$/, "")}-integrity.json`, `SHA-256 Verified · JSON`);
    showToast("Inspection complete ✓");
  };

  const drop = $("#xd-drop"), inp = $("#xd-inp");
  drop.onclick = () => inp.click();
  inp.onchange = (e) => { if (e.target.files[0]) inspect(e.target.files[0]); };
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add("dragover"); };
  drop.ondragleave = () => drop.classList.remove("dragover");
  drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove("dragover"); if (e.dataTransfer.files[0]) inspect(e.dataTransfer.files[0]); };
}
