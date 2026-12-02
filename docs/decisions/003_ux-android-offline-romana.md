# ADR 003 — UX: Android-first, offline-first, romana 100%

**Status:** ACTIVA  
**Data:** 2026-03-27

## Context
Utilizatorii reali sunt Roland (desktop + telefon) si parintii lui (telefon Android, non-tehnici); in livada semnalul e slab.

## Decizie
- Viewport 360 px prioritar, atingeri ≥ 44×44 px, font ≥ 16 px.
- Documentatia merge 100% fara internet; functiile online au fallback.
- Tot UI-ul in romana; codul in engleza.
- Uneltele (Calculator, Jurnal, Calendar, Meteo, Export) = bara de jos cu 5 butoane care deschid ferestre (modale), nu tab-uri separate.

## Alternative respinse
Tab-uri separate pentru unelte (ar fi aglomerat bara de tab-uri).

## Consecinte
Orice functie noua se testeaza intai la 360 px. Restructurarea 2026-12 inlocuieste bara de tab-uri cu meniul ☰, dar pastreaza bara de jos (D4).

## Sursa
`PLAN_DECISIONS.md` (Prioritati UX, T1 Structura tools); `CLAUDE.md` „Reguli”
