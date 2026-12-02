import { Redis } from "@upstash/redis";
import { corsHeaders, handleOptions, rateLimit, checkOrigin } from "./_auth.js";
import { withTimeout } from "./_timeout.js";

// Edge Runtime: raspunsul e trimis imediat, fetch-ul Redis background e abandonat
export const config = { runtime: "edge" };

const KEY = "livada:journal";
const BACKUP_PREFIX = "livada:journal:bak:";
const BACKUP_TTL_S = 7 * 24 * 3600;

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
async function citesteStrict(kv) {
  const v = await withTimeout(kv.get(KEY), 5000);
  if (v === null || v === undefined) return [];
  if (!Array.isArray(v)) throw new Error("Format jurnal neasteptat in Redis");
  return v;
}

// Copie zilnica a starii de dinainte de prima scriere a zilei (pastrata 7 zile).
function backupZilnic(kv, stored) {
  if (!stored.length) return Promise.resolve();
  const zi = new Date().toISOString().slice(0, 10);
  return withTimeout(
    kv.set(BACKUP_PREFIX + zi, stored, { ex: BACKUP_TTL_S, nx: true }),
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

  try {
    const kv = Redis.fromEnv();

    if (req.method === "GET") {
      // Citire esuata → 503 (clientul pastreaza jurnalul local si reincearca), nu „[]”.
      let entries;
      try {
        entries = await citesteStrict(kv);
      } catch (e) {
        console.error("API journal GET read failed:", e?.message);
        return indisponibil(hdrs);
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
        stored = await citesteStrict(kv);
      } catch (e) {
        console.error("API journal POST read failed — nu scriu:", e?.message);
        return indisponibil(hdrs);
      }
      const incoming = Array.isArray(body) ? body : [body];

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

      await backupZilnic(kv, stored);
      // Batch Redis writes: 1 RTT instead of 2
      await Promise.all([
        withTimeout(kv.set(KEY, merged), 5000),
        withTimeout(kv.set("livada:journal:last-update", Date.now()), 5000),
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
        stored = await citesteStrict(kv);
      } catch (e) {
        console.error("API journal DELETE read failed — nu scriu:", e?.message);
        return indisponibil(hdrs);
      }
      const filtered = stored.filter((e) => e.id !== id);
      if (filtered.length === stored.length) {
        return Response.json(
          { ok: true, count: stored.length },
          { headers: hdrs },
        );
      }
      await backupZilnic(kv, stored);
      await withTimeout(kv.set(KEY, filtered), 5000);
      kv.set("livada:journal:last-update", Date.now()).catch(() => {});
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
