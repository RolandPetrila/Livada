# CHANGELOG — Livada Mea Dashboard

> Istoricul proiectului. Sectiunile istorice din `CLAUDE.md` (status sesiuni, performanta, frost/prognoze, audituri rezolvate, V2/V3) se muta aici in Faza 2 a restructurarii 2026-12.
> Ce urmeaza: `docs/ROADMAP.md`. Decizii: `docs/decisions/`.


## Cronologie (pe date, cu commit-uri)

| Data | Ce s-a livrat | Commit(uri) |
|---|---|---|
| 2026-03-27 | Sesiunile 1–3: repo, MVP static (18 tab-uri, PWA, calculator, jurnal, calendar, export PDF), 17 specii A–G, backend Vercel (jurnal, meteo cron, alerte, galerie), AI (diagnostic foto, intrebari, raport anual) | — (PLAN_v3, istoric git) |
| 2026-03-28 | S7: migrare OpenWeatherMap → Open-Meteo + 8 functii (Azi, alerte per specie, backup, fisa print, checklist stropire, jurnal editabil, export CSV, recolta); S8: fix timeout AI | — |
| 2026-03-29 → 04-08 | S9–S19: spray score, prognoza 5 zile, CSP, DOMPurify, UX (cautare cu highlight, lightbox, sincronizare vizibila), 3 specii noi (20 total), PHI, stoc, cost, timeline, import CSV, panou AI | — (V1 `RECOMANDARI_IMBUNATATIRI.md`) |
| 2026-04-04 | Fix 504 AI + Redis: Edge Runtime pe ask, frost-alert, journal, meteo-history; scos `maxDuration: 60` din `vercel.json` (504 pe Hobby); Upstash free tier pauzat → jurnal 503 pana la reactivare de catre Roland | — (memorie `project_livada.md`) |
| 2026-04-07 | Audit securitate 57 → ~78/100 (23/29 rezolvate) | — |
| 2026-04-08 | Sectiunile I–Z (Gemini CLI, validate) adaugate in `content/*.md` pentru toate speciile — **NU si in aplicatie** (tab-urile au doar A–H; audit 2026-12 AU-3-1) | `b8f7bba` |
| 2026-04-10 | Performanta: minificare HTML 1,2 MB → 761 KB; Redis batch | `751b7c2`, `df9c5ed` |
| 2026-04-11 | Decizii: fara token API (F5.1, ADR 009); CSP `unsafe-inline` amanat (ADR 011) | — |
| 2026-04-13 → 04-14 | Cron GitHub orar; incident CRON_SECRET (25+ esecuri 401) rezolvat | `aa72c9f` |
| 2026-04-15 | V3 (36 recomandari); poarta `node --check` dupa minificatorul JS care rupsese `app.js` | `5b7e6a6` |
| 2026-04-22 → 04-23 | Logica inghet pe sezoane; audit alerte 7/10 → 8/8 itemi remediati + Web Push VAPID | `a0aa022` |
| 2026-04-26 | Prognoze: ICON-EU 2,2 km, NASA POWER GDD, consens multi-model extins, fereastra de stropit; fix email fals cron | `2a28a24`, `e7c4b4d` |
| 2026-06-23 | V4; I1 costuri unificate + CSP hardening + cache `app.js` + CI teste; I2 stoc + I3 `treeId` | `a28a036`, `1ab7b5b`, `c55899c` |
| 2026-06-24 | Fix `/api/photos` 504; fortify full (FT1–FT11, 189 → 277 teste); PWA auto-update; rate limit per ruta; data in prompt + chat in „Intreaba” | `362141f`, `731b126`, `403834a`, `b36ab0a`, `17961df`, `82b44e4`, `6c70643`, `0e48481`, `7421af9`, `35a6c94` |
| 2026-10-27 | Remediere AI completa (modele retrase, diagnostic 504, cron) + ai-health + limite Gemini reale | `01eab00`, `b6640f6`, `f49d0c9`, `000802c`, `a902396` |
| 2026-12-02 | Restructurare (ADR 023): arhiva zip, `docs/` (ROADMAP, ADR, CHANGELOG, audit), `CLAUDE.md` 26 KB → ~9 KB, meniu ☰, Marcaje, `/nativ` | branch `chore/restructurare-2026-12` |

---

## Reconciliere planuri vechi (2026-12-02, restructurare Faza 1d)

Itemii din `99_Plan_vs_Audit/` care erau marcati deschisi in planurile vechi, dar sunt **livrati** intre timp. Dovada = functia gasita in cod pe 2026-12-02 (`fisier:linie`). Originalele planurilor: istoric git, tag `pre-restructurare-2026-12`.

### V3 (2026-04-15) → livrat

| ID | Item | Dovada |
|---|---|---|
| V3-E1 | Volum rezervor configurabil la calculatorul de doze (nu mai e fix 10 L) | `getSavedTankVolume` `public/app.js:635`, cheie `livada:tank-volume` |
| V3-E2 | Cautare in textul continutului (nu doar titluri) | `buildSearchIndex` `public/app.js:240` |
| V3-E4 | Cost agregat tratamente | `openCostTracker` `public/app.js:8751` |
| V3-E6 | Timeline specie editabil | `renderSpeciesTimeline` `public/app.js:2782` |
| V3-N1 | Introducere vocala in jurnal | `startVoiceInput` `public/app.js:7350` |
| V3-N3 | GDD + ore de frig | `calculateGDD` `:6634`, `calculateChillHours` `:6735` |
| V3-N4 | Citire cu voce (TTS) a alertelor si raspunsurilor AI | `speakText` `public/app.js:7253` |
| V3-N7 | Harta livezii interactiva + inventar pomi | `renderTreeMap` `public/app.js:7642` |
| V3-N8 | Servicii locale Nadlac | acoperit de sectiunea Y „Resurse, furnizori” in toate cele 20 de specii (`content/*.md`, verificat cu grep pe titluri) |
| V3-T1 | Urmarirea cotelor AI + garda de cota | `api/_quota.js` (`isOverQuota`, `recordAiCalls`) |
| V3-T2 | Rate limit cu fallback in memorie | `rateLimitInMemory` `api/_auth.js:78` |
| V3-T3 | Incarcare lenesa a sectiunilor de specii | `content-visibility: auto` `public/index.html:260,283` (fortify FT11) — **corectat 2026-12:** pe tab-urile `display:none` nu are efect; castigul real = V3-T9 (ROADMAP) |
| V3-T4 | Web Push VAPID | `livadaEnsurePushSubscription` `public/app.js:4804` + `api/push-*`; chei VAPID in Vercel (verificat 2026-06-23) — **corectat 2026-12:** trimiterea esueaza mereu (`no_subscribers`, ROADMAP AU-8-1) |
| V3-T5 | Monitorizarea spatiului localStorage | `checkLocalStorageQuota` `public/app.js:6513` |

### V4 (2026-06-23) → livrat

| ID | Item | Dovada |
|---|---|---|
| V4-I1 | Costuri unificate (jurnal + cost tracker) | `public/app.js:8866` („Jurnal (interventii)” in statistici) |
| V4-I2 | Scaderea automata din stoc la tratament | `decrementStoc` `public/app.js:981` (commit `c55899c`) |
| V4-I3 | `treeId` in jurnal / diagnostic / galerie | `public/app.js:7751` (commit `c55899c`) |
| V4-R1 | Alerta expirare produse din stoc | `public/app.js:8443` (EXPIRAT), `:8458` (toast) |
| V4-R3 | Teste pe rutele fara teste | fortify FT4/FT10: 189 → 277 teste (`docs/audit/FORTIFY_2026-06-24.md`) |
| V4-T4* | Activare Web Push (env VAPID) | errata V4 2026-06-23 |

### V1 / V2 / PLAN_v3 / RAPORT → livrat sau preluat

| Sursa | Item | Stare |
|---|---|---|
| V1 v8–v10 | Toti itemii ✅ (S1–S19, AI1–AI5, V1–V6, N1–N7, T6–T9, SA1–SA6) | livrati (marcaj in document) |
| V1 runda 9 | N8 GDD, N9 planificator, N10 risc boala, N11 ore frig, N12 jurnal vocal, N13 comparator specii, N14 harta, N15 note pom, N16 inspectie, N17 fisa printabila | livrati: `calculateGDD`, `openWeeklyPlanner :2764`, `assessDiseaseRisks :5507`, `calculateChillHours`, `startVoiceInput`, `renderSpeciesComparator :7529`, `renderTreeMap`, `openInspectionChecklist :2765` |
| V1 Faza 7 | T2 rate limit Redis distribuit; T5 teste vitest | livrate (`api/_auth.js`; 264 teste la 2026-12-02) |
| V1 v8 | T11 versionare automata cache SW | livrat (`BUILD_DATE` scris automat de `scripts/update-deploy-date.js`) |
| V1 Faza 7 | T1 coada offline stergere/editare | preluat in ROADMAP ca V3-E7 (PARTIAL) |
| V2 | 25/31 livrati; F4.3, F7.1, F7.2, F7.3, F8.1, F8.4 migrati in V3 (N6, N8, E1, N7, N14, T4); F5.1 inchis (ADR 009) | vezi V3 |
| PLAN_v3 | Fazele 0–5 (5.1–5.16) livrate; 2.6 push → V3-T4; 4.9 fereastra de stropit → spray window (`livada:alert-spray`); 5.17 → V3-T2; 5.18 notificare update → ADR 019; 5.20 timestamp sync → V1 I4; 5.21 → V3-T5; 5.22 → badge cron `public/app.js:6228` | livrate |
| PLAN_v3 | 3.5 multi-user | sarit intentionat (ADR 009) |
| RAPORT 2026-03-27 | Categoriile A/B implementate in S7–S10; din C/D, ulterior livrate: #1 cautare, #8 sync vizibil, #12 inventar pomi, #14 costuri, #17 comparator, #24 voce, #27 lazy, #28 vitest, #29 DOMPurify | livrate; #16 → V4-R2, #19 → V4-I4, #18 → ROADMAP RAP-18 |
| AUDIT_FEEDBACK #10–#14 (martie 2026) | Depanare AI/timeout/CORS/auth | rezolvate in S8–S18; inlocuite de auditurile ulterioare (fortify 2026-06-24, ISSUES 2026-10-27) |
| AUDIT_ALERTE_METEO_20260422 | 8/8 itemi + Web Push VAPID | remediat 2026-04-23 (detalii in `CLAUDE.md` → se muta aici in Faza 2) |
| PLAN_I2_I3_INTEGRARE_20260623 | I2 + I3 | livrat, commit `c55899c` |
| PLAN_REMEDIERE_AI_20261027 | ISSUES #1–#13 | livrat, commit `01eab00` (`ISSUES.md` jurnal) |
| Fortify 2026-06-24 | FT1–FT11 | toate rezolvate (`docs/audit/FORTIFY_2026-06-24.md` Partea 3); `CLAUDE.md` mai spunea „backlog P1–P3 in plan.md” — invechit |
| Audit securitate 2026-04-07 | 23/29 rezolvate; H1 → ADR 011; C3 = actiune Roland (rotire chei, fisier local); M1 fara obiect (ADR 009); M10 aproape rezolvat → ROADMAP SEC-M10 | — |

---

## Arhiva CLAUDE.md (text integral la 2026-12-02, inainte de subtiere)

> Copie literala a `CLAUDE.md` (26 291 octeti) din commit-ul `a902396`, ca nicio informatie sa nu se piarda la subtiere (D7). Unele valori sunt invechite (ex. „Backlog P1-P3 in plan.md”, numarul de teste); starea curenta e in `CLAUDE.md`, `ISSUES.md`, `docs/ROADMAP.md`.

~~~~markdown
# Livada Mea Dashboard — CLAUDE.md

## Proiect

Dashboard PWA (Progressive Web App) pentru livada semi-comerciala din Nadlac, judetul Arad.
100+ pomi, 20 specii/soiuri, proprietar Roland Petrila.

**Status sesiuni:** S1-S17 complete + Runda 9+10 + V2 (F0-F6) + V3 Sprint Audit Alerte Meteo + Imbunatatiri Prognoze (4/4) + V4 Integrare (I1 cost + I2 stoc + I3 treeId) | **HTML:** ~12,500 linii (minified, 760 KB) | **API:** 17 routes + 4 utilitare
**Ultima actualizare:** 2026-10-27 (**Remediere AI completa** commit `01eab00`: toate AI-urile erau cazute — Groq llama retrase, Cerebras 402, GitHub Models retras, grok-2-vision retras, diagnostic 504 — + cron meteo orar oprit de GitHub. Detalii + dovezi: `ISSUES.md`, plan: `99_Plan_vs_Audit/PLAN_REMEDIERE_AI_20261027.md`. Prod verificat e2e, 263/263 teste. Anterior 2026-06-24: **Fortify full P0** commit `731b126`: sters `diagnose-test.js` mort, oprit leak IP in `user-activity.js`, `frost-alert` 10×get→1×mget + cache/dedup in-flight in `app.js`. Raport: `.claude-outputs/fortify/2026-06-24_034604/`. Backlog P1-P3 in `plan.md`. Anterior: V4 I2+I3 `c55899c` + fix `/api/photos` 504 `362141f`. Prod LIVE verde, 189/189 teste.)

## Arhitectura

- **Frontend**: Single HTML file (`public/index.html`) — tot inline (CSS, JS, date)
- **Backend**: Vercel API routes (`api/`) — Edge Runtime pe toate rutele (exceptie: photos.js)
- **Hosting**: Vercel Hobby (auto-deploy la push)
- **Repo**: https://github.com/RolandPetrila/Livada.git
- **Deploy URL**: https://livada-mea-psi.vercel.app

## Structura

```
public/          — Frontend (index.html + PWA assets + sw.js)
api/             — Vercel API routes (Edge Runtime)
content/         — Cercetare MD per specie (sursa pentru integrare in HTML)
tools/           — Scripturi utilitare
99_Plan_vs_Audit/ — Planuri, audituri, recomandari imbunatatiri
99_Blueprints/   — Blueprint-uri universale
Roland.md        — Cerinte originale Roland (C1-C5, toate implementate)
```

## Reguli

- **Android-first**: viewport 360px prioritar, touch targets 44x44px, font 16px+
- **Offline-first**: documentatia functioneaza 100% fara internet
- **Romana 100%**: tot UI-ul in romana, cod in engleza
- **Zero costuri**: toate serviciile pe plan gratuit
- **Single HTML**: tot continutul inline, fara dependente externe (exceptie: Google Fonts)
- **Edge Runtime OBLIGATORIU** pe orice API route cu I/O extern (Vercel Hobby = 10s limit Node.js)
- **EXCEPTIE Edge Runtime**: `photos.js` ramane Node.js — `@vercel/blob` foloseste `undici` intern, incompatibil cu V8 isolate. Nu schimba la Edge!

## Conventii cod

- HTML semantic: h2 titluri sectiune, h3 subsectiuni
- CSS: variabile CSS pentru culori, fara hardcoded
- JS: vanilla JavaScript, zero biblioteci
- Clase: `.section`, `.alert`, `.tab`, `.tab-content`, `.table-wrap`
- API routes: `export const runtime = 'edge'` sau `export const config = { runtime: 'edge' }`

## Deploy

```bash
git add [fisiere] && git commit -m "feat: ..." && git push origin main && vercel --prod
```

**Cron meteo (2026-10-27):** 12 Vercel Cron zilnice in `vercel.json` (`/api/meteo-cron?slot=HH`, ore pare UTC; Hobby = max 1×/zi per cron, ±59 min) = baza permanenta. GitHub Actions orar (`meteo-cron.yml`) **DEZACTIVAT intentionat** (decizie Roland 2026-10-27: nu vrea actualizare din ora in ora) — ramane doar pt rulare manuala (`workflow_dispatch`). NU-l reactiva fara cerere explicita.

**Automatizari build (ruleaza automat pe Vercel la fiecare deploy):**

- `scripts/update-deploy-date.js` — actualizeaza automat `DEPLOY_DATE`, `DEPLOY_TIME`, `DEPLOY_INFO` in `public/app.js` si `BUILD_DATE` in `public/sw.js`. Foloseste timestamp Europe/Bucharest + `VERCEL_GIT_COMMIT_MESSAGE` ca DEPLOY_INFO. **Zero interventie manuala — NU mai edita manual aceste constante.** Trigger via `vercel.json` → `"buildCommand": "npm run build"`.

## Autorizari durabile (override comportamente default Claude Code)

**PRE-AUTORIZAT fara confirmare suplimentara (scope: doar acest proiect):**

- `git push origin main` si `git push` pe orice alta branch din acest repo — Roland e unic developer, zero colaboratori, push direct pe main e workflow-ul standard
- `vercel --prod` si `vercel` (preview) — deploy-ul e reversibil prin rollback din Vercel dashboard, risc mic
- `npm install` / `npm install -D` pentru dependente rezonabile (verificate, populare, gratuit, fara CVEs active)

**CONTINUA SA CERI confirmare (nu sunt pre-autorizate):**

- `git push --force` / `git push -f` / force-push pe orice branch
- `git reset --hard`, `git branch -D`, stergeri destructive
- Modificari la `.env`, API keys, secrets
- Instalare dependente platite sau care cer inregistrare
- Schimbari in `vercel.json` care pot rupe routing-ul sau CSP-ul
- Orice `rm -rf` sau stergeri masive de fisiere
- Commit-uri cu `--no-verify` (skip hooks)

## Specii (20 + 1 general)

Cires, Visin, Cais, Piersic, Prun, Migdal, Par Clapp, Par Williams,
Par Hosui, Par Napoca, Mar Florina, Mar Golden Spur, Alun, Zmeur, Zmeur Galben Remontant,
Mur, Mur Copac, Afin, Rodiu, Kaki Rojo Brillante

- Plan Livada (general)

## API Routes — Status Runtime

| Route              | Runtime | Timeout | Serviciu extern                                                                                                                                                  |
| ------------------ | ------- | ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ai-status.js       | Edge    | —       | Cheie prezenta + **stare reala** (`ai-health:<provider>` scris de rute la fiecare apel) + quota per provider                                                     |
| ask.js             | Edge+flux | 50s   | Groq GPT-OSS 120B → Groq Qwen 3.8 → Gemini 3.5 Flash-Lite; `preferModel:"second"` = a doua parere (Gemini intai)                                                 |
| diagnose.js        | Edge+flux | 55s   | Gemini 2.5 Flash (thinking 0) → 3.5 Flash-Lite → cheia 2 → Pixtral → Grok 4.3; Pl@ntNet paralel; Plant.id DOAR daca AI + Pl@ntNet pica                         |
| frost-alert.js     | Edge    | 5s      | Redis (MGET unic pe toate cheile de alerta)                                                                                                                      |
| identify.js        | Edge+flux | 50s   | Pl@ntNet + lant vision cu `liteFirst` (3.5 Flash-Lite primar, ca 2.5 Flash — doar 20/zi — sa ramana pt diagnostic)                                              |
| journal.js         | Edge    | 5s      | Redis                                                                                                                                                            |
| meteo-cron.js      | Edge    | 25s     | Open-Meteo ICON-EU 2.2km + NASA POWER GDD + Redis + push-broadcast alerte                                                                                        |
| meteo-history.js   | Edge    | 5s      | Redis                                                                                                                                                            |
| meteo-refresh.js   | Edge    | 25s     | Proxy catre meteo-cron (origin+rate limit, fara CRON_SECRET in frontend)                                                                                         |
| photos.js          | Node.js | 10s     | Vercel Blob + cache Redis lista (ATENTIE: `export default { fetch }` Web Standard, NU `export default function` → altfel 504; @vercel/blob incompatibil cu Edge) |
| ping.js            | Edge    | —       | Redis (health check server: mereu 200; cron staleness doar in body)                                                                                              |
| push-broadcast.js  | Node.js | 10s     | web-push VAPID — trimite alerte la subscriberi (chemat de meteo-cron)                                                                                            |
| push-public-key.js | Edge    | —       | Expune VAPID_PUBLIC_KEY pentru frontend subscribe                                                                                                                |
| push-subscribe.js  | Edge    | 5s      | Salveaza/elimina subscription in Redis SET (livada:push-subs)                                                                                                    |
| report.js          | Edge+flux | 55s   | Redis + acelasi lant text ca ask.js (cache 1h)                                                                                                                   |
| user-activity.js   | Edge    | 5s      | Redis activity log (POST batch events, GET ultimele 200; rolling 1000)                                                                                           |
| \_auth.js          | Utility | —       | CORS/origin/rateLimit Redis+in-memory fallback                                                                                                                   |
| \_ai.js            | Utility | —       | **Sursa unica modele** (`MODELS`/`LABELS`) + Groq/Gemini/OpenAI-compat + `runChain` (fallback cu buget de timp) + `textSteps`/`visionSteps`                     |
| \_stream.js        | Utility | —       | `streamJson` — raspuns keep-alive (spatii + JSON) ca Edge sa nu loveasca limita de 25 s la primul byte; erorile vin in corp `{error}` cu status 200              |
| \_quota.js         | Utility | —       | `isOverQuota` (citire) + `recordAiCalls` (cota + ultima stare reala, 1 pipeline) + `getQuotaStatus`/`getHealthStatus`                                            |
| \_timeout.js       | Utility | —       | fetchWithTimeout helper                                                                                                                                          |

## Variabile de mediu (Vercel Dashboard)

- `LIVADA_API_TOKEN` — autentificare API (dezactivata momentan, rate limit activ)
- `GROQ_API_KEY` — AI ask + raport (`openai/gpt-oss-120b` primar, `qwen/qwen3.8-27b` rezerva — vezi `MODELS` in `api/_ai.js`)
- `GOOGLE_AI_API_KEY` — proiect AI Studio „Livada” (gen-lang-client-0462189427, Free tier). Limite [CERT, AI Studio 2026-10-27]: **2.5 Flash = 5 RPM / 20 RPD**, **3.5 Flash-Lite = 15 RPM / 500 RPD**. 2.5 Flash = primar diagnostic; Flash-Lite = primar identificare + rezerva
- `GOOGLE_AI_API_KEY_2` — Gemini cheia 2: 3.5 Flash-Lite pt „a doua parere”/text + 2.5 Flash rezerva vision
- `MISTRAL_API_KEY` — Pixtral-12B vision (rezerva in lantul foto)
- `XAI_API_KEY` — Grok 4.3 vision (ultimul fallback foto; lent 9–17 s; credite gratuite finite [INCERT permanenta])
- ~~`GITHUB_MODELS_TOKEN`~~ — **STERS din Vercel 2026-10-27** (GitHub Models retras 30.07.2026).
- ~~`CEREBRAS_API_KEY`~~ — **STERS din Vercel 2026-10-27** (Cerebras fara plan gratuit, 402). Tot atunci sterse si SCALEWAY_API_KEY + OPENWEATHER_API_KEY (nefolosite in cod).
- `PLANTNET_API_KEY` — Pl@ntNet — identificare specii din poza (identify.js, diagnose.js)
- `PLANT_ID_API_KEY` — Plant.id v2 — DOAR ultima sursa in diagnose (50 credite TOTALE, 21 ramase la 2026-10-27)
- `PLANT_ID_USE_V3` — flag config: "1" reactiveaza Plant.id API v3 (cere abonament Plus/Premium); default v2 free (diagnose.js:27)
- `UPSTASH_REDIS_REST_URL` — Redis cache meteo + jurnal sync
- `UPSTASH_REDIS_REST_TOKEN` — Redis auth
- `BLOB_READ_WRITE_TOKEN` — Vercel Blob galerie foto
- `CRON_SECRET` — autentificare cron job meteo-cron (_enforce non-empty necesar_)
- `VAPID_PUBLIC_KEY` + `VAPID_PRIVATE_KEY` + `VAPID_CONTACT` — Web Push notificari (Audit #1, 2026-04-23). Keys in `.env.local` (gitignored). **Prezente in Vercel production (verificat 2026-06-23 via `vercel env ls`, adaugate de ~61 zile) → push real ACTIV.** (Daca lipsesc vreodata: `/api/push-broadcast` intoarce 503 + fallback Notification API in-browser.)

## Dependente externe

- Groq API (GPT-OSS 120B primar, Qwen 3.8 rezerva) — raspunsuri AI intrebari + rapoarte
- Google Gemini (2.5 Flash + 3.5 Flash-Lite) — diagnostic/identificare foto + a doua parere + rezerva text
- **Verificare modele:** furnizorii retrag modele fara aviz (2026: 5 retrageri). La „AI indisponibil” → ruleaza GET `/models` la furnizor + schimba DOAR `MODELS` in `api/_ai.js`. Panoul AI (portocaliu = ultimul apel a esuat) arata problema.
- Open-Meteo (gratuit, fara API key) — date meteo curente + prognoza 5 zile (apparent_temp, cloud_cover, dew_point)
- Yr.no / met.no (gratuit, fara API key) — sursa meteo secundara pentru comparare (F3.3)
- Upstash Redis (@upstash/redis 1.38.0) — persistenta jurnal + meteo history cache
- Vercel Blob (@vercel/blob 2.4.1) — stocare fotografii galerie
- DOMPurify @3 (cdn.jsdelivr.net) — sanitizare HTML raspunsuri AI (_pin la @3.3.3 necesar_)

## Continut per specie — Structura A-Z

A. Cercetare completa | B. Calendar tratamente | C. Ghid tundere
D. Boli si daunatori | E. Soiuri recomandate | F. Protectie iarna | G. Note practice
H. Sfaturi Practice pentru Incepatori
I. Irigare si Necesar de Apa — specific Nadlac (seceta vara, necesar per specie, perioade critice)
J. Polenizare si Soiuri Compatibile — grupe incompatibilitate, distante, polenizatori naturali zona
K. Recoltare, Conditionare si Depozitare — maturitate comerciala, temperatura, durata conservare
L. Rentabilitate si Piata Locala Nadlac — preturi orientative, ce se vinde, ce merita procesat
M. Fenologie Calibrata Nadlac — date reale inflorire/recolta la 88m Campia de Vest
N. Inmultire si Propagare — altoire, butasi, marcotaj, soiuri protejate
O. Managementul Solului — cover crops, mulcire, cernoziom, erbicidare bio
P. Adaptare la Schimbari Climatice — tendinte Campia de Vest, adaptari recomandate acum
Q. Combinatii si Asocieri in Livada — alelopatie, layout optim, perdele vant, apicultura
R. Echipamente si Unelte — toolkit minim, scalare 100+ pomi, inchiriere vs cumparare
S. Procesare Detaliata si Retete — dulceata, tuica, uscare, congelare — cantitati reale
T. Vanzare Legala si Certificare — carnet producator, etichetare, bio certificat Romania
U. Interactiuni cu Fauna — pasari, albine, rozatoare, fauna de sol, polenizatori
V. Plan Multianual si Calendar Investitii — ROI, cronologie plantat→productie plina, riscuri
W. Recuperare dupa Evenimente Extreme — inghet, seceta, grindina, atac masiv boli
X. Istorie, Traditii si Valoare Culturala Locala — soiuri patrimoniu, marketing autentic Nadlac
Y. Resurse, Furnizori si Retea de Suport — pepiniere Arad, furnizori, asociatii, subventii APIA
Z. Glosar Pomicol — dictionar 80+ termeni tehnici explicati simplu (fisier comun, nu per specie)

**Surse cercetare:** Sectiunile A-H scrise direct in Claude Code | I-Z generate de Gemini CLI (DRAFT, validate de Claude Code)
**Workflow specie noua:** vezi memory/reference_gemini_workflow.md
**Cerinta Gemini:** `Gemini_Documentatie/Gemini_Research/Cerinta_Gemini_Research.md` (versiunea 2.0 — unificat I-Z, surse reale)
**IMPORTANT:** `Gemini_Documentatie/` este EXCLUSIV local — niciodata in git/push. Consultat doar la cerere explicita Roland.

## Performance Baseline (2026-04-10)

**Optimizations Applied:**

- Redis write batching (journal.js, meteo-cron.js) — API I/O −50–70%
- Gemini pro timeout reduction (diagnose.js: 10s → 5s) — fallback −25%
- HTML minification (CSS/JS inline) — 1.2MB → 761KB (−36%), gzip 217KB

| Metric                | Before    | After     | Target   |
| --------------------- | --------- | --------- | -------- |
| **HTML Size**         | 1.2 MB    | 761 KB    | < 500 KB |
| **Gzipped**           | ~300 KB   | 217 KB    | < 200 KB |
| **FCP (5G mobile)**   | 3–4s      | 2–2.5s    | < 2s     |
| **API journal POST**  | 200–550ms | 100–300ms | < 300ms  |
| **API meteo-cron**    | 300–700ms | 100–300ms | < 300ms  |
| **Diagnose fallback** | 20s max   | 15s max   | < 15s    |

**Tools:**

- `scripts/minify-html.js` — Minify inline CSS/JS in production (Node.js ESM)

**Commits:**

- `751b7c2` — perf: minify inline CSS/JS (1.2MB → 761KB)
- `df9c5ed` — perf: batch Redis writes + reduce Gemini timeout

**Reports:**

- `.claude-outputs/PERF_REPORT_20260410.md` — Full analysis
- `.claude-outputs/PERF_IMPLEMENTATION_20260410.md` — Implementation details

**Next Phase:**

- [ ] Lazy load species sections (−1–2s FCP additional)
- [ ] Setup Lighthouse CI + Sentry RUM
- [ ] HTTP/2 Server Push for critical CSS

## 🔄 LA START SESIUNE NOUA

1. `/onboard` → citeste `ISSUES.md` (probleme + jurnal remediere) — ultima stare: 2026-10-27, tot AI-ul functional pe prod.
2. Ultimul checkpoint: `~/.claude/context-snapshots/livada-checkpoint-2026-10-27/snapshot.md`.
3. Ramas: diagnostic real de pe telefon (Roland); Pixtral/Grok neverificate cu cheile Vercel.

## Imbunatatiri pendinte

**⏭️ NEXT STEP (2026-06-23, LIVRAT — I2/I3 pe prod):** `99_Plan_vs_Audit/PLAN_I2_I3_INTEGRARE_20260623.md` — plan executabil pentru **I2** (decrement stoc la tratament) + **I3** (`treeId` in jurnal/diagnostic/galerie), cu QA pe **preview deploy** + Playwright inainte de prod. **Citeste-l intai.** Livrat in sesiunea 2026-06-23: I1 (unificare cost) + CSP hardening + cache `app.js` + CI teste (commits `a28a036`/`1ab7b5b`), V4 generat (`RECOMANDARI_IMBUNATATIRI_V4.md` — V3 majoritar livrat, gap dominant = integrare subsisteme). Vercel: toate cheile prezente (VAPID activ).

**ACTUAL:** `99_Plan_vs_Audit/RECOMANDARI_IMBUNATATIRI_V3.md` — plan complet V3 (36 recomandari, generat 2026-04-15).
Vezi si `99_Plan_vs_Audit/RECOMANDARI_IMBUNATATIRI_V2.md` (arhivat — 25/31 itemi DONE) si snapshot V3 in `.claude-outputs/imbunatatiri/2026-04-15_013111/`.

**Status V2 (la 2026-04-15):** DONE 25 / PARTIAL 1 / PENDING 4 / INCHIS 1 (81% completare).
Ramase din V2 → migrat in V3: F4.3 (→N6), F7.1 (→N8), F7.2 (→E1), F7.3 (→N7), F8.1 (→N14), F8.4 (→T4).

**V3 — 5 P0 URGENT (status):**

- T1: AI cost tracking + quota guard — **EXTINS 2026-04-23** — integrat deja in diagnose.js + ai-status.js, acum si in identify.js; badge UI in panel AI cand >80% quota folosita. `_quota.js` centralizat cu limits per provider.
- T2: Redis fallback in-memory rate limit — DONE (commit anterior, `_auth.js:73-92` `rateLimitInMemory`).
- E1: Calculator doze: volum tank configurabil (acum 10L hardcoded) — PENDING
- N1: Voice input jurnal — DONE in V2 F0 + extins in N1 V3
- N2: EPPO API integrare (date oficiale boli/daunatori EU, gratuit) — PENDING

**V3 — 5 P1 IMPORTANT:** E2 search continut, N3 GDD/Chill Hours JS, N4 TTS alerte, T3 lazy load specii, T4 Web Push VAPID.

**Total V3:** 8 imbunatatiri pe functii existente + 18 functii noi + 10 tehnice = 36 recomandari prioritizate P0-P4.

**Decizii inchise (2026-04-11):**

- **F5.1 (LIVADA_API_TOKEN) — NU se implementeaza.** Decizie Roland: dashboard-ul e pentru uz personal + parinti pe telefon, prioritate UX simpla fara parole. Origin check + rate limit (30 req/min) + DOMPurify sunt suficiente pentru threat model-ul real (site obscur, fara trafic public). Codul in `_auth.js:59-67` gestioneaza corect cazul "token nesetat" (skip complet, backward compat).
- **F3.4 CRON_SECRET — REZOLVAT OPERATIONAL 2026-04-14.** Cod: `meteo-cron.js:76-87` intoarce 500 daca env var lipseste + 401 daca secretul nu se potriveste. Operational: sincronizat in Vercel env (production) SI GitHub Actions secrets (repo). Workflow-ul `.github/workflows/meteo-cron.yml` contine acum fail-fast check pe secret empty si mesaj explicit la 401 (previne repetarea incidentului 2026-04-12→14 unde secretul nu era setat in GitHub, 25+ esecuri). Orice rotatie a secretului trebuie facuta in AMBELE locuri atomic.

**Imbunatatiri frost (2026-04-22) — Pachet A + G6:**

- **Frontend (app.js):** cardul meteo afiseaza acum `dew_point_2m` (Rouă) + `cloud_cover` (Nori); trigger "Risc îngheț" pe `apparent_temperature ≤ 2°C` (nu temp ≤ 0); prognoza 5 zile — border albastru pe `apparent_temperature_min < 3.5°C`. URL client Open-Meteo extins cu `dew_point_2m, cloud_cover, apparent_temperature_min`.
- **Backend (meteo-cron.js) G6:** fereastra frost alert extinsa pe tot anul — Mar-Mai + Sep-Nov (prag 3.5°C, pomi activi/fructe), Dec-Feb (prag sever −10°C, rodiu+kaki in dormancy). Mesaj si `speciesHint` dinamice per sezon. Multi-model consensus foloseste pragul dinamic.
- Commit `a0aa022` (2026-04-22). Teste: 39/39 pass (meteo-cron + frost-alert).

## Imbunatatiri prognoze meteo (2026-04-26)

Commits `2a28a24` (fix cron email fals) + `e7c4b4d` (4 optiuni prognoze).

- **Fix cron email fals** — Open-Meteo timeout returneaza acum 200 `{cached:true}` in loc de 500. `meteo-cron.yml`: `cached:true` → `::warning` (nu eroare), erori reale (Redis, 401) raman `::error`. Badge UI "Cron stale" apare corect dupa 2+ ore fara date noi.
- **ICON-EU 2.2km primar** — `&models=icon_seamless` in URL Open-Meteo. Rezolutie 2.2km vs ~28km GFS blend. Optim pt campie joasa Nadlac langa Mures.
- **NASA POWER GDD** — `fetchAndAccumulateGdd()`: fetch zilnic NASA POWER (fara API key, gratuit), Growing Degree Days base 5°C, Redis `livada:gdd:annual`. Afisare GDD in sectiunea Alerte frontend.
- **Multi-model consensus extins** — ruleaza acum si pt vant critic (>=70 km/h) + canicula severa (>=38°C), nu doar frost. URL extins cu `daily=temperature_2m_max,wind_gusts_10m_max`.
- **Spray Window alert** — detecta fereastra optima tratamente (48h, vant <15 km/h, fara ploaie, temp 10-25°C, umid <85%, >=2h consecutive). Redis `livada:alert-spray`. Banner verde frontend. `frost-alert.js` include acum si `spray` + `gdd`.

**Redis keys noi:** `livada:alert-spray`, `livada:gdd:annual`

## Audit findings — actiuni amanate

- **✅ `/api/photos` 504 total — REMEDIAT 2026-06-24** (commit `362141f`, prod LIVE verificat). **ROOT CAUSE real (ipoteza initiala „list() lent" era GRESITA):** `export default async function handler(req)` care intoarce un `Response` — pe Vercel **Node runtime** e tratat ca handler LEGACY `(req, res)`, deci `Response`-ul intors e ignorat (runtime asteapta `res.end()`) → **504 FUNCTION_INVOCATION_TIMEOUT la ORICE metoda** (GET/POST/OPTIONS). Galeria foto era complet rupta (nici upload, nici listare; store Blob gol). `list()` e de fapt rapid (~250ms). **FIX:** `export default { async fetch(req) {...} }` (Web Standard — `req` devine `Request` real cu `.formData()`). Verificat e2e pe preview: OPTIONS 204, GET 200, upload→list→delete cu treeId, cache HIT. **Bonus hardening:** cache Redis lista foto (TTL 1h, invalidat la upload/delete) + `list()` cu timeout `Promise.race` (degradare grațioasa) + POST gol→400. **LECTIE (vezi memory):** orice ruta **Node** noua care intoarce `Response` TREBUIE `export default { fetch }` sau named exports `GET/POST/...`, NU `export default function` (care merge doar pe Edge).

- **H1 CSP `unsafe-inline`** (audit 2026-04-11, severitate HIGH teoretica) — migrare amanata dupa stabilizare V2. Plan detaliat salvat in `.claude-outputs/CSP_MIGRATION_PLAN.md` (Optiunea B — hash-based CSP, 6–8h implementare). Justificare: DOMPurify e deja strat de protectie activ, risc real mic pentru un site obscur, nu merita introdusa complexitate build pipeline in plin V2 development. A se relua dupa F7 decis.

- **Audit Alerte & Notificari Meteo** (2026-04-22, **REMEDIAT COMPLET 2026-04-23**) — fisier: `99_Plan_vs_Audit/AUDIT_ALERTE_METEO_20260422.md`. Scor 7/10 → tinta 9/10.
  - **#1 Web Push VAPID end-to-end** — `api/push-{subscribe,broadcast,public-key}.js`, `web-push@npm`, `meteo-cron` fire-and-forget broadcast pe alerta activa, sw.js push handler cu severity vibrate + requireInteraction pt critical, client `livadaEnsurePushSubscription()` auto pe grant. **ATENTIE: necesita VAPID_PUBLIC_KEY + VAPID_PRIVATE_KEY + VAPID_CONTACT in Vercel env vars** (generate local in `.env.local` gitignored). Fara ele, push-broadcast raspunde 503 si frontend-ul ramane pe Notification API fallback.
  - **#2 Dedupe notif persistent** — `localStorage["livada-notif-sent:<type>:<date>"]` cu TTL 24h + cleanup automat; previne spam la reload.
  - **#3 Polling foreground 30min** cand `visibilityState === "visible"`, pause/resume pe visibilitychange, refresh immediat la revenire.
  - **#4 Dismiss banner persistent** — `localStorage["livada-dismissed:<type>:<date>"]` cu cleanup >30 zile; `dismissAlertBanner(key, date)` nou, onclick-uri index.html actualizate.
  - **#5 Periodic Background Sync** — sw.js `periodicsync` tag `livada-alerts` la 6h + sync fallback `livada-alerts-retry`; frontend se inregistreaza cand Permissions API acorda.
  - **#6 Gradient iarna** — banda tranzitie Nov-29→Dec-15 si Feb-15→Mar-15 interpoleaza prag 3.5°C↔−10°C linear, elimina discontinuitatea (27 Feb silent → 1 Mar alert).
  - **#7 Cron stale indicator UI** — badge `#cronStaleBadge` in header citeste `/api/ping`; click → refresh manual. Verde "Cron OK" / portocaliu "Cron stale Xh".
  - **#8 Notif body scurt** — backend genereaza `shortMessage` per alerta (~100 chars actionable); frontend `sendLivadaNotification` foloseste shortMessage pt body.
  - **Bonus hardening `meteo-cron.js`**: elimin duplicate write `livada:meteo:history`, batch Redis global timeout 10s, error logging detaliat (name+stack), severity flag + shortMessage pe toate alertele + jurnal.
  - **Teste:** 185/185 pass la momentul remedierii (2026-04-23). **Actual: 189/189 pass** (13 fisiere, verificat 2026-06-23).

## Localizare Livada (confirmat 2026-04-12)

| Locatie                    | Latitudine | Longitudine | Elevatie |
| -------------------------- | ---------- | ----------- | -------- |
| **Livada**                 | 46.164779  | 20.716786   | 89m      |
| **Mures (punct apropiat)** | 46.162820  | 20.714802   | 88m      |

- **Distanta livada→Mures:** ~270m (GPS calculat)
- **Elevatie relativa:** livada usor mai sus (+3-5m estimat) — teren de lunca, nu depresiune
- **Microclimat:** umiditate ridicata, risc frost majorat cu -1.5°C fata de prognoza generica
- **Coordonate vechi (centrul Nadlac):** 46.17, 20.75 — diferenta ~2.6 km fata de locatia reala
~~~~
