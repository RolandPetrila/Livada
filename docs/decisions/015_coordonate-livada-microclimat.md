# ADR 015 — Coordonatele reale ale livezii si microclimatul

**Status:** ACTIVA  
**Data:** 2026-04-12 (ICON-EU: 2026-04-26)

## Context
Coordonatele vechi (centrul Nadlacului, 46,17 / 20,75) erau la ~2,6 km de livada.

## Decizie
LAT 46.164779, LON 20.716786, 89 m. Mures la ~270 m. Offset de microclimat −1,5 °C aplicat prin pragul de 3,5 °C (ADR 014). Model meteo primar: ICON-EU 2,2 km (`models=icon_seamless`).

## Alternative respinse
Coordonatele centrului orasului; model GFS generic (~28 km).

## Consecinte
Un senzor local (V3-N14, ROADMAP) ar inlocui offset-ul estimat.

## Sursa
memorie `project_localizare_livada.md`; `CLAUDE.md` „Localizare”, „Imbunatatiri prognoze”
