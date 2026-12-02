# ADR 013 — Cron meteo: 12 Vercel Cron zilnice; GitHub orar dezactivat

**Status:** ACTIVA  
**Data:** 2026-10-27

## Context
GitHub dezactiveaza schedule-ul dupa 60 de zile fara activitate (repo public). Vercel Hobby: max 1×/zi per cron, precizie ±59 min.

## Decizie
12 Vercel Cron zilnice in `vercel.json` (`/api/meteo-cron?slot=HH`, ore pare UTC) = baza permanenta. GitHub Actions orar (`meteo-cron.yml`) DEZACTIVAT intentionat — Roland nu vrea actualizare orara; ramane doar pentru rulare manuala. Nu se reactiveaza fara cerere explicita.

## Alternative respinse
Actiunea „keepalive-workflow” (blocata de GitHub pentru incalcare ToS); un singur cron zilnic (prea rar pentru inghet).

## Consecinte
Alertele se actualizeaza ~la 2 ore. `/api/ping` raporteaza starea cron-ului.

## Sursa
`CLAUDE.md` „Deploy”; `ISSUES.md` #7; memorie `project_ai_remediere_20261027.md`
