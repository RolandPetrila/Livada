# RESTRUCTURARE LIVADA — Cerinta de executie (enterprise, fara pierderi de functii)

> **Pentru:** un terminal Claude Code NOU, deschis in `C:\Proiecte\Livada`.
> **Generat:** 2026-12-02, din sesiunea de clarificare cu Roland (3 runde Q&A). Deciziile D1–D9 sunt CONFIRMATE. Detaliile marcate **[DE CONFIRMAT]** (Fazele 4–5) sunt valori implicite si se confirma la STOP 2b, inainte de cod.
> **Format:** R-PLAN — checklist bifabil + reguli de siguranta + jurnal de executie. Bifeaza `- [x]` pe masura ce avansezi si completeaza JURNALUL de la final dupa fiecare faza.
> **Prima instructiune pentru executor:** citeste INTEGRAL acest fisier, apoi `CLAUDE.md`, `ISSUES.md` si `C:\Users\Dell\.claude\projects\C--Proiecte-Livada\memory\MEMORY.md`. Nu incepe Faza 0 inainte de asta.

---

## 1. Scop

1. **Curatenie si structura standard**: in proiect raman doar fisierele necesare functionarii, deciziile luate si ce urmeaza de facut. Tot ce e invechit, duplicat sau de o singura folosinta iese (arhivat sau sters, dupa regulile de mai jos).
2. **Raport de probleme + upgrade-uri pe fiecare categorie** a aplicatiei, ca DIFERENTA fata de auditurile existente (V3, V4, fortify 2026-06-24). Doar citire, fara modificari de cod.
3. **Meniu nou ☰ + grila**, adaptat pentru Android si iPhone.
4. **Functia Marcaje** (pin + chenar + sincronizare), dupa modelul din `C:\Proiecte\Statistica ITP`, extinsa.
5. **`/nativ`**: instalarea mediului nativ (`.meta/`, `RUNBOOK.md`, hook-uri), ULTIMA, pe structura deja curata.

**Realitate masurata (2026-12-02):** proiectul are 70 MB, din care 60 MB e `node_modules` (regenerabil, necesar testelor). Mizeria reala e ~3–4 MB. Castigul e de ORDINE, nu de spatiu. `.git` (3,4 MB) NU se micsoreaza: rescrierea istoricului git e INTERZISA.

---

## 2. Decizii confirmate de Roland (2026-12-02) — nu le redeschide

| # | Tema | Decizia |
|---|------|---------|
| D1 | Scop executor | Curatenie + `/nativ` + raport audit/upgrade (doar citire), PLUS meniu ☰ si Marcaje (cerute explicit). Curatenia nu schimba nicio functie. |
| D2 | Fisiere care NU sunt in git | Arhiva zip in `C:\Proiecte\_Arhiva\Livada_<AAAA-LL-ZZ>.zip` (in afara proiectului), verificata, apoi stergere. Rapoartele inca folosite din `.claude-outputs/` se muta in `docs/` (in git). `.claude-outputs/vercel_envs.json` se sterge FARA sa fie deschis si FARA sa intre in zip. |
| D3 | `99_Plan_vs_Audit/` (18 documente) | Itemii nerezolvati se extrag in `docs/ROADMAP.md`, deciziile in `docs/decisions/*.md`. Extrasul i se arata lui Roland, apoi originalele se sterg (raman in istoricul git). |
| D4 | Meniu | Buton ☰ in antet care deschide un ecran cu grila de carduri pe categorii + cautare. Bara de jos ramane. Bara orizontala de 24 de tab-uri dispare. Adaptat pentru Android si iPhone (Safari + PWA instalat). |
| D5 | Marcaje | Pin + chenar (tras cu degetul sau mouse-ul) + 4 tipuri + nota, pe orice tab si fereastra. Sincronizare prin Redis (telefon ↔ PC). Export JSON pastrat. |
| D6 | Siguranta | Totul pe branch separat. Fiecare faza: teste + deploy de preview + verificare Playwright pe mobil. In `main` (productie) ajunge doar dupa verificare SI confirmarea lui Roland. |
| D7 | Documentatie | `CLAUDE.md` subtiat la ~8–10 KB. Istoricul trece in `docs/CHANGELOG.md`, deciziile in `docs/decisions/`. `README.md` rescris dupa starea reala. Nicio informatie pierduta, doar mutata. |
| D8 | `content/` si `tools/` | Raman cele 20 de specii + Glosar. O ciorna se sterge doar daca executorul DOVEDESTE ca textul ei e deja in fisierul final (sau in tab-ul aplicatiei); altfel i-o arata lui Roland. Din `tools/` ramane doar `md_to_html.py`, mutat in `scripts/`. Memoria workflow-ului Gemini se corecteaza. |
| D9 | Vizibilitate Marcaje | Ascuns implicit. Se porneste din meniul ☰ cu comutatorul „Mod marcaje”, retinut pe fiecare dispozitiv (localStorage). Fara parola (decizia de UX simplu ramane valabila). |
| D10 | Cine pune marcaje (2026-12-02) | TOTI cei care folosesc aplicatia (Roland + parintii): oricine porneste comutatorul poate adauga, edita si sterge marcaje; toate se sincronizeaza in aceeasi lista. |

---

## 3. Reguli de siguranta (negociabil zero)

1. **Branch:** lucrezi DOAR pe `chore/restructurare-2026-12`. Inainte de orice: tag `pre-restructurare-2026-12` pe `main` (si push la tag). Nu faci merge in `main` fara „da” explicit de la Roland, dupa ce a vazut preview-ul.
2. **Cai INGHETATE in fazele 0–3** (curatenie, documentatie, audit): `api/`, `public/`, `tests/`, `scripts/` (exceptie: adaugarea `scripts/md_to_html.py`), `package.json`, `package-lock.json`, `vercel.json`, `.github/`, `.env*`. Criteriu de acceptare la finalul Fazei 3: `git diff --stat pre-restructurare-2026-12..HEAD -- api public tests package.json package-lock.json vercel.json .github` = GOL, iar `scripts/` are o singura adaugare.
3. **CAPCANA BUILD — NU rula `npm run build` local.** `scripts/minify-html.js` rescrie `public/index.html` PE LOC (citeste si scrie acelasi fisier: 1,25 MB → ~760 KB minificat) si `scripts/update-deploy-date.js` modifica `public/app.js` + `public/sw.js`. Rulat local, murdareste fisierele urmarite de git. Build-ul se verifica DOAR prin deploy-ul de preview pe Vercel. Local e permis doar: `node --check public/app.js` si `npx vitest run`.
4. **Secrete (R-SEC):** NU deschide, NU afisa, NU copia: `.env`, `.env.local`, `.claude-outputs/vercel_envs.json`, `livada-backup-*.json`. Nu le pune in zip, cu exceptia `livada-backup-2026-04-07.json`, care intra in zip ca fisier, fara sa fie deschis. `.env`/`.env.local` raman pe loc, neatinse. Nu modifica env vars in Vercel.
5. **`Gemini_Documentatie/`:** folder exclusiv local (decizie veche). NU deschide fisierele din el. Intra in zip ca atare, apoi se sterge (D2).
6. **Stergere:** nimic nu se sterge daca nu e in TABELUL DE DISPOZITIE (sectiunea 5). Orice fisier gasit si nelistat → STOP si intrebi. Fiecare stergere are dovada in coloana „Dovada”.
7. **Test baseline:** in Faza 0 masori numarul de teste (`npx vitest run`) si il notezi in jurnal. NU te baza pe cifrele din documentatie (CLAUDE.md spune 263, memoria 277). Dupa fiecare faza: acelasi numar de teste trecute (sau mai mare, cand adaugi teste noi), 0 esecuri. Baseline rosu → STOP, raportezi.
8. **`vercel.json`:** NU se modifica in nicio faza (CSP, rewrites, cron). Ruta noua `/api/marcaje` e acoperita deja de rewrite-ul `/api/(.*)` si de `connect-src 'self'`.
9. **Fara `git push --force`, fara `git reset --hard`, fara rescriere de istoric, fara `--no-verify`.** Push pe branch si `vercel` (preview) sunt pre-autorizate in `CLAUDE.md`.
10. **Cron meteo:** GitHub Actions orar ramane DEZACTIVAT (decizie Roland 2026-10-27). Cele 12 Vercel Cron nu se ating.
11. **Proiectul `C:\Proiecte\Statistica ITP`:** DOAR citire (model pentru Marcaje). Zero scrieri acolo.
12. **Opriri obligatorii (STOP + raport + asteapta raspuns):** test rosu; diff pe o cale inghetata; fisier care nu e in tabel; orice semn ca un fisier contine secrete; conflict intre acest plan si realitatea de pe disc; preview care nu porneste.
13. **Recovery:** la orice eroare: tip + cauza (1–2 randuri) + fix concret + verificare. Daca a afectat alte parti, le corectezi pe toate. Revenirea totala: `git checkout main` (branch-ul ramane, `main` e neatins pana la merge).
14. **Dovada inainte de afirmatie:** „gata” se spune doar cu output real lipit in jurnal (teste, `git diff --stat`, capturi Playwright, raspuns HTTP).
15. **Limba:** UI 100% romana cu diacritice corecte (ă, â, î, ș, ț). Cod in engleza (conventia proiectului). JS vanilla, zero biblioteci noi in frontend. Edge Runtime pe ruta noua.

---

## 4. Structura tinta

```
C:\Proiecte\Livada\
├── api/                  — rute Vercel (neschimbate in curatenie; + marcaje.js in Faza 5)
├── public/               — index.html, app.js, sw.js, manifest, iconite
├── tests/                — Vitest (+ marcaje.test.js in Faza 5)
├── scripts/              — build (update-deploy-date.js, minify-html.js) + md_to_html.py (mutat din tools/)
├── content/              — 20 specii + Glosar_Pomicol.md (sursa textelor din aplicatie)
├── docs/
│   ├── ROADMAP.md        — ce urmeaza (extras din V3/V4/PLAN_v3/fortify + itemi noi), prioritizat P0–P3
│   ├── CHANGELOG.md      — istoricul mutat din CLAUDE.md (pe date, cu commit-uri)
│   ├── decisions/        — o decizie per fisier (ADR scurt: context, decizie, alternative, consecinte, data, sursa)
│   └── audit/            — AUDIT_UPGRADE_2026-12.md (Faza 3) + CSP_MIGRATION_PLAN.md + FORTIFY_2026-06-24.md + PERF_2026-04-10.md
├── .github/workflows/    — test.yml, meteo-cron.yml (neschimbate)
├── .meta/                — creat de /nativ (Faza 6)
├── CLAUDE.md             — subtiat (~8–10 KB)
├── README.md             — rescris dupa starea reala
├── ISSUES.md             — pastrat
├── RUNBOOK.md            — creat de /nativ
├── Roland.md             — cerintele originale C1–C5 (pastrat, restaurat prin decizie 2026-10-27)
├── package.json, package-lock.json, vercel.json, .gitignore, .editorconfig, .env.local.example
└── (local, ignorate de git: node_modules/, .vercel/, .claude/, .env, .env.local, .claude-outputs/ gol + README de la /nativ)
```

Dispar: `99_Plan_vs_Audit/`, `99_Blueprints/` (gol), `logs/` (gol), `tools/`, `CheckPoint/`, `Poze_Pomi/`, `Gemini_Documentatie/`, `.playwright-mcp/`, PNG-urile din radacina, `Livada_Mea_Dashboard.html`, `livada-backup-2026-04-07.json`.

---

## 5. Tabelul de dispozitie (masurat 2026-12-02 — re-verifica in Faza 0)

Legenda: **G** = urmarit de git (recuperabil din istoric) · **L** = doar local (pierdut definitiv fara zip).
Actiuni: PASTREAZA · MUTA · EXTRAGE+STERGE · VERIFICA+STERGE · ZIP+STERGE · STERGE.

### 5.1 Cod si configurare — PASTREAZA (inghetate in Fazele 0–3)
| Cale | G/L | Actiune | Dovada |
|------|-----|---------|--------|
| `api/` (21 fisiere) | G | PASTREAZA | rutele productiei |
| `public/` (index.html 1,25 MB, app.js 320 KB, sw.js, manifest, iconite) | G | PASTREAZA | `vercel.json` → `outputDirectory: public` |
| `tests/` (24 fisiere) | G | PASTREAZA | CI `test.yml` |
| `scripts/update-deploy-date.js`, `scripts/minify-html.js` | G | PASTREAZA | `package.json` → `build` |
| `package.json`, `package-lock.json`, `vercel.json`, `.github/`, `.editorconfig`, `.gitignore`, `.env.local.example` | G | PASTREAZA | config |
| `.vercel/`, `node_modules/`, `.claude/settings.local.json` | L | PASTREAZA | legatura Vercel, dependinte, setari locale |
| `.env`, `.env.local` | L | NU ATINGE, NU CITI | secrete (R-SEC) |

### 5.2 Documentatie radacina
| Cale | G/L | Actiune | Dovada |
|------|-----|---------|--------|
| `CLAUDE.md` (26 KB) | G | PASTREAZA + SUBTIAZA (Faza 2) | D7 |
| `README.md` | G | RESCRIE (Faza 2) | listeaza inca Llama/Cerebras/GitHub Models, retrase (`ISSUES.md` #1, #2, #4) |
| `ISSUES.md` | G | PASTREAZA | probleme + jurnal remediere 2026-10-27 |
| `Roland.md` | G | PASTREAZA | cerinte originale, restaurate prin decizie (`ISSUES.md` #9) |

### 5.3 `99_Plan_vs_Audit/` — EXTRAGE+STERGE (D3)
| Fisier | Marime | Data | Referit in CLAUDE.md/memorie |
|--------|--------|------|------------------------------|
| AUDIT_ALERTE_METEO_20260422.md | 12 KB | 04-22 | da (4) — remediat complet 04-23 |
| AUDIT_FEEDBACK.md | 99 KB | 03-29 | nu |
| GHID_UTILIZARE.md | 6 KB | 03-27 | nu |
| info.md | 5 KB | 04-13 | nu |
| ORCHESTRATOR_STATUS.md | 2 KB | 04-03 | nu |
| PLAN_DECISIONS.md | 7 KB | 03-27 | nu — CANDIDAT PRINCIPAL pentru `docs/decisions/` |
| PLAN_I2_I3_INTEGRARE_20260623.md | 14 KB | 06-23 | da (2) — LIVRAT (commit c55899c) |
| PLAN_REMEDIERE_AI_20261027.md | 4 KB | 10-27 | da (1) — LIVRAT (commit 01eab00) |
| PLAN_v3.md | 12 KB | 04-03 | nu — 19 pasi nebifati, de triat |
| RAPORT_RECOMANDARI_IMBUNATATIRI.md | 16 KB | 03-27 | nu |
| RECOMANDARI_IMBUNATATIRI.md | 126 KB | 04-08 | da (2) |
| RECOMANDARI_IMBUNATATIRI_V2.md | 42 KB | 04-13 | da (1) — 25/31 DONE, restul migrat in V3 |
| RECOMANDARI_IMBUNATATIRI_V3.md | 120 KB | 04-15 | da (2) — 36 recomandari, sursa principala pentru ROADMAP |
| RECOMANDARI_IMBUNATATIRI_V4.md | 23 KB | 06-23 | da (3) — gap „integrare subsisteme”, sursa pentru ROADMAP |
| RUNDA_CURENTA.md | 1 KB | 03-31 | nu |
| T1_REGULAMENT.md, T2_REGULAMENT.md, T3_REGULAMENT.md | 9 KB | 03-27 | nu |

### 5.4 `content/` (D8)
| Cale | G/L | Actiune | Ce dovedesti inainte |
|------|-----|---------|----------------------|
| 20 specii: Afin, Alun, Cais, Cires, Kaki, Mar_Florina, Mar_Golden_Spur, Migdal, Mur, Mur_Copac, Par_Clapp, Par_Hosui, Par_Napoca, Par_Williams, Piersic, Prun, Rodiu, Visin, Zmeur, Zmeur_Galben_Remontant + `Glosar_Pomicol.md` | G | PASTREAZA | — |
| `Cercetare_Cais_ClaudeCode.md` (56 KB), `Cercetare_Cais_ClaudeResearch.md` (29 KB) | G | VERIFICA+STERGE | ca informatiile-cheie (sectiuni, cifre, soiuri) apar in `content/Cais.md` sau in tab-ul `cais` din `public/index.html`. Metoda: lista de titluri `##`/`###` + 10 fraze/cifre reprezentative cautate cu grep. Ce lipseste → i-l arati lui Roland, nu stergi. |
| `Rodiu_Research.md` (11 KB), `Rodiu_Ghid_Tundere.md` (7 KB) | G | VERIFICA+STERGE | idem fata de `content/Rodiu.md` / tab `rodiu` |
| `Plan_Complet_Livada.md` (15 KB) | G | VERIFICA | daca e sursa tab-ului `plan-livada` (`public/index.html` + `public/app.js:2735–2860`), e VIU → PASTREAZA. Altfel VERIFICA+STERGE. |
| `Plan_Cercetare_Specii.md` (30 KB) | G | EXTRAGE+STERGE | tabelul de stare a cercetarii intra in `docs/ROADMAP.md` (sectiunea Continut), daca are itemi deschisi |

### 5.5 `tools/` (D8)
| Fisier | Actiune | Dovada |
|--------|---------|--------|
| `md_to_html.py` | MUTA in `scripts/md_to_html.py` (`git mv`) | convertor MD → HTML pentru tab-urile de specii (workflow specie noua) |
| `refine_iz_files.py` | STERGE | trimite la `content/Gemini_Research/`, care NU mai exista |
| `cleanup_duplicates.py`, `implement_ii1_costs.py`, `implement_ii2_notifications.py`, `implement_ii4_csv.py`, `implement_n8_n17.py`, `implement_v1_v4_v6.py`, `patch_n3_stoc.cjs`, `patch_n4_stats.cjs`, `patch_n5_n2.cjs` | STERGE | scripturi de o singura folosinta (aprilie 2026) care au patchuit deja `index.html`/`app.js`. Verifica cu grep ca nu sunt apelate din `package.json`, `.github/`, `scripts/`, `api/`, `public/`, `tests/`. |

### 5.6 Doar local (L) — ZIP+STERGE (D2)
| Cale | Marime | Actiune |
|------|--------|---------|
| `Gemini_Documentatie/` | 1 MB | ZIP+STERGE (nu deschide continutul) |
| `Poze_Pomi/` (Pom.jpeg, Coacaz_rosu.jpeg) | 964 KB | ZIP+STERGE |
| `Poza_Info.png`, `Poza_Info_2.png`, `livada-mobil-jurnal-360.png` | 512 KB | ZIP+STERGE |
| `Livada_Mea_Dashboard.html` | 36 KB | ZIP+STERGE (versiune veche standalone) |
| `CheckPoint/` (checkpoint 04-05, 04-06) | 12 KB | ZIP+STERGE |
| `.playwright-mcp/` (log-uri + snapshot-uri) | 55 KB | ZIP+STERGE |
| `livada-backup-2026-04-07.json` | 1 KB | ZIP+STERGE (fara deschidere) |
| `.claude-outputs/CSP_MIGRATION_PLAN.md` | 11 KB | MUTA in `docs/audit/CSP_MIGRATION_PLAN.md` (H1 inca deschis) |
| `.claude-outputs/fortify/2026-06-24_034604/fortify_report.md` + `plan.md` + `EXECUTION_REPORT.md` | — | MUTA consolidat in `docs/audit/FORTIFY_2026-06-24.md` |
| `.claude-outputs/PERF_REPORT_20260410.md` + `PERF_IMPLEMENTATION_20260410.md` | 19 KB | MUTA consolidat in `docs/audit/PERF_2026-04-10.md` |
| `.claude-outputs/vercel_envs.json` | 22 KB | STERGE FARA DESCHIDERE, NU intra in zip (posibil dump de env vars) |
| `.claude-outputs/fortify/2026-06-24_034604/capabilities.json` + `findings.json` | — | ZIP+STERGE (datele brute; continutul util e deja consolidat in `docs/audit/FORTIFY_2026-06-24.md`) |
| restul `.claude-outputs/` (audit/, doctor/, imbunatatiri/, improve/, review/, simplify/) | ~350 KB | ZIP+STERGE; folderul `.claude-outputs/` ramane gol (e in `.gitignore`) |

### 5.7 Acest plan
| Cale | G/L | Actiune |
|------|-----|---------|
| `restructurare.md` | G (din primul commit pe branch) | PASTREAZA pe durata executiei; la final jurnalul se copiaza in `docs/CHANGELOG.md`, apoi fisierul se sterge DOAR dupa confirmarea lui Roland |
| `99_Blueprints/`, `logs/` | gol | STERGE (rmdir) |

---

## 6. Faze de executie (checklist)

### FAZA 0 — Pregatire si baseline (zero modificari)
- [x] `git status` pe `main`, sincronizat cu `origin/main` (`git fetch && git status`). Singurul fisier nou permis e `restructurare.md` (acest plan). Orice alt fisier necomis → STOP.
- [x] `git tag pre-restructurare-2026-12 && git push origin pre-restructurare-2026-12`.
- [x] `git checkout -b chore/restructurare-2026-12`.
- [x] **Primul commit pe branch:** `git add restructurare.md && git commit -m "docs(plan): restructurare 2026-12"`. Dupa FIECARE faza: jurnalul (sectiunea 9) se completeaza si se comite, ca starea sa supravietuiasca unei compactari de context sau unei sesiuni noi.
- [x] `npx vitest run` → noteaza in jurnal: fisiere, teste, PASS/FAIL. Rosu → STOP.
- [x] `node --check public/app.js` → OK.
- [x] Re-masoara tabelul din sectiunea 5: `git ls-files`, `git status --ignored --short`, `du -sh`. Orice cale noua sau disparuta → STOP si intrebi.
- [x] Citeste (doar citire) modelul Marcaje: `C:\Proiecte\Statistica ITP\docs\mockups\marcaje-pagina.md`, `...\itp-manager\lib\marcaje.ts` (335 linii), `...\itp-manager\components\MarcajePagina.tsx` (595 linii), `...\itp-manager\tests\unit\marcaje.test.ts` (299 linii).
- [ ] **STOP 1 — confirmare HIGH:** arata-i lui Roland lista FINALA de stergeri (sectiunile 5.3–5.6, cu marimi) + numele zip-ului. Astepti „da”.

### FAZA 1 — Curatenie (commit-uri mici, cate unul pe grup)
- [x] **1a Zip:** creeaza `C:\Proiecte\_Arhiva\` daca lipseste. Zip cu PowerShell (`Compress-Archive`) pentru TOATE caile ZIP+STERGE din 5.6 (fara `vercel_envs.json`, `.env*`). Verificare inainte de orice stergere: numarul de fisiere din zip (`[IO.Compression.ZipFile]::OpenRead(...).Entries.Count`) = numarul de fisiere de pe disc, plus marimea zip-ului in jurnal.
- [x] **1b Mutari rapoarte vii:** `docs/audit/CSP_MIGRATION_PLAN.md`, `docs/audit/FORTIFY_2026-06-24.md`, `docs/audit/PERF_2026-04-10.md` (consolidare fara pierdere de continut).
- [x] **1c Stergeri locale:** caile ZIP+STERGE (dupa 1a verificat) + `vercel_envs.json` + folderele goale.
- [x] **1d Extragere `99_Plan_vs_Audit/`:**
  - `docs/ROADMAP.md`: TOTI itemii nerezolvati (PENDING/PARTIAL/nebifati) din V3, V4, PLAN_v3, RECOMANDARI*, fortify plan, cu ID-ul original (ex. „V3-E1”, „V3-N2”, „V4-…”), status verificat in cod (grep: e implementat sau nu?) si prioritate P0–P3. Itemii livrati intre timp NU intra in roadmap; ii notezi in CHANGELOG.
  - `docs/decisions/NNN_<slug>.md`: fiecare decizie confirmata (PLAN_DECISIONS.md, „Decizii inchise” din CLAUDE.md, deciziile din memoria proiectului). Format ADR scurt: Context · Decizie · Alternative respinse · Consecinte · Data · Sursa.
  - **STOP 2:** arata-i lui Roland cuprinsul ROADMAP + lista deciziilor. Dupa „da” → `git rm -r 99_Plan_vs_Audit`.
- [x] **1e `content/`:** verificarile din 5.4, cu dovada (grep) in jurnal. Ce nu se poate dovedi → lista pentru Roland, nu se sterge.
- [x] **1f `tools/`:** `git mv tools/md_to_html.py scripts/md_to_html.py`; actualizeaza caile din interiorul scriptului daca sunt absolute; `git rm` pentru restul. Scoate `tools/html_output/` din `.gitignore` doar daca nu mai are sens.
- [x] **1g `.gitignore`:** curata intrarile pentru cai care nu mai exista (`CheckPoint/`, `content/Gemini_Research/...`, `Livada_Mea_Dashboard.html`, `tools/html_output/`, `.ruff_cache/`). PASTREAZA protectiile: `.env*`, `livada-backup-*.json`, `Gemini_Documentatie/`, `*.png` etc. (cu exceptiile pentru iconite).
- [x] Verificare faza: teste = baseline, `git diff --stat` pe caile inghetate = GOL, `git status` curat.

### FAZA 2 — Documentatie si pointeri
- [x] **`CLAUDE.md` → ~8–10 KB:** pastreaza Proiect, Arhitectura, Structura (noua), Reguli, Conventii, Deploy, Autorizari durabile, Specii, tabelul API (actual), Variabile de mediu (doar cele active), Dependente externe, Localizare, „La start sesiune”. Muta in `docs/CHANGELOG.md`: Status sesiuni, Performance Baseline istoric, Imbunatatiri frost/prognoze, Audit findings rezolvate, istoricul V2/V3. Muta in `docs/decisions/`: deciziile inchise. Inlocuieste cu pointeri de un rand. Verificare: fiecare paragraf scos exista literal in destinatie (diff de continut, nu de pozitie).
- [x] **`README.md`:** rescris dupa `api/_ai.js` (`MODELS`), tabelul API si functiile reale. Fara modele retrase.
- [x] **Pointeri rupti:** grep dupa `99_Plan_vs_Audit`, `tools/`, `.claude-outputs/`, `plan.md`, `content/Gemini_Research`, `99_Blueprints`, `CheckPoint` in: `CLAUDE.md`, `README.md`, `ISSUES.md`, `docs/`, `tests/`, `.github/`, `scripts/`. In `CLAUDE.md`, `README.md`, `ISSUES.md` si `docs/` fiecare pointer se corecteaza sau se scoate. Un rezultat in `tests/`, `.github/` sau `scripts/` (cai inghetate) → STOP: nu modifici, raportezi (inseamna ca o stergere din Faza 1 a rupt ceva si trebuie reconsiderata).
- [x] **Memoria proiectului** (`C:\Users\Dell\.claude\projects\C--Proiecte-Livada\memory\`): corecteaza fisierele cu cai sau stare invechita: `reference_gemini_workflow.md` (`content/Gemini_Research/` nu mai exista; scriptul e acum in `scripts/md_to_html.py`), `project_livada.md` (17 → 20 specii, structura noua), pointerii catre `99_Plan_vs_Audit/` si `.claude-outputs/` din celelalte fisiere. NU sterge memorii fara motiv.
- [x] **Index memorie (`MEMORY.md`, 29 de randuri > 150 de caractere):** propune-i lui Roland compactarea (backup `MEMORY.md.bak-<data>`, randuri ≤ 150 de caractere care incep cu cuvintele-cheie, link-uri rupte reparate). Executi DOAR dupa „da”.
- [x] Verificare faza: teste = baseline, caile inghetate neatinse, push pe branch.

### FAZA 3 — Raport de audit si upgrade (DOAR CITIRE)
Livrabil: `docs/audit/AUDIT_UPGRADE_2026-12.md`. Baza de comparatie: `docs/ROADMAP.md` (Faza 1d) + `docs/audit/FORTIFY_2026-06-24.md` + `ISSUES.md`. Raportezi doar ce e NOU sau SCHIMBAT fata de ele; restul se trece ca „deja in ROADMAP: <ID>”.

Pentru FIECARE categorie, tabel cu: Element · Stare actuala (dovada `fisier:linie` sau masuratoare) · Problema · Upgrade propus · Prioritate P0–P3 · Efort (S/M/L) · Cost (doar gratuit — regula proiectului) · Risc · Marcaj [CERT]/[PROBABIL]/[INCERT].

| # | Categorie | Ce verifici minim |
|---|-----------|-------------------|
| 1 | Navigatie si UI mobil | 24 de tab-uri pe orizontala, accesibilitate (role/aria), atingeri ≥ 44 px, font ≥ 16 px, 360 px, iOS safe-area |
| 2 | Modulele (ferestrele) | inventar real (vezi Faza 4): Jurnal, Calendar, Calculator (volum rezervor fix 10 L = V3-E1?), Meteo, Diagnostic, Intreaba AI, Galerie, Costuri, Planificator, Harta pomi, Inspectie, Comparator, Export PDF. Indicii deja gasite: `openModal("checklist")` din `app.js` nu are `id="modal-checklist"` in `index.html` (cod mort sau buton rupt?); `modal-comparator` exista, dar fara apel `openModal("comparator")` (cum se deschide?) |
| 3 | Continut specii A–Z | completitudine pe sectiuni A–Z per specie, glosar, actualitate (preturi, soiuri) |
| 4 | Meteo si alerte | `meteo-cron.js` (37 KB), praguri inghet, consens multi-model, fereastra de stropit, GDD, stare cron |
| 5 | AI | `_ai.js` MODELS, lanturi fallback, cote reale (2.5 Flash 20/zi), Plant.id credite, verificarea modelelor live (`GET /models`, doar citire) |
| 6 | Date si integrare | jurnal, cost, stoc, treeId, export CSV, backup/restore, Redis (chei, TTL, marime) |
| 7 | PWA si offline | `sw.js` (strategii cache), manifest, instalare iOS (Safari nu are Periodic Sync / beforeinstallprompt), actualizare versiune |
| 8 | Push si notificari | VAPID, abonamente, comportament iOS (push doar pentru PWA instalat, iOS 16.4+) |
| 9 | Securitate | CSP (`unsafe-inline`, H1), origin/rate limit, DOMPurify (versiune), `npm audit`, expunerea rutelor publice |
| 10 | Performanta + build | 1,25 MB HTML sursa / ~760 KB minificat, `app.js` 320 KB, FCP, lazy-load specii (V3-T3). **Minificatorul regex `scripts/minify-html.js`:** sterge spatiile din jurul `+` in CSS, deci `calc(a + b)` devine `calc(a+b)` = CSS invalid, ignorat de browser. Indiciu gasit: `public/index.html` contine deja `calc(100%+4px)` (2 aparitii) = regula moarta in productie [CERT pentru sursa, de confirmat efectul vizual]. Pasul JS sterge `//...` pana la capat de rand (ar rupe URL-uri din `<script>` inline). |
| 11 | Teste si CI | acoperire pe rute, lipsa testelor de frontend, Playwright e2e, CI `test.yml` |
| 12 | Operare | cron, cote, monitorizare (ai-status, ping), deploy, rollback, dependente (versiuni, `npm outdated`) |

Reguli: nicio modificare de cod. Nicio cifra fara sursa. Informatii volatile (modele, limite, preturi) cu sursa + data. La final: top 10 upgrade-uri recomandate, in ordine, plus ce intra in `docs/ROADMAP.md`.
- [x] Commit `docs(audit): ...` + push pe branch.
- [x] Acceptare Fazele 0–3: `git diff --stat pre-restructurare-2026-12..HEAD -- api public tests package.json package-lock.json vercel.json .github` = GOL.
- [x] **POARTA OPTIONALA DE MERGE (intreaba-l pe Roland):** curatenia + documentatia + auditul sunt dovedit fara efect asupra aplicatiei. Ofera-i lui Roland sa le duci in `main` acum (merge `--no-ff`, smoke pe productie), separat de meniu si Marcaje, care vin apoi pe un branch nou `feat/meniu-marcaje` din `main`. Recomandat: DA, ca o problema la meniu sa nu blocheze curatenia. Daca refuza, continui pe acelasi branch.

### STOP 2b — Machete inainte de cod (Fazele 4 si 5)
Ce a decis Roland: D4, D5, D9. Valorile de detaliu de mai jos marcate **[DE CONFIRMAT]** sunt implicite propuse de planificator, NU decise de Roland. Inainte de a scrie cod pentru meniu si Marcaje:
- [x] Deseneaza in `docs/mockups/meniu-si-marcaje.md` (ASCII, latime 360 px) : antetul cu ☰ si titlul sectiunii, ecranul meniului (grila + cautare + sectiuni), panoul Marcaje, formularul, un chenar desenat. Fiecare valoare implicita apare marcata [DE CONFIRMAT].
- [x] Le prezinti lui Roland (AskUserQuestion pentru valorile [DE CONFIRMAT], max 3 pe runda, recomandarea prima). Codul incepe doar dupa confirmare. Macheta confirmata se comite.

Valori [DE CONFIRMAT] cunoscute: pozitia butonului 📍 (stanga-jos) · titlul sectiunii in antet · sectiunea „Setări” in meniu · cele 5 butoane ale barei de jos raman neschimbate · limita de 500 de marcaje · „Golește tot” sterge si de pe server (toate dispozitivele) sau doar local · numele fisierului exportat · **autorul marcajului** (recomandat: la prima pornire a comutatorului se cere un nume scurt, ex. „Roland”, „Mama”, „Tata”, retinut pe dispozitiv si salvat in campul `autor` al fiecarui marcaj, ca sa se stie cine a cerut ce; fara cont si fara parola) · cine poate sterge marcajele altcuiva. (Rezolvat: toti utilizatorii pot pune marcaje — D10.)

### FAZA 4 — Meniu ☰ + grila (D4)
**Fapte din cod (2026-12-02):**
- Bara de tab-uri: `public/index.html` ~1720–1800, `<nav class="tabs-wrapper" id="tabsWrapper">` → `#tabsBar`, 24 `.tab[data-tab]` grupate prin `.tab-sep` (Sâmburoase, Semințoase, Arbuști, Altele, Glosar). Continutul e in `.tab-content` cu `id` = `data-tab`.
- Comutarea tab-urilor depinde de elementele `.tab[data-tab]`: `public/app.js:37` (handler click), `:212`, `:258`, `:334`, `:373` (cautare / recente), `:6320`, `:6423`, `:6428`.
- Bara de jos: `public/index.html` ~29161, `<nav class="bottom-bar">` cu Calculator, Jurnal, Calendar, Meteo, Export.
- Module: `openModal(...)` pentru ask, calendar, calculator, checklist, costs, diagnose, gallery, inspection, jurnal, meteo, planner, treemap, comparator.

**Reguli pentru build (valabile si in Faza 5) — din cauza minificatorului regex:**
- Niciun `<script>` inline nou in `index.html`: tot JS-ul nou merge in `public/app.js`.
- In CSS-ul nou din `index.html`: niciun `+` sau `-` binar in `calc()`. Foloseste variabile CSS calculate altfel (ex. `padding-bottom: max(12px, env(safe-area-inset-bottom))`, sau o variabila `--sab: env(safe-area-inset-bottom)` aplicata pe doua proprietati separate), ori pune regula respectiva intr-un fisier CSS extern doar daca e strict necesar.
- Dupa deploy-ul de preview: descarca HTML-ul servit si verifica cu grep ca regulile noi (selectori + `env(safe-area-inset-...)`) au supravietuit minificarii.

**Inventar inainte de cod (in jurnal):**
- [x] Toate referintele la tab-uri: grep `\.tab\b`, `data-tab`, `tabsBar`, `tabsWrapper`, `tab-sep`, `tab-icon` in `public/app.js` + `public/index.html` + CSS.
- [x] **Comportamente legate de CLICK pe tab (nu de activare):** ex. `app.js:6320` asculta click pe tab-ul `azi`. Cand bara dispare, astfel de listener-e mor fara eroare. Fiecare se listeaza si se muta in `activateTab` (sau intr-un hook apelat de el).
- [x] Toate modulele REALE: fiecare `id="modal-*"` + fiecare apel `openModal(...)` + fiecare buton care deschide ceva (inclusiv Export PDF). Nu hardcoda un numar; meniul arata exact inventarul.
- [x] Tabel de paritate „inainte / dupa” per tab si per modul (ce se intampla la deschidere: incarcari de date, randari, focus), completat in Faza 7.

**Cerinte:**
- [x] **Refactor fara pierderi:** extrage logica din handler-ul de la `app.js:37` intr-o functie unica `activateTab(id)`. Toate cele 8 locuri de mai sus folosesc `activateTab` in loc sa caute sau sa dea click pe `.tab[data-tab]`. ID-urile tab-urilor NU se schimba (cautarea, recentele, starea salvata si legaturile interne raman valide).
- [x] **Antet:** buton ☰ (min 44×44 px, `aria-label="Meniu"`, `aria-expanded`, `aria-controls`) + titlul sectiunii curente (lipsind bara de tab-uri, utilizatorul trebuie sa stie unde e: ex. „🍒 Cireș”).
- [x] **Ecranul meniului:** overlay pe tot ecranul, `role="dialog"`, `aria-modal="true"`, focus trap, inchidere cu ✕ / Esc / butonul Inapoi de pe Android (`history.pushState` la deschidere + `popstate` la inchidere) / tap pe un card.
  - Sus: camp de filtrare (filtreaza cardurile dupa nume, fara diacritice obligatorii: „cires” gaseste „Cireș”). Accesul la cautarea existenta in continut (`#searchPanel`) ramane.
  - Sectiuni: **Principal** (Azi, AI, Plan Livadă) · **Module** (toate modulele din inventar + Export PDF) · **Specii** pe 4 grupe (Sâmburoase, Semințoase, Arbuști, Altele) · **Referință** (Glosar) · **Setări** (comutatorul „Mod marcaje” din Faza 5 + ce setari exista deja, ex. tema).
  - Grila: `display:grid; grid-template-columns: repeat(auto-fill, minmax(96px, 1fr))` → 3 coloane la 360 px; card = iconita + eticheta ≥ 16 px, inaltime ≥ 72 px; cardul activ evidentiat; doar variabile CSS (fara culori hardcodate), mod intunecat corect.
- [x] **Bara de jos ramane** (cele 5 butoane actuale). Bara orizontala de tab-uri se scoate din DOM DOAR dupa ce refactorul `activateTab` e testat.
- [x] **Android + iPhone:**
  - `<meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover">` (pastreaza `user-scalable=yes`: zoom-ul ramane permis).
  - `env(safe-area-inset-top/bottom/left/right)` pe antet, overlay, bara de jos si butonul 📍 (notch, Dynamic Island, bara de gesturi).
  - Inaltime cu `100dvh` (fallback `100vh`); blocarea scroll-ului din spate cand meniul e deschis (`overflow:hidden` pe body + `overscroll-behavior: contain` pe overlay); fara `:hover` ca singura indicatie; `-webkit-tap-highlight-color` controlat; `prefers-reduced-motion` respectat.
  - Inputul de filtrare cu `font-size: 16px` (altfel iOS face zoom automat la focus).
  - Testat si in modul PWA instalat (standalone) si in landscape.
- [x] **Teste:** `npx vitest run` = baseline; `node --check public/app.js`; Playwright pe preview (Faza 7).

### FAZA 5 — Marcaje: pin + chenar + sincronizare (D5, D9)
**Model:** ITP (pin la click, 4 tipuri 💡 vreau / ✏️ schimbă / ❌ nu / ❓ întrebare, nota ≤ 2000 caractere, localStorage, export JSON `versiune: 1`). In Livada: JS vanilla (fara React), plus **chenar** si **sincronizare**.

**Frontend (`public/app.js` + CSS in `public/index.html`):**
- [x] **Activare:** comutator „Mod marcaje” in ☰ → Setări; stare in `localStorage["livada-marcaje-on"]`. Oprit → nimic vizibil, niciun listener activ.
- [x] **Buton plutitor** `📍 Marcaje · N` (stanga-jos, deasupra barei de jos, cu safe-area). Deschide un panou: „+ Pin”, „+ Chenar”, „⬇ Descarcă (.json)”, „🗑 Golește tot” (confirmare in aplicatie, NU `confirm()` nativ), lista „Pe ecranul ăsta (n)” / „Pe alte ecrane (n)”. Tap pe un rand → deschide tab-ul sau fereastra respectiva + derulare la marcaj.
- [x] **Adaugare pin:** overlay semitransparent, text „Atinge locul · ✕ renunță”, tap → pin numerotat + formular (tip obligatoriu, nota obligatorie, contor 0/2000, Renunță / Salvează).
- [x] **Adaugare chenar:** overlay cu `touch-action: none`, Pointer Events (`pointerdown` / `pointermove` / `pointerup` + `setPointerCapture`), merge identic cu degetul si cu mouse-ul. Dreptunghi trasat live; sub 16×16 px → devine pin. Dupa ridicarea degetului → acelasi formular. Chenarul e desenat cu contur in culoarea tipului + numarul in colt.
- [x] **Ancorare robusta:** fiecare marcaj retine `ecran` (`tab:<id>` sau `modal:<nume>`), `selector` (cel mai apropiat element cu `id` sau atribut stabil; fallback: cale `nth-of-type` sub `.tab-content` / modal), `text_ancora` (primele ~40 de caractere vizibile), `zona` relativa la element (`x_rel`, `y_rel`, `w_rel`, `h_rel`; la pin w/h = 0), `viewport` (w, h). Redesenare la scroll, resize, rotire, schimbare de tab, deschidere/inchidere de fereastra (`requestAnimationFrame`, fara layout thrashing). Ancora negasita → marcajul apare in lista cu „⚠ locul nu mai exista”, nu dispare.
- [x] **Editare / stergere:** tap pe pin/chenar → formular cu Editează / Șterge.
- [x] **Securitate:** nota se afiseaza DOAR cu `textContent` (niciodata `innerHTML`); lungimi limitate si pe client.
- [x] **Stocare:** localStorage intai (functioneaza offline), apoi sincronizare cu `/api/marcaje`: la pornire (GET + imbinare), la fiecare modificare (POST, cu debounce) si la evenimentul `online` (coada offline). Imbinare dupa `id` + `actualizat_la` (castiga cel mai nou); stergerile ca tombstone (`sters: true`) ca sa nu reapara de pe alt dispozitiv.
- [x] **Export JSON:** `marcaje-livada-AAAA-LL-ZZ.json`, compatibil cu ITP + campuri noi:
```json
{
  "versiune": 1,
  "generat_la": "2026-12-02T10:00:00+02:00",
  "origine": "https://livada-mea-psi.vercel.app",
  "marcaje": [
    {
      "nr": 1, "id": "m_…", "tip": "schimba", "nota": "…",
      "forma": "chenar",
      "ecran": "tab:cires",
      "selector": "#cires .section:nth-of-type(3) table",
      "text_ancora": "Calendar tratamente",
      "zona": { "x_rel": 0.10, "y_rel": 0.20, "w_rel": 0.60, "h_rel": 0.25 },
      "viewport": { "w": 360, "h": 800 },
      "dispozitiv": "mobil",
      "autor": "Roland",
      "creat_la": "…", "actualizat_la": "…"
    }
  ]
}
```

**Backend `api/marcaje.js` (Edge, dupa modelul `api/journal.js`):**
- [x] `export const config = { runtime: "edge" }`; `checkOrigin` + `rateLimit` + `corsHeaders` din `_auth.js`; `withTimeout` din `_timeout.js`.
- [x] GET → lista; POST → imbinare (validare stricta: `id` string ≤ 40, `tip` ∈ {vreau, schimba, nu, intrebare}, `forma` ∈ {pin, chenar}, `nota` ≤ 2000, `ecran` ≤ 80, `selector` ≤ 300, `text_ancora` ≤ 80, `autor` ≤ 30 (optional), numere in [0, 1] pentru `zona`, date ISO); limita body 100 KB (413); maxim 500 de marcaje; DELETE → golire (tombstone global sau stergere cheie).
- [x] **Cheie Redis separata pe mediu:** `livada:marcaje` in productie, `livada:marcaje:preview` in rest. Testele de pe preview NU scriu in datele de productie. ATENTIE: daca `process.env.VERCEL_ENV` nu e expus pe Edge, conditia `!== "production"` ar trimite si productia pe cheia de preview. Fa conditia pozitiva (`VERCEL_ENV === "production"` → cheia de productie) SI confirma la primul deploy de preview ce valoare vede ruta (camp temporar `env` in raspunsul GET pe preview, scos inainte de merge). Daca variabila lipseste → STOP si raportezi.
- [x] `tests/marcaje.test.js` (stilul testelor existente, router de fetch mock): OPTIONS, origin respins, GET gol, POST valid, POST invalid (fiecare camp), 413, imbinare (mai nou castiga), tombstone, limita de 500, cheia preview vs productie.
- [x] `sw.js`: confirma ca `/api/` ramane network-only (`public/sw.js:99`) → nimic de schimbat.
- [x] Actualizeaza tabelul API din `CLAUDE.md` (randul `marcaje.js`).

### FAZA 6 — `/nativ` (ultima, commit separat)
- [x] Ruleaza `/nativ` (instalare) pe structura curata. Plan verificat pe 2026-12-02: creeaza `.claude/nativ.json`, `.claude/scripts/*` (5), `.claude/rules/00_nativ.md`, `.meta/{profile,resume,decisions}.yaml`, `.meta/schemas/*` (3), `RUNBOOK.md`, `.claude-outputs/README.md`; adauga hook-urile SessionStart + Stop in `.claude/settings.local.json` si un bloc `nativ` in `.gitignore`; sare peste `ISSUES.md` (exista).
- [x] `.meta/resume.yaml` → starea reala dupa restructurare; `.meta/decisions.yaml` → indexul catre `docs/decisions/` + memoria.
- [x] `verifica.py` → scor ≥ 90. Comenzi de proiect propuse prin AskUserQuestion (recomandat: verificare modele AI, procesare marcaje exportate).
- [x] Commit `chore(nativ): ...` doar cu fisierele urmarite (`.meta/` neautomat, `RUNBOOK.md`, `.gitignore`).

### FAZA 7 — Verificare finala pe preview (Playwright)
- [x] Push pe branch → deploy de preview Vercel (sau `vercel` preview). Asteapta READY; build-ul de preview trebuie sa treaca (`npm run build` ruleaza acolo).
- [x] Playwright pe URL-ul de preview, cu doua profiluri: **Android** 360×800 (touch) si **iPhone** 390×844 (touch). Playwright MCP ruleaza de regula doar Chromium: un test la 390 px in Chromium NU e o verificare iPhone. Daca WebKit nu e disponibil, profilul iPhone se raporteaza `[NEVERIFICAT automat — doar Chromium 390 px]`, iar acceptarea pentru iPhone e testul lui Roland pe telefonul real (STOP 3).
  - fiecare din cele 24 de sectiuni se deschide din ☰ si afiseaza continutul corect (titlul din antet = sectiunea);
  - fiecare modul din inventarul Fazei 4 se deschide din ☰; cele 5 butoane din bara de jos functioneaza ca inainte;
  - tabelul de paritate „inainte / dupa” (Faza 4) e complet: ce facea un tab sau un modul inainte face si acum;
  - HTML-ul servit contine regulile CSS noi intacte dupa minificare (grep);
  - cautarea in continut + „cautari recente” duc la tab-ul corect (`activateTab`);
  - butonul Inapoi inchide meniul; filtrul „cires” gaseste „Cireș”;
  - Marcaje: pornire comutator → pin + chenar (drag) → editare → stergere → reload (persista) → al doilea context de browser vede marcajele (sync) → export JSON valid;
  - 0 erori in consola, 0 cereri esuate (in afara celor asteptate).
- [x] Capturi de ecran: meniu deschis (Android + iPhone), un chenar desenat, panoul Marcaje.
- [x] Teste: `npx vitest run` → baseline + testele noi, 0 FAIL. CI GitHub verde pe branch. — local 308/308; CI ruleaza doar pe `main` (vezi jurnal)
- [x] **STOP 3:** raport catre Roland cu URL-ul de preview + capturile + rezumatul. Il rogi sa incerce pe telefonul lui. Astepti „da” pentru productie.

### FAZA 8 — Productie (doar dupa „da”)
- [ ] `git checkout main && git merge --no-ff chore/restructurare-2026-12 && git push origin main` (auto-deploy). Verifica deploy-ul READY.
- [ ] Smoke pe productie: pagina 200, `/api/ping` (`stale:false`), `/api/ai-status`, `/api/marcaje` GET 200, meniul ☰ pe 360 px.
- [ ] Rollback daca e nevoie: promote pe deploy-ul anterior din Vercel sau revert pe merge-commit (fara force push).
- [ ] Actualizeaza `ISSUES.md` (jurnal), `docs/CHANGELOG.md`, `CLAUDE.md` (status), memoria proiectului (o intrare `project_restructurare_202612.md` + o linie in `MEMORY.md`).
- [ ] Sterge acest fisier `restructurare.md` doar dupa ce Roland confirma; jurnalul de mai jos se copiaza intai in `docs/CHANGELOG.md`.

---

## 7. Criterii de acceptare (toate obligatorii)

1. Toate testele trec; numarul >= baseline-ul din Faza 0 (+ testele noi pentru `marcaje`).
2. Fazele 0–3 nu modifica nicio cale inghetata (dovada: `git diff --stat` gol).
3. Zip-ul exista in `C:\Proiecte\_Arhiva\`, are acelasi numar de fisiere ca sursa si e notat in jurnal.
4. Niciun pointer rupt (grep-ul din Faza 2 = 0 rezultate necorectate).
5. Fiecare sectiune si fiecare modul din inventar se deschide din meniul nou: verificat automat pe Android (Playwright 360 px) si pe iPhone prin testul real al lui Roland (sau WebKit, daca e disponibil).
6. Marcaje: pin + chenar + editare + stergere + persistenta + sync + export, verificate e2e pe preview; productia nu contine date de test.
7. `CLAUDE.md` ≤ ~10 KB, fara pierdere de informatie (totul se regaseste in `docs/`).
8. `docs/audit/AUDIT_UPGRADE_2026-12.md` acopera toate cele 12 categorii, cu dovezi.
9. `/nativ verifica` ≥ 90/100.
10. Productia atinsa doar dupa „da”-ul lui Roland; smoke verde.

---

## 8. Raport final catre Roland (format)

```
BRANCH / MERGE:   chore/restructurare-2026-12 → main (<commit>) | tag inapoi: pre-restructurare-2026-12
TESTE:            <inainte> → <dupa> (0 FAIL) | CI: <verde/rosu>
ARHIVA:           C:\Proiecte\_Arhiva\Livada_<data>.zip (<N> fisiere, <MB>)
STERSE / MUTATE:  <numar + lista scurta>; spatiu eliberat <MB> (fara node_modules)
DOCUMENTE:        CLAUDE.md <KB inainte> → <KB dupa>; docs/ROADMAP.md (<N> itemi); docs/decisions/ (<N>)
AUDIT:            docs/audit/AUDIT_UPGRADE_2026-12.md — top 10 upgrade-uri: …
MENIU:            ☰ + grila — verificat Android 360 + iPhone 390 (capturi: …)
MARCAJE:          pin + chenar + sync — verificat e2e (capturi: …)
NATIV:            scor <inainte> → <dupa>/100
DE FACUT DE TINE: <ex. incearca pe telefon, porneste „Mod marcaje”>
```

---

## 9. Jurnal de executie (completeaza dupa fiecare faza)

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
