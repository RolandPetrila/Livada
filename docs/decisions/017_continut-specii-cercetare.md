# ADR 017 — Continutul pe specii: cercetare Claude Code + structura A–Z

**Status:** ACTIVA  
**Data:** 2026-03-27 (I–M adaugate 2026-04-08)

## Context
Test comparativ pe Cais (Claude Code vs Claude.ai): Claude Code mai profund tehnic, Claude.ai mai accesibil si cu soiuri locale.

## Decizie
- Claude Code face toata cercetarea, in stilul accesibil Claude.ai, cu soiuri locale Arad/Nadlac cautate activ.
- Structura A–Z per specie (A–H scrise in Claude Code; I–Z generate de Gemini CLI ca DRAFT, validate de Claude Code); Z = glosar comun.
- Mar Florina: sectiunea C dublata (C1 spalier, C2 vas). Afin: sectiune speciala de acidifiere a solului (pH Nadlac 7–8).
- `Gemini_Documentatie/` = exclusiv local, niciodata in git (arhivat 2026-12-02 in `C:\Proiecte\_Arhiva\Livada_2026-12-02.zip`).
- Sursa textelor din aplicatie: `content/*.md` → `scripts/md_to_html.py`.

## Alternative respinse
Claude.ai face tot; varianta mixta; tab separat pentru spalier vs vas.

## Consecinte
Calitatea I–Z ramane de verificat (ROADMAP CONT-1). Definitiile si sabloanele per sectiune (A–M) erau in `content/Plan_Cercetare_Specii.md`, sters 2026-12-02 (itemii deschisi → ROADMAP CONT-1..3); textul ramane in istoricul git (tag `pre-restructurare-2026-12`). Convertorul MD → HTML: `scripts/md_to_html.py` (iesire in `scripts/html_output/`, ignorat de git; lista de specii din script are doar primele 6 — se extinde la nevoie). **Audit 2026-12:** regex-ul scriptului recunoaste doar sectiunile A–G (`md_to_html.py:74`), iar tab-urile din aplicatie contin doar A–H (I–Y lipsesc, 11 specii au A–H invechit) → ROADMAP AU-3-1, AU-3-2.

## Amendament 2026-12-03
Sectiunile I–Y sunt in aplicatie ca fragmente la cerere (ADR 024). La 11 specii (Migdal, 4× Par, 2× Mar, Zmeur, Mur, Afin, Alun) tab-urile aveau o versiune veche, scurta, a A–H (scrisa 2026-03-27, ~25–50% din textul MD rescris 2026-04-07, doar ~5% din paragrafe comune). Aceste A–H se genereaza acum din `content/*.md` (`md_to_html.py --ah`, lista `AH_GENERATE`); sectiunile scrise de mana din afara A–H (Afin „Acidifiere Sol”, „Surse”) raman. Testul `tests/specii-iy.test.js` pica daca tab-urile generate nu mai corespund MD-ului.

## Sursa
`PLAN_DECISIONS.md` (Decizia initiala cercetare, Cercetare directa, C1/C2, Afin); memorii `feedback_cercetare.md`, `reference_gemini_documentatie.md`; `CLAUDE.md` „Continut per specie”
