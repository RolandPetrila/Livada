# ADR 019 — PWA: actualizare automata prin controllerchange

**Status:** ACTIVA  
**Data:** 2026-06-24 (commit `82b44e4`)

## Context
Bucla infinita „Versiune noua disponibila” pe telefon: `forceAppUpdate()` dezinregistra SW-ul, iar `activate` posta din nou mesajul de update.

## Decizie
SW cu `skipWaiting` + `clients.claim`; pagina reincarca la `controllerchange`, doar daca exista controller la pornire; reincarcarea se amana cat timp utilizatorul scrie; `reg.update()` la 1 h si la revenirea in prim-plan; badge `✓ v<data> <ora>`. Versiunea cache-ului vine automat din `BUILD_DATE`.

## Alternative respinse
Banner cu buton „Reincarca” (bucla); bump manual al versiunii de cache (decizia SW cache v3 din 2026-03-27).

## Consecinte
Nu se posteaza mesaje de update neconditionat din `activate`.

## Sursa
memorie `project_pwa_autoupdate_20260624.md`; `PLAN_DECISIONS.md` (SW cache v3)
