# ADR 006 — Stocare: Upstash Redis + Vercel Blob

**Status:** ACTIVA  
**Data:** 2026-03-27

## Context
Sincronizare jurnal, istoric meteo, alerte si galerie foto intre dispozitive.

## Decizie
`@upstash/redis` (nu `@vercel/kv`, depreciat) pentru date; `@vercel/blob` pentru poze. Ambele provizionate manual din Vercel Dashboard → Storage.

## Alternative respinse
`@vercel/kv` (depreciat oficial).

## Consecinte
Fara Redis: functiile locale merg, sincronizarea nu. Env vars: `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`, `BLOB_READ_WRITE_TOKEN`. Atentie: env-ul local arata spre Redis-ul de PRODUCTIE (teste locale cu `UPSTASH_REDIS_REST_URL=` gol).

## Sursa
`PLAN_DECISIONS.md` (@upstash/redis; KV/Blob provizionare); memorie `project_ai_remediere_20261027.md`
