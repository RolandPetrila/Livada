# ADR 021 — Meteo: Open-Meteo (fara cheie) + Yr.no secundar

**Status:** ACTIVA (inlocuieste OpenWeatherMap cu cheie in localStorage, 2026-03-27)  
**Data:** 2026-03-28 (S7)

## Context
OpenWeatherMap cerea o cheie introdusa de utilizator in localStorage.

## Decizie
Open-Meteo (gratuit, fara cheie) = sursa principala; Yr.no / met.no = sursa secundara de comparatie; NASA POWER pentru GDD. Variabila `OPENWEATHER_API_KEY` stearsa din Vercel (2026-10-27).

## Alternative respinse
OpenWeatherMap cu cheie in localStorage.

## Consecinte
Zero configurare pentru utilizatori.

## Sursa
`PLAN_v3.md` 4.0; `PLAN_DECISIONS.md` (Meteo API Key); `CLAUDE.md` „Dependente externe”; `ISSUES.md` jurnal
