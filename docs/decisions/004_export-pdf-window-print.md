# ADR 004 — Export PDF prin window.print()

**Status:** ACTIVA  
**Data:** 2026-03-27

## Context
Nevoie de fise tiparibile fara dependinte externe.

## Decizie
`window.print()` cu `@media print` (plus fise dedicate `printFisa` / `printSpeciesReport`).

## Alternative respinse
jsPDF (~200 KB, dependinta externa).

## Consecinte
Aspectul PDF depinde de browser; zero cod de intretinut pentru generare.

## Sursa
`PLAN_DECISIONS.md` (T1 — Export PDF)
