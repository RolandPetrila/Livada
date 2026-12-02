# ADR 009 — Fara token/parola pe API (F5.1); UX simplu peste defense-in-depth

**Status:** ACTIVA (inlocuieste decizia „Token auth LIVADA_API_TOKEN” din 2026-03-27)  
**Data:** 2026-04-11

## Context
Aplicatia e folosita de Roland si de parintii lui pe telefon. Orice parola/token in browser creeaza frictiune la fiecare dispozitiv nou sau stergere de cache. Site obscur, fara date financiare/PII.

## Decizie
- NU se implementeaza `LIVADA_API_TOKEN` (codul din `_auth.js` sare verificarea cand variabila lipseste).
- Protectie = verificare origine + rate limit (contor Redis per ruta + fallback in memorie) + DOMPurify.
- Fara conturi/multi-user (PLAN_v3 3.5 sarit). Marcajele (2026-12) urmeaza aceeasi regula (D9, D10).

## Alternative respinse
Token simplu (decizia initiala 2026-03-27, post-audit T2); OAuth/JWT (overkill); multi-user.

## Consecinte
La recomandari de securitate se judeca threat model-ul real. Exceptie: daca aplicatia devine publica/comerciala sau apar date sensibile, se redeschide.

## Sursa
`CLAUDE.md` „Decizii inchise” F5.1; memorie `feedback_ux_over_defense_in_depth.md`; `PLAN_DECISIONS.md` (Securitate API); memorie `project_ai_ratelimit_fallback_20260624.md` (rate limit per ruta)
