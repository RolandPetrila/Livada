// AU-11-1 — helper-ul tests/helpers/upstash.js trebuie sa intoarca exact ce intoarce @upstash/redis.
// Aici biblioteca e REALA (nu e mock-uita); doar fetch-ul catre Upstash e inlocuit.
// Daca o versiune noua a bibliotecii schimba deserializarea, testul asta pica primul.
import { describe, it, expect, vi, afterEach } from "vitest";
import { Redis } from "@upstash/redis";
import { upstash } from "./helpers/upstash.js";

function redisReturning(result) {
  vi.stubGlobal(
    "fetch",
    vi.fn(async () =>
      new Response(JSON.stringify({ result }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    ),
  );
  // fara base64 / auto-pipeline: raspunsul fals e trimis „in clar”, ca o singura comanda;
  // pasul testat (deserializarea automata) ramane cel implicit
  return new Redis({
    url: "https://example.upstash.io",
    token: "t",
    enableTelemetry: false,
    enableAutoPipelining: false,
    responseEncoding: false,
  });
}

afterEach(() => {
  vi.unstubAllGlobals();
});

const sub = { endpoint: "https://push.example.com/x", keys: { auth: "a", p256dh: "p" } };

describe("helper upstash() = deserializarea reala @upstash/redis", () => {
  const cazuri = [
    ["get", "obiect JSON", JSON.stringify(sub)],
    ["get", "numar ca text", "5"],
    ["get", "text simplu", "doar text"],
    ["get", "numar cu zerouri in fata ramane text", "007"],
    ["get", "lipsa", null],
    ["smembers", "membri JSON + unul stricat", [JSON.stringify(sub), "{nu e json"]],
    ["lrange", "evenimente JSON", [JSON.stringify({ ts: 1, module: "UI" }), "not valid json"]],
    ["mget", "contoare + lipsa", ["900", null, JSON.stringify({ ok: false })]],
  ];

  for (const [cmd, nume, stocat] of cazuri) {
    it(`${cmd}: ${nume}`, async () => {
      const redis = redisReturning(stocat);
      const args = cmd === "lrange" ? ["k", 0, -1] : cmd === "mget" ? ["a", "b", "c"] : ["k"];
      const real = await redis[cmd](...args);
      expect(upstash(stocat)).toEqual(real);
    });
  }

  it("smembers intoarce OBIECTE, nu string-uri (cauza AU-8-1)", async () => {
    const real = await redisReturning([JSON.stringify(sub)]).smembers("k");
    expect(typeof real[0]).toBe("object");
  });
});
