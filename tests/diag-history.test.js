// V4-I4 — istoricul diagnosticelor foto pe specie/pom (blocul DIAG-HISTORY din app.js)
import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import vm from "vm";
import { fileURLToPath } from "url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const APP = fs.readFileSync(path.join(ROOT, "public/app.js"), "utf-8").replace(/\r\n/g, "\n");
const HTML = fs.readFileSync(path.join(ROOT, "public/index.html"), "utf-8");
const m = APP.match(/\/\/ DIAG-HISTORY:start\n([\s\S]*?)\/\/ DIAG-HISTORY:end/);
if (!m) throw new Error("Markerii DIAG-HISTORY lipsesc din app.js");
const ctx = {};
vm.createContext(ctx);
vm.runInContext(m[1], ctx);
const { diagSummary, addDiagHistory, diagHistoryFor, DIAG_HISTORY_MAX } = ctx;

describe("istoricul diagnosticelor", () => {
  it("rezumat: spatii comprimate, max 280 caractere, taiat la cuvant", () => {
    expect(diagSummary("  Rapan \n\n pe   frunze ")).toBe("Rapan pe frunze");
    const lung = diagSummary("cuvant ".repeat(100));
    expect(lung.length).toBeLessThanOrEqual(280);
    expect(lung.endsWith("…")).toBe(true);
    expect(lung).not.toMatch(/cuv…$/);
    expect(diagSummary(null)).toBe("");
  });
  it("cel mai nou primul, plafonat la 100", () => {
    let list = [];
    for (let i = 0; i < 105; i++) list = addDiagHistory(list, { id: i }, DIAG_HISTORY_MAX);
    expect(list).toHaveLength(100);
    expect(list[0].id).toBe(104);
    expect(addDiagHistory("stricat", { id: 1 }).length).toBe(1);
  });
  it("filtrare pe specie", () => {
    const l = [{ speciesId: "cires" }, { speciesId: "visin" }, null, { speciesId: "cires" }];
    expect(diagHistoryFor(l, "cires")).toHaveLength(2);
    expect(diagHistoryFor(null, "cires")).toHaveLength(0);
  });
  it("legaturi: salvare dupa diagnostic reusit, lista in fereastra, cheie in backup, escapeHtml", () => {
    expect(HTML).toContain('id="diagHistory"');
    expect(APP).toMatch(/if \(prefix === "diag" && activeSpeciesId\) \{[\s\S]{0,400}recordDiagnosis\(/);
    expect(APP).toMatch(/"livada-diag-history", \/\/ istoricul diagnosticelor/);
    const r = APP.match(/function renderDiagHistory\(speciesId\) \{[\s\S]*?\n\}/)[0];
    expect(r).toContain("escapeHtml(e.summary");
    expect(r).toContain("escapeHtml(e.model");
  });
});
