# Macheta — Meniu ☰ + Marcaje (restructurare 2026-12, Fazele 4–5)

> **Status:** valorile [DE CONFIRMAT] din plan au fost decise AUTONOM pe 2026-12-02, cu varianta RECOMANDATA, la instructiunea lui Roland („fa toate fazele secvential si autonom, fara interventia mea”). Fiecare decizie e marcata **[DECIS AUTONOM — recomandat]** si se poate schimba ulterior fara impact pe date.
> **Decizii Roland (fixe):** D4 meniu ☰ + grila, bara de jos ramane, bara de tab-uri dispare · D5 pin + chenar + 4 tipuri + nota + sync Redis + export JSON · D9 ascuns implicit, comutator „Mod marcaje” in ☰ → Setări, retinut per dispozitiv, fara parola · D10 oricine foloseste aplicatia poate adauga/edita/sterge.
> Latime de referinta: 360 px (Android). iPhone: safe-area pe toate marginile.

## 1. Antetul (inlocuieste bara orizontala de 24 de tab-uri)

```
+------------------------------------------+  <- padding-top: max(12px, safe-area-top)
| [☰]  🍒 Cireș                         [🔍] |  <- la ≤ 480 px titlul = sectiunea curenta
|      100+ pomi • 20 specii • v…           |
|      100+ pomi • 20 specii • v2026-12-02  |
+------------------------------------------+
```

- ☰: 44×44 px, `aria-label="Meniu"`, `aria-expanded`, `aria-controls="navMenu"`.
- Titlul sectiunii curente inlocuieste textul „— Ghid Complet” **[DECIS AUTONOM — recomandat]** (fara rand nou → antetul nu creste).
- **Ajustare la implementare (masurat la 360 px):** cu ☰ + 3 butoane rotunde, textul din stanga avea ~98 px si titlul se taia. Pe ecrane ≤ 480 px titlul devine sectiunea curenta (fara „🌳 Livada Mea”), iar butoanele ☾ (tema) si ⓘ (info) din antet s-au mutat in ☰ → Setări (raman in DOM, folosite din JS). Pe ecrane late: „🌳 Livada Mea — 🍒 Cireș”.
- Cautarea in continut (🔍) ramane in antet, ca inainte.

## 2. Ecranul meniului (overlay pe tot ecranul)

```
+------------------------------------------+
| Meniu                               [✕]  |
| [ 🔎 Caută secțiune sau modul…        ]  |  <- font 16 px (fara zoom iOS)
|------------------------------------------|
| PRINCIPAL                                |
| [🌱 Azi ] [🤖 AI  ] [📋 Plan  ]          |
|                       Livadă             |
| MODULE                                   |
| [🧮 Calc] [📓Jurnal][📅 Calendar]        |
| [🌤 Meteo][📸 Diag.][💬 Întreabă]        |
| [🖼 Galerie][✅ Check-][🗓 Planner]       |
|            list                          |
| [🔍 Tură ][🗺 Hartă ][⚖️ Compa- ]        |
|  inspecție  pomi      rator              |
| [💰 Costuri][📤 Export PDF]              |
| SÂMBUROASE                               |
| [🍒 Cireș][🫒 Vișin][🟠 Cais] ...         |
| SEMINȚOASE · ARBUȘTI · ALTELE            |
| ...                                      |
| REFERINȚĂ                                |
| [📖 Glosar]                              |
| SETĂRI                                   |
| [📍 Mod marcaje        (o  )]            |  <- comutator
| [◐ Temă: Întunecat] [🔠 Text mărit]       |
| [🔔 Notificări] [ⓘ Info versiune]        |
+------------------------------------------+
```

- `role="dialog"`, `aria-modal="true"`, focus trap; inchidere: ✕, Esc, butonul Inapoi Android (`history.pushState` + `popstate`), tap pe un card.
- Grila: `repeat(auto-fill, minmax(96px, 1fr))` → 3 coloane la 360 px; card ≥ 72 px inaltime, eticheta 16 px; cardul activ evidentiat; doar variabile CSS.
- Filtrul ignora diacriticele („cires” → „Cireș”); cand cautarea din continut gaseste potriviri, cardurile sectiunilor respective sunt marcate (inlocuieste evidentierea de pe vechea bara).
- **Module incluse** = inventarul real (Faza 4): Calculator, Jurnal, Calendar, Meteo, Diagnostic AI, Întreabă AI, Galerie foto, Checklist stropire, Planner 7 zile, Tură inspecție, Hartă pomi, Comparator specii, Costuri, Export PDF. Hartă pomi si Comparator specii NU aveau buton nicaieri inainte (modalele existau, dar nu se puteau deschide).
- **Setări [DECIS AUTONOM — recomandat]:** Mod marcaje, Temă (acelasi ciclu ca butonul ☾), Text mărit, Notificări, Info versiune.
- **Bara de jos:** cele 5 butoane raman neschimbate **[DECIS AUTONOM — recomandat]**.

## 3. Butonul si panoul Marcaje (vizibile doar cu „Mod marcaje” pornit)

```
                       +------------------------------+
                       | 📍 Marcaje · Roland      [✕] |
                       | [+ Pin] [+ Chenar]           |
                       | [⬇ Descarcă (.json)]          |
                       | [🗑 Golește tot]              |
                       |------------------------------|
                       | Pe ecranul ăsta (2)          |
                       |  1 ✏️ „Schimbă tabelul…”     |
                       |  2 ❓ „De ce 0,3%?” — Mama    |
                       | Pe alte ecrane (1)           |
                       |  3 💡 Cais — Roland          |
                       | ⚠ 4 ❌ locul nu mai există     |
                       | ⟳ sincronizat acum 1 min     |
                       +------------------------------+
| [📍 Marcaje · 4]                         |  <- stanga-jos, deasupra barei de jos
+------------------------------------------+
| Calculator  Jurnal  Calendar  Meteo  Export |
+------------------------------------------+
```

- Pozitie buton: **stânga-jos, deasupra barei de jos, cu safe-area [DECIS AUTONOM — recomandat]**.
- Tap pe un rand → deschide tab-ul/fereastra marcajului + derulare la el.
- „Golește tot”: **sterge pentru TOATE dispozitivele (sincronizat)**, cu confirmare in doi pasi in aplicatie („Sigur? Șterge pentru toți — apasă din nou”), fara `confirm()` nativ **[DECIS AUTONOM — recomandat: altfel marcajele ar reveni de pe celelalte dispozitive la urmatoarea sincronizare]**. Stergerea e logica (tombstone) — datele raman recuperabile din Redis.
- Limita: **500 de marcaje** (inclusiv cele sterse inca pastrate ca tombstone) **[DECIS AUTONOM — recomandat]**.

## 4. Adaugare pin / chenar + formular

```
Pin:     ecran umbrit, sus: „Atinge locul · ✕ renunță” → tap → (3) + formular
Chenar:  ecran umbrit, sus: „Trage un chenar · ✕ renunță” → trage cu degetul/mouse-ul
         +- - - - - - - - - -+
         |(4)                |   <- contur in culoarea tipului, numar in colt
         +- - - - - - - - - -+   (sub 16×16 px devine pin)

+------------------------------------------+
| 📍 Marcaj nou                             |
| Tip: (💡 Vreau) (✏️ Schimbă) (❌ Nu) (❓ Întrebare) |
| Nota ta:                                 |
| [____________________________________]   |
| [____________________________________]   |
|                                0/2000    |
| Autor: Roland                            |
|            [Renunță]  [Salvează]          |
+------------------------------------------+
```

- Editare: tap pe pin/chenar → acelasi formular + [🗑 Șterge].
- **Autorul [DECIS AUTONOM — recomandat]:** la prima pornire a comutatorului se cere un nume scurt (ex. „Roland”, „Mama”, „Tata”), retinut pe dispozitiv (`localStorage["livada-marcaje-autor"]`) si salvat in campul `autor` (≤ 30 caractere). Fara cont, fara parola. Se poate schimba din panou.
- **Cine sterge marcajele altcuiva [DECIS AUTONOM — conform D10]:** oricine; formularul arata autorul marcajului.
- Nota: obligatorie, ≤ 2000 caractere; afisata DOAR cu `textContent`.

## 5. Fisierul exportat

`marcaje-livada-AAAA-LL-ZZ.json` **[DECIS AUTONOM — recomandat]** (data Europe/Bucharest), `versiune: 1`, compatibil cu ITP + campurile noi (`id`, `forma`, `ecran`, `zona`, `dispozitiv`, `autor`, `actualizat_la`). Marcajele sterse nu intra in export.

## 6. Ce NU face

- Nu cere parola si nu creeaza conturi (ADR 009).
- Nu face capturi de ecran (nu atinge CSP-ul).
- Oprit → niciun element si niciun listener al marcajelor nu e activ.
