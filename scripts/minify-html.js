#!/usr/bin/env node

/**
 * Minifica CSS/JS inline din public/index.html, PE LOC (ruleaza doar in build-ul Vercel).
 * NU rula local: rescrie sursa. Transformarile sunt in scripts/minify-lib.js (testate).
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { minifyHtml } from "./minify-lib.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const htmlPath = path.join(__dirname, "../public/index.html");
const original = fs.readFileSync(htmlPath, "utf-8");

console.log(
  `[MINIFY] Original size: ${(original.length / 1024 / 1024).toFixed(2)} MB`,
);

const html = minifyHtml(original, console.log);

fs.writeFileSync(htmlPath, html, "utf-8");

console.log(
  `[MINIFY] Final size: ${(html.length / 1024 / 1024).toFixed(2)} MB`,
);
console.log(
  `[MINIFY] Reduction: ${((1 - html.length / original.length) * 100).toFixed(1)}%`,
);
console.log("[MINIFY] ✅ Minified index.html successfully");
