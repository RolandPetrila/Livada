// GDD NASA POWER (AU-4-1): parametri corecti, interval cu recuperare, zile lipsa (-999), schimbarea anului
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

vi.mock("@upstash/redis", () => ({ Redis: { fromEnv: vi.fn() } }));
vi.mock("../api/_quota.js", () => ({ recordAiCalls: vi.fn() }));

import { fetchAndAccumulateGdd } from "../api/meteo-cron.js";

const NOW = new Date("2026-12-02T10:00:00Z"); // ieri = 2026-12-01

function nasa(days) {
  const T2M_MAX = {};
  const T2M_MIN = {};
  for (const [d, mx, mn] of days) {
    T2M_MAX[d] = mx;
    T2M_MIN[d] = mn;
  }
  return { ok: true, json: async () => ({ properties: { parameter: { T2M_MAX, T2M_MIN } } }) };
}
const kvWith = (v) => ({ get: vi.fn(async () => v) });

describe("fetchAndAccumulateGdd (NASA POWER)", () => {
  let fetchMock;
  beforeEach(() => {
    fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
  });
  afterEach(() => vi.unstubAllGlobals());

  it("foloseste latitude/longitude (lat/lon → 422) si cere tot anul cand nu exista stare", async () => {
    fetchMock.mockResolvedValue(nasa([["20260101", 10, 4]]));
    await fetchAndAccumulateGdd(kvWith(null), NOW);
    const url = fetchMock.mock.calls[0][0];
    expect(url).toContain("latitude=46.164779");
    expect(url).toContain("longitude=20.716786");
    expect(url).not.toMatch(/[?&]lat=/);
    expect(url).toContain("start=20260101");
    expect(url).toContain("end=20261201");
  });

  it("recupereaza zilele ratate: cere doar lastDate+1 … ieri si aduna toate zilele valide", async () => {
    fetchMock.mockResolvedValue(
      nasa([
        ["20261128", 15, 5], // medie 10 → +5
        ["20261129", 9, 3], // medie 6 → +1
        ["20261130", 4, -2], // medie 1 → 0 (nu scade)
      ]),
    );
    const r = await fetchAndAccumulateGdd(kvWith({ year: 2026, cumulative: 100, lastDate: "2026-11-27" }), NOW);
    expect(fetchMock.mock.calls[0][0]).toContain("start=20261128");
    expect(r).toEqual({ year: 2026, cumulative: 106, lastDate: "2026-11-30" });
  });

  it("zilele recente lipsa (-999) opresc acumularea; vor fi luate la rularea urmatoare", async () => {
    fetchMock.mockResolvedValue(
      nasa([
        ["20261129", 15, 5],
        ["20261130", -999, -999],
        ["20261201", 20, 10], // dupa o zi lipsa → nu se adauga inca
      ]),
    );
    const r = await fetchAndAccumulateGdd(kvWith({ year: 2026, cumulative: 0, lastDate: "2026-11-28" }), NOW);
    expect(r).toEqual({ year: 2026, cumulative: 5, lastDate: "2026-11-29" });
  });

  it("o zi lipsa mai veche de 7 zile e sarita (nu blocheaza acumularea)", async () => {
    fetchMock.mockResolvedValue(nasa([["20261110", -999, -999], ["20261111", 15, 5]]));
    const r = await fetchAndAccumulateGdd(kvWith({ year: 2026, cumulative: 0, lastDate: "2026-11-09" }), NOW);
    expect(r).toEqual({ year: 2026, cumulative: 5, lastDate: "2026-11-11" });
  });

  it("deja la zi (lastDate = ieri) → niciun apel NASA", async () => {
    const r = await fetchAndAccumulateGdd(kvWith({ year: 2026, cumulative: 50, lastDate: "2026-12-01" }), NOW);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(r.cumulative).toBe(50);
  });

  it("1 ianuarie: incheie anul trecut cu 31 decembrie; 2 ianuarie: anul nou de la zero", async () => {
    fetchMock.mockResolvedValue(nasa([["20261231", 8, 4]])); // medie 6 → +1
    const jan1 = await fetchAndAccumulateGdd(
      kvWith({ year: 2026, cumulative: 3700, lastDate: "2026-12-30" }),
      new Date("2027-01-01T08:00:00Z"),
    );
    expect(jan1).toEqual({ year: 2026, cumulative: 3701, lastDate: "2026-12-31" });

    fetchMock.mockResolvedValue(nasa([["20270101", 8, 4]]));
    const jan2 = await fetchAndAccumulateGdd(kvWith(jan1), new Date("2027-01-02T08:00:00Z"));
    expect(fetchMock.mock.calls[1][0]).toContain("start=20270101");
    expect(jan2).toEqual({ year: 2027, cumulative: 1, lastDate: "2027-01-01" });
  });

  it("NASA picat (HTTP 500 sau timeout) → starea veche ramane neschimbata", async () => {
    const old = { year: 2026, cumulative: 42, lastDate: "2026-11-20" };
    fetchMock.mockResolvedValue({ ok: false, status: 500 });
    expect(await fetchAndAccumulateGdd(kvWith({ ...old }), NOW)).toEqual(old);
    fetchMock.mockRejectedValue(Object.assign(new Error("abort"), { name: "AbortError" }));
    expect(await fetchAndAccumulateGdd(kvWith({ ...old }), NOW)).toEqual(old);
  });
});
