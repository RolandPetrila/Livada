# ADR 010 — Sanitizare raspunsuri AI (escape + DOMPurify)

**Status:** ACTIVA  
**Data:** 2026-03-27

## Context
Raspunsurile AI pot contine HTML prin prompt injection (audit T2 CRITIC-4).

## Decizie
`sanitizeAI()`: escape HTML inainte de formatarea markdown; DOMPurify fixat pe `@3` (pin recomandat `@3.3.3`), cu mesaj vizibil daca lipseste. Datele utilizatorului se afiseaza cu `escapeHtml` / `textContent`.

## Alternative respinse
—

## Consecinte
Orice continut nou introdus de utilizator (ex. notele Marcajelor) se afiseaza DOAR cu `textContent`.

## Sursa
`PLAN_DECISIONS.md` (XSS sanitize); memorie `project_audit_securitate_20260407.md` (H6)
