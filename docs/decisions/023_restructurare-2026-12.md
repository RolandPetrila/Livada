# ADR 023 — Restructurare 2026-12: curatenie, meniu ☰, Marcaje, /nativ

**Status:** ACTIVA (in executie pe branch `chore/restructurare-2026-12`)  
**Data:** 2026-12-02

## Context
Proiectul strânsese documente vechi, duplicate si fisiere de o singura folosinta (~3–4 MB, in afara de `node_modules`). Bara orizontala cu 24 de tab-uri era greu de folosit pe telefon. Roland a cerut o functie de marcaje pe ecran (modelul din `C:\Proiecte\Statistica ITP`), ca sa poata indica precis ce vrea schimbat. Deciziile D1–D10 au fost confirmate de Roland in 3 runde de intrebari, pe 2026-12-02.

## Decizie
| # | Tema | Decizia |
|---|------|---------|
| D1 | Scop | Curatenie + `/nativ` + raport audit/upgrade (doar citire), plus meniu ☰ si Marcaje (cerute explicit). Curatenia nu schimba nicio functie. |
| D2 | Fisiere care NU sunt in git | Arhiva zip in `C:\Proiecte\_Arhiva\Livada_<AAAA-LL-ZZ>.zip` (in afara proiectului), verificata, apoi stergere. Rapoartele inca folosite din `.claude-outputs/` se muta in `docs/` (in git). `.claude-outputs/vercel_envs.json` se sterge fara sa fie deschis si fara sa intre in zip. |
| D3 | `99_Plan_vs_Audit/` (18 documente) | Itemii nerezolvati se extrag in `docs/ROADMAP.md`, deciziile in `docs/decisions/*.md`. Extrasul i se arata lui Roland, apoi originalele se sterg (raman in istoricul git). |
| D4 | Meniu | Buton ☰ in antet care deschide un ecran cu grila de carduri pe categorii + cautare. Bara de jos ramane. Bara orizontala de 24 de tab-uri dispare. Adaptat pentru Android si iPhone (Safari + PWA instalat). |
| D5 | Marcaje | Pin + chenar (tras cu degetul sau mouse-ul) + 4 tipuri + nota, pe orice tab si fereastra. Sincronizare prin Redis (telefon ↔ PC). Export JSON pastrat. |
| D6 | Siguranta | Totul pe branch separat. Fiecare faza: teste + deploy de preview + verificare Playwright pe mobil. In `main` (productie) ajunge doar dupa verificare SI confirmarea lui Roland. |
| D7 | Documentatie | `CLAUDE.md` subtiat la ~8–10 KB. Istoricul trece in `docs/CHANGELOG.md`, deciziile in `docs/decisions/`. `README.md` rescris dupa starea reala. Nicio informatie pierduta, doar mutata. |
| D8 | `content/` si `tools/` | Raman cele 20 de specii + Glosar. O ciorna se sterge doar daca se dovedeste ca textul ei e deja in fisierul final (sau in tab-ul aplicatiei); altfel i se arata lui Roland. Din `tools/` ramane doar `md_to_html.py`, mutat in `scripts/`. Memoria workflow-ului Gemini se corecteaza. |
| D9 | Vizibilitate Marcaje | Ascuns implicit. Se porneste din meniul ☰ cu comutatorul „Mod marcaje”, retinut pe fiecare dispozitiv (localStorage). Fara parola (ADR 009 ramane valabil). |
| D10 | Cine pune marcaje | Toti cei care folosesc aplicatia (Roland + parintii): oricine porneste comutatorul poate adauga, edita si sterge marcaje; toate se sincronizeaza in aceeasi lista. |

## Alternative respinse
- Stergerea directa a fisierelor locale, fara arhiva (pierdere definitiva).
- Pastrarea barei de tab-uri alaturi de meniu (aglomerare pe 360 px).
- Marcaje doar locale, ca in ITP (nu ar ajunge de pe telefon pe PC).
- Marcaje vizibile mereu sau protejate cu parola (contrar ADR 009).
- Rescrierea istoricului git ca sa scada `.git` (interzisa).

## Consecinte
- Tag de intoarcere: `pre-restructurare-2026-12` (pe `a902396`).
- Arhiva fisierelor locale: `C:\Proiecte\_Arhiva\Livada_2026-12-02.zip` (99 fisiere, verificata).
- Ruta noua `/api/marcaje` (Edge), cu cheie Redis separata pe preview si productie.
- Detaliile de interfata marcate [DE CONFIRMAT] se decid la STOP 2b, inainte de cod; macheta confirmata se comite in `docs/mockups/`.
- Jurnalul de executie se copiaza in `docs/CHANGELOG.md` la final.

## Sursa
`restructurare.md` (planul de executie, sectiunea 2), confirmat de Roland 2026-12-02; ADR cerut explicit de Roland la STOP 2 (2026-12-02).
