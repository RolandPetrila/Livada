// api/_ai.js — Helpers AI comune (Groq, Gemini) + lant de fallback
// Importat de: ask.js, report.js, diagnose.js, identify.js
import { fetchWithTimeout } from "./_timeout.js";

// Modele curente — verificate live 2026-12-02 (GET /models + apel real, inclusiv cu imagini).
// La retragerea unui model se schimba DOAR aici. Istoric retrageri: Groq llama-4-scout +
// llama-3.3-70b (404), xAI grok-2-vision (404), GitHub Models (retras 30.07.2026),
// Cerebras (402 — fara plan gratuit), Gemini 2.5-pro (indisponibil conturi noi),
// Gemini 2.5 Flash (oprit 2026-12-01, redirectat la 3.5 Flash-Lite), Mistral (API doar platit:
// 402 din 2026-12), xAI (doar platit) — ultimele doua scoase din lant (AU-5-1, AU-5-2).
export const MODELS = {
  groqPrimary: "openai/gpt-oss-120b",
  groqFallback: "qwen/qwen3.8-27b",
  groqVision: "qwen/qwen3.8-27b", // accepta imagini (max 3), 1000 cereri/zi, 8000 tokeni/min
  geminiFlash: "gemini-3.8-flash", // gratuit; frecvent 503 „high demand” → timp scurt in lant
  geminiLite: "gemini-3.5-flash-lite",
};

// Etichete afisate in UI (campul _model din raspunsuri)
export const LABELS = {
  groqPrimary: "Groq GPT-OSS 120B",
  groqFallback: "Groq Qwen 3.8",
  groqVision: "Groq Qwen 3.8 (vision)",
  geminiFlash: "Gemini 3.8 Flash",
  geminiLite: "Gemini 3.5 Flash-Lite",
};

const GEMINI_URL = (model) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

// Normalizeaza input la array de {base64, mimeType}.
// Accepta:
//  - (base64String, mimeTypeString)
//  - (imagesArray, ignoredMimeArg) — array de {base64, mimeType}
function normalizeImages(base64OrArr, mimeType) {
  if (Array.isArray(base64OrArr)) {
    return base64OrArr
      .filter((i) => i && i.base64)
      .map((i) => ({ base64: i.base64, mimeType: i.mimeType || "image/jpeg" }));
  }
  return [{ base64: base64OrArr, mimeType: mimeType || "image/jpeg" }];
}

// „Thinking”: familia 2.5 → thinkingBudget; familia 3.x Flash (nu Lite) → thinkingLevel.
// thinkingBudget 0 (= raspuns rapid) devine thinkingLevel "low" pe 3.x: "minimal" e respins
// cu 400 pe gemini-3.8-flash (testat 2026-12-02), iar implicit ("high") dureaza 45–80 s.
function geminiGenerationConfig(model, { maxTokens, temperature, thinkingBudget }) {
  const cfg = { maxOutputTokens: maxTokens, temperature };
  if (thinkingBudget === undefined) return cfg;
  if (model.startsWith("gemini-2.5")) {
    cfg.thinkingConfig = { thinkingBudget };
  } else if (/^gemini-3\.\d+-flash$/.test(model)) {
    cfg.thinkingConfig = { thinkingLevel: thinkingBudget === 0 ? "low" : "high" };
  }
  return cfg;
}

export async function callGemini(
  apiKey,
  model,
  base64OrImages,
  mimeType,
  prompt,
  timeoutMs,
  { maxTokens = 8192, temperature = 0.3, thinkingBudget } = {},
) {
  const images = normalizeImages(base64OrImages, mimeType);
  const parts = [{ text: prompt }];
  for (const img of images) {
    parts.push({ inline_data: { mime_type: img.mimeType, data: img.base64 } });
  }
  return fetchWithTimeout(
    GEMINI_URL(model),
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: geminiGenerationConfig(model, {
          maxTokens,
          temperature,
          thinkingBudget,
        }),
      }),
    },
    timeoutMs,
  );
}

// Gemini text din mesaje in format OpenAI (system/user/assistant)
export async function callGeminiText(
  apiKey,
  model,
  messages,
  timeoutMs,
  { maxTokens = 8192, temperature = 0.3, thinkingBudget } = {},
) {
  const system = messages
    .filter((m) => m.role === "system")
    .map((m) => m.content)
    .join("\n\n");
  const contents = messages
    .filter((m) => m.role !== "system")
    .map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.content }],
    }));
  return fetchWithTimeout(
    GEMINI_URL(model),
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify({
        ...(system ? { systemInstruction: { parts: [{ text: system }] } } : {}),
        contents,
        generationConfig: geminiGenerationConfig(model, {
          maxTokens,
          temperature,
          thinkingBudget,
        }),
      }),
    },
    timeoutMs,
  );
}

// Groq (OpenAI-compat). gpt-oss e model "reasoning": efort scazut = raspuns ~25% mai rapid,
// calitate practic identica pe intrebari de pomicultura (testat 2026-10-27).
export function callGroq(
  messages,
  model,
  timeoutMs,
  { maxTokens = 8192, temperature = 0.3 } = {},
) {
  const KEY = process.env.GROQ_API_KEY;
  if (!KEY) throw new Error("GROQ_API_KEY lipsa");
  return fetchWithTimeout(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${KEY}`,
      },
      body: JSON.stringify({
        model,
        messages,
        max_tokens: maxTokens,
        temperature,
        ...(model.startsWith("openai/gpt-oss") ? { reasoning_effort: "low" } : {}),
      }),
    },
    timeoutMs,
  );
}

// Groq vision (Qwen 3.8): max 3 imagini; fara „reasoning” (altfel gandirea consuma tokenii,
// iar limita contului e 8000 tokeni/min — testat 2026-12-02: 2 poze + raspuns ≈ 4300 tokeni)
export function callGroqVision(model, base64OrImages, mimeType, prompt, timeoutMs, { maxTokens = 3000, temperature = 0.3 } = {}) {
  const KEY = process.env.GROQ_API_KEY;
  if (!KEY) throw new Error("GROQ_API_KEY lipsa");
  const images = normalizeImages(base64OrImages, mimeType).slice(0, 3);
  const content = [{ type: "text", text: prompt }];
  for (const img of images) {
    content.push({ type: "image_url", image_url: { url: `data:${img.mimeType};base64,${img.base64}` } });
  }
  return fetchWithTimeout(
    "https://api.groq.com/openai/v1/chat/completions",
    {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${KEY}` },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content }],
        max_tokens: Math.min(maxTokens, 3000),
        temperature,
        reasoning_effort: "none",
      }),
    },
    timeoutMs,
  );
}

// Gemini poate intoarce mai multe parti (si parti "thought") — le lipim doar pe cele de raspuns
export const geminiText = (json) => {
  const parts = json?.candidates?.[0]?.content?.parts;
  if (!Array.isArray(parts)) return null;
  const text = parts
    .filter((p) => !p.thought)
    .map((p) => p.text || "")
    .join("");
  return text || null;
};
// Unele modele (Qwen) pot emite <think>…</think> inainte de raspuns
export const openaiText = (json) => {
  const raw = json?.choices?.[0]?.message?.content;
  if (!raw) return null;
  return raw.replace(/<think>[\s\S]*?<\/think>\s*/g, "").trim() || null;
};

// Motiv lizibil pt notificarea de fallback din UI
// (afisat parintilor — fara JSON brut; detaliul tehnic ramane in log-uri si in ai-health)
export function describeFailure(label, err) {
  const e = String(err || "");
  if (/^quota/.test(e)) return `${label}: limita zilnica atinsa`;
  if (/^429/.test(e)) return `${label}: prea multe cereri acum`;
  if (/timeout|abort/i.test(e)) return `${label}: raspuns prea lent`;
  if (/^40[13]/.test(e) || /^400 .*key/i.test(e)) return `${label}: cheie API invalida`;
  if (/^402/.test(e)) return `${label}: fara credite`;
  if (/^404/.test(e)) return `${label}: model retras`;
  if (/^5\d\d/.test(e)) return `${label}: eroare temporara la furnizor`;
  return `${label} indisponibil`;
}

// ── Lant de fallback cu buget global de timp ───────────────────────────────────
// steps: [{ provider, label, enabled, maxMs, call(ms) → Promise<Response>, parse(json) → text }]
// Fiecare pas primeste min(maxMs, timp ramas). Pasii dezactivati (fara cheie / cota) sunt
// sariti. Fiecare incercare e consemnata in `attempts` (pt sanatate + cota in Redis).
// Intoarce { text, label, provider, index, reason } sau null daca toti pasii au esuat.
export async function runChain(steps, { deadline, log = () => {}, attempts = [], minMs = 3000 }) {
  let reason = "";
  for (let i = 0; i < steps.length; i++) {
    const step = steps[i];
    if (!step.enabled) {
      if (step.skipReason && !reason) reason = describeFailure(step.label, step.skipReason);
      continue;
    }
    const left = deadline - Date.now() - 500;
    if (left < minMs) {
      log(`${step.label}: buget de timp epuizat (${left}ms)`);
      break;
    }
    const ms = Math.min(step.maxMs, left);
    let err = "";
    try {
      const res = await step.call(ms);
      if (res.ok) {
        const json = await res.json();
        const text = step.parse(json);
        if (text) {
          attempts.push({ provider: step.provider, ok: true });
          // Redirectari tacute (ex. 2.5 Flash → 3.5 Flash-Lite): eticheta arata modelul REAL
          const mv = typeof json?.modelVersion === "string" ? json.modelVersion : "";
          const redirected = mv && step.model && !mv.startsWith(step.model);
          const label = redirected ? `${step.label} → ${mv}` : step.label;
          log(`${label} ok`);
          return { text, label, provider: step.provider, index: i, reason, ...(mv ? { modelVersion: mv } : {}) };
        }
        err = "raspuns gol";
      } else {
        const body = await res.text().catch(() => "");
        err = `${res.status} ${body.replace(/\s+/g, " ").substring(0, 120)}`.trim();
      }
    } catch (e) {
      err = e?.name === "AbortError" ? "timeout" : e?.message || "eroare";
    }
    attempts.push({ provider: step.provider, ok: false, err });
    log(`${step.label} esuat: ${err}`);
    if (!reason) reason = describeFailure(step.label, err);
  }
  return null;
}

// ── Pasi standard pentru vision (Diagnostic / Identificare) ────────────────────
// Ordine (2026-12-02): Gemini 3.8 Flash (cel mai bun, dar des 503 „high demand” → timp scurt)
// → 3.5 Flash-Lite cheia 1 (~1–5 s) → 3.5 Flash-Lite cheia 2 (cota separata) → Groq Qwen 3.8
// vision (alt furnizor, 1000/zi). Fiecare pas primeste min(maxMs, timpul ramas din buget).
// images: array {base64,mimeType} SAU base64 + mimeType. geminiBlocked = cota cheii 1 atinsa.
// liteFirst: incepe cu Flash-Lite (identificare: viteza conteaza mai mult decat finetea).
export function visionSteps(
  images,
  mimeType,
  prompt,
  opts,
  { geminiBlocked = false, primaryMs = 15000, liteFirst = false } = {},
) {
  const K1 = process.env.GOOGLE_AI_API_KEY;
  const K2 = process.env.GOOGLE_AI_API_KEY_2;
  const GROQ = process.env.GROQ_API_KEY;
  const gem = (key, model, provider, label, maxMs, enabled, skipReason = "") => ({
    provider,
    label,
    model,
    maxMs,
    enabled,
    skipReason,
    call: (ms) => callGemini(key, model, images, mimeType, prompt, ms, opts),
    parse: geminiText,
  });
  const flash = gem(K1, MODELS.geminiFlash, "gemini", LABELS.geminiFlash, primaryMs, !!K1 && !geminiBlocked, geminiBlocked ? "quota" : "");
  const lite = gem(K1, MODELS.geminiLite, "gemini_lite", LABELS.geminiLite, liteFirst ? Math.max(primaryMs, 20000) : 20000, !!K1);
  return [
    ...(liteFirst ? [lite, flash] : [flash, lite]),
    gem(K2, MODELS.geminiLite, "gemini_lite2", LABELS.geminiLite + " (cheia 2)", 20000, !!K2),
    {
      provider: "groq_vision",
      label: LABELS.groqVision,
      model: MODELS.groqVision,
      maxMs: 25000,
      enabled: !!GROQ,
      call: (ms) => callGroqVision(MODELS.groqVision, images, mimeType, prompt, ms, opts),
      parse: openaiText,
    },
  ];
}

// ── Pasi standard pentru text (Intreaba / Raport / A doua parere) ───────────────
export function textSteps(messages, { maxTokens = 8192, temperature = 0.3 } = {}) {
  const opts = { maxTokens, temperature };
  const K1 = process.env.GOOGLE_AI_API_KEY;
  const K2 = process.env.GOOGLE_AI_API_KEY_2;
  const hasGroq = !!process.env.GROQ_API_KEY;
  const gem = (key, provider) => ({
    provider,
    label: LABELS.geminiLite,
    model: MODELS.geminiLite,
    enabled: !!key,
    maxMs: 25000,
    call: (ms) => callGeminiText(key, MODELS.geminiLite, messages, ms, opts),
    parse: geminiText,
  });
  return {
    groqPrimary: {
      provider: "groq",
      label: LABELS.groqPrimary,
      enabled: hasGroq,
      maxMs: 25000,
      call: (ms) => callGroq(messages, MODELS.groqPrimary, ms, opts),
      parse: openaiText,
    },
    groqFallback: {
      provider: "groq",
      label: LABELS.groqFallback,
      enabled: hasGroq,
      maxMs: 20000,
      call: (ms) => callGroq(messages, MODELS.groqFallback, ms, opts),
      parse: openaiText,
    },
    // Gemini Lite: cheia 2 intai (cheia 1 e rezervata diagnosticului foto)
    geminiLite2: gem(K2, "gemini_lite2"),
    geminiLite1: gem(K1, "gemini_lite"),
  };
}

// ── Verificare zilnica a modelelor (din meteo-cron, o data pe zi) ───────────────
// Cate un apel minim la fiecare model din lant → `ai-health` (panoul AI arata un model cazut in
// aceeasi zi, nu dupa 14 zile de „verde fals” — AU-5-3). HTTP 200 = model viu (nu conteaza textul).
// Toate apelurile ruleaza in paralel, fiecare cu `ms` maxim; nu arunca niciodata.
export async function pingAiModels(ms = 6000) {
  const K1 = process.env.GOOGLE_AI_API_KEY;
  const K2 = process.env.GOOGLE_AI_API_KEY_2;
  const hasGroq = !!process.env.GROQ_API_KEY;
  const msg = [{ role: "user", content: "Raspunde doar: OK" }];
  const checks = [];
  if (hasGroq) {
    checks.push({ providers: ["groq"], run: () => callGroq(msg, MODELS.groqPrimary, ms, { maxTokens: 16 }) });
    checks.push({ providers: ["groq_vision"], run: () => callGroq(msg, MODELS.groqVision, ms, { maxTokens: 16 }) });
  }
  if (K1) {
    checks.push({ providers: ["gemini"], run: () => callGeminiText(K1, MODELS.geminiFlash, msg, ms, { maxTokens: 64 }) });
    checks.push({ providers: ["gemini_lite"], run: () => callGeminiText(K1, MODELS.geminiLite, msg, ms, { maxTokens: 16 }) });
  }
  if (K2) {
    checks.push({ providers: ["gemini_lite2"], run: () => callGeminiText(K2, MODELS.geminiLite, msg, ms, { maxTokens: 16 }) });
  }
  const results = await Promise.all(
    checks.map(async (c) => {
      try {
        const res = await c.run();
        return { c, ok: res.ok, err: res.ok ? "" : `${res.status}` };
      } catch (e) {
        return { c, ok: false, err: e?.name === "AbortError" ? "timeout" : e?.message || "eroare" };
      }
    }),
  );
  const attempts = [];
  for (const r of results) {
    for (const provider of r.c.providers) attempts.push({ provider, ok: r.ok, ...(r.ok ? {} : { err: r.err }) });
  }
  return attempts;
}
