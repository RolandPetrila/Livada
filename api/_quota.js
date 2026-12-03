// AI cost tracking + quota guard + sanatate reala per furnizor
// Contor Redis per provider per zi (Europe/Bucharest) + ultima stare reala a fiecarui apel.
// Starea reala exista pentru ca prezenta cheii NU inseamna functionare (2026-10-27: Groq/Cerebras/
// GitHub Models aveau cheie, dar toate apelurile reale esuau → panoul AI arata fals "verde").
import { Redis } from "@upstash/redis";

// Limite free tier. Gemini 3.5 Flash-Lite = 15 RPM / 500 RPD [CERT 2026-10-27, AI Studio, proiect
// "Livada"]. Gemini 3.8 Flash: limita zilnica NEPUBLICATA (Google o arata doar in AI Studio) →
// daily: null = fara blocare preventiva; la depasire raspunde 429 si lantul trece mai departe.
// Groq: 1000 cereri/zi PER MODEL [CERT 2026-12-02, antetul x-ratelimit-limit-requests].
// Cheia 2 e in alt proiect Google → cota separata (gemini_lite2). Mistral/xAI scoase (doar platit).
export const QUOTA_LIMITS = {
  gemini: { daily: null, warn: 0.8, label: "Gemini 3.8 Flash (limita nepublicata)" },
  gemini_lite: { daily: 500, warn: 0.8, label: "Gemini 3.5 Flash-Lite" },
  gemini_lite2: { daily: 500, warn: 0.8, label: "Gemini 3.5 Flash-Lite (cheia 2)" },
  groq: { daily: 1000, warn: 0.85, label: "Groq (text)" },
  groq_vision: { daily: 1000, warn: 0.85, label: "Groq Qwen 3.8 (poze)" },
  plantnet: { daily: 500, warn: 0.8, label: "PlantNet" },
  // AU-5-4: Plant.id are 50 de credite TOTALE (nu se reseteaza) → contor fara data si fara expirare,
  // pornit de la 29 folosite (21 ramase, verificat in contul Plant.id la auditul 2026-12-02).
  plant_id: { daily: 50, total: true, initialUsed: 29, warn: 0.6, label: "Plant.ID (credite totale)" },
};

const HEALTH_TTL = 14 * 24 * 3600;
const REDIS_TIMEOUT_MS = 1500;

function todayRomania() {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/Bucharest",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

// In ai-health salvam DOAR categoria erorii (cod HTTP / timeout), nu corpul brut al raspunsului:
// /api/ai-status e public, iar corpul unei erori ar putea reflecta URL-uri cu chei (ex. Pl@ntNet).
function errCategory(err) {
  const e = String(err || "");
  const code = e.match(/\b([1-5]\d\d)\b/);
  if (code) return "HTTP " + code[1];
  if (/timeout|abort/i.test(e)) return "timeout";
  if (/gol/.test(e)) return "raspuns gol";
  return "eroare";
}

const quotaKey = (provider, day = todayRomania()) =>
  QUOTA_LIMITS[provider]?.total ? `ai-quota:${provider}:total` : `ai-quota:${provider}:${day}`;
// valoarea citita din Redis; cheia lipsa la un contor total = punctul de pornire (initialUsed)
const usedFrom = (provider, raw) =>
  raw === null || raw === undefined
    ? QUOTA_LIMITS[provider]?.total
      ? QUOTA_LIMITS[provider].initialUsed || 0
      : 0
    : Number(raw) || 0;
const healthKey = (provider) => `ai-health:${provider}`;

function withTimeout(promise, label) {
  return Promise.race([
    promise,
    new Promise((_, rej) =>
      setTimeout(() => rej(new Error(`${label} timeout`)), REDIS_TIMEOUT_MS),
    ),
  ]);
}

// Citeste (fara increment) daca providerul a depasit cota zilnica. Fail-open la Redis down.
export async function isOverQuota(provider) {
  const limit = QUOTA_LIMITS[provider];
  if (!limit || !limit.daily) return false;
  try {
    const used = await withTimeout(Redis.fromEnv().get(quotaKey(provider)), "Quota get");
    return usedFrom(provider, used) >= limit.daily;
  } catch {
    return false;
  }
}

// Consemneaza apelurile facute intr-o cerere: +1 la cota + ultima stare (ok/eroare).
// attempts: [{ provider, ok, err? }]. Nu arunca niciodata (best effort, 1 RTT).
export async function recordAiCalls(attempts) {
  if (!Array.isArray(attempts) || !attempts.length) return;
  try {
    const kv = Redis.fromEnv();
    const pipeline = kv.pipeline();
    const now = Date.now();
    const last = {};
    for (const a of attempts) {
      if (!a || !a.provider) continue;
      const lim = QUOTA_LIMITS[a.provider];
      if (lim?.total) {
        // doar apelurile reusite consuma credite; prima scriere porneste de la initialUsed (NX),
        // apoi +1; fara expirare
        if (!a.ok) {
          last[a.provider] = a;
          continue;
        }
        pipeline.set(quotaKey(a.provider), lim.initialUsed || 0, { nx: true });
        pipeline.incr(quotaKey(a.provider));
      } else if (lim) {
        pipeline.incr(quotaKey(a.provider));
        pipeline.expire(quotaKey(a.provider), 26 * 3600);
      }
      last[a.provider] = a; // ultima incercare per provider castiga
    }
    for (const [provider, a] of Object.entries(last)) {
      pipeline.set(
        healthKey(provider),
        { ok: !!a.ok, at: now, ...(a.ok ? {} : { err: errCategory(a.err) }) },
        { ex: HEALTH_TTL },
      );
    }
    await withTimeout(pipeline.exec(), "Record");
  } catch (e) {
    console.warn("[quota] record failed:", e?.message);
  }
}

// Citeste status curent toate provider-ele (fara increment)
export async function getQuotaStatus() {
  const out = {};
  try {
    const kv = Redis.fromEnv();
    const providers = Object.keys(QUOTA_LIMITS);
    const values = await withTimeout(kv.mget(...providers.map((p) => quotaKey(p))), "Quota mget");
    providers.forEach((provider, i) => {
      const used = usedFrom(provider, values[i]);
      const lim = QUOTA_LIMITS[provider];
      out[provider] = {
        used,
        limit: lim.daily,
        percent: lim.daily ? Math.round((used / lim.daily) * 100) : null,
        label: lim.label,
        warning: lim.daily ? used >= Math.floor(lim.daily * lim.warn) : false,
      };
    });
    return out;
  } catch {
    return { error: "quota_unavailable" };
  }
}

// Ultima stare reala per provider: { provider: { ok, at, err? } | null }
export async function getHealthStatus() {
  const out = {};
  try {
    const kv = Redis.fromEnv();
    const providers = Object.keys(QUOTA_LIMITS);
    const values = await withTimeout(kv.mget(...providers.map(healthKey)), "Health mget");
    providers.forEach((provider, i) => {
      out[provider] = values[i] || null;
    });
    return out;
  } catch {
    return { error: "health_unavailable" };
  }
}
