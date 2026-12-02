# ADR 016 — Modele AI: sursa unica in _ai.js + lanturi de fallback

**Status:** ACTIVA (inlocuieste deciziile 2026-03-27: Gemini 2.0 Flash, Groq Llama 3.3)  
**Data:** 2026-10-27 (commit `01eab00`, `000802c`)

## Context
2026: furnizorii gratuiti au retras 5 modele fara aviz; Cerebras a trecut pe plata (402); GitHub Models a fost retras; `ai-status` arata verde doar pe baza existentei cheii.

## Decizie
- `MODELS` / `LABELS` in `api/_ai.js` = singura sursa de modele; `runChain` cu buget global de timp.
- Text (`ask`, `report`): Groq GPT-OSS 120B → Groq Qwen 3.8 → Gemini 3.5 Flash-Lite.
- „A doua parere” = Gemini 3.5 Flash-Lite (`preferModel: "second"`) — decizie Roland 2026-10-27.
- Vision (`diagnose`): Gemini 2.5 Flash (thinking 0) → 3.5 Flash-Lite → cheia 2 → Pixtral → Grok 4.3; Pl@ntNet in paralel; Plant.id doar ca ultima sursa (credite totale limitate).
- Identificare: Flash-Lite primar (2.5 Flash are doar 20 cereri/zi, pastrat pentru diagnostic).
- `ai-status` = stare reala din apeluri (`ai-health:<provider>` in Redis, doar categoria erorii).
- La „AI indisponibil”: apel REAL de chat la furnizor, apoi se schimba doar `MODELS`.
- Quota Gemini atinsa NU blocheaza: se trece pe rezerve.

## Alternative respinse
Cerebras (402), GitHub Models (retras), HuggingFace (402), Llama pe Groq (retrase), health-check doar pe cheie.

## Consecinte
Verificare periodica a modelelor (audit Faza 3, categoria 5). Data curenta se injecteaza in prompt.

## Sursa
`ISSUES.md` #1–#8, #12; memorii `project_ai_remediere_20261027.md`, `project_ai_ratelimit_fallback_20260624.md`, `project_ai_date_chat_cerebras_20260624.md`; `PLAN_DECISIONS.md` (Gemini 2.0 Flash, Groq Llama 3.3)
