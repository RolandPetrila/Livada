# ADR 022 — Mod de lucru: executie autonoma; sistemul multi-terminal T1/T2/T3

**Status:** INLOCUITA (sistemul multi-terminal nu mai e folosit)  
**Data:** 2026-03-27 (abandonat ~2026-04)

## Context
Martie–aprilie 2026 proiectul a fost condus cu 3 terminale: T1 executie, T2 audit (`AUDIT_FEEDBACK.md`), T3 orchestrator (`RUNDA_CURENTA.md`, `ORCHESTRATOR_STATUS.md`), cu regulamente `T1/T2/T3_REGULAMENT.md` si ghidul `GHID_UTILIZARE.md`.

## Decizie
- Executie autonoma, Roland intervine doar la decizii majore; deploy dupa fiecare sprint (azi pre-autorizat in `CLAUDE.md`).
- Continutul pe specii s-a scris cu agenti paraleli (cate un fisier MD per specie), iar integrarea in HTML s-a facut secvential (un singur fisier).
- Sistemul multi-terminal a fost abandonat; fisierele lui au fost sterse in restructurarea 2026-12 (raman in istoricul git, tag `pre-restructurare-2026-12`).

## Alternative respinse
Executie pas cu pas.

## Consecinte
Fluxul actual: o sesiune Claude Code + skill-uri (`/onboard`, `/fortify`, `/improve`, `/checkpoint`) + `/nativ` (Faza 6).

## Sursa
`PLAN_DECISIONS.md` (Mod executie, Deploy); `99_Plan_vs_Audit/GHID_UTILIZARE.md`, `T1–T3_REGULAMENT.md`
