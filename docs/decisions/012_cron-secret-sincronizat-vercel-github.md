# ADR 012 — CRON_SECRET obligatoriu si sincronizat in Vercel + GitHub

**Status:** ACTIVA  
**Data:** 2026-04-14

## Context
Incident 2026-04-12 → 04-14: workflow-ul GitHub a esuat de 25+ ori cu 401 (secretul lipsea din GitHub).

## Decizie
`meteo-cron.js` intoarce 500 daca secretul lipseste si 401 daca nu se potriveste. Orice rotatie se face ATOMIC in Vercel env (apoi redeploy) si in GitHub repo secrets. Valoarea se scrie fara spatii (`tr -d '[:space:]'`).

## Alternative respinse
—

## Consecinte
Workflow-ul are verificare fail-fast pe secret gol.

## Sursa
`CLAUDE.md` „Decizii inchise” F3.4; memorie `project_cron_secret_sync_20260414.md`
