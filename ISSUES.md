# ISSUES — Livada Mea Dashboard

> Creat: 2026-10-27 · Sursa: verificare live pe productie (`livada-mea-psi.vercel.app`) + apeluri directe la fiecare furnizor AI + log-uri Vercel.
> Legenda status: 🔴 DESCHIS · 🟡 IN LUCRU · ✅ REZOLVAT · ⏸️ AMANAT (decizie Roland)

## Rezumat

| # | Problema | Severitate | Impact utilizator | Status |
|---|----------|-----------|-------------------|--------|
| 1 | Groq a retras ambele modele Llama folosite | SEV1 | „Întreabă AI”, chat-ul de continuare si „Raport anual” NU merg deloc | ✅ |
| 2 | Cerebras nu mai are plan gratuit (HTTP 402) | SEV1 | Butonul „Cere părerea Cerebras” da eroare; fallback-ul final din Întreabă/Raport e mort | ✅ |
| 3 | Diagnostic foto: `FUNCTION_INVOCATION_TIMEOUT` (504) | SEV1 | „Diagnostic AI” din poza NU merge deloc | ✅ |
| 4 | GitHub Models retras definitiv (30.07.2026) | SEV2 | Modelul paralel GPT-4.1 din Diagnostic + Identificare e mort | ✅ |
| 5 | xAI a retras `grok-2-vision-1212` | SEV2 | Ultimul fallback vision din Diagnostic + Identificare e mort | ✅ |
| 6 | Gemini `2.5-pro-preview-03-25` nu mai exista; `2.5-pro` nu mai e disponibil conturilor noi | SEV3 | Diagnosticul pierde ~0,3 s la fiecare cerere pe un apel garantat esuat | ✅ |
| 7 | Cron meteo orar (GitHub Actions) DEZACTIVAT automat pt inactivitate (60 zile) | SEV1 | Alertele de inghet/vant/canicula + push se actualizeaza doar 1×/zi (02:00) — in plin sezon de inghet de toamna | ✅ |
| 8 | Panou „Status AI” + etichete UI arata furnizori morti ca „verzi” | SEV3 | Informatie falsa: `ai-status` verifica doar existenta cheii, nu functionarea | ✅ |
| 9 | `Roland.md` suprascris (necomis) — cerintele originale C1–C5 sterse | SEV3 | Pierdere documentatie; nota noua contine afirmatii false (vezi #10) | ✅ |
| 10 | Nota HuggingFace din `Roland.md` e falsa | INFO | HF Inference: HTTP 402 „no remaining credits”; modelul de specii: „not supported by provider” | ✅ |
| 11 | Plant.id: 21/50 credite ramase (total, nu lunar) | SEV3 | Se consuma 1 credit la FIECARE diagnostic → ~21 diagnostice pana se epuizeaza (degradare gratioasa, nu crash) | ✅ |
| 12 | Limite quota in `_quota.js` neverificate (Gemini 1000/zi etc.) | INFO | Guard-ul de quota poate fi prea permisiv/restrictiv; documentatia Google nu publica cifrele (doar in AI Studio) | ✅ |
| 13 | `CLAUDE.md` invechit (modele, furnizori, „Vercel CLI”) | INFO | Context gresit pentru sesiuni viitoare | ✅ |
| 14 | Intrare de proba scrisa in jurnalul de PRODUCTIE de un agent de audit (test local fara mock Redis) | SEV2 | O intrare falsa „recoltare — x — 2026-12-01” ar fi aparut pe toate dispozitivele la sincronizare | ✅ |
| 15 | Defecte noi gasite de auditul 2026-12 (push nelivrat, jurnal care pierde campuri, XSS stocat, Gemini 2.5 Flash oprit, GDD mort etc.) | SEV1–SEV3 | vezi `docs/audit/AUDIT_UPGRADE_2026-12.md` — cele 5 P0 reparate 2026-12-02; P1–P3 in `docs/ROADMAP.md` | 🟡 |

---

## Detalii + dovezi

### #1 — Groq: modele retrase [CERT]
- `api/ask.js:187` `meta-llama/llama-4-scout-17b-16e-instruct` → **404 model_not_found**
- `api/ask.js:155,204` + `api/report.js` `llama-3.3-70b-versatile` → **404 model_not_found**
- Productie: `POST /api/ask` → `{"error":"AI indisponibil temporar. Incearca din nou."}` (verificat 2026-10-27)
- Modele Groq disponibile acum (GET /models): `openai/gpt-oss-120b` (1,3 s, raspuns bun RO), `qwen/qwen3.8-27b` (0,5 s), `openai/gpt-oss-20b` (0,9 s)
- **Fix:** primar `openai/gpt-oss-120b` → rezerva `qwen/qwen3.8-27b` → rezerva finala Gemini (text).

### #2 — Cerebras 402 [CERT pe cheie / PROBABIL ca politica]
- `gpt-oss-120b` si `qwen-3.8-27b` → **HTTP 402 payment_required** (local SI productie, `/api/cerebras-opinion`)
- Surse terte: planul gratuit permanent inlocuit in iulie 2026 cu credit trial $5 care cere card → incompatibil cu regula „zero costuri”.
- **Fix:** inlocuire „a doua parere” cu alt furnizor gratuit (decizie Roland — vezi PLAN).

### #3 — Diagnostic foto 504 [CERT]
- Log Vercel 2026-10-27 00:13: `gemini-2.5-pro 404 → flash` · `gemini key1 failed: AbortError t+20241ms` · `gpt-4.1 skip` → apoi fallback-uri SECVENTIALE (key2 20 s, Mistral 20 s, xAI 20 s) → depaseste limita Edge de 25 s pana la primul byte → 504.
- Masurat: Gemini 2.5-flash pe promptul complet de diagnostic = 14–21 s (raspuns lung ~7000 caractere; „thinking” activ adauga ~6 s).
- **Fix:** raspuns in flux (streaming „keep-alive”) ca functia Edge sa nu mai loveasca limita de 25 s + buget global de timp pe lantul de fallback + `thinkingBudget: 0` + scoatere apeluri moarte.

### #4 — GitHub Models retras [CERT]
- Sursa: https://github.blog/changelog/2026-07-30-github-models-is-now-retired/ — API-ul de inferenta nu mai e disponibil nimanui.
- `models.inference.ai.azure.com` → DNS fail; `models.github.ai` → raspunde `text/plain "OK"` la orice prompt (stub).
- **Fix:** eliminare din `diagnose.js`, `identify.js`, `ai-status.js`, `_quota.js`, UI. Variabila `GITHUB_MODELS_TOKEN` din Vercel devine inutila.

### #5 — xAI `grok-2-vision-1212` retras [CERT]
- 404 „model does not exist”. Disponibil: `grok-4.3` (vision OK, 9–17 s), `grok-4.20-0309-non-reasoning` (16 s).
- **Fix:** `grok-4.3` ca ultim fallback vision (lent, deci doar la final, cu bugetul de timp ramas).

### #6 — Gemini pro preview [CERT]
- `gemini-2.5-pro-preview-03-25` → 404; `gemini-2.5-pro` → „no longer available to new users”.
- `gemini-2.5-flash` functioneaza (OK); `gemini-2.5-flash-lite` → indisponibil conturilor noi; `gemini-3.5-flash-lite` → OK, 5 s pe promptul complet.
- **Fix:** primar `gemini-2.5-flash` (thinking 0), rezerva pe aceeasi cheie `gemini-3.5-flash-lite` (alta cota per model).

### #7 — Cron meteo orar oprit [CERT]
- `gh workflow list`: „Meteo Cron - Actualizare alerte orar” = **disabled_inactivity**; ultima rulare 2026-08-23. Repo PUBLIC → GitHub dezactiveaza schedule dupa 60 zile fara activitate in repo.
- Singurul declansator ramas: Vercel Cron `0 2 * * *` (`vercel.json`) → 1×/zi; `/api/ping` raporta `stale:true` (1190 min).
- Vercel Hobby (docs 2026-07-15): max 100 cron-uri/proiect, fiecare max 1×/zi, precizie ±59 min.
- Actiunea „keepalive-workflow” (ocolire inactivitate) a fost blocata de GitHub pt incalcare ToS → NU o folosim.
- **Fix:** (decizie Roland — vezi PLAN).

### #8 — Status AI inselator [CERT]
- `api/ai-status.js` intoarce `true` daca exista cheia → Groq/Cerebras/GitHub apar verzi desi sunt morti. Lipsesc Mistral + xAI din panou.
- `public/app.js:2445-2462, 3660, 3791, 3798, 3826-3980, 4194, 5137` — etichete hardcodate „llama-4-scout”, „Cerebras”, „GPT-4.1”.

### #9 / #10 — `Roland.md` + nota HuggingFace [CERT]
- `git diff Roland.md`: cerintele C1–C5 inlocuite cu o nota „HF Inference 1000 req/zi PERMANENT”.
- Test real 2026-10-27 cu `HF_TOKEN`: `linkanjarad/mobilenet_v2...` → **402 „You have no remaining credits”**; `nsarker/convnext...` → **400 „Model not supported by provider hf-inference”**. Afirmatia din nota e falsa.

### #11 — Plant.id credite [CERT]
- `usage_info`: `total_limit 50`, `used_total 29`, `remaining_total 21`. Limita e TOTALA (nu se reseteaza).

### #12 — Quota neverificate [INCERT]
- https://ai.google.dev/gemini-api/docs/rate-limits nu publica RPD free tier per model („can be viewed in Google AI Studio”).

---

## Jurnal remediere
- **2026-10-27 — commit `01eab00` (prod LIVE, verificat e2e):**
  - #1/#2 Groq → `openai/gpt-oss-120b` → `qwen/qwen3.8-27b` → Gemini 3.5 Flash-Lite; „A doua parere” = Gemini 3.5 Flash-Lite (decizie Roland) prin `/api/ask` cu `preferModel: "second"`; `api/cerebras-opinion.js` sters.
  - #3 Diagnostic: raspuns in flux (`api/_stream.js`) + buget global de timp (`runChain`) + `thinkingBudget: 0`. Prod: 200 in 9,5 s (inainte 504).
  - #4/#5/#6 GitHub Models + grok-2-vision + gemini-2.5-pro-preview scoase; lant vision unic `visionSteps`: 2.5 Flash → 3.5 Flash-Lite → cheia 2 → Pixtral → Grok 4.3.
  - #7 12 Vercel Cron zilnice (verificat: `vercel crons run` → `/api/ping` stale:false) + GitHub workflow reactivat (rulare manuala: success).
  - #8 `ai-status` = stare reala din apeluri (`ai-health:*` in Redis); panou UI verde/portocaliu/rosu; cota numarata pe toti furnizorii.
  - #9/#10 `Roland.md` restaurat din git (decizie Roland); nota HF falsa eliminata.
  - #11 Plant.id apelat doar cand AI vision + Pl@ntNet au picat.
  - #13 `CLAUDE.md` actualizat (tabel API, env vars, cron, verificare modele).
  - Teste: 263/263 (rescrise pe router de fetch). CI GitHub verde. UI verificat cu Playwright (Intreaba + a doua parere, 0 erori consola).
- **2026-10-27 — commit `b6640f6`:** `ai-health` salveaza doar categoria erorii (`HTTP 4xx`/`timeout`), nu corpul brut (ruta `ai-status` e publica). Streaming verificat pe prod: primul byte la 0,4–0,6 s, raspuns complet la ~10 s (si cu compresie gzip/br).
- **Ramas / neverificat:**
  - ~~#12~~ **REZOLVAT 2026-10-27** — citit din AI Studio (proiect Livada, Free tier): 2.5 Flash = 5 RPM / **20 RPD** (nu 1000!), 3.5 Flash-Lite = 15 RPM / 500 RPD. `_quota.js` corectat; identificarea porneste acum cu Flash-Lite ca sa nu consume cele 20/zi ale diagnosticului.
  - Cron GitHub orar **dezactivat manual** (decizie Roland: fara actualizare din ora in ora); raman cele 12 Vercel Cron (~la 2 ore).
  - Pixtral + Grok 4.3 verificate cu cheile LOCALE (OK), nu cu cheile din Vercel (nu au fost atinse pe prod — apar „inca netestat” in panou pana la primul fallback real).
  - ~~Vercel env nefolosite~~ — **STERSE 2026-10-27** de Roland (GITHUB_MODELS_TOKEN, CEREBRAS_API_KEY, SCALEWAY_API_KEY, OPENWEATHER_API_KEY); verificat cu vercel env ls: raman doar cele 15 folosite.
- **2026-12-02 — #14 (restructurare, audit Faza 3):** un agent de audit a rulat un test temporar pe `api/journal.js` cu Redis-ul real (env-ul local arata spre productie, ADR 006) → intrare de proba `id 1` in `livada:journal` (10:57Z). Remediat de Claude Code: `DELETE /api/journal {"id":1}` → `{"ok":true,"count":0}`; `GET` → `[]`. [INCERT] daca serverul avea intrari reale inainte (POST-ul imbina; nu se poate dovedi). Telefoanele isi retrimit jurnalul local la urmatoarea sincronizare; daca apare „recoltare — x — 2026-12-01”, se sterge manual. Preventie: regula „teste locale cu `UPSTASH_REDIS_REST_URL=` gol” se transmite explicit oricarui subagent.
- **2026-12-02 — #15:** auditul complet pe 12 categorii → `docs/audit/AUDIT_UPGRADE_2026-12.md`; 43 de itemi noi in `docs/ROADMAP.md` (5 P0: AU-8-1, AU-8-2, AU-6-1, AU-6-2, AU-9-1). Nereparate in restructurare (doar citire, D1).
- **2026-12-02 — restructurare livrata in productie** (merge `1017a01` + `a08d6e6`, CI verde): meniu ☰ cu grila (24 sectiuni + 14 module; Hartă pomi si Comparator specii accesibile pentru prima data), Marcaje pin + chenar + sincronizare (`/api/marcaje`), `docs/` (ROADMAP, CHANGELOG, ADR 001–023, audit), mediu nativ. Reparate in trecere: ferestre duplicate in `index.html`, 2 reguli CSS `calc()` stricate de minificator, safe-area iPhone. **Ramase deschise:** #15 (5 P0 din audit — vezi `docs/ROADMAP.md`), test pe iPhone real (Roland).
- **2026-12-02 — #15, cele 5 P0 reparate** (branch `fix/p0-audit-2026-12`): AU-8-1 push nelivrat, AU-8-2 notificari Android, AU-6-1 campuri pierdute la sincronizare, AU-6-2 suprascriere la timeout + copie zilnica, AU-9-1 XSS stocat. Teste 308 → 319. Detalii: `docs/CHANGELOG.md` → „P0 reparate”. Ramase: P1–P3 din ROADMAP (primul: AU-5-1 model Gemini nou pentru diagnostic).
- **2026-12-02 — #15, push din cron** (`fd8c5af`): cron-ul nu atingea `push-broadcast` (Host = URL protejat de Vercel Authentication). Origine fixa. 5 abonari moarte curatate automat; ramane 1 abonare activa. De confirmat: prima alerta trimisa direct de cron (cheie `livada:push-sent:<tip>:<data>` dupa o rulare cu alerta noua).
- **2026-12-02 — AI** (`0f59e14` + `feat/ai-module-2026-12`): lant foto nou (3.8 Flash → Flash-Lite ×2 → Groq Qwen vision; Pixtral/Grok scoase), AI in fiecare modul cu conversatii salvate, verificare zilnica a modelelor. De confirmat: prima verificare zilnica in productie (cheie `ai-ping:<zi>`), diagnostic real de pe telefon (OPS-2).
- **2026-12-02 — #15, AU-4-1 GDD** (`fix/au-4-1-gdd`): GDD NASA POWER statea la 0 tot anul (422 pe `lat`/`lon`). Reparat + recuperare zile lipsa; 2026 = 3632,8 grade-zile.
- **2026-12-02 — #15, P1 securitate** (`fix/p1-securitate-2026-12`): AU-9-3 rate limit, AU-9-2 ghilimele in `escapeHtml`, AU-9-5 dependinte (productie 0 vulnerabilitati), badge cron fals (prag 150 min).
- **2026-12-03 — #15, P1 date + build + CI** (`e6c6591`, merge `253aa27`): AU-6-4 restaurare backup completa (lista unica `BACKUP_KEYS`), AU-10-1 minificatorul nu mai strica `calc()`, AU-11-1 CI pe toate branch-urile + mock-uri Redis conforme. Teste 344 → 375. De confirmat de Roland: o restaurare reala pe telefon dintr-un backup vechi (pomii si stocul trebuie sa reapara).
- **2026-12-03 — #15, AU-6-3 + AU-9-4** (merge `a61cc9e`): jurnal sincronizat pe diferenta in loturi (fara 413 la jurnale mari); microfon permis (`microphone=(self)`, productie verificata). De confirmat de Roland: dictarea 🎤 din jurnal pe telefon.
- **2026-12-03 — #15, AU-3-1** (branch `p1-sectiuni-iy`, ADR 024): sectiunile I–Y in aplicatie, la cerere + offline. De confirmat de Roland: pe telefon, o specie → „Arată secțiunile I–Y”, apoi in mod avion alta specie.
- **2026-12-03 — #15, AU-3-2** (merge `693cbf2`, productie verificata): A–H regenerate din MD la 11 specii (versiunea veche, scurta, inlocuita); pagina principala ~1,1 MB minificat. Ramas: AU-3-5 Zmeur Galben (decizie sursa).
- **2026-12-03 — #15, V4-E3** (merge `a15d499`, productie verificata): calendar pe Lună / Săptămână / Zi, ultimul P1 din ROADMAP. De confirmat de Roland: pe telefon, Calendar → Săptămână → atinge o zi → „Adaugă intervenție pe această zi”.
- **2026-12-03 — #15, P2 lot 1–4** (merge `67fbada`, `b3d7324`, `27fa96a`, `1d4e865`; productie verificata): AU-3-5 Zmeur Galben (MD = sursa, H unificat), calendar implicit Saptamana, AU-4-2 ore locale meteo, AU-4-3 push cu speciile corecte, AU-8-3/8-4 push, AU-7-1 offline din prima vizita, AU-5-4 Plant.id, AU-10-3, AU-11-3, AU-3-4. Plan: `PLAN_P2_2026-12-03.md`.
- **2026-12-03 — #15, P2 lot 5** (merge `47cb4e6`, `77358af`, `ed6c916`, `7bb28e4`): V3-E8 copii automate, V3-N12 predictor irigare, V3-N13 alertele mele, V4-I4 istoric diagnostice, V4-E5 filtre galerie, V3-E7 stergeri sincronizate + chei jurnal pe mediu. Incident rezolvat: intrari de test (id 1–3) ajunse in jurnalul de productie din verificari → sterse cu tombstone. V4-R2 amanat (depinde de CONT-3).
- **2026-12-03 — #15, P2 lot 6** (`133a5bf`, merge `fa2908c`): AU-11-2 teste meteo-cron (98,6% linii), AU-10-2 app.js minificat cu esbuild (273 KB). Productie verificata, inclusiv AU-4-3 dupa cron-ul de 16:00 UTC.
