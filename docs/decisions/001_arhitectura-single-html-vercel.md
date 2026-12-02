# ADR 001 — Arhitectura: un singur HTML + rute API pe Vercel

**Status:** ACTIVA  
**Data:** 2026-03-27 (confirmat in V2 2026-04-09 si V3 2026-04-15)

## Context
Roland a vrut un fisier simplu si robust, care merge offline, plus functii avansate (AI, sincronizare). GitHub Pages serveste doar static.

## Decizie
- Frontend = un singur `public/index.html` (CSS, continut si date inline) + `public/app.js`, JS vanilla, zero biblioteci (exceptie: DOMPurify, Google Fonts).
- Backend = rute Vercel in `api/` (cron, Redis, Blob, AI).
- Service worker si manifest = fisiere separate (`public/sw.js`, `public/manifest.json`), nu blob inline.
- Butoanele AI per specie (Diagnostic, Intreaba, Galerie) se injecteaza dinamic la activarea tab-ului, nu se repeta static in 20 de tab-uri.
- Proiect Vercel: `livada-mea` → `livada-mea-psi.vercel.app`.

## Alternative respinse
GitHub Pages (doar static); fragmentarea `index.html` in componente, TypeScript, framework UI (excluse in V2/V3 — contravin regulii single-HTML); HTML static repetat in fiecare tab.

## Consecinte
Fisier mare (1,25 MB sursa, ~760 KB minificat) → minificator la build (ADR 018) si `content-visibility` pentru performanta. CSP-ul are nevoie de `unsafe-inline` (ADR 011).

## Amendament 2026-12-03
Exceptie documentata: sectiunile I–Y ale speciilor stau in fragmente statice `public/specii/<tab>.html`, incarcate la cerere si pastrate offline de service worker (ADR 024). Sectiunile A–H raman inline.

## Sursa
`99_Plan_vs_Audit/PLAN_DECISIONS.md` (Arhitectura, Hosting, SW si Manifest, Species tools bar, Vercel project name); V2 „Recomandari excluse”; V3 „Ce NU se schimba”
