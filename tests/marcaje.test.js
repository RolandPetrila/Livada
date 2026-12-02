// Unit tests for api/marcaje.js — marcaje pe ecran (pin + chenar) cu sincronizare Redis HASH
// Mocks: @upstash/redis (hgetall/hset/hdel), _auth.js

import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const { mockKv, mockFromEnv, authMocks } = vi.hoisted(() => {
  const mockKv = { hgetall: vi.fn(), hset: vi.fn(), hdel: vi.fn() };
  const authMocks = {
    checkOrigin: vi.fn(() => null),
    corsHeaders: vi.fn(() => ({})),
    handleOptions: vi.fn(() => new Response(null, { status: 204 })),
    rateLimit: vi.fn(async () => null),
  };
  return { mockKv, mockFromEnv: vi.fn(() => mockKv), authMocks };
});

vi.mock("@upstash/redis", () => ({ Redis: { fromEnv: mockFromEnv } }));
vi.mock("../api/_auth.js", () => authMocks);

import handler, {
  storeKey,
  valideazaMarcaj,
  maiNou,
  MAX_MARCAJE,
} from "../api/marcaje.js";

function fakeReq(method, opts = {}) {
  const rawText =
    opts.rawText ?? (opts.body !== undefined ? JSON.stringify(opts.body) : "");
  return {
    method,
    headers: { get: () => null },
    text: vi.fn(async () => rawText),
  };
}

const ACUM = new Date().toISOString();
function marcaj(over = {}) {
  return {
    id: "m_1",
    tip: "schimba",
    forma: "chenar",
    nota: "Schimbă tabelul",
    ecran: "tab:cires",
    selector: "#cires .section:nth-of-type(3) table",
    text_ancora: "Calendar tratamente",
    zona: { x_rel: 0.1, y_rel: 0.2, w_rel: 0.6, h_rel: 0.25 },
    viewport: { w: 360, h: 800 },
    dispozitiv: "mobil",
    autor: "Roland",
    creat_la: ACUM,
    actualizat_la: ACUM,
    ...over,
  };
}

describe("marcaje API route", () => {
  const ENV0 = process.env.VERCEL_ENV;
  beforeEach(() => {
    vi.clearAllMocks();
    mockFromEnv.mockReturnValue(mockKv);
    mockKv.hgetall.mockResolvedValue(null);
    mockKv.hset.mockResolvedValue(1);
    mockKv.hdel.mockResolvedValue(1);
    authMocks.checkOrigin.mockReturnValue(null);
    process.env.VERCEL_ENV = "preview";
  });
  afterEach(() => {
    if (ENV0 === undefined) delete process.env.VERCEL_ENV;
    else process.env.VERCEL_ENV = ENV0;
  });

  it("OPTIONS → 204", async () => {
    const res = await handler(fakeReq("OPTIONS"));
    expect(res.status).toBe(204);
  });

  it("origine respinsa → 403, fara acces la Redis", async () => {
    authMocks.checkOrigin.mockReturnValue(
      Response.json({ error: "Origine nepermisa" }, { status: 403 }),
    );
    const res = await handler(fakeReq("GET"));
    expect(res.status).toBe(403);
    expect(mockKv.hgetall).not.toHaveBeenCalled();
  });

  it("rate limit → raspunsul limitatorului", async () => {
    authMocks.rateLimit.mockResolvedValueOnce(
      Response.json({ error: "Prea multe" }, { status: 429 }),
    );
    const res = await handler(fakeReq("GET"));
    expect(res.status).toBe(429);
  });

  it("GET gol → lista goala + _env pe preview", async () => {
    const res = await handler(fakeReq("GET"));
    expect(res.status).toBe(200);
    const body = await res.json();
    expect(body.marcaje).toEqual([]);
    expect(body._env).toBe("preview");
  });

  it("GET in productie nu expune _env", async () => {
    process.env.VERCEL_ENV = "production";
    const res = await handler(fakeReq("GET"));
    expect((await res.json())._env).toBeUndefined();
  });

  it("GET intoarce marcajele stocate (valori obiect sau string JSON)", async () => {
    const a = marcaj();
    const b = marcaj({ id: "m_2" });
    mockKv.hgetall.mockResolvedValue({ m_1: a, m_2: JSON.stringify(b) });
    const body = await (await handler(fakeReq("GET"))).json();
    expect(body.marcaje.map((m) => m.id).sort()).toEqual(["m_1", "m_2"]);
  });

  it("POST valid → hset pe cheia de preview", async () => {
    const res = await handler(fakeReq("POST", { body: { marcaje: [marcaj()] } }));
    expect(res.status).toBe(200);
    expect(mockKv.hset).toHaveBeenCalledWith(
      "livada:marcaje:preview",
      expect.objectContaining({ m_1: expect.objectContaining({ id: "m_1", autor: "Roland" }) }),
    );
    const body = await res.json();
    expect(body.scrise).toBe(1);
    expect(body.marcaje).toHaveLength(1);
  });

  it("POST accepta si lista simpla (array)", async () => {
    const res = await handler(fakeReq("POST", { body: [marcaj()] }));
    expect(res.status).toBe(200);
  });

  it("POST body invalid → 400", async () => {
    const res = await handler(fakeReq("POST", { rawText: "{nu e json" }));
    expect(res.status).toBe(400);
  });

  it("POST fara lista → 400", async () => {
    const res = await handler(fakeReq("POST", { body: { altceva: 1 } }));
    expect(res.status).toBe(400);
  });

  const invalide = [
    ["id", { id: "" }],
    ["id", { id: "x".repeat(41) }],
    ["id", { id: "are spatiu" }],
    ["tip", { tip: "altceva" }],
    ["forma", { forma: "cerc" }],
    ["nota", { nota: "" }],
    ["nota", { nota: "   " }],
    ["nota", { nota: "x".repeat(2001) }],
    ["ecran", { ecran: "pagina:cires" }],
    ["ecran", { ecran: "tab:" + "a".repeat(80) }],
    ["selector", { selector: "x".repeat(301) }],
    ["text_ancora", { text_ancora: "x".repeat(81) }],
    ["zona", { zona: { x_rel: 1.5, y_rel: 0, w_rel: 0, h_rel: 0 } }],
    ["zona", { zona: { x_rel: "0.1", y_rel: 0, w_rel: 0, h_rel: 0 } }],
    ["zona", { zona: null }],
    ["viewport", { viewport: { w: 0, h: 800 } }],
    ["viewport", { viewport: { w: 360.5, h: 800 } }],
    ["dispozitiv", { dispozitiv: "ceas" }],
    ["autor", { autor: "x".repeat(31) }],
    ["creat_la", { creat_la: "ieri" }],
    ["actualizat_la", { actualizat_la: 123 }],
    ["sters", { sters: "da" }],
  ];
  for (const [camp, over] of invalide) {
    it(`POST invalid (${camp}: ${JSON.stringify(over).slice(0, 40)}) → 400`, async () => {
      const res = await handler(fakeReq("POST", { body: { marcaje: [marcaj(over)] } }));
      expect(res.status).toBe(400);
      expect((await res.json()).camp).toBe(camp);
      expect(mockKv.hset).not.toHaveBeenCalled();
    });
  }

  it("POST > 100 KB → 413", async () => {
    const res = await handler(fakeReq("POST", { rawText: "x".repeat(100_001) }));
    expect(res.status).toBe(413);
  });

  it("imbinare: versiunea mai noua castiga, cea mai veche e ignorata", async () => {
    const vechi = marcaj({ nota: "vechi", actualizat_la: "2026-12-01T10:00:00.000Z" });
    const nou = marcaj({ nota: "nou", actualizat_la: "2026-12-02T10:00:00.000Z" });
    mockKv.hgetall.mockResolvedValue({ m_1: nou });
    let body = await (await handler(fakeReq("POST", { body: { marcaje: [vechi] } }))).json();
    expect(body.scrise).toBe(0);
    expect(mockKv.hset).not.toHaveBeenCalled();
    expect(body.marcaje[0].nota).toBe("nou");

    mockKv.hgetall.mockResolvedValue({ m_1: vechi });
    body = await (await handler(fakeReq("POST", { body: { marcaje: [nou] } }))).json();
    expect(body.scrise).toBe(1);
    expect(body.marcaje[0].nota).toBe("nou");
  });

  it("tombstone: stergerea se pastreaza si nu e inviata de o copie veche", async () => {
    const t = "2026-12-02T10:00:00.000Z";
    const sters = marcaj({ sters: true, nota: "", actualizat_la: new Date().toISOString() });
    mockKv.hgetall.mockResolvedValue({ m_1: sters });
    const body = await (
      await handler(fakeReq("POST", { body: { marcaje: [marcaj({ actualizat_la: t })] } }))
    ).json();
    expect(body.scrise).toBe(0);
    expect(body.marcaje[0].sters).toBe(true);
  });

  it("tombstone la egalitate de timp castiga stergerea", () => {
    const a = marcaj();
    expect(maiNou({ ...a, sters: true }, a)).toBe(true);
    expect(maiNou(a, { ...a, sters: true })).toBe(false);
  });

  it("tombstone-urile mai vechi de 30 de zile se curata (hdel)", async () => {
    const vechi = new Date(Date.now() - 31 * 24 * 3600 * 1000).toISOString();
    mockKv.hgetall.mockResolvedValue({
      m_old: marcaj({ id: "m_old", sters: true, nota: "", actualizat_la: vechi }),
    });
    const body = await (await handler(fakeReq("POST", { body: { marcaje: [marcaj()] } }))).json();
    expect(mockKv.hdel).toHaveBeenCalledWith("livada:marcaje:preview", "m_old");
    expect(body.marcaje.map((m) => m.id)).toEqual(["m_1"]);
  });

  it(`limita de ${MAX_MARCAJE} de marcaje → 422`, async () => {
    const plin = {};
    for (let i = 0; i < MAX_MARCAJE; i++) plin["m_" + i] = marcaj({ id: "m_" + i });
    mockKv.hgetall.mockResolvedValue(plin);
    const res = await handler(
      fakeReq("POST", { body: { marcaje: [marcaj({ id: "m_nou" })] } }),
    );
    expect(res.status).toBe(422);
    expect(mockKv.hset).not.toHaveBeenCalled();
  });

  it("DELETE → tombstone pentru toate marcajele active", async () => {
    mockKv.hgetall.mockResolvedValue({
      m_1: marcaj(),
      m_2: marcaj({ id: "m_2" }),
      m_3: marcaj({ id: "m_3", sters: true, nota: "" }),
    });
    const body = await (await handler(fakeReq("DELETE"))).json();
    expect(body.sterse).toBe(2);
    const scris = mockKv.hset.mock.calls[0][1];
    expect(Object.keys(scris).sort()).toEqual(["m_1", "m_2"]);
    expect(scris.m_1.sters).toBe(true);
    expect(body.marcaje.every((m) => m.sters)).toBe(true);
  });

  it("metoda necunoscuta → 405", async () => {
    const res = await handler(fakeReq("PUT"));
    expect(res.status).toBe(405);
  });

  it("eroare Redis → 503", async () => {
    mockKv.hgetall.mockRejectedValue(new Error("Redis timeout"));
    const res = await handler(fakeReq("GET"));
    expect(res.status).toBe(503);
  });

  it("cheia: productie vs preview vs lipsa", () => {
    expect(storeKey("production")).toBe("livada:marcaje");
    expect(storeKey("preview")).toBe("livada:marcaje:preview");
    expect(storeKey("development")).toBe("livada:marcaje:preview");
    expect(storeKey(undefined)).toBe("livada:marcaje:preview");
  });

  it("in productie scrie pe cheia de productie", async () => {
    process.env.VERCEL_ENV = "production";
    await handler(fakeReq("POST", { body: { marcaje: [marcaj()] } }));
    expect(mockKv.hset.mock.calls[0][0]).toBe("livada:marcaje");
  });

  it("valideazaMarcaj normalizeaza: selector/text_ancora lipsa → null, campuri extra eliminate", () => {
    const v = valideazaMarcaj({ ...marcaj(), selector: undefined, text_ancora: undefined, hack: 1 });
    expect(v.ok).toBe(true);
    expect(v.m.selector).toBeNull();
    expect(v.m.text_ancora).toBeNull();
    expect(v.m.hack).toBeUndefined();
  });
});
