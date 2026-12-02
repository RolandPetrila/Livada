# ADR 011 — CSP cu unsafe-inline — migrare amanata (H1)

**Status:** AMANATA  
**Data:** 2026-04-11

## Context
Tot JS-ul si CSS-ul sunt inline in `index.html` (ADR 001). Auditul 2026-04-11 a marcat `unsafe-inline` ca HIGH teoretic.

## Decizie
Migrarea la CSP pe hash-uri se amana; DOMPurify ramane stratul activ. Plan detaliat: `docs/audit/CSP_MIGRATION_PLAN.md` (Optiunea B, 6–8 h).

## Alternative respinse
Migrare imediata (complexitate de build in plin V2).

## Consecinte
Ramane in ROADMAP ca V3-T7. `vercel.json` (CSP) nu se modifica fara cerere.

## Sursa
`CLAUDE.md` „Audit findings — actiuni amanate”; V3 „Ce s-a inchis / decis”
