# ADR 002 — Zero costuri: doar servicii cu plan gratuit permanent

**Status:** ACTIVA  
**Data:** 2026-03-27

## Context
Proiect personal/semi-comercial fara buget pentru servicii recurente.

## Decizie
Orice serviciu, API sau unealta noua trebuie sa aiba plan gratuit PERMANENT (nu trial). La propuneri se marcheaza [FREE] / [PLATIT] / [FREE cu limite].

## Alternative respinse
Servicii cu trial temporar sau cu card obligatoriu (ex. Cerebras dupa iulie 2026 — HTTP 402, eliminat; HuggingFace Inference — 402 fara credite).

## Consecinte
Lanturile AI au nevoie de fallback-uri (furnizorii gratuiti retrag modele fara aviz — ADR 016). Cotele gratuite (ex. Gemini 2.5 Flash 20 cereri/zi) limiteaza functiile noi.

## Sursa
`PLAN_DECISIONS.md` (Buget); memorie `feedback_free_services_only.md`; `ISSUES.md` #2, #10
