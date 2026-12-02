# Livada Mea Dashboard

Dashboard PWA pentru livada semi-comerciala din Nadlac, judetul Arad — 100+ pomi, 20 specii/soiuri. Proprietar: Roland Petrila.

**Live:** https://livada-mea-psi.vercel.app

## Ce face

- **Documentatie offline pe specie** (20 specii + plan general + glosar de 114 termeni): in aplicatie sectiunile A–H (cercetare, tratamente luna cu luna, tundere, boli, soiuri, protectie iarna, note practice, sfaturi); sectiunile I–Y (irigare, polenizare, recoltare, rentabilitate, fenologie Nadlac etc.) exista deocamdata doar in `content/*.md` (ROADMAP AU-3-1).
- **„Ce fac azi?”** — scor de stropire, prognoza, urmatorul tratament, alerte.
- **Meteo + alerte:** Open-Meteo ICON-EU 2,2 km pe coordonatele livezii, comparatie cu Yr.no, alerte inghet (prag sezonier 3,5 °C / −10 °C), vant, canicula, fereastra de stropit, GDD (NASA POWER), notificari push (VAPID — trimiterea e defecta pana la repararea ROADMAP AU-8-1).
- **Jurnal de interventii** cu sincronizare intre dispozitive, mod offline, dictare vocala, import/export CSV, verificare pauza la recoltare (PHI) si interval minim intre tratamente.
- **Stoc fitosanitar** (scade automat la tratament, alerta la expirare), **costuri** unificate, **inventar + harta pomilor** cu istoric per pom (`treeId`).
- **AI (doar planuri gratuite):**
  - *Intreaba* (+ chat de continuare, „a doua parere”): Groq GPT-OSS 120B → Groq Qwen 3.8 → Gemini 3.5 Flash-Lite.
  - *Diagnostic foto:* Gemini 2.5 Flash (oprit de Google la 2026-12-01; cererile ajung la 3.5 Flash-Lite pana la alegerea unui model nou) → 3.5 Flash-Lite → cheia 2 → Pixtral-12B → Grok 4.3; Pl@ntNet in paralel; Plant.id doar ca ultima sursa.
  - *Identificare specie:* Pl@ntNet + Gemini 3.5 Flash-Lite.
  - *Raport anual* din jurnal + meteo (acelasi lant ca *Intreaba*, cache 1 h).
  - Panou de stare AI cu starea reala a ultimului apel.
- **Galerie foto** (Vercel Blob), calendar + calendar predictiv, planificator saptamanal, inspectie/checklist, comparator specii, fise tiparibile, backup/restore.
- **PWA:** offline-first, actualizare automata, tema intunecata/luminoasa, Android-first.

## Stack

- **Frontend:** un singur `public/index.html` (CSS + continut inline) + `public/app.js`, JS vanilla, fara framework.
- **Backend:** rute Vercel in `api/` — Edge Runtime (exceptii Node: `photos.js`, `push-broadcast.js`). Lista completa: `CLAUDE.md` → „API Routes”.
- **Date:** Upstash Redis (jurnal, meteo, alerte, cache, rate limit) + Vercel Blob (poze).
- **Hosting:** Vercel Hobby (auto-deploy din `main`), 12 cron-uri zilnice pentru meteo.

## Dezvoltare

```bash
npm install
npx vitest run              # teste (CI: .github/workflows/test.yml)
node --check public/app.js  # verificare sintaxa
vercel dev                  # server local
```

`npm run build` ruleaza DOAR pe Vercel (rescrie `index.html`, `app.js`, `sw.js` pe loc). Deploy: push pe `main`.

## Structura

```
api/       rute Vercel          public/   aplicatia (HTML, JS, SW, manifest)
tests/     Vitest               scripts/  build + md_to_html.py
content/   textele speciilor    docs/     ROADMAP, CHANGELOG, decisions/, audit/, mockups/
```

## Documentatie

- `CLAUDE.md` — reguli, arhitectura, rute API, variabile de mediu.
- `ISSUES.md` — probleme cunoscute + jurnal de remediere.
- `docs/ROADMAP.md` — ce urmeaza (P0–P3) · `docs/CHANGELOG.md` — istoric · `docs/decisions/` — decizii (ADR).
- `docs/audit/` — rapoarte de audit (fortify, performanta, CSP, audit 2026-12).
- `Roland.md` — cerintele originale (C1–C5, implementate).
