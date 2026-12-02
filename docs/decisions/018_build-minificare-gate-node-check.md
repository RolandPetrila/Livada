# ADR 018 — Build: minificare HTML + poarta node --check

**Status:** ACTIVA  
**Data:** 2026-04-15 (commit `5b7e6a6`), 2026-06-24 (`b36ab0a`)

## Context
2026-04-15: un minificator JS pe regex (`minify-js.js`) a rupt literalele regex din `app.js` → niciun buton nu mai mergea in productie, desi testele treceau (rulau pe sursa).

## Decizie
- `npm run build` = `update-deploy-date.js` + `minify-html.js` + `node --check public/app.js`; build-ul pica daca sintaxa e invalida.
- `minify-js.js` sters (fortify 2026-06-24, FT6). Pentru JS se foloseste doar un minificator AST, daca vreodata e nevoie.
- `DEPLOY_DATE/TIME/INFO` si `BUILD_DATE` se actualizeaza automat la build — nu se editeaza manual.
- `npm run build` NU se ruleaza local (rescrie fisiere urmarite de git).

## Alternative respinse
Minificator regex pe JS.

## Consecinte
Minificatorul HTML pe regex are capcane cunoscute (`calc(a + b)` → `calc(a+b)` invalid; comentarii `//` in `<script>` inline) — investigate in auditul Fazei 3, categoria 10.

## Sursa
memorie `feedback_minify_node_check_gate.md`; `docs/audit/FORTIFY_2026-06-24.md` FT6; `CLAUDE.md` „Automatizari build”
