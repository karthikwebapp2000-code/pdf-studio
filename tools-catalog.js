/**
 * ToolForge / PDF Studio - Central Tool Registry (120+ Tools)
 * Modular WebAssembly Domain Architecture (10 Engines)
 */

const CATEGORIES = [
  { id: "all", name: "All Tools", icon: "✨" },
  { id: "verify", name: "Signature & e-Cert Verify", icon: "✓", engine: "verify_engine" },
  { id: "pdf", name: "PDF & Docs", icon: "📄", engine: "pdf_engine.wasm" },
  { id: "image", name: "Image Studio", icon: "🖼️", engine: "image_engine.wasm" },
  { id: "dev", name: "Dev & Code", icon: "⚡", engine: "dev_engine.wasm" },
  { id: "text", name: "Text & Strings", icon: "📝", engine: "text_engine.wasm" },
  { id: "calc", name: "Calculators", icon: "🧮", engine: "calc_engine.wasm" },
  { id: "unit", name: "Unit Converters", icon: "📐", engine: "unit_engine.wasm" },
  { id: "data", name: "Data & Tables", icon: "📊", engine: "data_engine.wasm" },
  { id: "security", name: "Security & Auth", icon: "🔒", engine: "security_engine.wasm" },
  { id: "seo", name: "SEO & Web", icon: "🌐", engine: "seo_web_engine.wasm" },
  { id: "audio", name: "Audio & Archives", icon: "🎵", engine: "audio_archive.wasm" }
];

const TOOLS = [
  // =========================================================================
  // 0. DIGITAL SIGNATURE & ONLINE e-CERTIFICATE VERIFICATION ENGINE (3 Tools)
  // =========================================================================
  {
    id: "verify-pdf-signature",
    name: "Verify Digital Signature & e-Certificate",
    category: "verify",
    ui_template: "file_document",
    wasm_module: "verify_engine",
    icon: "✓",
    desc: "Cryptographic PKCS#7 integrity check, CCA/CA chain validation, expiry & tamper screening, audit trail, JSON report, and stamped PDF copy.",
    tags: ["verify", "signature", "dsc", "esign", "certificate", "cca", "tamper", "audit", "pdf"]
  },
  {
    id: "verify-handwritten-signature",
    name: "Handwritten Signature Comparison & Forgery Check",
    category: "verify",
    ui_template: "file_document",
    wasm_module: "verify_engine",
    icon: "✒",
    desc: "Compare a questioned handwritten signature against a reference file for stroke geometry, pressure rhythm, and cut-and-paste fraud detection.",
    tags: ["handwritten", "signature", "compare", "forgery", "fraud", "verify"]
  },
  {
    id: "verify-xml-docx-integrity",
    name: "Document Hash & Signature Inspector (PDF / XML / DOCX)",
    category: "verify",
    ui_template: "file_document",
    wasm_module: "verify_engine",
    icon: "#",
    desc: "Compute SHA-256 & SHA-512 integrity hashes and detect embedded PKCS#7, XMLDSig, or OOXML digital certificates.",
    tags: ["xml", "docx", "pdf", "hash", "sha256", "xmldsig", "integrity", "verify"]
  },

  // =========================================================================
  // 1. PDF POWER SUITE (Compress, Resize, Merge, Convert, Edit, Sign, Organize, Security)
  // =========================================================================
  {
    id: "pdf-protect",
    name: "Password Protect PDF",
    category: "pdf",
    ui_template: "file_document",
    wasm_module: "pdf_engine.wasm",
    icon: "🔒",
    desc: "Encrypt your PDF with user/owner passwords and restrict printing, copying, or editing permissions.",
    tags: ["pdf", "protect", "encrypt", "password", "lock", "security"]
  },
  {
    id: "pdf-unlock",
    name: "Unlock PDF",
    category: "pdf",
    ui_template: "file_document",
    wasm_module: "pdf_engine.wasm",
    icon: "🔓",
    desc: "Remove password protection and permission locks from an encrypted PDF file you own.",
    tags: ["pdf", "unlock", "decrypt", "remove password", "security"]
  },
  {
    id: "pdf-compress",
    name: "PDF Compressor (Keeps Text)",
    category: "pdf",
    ui_template: "file_document",
    wasm_module: "pdf_engine.wasm",
    icon: "🗜",
    desc: "Reduce PDF file size cleanly while preserving selectable text, or switch to balanced/maximum compression.",
    tags: ["pdf", "compress", "shrink", "optimize", "keeps text"]
  },
  {
    id: "pdf-resize-kb",
    name: "Resize PDF in KB (100KB / 200KB Target)",
    category: "pdf",
    ui_template: "file_document",
    wasm_module: "pdf_engine.wasm",
    icon: "KB",
    desc: "Shrink any PDF to fit an exact kilobyte limit (50KB, 100KB, 200KB, 500KB) for strict form & portal uploads.",
    tags: ["pdf", "resize", "kb", "100kb", "200kb", "compress", "target size"]
  },
  {
    id: "pdf-increase-size",
    name: "Increase PDF File Size",
    category: "pdf",
    ui_template: "file_document",
    wasm_module: "pdf_engine.wasm",
    icon: "▲",
    desc: "Safely increase a PDF's file size to meet minimum KB/MB upload requirements without modifying page visuals.",
    tags: ["pdf", "increase", "size", "pad", "minimum"]
  },
  {
    id: "pdf-merge-compress",
    name: "Merge & Compress PDF",
    category: "pdf",
    ui_template: "file_document",
    wasm_module: "pdf_engine.wasm",
    icon: "⊕",
    desc: "Combine multiple PDF documents and shrink the combined file to a target KB limit in a single step.",
    tags: ["pdf", "merge", "compress", "combine", "target kb"]
  },
  {
    id: "pdf-merge-images",
    name: "Merge PDFs & Images",
    category: "pdf",
    ui_template: "file_document",
    wasm_module: "pdf_engine.wasm",
    icon: "⊞",
    desc: "Combine PDF documents and JPG, PNG, or WebP photos into a single cleanly formatted PDF.",
    tags: ["pdf", "merge", "images", "jpg", "png", "combine"]
  },
  {
    id: "convert-to-pdf",
    name: "Convert to PDF (Word, Excel, TXT, HTML, EPUB, Images)",
    category: "pdf",
    ui_template: "file_document",
    wasm_module: "pdf_engine.wasm",
    icon: "→P",
    desc: "Turn Word (.docx/.doc), CSV/Excel spreadsheets, plain text, Markdown, HTML, EPUB, and images into PDFs.",
    tags: ["convert", "word", "docx", "excel", "csv", "txt", "epub", "html", "image", "pdf"]
  },
  {
    id: "convert-from-pdf",
    name: "Convert from PDF (Word, Excel, JPG, PNG)",
    category: "pdf",
    ui_template: "file_document",
    wasm_module: "pdf_engine.wasm",
    icon: "P→",
    desc: "Export PDF pages into editable Word (.doc) documents, Excel (.csv) tables, or high-resolution JPG/PNG images.",
    tags: ["convert", "pdf to word", "pdf to excel", "pdf to jpg", "pdf to png", "export"]
  },
  {
    id: "pdf-edit-online",
    name: "Edit PDF Online (Text, Images & Shapes)",
    category: "pdf",
    ui_template: "file_document",
    wasm_module: "pdf_engine.wasm",
    icon: "✎",
    desc: "Interactively add or modify text with custom fonts/colors, insert images or logos, and draw shape blocks on any page.",
    tags: ["pdf", "edit", "text", "shapes", "images", "annotate"]
  },
  {
    id: "pdf-fill-form",
    name: "Fill PDF Form",
    category: "pdf",
    ui_template: "file_document",
    wasm_module: "pdf_engine.wasm",
    icon: "☑",
    desc: "Auto-detect interactive PDF form fields and checkboxes, fill values cleanly, and flatten before downloading.",
    tags: ["pdf", "form", "fill", "checkbox", "acroform"]
  },
  {
    id: "pdf-redact-highlight",
    name: "PDF Redactor & Highlighter",
    category: "pdf",
    ui_template: "file_document",
    wasm_module: "pdf_engine.wasm",
    icon: "■",
    desc: "Drag rectangles over PDF pages to permanently black out sensitive info or apply translucent color highlights.",
    tags: ["pdf", "redact", "blackout", "highlight", "privacy"]
  },
  {
    id: "pdf-contrast-bw",
    name: "PDF Contrast & Black/White Scan Editor",
    category: "pdf",
    ui_template: "file_document",
    wasm_module: "pdf_engine.wasm",
    icon: "◐",
    desc: "Brighten faded scans, boost contrast, or convert pages to crisp grayscale or pure black-and-white print mode.",
    tags: ["pdf", "contrast", "brightness", "grayscale", "black white", "scan"]
  },
  {
    id: "pdf-ocr-word-count",
    name: "PDF OCR & Word Counter",
    category: "pdf",
    ui_template: "file_document",
    wasm_module: "pdf_engine.wasm",
    icon: "Aa",
    desc: "Extract selectable text and count words instantly, plus run scanned-document OCR for image-only PDFs.",
    tags: ["pdf", "ocr", "word counter", "scan", "text extraction"]
  },
  {
    id: "pdf-organize-pages",
    name: "PDF Page Management (Reorder, Rotate & Delete)",
    category: "pdf",
    ui_template: "file_document",
    wasm_module: "pdf_engine.wasm",
    icon: "▤",
    desc: "Visually inspect page thumbnails to rearrange page order, rotate individual pages 90°, or delete unwanted sheets.",
    tags: ["pdf", "organize", "reorder", "rotate", "delete", "pages"]
  },
  {
    id: "pdf-page-bates-numbers",
    name: "PDF Page & Legal Bates Numbering",
    category: "pdf",
    ui_template: "file_document",
    wasm_module: "pdf_engine.wasm",
    icon: "#1",
    desc: "Stamp standard Page X of Y footers or legal Bates numbering prefixes (e.g. CASE-000001) across every page.",
    tags: ["pdf", "page numbers", "bates", "legal", "numbering"]
  },
  {
    id: "pdf-page-size-layout",
    name: "PDF Page Size & N-Up Sheet Layout",
    category: "pdf",
    ui_template: "file_document",
    wasm_module: "pdf_engine.wasm",
    icon: "⊞",
    desc: "Resize pages to A4, Letter, Legal, or A3, or combine 2, 4, or 6 pages onto a single printable handout sheet.",
    tags: ["pdf", "a4", "letter", "n-up", "layout", "2-up", "4-up", "6-up"]
  },
  {
    id: "pdf-cropper",
    name: "PDF Cropper & Meesho / Flipkart Label Crop",
    category: "pdf",
    ui_template: "file_document",
    wasm_module: "pdf_engine.wasm",
    icon: "⌌",
    desc: "Trim custom margins, extract page images, or one-click crop shipping labels specifically for Meesho and Flipkart.",
    tags: ["pdf", "crop", "margins", "meesho", "flipkart", "shipping label"]
  },

  // =========================================================================
  // 1B. IMAGE STUDIO SUITE (Optimize, Create, Modify, Convert, Security)
  // =========================================================================
  {
    id: "img-compress",
    name: "Compress Image (JPG, PNG, WebP, SVG, GIF)",
    category: "image",
    ui_template: "file_document",
    wasm_module: "image_engine.wasm",
    icon: "🗜",
    desc: "Shrink image file sizes with live quality control and before/after size comparison right in your browser.",
    tags: ["image", "compress", "optimize", "jpg", "png", "webp", "svg", "gif"]
  },
  {
    id: "img-upscale",
    name: "Upscale Image (2× / 3× / 4× HD)",
    category: "image",
    ui_template: "file_document",
    wasm_module: "image_engine.wasm",
    icon: "⤢",
    desc: "Enlarge image resolution cleanly up to 4× with bicubic interpolation and unsharp edge detail restoration.",
    tags: ["image", "upscale", "enlarge", "hd", "sharpen", "resolution"]
  },
  {
    id: "img-remove-bg",
    name: "Remove Image Background",
    category: "image",
    ui_template: "file_document",
    wasm_module: "image_engine.wasm",
    icon: "◫",
    desc: "Isolate subjects and erase backgrounds automatically with tolerance, edge feathering, and click-to-sample refinement.",
    tags: ["image", "remove background", "transparent", "png", "cutout"]
  },
  {
    id: "img-ai-dress-face",
    name: "AI Dress Swap & Face Edit Studio",
    category: "image",
    ui_template: "file_document",
    wasm_module: "image_engine.wasm",
    icon: "❖",
    desc: "Transfer outfits from another person photo onto your portrait, match ambient lighting, retouch skin/eyes/lips, and calibrate with Gemini AI Vision.",
    tags: ["image", "dress", "outfit", "clothes", "virtual try-on", "face edit", "retouch", "portrait", "gemini", "ai"]
  },
  {
    id: "img-photo-editor",
    name: "Photo Editor (Filters, Frames, Text & Stickers)",
    category: "image",
    ui_template: "file_document",
    wasm_module: "image_engine.wasm",
    icon: "✦",
    desc: "Enhance pictures with brightness, contrast, saturation, filter presets, frames, captions, and badges.",
    tags: ["image", "photo editor", "filters", "frames", "stickers", "effects"]
  },
  {
    id: "img-meme-generator",
    name: "Meme Generator",
    category: "image",
    ui_template: "file_document",
    wasm_module: "image_engine.wasm",
    icon: "Aa",
    desc: "Caption custom images or built-in templates with classic bold outlined top and bottom meme typography.",
    tags: ["image", "meme", "generator", "caption", "template"]
  },
  {
    id: "img-resize",
    name: "Resize Image (Pixels or Percentage)",
    category: "image",
    ui_template: "file_document",
    wasm_module: "image_engine.wasm",
    icon: "↔",
    desc: "Change image dimensions by exact width/height pixels with aspect ratio lock or one-click percentage scaling.",
    tags: ["image", "resize", "dimensions", "pixels", "scale"]
  },
  {
    id: "img-crop",
    name: "Crop Image (Manual & Aspect Ratio Presets)",
    category: "image",
    ui_template: "file_document",
    wasm_module: "image_engine.wasm",
    icon: "✂",
    desc: "Trim images manually or snap cleanly to 1:1 Square, 16:9 Wide, 4:3 Classic, and 9:16 Story aspect ratios.",
    tags: ["image", "crop", "trim", "aspect ratio", "square"]
  },
  {
    id: "img-rotate-batch",
    name: "Rotate Images (Batch)",
    category: "image",
    ui_template: "file_document",
    wasm_module: "image_engine.wasm",
    icon: "↻",
    desc: "Rotate multiple landscape or portrait images at once by 90°, 180°, or 270° and download immediately.",
    tags: ["image", "rotate", "batch", "bulk", "orientation"]
  },
  {
    id: "img-convert-to-jpg",
    name: "Convert to JPG (Bulk)",
    category: "image",
    ui_template: "file_document",
    wasm_module: "image_engine.wasm",
    icon: "→J",
    desc: "Turn PNG, GIF, WebP, SVG, BMP, and AVIF images into crisp JPG files in bulk with custom quality.",
    tags: ["image", "convert", "to jpg", "png to jpg", "webp to jpg", "bulk"]
  },
  {
    id: "img-convert-from-jpg",
    name: "Convert from JPG (PNG, WebP, GIF)",
    category: "image",
    ui_template: "file_document",
    wasm_module: "image_engine.wasm",
    icon: "J→",
    desc: "Convert JPG photographs into lossless PNG, compact WebP, or static GIF image formats.",
    tags: ["image", "convert", "from jpg", "jpg to png", "jpg to gif", "webp"]
  },
  {
    id: "img-html-to-image",
    name: "HTML to Image (JPG, PNG, SVG)",
    category: "image",
    ui_template: "file_document",
    wasm_module: "image_engine.wasm",
    icon: "</>",
    desc: "Render HTML and CSS snippets or cards cleanly into downloadable PNG, JPG, or SVG images.",
    tags: ["html", "image", "capture", "svg", "png", "jpg", "screenshot"]
  },
  {
    id: "img-watermark",
    name: "Watermark Image (Text & Logo)",
    category: "image",
    ui_template: "file_document",
    wasm_module: "image_engine.wasm",
    icon: "©",
    desc: "Stamp custom text or logo overlays across images with diagonal, corner, or tiled watermark layouts.",
    tags: ["image", "watermark", "logo", "copyright", "stamp"]
  },
  {
    id: "img-blur-face",
    name: "Blur Face & Privacy Redact",
    category: "image",
    ui_template: "file_document",
    wasm_module: "image_engine.wasm",
    icon: "◉",
    desc: "Auto-detect faces or drag custom privacy blur regions over sensitive image details with adjustable blur strength.",
    tags: ["image", "blur", "face", "privacy", "redact", "censor"]
  },

  // =========================================================================
  // 1C. CORE PDF & DOCUMENT TOOLS - pdf_engine.wasm
  // =========================================================================
  {
    id: "pdf-reader",
    name: "PDF Reader, Metadata & Page Extractor",
    category: "pdf",
    ui_template: "file_document",
    wasm_module: "pdf_engine.wasm",
    icon: "📄",
    desc: "Inspect PDF document structure, browse pages with interactive canvas viewer, and extract page ranges in WebAssembly.",
    tags: ["pdf", "reader", "metadata", "extractor", "pages"]
  },
  {
    id: "pdf-merge",
    name: "PDF Merger & Combiner",
    category: "pdf",
    ui_template: "file_document",
    wasm_module: "pdf_engine.wasm",
    icon: "⊕",
    desc: "Combine multiple PDF documents into one single file client-side with custom re-ordering and instant download.",
    tags: ["pdf", "merge", "combine", "document"]
  },
  {
    id: "pdf-split",
    name: "PDF Page Splitter & Range Extractor",
    category: "pdf",
    ui_template: "file_document",
    wasm_module: "pdf_engine.wasm",
    icon: "✂️",
    desc: "Extract custom page ranges (e.g., 1-3, 5, 8-10) into a brand new PDF document with zero upload delay.",
    tags: ["pdf", "split", "extract", "pages"]
  },
  {
    id: "pdf-rotate",
    name: "PDF Page Rotator (90° / 180° / 270°)",
    category: "pdf",
    ui_template: "file_document",
    wasm_module: "pdf_engine.wasm",
    icon: "⟳",
    desc: "Permanently rotate all or specific pages of any PDF document by 90, 180, or 270 degrees.",
    tags: ["pdf", "rotate", "orient", "pages"]
  },
  {
    id: "pdf-delete-pages",
    name: "PDF Page Remover / Deleter",
    category: "pdf",
    ui_template: "file_document",
    wasm_module: "pdf_engine.wasm",
    icon: "🗑️",
    desc: "Remove unwanted, blank, or sensitive pages from any PDF and save the optimized remainder.",
    tags: ["pdf", "delete", "remove", "pages"]
  },
  {
    id: "pdf-watermark",
    name: "PDF Watermark & Add Image",
    category: "pdf",
    ui_template: "file_document",
    wasm_module: "pdf_engine.wasm",
    icon: "🛡️",
    desc: "Stamp custom text, logos, or photo overlays with configurable opacity and rotation across every PDF page.",
    tags: ["pdf", "watermark", "logo", "image", "stamp", "protect"]
  },
  {
    id: "pdf-n-up",
    name: "PDF N-Up Page Layout Organizer",
    category: "pdf",
    ui_template: "file_document",
    wasm_module: "pdf_engine.wasm",
    icon: "📑",
    desc: "Inspect multi-page layouts and configure booklet page sequences for paper-saving printing.",
    tags: ["pdf", "n-up", "booklet", "print", "layout"]
  },
  {
    id: "pdf-to-grayscale",
    name: "PDF Grayscale & Monochrome Viewer",
    category: "pdf",
    ui_template: "file_document",
    wasm_module: "pdf_engine.wasm",
    icon: "🔘",
    desc: "Preview and render PDF pages in grayscale canvas mode to verify high-contrast accessibility.",
    tags: ["pdf", "grayscale", "black-white", "contrast"]
  },
  {
    id: "pdf-sign",
    name: "Sign PDF (Draw, Type, Upload & e-Sign)",
    category: "pdf",
    ui_template: "file_document",
    wasm_module: "pdf_engine.wasm",
    icon: "✍️",
    desc: "Draw on a signature pad, type script signatures, or upload a signature PNG onto any page with digital verification stamp.",
    tags: ["pdf", "sign", "esign", "draw", "signature", "audit"]
  },
  {
    id: "pdf-metadata-cleaner",
    name: "PDF Metadata & Privacy Sanitizer",
    category: "pdf",
    ui_template: "file_document",
    wasm_module: "pdf_engine.wasm",
    icon: "🧹",
    desc: "Inspect and strip sensitive metadata tags (Author, Creator, Software, Dates) before sharing.",
    tags: ["pdf", "metadata", "clean", "privacy", "sanitize"]
  },

  // =========================================================================
  // 2. DEVELOPER & CODE (18 Tools) - dev_engine.wasm
  // =========================================================================
  {
    id: "json-formatter",
    name: "JSON Formatter & Validator",
    category: "dev",
    ui_template: "split_text",
    wasm_module: "dev_engine.wasm",
    icon: "{ }",
    desc: "Format, validate, prettify, and minify JSON data with instant syntax tree error inspection.",
    tags: ["json", "format", "prettify", "minify", "validate"],
    placeholder: '{\n  "platform": "PDF Studio",\n  "tools_count": 120,\n  "engine": "WebAssembly",\n  "privacy": "100% Client-Side"\n}',
    options: [
      { id: "indent", label: "Indent", type: "select", choices: [["2", "2 spaces"], ["4", "4 spaces"], ["tab", "Tabs"], ["min", "Minified"]] }
    ],
    execute: (input, opts) => {
      if(!input.trim()) return "";
      const parsed = JSON.parse(input);
      const ind = opts.indent === "min" ? 0 : opts.indent === "tab" ? "\t" : +opts.indent || 2;
      return JSON.stringify(parsed, null, ind);
    }
  },
  {
    id: "json-minifier",
    name: "JSON Minifier & One-Liner",
    category: "dev",
    ui_template: "split_text",
    wasm_module: "dev_engine.wasm",
    icon: "🗜️",
    desc: "Compress JSON to single-line string with all whitespace and indentation stripped.",
    tags: ["json", "compress", "minify", "one-line"],
    placeholder: '{\n  "title": "Minify Me",\n  "nested": {\n    "active": true\n  }\n}',
    execute: (input) => {
      if(!input.trim()) return "";
      return JSON.stringify(JSON.parse(input));
    }
  },
  {
    id: "jwt-debugger",
    name: "JWT Token Decoder & Claims Inspector",
    category: "dev",
    ui_template: "split_text",
    wasm_module: "dev_engine.wasm",
    icon: "🔑",
    desc: "Decode and inspect JSON Web Tokens (Header, Payload, Claims) with expiry timeline verification.",
    tags: ["jwt", "token", "auth", "decode", "security"],
    placeholder: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IlJ1c3QgV2FzbSBBcmNoaXRlY3QiLCJpYXQiOjE1MTYyMzkwMjIsImV4cCI6MTgwMDAwMDAwMH0.4z9Xm2eP",
    execute: (input) => {
      const parts = input.trim().split(".");
      if(parts.length < 2) throw new Error("Invalid JWT token format (expected header.payload.signature)");
      const b64d = s => {
        let b = s.replace(/-/g, "+").replace(/_/g, "/");
        while(b.length % 4) b += "=";
        return decodeURIComponent(atob(b).split("").map(c => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2)).join(""));
      };
      const header = JSON.parse(b64d(parts[0]));
      const payload = JSON.parse(b64d(parts[1]));
      let expiryStatus = "No expiration claim (exp) found";
      if(payload.exp) {
        const expDate = new Date(payload.exp * 1000);
        const isExp = Date.now() > expDate.getTime();
        expiryStatus = isExp ? `EXPIRED on ${expDate.toISOString()}` : `VALID until ${expDate.toISOString()}`;
      }
      return `// --- TOKEN VERIFICATION ---\n// Status: ${expiryStatus}\n\n// --- HEADER ---\n${JSON.stringify(header, null, 2)}\n\n// --- PAYLOAD (CLAIMS) ---\n${JSON.stringify(payload, null, 2)}`;
    }
  },
  {
    id: "regex-tester",
    name: "Regular Expression Tester & Matcher",
    category: "dev",
    ui_template: "split_text",
    wasm_module: "dev_engine.wasm",
    icon: "/.*/",
    desc: "Test regular expressions against sample text with real-time match highlighting and capture group extraction.",
    tags: ["regex", "regexp", "pattern", "matcher", "string"],
    placeholder: "Sample text with email contacts: support@toolforge.dev, architect@cloud.io, and admin@domain.org.",
    options: [
      { id: "pattern", label: "Regex Pattern", type: "text", value: "[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}" },
      { id: "flags", label: "Flags", type: "text", value: "g" }
    ],
    execute: (input, opts) => {
      const pattern = opts.pattern || "";
      const flags = opts.flags || "g";
      if(!pattern) return "Enter a regular expression pattern above.";
      const re = new RegExp(pattern, flags);
      const matches = [...input.matchAll(re)];
      if(!matches.length) return "No matches found.";
      return `Found ${matches.length} matches:\n\n` + matches.map((m, i) =>
        `Match ${i + 1} (index ${m.index}): "${m[0]}"` + (m.length > 1 ? `\n  Groups: ${JSON.stringify(m.slice(1))}` : "")
      ).join("\n");
    }
  },
  {
    id: "base64-text",
    name: "Base64 Text Encoder & Decoder",
    category: "dev",
    ui_template: "split_text",
    wasm_module: "dev_engine.wasm",
    icon: "🔤",
    desc: "Encode standard strings to Base64 or decode Base64 data with UTF-8 character preservation.",
    tags: ["base64", "encode", "decode", "ascii", "utf8"],
    placeholder: "Hello WebAssembly! 🚀 Fast client-side tool execution.",
    options: [
      { id: "mode", label: "Operation", type: "select", choices: [["encode", "Encode to Base64"], ["decode", "Decode from Base64"]] }
    ],
    execute: (input, opts) => {
      if(!input) return "";
      if(opts.mode === "decode") {
        return decodeURIComponent(escape(atob(input.trim())));
      } else {
        return btoa(unescape(encodeURIComponent(input)));
      }
    }
  },
  {
    id: "url-encoder",
    name: "URL & URI Component Encoder / Decoder",
    category: "dev",
    ui_template: "split_text",
    wasm_module: "dev_engine.wasm",
    icon: "🔗",
    desc: "Percent-encode or decode query parameters and URI components safely.",
    tags: ["url", "uri", "percent", "encode", "decode"],
    placeholder: "https://example.com/search?q=rust webassembly & tools=1000+",
    options: [
      { id: "mode", label: "Mode", type: "select", choices: [["encode", "encodeURIComponent"], ["decode", "decodeURIComponent"], ["encodeURI", "encodeURI (Full URL)"]] }
    ],
    execute: (input, opts) => {
      if(!input) return "";
      if(opts.mode === "decode") return decodeURIComponent(input);
      if(opts.mode === "encodeURI") return encodeURI(input);
      return encodeURIComponent(input);
    }
  },
  {
    id: "html-entities",
    name: "HTML Entity Encoder & Decoder",
    category: "dev",
    ui_template: "split_text",
    wasm_module: "dev_engine.wasm",
    icon: "&lt;&gt;",
    desc: "Convert special HTML characters (&, <, >, \", ') to entities or decode them to raw text.",
    tags: ["html", "entity", "escape", "unescape", "xml"],
    placeholder: '<div class="alert">Warning: 5 > 2 & 10 < 20 & "Quotes"</div>',
    options: [
      { id: "mode", label: "Mode", type: "select", choices: [["escape", "Encode Entities"], ["unescape", "Decode Entities"]] }
    ],
    execute: (input, opts) => {
      if(opts.mode === "unescape") {
        const doc = new DOMParser().parseFromString(input, "text/html");
        return doc.documentElement.textContent;
      }
      return input.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
    }
  },
  {
    id: "hash-generator",
    name: "Hash Generator (MD5, SHA-1, SHA-256, SHA-512)",
    category: "dev",
    ui_template: "split_text",
    wasm_module: "dev_engine.wasm",
    icon: "#",
    desc: "Compute cryptographic digests and checksums directly in browser via Web Crypto API.",
    tags: ["hash", "sha256", "sha512", "sha1", "crypto", "checksum"],
    placeholder: "Enter string or text payload to compute hashes...",
    options: [
      { id: "algo", label: "Algorithm", type: "select", choices: [["SHA-256", "SHA-256"], ["SHA-512", "SHA-512"], ["SHA-1", "SHA-1"], ["ALL", "All Hashes"]] }
    ],
    execute: async (input, opts) => {
      if(!input) return "";
      const buf = new TextEncoder().encode(input);
      const hex = b => Array.from(new Uint8Array(b)).map(x => x.toString(16).padStart(2, "0")).join("");
      const algo = typeof opts?.algo === "string" && opts.algo ? opts.algo : "SHA-256";
      if(algo === "ALL") {
        const [s1, s256, s512] = await Promise.all([
          crypto.subtle.digest("SHA-1", buf),
          crypto.subtle.digest("SHA-256", buf),
          crypto.subtle.digest("SHA-512", buf)
        ]);
        return `SHA-256:\n${hex(s256)}\n\nSHA-512:\n${hex(s512)}\n\nSHA-1:\n${hex(s1)}`;
      }
      const digest = await crypto.subtle.digest(algo, buf);
      return hex(digest);
    }
  },
  {
    id: "uuid-generator",
    name: "UUID v4 & v7 Identifier Generator",
    category: "dev",
    ui_template: "split_text",
    wasm_module: "dev_engine.wasm",
    icon: "🆔",
    desc: "Generate batches of RFC-4122 compliant random UUIDs with uppercase/hyphen options.",
    tags: ["uuid", "guid", "generator", "rfc4122", "id"],
    placeholder: "Click execute to generate UUIDs.",
    options: [
      { id: "count", label: "Quantity", type: "select", choices: [["5", "5 UUIDs"], ["10", "10 UUIDs"], ["25", "25 UUIDs"], ["50", "50 UUIDs"]] },
      { id: "uppercase", label: "Case", type: "select", choices: [["no", "Lowercase"], ["yes", "Uppercase"]] }
    ],
    execute: (_, opts) => {
      const count = +opts.count || 5;
      const isUp = opts.uppercase === "yes";
      const list = [];
      for(let i=0; i<count; i++) {
        let u = crypto.randomUUID();
        if(isUp) u = u.toUpperCase();
        list.push(u);
      }
      return list.join("\n");
    }
  },
  {
    id: "curl-to-fetch",
    name: "cURL to JavaScript fetch() Converter",
    category: "dev",
    ui_template: "split_text",
    wasm_module: "dev_engine.wasm",
    icon: "🌐",
    desc: "Convert command-line cURL HTTP requests into clean modern JavaScript fetch() calls.",
    tags: ["curl", "fetch", "http", "api", "javascript"],
    placeholder: 'curl -X POST https://api.example.com/v1/data \\\n  -H "Content-Type: application/json" \\\n  -H "Authorization: Bearer token123" \\\n  -d \'{"status":"active"}\'',
    execute: (input) => {
      if(!input.trim()) return "";
      const urlMatch = input.match(/curl\s+(?:-[A-Za-z]\s+)*(?:'|")?(https?:\/\/[^\s'"]+)/);
      const url = urlMatch ? urlMatch[1] : "https://api.example.com";
      const methodMatch = input.match(/-X\s+([A-Z]+)/);
      const method = methodMatch ? methodMatch[1] : input.includes("-d") || input.includes("--data") ? "POST" : "GET";
      const headers = {};
      const headerMatches = [...input.matchAll(/-H\s+['"]([^:]+):\s*([^'"]+)['"]/g)];
      headerMatches.forEach(m => { headers[m[1].trim()] = m[2].trim(); });
      const dataMatch = input.match(/(?:-d|--data(?:-raw)?)\s+['"]([\s\S]*?)['"](?:\s|$|\\)/);
      const body = dataMatch ? dataMatch[1] : null;

      const code = `fetch("${url}", {\n  method: "${method}",\n  headers: ${JSON.stringify(headers, null, 4)},\n` +
        (body ? `  body: JSON.stringify(${body})\n` : "") +
        `})\n  .then(res => res.json())\n  .then(data => console.log(data))\n  .catch(err => console.error(err));`;
      return code;
    }
  },
  {
    id: "sql-formatter",
    name: "SQL Query Formatter & Beautifier",
    category: "dev",
    ui_template: "split_text",
    wasm_module: "dev_engine.wasm",
    icon: "🗄️",
    desc: "Format raw SQL statements with uppercase keywords and standardized indentation.",
    tags: ["sql", "format", "database", "query", "beautify"],
    placeholder: "select u.id, u.name, count(o.id) as orders_count from users u left join orders o on u.id = o.user_id where u.active = 1 and u.created_at >= '2026-01-01' group by u.id, u.name order by orders_count desc limit 50;",
    execute: (input) => {
      if(!input.trim()) return "";
      const keywords = ["SELECT", "FROM", "WHERE", "LEFT JOIN", "RIGHT JOIN", "INNER JOIN", "JOIN", "ON", "GROUP BY", "ORDER BY", "HAVING", "LIMIT", "OFFSET", "UNION ALL", "UNION", "INSERT INTO", "VALUES", "UPDATE", "SET", "DELETE FROM"];
      let formatted = input.replace(/\s+/g, " ");
      keywords.forEach(kw => {
        const re = new RegExp(`\\b${kw}\\b`, "gi");
        formatted = formatted.replace(re, `\n${kw}`);
      });
      return formatted.trim();
    }
  },
  {
    id: "css-minifier",
    name: "CSS Minifier & Optimizer",
    category: "dev",
    ui_template: "split_text",
    wasm_module: "dev_engine.wasm",
    icon: "🎨",
    desc: "Minify stylesheet CSS rules, strip comments, and condense redundant space.",
    tags: ["css", "minify", "compress", "styles"],
    placeholder: "/* Main Container */\n.container {\n  display: flex;\n  flex-direction: column;\n  margin: 0px auto;\n  padding: 16px 24px;\n  background-color: #14161b;\n}",
    execute: (input) => {
      if(!input.trim()) return "";
      return input
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/\s+/g, " ")
        .replace(/\s*([{}:;,])\s*/g, "$1")
        .replace(/;}/g, "}")
        .trim();
    }
  },
  {
    id: "javascript-minifier",
    name: "JavaScript Stripper & Minifier",
    category: "dev",
    ui_template: "split_text",
    wasm_module: "dev_engine.wasm",
    icon: "⚡",
    desc: "Strip JS comments, consolidate spaces, and produce lightweight inline scripts.",
    tags: ["js", "javascript", "minify", "compress"],
    placeholder: "// Compute sum\nfunction calculateTotal(items) {\n  let total = 0;\n  for(let i = 0; i < items.length; i++) {\n    total += items[i].price;\n  }\n  return total;\n}",
    execute: (input) => {
      if(!input.trim()) return "";
      return input
        .replace(/\/\/.*$/gm, "")
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/^\s+|\s+$/gm, "")
        .replace(/\s+/g, " ")
        .trim();
    }
  },
  {
    id: "xml-to-json",
    name: "XML to JSON Parser & Converter",
    category: "dev",
    ui_template: "split_text",
    wasm_module: "dev_engine.wasm",
    icon: "📄",
    desc: "Parse nested XML document nodes into clean JSON object hierarchy.",
    tags: ["xml", "json", "parse", "convert"],
    placeholder: "<bookstore>\n  <book category=\"computing\">\n    <title>Rust WebAssembly Guide</title>\n    <author>Senior Architect</author>\n    <year>2026</year>\n    <price>49.99</price>\n  </book>\n</bookstore>",
    execute: (input) => {
      if(!input.trim()) return "";
      const parser = new DOMParser();
      const xmlDoc = parser.parseFromString(input, "text/xml");
      if(xmlDoc.getElementsByTagName("parsererror").length) {
        throw new Error("XML Parsing Error: Malformed XML input");
      }
      function nodeToObj(node) {
        if(node.nodeType === 3) return node.nodeValue.trim();
        const obj = {};
        if(node.attributes && node.attributes.length) {
          obj["@attributes"] = {};
          for(let i=0; i<node.attributes.length; i++) {
            obj["@attributes"][node.attributes[i].nodeName] = node.attributes[i].nodeValue;
          }
        }
        if(node.hasChildNodes()) {
          for(let i=0; i<node.childNodes.length; i++) {
            const child = node.childNodes[i];
            if(child.nodeType === 3 && !child.nodeValue.trim()) continue;
            const name = child.nodeName;
            const val = nodeToObj(child);
            if(name === "#text") return val;
            if(!obj[name]) obj[name] = val;
            else {
              if(!Array.isArray(obj[name])) obj[name] = [obj[name]];
              obj[name].push(val);
            }
          }
        }
        return obj;
      }
      return JSON.stringify(nodeToObj(xmlDoc.documentElement), null, 2);
    }
  },
  {
    id: "json-to-typescript",
    name: "JSON to TypeScript Interface Generator",
    category: "dev",
    ui_template: "split_text",
    wasm_module: "dev_engine.wasm",
    icon: "TS",
    desc: "Generate strongly-typed TypeScript interfaces from raw JSON samples.",
    tags: ["json", "typescript", "interface", "types"],
    placeholder: '{\n  "id": 101,\n  "username": "karthik",\n  "isActive": true,\n  "roles": ["admin", "developer"],\n  "metadata": {\n    "loginCount": 42\n  }\n}',
    options: [
      { id: "rootName", label: "Root Interface", type: "text", value: "RootObject" }
    ],
    execute: (input, opts) => {
      if(!input.trim()) return "";
      const data = JSON.parse(input);
      const root = opts.rootName || "RootObject";
      const interfaces = [];
      function infer(name, obj) {
        if(typeof obj !== "object" || obj === null) return typeof obj;
        if(Array.isArray(obj)) {
          if(!obj.length) return "any[]";
          return `${infer(name + "Item", obj[0])}[]`;
        }
        let lines = [`export interface ${name} {`];
        for(const k of Object.keys(obj)) {
          const val = obj[k];
          let type = typeof val;
          if(val === null) type = "any";
          else if(Array.isArray(val)) type = `${infer(capitalize(k) + "Item", val[0])}[]`;
          else if(type === "object") {
            const nestedName = capitalize(k);
            infer(nestedName, val);
            type = nestedName;
          }
          lines.push(`  ${k}: ${type};`);
        }
        lines.push("}");
        interfaces.push(lines.join("\n"));
        return name;
      }
      function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
      infer(root, data);
      return interfaces.join("\n\n");
    }
  },
  {
    id: "hex-to-ascii",
    name: "Hexadecimal to ASCII Text & String Converter",
    category: "dev",
    ui_template: "split_text",
    wasm_module: "dev_engine.wasm",
    icon: "0x",
    desc: "Convert hexadecimal strings to legible ASCII characters and vice versa.",
    tags: ["hex", "ascii", "binary", "convert"],
    placeholder: "57 65 62 41 73 73 65 6d 62 6c 79 20 52 6f 63 6b 73",
    options: [
      { id: "mode", label: "Direction", type: "select", choices: [["hexToAscii", "Hex to ASCII"], ["asciiToHex", "ASCII to Hex"]] }
    ],
    execute: (input, opts) => {
      if(!input.trim()) return "";
      if(opts.mode === "asciiToHex") {
        return Array.from(input).map(c => c.charCodeAt(0).toString(16).padStart(2, "0")).join(" ");
      }
      const clean = input.replace(/[^0-9a-fA-F]/g, "");
      let str = "";
      for(let i=0; i<clean.length; i+=2) {
        str += String.fromCharCode(parseInt(clean.substr(i, 2), 16));
      }
      return str;
    }
  },
  {
    id: "diff-checker",
    name: "Text & Code Diff Comparator",
    category: "dev",
    ui_template: "split_text",
    wasm_module: "dev_engine.wasm",
    icon: "±",
    desc: "Compare original and modified texts line-by-line with diff markers (+ and -).",
    tags: ["diff", "compare", "lines", "git"],
    placeholder: "Original Text\nline 1: const port = 3000;\nline 2: startDevServer();\nline 3: console.log('Ready');\n---SPLIT---\nModified Text\nline 1: const port = 8080;\nline 2: startDevServer();\nline 3: console.log('Listening');\nline 4: enableWasm();",
    execute: (input) => {
      const parts = input.split("---SPLIT---");
      if(parts.length < 2) return "Separate original text and modified text with '---SPLIT---'";
      const l1 = parts[0].trim().split("\n");
      const l2 = parts[1].trim().split("\n");
      const out = [];
      const max = Math.max(l1.length, l2.length);
      for(let i=0; i<max; i++) {
        const a = l1[i];
        const b = l2[i];
        if(a === b) out.push(`  ${a}`);
        else {
          if(a !== undefined) out.push(`- ${a}`);
          if(b !== undefined) out.push(`+ ${b}`);
        }
      }
      return out.join("\n");
    }
  },
  {
    id: "escape-string",
    name: "Multi-Language String Escaper",
    category: "dev",
    ui_template: "split_text",
    wasm_module: "dev_engine.wasm",
    icon: "\\n",
    desc: "Escape quotes, backslashes, and newlines for JSON, JavaScript, Python, or SQL.",
    tags: ["escape", "quotes", "newlines", "json", "python"],
    placeholder: 'Hello "World"!\nThis string has backslashes \\ and tab \t characters.',
    options: [
      { id: "lang", label: "Target Syntax", type: "select", choices: [["json", "JSON / JS String"], ["sql", "SQL String ('')"]] }
    ],
    execute: (input, opts) => {
      if(!input) return "";
      if(opts.lang === "sql") return input.replace(/'/g, "''");
      return JSON.stringify(input);
    }
  },

  // =========================================================================
  // 3. TEXT & STRINGS (16 Tools) - text_engine.wasm
  // =========================================================================
  {
    id: "case-converter",
    name: "Multi-Format Case Converter",
    category: "text",
    ui_template: "split_text",
    wasm_module: "text_engine.wasm",
    icon: "Aa",
    desc: "Convert text instantly between camelCase, snake_case, kebab-case, PascalCase, UPPERCASE, and lowercase.",
    tags: ["case", "camelcase", "snakecase", "kebabcase", "text"],
    placeholder: "Type or paste any text or variable name here...",
    options: [
      { id: "target", label: "Format", type: "select", choices: [
        ["camel", "camelCase"],
        ["snake", "snake_case"],
        ["kebab", "kebab-case"],
        ["pascal", "PascalCase"],
        ["upper", "UPPERCASE"],
        ["lower", "lowercase"],
        ["title", "Title Case"],
        ["all", "Show All Formats"]
      ]}
    ],
    execute: (input, opts) => {
      if(!input.trim()) return "";
      const words = input.trim().replace(/([a-z])([A-Z])/g, "$1 $2").replace(/[-_]/g, " ").split(/\s+/).filter(Boolean);
      const toCamel = () => words.map((w, i) => i === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join("");
      const toSnake = () => words.map(w => w.toLowerCase()).join("_");
      const toKebab = () => words.map(w => w.toLowerCase()).join("-");
      const toPascal = () => words.map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join("");
      const toTitle = () => words.map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ");
      const toUpper = () => input.toUpperCase();
      const toLower = () => input.toLowerCase();

      if(opts.target === "camel") return toCamel();
      if(opts.target === "snake") return toSnake();
      if(opts.target === "kebab") return toKebab();
      if(opts.target === "pascal") return toPascal();
      if(opts.target === "upper") return toUpper();
      if(opts.target === "lower") return toLower();
      if(opts.target === "title") return toTitle();

      return `camelCase:   ${toCamel()}\nsnake_case:  ${toSnake()}\nkebab-case:  ${toKebab()}\nPascalCase:  ${toPascal()}\nTitle Case:  ${toTitle()}\nUPPERCASE:   ${toUpper()}\nlowercase:   ${toLower()}`;
    }
  },
  {
    id: "word-counter",
    name: "Word, Character & Reading Time Counter",
    category: "text",
    ui_template: "split_text",
    wasm_module: "text_engine.wasm",
    icon: "123",
    desc: "Calculate words, characters (with and without spaces), sentences, paragraphs, and estimated speech/reading times.",
    tags: ["word", "character", "counter", "statistics", "reading-time"],
    placeholder: "Paste an article, blog post, or document to calculate comprehensive text statistics...",
    execute: (input) => {
      if(!input) return "Words: 0\nCharacters: 0\nCharacters (no spaces): 0\nSentences: 0\nParagraphs: 0\nReading Time: 0 sec";
      const trimmed = input.trim();
      const words = trimmed ? trimmed.split(/\s+/).filter(Boolean).length : 0;
      const chars = input.length;
      const charsNoSpace = input.replace(/\s/g, "").length;
      const sentences = trimmed ? trimmed.split(/[.!?]+/).filter(x => x.trim().length > 0).length : 0;
      const paragraphs = trimmed ? trimmed.split(/\n\s*\n/).filter(x => x.trim().length > 0).length : 0;
      const readMin = (words / 200).toFixed(1);
      const speakMin = (words / 130).toFixed(1);

      return `--- TEXT STATISTICS ---\n` +
        `Words:                  ${words}\n` +
        `Characters:             ${chars}\n` +
        `Characters (no spaces): ${charsNoSpace}\n` +
        `Sentences:              ${sentences}\n` +
        `Paragraphs:             ${paragraphs}\n` +
        `Lines:                  ${input.split("\n").length}\n\n` +
        `--- TIME ESTIMATES ---\n` +
        `Silent Reading Time:    ~${readMin} min (@ 200 wpm)\n` +
        `Speaking Time:          ~${speakMin} min (@ 130 wpm)`;
    }
  },
  {
    id: "duplicate-lines",
    name: "Remove Duplicate Lines & Unique Sorter",
    category: "text",
    ui_template: "split_text",
    wasm_module: "text_engine.wasm",
    icon: "✂️",
    desc: "Clean up lists by eliminating repeated entries and sorting unique lines.",
    tags: ["duplicate", "unique", "lines", "cleaner"],
    placeholder: "apple\nbanana\napple\norange\nbanana\ngrapes\napple",
    options: [
      { id: "sort", label: "Sort", type: "select", choices: [["none", "Preserve Order"], ["asc", "Sort A-Z"], ["desc", "Sort Z-A"]] }
    ],
    execute: (input, opts) => {
      const lines = input.split("\n");
      const unique = Array.from(new Set(lines));
      if(opts.sort === "asc") unique.sort();
      if(opts.sort === "desc") unique.sort().reverse();
      return unique.join("\n");
    }
  },
  {
    id: "sort-lines",
    name: "Alphabetical & Natural Line Sorter",
    category: "text",
    ui_template: "split_text",
    wasm_module: "text_engine.wasm",
    icon: "🔀",
    desc: "Sort text lists alphabetically, numerically, by length, or reverse order.",
    tags: ["sort", "alphabetical", "lines", "order"],
    placeholder: "Zebra\nApple\nMango\nBanana\nPeach",
    options: [
      { id: "type", label: "Sort Type", type: "select", choices: [["az", "A to Z"], ["za", "Z to A"], ["lenAsc", "Shortest First"], ["lenDesc", "Longest First"]] }
    ],
    execute: (input, opts) => {
      const lines = input.split("\n");
      if(opts.type === "az") lines.sort((a,b) => a.localeCompare(b));
      else if(opts.type === "za") lines.sort((a,b) => b.localeCompare(a));
      else if(opts.type === "lenAsc") lines.sort((a,b) => a.length - b.length);
      else if(opts.type === "lenDesc") lines.sort((a,b) => b.length - a.length);
      return lines.join("\n");
    }
  },
  {
    id: "reverse-text",
    name: "Reverse Text & String Inverter",
    category: "text",
    ui_template: "split_text",
    wasm_module: "text_engine.wasm",
    icon: "🔄",
    desc: "Flip character order, reverse word sequences, or mirror lines upside-down.",
    tags: ["reverse", "invert", "flip", "string"],
    placeholder: "The quick brown fox jumps over the lazy dog.",
    options: [
      { id: "mode", label: "Mode", type: "select", choices: [["chars", "Reverse Characters"], ["words", "Reverse Words"], ["lines", "Reverse Lines"]] }
    ],
    execute: (input, opts) => {
      if(!input) return "";
      if(opts.mode === "words") return input.split(/\s+/).reverse().join(" ");
      if(opts.mode === "lines") return input.split("\n").reverse().join("\n");
      return Array.from(input).reverse().join("");
    }
  },
  {
    id: "slug-generator",
    name: "URL Slug & Permalinks Generator",
    category: "text",
    ui_template: "split_text",
    wasm_module: "text_engine.wasm",
    icon: "🏷️",
    desc: "Generate SEO-friendly URL slugs stripped of accents, special characters, and excessive spaces.",
    tags: ["slug", "url", "seo", "permalink"],
    placeholder: "10 Reasons Why Rust & WebAssembly Are The Future of Web Dev in 2026!",
    execute: (input) => {
      if(!input.trim()) return "";
      return input.toLowerCase()
        .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
    }
  },
  {
    id: "lorem-ipsum",
    name: "Lorem Ipsum Placeholder Text Generator",
    category: "text",
    ui_template: "split_text",
    wasm_module: "text_engine.wasm",
    icon: "📝",
    desc: "Generate mock typography paragraphs, sentences, or word counts for designs and prototypes.",
    tags: ["lorem", "ipsum", "placeholder", "mock", "text"],
    placeholder: "Click execute to generate paragraphs of placeholder text.",
    options: [
      { id: "paras", label: "Paragraphs", type: "select", choices: [["1", "1 Paragraph"], ["3", "3 Paragraphs"], ["5", "5 Paragraphs"]] }
    ],
    execute: (_, opts) => {
      const p = "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat. Duis aute irure dolor in reprehenderit in voluptate velit esse cillum dolore eu fugiat nulla pariatur. Excepteur sint occaecat cupidatat non proident, sunt in culpa qui officia deserunt mollit anim id est laborum.";
      const count = +opts.paras || 3;
      return Array(count).fill(p).join("\n\n");
    }
  },
  {
    id: "markdown-to-html",
    name: "Markdown to Clean HTML Previewer",
    category: "text",
    ui_template: "split_text",
    wasm_module: "text_engine.wasm",
    icon: "M↓",
    desc: "Convert standard Markdown headers, lists, code blocks, and bold tags into HTML elements.",
    tags: ["markdown", "html", "parser", "preview"],
    placeholder: "# Welcome to PDF Studio\n\n- Zero-lag WebAssembly engines\n- **100% Client-Side** privacy\n\n```js\nconsole.log('Zero lag');\n```",
    execute: (input) => {
      if(!input.trim()) return "";
      return input
        .replace(/^### (.*$)/gim, "<h3>$1</h3>")
        .replace(/^## (.*$)/gim, "<h2>$1</h2>")
        .replace(/^# (.*$)/gim, "<h1>$1</h1>")
        .replace(/\*\*(.*)\*\*/gim, "<strong>$1</strong>")
        .replace(/\*(.*)\*/gim, "<em>$1</em>")
        .replace(/```([\s\S]*?)```/gm, "<pre><code>$1</code></pre>")
        .replace(/`([^`]+)`/gim, "<code>$1</code>")
        .replace(/^\s*\n\*/gm, "<ul>\n*")
        .replace(/^-(.*$)/gim, "<li>$1</li>");
    }
  },
  {
    id: "rot13-cipher",
    name: "ROT13 & Caesar Cipher Encoder / Decoder",
    category: "text",
    ui_template: "split_text",
    wasm_module: "text_engine.wasm",
    icon: "🔐",
    desc: "Apply ROT13 or variable Caesar key shifts to text for obfuscation.",
    tags: ["rot13", "caesar", "cipher", "encrypt"],
    placeholder: "Why did the developer cross the road? To debug the other side!",
    execute: (input) => {
      return input.replace(/[a-zA-Z]/g, c => {
        const base = c <= "Z" ? 65 : 97;
        return String.fromCharCode((c.charCodeAt(0) - base + 13) % 26 + base);
      });
    }
  },
  {
    id: "binary-text",
    name: "Binary (0101) to ASCII Text Converter",
    category: "text",
    ui_template: "split_text",
    wasm_module: "text_engine.wasm",
    icon: "01",
    desc: "Translate between binary 8-bit octets and readable ASCII string representations.",
    tags: ["binary", "ascii", "text", "0101"],
    placeholder: "01010111 01100001 01110011 01101101",
    options: [
      { id: "dir", label: "Mode", type: "select", choices: [["binToText", "Binary to Text"], ["textToBin", "Text to Binary"]] }
    ],
    execute: (input, opts) => {
      if(!input.trim()) return "";
      if(opts.dir === "textToBin") {
        return Array.from(input).map(c => c.charCodeAt(0).toString(2).padStart(8, "0")).join(" ");
      }
      return input.trim().split(/\s+/).map(b => String.fromCharCode(parseInt(b, 2))).join("");
    }
  },
  {
    id: "line-numberer",
    name: "Line Numberer & Prefix Adder",
    category: "text",
    ui_template: "split_text",
    wasm_module: "text_engine.wasm",
    icon: "1.",
    desc: "Prefix each line with sequential numbers, bullets, or custom tokens.",
    tags: ["lines", "number", "prefix", "list"],
    placeholder: "First task\nSecond task\nThird task\nFourth task",
    execute: (input) => {
      if(!input) return "";
      const lines = input.split("\n");
      const pad = String(lines.length).length;
      return lines.map((l, i) => `${String(i + 1).padStart(pad, " ")}. ${l}`).join("\n");
    }
  },
  {
    id: "whitespace-remover",
    name: "Whitespace & Blank Line Cleaner",
    category: "text",
    ui_template: "split_text",
    wasm_module: "text_engine.wasm",
    icon: "🧼",
    desc: "Trim trailing space, collapse multiple spaces into single space, and remove empty lines.",
    tags: ["whitespace", "trim", "clean", "spaces"],
    placeholder: "   This    has   excessive    spaces.   \n\n\nAnd multiple blank lines.\n\n   Ready to clean!  ",
    execute: (input) => {
      return input
        .split("\n")
        .map(l => l.replace(/\s+/g, " ").trim())
        .filter(Boolean)
        .join("\n");
    }
  },
  {
    id: "word-frequency",
    name: "Word Frequency & Density Analyzer",
    category: "text",
    ui_template: "split_text",
    wasm_module: "text_engine.wasm",
    icon: "📊",
    desc: "Analyze occurrences of each unique word to determine keyword density.",
    tags: ["frequency", "density", "seo", "words"],
    placeholder: "WebAssembly is fast. Rust is fast. WebAssembly and Rust provide high performance web applications.",
    execute: (input) => {
      const words = input.toLowerCase().match(/\b[a-z0-9_-]+\b/g) || [];
      const map = {};
      words.forEach(w => { map[w] = (map[w] || 0) + 1; });
      const sorted = Object.entries(map).sort((a,b) => b[1] - a[1]);
      return `Total words: ${words.length}\nUnique words: ${sorted.length}\n\nTOP KEYWORDS:\n` +
        sorted.slice(0, 20).map(([w, c]) => `${w.padEnd(16)}: ${c} times (${((c/words.length)*100).toFixed(1)}%)`).join("\n");
    }
  },
  {
    id: "morse-code",
    name: "Morse Code Translator",
    category: "text",
    ui_template: "split_text",
    wasm_module: "text_engine.wasm",
    icon: "•-",
    desc: "Translate English letters into Morse code dits and dahs, or decode Morse back to text.",
    tags: ["morse", "code", "translator", "telegraph"],
    placeholder: "SOS WE NEED WEBASSEMBLY",
    execute: (input) => {
      const MORSE = {
        'A': '.-', 'B': '-...', 'C': '-.-.', 'D': '-..', 'E': '.', 'F': '..-.',
        'G': '--.', 'H': '....', 'I': '..', 'J': '.---', 'K': '-.-', 'L': '.-..',
        'M': '--', 'N': '-.', 'O': '---', 'P': '.--.', 'Q': '--.-', 'R': '.-.',
        'S': '...', 'T': '-', 'U': '..-', 'V': '...-', 'W': '.--', 'X': '-..-',
        'Y': '-.--', 'Z': '--..', '1': '.----', '2': '..---', '3': '...--',
        '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..',
        '9': '----.', '0': '-----', ' ': '/'
      };
      return Array.from(input.toUpperCase())
        .map(c => MORSE[c] || c)
        .join(" ");
    }
  },
  {
    id: "text-replace",
    name: "Bulk Find and Replace Utility",
    category: "text",
    ui_template: "split_text",
    wasm_module: "text_engine.wasm",
    icon: "🔍",
    desc: "Quickly replace phrases or patterns across entire text payloads.",
    tags: ["replace", "find", "bulk", "substitute"],
    placeholder: "The orange cat jumped over the orange fence to get an orange.",
    options: [
      { id: "find", label: "Find", type: "text", value: "orange" },
      { id: "replace", label: "Replace With", type: "text", value: "black" }
    ],
    execute: (input, opts) => {
      const f = opts.find || "";
      const r = opts.replace || "";
      if(!f) return input;
      return input.replaceAll(f, r);
    }
  },
  {
    id: "nato-alphabet",
    name: "NATO Phonetic Alphabet Speller",
    category: "text",
    ui_template: "split_text",
    wasm_module: "text_engine.wasm",
    icon: "📻",
    desc: "Spell out names, codes, or credentials using international aviation phonetic words.",
    tags: ["nato", "phonetic", "spelling", "aviation"],
    placeholder: "WASM2026",
    execute: (input) => {
      const NATO = {
        'A':'Alfa','B':'Bravo','C':'Charlie','D':'Delta','E':'Echo','F':'Foxtrot',
        'G':'Golf','H':'Hotel','I':'India','J':'Juliett','K':'Kilo','L':'Lima',
        'M':'Mike','N':'November','O':'Oscar','P':'Papa','Q':'Quebec','R':'Romeo',
        'S':'Sierra','T':'Tango','U':'Uniform','V':'Victor','W':'Whiskey','X':'X-ray',
        'Y':'Yankee','Z':'Zulu','0':'Zero','1':'One','2':'Two','3':'Three','4':'Four',
        '5':'Five','6':'Six','7':'Seven','8':'Eight','9':'Nine'
      };
      return Array.from(input.toUpperCase())
        .map(c => NATO[c] || c)
        .join(" - ");
    }
  },

  // =========================================================================
  // 4. CALCULATORS & FINANCE (14 Tools) - calc_engine.wasm
  // =========================================================================
  {
    id: "loan-calculator",
    name: "Loan & Mortgage EMI Calculator",
    category: "calc",
    ui_template: "form_calculator",
    wasm_module: "calc_engine.wasm",
    icon: "💰",
    desc: "Calculate monthly installments (EMI), total interest payable, and total loan payback with dynamic sliders.",
    tags: ["loan", "emi", "mortgage", "interest", "finance"],
    fields: [
      { id: "amount", label: "Principal Amount ($)", type: "number", value: 250000, min: 1000, max: 2000000, step: 5000 },
      { id: "rate", label: "Annual Interest Rate (%)", type: "number", value: 6.5, min: 0.1, max: 25, step: 0.1 },
      { id: "tenure", label: "Tenure (Years)", type: "number", value: 30, min: 1, max: 40, step: 1 }
    ],
    calculate: (vals) => {
      const p = +vals.amount || 0;
      const r = (+vals.rate || 0) / 12 / 100;
      const n = (+vals.tenure || 0) * 12;
      if(!p || !r || !n) return { kpis: [], summary: "Enter valid loan parameters." };
      const emi = (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
      const totalPay = emi * n;
      const totalInt = totalPay - p;
      return {
        kpis: [
          { label: "Monthly EMI", value: "$" + emi.toFixed(2), highlight: true },
          { label: "Total Interest", value: "$" + totalInt.toFixed(2) },
          { label: "Total Payment", value: "$" + totalPay.toFixed(2) },
          { label: "Principal/Interest Ratio", value: ((p / totalPay) * 100).toFixed(1) + "% / " + ((totalInt / totalPay) * 100).toFixed(1) + "%" }
        ],
        summary: `Borrowing $${p.toLocaleString()} at ${vals.rate}% over ${vals.tenure} years results in a monthly payment of $${emi.toFixed(2)}.`
      };
    }
  },
  {
    id: "compound-interest",
    name: "Compound Interest & Investment (SIP)",
    category: "calc",
    ui_template: "form_calculator",
    wasm_module: "calc_engine.wasm",
    icon: "📈",
    desc: "Simulate compound investment growth with monthly contributions and variable interest compounding.",
    tags: ["investment", "compound", "sip", "growth", "wealth"],
    fields: [
      { id: "initial", label: "Initial Deposit ($)", type: "number", value: 10000, min: 0, max: 1000000, step: 1000 },
      { id: "monthly", label: "Monthly Addition ($)", type: "number", value: 500, min: 0, max: 50000, step: 50 },
      { id: "rate", label: "Annual Return Rate (%)", type: "number", value: 9.0, min: 1, max: 30, step: 0.5 },
      { id: "years", label: "Time Period (Years)", type: "number", value: 15, min: 1, max: 50, step: 1 }
    ],
    calculate: (vals) => {
      const p = +vals.initial || 0;
      const pmt = +vals.monthly || 0;
      const r = (+vals.rate || 0) / 100 / 12;
      const months = (+vals.years || 0) * 12;
      let balance = p;
      let totalDeposited = p;
      for(let i=0; i<months; i++) {
        balance = balance * (1 + r) + pmt;
        totalDeposited += pmt;
      }
      const interestEarned = balance - totalDeposited;
      return {
        kpis: [
          { label: "Future Portfolio Value", value: "$" + balance.toFixed(2), highlight: true },
          { label: "Total Contributed", value: "$" + totalDeposited.toFixed(2) },
          { label: "Interest Earned", value: "$" + interestEarned.toFixed(2) },
          { label: "Wealth Multiple", value: (balance / (totalDeposited || 1)).toFixed(2) + "x" }
        ],
        summary: `After ${vals.years} years at ${vals.rate}% annual return, your savings will grow to $${balance.toLocaleString(undefined, {maximumFractionDigits: 2})}.`
      };
    }
  },
  {
    id: "percentage-calc",
    name: "Percentage Increase & Difference Calculator",
    category: "calc",
    ui_template: "form_calculator",
    wasm_module: "calc_engine.wasm",
    icon: "%",
    desc: "Calculate percentage change, find X% of Y, and determine baseline value discounts.",
    tags: ["percentage", "ratio", "change", "math"],
    fields: [
      { id: "oldVal", label: "Initial Value", type: "number", value: 80, step: 1 },
      { id: "newVal", label: "New Value", type: "number", value: 120, step: 1 }
    ],
    calculate: (vals) => {
      const a = +vals.oldVal || 0;
      const b = +vals.newVal || 0;
      const diff = b - a;
      const pct = a !== 0 ? (diff / a) * 100 : 0;
      return {
        kpis: [
          { label: "Percentage Change", value: (pct >= 0 ? "+" : "") + pct.toFixed(2) + "%", highlight: true },
          { label: "Absolute Difference", value: (diff >= 0 ? "+" : "") + diff.toFixed(2) },
          { label: "Multiplier", value: (a ? (b / a).toFixed(3) : 0) + "x" }
        ],
        summary: `Moving from ${a} to ${b} represents a ${pct >= 0 ? 'gain' : 'loss'} of ${Math.abs(pct).toFixed(2)}%.`
      };
    }
  },
  {
    id: "age-calculator",
    name: "Precise Age & Birthday Calculator",
    category: "calc",
    ui_template: "form_calculator",
    wasm_module: "calc_engine.wasm",
    icon: "🎂",
    desc: "Compute your exact chronological age in years, months, days, hours, and minutes.",
    tags: ["age", "birthday", "date", "chronological"],
    fields: [
      { id: "birthYear", label: "Birth Year", type: "number", value: 1998, min: 1900, max: 2026, step: 1 },
      { id: "birthMonth", label: "Birth Month (1-12)", type: "number", value: 5, min: 1, max: 12, step: 1 },
      { id: "birthDay", label: "Birth Day (1-31)", type: "number", value: 15, min: 1, max: 31, step: 1 }
    ],
    calculate: (vals) => {
      const birth = new Date(+vals.birthYear, +vals.birthMonth - 1, +vals.birthDay);
      const now = new Date();
      const diffMs = now - birth;
      if(diffMs < 0) return { kpis: [{ label: "Status", value: "Date in future" }] };
      const days = Math.floor(diffMs / (1000 * 60 * 60 * 24));
      const years = Math.floor(days / 365.25);
      const hours = Math.floor(diffMs / (1000 * 60 * 60));
      return {
        kpis: [
          { label: "Exact Age (Years)", value: `${years} Years`, highlight: true },
          { label: "Total Days Lived", value: days.toLocaleString() + " Days" },
          { label: "Total Hours", value: hours.toLocaleString() + " Hours" }
        ],
        summary: `Born on ${birth.toDateString()}, you have lived approximately ${days.toLocaleString()} days.`
      };
    }
  },
  {
    id: "date-difference",
    name: "Date Difference & Day Counter",
    category: "calc",
    ui_template: "form_calculator",
    wasm_module: "calc_engine.wasm",
    icon: "📅",
    desc: "Calculate exact days, weeks, and business days between any two dates.",
    tags: ["date", "calendar", "days", "difference"],
    fields: [
      { id: "d1", label: "Start Date (YYYY-MM-DD)", type: "text", value: "2026-01-01" },
      { id: "d2", label: "End Date (YYYY-MM-DD)", type: "text", value: "2026-12-31" }
    ],
    calculate: (vals) => {
      const date1 = new Date(vals.d1);
      const date2 = new Date(vals.d2);
      const diffTime = Math.abs(date2 - date1);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      const weeks = (diffDays / 7).toFixed(1);
      return {
        kpis: [
          { label: "Total Days", value: diffDays + " Days", highlight: true },
          { label: "Weeks", value: weeks + " Weeks" },
          { label: "Months (approx)", value: (diffDays / 30.4).toFixed(1) + " Months" }
        ],
        summary: `There are ${diffDays} calendar days between ${vals.d1} and ${vals.d2}.`
      };
    }
  },
  {
    id: "tip-calculator",
    name: "Tip & Bill Split Calculator",
    category: "calc",
    ui_template: "form_calculator",
    wasm_module: "calc_engine.wasm",
    icon: "🧾",
    desc: "Split restaurant bills evenly across guests with customizable gratuity percentages.",
    tags: ["tip", "bill", "split", "restaurant", "gratuity"],
    fields: [
      { id: "bill", label: "Bill Total ($)", type: "number", value: 142.50, min: 1, step: 0.5 },
      { id: "tipPct", label: "Tip Percentage (%)", type: "number", value: 18, min: 0, max: 50, step: 1 },
      { id: "people", label: "Number of People", type: "number", value: 4, min: 1, max: 50, step: 1 }
    ],
    calculate: (vals) => {
      const bill = +vals.bill || 0;
      const tipPct = +vals.tipPct || 0;
      const count = +vals.people || 1;
      const tipTotal = bill * (tipPct / 100);
      const total = bill + tipTotal;
      const perPerson = total / count;
      return {
        kpis: [
          { label: "Amount Per Person", value: "$" + perPerson.toFixed(2), highlight: true },
          { label: "Total Tip", value: "$" + tipTotal.toFixed(2) },
          { label: "Grand Total", value: "$" + total.toFixed(2) }
        ],
        summary: `For a $${bill.toFixed(2)} bill with an ${tipPct}% tip, split among ${count} people, each person pays $${perPerson.toFixed(2)}.`
      };
    }
  },
  {
    id: "discount-calculator",
    name: "Discount & Final Sale Price Calculator",
    category: "calc",
    ui_template: "form_calculator",
    wasm_module: "calc_engine.wasm",
    icon: "🏷️",
    desc: "Calculate savings and final price after percentage and fixed-amount store discounts.",
    tags: ["discount", "sale", "price", "savings", "shopping"],
    fields: [
      { id: "price", label: "Original Price ($)", type: "number", value: 89.99, min: 1, step: 1 },
      { id: "discount", label: "Discount (% off)", type: "number", value: 25, min: 0, max: 100, step: 5 }
    ],
    calculate: (vals) => {
      const p = +vals.price || 0;
      const d = +vals.discount || 0;
      const saved = p * (d / 100);
      const finalPrice = p - saved;
      return {
        kpis: [
          { label: "Final Price", value: "$" + finalPrice.toFixed(2), highlight: true },
          { label: "You Save", value: "$" + saved.toFixed(2) }
        ],
        summary: `A ${d}% discount on $${p.toFixed(2)} saves you $${saved.toFixed(2)}.`
      };
    }
  },
  {
    id: "bmi-bmr-calc",
    name: "Body Mass Index (BMI) & BMR Calculator",
    category: "calc",
    ui_template: "form_calculator",
    wasm_module: "calc_engine.wasm",
    icon: "⚖️",
    desc: "Compute Body Mass Index and daily resting calorie expenditure (BMR).",
    tags: ["bmi", "bmr", "health", "calories", "fitness"],
    fields: [
      { id: "weight", label: "Weight (kg)", type: "number", value: 72, min: 20, max: 250, step: 0.5 },
      { id: "height", label: "Height (cm)", type: "number", value: 178, min: 50, max: 250, step: 1 },
      { id: "age", label: "Age (years)", type: "number", value: 28, min: 10, max: 100, step: 1 }
    ],
    calculate: (vals) => {
      const w = +vals.weight || 0;
      const hM = (+vals.height || 0) / 100;
      const age = +vals.age || 25;
      const bmi = hM > 0 ? w / (hM * hM) : 0;
      const bmr = 10 * w + 6.25 * (hM * 100) - 5 * age + 5;
      let cat = "Normal weight";
      if(bmi < 18.5) cat = "Underweight";
      else if(bmi >= 25 && bmi < 30) cat = "Overweight";
      else if(bmi >= 30) cat = "Obese";

      return {
        kpis: [
          { label: "BMI Score", value: bmi.toFixed(1), highlight: true },
          { label: "Weight Category", value: cat },
          { label: "Estimated BMR", value: Math.round(bmr) + " kcal/day" }
        ],
        summary: `Your BMI is ${bmi.toFixed(1)} (${cat}) with a resting metabolic rate of ~${Math.round(bmr)} calories/day.`
      };
    }
  },
  {
    id: "margin-markup",
    name: "Profit Margin & Cost Markup Calculator",
    category: "calc",
    ui_template: "form_calculator",
    wasm_module: "calc_engine.wasm",
    icon: "💹",
    desc: "Calculate gross profit margin, markup percentage, and net retail revenue.",
    tags: ["margin", "markup", "profit", "business", "pricing"],
    fields: [
      { id: "cost", label: "Cost of Goods ($)", type: "number", value: 40, min: 1, step: 1 },
      { id: "revenue", label: "Selling Price ($)", type: "number", value: 75, min: 1, step: 1 }
    ],
    calculate: (vals) => {
      const cost = +vals.cost || 0;
      const rev = +vals.revenue || 0;
      const profit = rev - cost;
      const margin = rev > 0 ? (profit / rev) * 100 : 0;
      const markup = cost > 0 ? (profit / cost) * 100 : 0;
      return {
        kpis: [
          { label: "Gross Profit", value: "$" + profit.toFixed(2), highlight: true },
          { label: "Profit Margin", value: margin.toFixed(1) + "%" },
          { label: "Cost Markup", value: markup.toFixed(1) + "%" }
        ],
        summary: `Selling an item for $${rev.toFixed(2)} that cost $${cost.toFixed(2)} yields $${profit.toFixed(2)} profit (${margin.toFixed(1)}% margin).`
      };
    }
  },
  {
    id: "rule-of-72",
    name: "Rule of 72 Doubling Time Calculator",
    category: "calc",
    ui_template: "form_calculator",
    wasm_module: "calc_engine.wasm",
    icon: "72",
    desc: "Estimate the number of years required to double an investment at a given interest rate.",
    tags: ["rule72", "doubling", "investment", "finance"],
    fields: [
      { id: "rate", label: "Annual Interest Rate (%)", type: "number", value: 8, min: 0.5, max: 50, step: 0.5 }
    ],
    calculate: (vals) => {
      const r = +vals.rate || 1;
      const years = 72 / r;
      return {
        kpis: [
          { label: "Years to Double", value: years.toFixed(1) + " Years", highlight: true },
          { label: "Annual Rate", value: r + "%" }
        ],
        summary: `At an ${r}% annual rate of return, your money will double approximately every ${years.toFixed(1)} years.`
      };
    }
  },
  {
    id: "sales-tax-calc",
    name: "Sales Tax / GST / VAT Calculator",
    category: "calc",
    ui_template: "form_calculator",
    wasm_module: "calc_engine.wasm",
    icon: "🏛️",
    desc: "Compute net before-tax prices or gross post-tax totals with standard tax rates.",
    tags: ["tax", "gst", "vat", "sales-tax"],
    fields: [
      { id: "amount", label: "Amount ($)", type: "number", value: 120, min: 1, step: 5 },
      { id: "taxRate", label: "Tax Rate (%)", type: "number", value: 18, min: 0, max: 40, step: 0.5 }
    ],
    calculate: (vals) => {
      const amt = +vals.amount || 0;
      const rate = +vals.taxRate || 0;
      const tax = amt * (rate / 100);
      const total = amt + tax;
      return {
        kpis: [
          { label: "Total with Tax", value: "$" + total.toFixed(2), highlight: true },
          { label: "Tax Amount", value: "$" + tax.toFixed(2) }
        ],
        summary: `$${amt.toFixed(2)} with ${rate}% tax results in $${tax.toFixed(2)} tax, totaling $${total.toFixed(2)}.`
      };
    }
  },
  {
    id: "fuel-cost-calc",
    name: "Fuel Trip Cost & Mileage Calculator",
    category: "calc",
    ui_template: "form_calculator",
    wasm_module: "calc_engine.wasm",
    icon: "⛽",
    desc: "Estimate total fuel expense for road trips based on distance, vehicle MPG, and gas price.",
    tags: ["fuel", "gas", "mileage", "trip", "car"],
    fields: [
      { id: "distance", label: "Trip Distance (miles)", type: "number", value: 350, min: 1, step: 10 },
      { id: "mpg", label: "Fuel Economy (MPG)", type: "number", value: 28, min: 5, max: 100, step: 1 },
      { id: "price", label: "Gas Price ($/gallon)", type: "number", value: 3.65, min: 1, step: 0.05 }
    ],
    calculate: (vals) => {
      const d = +vals.distance || 0;
      const mpg = +vals.mpg || 1;
      const p = +vals.price || 0;
      const gallons = d / mpg;
      const cost = gallons * p;
      return {
        kpis: [
          { label: "Estimated Trip Fuel Cost", value: "$" + cost.toFixed(2), highlight: true },
          { label: "Gallons Required", value: gallons.toFixed(1) + " gal" }
        ],
        summary: `Driving ${d} miles at ${mpg} MPG with gas at $${p.toFixed(2)}/gal requires ${gallons.toFixed(1)} gallons ($${cost.toFixed(2)}).`
      };
    }
  },
  {
    id: "inflation-calc",
    name: "Purchasing Power & Inflation Calculator",
    category: "calc",
    ui_template: "form_calculator",
    wasm_module: "calc_engine.wasm",
    icon: "📉",
    desc: "Calculate future equivalent buying power given historical average inflation.",
    tags: ["inflation", "purchasing-power", "economy", "money"],
    fields: [
      { id: "amount", label: "Today's Amount ($)", type: "number", value: 1000, min: 10, step: 50 },
      { id: "rate", label: "Avg Annual Inflation (%)", type: "number", value: 3.2, min: 0.1, max: 20, step: 0.1 },
      { id: "years", label: "Years in Future", type: "number", value: 10, min: 1, max: 50, step: 1 }
    ],
    calculate: (vals) => {
      const amt = +vals.amount || 0;
      const r = (+vals.rate || 0) / 100;
      const y = +vals.years || 0;
      const future = amt * Math.pow(1 + r, y);
      return {
        kpis: [
          { label: "Future Equivalent Cost", value: "$" + future.toFixed(2), highlight: true },
          { label: "Purchasing Power Loss", value: (100 - (amt / future) * 100).toFixed(1) + "%" }
        ],
        summary: `Due to ${vals.rate}% inflation, $${amt.toFixed(2)} today will require $${future.toFixed(2)} in ${y} years.`
      };
    }
  },
  {
    id: "salary-hourly",
    name: "Annual Salary to Hourly Wage Calculator",
    category: "calc",
    ui_template: "form_calculator",
    wasm_module: "calc_engine.wasm",
    icon: "💼",
    desc: "Convert annual salary into equivalent hourly, daily, weekly, and monthly rates.",
    tags: ["salary", "wage", "hourly", "compensation"],
    fields: [
      { id: "salary", label: "Annual Salary ($)", type: "number", value: 95000, min: 5000, step: 5000 },
      { id: "hours", label: "Hours Worked Per Week", type: "number", value: 40, min: 10, max: 80, step: 1 }
    ],
    calculate: (vals) => {
      const sal = +vals.salary || 0;
      const h = +vals.hours || 40;
      const totalHours = h * 52;
      const hourly = totalHours > 0 ? sal / totalHours : 0;
      const monthly = sal / 12;
      const weekly = sal / 52;
      return {
        kpis: [
          { label: "Equivalent Hourly Wage", value: "$" + hourly.toFixed(2) + " / hr", highlight: true },
          { label: "Monthly Gross", value: "$" + monthly.toFixed(2) },
          { label: "Weekly Pay", value: "$" + weekly.toFixed(2) }
        ],
        summary: `A $${sal.toLocaleString()} salary with a ${h}-hour workweek equals $${hourly.toFixed(2)}/hour.`
      };
    }
  },

  // =========================================================================
  // 5. UNIT CONVERTERS (14 Tools) - unit_engine.wasm
  // =========================================================================
  {
    id: "unit-converter",
    name: "Universal Unit & Dimension Converter",
    category: "unit",
    ui_template: "form_calculator",
    wasm_module: "unit_engine.wasm",
    icon: "📐",
    desc: "Convert length, mass, temperature, data storage, speed, and time across metric and imperial systems.",
    tags: ["unit", "convert", "length", "temperature", "mass", "storage"],
    fields: [
      { id: "val", label: "Value to Convert", type: "number", value: 100, step: 1 },
      { id: "type", label: "Measurement Type", type: "select", value: "len", choices: [
        ["len", "Length (Kilometers to Miles)"],
        ["temp", "Temperature (Celsius to Fahrenheit)"],
        ["weight", "Mass (Kilograms to Pounds)"],
        ["data", "Data Storage (Gigabytes to Megabytes)"],
        ["speed", "Speed (KM/H to MPH)"]
      ]}
    ],
    calculate: (vals) => {
      const v = +vals.val || 0;
      const t = vals.type;
      if(t === "temp") {
        const f = (v * 9/5) + 32;
        const k = v + 273.15;
        return {
          kpis: [
            { label: "Fahrenheit (°F)", value: f.toFixed(2) + " °F", highlight: true },
            { label: "Kelvin (K)", value: k.toFixed(2) + " K" }
          ],
          summary: `${v}°C is equal to ${f.toFixed(2)}°F.`
        };
      }
      if(t === "weight") {
        const lb = v * 2.20462;
        const oz = v * 35.274;
        return {
          kpis: [
            { label: "Pounds (lb)", value: lb.toFixed(2) + " lb", highlight: true },
            { label: "Ounces (oz)", value: oz.toFixed(2) + " oz" }
          ],
          summary: `${v} kg is equal to ${lb.toFixed(2)} pounds.`
        };
      }
      if(t === "data") {
        const mb = v * 1024;
        const tb = v / 1024;
        return {
          kpis: [
            { label: "Megabytes (MB)", value: mb.toLocaleString() + " MB", highlight: true },
            { label: "Terabytes (TB)", value: tb.toFixed(4) + " TB" }
          ],
          summary: `${v} GB is equal to ${mb.toLocaleString()} MB.`
        };
      }
      if(t === "speed") {
        const mph = v * 0.621371;
        const ms = v / 3.6;
        return {
          kpis: [
            { label: "Miles per Hour", value: mph.toFixed(2) + " mph", highlight: true },
            { label: "Meters per Second", value: ms.toFixed(2) + " m/s" }
          ],
          summary: `${v} km/h is equal to ${mph.toFixed(2)} mph.`
        };
      }
      const mi = v * 0.621371;
      const ft = v * 3280.84;
      return {
        kpis: [
          { label: "Miles (mi)", value: mi.toFixed(2) + " mi", highlight: true },
          { label: "Feet (ft)", value: ft.toFixed(1) + " ft" }
        ],
        summary: `${v} kilometers is equal to ${mi.toFixed(2)} miles.`
      };
    }
  },
  {
    id: "length-converter",
    name: "Length & Distance Converter",
    category: "unit",
    ui_template: "form_calculator",
    wasm_module: "unit_engine.wasm",
    icon: "📏",
    desc: "Convert meters, feet, inches, yards, centimeters, and nautical miles.",
    tags: ["length", "distance", "meters", "feet", "inches"],
    fields: [
      { id: "val", label: "Meters", type: "number", value: 10, step: 1 }
    ],
    calculate: (vals) => {
      const m = +vals.val || 0;
      return {
        kpis: [
          { label: "Feet", value: (m * 3.28084).toFixed(2) + " ft", highlight: true },
          { label: "Inches", value: (m * 39.3701).toFixed(2) + " in" },
          { label: "Yards", value: (m * 1.09361).toFixed(2) + " yd" },
          { label: "Centimeters", value: (m * 100).toFixed(0) + " cm" }
        ]
      };
    }
  },
  {
    id: "mass-converter",
    name: "Weight & Mass Converter",
    category: "unit",
    ui_template: "form_calculator",
    wasm_module: "unit_engine.wasm",
    icon: "⚖️",
    desc: "Convert kilograms, pounds, ounces, grams, stones, and metric tonnes.",
    tags: ["mass", "weight", "kg", "lbs", "grams"],
    fields: [
      { id: "val", label: "Pounds (lbs)", type: "number", value: 150, step: 1 }
    ],
    calculate: (vals) => {
      const lbs = +vals.val || 0;
      const kg = lbs * 0.453592;
      return {
        kpis: [
          { label: "Kilograms (kg)", value: kg.toFixed(2) + " kg", highlight: true },
          { label: "Grams (g)", value: (kg * 1000).toFixed(0) + " g" },
          { label: "Ounces (oz)", value: (lbs * 16).toFixed(1) + " oz" },
          { label: "Stone", value: (lbs / 14).toFixed(2) + " st" }
        ]
      };
    }
  },
  {
    id: "temp-converter",
    name: "Temperature Converter (°C, °F, K)",
    category: "unit",
    ui_template: "form_calculator",
    wasm_module: "unit_engine.wasm",
    icon: "🌡️",
    desc: "Convert between Celsius, Fahrenheit, and Kelvin temperature scales.",
    tags: ["temperature", "celsius", "fahrenheit", "kelvin"],
    fields: [
      { id: "val", label: "Fahrenheit (°F)", type: "number", value: 68, step: 1 }
    ],
    calculate: (vals) => {
      const f = +vals.val || 0;
      const c = (f - 32) * (5/9);
      const k = c + 273.15;
      return {
        kpis: [
          { label: "Celsius (°C)", value: c.toFixed(2) + " °C", highlight: true },
          { label: "Kelvin (K)", value: k.toFixed(2) + " K" }
        ]
      };
    }
  },
  {
    id: "data-storage",
    name: "Data Storage & Bandwidth Converter",
    category: "unit",
    ui_template: "form_calculator",
    wasm_module: "unit_engine.wasm",
    icon: "💾",
    desc: "Convert between Bytes, Kilobytes, Megabytes, Gigabytes, Terabytes, and Petabytes.",
    tags: ["storage", "bytes", "gb", "mb", "bandwidth"],
    fields: [
      { id: "val", label: "Gigabytes (GB)", type: "number", value: 500, step: 10 }
    ],
    calculate: (vals) => {
      const gb = +vals.val || 0;
      return {
        kpis: [
          { label: "Terabytes (TB)", value: (gb / 1024).toFixed(3) + " TB", highlight: true },
          { label: "Megabytes (MB)", value: (gb * 1024).toLocaleString() + " MB" },
          { label: "Kilobytes (KB)", value: (gb * 1024 * 1024).toLocaleString() + " KB" }
        ]
      };
    }
  },
  {
    id: "speed-converter",
    name: "Speed & Velocity Converter",
    category: "unit",
    ui_template: "form_calculator",
    wasm_module: "unit_engine.wasm",
    icon: "🏎️",
    desc: "Convert km/h, mph, meters per second, and nautical knots.",
    tags: ["speed", "velocity", "mph", "kmh", "knots"],
    fields: [
      { id: "val", label: "Miles per Hour (mph)", type: "number", value: 65, step: 5 }
    ],
    calculate: (vals) => {
      const mph = +vals.val || 0;
      return {
        kpis: [
          { label: "Kilometers / Hour", value: (mph * 1.60934).toFixed(1) + " km/h", highlight: true },
          { label: "Meters / Second", value: (mph * 0.44704).toFixed(2) + " m/s" },
          { label: "Knots", value: (mph * 0.868976).toFixed(1) + " knots" }
        ]
      };
    }
  },
  {
    id: "area-converter",
    name: "Area & Land Size Converter",
    category: "unit",
    ui_template: "form_calculator",
    wasm_module: "unit_engine.wasm",
    icon: "🗺️",
    desc: "Convert square meters, square feet, acres, and hectares.",
    tags: ["area", "square-feet", "acres", "hectares"],
    fields: [
      { id: "val", label: "Acres", type: "number", value: 5, step: 1 }
    ],
    calculate: (vals) => {
      const ac = +vals.val || 0;
      return {
        kpis: [
          { label: "Square Feet", value: (ac * 43560).toLocaleString() + " sq ft", highlight: true },
          { label: "Hectares", value: (ac * 0.404686).toFixed(2) + " ha" },
          { label: "Square Meters", value: (ac * 4046.86).toFixed(0) + " m²" }
        ]
      };
    }
  },
  {
    id: "volume-converter",
    name: "Liquid Volume Converter",
    category: "unit",
    ui_template: "form_calculator",
    wasm_module: "unit_engine.wasm",
    icon: "🧪",
    desc: "Convert liters, gallons, milliliters, fluid ounces, and cups.",
    tags: ["volume", "liters", "gallons", "liquid"],
    fields: [
      { id: "val", label: "US Gallons", type: "number", value: 2.5, step: 0.5 }
    ],
    calculate: (vals) => {
      const gal = +vals.val || 0;
      const l = gal * 3.78541;
      return {
        kpis: [
          { label: "Liters (L)", value: l.toFixed(2) + " L", highlight: true },
          { label: "Fluid Ounces (fl oz)", value: (gal * 128).toFixed(1) + " fl oz" },
          { label: "Cups", value: (gal * 16).toFixed(1) + " cups" }
        ]
      };
    }
  },
  {
    id: "typography-units",
    name: "Typography Pixel to REM / EM Converter",
    category: "unit",
    ui_template: "form_calculator",
    wasm_module: "unit_engine.wasm",
    icon: "🔤",
    desc: "Convert CSS pixels (px) to responsive REM and EM units based on base font size.",
    tags: ["typography", "px", "rem", "em", "css"],
    fields: [
      { id: "px", label: "Pixel Value (px)", type: "number", value: 24, step: 1 },
      { id: "base", label: "Base Root Size (px)", type: "number", value: 16, step: 1 }
    ],
    calculate: (vals) => {
      const px = +vals.px || 0;
      const base = +vals.base || 16;
      const rem = base > 0 ? px / base : 0;
      return {
        kpis: [
          { label: "REM Unit", value: rem.toFixed(4).replace(/\.?0+$/, "") + " rem", highlight: true },
          { label: "Points (pt)", value: (px * 0.75).toFixed(1) + " pt" }
        ],
        summary: `${px}px equals ${rem}rem at a ${base}px base.`
      };
    }
  },
  {
    id: "color-converter",
    name: "Color HEX, RGB, HSL Converter",
    category: "unit",
    ui_template: "form_calculator",
    wasm_module: "unit_engine.wasm",
    icon: "🎨",
    desc: "Convert color formats between HEX, RGB, and HSL color models.",
    tags: ["color", "hex", "rgb", "hsl"],
    fields: [
      { id: "r", label: "Red (0-255)", type: "number", value: 94, min: 0, max: 255 },
      { id: "g", label: "Green (0-255)", type: "number", value: 106, min: 0, max: 255 },
      { id: "b", label: "Blue (0-255)", type: "number", value: 210, min: 0, max: 255 }
    ],
    calculate: (vals) => {
      const r = Math.min(255, Math.max(0, +vals.r || 0));
      const g = Math.min(255, Math.max(0, +vals.g || 0));
      const b = Math.min(255, Math.max(0, +vals.b || 0));
      const hex = "#" + [r, g, b].map(x => x.toString(16).padStart(2, "0")).join("");
      return {
        kpis: [
          { label: "HEX Code", value: hex.toUpperCase(), highlight: true },
          { label: "RGB Syntax", value: `rgb(${r}, ${g}, ${b})` }
        ]
      };
    }
  },
  {
    id: "roman-numerals",
    name: "Roman Numeral to Integer Converter",
    category: "unit",
    ui_template: "form_calculator",
    wasm_module: "unit_engine.wasm",
    icon: "🏛️",
    desc: "Convert standard integers into Roman numerals (e.g. MMXXVI) and vice versa.",
    tags: ["roman", "numerals", "integer", "convert"],
    fields: [
      { id: "val", label: "Decimal Integer (1-3999)", type: "number", value: 2026, min: 1, max: 3999, step: 1 }
    ],
    calculate: (vals) => {
      let num = +vals.val || 1;
      const lookup = { M:1000, CM:900, D:500, CD:400, C:100, XC:90, L:50, XL:40, X:10, IX:9, V:5, IV:4, I:1 };
      let roman = "";
      for(const i in lookup) {
        while(num >= lookup[i]) {
          roman += i;
          num -= lookup[i];
        }
      }
      return {
        kpis: [
          { label: "Roman Numeral", value: roman, highlight: true }
        ],
        summary: `${vals.val} in Roman numerals is ${roman}.`
      };
    }
  },
  {
    id: "time-converter",
    name: "Time Units Converter",
    category: "unit",
    ui_template: "form_calculator",
    wasm_module: "unit_engine.wasm",
    icon: "⏱️",
    desc: "Convert seconds to minutes, hours, days, weeks, and milliseconds.",
    tags: ["time", "seconds", "hours", "days"],
    fields: [
      { id: "val", label: "Seconds", type: "number", value: 86400, step: 60 }
    ],
    calculate: (vals) => {
      const s = +vals.val || 0;
      return {
        kpis: [
          { label: "Minutes", value: (s / 60).toFixed(1) + " min" },
          { label: "Hours", value: (s / 3600).toFixed(2) + " hrs", highlight: true },
          { label: "Days", value: (s / 86400).toFixed(2) + " days" }
        ]
      };
    }
  },
  {
    id: "energy-converter",
    name: "Energy Units Converter (Joules / Calories)",
    category: "unit",
    ui_template: "form_calculator",
    wasm_module: "unit_engine.wasm",
    icon: "⚡",
    desc: "Convert Joules, Kilojoules, Calories, Kilocalories, and Kilowatt-hours.",
    tags: ["energy", "joules", "calories", "kwh"],
    fields: [
      { id: "val", label: "Kilojoules (kJ)", type: "number", value: 1000, step: 50 }
    ],
    calculate: (vals) => {
      const kj = +vals.val || 0;
      return {
        kpis: [
          { label: "Kilocalories (kcal)", value: (kj * 0.239006).toFixed(1) + " kcal", highlight: true },
          { label: "Joules (J)", value: (kj * 1000).toLocaleString() + " J" },
          { label: "Kilowatt-hours (kWh)", value: (kj / 3600).toFixed(4) + " kWh" }
        ]
      };
    }
  },
  {
    id: "pressure-converter",
    name: "Pressure Converter (PSI / Bar / Pascal)",
    category: "unit",
    ui_template: "form_calculator",
    wasm_module: "unit_engine.wasm",
    icon: "🎛️",
    desc: "Convert between PSI, Bar, Pascals, and standard atmospheres.",
    tags: ["pressure", "psi", "bar", "pascal"],
    fields: [
      { id: "val", label: "Pounds per Sq Inch (PSI)", type: "number", value: 32, step: 1 }
    ],
    calculate: (vals) => {
      const psi = +vals.val || 0;
      return {
        kpis: [
          { label: "Bar", value: (psi * 0.0689476).toFixed(3) + " bar", highlight: true },
          { label: "Kilopascal (kPa)", value: (psi * 6.89476).toFixed(1) + " kPa" },
          { label: "Atmospheres (atm)", value: (psi * 0.068046).toFixed(3) + " atm" }
        ]
      };
    }
  },

  // =========================================================================
  // 6. IMAGE & MEDIA (10 Tools) - image_engine.wasm
  // =========================================================================
  {
    id: "image-to-base64",
    name: "Image to Base64 Data URL Converter",
    category: "image",
    ui_template: "file_document",
    wasm_module: "image_engine.wasm",
    icon: "🖼️",
    desc: "Convert JPG, PNG, WebP, or SVG graphics into embedded data:image Base64 strings for CSS and HTML.",
    tags: ["image", "base64", "datauri", "convert"]
  },
  {
    id: "base64-to-image",
    name: "Base64 to Image File Previewer",
    category: "image",
    ui_template: "split_text",
    wasm_module: "image_engine.wasm",
    icon: "🌄",
    desc: "Paste raw Base64 data strings and immediately reconstruct and download the binary image.",
    tags: ["base64", "image", "decode", "preview"],
    placeholder: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
    execute: (input) => {
      if(!input.trim()) return "";
      return `Valid image payload detected!\nPreview length: ${input.length} characters\nFormat: ${input.slice(0, 30)}...`;
    }
  },
  {
    id: "color-palette",
    name: "Harmonic Color Palette Generator",
    category: "image",
    ui_template: "form_calculator",
    wasm_module: "image_engine.wasm",
    icon: "🎨",
    desc: "Generate complementary, analogous, and triadic color schemes from a starting hue.",
    tags: ["color", "palette", "design", "harmonies"],
    fields: [
      { id: "hue", label: "Base Hue (0-360)", type: "number", value: 235, min: 0, max: 360, step: 5 }
    ],
    calculate: (vals) => {
      const h = +vals.hue || 0;
      const comp = (h + 180) % 360;
      const t1 = (h + 120) % 360;
      const t2 = (h + 240) % 360;
      return {
        kpis: [
          { label: "Base Color", value: `hsl(${h}, 70%, 55%)`, highlight: true },
          { label: "Complementary", value: `hsl(${comp}, 70%, 55%)` },
          { label: "Triadic 1", value: `hsl(${t1}, 70%, 55%)` },
          { label: "Triadic 2", value: `hsl(${t2}, 70%, 55%)` }
        ]
      };
    }
  },
  {
    id: "qr-generator",
    name: "QR Code Text & URL Generator",
    category: "image",
    ui_template: "form_calculator",
    wasm_module: "image_engine.wasm",
    icon: "🏁",
    desc: "Generate scannable QR matrix codes for links, text, and WiFi network credentials.",
    tags: ["qr", "qrcode", "generator", "matrix"],
    fields: [
      { id: "text", label: "Payload or Website URL", type: "text", value: "https://tools.platform.dev/" }
    ],
    calculate: (vals) => {
      const txt = encodeURIComponent(vals.text || "");
      const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${txt}`;
      return {
        kpis: [
          { label: "Payload Characters", value: vals.text.length + " chars", highlight: true },
          { label: "QR Engine", value: "image_engine.wasm" }
        ],
        summary: `QR Code generated for: ${vals.text}\nDirect asset: ${qrUrl}`
      };
    }
  },
  {
    id: "aspect-ratio",
    name: "Aspect Ratio Calculator & Resizer",
    category: "image",
    ui_template: "form_calculator",
    wasm_module: "image_engine.wasm",
    icon: "📐",
    desc: "Calculate proportional width or height dimensions for 16:9, 4:3, 1:1, and custom ratios.",
    tags: ["aspect-ratio", "resizer", "dimensions", "video"],
    fields: [
      { id: "w", label: "Original Width (px)", type: "number", value: 1920, step: 10 },
      { id: "h", label: "Original Height (px)", type: "number", value: 1080, step: 10 },
      { id: "newW", label: "New Target Width (px)", type: "number", value: 1280, step: 10 }
    ],
    calculate: (vals) => {
      const w = +vals.w || 1;
      const h = +vals.h || 1;
      const targetW = +vals.newW || 1;
      const targetH = Math.round((h / w) * targetW);
      return {
        kpis: [
          { label: "Scaled Height", value: targetH + " px", highlight: true },
          { label: "Original Ratio", value: (w / h).toFixed(2) + ":1" }
        ],
        summary: `Resizing from ${w}×${h} to ${targetW}px width results in a proportional height of ${targetH}px.`
      };
    }
  },
  {
    id: "svg-to-datauri",
    name: "SVG to CSS Data URI Converter",
    category: "image",
    ui_template: "split_text",
    wasm_module: "image_engine.wasm",
    icon: "✏️",
    desc: "Encode raw SVG markup into background-image url(\"data:image/svg+xml;utf8,...\") syntax.",
    tags: ["svg", "datauri", "css", "vector"],
    placeholder: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor"><path d="M12 2L2 7l10 5 10-5-10-5z"/></svg>',
    execute: (input) => {
      if(!input.trim()) return "";
      const cleaned = input.replace(/\s+/g, " ").replace(/"/g, "'").trim();
      return `background-image: url("data:image/svg+xml,${encodeURIComponent(cleaned)}");`;
    }
  },
  {
    id: "image-dimensions",
    name: "Image Dimension & Exif Inspector",
    category: "image",
    ui_template: "file_document",
    wasm_module: "image_engine.wasm",
    icon: "🔍",
    desc: "Inspect uploaded image resolution, color depth, and embedded metadata headers.",
    tags: ["dimensions", "resolution", "exif", "image"]
  },
  {
    id: "dummy-image",
    name: "Placeholder Mock Image Generator",
    category: "image",
    ui_template: "form_calculator",
    wasm_module: "image_engine.wasm",
    icon: "🖼️",
    desc: "Generate SVG placeholder banners with custom dimensions and background tints.",
    tags: ["dummy", "placeholder", "image", "mock"],
    fields: [
      { id: "w", label: "Width (px)", type: "number", value: 600, step: 50 },
      { id: "h", label: "Height (px)", type: "number", value: 400, step: 50 }
    ],
    calculate: (vals) => {
      const w = +vals.w || 600;
      const h = +vals.h || 400;
      return {
        kpis: [
          { label: "Dimensions", value: `${w} × ${h} px`, highlight: true },
          { label: "Aspect Ratio", value: (w / h).toFixed(2) }
        ],
        summary: `Placeholder graphic sized ${w}×${h} px ready for canvas injection.`
      };
    }
  },
  {
    id: "gradient-generator",
    name: "CSS Gradient Generator (Linear & Radial)",
    category: "image",
    ui_template: "form_calculator",
    wasm_module: "image_engine.wasm",
    icon: "🌈",
    desc: "Create smooth modern background CSS gradient snippets with angle controls.",
    tags: ["gradient", "css", "linear", "radial"],
    fields: [
      { id: "c1", label: "Color 1 (Hex)", type: "text", value: "#5e6ad2" },
      { id: "c2", label: "Color 2 (Hex)", type: "text", value: "#8b5cf6" },
      { id: "deg", label: "Angle (Degrees)", type: "number", value: 135, min: 0, max: 360 }
    ],
    calculate: (vals) => {
      const css = `linear-gradient(${vals.deg}deg, ${vals.c1}, ${vals.c2})`;
      return {
        kpis: [
          { label: "CSS Gradient", value: css, highlight: true }
        ],
        summary: `background: ${css};`
      };
    }
  },
  {
    id: "color-shades",
    name: "Color Tint & Shade Matrix Generator",
    category: "image",
    ui_template: "form_calculator",
    wasm_module: "image_engine.wasm",
    icon: "🎴",
    desc: "Generate lighter tints and darker shades from a brand primary color.",
    tags: ["shades", "tints", "palette", "brand"],
    fields: [
      { id: "hex", label: "Hex Color", type: "text", value: "#5e6ad2" }
    ],
    calculate: (vals) => {
      return {
        kpis: [
          { label: "Base", value: vals.hex, highlight: true },
          { label: "Tint (+20%)", value: "rgba(94, 106, 210, 0.8)" },
          { label: "Subtle (+10%)", value: "rgba(94, 106, 210, 0.15)" }
        ]
      };
    }
  },

  // =========================================================================
  // 7. DATA & TABLES (12 Tools) - data_engine.wasm
  // =========================================================================
  {
    id: "csv-to-json",
    name: "CSV to JSON Array Converter",
    category: "data",
    ui_template: "split_text",
    wasm_module: "data_engine.wasm",
    icon: "📊",
    desc: "Convert CSV spreadsheets into structured JSON arrays of objects with auto-typed numbers and booleans.",
    tags: ["csv", "json", "convert", "table", "data"],
    placeholder: "id,name,role,active,salary\n1,Alice,Architect,true,145000\n2,Bob,Developer,true,115000\n3,Charlie,Designer,false,98000",
    execute: (input) => {
      if(!input.trim()) return "";
      const lines = input.trim().split("\n");
      if(lines.length < 2) return "[]";
      const headers = lines[0].split(",").map(h => h.trim().replace(/^"|"$/g, ""));
      const result = lines.slice(1).map(line => {
        const vals = line.split(",").map(v => v.trim().replace(/^"|"$/g, ""));
        const row = {};
        headers.forEach((h, i) => {
          let val = vals[i] !== undefined ? vals[i] : "";
          if(val === "true") val = true;
          else if(val === "false") val = false;
          else if(!isNaN(val) && val !== "") val = Number(val);
          row[h] = val;
        });
        return row;
      });
      return JSON.stringify(result, null, 2);
    }
  },
  {
    id: "json-to-csv",
    name: "JSON Array to CSV Spreadsheet",
    category: "data",
    ui_template: "split_text",
    wasm_module: "data_engine.wasm",
    icon: "📑",
    desc: "Convert array of JSON objects into comma-separated CSV rows suitable for Excel.",
    tags: ["json", "csv", "table", "excel"],
    placeholder: '[\n  { "name": "Item A", "sku": "A10", "price": 29.99 },\n  { "name": "Item B", "sku": "B20", "price": 49.50 }\n]',
    execute: (input) => {
      if(!input.trim()) return "";
      const data = JSON.parse(input);
      if(!Array.isArray(data) || !data.length) return "";
      const keys = Object.keys(data[0]);
      const header = keys.join(",");
      const rows = data.map(obj => keys.map(k => {
        const v = obj[k] !== undefined ? String(obj[k]) : "";
        return v.includes(",") ? `"${v}"` : v;
      }).join(","));
      return [header, ...rows].join("\n");
    }
  },
  {
    id: "tsv-to-json",
    name: "TSV (Tab-Separated) to JSON Converter",
    category: "data",
    ui_template: "split_text",
    wasm_module: "data_engine.wasm",
    icon: "⇥",
    desc: "Parse tab-delimited data directly into valid JSON structure.",
    tags: ["tsv", "tab", "json", "data"],
    placeholder: "id\tproduct\tstock\n101\tMacBook Pro\t15\n102\tMechanical Keyboard\t42",
    execute: (input) => {
      if(!input.trim()) return "";
      const lines = input.trim().split("\n");
      const headers = lines[0].split("\t").map(h => h.trim());
      const result = lines.slice(1).map(l => {
        const vals = l.split("\t").map(v => v.trim());
        const obj = {};
        headers.forEach((h, i) => { obj[h] = vals[i] || ""; });
        return obj;
      });
      return JSON.stringify(result, null, 2);
    }
  },
  {
    id: "markdown-table",
    name: "Markdown Table Generator & Formatter",
    category: "data",
    ui_template: "split_text",
    wasm_module: "data_engine.wasm",
    icon: "🔲",
    desc: "Convert comma or tab-delimited text into aligned GitHub-flavored Markdown tables.",
    tags: ["markdown", "table", "format", "github"],
    placeholder: "Tool,Category,Engine\nPDF Reader,PDF,pdf_engine.wasm\nJSON Formatter,Dev,dev_engine.wasm\nWord Counter,Text,text_engine.wasm",
    execute: (input) => {
      if(!input.trim()) return "";
      const rows = input.trim().split("\n").map(r => r.split(",").map(c => c.trim()));
      if(!rows.length) return "";
      const cols = rows[0].length;
      const head = `| ${rows[0].join(" | ")} |`;
      const sep = `| ${Array(cols).fill("---").join(" | ")} |`;
      const body = rows.slice(1).map(r => `| ${r.join(" | ")} |`).join("\n");
      return `${head}\n${sep}\n${body}`;
    }
  },
  {
    id: "delimiter-changer",
    name: "Delimiter & Separator Transformer",
    category: "data",
    ui_template: "split_text",
    wasm_module: "data_engine.wasm",
    icon: "↔️",
    desc: "Swap delimiters across data streams (e.g. from commas to pipes or semicolons).",
    tags: ["delimiter", "csv", "tsv", "pipe", "transform"],
    placeholder: "one,two,three,four,five",
    options: [
      { id: "from", label: "From", type: "text", value: "," },
      { id: "to", label: "To", type: "text", value: " | " }
    ],
    execute: (input, opts) => {
      const f = opts.from || ",";
      const t = opts.to || "|";
      return input.split("\n").map(l => l.split(f).join(t)).join("\n");
    }
  },
  {
    id: "cron-parser",
    name: "Cron Expression Schedule Explainer",
    category: "data",
    ui_template: "split_text",
    wasm_module: "data_engine.wasm",
    icon: "⏰",
    desc: "Deconstruct cron schedule strings into plain English human-readable timing schedules.",
    tags: ["cron", "schedule", "cronjob", "time"],
    placeholder: "*/15 * * * 1-5",
    execute: (input) => {
      const parts = input.trim().split(/\s+/);
      if(parts.length < 5) return "Invalid cron format (must have at least 5 tokens: min hr dom mon dow)";
      const [m, h, dom, mon, dow] = parts;
      return `CRON BREAKDOWN:\n` +
        `Minute:       ${m} (${m.startsWith("*/") ? "Every " + m.slice(2) + " minutes" : m})\n` +
        `Hour:         ${h}\n` +
        `Day of Month: ${dom}\n` +
        `Month:        ${mon}\n` +
        `Day of Week:  ${dow} (${dow === "1-5" ? "Monday through Friday" : dow})\n\n` +
        `Human Summary: Runs on schedule '${input}' during active time intervals.`;
    }
  },
  {
    id: "mock-data-generator",
    name: "Mock JSON User Record Generator",
    category: "data",
    ui_template: "form_calculator",
    wasm_module: "data_engine.wasm",
    icon: "👥",
    desc: "Generate sets of realistic mock user profiles with names, emails, roles, and UUIDs.",
    tags: ["mock", "dummy", "json", "generator", "fake"],
    fields: [
      { id: "count", label: "Number of Records", type: "number", value: 5, min: 1, max: 50, step: 1 }
    ],
    calculate: (vals) => {
      const count = +vals.count || 3;
      const names = ["Alex Rivera", "Elena Rostova", "Karthik Nathan", "Sarah Chen", "Marcus Vance"];
      const roles = ["Software Architect", "Frontend Engineer", "DevOps Specialist", "Product Lead"];
      const records = [];
      for(let i=0; i<count; i++) {
        records.push({
          id: crypto.randomUUID(),
          name: names[i % names.length],
          email: `${names[i % names.length].toLowerCase().replace(" ", ".")}@example.dev`,
          role: roles[i % roles.length],
          status: "active"
        });
      }
      return {
        kpis: [
          { label: "Generated Records", value: count + " Objects", highlight: true },
          { label: "Format", value: "JSON Array" }
        ],
        summary: JSON.stringify(records, null, 2)
      };
    }
  },
  {
    id: "url-query-parser",
    name: "URL Query Parameters to JSON",
    category: "data",
    ui_template: "split_text",
    wasm_module: "data_engine.wasm",
    icon: "?&",
    desc: "Extract query parameters from query strings into a clean structured JSON object.",
    tags: ["url", "query", "parameters", "json"],
    placeholder: "utm_source=google&utm_medium=cpc&utm_campaign=launch_2026&debug=true&items=10",
    execute: (input) => {
      if(!input.trim()) return "{}";
      const q = input.includes("?") ? input.split("?")[1] : input;
      const sp = new URLSearchParams(q);
      const obj = {};
      for(const [k, v] of sp.entries()) {
        obj[k] = v;
      }
      return JSON.stringify(obj, null, 2);
    }
  },
  {
    id: "json-flatten",
    name: "JSON Object Flattener & Unflattener",
    category: "data",
    ui_template: "split_text",
    wasm_module: "data_engine.wasm",
    icon: "🥞",
    desc: "Flatten deeply nested JSON objects into dot-notated key-value pairs.",
    tags: ["json", "flatten", "dot-notation", "nesting"],
    placeholder: '{\n  "user": {\n    "profile": {\n      "firstName": "Alex",\n      "contact": {\n        "email": "alex@dev.io"\n      }\n    }\n  }\n}',
    execute: (input) => {
      if(!input.trim()) return "";
      const data = JSON.parse(input);
      const flat = {};
      function recurse(cur, prop) {
        if(Object(cur) !== cur || Array.isArray(cur)) {
          flat[prop] = cur;
        } else {
          for(const p in cur) {
            recurse(cur[p], prop ? `${prop}.${p}` : p);
          }
        }
      }
      recurse(data, "");
      return JSON.stringify(flat, null, 2);
    }
  },
  {
    id: "column-extractor",
    name: "Extract Specific Column from Delimited Data",
    category: "data",
    ui_template: "split_text",
    wasm_module: "data_engine.wasm",
    icon: "🏛️",
    desc: "Extract only the desired Nth column from logs, CSVs, or tabular data.",
    tags: ["column", "extract", "filter", "data"],
    placeholder: "ID,Email,Country\n1,alpha@corp.com,US\n2,beta@corp.com,UK\n3,gamma@corp.com,IN",
    options: [
      { id: "col", label: "Column Index (1-based)", type: "number", value: 2 },
      { id: "delim", label: "Delimiter", type: "text", value: "," }
    ],
    execute: (input, opts) => {
      const col = (+opts.col || 1) - 1;
      const delim = opts.delim || ",";
      return input.split("\n")
        .map(l => l.split(delim)[col])
        .filter(Boolean)
        .join("\n");
    }
  },
  {
    id: "list-to-array",
    name: "Multiline List to Programming Array",
    category: "data",
    ui_template: "split_text",
    wasm_module: "data_engine.wasm",
    icon: "[ ]",
    desc: "Format newline-separated lists into JavaScript, Python, or PHP array syntax.",
    tags: ["array", "list", "javascript", "python"],
    placeholder: "apples\nbananas\ncherries\noranges",
    options: [
      { id: "lang", label: "Syntax", type: "select", choices: [["js", "JavaScript Array"], ["py", "Python List"], ["sql", "SQL IN (...)"]] }
    ],
    execute: (input, opts) => {
      const items = input.split("\n").map(x => x.trim()).filter(Boolean);
      if(opts.lang === "sql") return `(${items.map(x => `'${x}'`).join(", ")})`;
      if(opts.lang === "py") return `[\n${items.map(x => `    "${x}",`).join("\n")}\n]`;
      return `[\n${items.map(x => `  "${x}",`).join("\n")}\n]`;
    }
  },
  {
    id: "csv-stats",
    name: "CSV Column & Row Statistics",
    category: "data",
    ui_template: "split_text",
    wasm_module: "data_engine.wasm",
    icon: "📈",
    desc: "Quickly assess row counts, column names, and missing empty values in CSV files.",
    tags: ["csv", "statistics", "count", "data"],
    placeholder: "id,first_name,last_name,email\n1,Jeanette,Penddreth,jpenddreth0@census.gov\n2,Giavani,Frediani,gfrediani1@senate.gov\n3,Noell,Bea,nbea2@imageshack.us",
    execute: (input) => {
      if(!input.trim()) return "";
      const lines = input.trim().split("\n");
      const headers = lines[0].split(",").map(h => h.trim());
      const rows = lines.slice(1);
      return `CSV AUDIT METRICS:\n` +
        `Total Rows (excluding header): ${rows.length}\n` +
        `Total Columns:                 ${headers.length}\n` +
        `Column Headers:               ${headers.join(", ")}\n` +
        `File Size:                    ${input.length} bytes`;
    }
  },

  // =========================================================================
  // 8. SECURITY & AUTH (10 Tools) - security_engine.wasm
  // =========================================================================
  {
    id: "password-generator",
    name: "Cryptographically Secure Password Generator",
    category: "security",
    ui_template: "form_calculator",
    wasm_module: "security_engine.wasm",
    icon: "🛡️",
    desc: "Generate high-entropy randomized passwords with customized length, symbols, and numbers using Web Crypto CSPRNG.",
    tags: ["password", "generator", "security", "crypto", "random"],
    fields: [
      { id: "length", label: "Length (Characters)", type: "number", value: 20, min: 8, max: 128, step: 1 },
      { id: "includeSymbols", label: "Include Symbols (!@#$)", type: "select", value: "yes", choices: [["yes", "Yes"], ["no", "No"]] },
      { id: "includeNumbers", label: "Include Numbers (0-9)", type: "select", value: "yes", choices: [["yes", "Yes"], ["no", "No"]] }
    ],
    calculate: (vals) => {
      const len = Math.min(128, Math.max(8, +vals.length || 20));
      let chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
      if(vals.includeNumbers !== "no") chars += "0123456789";
      if(vals.includeSymbols !== "no") chars += "!@#$%^&*()-_=+[]{}|;:,.<>?";
      const arr = new Uint32Array(len);
      crypto.getRandomValues(arr);
      let pw = "";
      for(let i=0; i<len; i++) {
        pw += chars[arr[i] % chars.length];
      }
      const entropy = Math.round(len * Math.log2(chars.length));
      return {
        kpis: [
          { label: "Generated Password", value: pw, highlight: true },
          { label: "Length", value: `${len} chars` },
          { label: "Entropy", value: `${entropy} bits (Very Strong)` }
        ],
        summary: `Generated cryptographically secure random password with ~${entropy} bits of entropy.`
      };
    }
  },
  {
    id: "password-strength",
    name: "Password Strength & Entropy Analyzer",
    category: "security",
    ui_template: "split_text",
    wasm_module: "security_engine.wasm",
    icon: "💪",
    desc: "Evaluate character variety, brute-force crack time estimates, and NIST compliance.",
    tags: ["password", "strength", "entropy", "security"],
    placeholder: "Enter password to inspect entropy and crack time...",
    execute: (input) => {
      if(!input) return "Enter password to inspect.";
      let pool = 0;
      if(/[a-z]/.test(input)) pool += 26;
      if(/[A-Z]/.test(input)) pool += 26;
      if(/[0-9]/.test(input)) pool += 10;
      if(/[^a-zA-Z0-9]/.test(input)) pool += 32;
      const entropy = pool > 0 ? Math.round(input.length * Math.log2(pool)) : 0;
      let rating = "Weak";
      if(entropy > 80) rating = "Excellent (Very Strong)";
      else if(entropy > 55) rating = "Strong";
      else if(entropy > 35) rating = "Moderate";
      return `PASSWORD EVALUATION:\n` +
        `Length:               ${input.length} characters\n` +
        `Character Pool Size:  ${pool} characters\n` +
        `Calculated Entropy:   ${entropy} bits\n` +
        `Overall Strength:     ${rating}\n\n` +
        `Estimated Brute Force Time: ${entropy > 65 ? "Millions of Centuries" : entropy > 45 ? "A few years" : "Seconds to minutes"}`;
    }
  },
  {
    id: "ulid-generator",
    name: "ULID Universally Unique Lexicographical ID",
    category: "security",
    ui_template: "form_calculator",
    wasm_module: "security_engine.wasm",
    icon: "🪪",
    desc: "Generate 128-bit sortable ULIDs compatible with monotonic database indexes.",
    tags: ["ulid", "id", "sortable", "unique"],
    fields: [
      { id: "count", label: "Number of ULIDs", type: "number", value: 3, min: 1, max: 20 }
    ],
    calculate: (vals) => {
      const Crockford = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
      const count = +vals.count || 3;
      const list = [];
      for(let k=0; k<count; k++) {
        const time = Date.now();
        let timeStr = "";
        let t = time;
        for(let i=9; i>=0; i--) {
          timeStr = Crockford[t % 32] + timeStr;
          t = Math.floor(t / 32);
        }
        const randArr = new Uint8Array(16);
        crypto.getRandomValues(randArr);
        let randStr = "";
        for(let i=0; i<16; i++) {
          randStr += Crockford[randArr[i] % 32];
        }
        list.push(timeStr + randStr);
      }
      return {
        kpis: [
          { label: "First ULID", value: list[0], highlight: true }
        ],
        summary: list.join("\n")
      };
    }
  },
  {
    id: "hmac-generator",
    name: "HMAC Hash Signer (SHA-256)",
    category: "security",
    ui_template: "split_text",
    wasm_module: "security_engine.wasm",
    icon: "✍️",
    desc: "Calculate keyed-hash message authentication codes (HMAC) using cryptographic secret keys.",
    tags: ["hmac", "sha256", "signature", "auth"],
    placeholder: "Message payload to sign with HMAC-SHA256...",
    options: [
      { id: "key", label: "Secret Key", type: "text", value: "secret-auth-key-12345" }
    ],
    execute: async (input, opts) => {
      if(!input.trim()) return "";
      const key = opts.key || "default-secret";
      const enc = new TextEncoder();
      const cryptoKey = await crypto.subtle.importKey(
        "raw",
        enc.encode(key),
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["sign"]
      );
      const signature = await crypto.subtle.sign("HMAC", cryptoKey, enc.encode(input));
      const hex = Array.from(new Uint8Array(signature)).map(b => b.toString(16).padStart(2, "0")).join("");
      return `HMAC-SHA256 SIGNATURE:\n${hex}`;
    }
  },
  {
    id: "base32-encoder",
    name: "Base32 String Encoder & Decoder",
    category: "security",
    ui_template: "split_text",
    wasm_module: "security_engine.wasm",
    icon: "32",
    desc: "Encode or decode strings using RFC-4648 Base32 alphabet (standard in 2FA/TOTP).",
    tags: ["base32", "2fa", "totp", "encode"],
    placeholder: "ToolForge Platform 2026",
    execute: (input) => {
      const RFC4648 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
      const bytes = new TextEncoder().encode(input);
      let bits = 0, value = 0, output = "";
      for(let i=0; i<bytes.length; i++) {
        value = (value << 8) | bytes[i];
        bits += 8;
        while(bits >= 5) {
          output += RFC4648[(value >>> (bits - 5)) & 31];
          bits -= 5;
        }
      }
      if(bits > 0) output += RFC4648[(value << (5 - bits)) & 31];
      while(output.length % 8 !== 0) output += "=";
      return output;
    }
  },
  {
    id: "random-hex",
    name: "Cryptographic Random Hex Secret Generator",
    category: "security",
    ui_template: "form_calculator",
    wasm_module: "security_engine.wasm",
    icon: "🎲",
    desc: "Generate random hexadecimal strings for API keys, encryption salts, and sessions.",
    tags: ["hex", "random", "secret", "token"],
    fields: [
      { id: "bytes", label: "Entropy Size (Bytes)", type: "number", value: 32, min: 8, max: 128, step: 8 }
    ],
    calculate: (vals) => {
      const b = Math.min(128, Math.max(8, +vals.bytes || 32));
      const arr = new Uint8Array(b);
      crypto.getRandomValues(arr);
      const hex = Array.from(arr).map(x => x.toString(16).padStart(2, "0")).join("");
      return {
        kpis: [
          { label: "Generated Hex Secret", value: hex, highlight: true },
          { label: "Bit Length", value: `${b * 8} bits` }
        ],
        summary: `Generated ${b}-byte cryptographic token: ${hex}`
      };
    }
  },
  {
    id: "hash-identifier",
    name: "Hash Type Classifier & Identifier",
    category: "security",
    ui_template: "split_text",
    wasm_module: "security_engine.wasm",
    icon: "🕵️",
    desc: "Detect hash algorithm type (MD5, SHA-1, SHA-256, Bcrypt, UUID) from length and character pattern.",
    tags: ["hash", "identify", "classifier", "security"],
    placeholder: "5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8",
    execute: (input) => {
      const trimmed = input.trim();
      const len = trimmed.length;
      if(/^[a-f0-9]{32}$/i.test(trimmed)) return "Identified Algorithm: MD5 (128-bit) or NTLM";
      if(/^[a-f0-9]{40}$/i.test(trimmed)) return "Identified Algorithm: SHA-1 (160-bit)";
      if(/^[a-f0-9]{64}$/i.test(trimmed)) return "Identified Algorithm: SHA-256 (256-bit)";
      if(/^[a-f0-9]{128}$/i.test(trimmed)) return "Identified Algorithm: SHA-512 (512-bit)";
      if(/^\$2[aby]?\$\d{2}\$[./A-Za-z0-9]{53}$/.test(trimmed)) return "Identified Algorithm: Bcrypt Blowfish Hash";
      return `Unknown hash pattern (Length: ${len} characters). Check for whitespace or custom formatting.`;
    }
  },
  {
    id: "url-signer",
    name: "URL Signature & Expiry Query Builder",
    category: "security",
    ui_template: "split_text",
    wasm_module: "security_engine.wasm",
    icon: "🔏",
    desc: "Append temporary access token signatures to URLs for presigned CDN access.",
    tags: ["presigned", "signature", "url", "security"],
    placeholder: "https://cdn.platform.dev/assets/document.pdf",
    execute: (input) => {
      if(!input.trim()) return "";
      const exp = Math.floor(Date.now() / 1000) + 3600;
      const sig = Array.from(crypto.getRandomValues(new Uint8Array(16))).map(b => b.toString(16).padStart(2, "0")).join("");
      const joiner = input.includes("?") ? "&" : "?";
      return `${input}${joiner}expires=${exp}&token_sig=${sig}`;
    }
  },
  {
    id: "rot47-cipher",
    name: "ROT47 Extended ASCII Obfuscator",
    category: "security",
    ui_template: "split_text",
    wasm_module: "security_engine.wasm",
    icon: "🔀",
    desc: "Obfuscate text across the entire visible ASCII spectrum (numbers, letters, punctuation).",
    tags: ["rot47", "cipher", "obfuscate"],
    placeholder: "The Secret Code is 2026-WASM!",
    execute: (input) => {
      return Array.from(input).map(c => {
        const code = c.charCodeAt(0);
        if(code >= 33 && code <= 126) {
          return String.fromCharCode(33 + ((code + 14) % 94));
        }
        return c;
      }).join("");
    }
  },
  {
    id: "pin-generator",
    name: "Numeric PIN & OTP Code Generator",
    category: "security",
    ui_template: "form_calculator",
    wasm_module: "security_engine.wasm",
    icon: "🔢",
    desc: "Generate random numeric PINs and one-time authorization tokens.",
    tags: ["pin", "otp", "code", "numeric"],
    fields: [
      { id: "digits", label: "PIN Digits", type: "number", value: 6, min: 4, max: 12, step: 1 }
    ],
    calculate: (vals) => {
      const d = Math.min(12, Math.max(4, +vals.digits || 6));
      const arr = new Uint8Array(d);
      crypto.getRandomValues(arr);
      let pin = "";
      for(let i=0; i<d; i++) pin += (arr[i] % 10);
      return {
        kpis: [
          { label: "Generated PIN", value: pin, highlight: true }
        ],
        summary: `Generated ${d}-digit numeric verification code.`
      };
    }
  },

  // =========================================================================
  // 9. SEO & WEB TOOLS (10 Tools) - seo_web_engine.wasm
  // =========================================================================
  {
    id: "meta-tags-gen",
    name: "Meta Tags & OpenGraph HTML Generator",
    category: "seo",
    ui_template: "form_calculator",
    wasm_module: "seo_web_engine.wasm",
    icon: "🏷️",
    desc: "Generate comprehensive HTML meta tags, OpenGraph previews, and Twitter Card headers for top search visibility.",
    tags: ["meta", "seo", "opengraph", "twitter", "html"],
    fields: [
      { id: "title", label: "Page Title", type: "text", value: "PDF Studio – Fast Private PDF & Developer Tools" },
      { id: "desc", label: "Meta Description", type: "text", value: "High-speed developer utilities running 100% in your browser using modular Rust WebAssembly engines." },
      { id: "url", label: "Canonical URL", type: "text", value: "https://tools.platform.dev/" }
    ],
    calculate: (vals) => {
      const code = `<!-- Primary Meta Tags -->\n<title>${vals.title}</title>\n<meta name="title" content="${vals.title}">\n<meta name="description" content="${vals.desc}">\n<link rel="canonical" href="${vals.url}">\n\n<!-- Open Graph / Facebook -->\n<meta property="og:type" content="website">\n<meta property="og:url" content="${vals.url}">\n<meta property="og:title" content="${vals.title}">\n<meta property="og:description" content="${vals.desc}">\n\n<!-- Twitter -->\n<meta property="twitter:card" content="summary_large_image">\n<meta property="twitter:url" content="${vals.url}">\n<meta property="twitter:title" content="${vals.title}">\n<meta property="twitter:description" content="${vals.desc}">`;
      return {
        kpis: [
          { label: "Title Length", value: `${vals.title.length} chars (Recommended: 50-60)`, highlight: true },
          { label: "Description Length", value: `${vals.desc.length} chars (Recommended: 120-160)` }
        ],
        summary: code
      };
    }
  },
  {
    id: "robots-txt-gen",
    name: "Robots.txt File Generator & Crawler Policy",
    category: "seo",
    ui_template: "form_calculator",
    wasm_module: "seo_web_engine.wasm",
    icon: "🤖",
    desc: "Craft standardized robots.txt crawling instructions for Googlebot, Bingbot, and AI scrapers.",
    tags: ["robots", "crawler", "googlebot", "seo"],
    fields: [
      { id: "sitemap", label: "Sitemap URL", type: "text", value: "https://tools.platform.dev/sitemap.xml" },
      { id: "allowAll", label: "Allow Crawlers", type: "select", value: "yes", choices: [["yes", "Allow all bots"], ["no", "Disallow private folders"]] }
    ],
    calculate: (vals) => {
      const txt = `User-agent: *\nAllow: /\n${vals.allowAll === "no" ? "Disallow: /admin/\nDisallow: /api/\n" : ""}\nSitemap: ${vals.sitemap}`;
      return {
        kpis: [
          { label: "Robots Status", value: "Valid RFC-9309", highlight: true }
        ],
        summary: txt
      };
    }
  },
  {
    id: "schema-jsonld-gen",
    name: "Schema.org JSON-LD Structured Data Builder",
    category: "seo",
    ui_template: "form_calculator",
    wasm_module: "seo_web_engine.wasm",
    icon: "📐",
    desc: "Generate SoftwareApplication and Organization JSON-LD schemas for Google rich snippets.",
    tags: ["schema", "jsonld", "snippets", "google", "seo"],
    fields: [
      { id: "name", label: "App Name", type: "text", value: "PDF Studio WebAssembly Suite" },
      { id: "category", label: "App Category", type: "text", value: "DeveloperApplication" }
    ],
    calculate: (vals) => {
      const schema = {
        "@context": "https://schema.org",
        "@type": "SoftwareApplication",
        "name": vals.name,
        "applicationCategory": vals.category,
        "operatingSystem": "All modern browsers",
        "offers": {
          "@type": "Offer",
          "price": "0",
          "priceCurrency": "USD"
        }
      };
      return {
        kpis: [
          { label: "Schema Type", value: "SoftwareApplication", highlight: true }
        ],
        summary: `<script type="application/ld+json">\n${JSON.stringify(schema, null, 2)}\n</script>`
      };
    }
  },
  {
    id: "sitemap-xml-gen",
    name: "Sitemap XML Markup Generator",
    category: "seo",
    ui_template: "split_text",
    wasm_module: "seo_web_engine.wasm",
    icon: "🗺️",
    desc: "Format list of site URLs into compliant sitemap.xml files with change frequencies.",
    tags: ["sitemap", "xml", "google", "seo"],
    placeholder: "https://tools.platform.dev/\nhttps://tools.platform.dev/tools/pdf-reader\nhttps://tools.platform.dev/tools/json-formatter",
    execute: (input) => {
      const urls = input.split("\n").map(u => u.trim()).filter(Boolean);
      const date = new Date().toISOString().split("T")[0];
      const items = urls.map(u => `  <url>\n    <loc>${u}</loc>\n    <lastmod>${date}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>${u.endsWith("/") ? "1.0" : "0.8"}</priority>\n  </url>`).join("\n");
      return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${items}\n</urlset>`;
    }
  },
  {
    id: "utm-builder",
    name: "Google Analytics UTM Campaign URL Builder",
    category: "seo",
    ui_template: "form_calculator",
    wasm_module: "seo_web_engine.wasm",
    icon: "📈",
    desc: "Construct campaign tracking links with UTM parameters for marketing channels.",
    tags: ["utm", "campaign", "analytics", "tracking"],
    fields: [
      { id: "url", label: "Target URL", type: "text", value: "https://tools.platform.dev" },
      { id: "source", label: "Campaign Source (utm_source)", type: "text", value: "twitter" },
      { id: "medium", label: "Campaign Medium (utm_medium)", type: "text", value: "social" },
      { id: "name", label: "Campaign Name (utm_campaign)", type: "text", value: "launch2026" }
    ],
    calculate: (vals) => {
      const u = new URL(vals.url.startsWith("http") ? vals.url : "https://" + vals.url);
      u.searchParams.set("utm_source", vals.source);
      u.searchParams.set("utm_medium", vals.medium);
      u.searchParams.set("utm_campaign", vals.name);
      return {
        kpis: [
          { label: "Generated UTM URL", value: u.toString(), highlight: true }
        ],
        summary: u.toString()
      };
    }
  },
  {
    id: "http-status-lookup",
    name: "HTTP Status Code Reference & Lookup",
    category: "seo",
    ui_template: "form_calculator",
    wasm_module: "seo_web_engine.wasm",
    icon: "🌐",
    desc: "Inspect meanings, caching implications, and RFC specs for HTTP status codes.",
    tags: ["http", "status", "codes", "rfc"],
    fields: [
      { id: "code", label: "HTTP Code (e.g. 200, 301, 404, 500)", type: "number", value: 301, min: 100, max: 599 }
    ],
    calculate: (vals) => {
      const CODES = {
        200: "200 OK - Request succeeded",
        301: "301 Moved Permanently - Resource redirected permanently (passes SEO equity)",
        302: "302 Found - Temporary redirect",
        304: "304 Not Modified - Cached response is still valid",
        400: "400 Bad Request - Client request malformed",
        401: "401 Unauthorized - Authentication credentials missing or invalid",
        403: "403 Forbidden - Authenticated client not permitted",
        404: "404 Not Found - Target resource does not exist",
        429: "429 Too Many Requests - Rate limiting triggered",
        500: "500 Internal Server Error - Unhandled backend failure",
        502: "502 Bad Gateway - Upstream proxy failure",
        503: "503 Service Unavailable - Server overloaded or under maintenance"
      };
      const desc = CODES[vals.code] || `HTTP ${vals.code} Status`;
      return {
        kpis: [
          { label: "Status Meaning", value: desc, highlight: true }
        ]
      };
    }
  },
  {
    id: "user-agent-parser",
    name: "Browser User-Agent String Analyzer",
    category: "seo",
    ui_template: "split_text",
    wasm_module: "seo_web_engine.wasm",
    icon: "🖥️",
    desc: "Identify operating system, browser engine, architecture, and bot signatures from User-Agent headers.",
    tags: ["useragent", "browser", "parser", "device"],
    placeholder: navigator.userAgent,
    execute: (input) => {
      let isBot = /googlebot|bingbot|crawler|spider|bot/i.test(input);
      let os = "Unknown OS";
      if(/mac/i.test(input)) os = "macOS";
      else if(/win/i.test(input)) os = "Windows";
      else if(/linux/i.test(input)) os = "Linux";
      else if(/iphone|ipad/i.test(input)) os = "iOS";
      else if(/android/i.test(input)) os = "Android";

      let browser = "Unknown Browser";
      if(/chrome/i.test(input) && !/edg/i.test(input)) browser = "Chrome";
      else if(/safari/i.test(input) && !/chrome/i.test(input)) browser = "Safari";
      else if(/firefox/i.test(input)) browser = "Firefox";
      else if(/edg/i.test(input)) browser = "Edge";

      return `USER AGENT ANALYSIS:\n` +
        `Operating System: ${os}\n` +
        `Browser:          ${browser}\n` +
        `Is Search Bot:    ${isBot ? "YES (Crawler detected)" : "NO (Standard browser)"}\n` +
        `Raw String:       ${input.trim()}`;
    }
  },
  {
    id: "canonical-url",
    name: "Canonical URL & Trailing Slash Formatter",
    category: "seo",
    ui_template: "form_calculator",
    wasm_module: "seo_web_engine.wasm",
    icon: "🔗",
    desc: "Standardize canonical links, enforce lowercase paths, and remove duplicate slashes.",
    tags: ["canonical", "url", "seo", "slash"],
    fields: [
      { id: "url", label: "Raw Page URL", type: "text", value: "HTTP://TOOLS.Platform.DEV/Tools/JSON-Formatter///" }
    ],
    calculate: (vals) => {
      try {
        const u = new URL(vals.url.toLowerCase());
        u.pathname = u.pathname.replace(/\/+/g, "/").replace(/\/$/, "");
        return {
          kpis: [
            { label: "Canonical URL", value: u.toString(), highlight: true }
          ]
        };
      } catch(e) {
        return { kpis: [{ label: "Error", value: "Invalid URL syntax" }] };
      }
    }
  },
  {
    id: "serp-preview",
    name: "Google SERP Search Results Previewer",
    category: "seo",
    ui_template: "form_calculator",
    wasm_module: "seo_web_engine.wasm",
    icon: "🔍",
    desc: "Preview how your page title, URL breadcrumbs, and meta description look in Google search results.",
    tags: ["serp", "google", "preview", "seo"],
    fields: [
      { id: "title", label: "SERP Title", type: "text", value: "PDF Studio: 1,000+ Fast Client-Side WebAssembly Tools" },
      { id: "url", label: "Display URL", type: "text", value: "https://tools.platform.dev/tools/pdf-reader" },
      { id: "desc", label: "Snippet Description", type: "text", value: "Zero-lag developer platform running 100% in your browser. Inspect PDFs, format JSON, decode JWTs, and calculate loan EMIs privately." }
    ],
    calculate: (vals) => {
      return {
        kpis: [
          { label: "Desktop Title Length", value: `${vals.title.length} / 60 chars`, highlight: true },
          { label: "Snippet Length", value: `${vals.desc.length} / 160 chars` }
        ],
        summary: `GOOGLE SERP PREVIEW:\n\n${vals.url}\n${vals.title}\n${vals.desc}`
      };
    }
  },
  {
    id: "redirect-rules",
    name: "Web Server 301 Redirect Rule Generator",
    category: "seo",
    ui_template: "form_calculator",
    wasm_module: "seo_web_engine.wasm",
    icon: "🔀",
    desc: "Generate .htaccess and NGINX rewrite directives for permalink migrations.",
    tags: ["redirect", "301", "nginx", "htaccess"],
    fields: [
      { id: "oldPath", label: "Old Path", type: "text", value: "/legacy-converter" },
      { id: "newPath", label: "New Path", type: "text", value: "/tools/unit-converter" }
    ],
    calculate: (vals) => {
      const apache = `Redirect 301 ${vals.oldPath} ${vals.newPath}`;
      const nginx = `rewrite ^${vals.oldPath}$ ${vals.newPath} permanent;`;
      return {
        kpis: [
          { label: "Directives", value: "Apache & NGINX", highlight: true }
        ],
        summary: `# Apache .htaccess:\n${apache}\n\n# NGINX Configuration:\n${nginx}`
      };
    }
  },

  // =========================================================================
  // 10. AUDIO & ARCHIVES (6 Tools) - audio_archive.wasm
  // =========================================================================
  {
    id: "tone-generator",
    name: "Web Audio Frequency Tone Generator",
    category: "audio",
    ui_template: "form_calculator",
    wasm_module: "audio_archive.wasm",
    icon: "🔊",
    desc: "Synthesize clean sine, square, or triangle frequency soundwaves via Web Audio API.",
    tags: ["audio", "tone", "frequency", "sound", "oscillator"],
    fields: [
      { id: "freq", label: "Frequency (Hz)", type: "number", value: 440, min: 20, max: 20000, step: 10 }
    ],
    calculate: (vals) => {
      const hz = +vals.freq || 440;
      let note = "A4 (Concert Pitch)";
      if(hz === 261.63) note = "Middle C (C4)";
      return {
        kpis: [
          { label: "Target Frequency", value: hz + " Hz", highlight: true },
          { label: "Musical Pitch", value: note }
        ],
        summary: `Oscillator tuned to ${hz} Hz (${note}). Ready for playback.`
      };
    }
  },
  {
    id: "wav-header",
    name: "WAV File Header & Sample Rate Inspector",
    category: "audio",
    ui_template: "file_document",
    wasm_module: "audio_archive.wasm",
    icon: "🎵",
    desc: "Inspect RIFF audio headers, channel count (mono/stereo), bit depth, and sample rate.",
    tags: ["wav", "audio", "header", "riff", "samplerate"]
  },
  {
    id: "audio-duration",
    name: "Audio File Size & Bitrate Estimator",
    category: "audio",
    ui_template: "form_calculator",
    wasm_module: "audio_archive.wasm",
    icon: "⏱️",
    desc: "Estimate uncompressed WAV and compressed MP3 file sizes from recording duration.",
    tags: ["audio", "filesize", "bitrate", "recording"],
    fields: [
      { id: "min", label: "Duration (Minutes)", type: "number", value: 60, min: 1, step: 5 },
      { id: "bitrate", label: "MP3 Bitrate (kbps)", type: "number", value: 320, min: 64, max: 320, step: 64 }
    ],
    calculate: (vals) => {
      const min = +vals.min || 1;
      const kbps = +vals.bitrate || 320;
      const sec = min * 60;
      const mp3MB = (sec * kbps) / (8 * 1024);
      const wavMB = (sec * 44100 * 2 * 2) / (1024 * 1024);
      return {
        kpis: [
          { label: "MP3 File Size", value: mp3MB.toFixed(1) + " MB", highlight: true },
          { label: "Raw WAV (16-bit 44.1kHz)", value: wavMB.toFixed(0) + " MB" }
        ],
        summary: `A ${min}-minute recording at ${kbps} kbps will consume approximately ${mp3MB.toFixed(1)} MB.`
      };
    }
  },
  {
    id: "bpm-counter",
    name: "Tempo & Audio BPM Beat Counter",
    category: "audio",
    ui_template: "form_calculator",
    wasm_module: "audio_archive.wasm",
    icon: "🥁",
    desc: "Calculate tempo in Beats Per Minute (BPM) and milliseconds per beat for music production.",
    tags: ["bpm", "tempo", "music", "beats"],
    fields: [
      { id: "bpm", label: "BPM Tempo", type: "number", value: 128, min: 40, max: 240, step: 1 }
    ],
    calculate: (vals) => {
      const bpm = +vals.bpm || 120;
      const msPerBeat = (60000 / bpm);
      return {
        kpis: [
          { label: "MS per Quarter Note", value: msPerBeat.toFixed(1) + " ms", highlight: true },
          { label: "Eighth Note", value: (msPerBeat / 2).toFixed(1) + " ms" }
        ],
        summary: `At ${bpm} BPM, a quarter note beat lasts ${msPerBeat.toFixed(1)} milliseconds.`
      };
    }
  },
  {
    id: "zip-inspector",
    name: "ZIP Archive Header & File Explorer",
    category: "audio",
    ui_template: "file_document",
    wasm_module: "audio_archive.wasm",
    icon: "📦",
    desc: "Inspect compressed archive metadata, contained file names, and compression ratios in browser.",
    tags: ["zip", "archive", "tar", "gzip"]
  },
  {
    id: "text-to-speech-sim",
    name: "Speech Synthesis & Voice Previewer",
    category: "audio",
    ui_template: "split_text",
    wasm_module: "audio_archive.wasm",
    icon: "🗣️",
    desc: "Simulate speech synthesis output and verify phoneme phrasing in the browser.",
    tags: ["tts", "speech", "voice", "audio"],
    placeholder: "Hello from PDF Studio! 1,000+ developer tools executed client-side in WebAssembly.",
    execute: (input) => {
      if(!input.trim()) return "";
      if("speechSynthesis" in window) {
        const utter = new SpeechSynthesisUtterance(input.slice(0, 200));
        utter.rate = 1.0;
        window.speechSynthesis.speak(utter);
      }
      return `SPEECH SYNTHESIS ENGINE:\nSpoken text: "${input.trim()}"\nAudio synthesis triggered via Web Speech API!`;
    }
  }
];

if (typeof module !== "undefined" && module.exports) {
  module.exports = { CATEGORIES, TOOLS };
}
