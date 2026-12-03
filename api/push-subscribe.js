// Audit #1 — Web Push VAPID subscribe/unsubscribe endpoint (Edge Runtime)
// POST: salveaza subscription in Redis (key: livada:push-subs, set de JSON strings)
// DELETE: elimina subscription dupa endpoint
import { Redis } from "@upstash/redis";
import { corsHeaders, handleOptions, rateLimit, checkOrigin } from "./_auth.js";

export const config = { runtime: "edge" };

const SUBS_KEY = "livada:push-subs";

// AU-8-4: membrii setului cu acelasi endpoint (forma stocata = string JSON; @upstash/redis
// intoarce obiecte la smembers). Scoatem dupa endpoint, nu dupa JSON-ul exact: cheile se pot
// schimba, iar JSON-ul trimis la dezabonare poate avea alta ordine a campurilor.
async function membersWithEndpoint(kv, endpoint) {
  const all = (await kv.smembers(SUBS_KEY)) || [];
  const out = [];
  for (const m of all) {
    let o = m;
    if (typeof m === "string") {
      try {
        o = JSON.parse(m);
      } catch {
        continue;
      }
    }
    if (o && o.endpoint === endpoint) out.push(typeof m === "string" ? m : JSON.stringify(m));
  }
  return out;
}

export default async function handler(req) {
  if (req.method === "OPTIONS") return handleOptions(req);

  const originErr = checkOrigin(req);
  if (originErr) return originErr;

  const rlErr = await rateLimit(req, 10);
  if (rlErr) return rlErr;

  let kv;
  try {
    kv = Redis.fromEnv();
  } catch {
    return Response.json(
      { error: "Redis nu este configurat" },
      { status: 503, headers: corsHeaders(req) },
    );
  }

  try {
    const body = await req.json();
    const sub = body?.subscription;

    if (req.method === "DELETE" || body?.action === "unsubscribe") {
      if (typeof sub?.endpoint !== "string" || !sub.endpoint) {
        return Response.json(
          { error: "Lipseste endpoint" },
          { status: 400, headers: corsHeaders(req) },
        );
      }
      const stale = await membersWithEndpoint(kv, sub.endpoint);
      if (stale.length) await kv.srem(SUBS_KEY, ...stale);
      return Response.json(
        { ok: true, action: "unsubscribed", removed: stale.length },
        { headers: corsHeaders(req) },
      );
    }

    if (!sub?.endpoint || !sub?.keys?.auth || !sub?.keys?.p256dh) {
      return Response.json(
        { error: "Subscription invalida (lipseste endpoint/keys)" },
        { status: 400, headers: corsHeaders(req) },
      );
    }

    // Folosim SADD + SREM — set natural dedup pe JSON string
    // (acelasi user care re-subscribe nu dubleaza)
    const subJson = JSON.stringify(sub);
    // acelasi endpoint cu alte chei (reabonare) → varianta veche iese, altfel push dublu/esuat
    const old = (await membersWithEndpoint(kv, sub.endpoint)).filter((m) => m !== subJson);
    if (old.length) await kv.srem(SUBS_KEY, ...old);
    await kv.sadd(SUBS_KEY, subJson);
    return Response.json(
      { ok: true, action: "subscribed" },
      { headers: corsHeaders(req) },
    );
  } catch (err) {
    console.error("push-subscribe error:", err?.message);
    return Response.json(
      { error: "Eroare salvare subscription" },
      { status: 500, headers: corsHeaders(req) },
    );
  }
}
