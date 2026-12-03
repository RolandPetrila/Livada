import { Redis } from "@upstash/redis";
import { corsHeaders, handleOptions, rateLimit, checkOrigin } from "./_auth.js";
import { withTimeout } from "./_timeout.js";

// Edge Runtime: raspunsul e trimis imediat, fetch-ul Redis background e abandonat
export const config = { runtime: "edge" };

// Chei separate pe mediu (ca la Marcaje, ADR 023): preview / development scriu in `…:preview`,
// ca un test pe un deploy de preview sa nu ajunga in jurnalul familiei. Mediu necunoscut
// (VERCEL_ENV lipsa — doar in testele unitare) = productie, ca inainte.
export function journalKeys(env = process.env.VERCEL_ENV) {
  const base = env === "preview" || env === "development" ? "livada:journal:preview" : "livada:journal";
  return {
    data: base,
    // HASH id → deletedAt (HSET atomic: doua stergeri simultane nu se pierd una pe alta,
    // cum se intampla cu citeste-modifica-scrie pe un JSON)
    tomb: base + ":deleted",
    bak: base + ":bak:",
    lastUpdate: base + ":last-update",
  };
}
const BACKUP_TTL_S = 7 * 24 * 3600;
// V3-E7: id-urile sterse („tombstone”) — un telefon care nu stie inca de stergere (sau ruleaza
// app.js vechi) nu mai poate readuce intrarea: POST le ignora in tacere (200, fara eroare).
const TOMB_MAX = 2000;

// Tipurile produse de aplicatie (select jurnal, adaugare rapida, import CSV, intrari vechi).
// Orice alt tip devine „altele” — previne XSS stocat prin `type` (AU-9-1) fara sa piarda intrarea.
export const TIPURI_JURNAL = [
  "tratament",
  "fitosanitar",
  "stropire",
  "tundere",
  "fertilizare",
  "irigare",
  "recoltare",
  "recolta",
  "observatie",
  "altele",
];

const numarPozitiv = (v) => {
  const n = typeof v === "string" ? parseFloat(v) : v;
  return typeof n === "number" && Number.isFinite(n) && n > 0 && n < 1e9 ? n : null;
};
const textScurt = (v, max) =>
  typeof v === "string" && v.trim() ? v.trim().substring(0, max) : null;

// Normalizeaza o intrare primita. Pastreaza campurile folosite de aplicatie
// (cost — I1, treeId — I3, species/kg — recolta); inainte se pierdeau la sincronizare (AU-6-1).
export function normalizeazaIntrare(e) {
  if (!e || typeof e !== "object") return null;
  if (typeof e.id !== "number" || !Number.isFinite(e.id) || !e.date || !e.type) return null;
  const tip = String(e.type).toLowerCase().trim();
  const out = {
    id: e.id,
    date: String(e.date).substring(0, 10),
    type: TIPURI_JURNAL.includes(tip) ? tip : "altele",
    note: String(e.note || "").substring(0, 500),
    timestamp: Number(e.timestamp || Date.now()),
  };
  const cost = numarPozitiv(e.cost);
  if (cost !== null) out.cost = cost;
  const kg = numarPozitiv(e.kg);
  if (kg !== null) out.kg = kg;
  const treeId = textScurt(e.treeId, 40);
  if (treeId) out.treeId = treeId;
  const species = textScurt(e.species, 40);
  if (species) out.species = species;
  return out;
}

// Citire stricta: eroare/timeout → arunca (NU se trateaza ca „jurnal gol”).
// Inainte, un timeout la citire era tratat ca [] si urma o scriere care suprascria jurnalul (AU-6-2).
async function citesteStrict(kv, K) {
  const v = await withTimeout(kv.get(K.data), 5000);
  if (v === null || v === undefined) return [];
  if (!Array.isArray(v)) throw new Error("Format jurnal neasteptat in Redis");
  return v;
}

// { "<id>": deletedAt } — citire tolerant: o eroare inseamna „fara tombstone-uri” (cel mult o
// intrare stearsa poate reveni, dar jurnalul nu se blocheaza).
async function citesteTombstones(kv, K) {
  try {
    const v = await withTimeout(kv.hgetall(K.tomb), 5000);
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}

// Peste TOMB_MAX: id-urile cele mai vechi de scos (cele mai recente raman).
export function tombstonesDeScos(tomb, max = TOMB_MAX) {
  const keys = Object.keys(tomb || {});
  if (keys.length <= max) return [];
  return keys.sort((a, b) => Number(tomb[a]) - Number(tomb[b])).slice(0, keys.length - max);
}

async function scrieTombstone(kv, K, id) {
  await withTimeout(kv.hset(K.tomb, { [String(id)]: Date.now() }), 5000);
  try {
    if ((await withTimeout(kv.hlen(K.tomb), 5000)) > TOMB_MAX) {
      const vechi = tombstonesDeScos(await citesteTombstones(kv, K));
      if (vechi.length) await withTimeout(kv.hdel(K.tomb, ...vechi), 5000);
    }
  } catch {}
}

// Copie zilnica a starii de dinainte de prima scriere a zilei (pastrata 7 zile).
function backupZilnic(kv, K, stored) {
  if (!stored.length) return Promise.resolve();
  const zi = new Date().toISOString().slice(0, 10);
  return withTimeout(
    kv.set(K.bak + zi, stored, { ex: BACKUP_TTL_S, nx: true }),
    5000,
  ).catch(() => {});
}

function indisponibil(hdrs) {
  return Response.json(
    {
      error: "Serviciul de stocare indisponibil temporar. Incearca din nou.",
    },
    { status: 503, headers: hdrs },
  );
}

export default async function handler(req) {
  if (req.method === "OPTIONS") return handleOptions(req);

  const originErr = checkOrigin(req);
  if (originErr) return originErr;

  const limitErr = await rateLimit(req);
  if (limitErr) return limitErr;

  const hdrs = corsHeaders(req);
  const K = journalKeys();

  try {
    const kv = Redis.fromEnv();

    if (req.method === "GET") {
      // Citire esuata → 503 (clientul pastreaza jurnalul local si reincearca), nu „[]”.
      let entries;
      try {
        entries = await citesteStrict(kv, K);
      } catch (e) {
        console.error("API journal GET read failed:", e?.message);
        return indisponibil(hdrs);
      }
      // V3-E7: clientii noi cer si lista stergerilor (?deleted=1); cei vechi primesc tot lista simpla
      let wantDeleted = false;
      try {
        wantDeleted = new URL(req.url, "http://x").searchParams.get("deleted") === "1";
      } catch {}
      if (wantDeleted) {
        const tomb = await citesteTombstones(kv, K);
        return Response.json(
          { entries, deleted: Object.keys(tomb).map(Number).filter(Number.isFinite) },
          { headers: hdrs },
        );
      }
      return Response.json(entries, { headers: hdrs });
    }

    if (req.method === "POST") {
      // H5: size limit inainte de parse
      const bodyText = await req.text();
      if (bodyText.length > 100_000)
        return Response.json(
          { error: "Payload prea mare" },
          { status: 413, headers: hdrs },
        );
      let body;
      try {
        body = JSON.parse(bodyText);
      } catch {
        return Response.json(
          { error: "Body invalid" },
          { status: 400, headers: hdrs },
        );
      }
      let stored;
      try {
        stored = await citesteStrict(kv, K);
      } catch (e) {
        console.error("API journal POST read failed — nu scriu:", e?.message);
        return indisponibil(hdrs);
      }
      const tomb = await citesteTombstones(kv, K);
      const lista = Array.isArray(body) ? body : [body];
      // Restaurare din backup (?restore=1): intrarile restaurate castiga — tombstone-urile lor
      // se scot, altfel o stergere gresita n-ar mai putea fi reparata dintr-o copie (V3-E7 × V3-E8).
      let restore = false;
      try {
        restore = new URL(req.url, "http://x").searchParams.get("restore") === "1";
      } catch {}
      if (restore) {
        const ids = lista
          .filter((e) => e && typeof e === "object" && String(e.id) in tomb)
          .map((e) => String(e.id));
        if (ids.length) {
          await withTimeout(kv.hdel(K.tomb, ...ids), 5000);
          ids.forEach((id) => delete tomb[id]);
        }
      }
      const incoming = lista.filter((e) => !(e && typeof e === "object" && String(e.id) in tomb));

      const map = new Map();
      for (const e of stored) {
        const n = normalizeazaIntrare(e);
        if (n) map.set(n.id, n);
      }
      for (const e of incoming) {
        const n = normalizeazaIntrare(e);
        if (n) map.set(n.id, n);
      }
      const merged = [...map.values()].sort((a, b) => b.id - a.id);

      await backupZilnic(kv, K, stored);
      // Batch Redis writes: 1 RTT instead of 2
      await Promise.all([
        withTimeout(kv.set(K.data, merged), 5000),
        withTimeout(kv.set(K.lastUpdate, Date.now()), 5000),
      ]);
      return Response.json(
        { ok: true, count: merged.length },
        { headers: hdrs },
      );
    }

    if (req.method === "DELETE") {
      let body;
      try {
        body = await req.json();
      } catch {
        return Response.json(
          { error: "Body invalid" },
          { status: 400, headers: hdrs },
        );
      }
      const id = Number(body.id);
      if (!Number.isFinite(id)) {
        return Response.json(
          { error: "ID invalid" },
          { status: 400, headers: hdrs },
        );
      }
      let stored;
      try {
        stored = await citesteStrict(kv, K);
      } catch (e) {
        console.error("API journal DELETE read failed — nu scriu:", e?.message);
        return indisponibil(hdrs);
      }
      // tombstone-ul se scrie si cand intrarea nu (mai) e pe server: un alt telefon o poate avea
      await scrieTombstone(kv, K, id);
      const filtered = stored.filter((e) => e.id !== id);
      if (filtered.length === stored.length) {
        return Response.json(
          { ok: true, count: stored.length },
          { headers: hdrs },
        );
      }
      await backupZilnic(kv, K, stored);
      await withTimeout(kv.set(K.data, filtered), 5000);
      kv.set(K.lastUpdate, Date.now()).catch(() => {});
      return Response.json(
        { ok: true, count: filtered.length },
        { headers: hdrs },
      );
    }

    return Response.json(
      { error: "Metoda nepermisa" },
      { status: 405, headers: hdrs },
    );
  } catch (err) {
    const msg = err.message || String(err);
    console.error("API journal error:", msg);
    // Orice eroare Redis (URL invalid, timeout, ERR, etc.) → 503 graceful
    return indisponibil(hdrs);
  }
}
