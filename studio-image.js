/**
 * PDF Studio — Interactive Image Studio Suite (13 Tools)
 * Optimize (Compress, Upscale, AI Remove Background Studio), Create (Photo Editor, Meme Generator),
 * Modify (Resize, Crop, Batch Rotate), Convert (To JPG, From JPG, HTML to Image),
 * Security (Watermark Image, Blur Face & Privacy Redact).
 */

const IMAGE_STUDIO_IDS = new Set([
  "img-compress",
  "img-upscale",
  "img-remove-bg",
  "img-ai-dress-face",
  "img-photo-editor",
  "img-meme-generator",
  "img-resize",
  "img-crop",
  "img-rotate-batch",
  "img-convert-to-jpg",
  "img-convert-from-jpg",
  "img-html-to-image",
  "img-watermark",
  "img-blur-face"
]);

window.isAdvancedImageTool = (id) => IMAGE_STUDIO_IDS.has(id);

function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    if (!file) {
      reject(new Error("No image file selected."));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => resolve({ img, dataUrl: reader.result, file });
      img.onerror = () => reject(new Error(`Could not decode image: ${file.name || "file"}`));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error(`Failed to read file: ${file.name || "file"}`));
    reader.readAsDataURL(file);
  });
}

function loadImageFromBlobOrUrl(blobOrUrl, name = "image.png") {
  return new Promise((resolve, reject) => {
    const isBlob = blobOrUrl instanceof Blob;
    const url = isBlob ? URL.createObjectURL(blobOrUrl) : blobOrUrl;
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      resolve({
        img,
        dataUrl: url,
        file: isBlob ? new File([blobOrUrl], name, { type: blobOrUrl.type || "image/png" }) : { name, size: 0, type: "image/png" },
        revoke: () => { if (isBlob) URL.revokeObjectURL(url); }
      });
    };
    img.onerror = () => {
      if (isBlob) URL.revokeObjectURL(url);
      reject(new Error("Failed to load image preview."));
    };
    img.src = url;
  });
}

function bindImageDropZone(drop, inp, onFiles, multiple = false) {
  if (!drop || !inp) return;
  drop.onclick = () => inp.click();
  inp.onchange = async (e) => {
    const list = Array.from(e.target.files || []).filter((f) => f.type.startsWith("image/") || /\.(png|jpe?g|webp|gif|bmp|svg|avif)$/i.test(f.name));
    if (!list.length) return;
    try {
      await onFiles(multiple ? list : list[0]);
    } catch (err) {
      showToast(err?.message || "Failed to load image");
    }
    inp.value = "";
  };
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add("dragover"); };
  drop.ondragleave = () => drop.classList.remove("dragover");
  drop.ondrop = async (e) => {
    e.preventDefault();
    drop.classList.remove("dragover");
    const list = Array.from(e.dataTransfer?.files || []).filter((f) => f.type.startsWith("image/") || /\.(png|jpe?g|webp|gif|bmp|svg|avif)$/i.test(f.name));
    if (!list.length) { showToast("Please drop a valid image file"); return; }
    try {
      await onFiles(multiple ? list : list[0]);
    } catch (err) {
      showToast(err?.message || "Failed to load image");
    }
  };
}

function canvasToBlob(canvas, mime = "image/png", quality = 0.92) {
  return new Promise((resolve) => canvas.toBlob((b) => resolve(b), mime, quality));
}

function applyUnsharpMask(ctx, width, height, amount = 0.45) {
  const src = ctx.getImageData(0, 0, width, height);
  const d = src.data;
  const copy = new Uint8ClampedArray(d);
  const w4 = width * 4;
  for (let y = 1; y < height - 1; y++) {
    for (let x = 1; x < width - 1; x++) {
      const idx = y * w4 + x * 4;
      for (let c = 0; c < 3; c++) {
        const blur = (
          copy[idx - w4 + c] +
          copy[idx + w4 + c] +
          copy[idx - 4 + c] +
          copy[idx + 4 + c] +
          copy[idx + c] * 2
        ) / 6;
        d[idx + c] = Math.max(0, Math.min(255, copy[idx + c] + (copy[idx + c] - blur) * amount));
      }
    }
  }
  ctx.putImageData(src, 0, 0);
}

window.renderAdvancedImageTool = function (tool) {
  switch (tool.id) {
    case "img-compress": return renderImgCompress(tool);
    case "img-upscale": return renderImgUpscale(tool);
    case "img-remove-bg": return renderImgRemoveBg(tool);
    case "img-ai-dress-face": return renderImgAiDressFace(tool);
    case "img-photo-editor": return renderImgPhotoEditor(tool);
    case "img-meme-generator": return renderImgMemeGenerator(tool);
    case "img-resize": return renderImgResize(tool);
    case "img-crop": return renderImgCrop(tool);
    case "img-rotate-batch": return renderImgRotateBatch(tool);
    case "img-convert-to-jpg": return renderImgConvertToJpg(tool);
    case "img-convert-from-jpg": return renderImgConvertFromJpg(tool);
    case "img-html-to-image": return renderImgHtmlToImage(tool);
    case "img-watermark": return renderImgWatermark(tool);
    case "img-blur-face": return renderImgBlurFace(tool);
    default: return false;
  }
};

/* =========================================================================
   1. COMPRESS IMAGE
   ========================================================================= */
function renderImgCompress(tool) {
  let loaded = null;
  let lastPreviewUrl = null;
  let blobTimer = null;

  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="file-workspace">
        <div class="panel">
          <div class="panel-head"><span>Upload &amp; Quality</span><span id="ic-orig" class="mono-num" style="font-size:11.5px;color:var(--text-muted)">No image</span></div>
          <div class="panel-body form-card">
            <div class="drop-zone" id="ic-drop"><b>Drop JPG, PNG, WebP, SVG, or GIF</b><small>Compresses cleanly in browser memory</small><input type="file" id="ic-inp" accept="image/*" hidden></div>
            <div class="form-field"><label>Quality <span id="ic-qv" class="mono-num">75%</span></label><input type="range" id="ic-q" min="10" max="98" value="75"></div>
            <div class="form-field"><label>Output Format</label>
              <select id="ic-fmt">
                <option value="image/jpeg">JPEG (Best for photos)</option>
                <option value="image/webp">WebP (Smallest modern web size)</option>
                <option value="image/png">PNG (Lossless)</option>
              </select>
            </div>
            <div class="kpi-grid">
              <div class="kpi-card"><small>ORIGINAL</small><b id="ic-k1">—</b></div>
              <div class="kpi-card"><small>COMPRESSED</small><b id="ic-k2">—</b></div>
            </div>
            ${renderDownloadCardHtml("ic", "compressed-image.jpg")}
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><span>Compressed Preview</span></div>
          <div class="panel-body studio-img-stage">
            <img id="ic-prev" style="display:none" alt="Preview">
            <span id="ic-ph" style="color:var(--text-muted);text-align:center">Upload an image to compare quality and file size.</span>
          </div>
        </div>
      </div>
    </div>
  `;

  async function process() {
    if (!loaded) return;
    const q = Number($("#ic-q").value) / 100;
    $("#ic-qv").textContent = `${Math.round(q * 100)}%`;
    const fmt = $("#ic-fmt").value;
    const cv = document.createElement("canvas");
    cv.width = loaded.img.naturalWidth; cv.height = loaded.img.naturalHeight;
    const ctx = cv.getContext("2d");
    if (fmt === "image/jpeg") { ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, cv.width, cv.height); }
    ctx.drawImage(loaded.img, 0, 0);
    const blob = await canvasToBlob(cv, fmt, q);
    if (!blob) return;
    if (lastPreviewUrl) URL.revokeObjectURL(lastPreviewUrl);
    lastPreviewUrl = URL.createObjectURL(blob);
    $("#ic-prev").src = lastPreviewUrl; $("#ic-prev").style.display = "block"; $("#ic-ph").style.display = "none";
    $("#ic-k2").textContent = formatSize(blob.size);
    const ext = fmt === "image/webp" ? "webp" : fmt === "image/png" ? "png" : "jpg";
    const pct = loaded.file.size ? Math.max(0, (1 - blob.size / loaded.file.size) * 100).toFixed(1) : "0.0";
    bindDownloadCard("ic", blob, loaded.file.name.replace(/\.[^.]+$/, "") + `-compressed.${ext}`, `${formatSize(blob.size)} · Saved ${pct}%`);
  }

  const scheduleProcess = () => {
    $("#ic-qv").textContent = `${$("#ic-q").value}%`;
    clearTimeout(blobTimer);
    blobTimer = setTimeout(process, 140);
  };
  $("#ic-q").oninput = scheduleProcess;
  $("#ic-fmt").onchange = process;

  bindImageDropZone($("#ic-drop"), $("#ic-inp"), async (f) => {
    loaded = await loadImageFromFile(f);
    $("#ic-orig").textContent = formatSize(f.size);
    $("#ic-k1").textContent = formatSize(f.size);
    await process();
    showToast("Image compressed ✓");
  });
}

/* =========================================================================
   2. UPSCALE IMAGE (2X / 3X / 4X WITH DETAIL SHARPENING)
   ========================================================================= */
function renderImgUpscale(tool) {
  let loaded = null;
  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="file-workspace">
        <div class="panel">
          <div class="panel-head"><span>Upscale Settings</span></div>
          <div class="panel-body form-card">
            <div class="drop-zone" id="up-drop"><b>Drop Image to Upscale</b><small>High-resolution enlargement with crisp unsharp edge enhancement</small><input type="file" id="up-inp" accept="image/*" hidden></div>
            <div class="form-field"><label>Scale Factor</label>
              <select id="up-scale">
                <option value="2">2× Super Resolution</option>
                <option value="3">3× High Definition</option>
                <option value="4">4× Ultra HD (Capped at 4096px)</option>
              </select>
            </div>
            <div class="form-field"><label>Edge Sharpening <span id="up-sv" class="mono-num">55%</span></label><input type="range" id="up-sharp" min="0" max="120" value="55"></div>
            <button type="button" class="cta-pill" id="up-run" style="width:fit-content">Upscale Image <span>→</span></button>
            ${renderDownloadCardHtml("up", "upscaled-hd.png")}
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><span>Upscaled Preview</span><span id="up-dim" class="mono-num" style="font-size:11.5px;color:var(--text-muted)">—</span></div>
          <div class="panel-body studio-img-stage">
            <canvas id="up-cv" style="display:none"></canvas>
            <span id="up-ph" style="color:var(--text-muted);text-align:center">Upload an image and click Upscale.</span>
          </div>
        </div>
      </div>
    </div>
  `;

  $("#up-sharp").oninput = () => { $("#up-sv").textContent = $("#up-sharp").value + "%"; };
  bindImageDropZone($("#up-drop"), $("#up-inp"), async (f) => {
    loaded = await loadImageFromFile(f);
    $("#up-dim").textContent = `Original: ${loaded.img.naturalWidth}×${loaded.img.naturalHeight}px`;
    const cv = $("#up-cv");
    cv.width = loaded.img.naturalWidth; cv.height = loaded.img.naturalHeight;
    cv.getContext("2d").drawImage(loaded.img, 0, 0);
    cv.style.display = "block"; $("#up-ph").style.display = "none";
    showToast("Image loaded — click Upscale Image ✓");
  });

  $("#up-run").onclick = async () => {
    if (!loaded) { showToast("Upload an image first"); return; }
    const factor = Number($("#up-scale").value) || 2;
    const maxDim = 4096;
    const scale = Math.min(factor, maxDim / Math.max(loaded.img.naturalWidth, loaded.img.naturalHeight));
    const w = Math.max(1, Math.round(loaded.img.naturalWidth * scale));
    const h = Math.max(1, Math.round(loaded.img.naturalHeight * scale));
    const cv = $("#up-cv");
    cv.width = w; cv.height = h;
    const ctx = cv.getContext("2d");
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(loaded.img, 0, 0, w, h);
    const sharpAmt = Number($("#up-sharp").value) / 100;
    if (sharpAmt > 0 && w * h <= 8000000) applyUnsharpMask(ctx, w, h, sharpAmt);
    cv.style.display = "block"; $("#up-ph").style.display = "none";
    $("#up-dim").textContent = `${loaded.img.naturalWidth}×${loaded.img.naturalHeight} → ${w}×${h}px`;
    const blob = await canvasToBlob(cv, "image/png");
    bindDownloadCard("up", blob, loaded.file.name.replace(/\.[^.]+$/, "") + `-${factor}x.png`, `${w}×${h}px · ${formatSize(blob.size)}`);
    showToast(`Upscaled to ${w}×${h}px ✓`);
  };
}

/* =========================================================================
   3. AI REMOVE BACKGROUND STUDIO (MULTI-TIER NEURAL + MATTING WORKSPACE)
      - Delegates segmentation & matte refinement to window.BgRemoverEngine:
        Tier 1: @imgly/background-removal ISNet (Fast & Ultra-HD, proxyToWorker: false)
        Tier 2: MediaPipe Vision Portrait AI (1.6MB lightweight neural backup)
        Tier 3: Studio CIELAB + K-Means++ + Sobel + Guided Filter CV Matting
      - Real-time Matte Edge & Halo Refine (Color Decontamination, Choke/Expand,
        Edge Contrast, Edge Feather) + Preview Cutout Caching for 60fps UI
      - Live Brush Cursor Ring, Magic Wand, 20-Step Undo/Redo, Before/After Split,
        Hold-to-Peek, Background Studio, Batch Filmstrip & Auto-Trim Export
   ========================================================================= */

/* Generate 4 zero-CORS studio sample images locally on demand (Portrait, Product, Car, Pet) */
function createBuiltInSampleDataUrl(kind) {
  const cv = document.createElement("canvas");
  cv.width = 720; cv.height = 540;
  const ctx = cv.getContext("2d");

  if (kind === "portrait") {
    const bg = ctx.createLinearGradient(0, 0, 720, 540);
    bg.addColorStop(0, "#1e3a8a"); bg.addColorStop(1, "#0f172a");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 720, 540);
    ctx.fillStyle = "rgba(96,165,250,0.16)";
    ctx.beginPath(); ctx.arc(140, 130, 90, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(600, 170, 75, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f97316";
    ctx.beginPath(); ctx.ellipse(360, 520, 175, 165, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fde68a";
    ctx.fillRect(326, 300, 68, 85);
    ctx.fillStyle = "#fed7aa";
    ctx.beginPath(); ctx.ellipse(360, 228, 86, 106, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#1c1917";
    ctx.beginPath(); ctx.arc(360, 198, 92, Math.PI * 0.96, Math.PI * 2.04); ctx.fill();
    ctx.strokeStyle = "#1e293b"; ctx.lineWidth = 4;
    ctx.strokeRect(306, 212, 44, 28); ctx.strokeRect(370, 212, 44, 28);
    ctx.beginPath(); ctx.moveTo(350, 224); ctx.lineTo(370, 224); ctx.stroke();
    ctx.fillStyle = "#1e293b";
    ctx.beginPath(); ctx.arc(328, 226, 5, 0, Math.PI * 2); ctx.arc(392, 226, 5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#9a3412"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(360, 260, 24, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  } else if (kind === "product") {
    const bg = ctx.createLinearGradient(0, 0, 0, 540);
    bg.addColorStop(0, "#e2e8f0"); bg.addColorStop(1, "#cbd5e1");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 720, 540);
    ctx.fillStyle = "#0f172a";
    ctx.beginPath(); ctx.roundRect(275, 165, 170, 290, 32); ctx.fill();
    const sheen = ctx.createLinearGradient(275, 165, 445, 165);
    sheen.addColorStop(0, "#1d4ed8"); sheen.addColorStop(0.4, "#3b82f6"); sheen.addColorStop(1, "#1e3a8a");
    ctx.fillStyle = sheen;
    ctx.beginPath(); ctx.roundRect(285, 180, 150, 260, 24); ctx.fill();
    ctx.fillStyle = "#94a3b8";
    ctx.beginPath(); ctx.roundRect(320, 95, 80, 78, 12); ctx.fill();
    ctx.fillStyle = "#f8fafc";
    ctx.font = "800 22px sans-serif"; ctx.textAlign = "center";
    ctx.fillText("STUDIO", 360, 295);
    ctx.font = "600 13px sans-serif"; ctx.fillStyle = "#dbeafe";
    ctx.fillText("EDITION 01", 360, 322);
  } else if (kind === "car") {
    const bg = ctx.createLinearGradient(0, 0, 0, 540);
    bg.addColorStop(0, "#bae6fd"); bg.addColorStop(0.65, "#e0f2fe"); bg.addColorStop(0.65, "#94a3b8"); bg.addColorStop(1, "#64748b");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 720, 540);
    ctx.fillStyle = "#dc2626";
    ctx.beginPath();
    ctx.moveTo(115, 345); ctx.lineTo(145, 275); ctx.lineTo(255, 260); ctx.lineTo(355, 200);
    ctx.lineTo(505, 200); ctx.lineTo(575, 262); ctx.lineTo(615, 285); ctx.lineTo(610, 345);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#0f172a";
    ctx.beginPath(); ctx.moveTo(275, 258); ctx.lineTo(360, 214); ctx.lineTo(485, 214); ctx.lineTo(540, 258); ctx.closePath(); ctx.fill();
    [225, 505].forEach((wx) => {
      ctx.fillStyle = "#111827"; ctx.beginPath(); ctx.arc(wx, 352, 46, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#cbd5e1"; ctx.beginPath(); ctx.arc(wx, 352, 24, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#334155"; ctx.beginPath(); ctx.arc(wx, 352, 9, 0, Math.PI * 2); ctx.fill();
    });
  } else {
    const bg = ctx.createLinearGradient(0, 0, 720, 540);
    bg.addColorStop(0, "#d1fae5"); bg.addColorStop(1, "#a7f3d0");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 720, 540);
    ctx.fillStyle = "#d97706";
    ctx.beginPath(); ctx.ellipse(360, 465, 130, 120, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fef3c7";
    ctx.beginPath(); ctx.ellipse(360, 465, 76, 95, 0, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#b45309";
    ctx.beginPath(); ctx.moveTo(245, 225); ctx.lineTo(275, 105); ctx.lineTo(335, 178); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(475, 225); ctx.lineTo(445, 105); ctx.lineTo(385, 178); ctx.closePath(); ctx.fill();
    ctx.fillStyle = "#f59e0b";
    ctx.beginPath(); ctx.ellipse(360, 265, 122, 108, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fef3c7";
    ctx.beginPath(); ctx.ellipse(360, 305, 88, 62, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#1c1917";
    ctx.beginPath(); ctx.arc(312, 248, 12, 0, Math.PI * 2); ctx.arc(408, 248, 12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(308, 244, 4, 0, Math.PI * 2); ctx.arc(404, 244, 4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#1c1917";
    ctx.beginPath(); ctx.ellipse(360, 288, 18, 12, 0, 0, Math.PI * 2); ctx.fill();
  }
  return cv.toDataURL("image/png");
}

function renderImgRemoveBg(tool) {
  const Engine = window.BgRemoverEngine;
  // Batch queue of items: { id, name, origCanvas, maskCanvas, undoStack, redoStack, status, engineUsed }
  const items = [];
  let activeIdx = -1;
  let runToken = 0;

  // Editor state
  let engineMode = "ai_fast"; // ai_fast | ai_hq | mp_portrait | smart_edge
  let toolMode = "compare"; // compare | wand | erase | restore
  let brushSize = 28;
  let brushSoftness = 0.35;
  let splitRatio = 0.5;
  let isHoldingPeek = false;
  let zoom = 1;
  let panX = 0;
  let panY = 0;
  let isPanning = false;
  let isBrushing = false;
  let panStart = null;
  let lastBrushPt = null;
  let hoverPt = null;
  let isDraggingSplit = false;

  // Matte Edge & Halo Refinement state
  let decontaminateOn = true;
  let edgeShift = 0;       // -4..+4 px
  let edgeContrast = 10;   // -30..+50
  let edgeFeather = 0;     // 0..6 px
  let autoTrimExport = false;

  // Background Studio state
  let bgType = "transparent"; // transparent | solid | gradient | blur | image
  let checkerTheme = "dark"; // dark | light
  let solidColor = "#ffffff";
  let gradientStops = ["#2563eb", "#7c3aed"];
  let bgBlurPx = 16;
  let customBgImg = null;
  let customBgFit = "cover"; // cover | contain
  let shadowOn = false;
  let shadowBlur = 24;
  let shadowOpacity = 0.35;
  let exportFormat = "image/png";
  let smartTol = 28;
  let smartFea = 10;

  // Reusable offscreen work canvases + smart cutout cache (60fps slider & brush preview!)
  const previewCutCanvas = document.createElement("canvas");
  const compCanvas = document.createElement("canvas");
  let previewCutItemId = null;
  let previewCutDirty = true;

  function invalidatePreviewCut() {
    previewCutDirty = true;
  }

  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}

      <div class="rbg-workspace">
        <!-- LEFT CONTROL SIDEBAR -->
        <div class="panel rbg-sidebar">
          <div class="panel-head">
            <span>AI Background Studio</span>
            <span id="rbg-engine-badge" class="mono-num" style="font-size:11px;color:var(--accent)">AI Ready</span>
          </div>
          <div class="panel-body form-card">
            <div class="drop-zone" id="rbg-drop" style="padding:18px 14px">
              <b>Drop Photos / Paste (Ctrl+V)</b>
              <small>PNG, JPG, WebP · Multi-image batch · Up to 4K safe</small>
              <input type="file" id="rbg-inp" accept="image/*" multiple hidden>
            </div>

            <!-- 4 INSTANT ONE-CLICK SAMPLE CARDS -->
            <div>
              <div style="font-size:11.5px;font-weight:600;color:var(--text-muted);margin-bottom:6px">Instant Try-Out Samples</div>
              <div class="rbg-samples-grid" id="rbg-samples">
                <button type="button" class="rbg-sample-btn" data-sample="portrait">Portrait</button>
                <button type="button" class="rbg-sample-btn" data-sample="product">Product</button>
                <button type="button" class="rbg-sample-btn" data-sample="car">Sports Car</button>
                <button type="button" class="rbg-sample-btn" data-sample="pet">Pet</button>
              </div>
            </div>

            <!-- AI ENGINE SELECTOR & PROGRESS BAR -->
            <div class="form-field">
              <label>Segmentation Engine</label>
              <select id="rbg-engine">
                <option value="ai_fast" selected>AI Neural Cutout (Fast · People, Pets, Products)</option>
                <option value="ai_hq">AI Neural Ultra-HD (Hair &amp; Fine Edges)</option>
                <option value="mp_portrait">Portrait AI Lite (1.6MB · Fast Selfies &amp; Hair)</option>
                <option value="smart_edge">Instant Studio CIELAB (Logos &amp; Solid BG)</option>
              </select>
            </div>

            <div id="rbg-smart-sliders" style="display:none;flex-direction:column;gap:10px">
              <div class="form-field"><label>Backdrop Tolerance <span id="rbg-tv" class="mono-num">28</span></label><input type="range" id="rbg-tol" min="6" max="80" value="28"></div>
              <div class="form-field"><label>Softness <span id="rbg-fv" class="mono-num">10</span></label><input type="range" id="rbg-fea" min="0" max="35" value="10"></div>
            </div>

            <div id="rbg-progress-wrap" class="rbg-progress-wrap" style="display:none">
              <div class="rbg-progress-top">
                <span id="rbg-progress-lbl">Preparing AI model...</span>
                <span id="rbg-progress-pct" class="mono-num">0%</span>
              </div>
              <div class="rbg-progress-track"><div id="rbg-progress-fill" class="rbg-progress-fill"></div></div>
            </div>

            <button type="button" class="cta-pill" id="rbg-rerun" style="width:100%;justify-content:center">Re-Run Background Removal <span>→</span></button>

            <!-- MATTE EDGE & HALO REMOVAL -->
            <div class="rbg-section-box">
              <div class="rbg-section-title">Matte Edge &amp; Halo Refine</div>
              <label style="display:flex;align-items:center;gap:8px;font-size:12.5px;color:var(--text);cursor:pointer;margin-bottom:8px">
                <input type="checkbox" id="rbg-decontam" checked> Remove Color Halo (Decontaminate)
              </label>
              <div style="display:flex;flex-direction:column;gap:8px">
                <div class="form-field"><label>Edge Choke / Expand <span id="rbg-es-v" class="mono-num">0px</span></label><input type="range" id="rbg-es" min="-4" max="4" step="1" value="0"></div>
                <div class="form-field"><label>Edge Tightness <span id="rbg-ec-v" class="mono-num">+10</span></label><input type="range" id="rbg-ec" min="-30" max="50" step="2" value="10"></div>
                <div class="form-field"><label>Edge Feather <span id="rbg-ef-v" class="mono-num">0px</span></label><input type="range" id="rbg-ef" min="0" max="6" step="1" value="0"></div>
              </div>
            </div>

            <!-- MAGIC BRUSH & REFINEMENT -->
            <div class="rbg-section-box">
              <div class="rbg-section-title">Precision Refine Tools</div>
              <div class="rbg-tool-tabs" id="rbg-tool-tabs">
                <button type="button" class="rbg-tab active" data-mode="compare">Split</button>
                <button type="button" class="rbg-tab" data-mode="wand">Wand</button>
                <button type="button" class="rbg-tab" data-mode="erase">Erase</button>
                <button type="button" class="rbg-tab" data-mode="restore">Restore</button>
              </div>
              <div id="rbg-brush-controls" style="display:none;margin-top:10px;flex-direction:column;gap:8px">
                <div class="form-field"><label>Brush Size <span id="rbg-bs-val" class="mono-num">28px</span></label><input type="range" id="rbg-bs" min="6" max="120" value="28"></div>
                <div class="form-field"><label>Softness <span id="rbg-bh-val" class="mono-num">35%</span></label><input type="range" id="rbg-bh" min="0" max="90" value="35"></div>
              </div>
              <div id="rbg-wand-hint" style="display:none;font-size:11.5px;color:var(--text-muted);margin-top:8px">Click any leftover background pocket on the canvas to flood-erase it.</div>
              <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px">
                <button type="button" class="panel-btn" id="rbg-undo" title="Undo (Ctrl+Z)">↶ Undo</button>
                <button type="button" class="panel-btn" id="rbg-redo" title="Redo (Ctrl+Y)">↷ Redo</button>
                <button type="button" class="panel-btn" id="rbg-peek">Hold Original</button>
              </div>
            </div>

            <!-- BACKGROUND STUDIO -->
            <div class="rbg-section-box">
              <div class="rbg-section-title">Background Studio</div>
              <div class="rbg-tool-tabs" id="rbg-bg-tabs">
                <button type="button" class="rbg-tab active" data-bg="transparent">None</button>
                <button type="button" class="rbg-tab" data-bg="solid">Color</button>
                <button type="button" class="rbg-tab" data-bg="gradient">Gradient</button>
                <button type="button" class="rbg-tab" data-bg="blur">BG Blur</button>
                <button type="button" class="rbg-tab" data-bg="image">Photo</button>
              </div>

              <div id="rbg-bg-solid-opts" style="display:none;margin-top:10px">
                <div class="rbg-swatches">
                  <button type="button" class="rbg-swatch active" data-col="#ffffff" style="background:#ffffff" title="Passport White"></button>
                  <button type="button" class="rbg-swatch" data-col="#f1f5f9" style="background:#f1f5f9" title="Studio Light Gray"></button>
                  <button type="button" class="rbg-swatch" data-col="#0f172a" style="background:#0f172a" title="Studio Dark"></button>
                  <button type="button" class="rbg-swatch" data-col="#2563eb" style="background:#2563eb" title="Royal Blue"></button>
                  <button type="button" class="rbg-swatch" data-col="#dc2626" style="background:#dc2626" title="Crimson"></button>
                  <button type="button" class="rbg-swatch" data-col="#10b981" style="background:#10b981" title="Emerald"></button>
                  <input type="color" id="rbg-custom-col" value="#ffffff" title="Custom Hex Color" style="width:28px;height:28px;border:1px solid var(--line-strong);border-radius:7px;padding:1px;cursor:pointer;background:transparent">
                </div>
              </div>

              <div id="rbg-bg-grad-opts" style="display:none;margin-top:10px">
                <div class="rbg-swatches">
                  <button type="button" class="rbg-swatch active" data-g1="#2563eb" data-g2="#7c3aed" style="background:linear-gradient(135deg,#2563eb,#7c3aed)" title="Indigo Pulse"></button>
                  <button type="button" class="rbg-swatch" data-g1="#f97316" data-g2="#ec4899" style="background:linear-gradient(135deg,#f97316,#ec4899)" title="Sunset"></button>
                  <button type="button" class="rbg-swatch" data-g1="#06b6d4" data-g2="#3b82f6" style="background:linear-gradient(135deg,#06b6d4,#3b82f6)" title="Ocean"></button>
                  <button type="button" class="rbg-swatch" data-g1="#10b981" data-g2="#0ea5e9" style="background:linear-gradient(135deg,#10b981,#0ea5e9)" title="Mint"></button>
                  <button type="button" class="rbg-swatch" data-g1="#f8fafc" data-g2="#cbd5e1" style="background:linear-gradient(135deg,#f8fafc,#cbd5e1)" title="Studio Soft"></button>
                  <button type="button" class="rbg-swatch" data-g1="#111827" data-g2="#334155" style="background:linear-gradient(135deg,#111827,#334155)" title="Obsidian"></button>
                </div>
              </div>

              <div id="rbg-bg-blur-opts" style="display:none;margin-top:10px">
                <div class="form-field"><label>Background Blur <span id="rbg-blur-v" class="mono-num">16px</span></label><input type="range" id="rbg-blur-rng" min="2" max="45" value="16"></div>
              </div>

              <div id="rbg-bg-img-opts" style="display:none;margin-top:10px;flex-direction:column;gap:8px">
                <input type="file" id="rbg-bg-file" accept="image/*" style="font-size:12px">
                <select id="rbg-bg-fit">
                  <option value="cover">Cover (Fill Frame)</option>
                  <option value="contain">Contain (Fit Inside)</option>
                </select>
              </div>

              <!-- DROP SHADOW TOGGLE -->
              <div style="margin-top:10px;padding-top:10px;border-top:1px solid var(--line)">
                <label style="display:flex;align-items:center;gap:8px;font-size:12.5px;color:var(--text);cursor:pointer">
                  <input type="checkbox" id="rbg-shadow-on"> Soft Subject Drop Shadow
                </label>
                <div id="rbg-shadow-opts" style="display:none;margin-top:8px;flex-direction:column;gap:6px">
                  <div class="form-field"><label>Shadow Blur <span id="rbg-shb-v" class="mono-num">24px</span></label><input type="range" id="rbg-shb" min="4" max="64" value="24"></div>
                  <div class="form-field"><label>Opacity <span id="rbg-sho-v" class="mono-num">35%</span></label><input type="range" id="rbg-sho" min="10" max="85" value="35"></div>
                </div>
              </div>
            </div>

            <!-- FULL-RESOLUTION EXPORT -->
            <div class="rbg-section-box">
              <div class="rbg-section-title">Full-Resolution Export</div>
              <label style="display:flex;align-items:center;gap:8px;font-size:12px;color:var(--text-muted);cursor:pointer;margin-bottom:8px">
                <input type="checkbox" id="rbg-autotrim"> Auto-Trim Transparent Padding (Tight Crop)
              </label>
              <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
                <select id="rbg-exp-fmt" style="flex:1;min-width:110px">
                  <option value="image/png">PNG (Transparent)</option>
                  <option value="image/jpeg">JPG (Solid BG)</option>
                  <option value="image/webp">WebP (Compact)</option>
                </select>
                <button type="button" class="panel-btn primary" id="rbg-export-btn">Download Full Res</button>
              </div>
              <div id="rbg-exp-meta" class="mono-num" style="font-size:11.5px;color:var(--text-muted);margin-top:6px">Ready when image is loaded</div>
            </div>
          </div>
        </div>

        <!-- RIGHT HIGH-DPI INTERACTIVE CANVAS WORKSPACE -->
        <div class="panel rbg-stage-panel">
          <div class="panel-head">
            <span id="rbg-stage-title">Interactive Cutout Preview</span>
            <div class="panel-actions">
              <button type="button" class="panel-btn" id="rbg-checker-toggle" title="Toggle checkerboard theme">Grid</button>
              <button type="button" class="panel-btn" id="rbg-zoom-out" title="Zoom out">−</button>
              <span id="rbg-zoom-lbl" class="mono-num" style="font-size:11.5px;min-width:40px;text-align:center">100%</span>
              <button type="button" class="panel-btn" id="rbg-zoom-in" title="Zoom in">+</button>
              <button type="button" class="panel-btn" id="rbg-zoom-reset" title="Reset zoom & pan">Fit</button>
            </div>
          </div>

          <!-- FIXED-PROPORTION, ZERO-OVERFLOW VIEWPORT STAGE -->
          <div class="rbg-viewport checker-dark" id="rbg-viewport">
            <canvas id="rbg-view-cv" class="rbg-view-cv"></canvas>
            <div id="rbg-split-handle" class="rbg-split-handle" style="display:none">
              <div class="rbg-split-knob">⇆</div>
            </div>
            <div id="rbg-empty" class="rbg-empty-state">
              <div style="font-size:28px;margin-bottom:6px">✦</div>
              <b>Drop, paste (Ctrl+V), or choose a sample image</b>
              <small>Multi-tier AI + color decontamination — full resolution preserved on export.</small>
            </div>
          </div>

          <!-- BATCH QUEUE FILMSTRIP -->
          <div class="rbg-filmstrip" id="rbg-filmstrip" style="display:none"></div>
        </div>
      </div>
    </div>
  `;

  const viewport = $("#rbg-viewport");
  const viewCv = $("#rbg-view-cv");
  const vctx = viewCv.getContext("2d");
  const splitHandle = $("#rbg-split-handle");

  function currentItem() {
    return activeIdx >= 0 && activeIdx < items.length ? items[activeIdx] : null;
  }

  function setProgress(visible, label = "", pct = 0) {
    const wrap = $("#rbg-progress-wrap");
    if (!wrap) return;
    wrap.style.display = visible ? "flex" : "none";
    if (visible) {
      $("#rbg-progress-lbl").textContent = label;
      const clamped = Math.max(0, Math.min(100, Math.round(pct)));
      $("#rbg-progress-pct").textContent = `${clamped}%`;
      $("#rbg-progress-fill").style.width = `${clamped}%`;
    }
  }

  function pushUndo(item) {
    if (!item || !item.maskCanvas) return;
    const snap = document.createElement("canvas");
    snap.width = item.maskCanvas.width;
    snap.height = item.maskCanvas.height;
    snap.getContext("2d").drawImage(item.maskCanvas, 0, 0);
    item.undoStack.push(snap);
    if (item.undoStack.length > 20) item.undoStack.shift();
    item.redoStack.length = 0;
  }

  /* Build refined cutout (uses BgRemoverEngine decontamination + edge shift/contrast/feather) */
  function buildCutoutLayer(item, targetCutCv, maxDim = 0) {
    const refineOpts = {
      maxDim,
      edgeShift,
      edgeContrast,
      edgeFeather,
      decontaminate: decontaminateOn
    };
    if (Engine && typeof Engine.buildRefinedCutoutCanvas === "function") {
      return Engine.buildRefinedCutoutCanvas(item.origCanvas, item.maskCanvas, targetCutCv, refineOpts);
    }
    const srcW = item.origCanvas.width, srcH = item.origCanvas.height;
    const scale = maxDim > 0 ? Math.min(1, maxDim / Math.max(srcW, srcH)) : 1;
    const w = Math.max(1, Math.round(srcW * scale));
    const h = Math.max(1, Math.round(srcH * scale));
    targetCutCv.width = w; targetCutCv.height = h;
    const cctx = targetCutCv.getContext("2d");
    cctx.clearRect(0, 0, w, h);
    cctx.drawImage(item.origCanvas, 0, 0, w, h);
    cctx.globalCompositeOperation = "destination-in";
    cctx.drawImage(item.maskCanvas, 0, 0, w, h);
    cctx.globalCompositeOperation = "source-over";
    return targetCutCv;
  }

  /* Composite subject cutout + background studio + shadow onto targetCv */
  function buildCompositeCanvas(item, targetCv, maxDim = 0, usePreviewCache = false) {
    let cutLayer;
    if (usePreviewCache) {
      if (previewCutDirty || previewCutItemId !== item.id) {
        buildCutoutLayer(item, previewCutCanvas, maxDim || 1280);
        previewCutItemId = item.id;
        previewCutDirty = false;
      }
      cutLayer = previewCutCanvas;
    } else {
      const fullCut = document.createElement("canvas");
      cutLayer = buildCutoutLayer(item, fullCut, maxDim);
    }

    const w = cutLayer.width;
    const h = cutLayer.height;
    const scale = w / Math.max(1, item.origCanvas.width);

    targetCv.width = w; targetCv.height = h;
    const ctx = targetCv.getContext("2d");
    ctx.clearRect(0, 0, w, h);

    if (bgType === "solid") {
      ctx.fillStyle = solidColor;
      ctx.fillRect(0, 0, w, h);
    } else if (bgType === "gradient") {
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, gradientStops[0]);
      g.addColorStop(1, gradientStops[1]);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    } else if (bgType === "blur") {
      ctx.save();
      ctx.filter = `blur(${Math.max(1, Math.round(bgBlurPx * scale))}px)`;
      const pad = Math.ceil(bgBlurPx * scale * 1.5);
      ctx.drawImage(item.origCanvas, -pad, -pad, w + pad * 2, h + pad * 2);
      ctx.restore();
    } else if (bgType === "image" && customBgImg) {
      const iw = customBgImg.naturalWidth || 1, ih = customBgImg.naturalHeight || 1;
      const ratio = customBgFit === "cover" ? Math.max(w / iw, h / ih) : Math.min(w / iw, h / ih);
      const dw = iw * ratio, dh = ih * ratio;
      ctx.fillStyle = "#0f172a";
      if (customBgFit === "contain") ctx.fillRect(0, 0, w, h);
      ctx.drawImage(customBgImg, (w - dw) / 2, (h - dh) / 2, dw, dh);
    }

    ctx.save();
    if (shadowOn) {
      ctx.shadowColor = `rgba(0, 0, 0, ${shadowOpacity})`;
      ctx.shadowBlur = shadowBlur * scale;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = Math.round(shadowBlur * 0.25 * scale);
    }
    ctx.drawImage(cutLayer, 0, 0, w, h);
    ctx.restore();
    return { canvas: targetCv, cutLayer };
  }

  /* Compute exact fitted image draw rectangle inside the viewport canvas */
  function getDrawRect(item, vw, vh) {
    const pad = 20;
    const availW = Math.max(40, vw - pad * 2);
    const availH = Math.max(40, vh - pad * 2);
    const iw = item.origCanvas.width;
    const ih = item.origCanvas.height;
    const fitScale = Math.min(availW / iw, availH / ih);
    const drawW = iw * fitScale * zoom;
    const drawH = ih * fitScale * zoom;
    const drawX = (vw - drawW) / 2 + panX;
    const drawY = (vh - drawH) / 2 + panY;
    return { x: drawX, y: drawY, w: drawW, h: drawH, scale: fitScale * zoom };
  }

  /* Render high-DPI canvas inside the locked viewport stage (NEVER overflows!) */
  function renderViewport() {
    if (!viewport || !viewCv || !vctx) return;
    const item = currentItem();
    const rect = viewport.getBoundingClientRect();
    const vw = Math.max(200, Math.floor(rect.width));
    const vh = Math.max(260, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    if (viewCv.width !== Math.floor(vw * dpr) || viewCv.height !== Math.floor(vh * dpr)) {
      viewCv.width = Math.floor(vw * dpr);
      viewCv.height = Math.floor(vh * dpr);
    }
    vctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    vctx.clearRect(0, 0, vw, vh);

    if (!item) {
      $("#rbg-empty").style.display = "flex";
      splitHandle.style.display = "none";
      return;
    }
    $("#rbg-empty").style.display = "none";

    // Build fast preview composite using cached refined cutout (60fps slider & brush preview!)
    buildCompositeCanvas(item, compCanvas, 1280, true);
    const dr = getDrawRect(item, vw, vh);

    if (isHoldingPeek) {
      vctx.drawImage(item.origCanvas, dr.x, dr.y, dr.w, dr.h);
      splitHandle.style.display = "none";
    } else if (toolMode === "compare") {
      const splitX = dr.x + dr.w * splitRatio;
      vctx.save();
      vctx.beginPath();
      vctx.rect(splitX, 0, vw - splitX, vh);
      vctx.clip();
      vctx.drawImage(compCanvas, dr.x, dr.y, dr.w, dr.h);
      vctx.restore();

      vctx.save();
      vctx.beginPath();
      vctx.rect(0, 0, splitX, vh);
      vctx.clip();
      vctx.drawImage(item.origCanvas, dr.x, dr.y, dr.w, dr.h);
      vctx.restore();

      vctx.font = "600 11px sans-serif";
      if (splitRatio > 0.14) {
        vctx.fillStyle = "rgba(15,23,42,0.74)";
        vctx.fillRect(dr.x + 10, dr.y + 10, 62, 22);
        vctx.fillStyle = "#fff";
        vctx.fillText("ORIGINAL", dr.x + 16, dr.y + 25);
      }
      if (splitRatio < 0.86) {
        vctx.fillStyle = "rgba(37,99,235,0.88)";
        vctx.fillRect(dr.x + dr.w - 66, dr.y + 10, 56, 22);
        vctx.fillStyle = "#fff";
        vctx.fillText("CUTOUT", dr.x + dr.w - 60, dr.y + 25);
      }

      splitHandle.style.display = "flex";
      splitHandle.style.left = `${Math.max(8, Math.min(vw - 8, splitX))}px`;
    } else {
      vctx.drawImage(compCanvas, dr.x, dr.y, dr.w, dr.h);
      splitHandle.style.display = "none";
    }

    // Live translucent Brush Cursor Ring when Erase/Restore is active
    if ((toolMode === "erase" || toolMode === "restore") && hoverPt && !isHoldingPeek) {
      const r = Math.max(3, brushSize / 2);
      vctx.save();
      vctx.beginPath();
      vctx.arc(hoverPt.sx, hoverPt.sy, r, 0, Math.PI * 2);
      vctx.fillStyle = toolMode === "erase" ? "rgba(239, 68, 68, 0.16)" : "rgba(16, 185, 129, 0.18)";
      vctx.fill();
      vctx.lineWidth = 1.6;
      vctx.strokeStyle = toolMode === "erase" ? "rgba(239, 68, 68, 0.92)" : "rgba(16, 185, 129, 0.92)";
      vctx.stroke();
      vctx.beginPath();
      vctx.arc(hoverPt.sx, hoverPt.sy, Math.max(1, r - 1.5), 0, Math.PI * 2);
      vctx.lineWidth = 1;
      vctx.strokeStyle = "rgba(255,255,255,0.75)";
      vctx.stroke();
      vctx.restore();
    }

    $("#rbg-zoom-lbl").textContent = `${Math.round(zoom * 100)}%`;
    $("#rbg-stage-title").textContent = `${item.name} (${item.origCanvas.width}×${item.origCanvas.height}px)`;
    $("#rbg-exp-meta").textContent = `Full res: ${item.origCanvas.width}×${item.origCanvas.height}px · Engine: ${item.engineUsed}`;
  }

  /* Map client pointer coordinates accurately to original image pixel space */
  function clientToImageCoords(e) {
    const item = currentItem();
    if (!item) return null;
    const rect = viewport.getBoundingClientRect();
    const sx = e.clientX - rect.left;
    const sy = e.clientY - rect.top;
    const dr = getDrawRect(item, rect.width, rect.height);
    const ix = ((sx - dr.x) / dr.w) * item.origCanvas.width;
    const iy = ((sy - dr.y) / dr.h) * item.origCanvas.height;
    return { sx, sy, ix, iy, dr };
  }

  /* Non-destructive Brush stroke on full-resolution maskCanvas */
  function applyBrushStroke(item, ptA, ptB) {
    const mctx = item.maskCanvas.getContext("2d");
    const radius = Math.max(2, (brushSize / 2) / Math.max(0.15, getDrawRect(item, viewport.clientWidth, viewport.clientHeight).scale));
    const steps = Math.max(1, Math.ceil(Math.hypot(ptB.ix - ptA.ix, ptB.iy - ptA.iy) / Math.max(2, radius * 0.35)));
    mctx.save();
    mctx.globalCompositeOperation = toolMode === "erase" ? "destination-out" : "source-over";

    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = ptA.ix + (ptB.ix - ptA.ix) * t;
      const y = ptA.iy + (ptB.iy - ptA.iy) * t;
      const grad = mctx.createRadialGradient(x, y, radius * (1 - brushSoftness), x, y, radius);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      mctx.fillStyle = grad;
      mctx.beginPath();
      mctx.arc(x, y, radius, 0, Math.PI * 2);
      mctx.fill();
    }
    mctx.restore();
    invalidatePreviewCut();
  }

  /* Interactive Magic Wand: Perceptual CIELAB flood-erase connected pocket */
  function applyMagicWandAt(item, ix, iy) {
    const w = item.origCanvas.width, h = item.origCanvas.height;
    const px = Math.floor(ix), py = Math.floor(iy);
    if (px < 0 || py < 0 || px >= w || py >= h) return;

    pushUndo(item);
    const maxW = 900;
    const sc = Math.min(1, maxW / Math.max(w, h));
    const ww = Math.max(1, Math.round(w * sc)), wh = Math.max(1, Math.round(h * sc));
    const sx = Math.min(ww - 1, Math.max(0, Math.round(px * sc)));
    const sy = Math.min(wh - 1, Math.max(0, Math.round(py * sc)));

    const tmp = document.createElement("canvas");
    tmp.width = ww; tmp.height = wh;
    const tctx = tmp.getContext("2d", { willReadFrequently: true });
    tctx.drawImage(item.origCanvas, 0, 0, ww, wh);
    const d = tctx.getImageData(0, 0, ww, wh).data;
    const toLab = (Engine && Engine.rgbToLabTriple)
      ? Engine.rgbToLabTriple
      : (r, g, b) => [r * 0.39, g * 0.39, b * 0.39];

    const seedOff = (sy * ww + sx) * 4;
    const seedLab = toLab(d[seedOff], d[seedOff + 1], d[seedOff + 2]);

    const total = ww * wh;
    const visited = new Uint8Array(total);
    const eraseMask = new Uint8Array(total);
    const q = new Int32Array(total);
    let head = 0, tail = 0;
    const startIdx = sy * ww + sx;
    visited[startIdx] = 1;
    q[tail++] = startIdx;
    const thresh = Math.max(14, smartTol * 0.9);

    while (head < tail) {
      const idx = q[head++];
      eraseMask[idx] = 255;
      const x = idx % ww, y = (idx / ww) | 0;
      if (x > 0) {
        const n = idx - 1;
        if (!visited[n]) {
          visited[n] = 1;
          const o = n * 4;
          const lab = toLab(d[o], d[o + 1], d[o + 2]);
          if (Math.hypot(lab[0] - seedLab[0], lab[1] - seedLab[1], lab[2] - seedLab[2]) <= thresh) q[tail++] = n;
        }
      }
      if (x < ww - 1) {
        const n = idx + 1;
        if (!visited[n]) {
          visited[n] = 1;
          const o = n * 4;
          const lab = toLab(d[o], d[o + 1], d[o + 2]);
          if (Math.hypot(lab[0] - seedLab[0], lab[1] - seedLab[1], lab[2] - seedLab[2]) <= thresh) q[tail++] = n;
        }
      }
      if (y > 0) {
        const n = idx - ww;
        if (!visited[n]) {
          visited[n] = 1;
          const o = n * 4;
          const lab = toLab(d[o], d[o + 1], d[o + 2]);
          if (Math.hypot(lab[0] - seedLab[0], lab[1] - seedLab[1], lab[2] - seedLab[2]) <= thresh) q[tail++] = n;
        }
      }
      if (y < wh - 1) {
        const n = idx + ww;
        if (!visited[n]) {
          visited[n] = 1;
          const o = n * 4;
          const lab = toLab(d[o], d[o + 1], d[o + 2]);
          if (Math.hypot(lab[0] - seedLab[0], lab[1] - seedLab[1], lab[2] - seedLab[2]) <= thresh) q[tail++] = n;
        }
      }
    }

    const erCv = document.createElement("canvas");
    erCv.width = ww; erCv.height = wh;
    const ectx = erCv.getContext("2d");
    const eImg = ectx.createImageData(ww, wh);
    for (let i = 0; i < total; i++) eImg.data[i * 4 + 3] = eraseMask[i];
    ectx.putImageData(eImg, 0, 0);

    const mctx = item.maskCanvas.getContext("2d");
    mctx.save();
    mctx.globalCompositeOperation = "destination-out";
    mctx.imageSmoothingEnabled = true;
    mctx.drawImage(erCv, 0, 0, w, h);
    mctx.restore();
    invalidatePreviewCut();
    renderViewport();
    showToast("Erased clicked background region ✓");
  }

  /* Run Multi-Tier Background Removal via BgRemoverEngine (with Concurrency Guard!) */
  async function runSegmentation(item) {
    if (!item || !Engine) return;
    const myToken = ++runToken;
    const chosen = $("#rbg-engine") ? $("#rbg-engine").value : "ai_fast";
    engineMode = chosen;

    try {
      $("#rbg-engine-badge").textContent = "Processing...";
      setProgress(true, "Starting segmentation engine...", 6);

      const res = await Engine.segmentSubject(item.origCanvas, {
        mode: chosen,
        tolerance: smartTol,
        feather: smartFea,
        onProgress: (label, pct) => {
          if (myToken !== runToken) return;
          setProgress(true, label, pct);
        }
      });

      // Ignore stale results if user switched image or started another run
      if (myToken !== runToken || !document.getElementById("rbg-viewport")) return;

      item.maskCanvas = res.maskCanvas;
      item.undoStack = [];
      item.redoStack = [];
      item.status = "done";
      item.engineUsed = res.engineLabel || "AI Cutout";
      $("#rbg-engine-badge").textContent = item.engineUsed;
      setProgress(false);
      invalidatePreviewCut();
      renderFilmstrip();
      renderViewport();
      showToast(`${item.engineUsed} complete ✓`);
    } catch (err) {
      if (myToken !== runToken || !document.getElementById("rbg-viewport")) return;
      // Final safety net — guaranteed non-crashing CV mask
      try {
        item.maskCanvas = Engine.computeStudioCvMask(item.origCanvas, { tolerance: smartTol, feather: smartFea });
        item.engineUsed = "Studio CIELAB (Safe)";
      } catch {
        item.engineUsed = "Ready";
      }
      item.status = "done";
      $("#rbg-engine-badge").textContent = item.engineUsed;
      setProgress(false);
      invalidatePreviewCut();
      renderFilmstrip();
      renderViewport();
      showToast("Applied Studio CIELAB Matting ✓");
    }
  }

  function renderFilmstrip() {
    const strip = $("#rbg-filmstrip");
    if (!strip) return;
    if (items.length <= 1) {
      strip.style.display = "none";
      return;
    }
    strip.style.display = "flex";
    strip.innerHTML = items.map((it, idx) => `
      <button type="button" class="rbg-thumb ${idx === activeIdx ? "active" : ""}" data-idx="${idx}" title="${escapeHtml(it.name)}">
        <img src="${it.thumbUrl}" alt="">
        <span>${idx + 1}</span>
      </button>
    `).join("");
    strip.querySelectorAll(".rbg-thumb").forEach((btn) => {
      btn.onclick = () => {
        activeIdx = Number(btn.dataset.idx);
        zoom = 1; panX = 0; panY = 0;
        invalidatePreviewCut();
        renderFilmstrip();
        renderViewport();
      };
    });
  }

  async function addImagesToStudio(files) {
    const list = Array.isArray(files) ? files : [files];
    for (const f of list) {
      if (!f) continue;
      try {
        const loaded = await loadImageFromFile(f);
        let origCanvas;
        if (Engine && typeof Engine.createNormalizedSourceCanvas === "function") {
          const norm = Engine.createNormalizedSourceCanvas(loaded.img, 4096);
          origCanvas = norm.canvas;
          if (norm.wasCapped) {
            showToast(`Scaled giant photo safely to ${origCanvas.width}×${origCanvas.height}px`);
          }
        } else {
          origCanvas = document.createElement("canvas");
          origCanvas.width = loaded.img.naturalWidth;
          origCanvas.height = loaded.img.naturalHeight;
          origCanvas.getContext("2d").drawImage(loaded.img, 0, 0);
        }

        const initMask = document.createElement("canvas");
        initMask.width = origCanvas.width; initMask.height = origCanvas.height;
        const mctx = initMask.getContext("2d");
        mctx.fillStyle = "#ffffff";
        mctx.fillRect(0, 0, initMask.width, initMask.height);

        const tCv = document.createElement("canvas");
        tCv.width = 72; tCv.height = 54;
        tCv.getContext("2d").drawImage(origCanvas, 0, 0, 72, 54);

        const item = {
          id: Date.now() + Math.random(),
          name: f.name || "pasted-image.png",
          origCanvas,
          maskCanvas: initMask,
          undoStack: [],
          redoStack: [],
          thumbUrl: tCv.toDataURL("image/jpeg", 0.72),
          status: "pending",
          engineUsed: "Pending"
        };
        items.push(item);
        activeIdx = items.length - 1;
        zoom = 1; panX = 0; panY = 0;
        invalidatePreviewCut();
        renderFilmstrip();
        renderViewport();
        await runSegmentation(item);
      } catch (err) {
        showToast("Could not decode image — try PNG, JPG, or WebP");
      }
    }
  }

  // Wire Drop Zone + Multi-File Upload
  bindImageDropZone($("#rbg-drop"), $("#rbg-inp"), addImagesToStudio, true);

  // Wire 4 Instant Sample Cards
  $("#rbg-samples").querySelectorAll(".rbg-sample-btn").forEach((btn) => {
    btn.onclick = async () => {
      try {
        const kind = btn.dataset.sample;
        const dataUrl = createBuiltInSampleDataUrl(kind);
        const blob = await fetch(dataUrl).then((r) => r.blob());
        const sampleFile = new File([blob], `sample-${kind}.png`, { type: "image/png" });
        await addImagesToStudio([sampleFile]);
      } catch {
        showToast("Could not load sample image");
      }
    };
  });

  // Global Clipboard Paste (Ctrl+V / Cmd+V) scoped cleanly to this tool view
  const onPaste = async (e) => {
    if (!document.getElementById("rbg-viewport")) {
      window.removeEventListener("paste", onPaste);
      return;
    }
    const itemsList = e.clipboardData?.items || [];
    const pastedFiles = [];
    for (const ci of itemsList) {
      if (ci.type && ci.type.startsWith("image/")) {
        const f = ci.getAsFile();
        if (f) pastedFiles.push(f);
      }
    }
    if (pastedFiles.length) {
      e.preventDefault();
      await addImagesToStudio(pastedFiles);
    }
  };
  window.addEventListener("paste", onPaste);

  // Keyboard shortcuts Undo/Redo (Ctrl+Z / Ctrl+Y)
  const onKeyDown = (e) => {
    if (!document.getElementById("rbg-viewport")) {
      window.removeEventListener("keydown", onKeyDown);
      return;
    }
    const mod = e.ctrlKey || e.metaKey;
    if (!mod) return;
    if (e.key.toLowerCase() === "z" && !e.shiftKey) {
      e.preventDefault(); $("#rbg-undo")?.click();
    } else if (e.key.toLowerCase() === "y" || (e.key.toLowerCase() === "z" && e.shiftKey)) {
      e.preventDefault(); $("#rbg-redo")?.click();
    }
  };
  window.addEventListener("keydown", onKeyDown);

  // Engine selector & Smart sliders
  $("#rbg-engine").onchange = () => {
    const isSmart = $("#rbg-engine").value === "smart_edge";
    $("#rbg-smart-sliders").style.display = isSmart ? "flex" : "none";
    if (currentItem()) runSegmentation(currentItem());
  };

  let smartDebounce = null;
  function scheduleSmartRecompute() {
    clearTimeout(smartDebounce);
    smartDebounce = setTimeout(() => {
      const it = currentItem();
      if (it && $("#rbg-engine").value === "smart_edge" && Engine) {
        it.maskCanvas = Engine.computeStudioCvMask(it.origCanvas, { tolerance: smartTol, feather: smartFea });
        invalidatePreviewCut();
        renderViewport();
      }
    }, 35);
  }
  $("#rbg-tol").oninput = () => {
    smartTol = Number($("#rbg-tol").value);
    $("#rbg-tv").textContent = smartTol;
    scheduleSmartRecompute();
  };
  $("#rbg-fea").oninput = () => {
    smartFea = Number($("#rbg-fea").value);
    $("#rbg-fv").textContent = smartFea;
    scheduleSmartRecompute();
  };
  $("#rbg-rerun").onclick = () => {
    const it = currentItem();
    if (!it) { showToast("Upload or select a sample image first"); return; }
    runSegmentation(it);
  };

  // Matte Edge & Halo Refine listeners (debounced smoothly for 60fps interaction)
  let refineTimer = null;
  function onRefineChanged() {
    invalidatePreviewCut();
    clearTimeout(refineTimer);
    refineTimer = setTimeout(() => renderViewport(), 25);
  }
  $("#rbg-decontam").onchange = (e) => {
    decontaminateOn = e.target.checked;
    onRefineChanged();
  };
  $("#rbg-es").oninput = (e) => {
    edgeShift = Number(e.target.value);
    $("#rbg-es-v").textContent = `${edgeShift > 0 ? "+" : ""}${edgeShift}px`;
    onRefineChanged();
  };
  $("#rbg-ec").oninput = (e) => {
    edgeContrast = Number(e.target.value);
    $("#rbg-ec-v").textContent = `${edgeContrast > 0 ? "+" : ""}${edgeContrast}`;
    onRefineChanged();
  };
  $("#rbg-ef").oninput = (e) => {
    edgeFeather = Number(e.target.value);
    $("#rbg-ef-v").textContent = `${edgeFeather}px`;
    onRefineChanged();
  };
  $("#rbg-autotrim").onchange = (e) => { autoTrimExport = e.target.checked; };

  // Refine Tool Mode Tabs
  $("#rbg-tool-tabs").querySelectorAll(".rbg-tab").forEach((btn) => {
    btn.onclick = () => {
      toolMode = btn.dataset.mode;
      $("#rbg-tool-tabs").querySelectorAll(".rbg-tab").forEach((b) => b.classList.toggle("active", b === btn));
      $("#rbg-brush-controls").style.display = (toolMode === "erase" || toolMode === "restore") ? "flex" : "none";
      $("#rbg-wand-hint").style.display = toolMode === "wand" ? "block" : "none";
      viewCv.style.cursor = toolMode === "compare" ? "ew-resize"
        : (toolMode === "erase" || toolMode === "restore") ? "none"
        : toolMode === "wand" ? "crosshair" : "grab";
      renderViewport();
    };
  });
  $("#rbg-bs").oninput = () => { brushSize = Number($("#rbg-bs").value); $("#rbg-bs-val").textContent = `${brushSize}px`; renderViewport(); };
  $("#rbg-bh").oninput = () => { brushSoftness = Number($("#rbg-bh").value) / 100; $("#rbg-bh-val").textContent = `${$("#rbg-bh").value}%`; };

  // Undo / Redo / Hold-to-Peek
  $("#rbg-undo").onclick = () => {
    const it = currentItem();
    if (!it || !it.undoStack.length) { showToast("Nothing to undo"); return; }
    const curSnap = document.createElement("canvas");
    curSnap.width = it.maskCanvas.width; curSnap.height = it.maskCanvas.height;
    curSnap.getContext("2d").drawImage(it.maskCanvas, 0, 0);
    it.redoStack.push(curSnap);
    it.maskCanvas = it.undoStack.pop();
    invalidatePreviewCut();
    renderViewport();
  };
  $("#rbg-redo").onclick = () => {
    const it = currentItem();
    if (!it || !it.redoStack.length) { showToast("Nothing to redo"); return; }
    const curSnap = document.createElement("canvas");
    curSnap.width = it.maskCanvas.width; curSnap.height = it.maskCanvas.height;
    curSnap.getContext("2d").drawImage(it.maskCanvas, 0, 0);
    it.undoStack.push(curSnap);
    it.maskCanvas = it.redoStack.pop();
    invalidatePreviewCut();
    renderViewport();
  };
  const peekBtn = $("#rbg-peek");
  peekBtn.onpointerdown = () => { isHoldingPeek = true; renderViewport(); };
  const releasePeek = () => { if (isHoldingPeek) { isHoldingPeek = false; renderViewport(); } };
  peekBtn.onpointerup = releasePeek;
  peekBtn.onpointerleave = releasePeek;
  peekBtn.onpointercancel = releasePeek;

  // Background Studio Tabs & Options
  $("#rbg-bg-tabs").querySelectorAll(".rbg-tab").forEach((btn) => {
    btn.onclick = () => {
      bgType = btn.dataset.bg;
      $("#rbg-bg-tabs").querySelectorAll(".rbg-tab").forEach((b) => b.classList.toggle("active", b === btn));
      $("#rbg-bg-solid-opts").style.display = bgType === "solid" ? "block" : "none";
      $("#rbg-bg-grad-opts").style.display = bgType === "gradient" ? "block" : "none";
      $("#rbg-bg-blur-opts").style.display = bgType === "blur" ? "block" : "none";
      $("#rbg-bg-img-opts").style.display = bgType === "image" ? "flex" : "none";
      renderViewport();
    };
  });
  $("#rbg-bg-solid-opts").querySelectorAll(".rbg-swatch").forEach((sw) => {
    sw.onclick = () => {
      solidColor = sw.dataset.col;
      $("#rbg-custom-col").value = solidColor;
      $("#rbg-bg-solid-opts").querySelectorAll(".rbg-swatch").forEach((s) => s.classList.toggle("active", s === sw));
      renderViewport();
    };
  });
  $("#rbg-custom-col").oninput = (e) => { solidColor = e.target.value; renderViewport(); };
  $("#rbg-bg-grad-opts").querySelectorAll(".rbg-swatch").forEach((sw) => {
    sw.onclick = () => {
      gradientStops = [sw.dataset.g1, sw.dataset.g2];
      $("#rbg-bg-grad-opts").querySelectorAll(".rbg-swatch").forEach((s) => s.classList.toggle("active", s === sw));
      renderViewport();
    };
  });
  $("#rbg-blur-rng").oninput = (e) => { bgBlurPx = Number(e.target.value); $("#rbg-blur-v").textContent = `${bgBlurPx}px`; renderViewport(); };
  $("#rbg-bg-file").onchange = async (e) => {
    if (!e.target.files[0]) return;
    try {
      const ld = await loadImageFromFile(e.target.files[0]);
      customBgImg = ld.img;
      renderViewport();
      showToast("Custom background applied ✓");
    } catch { showToast("Could not load background photo"); }
  };
  $("#rbg-bg-fit").onchange = (e) => { customBgFit = e.target.value; renderViewport(); };

  // Drop shadow controls
  $("#rbg-shadow-on").onchange = (e) => {
    shadowOn = e.target.checked;
    $("#rbg-shadow-opts").style.display = shadowOn ? "flex" : "none";
    renderViewport();
  };
  $("#rbg-shb").oninput = (e) => { shadowBlur = Number(e.target.value); $("#rbg-shb-v").textContent = `${shadowBlur}px`; renderViewport(); };
  $("#rbg-sho").oninput = (e) => { shadowOpacity = Number(e.target.value) / 100; $("#rbg-sho-v").textContent = `${e.target.value}%`; renderViewport(); };

  // Viewport Zoom / Pan / Checkerboard Toggle
  $("#rbg-checker-toggle").onclick = () => {
    checkerTheme = checkerTheme === "dark" ? "light" : "dark";
    viewport.classList.toggle("checker-dark", checkerTheme === "dark");
    viewport.classList.toggle("checker-light", checkerTheme === "light");
  };
  $("#rbg-zoom-in").onclick = () => { zoom = Math.min(5, +(zoom * 1.25).toFixed(2)); renderViewport(); };
  $("#rbg-zoom-out").onclick = () => { zoom = Math.max(0.5, +(zoom / 1.25).toFixed(2)); renderViewport(); };
  $("#rbg-zoom-reset").onclick = () => { zoom = 1; panX = 0; panY = 0; renderViewport(); };

  // Interactive Pointer Handling on Viewport
  viewCv.onpointerdown = (e) => {
    const it = currentItem();
    if (!it) return;
    try { viewCv.setPointerCapture(e.pointerId); } catch {}
    const pt = clientToImageCoords(e);
    if (!pt) return;
    hoverPt = pt;

    if (e.button === 1 || e.shiftKey) {
      isPanning = true;
      panStart = { x: e.clientX - panX, y: e.clientY - panY };
      return;
    }
    if (toolMode === "compare") {
      isDraggingSplit = true;
      splitRatio = Math.max(0, Math.min(1, (pt.sx - pt.dr.x) / pt.dr.w));
      renderViewport();
    } else if (toolMode === "wand") {
      applyMagicWandAt(it, pt.ix, pt.iy);
    } else if (toolMode === "erase" || toolMode === "restore") {
      pushUndo(it);
      isBrushing = true;
      lastBrushPt = pt;
      applyBrushStroke(it, pt, pt);
      renderViewport();
    }
  };

  viewCv.onpointermove = (e) => {
    const it = currentItem();
    if (!it) return;
    if (isPanning && panStart) {
      panX = e.clientX - panStart.x;
      panY = e.clientY - panStart.y;
      renderViewport();
      return;
    }
    const pt = clientToImageCoords(e);
    if (!pt) return;
    hoverPt = pt;
    if (isDraggingSplit) {
      splitRatio = Math.max(0, Math.min(1, (pt.sx - pt.dr.x) / pt.dr.w));
      renderViewport();
    } else if (isBrushing && lastBrushPt) {
      applyBrushStroke(it, lastBrushPt, pt);
      lastBrushPt = pt;
      renderViewport();
    } else if (toolMode === "erase" || toolMode === "restore") {
      renderViewport();
    }
  };

  const endPointer = () => { isPanning = false; isDraggingSplit = false; isBrushing = false; lastBrushPt = null; };
  viewCv.onpointerup = endPointer;
  viewCv.onpointercancel = endPointer;
  viewCv.onpointerleave = () => {
    hoverPt = null;
    endPointer();
    if (toolMode === "erase" || toolMode === "restore") renderViewport();
  };

  // Mouse wheel zoom inside viewport
  viewport.addEventListener("wheel", (e) => {
    if (!currentItem()) return;
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
    zoom = Math.max(0.5, Math.min(5, +(zoom * factor).toFixed(3)));
    renderViewport();
  }, { passive: false });

  // ResizeObserver keeps viewport crisp when window or panel resizes
  if (typeof ResizeObserver !== "undefined") {
    const ro = new ResizeObserver(() => renderViewport());
    ro.observe(viewport);
  }

  // Smart Full-Resolution Export (PNG / JPG / WebP + optional Auto-Trim tight crop)
  $("#rbg-export-btn").onclick = async () => {
    const it = currentItem();
    if (!it) { showToast("Upload or select a sample image first"); return; }
    try {
      exportFormat = $("#rbg-exp-fmt").value;
      const outCv = document.createElement("canvas");
      const { cutLayer } = buildCompositeCanvas(it, outCv, 0, false); // 0 = FULL ORIGINAL RESOLUTION

      let finalCv = outCv;
      if (autoTrimExport && Engine && typeof Engine.computeSmartCropBounds === "function") {
        const bounds = Engine.computeSmartCropBounds(cutLayer, 14);
        const trimCv = document.createElement("canvas");
        trimCv.width = bounds.w; trimCv.height = bounds.h;
        trimCv.getContext("2d").drawImage(outCv, bounds.x, bounds.y, bounds.w, bounds.h, 0, 0, bounds.w, bounds.h);
        finalCv = trimCv;
      }

      if (exportFormat === "image/jpeg" && bgType === "transparent") {
        const jpgCv = document.createElement("canvas");
        jpgCv.width = finalCv.width; jpgCv.height = finalCv.height;
        const jctx = jpgCv.getContext("2d");
        jctx.fillStyle = "#ffffff";
        jctx.fillRect(0, 0, jpgCv.width, jpgCv.height);
        jctx.drawImage(finalCv, 0, 0);
        const blob = await canvasToBlob(jpgCv, "image/jpeg", 0.95);
        triggerBlobDownload(blob, it.name.replace(/\.[^.]+$/, "") + "-nobg.jpg");
        showToast(`Exported full-res JPG (${jpgCv.width}×${jpgCv.height}) ✓`);
        return;
      }
      const ext = exportFormat === "image/webp" ? "webp" : exportFormat === "image/jpeg" ? "jpg" : "png";
      const blob = await canvasToBlob(finalCv, exportFormat, 0.95);
      triggerBlobDownload(blob, it.name.replace(/\.[^.]+$/, "") + `-nobg.${ext}`);
      showToast(`Exported full-res ${ext.toUpperCase()} (${finalCv.width}×${finalCv.height}) ✓`);
    } catch {
      showToast("Export failed — try PNG format or smaller image");
    }
  };

  function triggerBlobDownload(blob, filename) {
    if (!blob) return;
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 150);
  }

  renderViewport();
}

/* =========================================================================
   4. PHOTO EDITOR (FILTERS, FRAMES, TEXT, STICKERS)
   ========================================================================= */
function renderImgPhotoEditor(tool) {
  let loaded = null;
  let blobTimer = null;

  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="file-workspace">
        <div class="panel">
          <div class="panel-head"><span>Enhancements &amp; Effects</span></div>
          <div class="panel-body form-card">
            <div class="drop-zone" id="pe-drop" style="padding:18px"><b>Drop Photo to Edit</b><small>Filters, frames, caption overlays &amp; badges</small><input type="file" id="pe-inp" accept="image/*" hidden></div>
            <div class="form-field"><label>Brightness <span id="pe-bv" class="mono-num">100%</span></label><input type="range" id="pe-b" min="40" max="180" value="100"></div>
            <div class="form-field"><label>Contrast <span id="pe-cv-l" class="mono-num">100%</span></label><input type="range" id="pe-c" min="40" max="200" value="100"></div>
            <div class="form-field"><label>Saturation <span id="pe-sv" class="mono-num">100%</span></label><input type="range" id="pe-s" min="0" max="220" value="100"></div>
            <div class="form-field"><label>Filter Preset</label>
              <select id="pe-preset">
                <option value="none">Original</option>
                <option value="sepia(65%)">Warm Vintage</option>
                <option value="grayscale(100%) contrast(120%)">Noir B&amp;W</option>
                <option value="hue-rotate(15deg) saturate(135%)">Vivid Cinema</option>
              </select>
            </div>
            <div class="form-field"><label>Caption Text Overlay</label><input type="text" id="pe-txt" placeholder="Optional caption..."></div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
              <div class="form-field"><label>Frame Border (px)</label><input type="number" id="pe-frame" value="0" min="0" max="80"></div>
              <div class="form-field"><label>Sticker Badge</label>
                <select id="pe-sticker">
                  <option value="">None</option>
                  <option value="★">★ Star</option>
                  <option value="⚡">⚡ Bolt</option>
                  <option value="✓ VERIFIED">✓ Verified</option>
                  <option value="NEW">NEW</option>
                </select>
              </div>
            </div>
            ${renderDownloadCardHtml("pe", "edited-photo.png")}
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><span>Live Photo Canvas</span></div>
          <div class="panel-body studio-img-stage">
            <canvas id="pe-canvas" style="display:none"></canvas>
            <span id="pe-ph" style="color:var(--text-muted);text-align:center">Upload a photo to apply filters, frames, text, and stickers.</span>
          </div>
        </div>
      </div>
    </div>
  `;

  function render() {
    if (!loaded) return;
    const b = $("#pe-b").value, c = $("#pe-c").value, s = $("#pe-s").value, preset = $("#pe-preset").value;
    $("#pe-bv").textContent = b + "%"; $("#pe-cv-l").textContent = c + "%"; $("#pe-sv").textContent = s + "%";
    const pad = Number($("#pe-frame").value) || 0;
    const cv = $("#pe-canvas");
    cv.width = loaded.img.naturalWidth + pad * 2;
    cv.height = loaded.img.naturalHeight + pad * 2;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, cv.width, cv.height);
    ctx.filter = `brightness(${b}%) contrast(${c}%) saturate(${s}%) ${preset === "none" ? "" : preset}`;
    ctx.drawImage(loaded.img, pad, pad);
    ctx.filter = "none";

    const txt = $("#pe-txt").value.trim();
    if (txt) {
      const sz = Math.max(22, Math.round(cv.width * 0.045));
      ctx.font = `800 ${sz}px "Plus Jakarta Sans", sans-serif`;
      ctx.textAlign = "center";
      ctx.fillStyle = "rgba(0,0,0,0.55)";
      ctx.fillRect(pad, cv.height - pad - sz * 1.9, cv.width - pad * 2, sz * 1.9);
      ctx.fillStyle = "#ffffff";
      ctx.fillText(txt, cv.width / 2, cv.height - pad - sz * 0.55);
    }
    const stk = $("#pe-sticker").value;
    if (stk) {
      const sz = Math.max(24, Math.round(cv.width * 0.05));
      ctx.font = `800 ${sz}px sans-serif`;
      ctx.textAlign = "right";
      ctx.fillStyle = "#3b82f6";
      ctx.fillText(stk, cv.width - pad - 24, pad + sz + 18);
    }
    cv.style.display = "block"; $("#pe-ph").style.display = "none";
    clearTimeout(blobTimer);
    blobTimer = setTimeout(async () => {
      const blob = await canvasToBlob(cv, "image/png");
      if (blob) bindDownloadCard("pe", blob, loaded.file.name.replace(/\.[^.]+$/, "") + "-edited.png", `${cv.width}×${cv.height}px · ${formatSize(blob.size)}`);
    }, 180);
  }

  ["#pe-b", "#pe-c", "#pe-s", "#pe-preset", "#pe-txt", "#pe-frame", "#pe-sticker"].forEach((id) => { $(id).oninput = render; });
  bindImageDropZone($("#pe-drop"), $("#pe-inp"), async (f) => { loaded = await loadImageFromFile(f); render(); });
}

/* =========================================================================
   5. MEME GENERATOR
   ========================================================================= */
function renderImgMemeGenerator(tool) {
  let loaded = null;
  let blobTimer = null;

  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="file-workspace">
        <div class="panel">
          <div class="panel-head"><span>Meme Captions &amp; Template</span></div>
          <div class="panel-body form-card">
            <div class="drop-zone" id="mm-drop" style="padding:18px"><b>Upload Custom Image (Optional)</b><small>Or use built-in minimalist canvas template</small><input type="file" id="mm-inp" accept="image/*" hidden></div>
            <div class="form-field"><label>Top Caption</label><input type="text" id="mm-top" value="WHEN THE BUILD PASSES"></div>
            <div class="form-field"><label>Bottom Caption</label><input type="text" id="mm-bot" value="ON THE VERY FIRST TRY"></div>
            <div class="form-field"><label>Font Size</label><input type="range" id="mm-sz" min="24" max="84" value="48"></div>
            ${renderDownloadCardHtml("mm", "meme.png")}
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><span>Meme Preview</span></div>
          <div class="panel-body studio-img-stage">
            <canvas id="mm-cv" width="640" height="480"></canvas>
          </div>
        </div>
      </div>
    </div>
  `;

  function draw() {
    const cv = $("#mm-cv"), ctx = cv.getContext("2d");
    if (loaded) {
      cv.width = Math.min(1200, loaded.img.naturalWidth);
      cv.height = Math.round(cv.width * (loaded.img.naturalHeight / loaded.img.naturalWidth));
      ctx.drawImage(loaded.img, 0, 0, cv.width, cv.height);
    } else {
      cv.width = 640; cv.height = 480;
      const g = ctx.createLinearGradient(0, 0, 640, 480);
      g.addColorStop(0, "#1e293b"); g.addColorStop(1, "#0f172a");
      ctx.fillStyle = g; ctx.fillRect(0, 0, 640, 480);
    }
    const sz = Number($("#mm-sz").value) || 48;
    ctx.font = `900 ${sz}px Impact, "Plus Jakarta Sans", sans-serif`;
    ctx.textAlign = "center";
    ctx.lineWidth = Math.max(4, sz / 9);
    ctx.strokeStyle = "#000000";
    ctx.fillStyle = "#ffffff";
    const top = $("#mm-top").value.toUpperCase(), bot = $("#mm-bot").value.toUpperCase();
    if (top) { ctx.strokeText(top, cv.width / 2, sz + 18, cv.width - 32); ctx.fillText(top, cv.width / 2, sz + 18, cv.width - 32); }
    if (bot) { ctx.strokeText(bot, cv.width / 2, cv.height - 24, cv.width - 32); ctx.fillText(bot, cv.width / 2, cv.height - 24, cv.width - 32); }
    clearTimeout(blobTimer);
    blobTimer = setTimeout(async () => {
      const blob = await canvasToBlob(cv, "image/png");
      if (blob) bindDownloadCard("mm", blob, "custom-meme.png", `${cv.width}×${cv.height}px · PNG`);
    }, 150);
  }

  ["#mm-top", "#mm-bot", "#mm-sz"].forEach((s) => { $(s).oninput = draw; });
  bindImageDropZone($("#mm-drop"), $("#mm-inp"), async (f) => { loaded = await loadImageFromFile(f); draw(); });
  draw();
}

/* =========================================================================
   6. RESIZE IMAGE (EXACT PIXELS OR PERCENTAGE)
   ========================================================================= */
function renderImgResize(tool) {
  let loaded = null;
  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="file-workspace">
        <div class="panel">
          <div class="panel-head"><span>Resize Controls</span></div>
          <div class="panel-body form-card">
            <div class="drop-zone" id="ir-drop"><b>Drop Image to Resize</b><small>Exact pixel width/height or quick percentage presets</small><input type="file" id="ir-inp" accept="image/*" hidden></div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
              <div class="form-field"><label>Width (px)</label><input type="number" id="ir-w" value="1080" min="1"></div>
              <div class="form-field"><label>Height (px)</label><input type="number" id="ir-h" value="1080" min="1"></div>
            </div>
            <label style="display:flex;align-items:center;gap:8px;font-size:13px;color:var(--text-muted)"><input type="checkbox" id="ir-lock" checked> Lock aspect ratio</label>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" class="panel-btn" data-pct="50">50%</button>
              <button type="button" class="panel-btn" data-pct="75">75%</button>
              <button type="button" class="panel-btn" data-pct="150">150%</button>
              <button type="button" class="panel-btn" data-pct="200">200%</button>
            </div>
            <button type="button" class="cta-pill" id="ir-run" style="width:fit-content">Resize Image <span>→</span></button>
            ${renderDownloadCardHtml("ir", "resized-image.png")}
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><span>Preview</span><span id="ir-meta" class="mono-num" style="font-size:11.5px;color:var(--text-muted)">—</span></div>
          <div class="panel-body studio-img-stage">
            <canvas id="ir-cv" style="display:none"></canvas>
            <span id="ir-ph" style="color:var(--text-muted);text-align:center">Upload an image to resize by pixels or percentage.</span>
          </div>
        </div>
      </div>
    </div>
  `;

  bindImageDropZone($("#ir-drop"), $("#ir-inp"), async (f) => {
    loaded = await loadImageFromFile(f);
    $("#ir-w").value = loaded.img.naturalWidth;
    $("#ir-h").value = loaded.img.naturalHeight;
    $("#ir-meta").textContent = `${loaded.img.naturalWidth}×${loaded.img.naturalHeight}px`;
    const cv = $("#ir-cv");
    cv.width = loaded.img.naturalWidth; cv.height = loaded.img.naturalHeight;
    cv.getContext("2d").drawImage(loaded.img, 0, 0);
    cv.style.display = "block"; $("#ir-ph").style.display = "none";
  });

  $("#ir-w").oninput = () => {
    if (loaded && $("#ir-lock").checked) $("#ir-h").value = Math.max(1, Math.round((Number($("#ir-w").value) / loaded.img.naturalWidth) * loaded.img.naturalHeight));
  };
  $("#ir-h").oninput = () => {
    if (loaded && $("#ir-lock").checked) $("#ir-w").value = Math.max(1, Math.round((Number($("#ir-h").value) / loaded.img.naturalHeight) * loaded.img.naturalWidth));
  };
  document.querySelectorAll("button[data-pct]").forEach((b) => {
    b.onclick = () => {
      if (!loaded) return;
      const s = Number(b.dataset.pct) / 100;
      $("#ir-w").value = Math.max(1, Math.round(loaded.img.naturalWidth * s));
      $("#ir-h").value = Math.max(1, Math.round(loaded.img.naturalHeight * s));
    };
  });

  $("#ir-run").onclick = async () => {
    if (!loaded) { showToast("Upload an image first"); return; }
    const w = Math.max(1, Math.min(8192, Number($("#ir-w").value) || 1));
    const h = Math.max(1, Math.min(8192, Number($("#ir-h").value) || 1));
    const cv = $("#ir-cv"); cv.width = w; cv.height = h;
    const ctx = cv.getContext("2d");
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "high";
    ctx.drawImage(loaded.img, 0, 0, w, h);
    cv.style.display = "block"; $("#ir-ph").style.display = "none";
    $("#ir-meta").textContent = `${w}×${h}px`;
    const blob = await canvasToBlob(cv, "image/png");
    bindDownloadCard("ir", blob, loaded.file.name.replace(/\.[^.]+$/, "") + `-${w}x${h}.png`, `${w}×${h}px · ${formatSize(blob.size)}`);
    showToast(`Resized to ${w}×${h}px ✓`);
  };
}

/* =========================================================================
   7. CROP IMAGE (PRESET ASPECT RATIOS + MANUAL BOX)
   ========================================================================= */
function renderImgCrop(tool) {
  let loaded = null, rect = { x: 0.1, y: 0.1, w: 0.8, h: 0.8 };
  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="file-workspace">
        <div class="panel">
          <div class="panel-head"><span>Crop Presets</span><span id="icrp-dim" class="mono-num" style="font-size:11.5px;color:var(--text-muted)">—</span></div>
          <div class="panel-body form-card">
            <div class="drop-zone" id="icrp-drop"><b>Drop Image to Crop</b><small>Click ratio presets or dial exact crop percentages</small><input type="file" id="icrp-inp" accept="image/*" hidden></div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" class="panel-btn" data-ar="1:1">1:1 Square</button>
              <button type="button" class="panel-btn" data-ar="16:9">16:9 Wide</button>
              <button type="button" class="panel-btn" data-ar="4:3">4:3 Classic</button>
              <button type="button" class="panel-btn" data-ar="9:16">9:16 Story</button>
              <button type="button" class="panel-btn" data-ar="full">Reset</button>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
              <div class="form-field"><label>Left (%)</label><input type="number" id="icrp-x" value="10" min="0" max="95"></div>
              <div class="form-field"><label>Top (%)</label><input type="number" id="icrp-y" value="10" min="0" max="95"></div>
              <div class="form-field"><label>Width (%)</label><input type="number" id="icrp-w" value="80" min="5" max="100"></div>
              <div class="form-field"><label>Height (%)</label><input type="number" id="icrp-h" value="80" min="5" max="100"></div>
            </div>
            <button type="button" class="cta-pill" id="icrp-run" style="width:fit-content">Crop &amp; Export <span>→</span></button>
            ${renderDownloadCardHtml("icrp", "cropped-image.png")}
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><span>Crop Preview</span></div>
          <div class="panel-body studio-img-stage">
            <canvas id="icrp-cv" style="display:none"></canvas>
            <span id="icrp-ph" style="color:var(--text-muted);text-align:center">Upload an image to preview crop bounds.</span>
          </div>
        </div>
      </div>
    </div>
  `;

  function drawOverlay() {
    if (!loaded) return;
    const xPct = Math.max(0, Math.min(95, Number($("#icrp-x").value) || 0));
    const yPct = Math.max(0, Math.min(95, Number($("#icrp-y").value) || 0));
    const wPct = Math.max(5, Math.min(100 - xPct, Number($("#icrp-w").value) || 5));
    const hPct = Math.max(5, Math.min(100 - yPct, Number($("#icrp-h").value) || 5));
    rect = { x: xPct / 100, y: yPct / 100, w: wPct / 100, h: hPct / 100 };

    const cv = $("#icrp-cv"); cv.width = loaded.img.naturalWidth; cv.height = loaded.img.naturalHeight;
    const ctx = cv.getContext("2d");
    ctx.drawImage(loaded.img, 0, 0);
    ctx.fillStyle = "rgba(0,0,0,0.48)";
    ctx.fillRect(0, 0, cv.width, cv.height);
    const rx = rect.x * cv.width, ry = rect.y * cv.height, rw = rect.w * cv.width, rh = rect.h * cv.height;
    ctx.drawImage(loaded.img, rx, ry, rw, rh, rx, ry, rw, rh);
    ctx.strokeStyle = "#3b82f6"; ctx.lineWidth = Math.max(3, cv.width * 0.004);
    ctx.strokeRect(rx, ry, rw, rh);
    cv.style.display = "block"; $("#icrp-ph").style.display = "none";
    $("#icrp-dim").textContent = `${Math.round(rw)}×${Math.round(rh)}px`;
  }

  ["#icrp-x", "#icrp-y", "#icrp-w", "#icrp-h"].forEach((s) => { $(s).oninput = drawOverlay; });
  document.querySelectorAll("button[data-ar]").forEach((b) => {
    b.onclick = () => {
      if (!loaded) return;
      const ar = b.dataset.ar;
      if (ar === "full") { $("#icrp-x").value = 0; $("#icrp-y").value = 0; $("#icrp-w").value = 100; $("#icrp-h").value = 100; drawOverlay(); return; }
      const [aw, ah] = ar.split(":").map(Number);
      const iw = loaded.img.naturalWidth, ih = loaded.img.naturalHeight;
      let cw = iw, ch = iw * (ah / aw);
      if (ch > ih) { ch = ih; cw = ih * (aw / ah); }
      $("#icrp-w").value = Math.round((cw / iw) * 100);
      $("#icrp-h").value = Math.round((ch / ih) * 100);
      $("#icrp-x").value = Math.round(((iw - cw) / 2 / iw) * 100);
      $("#icrp-y").value = Math.round(((ih - ch) / 2 / ih) * 100);
      drawOverlay();
    };
  });

  bindImageDropZone($("#icrp-drop"), $("#icrp-inp"), async (f) => { loaded = await loadImageFromFile(f); drawOverlay(); });

  $("#icrp-run").onclick = async () => {
    if (!loaded) { showToast("Upload an image first"); return; }
    const rx = Math.round(rect.x * loaded.img.naturalWidth), ry = Math.round(rect.y * loaded.img.naturalHeight);
    const rw = Math.max(1, Math.round(rect.w * loaded.img.naturalWidth)), rh = Math.max(1, Math.round(rect.h * loaded.img.naturalHeight));
    const outCv = document.createElement("canvas"); outCv.width = rw; outCv.height = rh;
    outCv.getContext("2d").drawImage(loaded.img, rx, ry, rw, rh, 0, 0, rw, rh);
    const blob = await canvasToBlob(outCv, "image/png");
    bindDownloadCard("icrp", blob, loaded.file.name.replace(/\.[^.]+$/, "") + "-cropped.png", `${rw}×${rh}px · ${formatSize(blob.size)}`);
    showToast("Cropped image ready ✓");
  };
}

/* =========================================================================
   8. ROTATE IMAGES (BATCH)
   ========================================================================= */
function renderImgRotateBatch(tool) {
  let items = [];
  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="file-workspace">
        <div class="panel">
          <div class="panel-head"><span>Upload Multiple Images</span></div>
          <div class="panel-body form-card">
            <div class="drop-zone" id="rot-drop"><b>Drop Multiple Images</b><small>Rotate landscape &amp; portrait images in one batch</small><input type="file" id="rot-inp" accept="image/*" multiple hidden></div>
            <div class="form-field"><label>Rotation Angle</label>
              <select id="rot-ang">
                <option value="90">90° Clockwise</option>
                <option value="180">180° Upside Down</option>
                <option value="270">270° Counter-Clockwise</option>
              </select>
            </div>
            <button type="button" class="cta-pill" id="rot-run" style="width:fit-content">Rotate All Images <span>→</span></button>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><span>Rotated Outputs</span></div>
          <div class="panel-body" id="rot-list" style="display:flex;flex-direction:column;gap:10px;color:var(--text-muted)">Upload images to rotate in bulk.</div>
        </div>
      </div>
    </div>
  `;
  bindImageDropZone($("#rot-drop"), $("#rot-inp"), async (files) => {
    items = [];
    for (const f of files) items.push(await loadImageFromFile(f));
    $("#rot-list").textContent = `${items.length} image(s) queued. Click Rotate All Images.`;
  }, true);

  $("#rot-run").onclick = async () => {
    if (!items.length) { showToast("Upload images first"); return; }
    const deg = Number($("#rot-ang").value) || 90;
    const list = $("#rot-list"); list.innerHTML = "";
    for (const it of items) {
      const swap = deg === 90 || deg === 270;
      const cv = document.createElement("canvas");
      cv.width = swap ? it.img.naturalHeight : it.img.naturalWidth;
      cv.height = swap ? it.img.naturalWidth : it.img.naturalHeight;
      const ctx = cv.getContext("2d");
      ctx.translate(cv.width / 2, cv.height / 2);
      ctx.rotate((deg * Math.PI) / 180);
      ctx.drawImage(it.img, -it.img.naturalWidth / 2, -it.img.naturalHeight / 2);
      const blob = await canvasToBlob(cv, "image/png");
      const url = URL.createObjectURL(blob);
      const outName = it.file.name.replace(/\.[^.]+$/, "") + `-rot${deg}.png`;
      const row = document.createElement("div");
      row.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 14px;border:1px solid var(--line);border-radius:10px;background:var(--bg);flex-wrap:wrap";
      row.innerHTML = `<div style="display:flex;align-items:center;gap:10px;min-width:0"><img src="${url}" style="width:42px;height:42px;object-fit:cover;border-radius:6px;flex:none"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${escapeHtml(outName)} (${cv.width}×${cv.height})</span></div><a class="panel-btn primary" href="${url}" download="${escapeHtml(outName)}">Download</a>`;
      list.appendChild(row);
    }
    showToast(`Rotated ${items.length} image(s) ✓`);
  };
}

/* =========================================================================
   9. CONVERT TO JPG (BULK)  &  10. CONVERT FROM JPG (PNG / WEBP)
   ========================================================================= */
function renderImgConvertToJpg(tool) {
  let items = [];
  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="file-workspace">
        <div class="panel">
          <div class="panel-head"><span>Bulk Convert to JPG</span></div>
          <div class="panel-body form-card">
            <div class="drop-zone" id="c2j-drop"><b>Drop PNG, GIF, WebP, SVG, BMP, or AVIF</b><small>Converts all uploaded images to crisp JPG files</small><input type="file" id="c2j-inp" accept="image/*" multiple hidden></div>
            <div class="form-field"><label>JPG Quality (%)</label><input type="number" id="c2j-q" value="90" min="10" max="100"></div>
            <button type="button" class="cta-pill" id="c2j-run" style="width:fit-content">Convert All to JPG <span>→</span></button>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><span>Converted JPG Files</span></div>
          <div class="panel-body" id="c2j-list" style="display:flex;flex-direction:column;gap:10px;color:var(--text-muted)">Upload images to convert to JPG.</div>
        </div>
      </div>
    </div>
  `;
  bindImageDropZone($("#c2j-drop"), $("#c2j-inp"), async (files) => {
    items = [];
    for (const f of files) items.push(await loadImageFromFile(f));
    $("#c2j-list").textContent = `${items.length} file(s) ready for JPG conversion.`;
  }, true);

  $("#c2j-run").onclick = async () => {
    if (!items.length) { showToast("Upload images first"); return; }
    const q = Math.min(1, Math.max(0.1, (Number($("#c2j-q").value) || 90) / 100));
    const list = $("#c2j-list"); list.innerHTML = "";
    for (const it of items) {
      const cv = document.createElement("canvas");
      cv.width = it.img.naturalWidth; cv.height = it.img.naturalHeight;
      const ctx = cv.getContext("2d");
      ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, cv.width, cv.height);
      ctx.drawImage(it.img, 0, 0);
      const blob = await canvasToBlob(cv, "image/jpeg", q);
      const url = URL.createObjectURL(blob);
      const outName = it.file.name.replace(/\.[^.]+$/, "") + ".jpg";
      const row = document.createElement("div");
      row.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 14px;border:1px solid var(--line);border-radius:10px;background:var(--bg);flex-wrap:wrap";
      row.innerHTML = `<span>${escapeHtml(outName)} · ${formatSize(blob.size)}</span><a class="panel-btn primary" href="${url}" download="${escapeHtml(outName)}">Download JPG</a>`;
      list.appendChild(row);
    }
    showToast(`Converted ${items.length} file(s) to JPG ✓`);
  };
}

function renderImgConvertFromJpg(tool) {
  let loaded = null;
  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="file-workspace">
        <div class="panel">
          <div class="panel-head"><span>Upload JPG / Photo</span></div>
          <div class="panel-body form-card">
            <div class="drop-zone" id="cfj-drop"><b>Drop JPG / JPEG Image</b><small>Convert cleanly into PNG or WebP</small><input type="file" id="cfj-inp" accept="image/*" hidden></div>
            <div class="form-field"><label>Output Format</label>
              <select id="cfj-fmt">
                <option value="png">PNG (Lossless)</option>
                <option value="webp">WebP (Modern Compact)</option>
              </select>
            </div>
            <button type="button" class="cta-pill" id="cfj-run" style="width:fit-content">Convert Image <span>→</span></button>
            ${renderDownloadCardHtml("cfj", "converted.png")}
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><span>Converted Preview</span></div>
          <div class="panel-body studio-img-stage">
            <img id="cfj-prev" style="display:none" alt="Preview">
            <span id="cfj-ph" style="color:var(--text-muted);text-align:center">Upload a JPG image to convert.</span>
          </div>
        </div>
      </div>
    </div>
  `;
  bindImageDropZone($("#cfj-drop"), $("#cfj-inp"), async (f) => {
    loaded = await loadImageFromFile(f);
    $("#cfj-prev").src = loaded.dataUrl; $("#cfj-prev").style.display = "block"; $("#cfj-ph").style.display = "none";
  });

  $("#cfj-run").onclick = async () => {
    if (!loaded) { showToast("Upload an image first"); return; }
    const fmt = $("#cfj-fmt").value;
    const cv = document.createElement("canvas");
    cv.width = loaded.img.naturalWidth; cv.height = loaded.img.naturalHeight;
    cv.getContext("2d").drawImage(loaded.img, 0, 0);
    const mime = fmt === "webp" ? "image/webp" : "image/png";
    const blob = await canvasToBlob(cv, mime, 0.95);
    const outName = loaded.file.name.replace(/\.[^.]+$/, "") + `.${fmt}`;
    bindDownloadCard("cfj", blob, outName, `${fmt.toUpperCase()} · ${formatSize(blob.size)}`);
    showToast(`Converted to ${fmt.toUpperCase()} ✓`);
  };
}

/* =========================================================================
   11. HTML TO IMAGE (RENDER HTML/CSS SNIPPET TO JPG / PNG / SVG)
   ========================================================================= */
function renderImgHtmlToImage(tool) {
  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="split-workspace">
        <div class="panel">
          <div class="panel-head"><span>HTML / CSS Markup</span><button class="panel-btn primary" id="h2i-run">Render Image</button></div>
          <div class="panel-body">
            <textarea id="h2i-code" class="editor-input" style="min-height:260px">&lt;div style="background:#0d1017;color:#f4f6fb;padding:40px;font-family:sans-serif;border:1px solid #3b82f6;border-radius:16px"&gt;
  &lt;div style="color:#3b82f6;font-size:12px;letter-spacing:2px;margin-bottom:8px"&gt;PDF STUDIO · SNAPSHOT&lt;/div&gt;
  &lt;h1 style="margin:0 0 10px;font-size:28px"&gt;HTML to Image Export&lt;/h1&gt;
  &lt;p style="color:#939bb0;margin:0;font-size:15px"&gt;Capture custom cards, banners, and snippets as SVG, PNG, or JPG.&lt;/p&gt;
&lt;/div&gt;</textarea>
            <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:10px">
              <div class="form-field"><label>Width (px)</label><input type="number" id="h2i-w" value="800" min="200" max="2000"></div>
              <div class="form-field"><label>Height (px)</label><input type="number" id="h2i-h" value="320" min="120" max="2000"></div>
              <div class="form-field"><label>Format</label><select id="h2i-fmt"><option value="png">PNG</option><option value="jpg">JPG</option><option value="svg">SVG</option></select></div>
            </div>
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><span>Captured Image Preview</span></div>
          <div class="panel-body">
            <div id="h2i-prev-wrap" class="studio-img-stage" style="min-height:240px;border:1px solid var(--line);border-radius:10px;background:var(--bg)">
              <img id="h2i-img" alt="Rendered HTML">
            </div>
            ${renderDownloadCardHtml("h2i", "html-capture.png")}
          </div>
        </div>
      </div>
    </div>
  `;

  async function renderHtml() {
    const w = Number($("#h2i-w").value) || 800, h = Number($("#h2i-h").value) || 320, fmt = $("#h2i-fmt").value;
    const rawHtml = $("#h2i-code").value;
    const safeMarkup = rawHtml.replace(/<script[\s\S]*?<\/script>/gi, "");
    const svgStr = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}"><foreignObject width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml" style="width:${w}px;height:${h}px;overflow:hidden">${safeMarkup}</div></foreignObject></svg>`;
    const svgBlob = new Blob([svgStr], { type: "image/svg+xml;charset=utf-8" });
    const svgUrl = URL.createObjectURL(svgBlob);
    $("#h2i-img").src = svgUrl;

    if (fmt === "svg") {
      bindDownloadCard("h2i", svgBlob, "html-capture.svg", `SVG Vector · ${w}×${h}px`);
      return;
    }
    const im = new Image();
    im.onload = async () => {
      const cv = document.createElement("canvas"); cv.width = w; cv.height = h;
      const ctx = cv.getContext("2d");
      if (fmt === "jpg") { ctx.fillStyle = "#ffffff"; ctx.fillRect(0, 0, w, h); }
      ctx.drawImage(im, 0, 0);
      const blob = await canvasToBlob(cv, fmt === "jpg" ? "image/jpeg" : "image/png", 0.94);
      bindDownloadCard("h2i", blob, `html-capture.${fmt}`, `${fmt.toUpperCase()} · ${w}×${h}px · ${formatSize(blob.size)}`);
    };
    im.src = svgUrl;
  }
  $("#h2i-run").onclick = renderHtml;
  renderHtml();
}

/* =========================================================================
   12. WATERMARK IMAGE (TEXT OR LOGO OVERLAY)
   ========================================================================= */
function renderImgWatermark(tool) {
  let loaded = null, logoLoaded = null, blobTimer = null;
  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="file-workspace">
        <div class="panel">
          <div class="panel-head"><span>Watermark Settings</span></div>
          <div class="panel-body form-card">
            <div class="drop-zone" id="iwm-drop" style="padding:18px"><b>Drop Target Image</b><small>Stamp custom text or transparent logo overlays</small><input type="file" id="iwm-inp" accept="image/*" hidden></div>
            <div class="form-field"><label>Watermark Text</label><input type="text" id="iwm-txt" value="© PDF STUDIO"></div>
            <div class="form-field"><label>Or Upload Logo PNG (Optional)</label><input type="file" id="iwm-logo" accept="image/*" style="font-size:12px"></div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
              <div class="form-field"><label>Opacity (%)</label><input type="range" id="iwm-op" min="10" max="100" value="45"></div>
              <div class="form-field"><label>Position</label>
                <select id="iwm-pos">
                  <option value="center">Center Diagonal</option>
                  <option value="bottom-right">Bottom Right</option>
                  <option value="tile">Tiled Pattern</option>
                </select>
              </div>
            </div>
            ${renderDownloadCardHtml("iwm", "watermarked-image.png")}
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><span>Watermarked Preview</span></div>
          <div class="panel-body studio-img-stage">
            <canvas id="iwm-cv" style="display:none"></canvas>
            <span id="iwm-ph" style="color:var(--text-muted);text-align:center">Upload an image to apply a watermark.</span>
          </div>
        </div>
      </div>
    </div>
  `;

  function render() {
    if (!loaded) return;
    const cv = $("#iwm-cv"); cv.width = loaded.img.naturalWidth; cv.height = loaded.img.naturalHeight;
    const ctx = cv.getContext("2d");
    ctx.drawImage(loaded.img, 0, 0);
    ctx.save();
    ctx.globalAlpha = Number($("#iwm-op").value) / 100;
    const pos = $("#iwm-pos").value;

    if (logoLoaded) {
      const lw = cv.width * 0.22, lh = lw * (logoLoaded.img.naturalHeight / (logoLoaded.img.naturalWidth || 1));
      if (pos === "bottom-right") ctx.drawImage(logoLoaded.img, cv.width - lw - 24, cv.height - lh - 24, lw, lh);
      else ctx.drawImage(logoLoaded.img, (cv.width - lw) / 2, (cv.height - lh) / 2, lw, lh);
    } else {
      const txt = $("#iwm-txt").value || "WATERMARK";
      const sz = Math.max(24, Math.round(cv.width * 0.055));
      ctx.font = `800 ${sz}px "Plus Jakarta Sans", sans-serif`;
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "rgba(0,0,0,0.45)";
      ctx.lineWidth = 3;
      if (pos === "tile") {
        ctx.rotate(-0.45);
        for (let y = -cv.height; y < cv.height * 2; y += sz * 3.2) {
          for (let x = -cv.width; x < cv.width * 2; x += sz * 8) {
            ctx.strokeText(txt, x, y); ctx.fillText(txt, x, y);
          }
        }
      } else if (pos === "bottom-right") {
        ctx.textAlign = "right";
        ctx.strokeText(txt, cv.width - 28, cv.height - 28); ctx.fillText(txt, cv.width - 28, cv.height - 28);
      } else {
        ctx.translate(cv.width / 2, cv.height / 2); ctx.rotate(-0.45); ctx.textAlign = "center";
        ctx.strokeText(txt, 0, 0); ctx.fillText(txt, 0, 0);
      }
    }
    ctx.restore();
    cv.style.display = "block"; $("#iwm-ph").style.display = "none";
    clearTimeout(blobTimer);
    blobTimer = setTimeout(async () => {
      const blob = await canvasToBlob(cv, "image/png");
      if (blob) bindDownloadCard("iwm", blob, loaded.file.name.replace(/\.[^.]+$/, "") + "-watermarked.png", `${cv.width}×${cv.height}px · ${formatSize(blob.size)}`);
    }, 180);
  }

  ["#iwm-txt", "#iwm-op", "#iwm-pos"].forEach((s) => { $(s).oninput = render; });
  $("#iwm-logo").onchange = async (e) => { if (e.target.files[0]) { logoLoaded = await loadImageFromFile(e.target.files[0]); render(); } };
  bindImageDropZone($("#iwm-drop"), $("#iwm-inp"), async (f) => { loaded = await loadImageFromFile(f); render(); });
}

/* =========================================================================
   13. BLUR FACE & PRIVACY REDACT (AUTO FACE DETECT + SMOOTH DRAG BLUR)
   ========================================================================= */
function renderImgBlurFace(tool) {
  let loaded = null, regions = [], startPt = null;
  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="file-workspace">
        <div class="panel">
          <div class="panel-head"><span>Privacy Blur Controls</span></div>
          <div class="panel-body form-card">
            <div class="drop-zone" id="bf-drop" style="padding:18px"><b>Drop Photo to Blur Faces</b><small>Click Auto-Detect Faces or drag boxes over any area</small><input type="file" id="bf-inp" accept="image/*" hidden></div>
            <div class="form-field"><label>Blur Intensity <span id="bf-bv" class="mono-num">22px</span></label><input type="range" id="bf-str" min="6" max="50" value="22"></div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" class="cta-pill" id="bf-auto">Auto-Detect Faces</button>
              <button type="button" class="panel-btn" id="bf-undo">Undo</button>
              <button type="button" class="panel-btn" id="bf-clear">Clear</button>
            </div>
            ${renderDownloadCardHtml("bf", "blurred-privacy.png")}
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><span>Drag on Photo to Blur Custom Regions</span></div>
          <div class="panel-body studio-img-stage">
            <canvas id="bf-cv" style="display:none;cursor:crosshair;touch-action:none"></canvas>
            <span id="bf-ph" style="color:var(--text-muted);text-align:center">Upload a photo to detect &amp; blur faces privately on your device.</span>
          </div>
        </div>
      </div>
    </div>
  `;

  async function redraw(tempBox = null, exportDownload = true) {
    if (!loaded) return;
    const blurPx = Number($("#bf-str").value) || 22;
    $("#bf-bv").textContent = blurPx + "px";
    const cv = $("#bf-cv"); cv.width = loaded.img.naturalWidth; cv.height = loaded.img.naturalHeight;
    const ctx = cv.getContext("2d");
    ctx.drawImage(loaded.img, 0, 0);

    const all = [...regions];
    if (tempBox) all.push(tempBox);
    for (const r of all) {
      const rx = r.x * cv.width, ry = r.y * cv.height, rw = r.w * cv.width, rh = r.h * cv.height;
      ctx.save();
      ctx.beginPath();
      ctx.ellipse(rx + rw / 2, ry + rh / 2, Math.max(1, rw / 2), Math.max(1, rh / 2), 0, 0, Math.PI * 2);
      ctx.clip();
      ctx.filter = `blur(${blurPx}px)`;
      ctx.drawImage(loaded.img, 0, 0);
      ctx.restore();
    }
    cv.style.display = "block"; $("#bf-ph").style.display = "none";
    if (exportDownload) {
      const blob = await canvasToBlob(cv, "image/png");
      if (blob) bindDownloadCard("bf", blob, loaded.file.name.replace(/\.[^.]+$/, "") + "-blurred.png", `${regions.length} blurred region(s) · ${formatSize(blob.size)}`);
    }
  }

  $("#bf-auto").onclick = async () => {
    if (!loaded) { showToast("Upload a photo first"); return; }
    if ("FaceDetector" in window) {
      try {
        const detector = new window.FaceDetector({ fastMode: true });
        const faces = await detector.detect(loaded.img);
        if (faces.length) {
          faces.forEach((f) => {
            const b = f.boundingBox;
            regions.push({ x: b.x / loaded.img.naturalWidth, y: b.y / loaded.img.naturalHeight, w: b.width / loaded.img.naturalWidth, h: b.height / loaded.img.naturalHeight });
          });
          await redraw(null, true);
          showToast(`Detected & blurred ${faces.length} face(s) ✓`);
          return;
        }
      } catch {}
    }
    const w = 160, h = Math.round(160 * (loaded.img.naturalHeight / loaded.img.naturalWidth));
    const tmp = document.createElement("canvas"); tmp.width = w; tmp.height = h;
    const tctx = tmp.getContext("2d"); tctx.drawImage(loaded.img, 0, 0, w, h);
    const data = tctx.getImageData(0, 0, w, h).data;
    let minX = w, maxX = 0, minY = h, maxY = 0, hits = 0;
    for (let y = 0; y < Math.floor(h * 0.72); y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        const r = data[i], g = data[i + 1], b = data[i + 2];
        if (r > 95 && g > 40 && b > 20 && r > g && r > b && Math.abs(r - g) > 15) {
          hits++;
          if (x < minX) minX = x; if (x > maxX) maxX = x;
          if (y < minY) minY = y; if (y > maxY) maxY = y;
        }
      }
    }
    if (hits > 60 && maxX > minX && maxY > minY) {
      regions.push({ x: minX / w, y: minY / h, w: (maxX - minX) / w, h: (maxY - minY) / h });
      await redraw(null, true);
      showToast("Auto-detected face region — drag to add more blur areas ✓");
    } else {
      showToast("Drag directly on the image to blur any face or sensitive area");
    }
  };

  const cv = $("#bf-cv");
  const norm = (e) => { const r = cv.getBoundingClientRect(); return { x: Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), y: Math.max(0, Math.min(1, (e.clientY - r.top) / r.height)) }; };
  cv.onpointerdown = (e) => { if (!loaded) return; cv.setPointerCapture(e.pointerId); startPt = norm(e); };
  cv.onpointermove = (e) => { if (!startPt) return; const c = norm(e); redraw({ x: Math.min(startPt.x, c.x), y: Math.min(startPt.y, c.y), w: Math.abs(c.x - startPt.x), h: Math.abs(c.y - startPt.y) }, false); };
  cv.onpointerup = (e) => {
    if (!startPt) return;
    const c = norm(e);
    if (Math.abs(c.x - startPt.x) > 0.015 && Math.abs(c.y - startPt.y) > 0.015) {
      regions.push({ x: Math.min(startPt.x, c.x), y: Math.min(startPt.y, c.y), w: Math.abs(c.x - startPt.x), h: Math.abs(c.y - startPt.y) });
    }
    startPt = null;
    redraw(null, true);
  };

  $("#bf-str").oninput = () => redraw(null, true);
  $("#bf-undo").onclick = () => { regions.pop(); redraw(null, true); };
  $("#bf-clear").onclick = () => { regions = []; redraw(null, true); };
  bindImageDropZone($("#bf-drop"), $("#bf-inp"), async (f) => { loaded = await loadImageFromFile(f); regions = []; await redraw(null, true); });
}

/* =========================================================================
   14. AI DRESS SWAP, OUTFIT TRANSFER & FACE EDIT STUDIO
       - Upload Target Person + Reference Dress / Another Person Wearing Dress
       - Auto-Extract Garment (strips background & reference head with curved
         neckline), Ambient Lighting/White-Balance Match & Collar Preservation
       - Real-Time Bilateral Skin Smoothing, Face Glow, Under-Eye Lift, Warmth,
         Cheek Blush, Eye Clarity, Lip Tint, Studio Lighting & Eyewear Try-On
       - Free-Tier Gemini Vision Auto-Style & Retouch Calibration (/api/ai-portrait-advisor)
       - Interactive Canvas: Drag Dress, Drag Face Zone, Erase/Restore Dress
         Brush, Before/After Split Slider, Hold-to-Peek & Full-Res Export
   ========================================================================= */
function renderImgAiDressFace(tool) {
  const Studio = window.AiPortraitStudioEngine;
  const BgEng = window.BgRemoverEngine;

  // Source person state
  let personName = "portrait.png";
  let personOrigCanvas = null;      // Full-res normalized canvas (<= 4096px)
  let personPreviewCanvas = null;   // Preview-res canvas (<= 1100px for 60fps DSP)
  let personMaskCanvas = null;      // Foreground mask for BG bokeh / solid / collar layering
  let personProfile = null;         // { faceBox, neckY, shoulderWidth, avgSkinRgb, avgAllRgb, avgLum }
  let faceBox = { cx: 0.5, cy: 0.30, rx: 0.16, ry: 0.19 };

  // Reference dress / outfit state
  let refOrigCanvas = null;
  let garmentSource = null;         // Cropped garment RGBA canvas
  let garmentMask = null;           // Editable garment alpha mask
  let garmentUndo = [];
  let garmentRedo = [];
  let garmentLabel = "None";

  // Garment extraction & fit settings
  let removeRefHead = true;
  let neckCutPct = 26;
  let neckCurve = 10;
  let dressLightingMatch = 60;
  let keepHeadAbove = true;
  let headBlendY = 0.48;
  const dressTf = { x: 0.5, y: 0.68, scaleX: 0.66, scaleY: 1.0, rotation: 0, opacity: 1.0 };

  // Face retouch & portrait settings
  const faceCfg = {
    skinSmooth: 28,
    faceGlow: 18,
    underEyeLift: 16,
    skinWarmth: 4,
    cheekBlush: 10,
    eyeClarity: 28,
    lipTintStrength: 0,
    lipTintColor: "#d94668",
    studioLight: 18,
    globalContrast: 6,
    accessory: "none"
  };

  // Studio background & export settings
  let bgMode = "original"; // original | bokeh | solid | gradient
  let bgSolidColor = "#f1f5f9";
  let bgGradStops = ["#1e3a8a", "#0f172a"];
  let bokehBlurPx = 14;
  let cropAspect = "original"; // original | 1:1 | 4:5 | 3:4
  let exportFmt = "image/png";

  // Interactive viewport state
  let activeTab = "photos"; // photos | dress | face | studio
  let canvasMode = "move_dress"; // move_dress | compare | face_box | erase_dress | restore_dress
  let splitRatio = 0.5;
  let isHoldingPeek = false;
  let zoom = 1, panX = 0, panY = 0;
  let brushSize = 26;
  let brushSoftness = 0.4;
  let hoverPt = null;
  let pointerState = null; // { mode, startX, startY, origX, origY, lastPt }
  let showFaceGuide = false;
  let runSeq = 0;

  // Offscreen caches for 60fps UI responsiveness
  const previewRetouchedCv = document.createElement("canvas");
  let previewRelitGarmentCv = null;
  const previewMasterCv = document.createElement("canvas");
  let retouchDirty = true;
  let garmentDirty = true;

  function markRetouchDirty() { retouchDirty = true; }
  function markGarmentDirty() { garmentDirty = true; }

  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}

      <div class="rbg-workspace">
        <!-- LEFT STUDIO CONTROLS -->
        <div class="panel rbg-sidebar">
          <div class="panel-head">
            <span>AI Dress &amp; Face Studio</span>
            <span id="adf-badge" class="mono-num" style="font-size:11px;color:var(--accent)">Studio Ready</span>
          </div>
          <div class="panel-body form-card">
            <!-- 4-SECTION STUDIO TABS -->
            <div class="rbg-tool-tabs" id="adf-main-tabs">
              <button type="button" class="rbg-tab active" data-tab="photos">1. Photos</button>
              <button type="button" class="rbg-tab" data-tab="dress">2. Dress</button>
              <button type="button" class="rbg-tab" data-tab="face">3. Face</button>
              <button type="button" class="rbg-tab" data-tab="studio">4. Export</button>
            </div>

            <!-- SHARED PROGRESS BAR -->
            <div id="adf-progress-wrap" class="rbg-progress-wrap" style="display:none">
              <div class="rbg-progress-top">
                <span id="adf-progress-lbl">Analyzing portrait...</span>
                <span id="adf-progress-pct" class="mono-num">0%</span>
              </div>
              <div class="rbg-progress-track"><div id="adf-progress-fill" class="rbg-progress-fill"></div></div>
            </div>

            <!-- TAB 1: PHOTOS & GEMINI VISION AUTO-STYLIST -->
            <div id="adf-pane-photos" style="display:flex;flex-direction:column;gap:12px">
              <div class="rbg-section-box">
                <div class="rbg-section-title">Step A · Target Person Photo</div>
                <div class="drop-zone" id="adf-person-drop" style="padding:14px 12px">
                  <b>Drop Person Photo / Paste (Ctrl+V)</b>
                  <small>Portrait, selfie, or full-body photo (PNG/JPG/WebP)</small>
                  <input type="file" id="adf-person-inp" accept="image/*" hidden>
                </div>
                <div style="display:flex;gap:6px;margin-top:8px">
                  <button type="button" class="panel-btn" id="adf-sample-person" style="flex:1">Load Sample Portrait</button>
                </div>
              </div>

              <div class="rbg-section-box">
                <div class="rbg-section-title">Step B · Another Person's Dress / Outfit</div>
                <div class="drop-zone" id="adf-ref-drop" style="padding:14px 12px">
                  <b>Drop Reference Dress or Another Person</b>
                  <small>Auto-removes background &amp; reference head to extract dress</small>
                  <input type="file" id="adf-ref-inp" accept="image/*" hidden>
                </div>
                <div style="font-size:11px;color:var(--text-muted);margin:8px 0 5px;font-weight:600">Or Pick an Instant Studio Outfit:</div>
                <div class="rbg-samples-grid" id="adf-presets">
                  <button type="button" class="rbg-sample-btn" data-preset="navy_blazer">Navy Blazer</button>
                  <button type="button" class="rbg-sample-btn" data-preset="black_suit">Formal Suit</button>
                  <button type="button" class="rbg-sample-btn" data-preset="crimson_gown">Crimson Gown</button>
                  <button type="button" class="rbg-sample-btn" data-preset="royal_kurta">Royal Kurta</button>
                  <button type="button" class="rbg-sample-btn" data-preset="leather_jacket" style="grid-column:span 2">Moto Leather Jacket</button>
                </div>
                <button type="button" class="panel-btn" id="adf-clear-dress" style="width:100%;margin-top:8px">Remove Dress Layer (Face Edit Only)</button>
              </div>

              <div class="rbg-section-box">
                <div class="rbg-section-title">Gemini AI Vision Auto-Stylist</div>
                <input type="text" id="adf-goal" placeholder="Style goal (e.g., LinkedIn headshot, warm festive glow)..." style="margin-bottom:8px">
                <div style="display:flex;gap:6px;flex-wrap:wrap">
                  <button type="button" class="cta-pill" id="adf-gemini-btn" style="flex:1;justify-content:center;padding:8px 12px;font-size:12.5px">Gemini AI Auto-Style <span>✦</span></button>
                  <button type="button" class="panel-btn" id="adf-local-tune" title="Instant offline lighting & skin calibration">Local Auto</button>
                </div>
                <div id="adf-ai-card" style="display:none;margin-top:10px;padding:10px;border-radius:10px;border:1px solid var(--line);background:var(--surface-2);font-size:12px;line-height:1.5"></div>
              </div>
            </div>

            <!-- TAB 2: DRESS EXTRACT, FIT & LIGHTING MATCH -->
            <div id="adf-pane-dress" style="display:none;flex-direction:column;gap:12px">
              <div class="rbg-section-box">
                <div class="rbg-section-title">Reference Person Head Stripper</div>
                <label style="display:flex;align-items:center;gap:8px;font-size:12.5px;color:var(--text);cursor:pointer;margin-bottom:8px">
                  <input type="checkbox" id="adf-strip-head" checked> Auto-Remove Reference Person's Head
                </label>
                <div style="display:flex;flex-direction:column;gap:8px">
                  <div class="form-field"><label>Neckline Cut Height <span id="adf-nc-v" class="mono-num">26%</span></label><input type="range" id="adf-nc" min="0" max="55" value="26"></div>
                  <div class="form-field"><label>Collar V/U Curve <span id="adf-nv-v" class="mono-num">10%</span></label><input type="range" id="adf-nv" min="0" max="24" value="10"></div>
                </div>
                <button type="button" class="panel-btn" id="adf-reextract" style="width:100%;margin-top:8px">Re-Extract Uploaded Dress</button>
              </div>

              <div class="rbg-section-box">
                <div class="rbg-section-title">Dress Fit, Scale &amp; Lighting Match</div>
                <div style="display:flex;flex-direction:column;gap:8px">
                  <div class="form-field"><label>Dress Width <span id="adf-sx-v" class="mono-num">66%</span></label><input type="range" id="adf-sx" min="20" max="140" value="66"></div>
                  <div class="form-field"><label>Dress Height Ratio <span id="adf-sy-v" class="mono-num">100%</span></label><input type="range" id="adf-sy" min="55" max="155" value="100"></div>
                  <div class="form-field"><label>Shoulder Tilt <span id="adf-rot-v" class="mono-num">0°</span></label><input type="range" id="adf-rot" min="-25" max="25" value="0"></div>
                  <div class="form-field"><label>Ambient Lighting Match <span id="adf-lm-v" class="mono-num">60%</span></label><input type="range" id="adf-lm" min="0" max="100" value="60"></div>
                  <div class="form-field"><label>Dress Opacity <span id="adf-op-v" class="mono-num">100%</span></label><input type="range" id="adf-op" min="20" max="100" value="100"></div>
                </div>
                <div style="margin-top:10px;padding-top:10px;border-top:1px solid var(--line)">
                  <label style="display:flex;align-items:center;gap:8px;font-size:12.5px;color:var(--text);cursor:pointer;margin-bottom:8px">
                    <input type="checkbox" id="adf-keep-head" checked> Keep Person's Face &amp; Chin Above Collar
                  </label>
                  <div class="form-field"><label>Chin / Collar Split Line <span id="adf-hb-v" class="mono-num">48%</span></label><input type="range" id="adf-hb" min="18" max="78" value="48"></div>
                </div>
              </div>

              <div class="rbg-section-box">
                <div class="rbg-section-title">Dress Edge Brush (Tuck Hair / Clean Collar)</div>
                <div class="form-field"><label>Brush Size <span id="adf-bs-v" class="mono-num">26px</span></label><input type="range" id="adf-bs" min="6" max="100" value="26"></div>
                <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">
                  <button type="button" class="panel-btn" id="adf-undo-dress">↶ Undo Brush</button>
                  <button type="button" class="panel-btn" id="adf-redo-dress">↷ Redo</button>
                  <button type="button" class="panel-btn" id="adf-reset-tf">Reset Fit</button>
                </div>
              </div>
            </div>

            <!-- TAB 3: FACE EDIT & PORTRAIT RETOUCH -->
            <div id="adf-pane-face" style="display:none;flex-direction:column;gap:12px">
              <div class="rbg-section-box">
                <div class="rbg-section-title">Skin Retouch &amp; Natural Glow</div>
                <div style="display:flex;flex-direction:column;gap:8px">
                  <div class="form-field"><label>Skin Smoothing (Bilateral) <span id="adf-sm-v" class="mono-num">28</span></label><input type="range" id="adf-sm" min="0" max="100" value="28"></div>
                  <div class="form-field"><label>Face Glow / Brighten <span id="adf-fg-v" class="mono-num">18</span></label><input type="range" id="adf-fg" min="0" max="100" value="18"></div>
                  <div class="form-field"><label>Under-Eye Brightener <span id="adf-ue-v" class="mono-num">16</span></label><input type="range" id="adf-ue" min="0" max="100" value="16"></div>
                  <div class="form-field"><label>Skin Tone Warmth <span id="adf-sw-v" class="mono-num">+4</span></label><input type="range" id="adf-sw" min="-35" max="35" value="4"></div>
                  <div class="form-field"><label>Rosy Cheek Blush <span id="adf-cb-v" class="mono-num">10</span></label><input type="range" id="adf-cb" min="0" max="100" value="10"></div>
                </div>
              </div>

              <div class="rbg-section-box">
                <div class="rbg-section-title">Eyes, Lips, Lighting &amp; Eyewear</div>
                <div style="display:flex;flex-direction:column;gap:8px">
                  <div class="form-field"><label>Eye Clarity &amp; Sharpness <span id="adf-ec-v" class="mono-num">28</span></label><input type="range" id="adf-ec" min="0" max="100" value="28"></div>
                  <div class="form-field"><label>Studio Key Light <span id="adf-sl-v" class="mono-num">18</span></label><input type="range" id="adf-sl" min="0" max="100" value="18"></div>
                  <div class="form-field"><label>Portrait Contrast <span id="adf-gc-v" class="mono-num">+6</span></label><input type="range" id="adf-gc" min="-25" max="35" value="6"></div>
                  <div style="display:flex;gap:8px;align-items:center">
                    <div class="form-field" style="flex:1"><label>Lip Tint <span id="adf-lt-v" class="mono-num">0%</span></label><input type="range" id="adf-lt" min="0" max="100" value="0"></div>
                    <input type="color" id="adf-lt-col" value="#d94668" title="Lip tint shade" style="width:30px;height:30px;border:1px solid var(--line-strong);border-radius:7px;padding:1px;cursor:pointer;margin-top:14px">
                  </div>
                  <div class="form-field">
                    <label>Try-On Eyewear</label>
                    <select id="adf-acc">
                      <option value="none">None</option>
                      <option value="classic">Classic Black Frames</option>
                      <option value="round">Vintage Round Gold</option>
                      <option value="sunglasses">Studio Sunglasses</option>
                    </select>
                  </div>
                </div>
              </div>

              <div class="rbg-section-box">
                <div class="rbg-section-title">Face Target Alignment</div>
                <label style="display:flex;align-items:center;gap:8px;font-size:12px;color:var(--text-muted);cursor:pointer;margin-bottom:8px">
                  <input type="checkbox" id="adf-show-guide"> Show Face Target Guide on Canvas
                </label>
                <div class="form-field"><label>Face Area Size <span id="adf-fr-v" class="mono-num">100%</span></label><input type="range" id="adf-fr" min="55" max="165" value="100"></div>
                <button type="button" class="panel-btn" id="adf-reset-face" style="width:100%;margin-top:8px">Reset All Face Sliders</button>
              </div>
            </div>

            <!-- TAB 4: STUDIO BACKGROUND & FULL-RES EXPORT -->
            <div id="adf-pane-studio" style="display:none;flex-direction:column;gap:12px">
              <div class="rbg-section-box">
                <div class="rbg-section-title">Studio Background</div>
                <div class="rbg-tool-tabs" id="adf-bg-tabs">
                  <button type="button" class="rbg-tab active" data-bg="original">Original</button>
                  <button type="button" class="rbg-tab" data-bg="bokeh">Bokeh</button>
                  <button type="button" class="rbg-tab" data-bg="solid">Solid</button>
                  <button type="button" class="rbg-tab" data-bg="gradient">Gradient</button>
                </div>
                <div id="adf-bg-bokeh" style="display:none;margin-top:10px">
                  <div class="form-field"><label>Portrait Bokeh Blur <span id="adf-bk-v" class="mono-num">14px</span></label><input type="range" id="adf-bk" min="2" max="36" value="14"></div>
                </div>
                <div id="adf-bg-solid" style="display:none;margin-top:10px">
                  <div class="rbg-swatches">
                    <button type="button" class="rbg-swatch active" data-col="#f1f5f9" style="background:#f1f5f9" title="Studio Light"></button>
                    <button type="button" class="rbg-swatch" data-col="#ffffff" style="background:#ffffff" title="Passport White"></button>
                    <button type="button" class="rbg-swatch" data-col="#0f172a" style="background:#0f172a" title="Obsidian"></button>
                    <button type="button" class="rbg-swatch" data-col="#1d4ed8" style="background:#1d4ed8" title="Visa Blue"></button>
                    <button type="button" class="rbg-swatch" data-col="#fef3c7" style="background:#fef3c7" title="Warm Cream"></button>
                    <input type="color" id="adf-bg-col" value="#f1f5f9" style="width:28px;height:28px;border:1px solid var(--line-strong);border-radius:7px;padding:1px;cursor:pointer">
                  </div>
                </div>
                <div id="adf-bg-grad" style="display:none;margin-top:10px">
                  <div class="rbg-swatches">
                    <button type="button" class="rbg-swatch active" data-g1="#1e3a8a" data-g2="#0f172a" style="background:linear-gradient(135deg,#1e3a8a,#0f172a)" title="Executive Night"></button>
                    <button type="button" class="rbg-swatch" data-g1="#f8fafc" data-g2="#cbd5e1" style="background:linear-gradient(135deg,#f8fafc,#cbd5e1)" title="Soft Studio"></button>
                    <button type="button" class="rbg-swatch" data-g1="#f59e0b" data-g2="#ec4899" style="background:linear-gradient(135deg,#f59e0b,#ec4899)" title="Golden Hour"></button>
                    <button type="button" class="rbg-swatch" data-g1="#065f46" data-g2="#0f172a" style="background:linear-gradient(135deg,#065f46,#0f172a)" title="Emerald Studio"></button>
                  </div>
                </div>
              </div>

              <div class="rbg-section-box">
                <div class="rbg-section-title">Full-Resolution Export</div>
                <div class="form-field" style="margin-bottom:8px">
                  <label>Portrait Framing</label>
                  <select id="adf-aspect">
                    <option value="original">Keep Original Framing</option>
                    <option value="1:1">1:1 Square Profile / LinkedIn</option>
                    <option value="4:5">4:5 Instagram Portrait</option>
                    <option value="3:4">3:4 Passport / ID Card</option>
                  </select>
                </div>
                <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
                  <select id="adf-exp-fmt" style="flex:1;min-width:110px">
                    <option value="image/png">PNG (Lossless)</option>
                    <option value="image/jpeg">JPG (High Quality)</option>
                    <option value="image/webp">WebP (Compact)</option>
                  </select>
                  <button type="button" class="panel-btn primary" id="adf-export-btn">Download Full Res</button>
                </div>
                <div id="adf-exp-meta" class="mono-num" style="font-size:11.5px;color:var(--text-muted);margin-top:6px">Upload a portrait to begin</div>
              </div>
            </div>
          </div>
        </div>

        <!-- RIGHT INTERACTIVE HIGH-DPI STUDIO STAGE -->
        <div class="panel rbg-stage-panel">
          <div class="panel-head" style="flex-wrap:wrap;gap:8px">
            <span id="adf-stage-title">AI Dress &amp; Face Studio Preview</span>
            <div class="panel-actions" style="flex-wrap:wrap">
              <div class="rbg-tool-tabs" id="adf-canvas-modes" style="gap:4px">
                <button type="button" class="panel-btn primary" data-cmode="move_dress" title="Drag dress onto shoulders">Move Dress</button>
                <button type="button" class="panel-btn" data-cmode="compare" title="Drag before/after split">Split</button>
                <button type="button" class="panel-btn" data-cmode="face_box" title="Drag face retouch center">Face Box</button>
                <button type="button" class="panel-btn" data-cmode="erase_dress" title="Erase dress edges">Erase Dress</button>
                <button type="button" class="panel-btn" data-cmode="restore_dress" title="Restore dress pixels">Restore</button>
              </div>
              <button type="button" class="panel-btn" id="adf-peek">Hold Original</button>
              <button type="button" class="panel-btn" id="adf-zoom-out">−</button>
              <span id="adf-zoom-lbl" class="mono-num" style="font-size:11.5px;min-width:38px;text-align:center">100%</span>
              <button type="button" class="panel-btn" id="adf-zoom-in">+</button>
              <button type="button" class="panel-btn" id="adf-zoom-fit">Fit</button>
            </div>
          </div>

          <div class="rbg-viewport checker-dark" id="adf-viewport">
            <canvas id="adf-view-cv" class="rbg-view-cv"></canvas>
            <div id="adf-split-handle" class="rbg-split-handle" style="display:none">
              <div class="rbg-split-knob">⇆</div>
            </div>
            <div id="adf-empty" class="rbg-empty-state">
              <div style="font-size:28px;margin-bottom:6px">❖</div>
              <b>Upload a person photo &amp; optional dress photo</b>
              <small>Drag outfits directly onto the portrait, retouch skin/eyes/lips, or click Gemini AI Auto-Style.</small>
            </div>
          </div>
        </div>
      </div>
    </div>
  `;

  const viewport = $("#adf-viewport");
  const viewCv = $("#adf-view-cv");
  const vctx = viewCv.getContext("2d");
  const splitHandle = $("#adf-split-handle");

  function setProgress(visible, label = "", pct = 0) {
    const wrap = $("#adf-progress-wrap");
    if (!wrap) return;
    wrap.style.display = visible ? "flex" : "none";
    if (visible) {
      $("#adf-progress-lbl").textContent = label;
      const clamped = Math.max(0, Math.min(100, Math.round(pct)));
      $("#adf-progress-pct").textContent = `${clamped}%`;
      $("#adf-progress-fill").style.width = `${clamped}%`;
    }
  }

  function pushGarmentUndo() {
    if (!garmentMask) return;
    const snap = document.createElement("canvas");
    snap.width = garmentMask.width; snap.height = garmentMask.height;
    snap.getContext("2d").drawImage(garmentMask, 0, 0);
    garmentUndo.push(snap);
    if (garmentUndo.length > 20) garmentUndo.shift();
    garmentRedo.length = 0;
  }

  function syncFaceSliderDom() {
    $("#adf-sm").value = Math.round(faceCfg.skinSmooth); $("#adf-sm-v").textContent = Math.round(faceCfg.skinSmooth);
    $("#adf-fg").value = Math.round(faceCfg.faceGlow); $("#adf-fg-v").textContent = Math.round(faceCfg.faceGlow);
    $("#adf-ue").value = Math.round(faceCfg.underEyeLift); $("#adf-ue-v").textContent = Math.round(faceCfg.underEyeLift);
    $("#adf-sw").value = Math.round(faceCfg.skinWarmth); $("#adf-sw-v").textContent = `${faceCfg.skinWarmth > 0 ? "+" : ""}${Math.round(faceCfg.skinWarmth)}`;
    $("#adf-cb").value = Math.round(faceCfg.cheekBlush); $("#adf-cb-v").textContent = Math.round(faceCfg.cheekBlush);
    $("#adf-ec").value = Math.round(faceCfg.eyeClarity); $("#adf-ec-v").textContent = Math.round(faceCfg.eyeClarity);
    $("#adf-sl").value = Math.round(faceCfg.studioLight); $("#adf-sl-v").textContent = Math.round(faceCfg.studioLight);
    $("#adf-gc").value = Math.round(faceCfg.globalContrast); $("#adf-gc-v").textContent = `${faceCfg.globalContrast > 0 ? "+" : ""}${Math.round(faceCfg.globalContrast)}`;
    $("#adf-lt").value = Math.round(faceCfg.lipTintStrength); $("#adf-lt-v").textContent = `${Math.round(faceCfg.lipTintStrength)}%`;
    $("#adf-lm").value = Math.round(dressLightingMatch); $("#adf-lm-v").textContent = `${Math.round(dressLightingMatch)}%`;
    $("#adf-bk").value = Math.round(bokehBlurPx); $("#adf-bk-v").textContent = `${Math.round(bokehBlurPx)}px`;
  }

  function autoFitDressToPerson() {
    if (!personProfile) return;
    dressTf.x = personProfile.faceBox.cx;
    dressTf.scaleX = Math.max(0.42, Math.min(1.15, personProfile.shoulderWidth * 1.18));
    dressTf.scaleY = 1.0;
    dressTf.rotation = 0;
    const aspect = garmentSource ? (garmentSource.height / Math.max(1, garmentSource.width)) : 1.08;
    const estH = dressTf.scaleX * aspect * ((personOrigCanvas?.width || 1) / Math.max(1, personOrigCanvas?.height || 1));
    dressTf.y = Math.min(0.86, Math.max(0.45, personProfile.neckY + estH * 0.42));
    headBlendY = Math.min(0.76, Math.max(0.22, personProfile.neckY + 0.02));
    $("#adf-sx").value = Math.round(dressTf.scaleX * 100); $("#adf-sx-v").textContent = `${Math.round(dressTf.scaleX * 100)}%`;
    $("#adf-sy").value = 100; $("#adf-sy-v").textContent = "100%";
    $("#adf-rot").value = 0; $("#adf-rot-v").textContent = "0°";
    $("#adf-hb").value = Math.round(headBlendY * 100); $("#adf-hb-v").textContent = `${Math.round(headBlendY * 100)}%`;
  }

  function getDrawRect(vw, vh) {
    const pad = 18;
    const availW = Math.max(40, vw - pad * 2);
    const availH = Math.max(40, vh - pad * 2);
    const iw = personOrigCanvas.width;
    const ih = personOrigCanvas.height;
    const fitScale = Math.min(availW / iw, availH / ih);
    const drawW = iw * fitScale * zoom;
    const drawH = ih * fitScale * zoom;
    return {
      x: (vw - drawW) / 2 + panX,
      y: (vh - drawH) / 2 + panY,
      w: drawW,
      h: drawH,
      scale: fitScale * zoom
    };
  }

  function renderViewport() {
    if (!viewport || !viewCv || !vctx) return;
    const rect = viewport.getBoundingClientRect();
    const vw = Math.max(200, Math.floor(rect.width));
    const vh = Math.max(260, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    if (viewCv.width !== Math.floor(vw * dpr) || viewCv.height !== Math.floor(vh * dpr)) {
      viewCv.width = Math.floor(vw * dpr);
      viewCv.height = Math.floor(vh * dpr);
    }
    vctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    vctx.clearRect(0, 0, vw, vh);

    if (!personPreviewCanvas || !Studio) {
      $("#adf-empty").style.display = "flex";
      splitHandle.style.display = "none";
      return;
    }
    $("#adf-empty").style.display = "none";

    // Rebuild cached preview layers only when dirty
    if (retouchDirty) {
      Studio.renderFaceRetouchCanvas(personPreviewCanvas, previewRetouchedCv, { ...faceCfg, faceBox });
      retouchDirty = false;
    }
    if (garmentDirty) {
      previewRelitGarmentCv = (garmentSource && garmentMask)
        ? Studio.buildRelitGarmentCanvas(garmentSource, garmentMask, personProfile, dressLightingMatch / 100)
        : null;
      garmentDirty = false;
    }

    Studio.composePortraitMaster(previewMasterCv, {
      retouchedPerson: previewRetouchedCv,
      personMask: personMaskCanvas,
      relitGarment: previewRelitGarmentCv,
      dressTransform: dressTf,
      keepHeadAbove,
      headBlendY,
      faceBox,
      bgMode,
      bgSolidColor,
      bgGradStops,
      bokehBlurPx,
      accessory: faceCfg.accessory
    });

    const dr = getDrawRect(vw, vh);

    if (isHoldingPeek) {
      vctx.drawImage(personPreviewCanvas, dr.x, dr.y, dr.w, dr.h);
      splitHandle.style.display = "none";
    } else if (canvasMode === "compare") {
      const splitX = dr.x + dr.w * splitRatio;
      vctx.save();
      vctx.beginPath(); vctx.rect(splitX, 0, vw - splitX, vh); vctx.clip();
      vctx.drawImage(previewMasterCv, dr.x, dr.y, dr.w, dr.h);
      vctx.restore();

      vctx.save();
      vctx.beginPath(); vctx.rect(0, 0, splitX, vh); vctx.clip();
      vctx.drawImage(personPreviewCanvas, dr.x, dr.y, dr.w, dr.h);
      vctx.restore();

      vctx.font = "600 11px sans-serif";
      if (splitRatio > 0.14) {
        vctx.fillStyle = "rgba(15,23,42,0.75)";
        vctx.fillRect(dr.x + 10, dr.y + 10, 62, 22);
        vctx.fillStyle = "#fff"; vctx.fillText("ORIGINAL", dr.x + 16, dr.y + 25);
      }
      if (splitRatio < 0.86) {
        vctx.fillStyle = "rgba(37,99,235,0.88)";
        vctx.fillRect(dr.x + dr.w - 64, dr.y + 10, 54, 22);
        vctx.fillStyle = "#fff"; vctx.fillText("EDITED", dr.x + dr.w - 57, dr.y + 25);
      }
      splitHandle.style.display = "flex";
      splitHandle.style.left = `${Math.max(8, Math.min(vw - 8, splitX))}px`;
    } else {
      vctx.drawImage(previewMasterCv, dr.x, dr.y, dr.w, dr.h);
      splitHandle.style.display = "none";
    }

    // Face Target Guide Overlay (when enabled or in face_box drag mode)
    if ((showFaceGuide || canvasMode === "face_box") && !isHoldingPeek) {
      vctx.save();
      vctx.strokeStyle = "rgba(56, 189, 248, 0.92)";
      vctx.lineWidth = 2;
      vctx.setLineDash([6, 4]);
      vctx.beginPath();
      vctx.ellipse(
        dr.x + faceBox.cx * dr.w,
        dr.y + faceBox.cy * dr.h,
        faceBox.rx * dr.w,
        faceBox.ry * dr.h,
        0, 0, Math.PI * 2
      );
      vctx.stroke();
      vctx.setLineDash([]);
      vctx.fillStyle = "rgba(56, 189, 248, 0.92)";
      vctx.font = "600 11px sans-serif";
      vctx.fillText("FACE ZONE (DRAG)", dr.x + faceBox.cx * dr.w - 50, dr.y + (faceBox.cy - faceBox.ry) * dr.h - 8);
      vctx.restore();
    }

    // Live Brush Ring when Erase/Restore Dress mode is active
    if ((canvasMode === "erase_dress" || canvasMode === "restore_dress") && hoverPt && !isHoldingPeek) {
      const r = Math.max(3, brushSize / 2);
      vctx.save();
      vctx.beginPath();
      vctx.arc(hoverPt.sx, hoverPt.sy, r, 0, Math.PI * 2);
      vctx.fillStyle = canvasMode === "erase_dress" ? "rgba(239, 68, 68, 0.16)" : "rgba(16, 185, 129, 0.18)";
      vctx.fill();
      vctx.lineWidth = 1.6;
      vctx.strokeStyle = canvasMode === "erase_dress" ? "rgba(239, 68, 68, 0.92)" : "rgba(16, 185, 129, 0.92)";
      vctx.stroke();
      vctx.restore();
    }

    $("#adf-zoom-lbl").textContent = `${Math.round(zoom * 100)}%`;
    $("#adf-stage-title").textContent = `${personName} (${personOrigCanvas.width}×${personOrigCanvas.height}px) · Outfit: ${garmentLabel}`;
    $("#adf-exp-meta").textContent = `Full res: ${personOrigCanvas.width}×${personOrigCanvas.height}px · Dress: ${garmentLabel}`;
  }

  /* Map canvas pointer coordinates to garment local pixel coordinates (handles translate, rotate, scale!) */
  function viewportPointToGarmentCoords(sx, sy, dr) {
    if (!garmentSource) return null;
    const w = dr.w, h = dr.h;
    const cx = dr.x + w * dressTf.x;
    const cy = dr.y + h * dressTf.y;
    const drawW = w * dressTf.scaleX;
    const aspect = garmentSource.height / Math.max(1, garmentSource.width);
    const drawH = drawW * aspect * dressTf.scaleY;

    const dx = sx - cx;
    const dy = sy - cy;
    const rad = -(dressTf.rotation * Math.PI) / 180;
    const rx = dx * Math.cos(rad) - dy * Math.sin(rad);
    const ry = dx * Math.sin(rad) + dy * Math.cos(rad);
    const gx = ((rx + drawW / 2) / Math.max(1, drawW)) * garmentSource.width;
    const gy = ((ry + drawH / 2) / Math.max(1, drawH)) * garmentSource.height;
    const brushScale = garmentSource.width / Math.max(1, drawW);
    return { gx, gy, brushScale };
  }

  function applyGarmentBrush(ptA, ptB) {
    if (!garmentMask || !ptA || !ptB) return;
    const mctx = garmentMask.getContext("2d");
    const radius = Math.max(2, (brushSize / 2) * ptA.brushScale);
    const steps = Math.max(1, Math.ceil(Math.hypot(ptB.gx - ptA.gx, ptB.gy - ptA.gy) / Math.max(2, radius * 0.35)));
    mctx.save();
    mctx.globalCompositeOperation = canvasMode === "erase_dress" ? "destination-out" : "source-over";
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = ptA.gx + (ptB.gx - ptA.gx) * t;
      const y = ptA.gy + (ptB.gy - ptA.gy) * t;
      const grad = mctx.createRadialGradient(x, y, radius * (1 - brushSoftness), x, y, radius);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      mctx.fillStyle = grad;
      mctx.beginPath();
      mctx.arc(x, y, radius, 0, Math.PI * 2);
      mctx.fill();
    }
    mctx.restore();
    markGarmentDirty();
  }

  /* Load Target Person Photo + Auto-Detect Face & Background Mask */
  async function loadPersonPhoto(file) {
    if (!file || !Studio) return;
    const mySeq = ++runSeq;
    try {
      setProgress(true, "Loading person photo & detecting face zone...", 18);
      const loaded = await loadImageFromFile(file);
      const norm = (BgEng && BgEng.createNormalizedSourceCanvas)
        ? BgEng.createNormalizedSourceCanvas(loaded.img, 3840)
        : { canvas: (() => { const c = document.createElement("canvas"); c.width = loaded.img.naturalWidth; c.height = loaded.img.naturalHeight; c.getContext("2d").drawImage(loaded.img, 0, 0); return c; })() };

      personName = file.name || "portrait.png";
      personOrigCanvas = norm.canvas;

      // Fast preview canvas (max 1080px for instantaneous real-time face DSP)
      const pScale = Math.min(1, 1080 / Math.max(personOrigCanvas.width, personOrigCanvas.height));
      personPreviewCanvas = document.createElement("canvas");
      personPreviewCanvas.width = Math.max(1, Math.round(personOrigCanvas.width * pScale));
      personPreviewCanvas.height = Math.max(1, Math.round(personOrigCanvas.height * pScale));
      personPreviewCanvas.getContext("2d").drawImage(personOrigCanvas, 0, 0, personPreviewCanvas.width, personPreviewCanvas.height);

      personProfile = Studio.detectFaceAndSkinProfile(personPreviewCanvas);
      faceBox = { ...personProfile.faceBox };
      personMaskCanvas = null;
      zoom = 1; panX = 0; panY = 0;
      if (garmentSource) autoFitDressToPerson();
      markRetouchDirty();
      markGarmentDirty();
      renderViewport();

      // Run background segmentation for collar preservation & portrait bokeh
      if (BgEng && typeof BgEng.segmentSubject === "function") {
        $("#adf-badge").textContent = "Mapping Portrait...";
        const seg = await BgEng.segmentSubject(personPreviewCanvas, {
          mode: "ai_fast",
          tolerance: 28,
          feather: 10,
          onProgress: (lbl, pct) => { if (mySeq === runSeq) setProgress(true, lbl, pct); }
        });
        if (mySeq !== runSeq || !document.getElementById("adf-viewport")) return;
        personMaskCanvas = seg.maskCanvas;
      }

      setProgress(false);
      $("#adf-badge").textContent = "Portrait Ready";
      renderViewport();
      showToast("Portrait loaded & face region calibrated ✓");
    } catch {
      setProgress(false);
      showToast("Could not load portrait photo — try PNG, JPG, or WebP");
    }
  }

  /* Extract Dress / Outfit from Reference Photo (standalone garment OR another person wearing it!) */
  async function extractReferenceDress(fileOrCanvas) {
    if (!Studio) return;
    const mySeq = ++runSeq;
    try {
      setProgress(true, "Extracting outfit from reference photo...", 14);
      $("#adf-badge").textContent = "Extracting Dress...";
      if (fileOrCanvas instanceof HTMLCanvasElement) {
        refOrigCanvas = fileOrCanvas;
      } else {
        const loaded = await loadImageFromFile(fileOrCanvas);
        const norm = (BgEng && BgEng.createNormalizedSourceCanvas)
          ? BgEng.createNormalizedSourceCanvas(loaded.img, 2400)
          : { canvas: (() => { const c = document.createElement("canvas"); c.width = loaded.img.naturalWidth; c.height = loaded.img.naturalHeight; c.getContext("2d").drawImage(loaded.img, 0, 0); return c; })() };
        refOrigCanvas = norm.canvas;
      }

      const extracted = await Studio.extractGarmentLayer(refOrigCanvas, {
        removeRefHead,
        neckCutPct,
        neckCurve,
        onProgress: (lbl, pct) => { if (mySeq === runSeq) setProgress(true, lbl, pct); }
      });
      if (mySeq !== runSeq || !document.getElementById("adf-viewport")) return;

      garmentSource = extracted.sourceCanvas;
      garmentMask = extracted.maskCanvas;
      garmentUndo = []; garmentRedo = [];
      garmentLabel = "Custom Reference Dress";
      autoFitDressToPerson();
      markGarmentDirty();
      setProgress(false);
      $("#adf-badge").textContent = "Dress Fitted";
      renderViewport();
      showToast("Outfit extracted & fitted — drag on canvas to fine-tune ✓");
    } catch {
      setProgress(false);
      showToast("Could not extract reference dress — try a clearer photo");
    }
  }

  /* Helper: Downscale canvas to lightweight JPEG blob for fast Gemini Vision analysis */
  async function canvasToCompactJpeg(cv, maxDim = 720) {
    const sc = Math.min(1, maxDim / Math.max(cv.width, cv.height));
    const tmp = document.createElement("canvas");
    tmp.width = Math.max(1, Math.round(cv.width * sc));
    tmp.height = Math.max(1, Math.round(cv.height * sc));
    const tctx = tmp.getContext("2d");
    tctx.fillStyle = "#ffffff";
    tctx.fillRect(0, 0, tmp.width, tmp.height);
    tctx.drawImage(cv, 0, 0, tmp.width, tmp.height);
    return canvasToBlob(tmp, "image/jpeg", 0.84);
  }

  function applyAdvisorSettings(s) {
    if (!s || typeof s !== "object") return;
    if (Number.isFinite(s.skinSmooth)) faceCfg.skinSmooth = Math.max(0, Math.min(85, s.skinSmooth));
    if (Number.isFinite(s.faceGlow)) faceCfg.faceGlow = Math.max(0, Math.min(75, s.faceGlow));
    if (Number.isFinite(s.underEyeLift)) faceCfg.underEyeLift = Math.max(0, Math.min(70, s.underEyeLift));
    if (Number.isFinite(s.skinWarmth)) faceCfg.skinWarmth = Math.max(-30, Math.min(30, s.skinWarmth));
    if (Number.isFinite(s.eyeClarity)) faceCfg.eyeClarity = Math.max(0, Math.min(80, s.eyeClarity));
    if (Number.isFinite(s.cheekBlush)) faceCfg.cheekBlush = Math.max(0, Math.min(60, s.cheekBlush));
    if (Number.isFinite(s.studioLight)) faceCfg.studioLight = Math.max(0, Math.min(75, s.studioLight));
    if (Number.isFinite(s.dressLightingMatch)) dressLightingMatch = Math.max(0, Math.min(100, s.dressLightingMatch));
    if (Number.isFinite(s.bokehBlur)) bokehBlurPx = Math.max(4, Math.min(34, s.bokehBlur));
    if (typeof s.studioBgHex === "string" && /^#[0-9a-f]{6}$/i.test(s.studioBgHex)) {
      bgSolidColor = s.studioBgHex;
      $("#adf-bg-col").value = bgSolidColor;
    }
    syncFaceSliderDom();
    markRetouchDirty();
    markGarmentDirty();
    renderViewport();
  }

  // Wire Tab Switching
  $("#adf-main-tabs").querySelectorAll(".rbg-tab").forEach((btn) => {
    btn.onclick = () => {
      activeTab = btn.dataset.tab;
      $("#adf-main-tabs").querySelectorAll(".rbg-tab").forEach((b) => b.classList.toggle("active", b === btn));
      ["photos", "dress", "face", "studio"].forEach((t) => {
        $("#adf-pane-" + t).style.display = t === activeTab ? "flex" : "none";
      });
    };
  });

  // Wire Canvas Interaction Modes
  $("#adf-canvas-modes").querySelectorAll("[data-cmode]").forEach((btn) => {
    btn.onclick = () => {
      canvasMode = btn.dataset.cmode;
      $("#adf-canvas-modes").querySelectorAll("[data-cmode]").forEach((b) => b.classList.toggle("primary", b === btn));
      viewCv.style.cursor = canvasMode === "compare" ? "ew-resize"
        : (canvasMode === "erase_dress" || canvasMode === "restore_dress") ? "none"
        : "move";
      renderViewport();
    };
  });

  // Drop Zones & Sample Portrait + Studio Outfit Presets
  bindImageDropZone($("#adf-person-drop"), $("#adf-person-inp"), loadPersonPhoto, false);
  bindImageDropZone($("#adf-ref-drop"), $("#adf-ref-inp"), extractReferenceDress, false);

  $("#adf-sample-person").onclick = async () => {
    try {
      const dataUrl = createBuiltInSampleDataUrl("portrait");
      const blob = await fetch(dataUrl).then((r) => r.blob());
      await loadPersonPhoto(new File([blob], "studio-portrait.png", { type: "image/png" }));
    } catch { showToast("Could not load sample portrait"); }
  };

  $("#adf-presets").querySelectorAll(".rbg-sample-btn").forEach((btn) => {
    btn.onclick = () => {
      if (!Studio) return;
      const preset = Studio.createBuiltInGarmentCanvas(btn.dataset.preset);
      refOrigCanvas = null;
      garmentSource = preset.sourceCanvas;
      garmentMask = preset.maskCanvas;
      garmentUndo = []; garmentRedo = [];
      garmentLabel = btn.textContent.trim();
      autoFitDressToPerson();
      markGarmentDirty();
      renderViewport();
      showToast(`Applied ${garmentLabel} — drag on canvas to adjust fit ✓`);
    };
  });

  $("#adf-clear-dress").onclick = () => {
    garmentSource = null; garmentMask = null; refOrigCanvas = null; garmentLabel = "None";
    markGarmentDirty(); renderViewport();
    showToast("Dress layer removed — Face Edit mode active");
  };

  // Gemini AI Vision Auto-Stylist (Server-Side Free-Tier gemini-4-hydrogen)
  $("#adf-gemini-btn").onclick = async () => {
    if (!personPreviewCanvas) { showToast("Upload or load a portrait photo first"); return; }
    const card = $("#adf-ai-card");
    const btn = $("#adf-gemini-btn");
    btn.disabled = true;
    card.style.display = "block";
    card.innerHTML = `<span style="color:var(--text-muted)">Gemini Vision is analyzing lighting, skin tone, and outfit harmony...</span>`;

    try {
      const fd = new FormData();
      const personBlob = await canvasToCompactJpeg(personPreviewCanvas, 720);
      fd.append("person", personBlob, "person.jpg");
      if (garmentSource) {
        const gBlob = await canvasToCompactJpeg(garmentSource, 512);
        fd.append("garment", gBlob, "garment.jpg");
      }
      fd.append("goal", ($("#adf-goal").value || "").trim());

      const resp = await fetch("/api/ai-portrait-advisor", { method: "POST", body: fd });
      const data = await resp.json();
      if (!resp.ok) {
        throw new Error(data.error || `Gemini Vision error (${resp.status})`);
      }

      const adv = data.advisor || {};
      applyAdvisorSettings(adv.recommended_settings);
      const score = Number.isFinite(adv.lighting_match_score) ? `${Math.round(adv.lighting_match_score)}/100` : "Calibrated";
      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
          <strong style="color:var(--accent)">Gemini Vision Auto-Style Applied</strong>
          <span class="mono-num" style="font-size:11px">Lighting Match: ${escapeHtml(score)}</span>
        </div>
        <div style="color:var(--text);margin-bottom:4px">${escapeHtml(adv.style_summary || "Balanced portrait retouch and outfit lighting applied.")}</div>
        <div style="color:var(--text-muted);font-size:11.5px">${escapeHtml(adv.color_harmony_note || "")}</div>
      `;
      showToast("Gemini AI Vision settings applied ✓");
    } catch (err) {
      card.innerHTML = `<div style="color:#ef4444;font-weight:600;margin-bottom:4px">Gemini Vision Unavailable</div><div style="color:var(--text-muted)">${escapeHtml(err?.message || "Could not reach /api/ai-portrait-advisor.")} Use <b>Local Auto</b> for instant offline calibration.</div>`;
    } finally {
      btn.disabled = false;
    }
  };

  $("#adf-local-tune").onclick = () => {
    if (!personProfile || !Studio) { showToast("Load a portrait photo first"); return; }
    const rec = Studio.computeLocalAutoCalibrate(personProfile);
    applyAdvisorSettings(rec);
    const card = $("#adf-ai-card");
    card.style.display = "block";
    card.innerHTML = `<strong style="color:var(--text)">Local Histogram Auto-Calibration Applied</strong><div style="color:var(--text-muted);margin-top:2px">Balanced skin smoothness, face glow, warmth, and ambient dress exposure offline.</div>`;
    showToast("Local auto-calibration applied ✓");
  };

  // Dress Controls
  $("#adf-strip-head").onchange = (e) => { removeRefHead = e.target.checked; };
  $("#adf-nc").oninput = (e) => { neckCutPct = Number(e.target.value); $("#adf-nc-v").textContent = `${neckCutPct}%`; };
  $("#adf-nv").oninput = (e) => { neckCurve = Number(e.target.value); $("#adf-nv-v").textContent = `${neckCurve}%`; };
  $("#adf-reextract").onclick = () => {
    if (!refOrigCanvas) { showToast("Upload a custom reference dress photo first"); return; }
    extractReferenceDress(refOrigCanvas);
  };
  $("#adf-sx").oninput = (e) => { dressTf.scaleX = Number(e.target.value) / 100; $("#adf-sx-v").textContent = `${e.target.value}%`; renderViewport(); };
  $("#adf-sy").oninput = (e) => { dressTf.scaleY = Number(e.target.value) / 100; $("#adf-sy-v").textContent = `${e.target.value}%`; renderViewport(); };
  $("#adf-rot").oninput = (e) => { dressTf.rotation = Number(e.target.value); $("#adf-rot-v").textContent = `${e.target.value}°`; renderViewport(); };
  $("#adf-op").oninput = (e) => { dressTf.opacity = Number(e.target.value) / 100; $("#adf-op-v").textContent = `${e.target.value}%`; renderViewport(); };
  let lmTimer = null;
  $("#adf-lm").oninput = (e) => {
    dressLightingMatch = Number(e.target.value);
    $("#adf-lm-v").textContent = `${dressLightingMatch}%`;
    markGarmentDirty();
    clearTimeout(lmTimer);
    lmTimer = setTimeout(() => renderViewport(), 25);
  };
  $("#adf-keep-head").onchange = (e) => { keepHeadAbove = e.target.checked; renderViewport(); };
  $("#adf-hb").oninput = (e) => { headBlendY = Number(e.target.value) / 100; $("#adf-hb-v").textContent = `${e.target.value}%`; renderViewport(); };
  $("#adf-bs").oninput = (e) => { brushSize = Number(e.target.value); $("#adf-bs-v").textContent = `${brushSize}px`; renderViewport(); };
  $("#adf-undo-dress").onclick = () => {
    if (!garmentUndo.length || !garmentMask) { showToast("Nothing to undo"); return; }
    const cur = document.createElement("canvas");
    cur.width = garmentMask.width; cur.height = garmentMask.height;
    cur.getContext("2d").drawImage(garmentMask, 0, 0);
    garmentRedo.push(cur);
    garmentMask = garmentUndo.pop();
    markGarmentDirty(); renderViewport();
  };
  $("#adf-redo-dress").onclick = () => {
    if (!garmentRedo.length || !garmentMask) { showToast("Nothing to redo"); return; }
    const cur = document.createElement("canvas");
    cur.width = garmentMask.width; cur.height = garmentMask.height;
    cur.getContext("2d").drawImage(garmentMask, 0, 0);
    garmentUndo.push(cur);
    garmentMask = garmentRedo.pop();
    markGarmentDirty(); renderViewport();
  };
  $("#adf-reset-tf").onclick = () => { autoFitDressToPerson(); renderViewport(); };

  // Face Edit Sliders (debounced 25ms for silky interaction)
  let faceTimer = null;
  function scheduleFaceRender() {
    markRetouchDirty();
    clearTimeout(faceTimer);
    faceTimer = setTimeout(() => renderViewport(), 25);
  }
  $("#adf-sm").oninput = (e) => { faceCfg.skinSmooth = Number(e.target.value); $("#adf-sm-v").textContent = e.target.value; scheduleFaceRender(); };
  $("#adf-fg").oninput = (e) => { faceCfg.faceGlow = Number(e.target.value); $("#adf-fg-v").textContent = e.target.value; scheduleFaceRender(); };
  $("#adf-ue").oninput = (e) => { faceCfg.underEyeLift = Number(e.target.value); $("#adf-ue-v").textContent = e.target.value; scheduleFaceRender(); };
  $("#adf-sw").oninput = (e) => { faceCfg.skinWarmth = Number(e.target.value); $("#adf-sw-v").textContent = `${faceCfg.skinWarmth > 0 ? "+" : ""}${faceCfg.skinWarmth}`; scheduleFaceRender(); };
  $("#adf-cb").oninput = (e) => { faceCfg.cheekBlush = Number(e.target.value); $("#adf-cb-v").textContent = e.target.value; scheduleFaceRender(); };
  $("#adf-ec").oninput = (e) => { faceCfg.eyeClarity = Number(e.target.value); $("#adf-ec-v").textContent = e.target.value; scheduleFaceRender(); };
  $("#adf-sl").oninput = (e) => { faceCfg.studioLight = Number(e.target.value); $("#adf-sl-v").textContent = e.target.value; scheduleFaceRender(); };
  $("#adf-gc").oninput = (e) => { faceCfg.globalContrast = Number(e.target.value); $("#adf-gc-v").textContent = `${faceCfg.globalContrast > 0 ? "+" : ""}${faceCfg.globalContrast}`; scheduleFaceRender(); };
  $("#adf-lt").oninput = (e) => { faceCfg.lipTintStrength = Number(e.target.value); $("#adf-lt-v").textContent = `${e.target.value}%`; scheduleFaceRender(); };
  $("#adf-lt-col").oninput = (e) => { faceCfg.lipTintColor = e.target.value; scheduleFaceRender(); };
  $("#adf-acc").onchange = (e) => { faceCfg.accessory = e.target.value; renderViewport(); };
  $("#adf-show-guide").onchange = (e) => { showFaceGuide = e.target.checked; renderViewport(); };
  $("#adf-fr").oninput = (e) => {
    const mult = Number(e.target.value) / 100;
    $("#adf-fr-v").textContent = `${e.target.value}%`;
    if (personProfile) {
      faceBox.rx = Math.max(0.06, Math.min(0.42, personProfile.faceBox.rx * mult));
      faceBox.ry = Math.max(0.07, Math.min(0.45, personProfile.faceBox.ry * mult));
      scheduleFaceRender();
    }
  };
  $("#adf-reset-face").onclick = () => {
    Object.assign(faceCfg, { skinSmooth: 0, faceGlow: 0, underEyeLift: 0, skinWarmth: 0, cheekBlush: 0, eyeClarity: 0, lipTintStrength: 0, studioLight: 0, globalContrast: 0, accessory: "none" });
    $("#adf-acc").value = "none";
    syncFaceSliderDom();
    scheduleFaceRender();
  };

  // Studio Background Tabs
  $("#adf-bg-tabs").querySelectorAll(".rbg-tab").forEach((btn) => {
    btn.onclick = () => {
      bgMode = btn.dataset.bg;
      $("#adf-bg-tabs").querySelectorAll(".rbg-tab").forEach((b) => b.classList.toggle("active", b === btn));
      $("#adf-bg-bokeh").style.display = bgMode === "bokeh" ? "block" : "none";
      $("#adf-bg-solid").style.display = bgMode === "solid" ? "block" : "none";
      $("#adf-bg-grad").style.display = bgMode === "gradient" ? "block" : "none";
      renderViewport();
    };
  });
  $("#adf-bk").oninput = (e) => { bokehBlurPx = Number(e.target.value); $("#adf-bk-v").textContent = `${bokehBlurPx}px`; renderViewport(); };
  $("#adf-bg-solid").querySelectorAll(".rbg-swatch").forEach((sw) => {
    sw.onclick = () => {
      bgSolidColor = sw.dataset.col;
      $("#adf-bg-col").value = bgSolidColor;
      $("#adf-bg-solid").querySelectorAll(".rbg-swatch").forEach((s) => s.classList.toggle("active", s === sw));
      renderViewport();
    };
  });
  $("#adf-bg-col").oninput = (e) => { bgSolidColor = e.target.value; renderViewport(); };
  $("#adf-bg-grad").querySelectorAll(".rbg-swatch").forEach((sw) => {
    sw.onclick = () => {
      bgGradStops = [sw.dataset.g1, sw.dataset.g2];
      $("#adf-bg-grad").querySelectorAll(".rbg-swatch").forEach((s) => s.classList.toggle("active", s === sw));
      renderViewport();
    };
  });
  $("#adf-aspect").onchange = (e) => { cropAspect = e.target.value; };

  // Zoom / Hold-to-Peek
  $("#adf-zoom-in").onclick = () => { zoom = Math.min(5, +(zoom * 1.25).toFixed(2)); renderViewport(); };
  $("#adf-zoom-out").onclick = () => { zoom = Math.max(0.5, +(zoom / 1.25).toFixed(2)); renderViewport(); };
  $("#adf-zoom-fit").onclick = () => { zoom = 1; panX = 0; panY = 0; renderViewport(); };
  const peekBtn = $("#adf-peek");
  peekBtn.onpointerdown = () => { isHoldingPeek = true; renderViewport(); };
  const stopPeek = () => { if (isHoldingPeek) { isHoldingPeek = false; renderViewport(); } };
  peekBtn.onpointerup = stopPeek; peekBtn.onpointerleave = stopPeek; peekBtn.onpointercancel = stopPeek;

  // Clipboard Paste (Ctrl+V) for Person Photo
  const onPaste = async (e) => {
    if (!document.getElementById("adf-viewport")) {
      window.removeEventListener("paste", onPaste);
      return;
    }
    for (const ci of (e.clipboardData?.items || [])) {
      if (ci.type && ci.type.startsWith("image/")) {
        const f = ci.getAsFile();
        if (f) { e.preventDefault(); await loadPersonPhoto(f); break; }
      }
    }
  };
  window.addEventListener("paste", onPaste);

  // Interactive Canvas Pointer Handling (Move Dress / Split Compare / Face Box / Dress Brush / Pan)
  viewCv.onpointerdown = (e) => {
    if (!personOrigCanvas) return;
    try { viewCv.setPointerCapture(e.pointerId); } catch {}
    const rect = viewport.getBoundingClientRect();
    const sx = e.clientX - rect.left, sy = e.clientY - rect.top;
    const dr = getDrawRect(rect.width, rect.height);
    hoverPt = { sx, sy };

    if (e.button === 1 || e.shiftKey) {
      pointerState = { mode: "pan", startX: e.clientX - panX, startY: e.clientY - panY };
      return;
    }
    if (canvasMode === "compare") {
      pointerState = { mode: "compare" };
      splitRatio = Math.max(0, Math.min(1, (sx - dr.x) / dr.w));
      renderViewport();
    } else if (canvasMode === "move_dress") {
      pointerState = { mode: "move_dress", startX: sx, startY: sy, origX: dressTf.x, origY: dressTf.y };
    } else if (canvasMode === "face_box") {
      pointerState = { mode: "face_box", startX: sx, startY: sy, origX: faceBox.cx, origY: faceBox.cy };
    } else if (canvasMode === "erase_dress" || canvasMode === "restore_dress") {
      if (!garmentSource) { showToast("Select or upload a dress first"); return; }
      pushGarmentUndo();
      const gpt = viewportPointToGarmentCoords(sx, sy, dr);
      pointerState = { mode: "brush", lastPt: gpt };
      applyGarmentBrush(gpt, gpt);
      renderViewport();
    }
  };

  viewCv.onpointermove = (e) => {
    if (!personOrigCanvas) return;
    const rect = viewport.getBoundingClientRect();
    const sx = e.clientX - rect.left, sy = e.clientY - rect.top;
    const dr = getDrawRect(rect.width, rect.height);
    hoverPt = { sx, sy };

    if (!pointerState) {
      if (canvasMode === "erase_dress" || canvasMode === "restore_dress") renderViewport();
      return;
    }
    if (pointerState.mode === "pan") {
      panX = e.clientX - pointerState.startX;
      panY = e.clientY - pointerState.startY;
      renderViewport();
    } else if (pointerState.mode === "compare") {
      splitRatio = Math.max(0, Math.min(1, (sx - dr.x) / dr.w));
      renderViewport();
    } else if (pointerState.mode === "move_dress") {
      dressTf.x = Math.max(-0.2, Math.min(1.2, pointerState.origX + (sx - pointerState.startX) / Math.max(1, dr.w)));
      dressTf.y = Math.max(-0.2, Math.min(1.2, pointerState.origY + (sy - pointerState.startY) / Math.max(1, dr.h)));
      renderViewport();
    } else if (pointerState.mode === "face_box") {
      faceBox.cx = Math.max(0.08, Math.min(0.92, pointerState.origX + (sx - pointerState.startX) / Math.max(1, dr.w)));
      faceBox.cy = Math.max(0.08, Math.min(0.92, pointerState.origY + (sy - pointerState.startY) / Math.max(1, dr.h)));
      markRetouchDirty();
      renderViewport();
    } else if (pointerState.mode === "brush") {
      const gpt = viewportPointToGarmentCoords(sx, sy, dr);
      applyGarmentBrush(pointerState.lastPt, gpt);
      pointerState.lastPt = gpt;
      renderViewport();
    }
  };

  const endPtr = () => { pointerState = null; };
  viewCv.onpointerup = endPtr;
  viewCv.onpointercancel = endPtr;
  viewCv.onpointerleave = () => { hoverPt = null; pointerState = null; if (canvasMode === "erase_dress" || canvasMode === "restore_dress") renderViewport(); };

  viewport.addEventListener("wheel", (e) => {
    if (!personOrigCanvas) return;
    e.preventDefault();
    const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
    zoom = Math.max(0.5, Math.min(5, +(zoom * factor).toFixed(3)));
    renderViewport();
  }, { passive: false });

  if (typeof ResizeObserver !== "undefined") {
    new ResizeObserver(() => renderViewport()).observe(viewport);
  }

  // Full-Resolution Studio Export (with optional 1:1 / 4:5 / 3:4 portrait framing)
  $("#adf-export-btn").onclick = async () => {
    if (!personOrigCanvas || !Studio) { showToast("Upload a portrait photo first"); return; }
    try {
      setProgress(true, "Rendering full-resolution studio portrait...", 55);
      await new Promise((r) => setTimeout(r, 16));
      exportFmt = $("#adf-exp-fmt").value;

      const fullRetouched = document.createElement("canvas");
      Studio.renderFaceRetouchCanvas(personOrigCanvas, fullRetouched, { ...faceCfg, faceBox });

      const fullRelit = (garmentSource && garmentMask)
        ? Studio.buildRelitGarmentCanvas(garmentSource, garmentMask, personProfile, dressLightingMatch / 100)
        : null;

      const fullMaster = document.createElement("canvas");
      Studio.composePortraitMaster(fullMaster, {
        retouchedPerson: fullRetouched,
        personMask: personMaskCanvas,
        relitGarment: fullRelit,
        dressTransform: dressTf,
        keepHeadAbove,
        headBlendY,
        faceBox,
        bgMode,
        bgSolidColor,
        bgGradStops,
        bokehBlurPx,
        accessory: faceCfg.accessory
      });

      let finalCv = fullMaster;
      if (cropAspect !== "original") {
        const [aw, ah] = cropAspect.split(":").map(Number);
        const targetRatio = aw / ah;
        const srcW = fullMaster.width, srcH = fullMaster.height;
        const srcRatio = srcW / srcH;
        let cw = srcW, ch = srcH;
        if (srcRatio > targetRatio) cw = Math.round(srcH * targetRatio);
        else ch = Math.round(srcW / targetRatio);
        // Center crop gently around face horizontal center & keep headroom
        const cx = Math.max(0, Math.min(srcW - cw, Math.round(faceBox.cx * srcW - cw / 2)));
        const cy = Math.max(0, Math.min(srcH - ch, Math.round(Math.max(0, (faceBox.cy - faceBox.ry * 1.4) * srcH))));
        const cropped = document.createElement("canvas");
        cropped.width = Math.max(1, cw); cropped.height = Math.max(1, ch);
        cropped.getContext("2d").drawImage(fullMaster, cx, cy, cw, ch, 0, 0, cw, ch);
        finalCv = cropped;
      }

      if (exportFmt === "image/jpeg") {
        const jCv = document.createElement("canvas");
        jCv.width = finalCv.width; jCv.height = finalCv.height;
        const jctx = jCv.getContext("2d");
        jctx.fillStyle = "#ffffff";
        jctx.fillRect(0, 0, jCv.width, jCv.height);
        jctx.drawImage(finalCv, 0, 0);
        finalCv = jCv;
      }

      const ext = exportFmt === "image/webp" ? "webp" : exportFmt === "image/jpeg" ? "jpg" : "png";
      const blob = await canvasToBlob(finalCv, exportFmt, 0.95);
      if (blob) {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = personName.replace(/\.[^.]+$/, "") + `-studio-edit.${ext}`;
        document.body.appendChild(a);
        a.click();
        setTimeout(() => { document.body.removeChild(a); URL.revokeObjectURL(url); }, 150);
      }
      setProgress(false);
      showToast(`Exported full-res ${ext.toUpperCase()} (${finalCv.width}×${finalCv.height}) ✓`);
    } catch {
      setProgress(false);
      showToast("Export failed — try PNG format");
    }
  };

  renderViewport();
}

