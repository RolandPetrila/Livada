# ADR 007 — Edge Runtime obligatoriu pe rutele cu I/O extern

**Status:** ACTIVA (inlocuieste decizia „Node.js pe toate rutele” din 2026-03-27)  
**Data:** 2026-03-27 (initial Node) → 2026-04 (Edge) → 2026-10-27 (streaming)

## Context
Pe Vercel Hobby, functiile Node asteptau I/O-ul de fundal si dadeau 504; `maxDuration > 10` pe Hobby dadea 504 permanent chiar si pe o functie goala.

## Decizie
- Orice ruta API cu I/O extern → `export const config = { runtime: "edge" }`.
- NU se foloseste `maxDuration > 10` pe Hobby.
- Rute Edge cu raspuns > ~20 s → `streamJson` din `api/_stream.js` (primul octet < 25 s, apoi flux).
- Exceptii Node: `photos.js` (ADR 008), `push-broadcast.js` (web-push).

## Alternative respinse
Node.js pe toate rutele (decizia initiala 2026-03-27 — incompatibilitatea cu undici era doar pentru Blob); `maxDuration: 60`.

## Consecinte
Rutele noi (ex. `/api/marcaje`) se scriu pe Edge. Un API extern care raspunde 403 cu HTML Cloudflare din Edge se muta pe Node.

## Sursa
`PLAN_DECISIONS.md` (Sesiunea 3 — Node.js runtime); memorii `feedback_edge_runtime.md`, `feedback_maxduration_hobby.md`, `project_ai_remediere_20261027.md`; `CLAUDE.md` „Reguli”
