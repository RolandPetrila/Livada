// V3-N12 — predictorul de irigare: bilantul ET0 × Kc − ploaia utila (blocul IRIG din app.js)
import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import vm from "vm";
import { fileURLToPath } from "url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const APP = fs.readFileSync(path.join(ROOT, "public/app.js"), "utf-8").replace(/\r\n/g, "\n");
const HTML = fs.readFileSync(path.join(ROOT, "public/index.html"), "utf-8");
const m = APP.match(/\/\/ IRIG:start\n([\s\S]*?)\/\/ IRIG:end/);
if (!m) throw new Error("Markerii IRIG lipsesc din app.js");
const ctx = {};
vm.createContext(ctx);
vm.runInContext(m[1], ctx);
const { irrigationBalance } = ctx;

// 7 zile trecute + 7 viitoare (ca Open-Meteo cu past_days=7&forecast_days=7)
function daily(et0, rain, start = "2027-07-01") {
  const [y, mo, d] = start.split("-").map(Number);
  const time = Array.from({ length: 14 }, (_, i) =>
    new Date(Date.UTC(y, mo - 1, d + i)).toISOString().slice(0, 10),
  );
  return { time, et0_fao_evapotranspiration: et0, precipitation_sum: rain };
}
const TODAY = "2027-07-08";

describe("irrigationBalance", () => {
  it("iulie, fara ploaie, ET0 5 mm/zi → deficit 7×5×0.9 pe fiecare saptamana", () => {
    const b = irrigationBalance(daily(Array(14).fill(5), Array(14).fill(0)), TODAY);
    expect(b.sezon).toBe(true);
    expect(b.kc).toBe(0.9);
    expect(b.trecut).toMatchObject({ etc: 31.5, ploaie: 0, deficit: 31.5, zile: 7 });
    expect(b.viitor.deficit).toBe(31.5);
    expect(b.total).toBe(63);
    expect(b.nivel).toBe("necesar");
    expect(b.litriTanar).toBe(252);
  });
  it("ploaie sub 2 mm nu conteaza; peste 2 mm conteaza 80%", () => {
    const rain = [1.9, 1.9, 1.9, 1.9, 1.9, 1.9, 1.9, 10, 0, 0, 0, 0, 0, 0];
    const b = irrigationBalance(daily(Array(14).fill(1), rain), TODAY);
    expect(b.trecut.ploaie).toBe(0);
    expect(b.viitor.ploaie).toBe(8);
  });
  it("ploaia multa nu da deficit negativ (fara surplus reportat)", () => {
    const b = irrigationBalance(daily(Array(14).fill(2), Array(14).fill(20)), TODAY);
    expect(b.trecut.deficit).toBe(0);
    expect(b.total).toBe(0);
    expect(b.nivel).toBe("ok");
  });
  it("noiembrie–martie: in afara sezonului, fara calcul", () => {
    expect(irrigationBalance(daily(Array(14).fill(1), Array(14).fill(0), "2026-11-26"), "2026-12-03")).toMatchObject({
      sezon: false,
      month: 12,
    });
  });
  it("valori lipsa (null) sunt sarite, fara exceptii", () => {
    const et = Array(14).fill(3);
    et[2] = null;
    const b = irrigationBalance(daily(et, Array(14).fill(null)), TODAY);
    expect(b.trecut.zile).toBe(6);
    expect(irrigationBalance(null, TODAY).total).toBe(0);
  });
  it("fereastra Meteo are locul pentru predictor si il incarca la deschidere", () => {
    expect(HTML).toContain('id="meteoIrigare"');
    expect(APP).toMatch(/if \(name === "meteo"\) \{\n\s+initMeteo\(\);\n\s+loadIrrigationPredictor\(\);/);
    expect(APP).toContain("past_days=7&forecast_days=7");
  });
});
