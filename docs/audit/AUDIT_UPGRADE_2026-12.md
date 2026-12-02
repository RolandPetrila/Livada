# AUDIT + UPGRADE 2026-12 — Livada Mea Dashboard

> **Data:** 2026-12-02 · **Tip:** doar citire (restructurare, Faza 3) · **Baza de comparatie:** `docs/ROADMAP.md`, `docs/audit/FORTIFY_2026-06-24.md`, `ISSUES.md`, ADR 001–023. Se raporteaza doar ce e NOU sau SCHIMBAT; restul apare ca „deja in ROADMAP: <ID>”.
> **Metoda:** categoriile 1–2 analizate direct (Claude Code); categoriile 3–12 de 3 agenti de audit in paralel, cu dovezi `fisier:linie` si comenzi rulate; constatarile P0/P1 au fost reverificate punctual. Informatiile volatile (modele, versiuni, CVE) au data 2026-12-02.
> **Legenda:** P0 = defect activ cu efect pe utilizatori/date · P1 = important · P2 = valoros · P3 = igiena. Efort S/M/L. Cost: toate propunerile sunt gratuite (ADR 002).

## ⚠ Incident in timpul auditului (rezolvat)

Un agent de audit a rulat un test temporar pe `api/journal.js` fara mock pentru Redis; env-ul local arata spre Redis-ul de PRODUCTIE (ADR 006) → s-a scris in jurnalul de productie o intrare de proba (`id 1, 2026-12-01, recoltare, "x"`, ora 10:57Z). **Remediere (Claude Code, 2026-12-02):** `DELETE /api/journal {"id":1}` → `{"ok":true,"count":0}`; `GET /api/journal` → `[]`. **[INCERT]** daca jurnalul de pe server continea intrari reale inainte (ruta POST imbina, deci daca citirea a reusit nu s-a pierdut nimic; nu se poate dovedi). Jurnalele locale de pe telefoane se resincronizeaza la urmatoarea deschidere. Daca pe un telefon apare intrarea „recoltare — x — 2026-12-01”, se sterge manual. Preventie: regula din `CLAUDE.md` („teste locale cu `UPSTASH_REDIS_REST_URL=` gol”) se aplica si subagentilor.

---

## 1. Navigatie si UI mobil (analiza directa)

| Element | Stare actuala (dovada) | Problema | Upgrade propus | P | Efort | Cost | Risc | Marcaj |
|---|---|---|---|---|---|---|---|---|
| Bara de 24 de tab-uri | `public/index.html:1719-1801` `<nav class="tabs-wrapper">`, scroll orizontal, 24 `.tab` + 6 `.tab-sep` | Pe 360 px se vad ~4 tab-uri; utilizatorul nu stie ce mai exista | Meniu ☰ + grila (D4) | — | — | — | — | in executie: Faza 4 [CERT] |
| Accesibilitatea tab-urilor | `.tab` sunt `<div>` cu `role="tab"` pus din JS (`app.js:37-44` vechi), fara navigare cu sagetile, `tablist` fara `aria-controls` | ARIA incomplet (tab fara tastatura) | Meniul nou: `<button>` reale, `aria-current`, `role="dialog"`, focus trap | — | — | — | — | in executie: Faza 4 [CERT] |
| Font mic | 377 de reguli `font-size: 0.xrem` in `index.html` (grep); `.tab` 0.8rem (12,8 px), `.bottom-btn` 0.7rem (11,2 px) `:437` | Sub 16 px (regula proiectului) pe multe etichete | Meniul nou foloseste 16 px; restul: trecere treptata la ≥ 14–16 px pe etichetele de actiune | P3 | M | 0 | Mic | [CERT] |
| iPhone: safe-area | 0 potriviri `safe-area-inset`, `viewport-fit` (grep); `apple-mobile-web-app-status-bar-style=black-translucent` `index.html:11-13` | In PWA instalat pe iOS antetul intra sub bara de stare / notch; bara de jos sub bara de gesturi | `viewport-fit=cover` + `env(safe-area-inset-*)` pe antet, meniu, bara de jos | — | — | — | — | in executie: Faza 4 [CERT] |
| iPhone: zoom la focus | `.search-panel input { font-size: 0.9rem }` `index.html:~170` | Safari face zoom automat la focus pe input < 16 px | `font-size: 16px` | — | — | — | — | in executie: Faza 4 [CERT] |
| `100dvh`, `prefers-reduced-motion`, `-webkit-tap-highlight-color` | 0 potriviri pentru fiecare (grep) | Animatii fara respectarea preferintei; highlight albastru la tap pe Android | Aplicate in meniul nou; restul aplicatiei P3 | P3 | S | 0 | Mic | [CERT] |
| CSS invalid din minificator | `index.html:199` `calc(var(--header-h)+52px)`, `:1199` si `:1258` `calc(100%+4px)` (sursa deja stricata din `751b7c2`, 2026-04-10); `CSS.supports('top','calc(100%+4px)') = false` (Playwright) | Tooltip-ul barelor meteo si lista de sugestii a cautarii sunt pozitionate gresit; regula tab-urilor e moarta | Regulile `:1199`/`:1258` rescrise fara `+` (Faza 4); minificatorul: vezi categoria 10 | — | — | — | — | partial in Faza 4 [CERT] |

## 2. Modulele (ferestrele) — inventar real (analiza directa)

Inventar: 12 ferestre in HTML (`id="modal-*"`: calculator, jurnal, calendar, meteo, gallery, diagnose, ask, planner, comparator, treemap, inspection, costs) + 1 creata din JS (`modal-checklist`, `app.js:5816`) + Export PDF (`exportPDF`, `app.js:1846`) = **14 module**.

| Element | Stare actuala (dovada) | Problema | Upgrade propus | P | Efort | Cost | Risc | Marcaj |
|---|---|---|---|---|---|---|---|---|
| Ferestre duplicate | `index.html:30623-30929` = copie IDENTICA (diff gol) a `:30209-30515`: `modal-planner`, `modal-comparator`, `modal-treemap`, `modal-inspection` apar de 2 ori | ID-uri duplicate (HTML invalid, ~12 KB inutili); `getElementById` ia doar prima copie | Stergerea copiei a doua | — | — | — | — | rezolvat in Faza 4 [CERT] |
| „Harta pomi” inaccesibila | `openTreeMapModal` (`app.js:7640`) nu are niciun apelant (grep) | Functia N7/N14 livrata nu poate fi deschisa din UI | Card in meniul ☰ | — | — | — | — | rezolvat in Faza 4 [CERT] |
| „Comparator specii” inaccesibil | `modal-comparator` exista, 0 apeluri `openModal("comparator")` (grep) | Idem | Card in meniul ☰ | — | — | — | — | rezolvat in Faza 4 [CERT] |
| `openModal("checklist")` | `app.js:5816-5854` creeaza `modal-checklist` dinamic, apoi il deschide | Nu e cod mort (indiciul din plan era fals pozitiv) | — | — | — | — | — | [CERT] |
| Module pe sectiuni ne-specii | `openDiagnoseModal`/`openAskModal`/`openGalleryModal` afiseaza `SPECIES[activeSpeciesId] \|\| activeSpeciesId` (`app.js:3185,3447,3763`) | Deschise din meniu pe „Azi” arata eticheta „azi” in loc de „Livada (general)” | Eticheta „Livada (general)” cand sectiunea nu e specie | P3 | S | 0 | Mic | [CERT] |
| Calculator (volum rezervor) | `getSavedTankVolume` `app.js:635` | V3-E1 livrat | — | — | — | — | — | deja in CHANGELOG |
| Calendar saptamanal | — | — | — | — | — | — | — | deja in ROADMAP: V4-E3 |
| Galerie filtre | — | — | — | — | — | — | — | deja in ROADMAP: V4-E5 |

## 3. Continut specii A–Z

| Element | Stare actuala (dovada) | Problema | Upgrade propus | P | Efort | Cost | Risc | Marcaj |
|---|---|---|---|---|---|---|---|---|
| **Sectiunile I–Y lipsesc din aplicatie** | Toate 20 `content/*.md` au A–Y (grep `^## [A-Y]\.`); toate 20 tab-urile au doar h2 A–H (script pe `index.html`). Textul I–Y ≈ 475 K caractere. Commit-ul I–Z (`b8f7bba`) a atins doar `content/`. | ~40% din cercetare (irigare, polenizare, recoltare, rentabilitate, fenologie Nadlac…) nu ajunge in aplicatie; documentatia anterioara (CHANGELOG/README) sugera altceva | Decizie Roland: (A) I–Y inline in `<details>` pliate (respecta ADR 001; +~600 KB brut / ~+150 KB br [PROBABIL]) sau (B) fragmente per specie incarcate la cerere + precache SW (cere amendarea ADR 001; legat de V3-T9) | P1 | L | 0 | Mediu | [CERT] |
| A–H desincronizat MD → tab | Raport text tab/MD-A–H ≈ 1,0 la 9 specii, doar 0,25–0,50 la Migdal, 4× Par, 2× Mar, Zmeur, Mur, Afin, Alun (ex. Migdal: 40 `###` in MD vs 20 `<h3>` in tab) | Tab-urile a 11 specii arata versiunea veche, scurta | Regenerare dupa repararea convertorului | P1 | M | 0 | Mediu | [CERT] |
| `scripts/md_to_html.py` | `:74` regex `^## ([A-G])\.`; `:204-211` doar 6 specii | H–Y nu sunt recunoscute ca sectiuni | Regex `[A-Y]` + toate 20 de specii + test pe iesire | P1 | S | 0 | Mic | [CERT] |
| Fenologie contradictorie (CONT-1 #5) | Tabelul comun „SIMULTAN” (19 fisiere) contrazice sectiunile M: `Visin.md:841` „Martie 15-31” vs `:817` „5-10 Aprilie”; `Cais.md:684` 20-25 Mar vs „Martie 1-15” | Date de inflorire contradictorii (calendar, risc inghet) | Un singur tabel derivat din M-urile per specie | P2 | M | 0 | Mic | deja in ROADMAP: CONT-1/CONT-3 (detaliu nou) [CERT] |
| CONT-1 #2–#4, #6, #7 | #2 `Afin.md:720-734` are cost/viabilitate, dar sectiunea I are 713 caractere si doza de acid citric se contrazice (`:729` 0,5 g/L vs `:637` 1–2 g/10 L); #3 sectiunea T NU e clonata (suprapunere medie 12%); #4 `Par_Clapp.md:731-740` corect; #6 `Zmeur_Galben_Remontant.md:1139` documentat; #7 preturi prezente (`Migdal.md:813`, `Rodiu.md:764`) | Raman deschise doar Afin I (norma de apa + doza) si #5 | Completare Afin I; #2 (partial), #3, #4, #6, #7 se inchid | P2 | S | 0 | Mic | [CERT] |
| Prospetime / surse | Preturi etichetate „2024-2025”; „Ultima actualizare” doar in 4 fisiere; **0 URL-uri** in cele 20 de specii, desi Kaki are 45 de [CERT] | [CERT] fara sursa verificabila; preturi vechi | Camp „Sursa + data” la L/T/Y; reverificare preturi 2026 | P2 | M | 0 | Mic | [CERT] |
| Glosar | 114 termeni in MD si in tab (`.glosar-term`) | Afirmatia „80+” e adevarata | — | — | — | — | — | [CERT] |

## 4. Meteo si alerte

| Element | Stare actuala (dovada) | Problema | Upgrade propus | P | Efort | Cost | Risc | Marcaj |
|---|---|---|---|---|---|---|---|---|
| **GDD (NASA POWER) mort** | `meteo-cron.js:61` trimite `lat=`/`lon=` → NASA raspunde HTTP 422 („latitude: Field required”), eroare inghitita la `:67`; prod `/api/frost-alert`: `gdd = {cumulative: 0, lastDate: null}` | GDD sta la 0 tot anul 2026 (cu parametrii corecti ≈ 3633, 333 zile valide 1 ian–29 nov); codul cere doar ziua de ieri, iar NASA da `-999` pentru ultimele 2 zile → zilele ratate nu se recupereaza | `latitude`/`longitude` + o cerere pe intervalul `lastDate+1 … ieri` (verificat: o cerere intoarce tot anul) + test pe URL | P1 | S | 0 | Mic | [CERT] |
| Ore Open-Meteo citite ca UTC | Raspuns cu `utc_offset_seconds: 7200` si ore locale fara fus; `new Date(...)` la `:314,463,490,559,677` le ia ca UTC; luna/ziua (`:242`) tot UTC | Ore deja trecute tratate ca viitoare (alerta inghet, fereastra de stropit); ziua sezonului gresita la miezul noptii | `&timeformat=unixtime` sau comparatie pe siruri locale; luna/ziua prin `Intl` Europe/Bucharest | P2 | S | 0 | Mic | [CERT] |
| Mesaj scurt (push) contradictoriu | `:347` foloseste „rodiu/kaki” doar in iarna severa; live 2 dec: `shortMessage` „protejeaza piersic/cais”, mesajul complet „rodiu, kaki” | Notificare cu specii gresite in banda de tranzitie; iunie–august eticheta de tranzitie gresita | `shortMessage` derivat din `speciesHint` + ramura explicita de vara | P2 | S | 0 | Mic | [CERT] |
| Badge „Cron stale” fals | `ping.js:10` prag 90 min; cron-urile sunt la 120 min (±59) | Badge-ul va aparea fals in fiecare ciclu dupa minutul 90 | Prag ~180 min | P2 | S | 0 | Mic | [CERT] logica |
| Igiena meteo-cron | `droughtAlert` fara `date` (`:640-664`) → cheie `drought:undefined` (`:789`); `livada:meteo:divergenta` (`:836`) scrisa dar necitita (Yr.no cerut degeaba); ICON da `uv_index` null 120/120; „nopti consecutive” (`:383`) nu verifica consecutivitatea; timeout-uri insumate ~41 s > 25 s Edge [PROBABIL] | — | Cate un fix per punct | P3 | S | 0 | Mic | [CERT] 1–5 |

## 5. AI

| Element | Stare actuala (dovada) | Problema | Upgrade propus | P | Efort | Cost | Risc | Marcaj |
|---|---|---|---|---|---|---|---|---|
| **Gemini 2.5 Flash oprit** | `api/_ai.js:12` `geminiFlash: "gemini-2.5-flash"`. Pagina oficiala Google de deprecieri (citita 2026-12-02): „shutdown December 1, 2026 … requests automatically route to gemini-3.5-flash-lite”; apel de test: `modelVersion=gemini-3.5-flash-lite` | Diagnosticul nu mai are model primar Flash (3 din 5 pasi vision sunt de fapt Flash-Lite); eticheta „Gemini 2.5 Flash” din UI e falsa (`_ai.js:22`); cota 20/zi (`_quota.js:13`) invechita; `thinkingBudget` se aplica doar pe `gemini-2.5*` (`_ai.js:47`) | Alegere model nou din lista curenta (`gemini-3.5-flash` / `3.6`/`3.7`/`3.8-flash`) dupa verificarea planului gratuit + cotelor in AI Studio [INCERT]; actualizare `MODELS`/`LABELS`/`QUOTA_LIMITS`; `runChain` sa inregistreze `modelVersion` (redirectari vizibile) | P1 | S–M | 0 (de confirmat) | Mediu | [CERT] |
| Pixtral (Mistral) | `/v1/models` (51 modele): niciun `pixtral`; cheia locala: 402 `billing_no_api_budget_configured` si pe `mistral-small-latest` | Pasul Pixtral din lantul foto e mort (esec rapid, 0,17 s) | Scos din lant sau plan gratuit reactivat + model vision listat | P2 | S | 0 | Mic | extinde ROADMAP OPS-1 [CERT local / INCERT prod] |
| Panou stare AI | Prod `/api/ai-status`: toate `health = null` (TTL 14 zile, `_quota.js:23`), toate `status = true` | Furnizorii morti apar verzi dupa 14 zile fara apeluri (ISSUES #8 revine) | Ping saptamanal de 1 token pe furnizorii text (din cron), scris in `ai-health` | P2 | M | 0 | Mic | [CERT] |
| Groq / Flash-Lite / xAI | Groq: ambele ID listate, chat 200 (0,41 s / 0,14 s); `gemini-3.5-flash-lite` chat 200; `grok-4.3` listat, cheie activa (chat netestat) | — | — | — | — | — | — | [CERT] Groq/Lite, [PROBABIL] xAI |
| Contabilitate cote | `geminiLite1`/`geminiLite2` pe acelasi furnizor `gemini_lite` (`_ai.js:339-340`); Plant.id contorizat zilnic (`_quota.js:20,46,83`) desi limita e totala → prod 0/50 cu 21 ramase | Avertizarea Plant.id nu se declanseaza niciodata | Furnizor separat `gemini_lite2`; cheie Plant.id fara data, initializata la 29 folosite | P2 | S | 0 | Mic | extinde ROADMAP OPS-3 [CERT] |

## 6. Date si integrare

| Element | Stare actuala (dovada) | Problema | Upgrade propus | P | Efort | Cost | Risc | Marcaj |
|---|---|---|---|---|---|---|---|---|
| **Sincronizarea jurnalului pierde campuri** | Serverul pastreaza doar `id,date,type,note,timestamp` (`api/journal.js:55-61`); clientul suprascrie localul cu varianta serverului (`app.js:4453-4462`); `treeId`, `cost`, `species`, `kg` create la `app.js:911-923` | Dupa prima sincronizare se pierd local costul (I1), pomul (I3) si recolta (kg/specie) → statistici si costuri gresite | Serverul accepta `treeId` (≤ 40), `cost`, `kg` (numere), `species` (≤ 40) + test de regresie | **P0** | S | 0 | Mic | [CERT] |
| **Jurnal suprascris la timeout Redis** | `kv.get(...).catch(() => null) \|\| []` urmat de `set` (`journal.js:47-48, 93-96`) | Un timeout la citire goleste/suprascrie jurnalul de pe server | Citire esuata → 503 fara scriere + copie zilnica `livada:journal:bak:<data>` cu expirare 7 zile | **P0** | S | 0 | Mic | [CERT] |
| Prag de marime la sincronizare | Fiecare POST trimite tot jurnalul (`app.js:4433-4437`); limita 100 KB (`journal.js:33`) | Peste ~324 intrari cu note de 200 car. (307 B/intrare, masurat) sincronizarea se opreste definitiv (413) | Trimitere doar a intrarilor modificate dupa `livada-last-sync` | P1 | M | 0 | Mic | [CERT] limita / [PROBABIL] prag |
| Restaurare backup incompleta | Backup: toate cheile `livada-*` (`app.js:5723`); restaurare: lista fixa de 6 chei (`:5779-5786`) | Nu se restaureaza pomii (`livada-trees`, `livada-tree-map`), stocul, setarile; `livada:tank-volume` (prefix `livada:`) nici nu intra in backup | Lista unica de chei pentru backup si restaurare | P1 | S | 0 | Mic | [CERT] |
| Pomi, stoc, costuri doar locale | `livada-trees`, `livada-stoc-produse`, `livada-costs` doar in localStorage (`app.js:7740, 8312, 8740`) | Ce introduc parintii nu ajunge pe alt telefon | Sincronizare Redis pe modelul Marcajelor (HASH + tombstone, ADR 023) | P2 | M | 0 | Mediu | [CERT] |
| Export/import CSV | Coloane `Data,Tip,Nota,Specie,Kg` (`app.js:1208`, import `:8654`) | Se pierd `cost`/`treeId`; nota fara protectie la injectie de formule | Coloane Cost + Pom; prefix `'` pentru celule care incep cu `=+-@` | P3 | S | 0 | Mic | [CERT] |
| Tombstone / backup automat / schema | — | — | — | — | — | — | — | deja in ROADMAP: V3-E7, V3-E8, V3-T8 |

## 7. PWA si offline

| Element | Stare actuala (dovada) | Problema | Upgrade propus | P | Efort | Cost | Risc | Marcaj |
|---|---|---|---|---|---|---|---|---|
| Prima vizita nu pregateste offline | Precache la instalare: doar iconite + manifest (`sw.js:19-24`); HTML si `app.js` intra in cache abia la urmatoarea cerere (`:109-115`) | Daca dupa prima vizita telefonul e offline, aplicatia nu porneste | `/`, `/app.js` si DOMPurify in lista de precache | P2 | S | 0 | Mic | [PROBABIL] |
| iPhone safe-area | 0 `safe-area-inset` | Antet sub bara de stare in PWA iOS | — | — | — | — | — | rezolvat in Faza 4 [CERT] |
| Instructiuni instalare iOS | Exista (`app.js:2271-2283`) | iPadOS 13+ raporteaza „Macintosh” → nedetectat; bannerul nu retine inchiderea (`:1867`) | Detectie `maxTouchPoints > 1`; inchidere retinuta in localStorage | P3 | S | 0 | Mic | [CERT] |
| Manifest | `display: standalone`, iconite 192/512, `purpose: "any maskable"` (`manifest.json:21,27`) | „any maskable” poate taia logo-ul | Iconite separate pentru `maskable` | P3 | S | 0 | Mic | [PROBABIL] |
| Click pe notificare | `clients.openWindow` mereu (`sw.js:168`) | Deschide fereastra noua in loc sa o refoloseasca | `matchAll` + `focus()` intai | P3 | S | 0 | Mic | [CERT] |
| Actualizare versiune | `BUILD_DATE` prod `"20261027"`; `controllerchange` + verificare la 1 h (`app.js:2134-2156`); `/api/` doar retea (`sw.js:99-101`) | — | — | — | — | — | — | [CERT] OK |

## 8. Push si notificari

| Element | Stare actuala (dovada) | Problema | Upgrade propus | P | Efort | Cost | Risc | Marcaj |
|---|---|---|---|---|---|---|---|---|
| **Push-ul nu ajunge la nimeni** | `push-broadcast.js:127-136` face `JSON.parse(s)` pe rezultatul `smembers`; `@upstash/redis` 1.38.0 deserializeaza automat → obiect → parse esuat → `subs.length = 0` (simulat cu biblioteca reala); mock-ul din test intoarce string-uri (`tests/push-broadcast.test.js:76`) | Raspuns mereu `no_subscribers`: alertele de inghet nu trimit push. Contrazice „push real ACTIV” (care verificase doar variabilele de mediu) | `typeof s === "string" ? JSON.parse(s) : s` (si la `srem`) + test care trece prin deserializarea reala | **P0** | S | 0 | Mic | [CERT] mecanismul / [PROBABIL] ca exista abonati |
| **Fallback-ul de notificare pe Android** | `new Notification(...)` la `app.js:4770` si `:5571`; MDN (compat): pe Chrome Android constructorul arunca mereu TypeError; eroarea e inghitita (`:4779`) si notificarea e marcata „trimisa” inainte (`:4767-4768`) | Pe telefon nu apare nicio notificare nici prin fallback | `navigator.serviceWorker.ready.then(r => r.showNotification(...))` | **P0** | S | 0 | Mic | [CERT] |
| Deduplicare server | `wasSentToday` scrie cheia (`:20`) inainte de verificarea abonatilor (`:138`) | Un esec sau 0 abonati blocheaza alerta 24 h | Marcaj doar dupa `sent > 0`, cu `SET NX` | P2 | S | 0 | Mic | [CERT] |
| Dezabonare | „Dezactiveaza notificari” (`app.js:4821`) doar localStorage; 0 `unsubscribe`; fara `pushsubscriptionchange` in `sw.js` | Dupa reparare, serverul ar trimite si celor care au dezactivat | `sub.unsubscribe()` + DELETE la `/api/push-subscribe` + handler `pushsubscriptionchange` | P2 | S | 0 | Mic | [CERT] |
| iOS | Detectie corecta (`Notification`, `PushManager` `:6274`, `periodicSync` `:6378` sarit pe Safari); lipseste mesajul „instaleaza pe ecranul principal ca sa primesti alerte” | Utilizatorul iOS nu stie de ce nu primeste alerte | Text explicativ + detectie iPadOS | P3 | S | 0 | Mic | [PROBABIL] |
| Igiena SW | `sw.js:196` foloseste `a.type` (inexistent) → titlu „alerta”; tag diferit de push → duplicate; `hailAlert.severity` „usoara/puternica” vs `critical` asteptat | — | Aliniere campuri | P3 | S | 0 | Mic | [CERT] |

## 9. Securitate

| Element | Stare actuala (dovada) | Problema | Upgrade propus | P | Efort | Cost | Risc | Marcaj |
|---|---|---|---|---|---|---|---|---|
| **XSS stocat prin jurnal** | `checkOrigin` accepta cereri fara Origin (`_auth.js:26-27`, ADR 009); serverul doar scurteaza `type` (`journal.js:58`); `e.type` afisat fara escape (`app.js:1089`), `e.type`/`e.note` in `innerHTML` in `openWeeklyPlanner` (`app.js:6893-6905`); CSP `unsafe-inline` | Oricine poate trimite din curl `type:"<img src=x onerror=…>"` → cod executat pe telefoanele familiei dupa sincronizare | Fara parole (ADR 009/010): lista alba de tipuri pe server + `escapeHtml` la `:1089` si `:6893-6896` | **P0** | S | 0 | Mic | [CERT] calea; neexploatat |
| `escapeHtml` nu escapeaza ghilimelele | `textContent → innerHTML` (`app.js:2683-2687`) nu transforma `"`; folosit in atribute la `:1161-1162, 3225-3229, 8351-8354` | Iesire din atribut (date locale → risc mic) | `.replace(/"/g,"&quot;").replace(/'/g,"&#39;")` | P1 | S | 0 | Mic | [CERT] |
| Rate limit care nu se reseteaza | `INCR` + `EXPIRE 60` la fiecare cerere (`_auth.js:118-119`) → TTL prelungit continuu | La trafic continuu contorul ajunge la 429 si ramane blocat | `EXPIRE` doar la `count === 1` (sau `NX`) | P1 | S | 0 | Mic | [CERT] cod / [PROBABIL] efect |
| Microfon blocat de header | `Permissions-Policy: microphone=()` (`vercel.json`, din `1dac660`, 2026-03-27); dictarea vocala `app.js:7351`, `:8494` (N1) | Chrome refuza `SpeechRecognition` (`not-allowed`) → dictarea din jurnal probabil nu merge | `microphone=(self)` dupa un test de 1 minut pe telefon (schimbare in `vercel.json` → cere confirmare) | P1 | S | 0 | Mic | [PROBABIL] |
| **Dependinte vulnerabile** | `npm audit` 2026-12-02: 13 (6 in productie: `cross-spawn` critical, `undici` high, `zod` high), toate tranzitive prin `@vercel/blob@2.4.1`; fortify 2026-06-24 avea 0 | `undici` e folosit efectiv de `photos.js`; restul probabil neatins | `@vercel/blob` → 2.9.0 (in range) + `npm audit fix` + teste | P1 | S | 0 | Mic | [CERT] lista / [PROBABIL] impact |
| Abonari push nevalidate | `sadd` fara verificare de host sau plafon (`push-subscribe.js:33-52`) | Endpoint-uri arbitrare in lista | Host-uri permise (FCM, Mozilla, Apple, WNS) + plafon ≤ 20 | P3 | S | 0 | Mic | [CERT] |
| DOMPurify | `3.3.3` cu SRI (`index.html:30932-30934`); ultima pe npm `3.5.0` (`npm view`, 2026-12-02) | Advisory-uri pentru 3.3.3 neverificate | Verificare + actualizare versiune si SRI | P3 | S | 0 | Mic | [NEVERIFICAT] |
| GET-uri publice / CSP | `/api/journal`, `/api/user-activity` 200 fara Origin | Jurnalul e lizibil public | ADR 009 (de reevaluat daca jurnalul devine sensibil) | — | — | — | — | deja: FORTIFY / ADR 009; V3-T7 |

## 10. Performanta + build

| Element | Stare actuala (dovada) | Problema | Upgrade propus | P | Efort | Cost | Risc | Marcaj |
|---|---|---|---|---|---|---|---|---|
| **Minificatorul strica `calc()`** | `scripts/minify-html.js:27` elimina spatiile din jurul `+`; sursa contine deja forma stricata (3 reguli, din `751b7c2`); prod idem (curl) | Reguli CSS moarte in productie (vezi cat. 1); orice `calc(a + b)` nou va fi stricat | Scos `+` din clasa de caractere de la `:27` IN ACELASI commit cu repararea regulilor (doar una dintre reparatii lasa prod-ul stricat); test CI pe artefactul minificat | P1 | S | 0 | Mic | [CERT] |
| Pasul JS al minificatorului | `:39` sterge `//…` pana la capat de rand; prinde doar `<script>` fara atribute — azi 0 | Risc latent pentru orice script inline nou | Scos pasul JS sau AST (esbuild); regula proiectului: JS nou doar in `app.js` | P2 | S | 0 | Mic | [CERT] |
| Dimensiuni | Sursa 1 252 388 B; prod 786 881 B (78% tab-urile de specii); transfer br 220 575 B; `app.js` 319 641 B, br 87 237 B, neminificat | Peste tinta < 500 KB; integrarea I–Y ar dubla HTML-ul | Minificare `app.js` cu esbuild (AST); lazy pe specii (V3-T9) | P2 | M | 0 | Mediu | [CERT] masurat |
| `content-visibility` ineficient | `index.html:257-261` `.tab-content { display:none; content-visibility:auto }` | Pe elemente `display:none` nu are efect → fortify FT11 („T3 deja implementat”) supraestimat | Corectat in CHANGELOG; castig real doar prin V3-T9 | P3 | S | 0 | — | [CERT] |
| Speed Insights | Browserul a primit `text/html` pentru `va.vercel-scripts.com/.../script.js`; `/_vercel/speed-insights/script.js` = 200 | Nu e clar daca se colecteaza metrici | Verificare in dashboard; eventual calea `/_vercel/...` | P3 | S | 0 | Mic | [INCERT] |
| HTTP/2 Server Push | Scos din Chrome 106 (2022) | Corect scos din ROADMAP | — | — | — | — | — | [PROBABIL] |

## 11. Teste si CI

| Element | Stare actuala (dovada) | Problema | Upgrade propus | P | Efort | Cost | Risc | Marcaj |
|---|---|---|---|---|---|---|---|---|
| Suita | 22 fisiere / 264 teste verzi; toate rutele `api/` au test | — | — | — | — | — | — | [CERT] |
| Acoperire pe cai critice | Coverage v8: `meteo-cron.js` 64% linii / 49,6% ramuri; `_auth.js` 42,9% linii; `diagnose.js` 65% ramuri | Pragurile de inghet si rate-limit-ul sunt cel mai putin testate | Teste pe ramurile sezoniere/gradient si pe fallback-ul in memorie | P2 | M | 0 | Mic | [CERT] |
| Mock-uri care ascund defecte | `tests/push-broadcast.test.js:76` (string-uri in loc de obiecte) — vezi cat. 8 | Testele trec pe un comportament pe care biblioteca reala nu il are | Mock-uri conforme cu `@upstash/redis` (deserializare automata) | P1 | S | 0 | Mic | [CERT] |
| Teste frontend = copii ale codului | `tests/sanitize.test.js:4` citeaza `app.js:2223-2245` (functia reala e la `:2683-2710`, pe DOM, nu regex); idem `frost-alert.test.js:6` | Testele pot trece cand codul real s-a schimbat | Functii pure importabile sau Playwright | P2 | M | 0 | Mic | deja in ROADMAP: V3-N16 (cauza noua) [CERT] |
| CI doar pe `main` | `test.yml:3-7` doar push pe main / PR spre main; ultima rulare 2026-10-27 | Branch-urile (inclusiv restructurarea) nu trec prin CI fara PR | `push: branches: ['**']` sau PR obligatoriu | P1 | S | 0 | Mic | [CERT] |
| CI nu testeaza artefactul servit | Minificatorul nu ruleaza in CI | Bug-ul `calc()` a trecut ~8 luni | Pas CI: minificare pe copie temporara + grep `calc(` cu `+` lipit + `node --check api/*.js` | P2 | S | 0 | Mic | [CERT] |
| Node 20 in Actions | Adnotare GitHub: „Node.js 20 is deprecated… forced to run on Node.js 24”; `test.yml:17` `node-version: 20` | Runtime depreciat | `checkout`/`setup-node` noi + `node-version: 24` | P2 | S | 0 | Mic | [CERT] |

## 12. Operare

| Element | Stare actuala (dovada) | Problema | Upgrade propus | P | Efort | Cost | Risc | Marcaj |
|---|---|---|---|---|---|---|---|---|
| Cron | 12 cron-uri in `vercel.json`; `/api/ping` 200 `stale:false`; `meteo-cron.yml` `disabled_manually` (ADR 013) | Daca cron-ul se opreste, singurul semnal e badge-ul din UI | Monitor extern gratuit (ex. UptimeRobot pe `"stale":false`) [PROBABIL plan gratuit permanent — de verificat] | P2 | S | 0 | Mic | [CERT] |
| Node engine | `package.json:15` `">=20.0.0"`; local v24.19.0; Node 20 EOL 2026-04-30 [PROBABIL] | Interval deschis; versiunea Vercel neverificata | `"24.x"` + setarea proiectului Vercel | P3 | S | 0 | Mic | [PROBABIL] |
| Deploy de preview la fiecare push | 6 deploy-uri de preview azi (`gh api deployments`) | Build-uri inutile pentru commit-uri doar de documentatie | `ignoreCommand` (schimbare in `vercel.json` → cere confirmare) | P3 | S | 0 | Mic | [CERT] |
| Panou AI / Plant.id | — | — | — | — | — | — | — | vezi cat. 5 |

---

## Top 10 upgrade-uri recomandate (in ordine)

1. **P0 — Push-ul catre telefoane nu functioneaza** (`push-broadcast.js:127-136`): deserializare `smembers` + test cu comportamentul real al bibliotecii. Efort S.
2. **P0 — Notificarea de rezerva pe Android** (`app.js:4770`, `:5571`): `ServiceWorkerRegistration.showNotification` in loc de `new Notification`. Efort S. (Impreuna cu #1: alertele de inghet ajung din nou pe telefon.)
3. **P0 — Jurnalul pierde costul, pomul si recolta la sincronizare** (`journal.js:55-61`). Efort S.
4. **P0 — Jurnalul se poate suprascrie la un timeout Redis** (`journal.js:47-48, 93-96`) + copie zilnica. Efort S.
5. **P0 — XSS stocat prin jurnal** (`app.js:1089`, `:6893-6905` + lista alba de tipuri pe server). Efort S.
6. **P1 — Modelul Gemini 2.5 Flash a fost oprit la 2026-12-01**: alegere model nou pentru diagnostic + `LABELS` + cote + inregistrarea `modelVersion`. Efort S–M.
7. **P1 — Sectiunile I–Y nu sunt in aplicatie + A–H invechit la 11 specii**: repararea `md_to_html.py` (regex `[A-Y]`, 20 specii) + decizia Roland intre varianta inline si cea la cerere. Efort L.
8. **P1 — Dependinte vulnerabile** (`@vercel/blob` 2.4.1 → 2.9.0, `npm audit fix`) + **rate limit care nu se reseteaza** (`_auth.js:118-119`). Efort S.
9. **P1 — GDD NASA mort** (`latitude`/`longitude` + recuperarea zilelor lipsa) + **orele Open-Meteo citite ca UTC**. Efort S.
10. **P1 — Minificatorul** (`minify-html.js:27` fara `+`) + **CI pe toate branch-urile** si pe artefactul minificat + **microfonul blocat** (`microphone=(self)`, cere confirmare pentru `vercel.json`). Efort S.

## Ce intra in `docs/ROADMAP.md`

Toti itemii noi de mai sus (43), cu ID `AU-<categorie>-<n>` (sectiunea „Itemi noi — audit 2026-12”), plus: inchiderea CONT-1 #2(partial)/#3/#4/#6/#7, extinderea OPS-1 (Pixtral 402) si OPS-3 (contor Plant.id zilnic), corectarea V3-T3 (lazy-load neefectiv).
