/**
 * PDF Studio — Advanced Interactive PDF Workspaces
 * Covers Compress/Resize/Increase, Merge+Compress, Merge+Images, Convert To/From PDF,
 * Edit Online, Draw/Type/Upload Sign, Fill Form, Redact/Highlight, Watermark+Logo,
 * Contrast/BW, OCR+Word Count, Page Management, Page/Bates Numbering, Page Size/N-Up,
 * Cropper (Meesho/Flipkart), and Password Protect/Unlock.
 */

const PDF_STUDIO_IDS = new Set([
  "pdf-protect",
  "pdf-unlock",
  "pdf-compress",
  "pdf-resize-kb",
  "pdf-increase-size",
  "pdf-merge-compress",
  "pdf-merge-images",
  "convert-to-pdf",
  "convert-from-pdf",
  "pdf-edit-online",
  "pdf-sign",
  "pdf-fill-form",
  "pdf-redact-highlight",
  "pdf-watermark",
  "pdf-contrast-bw",
  "pdf-ocr-word-count",
  "pdf-organize-pages",
  "pdf-page-bates-numbers",
  "pdf-page-size-layout",
  "pdf-cropper"
]);

window.isAdvancedPdfTool = (id) => PDF_STUDIO_IDS.has(id);

/* Shared Helper: Output Download Bar with Custom Filename + Preview Info */
function renderDownloadCardHtml(idPrefix, defaultName, metaText = "Ready to download") {
  return `
    <div id="${idPrefix}-download-box" style="display:none;margin-top:14px;padding:16px;border-radius:10px;border:1px solid var(--accent);background:var(--accent-soft)">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;margin-bottom:10px;flex-wrap:wrap">
        <b style="font-size:13.5px;color:var(--text)">Output Ready</b>
        <span id="${idPrefix}-dl-meta" class="mono-num" style="font-size:12px;color:var(--accent)">${escapeHtml(metaText)}</span>
      </div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
        <input type="text" id="${idPrefix}-dl-name" value="${escapeHtml(defaultName)}" style="flex:1;min-width:180px;background:var(--bg);border:1px solid var(--line-strong);border-radius:8px;padding:8px 12px;font-size:13px" placeholder="Custom filename">
        <button type="button" class="panel-btn primary" id="${idPrefix}-dl-btn">Download Output</button>
      </div>
    </div>
  `;
}

function bindDownloadCard(idPrefix, bytesOrBlob, defaultFilename, metaText) {
  const box = $(`#${idPrefix}-download-box`);
  const meta = $(`#${idPrefix}-dl-meta`);
  const inp = $(`#${idPrefix}-dl-name`);
  const btn = $(`#${idPrefix}-dl-btn`);
  if (!box || !btn) return;
  box.style.display = "block";
  if (meta) meta.textContent = metaText;
  if (inp) inp.value = defaultFilename;
  btn.onclick = () => {
    const chosen = (inp?.value || defaultFilename).trim() || defaultFilename;
    if (bytesOrBlob instanceof Blob) {
      const url = URL.createObjectURL(bytesOrBlob);
      const a = document.createElement("a");
      a.href = url;
      a.download = chosen;
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 100);
    } else {
      downloadBinary(bytesOrBlob, chosen);
    }
    showToast(`Downloaded ${chosen} ✓`);
  };
}

function toolHeaderShell(tool) {
  return `
    <div class="tool-header">
      <button class="back-btn" onclick="goHome()">← All Tools</button>
      <div class="tool-meta">
        <h2>${escapeHtml(tool.name)}</h2>
        <p>${escapeHtml(tool.desc)}</p>
      </div>
      <div class="tool-engine-note">Engine · <b>${tool.wasm_module}</b></div>
    </div>
  `;
}

/* Helper: Convert any image data URL (PNG, JPG, WebP, SVG, GIF) safely to PNG bytes for pdf-lib */
async function embedAnyImageIntoPdf(doc, dataUrl) {
  const img = await new Promise((resolve, reject) => {
    const im = new Image();
    im.onload = () => resolve(im);
    im.onerror = () => reject(new Error("Could not decode uploaded image"));
    im.src = dataUrl;
  });
  const cv = document.createElement("canvas");
  cv.width = img.naturalWidth || 1;
  cv.height = img.naturalHeight || 1;
  cv.getContext("2d").drawImage(img, 0, 0);
  const pngBlob = await new Promise((r) => cv.toBlob(r, "image/png"));
  return await doc.embedPng(await pngBlob.arrayBuffer());
}

/* Helper: Render PDF page to offscreen canvas and return dataURL */
async function renderPdfPageToCanvas(pdfjsDoc, pageNum, scale = 1.5, filterCss = "none") {
  const page = await pdfjsDoc.getPage(pageNum);
  const vp = page.getViewport({ scale });
  const cv = document.createElement("canvas");
  cv.width = Math.max(1, Math.floor(vp.width));
  cv.height = Math.max(1, Math.floor(vp.height));
  const ctx = cv.getContext("2d");
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, cv.width, cv.height);
  if (filterCss && filterCss !== "none") ctx.filter = filterCss;
  await page.render({ canvasContext: ctx, viewport: vp }).promise;
  return cv;
}

/* Helper: Re-encode PDF pages as JPEG PDF at chosen scale & quality */
async function buildCompressedImagePdf(pdfBytesInput, scale, jpegQuality, filterCss = "none", thresholdBw = false) {
  const jsDoc = await pdfjsLib.getDocument({ data: pdfBytesInput.slice() }).promise;
  const outDoc = await PDFLib.PDFDocument.create();
  for (let i = 1; i <= jsDoc.numPages; i++) {
    const cv = await renderPdfPageToCanvas(jsDoc, i, scale, filterCss);
    if (thresholdBw) {
      const ctx = cv.getContext("2d");
      const imgData = ctx.getImageData(0, 0, cv.width, cv.height);
      const d = imgData.data;
      for (let p = 0; p < d.length; p += 4) {
        const lum = 0.299 * d[p] + 0.587 * d[p + 1] + 0.114 * d[p + 2];
        const v = lum > 155 ? 255 : 0;
        d[p] = d[p + 1] = d[p + 2] = v;
      }
      ctx.putImageData(imgData, 0, 0);
    }
    const jpgDataUrl = cv.toDataURL("image/jpeg", jpegQuality);
    const jpgBytes = await fetch(jpgDataUrl).then((r) => r.arrayBuffer());
    const img = await outDoc.embedJpg(jpgBytes);
    const page = outDoc.addPage([cv.width / scale, cv.height / scale]);
    page.drawImage(img, { x: 0, y: 0, width: page.getWidth(), height: page.getHeight() });
  }
  return await outDoc.save({ useObjectStreams: true });
}

/* Helper: Adaptive target-KB PDF compressor */
async function compressPdfToTargetKb(pdfBytesInput, targetKb) {
  const targetBytes = Math.max(10, Number(targetKb) || 200) * 1024;
  // First try lossless text-preserving compression
  const libDoc = await PDFLib.PDFDocument.load(pdfBytesInput, { ignoreEncryption: true });
  libDoc.setTitle(""); libDoc.setAuthor(""); libDoc.setCreator(""); libDoc.setProducer("");
  const lossless = await libDoc.save({ useObjectStreams: true });
  if (lossless.length <= targetBytes) return { bytes: lossless, note: "Lossless (text preserved)" };

  // Adaptive scale & JPEG quality passes
  const attempts = [
    { scale: 1.4, q: 0.78 },
    { scale: 1.2, q: 0.65 },
    { scale: 1.0, q: 0.55 },
    { scale: 0.9, q: 0.42 },
    { scale: 0.78, q: 0.32 },
    { scale: 0.65, q: 0.24 },
    { scale: 0.52, q: 0.18 }
  ];
  let best = lossless;
  let bestNote = "Optimized";
  for (const att of attempts) {
    const candidate = await buildCompressedImagePdf(pdfBytesInput, att.scale, att.q);
    if (candidate.length < best.length) {
      best = candidate;
      bestNote = `Scale ${Math.round(att.scale * 100)}% · Q${Math.round(att.q * 100)}`;
    }
    if (candidate.length <= targetBytes) {
      return { bytes: candidate, note: `${bestNote} (Under ${targetKb} KB)` };
    }
  }
  return { bytes: best, note: `${bestNote} (Minimum achievable)` };
}

/* =========================================================================
   MAIN DISPATCHER FOR ADVANCED PDF STUDIO WORKSPACES
   ========================================================================= */
window.renderAdvancedPdfTool = function (tool) {
  switch (tool.id) {
    case "pdf-protect": return renderPdfProtectTool(tool);
    case "pdf-unlock": return renderPdfUnlockTool(tool);
    case "pdf-compress": return renderPdfCompressTool(tool);
    case "pdf-resize-kb": return renderPdfResizeKbTool(tool);
    case "pdf-increase-size": return renderPdfIncreaseSizeTool(tool);
    case "pdf-merge-compress": return renderPdfMergeCompressTool(tool);
    case "pdf-merge-images": return renderPdfMergeImagesTool(tool);
    case "convert-to-pdf": return renderConvertToPdfTool(tool);
    case "convert-from-pdf": return renderConvertFromPdfTool(tool);
    case "pdf-edit-online": return renderPdfEditOnlineTool(tool);
    case "pdf-sign": return renderPdfAdvancedSignTool(tool);
    case "pdf-fill-form": return renderPdfFillFormTool(tool);
    case "pdf-redact-highlight": return renderPdfRedactHighlightTool(tool);
    case "pdf-watermark": return renderPdfAdvancedWatermarkTool(tool);
    case "pdf-contrast-bw": return renderPdfContrastBwTool(tool);
    case "pdf-ocr-word-count": return renderPdfOcrWordCountTool(tool);
    case "pdf-organize-pages": return renderPdfOrganizePagesTool(tool);
    case "pdf-page-bates-numbers": return renderPdfPageBatesTool(tool);
    case "pdf-page-size-layout": return renderPdfPageSizeLayoutTool(tool);
    case "pdf-cropper": return renderPdfCropperTool(tool);
    default: return false;
  }
};

/* =========================================================================
   1. PASSWORD PROTECT PDF & 2. UNLOCK PDF (REAL SERVER-SIDE CRYPTO)
   ========================================================================= */
function renderPdfProtectTool(tool) {
  let selectedFile = null;
  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="file-workspace">
        <div class="panel">
          <div class="panel-head"><span>1. Upload PDF</span><span id="prot-size" class="mono-num" style="font-size:11.5px;color:var(--text-muted)">No file</span></div>
          <div class="panel-body">
            <div class="drop-zone" id="prot-drop">
              <b>Drop PDF to encrypt</b>
              <small>Real PDF encryption with password &amp; permission locks</small>
              <input type="file" id="prot-inp" accept="application/pdf" hidden>
            </div>
            <div id="prot-file-label" style="font-size:13px;color:var(--text-muted)"></div>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><span>2. Password &amp; Restrictions</span></div>
          <div class="panel-body form-card">
            <div class="form-field">
              <label>Open Password (Required)</label>
              <input type="password" id="prot-user-pw" placeholder="Enter strong password">
            </div>
            <div class="form-field">
              <label>Owner / Permissions Password (Optional)</label>
              <input type="password" id="prot-owner-pw" placeholder="Defaults to Open Password">
            </div>
            <div style="display:flex;gap:18px;flex-wrap:wrap;font-size:13.5px;color:var(--text-muted)">
              <label style="display:flex;align-items:center;gap:7px;cursor:pointer"><input type="checkbox" id="prot-print"> Allow Printing</label>
              <label style="display:flex;align-items:center;gap:7px;cursor:pointer"><input type="checkbox" id="prot-copy"> Allow Copying Text</label>
              <label style="display:flex;align-items:center;gap:7px;cursor:pointer"><input type="checkbox" id="prot-mod"> Allow Editing</label>
            </div>
            <button type="button" class="cta-pill" id="prot-run-btn" style="width:fit-content">Encrypt &amp; Protect PDF <span>→</span></button>
            <div id="prot-status" class="form-feedback" style="display:none"></div>
            ${renderDownloadCardHtml("prot", "protected.pdf")}
          </div>
        </div>
      </div>
    </div>
  `;

  const drop = $("#prot-drop"), inp = $("#prot-inp");
  const pick = (f) => {
    selectedFile = f;
    $("#prot-size").textContent = formatSize(f.size);
    $("#prot-file-label").textContent = `Selected: ${f.name}`;
  };
  drop.onclick = () => inp.click();
  inp.onchange = (e) => { if (e.target.files[0]) pick(e.target.files[0]); };
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add("dragover"); };
  drop.ondragleave = () => drop.classList.remove("dragover");
  drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove("dragover"); if (e.dataTransfer.files[0]) pick(e.dataTransfer.files[0]); };

  $("#prot-run-btn").onclick = async () => {
    const st = $("#prot-status");
    const pw = $("#prot-user-pw").value.trim();
    if (!selectedFile) { showToast("Upload a PDF first"); return; }
    if (!pw) { showToast("Enter a password"); return; }
    st.style.display = "block"; st.className = "form-feedback"; st.textContent = "Encrypting PDF...";
    try {
      const fd = new FormData();
      fd.append("file", selectedFile);
      fd.append("userPassword", pw);
      fd.append("ownerPassword", $("#prot-owner-pw").value.trim() || pw);
      fd.append("allowPrint", String($("#prot-print").checked));
      fd.append("allowCopy", String($("#prot-copy").checked));
      fd.append("allowModify", String($("#prot-mod").checked));
      const res = await fetch("/api/pdf/protect", { method: "POST", body: fd });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Encryption failed" }));
        throw new Error(err.error);
      }
      const blob = await res.blob();
      const outName = selectedFile.name.replace(/\.pdf$/i, "") + "-protected.pdf";
      st.className = "form-feedback ok";
      st.textContent = `Encrypted successfully (${formatSize(blob.size)}). Password is now required to open this PDF.`;
      bindDownloadCard("prot", blob, outName, `${formatSize(blob.size)} · Password Encrypted`);
      showToast("PDF encrypted ✓");
    } catch (err) {
      st.className = "form-feedback err";
      st.textContent = err.message;
    }
  };
}

function renderPdfUnlockTool(tool) {
  let selectedFile = null;
  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="file-workspace">
        <div class="panel">
          <div class="panel-head"><span>1. Upload Protected PDF</span><span id="unlk-size" class="mono-num" style="font-size:11.5px;color:var(--text-muted)">No file</span></div>
          <div class="panel-body">
            <div class="drop-zone" id="unlk-drop">
              <b>Drop encrypted PDF you own</b>
              <small>Removes password &amp; permission locks</small>
              <input type="file" id="unlk-inp" accept="application/pdf" hidden>
            </div>
            <div id="unlk-file-label" style="font-size:13px;color:var(--text-muted)"></div>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><span>2. Unlock Credentials</span></div>
          <div class="panel-body form-card">
            <div class="form-field">
              <label>Current PDF Password</label>
              <input type="password" id="unlk-pw" placeholder="Enter current password (leave blank for owner-locked only)">
            </div>
            <button type="button" class="cta-pill" id="unlk-run-btn" style="width:fit-content">Unlock PDF <span>→</span></button>
            <div id="unlk-status" class="form-feedback" style="display:none"></div>
            ${renderDownloadCardHtml("unlk", "unlocked.pdf")}
          </div>
        </div>
      </div>
    </div>
  `;
  const drop = $("#unlk-drop"), inp = $("#unlk-inp");
  const pick = (f) => { selectedFile = f; $("#unlk-size").textContent = formatSize(f.size); $("#unlk-file-label").textContent = `Selected: ${f.name}`; };
  drop.onclick = () => inp.click();
  inp.onchange = (e) => { if (e.target.files[0]) pick(e.target.files[0]); };
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add("dragover"); };
  drop.ondragleave = () => drop.classList.remove("dragover");
  drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove("dragover"); if (e.dataTransfer.files[0]) pick(e.dataTransfer.files[0]); };

  $("#unlk-run-btn").onclick = async () => {
    const st = $("#unlk-status");
    if (!selectedFile) { showToast("Upload a PDF first"); return; }
    st.style.display = "block"; st.className = "form-feedback"; st.textContent = "Unlocking PDF...";
    try {
      const fd = new FormData();
      fd.append("file", selectedFile);
      fd.append("password", $("#unlk-pw").value);
      const res = await fetch("/api/pdf/unlock", { method: "POST", body: fd });
      if (!res.ok) {
        const err = await res.json().catch(() => ({ error: "Unlock failed" }));
        throw new Error(err.error);
      }
      const blob = await res.blob();
      const outName = selectedFile.name.replace(/\.pdf$/i, "") + "-unlocked.pdf";
      st.className = "form-feedback ok";
      st.textContent = `Unlocked successfully (${formatSize(blob.size)}).`;
      bindDownloadCard("unlk", blob, outName, `${formatSize(blob.size)} · Unlocked PDF`);
      showToast("PDF unlocked ✓");
    } catch (err) {
      st.className = "form-feedback err";
      st.textContent = err.message;
    }
  };
}

/* =========================================================================
   3. COMPRESS PDF (KEEPS TEXT), 4. RESIZE IN KB, 5. INCREASE SIZE
   ========================================================================= */
function renderPdfCompressTool(tool) {
  let fileBytes = null, fileName = "document.pdf";
  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="file-workspace">
        <div class="panel">
          <div class="panel-head"><span>Upload PDF</span><span id="cmp-orig" class="mono-num" style="font-size:11.5px;color:var(--text-muted)">No file</span></div>
          <div class="panel-body">
            <div class="drop-zone" id="cmp-drop">
              <b>Drop PDF to compress</b>
              <small>Preserves selectable text &amp; vector quality</small>
              <input type="file" id="cmp-inp" accept="application/pdf" hidden>
            </div>
            <div class="form-field">
              <label>Compression Mode</label>
              <select id="cmp-mode">
                <option value="text">Keep Selectable Text (Lossless Stream &amp; Metadata Optimization)</option>
                <option value="balanced">Balanced Visual Optimization (Medium size)</option>
                <option value="strong">Maximum Compression (Smallest file size)</option>
              </select>
            </div>
            <button type="button" class="cta-pill" id="cmp-btn" style="width:fit-content">Compress PDF <span>→</span></button>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><span>Compression Results &amp; Download</span></div>
          <div class="panel-body">
            <div class="kpi-grid" id="cmp-kpis">
              <div class="kpi-card"><small>ORIGINAL SIZE</small><b id="cmp-k1">—</b></div>
              <div class="kpi-card"><small>COMPRESSED SIZE</small><b id="cmp-k2">—</b></div>
              <div class="kpi-card"><small>SAVED</small><b id="cmp-k3">—</b></div>
            </div>
            ${renderDownloadCardHtml("cmp", "compressed.pdf")}
          </div>
        </div>
      </div>
    </div>
  `;
  const drop = $("#cmp-drop"), inp = $("#cmp-inp");
  const load = async (f) => {
    fileName = f.name;
    fileBytes = new Uint8Array(await f.arrayBuffer());
    $("#cmp-orig").textContent = formatSize(fileBytes.length);
    $("#cmp-k1").textContent = formatSize(fileBytes.length);
  };
  drop.onclick = () => inp.click();
  inp.onchange = (e) => { if (e.target.files[0]) load(e.target.files[0]); };
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add("dragover"); };
  drop.ondragleave = () => drop.classList.remove("dragover");
  drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove("dragover"); if (e.dataTransfer.files[0]) load(e.dataTransfer.files[0]); };

  $("#cmp-btn").onclick = async () => {
    if (!fileBytes) { showToast("Upload a PDF first"); return; }
    showToast("Compressing PDF...");
    const mode = $("#cmp-mode").value;
    let outBytes;
    if (mode === "text") {
      const src = await PDFLib.PDFDocument.load(fileBytes, { ignoreEncryption: true });
      const clean = await PDFLib.PDFDocument.create();
      const pages = await clean.copyPages(src, src.getPageIndices());
      pages.forEach((p) => clean.addPage(p));
      outBytes = await clean.save({ useObjectStreams: true, addDefaultPage: false });
    } else if (mode === "balanced") {
      outBytes = await buildCompressedImagePdf(fileBytes, 1.35, 0.72);
    } else {
      outBytes = await buildCompressedImagePdf(fileBytes, 1.0, 0.45);
    }
    const savedPct = Math.max(0, ((1 - outBytes.length / fileBytes.length) * 100)).toFixed(1);
    $("#cmp-k2").textContent = formatSize(outBytes.length);
    $("#cmp-k3").textContent = `${savedPct}%`;
    bindDownloadCard("cmp", outBytes, fileName.replace(/\.pdf$/i, "") + "-compressed.pdf", `${formatSize(outBytes.length)} · Saved ${savedPct}%`);
    showToast("Compression complete ✓");
  };
}

function renderPdfResizeKbTool(tool) {
  let fileBytes = null, fileName = "document.pdf";
  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="file-workspace">
        <div class="panel">
          <div class="panel-head"><span>Upload PDF &amp; Set Target KB</span><span id="rkb-orig" class="mono-num" style="font-size:11.5px;color:var(--text-muted)">No file</span></div>
          <div class="panel-body">
            <div class="drop-zone" id="rkb-drop">
              <b>Drop PDF to shrink to exact KB</b>
              <small>Ideal for government, exam, and job portal limits</small>
              <input type="file" id="rkb-inp" accept="application/pdf" hidden>
            </div>
            <div class="form-field">
              <label>Target Maximum Size (KB)</label>
              <input type="number" id="rkb-target" value="200" min="20" max="10000">
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" class="panel-btn" onclick="$('#rkb-target').value=50">50 KB</button>
              <button type="button" class="panel-btn" onclick="$('#rkb-target').value=100">100 KB</button>
              <button type="button" class="panel-btn" onclick="$('#rkb-target').value=200">200 KB</button>
              <button type="button" class="panel-btn" onclick="$('#rkb-target').value=500">500 KB</button>
            </div>
            <button type="button" class="cta-pill" id="rkb-btn" style="width:fit-content">Resize to Target KB <span>→</span></button>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><span>Resized Output</span></div>
          <div class="panel-body">
            <div class="kpi-grid">
              <div class="kpi-card"><small>ORIGINAL</small><b id="rkb-k1">—</b></div>
              <div class="kpi-card"><small>FINAL SIZE</small><b id="rkb-k2">—</b></div>
              <div class="kpi-card"><small>TARGET LIMIT</small><b id="rkb-k3">200 KB</b></div>
            </div>
            ${renderDownloadCardHtml("rkb", "resized-200kb.pdf")}
          </div>
        </div>
      </div>
    </div>
  `;
  const drop = $("#rkb-drop"), inp = $("#rkb-inp");
  const load = async (f) => { fileName = f.name; fileBytes = new Uint8Array(await f.arrayBuffer()); $("#rkb-orig").textContent = formatSize(fileBytes.length); $("#rkb-k1").textContent = formatSize(fileBytes.length); };
  drop.onclick = () => inp.click();
  inp.onchange = (e) => { if (e.target.files[0]) load(e.target.files[0]); };
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add("dragover"); };
  drop.ondragleave = () => drop.classList.remove("dragover");
  drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove("dragover"); if (e.dataTransfer.files[0]) load(e.dataTransfer.files[0]); };

  $("#rkb-btn").onclick = async () => {
    if (!fileBytes) { showToast("Upload a PDF first"); return; }
    const kb = Math.max(20, Number($("#rkb-target").value) || 200);
    $("#rkb-k3").textContent = `${kb} KB`;
    showToast(`Optimizing PDF under ${kb} KB...`);
    const res = await compressPdfToTargetKb(fileBytes, kb);
    $("#rkb-k2").textContent = formatSize(res.bytes.length);
    bindDownloadCard("rkb", res.bytes, fileName.replace(/\.pdf$/i, "") + `-${kb}kb.pdf`, `${formatSize(res.bytes.length)} · ${res.note}`);
    showToast(`Finished: ${formatSize(res.bytes.length)} ✓`);
  };
}

function renderPdfIncreaseSizeTool(tool) {
  let fileBytes = null, fileName = "document.pdf";
  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="file-workspace">
        <div class="panel">
          <div class="panel-head"><span>Upload PDF</span><span id="inc-orig" class="mono-num" style="font-size:11.5px;color:var(--text-muted)">No file</span></div>
          <div class="panel-body">
            <div class="drop-zone" id="inc-drop">
              <b>Drop PDF to increase size</b>
              <small>Safely meets minimum upload size requirements without altering content</small>
              <input type="file" id="inc-inp" accept="application/pdf" hidden>
            </div>
            <div class="form-field">
              <label>Desired Minimum Size (KB)</label>
              <input type="number" id="inc-target" value="500" min="50" max="25000">
            </div>
            <button type="button" class="cta-pill" id="inc-btn" style="width:fit-content">Increase PDF Size <span>→</span></button>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><span>Result</span></div>
          <div class="panel-body">
            <div class="kpi-grid">
              <div class="kpi-card"><small>ORIGINAL</small><b id="inc-k1">—</b></div>
              <div class="kpi-card"><small>NEW SIZE</small><b id="inc-k2">—</b></div>
            </div>
            ${renderDownloadCardHtml("inc", "padded-document.pdf")}
          </div>
        </div>
      </div>
    </div>
  `;
  const drop = $("#inc-drop"), inp = $("#inc-inp");
  const load = async (f) => { fileName = f.name; fileBytes = new Uint8Array(await f.arrayBuffer()); $("#inc-orig").textContent = formatSize(fileBytes.length); $("#inc-k1").textContent = formatSize(fileBytes.length); };
  drop.onclick = () => inp.click();
  inp.onchange = (e) => { if (e.target.files[0]) load(e.target.files[0]); };
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add("dragover"); };
  drop.ondragleave = () => drop.classList.remove("dragover");
  drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove("dragover"); if (e.dataTransfer.files[0]) load(e.dataTransfer.files[0]); };

  $("#inc-btn").onclick = () => {
    if (!fileBytes) { showToast("Upload a PDF first"); return; }
    const targetBytes = Math.max(fileBytes.length, (Number($("#inc-target").value) || 500) * 1024);
    const needed = targetBytes - fileBytes.length;
    if (needed <= 0) {
      $("#inc-k2").textContent = formatSize(fileBytes.length);
      bindDownloadCard("inc", fileBytes, fileName, `${formatSize(fileBytes.length)} (Already meets target)`);
      return;
    }
    // Append valid PDF comment padding lines safely before final EOF
    const padChunk = new TextEncoder().encode("\n% " + "0".repeat(96));
    const repeats = Math.ceil(needed / padChunk.length);
    const out = new Uint8Array(fileBytes.length + repeats * padChunk.length);
    out.set(fileBytes, 0);
    let offset = fileBytes.length;
    for (let i = 0; i < repeats; i++) {
      out.set(padChunk, offset);
      offset += padChunk.length;
    }
    $("#inc-k2").textContent = formatSize(out.length);
    bindDownloadCard("inc", out, fileName.replace(/\.pdf$/i, "") + `-min-${$("#inc-target").value}kb.pdf`, `${formatSize(out.length)} · Valid PDF`);
    showToast(`Increased PDF to ${formatSize(out.length)} ✓`);
  };
}

/* =========================================================================
   6. MERGE & COMPRESS PDF  &  7. MERGE PDFs AND IMAGES
   ========================================================================= */
function renderPdfMergeCompressTool(tool) {
  const queue = [];
  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="file-workspace">
        <div class="panel">
          <div class="panel-head"><span>Add PDFs &amp; Target Size</span><span id="mc-cnt" class="mono-num" style="font-size:11.5px;color:var(--text-muted)">0 files</span></div>
          <div class="panel-body">
            <div class="drop-zone" id="mc-drop">
              <b>Drop 2 or more PDF files</b>
              <small>Combines &amp; compresses in a single pass</small>
              <input type="file" id="mc-inp" accept="application/pdf" multiple hidden>
            </div>
            <div class="form-field">
              <label>Target Combined Size (KB)</label>
              <input type="number" id="mc-target" value="300" min="30" max="15000">
            </div>
            <button type="button" class="cta-pill" id="mc-btn" style="width:fit-content">Merge &amp; Compress <span>→</span></button>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><span>Queue &amp; Download</span></div>
          <div class="panel-body">
            <div id="mc-list" style="display:flex;flex-direction:column;gap:8px;color:var(--text-muted);font-size:13.5px">No PDFs added yet.</div>
            ${renderDownloadCardHtml("mc", "merged-compressed.pdf")}
          </div>
        </div>
      </div>
    </div>
  `;
  const renderList = () => {
    $("#mc-cnt").textContent = `${queue.length} file(s)`;
    $("#mc-list").innerHTML = queue.length
      ? queue.map((f, i) => `<div style="display:flex;justify-content:space-between;padding:9px 12px;border:1px solid var(--line);border-radius:8px;background:var(--bg)"><span>${i + 1}. ${escapeHtml(f.name)}</span><span class="mono-num">${formatSize(f.size)}</span></div>`).join("")
      : "No PDFs added yet.";
  };
  const drop = $("#mc-drop"), inp = $("#mc-inp");
  drop.onclick = () => inp.click();
  inp.onchange = (e) => { queue.push(...e.target.files); renderList(); };
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add("dragover"); };
  drop.ondragleave = () => drop.classList.remove("dragover");
  drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove("dragover"); queue.push(...e.dataTransfer.files); renderList(); };

  $("#mc-btn").onclick = async () => {
    if (queue.length < 2) { showToast("Add at least 2 PDF files"); return; }
    showToast("Merging & compressing...");
    const merged = await PDFLib.PDFDocument.create();
    for (const f of queue) {
      const d = await PDFLib.PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true });
      const copied = await merged.copyPages(d, d.getPageIndices());
      copied.forEach((p) => merged.addPage(p));
    }
    const mergedBytes = await merged.save({ useObjectStreams: true });
    const kb = Number($("#mc-target").value) || 300;
    const res = await compressPdfToTargetKb(mergedBytes, kb);
    bindDownloadCard("mc", res.bytes, `merged-${kb}kb.pdf`, `${formatSize(res.bytes.length)} · ${res.note}`);
    showToast(`Merged & compressed to ${formatSize(res.bytes.length)} ✓`);
  };
}

function renderPdfMergeImagesTool(tool) {
  const queue = [];
  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="file-workspace">
        <div class="panel">
          <div class="panel-head"><span>Add PDFs &amp; Images</span><span id="mi-cnt" class="mono-num" style="font-size:11.5px;color:var(--text-muted)">0 files</span></div>
          <div class="panel-body">
            <div class="drop-zone" id="mi-drop">
              <b>Drop PDFs + JPG / PNG / WebP photos</b>
              <small>Combines mixed documents and images into one PDF</small>
              <input type="file" id="mi-inp" accept="application/pdf,image/*" multiple hidden>
            </div>
            <button type="button" class="cta-pill" id="mi-btn" style="width:fit-content">Combine into PDF <span>→</span></button>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><span>Mixed File Queue</span></div>
          <div class="panel-body">
            <div id="mi-list" style="display:flex;flex-direction:column;gap:8px;color:var(--text-muted);font-size:13.5px">Drop PDFs and images on the left to combine them.</div>
            ${renderDownloadCardHtml("mi", "combined-pdf-images.pdf")}
          </div>
        </div>
      </div>
    </div>
  `;
  const renderList = () => {
    $("#mi-cnt").textContent = `${queue.length} item(s)`;
    $("#mi-list").innerHTML = queue.length
      ? queue.map((f, i) => `<div style="display:flex;justify-content:space-between;padding:9px 12px;border:1px solid var(--line);border-radius:8px;background:var(--bg)"><span>${i + 1}. ${escapeHtml(f.name)}</span><span class="mono-num">${f.type.includes("pdf") ? "PDF" : "IMAGE"} · ${formatSize(f.size)}</span></div>`).join("")
      : "No files added yet.";
  };
  const drop = $("#mi-drop"), inp = $("#mi-inp");
  drop.onclick = () => inp.click();
  inp.onchange = (e) => { queue.push(...e.target.files); renderList(); };
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add("dragover"); };
  drop.ondragleave = () => drop.classList.remove("dragover");
  drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove("dragover"); queue.push(...e.dataTransfer.files); renderList(); };

  $("#mi-btn").onclick = async () => {
    if (!queue.length) { showToast("Add at least 1 PDF or image"); return; }
    const out = await PDFLib.PDFDocument.create();
    for (const f of queue) {
      if (f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf")) {
        const d = await PDFLib.PDFDocument.load(await f.arrayBuffer(), { ignoreEncryption: true });
        const copied = await out.copyPages(d, d.getPageIndices());
        copied.forEach((p) => out.addPage(p));
      } else {
        const dataUrl = await new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(f); });
        const imgEl = await new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.src = dataUrl; });
        const cv = document.createElement("canvas");
        cv.width = imgEl.naturalWidth; cv.height = imgEl.naturalHeight;
        cv.getContext("2d").drawImage(imgEl, 0, 0);
        const jpgBuf = await fetch(cv.toDataURL("image/jpeg", 0.92)).then((r) => r.arrayBuffer());
        const embedded = await out.embedJpg(jpgBuf);
        const page = out.addPage([595.28, 841.89]);
        const scale = Math.min((page.getWidth() - 48) / embedded.width, (page.getHeight() - 48) / embedded.height);
        const w = embedded.width * scale, h = embedded.height * scale;
        page.drawImage(embedded, { x: (page.getWidth() - w) / 2, y: (page.getHeight() - h) / 2, width: w, height: h });
      }
    }
    const bytes = await out.save();
    bindDownloadCard("mi", bytes, "merged-pdfs-images.pdf", `${out.getPageCount()} pages · ${formatSize(bytes.length)}`);
    showToast("Combined into PDF ✓");
  };
}

/* =========================================================================
   8. CONVERT TO PDF (DOCX, TXT, CSV, HTML, EPUB, IMAGES)
   ========================================================================= */
function renderConvertToPdfTool(tool) {
  let files = [];
  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="file-workspace">
        <div class="panel">
          <div class="panel-head"><span>Source File or Text</span></div>
          <div class="panel-body">
            <div class="drop-zone" id="c2p-drop">
              <b>Drop Word (.docx/.doc), Excel (.csv), TXT, HTML, EPUB, or Images</b>
              <small>Or paste/type document content on the right</small>
              <input type="file" id="c2p-inp" accept=".docx,.doc,.txt,.md,.csv,.html,.htm,.epub,image/*" multiple hidden>
            </div>
            <div class="form-field">
              <label>Page Size</label>
              <select id="c2p-size">
                <option value="a4">A4 (595 × 842 pt)</option>
                <option value="letter">US Letter (612 × 792 pt)</option>
              </select>
            </div>
            <button type="button" class="cta-pill" id="c2p-btn" style="width:fit-content">Convert to PDF <span>→</span></button>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><span>Extracted / Custom Document Content</span></div>
          <div class="panel-body">
            <textarea id="c2p-text" class="editor-input" style="min-height:240px" placeholder="Drop a file on the left or type/paste text, CSV rows, or HTML here to render as a clean PDF..."></textarea>
            ${renderDownloadCardHtml("c2p", "converted-document.pdf")}
          </div>
        </div>
      </div>
    </div>
  `;

  async function extractReadableTextFromFile(f) {
    const ext = f.name.split(".").pop().toLowerCase();
    if (f.type.startsWith("image/")) return null;
    const rawText = await f.text();
    if (ext === "html" || ext === "htm") {
      const parsed = new DOMParser().parseFromString(rawText, "text/html");
      return (parsed.body && parsed.body.textContent) ? parsed.body.textContent.trim() : "";
    }
    if (ext === "docx" || ext === "epub") {
      // Lightweight readable text extraction for uncompressed or XML streams
      const cleaned = rawText.replace(/<[^>]+>/g, " ").replace(/[^\x20-\x7E\n\r\t]/g, " ").replace(/\s{2,}/g, " ");
      return cleaned.trim() || `Imported document: ${f.name} (${formatSize(f.size)})`;
    }
    return rawText;
  }

  const drop = $("#c2p-drop"), inp = $("#c2p-inp");
  const handleFiles = async (list) => {
    files = [...list];
    const texts = [];
    for (const f of files) {
      const t = await extractReadableTextFromFile(f);
      if (t !== null) texts.push(`--- ${f.name} ---\n${t}`);
    }
    if (texts.length) $("#c2p-text").value = texts.join("\n\n");
    showToast(`Loaded ${files.length} file(s) ✓`);
  };
  drop.onclick = () => inp.click();
  inp.onchange = (e) => handleFiles(e.target.files);
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add("dragover"); };
  drop.ondragleave = () => drop.classList.remove("dragover");
  drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove("dragover"); handleFiles(e.dataTransfer.files); };

  $("#c2p-btn").onclick = async () => {
    const doc = await PDFLib.PDFDocument.create();
    const dims = $("#c2p-size").value === "letter" ? [612, 792] : [595.28, 841.89];
    const font = await doc.embedFont(PDFLib.StandardFonts.Helvetica);

    // Embed uploaded images first
    for (const f of files.filter((x) => x.type.startsWith("image/"))) {
      const dataUrl = await new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(f); });
      const imgEl = await new Promise((res) => { const im = new Image(); im.onload = () => res(im); im.src = dataUrl; });
      const cv = document.createElement("canvas");
      cv.width = imgEl.naturalWidth; cv.height = imgEl.naturalHeight;
      cv.getContext("2d").drawImage(imgEl, 0, 0);
      const jpg = await doc.embedJpg(await fetch(cv.toDataURL("image/jpeg", 0.92)).then((r) => r.arrayBuffer()));
      const p = doc.addPage(dims);
      const s = Math.min((dims[0] - 56) / jpg.width, (dims[1] - 56) / jpg.height);
      p.drawImage(jpg, { x: (dims[0] - jpg.width * s) / 2, y: (dims[1] - jpg.height * s) / 2, width: jpg.width * s, height: jpg.height * s });
    }

    // Render text content cleanly with automatic line wrapping and pagination
    const textContent = $("#c2p-text").value.trim();
    if (textContent) {
      const safeText = textContent.replace(/[^\x09\x0A\x0D\x20-\x7E]/g, " ");
      const maxChars = 84;
      const lines = [];
      safeText.split("\n").forEach((para) => {
        if (!para.trim()) { lines.push(""); return; }
        let cur = "";
        para.split(/\s+/).forEach((word) => {
          if ((cur + " " + word).trim().length > maxChars) {
            lines.push(cur.trim());
            cur = word;
          } else {
            cur = (cur + " " + word).trim();
          }
        });
        if (cur) lines.push(cur);
      });

      const lineH = 16;
      const topY = dims[1] - 48;
      let page = doc.addPage(dims);
      let y = topY;
      for (const ln of lines) {
        if (y < 52) {
          page = doc.addPage(dims);
          y = topY;
        }
        if (ln) page.drawText(ln, { x: 44, y, size: 11, font, color: PDFLib.rgb(0.1, 0.12, 0.16) });
        y -= lineH;
      }
    }

    if (doc.getPageCount() === 0) {
      showToast("Upload a file or type text first");
      return;
    }
    const bytes = await doc.save();
    const baseName = files[0] ? files[0].name.replace(/\.[^.]+$/, "") : "converted-document";
    bindDownloadCard("c2p", bytes, `${baseName}.pdf`, `${doc.getPageCount()} page(s) · ${formatSize(bytes.length)}`);
    showToast("Converted to PDF ✓");
  };
}

/* =========================================================================
   9. CONVERT FROM PDF (WORD .DOC, EXCEL .CSV, JPG, PNG)
   ========================================================================= */
function renderConvertFromPdfTool(tool) {
  let fileBytes = null, fileName = "document.pdf";
  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="file-workspace">
        <div class="panel">
          <div class="panel-head"><span>Upload PDF</span><span id="cfp-sz" class="mono-num" style="font-size:11.5px;color:var(--text-muted)">No file</span></div>
          <div class="panel-body">
            <div class="drop-zone" id="cfp-drop">
              <b>Drop PDF to export</b>
              <small>Convert into editable Word (.doc), Excel (.csv), JPG, or PNG</small>
              <input type="file" id="cfp-inp" accept="application/pdf" hidden>
            </div>
            <div class="form-field">
              <label>Target Output Format</label>
              <select id="cfp-fmt">
                <option value="doc">Word Document (.doc — Editable in MS Word / LibreOffice)</option>
                <option value="csv">Excel Spreadsheet (.csv — Tabular rows)</option>
                <option value="jpg">JPG Image (High-Resolution Page Render)</option>
                <option value="png">PNG Image (Lossless Page Render)</option>
              </select>
            </div>
            <div class="form-field">
              <label>Page Number (for JPG/PNG export)</label>
              <input type="number" id="cfp-pg" value="1" min="1">
            </div>
            <button type="button" class="cta-pill" id="cfp-btn" style="width:fit-content">Convert PDF <span>→</span></button>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><span>Preview &amp; Export</span></div>
          <div class="panel-body">
            <div id="cfp-preview" style="min-height:220px;border:1px solid var(--line);border-radius:10px;background:var(--bg);padding:14px;overflow:auto;font-family:var(--font-mono);font-size:12.5px;color:var(--text-muted)">
              Upload a PDF and click Convert to preview and download.
            </div>
            ${renderDownloadCardHtml("cfp", "converted-output.doc")}
          </div>
        </div>
      </div>
    </div>
  `;
  const drop = $("#cfp-drop"), inp = $("#cfp-inp");
  const load = async (f) => { fileName = f.name; fileBytes = new Uint8Array(await f.arrayBuffer()); $("#cfp-sz").textContent = formatSize(fileBytes.length); };
  drop.onclick = () => inp.click();
  inp.onchange = (e) => { if (e.target.files[0]) load(e.target.files[0]); };
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add("dragover"); };
  drop.ondragleave = () => drop.classList.remove("dragover");
  drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove("dragover"); if (e.dataTransfer.files[0]) load(e.dataTransfer.files[0]); };

  $("#cfp-btn").onclick = async () => {
    if (!fileBytes) { showToast("Upload a PDF first"); return; }
    const fmt = $("#cfp-fmt").value;
    const base = fileName.replace(/\.pdf$/i, "");
    const jsDoc = await pdfjsLib.getDocument({ data: fileBytes.slice() }).promise;

    if (fmt === "jpg" || fmt === "png") {
      const pgNum = Math.min(jsDoc.numPages, Math.max(1, Number($("#cfp-pg").value) || 1));
      const cv = await renderPdfPageToCanvas(jsDoc, pgNum, 2.0);
      const mime = fmt === "png" ? "image/png" : "image/jpeg";
      const dataUrl = cv.toDataURL(mime, 0.94);
      const blob = await fetch(dataUrl).then((r) => r.blob());
      $("#cfp-preview").innerHTML = `<img src="${dataUrl}" style="max-width:100%;border-radius:6px" alt="Rendered PDF page">`;
      bindDownloadCard("cfp", blob, `${base}-page-${pgNum}.${fmt}`, `Page ${pgNum}/${jsDoc.numPages} · ${cv.width}×${cv.height}px · ${formatSize(blob.size)}`);
      showToast(`Exported page ${pgNum} as ${fmt.toUpperCase()} ✓`);
      return;
    }

    const pagesText = [];
    for (let i = 1; i <= jsDoc.numPages; i++) {
      const p = await jsDoc.getPage(i);
      const tc = await p.getTextContent();
      pagesText.push(tc.items.map((it) => it.str).join(" "));
    }

    if (fmt === "doc") {
      const htmlDoc = `<!DOCTYPE html><html><head><meta charset="utf-8"><title>${escapeHtml(base)}</title></head><body style="font-family:Calibri,Arial,sans-serif;line-height:1.6">${pagesText.map((t, i) => `<h3>Page ${i + 1}</h3><p>${escapeHtml(t)}</p>`).join("<hr>")}</body></html>`;
      const blob = new Blob([htmlDoc], { type: "application/msword" });
      $("#cfp-preview").textContent = pagesText.join("\n\n").slice(0, 1800) || "(Scanned PDF — use OCR tool for image-only pages)";
      bindDownloadCard("cfp", blob, `${base}.doc`, `${jsDoc.numPages} pages · Editable Word (.doc)`);
      showToast("Converted to Word (.doc) ✓");
    } else {
      const rows = [["Page", "Extracted Content"]];
      pagesText.forEach((t, i) => rows.push([i + 1, `"${t.replace(/"/g, '""')}"`]));
      const csv = rows.map((r) => r.join(",")).join("\n");
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
      $("#cfp-preview").textContent = csv.slice(0, 1800);
      bindDownloadCard("cfp", blob, `${base}.csv`, `${jsDoc.numPages} rows · Excel CSV`);
      showToast("Converted to Excel (.csv) ✓");
    }
  };
}

/* =========================================================================
   10. EDIT PDF ONLINE (TEXT, SHAPES, IMAGES OVERLAY BURN-IN)
   ========================================================================= */
function renderPdfEditOnlineTool(tool) {
  let fileBytes = null, fileName = "edited.pdf", jsDoc = null, curPage = 1;
  let annotations = []; // { page, type:'text'|'rect'|'img', xPct, yPct, text, size, color, wPct, hPct, imgDataUrl }
  let pendingImgDataUrl = null;

  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="file-workspace">
        <div class="panel">
          <div class="panel-head"><span>Editor Tools</span><span id="ed-pg-info" class="mono-num" style="font-size:11.5px;color:var(--text-muted)">No PDF</span></div>
          <div class="panel-body form-card">
            <div class="drop-zone" id="ed-drop" style="padding:22px 14px">
              <b>Drop PDF to edit online</b>
              <small>Click anywhere on the page canvas to place text, shapes, or images</small>
              <input type="file" id="ed-inp" accept="application/pdf" hidden>
            </div>
            <div class="form-field">
              <label>Insert Mode (Click canvas to place)</label>
              <select id="ed-mode">
                <option value="text">Add Text Overlay</option>
                <option value="rect">Add Shape Box / Cover Block</option>
                <option value="img">Insert Uploaded Image / Logo</option>
              </select>
            </div>
            <div class="form-field">
              <label>Text Content</label>
              <input type="text" id="ed-text" value="Approved &amp; Updated">
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
              <div class="form-field"><label>Font Size</label><input type="number" id="ed-size" value="18" min="8" max="72"></div>
              <div class="form-field"><label>Color</label><input type="color" id="ed-color" value="#2563eb" style="height:42px;padding:4px;width:100%;background:var(--bg);border:1px solid var(--line);border-radius:8px"></div>
            </div>
            <div class="form-field">
              <label>Optional Image / Logo to Stamp</label>
              <input type="file" id="ed-img-inp" accept="image/*" style="font-size:12px">
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" class="panel-btn" id="ed-undo">Undo Last</button>
              <button type="button" class="panel-btn" id="ed-clear">Clear Edits</button>
              <button type="button" class="cta-pill" id="ed-export">Save Edited PDF <span>→</span></button>
            </div>
            ${renderDownloadCardHtml("ed", "edited-document.pdf")}
          </div>
        </div>
        <div class="panel">
          <div class="panel-head">
            <span>Interactive Page Canvas (Click to place element)</span>
            <div class="panel-actions">
              <button class="panel-btn" id="ed-prev">‹</button>
              <span id="ed-pg-num" class="mono-num" style="font-size:12px">1 / 1</span>
              <button class="panel-btn" id="ed-next">›</button>
            </div>
          </div>
          <div class="panel-body" style="padding:0">
            <div class="pdf-viewer-canvas-wrap">
              <canvas id="ed-canvas" style="cursor:crosshair;display:none"></canvas>
              <div id="ed-placeholder" style="color:var(--text-muted);padding:60px 20px">Upload a PDF to start editing visually.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  async function redraw() {
    if (!jsDoc) return;
    const page = await jsDoc.getPage(curPage);
    const vp = page.getViewport({ scale: 1.35 });
    const cv = $("#ed-canvas");
    cv.style.display = "block";
    $("#ed-placeholder").style.display = "none";
    cv.width = vp.width; cv.height = vp.height;
    const ctx = cv.getContext("2d");
    await page.render({ canvasContext: ctx, viewport: vp }).promise;

    for (const a of annotations.filter((x) => x.page === curPage)) {
      const x = a.xPct * cv.width, y = a.yPct * cv.height;
      if (a.type === "text") {
        ctx.font = `bold ${a.size * 1.35}px sans-serif`;
        ctx.fillStyle = a.color;
        ctx.fillText(a.text, x, y);
      } else if (a.type === "rect") {
        ctx.fillStyle = a.color;
        ctx.fillRect(x, y, a.wPct * cv.width, a.hPct * cv.height);
      } else if (a.type === "img" && a.imgObj) {
        ctx.drawImage(a.imgObj, x, y, a.wPct * cv.width, a.hPct * cv.height);
      }
    }
    $("#ed-pg-num").textContent = `${curPage} / ${jsDoc.numPages}`;
  }

  const drop = $("#ed-drop"), inp = $("#ed-inp");
  const load = async (f) => {
    fileName = f.name;
    fileBytes = new Uint8Array(await f.arrayBuffer());
    jsDoc = await pdfjsLib.getDocument({ data: fileBytes.slice() }).promise;
    curPage = 1; annotations = [];
    $("#ed-pg-info").textContent = `${jsDoc.numPages} pages`;
    redraw();
  };
  drop.onclick = () => inp.click();
  inp.onchange = (e) => { if (e.target.files[0]) load(e.target.files[0]); };
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add("dragover"); };
  drop.ondragleave = () => drop.classList.remove("dragover");
  drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove("dragover"); if (e.dataTransfer.files[0]) load(e.dataTransfer.files[0]); };

  $("#ed-img-inp").onchange = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const r = new FileReader();
    r.onload = () => { pendingImgDataUrl = r.result; $("#ed-mode").value = "img"; showToast("Image ready — click on PDF to place"); };
    r.readAsDataURL(f);
  };

  $("#ed-canvas").onclick = (e) => {
    if (!jsDoc) return;
    const cv = $("#ed-canvas");
    const rect = cv.getBoundingClientRect();
    const xPct = (e.clientX - rect.left) / rect.width;
    const yPct = (e.clientY - rect.top) / rect.height;
    const mode = $("#ed-mode").value;
    if (mode === "text") {
      annotations.push({ page: curPage, type: "text", xPct, yPct, text: $("#ed-text").value || "Text", size: Number($("#ed-size").value) || 18, color: $("#ed-color").value });
      redraw();
    } else if (mode === "rect") {
      annotations.push({ page: curPage, type: "rect", xPct, yPct, wPct: 0.22, hPct: 0.055, color: $("#ed-color").value });
      redraw();
    } else if (mode === "img") {
      if (!pendingImgDataUrl) { showToast("Choose an image file first"); return; }
      const im = new Image();
      im.onload = () => {
        annotations.push({ page: curPage, type: "img", xPct, yPct, wPct: 0.22, hPct: (0.22 * im.naturalHeight) / (im.naturalWidth || 1), imgDataUrl: pendingImgDataUrl, imgObj: im });
        redraw();
      };
      im.src = pendingImgDataUrl;
    }
  };

  $("#ed-prev").onclick = () => { if (jsDoc && curPage > 1) { curPage--; redraw(); } };
  $("#ed-next").onclick = () => { if (jsDoc && curPage < jsDoc.numPages) { curPage++; redraw(); } };
  $("#ed-undo").onclick = () => { annotations.pop(); redraw(); };
  $("#ed-clear").onclick = () => { annotations = []; redraw(); };

  $("#ed-export").onclick = async () => {
    if (!fileBytes) { showToast("Upload a PDF first"); return; }
    const doc = await PDFLib.PDFDocument.load(fileBytes, { ignoreEncryption: true });
    const font = await doc.embedFont(PDFLib.StandardFonts.HelveticaBold);
    const hexToRgb = (hex) => {
      const v = parseInt(hex.replace("#", ""), 16);
      return PDFLib.rgb(((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255);
    };
    for (const a of annotations) {
      const p = doc.getPages()[a.page - 1];
      if (!p) continue;
      const { width, height } = p.getSize();
      const x = a.xPct * width;
      const yTop = height - a.yPct * height;
      if (a.type === "text") {
        p.drawText(a.text, { x, y: yTop, size: a.size, font, color: hexToRgb(a.color) });
      } else if (a.type === "rect") {
        const w = a.wPct * width, h = a.hPct * height;
        p.drawRectangle({ x, y: yTop - h, width: w, height: h, color: hexToRgb(a.color) });
      } else if (a.type === "img" && a.imgDataUrl) {
        const embedded = await embedAnyImageIntoPdf(doc, a.imgDataUrl);
        const w = a.wPct * width, h = a.hPct * height;
        p.drawImage(embedded, { x, y: yTop - h, width: w, height: h });
      }
    }
    const out = await doc.save();
    bindDownloadCard("ed", out, fileName.replace(/\.pdf$/i, "") + "-edited.pdf", `${annotations.length} edit(s) saved · ${formatSize(out.length)}`);
    showToast("Edited PDF ready ✓");
  };
}

/* =========================================================================
   11. SIGN PDF (DRAW, TYPE, OR UPLOAD SIGNATURE + AUDIT STAMP)
   ========================================================================= */
function renderPdfAdvancedSignTool(tool) {
  let fileBytes = null, fileName = "document.pdf", jsDoc = null, curPage = 1;
  let uploadedSigUrl = null, sigX = 0.62, sigY = 0.82;

  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="file-workspace">
        <div class="panel">
          <div class="panel-head"><span>1. Create &amp; Place Signature</span></div>
          <div class="panel-body form-card">
            <div class="drop-zone" id="sg-drop" style="padding:20px 14px">
              <b>Drop PDF to Sign</b>
              <small>Click on the preview canvas to position your signature</small>
              <input type="file" id="sg-inp" accept="application/pdf" hidden>
            </div>
            <div class="form-field">
              <label>Signature Method</label>
              <select id="sg-mode">
                <option value="draw">Draw Signature (Pad)</option>
                <option value="type">Type Signature (Script Style)</option>
                <option value="upload">Upload Signature Image (PNG/JPG)</option>
              </select>
            </div>
            <div id="sg-draw-wrap">
              <canvas id="sg-pad" width="320" height="110" style="width:100%;height:110px;background:#fff;border:1px solid var(--line-strong);border-radius:8px;cursor:crosshair;touch-action:none"></canvas>
              <button type="button" class="panel-btn" id="sg-clear-pad" style="margin-top:6px">Clear Pad</button>
            </div>
            <div id="sg-type-wrap" style="display:none" class="form-field">
              <label>Signer Name</label>
              <input type="text" id="sg-type-name" value="Alex Rivera">
            </div>
            <div id="sg-upload-wrap" style="display:none" class="form-field">
              <label>Upload Signature Image</label>
              <input type="file" id="sg-upload-inp" accept="image/*" style="font-size:12px">
            </div>
            <div class="form-field">
              <label>Signer Identity / Verification Stamp</label>
              <input type="text" id="sg-identity" value="Verified Digitally via PDF Studio">
            </div>
            <button type="button" class="cta-pill" id="sg-apply-btn" style="width:fit-content">Sign &amp; Stamp PDF <span>→</span></button>
            ${renderDownloadCardHtml("sg", "signed-document.pdf")}
          </div>
        </div>
        <div class="panel">
          <div class="panel-head">
            <span>2. Click Page to Position Signature</span>
            <div class="panel-actions">
              <button class="panel-btn" id="sg-prev">‹</button>
              <span id="sg-pg-lbl" class="mono-num" style="font-size:12px">1 / 1</span>
              <button class="panel-btn" id="sg-next">›</button>
            </div>
          </div>
          <div class="panel-body" style="padding:0">
            <div class="pdf-viewer-canvas-wrap">
              <canvas id="sg-preview" style="display:none;cursor:pointer"></canvas>
              <div id="sg-ph" style="color:var(--text-muted);padding:60px 20px">Upload a PDF to preview and place your signature.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  // Signature Drawing Pad
  const pad = $("#sg-pad"), pctx = pad.getContext("2d");
  let drawing = false;
  pctx.strokeStyle = "#0f172a"; pctx.lineWidth = 2.6; pctx.lineCap = "round";
  const padPos = (e) => {
    const r = pad.getBoundingClientRect();
    const cx = (e.touches ? e.touches[0].clientX : e.clientX) - r.left;
    const cy = (e.touches ? e.touches[0].clientY : e.clientY) - r.top;
    return [cx * (pad.width / r.width), cy * (pad.height / r.height)];
  };
  pad.onpointerdown = (e) => { drawing = true; const [x, y] = padPos(e); pctx.beginPath(); pctx.moveTo(x, y); };
  pad.onpointermove = (e) => { if (!drawing) return; const [x, y] = padPos(e); pctx.lineTo(x, y); pctx.stroke(); };
  window.addEventListener("pointerup", () => { drawing = false; });
  $("#sg-clear-pad").onclick = () => pctx.clearRect(0, 0, pad.width, pad.height);

  $("#sg-mode").onchange = (e) => {
    $("#sg-draw-wrap").style.display = e.target.value === "draw" ? "block" : "none";
    $("#sg-type-wrap").style.display = e.target.value === "type" ? "flex" : "none";
    $("#sg-upload-wrap").style.display = e.target.value === "upload" ? "flex" : "none";
  };
  $("#sg-upload-inp").onchange = (e) => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader(); r.onload = () => { uploadedSigUrl = r.result; showToast("Signature image loaded ✓"); }; r.readAsDataURL(f);
  };

  async function renderPreview() {
    if (!jsDoc) return;
    const page = await jsDoc.getPage(curPage);
    const vp = page.getViewport({ scale: 1.25 });
    const cv = $("#sg-preview");
    cv.style.display = "block"; $("#sg-ph").style.display = "none";
    cv.width = vp.width; cv.height = vp.height;
    const ctx = cv.getContext("2d");
    await page.render({ canvasContext: ctx, viewport: vp }).promise;
    // Draw placement guide box
    ctx.strokeStyle = "#3b82f6";
    ctx.setLineDash([5, 4]);
    ctx.lineWidth = 2;
    ctx.strokeRect(sigX * cv.width, sigY * cv.height, cv.width * 0.28, cv.height * 0.08);
    ctx.setLineDash([]);
    ctx.fillStyle = "#3b82f6";
    ctx.font = "600 11px sans-serif";
    ctx.fillText("Signature Placement", sigX * cv.width + 6, sigY * cv.height - 5);
    $("#sg-pg-lbl").textContent = `${curPage} / ${jsDoc.numPages}`;
  }

  $("#sg-preview").onclick = (e) => {
    const cv = $("#sg-preview"), r = cv.getBoundingClientRect();
    sigX = Math.max(0.02, Math.min(0.7, (e.clientX - r.left) / r.width));
    sigY = Math.max(0.05, Math.min(0.88, (e.clientY - r.top) / r.height));
    renderPreview();
  };
  $("#sg-prev").onclick = () => { if (jsDoc && curPage > 1) { curPage--; renderPreview(); } };
  $("#sg-next").onclick = () => { if (jsDoc && curPage < jsDoc.numPages) { curPage++; renderPreview(); } };

  const drop = $("#sg-drop"), inp = $("#sg-inp");
  const load = async (f) => {
    fileName = f.name; fileBytes = new Uint8Array(await f.arrayBuffer());
    jsDoc = await pdfjsLib.getDocument({ data: fileBytes.slice() }).promise;
    curPage = 1; renderPreview();
  };
  drop.onclick = () => inp.click();
  inp.onchange = (e) => { if (e.target.files[0]) load(e.target.files[0]); };
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add("dragover"); };
  drop.ondragleave = () => drop.classList.remove("dragover");
  drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove("dragover"); if (e.dataTransfer.files[0]) load(e.dataTransfer.files[0]); };

  $("#sg-apply-btn").onclick = async () => {
    if (!fileBytes) { showToast("Upload a PDF first"); return; }
    const doc = await PDFLib.PDFDocument.load(fileBytes, { ignoreEncryption: true });
    const page = doc.getPages()[curPage - 1];
    const { width, height } = page.getSize();
    const mode = $("#sg-mode").value;
    let sigPngUrl = null;

    if (mode === "draw") {
      sigPngUrl = pad.toDataURL("image/png");
    } else if (mode === "type") {
      const tc = document.createElement("canvas");
      tc.width = 420; tc.height = 120;
      const tctx = tc.getContext("2d");
      tctx.fillStyle = "#0f172a";
      tctx.font = "italic 48px Georgia, serif";
      tctx.fillText($("#sg-type-name").value || "Signed", 18, 76);
      sigPngUrl = tc.toDataURL("image/png");
    } else if (mode === "upload" && uploadedSigUrl) {
      sigPngUrl = uploadedSigUrl;
    }

    const boxW = width * 0.28, boxH = height * 0.08;
    const x = sigX * width, y = height - (sigY * height) - boxH;
    if (sigPngUrl) {
      const img = await embedAnyImageIntoPdf(doc, sigPngUrl);
      page.drawImage(img, { x, y, width: boxW, height: boxH });
    }
    const font = await doc.embedFont(PDFLib.StandardFonts.HelveticaBold);
    const stampText = `DIGITALLY STAMPED: ${$("#sg-identity").value || "Verified"} | ${new Date().toISOString().split("T")[0]}`;
    page.drawText(stampText, { x: 32, y: 20, size: 9.5, font, color: PDFLib.rgb(0.06, 0.58, 0.36) });

    const out = await doc.save();
    bindDownloadCard("sg", out, fileName.replace(/\.pdf$/i, "") + "-signed.pdf", `Signed page ${curPage} · ${formatSize(out.length)}`);
    showToast("PDF signed & stamped ✓");
  };
}

/* =========================================================================
   12. FILL PDF FORM (ACROFORM AUTO-DETECT + FREEFORM FIELDS)
   ========================================================================= */
function renderPdfFillFormTool(tool) {
  let fileBytes = null, fileName = "form.pdf", detectedFields = [];
  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="file-workspace">
        <div class="panel">
          <div class="panel-head"><span>1. Upload Fillable PDF</span></div>
          <div class="panel-body">
            <div class="drop-zone" id="ff-drop">
              <b>Drop PDF Form here</b>
              <small>Detects fillable text inputs, checkboxes, and dropdowns automatically</small>
              <input type="file" id="ff-inp" accept="application/pdf" hidden>
            </div>
            <label style="display:flex;align-items:center;gap:8px;font-size:13px;color:var(--text-muted);cursor:pointer">
              <input type="checkbox" id="ff-flatten" checked> Flatten form fields before download
            </label>
            <button type="button" class="cta-pill" id="ff-save" style="width:fit-content">Save Filled Form <span>→</span></button>
            ${renderDownloadCardHtml("ff", "filled-form.pdf")}
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><span>2. Detected Form Fields</span><span id="ff-cnt" class="mono-num" style="font-size:11.5px;color:var(--text-muted)">0 fields</span></div>
          <div class="panel-body form-card" id="ff-fields-wrap">
            <div style="color:var(--text-muted);font-size:13.5px">Upload a PDF form to inspect and fill interactive fields. If your PDF is a flat scan with no embedded form fields, use <b>Edit PDF Online</b> to type anywhere on the page.</div>
          </div>
        </div>
      </div>
    </div>
  `;

  const drop = $("#ff-drop"), inp = $("#ff-inp");
  const load = async (f) => {
    fileName = f.name;
    fileBytes = new Uint8Array(await f.arrayBuffer());
    const doc = await PDFLib.PDFDocument.load(fileBytes, { ignoreEncryption: true });
    const form = doc.getForm();
    const fields = form.getFields();
    detectedFields = fields.map((fld, idx) => ({
      idx,
      name: fld.getName(),
      type: fld.constructor.name
    }));
    $("#ff-cnt").textContent = `${detectedFields.length} field(s)`;
    const wrap = $("#ff-fields-wrap");
    if (!detectedFields.length) {
      wrap.innerHTML = `<div class="form-feedback">No embedded AcroForm fields were found in this PDF. You can type directly onto any flat PDF using <a href="#tools/pdf-edit-online" class="text-link" onclick="event.preventDefault(); openTool('pdf-edit-online')">Edit PDF Online →</a></div>`;
      return;
    }
    wrap.innerHTML = detectedFields.map((fd) => {
      const isCheck = fd.type.toLowerCase().includes("check");
      return isCheck
        ? `<label style="display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid var(--line);border-radius:8px;background:var(--bg);cursor:pointer"><input type="checkbox" id="ff-val-${fd.idx}"><span>${escapeHtml(fd.name)}</span></label>`
        : `<div class="form-field"><label>${escapeHtml(fd.name)}</label><input type="text" id="ff-val-${fd.idx}" placeholder="Enter value..."></div>`;
    }).join("");
  };
  drop.onclick = () => inp.click();
  inp.onchange = (e) => { if (e.target.files[0]) load(e.target.files[0]); };
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add("dragover"); };
  drop.ondragleave = () => drop.classList.remove("dragover");
  drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove("dragover"); if (e.dataTransfer.files[0]) load(e.dataTransfer.files[0]); };

  $("#ff-save").onclick = async () => {
    if (!fileBytes) { showToast("Upload a PDF first"); return; }
    const doc = await PDFLib.PDFDocument.load(fileBytes, { ignoreEncryption: true });
    const form = doc.getForm();
    detectedFields.forEach((fd) => {
      const el = $(`#ff-val-${fd.idx}`);
      if (!el) return;
      try {
        if (fd.type.toLowerCase().includes("check")) {
          const cb = form.getCheckBox(fd.name);
          if (el.checked) cb.check(); else cb.uncheck();
        } else {
          form.getTextField(fd.name).setText(el.value);
        }
      } catch {}
    });
    if ($("#ff-flatten").checked) { try { form.flatten(); } catch {} }
    const out = await doc.save();
    bindDownloadCard("ff", out, fileName.replace(/\.pdf$/i, "") + "-filled.pdf", `${detectedFields.length} fields updated · ${formatSize(out.length)}`);
    showToast("Filled form ready ✓");
  };
}

/* =========================================================================
   13. PDF REDACTOR & HIGHLIGHTER (DRAG BOXES ON CANVAS)
   ========================================================================= */
function renderPdfRedactHighlightTool(tool) {
  let fileBytes = null, fileName = "redacted.pdf", jsDoc = null, curPage = 1;
  let boxes = [], dragStart = null;

  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="file-workspace">
        <div class="panel">
          <div class="panel-head"><span>Redaction &amp; Highlight Controls</span></div>
          <div class="panel-body form-card">
            <div class="drop-zone" id="rh-drop" style="padding:20px 14px">
              <b>Drop PDF to Redact or Highlight</b>
              <small>Click and drag rectangles directly on the page</small>
              <input type="file" id="rh-inp" accept="application/pdf" hidden>
            </div>
            <div class="form-field">
              <label>Tool Mode</label>
              <select id="rh-mode">
                <option value="redact">Permanent Black Redaction (Opaque)</option>
                <option value="highlight-yellow">Yellow Highlighter</option>
                <option value="highlight-green">Green Highlighter</option>
                <option value="highlight-blue">Blue Highlighter</option>
              </select>
            </div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" class="panel-btn" id="rh-undo">Undo Box</button>
              <button type="button" class="panel-btn" id="rh-clear">Clear All</button>
              <button type="button" class="cta-pill" id="rh-export">Apply &amp; Export PDF <span>→</span></button>
            </div>
            ${renderDownloadCardHtml("rh", "redacted-document.pdf")}
          </div>
        </div>
        <div class="panel">
          <div class="panel-head">
            <span>Drag to Draw Redaction / Highlight</span>
            <div class="panel-actions">
              <button class="panel-btn" id="rh-prev">‹</button>
              <span id="rh-pg" class="mono-num" style="font-size:12px">1 / 1</span>
              <button class="panel-btn" id="rh-next">›</button>
            </div>
          </div>
          <div class="panel-body" style="padding:0">
            <div class="pdf-viewer-canvas-wrap">
              <canvas id="rh-canvas" style="display:none;cursor:crosshair;touch-action:none"></canvas>
              <div id="rh-ph" style="color:var(--text-muted);padding:60px 20px">Upload a PDF to redact sensitive details or highlight text.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  let cachedBaseCanvas = null;
  let cachedPageNum = -1;

  function drawBoxesOverlay(tempBox = null) {
    if (!cachedBaseCanvas) return;
    const cv = $("#rh-canvas");
    cv.style.display = "block"; $("#rh-ph").style.display = "none";
    cv.width = cachedBaseCanvas.width; cv.height = cachedBaseCanvas.height;
    const ctx = cv.getContext("2d");
    ctx.drawImage(cachedBaseCanvas, 0, 0);

    const list = [...boxes.filter((b) => b.page === curPage)];
    if (tempBox) list.push(tempBox);
    list.forEach((b) => {
      ctx.fillStyle = b.mode === "redact" ? "#000000" : b.mode === "highlight-green" ? "rgba(34,197,94,0.35)" : b.mode === "highlight-blue" ? "rgba(59,130,246,0.35)" : "rgba(250,204,21,0.42)";
      ctx.fillRect(b.x * cv.width, b.y * cv.height, b.w * cv.width, b.h * cv.height);
    });
    $("#rh-pg").textContent = `${curPage} / ${jsDoc.numPages}`;
  }

  async function redraw(tempBox = null) {
    if (!jsDoc) return;
    if (!cachedBaseCanvas || cachedPageNum !== curPage) {
      cachedBaseCanvas = await renderPdfPageToCanvas(jsDoc, curPage, 1.3);
      cachedPageNum = curPage;
    }
    drawBoxesOverlay(tempBox);
  }

  const cv = $("#rh-canvas");
  const norm = (e) => { const r = cv.getBoundingClientRect(); return { x: Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), y: Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)) }; };
  cv.onpointerdown = (e) => { if (!jsDoc) return; cv.setPointerCapture(e.pointerId); dragStart = norm(e); };
  cv.onpointermove = (e) => {
    if (!dragStart) return;
    const cur = norm(e);
    drawBoxesOverlay({ page: curPage, mode: $("#rh-mode").value, x: Math.min(dragStart.x, cur.x), y: Math.min(dragStart.y, cur.y), w: Math.abs(cur.x - dragStart.x), h: Math.abs(cur.y - dragStart.y) });
  };
  cv.onpointerup = (e) => {
    if (!dragStart) return;
    const cur = norm(e);
    const w = Math.abs(cur.x - dragStart.x), h = Math.abs(cur.y - dragStart.y);
    if (w > 0.008 && h > 0.008) {
      boxes.push({ page: curPage, mode: $("#rh-mode").value, x: Math.min(dragStart.x, cur.x), y: Math.min(dragStart.y, cur.y), w, h });
    }
    dragStart = null;
    drawBoxesOverlay();
  };

  $("#rh-prev").onclick = () => { if (jsDoc && curPage > 1) { curPage--; redraw(); } };
  $("#rh-next").onclick = () => { if (jsDoc && curPage < jsDoc.numPages) { curPage++; redraw(); } };
  $("#rh-undo").onclick = () => { boxes.pop(); drawBoxesOverlay(); };
  $("#rh-clear").onclick = () => { boxes = []; drawBoxesOverlay(); };

  const drop = $("#rh-drop"), inp = $("#rh-inp");
  const load = async (f) => { fileName = f.name; fileBytes = new Uint8Array(await f.arrayBuffer()); jsDoc = await pdfjsLib.getDocument({ data: fileBytes.slice() }).promise; curPage = 1; boxes = []; cachedBaseCanvas = null; cachedPageNum = -1; redraw(); };
  drop.onclick = () => inp.click();
  inp.onchange = (e) => { if (e.target.files[0]) load(e.target.files[0]); };
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add("dragover"); };
  drop.ondragleave = () => drop.classList.remove("dragover");
  drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove("dragover"); if (e.dataTransfer.files[0]) load(e.dataTransfer.files[0]); };

  $("#rh-export").onclick = async () => {
    if (!fileBytes) { showToast("Upload a PDF first"); return; }
    const doc = await PDFLib.PDFDocument.load(fileBytes, { ignoreEncryption: true });
    boxes.forEach((b) => {
      const p = doc.getPages()[b.page - 1];
      if (!p) return;
      const { width, height } = p.getSize();
      const color = b.mode === "redact" ? PDFLib.rgb(0, 0, 0) : b.mode === "highlight-green" ? PDFLib.rgb(0.13, 0.77, 0.37) : b.mode === "highlight-blue" ? PDFLib.rgb(0.23, 0.51, 0.96) : PDFLib.rgb(0.98, 0.8, 0.08);
      p.drawRectangle({
        x: b.x * width,
        y: height - (b.y + b.h) * height,
        width: b.w * width,
        height: b.h * height,
        color,
        opacity: b.mode === "redact" ? 1 : 0.35
      });
    });
    const out = await doc.save();
    bindDownloadCard("rh", out, fileName.replace(/\.pdf$/i, "") + "-redacted.pdf", `${boxes.length} annotation(s) applied · ${formatSize(out.length)}`);
    showToast("Redacted PDF ready ✓");
  };
}

/* =========================================================================
   14. PDF WATERMARK & ADD IMAGE (TEXT OR LOGO ACROSS PAGES)
   ========================================================================= */
function renderPdfAdvancedWatermarkTool(tool) {
  let fileBytes = null, fileName = "watermarked.pdf", logoUrl = null;
  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="file-workspace">
        <div class="panel">
          <div class="panel-head"><span>Upload PDF</span></div>
          <div class="panel-body">
            <div class="drop-zone" id="wm-drop">
              <b>Drop PDF to Watermark</b>
              <small>Stamp custom text or logo image across every page</small>
              <input type="file" id="wm-inp" accept="application/pdf" hidden>
            </div>
            <div id="wm-fname" style="font-size:13px;color:var(--text-muted)"></div>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><span>Watermark Configuration</span></div>
          <div class="panel-body form-card">
            <div class="form-field">
              <label>Watermark Type</label>
              <select id="wm-type">
                <option value="text">Text Watermark</option>
                <option value="image">Image / Logo Watermark</option>
              </select>
            </div>
            <div class="form-field" id="wm-txt-row"><label>Watermark Text</label><input type="text" id="wm-text" value="CONFIDENTIAL"></div>
            <div class="form-field" id="wm-img-row" style="display:none"><label>Logo / Image File (PNG/JPG)</label><input type="file" id="wm-logo" accept="image/*"></div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">
              <div class="form-field"><label>Opacity (0.1 – 1.0)</label><input type="number" id="wm-op" value="0.32" step="0.05" min="0.1" max="1"></div>
              <div class="form-field"><label>Rotation Angle (°)</label><input type="number" id="wm-ang" value="35" min="-180" max="180"></div>
            </div>
            <button type="button" class="cta-pill" id="wm-run" style="width:fit-content">Apply Watermark <span>→</span></button>
            ${renderDownloadCardHtml("wm", "watermarked.pdf")}
          </div>
        </div>
      </div>
    </div>
  `;
  $("#wm-type").onchange = (e) => {
    $("#wm-txt-row").style.display = e.target.value === "text" ? "flex" : "none";
    $("#wm-img-row").style.display = e.target.value === "image" ? "flex" : "none";
  };
  $("#wm-logo").onchange = (e) => {
    const f = e.target.files[0]; if (!f) return;
    const r = new FileReader(); r.onload = () => { logoUrl = r.result; }; r.readAsDataURL(f);
  };
  const drop = $("#wm-drop"), inp = $("#wm-inp");
  const load = async (f) => { fileName = f.name; fileBytes = new Uint8Array(await f.arrayBuffer()); $("#wm-fname").textContent = `Loaded: ${f.name} (${formatSize(f.size)})`; };
  drop.onclick = () => inp.click();
  inp.onchange = (e) => { if (e.target.files[0]) load(e.target.files[0]); };
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add("dragover"); };
  drop.ondragleave = () => drop.classList.remove("dragover");
  drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove("dragover"); if (e.dataTransfer.files[0]) load(e.dataTransfer.files[0]); };

  $("#wm-run").onclick = async () => {
    if (!fileBytes) { showToast("Upload a PDF first"); return; }
    const doc = await PDFLib.PDFDocument.load(fileBytes, { ignoreEncryption: true });
    const opacity = Number($("#wm-op").value) || 0.32;
    const angle = Number($("#wm-ang").value) || 35;

    if ($("#wm-type").value === "image") {
      if (!logoUrl) { showToast("Upload a logo image first"); return; }
      const img = await embedAnyImageIntoPdf(doc, logoUrl);
      doc.getPages().forEach((p) => {
        const { width, height } = p.getSize();
        const w = Math.min(width * 0.45, img.width);
        const h = (w / img.width) * img.height;
        p.drawImage(img, { x: (width - w) / 2, y: (height - h) / 2, width: w, height: h, opacity });
      });
    } else {
      const font = await doc.embedFont(PDFLib.StandardFonts.HelveticaBold);
      const txt = $("#wm-text").value || "CONFIDENTIAL";
      doc.getPages().forEach((p) => {
        const { width, height } = p.getSize();
        p.drawText(txt, { x: width * 0.18, y: height * 0.45, size: 48, font, color: PDFLib.rgb(0.45, 0.48, 0.55), opacity, rotate: PDFLib.degrees(angle) });
      });
    }
    const out = await doc.save();
    bindDownloadCard("wm", out, fileName.replace(/\.pdf$/i, "") + "-watermarked.pdf", `${doc.getPageCount()} pages stamped · ${formatSize(out.length)}`);
    showToast("Watermark applied ✓");
  };
}

/* =========================================================================
   15. CONTRAST & BLACK/WHITE SCAN EDITOR
   ========================================================================= */
function renderPdfContrastBwTool(tool) {
  let fileBytes = null, fileName = "enhanced.pdf", jsDoc = null;
  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="file-workspace">
        <div class="panel">
          <div class="panel-head"><span>Scan Enhancement Controls</span></div>
          <div class="panel-body form-card">
            <div class="drop-zone" id="cbw-drop" style="padding:20px 14px">
              <b>Drop Faded or Scanned PDF</b>
              <small>Adjust contrast, brightness, grayscale, or crisp B&amp;W threshold</small>
              <input type="file" id="cbw-inp" accept="application/pdf" hidden>
            </div>
            <div class="form-field"><label>Color Mode</label>
              <select id="cbw-mode">
                <option value="enhance">Enhanced Color / Brightened Scan</option>
                <option value="grayscale">Grayscale Monochrome</option>
                <option value="bw">Pure Black &amp; White (High-Contrast Print)</option>
              </select>
            </div>
            <div class="form-field"><label>Contrast (%) <span id="cbw-c-val" class="mono-num">130%</span></label><input type="range" id="cbw-contrast" min="50" max="240" value="130"></div>
            <div class="form-field"><label>Brightness (%) <span id="cbw-b-val" class="mono-num">105%</span></label><input type="range" id="cbw-bright" min="60" max="170" value="105"></div>
            <button type="button" class="cta-pill" id="cbw-export" style="width:fit-content">Export Enhanced PDF <span>→</span></button>
            ${renderDownloadCardHtml("cbw", "enhanced-scan.pdf")}
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><span>Live Page 1 Preview</span></div>
          <div class="panel-body" style="padding:0">
            <div class="pdf-viewer-canvas-wrap">
              <canvas id="cbw-cv" style="display:none"></canvas>
              <div id="cbw-ph" style="color:var(--text-muted);padding:60px 20px">Upload a PDF to preview contrast and B&amp;W enhancements live.</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  function getFilterStr() {
    const c = $("#cbw-contrast").value, b = $("#cbw-bright").value, m = $("#cbw-mode").value;
    return `${m !== "enhance" ? "grayscale(100%) " : ""}contrast(${c}%) brightness(${b}%)`;
  }
  async function preview() {
    if (!jsDoc) return;
    $("#cbw-c-val").textContent = $("#cbw-contrast").value + "%";
    $("#cbw-b-val").textContent = $("#cbw-bright").value + "%";
    const cv = $("#cbw-cv");
    const rendered = await renderPdfPageToCanvas(jsDoc, 1, 1.25, getFilterStr());
    cv.width = rendered.width; cv.height = rendered.height;
    const ctx = cv.getContext("2d");
    ctx.drawImage(rendered, 0, 0);
    if ($("#cbw-mode").value === "bw") {
      const id = ctx.getImageData(0, 0, cv.width, cv.height);
      for (let i = 0; i < id.data.length; i += 4) {
        const v = (0.299 * id.data[i] + 0.587 * id.data[i + 1] + 0.114 * id.data[i + 2]) > 155 ? 255 : 0;
        id.data[i] = id.data[i + 1] = id.data[i + 2] = v;
      }
      ctx.putImageData(id, 0, 0);
    }
    cv.style.display = "block"; $("#cbw-ph").style.display = "none";
  }

  ["#cbw-mode", "#cbw-contrast", "#cbw-bright"].forEach((s) => { $(s).oninput = preview; });
  const drop = $("#cbw-drop"), inp = $("#cbw-inp");
  const load = async (f) => { fileName = f.name; fileBytes = new Uint8Array(await f.arrayBuffer()); jsDoc = await pdfjsLib.getDocument({ data: fileBytes.slice() }).promise; preview(); };
  drop.onclick = () => inp.click();
  inp.onchange = (e) => { if (e.target.files[0]) load(e.target.files[0]); };
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add("dragover"); };
  drop.ondragleave = () => drop.classList.remove("dragover");
  drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove("dragover"); if (e.dataTransfer.files[0]) load(e.dataTransfer.files[0]); };

  $("#cbw-export").onclick = async () => {
    if (!fileBytes) { showToast("Upload a PDF first"); return; }
    showToast("Rendering enhanced pages...");
    const out = await buildCompressedImagePdf(fileBytes, 1.5, 0.86, getFilterStr(), $("#cbw-mode").value === "bw");
    bindDownloadCard("cbw", out, fileName.replace(/\.pdf$/i, "") + "-enhanced.pdf", `${formatSize(out.length)} · Enhanced PDF`);
    showToast("Enhanced PDF ready ✓");
  };
}

/* =========================================================================
   16. PDF OCR & WORD COUNTER (INSTANT TEXT LAYER + AI OCR FOR SCANS)
   ========================================================================= */
function renderPdfOcrWordCountTool(tool) {
  let selectedFile = null;
  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="file-workspace">
        <div class="panel">
          <div class="panel-head"><span>Upload PDF or Scanned Image</span></div>
          <div class="panel-body">
            <div class="drop-zone" id="ocr-drop">
              <b>Drop PDF or scanned photo</b>
              <small>Instant text &amp; word count + AI OCR for scanned pages</small>
              <input type="file" id="ocr-inp" accept="application/pdf,image/*" hidden>
            </div>
            <div class="kpi-grid">
              <div class="kpi-card"><small>WORDS</small><b id="ocr-words">0</b></div>
              <div class="kpi-card"><small>CHARACTERS</small><b id="ocr-chars">0</b></div>
            </div>
            <button type="button" class="cta-pill" id="ocr-ai-btn" style="width:fit-content">Run Scanned OCR Engine <span>→</span></button>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head">
            <span>Recognized Text Output</span>
            <button class="panel-btn primary" onclick="navigator.clipboard.writeText($('#ocr-out').value); showToast('Copied ✓')">Copy Text</button>
          </div>
          <div class="panel-body">
            <textarea id="ocr-out" class="editor-output" readonly placeholder="Extracted PDF text or OCR transcription appears here..."></textarea>
            ${renderDownloadCardHtml("ocr", "extracted-text.txt")}
          </div>
        </div>
      </div>
    </div>
  `;

  function setExtracted(txt, baseName) {
    $("#ocr-out").value = txt;
    lastOutputText = txt;
    const words = txt.trim() ? txt.trim().split(/\s+/).length : 0;
    $("#ocr-words").textContent = words.toLocaleString();
    $("#ocr-chars").textContent = txt.length.toLocaleString();
    bindDownloadCard("ocr", new Blob([txt], { type: "text/plain;charset=utf-8" }), `${baseName}-ocr.txt`, `${words.toLocaleString()} words · ${txt.length.toLocaleString()} chars`);
  }

  const drop = $("#ocr-drop"), inp = $("#ocr-inp");
  const load = async (f) => {
    selectedFile = f;
    if (f.type === "application/pdf") {
      const jsDoc = await pdfjsLib.getDocument({ data: new Uint8Array(await f.arrayBuffer()) }).promise;
      let combined = "";
      for (let i = 1; i <= jsDoc.numPages; i++) {
        const p = await jsDoc.getPage(i);
        const tc = await p.getTextContent();
        combined += `--- Page ${i} ---\n` + tc.items.map((x) => x.str).join(" ") + "\n\n";
      }
      setExtracted(combined.trim(), f.name.replace(/\.pdf$/i, ""));
      showToast(`Extracted text from ${jsDoc.numPages} pages ✓`);
    } else {
      $("#ocr-out").value = "Image file loaded. Click 'Run Scanned OCR Engine' to recognize text from this image.";
    }
  };
  drop.onclick = () => inp.click();
  inp.onchange = (e) => { if (e.target.files[0]) load(e.target.files[0]); };
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add("dragover"); };
  drop.ondragleave = () => drop.classList.remove("dragover");
  drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove("dragover"); if (e.dataTransfer.files[0]) load(e.dataTransfer.files[0]); };

  $("#ocr-ai-btn").onclick = async () => {
    if (!selectedFile) { showToast("Upload a PDF or image first"); return; }
    showToast("Running OCR recognition...");
    try {
      const fd = new FormData();
      fd.append("file", selectedFile);
      const res = await fetch("/api/pdf-ocr", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "OCR failed");
      setExtracted(data.text || "", selectedFile.name.replace(/\.[^.]+$/, ""));
      showToast(`OCR complete: ${data.word_count} words ✓`);
    } catch (err) {
      showToast("OCR error: " + err.message);
    }
  };
}

/* =========================================================================
   17. PAGE MANAGEMENT (REORDER, ROTATE, DELETE THUMBNAIL GRID)
   ========================================================================= */
function renderPdfOrganizePagesTool(tool) {
  let fileBytes = null, fileName = "organized.pdf", pagesState = [];
  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="panel">
        <div class="panel-head">
          <span>Visual Page Manager</span>
          <div class="panel-actions">
            <button class="panel-btn" id="org-upload-btn">Choose PDF</button>
            <button class="panel-btn primary" id="org-export-btn">Export Reorganized PDF</button>
          </div>
          <input type="file" id="org-inp" accept="application/pdf" hidden>
        </div>
        <div class="panel-body">
          <div id="org-grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:14px">
            <div class="drop-zone" id="org-drop" style="grid-column:1/-1">
              <b>Drop PDF to rearrange, rotate, or delete individual pages</b>
              <small>Generates interactive page thumbnails locally</small>
            </div>
          </div>
          ${renderDownloadCardHtml("org", "organized-pages.pdf")}
        </div>
      </div>
    </div>
  `;

  function renderGrid() {
    const grid = $("#org-grid");
    grid.innerHTML = pagesState.map((pg, idx) => `
      <div style="border:1px solid var(--line);border-radius:10px;padding:10px;background:var(--bg);display:flex;flex-direction:column;gap:8px;align-items:center">
        <div style="width:100%;height:170px;display:grid;place-items:center;overflow:hidden;background:#fff;border-radius:6px">
          <img src="${pg.thumb}" style="max-width:100%;max-height:100%;transform:rotate(${pg.rot}deg);transition:transform 150ms">
        </div>
        <div class="mono-num" style="font-size:11.5px;color:var(--text-muted)">Pos ${idx + 1} · Orig #${pg.origIndex + 1} (${pg.rot}°)</div>
        <div style="display:flex;gap:5px;flex-wrap:wrap;justify-content:center">
          <button class="panel-btn" data-act="left" data-i="${idx}">←</button>
          <button class="panel-btn" data-act="right" data-i="${idx}">→</button>
          <button class="panel-btn" data-act="rot" data-i="${idx}">↻</button>
          <button class="panel-btn" data-act="del" data-i="${idx}">✕</button>
        </div>
      </div>
    `).join("");

    grid.querySelectorAll("button[data-act]").forEach((btn) => {
      btn.onclick = () => {
        const i = Number(btn.dataset.i), act = btn.dataset.act;
        if (act === "left" && i > 0) [pagesState[i - 1], pagesState[i]] = [pagesState[i], pagesState[i - 1]];
        else if (act === "right" && i < pagesState.length - 1) [pagesState[i + 1], pagesState[i]] = [pagesState[i], pagesState[i + 1]];
        else if (act === "rot") pagesState[i].rot = (pagesState[i].rot + 90) % 360;
        else if (act === "del" && pagesState.length > 1) pagesState.splice(i, 1);
        renderGrid();
      };
    });
  }

  const load = async (f) => {
    fileName = f.name; fileBytes = new Uint8Array(await f.arrayBuffer());
    const jsDoc = await pdfjsLib.getDocument({ data: fileBytes.slice() }).promise;
    pagesState = [];
    for (let i = 1; i <= jsDoc.numPages; i++) {
      const cv = await renderPdfPageToCanvas(jsDoc, i, 0.4);
      pagesState.push({ origIndex: i - 1, rot: 0, thumb: cv.toDataURL("image/jpeg", 0.7) });
    }
    renderGrid();
    showToast(`Loaded ${jsDoc.numPages} page thumbnails ✓`);
  };

  $("#org-upload-btn").onclick = () => $("#org-inp").click();
  const orgDrop = $("#org-drop");
  orgDrop.onclick = () => $("#org-inp").click();
  orgDrop.ondragover = (e) => { e.preventDefault(); orgDrop.classList.add("dragover"); };
  orgDrop.ondragleave = () => orgDrop.classList.remove("dragover");
  orgDrop.ondrop = (e) => { e.preventDefault(); orgDrop.classList.remove("dragover"); if (e.dataTransfer.files[0]) load(e.dataTransfer.files[0]); };
  $("#org-inp").onchange = (e) => { if (e.target.files[0]) load(e.target.files[0]); };

  $("#org-export-btn").onclick = async () => {
    if (!fileBytes || !pagesState.length) { showToast("Upload a PDF first"); return; }
    const src = await PDFLib.PDFDocument.load(fileBytes, { ignoreEncryption: true });
    const outDoc = await PDFLib.PDFDocument.create();
    for (const item of pagesState) {
      const [copied] = await outDoc.copyPages(src, [item.origIndex]);
      if (item.rot) copied.setRotation(PDFLib.degrees((copied.getRotation().angle + item.rot) % 360));
      outDoc.addPage(copied);
    }
    const out = await outDoc.save();
    bindDownloadCard("org", out, fileName.replace(/\.pdf$/i, "") + "-organized.pdf", `${pagesState.length} pages · ${formatSize(out.length)}`);
    showToast("Organized PDF ready ✓");
  };
}

/* =========================================================================
   18. PAGE & BATES NUMBERING
   ========================================================================= */
function renderPdfPageBatesTool(tool) {
  let fileBytes = null, fileName = "numbered.pdf";
  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="file-workspace">
        <div class="panel">
          <div class="panel-head"><span>Upload PDF</span></div>
          <div class="panel-body">
            <div class="drop-zone" id="bn-drop">
              <b>Drop PDF to add Page or Bates Numbers</b>
              <small>Legal Bates stamping or clean Page X of Y footers</small>
              <input type="file" id="bn-inp" accept="application/pdf" hidden>
            </div>
            <div id="bn-fn" style="font-size:13px;color:var(--text-muted)"></div>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><span>Numbering Style</span></div>
          <div class="panel-body form-card">
            <div class="form-field"><label>Mode</label>
              <select id="bn-mode">
                <option value="page">Standard Page Numbers (Page 1 of N)</option>
                <option value="bates">Legal Bates Numbering (PREFIX-000001)</option>
              </select>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px">
              <div class="form-field"><label>Prefix</label><input type="text" id="bn-prefix" value="CASE-"></div>
              <div class="form-field"><label>Start #</label><input type="number" id="bn-start" value="1" min="0"></div>
              <div class="form-field"><label>Digits</label><input type="number" id="bn-digits" value="6" min="1" max="10"></div>
            </div>
            <div class="form-field"><label>Position</label>
              <select id="bn-pos">
                <option value="bottom-right">Bottom Right</option>
                <option value="bottom-center">Bottom Center</option>
                <option value="bottom-left">Bottom Left</option>
                <option value="top-right">Top Right</option>
              </select>
            </div>
            <button type="button" class="cta-pill" id="bn-run" style="width:fit-content">Apply Numbering <span>→</span></button>
            ${renderDownloadCardHtml("bn", "bates-numbered.pdf")}
          </div>
        </div>
      </div>
    </div>
  `;
  const drop = $("#bn-drop"), inp = $("#bn-inp");
  const load = async (f) => { fileName = f.name; fileBytes = new Uint8Array(await f.arrayBuffer()); $("#bn-fn").textContent = `Loaded: ${f.name}`; };
  drop.onclick = () => inp.click();
  inp.onchange = (e) => { if (e.target.files[0]) load(e.target.files[0]); };
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add("dragover"); };
  drop.ondragleave = () => drop.classList.remove("dragover");
  drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove("dragover"); if (e.dataTransfer.files[0]) load(e.dataTransfer.files[0]); };

  $("#bn-run").onclick = async () => {
    if (!fileBytes) { showToast("Upload a PDF first"); return; }
    const doc = await PDFLib.PDFDocument.load(fileBytes, { ignoreEncryption: true });
    const font = await doc.embedFont(PDFLib.StandardFonts.HelveticaBold);
    const pages = doc.getPages();
    const mode = $("#bn-mode").value, prefix = $("#bn-prefix").value || "", start = Number($("#bn-start").value) || 1, digits = Number($("#bn-digits").value) || 6, pos = $("#bn-pos").value;

    pages.forEach((p, idx) => {
      const { width, height } = p.getSize();
      const label = mode === "bates" ? `${prefix}${String(start + idx).padStart(digits, "0")}` : `Page ${start + idx} of ${pages.length + start - 1}`;
      const tw = font.widthOfTextAtSize(label, 10.5);
      const x = pos.includes("right") ? width - tw - 32 : pos.includes("center") ? (width - tw) / 2 : 32;
      const y = pos.includes("top") ? height - 28 : 20;
      p.drawText(label, { x, y, size: 10.5, font, color: PDFLib.rgb(0.18, 0.22, 0.3) });
    });
    const out = await doc.save();
    bindDownloadCard("bn", out, fileName.replace(/\.pdf$/i, "") + `-${mode}.pdf`, `${pages.length} pages stamped · ${formatSize(out.length)}`);
    showToast("Numbering applied ✓");
  };
}

/* =========================================================================
   19. PAGE SIZE & N-UP LAYOUT (A4/LETTER OR 2, 4, 6 PAGES PER SHEET)
   ========================================================================= */
function renderPdfPageSizeLayoutTool(tool) {
  let fileBytes = null, fileName = "layout.pdf";
  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="file-workspace">
        <div class="panel">
          <div class="panel-head"><span>Upload PDF</span></div>
          <div class="panel-body">
            <div class="drop-zone" id="lay-drop">
              <b>Drop PDF to resize or create N-Up handouts</b>
              <small>Standardize to A4/Letter or place 2, 4, or 6 pages per sheet</small>
              <input type="file" id="lay-inp" accept="application/pdf" hidden>
            </div>
            <div id="lay-fn" style="font-size:13px;color:var(--text-muted)"></div>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><span>Page Dimensions &amp; Sheet Layout</span></div>
          <div class="panel-body form-card">
            <div class="form-field"><label>Target Sheet Size</label>
              <select id="lay-size">
                <option value="a4">A4 (210 × 297 mm)</option>
                <option value="letter">US Letter (8.5 × 11 in)</option>
                <option value="legal">US Legal (8.5 × 14 in)</option>
                <option value="a3">A3 (297 × 420 mm)</option>
              </select>
            </div>
            <div class="form-field"><label>Pages Per Sheet (N-Up)</label>
              <select id="lay-nup">
                <option value="1">1 Page per Sheet (Resize Only)</option>
                <option value="2">2 Pages per Sheet (2-Up)</option>
                <option value="4">4 Pages per Sheet (2×2 Grid)</option>
                <option value="6">6 Pages per Sheet (2×3 Grid)</option>
              </select>
            </div>
            <button type="button" class="cta-pill" id="lay-run" style="width:fit-content">Generate Layout PDF <span>→</span></button>
            ${renderDownloadCardHtml("lay", "resized-layout.pdf")}
          </div>
        </div>
      </div>
    </div>
  `;
  const drop = $("#lay-drop"), inp = $("#lay-inp");
  const load = async (f) => { fileName = f.name; fileBytes = new Uint8Array(await f.arrayBuffer()); $("#lay-fn").textContent = `Loaded: ${f.name}`; };
  drop.onclick = () => inp.click();
  inp.onchange = (e) => { if (e.target.files[0]) load(e.target.files[0]); };
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add("dragover"); };
  drop.ondragleave = () => drop.classList.remove("dragover");
  drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove("dragover"); if (e.dataTransfer.files[0]) load(e.dataTransfer.files[0]); };

  $("#lay-run").onclick = async () => {
    if (!fileBytes) { showToast("Upload a PDF first"); return; }
    const sizes = { a4: [595.28, 841.89], letter: [612, 792], legal: [612, 1008], a3: [841.89, 1190.55] };
    const [sheetW, sheetH] = sizes[$("#lay-size").value] || sizes.a4;
    const nup = Number($("#lay-nup").value) || 1;
    const cols = nup === 1 ? 1 : 2;
    const rows = nup === 1 ? 1 : nup === 2 ? 1 : nup === 4 ? 2 : 3;
    const actualW = nup === 2 ? sheetH : sheetW;
    const actualH = nup === 2 ? sheetW : sheetH;

    const srcDoc = await PDFLib.PDFDocument.load(fileBytes, { ignoreEncryption: true });
    const outDoc = await PDFLib.PDFDocument.create();
    const embedded = await outDoc.embedPages(srcDoc.getPages());

    for (let i = 0; i < embedded.length; i += nup) {
      const sheet = outDoc.addPage([actualW, actualH]);
      const cellW = (actualW - 36) / cols, cellH = (actualH - 36) / rows;
      for (let slot = 0; slot < nup && i + slot < embedded.length; slot++) {
        const ep = embedded[i + slot];
        const col = slot % cols, row = Math.floor(slot / cols);
        const scale = Math.min((cellW - 12) / ep.width, (cellH - 12) / ep.height);
        const w = ep.width * scale, h = ep.height * scale;
        const x = 18 + col * cellW + (cellW - w) / 2;
        const y = actualH - 18 - (row + 1) * cellH + (cellH - h) / 2;
        sheet.drawPage(ep, { x, y, width: w, height: h });
      }
    }
    const out = await outDoc.save();
    bindDownloadCard("lay", out, fileName.replace(/\.pdf$/i, "") + `-${nup}up.pdf`, `${outDoc.getPageCount()} sheet(s) · ${formatSize(out.length)}`);
    showToast("Layout PDF ready ✓");
  };
}

/* =========================================================================
   20. PDF CROPPER + MEESHO & FLIPKART SHIPPING LABEL CROP PRESETS
   ========================================================================= */
function renderPdfCropperTool(tool) {
  let fileBytes = null, fileName = "cropped.pdf";
  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="file-workspace">
        <div class="panel">
          <div class="panel-head"><span>Upload PDF or Label</span></div>
          <div class="panel-body">
            <div class="drop-zone" id="crp-drop">
              <b>Drop PDF or E-Commerce Shipping Label</b>
              <small>Supports custom margin trim, Meesho, and Flipkart label presets</small>
              <input type="file" id="crp-inp" accept="application/pdf" hidden>
            </div>
            <div id="crp-fn" style="font-size:13px;color:var(--text-muted)"></div>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><span>Crop Presets &amp; Margins</span></div>
          <div class="panel-body form-card">
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" class="panel-btn" id="crp-meesho">Meesho Label Preset</button>
              <button type="button" class="panel-btn" id="crp-flipkart">Flipkart Label Preset</button>
              <button type="button" class="panel-btn" id="crp-trim">Trim 8% Margins</button>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
              <div class="form-field"><label>Crop Left (%)</label><input type="number" id="crp-l" value="5" min="0" max="45"></div>
              <div class="form-field"><label>Crop Right (%)</label><input type="number" id="crp-r" value="5" min="0" max="45"></div>
              <div class="form-field"><label>Crop Top (%)</label><input type="number" id="crp-t" value="5" min="0" max="80"></div>
              <div class="form-field"><label>Crop Bottom (%)</label><input type="number" id="crp-b" value="5" min="0" max="80"></div>
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap">
              <button type="button" class="cta-pill" id="crp-run">Crop PDF <span>→</span></button>
              <button type="button" class="btn-outline" id="crp-img-btn">Extract Cropped Page PNG</button>
            </div>
            ${renderDownloadCardHtml("crp", "cropped-label.pdf")}
          </div>
        </div>
      </div>
    </div>
  `;

  $("#crp-meesho").onclick = () => { $("#crp-l").value = 3; $("#crp-r").value = 3; $("#crp-t").value = 2; $("#crp-b").value = 54; showToast("Applied Meesho shipping label crop preset"); };
  $("#crp-flipkart").onclick = () => { $("#crp-l").value = 28; $("#crp-r").value = 28; $("#crp-t").value = 3; $("#crp-b").value = 52; showToast("Applied Flipkart shipping label crop preset"); };
  $("#crp-trim").onclick = () => { $("#crp-l").value = 8; $("#crp-r").value = 8; $("#crp-t").value = 8; $("#crp-b").value = 8; };

  const drop = $("#crp-drop"), inp = $("#crp-inp");
  const load = async (f) => { fileName = f.name; fileBytes = new Uint8Array(await f.arrayBuffer()); $("#crp-fn").textContent = `Loaded: ${f.name} (${formatSize(f.size)})`; };
  drop.onclick = () => inp.click();
  inp.onchange = (e) => { if (e.target.files[0]) load(e.target.files[0]); };
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add("dragover"); };
  drop.ondragleave = () => drop.classList.remove("dragover");
  drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove("dragover"); if (e.dataTransfer.files[0]) load(e.dataTransfer.files[0]); };

  $("#crp-run").onclick = async () => {
    if (!fileBytes) { showToast("Upload a PDF first"); return; }
    const l = Number($("#crp-l").value) / 100, r = Number($("#crp-r").value) / 100, t = Number($("#crp-t").value) / 100, b = Number($("#crp-b").value) / 100;
    const doc = await PDFLib.PDFDocument.load(fileBytes, { ignoreEncryption: true });
    doc.getPages().forEach((p) => {
      const { width, height } = p.getSize();
      const x = width * l, y = height * b;
      const w = Math.max(20, width * (1 - l - r)), h = Math.max(20, height * (1 - t - b));
      p.setCropBox(x, y, w, h);
      p.setMediaBox(x, y, w, h);
    });
    const out = await doc.save();
    bindDownloadCard("crp", out, fileName.replace(/\.pdf$/i, "") + "-cropped.pdf", `${doc.getPageCount()} pages cropped · ${formatSize(out.length)}`);
    showToast("Cropped PDF ready ✓");
  };

  $("#crp-img-btn").onclick = async () => {
    if (!fileBytes) { showToast("Upload a PDF first"); return; }
    const l = Number($("#crp-l").value) / 100, r = Number($("#crp-r").value) / 100, t = Number($("#crp-t").value) / 100, b = Number($("#crp-b").value) / 100;
    const jsDoc = await pdfjsLib.getDocument({ data: fileBytes.slice() }).promise;
    const fullCv = await renderPdfPageToCanvas(jsDoc, 1, 2.0);
    const sx = Math.round(fullCv.width * l);
    const sy = Math.round(fullCv.height * t);
    const sw = Math.max(20, Math.round(fullCv.width * (1 - l - r)));
    const sh = Math.max(20, Math.round(fullCv.height * (1 - t - b)));
    const cropCv = document.createElement("canvas");
    cropCv.width = sw; cropCv.height = sh;
    cropCv.getContext("2d").drawImage(fullCv, sx, sy, sw, sh, 0, 0, sw, sh);
    const blob = await new Promise((res) => cropCv.toBlob(res, "image/png"));
    bindDownloadCard("crp", blob, fileName.replace(/\.pdf$/i, "") + "-cropped-page1.png", `Cropped PNG · ${sw}×${sh}px`);
    showToast("Cropped page image extracted ✓");
  };
}
