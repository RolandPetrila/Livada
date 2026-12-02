# RUNBOOK — ce faci când ceva nu merge (Livada)

> O pagină, pentru urgențe și pentru oricine preia proiectul. Context: `CLAUDE.md` · stare: `.meta/status.yaml` · pași următori: `.meta/resume.yaml`.

## Cine ce face

| Cine | Rol |
| --- | --- |
| Roland Petrila | Proprietarul livezii și al proiectului; decide ce intră în producție (`main`). |
| Claude | Ține ordinea (hartă, ISSUES, plan, memorie); nu trimite nimic în afară fără confirmare. |

## Urgențe

| Situație | Ce faci |
| --- | --- |
| Harta sau `.meta/` nu mai corespund cu folderele | Din rădăcina proiectului: `python -I ".claude/scripts/genereaza_harta.py"`, apoi `python -I ".claude/scripts/sincronizeaza_meta.py" --hud`. Rulează și automat la pornirea sesiunii și la finalul fiecărui răspuns. |
| Aplicația de pe telefon arată eroare după un deploy | Vercel Dashboard → Deployments → deploy-ul anterior → **Promote** (rollback instant); sau `git revert <commit>` + push pe `main`. Fără `push --force`. |
| „AI indisponibil” | Panoul AI din aplicație arată furnizorul căzut; apel real de chat la furnizor, apoi schimbi DOAR `MODELS` în `api/_ai.js` (ADR 016). |
| Alertele meteo nu se mai actualizează | `GET /api/ping` → `cron.stale`; cron-urile sunt în `vercel.json` (12 zilnice). GitHub orar e oprit intenționat (ADR 013). |
| Marcajele nu se sincronizează | `GET /api/marcaje` (prod: cheia `livada:marcaje`; preview: `livada:marcaje:preview`); pe telefon datele rămân în localStorage și se retrimit la revenirea online. |
| Revenire totală la starea dinainte de restructurare | Tag `pre-restructurare-2026-12`; fișierele locale arhivate: `C:\Proiecte\_Arhiva\Livada_2026-12-02.zip`. |
| Un fișier a dispărut sau a fost stricat | `git status` și `git log --oneline -5`; restaurarea (`git restore <fișier>`) doar după ce verifici ce se pierde. |
| Claude „nu-și mai amintește” | Memoria e pe laptop: `~/.claude/projects/C--Proiecte-Livada/memory/`. |
| Laptop schimbat | Instalezi Python 3.10+ și Claude Code; deschizi proiectul; `python -I ".claude/scripts/verifica_dependinte.py"` arată ce lipsește. |

## Secrete (doar unde sunt, niciodată valorile)

- Chei API: variabilele de mediu Windows (sistemul central de chei), niciodată în fișierele proiectului.
- Fișiere sensibile detectate la instalare: 4 (lista e în `.claude/nativ.json` → `fisiere_sensibile`). Claude nu le deschide.

## Contacte

Furnizori (conturi gratuite): Vercel (hosting + cron + Blob), Upstash (Redis), Groq, Google AI Studio, Mistral, xAI, Pl@ntNet, Plant.id. Detalii conturi: memoria proiectului (`reference_accounts.md`).
