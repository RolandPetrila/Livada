# ADR 005 — Tema intunecata/luminoasa prin variabile CSS

**Status:** ACTIVA  
**Data:** 2026-03-27

## Context
Comutare rapida a temei fara flash la reincarcare.

## Decizie
Variabile CSS suprascrise pe `body.light-mode`, alegerea salvata in localStorage. Culorile noi se scriu doar prin variabile CSS (conventie proiect).

## Alternative respinse
—

## Consecinte
Orice componenta noua (meniu ☰, Marcaje) trebuie sa foloseasca variabilele, nu culori hardcodate.

## Sursa
`PLAN_DECISIONS.md` (T1 — Dark/Light mode); `CLAUDE.md` „Conventii cod”
