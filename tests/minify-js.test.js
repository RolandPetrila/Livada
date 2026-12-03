// AU-10-2 — minificarea app.js (esbuild, in build-ul Vercel): pe sursa REALA verificam ca
// functiile chemate din onclick="…" (index.html si HTML-ul generat in app.js) raman cu acelasi nume.
import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { minifyAppJs } from "../scripts/minify-js-lib.js";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const APP = fs.readFileSync(path.join(ROOT, "public/app.js"), "utf-8");
const HTML = fs.readFileSync(path.join(ROOT, "public/index.html"), "utf-8");
const MIN = minifyAppJs(APP);

// numele chemate din atribute on*="nume(" — din index.html si din sirurile HTML din app.js
function handlerNames(src) {
  const out = new Set();
  for (const m of src.matchAll(/\bon(?:click|change|input|submit|keydown)\s*=\s*\\?["']\s*([A-Za-z_$][\w$]*)\s*\(/g)) {
    out.add(m[1]);
  }
  return out;
}
const NAMES = new Set([...handlerNames(HTML), ...handlerNames(APP)]);
const TOP_LEVEL = new Set(
  [...APP.matchAll(/^(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/gm)].map((m) => m[1]),
);

describe("minificarea app.js (AU-10-2)", () => {
  it("rezultatul e JavaScript valid si mult mai mic", () => {
    expect(() => new Function(MIN)).not.toThrow();
    expect(MIN.length).toBeLessThan(APP.length * 0.75);
  });

  it("toate functiile de nivel inalt chemate din onclick raman definite cu acelasi nume", () => {
    const folosite = [...NAMES].filter((n) => TOP_LEVEL.has(n));
    expect(folosite.length).toBeGreaterThan(40); // setCalView, showAutoBackups, backupData…
    const lipsa = folosite.filter((n) => !new RegExp(`function ${n.replace(/\$/g, "\\$")}\\(`).test(MIN));
    expect(lipsa).toEqual([]);
  });

  it("variabilele globale folosite din alte scripturi/teste raman (var de nivel inalt)", () => {
    for (const v of ["BACKUP_KEYS", "SPECIES", "calView", "_meteoCache"]) {
      expect(MIN, v).toMatch(new RegExp(`\\b${v}\\b`));
    }
  });

  it("diacriticele raman text (charset utf8), nu escape-uri", () => {
    for (const t of ["Plan Livadă", "Alertele tale au fost salvate.", "Copii automate pe acest telefon"]) {
      expect(APP, t).toContain(t);
      expect(MIN, t).toContain(t);
    }
  });

  it("build-ul ruleaza minificarea inainte de node --check", () => {
    const pkg = JSON.parse(fs.readFileSync(path.join(ROOT, "package.json"), "utf-8"));
    expect(pkg.scripts.build).toMatch(/minify-js\.js && node --check public\/app\.js$/);
  });
});
