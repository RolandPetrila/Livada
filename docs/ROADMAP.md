# ROADMAP — Livada Mea Dashboard

> **Generat:** 2026-12-02 (restructurare, Faza 1d) din `99_Plan_vs_Audit/` (V1 `RECOMANDARI_IMBUNATATIRI.md`, `RAPORT_RECOMANDARI_IMBUNATATIRI.md`, V2, V3, V4, `PLAN_v3.md`), `docs/audit/FORTIFY_2026-06-24.md`, `ISSUES.md` si `content/Plan_Cercetare_Specii.md`. Originalele raman in istoricul git (tag `pre-restructurare-2026-12`).
> **Doar itemi DESCHISI.** Ce s-a livrat intre timp e in `docs/CHANGELOG.md` (sectiunea „Reconciliere planuri vechi”).
> **Status verificat in cod pe 2026-12-02** (grep in `public/app.js`, `public/index.html`, `api/`). „0 potriviri” = cautarea dupa numele de functie/cheie propus in planul original nu gaseste nimic.

## Regula de prioritate

| Prioritate sursa (V3/V4) | Prioritate aici |
|---|---|
| P0 URGENT | P0 |
| P1 IMPORTANT | P1 |
| P2 VALOROS | P2 |
| P3 STRATEGIC si P4 NICE-TO-HAVE | P3 |

Se foloseste prioritatea din documentul cel mai nou care mentioneaza itemul (V4 > V3 > V1/PLAN_v3). Coloana „Orig.” pastreaza valoarea sursei. Nicio prioritate nu a fost schimbata arbitrar; unde contextul s-a schimbat, apare o nota.

## Rezumat

| Prioritate | Itemi |
|---|---|
| P0 | 0 + 5 (audit 2026-12) |
| P1 | 1 + 12 (audit) |
| P2 | 13 + 17 (audit) |
| P3 | 21 + 9 (audit) |
| **Total** | **35 + 43 = 78** |

---

## P1

| ID | Item | Orig. | Status (dovada) | Note |
|---|---|---|---|---|
| V4-E3 (=V3-E3) | Calendar: vedere saptamanala + zi (mobil 360 px) | V4 P1 | PENDING — `renderCalWeek`/`renderCalDay`/`setCalView` = 0 potriviri; exista doar `renderCalendar` (luna) | Cod schita in V3 §E3 (istoric git) |

## P2

| ID | Item | Orig. | Status (dovada) | Note |
|---|---|---|---|---|
| V4-I4 | Diagnostic AI → salvare automata in istoric specie/pom | V4 P2 | PENDING — `diag-history`/`saveDiagnos` = 0 potriviri | Depinde de I3 (livrat). Acopera si RAPORT #19 „Istoric boli” |
| V4-E5 (=V3-E5) | Galerie: tag-uri + filtrare (an, pom, diagnostic) | V4 P2 | PARTIAL — `treeId` pe poze livrat (I3, `app.js:7751-7850`); filtre/tag-uri = 0 potriviri | |
| V4-R2 | Model risc boli corelat cu stadiul fenologic (BBCH) | V4 P2 | PENDING — `bbch` = 0 in `app.js`; `assessDiseaseRisks` (`app.js:5507`) foloseste meteo | Acopera RAPORT #16 „Stadii fenologice” |
| V4-N5 (=V3-N5) | Numarare fructe din poza (estimare recolta) | V4 P2 | PENDING — `fruitCount`/`countFruit` = 0 | **Atentie cota:** Gemini 2.5 Flash = 20 cereri/zi (ISSUES #12) — ar concura cu diagnosticul |
| V3-E7 (=V1-T1) | Sincronizare jurnal cu stergeri „tombstone” (conflict-aware) | V3 P2 | PARTIAL — `syncDeleteJournal` (`app.js:4516`) exista; `tombstone` = 0 potriviri | Marcajele (Faza 5) introduc tiparul tombstone → refolosibil aici |
| V3-E8 | Backup automat zilnic (IndexedDB, rolling) | V3 P2 | PARTIAL — backup manual `backupData` (`app.js:5719`) + memento `checkBackupReminder` (`:5741`); IndexedDB folosit doar pt coada offline (`:721`) | |
| V3-N9 | Diagnostic in 2 pasi (frunza intai, apoi detaliu) | V3 P2 | PENDING — 0 potriviri | Ar dubla apelurile vision — vezi cota |
| V3-N10 | Masurare pom din poza cu obiect de referinta | V3 P2 | PENDING — 0 potriviri | Idem cota |
| V3-N12 | Predictor irigare din ET0 + ploaie | V3 P2 | PENDING — ET0 se descarca in `api/meteo-cron.js` (`et0` 10 potriviri in `api/`), dar nu exista predictor in UI | |
| V3-N13 | Reguli de alerta personalizate (prag inghet, ploaie minima) | V3 P2 | PENDING — 0 potriviri | |
| OPS-1 | Verificare Pixtral + Grok 4.3 cu cheile din Vercel (nu doar local) | ISSUES „Ramas” | NEVERIFICAT pe prod — panoul AI arata „inca netestat” pana la primul fallback real | |
| OPS-2 | Diagnostic foto real de pe telefon (test Roland) | ISSUES / CLAUDE.md „La start sesiune” | De facut de Roland | |
| CONT-1 | Verificarea celor 7 probleme din auditul Gemini I–Z (2026-04-08) | Plan_Cercetare_Specii §1b | PARTIAL — #1 rezolvata (Prun.md are sectiunile I–Y, verificat cu grep pe titluri); #2–#7 [INCERT] | Se verifica in Faza 3, categoria 3 (Continut) |

## P3

| ID | Item | Orig. | Status (dovada) | Note |
|---|---|---|---|---|
| V4-N2 (=V3-N2) | Integrare EPPO (date oficiale boli/daunatori) | V4 P3 (V3 P0) | PENDING — `eppo` = 0 | Cere cont gratuit EPPO |
| V4-N11 (=V3-N11) | Link public doar-citire pt jurnal (vecini) | V4 P3 | PENDING — 0 potriviri | Depinde de E7 |
| V4-R4 | „Mod simplu pentru parinti” (4 butoane mari) | V4 P4 | PENDING — `simple-mode` = 0 | De reevaluat dupa meniul ☰ (Faza 4) |
| V3-N6 | Comparator AI: 2 modele in paralel + diferente | V3 P1 → V4 „ALTFEL” | PARTIAL — „A doua parere” exista (`api/ask.js:95` `preferModel:"second"`); lipseste vederea side-by-side + diferente | |
| V3-N14 | Senzor IoT ESP32 + TTN | V3 P3 | PENDING | Hardware cu cost (software gratuit) |
| V3-N15 | Motor de predictie recolta (jurnal + meteo + GDD → kg/pom) | V3 P3 | PENDING — 0 potriviri | |
| V3-N16 | Teste e2e Playwright (5 fluxuri critice) in CI | V3 P3 | PENDING — `playwright` = 0 in cod/CI | Faza 7 a restructurarii foloseste Playwright manual |
| V3-N17 | Alerta inghet colaborativa (vecini) | V3 P4 | PENDING | |
| V3-N18 | Glosar citit cu voce + cautare fonetica | V3 P4 | PENDING — `fonetic` = 0 | TTS exista (`speakText`, `app.js:7253`) |
| V3-T6 | Lighthouse CI in GitHub Actions | V3 P3 | PENDING — `.github/workflows/` = doar `test.yml`, `meteo-cron.yml` | CLAUDE.md „Next Phase” mentiona si Sentry RUM |
| V3-T7 (=H1) | CSP fara `unsafe-inline` (hash-based) | V3 P3 | PENDING — amanat prin decizie (ADR 011) | Plan: `docs/audit/CSP_MIGRATION_PLAN.md` |
| V3-T8 | Versionare schema localStorage + migrari | V3 P3 | PENDING — `schemaVersion` = 0 | |
| V3-T9 | Bundle splitting (CSS critic inline, restul lazy) | V3 P4 | PENDING | Tinta CLAUDE.md: HTML < 500 KB (acum ~760 KB minificat) |
| V1-T10 | Indicele UV in scorul de stropire | V1 P3 | PENDING — `uv_index` descarcat in `api/meteo-cron.js:191`, 0 potriviri in `app.js` | |
| PV3-4.10 | Calculator mixturi (2–3 produse + compatibilitate) | PLAN_v3 „optional” | PENDING | |
| PV3-5.19 | Istoric AI salvat (localStorage, max 20) | PLAN_v3 S11 | PENDING — chat-ul „Intreaba” (`sendAskChat`, `app.js:3876`) tine istoricul doar in sesiune | |
| RAP-18 | Jurnal analize de sol | RAPORT cat. C „PREMATUR” | PENDING (amanat) | |
| SEC-M10 | `withTimeout` local duplicat in `api/_quota.js:49` (exista in `_timeout.js:5`) | Audit 2026-04-07 M10 | PARTIAL — restul rutelor folosesc `_timeout.js` | Curatenie mica |
| OPS-3 | Plant.id: 21/50 credite TOTALE (nu se reseteaza) | ISSUES #11 | Monitorizare — Plant.id apelat doar ca ultima sursa | |
| CONT-2 | `Plan_Complet_Livada.md`: sectiuni generale I (irigare), K (recoltare calendaristica), L (rentabilitate livada) | Plan_Cercetare_Specii §3 Faza 4 | PENDING — titlurile `##` actuale: Partile I–IV, fara I/K/L generale | |
| CONT-3 | Revizie de coerenta intre specii (fenologie, polenizatori, antet standard) | Plan_Cercetare_Specii §3 Faza 5 | PENDING | Se coreleaza cu Faza 3, categoria 3 |

---

## Scoase din roadmap (nu mai au sens)

| ID | Motiv |
|---|---|
| CLAUDE.md „HTTP/2 Server Push” | Server Push a fost scos din browserele majore; nu se mai aplica [PROBABIL — de confirmat in auditul Fazei 3] |
| V1 Partea III T6 „Groq Llama 4” | Modelele Llama au fost retrase de Groq (ISSUES #1) |
| PLAN_v3 3.5 „Multi-user” | Sarit intentionat; vezi ADR 009 (fara autentificare) |
| SEC-M1 „token in cookie httpOnly” | Fara obiect: nu exista token (ADR 009) |
| V2 „Fragmentare index.html”, „TypeScript”, „ERP local” | Excluse prin regulile proiectului (ADR 001) |

## Itemi noi — audit 2026-12 (`docs/audit/AUDIT_UPGRADE_2026-12.md`)

| ID | Item | P | Efort | Dovada |
|---|---|---|---|---|
| AU-8-1 | Push-ul nu ajunge la nimeni: `JSON.parse` pe membrii deja deserializati de `smembers` | **P0** | S | `api/push-broadcast.js:127-136` |
| AU-8-2 | Notificarea de rezerva pe Android: `new Notification` arunca TypeError → `registration.showNotification` | **P0** | S | `public/app.js:4770`, `:5571` |
| AU-6-1 | Sincronizarea jurnalului pierde `cost`, `treeId`, `kg`, `species` | **P0** | S | `api/journal.js:55-61` |
| AU-6-2 | Jurnal suprascris la timeout Redis (citire esuata → `[]` → scriere) + copie zilnica | **P0** | S | `api/journal.js:47-48, 93-96` |
| AU-9-1 | XSS stocat prin jurnal (`type`/`note` in `innerHTML`) + lista alba de tipuri pe server | **P0** | S | `public/app.js:1089`, `:6893-6905` |
| AU-5-1 | Gemini 2.5 Flash oprit 2026-12-01 (redirectat la 3.5 Flash-Lite): model nou pt diagnostic + `LABELS` + cote + `modelVersion` | P1 | S–M | `api/_ai.js:12,22,47`, `api/_quota.js:13` |
| AU-3-1 | Sectiunile I–Y nu sunt in aplicatie (doar in `content/*.md`); decizie Roland: inline pliat vs incarcare la cerere | P1 | L | 20/20 tab-uri doar A–H |
| AU-3-2 | Tab-urile A–H invechite la 11 specii; `md_to_html.py` recunoaste doar A–G si 6 specii | P1 | M | `scripts/md_to_html.py:74, 204-211` |
| AU-4-1 | GDD NASA POWER mort (`lat`/`lon` → 422) + recuperarea zilelor lipsa | P1 | S | `api/meteo-cron.js:61, 67` |
| AU-9-2 | `escapeHtml` nu escapeaza ghilimelele (folosit in atribute) | P1 | S | `public/app.js:2683-2687` |
| AU-9-3 | Rate limit: `EXPIRE` reinnoit la fiecare cerere → blocaj permanent la trafic continuu | P1 | S | `api/_auth.js:118-119` |
| AU-9-4 | Microfonul blocat de `Permissions-Policy: microphone=()` → dictarea vocala (de testat pe telefon; schimbarea `vercel.json` cere confirmare) | P1 | S | `vercel.json`; `public/app.js:7351` |
| AU-9-5 | `npm audit`: 6 vulnerabilitati de productie prin `@vercel/blob@2.4.1` → 2.9.0 | P1 | S | `npm audit` 2026-12-02 |
| AU-6-3 | Sincronizare jurnal: doar diferenta (limita 100 KB atinsa la ~324 intrari) | P1 | M | `public/app.js:4433-4437` |
| AU-6-4 | Restaurarea backup-ului: lista unica de chei (pomi, stoc, setari, `livada:tank-volume`) | P1 | S | `public/app.js:5723, 5779-5786` |
| AU-10-1 | Minificatorul: scos `+` din regex-ul CSS (`calc()` stricat) | P1 | S | `scripts/minify-html.js:27` |
| AU-11-1 | CI pe toate branch-urile (azi doar `main`) + mock-uri conforme cu `@upstash/redis` | P1 | S | `.github/workflows/test.yml:3-7`; `tests/push-broadcast.test.js:76` |
| AU-4-2 | Ore Open-Meteo citite ca UTC (alerte/fereastra de stropit decalate 2–3 h) | P2 | S | `api/meteo-cron.js:242, 314, 463, 490, 559, 677` |
| AU-4-3 | `shortMessage` push cu specii gresite in banda de tranzitie / vara | P2 | S | `api/meteo-cron.js:347` |
| AU-4-4 | Badge „Cron stale” fals (prag 90 min vs cron la 120 min) | P2 | S | `api/ping.js:10` |
| AU-5-2 | Pixtral: model disparut + 402 pe cheia locala → scos din lant sau reactivat | P2 | S | `/v1/models` Mistral 2026-12-02 |
| AU-5-3 | Ping saptamanal de 1 token pe furnizorii AI (panoul devine verde fals dupa 14 zile) | P2 | M | `api/_quota.js:23` |
| AU-5-4 | Contabilitate cote: `gemini_lite2` separat; contor Plant.id total, nu zilnic | P2 | S | `api/_ai.js:339-340`; `api/_quota.js:20,46,83` |
| AU-6-5 | Sincronizare pomi / stoc / costuri (modelul Marcajelor) | P2 | M | `public/app.js:7740, 8312, 8740` |
| AU-7-1 | Precache `/`, `/app.js`, DOMPurify la instalarea SW (offline dupa prima vizita) | P2 | S | `public/sw.js:19-24` |
| AU-8-3 | Deduplicare push marcata doar dupa trimitere reusita | P2 | S | `api/push-broadcast.js:20` |
| AU-8-4 | Dezabonare reala (`unsubscribe` + DELETE) + `pushsubscriptionchange` | P2 | S | `public/app.js:4821`; `public/sw.js` |
| AU-3-3 | Surse (URL) si data la sectiunile L/T/Y; preturi 2026 | P2 | M | 0 URL in `content/*.md` |
| AU-3-4 | Afin sectiunea I: norma de apa + doza de acid citric unificata | P2 | S | `content/Afin.md:637, 729` |
| AU-10-2 | Minificare `app.js` (AST/esbuild) | P2 | M | 319 641 B neminificat |
| AU-10-3 | Pasul JS al minificatorului (sterge `//…`) — scos sau AST | P2 | S | `scripts/minify-html.js:39` |
| AU-11-2 | Teste pe ramurile meteo-cron (49,6%) si `_auth` (42,9%) | P2 | M | coverage v8 2026-12-02 |
| AU-11-3 | CI: build minificat pe copie + `node --check api/*.js` + Node 24 in Actions | P2 | S | `.github/workflows/test.yml:17` |
| AU-12-1 | Monitor extern gratuit pentru cron (`/api/ping`) | P2 | S | — |
| AU-1-1 | Etichete < 16 px (377 reguli `0.xrem`) | P3 | M | `public/index.html` |
| AU-2-1 | Module AI deschise din meniu pe sectiuni ne-specii: eticheta „Livada (general)” | P3 | S | `public/app.js:3185, 3447, 3763` |
| AU-4-5 | Igiena meteo-cron (`drought:undefined`, divergenta necitita, UV null, nopti consecutive, timeout-uri) | P3 | S | `api/meteo-cron.js:383, 640-664, 789, 836` |
| AU-6-6 | CSV: coloane Cost + Pom, protectie la formule | P3 | S | `public/app.js:1208, 8654` |
| AU-7-2 | Instalare iPadOS (`maxTouchPoints`) + inchiderea bannerului retinuta; iconite `maskable` separate; `matchAll`+`focus` la click pe notificare | P3 | S | `public/app.js:1867, 2271-2283`; `public/sw.js:168`; `manifest.json` |
| AU-8-5 | Text iOS „instaleaza pe ecranul principal pentru alerte” + igiena SW (`a.type`, tag, `severity`) | P3 | S | `public/sw.js:196` |
| AU-9-6 | Abonari push: host-uri permise + plafon; DOMPurify 3.3.3 → 3.5.0 (dupa verificare advisory) | P3 | S | `api/push-subscribe.js:33-52`; `index.html:30932` |
| AU-10-4 | Speed Insights: verificare colectare (`/_vercel/speed-insights`) | P3 | S | — |
| AU-12-2 | `engines.node` `24.x`; `ignoreCommand` pentru commit-uri doar-docs (cere confirmare `vercel.json`) | P3 | S | `package.json:15` |

**Actualizari pe itemii existenti (audit 2026-12):** CONT-1 — #1, #3, #4, #6, #7 inchise, #2 partial (vezi AU-3-4), #5 confirmat; OPS-1 — Pixtral are 402 si pe cheia locala (AU-5-2); OPS-3 — contorul Plant.id e zilnic (AU-5-4); V3-T3 — `content-visibility` pe tab-uri `display:none` nu are efect → castigul real ramane V3-T9.
