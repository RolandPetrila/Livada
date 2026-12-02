# ADR 024 — Sectiunile I–Y ale speciilor: fragmente statice incarcate la cerere + memorie offline

**Status:** ACTIVA  
**Data:** 2026-12-03 (decizia Roland, varianta „La cerere + offline”; audit 2026-12 AU-3-1)

## Context
Toate cele 20 de `content/*.md` au sectiunile A–Y, dar aplicatia afisa doar A–H. Textul I–Y (irigare, polenizare, recoltare, rentabilitate, fenologie Nadlac, sol, clima, asocieri, echipamente, procesare, vanzare legala, fauna, plan multianual, extreme, traditii, furnizori) are ~676 KB markdown, adica ~720 KB HTML. Pus inline, `index.html` ar fi crescut de la ~790 KB la ~1,5 MB minificat.

## Decizie
- Cate un fragment static pe specie: `public/specii/<tab>.html`, cu sectiunile I–Y pliate. Prima linie e markerul `<!--livada-iy:<tab>-->`.
- Generat de `python -I scripts/md_to_html.py --fragmente`, care escapeaza HTML-ul si scrie blocul `SPECII_VERSION`/`SPECII_FILES` in `public/sw.js`. Comanda se ruleaza dupa orice modificare in `content/*.md`. `tests/specii-iy.test.js` pica daca fragmentele nu mai corespund textelor.
- In aplicatie, la finalul fiecarui tab de specie apare blocul „📚 Mai mult: secțiunile I–Y”. Butonul incarca fragmentul (`ensureSpeciiIY` / `loadSpeciiIY` in `app.js`).
- Service worker-ul tine fragmentele in cache-ul `livada-specii-<SPECII_VERSION>`:
  - il umple la instalare si il pastreaza intre deploy-uri cat timp textele raman aceleasi;
  - serveste `/specii/` intai din cache (cache-first);
  - salveaza in cache doar raspunsurile care au markerul, pentru ca rewrite-ul Vercel intoarce `index.html` cu 200 pentru fisierele lipsa.

## Amendament la ADR 001
Regula „continut inline in `index.html`” are o exceptie documentata: fragmentele I–Y. Sectiunile A–H raman inline.

## Alternative respinse
- **Inline pliat:** merge offline imediat si e gasit de cautare, dar dubleaza pagina (+~170 KB transfer comprimat la fiecare actualizare, pagina mai lenta pe telefoanele vechi).
- **Hibrid (4 sectiuni inline, restul la cerere):** doua mecanisme de intretinut.

## Consecinte
- `index.html` nu creste.
- Offline merge dupa prima deschidere a aplicatiei cu internet; verificat in Chrome headless: tab-ul Kaki s-a incarcat offline din cache.
- Cautarea globala gaseste textul I–Y doar dupa ce sectiunile speciei au fost deschise.
- Textul din `content/*.md` e fara diacritice, la fel ca in sursa.
