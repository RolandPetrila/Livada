// AU-6-3 — sincronizarea jurnalului trimite doar diferenta, in loturi sub limita de 100 KB.
// Codul REAL din public/app.js (sectiunea JOURNAL SYNC) ruleaza intr-un vm, iar authFetch
// e legat direct de handler-ul real api/journal.js cu un Redis in memorie.
import { describe, it, expect, vi, beforeEach } from "vitest";
import fs from "fs";
import path from "path";
import vm from "vm";
import { fileURLToPath } from "url";

const { store, mockKv } = vi.hoisted(() => {
  const store = new Map();
  const mockKv = {
    get: vi.fn(async (k) => (store.has(k) ? structuredClone(store.get(k)) : null)),
    set: vi.fn(async (k, v, opts) => {
      if (opts?.nx && store.has(k)) return null;
      store.set(k, structuredClone(v));
      return "OK";
    }),
    // HASH (tombstone-uri V3-E7): @upstash/redis intoarce null pentru hash inexistent
    hset: vi.fn(async (k, obj) => {
      store.set(k, { ...(store.get(k) || {}), ...obj });
      return Object.keys(obj).length;
    }),
    hgetall: vi.fn(async (k) => (store.has(k) ? structuredClone(store.get(k)) : null)),
    hlen: vi.fn(async (k) => Object.keys(store.get(k) || {}).length),
    hdel: vi.fn(async (k, ...f) => {
      const h = store.get(k) || {};
      f.forEach((x) => delete h[x]);
      return f.length;
    }),
  };
  return { store, mockKv };
});

vi.mock("@upstash/redis", () => ({ Redis: { fromEnv: () => mockKv } }));
vi.mock("../api/_auth.js", () => ({
  checkOrigin: vi.fn(() => null),
  corsHeaders: vi.fn(() => ({})),
  handleOptions: vi.fn(() => new Response(null, { status: 204 })),
  rateLimit: vi.fn(async () => null),
}));

import handler, { TIPURI_JURNAL, normalizeazaIntrare } from "../api/journal.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APP = fs.readFileSync(path.join(__dirname, "../public/app.js"), "utf-8");

function fakeStorage(obj = {}) {
  const map = new Map(Object.entries(obj));
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
}

// Sectiunea reala: de la „// ====== JOURNAL SYNC ======” pana la updateSyncBadge
function loadSync(localEntries) {
  const start = APP.indexOf("// ====== JOURNAL SYNC ======");
  const end = APP.indexOf("function updateSyncBadge");
  if (start < 0 || end < start) throw new Error("Sectiunea JOURNAL SYNC lipseste");
  const storage = fakeStorage({ "livada-jurnal": JSON.stringify(localEntries) });
  const requests = [];
  const ctx = {
    localStorage: storage,
    navigator: { onLine: true },
    document: { getElementById: () => null },
    updateSyncBadge: () => {},
    livadaLog: () => {},
    renderJurnal: () => {},
    setTimeout: () => {}, // fara reincercari automate in test
    getJurnalEntries: () => JSON.parse(storage.getItem("livada-jurnal") || "[]"),
    saveJurnalEntries: (e) => storage.setItem("livada-jurnal", JSON.stringify(e)),
    authFetch: async (url, opts = {}) => {
      const method = opts.method || "GET";
      const body = opts.body ?? "";
      requests.push({ method, size: body.length });
      return handler({
        method,
        url: "http://test" + url,
        headers: { get: () => null },
        text: async () => body,
        json: async () => JSON.parse(body),
      });
    },
    JSON,
    Object,
    Array,
    Map,
    String,
    Date,
    isFinite,
    parseFloat,
  };
  vm.createContext(ctx);
  vm.runInContext(APP.slice(start, end), ctx);
  return { ctx, storage, requests, local: () => ctx.getJurnalEntries() };
}

const entry = (id, extra = {}) => ({
  id,
  date: "2026-11-" + String((id % 28) + 1).padStart(2, "0"),
  type: "tratament",
  note: "x".repeat(200),
  timestamp: id,
  ...extra,
});

const posts = (reqs) => reqs.filter((r) => r.method === "POST");

beforeEach(() => {
  store.clear();
  vi.clearAllMocks();
});

describe("functiile pure JOURNAL-DIFF", () => {
  const { ctx } = loadSync([]);

  it("JOURNAL_TYPES din app.js = TIPURI_JURNAL din api/journal.js", () => {
    expect([...ctx.JOURNAL_TYPES]).toEqual(TIPURI_JURNAL);
  });

  it("journalServerView = normalizeazaIntrare (fara timestamp, campuri lipsa = null)", () => {
    const cazuri = [
      entry(1),
      entry(2, { type: "Stropire ", cost: "45.5", kg: 0, treeId: "  t-7 ", species: "" }),
      entry(3, { type: "<img onerror=x>", note: "n".repeat(900), extra: "doar local" }),
      { id: 4, date: "2026-11-30T10:00:00Z", type: "recolta", kg: "12", species: "cires" },
    ];
    for (const e of cazuri) {
      const srv = normalizeazaIntrare(e);
      delete srv.timestamp;
      const cli = JSON.parse(JSON.stringify(ctx.journalServerView(e)));
      for (const k of ["cost", "kg", "treeId", "species"]) if (cli[k] === null) delete cli[k];
      expect(cli, `id ${e.id}`).toEqual(srv);
    }
    expect(ctx.journalServerView({ id: "5", date: "x", type: "y" })).toBeNull();
    expect(ctx.journalServerView({ id: 6, type: "y" })).toBeNull();
  });

  it("journalDiff: doar intrarile noi sau modificate; campurile doar-locale nu conteaza", () => {
    const remote = [normalizeazaIntrare(entry(1)), normalizeazaIntrare(entry(2))];
    const local = [entry(1, { extra: "local" }), entry(2, { note: "editat" }), entry(3)];
    const diff = ctx.journalDiff(local, remote);
    expect(diff.map((e) => e.id)).toEqual([2, 3]);
  });

  it("journalDiff taie nota la 500 (cat pastreaza serverul) → nu retrimite la nesfarsit", () => {
    const lung = entry(1, { note: "n".repeat(5000) });
    const d1 = ctx.journalDiff([lung], []);
    expect(d1[0].note.length).toBe(500);
    expect(ctx.journalDiff([lung], [normalizeazaIntrare(lung)])).toHaveLength(0);
  });

  it("journalBatches: fiecare lot sub limita, nimic pierdut", () => {
    const many = Array.from({ length: 700 }, (_, i) => entry(i + 1));
    const batches = ctx.journalBatches(many, 90000);
    expect(batches.length).toBeGreaterThan(1);
    for (const b of batches) expect(JSON.stringify(b).length).toBeLessThanOrEqual(90000);
    expect(batches.flat().map((e) => e.id)).toEqual(many.map((e) => e.id));
    expect(ctx.journalBatches([], 90000)).toEqual([]);
  });
});

describe("syncJournal real ↔ api/journal.js real", () => {
  it("jurnal mare (700 intrari, ~190 KB): prima sincronizare reuseste in loturi; a doua nu mai trimite nimic", async () => {
    const many = Array.from({ length: 700 }, (_, i) => entry(i + 1));
    expect(JSON.stringify(many).length).toBeGreaterThan(100000); // inainte: 413 definitiv
    const s = loadSync(many);
    await s.ctx.syncJournal();
    expect(s.ctx.jSyncStatus).toBe("synced");
    expect(store.get("livada:journal")).toHaveLength(700);
    const p1 = posts(s.requests);
    expect(p1.length).toBeGreaterThan(1);
    for (const r of p1) expect(r.size).toBeLessThan(100000);

    s.requests.length = 0;
    await s.ctx.syncJournal();
    expect(posts(s.requests)).toHaveLength(0); // doar GET
    expect(s.ctx.jSyncStatus).toBe("synced");
    expect(s.local()).toHaveLength(700);
  });

  it("o intrare noua → un singur POST cu acea intrare", async () => {
    store.set("livada:journal", [1, 2, 3].map((i) => normalizeazaIntrare(entry(i))));
    const s = loadSync([entry(4), entry(3), entry(2), entry(1)]);
    await s.ctx.syncJournal();
    const p = posts(s.requests);
    expect(p).toHaveLength(1);
    expect(p[0].size).toBeLessThan(1000);
    expect(store.get("livada:journal").map((e) => e.id)).toEqual([4, 3, 2, 1]);
  });

  it("editare locala nu e suprascrisa de versiunea veche de pe server", async () => {
    store.set("livada:journal", [normalizeazaIntrare(entry(1, { note: "vechi" }))]);
    const s = loadSync([entry(1, { note: "nou", cost: 30 })]);
    await s.ctx.syncJournal();
    expect(s.local()[0]).toMatchObject({ note: "nou", cost: 30 });
    expect(store.get("livada:journal")[0]).toMatchObject({ note: "nou", cost: 30 });
  });

  it("intrarile de pe alt telefon vin local; campurile doar-locale raman (AU-6-1)", async () => {
    store.set("livada:journal", [normalizeazaIntrare(entry(1)), normalizeazaIntrare(entry(9))]);
    const s = loadSync([entry(1, { localOnly: "da" })]);
    await s.ctx.syncJournal();
    expect(posts(s.requests)).toHaveLength(0);
    const ids = s.local().map((e) => e.id);
    expect(ids).toEqual([9, 1]);
    expect(s.local().find((e) => e.id === 1).localOnly).toBe("da");
  });

  it("serverul indisponibil (citire esuata) → nimic scris, nimic pierdut local", async () => {
    mockKv.get.mockRejectedValueOnce(new Error("Redis timeout"));
    const s = loadSync([entry(1)]);
    await s.ctx.syncJournal();
    expect(posts(s.requests)).toHaveLength(0);
    expect(s.ctx.jSyncStatus).toBe("retrying");
    expect(s.local()).toHaveLength(1);
  });
});

// V3-E7 — stergeri care raman sterse (tombstone pe server + coada locala de stergeri)
describe("stergeri sincronizate (V3-E7)", () => {
  const del = (id) =>
    handler({
      method: "DELETE",
      url: "http://test/api/journal",
      headers: { get: () => null },
      json: async () => ({ id }),
      text: async () => JSON.stringify({ id }),
    });
  const postRaw = (list) =>
    handler({
      method: "POST",
      url: "http://test/api/journal",
      headers: { get: () => null },
      text: async () => JSON.stringify(list),
      json: async () => list,
    });

  it("telefon A sterge; telefonul B (aplicatie veche, trimite tot) NU readuce intrarea", async () => {
    store.set("livada:journal", [5, 6].map((i) => normalizeazaIntrare(entry(i))));
    expect((await del(5)).status).toBe(200);
    expect(store.get("livada:journal").map((e) => e.id)).toEqual([6]);
    const r = await postRaw([entry(5), entry(6), entry(7)]); // app.js vechi: fara stiinta de stergeri
    expect(r.status).toBe(200);
    expect(store.get("livada:journal").map((e) => e.id)).toEqual([7, 6]);
  });

  it("telefonul B cu aplicatia noua: intrarea stearsa dispare si local, nu se retrimite", async () => {
    store.set("livada:journal", [5, 6].map((i) => normalizeazaIntrare(entry(i))));
    await del(5);
    const b = loadSync([entry(6), entry(5)]);
    await b.ctx.syncJournal();
    expect(b.ctx.jSyncStatus).toBe("synced");
    expect(b.local().map((e) => e.id)).toEqual([6]);
    expect(posts(b.requests)).toHaveLength(0);
  });

  it("stergere facuta offline → in coada; la sincronizare pleaca intai DELETE, apoi nu revine", async () => {
    store.set("livada:journal", [5, 6].map((i) => normalizeazaIntrare(entry(i))));
    const a = loadSync([entry(6)]); // 5 sters local cat timp era offline
    a.ctx.queueJournalDelete(5);
    expect(a.storage.getItem("livada-journal-pending-deletes")).toBe("[5]");
    await a.ctx.syncJournal();
    expect(a.requests[0].method).toBe("DELETE");
    expect(a.local().map((e) => e.id)).toEqual([6]);
    expect(store.get("livada:journal").map((e) => e.id)).toEqual([6]);
    expect(a.storage.getItem("livada-journal-pending-deletes")).toBeNull();
  });

  it("intrari vechi fara timestamp: stergerea merge dupa id", async () => {
    store.set("livada:journal", [{ id: 11, date: "2026-01-01", type: "tundere", note: "vechi" }]);
    await del(11);
    await postRaw([{ id: 11, date: "2026-01-01", type: "tundere", note: "vechi" }]);
    expect(store.get("livada:journal")).toEqual([]);
  });

  it("GET ?deleted=1 da {entries, deleted}; GET simplu ramane lista (clientii vechi)", async () => {
    store.set("livada:journal", [normalizeazaIntrare(entry(6))]);
    await del(5);
    const get = (url) => handler({ method: "GET", url, headers: { get: () => null } }).then((r) => r.json());
    const nou = await get("http://test/api/journal?deleted=1");
    expect(nou.deleted).toEqual([5]);
    expect(nou.entries.map((e) => e.id)).toEqual([6]);
    expect(Array.isArray(await get("http://test/api/journal"))).toBe(true);
  });

  it("restaurare din backup dupa o stergere gresita: intrarea revine si ramane (V3-E7 × V3-E8)", async () => {
    store.set("livada:journal", [5, 6].map((i) => normalizeazaIntrare(entry(i))));
    const a = loadSync([entry(6)]);
    a.ctx.queueJournalDelete(5);
    await a.ctx.syncJournal(); // stergerea ajunge pe server (tombstone)
    expect(store.get("livada:journal").map((e) => e.id)).toEqual([6]);
    // restaurare: jurnalul local revine la [6, 5] si se marcheaza restaurat
    a.storage.setItem("livada-jurnal", JSON.stringify([entry(6), entry(5)]));
    a.ctx.markJournalRestored(a.ctx.getJurnalEntries());
    await a.ctx.syncJournal();
    expect(a.ctx.jSyncStatus).toBe("synced");
    expect(a.local().map((e) => e.id)).toEqual([6, 5]);
    expect(store.get("livada:journal").map((e) => e.id)).toEqual([6, 5]);
    expect(a.storage.getItem("livada-journal-restored")).toBeNull();
    // si un alt telefon nu o mai sterge
    const b = loadSync([entry(6), entry(5)]);
    await b.ctx.syncJournal();
    expect(b.local().map((e) => e.id)).toEqual([6, 5]);
  });
});
