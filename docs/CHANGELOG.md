# CHANGELOG — Livada Mea Dashboard

> Istoricul proiectului. Sectiunile istorice din `CLAUDE.md` (status sesiuni, performanta, frost/prognoze, audituri rezolvate, V2/V3) se muta aici in Faza 2 a restructurarii 2026-12.
> Ce urmeaza: `docs/ROADMAP.md`. Decizii: `docs/decisions/`.

---

## Reconciliere planuri vechi (2026-12-02, restructurare Faza 1d)

Itemii din `99_Plan_vs_Audit/` care erau marcati deschisi in planurile vechi, dar sunt **livrati** intre timp. Dovada = functia gasita in cod pe 2026-12-02 (`fisier:linie`). Originalele planurilor: istoric git, tag `pre-restructurare-2026-12`.

### V3 (2026-04-15) → livrat

| ID | Item | Dovada |
|---|---|---|
| V3-E1 | Volum rezervor configurabil la calculatorul de doze (nu mai e fix 10 L) | `getSavedTankVolume` `public/app.js:635`, cheie `livada:tank-volume` |
| V3-E2 | Cautare in textul continutului (nu doar titluri) | `buildSearchIndex` `public/app.js:240` |
| V3-E4 | Cost agregat tratamente | `openCostTracker` `public/app.js:8751` |
| V3-E6 | Timeline specie editabil | `renderSpeciesTimeline` `public/app.js:2782` |
| V3-N1 | Introducere vocala in jurnal | `startVoiceInput` `public/app.js:7350` |
| V3-N3 | GDD + ore de frig | `calculateGDD` `:6634`, `calculateChillHours` `:6735` |
| V3-N4 | Citire cu voce (TTS) a alertelor si raspunsurilor AI | `speakText` `public/app.js:7253` |
| V3-N7 | Harta livezii interactiva + inventar pomi | `renderTreeMap` `public/app.js:7642` |
| V3-N8 | Servicii locale Nadlac | acoperit de sectiunea Y „Resurse, furnizori” in toate cele 20 de specii (`content/*.md`, verificat cu grep pe titluri) |
| V3-T1 | Urmarirea cotelor AI + garda de cota | `api/_quota.js` (`isOverQuota`, `recordAiCalls`) |
| V3-T2 | Rate limit cu fallback in memorie | `rateLimitInMemory` `api/_auth.js:78` |
| V3-T3 | Incarcare lenesa a sectiunilor de specii | `content-visibility: auto` `public/index.html:260,283` (fortify FT11) |
| V3-T4 | Web Push VAPID | `livadaEnsurePushSubscription` `public/app.js:4804` + `api/push-*`; chei VAPID in Vercel (verificat 2026-06-23) |
| V3-T5 | Monitorizarea spatiului localStorage | `checkLocalStorageQuota` `public/app.js:6513` |

### V4 (2026-06-23) → livrat

| ID | Item | Dovada |
|---|---|---|
| V4-I1 | Costuri unificate (jurnal + cost tracker) | `public/app.js:8866` („Jurnal (interventii)” in statistici) |
| V4-I2 | Scaderea automata din stoc la tratament | `decrementStoc` `public/app.js:981` (commit `c55899c`) |
| V4-I3 | `treeId` in jurnal / diagnostic / galerie | `public/app.js:7751` (commit `c55899c`) |
| V4-R1 | Alerta expirare produse din stoc | `public/app.js:8443` (EXPIRAT), `:8458` (toast) |
| V4-R3 | Teste pe rutele fara teste | fortify FT4/FT10: 189 → 277 teste (`docs/audit/FORTIFY_2026-06-24.md`) |
| V4-T4* | Activare Web Push (env VAPID) | errata V4 2026-06-23 |

### V1 / V2 / PLAN_v3 / RAPORT → livrat sau preluat

| Sursa | Item | Stare |
|---|---|---|
| V1 v8–v10 | Toti itemii ✅ (S1–S19, AI1–AI5, V1–V6, N1–N7, T6–T9, SA1–SA6) | livrati (marcaj in document) |
| V1 runda 9 | N8 GDD, N9 planificator, N10 risc boala, N11 ore frig, N12 jurnal vocal, N13 comparator specii, N14 harta, N15 note pom, N16 inspectie, N17 fisa printabila | livrati: `calculateGDD`, `openWeeklyPlanner :2764`, `assessDiseaseRisks :5507`, `calculateChillHours`, `startVoiceInput`, `renderSpeciesComparator :7529`, `renderTreeMap`, `openInspectionChecklist :2765` |
| V1 Faza 7 | T2 rate limit Redis distribuit; T5 teste vitest | livrate (`api/_auth.js`; 264 teste la 2026-12-02) |
| V1 v8 | T11 versionare automata cache SW | livrat (`BUILD_DATE` scris automat de `scripts/update-deploy-date.js`) |
| V1 Faza 7 | T1 coada offline stergere/editare | preluat in ROADMAP ca V3-E7 (PARTIAL) |
| V2 | 25/31 livrati; F4.3, F7.1, F7.2, F7.3, F8.1, F8.4 migrati in V3 (N6, N8, E1, N7, N14, T4); F5.1 inchis (ADR 009) | vezi V3 |
| PLAN_v3 | Fazele 0–5 (5.1–5.16) livrate; 2.6 push → V3-T4; 4.9 fereastra de stropit → spray window (`livada:alert-spray`); 5.17 → V3-T2; 5.18 notificare update → ADR 019; 5.20 timestamp sync → V1 I4; 5.21 → V3-T5; 5.22 → badge cron `public/app.js:6228` | livrate |
| PLAN_v3 | 3.5 multi-user | sarit intentionat (ADR 009) |
| RAPORT 2026-03-27 | Categoriile A/B implementate in S7–S10; din C/D, ulterior livrate: #1 cautare, #8 sync vizibil, #12 inventar pomi, #14 costuri, #17 comparator, #24 voce, #27 lazy, #28 vitest, #29 DOMPurify | livrate; #16 → V4-R2, #19 → V4-I4, #18 → ROADMAP RAP-18 |
| AUDIT_FEEDBACK #10–#14 (martie 2026) | Depanare AI/timeout/CORS/auth | rezolvate in S8–S18; inlocuite de auditurile ulterioare (fortify 2026-06-24, ISSUES 2026-10-27) |
| AUDIT_ALERTE_METEO_20260422 | 8/8 itemi + Web Push VAPID | remediat 2026-04-23 (detalii in `CLAUDE.md` → se muta aici in Faza 2) |
| PLAN_I2_I3_INTEGRARE_20260623 | I2 + I3 | livrat, commit `c55899c` |
| PLAN_REMEDIERE_AI_20261027 | ISSUES #1–#13 | livrat, commit `01eab00` (`ISSUES.md` jurnal) |
| Fortify 2026-06-24 | FT1–FT11 | toate rezolvate (`docs/audit/FORTIFY_2026-06-24.md` Partea 3); `CLAUDE.md` mai spunea „backlog P1–P3 in plan.md” — invechit |
| Audit securitate 2026-04-07 | 23/29 rezolvate; H1 → ADR 011; C3 = actiune Roland (rotire chei, fisier local); M1 fara obiect (ADR 009); M10 aproape rezolvat → ROADMAP SEC-M10 | — |
