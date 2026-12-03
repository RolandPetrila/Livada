# Livada Mea Dashboard — CLAUDE.md

## Proiect

Dashboard PWA pentru livada semi-comerciala din Nadlac, judetul Arad. 100+ pomi, 20 specii/soiuri, proprietar Roland Petrila. Utilizatori: Roland (telefon + PC) si parintii lui (telefon Android).

- **Live:** https://livada-mea-psi.vercel.app · **Repo:** https://github.com/RolandPetrila/Livada.git
- **Stare:** `ISSUES.md` (probleme + jurnal remediere) · **Ce urmeaza:** `docs/ROADMAP.md` · **Istoric:** `docs/CHANGELOG.md` · **Decizii:** `docs/decisions/` (ADR)
- **Ultima actualizare:** 2026-12-03 (seara) — P2: AU-3-5 (Zmeur Galben A–H din MD), calendar implicit Saptamana, AU-4-2/4-3 (ore locale meteo, push cu speciile corecte), AU-8-3/8-4 (push), AU-7-1 (offline din prima vizita), AU-5-4 (Plant.id total), AU-10-3, AU-11-3 (CI Node 24), AU-10-2 (app.js minificat), AU-11-2 (teste meteo-cron), AU-3-4 (Afin), V3-E8 (copii automate), V3-N12 (irigare), V3-N13 (alertele mele), V4-I4 (istoric diagnostice), V4-E5 (filtre galerie), V3-E7 (stergeri jurnal sincronizate). Plan: `PLAN_P2_2026-12-03.md`. Tot 2026-12-03, P1: V4-E3, AU-3-2, AU-3-1 (ADR 024), AU-6-3, AU-9-4, AU-6-4, AU-10-1, AU-11-1. Urmeaza: vezi `.meta/resume.yaml`.

## Arhitectura

- **Frontend:** `public/index.html` (CSS + continut inline, ~1,5 MB sursa / ~1,1 MB minificat) + `public/app.js` (~445 KB sursa / ~273 KB minificat cu esbuild in build, AU-10-2) + `sw.js` + `manifest.json`. JS vanilla, zero biblioteci (exceptie: DOMPurify @3 CDN, Google Fonts).
- **Backend:** rute Vercel in `api/` — Edge Runtime peste tot, exceptie `photos.js` si `push-broadcast.js` (Node).
- **Hosting:** Vercel Hobby, auto-deploy la push pe `main`.

## Structura

```
api/        rute Vercel (vezi tabelul API)
public/     index.html, app.js, sw.js, manifest, iconite · specii/<tab>.html = sectiunile I–Y (GENERATE, ADR 024)
tests/      Vitest (router de fetch mock; CI .github/workflows/test.yml)
scripts/    build: update-deploy-date.js, minify-html.js (CLI) + minify-lib.js (transformari testate) · md_to_html.py (`--fragmente` = content MD → public/specii/ + SPECII_VERSION in sw.js; `--verifica`)
content/    20 specii + Glosar_Pomicol.md + Plan_Complet_Livada.md (sursa tab-ului plan-livada)
docs/       ROADMAP.md, CHANGELOG.md, decisions/ (ADR), audit/, mockups/
Roland.md   cerintele originale C1–C5 (ADR 020)
```

## Reguli

- **Android-first:** 360 px prioritar, atingeri ≥ 44×44 px, font ≥ 16 px. iPhone: safe-area + `font-size:16px` pe inputuri.
- **Offline-first:** documentatia merge 100% fara internet.
- **Romana 100%** in UI (cu diacritice), cod in engleza.
- **Zero costuri:** doar servicii cu plan gratuit permanent (ADR 002).
- **Single HTML:** continut inline; JS nou DOAR in `public/app.js` (niciun `<script>` inline nou). Exceptie: sectiunile I–Y in `public/specii/` (ADR 024) — dupa orice modificare in `content/*.md` ruleaza `python -I scripts/md_to_html.py --fragmente` (testul pica altfel); nu le edita de mana.
- **Edge Runtime OBLIGATORIU** pe rutele cu I/O extern (ADR 007). Fara `maxDuration > 10` pe Hobby.
- **EXCEPTIE:** `photos.js` ramane Node (`@vercel/blob` foloseste undici). Ruta Node care intoarce `Response` → `export default { fetch }`, NU `export default function` (ADR 008).
- **Fara token/parola** pe API: origin check + rate limit + DOMPurify (ADR 009).
- **Continut utilizator/AI** afisat doar cu `escapeHtml`/`textContent`/DOMPurify (ADR 010).
- **CSS:** doar variabile CSS pentru culori. In `calc()` pune spatii in jurul lui `+`/`-` (`calc(a + b)`); minificatorul le pastreaza din 2026-12-03 (AU-10-1, `scripts/minify-lib.js`), iar `tests/minify.test.js` pica la orice `calc()` cu operator lipit.
- **Backup/restaurare:** o singura lista de chei, `BACKUP_KEYS` in `app.js` (+ prefixul `livada-ai-chat:`). Cheie noua `localStorage` cu date ale utilizatorului → adaug-o acolo (testat in `tests/backup.test.js`). Copiile automate zilnice (IndexedDB `livada-backup`, 7 zile, V3-E8) folosesc aceeasi lista.
- **Teste pe productie:** scripturile care pun date in `localStorage` blocheaza `**/api/journal` (sincronizarea automata le-ar urca in jurnalul familiei — incident 2026-12-03); testele cu date reale merg pe preview (cheile `…:preview`).

## Conventii cod

- HTML semantic: h2 sectiuni, h3 subsectiuni. Clase: `.section`, `.alert`, `.tab-content`, `.table-wrap`.
- Navigatie: `activateTab(id)` in `app.js` (ID-urile tab-urilor nu se schimba); sectiuni + module = `NAV_SECTIONS` / `NAV_MODULES` (meniul ☰ le citeste); eveniment `livada:tabchange`; ferestre: `openModal(nume)` / `closeModal(nume)`. Modul nou → adauga-l in `NAV_MODULES`.
- Marcaje: `window.LivadaMarcaje` (`isOn`/`setOn`); chei localStorage `livada-marcaje*`; elementele stratului au `data-mk`.
- AI in module: `window.LivadaAiModul` (`open(id)`, `context(id)`); butonul 💬 AI apare in antetul ferestrelor `modal-<id>` din lista `MODULE_IDS`; conversatii in `livada-ai-chat:<id>` (max 40). Contextul = lista alba de campuri + `stripMoney` — **sumele de bani nu pleaca la AI** (decizia Roland 2026-12-02). Modul nou cu date → adauga-l in `MODULE_IDS` (app.js) SI in `MODULE_LABELS` (`api/ask.js`).
- Feedback: `showToast(msg, tip)`; log: `livadaLog(modul, actiune, status, detaliu)`; fetch API: `authFetch` / `authHeaders()`.
- Rute API: `export const config = { runtime: "edge" }` + `checkOrigin`/`rateLimit`/`corsHeaders` din `_auth.js` + `withTimeout` din `_timeout.js`.

## Deploy

```bash
git add [fisiere] && git commit -m "feat: ..." && git push origin main   # auto-deploy Vercel
```

- **Build (pe Vercel):** `npm run build` = `update-deploy-date.js` (DEPLOY_DATE/TIME/INFO in `app.js`, BUILD_DATE in `sw.js` — NU le edita manual) + `minify-html.js` + `minify-js.js` (esbuild, fara bundling: numele globale din `onclick` raman — functie noua chemata din HTML = `function` de nivel inalt) + `node --check public/app.js` (ADR 018).
- **NU rula `npm run build` local** — rescrie `index.html`, `app.js`, `sw.js` pe loc. Local: doar `node --check public/app.js` si `npx vitest run`.
- **Cron meteo:** 12 Vercel Cron zilnice in `vercel.json` (`/api/meteo-cron?slot=HH`). GitHub Actions orar (`meteo-cron.yml`) DEZACTIVAT intentionat — nu-l reactiva fara cerere (ADR 013). `CRON_SECRET` se roteste atomic in Vercel + GitHub (ADR 012).
- **Teste locale:** env-ul local `UPSTASH_*` arata spre Redis-ul de PRODUCTIE → handler-ele se testeaza cu `UPSTASH_REDIS_REST_URL=` gol.

## Autorizari durabile (scope: doar acest proiect)

**PRE-AUTORIZAT fara confirmare:** `git push origin main` si push pe orice branch din repo (Roland = unic developer); `vercel --prod` si `vercel` (preview) — reversibil prin rollback; `npm install` / `npm install -D` pentru dependente rezonabile (gratuite, populare, fara CVE active).

**CONTINUA SA CERI confirmare:** `git push --force`; `git reset --hard`, `git branch -D`, stergeri destructive; modificari la `.env`, chei API, secrete; dependente platite sau cu inregistrare; schimbari in `vercel.json` care pot rupe routing-ul sau CSP-ul; `rm -rf` / stergeri masive; commit cu `--no-verify`.

## Specii (20 + 1 general)

Cires, Visin, Cais, Piersic, Prun, Migdal, Par Clapp, Par Williams, Par Hosui, Par Napoca, Mar Florina, Mar Golden Spur, Alun, Zmeur, Zmeur Galben Remontant, Mur, Mur Copac, Afin, Rodiu, Kaki Rojo Brillante + Plan Livada (general).

**Structura A–Z per specie** (ADR 017): A cercetare · B calendar tratamente · C tundere · D boli/daunatori · E soiuri · F protectie iarna · G note practice · H sfaturi incepatori · I irigare · J polenizare · K recoltare/depozitare · L rentabilitate · M fenologie Nadlac · N inmultire · O sol · P clima · Q asocieri · R echipamente · S procesare · T vanzare legala · U fauna · V plan multianual · W recuperare dupa extreme · X traditii · Y resurse/furnizori · Z glosar (comun). A–H scrise in Claude Code; I–Z generate de Gemini CLI (draft validat). **In aplicatie:** A–H inline in tab-uri; I–Y prin butonul „Mai mult” (fragmente `public/specii/`, ADR 024). A–H la 12 specii (`AH_GENERATE` in `md_to_html.py`: Migdal, 4× Par, 2× Mar, Zmeur, Zmeur Galben, Mur, Afin, Alun) sunt GENERATE din MD cu `python -I scripts/md_to_html.py --ah` — editeaza `content/*.md`, nu tab-ul; celelalte 8 specii au A–H scris direct in `index.html` (~95% identic cu MD). `Gemini_Documentatie/` = exclusiv local, niciodata in git.

## API Routes

| Ruta | Runtime | Rol / servicii |
|---|---|---|
| ai-status | Edge | cheie prezenta + stare reala (`ai-health:<provider>`) + cota |
| ask | Edge+flux | Groq GPT-OSS 120B → Qwen 3.8 → Gemini 3.5 Flash-Lite; `preferModel:"second"` = a doua parere; `module` (lista alba `MODULE_LABELS`) = datele modulului in system; `history` = max 8 mesaje × 1500 caractere |
| diagnose | Edge+flux | Gemini 3.8 Flash (15 s; des 503 „high demand”) → 3.5 Flash-Lite cheia 1 → 3.5 Flash-Lite cheia 2 → Groq Qwen 3.8 vision (max 3 poze); Pl@ntNet paralel; Plant.id doar la final. Eticheta arata modelul real (`modelVersion`) |
| frost-alert | Edge | Redis MGET pe cheile de alerta (inghet, spray, GDD) |
| identify | Edge+flux | Pl@ntNet + vision cu Flash-Lite primar, apoi 3.8 Flash, Lite cheia 2, Groq Qwen 3.8 |
| journal | Edge | sincronizare jurnal (Redis): pastreaza cost/treeId/kg/species, lista alba de tipuri, citire esuata → 503 fara scriere, copie zilnica `…:bak:<zi>` (7 zile); stergeri = tombstone HASH `livada:journal:deleted` (POST ignora id-urile sterse; `GET ?deleted=1` → `{entries, deleted}`); cheile `livada:journal*` DOAR in productie, `livada:journal:preview*` pe preview/development (V3-E7) |
| marcaje | Edge | marcaje pe ecran (pin/chenar): Redis HASH, imbinare dupa `actualizat_la`, tombstone, max 500; cheie `livada:marcaje` DOAR in productie, `livada:marcaje:preview` in rest (ADR 023) |
| meteo-cron | Edge | Open-Meteo ICON-EU + NASA POWER GDD + alerte + push; prima rulare a zilei verifica toate modelele AI (`ai-ping:<zi>` nx → `ai-health`) |
| meteo-history | Edge | istoric meteo (Redis) |
| meteo-refresh | Edge | proxy catre meteo-cron (origin + rate limit) |
| photos | Node | Vercel Blob + cache Redis lista (`export default { fetch }`) |
| ping | Edge | health check; stare cron in body |
| push-broadcast | Node | web-push VAPID (chemat de meteo-cron) |
| push-public-key | Edge | cheia publica VAPID |
| push-subscribe | Edge | abonamente push (Redis SET) |
| report | Edge+flux | raport anual, acelasi lant text ca ask (cache 1 h) |
| user-activity | Edge | log activitate (fara IP) |
| `_ai` | util | **sursa unica `MODELS`/`LABELS`** + `runChain` (ADR 016) |
| `_auth` / `_quota` / `_stream` / `_timeout` | util | CORS/origin/rate limit per ruta · cote + stare · raspuns keep-alive · timeout |

**La „AI indisponibil”:** apel REAL de chat la furnizor (nu doar `GET /models`), apoi schimba DOAR `MODELS` in `api/_ai.js`. Panoul AI (portocaliu = ultimul apel a esuat) arata problema.

## Variabile de mediu (Vercel — doar cele active)

`GROQ_API_KEY` · `GOOGLE_AI_API_KEY` (AI Studio „Livada”, Free: 3.8 Flash limita nepublicata, 3.5 Flash-Lite 15 RPM/500 RPD) · `GOOGLE_AI_API_KEY_2` · `MISTRAL_API_KEY` + `XAI_API_KEY` (nefolosite din 2026-12-02: API doar platit) · `PLANTNET_API_KEY` · `PLANT_ID_API_KEY` (credite TOTALE limitate) · `PLANT_ID_USE_V3` (flag) · `UPSTASH_REDIS_REST_URL` + `_TOKEN` · `BLOB_READ_WRITE_TOKEN` · `CRON_SECRET` · `VAPID_PUBLIC_KEY` + `VAPID_PRIVATE_KEY` + `VAPID_CONTACT` · `LIVADA_API_TOKEN` (nesetat intentionat, ADR 009). Chei locale: `.env.local` (gitignored).

## Dependente externe

Groq · Google Gemini · Pl@ntNet · Plant.id · Open-Meteo (fara cheie) · Yr.no/met.no · NASA POWER · Upstash Redis · Vercel Blob · DOMPurify @3. Furnizorii AI retrag modele fara aviz (5 retrageri in 2026) — vezi ADR 016.

## Localizare livada

| Punct | Lat | Lon | Elevatie |
|---|---|---|---|
| Livada | 46.164779 | 20.716786 | 89 m |
| Mures (punct apropiat) | 46.162820 | 20.714802 | 88 m |

~270 m de Mures, microclimat de lunca: −1,5 °C fata de prognoza generica → prag inghet 3,5 °C (ADR 014, 015).

## La start sesiune noua

1. `/onboard` → `.meta/resume.yaml` (punctul de reluare) + `ISSUES.md` + `docs/ROADMAP.md`; context complet: `/checkpoint restore`.
2. Ramas de verificat: diagnostic real de pe telefon (Roland, ROADMAP OPS-2); daca jurnalele de pe telefoanele parintilor ajung pe server (la 2026-12-03 jurnalul din Redis era gol); checklist-ul de telefon din `.meta/resume.yaml`.
3. Istoricul complet al acestui fisier (status sesiuni, performanta, frost, prognoze, audituri, V2/V3): `docs/CHANGELOG.md` → „Arhiva CLAUDE.md”.
