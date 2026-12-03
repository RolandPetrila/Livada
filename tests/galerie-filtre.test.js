// V4-E5 — filtrele galeriei: an, pom (din pathname), zile cu diagnostic (blocul GAL-FILTER)
import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import vm from "vm";
import { fileURLToPath } from "url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const APP = fs.readFileSync(path.join(ROOT, "public/app.js"), "utf-8").replace(/\r\n/g, "\n");
const HTML = fs.readFileSync(path.join(ROOT, "public/index.html"), "utf-8");
const m = APP.match(/\/\/ GAL-FILTER:start\n([\s\S]*?)\/\/ GAL-FILTER:end/);
if (!m) throw new Error("Markerii GAL-FILTER lipsesc din app.js");
const ctx = {};
vm.createContext(ctx);
vm.runInContext(m[1], ctx);
const { galleryFacets, filterGalleryPhotos, galPhotoTree } = ctx;
const plain = (x) => JSON.parse(JSON.stringify(x));

// ore la pranz UTC → aceeasi zi in orice fus (CI ruleaza in UTC)
const P = [
  { url: "a", pathname: "livada/photos/cires/c1__1.jpg", uploadedAt: "2026-05-10T12:00:00Z" },
  { url: "b", pathname: "livada/photos/cires/2.jpg", uploadedAt: "2026-06-01T12:00:00Z" },
  { url: "c", pathname: "livada/photos/cires/c2__3.jpg", uploadedAt: "2025-07-15T12:00:00Z" },
  { url: "d", pathname: "livada/photos/cires/c1__4.jpg", uploadedAt: "2025-08-20T12:00:00Z" },
];
const urls = (l) => plain(l).map((p) => p.url);

describe("filtrele galeriei", () => {
  it("pomul din pathname (treeId__timestamp)", () => {
    expect(galPhotoTree(P[0])).toBe("c1");
    expect(galPhotoTree(P[1])).toBe("");
    expect(galPhotoTree({})).toBe("");
  });
  it("valorile de filtru = doar cele prezente", () => {
    expect(plain(galleryFacets(P))).toEqual({ years: ["2026", "2025"], trees: ["c1", "c2"], noTree: true });
    expect(plain(galleryFacets([]))).toEqual({ years: [], trees: [], noTree: false });
  });
  it("an, pom, fara pom, zile cu diagnostic — combinate", () => {
    expect(urls(filterGalleryPhotos(P, { year: "2025" }))).toEqual(["c", "d"]);
    expect(urls(filterGalleryPhotos(P, { tree: "c1" }))).toEqual(["a", "d"]);
    expect(urls(filterGalleryPhotos(P, { tree: "__none" }))).toEqual(["b"]);
    expect(urls(filterGalleryPhotos(P, { year: "2026", tree: "c1" }))).toEqual(["a"]);
    expect(urls(filterGalleryPhotos(P, { diag: true }, { "2025-07-15": true }))).toEqual(["c"]);
    expect(urls(filterGalleryPhotos(P, {}))).toHaveLength(4);
    expect(urls(filterGalleryPhotos(null, { year: "2026" }))).toEqual([]);
  });
  it("legaturi: locul filtrelor in galerie, filtrele pornesc goale la deschidere", () => {
    expect(HTML).toContain('id="galFilters"');
    expect(APP).toMatch(/function openGalleryModal\(\) \{[\s\S]{0,200}_galFilter = \{ year: "", tree: "", diag: false \}/);
  });
});
