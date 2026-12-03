#!/usr/bin/env node

/**
 * AU-10-2: minifica public/app.js PE LOC cu esbuild (AST, nu regex) — ruleaza DOAR in build-ul
 * Vercel (`npm run build`). NU rula local: rescrie sursa.
 *
 * Fara bundling si fara `format` → app.js ramane script clasic: numele de nivel inalt (functiile
 * chemate din onclick="…" in index.html, ex. setCalView, showAutoBackups) NU se redenumesc;
 * se scurteaza doar variabilele locale, se scot spatiile si comentariile.
 * Transformarea e testata pe sursa reala in tests/minify-js.test.js.
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { minifyAppJs } from "./minify-js-lib.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const appPath = path.join(__dirname, "../public/app.js");
const original = fs.readFileSync(appPath, "utf-8");
const out = minifyAppJs(original);
fs.writeFileSync(appPath, out, "utf-8");
console.log(
  `[MINIFY-JS] app.js: ${(original.length / 1024).toFixed(0)} KB → ${(out.length / 1024).toFixed(0)} KB (${((1 - out.length / original.length) * 100).toFixed(1)}%)`,
);
