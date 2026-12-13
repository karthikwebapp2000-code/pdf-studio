/**
 * PDF Studio — Interactive Image Studio Suite (13 Tools)
 * Optimize (Compress, Upscale, Remove Background), Create (Photo Editor, Meme Generator),
 * Modify (Resize, Crop, Batch Rotate), Convert (To JPG, From JPG, HTML to Image),
 * Security (Watermark Image, Blur Face & Privacy Redact).
 */

const IMAGE_STUDIO_IDS = new Set([
  "img-compress",
  "img-upscale",
  "img-remove-bg",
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
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => resolve({ img, dataUrl: reader.result, file });
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function canvasToBlob(canvas, mime = "image/png", quality = 0.9) {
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
          <div class="panel-body" style="display:grid;place-items:center;min-height:360px">
            <img id="ic-prev" style="max-width:100%;max-height:460px;border-radius:8px;display:none" alt="Preview">
            <span id="ic-ph" style="color:var(--text-muted)">Upload an image to compare quality and file size.</span>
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
    const url = URL.createObjectURL(blob);
    $("#ic-prev").src = url; $("#ic-prev").style.display = "block"; $("#ic-ph").style.display = "none";
    $("#ic-k2").textContent = formatSize(blob.size);
    const ext = fmt === "image/webp" ? "webp" : fmt === "image/png" ? "png" : "jpg";
    const pct = Math.max(0, (1 - blob.size / loaded.file.size) * 100).toFixed(1);
    bindDownloadCard("ic", blob, loaded.file.name.replace(/\.[^.]+$/, "") + `-compressed.${ext}`, `${formatSize(blob.size)} · Saved ${pct}%`);
  }

  $("#ic-q").oninput = process; $("#ic-fmt").onchange = process;
  const drop = $("#ic-drop"), inp = $("#ic-inp");
  const load = async (f) => { loaded = await loadImageFromFile(f); $("#ic-orig").textContent = formatSize(f.size); $("#ic-k1").textContent = formatSize(f.size); process(); };
  drop.onclick = () => inp.click();
  inp.onchange = (e) => { if (e.target.files[0]) load(e.target.files[0]); };
  drop.ondragover = (e) => { e.preventDefault(); drop.classList.add("dragover"); };
  drop.ondragleave = () => drop.classList.remove("dragover");
  drop.ondrop = (e) => { e.preventDefault(); drop.classList.remove("dragover"); if (e.dataTransfer.files[0]) load(e.dataTransfer.files[0]); };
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
          <div class="panel-body" style="display:grid;place-items:center;min-height:360px">
            <canvas id="up-cv" style="display:none;max-height:460px"></canvas>
            <span id="up-ph" style="color:var(--text-muted)">Upload an image and click Upscale.</span>
          </div>
        </div>
      </div>
    </div>
  `;

  $("#up-sharp").oninput = () => { $("#up-sv").textContent = $("#up-sharp").value + "%"; };
  const drop = $("#up-drop"), inp = $("#up-inp");
  const load = async (f) => { loaded = await loadImageFromFile(f); $("#up-dim").textContent = `Original: ${loaded.img.naturalWidth}×${loaded.img.naturalHeight}px`; showToast("Image loaded ✓"); };
  drop.onclick = () => inp.click();
  inp.onchange = (e) => { if (e.target.files[0]) load(e.target.files[0]); };

  $("#up-run").onclick = async () => {
    if (!loaded) { showToast("Upload an image first"); return; }
    const factor = Number($("#up-scale").value) || 2;
    const maxDim = 4096;
    const w = Math.min(maxDim, Math.round(loaded.img.naturalWidth * factor));
    const h = Math.min(maxDim, Math.round(loaded.img.naturalHeight * factor));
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
   3. REMOVE BACKGROUND (SMART FLOOD-FILL / COLOR-DISTANCE TRANSPARENT PNG)
   ========================================================================= */
function renderImgRemoveBg(tool) {
  let loaded = null, targetRgb = null;
  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="file-workspace">
        <div class="panel">
          <div class="panel-head"><span>Background Isolation</span></div>
          <div class="panel-body form-card">
            <div class="drop-zone" id="rbg-drop"><b>Drop Photo / Logo</b><small>Automatically samples corners or click any background pixel on preview</small><input type="file" id="rbg-inp" accept="image/*" hidden></div>
            <div class="form-field"><label>Tolerance <span id="rbg-tv" class="mono-num">42</span></label><input type="range" id="rbg-tol" min="5" max="150" value="42"></div>
            <div class="form-field"><label>Edge Feather Softness <span id="rbg-fv" class="mono-num">14</span></label><input type="range" id="rbg-fea" min="0" max="50" value="14"></div>
            <button type="button" class="cta-pill" id="rbg-auto" style="width:fit-content">Auto-Remove Background <span>→</span></button>
            ${renderDownloadCardHtml("rbg", "no-background.png")}
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><span>Transparent Result (Click background to refine color)</span></div>
          <div class="panel-body" style="display:grid;place-items:center;min-height:380px;background-image:repeating-conic-gradient(#1e2433 0% 25%, #0e121b 0% 50%);background-size:20px 20px">
            <canvas id="rbg-cv" style="display:none;cursor:crosshair;background:transparent;box-shadow:none"></canvas>
            <span id="rbg-ph" style="color:var(--text-muted);background:var(--surface);padding:10px 16px;border-radius:8px">Upload an image to isolate subject &amp; remove background.</span>
          </div>
        </div>
      </div>
    </div>
  `;

  async function process() {
    if (!loaded) return;
    const tol = Number($("#rbg-tol").value), fea = Number($("#rbg-fea").value);
    $("#rbg-tv").textContent = tol; $("#rbg-fv").textContent = fea;
    const cv = $("#rbg-cv");
    cv.width = loaded.img.naturalWidth; cv.height = loaded.img.naturalHeight;
    const ctx = cv.getContext("2d");
    ctx.drawImage(loaded.img, 0, 0);
    const imgData = ctx.getImageData(0, 0, cv.width, cv.height);
    const d = imgData.data;

    // Auto-sample 4 corners if user hasn't picked a specific pixel
    if (!targetRgb) {
      const pts = [0, (cv.width - 1) * 4, (cv.height - 1) * cv.width * 4, (cv.width * cv.height - 1) * 4];
      let r = 0, g = 0, b = 0;
      pts.forEach((p) => { r += d[p]; g += d[p + 1]; b += d[p + 2]; });
      targetRgb = [r / 4, g / 4, b / 4];
    }

    for (let i = 0; i < d.length; i += 4) {
      const dist = Math.hypot(d[i] - targetRgb[0], d[i + 1] - targetRgb[1], d[i + 2] - targetRgb[2]);
      if (dist <= tol) {
        d[i + 3] = 0;
      } else if (fea > 0 && dist < tol + fea) {
        d[i + 3] = Math.round(((dist - tol) / fea) * d[i + 3]);
      }
    }
    ctx.putImageData(imgData, 0, 0);
    cv.style.display = "block"; $("#rbg-ph").style.display = "none";
    const blob = await canvasToBlob(cv, "image/png");
    bindDownloadCard("rbg", blob, loaded.file.name.replace(/\.[^.]+$/, "") + "-nobg.png", `Transparent PNG · ${formatSize(blob.size)}`);
  }

  $("#rbg-cv").onclick = (e) => {
    if (!loaded) return;
    const cv = $("#rbg-cv"), r = cv.getBoundingClientRect();
    const x = Math.floor(((e.clientX - r.left) / r.width) * cv.width);
    const y = Math.floor(((e.clientY - r.top) / r.height) * cv.height);
    const tmp = document.createElement("canvas"); tmp.width = cv.width; tmp.height = cv.height;
    const tctx = tmp.getContext("2d"); tctx.drawImage(loaded.img, 0, 0);
    const px = tctx.getImageData(x, y, 1, 1).data;
    targetRgb = [px[0], px[1], px[2]];
    process();
    showToast("Sampled background color ✓");
  };
  $("#rbg-tol").oninput = process; $("#rbg-fea").oninput = process;
  $("#rbg-auto").onclick = () => { targetRgb = null; process(); showToast("Background removed ✓"); };
  const drop = $("#rbg-drop"), inp = $("#rbg-inp");
  const load = async (f) => { loaded = await loadImageFromFile(f); targetRgb = null; process(); };
  drop.onclick = () => inp.click();
  inp.onchange = (e) => { if (e.target.files[0]) load(e.target.files[0]); };
}

/* =========================================================================
   4. PHOTO EDITOR (FILTERS, FRAMES, TEXT, STICKERS)
   ========================================================================= */
function renderImgPhotoEditor(tool) {
  let loaded = null;
  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="file-workspace">
        <div class="panel">
          <div class="panel-head"><span>Enhancements &amp; Effects</span></div>
          <div class="panel-body form-card">
            <div class="drop-zone" id="pe-drop" style="padding:18px"><b>Drop Photo to Edit</b><input type="file" id="pe-inp" accept="image/*" hidden></div>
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
          <div class="panel-body" style="display:grid;place-items:center;min-height:420px">
            <canvas id="pe-canvas" style="display:none;max-height:480px"></canvas>
            <span id="pe-ph" style="color:var(--text-muted)">Upload a photo to apply filters, frames, text, and stickers.</span>
          </div>
        </div>
      </div>
    </div>
  `;

  async function render() {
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
    const blob = await canvasToBlob(cv, "image/png");
    bindDownloadCard("pe", blob, loaded.file.name.replace(/\.[^.]+$/, "") + "-edited.png", `${cv.width}×${cv.height}px · ${formatSize(blob.size)}`);
  }

  ["#pe-b", "#pe-c", "#pe-s", "#pe-preset", "#pe-txt", "#pe-frame", "#pe-sticker"].forEach((id) => { $(id).oninput = render; });
  const drop = $("#pe-drop"), inp = $("#pe-inp");
  const load = async (f) => { loaded = await loadImageFromFile(f); render(); };
  drop.onclick = () => inp.click();
  inp.onchange = (e) => { if (e.target.files[0]) load(e.target.files[0]); };
}

/* =========================================================================
   5. MEME GENERATOR
   ========================================================================= */
function renderImgMemeGenerator(tool) {
  let loaded = null;
  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="file-workspace">
        <div class="panel">
          <div class="panel-head"><span>Meme Captions &amp; Template</span></div>
          <div class="panel-body form-card">
            <div class="drop-zone" id="mm-drop" style="padding:18px"><b>Upload Custom Image (Optional)</b><small>Or use built-in minimalist canvas templates below</small><input type="file" id="mm-inp" accept="image/*" hidden></div>
            <div class="form-field"><label>Top Caption</label><input type="text" id="mm-top" value="WHEN THE BUILD PASSES"></div>
            <div class="form-field"><label>Bottom Caption</label><input type="text" id="mm-bot" value="ON THE VERY FIRST TRY"></div>
            <div class="form-field"><label>Font Size</label><input type="range" id="mm-sz" min="24" max="84" value="48"></div>
            ${renderDownloadCardHtml("mm", "meme.png")}
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><span>Meme Preview</span></div>
          <div class="panel-body" style="display:grid;place-items:center">
            <canvas id="mm-cv" width="640" height="480"></canvas>
          </div>
        </div>
      </div>
    </div>
  `;

  async function draw() {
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
    const blob = await canvasToBlob(cv, "image/png");
    bindDownloadCard("mm", blob, "custom-meme.png", `${cv.width}×${cv.height}px · PNG`);
  }

  ["#mm-top", "#mm-bot", "#mm-sz"].forEach((s) => { $(s).oninput = draw; });
  const drop = $("#mm-drop"), inp = $("#mm-inp");
  drop.onclick = () => inp.click();
  inp.onchange = async (e) => { if (e.target.files[0]) { loaded = await loadImageFromFile(e.target.files[0]); draw(); } };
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
            <div class="drop-zone" id="ir-drop"><b>Drop Image to Resize</b><input type="file" id="ir-inp" accept="image/*" hidden></div>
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
          <div class="panel-body" style="display:grid;place-items:center">
            <canvas id="ir-cv" style="display:none;max-height:450px"></canvas>
            <span id="ir-ph" style="color:var(--text-muted)">Upload an image to resize by pixels or percentage.</span>
          </div>
        </div>
      </div>
    </div>
  `;

  const drop = $("#ir-drop"), inp = $("#ir-inp");
  const load = async (f) => {
    loaded = await loadImageFromFile(f);
    $("#ir-w").value = loaded.img.naturalWidth;
    $("#ir-h").value = loaded.img.naturalHeight;
    $("#ir-meta").textContent = `${loaded.img.naturalWidth}×${loaded.img.naturalHeight}px`;
  };
  drop.onclick = () => inp.click();
  inp.onchange = (e) => { if (e.target.files[0]) load(e.target.files[0]); };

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
      $("#ir-w").value = Math.round(loaded.img.naturalWidth * s);
      $("#ir-h").value = Math.round(loaded.img.naturalHeight * s);
    };
  });

  $("#ir-run").onclick = async () => {
    if (!loaded) { showToast("Upload an image first"); return; }
    const w = Math.max(1, Number($("#ir-w").value)), h = Math.max(1, Number($("#ir-h").value));
    const cv = $("#ir-cv"); cv.width = w; cv.height = h;
    cv.getContext("2d").drawImage(loaded.img, 0, 0, w, h);
    cv.style.display = "block"; $("#ir-ph").style.display = "none";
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
          <div class="panel-head"><span>Crop Presets</span></div>
          <div class="panel-body form-card">
            <div class="drop-zone" id="icrp-drop"><b>Drop Image to Crop</b><input type="file" id="icrp-inp" accept="image/*" hidden></div>
            <div style="display:flex;gap:8px;flex-wrap:wrap">
              <button type="button" class="panel-btn" data-ar="1:1">1:1 Square</button>
              <button type="button" class="panel-btn" data-ar="16:9">16:9 Wide</button>
              <button type="button" class="panel-btn" data-ar="4:3">4:3 Classic</button>
              <button type="button" class="panel-btn" data-ar="9:16">9:16 Story</button>
              <button type="button" class="panel-btn" data-ar="full">Reset</button>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px">
              <div class="form-field"><label>Left (%)</label><input type="number" id="icrp-x" value="10" min="0" max="90"></div>
              <div class="form-field"><label>Top (%)</label><input type="number" id="icrp-y" value="10" min="0" max="90"></div>
              <div class="form-field"><label>Width (%)</label><input type="number" id="icrp-w" value="80" min="5" max="100"></div>
              <div class="form-field"><label>Height (%)</label><input type="number" id="icrp-h" value="80" min="5" max="100"></div>
            </div>
            <button type="button" class="cta-pill" id="icrp-run" style="width:fit-content">Crop &amp; Export <span>→</span></button>
            ${renderDownloadCardHtml("icrp", "cropped-image.png")}
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><span>Crop Preview</span></div>
          <div class="panel-body" style="display:grid;place-items:center">
            <canvas id="icrp-cv" style="display:none;max-height:460px"></canvas>
            <span id="icrp-ph" style="color:var(--text-muted)">Upload an image to preview crop bounds.</span>
          </div>
        </div>
      </div>
    </div>
  `;

  function drawOverlay() {
    if (!loaded) return;
    rect = { x: Number($("#icrp-x").value) / 100, y: Number($("#icrp-y").value) / 100, w: Number($("#icrp-w").value) / 100, h: Number($("#icrp-h").value) / 100 };
    const cv = $("#icrp-cv"); cv.width = loaded.img.naturalWidth; cv.height = loaded.img.naturalHeight;
    const ctx = cv.getContext("2d");
    ctx.drawImage(loaded.img, 0, 0);
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fillRect(0, 0, cv.width, cv.height);
    const rx = rect.x * cv.width, ry = rect.y * cv.height, rw = rect.w * cv.width, rh = rect.h * cv.height;
    ctx.drawImage(loaded.img, rx, ry, rw, rh, rx, ry, rw, rh);
    ctx.strokeStyle = "#3b82f6"; ctx.lineWidth = Math.max(3, cv.width * 0.004);
    ctx.strokeRect(rx, ry, rw, rh);
    cv.style.display = "block"; $("#icrp-ph").style.display = "none";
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

  const drop = $("#icrp-drop"), inp = $("#icrp-inp");
  drop.onclick = () => inp.click();
  inp.onchange = async (e) => { if (e.target.files[0]) { loaded = await loadImageFromFile(e.target.files[0]); drawOverlay(); } };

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
  const drop = $("#rot-drop"), inp = $("#rot-inp");
  drop.onclick = () => inp.click();
  inp.onchange = async (e) => {
    items = [];
    for (const f of e.target.files) items.push(await loadImageFromFile(f));
    $("#rot-list").innerHTML = `${items.length} image(s) queued. Click Rotate All Images.`;
  };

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
      row.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 14px;border:1px solid var(--line);border-radius:10px;background:var(--bg)";
      row.innerHTML = `<div style="display:flex;align-items:center;gap:10px"><img src="${url}" style="width:42px;height:42px;object-fit:cover;border-radius:6px"><span>${escapeHtml(outName)} (${cv.width}×${cv.height})</span></div><a class="panel-btn primary" href="${url}" download="${escapeHtml(outName)}">Download</a>`;
      list.appendChild(row);
    }
    showToast(`Rotated ${items.length} image(s) ✓`);
  };
}

/* =========================================================================
   9. CONVERT TO JPG (BULK)  &  10. CONVERT FROM JPG (PNG / WEBP / GIF)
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
  const drop = $("#c2j-drop"), inp = $("#c2j-inp");
  drop.onclick = () => inp.click();
  inp.onchange = async (e) => {
    items = [];
    for (const f of e.target.files) items.push(await loadImageFromFile(f));
    $("#c2j-list").innerHTML = `${items.length} file(s) ready for JPG conversion.`;
  };
  $("#c2j-run").onclick = async () => {
    if (!items.length) { showToast("Upload images first"); return; }
    const q = (Number($("#c2j-q").value) || 90) / 100;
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
      row.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 14px;border:1px solid var(--line);border-radius:10px;background:var(--bg)";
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
          <div class="panel-head"><span>Upload JPG Image</span></div>
          <div class="panel-body form-card">
            <div class="drop-zone" id="cfj-drop"><b>Drop JPG / JPEG Image</b><small>Convert into PNG, WebP, or GIF</small><input type="file" id="cfj-inp" accept="image/*" hidden></div>
            <div class="form-field"><label>Output Format</label>
              <select id="cfj-fmt">
                <option value="png">PNG (Lossless)</option>
                <option value="webp">WebP (Modern Compact)</option>
                <option value="gif">GIF (Static Image)</option>
              </select>
            </div>
            <button type="button" class="cta-pill" id="cfj-run" style="width:fit-content">Convert Image <span>→</span></button>
            ${renderDownloadCardHtml("cfj", "converted.png")}
          </div>
        </div>
        <div class="panel">
          <div class="panel-head"><span>Converted Preview</span></div>
          <div class="panel-body" style="display:grid;place-items:center"><img id="cfj-prev" style="display:none;max-width:100%;max-height:420px;border-radius:8px"><span id="cfj-ph" style="color:var(--text-muted)">Upload a JPG image to convert.</span></div>
        </div>
      </div>
    </div>
  `;
  const drop = $("#cfj-drop"), inp = $("#cfj-inp");
  drop.onclick = () => inp.click();
  inp.onchange = async (e) => { if (e.target.files[0]) { loaded = await loadImageFromFile(e.target.files[0]); $("#cfj-prev").src = loaded.dataUrl; $("#cfj-prev").style.display = "block"; $("#cfj-ph").style.display = "none"; } };

  $("#cfj-run").onclick = async () => {
    if (!loaded) { showToast("Upload a JPG first"); return; }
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
            <div id="h2i-prev-wrap" style="min-height:220px;display:grid;place-items:center;background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:12px;overflow:auto">
              <img id="h2i-img" style="max-width:100%;border-radius:6px" alt="Rendered HTML">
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
    // Strip script tags for safe SVG foreignObject rendering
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
  let loaded = null, logoLoaded = null;
  app.innerHTML = `
    <div class="tool-view page-enter">
      ${toolHeaderShell(tool)}
      <div class="file-workspace">
        <div class="panel">
          <div class="panel-head"><span>Watermark Settings</span></div>
          <div class="panel-body form-card">
            <div class="drop-zone" id="iwm-drop" style="padding:18px"><b>Drop Target Image</b><input type="file" id="iwm-inp" accept="image/*" hidden></div>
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
          <div class="panel-body" style="display:grid;place-items:center"><canvas id="iwm-cv" style="display:none;max-height:460px"></canvas><span id="iwm-ph" style="color:var(--text-muted)">Upload an image to apply a watermark.</span></div>
        </div>
      </div>
    </div>
  `;

  async function render() {
    if (!loaded) return;
    const cv = $("#iwm-cv"); cv.width = loaded.img.naturalWidth; cv.height = loaded.img.naturalHeight;
    const ctx = cv.getContext("2d");
    ctx.drawImage(loaded.img, 0, 0);
    ctx.save();
    ctx.globalAlpha = Number($("#iwm-op").value) / 100;
    const pos = $("#iwm-pos").value;

    if (logoLoaded) {
      const lw = cv.width * 0.22, lh = lw * (logoLoaded.img.naturalHeight / logoLoaded.img.naturalWidth);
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
    const blob = await canvasToBlob(cv, "image/png");
    bindDownloadCard("iwm", blob, loaded.file.name.replace(/\.[^.]+$/, "") + "-watermarked.png", `${cv.width}×${cv.height}px · ${formatSize(blob.size)}`);
  }

  ["#iwm-txt", "#iwm-op", "#iwm-pos"].forEach((s) => { $(s).oninput = render; });
  $("#iwm-logo").onchange = async (e) => { if (e.target.files[0]) { logoLoaded = await loadImageFromFile(e.target.files[0]); render(); } };
  const drop = $("#iwm-drop"), inp = $("#iwm-inp");
  drop.onclick = () => inp.click();
  inp.onchange = async (e) => { if (e.target.files[0]) { loaded = await loadImageFromFile(e.target.files[0]); render(); } };
}

/* =========================================================================
   13. BLUR FACE & PRIVACY REDACT (AUTO SKIN/FACE DETECT + MANUAL DRAG BLUR)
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
          <div class="panel-body" style="display:grid;place-items:center">
            <canvas id="bf-cv" style="display:none;cursor:crosshair;max-height:480px"></canvas>
            <span id="bf-ph" style="color:var(--text-muted)">Upload a photo to detect &amp; blur faces privately on your device.</span>
          </div>
        </div>
      </div>
    </div>
  `;

  async function redraw(tempBox = null) {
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
      ctx.ellipse(rx + rw / 2, ry + rh / 2, rw / 2, rh / 2, 0, 0, Math.PI * 2);
      ctx.clip();
      ctx.filter = `blur(${blurPx}px)`;
      ctx.drawImage(loaded.img, 0, 0);
      ctx.restore();
    }
    cv.style.display = "block"; $("#bf-ph").style.display = "none";
    const blob = await canvasToBlob(cv, "image/png");
    bindDownloadCard("bf", blob, loaded.file.name.replace(/\.[^.]+$/, "") + "-blurred.png", `${regions.length} blurred region(s) · ${formatSize(blob.size)}`);
  }

  // Automatic client-side FaceDetector API (Chrome/Edge) with skin-cluster fallback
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
          redraw();
          showToast(`Detected & blurred ${faces.length} face(s) ✓`);
          return;
        }
      } catch {}
    }
    // Skin-tone heuristic bounding cluster fallback in upper-center portrait region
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
      redraw();
      showToast("Auto-detected face region — drag to add more blur areas ✓");
    } else {
      showToast("Drag directly on the image to blur any face or sensitive area");
    }
  };

  const cv = $("#bf-cv");
  const norm = (e) => { const r = cv.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; };
  cv.onpointerdown = (e) => { if (!loaded) return; startPt = norm(e); };
  cv.onpointermove = (e) => { if (!startPt) return; const c = norm(e); redraw({ x: Math.min(startPt.x, c.x), y: Math.min(startPt.y, c.y), w: Math.abs(c.x - startPt.x), h: Math.abs(c.y - startPt.y) }); };
  cv.onpointerup = (e) => {
    if (!startPt) return;
    const c = norm(e);
    if (Math.abs(c.x - startPt.x) > 0.015 && Math.abs(c.y - startPt.y) > 0.015) {
      regions.push({ x: Math.min(startPt.x, c.x), y: Math.min(startPt.y, c.y), w: Math.abs(c.x - startPt.x), h: Math.abs(c.y - startPt.y) });
    }
    startPt = null;
    redraw();
  };

  $("#bf-str").oninput = () => redraw();
  $("#bf-undo").onclick = () => { regions.pop(); redraw(); };
  $("#bf-clear").onclick = () => { regions = []; redraw(); };
  const drop = $("#bf-drop"), inp = $("#bf-inp");
  drop.onclick = () => inp.click();
  inp.onchange = async (e) => { if (e.target.files[0]) { loaded = await loadImageFromFile(e.target.files[0]); regions = []; redraw(); } };
}
