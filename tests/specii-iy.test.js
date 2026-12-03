// AU-3-1 — sectiunile I–Y ale speciilor, incarcate la cerere (public/specii/<tab>.html)
// si puse in memoria offline de service worker (cache pe SPECII_VERSION).
import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import vm from "vm";
import crypto from "crypto";
import { spawnSync } from "child_process";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const lf = (s) => s.replace(/\r\n/g, "\n");
const read = (p) => lf(fs.readFileSync(path.join(ROOT, p), "utf-8"));

const APP = read("public/app.js");
const SW = read("public/sw.js");
const LITERE = "IJKLMNOPQRSTUVWXY".split("");

function appBlock() {
  const m = APP.match(/\/\/ SPECII-IY:start\n([\s\S]*?)\/\/ SPECII-IY:end/);
  if (!m) throw new Error("Markerii SPECII-IY lipsesc din app.js");
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(m[1], ctx);
  return ctx;
}
function swBlock() {
  const m = SW.match(/\/\/ SPECII:start[^\n]*\n([\s\S]*?)\/\/ SPECII:end/);
  if (!m) throw new Error("Blocul SPECII lipseste din sw.js");
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(m[1].replace(/\bconst /g, "var "), ctx);
  return ctx;
}

const { SPECII_IY_TABS, isSpeciiFragment } = appBlock();
const { SPECII_VERSION, SPECII_FILES } = swBlock();

describe("fragmentele public/specii/*.html", () => {
  it("20 de specii, aceeasi lista in app.js, sw.js si pe disc", () => {
    expect(SPECII_IY_TABS).toHaveLength(20);
    expect([...SPECII_FILES]).toEqual(SPECII_IY_TABS.map((t) => `/specii/${t}.html`));
    const pe_disc = fs.readdirSync(path.join(ROOT, "public/specii")).sort();
    expect(pe_disc).toEqual(SPECII_IY_TABS.map((t) => `${t}.html`).sort());
  });

  it("fiecare tab de specie din index.html are fragment", () => {
    const html = read("public/index.html");
    for (const t of SPECII_IY_TABS) expect(html, t).toContain(`class="tab-content" id="${t}"`);
  });

  for (const tab of [
    "cires", "visin", "cais", "piersic", "prun", "migdal", "par-clapp", "par-williams",
    "par-hosui", "par-napoca", "mar-florina", "mar-golden", "zmeur", "zmeur-galben",
    "mur", "mur-copac", "afin", "alun", "rodiu", "kaki",
  ]) {
    it(`${tab}: marker, sectiunile I–Y in ordine, pliate, fara markdown sau script`, () => {
      const t = read(`public/specii/${tab}.html`);
      expect(isSpeciiFragment(t, tab)).toBe(true);
      const litere = [...t.matchAll(/<h2 class="section-title collapsed">([A-Z])\./g)].map((m) => m[1]);
      expect(litere).toEqual(LITERE);
      expect(t).not.toMatch(/\*\*|^#{1,4} /m);
      expect(t).not.toMatch(/<script|onerror=|javascript:/i);
      expect(t).not.toMatch(/section-title collapsed">[A-H]\./); // A–H raman in index.html
    });
  }

  it("SPECII_VERSION din sw.js = hash-ul fragmentelor (memoria offline se reinnoieste la schimbare)", () => {
    const h = crypto.createHash("sha256");
    for (const f of SPECII_FILES) h.update(read(`public${f}`), "utf8");
    expect(SPECII_VERSION).toBe(h.digest("hex").slice(0, 12));
  });
});

describe("isSpeciiFragment (app.js)", () => {
  it("accepta fragmentul tab-ului cerut, respinge index.html (rewrite Vercel) si alt tab", () => {
    const cires = read("public/specii/cires.html");
    expect(isSpeciiFragment(cires, "cires")).toBe(true);
    expect(isSpeciiFragment(cires, "visin")).toBe(false);
    expect(isSpeciiFragment("<!DOCTYPE html><html>…", "cires")).toBe(false);
    expect(isSpeciiFragment(undefined, "cires")).toBe(false);
  });
});

// AU-3-2 — A–H regenerate din content/*.md la 11 specii cu versiunea veche, scurta (+ Zmeur Galben, AU-3-5)
describe("sectiunile A–H generate (AU-3-2)", () => {
  const html = read("public/index.html");
  const tabHtml = (id) => {
    const start = html.indexOf(`<div class="tab-content" id="${id}">`);
    const next = html.indexOf('<div class="tab-content" id="', start + 10);
    return html.slice(start, next > 0 ? next : undefined);
  };
  const GENERATE = [
    "migdal", "par-clapp", "par-williams", "par-hosui", "par-napoca",
    "mar-florina", "mar-golden", "zmeur", "zmeur-galben", "mur", "afin", "alun",
  ];
  for (const id of GENERATE) {
    it(`${id}: A–H o singura data, in ordine, fara markdown ramas`, () => {
      const t = tabHtml(id);
      const litere = [...t.matchAll(/<h2 class="section-title[^"]*">\s*([A-H])\d?\./g)].map((m) => m[1]);
      expect(litere.join("")).toBe("ABCDEFGH");
      expect(t).not.toMatch(/\*\*|^\s*#{2,4} /m);
      expect(t).not.toContain("livada-iy:"); // I–Y raman in fragmente
    });
  }
  it("sectiunile scrise de mana din afara A–H raman (Afin: acidifierea solului; Surse)", () => {
    expect(tabHtml("afin")).toContain("SECTIUNE SPECIALA: Acidifiere Sol");
    expect(tabHtml("migdal")).toContain("Surse: SCDP Constanta");
  });
});

describe("generatorul e la zi cu content/*.md", () => {
  const py = ["python3", "python"].find(
    (bin) => spawnSync(bin, ["--version"], { encoding: "utf-8" }).status === 0,
  );
  it.skipIf(!py)("python -I scripts/md_to_html.py --verifica → nimic invechit", () => {
    const r = spawnSync(py, ["-I", "scripts/md_to_html.py", "--verifica"], {
      cwd: ROOT,
      encoding: "utf-8",
    });
    expect(r.stdout + r.stderr).not.toContain("INVECHIT");
    expect(r.status).toBe(0);
  });
});
