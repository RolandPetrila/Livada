# ADR 014 — Praguri de inghet sezoniere (3,5 °C / −10 °C)

**Status:** ACTIVA  
**Data:** 2026-04-22 (commit `a0aa022`), gradient iarna 2026-04-23

## Context
Microclimat de lunca la 270 m de Mures: −1,5 °C fata de prognoza generica. Frontend-ul compara temperatura bruta cu 0 °C si utilizatorul vedea „2 °C” cand in livada erau 0 °C.

## Decizie
- Martie–mai si septembrie–noiembrie: prag 3,5 °C pe temperatura resimtita sau punct de roua < 0 (bruma).
- Decembrie–februarie: prag sever −10 °C (rodiu, kaki in repaus), cu tranzitie liniara 29 nov–15 dec si 15 feb–15 mar.
- Card meteo: alerta la `apparent_temperature ≤ 2 °C`; prognoza: chenar albastru la `apparent_temperature_min < 3,5 °C`.
- Consens multi-model (ICON-EU, ECMWF, GFS) foloseste pragul dinamic; se extinde si la vant ≥ 70 km/h si canicula ≥ 38 °C.

## Alternative respinse
Comparatie `temperature_2m` cu 0 °C.

## Consecinte
Orice schimbare de prag se aplica in TOATE blocurile (orar, nopti consecutive, multi-model).

## Sursa
memorie `project_frost_logic_20260422.md`; `CLAUDE.md` „Imbunatatiri frost”, „Audit alerte” #6
