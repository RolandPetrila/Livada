// Verificarea zilnica a modelelor AI (meteo-cron → dailyAiCheck → pingAiModels → ai-health), AU-5-3
import { describe, it, expect, vi, beforeEach } from "vitest";
import { okOpenAI, okGemini, fail, routeFetch, callLog } from "./helpers/ai.js";

const { mockPing, mockRecord, mockFetchWithTimeout } = vi.hoisted(() => ({
  mockPing: vi.fn(),
  mockRecord: vi.fn(async () => {}),
  mockFetchWithTimeout: vi.fn(),
}));

vi.mock("@upstash/redis", () => ({ Redis: { fromEnv: vi.fn() } }));
vi.mock("../api/_quota.js", () => ({ recordAiCalls: mockRecord }));
vi.mock("../api/_timeout.js", () => ({ fetchWithTimeout: mockFetchWithTimeout }));

import { dailyAiCheck } from "../api/meteo-cron.js";
import { pingAiModels } from "../api/_ai.js";

describe("dailyAiCheck (meteo-cron)", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    process.env.GROQ_API_KEY = "g";
    process.env.GOOGLE_AI_API_KEY = "k1";
    process.env.GOOGLE_AI_API_KEY_2 = "k2";
    routeFetch(mockFetchWithTimeout, (c) => (c.provider === "groq" ? okOpenAI("OK") : okGemini("OK")));
  });

  it("prima rulare a zilei (SET nx = OK) → verifica toate modelele si scrie ai-health", async () => {
    const kv = { set: vi.fn(async () => "OK") };
    const attempts = await dailyAiCheck(kv);
    const [key, , opts] = kv.set.mock.calls[0];
    expect(key).toMatch(/^ai-ping:\d{4}-\d{2}-\d{2}$/);
    expect(opts).toEqual({ nx: true, ex: 26 * 3600 });
    expect(attempts.map((a) => a.provider).sort()).toEqual(
      ["gemini", "gemini_lite", "gemini_lite2", "groq", "groq_vision"].sort(),
    );
    expect(attempts.every((a) => a.ok)).toBe(true);
    expect(mockRecord).toHaveBeenCalledWith(attempts);
  });

  it("deja verificat azi (SET nx = null) → niciun apel AI", async () => {
    const kv = { set: vi.fn(async () => null) };
    expect(await dailyAiCheck(kv)).toBeNull();
    expect(mockFetchWithTimeout).not.toHaveBeenCalled();
    expect(mockRecord).not.toHaveBeenCalled();
  });

  it("Redis cazut → null, nu arunca (cron-ul meteo continua)", async () => {
    const kv = { set: vi.fn(async () => { throw new Error("down"); }) };
    await expect(dailyAiCheck(kv)).resolves.toBeNull();
  });
});

describe("pingAiModels", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    process.env.GROQ_API_KEY = "g";
    process.env.GOOGLE_AI_API_KEY = "k1";
    delete process.env.GOOGLE_AI_API_KEY_2;
  });

  it("model cazut (503) sau lent (timeout) → ok:false cu categoria erorii; restul ok", async () => {
    routeFetch(mockFetchWithTimeout, (c) => {
      if (c.model === "gemini-3.8-flash") return fail(503);
      if (c.model === "qwen/qwen3.8-27b") {
        const e = new Error("aborted");
        e.name = "AbortError";
        throw e;
      }
      return c.provider === "groq" ? okOpenAI("OK") : okGemini("OK");
    });
    const attempts = await pingAiModels(6000);
    const by = Object.fromEntries(attempts.map((a) => [a.provider, a]));
    expect(by.gemini).toEqual({ provider: "gemini", ok: false, err: "503" });
    expect(by.groq_vision).toEqual({ provider: "groq_vision", ok: false, err: "timeout" });
    expect(by.groq.ok).toBe(true);
    expect(by.gemini_lite.ok).toBe(true);
    expect(by.gemini_lite2).toBeUndefined(); // fara cheia 2 → nu se verifica
    expect(callLog(mockFetchWithTimeout)).toHaveLength(4);
  });

  it("fara nicio cheie → nimic de verificat", async () => {
    delete process.env.GROQ_API_KEY;
    delete process.env.GOOGLE_AI_API_KEY;
    expect(await pingAiModels()).toEqual([]);
  });
});
