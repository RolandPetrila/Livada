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
| 2026-12-02 | Reparate cele 5 P0 din auditul 2026-12: push catre telefoane (AU-8-1), notificari locale pe Android (AU-8-2), jurnalul pastreaza cost/pom/kg/specie (AU-6-1), jurnal nesuprascris la timeout Redis + copie zilnica 7 zile (AU-6-2), XSS stocat prin jurnal (AU-9-1) | branch `fix/p0-audit-2026-12` |
| 2026-12-02 | Push din cron: `meteo-cron` chema `push-broadcast` pe Host-ul cererii (URL-ul unic al deployment-ului, protejat de Vercel Authentication → 302) — acum origine fixa `livada-mea-psi.vercel.app`. Dovada: cron 18:00 cu inghet activ → 0 chei `livada:push-sent:*`; aceeasi alerta prin `meteo-refresh` → cheie scrisa, 6 → 1 abonari (5 moarte curatate). Email scos din User-Agent met.no si din subiectul VAPID implicit | `fd8c5af` |
| 2026-12-02 | Lant AI foto nou (AU-5-1, AU-5-2): Gemini 3.8 Flash (15 s) → 3.5 Flash-Lite cheia 1 → cheia 2 → Groq Qwen 3.8 vision; Pixtral si Grok scoase (API doar platit: Mistral 402, xAI fara plan gratuit). Verificat live: 3.8 Flash 503 „high demand” la toate cele 6 incercari, `thinkingLevel: minimal` respins cu 400 (folosim `low`), Flash-Lite 0,6–4 s, Groq Qwen cu 2 poze 14,8 s / 1000 cereri/zi / 8000 tokeni/min. Eticheta din UI arata modelul real (`modelVersion`). Cote: `gemini_lite2` separat, `groq_vision` 1000/zi, 3.8 Flash fara limita inventata (null) | — |
| 2026-12-02 | AI in fiecare modul: buton 💬 AI in cele 11 ferestre (Jurnal, Meteo, Calendar, Costuri, Harta pomi, Checklist, Planner, Inspectie, Comparator, Calculator, Galerie); AI-ul vede datele reale ale modulului (lista alba de campuri, fara sume de bani — verificat pe corpul real al cererii), conversatii salvate pe telefon (40/modul), istoric trimis ca mesaje reale; verificare zilnica a modelelor AI din meteo-cron (AU-5-3) | branch `feat/ai-module-2026-12` |
| 2026-12-02 | GDD NASA POWER reparat (AU-4-1): parametrii `latitude`/`longitude` (cu `lat`/`lon` API-ul dadea 422 → GDD 0 tot anul 2026); o cerere pe intervalul lastDate+1 … ieri recupereaza zilele ratate; zi lipsa recenta (-999) amana, zi lipsa > 7 zile e sarita; anul GDD = anul zilei de ieri. Verificat live: 2026 = 3632,8 grade-zile (baza 5 °C, 1 ian – 29 nov) | branch `fix/au-4-1-gdd` |
| 2026-12-02 | Securitate P1: rate limit cu fereastra fixa (`EXPIRE NX` — inainte TTL prelungit la fiecare cerere → blocaj permanent, AU-9-3); `escapeHtml` transforma si ghilimelele (sigur in atribute, AU-9-2); `@vercel/blob` 2.9.0 + `overrides.zod ^4.6.6` → `npm audit --omit=dev` 6 → 0 (AU-9-5; raman 3 moderate doar in vitest, rezolvabile doar cu vitest 5); badge „date meteo vechi”: prag 90 → 150 min (cron la 2 h — inainte badge fals ~30 min din fiecare ciclu) | branch `fix/p1-securitate-2026-12` |
| 2026-12-03 | P1 audit: **AU-6-4** restaurarea backup-ului foloseste aceeasi lista ca backup-ul (`BACKUP_KEYS`: jurnal, costuri, pomi, harta pomilor, stoc, `livada:tank-volume`, setari, conversatii AI) — inainte pomii/stocul/setarile nu se restaurau; fisierele vechi merg; cache-urile, cozile de sincronizare, `livada:log` si marcajele (sursa = server) nu intra. **AU-10-1** minificatorul pastreaza spatiile din `calc()` (scos `+` din regex) + regula `calc(var(--header-h) + 52px)` reparata; transformarile in `scripts/minify-lib.js`, testate pe sursa reala (fata de minificatorul vechi: exact 1 diferenta). **AU-11-1** CI pe push pe orice branch (verificat: rulare verde pe `p1-backup-minify-ci`); `tests/helpers/upstash.js` = deserializarea reala `@upstash/redis` (verificata fata de biblioteca), folosita in mock-urile push-broadcast / user-activity / quota. Teste 344 → 375 (backupData/restoreData rulate real in vm) | `e6c6591`, merge `253aa27` |
| 2026-12-03 | **AU-6-3** jurnalul se sincronizeaza pe diferenta: intai GET, apoi POST doar cu intrarile noi/modificate (comparate pe campurile pastrate de server, nota taiata la 500), in loturi ≤ 90 000 caractere; editarea locala nu mai e suprascrisa de versiunea veche. Inainte: tot jurnalul la fiecare sincronizare → 413 definitiv peste ~324 intrari. Test: codul real din `app.js` contra `api/journal.js` real (700 intrari ≈ 190 KB → loturi; a doua sincronizare = 0 POST). **AU-9-4** `Permissions-Policy: microphone=(self)` (era `()`): verificat in Chrome headless — cu `()` dictarea da „not-allowed” chiar cu permisiunea data, cu `(self)` porneste; productie verificata (header). Teste 375 → 387 | `d489055`, merge `a61cc9e` |
| 2026-12-03 | **AU-3-1** sectiunile I–Y (17 pe specie: irigare … furnizori) in aplicatie, decizia Roland „la cerere + offline” (ADR 024, amendeaza ADR 001): fragmente `public/specii/<tab>.html` (20, ~720 KB, generate de `md_to_html.py --fragmente`, text escapat), buton „📚 Mai mult” la finalul fiecarui tab de specie, sectiuni pliate; service worker: cache `livada-specii-<versiune>` umplut la instalare, pastrat intre deploy-uri cat textele nu se schimba, cache-first. Verificat in Chrome headless 360 px pe server static ca Vercel: 20/20 fragmente in cache dupa prima vizita, Cires 17 sectiuni, pliere OK, Kaki incarcat OFFLINE, 0 erori pagina; `index.html` neschimbat. Teste 387 → 412 | branch `p1-sectiuni-iy` |
| 2026-12-03 | **AU-3-2** A–H regenerate din `content/*.md` la 11 specii (Migdal, Par Clapp/Williams/Hosui/Napoca, Mar Florina/Golden, Zmeur, Mur, Afin, Alun). Analiza inainte: textul din tab = 25–50% din MD si doar 0–8% din paragrafe comune (versiunea 2026-03-27 vs MD rescris 2026-04-07); faptele numerice din tab regasite in MD in ~75–85% (restul = valori actualizate in MD). Generatorul `md_to_html.py --ah` inlocuieste DOAR sectiunile A–H (inclusiv C1/C2 vechi de la Mar Florina, acum `###` sub C), restul tab-ului ramane (Afin „Acidifiere Sol”, „Surse”); idempotent; `--verifica` acopera si A–H. Mar Florina avea C lipsa → acum A–H complet. `index.html`: sursa 1,28 → 1,56 MB, minificat 796 → 1 113 KB, transfer br in productie ~220 → 317 KB. Verificat in productie (Chrome headless) si in Chrome headless 360 px: titluri A–H, pliere, 0 erori. Zmeur Galben lasat neatins (AU-3-5). Teste 412 → 424 | `88329f5`, merge `693cbf2` |
| 2026-12-03 | **V4-E3** calendar pe **Lună / Săptămână / Zi** (comutator sus, alegerea din comutator ramane salvata in `livada-cal-view` — atingerea unei zile NU o schimba; implicit Luna, ca inainte; preferinta nu intra in backup, e doar de afisare). Saptamana = 7 randuri (nu 7 coloane — la 360 px ar fi ~45 px fiecare): meteo (prognoza Open-Meteo pe 7 zile, ceruta de calendar, cache 30 min; zilele trecute din istoricul cron, 90 de zile), interventiile din jurnal, fazele de tratament ale saptamanii dedesubt. Zi = meteo, fazele de tratament, interventiile (specie, pom, nota, kg) + buton „Adaugă intervenție pe această zi” (inchide calendarul, deschide jurnalul cu data completata). Atingerea unei zile din Luna/Saptamana deschide ziua (inlocuieste `showDayJournal`, care adauga doar o lista sub luna); sagetile si glisarea stanga/dreapta merg pe unitatea vederii; Enter/Spatiu din tastatura. Date construite local (nu `toISOString` = UTC), luna +1 de la 31 ian → 28 feb, saptamana de luni. Reparat pe parcurs: decorarea meteo a lunii citea ziua din `textContent` (cu numarul de interventii lipit: „15”+„2” = 152) → `data-cal-day`; navigarea pe luni pierdea decorarea meteo; butoanele sagetilor 36 → 44 px; „Azi” fara script inline. Meteo orar: nu exista in aplicatie (doar zilnic) → nu e in vederea Zi. Verificat in Chrome headless 360 px: 0 depasire orizontala in toate 3 vederile, randuri 61–109 px, vederea persista dupa reincarcare, offline fara meteo si fara erori, nota cu `<img onerror>` afisata ca text, contextul AI al modulului vede ziua afisata, 0 erori pagina. Teste 424 → 445 (`tests/calendar-view.test.js`, inclusiv saptamanile cu schimbarea orei rulate in Europe/Bucharest). Productie verificata cu acelasi scenariu (Chrome headless 360 px pe livada-mea-psi.vercel.app, build minificat): identic, 0 erori; Saptamana 7/7 zile cu meteo (3 din istoric + 4 din prognoza), zi trecuta „(înregistrat)” din istoricul real | `13b8f2d`, merge `a15d499`, fix `c193888` (atingerea zilei nu mai salveaza vederea; prognoza 7 zile) |
| 2026-12-03 | **AU-3-5** Zmeur Galben: reverificat care text e corect. A–G erau identice in tab si in `content/Zmeur_Galben_Remontant.md` (93% din cuvinte comune in ordine; diferentele = separatorii tabelelor si punctuatie — cifra „~22% / 102 paragrafe” din ROADMAP era un artefact al randurilor rupte). Doar H diferea: tab-ul avea H-ul generic din 2026-04-05, MD-ul pe cel specific din 2026-04-07 (H1–H5: diferente fata de zmeurul rosu, testul de coacere, tunderea in primii 2 ani, pozitionare, vanzare). Sursa = MD; regulile din H-ul tab-ului au intrat ca H6 (lista, nu tabel, pentru 360 px), fara afirmatia neverificata „Drosophila e mai periculoasa la galben”. Contradictii reparate in MD: pret 30-50 → 25-40 lei/kg (ca in A si L), pH 7.0-7.5 vs 7.0-7.8, „tratamente aproape deloc” vs D. suzukii MEDIU-RIDICAT, anii din H3 (ani 1/2 in loc de „urmeaza 2026”), resturile „arde-le” → „scoate-le din livada (arderea doar unde primaria permite)”. `zmeur-galben` in `AH_GENERATE` (12 specii generate). **Calendar implicit pe Saptamana** (aprobat de Roland „daca e mai util”): fara preferinta salvata se deschide Saptamana; alegerea din comutator ramane. Productie verificata (Chrome headless 360 px): A–H + H6, 0 depasire, calendar nou → week, dupa „Luna” + reincarcare → month | `7aaca2c`, merge `67fbada` |
| 2026-12-03 | **AU-4-2** orele Open-Meteo (cu `timezone=Europe/Bucharest` = ore LOCALE fara fus) erau citite ca UTC de `new Date()` pe Vercel → orele trecute (2–3 h) tratate ca viitoare la inghet, grindina, vant, multi-model, fereastra de stropit; luna/ziua sezonului tot UTC (29 nov 22:30 UTC = 30 nov in Romania). Acum `bucharestNow()` (Intl, `hourCycle: h23`) + comparatie de siruri locale. **AU-4-3** `frostSeason()`: pragul, `speciesHint` si `shortTarget` (push) din aceeasi ramura — in productie pe 3 dec banda „tranzitie (prag 0.8°C)” trimitea „protejeaza piersic/cais” desi mesajul complet spunea rodiu/kaki; tranzitia de primavara (15 feb–15 mar) vizeaza acum migdal/cais/piersic, vara are eticheta „vara”. **AU-4-4** era deja reparat (prag 150 min, 2026-12-02) → inchis. Teste cu `Date` falsificat (00:30 local: ora 00:00 nu mai declanseaza alerta) | `56e4243`, merge `b3d7324` |
| 2026-12-03 | **AU-8-3** push: marcajul de 24 h se rezerva atomic (`SET NX`) si se sterge daca alerta n-a ajuns la nimeni (0 abonati / toate trimiterile esuate) — inainte un esec bloca alerta 24 h. **AU-8-4** dezabonare reala: „Dezactiveaza notificari” anunta serverul (dupa endpoint) si anuleaza abonamentul; reabonarea cu chei noi inlocuieste varianta veche; `pushsubscriptionchange` in `sw.js`. **AU-7-1** `sw.js` pune `/`, `/app.js` si DOMPurify (cerut CORS → SRI valid) in cache la instalare, fiecare ne-fatal; fallback-ul cu pagina principala doar la navigare (offline, scripturile lipsa primeau HTML → „Unexpected token '<'”). Verificat cu SW activ, local si in productie: prima vizita → offline → aplicatia porneste cu DOMPurify; local si dupa o actualizare (BUILD_DATE nou). **AU-5-4** Plant.id: contor de credite TOTALE (`ai-quota:plant_id:total`, fara expirare, pornit de la 29/50, doar apelurile reusite); diagnosticul sare Plant.id cand s-au terminat. Productie: `/api/ai-status` → plant_id 29/50 | `a68fa3a`, merge `27fa96a` |
| 2026-12-03 | **AU-10-3** minificatorul nu mai atinge scripturile inline (pasul JS stergea `//` pana la capat de rand → rupea URL-urile). **AU-11-3** CI: `actions/checkout@v7` + `setup-node@v7` (v4 rulau pe Node 20 depreciat — adnotarea a disparut), Node 24, `node --check` pe `app.js`, `sw.js`, `api/*.js`, `scripts/*.js`; artefactul minificat e deja testat in `tests/minify.test.js`. **AU-3-4** Afin: trei doze contradictorii de acid citric (1-2 ml/10 L, 1-2 g/10 L, 0,5 g/L) → una singura (start 3 g/10 L, ajustat dupa pH, de regula 5-7 g/10 L — Penn State Extension) + necesarul de apa pe varsta tufei in sectiunea I (Auburn ANR-0663, MSU Extension), marcate [PROBABIL]. Teste 445 → 469 | `a0a501d`, merge `1d4e865` |
| 2026-12-03 | **V3-E8** copii automate zilnice in IndexedDB (`livada-backup`): aceleasi chei ca backup-ul manual, ultimele 7 zile, la pornire si cand aplicatia trece in fundal (max o data la 10 min); Setari rapide → „Copii automate” (Descarca / Restaureaza); orice restaurare pune intai starea curenta in slotul „Inainte de ultima restaurare” (cel mult 3 s); deschiderea listei nu suprascrie copia de azi. **V3-N12** predictor de irigare in fereastra Meteo: ET0 Open-Meteo (`past_days=7&forecast_days=7`) × Kc lunar (apr 0,55 … iul 0,9 … oct 0,65; in intervalul FAO-56 Tabelul 12 pentru livezi fara iarba intre randuri — cires/mar/par 0,45-0,60 / 0,95 / 0,70-0,75, cais/piersic 0,45-0,55 / 0,90 / 0,65, citit 2026-12-03) − ploaia utila (80% din zilele ≥ 2 mm) → nimic / moderat / necesar + litri pe pom tanar/matur; noiembrie–martie = repaus. **V3-N13** „Alertele mele”: minima sub / maxima peste / ploaie / vant, verificate pe prognoza de 3 zile la deschidere, in Azi + notificare locala. Verificat local si in productie (Chrome headless 360 px, 0 erori) | merge `47cb4e6`, fix `143ba76` |
| 2026-12-03 | **V4-I4** diagnosticul foto din fereastra speciei se salveaza automat (data, pom, model, rezumat ≤ 280 caractere, fara poze; max 100) — lista „Diagnostice anterioare” sub diagnostic, in contextul 💬 AI. **V4-E5** galeria: filtre an / pom (din pathname) / „doar zilele cu diagnostic” + contor. Verificat local cu API simulat (text din diagnostic cu `<img onerror>` afisat ca text, etichete de pom escapate) | merge `77358af` |
| 2026-12-03 | **V3-E7** stergerile din jurnal raman sterse intre telefoane: tombstone pe server (HASH `livada:journal:deleted`, HSET atomic, max 2000), POST ignora in tacere id-urile sterse (un telefon cu app.js vechi nu le mai readuce), `GET ?deleted=1` → `{entries, deleted}` (GET simplu neschimbat); client: coada de stergeri offline + curatarea locala a celor sterse pe alt telefon. **Chei jurnal pe mediu** (ca Marcajele, ADR 023): preview/development → `livada:journal:preview…`. Verificat pe preview (share link Vercel) cu doua contexte: A sterge → B vechi retrimite (200, nu revine) → B nou o scoate local; 3 stergeri simultane → 3 tombstone-uri. Prima varianta (JSON citit-modificat-scris) a pierdut un tombstone in productie la stergeri consecutive → `7bb28e4` HASH. **Incident:** scripturile de verificare din sesiune au scris 3 intrari de test (id 1–3) in jurnalul de productie (prin sincronizarea automata); sterse + tombstone (productie: `{"entries":[],"deleted":[1,2,3]}`); cheia orfana `livada:journal:tombstones` (JSON, 2 id-uri de test) ramane nefolosita | merge `ed6c916`, `7bb28e4` |
| 2026-12-03 | **AU-11-2** teste pe ramurile meteo-cron (nopti consecutive, consens multi-model la inghet/vant/canicula, seceta, fereastra de stropit din orele viitoare, divergenta Yr.no, eroare → 500 + last-run): acoperire linii 76% → 98,6%, ramuri 59% → 80%; `_auth.js` era deja 93,9% linii. **AU-10-2** `app.js` minificat cu esbuild in build-ul Vercel (`scripts/minify-js.js`, fara bundling → numele globale din onclick raman): 445 → 273 KB, transfer ~86 KB; verificat pe o copie locala, pe preview si in productie (fumigatie 14 module / 24 tab-uri / 43 onclick, calendar, Zmeur Galben, istoric diagnostice, galerie, offline cu SW — 0 erori). **Verificat in productie dupa cron-ul de 16:00 UTC:** push-ul spune „protejeaza rodiu/kaki” in banda de tranzitie (inainte „piersic/cais”), ora inghetului viitoare. Teste 469 → 517 | `133a5bf`, merge `fa2908c` |
| 2026-12-03 | **Restaurarea castiga in fata stergerilor** (V3-E7 × V3-E8): o intrare stearsa din greseala si restaurata din „Copii automate” era stearsa din nou la sincronizare de tombstone; acum restaurarea scoate id-urile din coada de stergeri si le trimite cu `POST /api/journal?restore=1` (serverul face HDEL pe tombstone). **Copia zilei = prima stare a zilei**, starea recenta in slotul „Ultima salvare” (inainte, copia de azi se suprascria si o greseala din aceeasi zi nu mai era recuperabila). Verificat pe preview cap-coada: adauga → sincronizeaza → sterge din aplicatie → salvare automata dupa greseala → restaureaza „Azi, prima copie” → intrarea revine local si pe server, fara tombstone. Zmeur Galben H6: marcajul D. suzukii → [PROBABIL]. Teste 518 | merge `e667305` |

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

## P0 reparate (2026-12-02, din `docs/audit/AUDIT_UPGRADE_2026-12.md`)

| ID | Problema | Reparatie | Dovada |
|---|---|---|---|
| AU-8-1 | `push-broadcast` facea `JSON.parse` pe membrii pe care `@upstash/redis` ii deserializeaza deja → lista goala → push-ul nu ajungea la nimeni | accepta obiect sau string; `srem` cu string-ul JSON stocat; index corect la curatarea abonarilor moarte | `api/push-broadcast.js`; 3 teste noi cu membri-obiect (comportamentul real, verificat cu biblioteca: `typeof member: object`) |
| AU-8-2 | `new Notification()` arunca TypeError pe Chrome Android → nicio notificare locala; marcata „trimisa” inainte de incercare | `showLocalNotification()` = `ServiceWorkerRegistration.showNotification` (rezerva: constructorul, fara dublura dupa timeout); marcaj 24 h doar dupa afisare reusita; notificarea de inghet din „Azi” trece prin acelasi helper (deduplicata — inainte se repeta la fiecare deschidere) | `public/app.js`; Playwright: constructor fortat sa arunce → notificare afisata prin SW (`getNotifications` = 1), marcaj scris |
| AU-6-1 | serverul pastra doar `id,date,type,note,timestamp` → la sincronizare se pierdeau `cost`, `treeId`, `kg`, `species` | `normalizeazaIntrare()` pastreaza campurile (validate); clientul, la imbinare, pastreaza campurile locale lipsa din varianta serverului | `api/journal.js`, `public/app.js` `syncJournal`; teste noi |
| AU-6-2 | citire Redis esuata → tratata ca `[]` → scriere care suprascria jurnalul (POST si DELETE); GET intorcea `[]` | citire stricta: eroare/format neasteptat → 503, FARA scriere; copie `livada:journal:bak:<zi>` (`nx`, 7 zile) inainte de prima scriere a zilei; DELETE pe id inexistent nu mai scrie | `api/journal.js`; teste noi (POST/DELETE cu timeout → 0 apeluri `set`) |
| AU-9-1 | `type`/`note` din jurnal ajungeau in `innerHTML` fara escape (lista, statistici, planificator) → XSS stocat prin API | server: lista alba de tipuri (necunoscut → „altele”); client: `escapeHtml` in cele 3 locuri | `api/journal.js` `TIPURI_JURNAL`; `public/app.js`; Playwright: intrare cu `<img onerror>` → 0 elemente `img`, text afisat escapat |

Nota: la urmatoarea scriere, intrarile vechi de pe server cu tipuri necunoscute devin „altele” (tipurile aplicatiei raman neschimbate, inclusiv cele vechi `fitosanitar`, `stropire`, `recolta`).

---

## Restructurare 2026-12 — jurnalul de executie (copiat integral din `restructurare.md`)

> Planul complet (`restructurare.md`) ramane in istoricul git (ultimul commit care il contine: inainte de stergerea din 2026-12-02). Decizii: ADR 023.

### Jurnal

| Data/ora | Faza | Ce s-a facut | Dovada (comanda + output scurtat) | Commit |
|----------|------|--------------|-----------------------------------|--------|
| 2026-12-02 12:07 | 0 | Pregatire + baseline. Tag `pre-restructurare-2026-12` (→ `a902396`) pus si impins; branch `chore/restructurare-2026-12` creat; plan comis. Tabelul 5 re-masurat: toate caile exista, nicio cale noua. Abateri: `tests/` are 23 fisiere urmarite (22 teste + `helpers/ai.js`), nu 24 cum scrie 5.1 (eroare de numarare in plan, nu fisier lipsa); `.claude-outputs/doctor/*/remediation.sh` (2) intra la „restul .claude-outputs”. Scanare tipare de secrete (doar nume fisiere, fara afisare) pe `.claude-outputs` (fara `vercel_envs.json`), `CheckPoint`, `.playwright-mcp`, `Livada_Mea_Dashboard.html` = 0 potriviri. Model Marcaje ITP citit (mockup 109 + lib 335 + componenta 595 + teste 299 linii), zero scrieri acolo. | `git status` = doar `restructurare.md` untracked, `HEAD == origin/main == a902396` · `npx vitest run` → **Test Files 22 passed (22), Tests 264 passed (264)** = BASELINE · `node --check public/app.js` → OK · `du -sh .` = 71M · candidati zip: 95 fisiere pe disc (Gemini 47, .claude-outputs 34, .playwright-mcp 10, CheckPoint 2, Poze_Pomi 2) + 5 fisiere radacina · grep secrete → exit 1 (0 rezultate) | `990cdc2` (plan) |
| 2026-12-02 12:20 | 0 | STOP 1: Roland a confirmat „da” (varianta recomandata: zip cu A + originalele rapoartelor mutate = 99 fisiere). | — | — |
| 2026-12-02 12:25 | 1a | Zip creat `C:\Proiecte\_Arhiva\Livada_2026-12-02.zip`. **Abateri aprobate/notate:** (1) .NET `System.IO.Compression.ZipFile` in loc de `Compress-Archive` — pastreaza caile relative (`.claude-outputs/...`), necesar pentru subsetul din `.claude-outputs`; (2) 99 fisiere in loc de 93: plus cele 6 originale mutate in 1b (plasa de siguranta, aprobata la STOP 1). `vercel_envs.json` si `.env*` excluse. | script `scratchpad/make_zip.ps1` → `DISK_FILES=99 ZIP_ENTRIES=99 FORBIDDEN_IN_ZIP=0 ZIP_BYTES=2039524` (1,95 MB) · `python zipfile.testzip()` → `None` (CRC OK) · pe foldere: Gemini_Documentatie 47, .claude-outputs 33, .playwright-mcp 10, Poze_Pomi 2, CheckPoint 2, 5 fisiere radacina | — (local) |
| 2026-12-02 12:28 | 1b | `docs/audit/CSP_MIGRATION_PLAN.md` (copie), `docs/audit/PERF_2026-04-10.md` (2 rapoarte concatenate), `docs/audit/FORTIFY_2026-06-24.md` (3 rapoarte concatenate), continut integral, cu antet de provenienta. | verificare Python „sursa ⊂ destinatie” → 6/6 `CONTINUT_INTEGRAL` | `a5a2aca` |
| 2026-12-02 12:30 | 1c | Sterse local: Gemini_Documentatie/, Poze_Pomi/, CheckPoint/, .playwright-mcp/, 3 PNG, Livada_Mea_Dashboard.html, livada-backup-2026-04-07.json, tot continutul `.claude-outputs/` (inclusiv `vercel_envs.json`, nedeschis, NU in zip); rmdir 99_Blueprints/, logs/. | `ls -A .claude-outputs` → gol · `git status --ignored` → raman doar `.claude/ .env .env.local .vercel/` (+node_modules) · `du -sh` fara node_modules/.git = 4,6M | — (local) |
| 2026-12-02 12:36 | 1d | Extragere `99_Plan_vs_Audit/` (inainte de STOP 2): `docs/ROADMAP.md` (35 itemi deschisi: P0 0 · P1 1 · P2 13 · P3 21, fiecare cu ID original + dovada grep), `docs/decisions/` (22 ADR + README index), `docs/CHANGELOG.md` (sectiunea „Reconciliere planuri vechi” = itemii livrati, cu `fisier:linie`). Inventar: titluri `#`/ID-uri din V3/V4 (36+14), V1 (lista „Items ramase”), V2 (matrice + excluse), PLAN_v3 (`- [ ]`), RAPORT (cat. C/D), fisierele mici citite integral. Inclus si `content/Plan_Cercetare_Specii.md` (CONT-1..3). | grep cai inghetate dupa `99_Plan_vs_Audit` (`tests .github scripts api public package.json vercel.json`) = 0 rezultate · grep-uri de status: vezi coloana „Dovada” din ROADMAP/CHANGELOG · specii A–Y prezente in toate 20 (grep titluri) | `245a10d` |
| 2026-12-02 12:48 | 1d | STOP 2: Roland „da” + cerere ADR 023 pentru D1–D10. ADR 023 creat; `git rm -r 99_Plan_vs_Audit` (18 fisiere, -11 983 linii). | `ls 99_Plan_vs_Audit` → „No such file or directory” · `git show --stat` → 20 files changed, 39 insertions(+), 11983 deletions(-) | `cdc55e3` |
| 2026-12-02 12:51 | 1e | `content/`: verificare prin titluri + cifre/nume normalizate (fara diacritice) in fisierul final SI in tab-ul aplicatiei. **PASTRATE (nu s-a putut dovedi → lista pentru Roland):** `Cercetare_Cais_ClaudeCode.md` (cifre 23%, nume 38% regasite; lipsesc soiurile Carmela, Viorica, Amiral, Auras, Tudor, Mamaia, Ovidius si daunatorii Xanthomonas, Podosphaera, Tranzschelia, Blumeriella, Quadraspidiotus, Grapholita, Anarsia, portaltoii Myrobalan/Saint Julien, Atonik, Codifrost), `Cercetare_Cais_ClaudeResearch.md` (lipsesc Timpurii de Arad, Comandor, Hargrand, Neptun, Pannonia, Kyoto), `Rodiu_Research.md` (in engleza; ideile principale regasite: tufa, 3–5 tulpini, drajoni, vaza deschisa; lipsesc soiurile Nikitski/Afganski), `Rodiu_Ghid_Tundere.md` (lipsesc doza „zeama bordeleza 3%”, „lemn de 2–3 ani”, acoperirea cu pamant). **PASTRAT (viu):** `Plan_Complet_Livada.md` = sursa tab-ului `plan-livada` (Partile I–III identice ca structura: 9/28 titluri literal, tabelul de tratamente identic). **STERS:** `Plan_Cercetare_Specii.md` (extras in ROADMAP CONT-1..3, nota in ADR 017). | script `scratchpad/verify_drafts.py` (grep normalizat pe `content/Cais.md` + `index.html:6300-7656`, `content/Rodiu.md` + `index.html:17443-19033`, tab `plan-livada` `index.html:2406-2860`) | `00d8503` |
| 2026-12-02 12:51 | 1f | `git mv tools/md_to_html.py scripts/md_to_html.py`; iesirea scriptului mutata din `tools/html_output` in `scripts/html_output` (cale relativa, altfel ar recrea `tools/`); 10 scripturi one-off sterse; folderul `tools/` nu mai exista. | grep `tools/|implement_|patch_n|refine_iz|md_to_html` in `package.json .github scripts api public tests vercel.json` = 0 · `python -m py_compile scripts/md_to_html.py` → OK | `00d8503` |
| 2026-12-02 12:51 | 1g | `.gitignore`: scoase `Livada_Mea_Dashboard.html`, `tools/html_output/` (→ `scripts/html_output/`), `CheckPoint/`, `.ruff_cache/`, `content/Gemini_Research/*`. Pastrate: `.env*`, `*.env`, `livada-backup-*.json`, `api/API_KEYS.md`, `Gemini_Documentatie/`, `.claude-outputs/`, `.playwright-mcp/`, imagini + exceptiile iconitelor. | `git status --ignored` → doar `.claude/ .env .env.local .vercel/` | `00d8503` |
| 2026-12-02 12:51 | 1 ✔ | Verificare Faza 1. | `npx vitest run` → **22 files, 264/264 PASS** (= baseline) · `node --check public/app.js` OK · `git diff --stat pre-restructurare-2026-12 -- api public tests package.json package-lock.json vercel.json .github` = GOL · `scripts/` = 1 adaugare (`md_to_html.py`, 222 linii) · `git status` curat | — |
| 2026-12-02 12:52 | — | **Instructiune Roland:** „vreau sa faci toate fazele secvential si autonom fara interventia mea; la final imi raportezi executia”. Efect: STOP-urile ramase (2b, poarta de merge, 3, productie) se decid autonom, cu valorile RECOMANDATE din plan; portile automate raman (test rosu / preview cazut / diff pe cai inghetate → oprire si raport). Ciornele din `content/` care nu s-au putut dovedi raman PASTRATE (varianta nedistructiva). | mesajul lui Roland | — |
| 2026-12-02 12:55 | 2 | `CLAUDE.md` 26 291 → 8 734 octeti (sectiuni pastrate: Proiect, Arhitectura, Structura noua, Reguli, Conventii, Deploy, Autorizari, Specii + A–Z compact, API, env active, Dependente, Localizare, Start sesiune). `docs/CHANGELOG.md`: cronologie pe date cu commit-uri (hash-uri verificate cu `git log`) + arhiva LITERALA a vechiului `CLAUDE.md`. `README.md` rescris dupa `api/_ai.js` `MODELS` (fara Llama/Cerebras/GitHub Models). Pointeri: 0 in `CLAUDE.md`/`README.md`/`ISSUES.md`/`tests`/`.github`/`scripts`; in `docs/` raman doar referinte de provenienta (adnotate: istoric git la tag). Memorie corectata: `reference_gemini_workflow.md` (rescris), `project_livada.md` (20 specii, structura noua), +8 fisiere cu cai `99_Plan_vs_Audit`/`.claude-outputs` adnotate, `user_roland.md` 17→20 specii. `MEMORY.md`: era deja compactat in sesiunea de planificare (backup `MEMORY.md.bak-2026-12-02` existent, 0 randuri > 150 car., 0 link-uri rupte, 0 fisiere neindexate) → doar 1 rand corectat. | verificare linie-cu-linie: 218/218 randuri ne-goale din vechiul `CLAUDE.md` gasite literal in `CLAUDE.md`+`CHANGELOG.md` (0 lipsa) · `npx vitest run` → 22 files, 264/264 · diff cai inghetate = GOL | `de9e145` |
| 2026-12-02 13:13 | 3 | `docs/audit/AUDIT_UPGRADE_2026-12.md`: 12 categorii (1–2 analizate direct; 3–12 de 3 agenti de audit in paralel, constatarile P0 reverificate punctual: `push-broadcast.js:127-136`, `journal.js:55-61`, `meteo-cron.js:61`). 43 de itemi noi in ROADMAP (5 P0, 12 P1, 17 P2, 9 P3) + top 10. Corecturi de documentatie rezultate: CHANGELOG (I–Z doar in `content/`, nu in aplicatie; T3 `content-visibility` ineficient; T4 push defect), README, CLAUDE.md, ADR 017. **Incident (ISSUES #14):** un agent a scris o intrare de proba in jurnalul de PRODUCTIE (test fara mock Redis) → sters de Claude Code. | `DELETE /api/journal {"id":1}` → `{"ok":true,"count":0}`; `GET /api/journal` → `[]` · `npx vitest run --exclude tests/marcaje.test.js` → 22 files, 264/264 · **Acceptare Fazele 0–3:** `git diff --stat pre-restructurare-2026-12..HEAD -- api public tests package.json package-lock.json vercel.json .github` = GOL; `scripts/` = 1 adaugare (`md_to_html.py`) | `5703fa2` |
| 2026-12-02 13:15 | poarta | **Poarta optionala de merge — decis AUTONOM: DA (varianta recomandata in plan)**: curatenia + documentatia + auditul intra in `main` acum (`--no-ff`), separat de meniu si Marcaje, care continua pe `feat/meniu-marcaje` din `main`. | vezi randul urmator (merge + smoke productie) | — |
| 2026-12-02 13:15 | 2b | **STOP 2b — decis AUTONOM:** macheta `docs/mockups/meniu-si-marcaje.md`; toate valorile [DE CONFIRMAT] luate cu varianta recomandata (📍 stanga-jos; titlul sectiunii in antet in locul „— Ghid Complet”; Setări = Mod marcaje, Temă, Text mărit, Notificări, Caută, Info; bara de jos neschimbata; limita 500; „Golește tot” = toate dispozitivele, confirmare in 2 pasi, tombstone recuperabil; `marcaje-livada-AAAA-LL-ZZ.json`; autor = nume scurt cerut la prima pornire; oricine poate sterge — D10). | macheta se comite pe `feat/meniu-marcaje` | — |
| 2026-12-02 13:17 | poarta | Merge `chore/restructurare-2026-12` → `main` (`--no-ff`) + push; smoke productie dupa auto-deploy. Branch nou `feat/meniu-marcaje` din `main`. | `git diff --stat pre-restructurare-2026-12..HEAD -- api public tests package*.json vercel.json .github` = GOL (cod neschimbat) · prod: `DEPLOY_DATE "2026-12-02" DEPLOY_TIME "13:14"`, pagina 200, `/api/ping` `stale:false`, `/api/ai-status` 200 | `1017a01` |
| 2026-12-02 13:45 | 4 | **Meniu ☰ + grila.** Inventar: 24 sectiuni + 14 module reale (12 `modal-*` in HTML, `modal-checklist` creat din JS, Export PDF). Refactor: `activateTab(id)` unic (inlocuieste handler-ul de click pe `.tab`, cautarea, sugestiile, scurtaturile `a`/`k`, listener-ul „click pe Azi” → mutat in `activateTab`); sursa unica `NAV_SECTIONS`/`NAV_MODULES`; eveniment `livada:tabchange`. Bara de 24 de tab-uri scoasa din DOM. Antet: ☰ (44×44, `aria-expanded/controls`), titlul sectiunii (pe ≤ 480 px titlul = sectiunea; ☾ si ⓘ mutate in ☰ → Setări — masurat: altfel titlul se taia). Meniu: `role=dialog`, focus trap, Esc, Inapoi Android (`pushState`/`popstate`), filtru fara diacritice, grila 3 coloane la 360 px, carduri ≥ 72 px / 16 px, evidentiere sectiune activa + potriviri din cautare. iPhone: `viewport-fit=cover`, safe-area pe antet/meniu/bara de jos, `100dvh`, `prefers-reduced-motion`, input cautare 16 px. **Reparatii in trecere:** copia identica a 4 ferestre sterse (307 linii, ID-uri duplicate); Harta pomi + Comparator specii (inaccesibile inainte) au card in meniu; 2 reguli `calc(100%+4px)` rescrise fara `+`. | Playwright local (Chromium 360×800, server static): 24/24 sectiuni deschise din ☰ (titlu corect, continut > 50 car.), 13/13 module deschise din ☰ (+ Export = `exportPDF`), filtru „cires” → doar „Cireș”, Inapoi inchide meniul, Esc inchide, cautare „Rodiu” → sugestie → tab `rodiu`, „monilioza” → 17 carduri marcate, tasta `a` → `ai-general`, unelte specie injectate in `cais`; 0 erori JS (doar 404 la `/api/*`, inexistente local) · `npx vitest run` 22/264 · `node --check` OK · capturi `.playwright-mcp/f4-*.png` | `a486634` |
| 2026-12-02 13:58 | 5 | **Marcaje.** `api/marcaje.js` (Edge; Redis HASH camp=id; validare stricta; 100 KB → 413; > 500 → 422; DELETE = tombstone global; tombstone > 30 zile curatat; cheie `livada:marcaje` doar cand `VERCEL_ENV === "production"`, altfel `livada:marcaje:preview`; `_env` in raspuns DOAR in afara productiei). Frontend in `app.js` (`window.LivadaMarcaje`): comutator in ☰ → Setări, nume autor la prima pornire, buton 📍 stanga-jos cu safe-area, panou (Pin, Chenar, Descarcă, Golește tot in 2 pasi, lista pe ecran/alte ecrane cu „⚠ locul nu mai există”, stare sincronizare), plasare cu Pointer Events (`setPointerCapture`, `touch-action:none`, chenar < 16 px → pin), ancorare `selector` + `text_ancora` + zona relativa, redesenare la scroll/resize/rotire/schimbare de tab/fereastra (rAF + verificare la 700 ms doar cand e pornit), editare/stergere (tombstone), localStorage intai + POST cu debounce doar pentru modificari + GET/imbinare la pornire + coada la `online`, export `marcaje-livada-AAAA-LL-ZZ.json`. Note DOAR prin `textContent`. Ajustare la test: chenarul nu mai blocheaza atingerile (doar numarul e buton). | `tests/marcaje.test.js` 44/44 · suita 23 fisiere / **308/308** · Playwright local: oprit → 0 elemente; pornit → pin + chenar (drag 160×110) + editare + stergere + reincarcare (persista) + pin in fereastra Calculator (`modal:calculator`) + export JSON valid (`versiune 1`, 14 campuri, `nr 1..n`) + Golește tot (2 pasi) + oprire curata; XSS `<img onerror>` in nota → 0 elemente `img` · capturi `.playwright-mcp/f5-*.png` | `f7af445` |
| 2026-12-02 13:30 | 6 | `/nativ` instalare (mod cod, git): 15 fisiere create (`.claude/nativ.json`, `.claude/scripts/*` (5), `.claude/rules/00_nativ.md`, `.meta/{profile,resume,decisions}.yaml`, `.meta/schemas/*` (3), `RUNBOOK.md`, `.claude-outputs/README.md`), hook-uri SessionStart + Stop in `.claude/settings.local.json`, bloc `nativ` in `.gitignore`; `ISSUES.md` sarit (exista). Completat de Claude: `resume.yaml` (starea reala), `decisions.yaml` (index catre ADR 001–023 + memorie, pe teme), `RUNBOOK.md` (rollback Vercel, AI indisponibil, cron, Marcaje, revenire la tag). **Comenzi de proiect — decis AUTONOM (recomandarile din plan):** `.claude/commands/verifica-modele-ai.md`, `.claude/commands/proceseaza-marcaje.md` (locale, `.claude/` e ignorat de git). | `verifica.py` → **24/100 → 100/100** (85/85, „LIPSURI: niciuna”) · `nativ_hook.sh SessionStart` → exit 0, liniile OK/META/DEPENDINTE 5/5 · hook-urile intra in vigoare la sesiunea urmatoare | `40d01cf` |
| 2026-12-02 13:44 | 7 | **Verificare pe preview** (Vercel Authentication → link de partajare temporar prin Vercel MCP, expira 2026-12-03). Ruta `/api/marcaje` pe preview: `{"_env":"preview"}` → cheia `livada:marcaje:preview` (VERCEL_ENV expus pe Edge — conditia pozitiva confirmata). HTML servit dupa minificare: `viewport-fit=cover`, `padding-top:max(12px,env(safe-area-inset-top))`, `.nav-grid{…minmax(96px,1fr)…}`, `height:100dvh`, `.mk-place{`, `touch-action:none`, `max-width:calc(100vw - 24px)`, `prefers-reduced-motion:no-preference` = prezente; `class="tabs-wrapper"` si `calc(100%+4px)` = 0. **Android 360×800 (Chromium, touch, UA Android):** 24/24 sectiuni din ☰, 13/13 module din ☰ (+ Export = `exportPDF`), bara de jos 4/4 ferestre (+ Export), Inapoi inchide meniul, filtru „cires” → „Cireș”, cautare „Kaki” → sugestie → `kaki`. **Marcaje e2e:** comutator din ☰ + autor → pin (atingere) → chenar (tras cu degetul, CDP touch) → editare → sincronizat (`pending 0`) → server `[vreau/pin, intrebare/chenar]` → reincarcare (persista, 2 forme) → al doilea dispozitiv (390×844, UA iPhone) vede 2 marcaje → stergere chenar pe B → A vede tombstone dupa reincarcare → export JSON (`versiune 1`, 14 campuri) → Golește tot (2 pasi) → server 0 active. Landscape 844×390: grila 7 coloane, fara scroll orizontal. **0 erori JS, 0 cereri esuate** (in afara de `vercel.live` — bara de feedback Vercel blocata de CSP, doar pe preview — si `speed-insights` text/html, vezi AU-10-4). **3 defecte gasite si reparate pe parcurs:** (1) titlul sectiunii se taia la 360 px (`a486634`); (2) toast-urile acopereau butonul 📍 (`a7dad9a`); (3) dupa un chenar tras cu degetul, Chrome mobil nu mai genera click pe urmatoarele atingeri → `preventDefault` pe touch + scoaterea stratului dupa `touchend` (`f928ed4`). **iPhone real: [NEVERIFICAT automat — doar Chromium 390 px]**; WebKit indisponibil in Playwright MCP. PWA instalat (standalone): neverificat automat. CI GitHub: ruleaza doar pe `main`/PR (crearea PR refuzata de token-ul gh: „Resource not accessible by personal access token”) → ruleaza la merge. | `npx vitest run` → 23 fisiere / **308/308** · capturi: `C:\Proiecte\Livada\.playwright-mcp\f4-header-360.png`, `f4-meniu-360.png`, `f5-chenar-360.png`, `f5-panou-360.png`, `f7-android-meniu.png`, `f7-android-sectiune.png`, `f7-android-chenar.png`, `f7-android-panou.png`, `f7-iphone390-meniu.png`, `f7-iphone390-marcaje.png`, `f7-landscape-meniu.png` | preview `livada-rgfmbe4e5` (`f928ed4`) |
| 2026-12-02 13:45 | STOP 3 | **Decis AUTONOM (instructiunea lui Roland): productie DA** — toate verificarile automate verzi; testul pe iPhone real ramane de facut de Roland dupa livrare. | — | — |
| 2026-12-02 13:50 | 8 | Merge `feat/meniu-marcaje` → `main` (`--no-ff`) + push → auto-deploy productie. Smoke productie: pagina 200; `/api/ai-status` 200; `/api/marcaje` GET 200 `{"ok":true,"marcaje":[]}` (cheia de productie goala, fara `_env` → nicio data de test in productie); `/api/ping` 200 cu `stale:true` (ageMinutes 104 — pragul de 90 min fata de cron-ul la 2 h, defect preexistent AU-4-4, nu tine de restructurare); Playwright 360 px pe productie: fara bara de tab-uri, ☰ cu 44 de carduri, „Kaki” → `kaki` + titlu „🍊 Kaki”, „Hartă pomi” → `modal-treemap`, Marcaje oprite implicit, 0 erori JS. CI GitHub pe `main`: **success** (32 s). Documente: ISSUES jurnal, CHANGELOG (jurnalul copiat integral), CLAUDE.md, memorie (`project_restructurare_202612.md` + rand in `MEMORY.md`). Acest fisier sters dupa copierea jurnalului (decizie autonoma conform instructiunii lui Roland; recuperabil din git). | `git log` → `a08d6e6` · `gh run list` → `completed success … 46874107622` · captura `C:\Proiecte\Livada\.playwright-mcp\f8-prod-360.png` | `a08d6e6` |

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
