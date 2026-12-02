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
Calitatea I–Z ramane de verificat (ROADMAP CONT-1).

## Sursa
`PLAN_DECISIONS.md` (Decizia initiala cercetare, Cercetare directa, C1/C2, Afin); memorii `feedback_cercetare.md`, `reference_gemini_documentatie.md`; `CLAUDE.md` „Continut per specie”
