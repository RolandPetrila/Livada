// V3-N13 — alertele personale: pragurile utilizatorului pe prognoza de 3 zile (blocul ALERT-RULES)
import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import vm from "vm";
import { fileURLToPath } from "url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const APP = fs.readFileSync(path.join(ROOT, "public/app.js"), "utf-8").replace(/\r\n/g, "\n");
const HTML = fs.readFileSync(path.join(ROOT, "public/index.html"), "utf-8");
const m = APP.match(/\/\/ ALERT-RULES:start\n([\s\S]*?)\/\/ ALERT-RULES:end/);
if (!m) throw new Error("Markerii ALERT-RULES lipsesc din app.js");
const ctx = {};
vm.createContext(ctx);
vm.runInContext(m[1], ctx);
const { sanitizeAlertRules, evaluateAlertRules } = ctx;

const DAILY = {
  time: ["2027-04-09", "2027-04-10", "2027-04-11", "2027-04-12"],
  temperature_2m_min: [5, 1.5, -1, 3],
  temperature_2m_max: [15, 18, 12, 31],
  precipitation_sum: [0, 12, 3, 0],
  wind_speed_10m_max: [10, 20, 45, 15],
};
const plain = (x) => JSON.parse(JSON.stringify(x));

describe("sanitizeAlertRules", () => {
  it("pastreaza doar regulile cunoscute, numerice si in interval", () => {
    expect(plain(sanitizeAlertRules({ frostMin: "2", rainMin: 10, windMax: "", foo: 3, heatMax: 99 }))).toEqual({
      frostMin: 2,
      rainMin: 10,
    });
    expect(plain(sanitizeAlertRules(null))).toEqual({});
    expect(plain(sanitizeAlertRules({ frostMin: "abc" }))).toEqual({});
  });
});

describe("evaluateAlertRules", () => {
  it("prima zi (de azi incolo) care atinge pragul, cate una pe regula", () => {
    const a = plain(evaluateAlertRules({ frostMin: 2, rainMin: 10, windMax: 40 }, DAILY, "2027-04-10"));
    expect(a.map((x) => x.key)).toEqual(["frostMin:2027-04-10", "rainMin:2027-04-10", "windMax:2027-04-11"]);
    expect(a[0].text).toBe("Minimă sub 2 °C azi: prognoză 1.5 °C");
    expect(a[2].text).toContain("11.04");
  });
  it("zilele trecute nu conteaza; fara reguli → nimic", () => {
    expect(plain(evaluateAlertRules({ heatMax: 30 }, DAILY, "2027-04-10")).map((x) => x.date)).toEqual(["2027-04-12"]);
    expect(evaluateAlertRules({}, DAILY, "2027-04-10")).toHaveLength(0);
    expect(evaluateAlertRules({ frostMin: 2 }, null, "2027-04-10")).toHaveLength(0);
  });
  it("valori lipsa in prognoza sunt sarite", () => {
    const d = { ...DAILY, temperature_2m_min: [null, null, null, null] };
    expect(evaluateAlertRules({ frostMin: 2 }, d, "2027-04-09")).toHaveLength(0);
  });
});

describe("legatura cu aplicatia", () => {
  it("butonul „Alertele mele”, formularul si cheia in backup", () => {
    expect(HTML).toContain('onclick="showAlertRules()"');
    expect(HTML).toContain('id="alertRulesForm"');
    expect(APP).toMatch(/"livada-alert-rules", \/\/ pragurile alertelor personale/);
  });
  it("textul alertei e trecut prin escapeHtml in Azi", () => {
    expect(APP).toContain("<strong>Alerta ta:</strong> ' +\n              escapeHtml(a.text)");
  });
});
