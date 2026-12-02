// Marcaje pe ecran (pin + chenar) — sincronizare intre dispozitive (restructurare 2026-12, D5/D10).
// Stocare: Redis HASH (camp = id marcaj, valoare = obiectul marcajului) → doua dispozitive care
// modifica marcaje diferite nu se suprascriu. Imbinare: castiga `actualizat_la` cel mai nou.
// Stergerile sunt tombstone (`sters: true`) ca sa nu reapara de pe alt dispozitiv; tombstone-urile
// mai vechi de 30 de zile se curata la scriere.
import { Redis } from "@upstash/redis";
import { corsHeaders, handleOptions, rateLimit, checkOrigin } from "./_auth.js";
import { withTimeout } from "./_timeout.js";

export const config = { runtime: "edge" };

export const MAX_MARCAJE = 500;
export const MAX_BODY = 100_000;
export const TOMBSTONE_TTL_MS = 30 * 24 * 3600 * 1000;
const TIPURI = ["vreau", "schimba", "nu", "intrebare"];
const FORME = ["pin", "chenar"];
const DISPOZITIVE = ["mobil", "tableta", "desktop"];

// Cheie separata pe mediu: DOAR productia scrie in `livada:marcaje`; preview/development
// (sau VERCEL_ENV lipsa) folosesc cheia de preview → testele de pe preview nu ating productia.
export function storeKey(env = process.env.VERCEL_ENV) {
  return env === "production" ? "livada:marcaje" : "livada:marcaje:preview";
}

const isStr = (v, max, min = 0) =>
  typeof v === "string" && v.length >= min && v.length <= max;
const isUnit = (v) => typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 1;
const isIso = (v) => isStr(v, 40, 10) && !Number.isNaN(Date.parse(v));

// Valideaza un marcaj primit. Intoarce { ok: true, m } (normalizat) sau { ok: false, camp }.
export function valideazaMarcaj(x) {
  if (!x || typeof x !== "object" || Array.isArray(x)) return { ok: false, camp: "marcaj" };
  if (!isStr(x.id, 40, 1) || !/^[A-Za-z0-9_-]+$/.test(x.id)) return { ok: false, camp: "id" };
  if (!TIPURI.includes(x.tip)) return { ok: false, camp: "tip" };
  if (!FORME.includes(x.forma)) return { ok: false, camp: "forma" };
  const sters = x.sters === true;
  if (!isStr(x.nota, 2000, sters ? 0 : 1) || (!sters && !x.nota.trim()))
    return { ok: false, camp: "nota" };
  if (!isStr(x.ecran, 80, 5) || !/^(tab|modal):[a-z0-9-]+$/.test(x.ecran))
    return { ok: false, camp: "ecran" };
  if (x.selector !== null && x.selector !== undefined && !isStr(x.selector, 300))
    return { ok: false, camp: "selector" };
  if (x.text_ancora !== null && x.text_ancora !== undefined && !isStr(x.text_ancora, 80))
    return { ok: false, camp: "text_ancora" };
  const z = x.zona;
  if (!z || typeof z !== "object" || !["x_rel", "y_rel", "w_rel", "h_rel"].every((k) => isUnit(z[k])))
    return { ok: false, camp: "zona" };
  const vp = x.viewport;
  if (
    !vp ||
    typeof vp !== "object" ||
    ![vp.w, vp.h].every((n) => Number.isInteger(n) && n > 0 && n <= 10000)
  )
    return { ok: false, camp: "viewport" };
  if (x.dispozitiv !== undefined && !DISPOZITIVE.includes(x.dispozitiv))
    return { ok: false, camp: "dispozitiv" };
  if (x.autor !== undefined && x.autor !== null && !isStr(x.autor, 30))
    return { ok: false, camp: "autor" };
  if (!isIso(x.creat_la)) return { ok: false, camp: "creat_la" };
  if (!isIso(x.actualizat_la)) return { ok: false, camp: "actualizat_la" };
  if (x.sters !== undefined && typeof x.sters !== "boolean") return { ok: false, camp: "sters" };

  return {
    ok: true,
    m: {
      id: x.id,
      tip: x.tip,
      forma: x.forma,
      nota: x.nota,
      ecran: x.ecran,
      selector: x.selector ?? null,
      text_ancora: x.text_ancora ?? null,
      zona: { x_rel: z.x_rel, y_rel: z.y_rel, w_rel: z.w_rel, h_rel: z.h_rel },
      viewport: { w: vp.w, h: vp.h },
      ...(x.dispozitiv ? { dispozitiv: x.dispozitiv } : {}),
      ...(x.autor ? { autor: x.autor } : {}),
      creat_la: x.creat_la,
      actualizat_la: x.actualizat_la,
      ...(sters ? { sters: true } : {}),
    },
  };
}

// true daca `nou` trebuie sa inlocuiasca `vechi` (mai nou; la egalitate castiga stergerea)
export function maiNou(nou, vechi) {
  if (!vechi) return true;
  const a = Date.parse(nou.actualizat_la);
  const b = Date.parse(vechi.actualizat_la);
  if (a !== b) return a > b;
  return nou.sters === true && vechi.sters !== true;
}

function lista(hash) {
  if (!hash || typeof hash !== "object") return [];
  return Object.values(hash)
    .map((v) => (typeof v === "string" ? safeParse(v) : v))
    .filter((v) => v && typeof v === "object" && v.id);
}
function safeParse(s) {
  try {
    return JSON.parse(s);
  } catch {
    return null;
  }
}

function raspuns(marcaje, hdrs, extra = {}) {
  const body = { ok: true, marcaje, ...extra };
  // Diagnostic DOAR in afara productiei: ce mediu vede ruta (confirmare cheie preview).
  if (process.env.VERCEL_ENV !== "production") body._env = process.env.VERCEL_ENV || null;
  return Response.json(body, { headers: hdrs });
}

export default async function handler(req) {
  if (req.method === "OPTIONS") return handleOptions(req);

  const originErr = checkOrigin(req);
  if (originErr) return originErr;

  const limitErr = await rateLimit(req);
  if (limitErr) return limitErr;

  const hdrs = corsHeaders(req);
  const KEY = storeKey();

  try {
    const kv = Redis.fromEnv();
    const citeste = async () => lista(await withTimeout(kv.hgetall(KEY), 5000));

    if (req.method === "GET") {
      return raspuns(await citeste(), hdrs);
    }

    if (req.method === "POST") {
      const text = await req.text();
      if (text.length > MAX_BODY)
        return Response.json({ error: "Payload prea mare" }, { status: 413, headers: hdrs });
      let body;
      try {
        body = JSON.parse(text);
      } catch {
        return Response.json({ error: "Body invalid" }, { status: 400, headers: hdrs });
      }
      const intrari = Array.isArray(body) ? body : Array.isArray(body?.marcaje) ? body.marcaje : null;
      if (!intrari)
        return Response.json({ error: "Lipseste lista de marcaje" }, { status: 400, headers: hdrs });

      const valide = [];
      for (const x of intrari) {
        const v = valideazaMarcaj(x);
        if (!v.ok)
          return Response.json(
            { error: "Marcaj invalid", camp: v.camp },
            { status: 400, headers: hdrs },
          );
        valide.push(v.m);
      }

      const existente = await citeste();
      const map = new Map(existente.map((m) => [m.id, m]));
      const deScris = {};
      for (const m of valide) {
        if (maiNou(m, map.get(m.id))) {
          map.set(m.id, m);
          deScris[m.id] = m;
        }
      }

      // Curatare tombstone-uri vechi
      const acum = Date.now();
      const deSters = [];
      for (const m of map.values()) {
        if (m.sters && acum - Date.parse(m.actualizat_la) > TOMBSTONE_TTL_MS) {
          deSters.push(m.id);
          map.delete(m.id);
          delete deScris[m.id];
        }
      }

      if (map.size > MAX_MARCAJE)
        return Response.json(
          { error: `Limita de ${MAX_MARCAJE} de marcaje a fost atinsa` },
          { status: 422, headers: hdrs },
        );

      const ops = [];
      if (Object.keys(deScris).length) ops.push(withTimeout(kv.hset(KEY, deScris), 5000));
      if (deSters.length) ops.push(withTimeout(kv.hdel(KEY, ...deSters), 5000));
      await Promise.all(ops);
      return raspuns([...map.values()], hdrs, { scrise: Object.keys(deScris).length });
    }

    if (req.method === "DELETE") {
      // „Goleste tot”: tombstone pentru toate marcajele (pe toate dispozitivele).
      const acum = new Date().toISOString();
      const existente = await citeste();
      const deScris = {};
      for (const m of existente) {
        if (!m.sters) deScris[m.id] = { ...m, sters: true, actualizat_la: acum };
      }
      if (Object.keys(deScris).length) await withTimeout(kv.hset(KEY, deScris), 5000);
      const toate = existente.map((m) => deScris[m.id] || m);
      return raspuns(toate, hdrs, { sterse: Object.keys(deScris).length });
    }

    return Response.json({ error: "Metoda nepermisa" }, { status: 405, headers: hdrs });
  } catch (err) {
    console.error("API marcaje error:", err?.message || String(err));
    return Response.json(
      { error: "Serviciul de stocare indisponibil temporar. Incearca din nou." },
      { status: 503, headers: hdrs },
    );
  }
}
