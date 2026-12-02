# Decizii (ADR) — Livada Mea Dashboard

> Format: Context · Decizie · Alternative respinse · Consecinte · Data · Sursa. Extrase 2026-12-02 din `PLAN_DECISIONS.md`, „Decizii inchise” din `CLAUDE.md`, `ISSUES.md` si memoria proiectului. Caile `99_Plan_vs_Audit/...` citate in sectiunile „Sursa” sunt istorice: fisierele se gasesc in git la tag-ul `pre-restructurare-2026-12` (`git show pre-restructurare-2026-12:99_Plan_vs_Audit/<fisier>`).

| # | Decizie | Status | Data |
|---|---|---|---|
| [001](001_arhitectura-single-html-vercel.md) | Arhitectura: un singur HTML + rute API pe Vercel | ACTIVA | 2026-03-27 |
| [002](002_zero-costuri-doar-servicii-gratuite.md) | Zero costuri: doar servicii cu plan gratuit permanent | ACTIVA | 2026-03-27 |
| [003](003_ux-android-offline-romana.md) | UX: Android-first, offline-first, romana 100% | ACTIVA | 2026-03-27 |
| [004](004_export-pdf-window-print.md) | Export PDF prin window.print() | ACTIVA | 2026-03-27 |
| [005](005_tema-dark-light-variabile-css.md) | Tema intunecata/luminoasa prin variabile CSS | ACTIVA | 2026-03-27 |
| [006](006_redis-upstash-si-vercel-blob.md) | Stocare: Upstash Redis + Vercel Blob | ACTIVA | 2026-03-27 |
| [007](007_edge-runtime-obligatoriu.md) | Edge Runtime obligatoriu pe rutele cu I/O extern | ACTIVA | 2026-03-27 |
| [008](008_photos-node-runtime-export-fetch.md) | photos.js ramane pe Node, cu export default { fetch } | ACTIVA | 2026-04 |
| [009](009_fara-token-api-ux-peste-defense-in-depth.md) | Fara token/parola pe API (F5.1); UX simplu peste defense-in-depth | ACTIVA | 2026-04-11 |
| [010](010_sanitizare-raspunsuri-ai.md) | Sanitizare raspunsuri AI (escape + DOMPurify) | ACTIVA | 2026-03-27 |
| [011](011_csp-unsafe-inline-amanat-h1.md) | CSP cu unsafe-inline — migrare amanata (H1) | AMANATA | 2026-04-11 |
| [012](012_cron-secret-sincronizat-vercel-github.md) | CRON_SECRET obligatoriu si sincronizat in Vercel + GitHub | ACTIVA | 2026-04-14 |
| [013](013_cron-meteo-12-vercel-github-orar-dezactivat.md) | Cron meteo: 12 Vercel Cron zilnice; GitHub orar dezactivat | ACTIVA | 2026-10-27 |
| [014](014_praguri-inghet-sezoniere.md) | Praguri de inghet sezoniere (3,5 °C / −10 °C) | ACTIVA | 2026-04-22 |
| [015](015_coordonate-livada-microclimat.md) | Coordonatele reale ale livezii si microclimatul | ACTIVA | 2026-04-12 |
| [016](016_modele-ai-sursa-unica-si-lanturi.md) | Modele AI: sursa unica in _ai.js + lanturi de fallback | ACTIVA | 2026-10-27 |
| [017](017_continut-specii-cercetare.md) | Continutul pe specii: cercetare Claude Code + structura A–Z | ACTIVA | 2026-03-27 |
| [018](018_build-minificare-gate-node-check.md) | Build: minificare HTML + poarta node --check | ACTIVA | 2026-04-15 |
| [019](019_pwa-actualizare-automata.md) | PWA: actualizare automata prin controllerchange | ACTIVA | 2026-06-24 |
| [020](020_roland-md-cerinte-originale.md) | Roland.md pastreaza cerintele originale C1–C5 | ACTIVA | 2026-10-27 |
| [021](021_meteo-open-meteo-fara-cheie.md) | Meteo: Open-Meteo (fara cheie) + Yr.no secundar | ACTIVA | 2026-03-28 |
| [022](022_mod-lucru-autonom-si-multi-terminal.md) | Mod de lucru: executie autonoma; sistemul multi-terminal T1/T2/T3 | INLOCUITA | 2026-03-27 |
| [023](023_restructurare-2026-12.md) | Restructurare 2026-12: curatenie, meniu ☰, Marcaje, /nativ (D1–D10) | ACTIVA | 2026-12-02 |
| [024](024_sectiuni-i-y-la-cerere.md) | Sectiunile I–Y: fragmente statice la cerere + memorie offline (amendeaza ADR 001) | ACTIVA | 2026-12-03 |
