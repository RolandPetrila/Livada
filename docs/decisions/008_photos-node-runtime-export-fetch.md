# ADR 008 — photos.js ramane pe Node, cu export default { fetch }

**Status:** ACTIVA  
**Data:** 2026-04 (S10) si 2026-06-24 (commit `362141f`)

## Context
`@vercel/blob` foloseste `undici` (incompatibil cu Edge — a blocat 5 deploy-uri in S10). Apoi, 2026-06-24: `export default async function handler(req)` care intoarce `Response` pe Node e tratat ca handler legacy `(req, res)` → 504 la orice metoda.

## Decizie
`api/photos.js` pe Node, cu `export default { async fetch(req) { ... } }` (Web Standard). Orice ruta Node noua care intoarce `Response` foloseste `export default { fetch }` sau exporturi `GET/POST`.

## Alternative respinse
Edge pentru photos (incompatibil); `export default function` (504).

## Consecinte
Lista de poze are cache Redis (TTL 1 h, invalidat la upload/stergere) + `list()` cu timeout.

## Sursa
memorii `feedback_blob_edge_incompatibil.md`, `project_photos_504_timeout_20260623.md`; `CLAUDE.md` „Audit findings”
