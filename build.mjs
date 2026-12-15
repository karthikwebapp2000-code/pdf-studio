import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const distDir = path.join(rootDir, "dist");

const PUBLIC_FILES = [
  "index.html",
  "tools-catalog.js",
  "tools-expanded.js",
  "tools-1000.js",
  "pages-content.js",
  "studio-pdf.js",
  "bg-remover-engine.js",
  "ai-portrait-studio-engine.js",
  "studio-image.js",
  "studio-verify.js",
  "firebase-client.js",
  "firebase-applet-config.json",
  "tools.json",
  "tool-registry.json",
  "sitemap.xml",
  "robots.txt"
];

fs.rmSync(distDir, { recursive: true, force: true });
fs.mkdirSync(distDir, { recursive: true });

let copied = 0;
for (const file of PUBLIC_FILES) {
  const src = path.join(rootDir, file);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, path.join(distDir, file));
    copied++;
  }
}

console.log(`Build complete: ${copied} static assets copied to dist/`);
