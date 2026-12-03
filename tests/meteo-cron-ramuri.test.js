// AU-11-2 — ramurile meteo-cron neacoperite: nopti consecutive, consens multi-model (inghet / vant /
// canicula), seceta, fereastra de stropit, divergenta Yr.no, eroare → 500 + last-run cu success:false.
// Ora falsificata (doar Date): 10 apr 2027 09:00 UTC = 12:00 in Romania, sezon activ (prag 3.5°C).
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const { mockKv, mockFromEnv } = vi.hoisted(() => {
  const mockKv = { get: vi.fn(), set: vi.fn(), del: vi.fn() };
  return { mockKv, mockFromEnv: vi.fn(() => mockKv) };
});
vi.mock("@upstash/redis", () => ({ Redis: { fromEnv: mockFromEnv } }));

import handler from "../api/meteo-cron.js";

const DAYS = ["2027-04-10", "2027-04-11", "2027-04-12", "2027-04-13", "2027-04-14"];
// 120 de ore LOCALE de la miezul noptii (ca Open-Meteo cu timezone=Europe/Bucharest)
const HOURS = Array.from({ length: 120 }, (_, i) =>
  new Date(Date.UTC(2027, 3, 10) + i * 3600_000).toISOString().slice(0, 16),
);
const fill = (v) => Array(120).fill(v);

function meteo(over = {}) {
  return {
    current: { temperature_2m: 15, relative_humidity_2m: 60, weather_code: 3, wind_speed_10m: 10, precipitation: 0 },
    hourly: {
      time: HOURS,
      temperature_2m: fill(15),
      apparent_temperature: fill(13),
      precipitation: fill(0),
      precipitation_probability: fill(50),
      relative_humidity_2m: fill(60),
      weather_code: fill(3),
      uv_index: fill(4),
      soil_moisture_0_to_1cm: fill(0.25),
      cloud_cover: fill(50),
      dew_point_2m: fill(5),
      wind_gusts_10m: fill(15),
      wind_speed_10m: fill(20),
      ...over.hourly,
    },
    daily: {
      time: DAYS,
      temperature_2m_max: [18, 18, 18, 18, 18],
      temperature_2m_min: [8, 8, 8, 8, 8],
      apparent_temperature_min: [6, 6, 6, 6, 6],
      precipitation_sum: [2, 2, 2, 2, 2],
      weather_code: [3, 3, 3, 3, 3],
      uv_index_max: [5, 5, 5, 5, 5],
      et0_fao_evapotranspiration: [3, 3, 3, 3, 3],
      wind_gusts_10m_max: [20, 20, 20, 20, 20],
      ...over.daily,
    },
  };
}
const ok = (data) => Promise.resolve({ ok: true, status: 200, json: async () => data });

// Router de fetch: Open-Meteo principal, multi-model, Yr.no; restul (NASA, push) → 404
function route({ main, multi, yrno } = {}) {
  vi.stubGlobal(
    "fetch",
    vi.fn((url) => {
      if (url.includes("ecmwf_ifs025")) return multi ? ok(multi) : Promise.reject(new Error("skip"));
      if (url.includes("open-meteo.com/v1/forecast")) return ok(main || meteo());
      if (url.includes("met.no")) return yrno ? ok(yrno) : Promise.reject(new Error("skip"));
      return Promise.resolve({ ok: false, status: 404, json: async () => ({}) });
    }),
  );
}
const req = { method: "GET", headers: { get: (n) => (n.toLowerCase() === "authorization" ? "Bearer s" : null) } };
const run = async () => (await handler(req)).json();
const saved = (k) => mockKv.set.mock.calls.filter((c) => c[0] === k).map((c) => c[1]).pop();

beforeEach(() => {
  vi.clearAllMocks();
  process.env.CRON_SECRET = "s";
  mockFromEnv.mockReturnValue(mockKv);
  mockKv.get.mockResolvedValue(null);
  mockKv.set.mockResolvedValue("OK");
  mockKv.del.mockResolvedValue(1);
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2027-04-10T09:00:00Z"));
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  delete process.env.CRON_SECRET;
});

describe("meteo-cron — ramuri (AU-11-2)", () => {
  it("doua nopti sub prag (doar in prognoza zilnica) → alerta „nopti consecutive”", async () => {
    route({ main: meteo({ daily: { apparent_temperature_min: [6, 2, 1, 6, 6] } }) });
    const b = await run();
    expect(b.frostAlert).toBe(true);
    expect(b.frostConsecutive).toBe(true);
    const f = saved("livada:frost-alert");
    expect(f.minTemp).toBe(1); // minimul real al noptilor, nu un index
    expect(f.message).toMatch(/2 nopti consecutive/);
  });

  it("inghet orar confirmat de 3/3 modele → [CERT]; de 1/3 → [POSIBIL]", async () => {
    const ap = fill(13);
    ap[30] = 1; // 11 apr 06:00 local
    const mm = (n) => ({
      hourly: {
        time: HOURS.slice(0, 48),
        apparent_temperature_icon_seamless: Array(48).fill(n >= 1 ? 1 : 10),
        apparent_temperature_ecmwf_ifs025: Array(48).fill(n >= 2 ? 1 : 10),
        apparent_temperature_gfs_seamless: Array(48).fill(n >= 3 ? 1 : 10),
      },
      daily: {},
    });
    route({ main: meteo({ hourly: { apparent_temperature: ap } }), multi: mm(3) });
    let b = await run();
    expect(b.frostConfidence).toBe("cert");
    expect(saved("livada:frost-alert").message).toMatch(/\[CERT — 3\/3 modele\]/);

    vi.clearAllMocks();
    mockKv.set.mockResolvedValue("OK");
    route({ main: meteo({ hourly: { apparent_temperature: ap } }), multi: mm(1) });
    b = await run();
    expect(b.frostConfidence).toBe("posibil");
  });

  it("rafale ≥ 70 km/h si canicula ≥ 38°C → consens pe modele", async () => {
    const g = fill(15);
    g[40] = 80;
    route({
      main: meteo({ hourly: { wind_gusts_10m: g }, daily: { temperature_2m_max: [18, 39, 18, 18, 18] } }),
      multi: {
        hourly: { time: [] },
        daily: {
          wind_gusts_10m_max_icon_seamless: [80, 10],
          wind_gusts_10m_max_ecmwf_ifs025: [75, 10],
          wind_gusts_10m_max_gfs_seamless: [40, 10],
          temperature_2m_max_icon_seamless: [39, 30],
          temperature_2m_max_ecmwf_ifs025: [30, 30],
          temperature_2m_max_gfs_seamless: [30, 30],
        },
      },
    });
    const b = await run();
    expect(b.windAlert).toBe(true);
    expect(b.windConfidence).toBe("probabil");
    expect(b.heatAlert).toBe(true);
    expect(b.heatConfidence).toBe("posibil");
  });

  it("seceta: ET0 > 5, ploaie < 5 mm in 5 zile, sol uscat → alerta", async () => {
    route({
      main: meteo({
        hourly: { soil_moisture_0_to_1cm: fill(0.1) },
        daily: { et0_fao_evapotranspiration: [6, 6, 5, 5, 5], precipitation_sum: [0, 1, 0, 0, 0] },
      }),
    });
    const b = await run();
    expect(b.droughtAlert).toBe(true);
    expect(saved("livada:alert-drought")).toMatchObject({ active: true, et0: 6, totalRain: 1 });
  });

  it("fereastra de stropit: primele ≥ 2 ore bune din viitor (nu din orele trecute)", async () => {
    const wind = fill(20);
    for (const i of [8, 9, 10, 14, 15, 16]) wind[i] = 5; // 08–10 (trecute la 12:00), 14–16 viitoare
    route({
      main: meteo({ hourly: { wind_speed_10m: wind, precipitation_probability: fill(0) } }),
    });
    const b = await run();
    expect(b.sprayWindow).toBe(true);
    expect(saved("livada:alert-spray")).toMatchObject({ date: "2027-04-10" });
    expect(saved("livada:alert-spray").message).toMatch(/14:00/);
  });

  it("Yr.no difera cu > 2°C → mesaj de divergenta; altfel cheia se sterge", async () => {
    const yr = (t) => ({
      properties: { timeseries: [{ time: "2027-04-10T15:00:00Z", data: { instant: { details: { air_temperature: t } } } }] },
    });
    route({ yrno: yr(0) });
    let b = await run();
    expect(b.yrnoMin).toBe(0);
    expect(saved("livada:meteo:divergenta")).toMatch(/Open-Meteo 6°C vs Yr\.no 0°C/);

    vi.clearAllMocks();
    mockKv.set.mockResolvedValue("OK");
    mockKv.del.mockResolvedValue(1);
    route({ yrno: yr(5.5) });
    await run();
    expect(mockKv.del).toHaveBeenCalledWith("livada:meteo:divergenta");
  });

  it("eroare neasteptata (date stricate) → 500 si last-run cu success:false", async () => {
    route({ main: { current: null, hourly: {}, daily: {} } });
    const res = await handler(req);
    expect(res.status).toBe(500);
    expect(saved("livada:cron:last-run")).toMatchObject({ success: false });
  });
});
