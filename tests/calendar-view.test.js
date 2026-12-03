// V4-E3 — calendarul pe Lună / Săptămână / Zi: functiile pure din blocul CAL-VIEW al app.js
// (date locale, inceputul saptamanii, navigarea, fazele de tratament, meteo pe zi).
import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import vm from "vm";
import { spawnSync } from "child_process";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.join(__dirname, "..");
const lf = (s) => s.replace(/\r\n/g, "\n");
const APP = lf(fs.readFileSync(path.join(ROOT, "public/app.js"), "utf-8"));
const HTML = lf(fs.readFileSync(path.join(ROOT, "public/index.html"), "utf-8"));

const BLOCK = (() => {
  const m = APP.match(/\/\/ CAL-VIEW:start[^\n]*\n([\s\S]*?)\/\/ CAL-VIEW:end/);
  if (!m) throw new Error("Markerii CAL-VIEW lipsesc din app.js");
  return m[1];
})();
const ctx = {};
vm.createContext(ctx);
vm.runInContext(BLOCK, ctx);
const { calIso, calParseIso, calWeekStart, calShift, calTreatmentsOn, calMeteoFor, calWeekTitle } =
  ctx;

// TREATMENTS_CAL real, din app.js
const TREATMENTS = (() => {
  const m = APP.match(/const TREATMENTS_CAL = (\[[\s\S]*?\n\]);/);
  if (!m) throw new Error("TREATMENTS_CAL lipseste");
  return vm.runInNewContext(m[1]);
})();
const MONTHS = vm.runInNewContext(APP.match(/const MONTHS_RO = (\[[\s\S]*?\]);/)[1]);

const D = (y, m, d) => new Date(y, m - 1, d); // constructor LOCAL (CI ruleaza in UTC)
const iso = (d) => calIso(d);

describe("date locale", () => {
  it("calIso foloseste data locala, calParseIso face drumul invers", () => {
    expect(calIso(D(2026, 12, 3))).toBe("2026-12-03");
    expect(calIso(D(2027, 1, 1))).toBe("2027-01-01");
    expect(iso(calParseIso("2027-03-28"))).toBe("2027-03-28");
  });
  it("calParseIso respinge texte gresite si zile inexistente", () => {
    for (const s of ["", null, undefined, "2026-13-01", "2026-02-31", "03.12.2026", "2026-1-5"]) {
      expect(calParseIso(s), String(s)).toBeNull();
    }
  });
});

describe("inceputul saptamanii = luni", () => {
  it("duminica apartine saptamanii care a inceput luni (nu urmatoarei)", () => {
    expect(iso(calWeekStart(D(2026, 12, 6)))).toBe("2026-11-30"); // duminica
    expect(iso(calWeekStart(D(2026, 11, 30)))).toBe("2026-11-30"); // luni
    expect(iso(calWeekStart(D(2026, 12, 3)))).toBe("2026-11-30"); // joi
  });
  it("saptamana peste Anul Nou", () => {
    expect(iso(calWeekStart(D(2027, 1, 1)))).toBe("2026-12-28");
    expect(calWeekTitle(D(2026, 12, 28), MONTHS)).toBe("28 Decembrie 2026 – 3 Ianuarie 2027");
  });
  it("titlul saptamanii: o luna / doua luni", () => {
    expect(calWeekTitle(D(2026, 12, 7), MONTHS)).toBe("7 – 13 Decembrie 2026");
    expect(calWeekTitle(D(2026, 11, 30), MONTHS)).toBe("30 Noiembrie – 6 Decembrie 2026");
  });
});

describe("navigarea (calShift)", () => {
  it("luna: aceeasi zi, limitata la lungimea lunii (31 ian → 28 feb, nu 3 mar)", () => {
    expect(iso(calShift("month", D(2027, 1, 31), 1))).toBe("2027-02-28");
    expect(iso(calShift("month", D(2028, 1, 31), 1))).toBe("2028-02-29");
    expect(iso(calShift("month", D(2027, 3, 31), -1))).toBe("2027-02-28");
    expect(iso(calShift("month", D(2026, 12, 3), 1))).toBe("2027-01-03");
    expect(iso(calShift("month", D(2027, 1, 15), -1))).toBe("2026-12-15");
  });
  it("saptamana ±7 zile, ziua ±1, peste capat de an", () => {
    expect(iso(calShift("week", D(2026, 12, 28), 1))).toBe("2027-01-04");
    expect(iso(calShift("week", D(2027, 1, 4), -1))).toBe("2026-12-28");
    expect(iso(calShift("day", D(2026, 12, 31), 1))).toBe("2027-01-01");
    expect(iso(calShift("day", D(2027, 3, 1), -1))).toBe("2027-02-28");
  });
  it("nu modifica data primita", () => {
    const d = D(2026, 12, 3);
    calShift("week", d, 1);
    expect(iso(d)).toBe("2026-12-03");
  });
});

// Ora de vara in Romania: 2027-03-28 si 2027-10-31. Rulam in Europe/Bucharest intr-un proces
// separat (vitest/CI ruleaza in UTC, unde trecerea nu exista).
describe("schimbarea orei (Europe/Bucharest)", () => {
  it("saptamanile si zilele din jurul 28 mar / 31 oct 2027 raman corecte", () => {
    const script =
      BLOCK +
      `
      const D = (y, m, d) => new Date(y, m - 1, d);
      const out = {
        ws1: calIso(calWeekStart(D(2027, 3, 28))),
        next1: calIso(calShift("week", D(2027, 3, 22), 1)),
        day1: calIso(calShift("day", D(2027, 3, 28), 1)),
        ws2: calIso(calWeekStart(D(2027, 10, 31))),
        next2: calIso(calShift("week", D(2027, 10, 25), 1)),
        day2: calIso(calShift("day", D(2027, 10, 31), -1)),
        tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
      };
      process.stdout.write(JSON.stringify(out));`;
    const r = spawnSync(process.execPath, ["-e", script], {
      env: { ...process.env, TZ: "Europe/Bucharest" },
      encoding: "utf-8",
    });
    expect(r.status, r.stderr).toBe(0);
    const out = JSON.parse(r.stdout);
    expect(out.tz).toBe("Europe/Bucharest"); // altfel testul n-ar verifica nimic
    expect(out).toMatchObject({
      ws1: "2027-03-22",
      next1: "2027-03-29",
      day1: "2027-03-29",
      ws2: "2027-10-25",
      next2: "2027-11-01",
      day2: "2027-10-30",
    });
  });
});

describe("fazele de tratament (aceeasi regula ca vederea pe luna)", () => {
  const labels = (d) => calTreatmentsOn(TREATMENTS, d).map((t) => t.label);
  it("granitele d1/d2 din aprilie", () => {
    expect(labels(D(2027, 4, 5))).toEqual(["Buton floral"]);
    expect(labels(D(2027, 4, 10))).toEqual(["Buton floral", "Primele flori"]);
    expect(labels(D(2027, 4, 26))).toEqual(["Scăderea petalelor"]);
    expect(labels(D(2027, 5, 6))).toEqual(["Fruct mic"]);
  });
  it("iarna: fara faze dupa noiembrie", () => {
    expect(labels(D(2026, 12, 15))).toEqual([]);
    expect(labels(D(2026, 11, 15))).toEqual(["După căderea frunzelor"]);
  });
});

describe("meteo pe zi (calMeteoFor)", () => {
  const daily = {
    time: ["2026-12-03", "2026-12-04", "2026-12-05"],
    temperature_2m_min: [-1.2, 0.4, 2],
    temperature_2m_max: [5.1, 7, 9],
    weather_code: [3, 61, 0],
    precipitation_sum: [0, 4.2, 0],
  };
  const history = {
    "2026-12-01": { temp: 3, temp_min: -2, temp_max: 6, description: "Innorat", rain: 0.3 },
    "2026-12-03": { temp: 4, temp_min: 0, temp_max: 5, description: "Ceata" },
  };
  it("prognoza potrivita pe data, nu pe pozitie", () => {
    expect(calMeteoFor("2026-12-04", daily, history)).toMatchObject({
      src: "prognoza",
      tmin: 0.4,
      tmax: 7,
      code: 61,
      rain: 4.2,
    });
  });
  it("azi: prognoza are prioritate fata de istoric", () => {
    expect(calMeteoFor("2026-12-03", daily, history).src).toBe("prognoza");
  });
  it("zi trecuta: istoricul din cron, fara cod meteo si fara ploaie (nu e totalul zilei)", () => {
    expect(calMeteoFor("2026-12-01", daily, history)).toEqual({
      src: "istoric",
      tmin: -2,
      tmax: 6,
      code: null,
      rain: null,
      desc: "Innorat",
    });
  });
  it("fara date / date stricate → null, fara exceptii", () => {
    expect(calMeteoFor("2026-11-01", daily, history)).toBeNull();
    expect(calMeteoFor("2026-12-04", null, null)).toBeNull();
    expect(calMeteoFor("2026-12-04", { time: "x" }, [])).toBeNull();
    expect(calMeteoFor("2026-12-02", null, { "2026-12-02": "text" })).toBeNull();
  });
});

describe("legatura cu pagina", () => {
  it("comutatorul Lună / Săptămână / Zi si lista exista in index.html", () => {
    for (const v of ["month", "week", "day"]) {
      expect(HTML).toContain(`data-view="${v}" onclick="setCalView('${v}')"`);
    }
    expect(HTML).toContain('id="calList"');
    expect(HTML).toContain('onclick="calToday()"');
    expect(HTML).not.toMatch(/calMonth = new Date\(\)/); // vechiul handler „Azi” inline
  });
  it("blocul CAL-VIEW nu foloseste toISOString (UTC = ziua de ieri dupa miezul noptii)", () => {
    const cod = BLOCK.replace(/\/\/[^\n]*/g, ""); // fara comentarii
    expect(cod).not.toContain("toISOString");
  });
  it("preferinta de vedere e validata (CAL_VIEWS) inainte de folosire", () => {
    expect(APP).toMatch(/CAL_VIEWS\.indexOf\(v\) !== -1 \? v : "week"/); // implicit Saptamana
    expect(APP).toMatch(/function setCalView\(view, persist\) \{\n\s+if \(CAL_VIEWS\.indexOf\(view\) === -1\) return;/);
  });
  it("doar comutatorul salveaza vederea; atingerea unei zile deschide Zi fara s-o salveze", () => {
    expect(APP).toMatch(/function calOpenDay\(iso\) \{[\s\S]*?setCalView\("day", false\);\n\}/);
    expect(APP).toMatch(
      /if \(persist !== false\) \{\n\s+try \{\n\s+localStorage\.setItem\("livada-cal-view", view\)/,
    );
  });
  it("prognoza calendarului acopera toata saptamana (7 zile, ceruta separat de cea de 3/5 zile)", () => {
    expect(APP).toMatch(/var CAL_FORECAST_URL =[\s\S]*?forecast_days=7";/);
  });
  it("textul din jurnal e trecut prin escapeHtml in vederile Saptamana/Zi", () => {
    const fns = APP.match(/function renderCalWeek\(\)[\s\S]*?\nfunction setCalView/)[0];
    expect(fns).toContain("escapeHtml(String(e.note).slice(0, 60))");
    expect(fns).toContain("escapeHtml(String(e.note))");
    expect(fns).not.toMatch(/\+ e\.note \+|\+ e\.type \+/);
  });
});
