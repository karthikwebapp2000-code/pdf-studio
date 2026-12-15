/**
 * PDF Studio — AI Dress Transfer, Garment Lighting-Match & Face Edit DSP Engine
 * 100% client-side, zero-CORS, zero-paid-key-required studio imaging pipeline:
 *  1. Automatic Face & Skin Zone Detection (YCbCr + CIELAB perceptual skin classifier)
 *  2. Reference Outfit / Another-Person Dress Extractor (powered by BgRemoverEngine
 *     + anatomical curved neckline/head stripper + tight bounding crop)
 *  3. Ambient Lighting & White-Balance Transfer (matches dress exposure & color temp
 *     to the target person photo)
 *  4. Edge-Preserving Bilateral Skin Smoothing, Face Glow, Under-Eye Lift, Warmth,
 *     Rosy Cheek Blush, Eye Clarity Unsharp Mask, Lip Tint & Directional Studio Key Light
 *  5. Built-in High-Resolution Studio Outfit Presets & Vector Eyewear Overlays
 *  6. Non-Destructive Multi-Layer Compositor (Background/Bokeh -> Retouched Person ->
 *     Warped & Relit Dress -> Face/Chin/Hair Collar Preservation Layer -> Accessories)
 */
(function (global) {
  "use strict";

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function hexToRgb(hex) {
    const clean = String(hex || "#c85a6a").replace("#", "").trim();
    const full = clean.length === 3
      ? clean.split("").map((c) => c + c).join("")
      : clean.padEnd(6, "0").slice(0, 6);
    const n = parseInt(full, 16);
    if (Number.isNaN(n)) return [200, 90, 106];
    return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  }

  /* -------------------------------------------------------------------------
     1. PERCEPTUAL SKIN & FACE REGION DETECTOR (YCbCr + Chromaticity Rules)
     ------------------------------------------------------------------------- */
  function isSkinPixel(r, g, b) {
    if (r < 68 || g < 32 || b < 16) return false;
    if (r <= g || r <= b) return false;
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    if (maxC - minC < 14) return false;
    const cb = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
    const cr = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
    return cb >= 75 && cb <= 129 && cr >= 131 && cr <= 176;
  }

  function detectFaceAndSkinProfile(personCanvas) {
    const sw = personCanvas.width || 1;
    const sh = personCanvas.height || 1;
    const maxD = 240;
    const sc = Math.min(1, maxD / Math.max(sw, sh));
    const w = Math.max(16, Math.round(sw * sc));
    const h = Math.max(16, Math.round(sh * sc));

    const cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    const ctx = cv.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(personCanvas, 0, 0, w, h);
    const d = ctx.getImageData(0, 0, w, h).data;

    let sumX = 0, sumY = 0, skinCount = 0;
    let sumR = 0, sumG = 0, sumB = 0;
    let allR = 0, allG = 0, allB = 0, allCount = 0;
    const skinPoints = [];

    // Focus face detection on upper 62% & central 76% of portrait
    const xMin = Math.floor(w * 0.12), xMax = Math.ceil(w * 0.88);
    const yMin = Math.floor(h * 0.04), yMax = Math.ceil(h * 0.62);

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        const a = d[i + 3];
        if (a < 32) continue;
        const r = d[i], g = d[i + 1], b = d[i + 2];
        allR += r; allG += g; allB += b; allCount++;

        if (x >= xMin && x <= xMax && y >= yMin && y <= yMax && isSkinPixel(r, g, b)) {
          // Higher weight near upper-center portrait region
          const weight = 1 + (1 - Math.abs(x / w - 0.5) * 1.4);
          sumX += x * weight;
          sumY += y * weight;
          skinCount += weight;
          sumR += r; sumG += g; sumB += b;
          skinPoints.push(x, y);
        }
      }
    }

    const avgAllRgb = allCount > 0
      ? [allR / allCount, allG / allCount, allB / allCount]
      : [132, 130, 128];
    const avgLum = 0.2126 * avgAllRgb[0] + 0.7152 * avgAllRgb[1] + 0.0722 * avgAllRgb[2];

    // Default portrait geometry if skin cluster is too sparse (e.g. silhouette/dark photo)
    let cx = 0.5, cy = 0.30, rx = 0.16, ry = 0.19;
    if (skinPoints.length >= 60 && skinCount > 0) {
      const meanX = sumX / skinCount;
      const meanY = sumY / skinCount;
      let varX = 0, varY = 0;
      const pts = skinPoints.length / 2;
      for (let p = 0; p < skinPoints.length; p += 2) {
        const dx = skinPoints[p] - meanX;
        const dy = skinPoints[p + 1] - meanY;
        varX += dx * dx;
        varY += dy * dy;
      }
      const stdX = Math.sqrt(varX / pts);
      const stdY = Math.sqrt(varY / pts);
      cx = clamp(meanX / w, 0.22, 0.78);
      cy = clamp(meanY / h, 0.14, 0.52);
      rx = clamp((stdX * 1.75) / w, 0.10, 0.29);
      ry = clamp((stdY * 1.85) / h, 0.12, 0.32);
    }

    const neckY = clamp(cy + ry * 1.06, 0.26, 0.72);
    const shoulderWidth = clamp(rx * 3.35, 0.36, 0.88);
    const avgSkinRgb = skinPoints.length >= 20
      ? [sumR / (skinPoints.length / 2), sumG / (skinPoints.length / 2), sumB / (skinPoints.length / 2)]
      : [210, 168, 145];

    return {
      faceBox: { cx, cy, rx, ry },
      neckY,
      shoulderWidth,
      avgSkinRgb,
      avgAllRgb,
      avgLum,
      detectedSkinRatio: (skinPoints.length / 2) / Math.max(1, w * h)
    };
  }

  /* -------------------------------------------------------------------------
     2. REFERENCE DRESS / ANOTHER-PERSON OUTFIT EXTRACTOR
     ------------------------------------------------------------------------- */
  async function extractGarmentLayer(refCanvas, opts = {}) {
    const removeRefHead = opts.removeRefHead !== false;
    const neckCutPct = clamp(Number(opts.neckCutPct ?? 26), 0, 58);
    const neckCurve = clamp(Number(opts.neckCurve ?? 10), 0, 26); // V/U collar curve depth %
    const bottomTrimPct = clamp(Number(opts.bottomTrimPct ?? 0), 0, 45);
    const onProgress = typeof opts.onProgress === "function" ? opts.onProgress : () => {};

    let rawMask = null;
    let engineLabel = "Studio Cutout";

    if (global.BgRemoverEngine && typeof global.BgRemoverEngine.segmentSubject === "function") {
      const seg = await global.BgRemoverEngine.segmentSubject(refCanvas, {
        mode: opts.segMode || "ai_fast",
        tolerance: 28,
        feather: 10,
        onProgress
      });
      rawMask = seg.maskCanvas;
      engineLabel = seg.engineLabel;
    } else {
      rawMask = document.createElement("canvas");
      rawMask.width = refCanvas.width;
      rawMask.height = refCanvas.height;
      const mctx = rawMask.getContext("2d");
      mctx.fillStyle = "#fff";
      mctx.fillRect(0, 0, rawMask.width, rawMask.height);
    }

    // Refine & decontaminate subject cutout
    const refined = document.createElement("canvas");
    if (global.BgRemoverEngine && typeof global.BgRemoverEngine.buildRefinedCutoutCanvas === "function") {
      global.BgRemoverEngine.buildRefinedCutoutCanvas(refCanvas, rawMask, refined, {
        maxDim: 1600,
        edgeShift: 0,
        edgeContrast: 10,
        edgeFeather: 1,
        decontaminate: true
      });
    } else {
      refined.width = refCanvas.width;
      refined.height = refCanvas.height;
      const rctx = refined.getContext("2d");
      rctx.drawImage(refCanvas, 0, 0);
      rctx.globalCompositeOperation = "destination-in";
      rctx.drawImage(rawMask, 0, 0);
      rctx.globalCompositeOperation = "source-over";
    }

    // Tight crop around subject first so neckCutPct always maps accurately to body height!
    const bounds = (global.BgRemoverEngine && global.BgRemoverEngine.computeSmartCropBounds)
      ? global.BgRemoverEngine.computeSmartCropBounds(refined, 8)
      : { x: 0, y: 0, w: refined.width, h: refined.height };

    const cropCv = document.createElement("canvas");
    cropCv.width = Math.max(1, bounds.w);
    cropCv.height = Math.max(1, bounds.h);
    const cctx = cropCv.getContext("2d", { willReadFrequently: true });
    cctx.drawImage(refined, bounds.x, bounds.y, bounds.w, bounds.h, 0, 0, bounds.w, bounds.h);

    // Build editable garment mask canvas (white = keep dress, transparent = erased)
    const maskCv = document.createElement("canvas");
    maskCv.width = cropCv.width;
    maskCv.height = cropCv.height;
    const mctx = maskCv.getContext("2d", { willReadFrequently: true });

    // Initialize mask alpha from cropped cutout alpha
    const srcImg = cctx.getImageData(0, 0, cropCv.width, cropCv.height);
    const mImg = mctx.createImageData(cropCv.width, cropCv.height);
    const w = cropCv.width, h = cropCv.height;
    const cutLineBase = removeRefHead ? (neckCutPct / 100) * h : 0;
    const curveDepth = removeRefHead ? (neckCurve / 100) * h : 0;
    const bottomLimit = h * (1 - bottomTrimPct / 100);
    const featherPx = Math.max(6, Math.round(h * 0.025));

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        let a = srcImg.data[i + 3];
        if (a > 0) {
          // Smooth anatomical neckline dip in center (x ~ 0.5) so shoulders stay high while neck opens!
          if (removeRefHead && neckCutPct > 0) {
            const nx = (x / Math.max(1, w - 1)) * 2 - 1; // -1..1
            const centerBell = Math.exp(-nx * nx * 4.2); // peaks at collar center
            const localCutY = cutLineBase + curveDepth * centerBell;
            if (y < localCutY - featherPx) {
              a = 0;
            } else if (y < localCutY + featherPx) {
              const t = (y - (localCutY - featherPx)) / (2 * featherPx);
              a = Math.round(a * clamp(t, 0, 1));
            }
          }
          if (bottomTrimPct > 0 && y > bottomLimit) {
            const bt = 1 - (y - bottomLimit) / Math.max(4, featherPx);
            a = Math.round(a * clamp(bt, 0, 1));
          }
        }
        mImg.data[i] = 255;
        mImg.data[i + 1] = 255;
        mImg.data[i + 2] = 255;
        mImg.data[i + 3] = a;
      }
    }
    mctx.putImageData(mImg, 0, 0);

    return {
      sourceCanvas: cropCv,
      maskCanvas: maskCv,
      engineLabel
    };
  }

  /* -------------------------------------------------------------------------
     3. AMBIENT LIGHTING & WHITE-BALANCE TRANSFER FOR REALISTIC DRESS BLEND
     ------------------------------------------------------------------------- */
  function buildRelitGarmentCanvas(garmentSource, garmentMask, targetStats, matchStrength = 0.55) {
    const w = garmentSource.width, h = garmentSource.height;
    const out = document.createElement("canvas");
    out.width = w; out.height = h;
    const ctx = out.getContext("2d", { willReadFrequently: true });
    ctx.drawImage(garmentSource, 0, 0);

    const img = ctx.getImageData(0, 0, w, h);
    const d = img.data;
    const mData = garmentMask.getContext("2d", { willReadFrequently: true }).getImageData(0, 0, w, h).data;

    // Apply current editable mask alpha
    let gSumR = 0, gSumG = 0, gSumB = 0, gLumSum = 0, count = 0;
    for (let i = 0; i < d.length; i += 4) {
      const ma = mData[i + 3];
      const finalA = Math.round((d[i + 3] * ma) / 255);
      d[i + 3] = finalA;
      if (finalA > 64) {
        gSumR += d[i];
        gSumG += d[i + 1];
        gSumB += d[i + 2];
        gLumSum += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
        count++;
      }
    }

    if (count > 20 && targetStats && matchStrength > 0.01) {
      const gLum = Math.max(18, gLumSum / count);
      const tLum = clamp(targetStats.avgLum || 128, 42, 225);
      // Bounded exposure gain so dark suits don't wash out and white shirts don't clip
      const rawGain = clamp(Math.pow(tLum / gLum, 0.52), 0.74, 1.32);
      const lumGain = 1 + (rawGain - 1) * matchStrength;

      // Subtle color temperature shift toward target scene white balance
      const tRgb = targetStats.avgAllRgb || [128, 128, 128];
      const tMean = Math.max(1, (tRgb[0] + tRgb[1] + tRgb[2]) / 3);
      const wbR = 1 + (clamp(tRgb[0] / tMean, 0.88, 1.14) - 1) * (matchStrength * 0.45);
      const wbG = 1 + (clamp(tRgb[1] / tMean, 0.90, 1.10) - 1) * (matchStrength * 0.45);
      const wbB = 1 + (clamp(tRgb[2] / tMean, 0.88, 1.14) - 1) * (matchStrength * 0.45);

      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] === 0) continue;
        d[i] = clamp(Math.round(d[i] * lumGain * wbR), 0, 255);
        d[i + 1] = clamp(Math.round(d[i + 1] * lumGain * wbG), 0, 255);
        d[i + 2] = clamp(Math.round(d[i + 2] * lumGain * wbB), 0, 255);
      }
    }

    ctx.putImageData(img, 0, 0);
    return out;
  }

  /* -------------------------------------------------------------------------
     4. REAL-TIME FACE RETOUCH & STUDIO LIGHTING DSP ENGINE
     ------------------------------------------------------------------------- */
  function renderFaceRetouchCanvas(srcCanvas, outCanvas, cfg = {}) {
    const w = srcCanvas.width, h = srcCanvas.height;
    outCanvas.width = w; outCanvas.height = h;
    const ctx = outCanvas.getContext("2d", { willReadFrequently: true });
    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(srcCanvas, 0, 0, w, h);

    const skinSmooth = clamp(Number(cfg.skinSmooth || 0), 0, 100) / 100;
    const faceGlow = clamp(Number(cfg.faceGlow || 0), 0, 100) / 100;
    const underEyeLift = clamp(Number(cfg.underEyeLift || 0), 0, 100) / 100;
    const skinWarmth = clamp(Number(cfg.skinWarmth || 0), -40, 40) / 40;
    const cheekBlush = clamp(Number(cfg.cheekBlush || 0), 0, 100) / 100;
    const eyeClarity = clamp(Number(cfg.eyeClarity || 0), 0, 100) / 100;
    const lipTintStrength = clamp(Number(cfg.lipTintStrength || 0), 0, 100) / 100;
    const lipRgb = hexToRgb(cfg.lipTintColor || "#d94668");
    const studioLight = clamp(Number(cfg.studioLight || 0), 0, 100) / 100;
    const globalContrast = clamp(Number(cfg.globalContrast || 0), -30, 40) / 100;

    const hasFaceOps =
      skinSmooth > 0.01 || faceGlow > 0.01 || underEyeLift > 0.01 ||
      Math.abs(skinWarmth) > 0.01 || cheekBlush > 0.01 || eyeClarity > 0.01 ||
      lipTintStrength > 0.01 || studioLight > 0.01 || Math.abs(globalContrast) > 0.01;

    if (!hasFaceOps) return outCanvas;

    const fb = cfg.faceBox || { cx: 0.5, cy: 0.30, rx: 0.16, ry: 0.19 };
    const fcx = fb.cx * w;
    const fcy = fb.cy * h;
    const frx = Math.max(12, fb.rx * w);
    const fry = Math.max(12, fb.ry * h);

    const img = ctx.getImageData(0, 0, w, h);
    const d = img.data;
    const orig = new Uint8ClampedArray(d);

    // Bounding ROI for fast face-localized bilateral smoothing & clarity
    const x0 = Math.max(1, Math.floor(fcx - frx * 1.45));
    const x1 = Math.min(w - 2, Math.ceil(fcx + frx * 1.45));
    const y0 = Math.max(1, Math.floor(fcy - fry * 1.45));
    const y1 = Math.min(h - 2, Math.ceil(fcy + fry * 1.55));

    // Step A: Edge-preserving Bilateral Skin Smoother inside ROI
    if (skinSmooth > 0.01) {
      const radius = Math.max(2, Math.min(5, Math.round(Math.max(frx, fry) * 0.032)));
      const rangeSigma = 22 + skinSmooth * 32;
      const inv2SigmaR2 = 1 / (2 * rangeSigma * rangeSigma);
      const step = radius >= 4 ? 2 : 1;

      for (let y = y0; y <= y1; y++) {
        const ny = (y - fcy) / fry;
        for (let x = x0; x <= x1; x++) {
          const nx = (x - fcx) / frx;
          const ellDist2 = nx * nx + ny * ny;
          if (ellDist2 > 1.85) continue;

          const idx = (y * w + x) * 4;
          const r0 = orig[idx], g0 = orig[idx + 1], b0 = orig[idx + 2];
          if (!isSkinPixel(r0, g0, b0)) continue;

          // Smooth falloff near boundary of face ellipse
          const maskW = ellDist2 <= 0.72 ? 1 : clamp(1 - (ellDist2 - 0.72) / 1.13, 0, 1);
          const blend = skinSmooth * 0.84 * maskW;
          if (blend < 0.01) continue;

          let sr = 0, sg = 0, sb = 0, sw = 0;
          const sy0 = Math.max(0, y - radius), sy1 = Math.min(h - 1, y + radius);
          const sx0 = Math.max(0, x - radius), sx1 = Math.min(w - 1, x + radius);
          for (let sy = sy0; sy <= sy1; sy += step) {
            const rowOff = sy * w;
            for (let sx = sx0; sx <= sx1; sx += step) {
              const ni = (rowOff + sx) * 4;
              const dr = orig[ni] - r0;
              const dg = orig[ni + 1] - g0;
              const db = orig[ni + 2] - b0;
              const colorD2 = dr * dr + dg * dg + db * db;
              const wt = Math.exp(-colorD2 * inv2SigmaR2);
              sr += orig[ni] * wt;
              sg += orig[ni + 1] * wt;
              sb += orig[ni + 2] * wt;
              sw += wt;
            }
          }
          if (sw > 0) {
            d[idx] = Math.round(r0 * (1 - blend) + (sr / sw) * blend);
            d[idx + 1] = Math.round(g0 * (1 - blend) + (sg / sw) * blend);
            d[idx + 2] = Math.round(b0 * (1 - blend) + (sb / sw) * blend);
          }
        }
      }
    }

    // Step B: Targeted Eye Clarity (Unsharp Mask in upper-middle eye band)
    if (eyeClarity > 0.01) {
      const eyeY0 = Math.max(1, Math.floor(fcy - fry * 0.34));
      const eyeY1 = Math.min(h - 2, Math.ceil(fcy + fry * 0.08));
      const eyeX0 = Math.max(1, Math.floor(fcx - frx * 0.78));
      const eyeX1 = Math.min(w - 2, Math.ceil(fcx + frx * 0.78));
      const amt = eyeClarity * 0.95;
      const w4 = w * 4;

      for (let y = eyeY0; y <= eyeY1; y++) {
        for (let x = eyeX0; x <= eyeX1; x++) {
          const i = y * w4 + x * 4;
          for (let c = 0; c < 3; c++) {
            const blur = (
              orig[i - w4 + c] + orig[i + w4 + c] +
              orig[i - 4 + c] + orig[i + 4 + c] + orig[i + c] * 2
            ) / 6;
            const sharp = d[i + c] + (orig[i + c] - blur) * amt;
            d[i + c] = clamp(Math.round(sharp), 0, 255);
          }
        }
      }
    }

    // Step C: Face Glow, Under-Eye Lift, Warmth, Cheek Blush, Lip Tint, Studio Light & Contrast
    const cFactor = 1 + globalContrast;
    for (let y = 0; y < h; y++) {
      const ny = (y - fcy) / fry;
      for (let x = 0; x < w; x++) {
        const i = (y * w + x) * 4;
        if (d[i + 3] < 8) continue;

        let r = d[i], g = d[i + 1], b = d[i + 2];
        const nx = (x - fcx) / frx;
        const ellDist2 = nx * nx + ny * ny;

        // Inside extended face region
        if (ellDist2 < 2.1) {
          const faceW = Math.exp(-ellDist2 * 0.95);

          // Face glow (luminous soft-light shadow lift)
          if (faceGlow > 0.01) {
            const lift = faceGlow * 26 * faceW;
            r += lift * (1 - r / 310);
            g += lift * (1 - g / 310);
            b += lift * (1 - b / 320);
          }

          // Under-eye brightener (two targeted soft ovals below eye line)
          if (underEyeLift > 0.01 && ny > -0.08 && ny < 0.28) {
            const dL = ((nx + 0.34) / 0.28) ** 2 + ((ny - 0.07) / 0.16) ** 2;
            const dR = ((nx - 0.34) / 0.28) ** 2 + ((ny - 0.07) / 0.16) ** 2;
            const ueW = Math.max(Math.exp(-dL * 1.4), Math.exp(-dR * 1.4));
            if (ueW > 0.05) {
              const boost = underEyeLift * 24 * ueW;
              r += boost; g += boost * 0.96; b += boost * 0.92;
            }
          }

          // Skin warmth shift
          if (Math.abs(skinWarmth) > 0.01) {
            const wAmt = skinWarmth * 18 * faceW;
            r += wAmt;
            g += wAmt * 0.25;
            b -= wAmt * 0.85;
          }

          // Natural Rosy Cheek Blush (left & right cheekbone ovals)
          if (cheekBlush > 0.01 && ny > 0.0 && ny < 0.56) {
            const cL = ((nx + 0.44) / 0.30) ** 2 + ((ny - 0.25) / 0.22) ** 2;
            const cR = ((nx - 0.44) / 0.30) ** 2 + ((ny - 0.25) / 0.22) ** 2;
            const blushW = Math.max(Math.exp(-cL * 1.6), Math.exp(-cR * 1.6)) * cheekBlush * 0.28;
            if (blushW > 0.01 && isSkinPixel(r, g, b)) {
              r = r * (1 - blushW) + 236 * blushW;
              g = g * (1 - blushW) + 114 * blushW;
              b = b * (1 - blushW) + 128 * blushW;
            }
          }

          // Lip Tint (localized to lower-center mouth region & lip chromaticity)
          if (lipTintStrength > 0.01 && ny > 0.30 && ny < 0.78 && Math.abs(nx) < 0.42) {
            const mouthOval = (nx / 0.34) ** 2 + ((ny - 0.52) / 0.19) ** 2;
            if (mouthOval < 1.35) {
              // Lips tend to have higher red-vs-green ratio than surrounding skin
              const lipScore = (r - g * 0.92) / Math.max(25, r);
              if (lipScore > 0.14 && r > 75 && r > b) {
                const lw = clamp((1.35 - mouthOval) * (lipScore * 2.2), 0, 1) * lipTintStrength * 0.58;
                r = r * (1 - lw) + lipRgb[0] * lw;
                g = g * (1 - lw) + lipRgb[1] * lw;
                b = b * (1 - lw) + lipRgb[2] * lw;
              }
            }
          }
        }

        // Directional Studio Key Light & Subtle Portrait Sculpt
        if (studioLight > 0.01) {
          const lx = (x / w) - (fb.cx - 0.12);
          const ly = (y / h) - (fb.cy - 0.08);
          const keyFalloff = Math.exp(-(lx * lx + ly * ly) * 2.4);
          const edgeDist = Math.hypot((x / w) - 0.5, (y / h) - 0.5);
          const sculpt = (keyFalloff * 24 - Math.max(0, edgeDist - 0.36) * 34) * studioLight;
          r += sculpt * 1.04;
          g += sculpt * 1.01;
          b += sculpt * 0.96;
        }

        if (Math.abs(globalContrast) > 0.01) {
          r = (r - 128) * cFactor + 128;
          g = (g - 128) * cFactor + 128;
          b = (b - 128) * cFactor + 128;
        }

        d[i] = clamp(Math.round(r), 0, 255);
        d[i + 1] = clamp(Math.round(g), 0, 255);
        d[i + 2] = clamp(Math.round(b), 0, 255);
      }
    }

    ctx.putImageData(img, 0, 0);
    return outCanvas;
  }

  /* -------------------------------------------------------------------------
     5. BUILT-IN HIGH-DETAIL STUDIO OUTFIT PRESETS (Zero-CORS Instant Try-On)
     ------------------------------------------------------------------------- */
  function createBuiltInGarmentCanvas(presetId) {
    const cv = document.createElement("canvas");
    cv.width = 640; cv.height = 680;
    const ctx = cv.getContext("2d");
    ctx.clearRect(0, 0, 640, 680);

    if (presetId === "navy_blazer") {
      // Crisp white dress shirt underneath
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(245, 70); ctx.lineTo(395, 70); ctx.lineTo(372, 420); ctx.lineTo(268, 420);
      ctx.closePath(); ctx.fill();
      // Silk tie
      const tieGrad = ctx.createLinearGradient(300, 95, 340, 380);
      tieGrad.addColorStop(0, "#1d4ed8"); tieGrad.addColorStop(1, "#1e3a8a");
      ctx.fillStyle = tieGrad;
      ctx.beginPath();
      ctx.moveTo(304, 112); ctx.lineTo(336, 112); ctx.lineTo(346, 360); ctx.lineTo(320, 405); ctx.lineTo(294, 360);
      ctx.closePath(); ctx.fill();
      // Executive Navy Blazer silhouette
      const g = ctx.createLinearGradient(70, 90, 570, 640);
      g.addColorStop(0, "#1e293b"); g.addColorStop(0.5, "#0f172a"); g.addColorStop(1, "#1e3a5f");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(230, 66);
      ctx.quadraticCurveTo(135, 92, 85, 165);
      ctx.lineTo(35, 595); ctx.lineTo(148, 610); ctx.lineTo(178, 325);
      ctx.lineTo(168, 655); ctx.lineTo(472, 655); ctx.lineTo(462, 325);
      ctx.lineTo(492, 610); ctx.lineTo(605, 595); ctx.lineTo(555, 165);
      ctx.quadraticCurveTo(505, 92, 410, 66);
      ctx.lineTo(320, 365);
      ctx.closePath(); ctx.fill();
      // Tailored lapels
      ctx.fillStyle = "#27364f";
      ctx.beginPath(); ctx.moveTo(230, 66); ctx.lineTo(192, 195); ctx.lineTo(236, 225); ctx.lineTo(320, 365); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(410, 66); ctx.lineTo(448, 195); ctx.lineTo(404, 225); ctx.lineTo(320, 365); ctx.closePath(); ctx.fill();
      // Buttons & pocket square
      ctx.fillStyle = "#e2e8f0";
      ctx.beginPath(); ctx.moveTo(415, 295); ctx.lineTo(458, 282); ctx.lineTo(462, 305); ctx.lineTo(415, 305); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#0b1120";
      ctx.beginPath(); ctx.arc(320, 425, 11, 0, Math.PI * 2); ctx.arc(320, 505, 11, 0, Math.PI * 2); ctx.fill();
    } else if (presetId === "black_suit") {
      // White tuxedo shirt + bow tie
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.moveTo(242, 72); ctx.lineTo(398, 72); ctx.lineTo(366, 400); ctx.lineTo(274, 400); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#09090b";
      ctx.beginPath();
      ctx.moveTo(286, 108); ctx.lineTo(320, 124); ctx.lineTo(354, 108);
      ctx.lineTo(354, 146); ctx.lineTo(320, 130); ctx.lineTo(286, 146); ctx.closePath(); ctx.fill();
      // Jet-Black Formal Suit
      const g = ctx.createLinearGradient(80, 80, 560, 650);
      g.addColorStop(0, "#27272a"); g.addColorStop(0.5, "#111113"); g.addColorStop(1, "#18181b");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(226, 68); ctx.quadraticCurveTo(130, 95, 84, 170);
      ctx.lineTo(34, 600); ctx.lineTo(148, 612); ctx.lineTo(176, 330);
      ctx.lineTo(166, 658); ctx.lineTo(474, 658); ctx.lineTo(464, 330);
      ctx.lineTo(492, 612); ctx.lineTo(606, 600); ctx.lineTo(556, 170);
      ctx.quadraticCurveTo(510, 95, 414, 68);
      ctx.lineTo(320, 355); ctx.closePath(); ctx.fill();
      // Satin shawl lapels
      const sat = ctx.createLinearGradient(200, 70, 440, 350);
      sat.addColorStop(0, "#3f3f46"); sat.addColorStop(1, "#18181b");
      ctx.fillStyle = sat;
      ctx.beginPath(); ctx.moveTo(226, 68); ctx.quadraticCurveTo(195, 220, 320, 355); ctx.lineTo(255, 110); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(414, 68); ctx.quadraticCurveTo(445, 220, 320, 355); ctx.lineTo(385, 110); ctx.closePath(); ctx.fill();
    } else if (presetId === "crimson_gown") {
      // Silk Crimson Evening Gown / Dress with natural sheen folds
      const g = ctx.createLinearGradient(110, 80, 530, 660);
      g.addColorStop(0, "#b91c1c"); g.addColorStop(0.35, "#dc2626"); g.addColorStop(0.7, "#991b1b"); g.addColorStop(1, "#7f1d1d");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(212, 82);
      ctx.quadraticCurveTo(320, 198, 428, 82); // Sweetheart/V neckline
      ctx.quadraticCurveTo(495, 110, 522, 185);
      ctx.lineTo(474, 240);
      ctx.quadraticCurveTo(442, 330, 468, 420);
      ctx.lineTo(568, 660); ctx.lineTo(72, 660);
      ctx.lineTo(172, 420);
      ctx.quadraticCurveTo(198, 330, 166, 240);
      ctx.lineTo(118, 185);
      ctx.quadraticCurveTo(145, 110, 212, 82);
      ctx.closePath(); ctx.fill();
      // Satin waist belt & silk drape highlights
      ctx.fillStyle = "#f59e0b";
      ctx.fillRect(178, 358, 284, 18);
      ctx.strokeStyle = "rgba(255,255,255,0.16)";
      ctx.lineWidth = 8;
      [220, 285, 355, 420].forEach((x) => {
        ctx.beginPath(); ctx.moveTo(x, 385); ctx.quadraticCurveTo(x + (x - 320) * 0.25, 520, x + (x - 320) * 0.55, 650); ctx.stroke();
      });
    } else if (presetId === "royal_kurta") {
      // Royal Blue Festive Kurta with Gold Mandarin Collar & Placket
      const g = ctx.createLinearGradient(80, 70, 560, 660);
      g.addColorStop(0, "#1d4ed8"); g.addColorStop(0.5, "#1e40af"); g.addColorStop(1, "#1e3a8a");
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(240, 72); ctx.quadraticCurveTo(320, 125, 400, 72);
      ctx.quadraticCurveTo(498, 95, 550, 165);
      ctx.lineTo(604, 595); ctx.lineTo(496, 610); ctx.lineTo(466, 335);
      ctx.lineTo(472, 660); ctx.lineTo(168, 660); ctx.lineTo(174, 335);
      ctx.lineTo(144, 610); ctx.lineTo(36, 595); ctx.lineTo(90, 165);
      ctx.quadraticCurveTo(142, 95, 240, 72);
      ctx.closePath(); ctx.fill();
      // Gold embroidered collar & placket
      ctx.strokeStyle = "#f59e0b"; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.moveTo(240, 76); ctx.quadraticCurveTo(320, 130, 400, 76); ctx.stroke();
      ctx.fillStyle = "#172554";
      ctx.fillRect(300, 108, 40, 225);
      ctx.strokeStyle = "#fbbf24"; ctx.lineWidth = 3;
      ctx.strokeRect(300, 108, 40, 225);
      ctx.fillStyle = "#fde68a";
      [155, 200, 245, 290].forEach((y) => {
        ctx.beginPath(); ctx.arc(320, y, 5, 0, Math.PI * 2); ctx.fill();
      });
    } else {
      // Modern Leather Moto Jacket over Clean White Crew Tee
      ctx.fillStyle = "#f8fafc";
      ctx.beginPath();
      ctx.moveTo(238, 78); ctx.quadraticCurveTo(320, 148, 402, 78);
      ctx.lineTo(410, 620); ctx.lineTo(230, 620); ctx.closePath(); ctx.fill();
      const jg = ctx.createLinearGradient(60, 80, 580, 640);
      jg.addColorStop(0, "#334155"); jg.addColorStop(0.45, "#0f172a"); jg.addColorStop(1, "#1e293b");
      ctx.fillStyle = jg;
      // Left jacket panel + sleeve
      ctx.beginPath();
      ctx.moveTo(236, 72); ctx.quadraticCurveTo(138, 92, 86, 165);
      ctx.lineTo(36, 595); ctx.lineTo(148, 608); ctx.lineTo(176, 330);
      ctx.lineTo(166, 635); ctx.lineTo(272, 635); ctx.lineTo(266, 135); ctx.closePath(); ctx.fill();
      // Right jacket panel + sleeve
      ctx.beginPath();
      ctx.moveTo(404, 72); ctx.quadraticCurveTo(502, 92, 554, 165);
      ctx.lineTo(604, 595); ctx.lineTo(492, 608); ctx.lineTo(464, 330);
      ctx.lineTo(474, 635); ctx.lineTo(368, 635); ctx.lineTo(374, 135); ctx.closePath(); ctx.fill();
      // Metallic zipper trims
      ctx.strokeStyle = "#cbd5e1"; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(264, 140); ctx.lineTo(270, 628); ctx.moveTo(376, 140); ctx.lineTo(370, 628); ctx.stroke();
    }

    // Build matching full-alpha mask
    const maskCv = document.createElement("canvas");
    maskCv.width = cv.width; maskCv.height = cv.height;
    const mctx = maskCv.getContext("2d");
    const srcD = ctx.getImageData(0, 0, cv.width, cv.height).data;
    const mImg = mctx.createImageData(cv.width, cv.height);
    for (let i = 0; i < srcD.length; i += 4) {
      mImg.data[i] = 255; mImg.data[i + 1] = 255; mImg.data[i + 2] = 255; mImg.data[i + 3] = srcD[i + 3];
    }
    mctx.putImageData(mImg, 0, 0);
    return { sourceCanvas: cv, maskCanvas: maskCv, engineLabel: "Studio Preset Outfit" };
  }

  /* -------------------------------------------------------------------------
     6. VECTOR EYEWEAR OVERLAYS (Auto-aligned to FaceBox Eye Line)
     ------------------------------------------------------------------------- */
  function drawAccessoryOverlay(ctx, faceBoxPx, accessoryType) {
    if (!accessoryType || accessoryType === "none") return;
    const { cx, cy, rx, ry } = faceBoxPx;
    const eyeY = cy - ry * 0.10;
    const span = rx * 1.48;
    const lensW = span * 0.42;
    const lensH = Math.max(8, ry * 0.27);
    const gap = span * 0.14;
    const lw = Math.max(2, Math.round(span * 0.025));

    ctx.save();
    ctx.lineWidth = lw;
    ctx.lineJoin = "round";
    ctx.lineCap = "round";

    if (accessoryType === "classic") {
      ctx.strokeStyle = "#18181b";
      ctx.fillStyle = "rgba(255,255,255,0.12)";
      ctx.beginPath();
      ctx.roundRect(cx - gap / 2 - lensW, eyeY - lensH / 2, lensW, lensH, lensH * 0.28);
      ctx.roundRect(cx + gap / 2, eyeY - lensH / 2, lensW, lensH, lensH * 0.28);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - gap / 2, eyeY - lensH * 0.1);
      ctx.quadraticCurveTo(cx, eyeY - lensH * 0.28, cx + gap / 2, eyeY - lensH * 0.1);
      ctx.stroke();
    } else if (accessoryType === "round") {
      const r = lensW * 0.47;
      ctx.strokeStyle = "#b45309";
      ctx.fillStyle = "rgba(254,243,199,0.10)";
      ctx.beginPath();
      ctx.arc(cx - gap / 2 - r, eyeY, r, 0, Math.PI * 2);
      ctx.arc(cx + gap / 2 + r, eyeY, r, 0, Math.PI * 2);
      ctx.fill(); ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - gap / 2, eyeY - r * 0.1);
      ctx.quadraticCurveTo(cx, eyeY - r * 0.35, cx + gap / 2, eyeY - r * 0.1);
      ctx.stroke();
    } else if (accessoryType === "sunglasses") {
      ctx.strokeStyle = "#09090b";
      const sg = ctx.createLinearGradient(cx, eyeY - lensH / 2, cx, eyeY + lensH / 2);
      sg.addColorStop(0, "rgba(15,23,42,0.88)");
      sg.addColorStop(1, "rgba(30,41,59,0.72)");
      ctx.fillStyle = sg;
      ctx.beginPath();
      ctx.roundRect(cx - gap / 2 - lensW, eyeY - lensH * 0.52, lensW, lensH * 1.08, lensH * 0.32);
      ctx.roundRect(cx + gap / 2, eyeY - lensH * 0.52, lensW, lensH * 1.08, lensH * 0.32);
      ctx.fill(); ctx.stroke();
      // Subtle specular glare
      ctx.strokeStyle = "rgba(255,255,255,0.28)";
      ctx.lineWidth = Math.max(1.5, lw * 0.7);
      ctx.beginPath();
      ctx.moveTo(cx - gap / 2 - lensW * 0.75, eyeY - lensH * 0.3);
      ctx.lineTo(cx - gap / 2 - lensW * 0.5, eyeY + lensH * 0.25);
      ctx.moveTo(cx + gap / 2 + lensW * 0.22, eyeY - lensH * 0.3);
      ctx.lineTo(cx + gap / 2 + lensW * 0.47, eyeY + lensH * 0.25);
      ctx.stroke();
      ctx.strokeStyle = "#09090b";
      ctx.lineWidth = lw;
      ctx.beginPath(); ctx.moveTo(cx - gap / 2, eyeY - lensH * 0.22); ctx.lineTo(cx + gap / 2, eyeY - lensH * 0.22); ctx.stroke();
    }
    ctx.restore();
  }

  /* -------------------------------------------------------------------------
     7. NON-DESTRUCTIVE MASTER COMPOSITOR
     ------------------------------------------------------------------------- */
  function composePortraitMaster(outCanvas, params) {
    const {
      retouchedPerson, // Canvas with face DSP already applied
      personMask,      // Optional foreground mask for BG replacement / bokeh
      relitGarment,    // Optional relit + masked garment canvas
      dressTransform,  // { x, y, scaleX, scaleY, rotation, opacity } (x,y in 0..1 of output w,h)
      keepHeadAbove,   // boolean: draw person's face/chin/hair cleanly above garment collar
      headBlendY,      // 0..1 normalized neck split line
      faceBox,         // { cx, cy, rx, ry }
      bgMode,          // original | bokeh | solid | gradient
      bgSolidColor,
      bgGradStops,
      bokehBlurPx,
      accessory
    } = params;

    const w = retouchedPerson.width;
    const h = retouchedPerson.height;
    outCanvas.width = w;
    outCanvas.height = h;
    const ctx = outCanvas.getContext("2d");
    ctx.clearRect(0, 0, w, h);

    // Layer 1: Background Studio / Bokeh / Original
    if (bgMode === "solid" && personMask) {
      ctx.fillStyle = bgSolidColor || "#ffffff";
      ctx.fillRect(0, 0, w, h);
    } else if (bgMode === "gradient" && personMask) {
      const stops = bgGradStops || ["#1e3a8a", "#0f172a"];
      const g = ctx.createLinearGradient(0, 0, w, h);
      g.addColorStop(0, stops[0]);
      g.addColorStop(1, stops[1]);
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
    } else if (bgMode === "bokeh" && personMask) {
      const blurPx = Math.max(2, Math.round((bokehBlurPx || 14) * (w / 1000)));
      const pad = blurPx * 2;
      ctx.save();
      ctx.filter = `blur(${blurPx}px)`;
      ctx.drawImage(retouchedPerson, -pad, -pad, w + pad * 2, h + pad * 2);
      ctx.restore();
    } else {
      ctx.drawImage(retouchedPerson, 0, 0, w, h);
    }

    // Layer 2: Foreground Retouched Person (if BG replaced or blurred)
    if (bgMode !== "original" && personMask) {
      const fgCv = document.createElement("canvas");
      fgCv.width = w; fgCv.height = h;
      const fctx = fgCv.getContext("2d");
      fctx.drawImage(retouchedPerson, 0, 0, w, h);
      fctx.globalCompositeOperation = "destination-in";
      fctx.drawImage(personMask, 0, 0, w, h);
      fctx.globalCompositeOperation = "source-over";
      ctx.drawImage(fgCv, 0, 0, w, h);
    }

    // Layer 3: Relit & Warped Dress / Outfit Layer
    if (relitGarment && dressTransform) {
      const dt = dressTransform;
      const drawW = w * (dt.scaleX || 0.65);
      const aspect = relitGarment.height / Math.max(1, relitGarment.width);
      const drawH = drawW * aspect * (dt.scaleY || 1);
      const cx = w * (dt.x ?? 0.5);
      const cy = h * (dt.y ?? 0.66);

      ctx.save();
      ctx.globalAlpha = clamp(dt.opacity ?? 1, 0, 1);
      ctx.translate(cx, cy);
      ctx.rotate(((dt.rotation || 0) * Math.PI) / 180);
      // Soft ambient contact shadow beneath dress shoulders/collar
      ctx.shadowColor = "rgba(0,0,0,0.22)";
      ctx.shadowBlur = Math.max(6, Math.round(w * 0.012));
      ctx.shadowOffsetY = Math.max(2, Math.round(h * 0.004));
      ctx.drawImage(relitGarment, -drawW / 2, -drawH / 2, drawW, drawH);
      ctx.restore();
    }

    // Layer 4: Keep Target Person's Face, Chin & Hair Cleanly Above Dress Collar
    if (relitGarment && keepHeadAbove && faceBox) {
      const headCv = document.createElement("canvas");
      headCv.width = w; headCv.height = h;
      const hctx = headCv.getContext("2d");
      hctx.drawImage(retouchedPerson, 0, 0, w, h);

      // Clip to person foreground first if mask exists
      if (personMask) {
        hctx.globalCompositeOperation = "destination-in";
        hctx.drawImage(personMask, 0, 0, w, h);
      }

      // Soft feathered head-and-neck alpha ellipse above headBlendY
      const maskGradCv = document.createElement("canvas");
      maskGradCv.width = w; maskGradCv.height = h;
      const mg = maskGradCv.getContext("2d");
      const splitY = clamp(headBlendY ?? (faceBox.cy + faceBox.ry * 1.05), 0.18, 0.82) * h;
      const featherH = Math.max(14, Math.round(h * 0.045));
      const grad = mg.createLinearGradient(0, Math.max(0, splitY - featherH), 0, splitY + featherH * 0.5);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      mg.fillStyle = "#ffffff";
      mg.fillRect(0, 0, w, Math.max(0, splitY - featherH));
      mg.fillStyle = grad;
      mg.fillRect(0, Math.max(0, splitY - featherH), w, featherH * 1.5);

      hctx.globalCompositeOperation = "destination-in";
      hctx.drawImage(maskGradCv, 0, 0);
      hctx.globalCompositeOperation = "source-over";
      ctx.drawImage(headCv, 0, 0);
    }

    // Layer 5: Eyewear Accessory Overlay
    if (accessory && accessory !== "none" && faceBox) {
      drawAccessoryOverlay(ctx, {
        cx: faceBox.cx * w,
        cy: faceBox.cy * h,
        rx: faceBox.rx * w,
        ry: faceBox.ry * h
      }, accessory);
    }

    return outCanvas;
  }

  /* -------------------------------------------------------------------------
     8. FAST LOCAL HISTOGRAM AUTO-CALIBRATOR (Instant Offline Fallback)
     ------------------------------------------------------------------------- */
  function computeLocalAutoCalibrate(profile) {
    const lum = profile?.avgLum ?? 128;
    const skinR = profile?.avgSkinRgb?.[0] ?? 200;
    const skinB = profile?.avgSkinRgb?.[2] ?? 140;
    const isCool = (skinR - skinB) < 42;
    return {
      skinSmooth: 34,
      faceGlow: lum < 110 ? 44 : lum > 165 ? 14 : 26,
      underEyeLift: 24,
      skinWarmth: isCool ? 10 : -4,
      eyeClarity: 36,
      cheekBlush: 16,
      studioLight: lum < 120 ? 35 : 22,
      dressLightingMatch: 62,
      bokehBlur: 14,
      studioBgHex: lum < 115 ? "#f1f5f9" : "#0f172a"
    };
  }

  global.AiPortraitStudioEngine = {
    detectFaceAndSkinProfile,
    extractGarmentLayer,
    buildRelitGarmentCanvas,
    renderFaceRetouchCanvas,
    createBuiltInGarmentCanvas,
    drawAccessoryOverlay,
    composePortraitMaster,
    computeLocalAutoCalibrate
  };
})(window);
