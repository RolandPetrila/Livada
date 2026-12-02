# Plan migrare CSP — eliminare `unsafe-inline` (H1)

**Generat:** 2026-04-11 | **Status:** DRAFT — plan, nu implementare
**Issue referinta:** Audit H1 — `vercel.json:46`
**Impact actual:** 7/10 | **Timp estimat total:** 6–10h (MARE)

---

## Contextul problemei

CSP curent permite:
```
script-src 'self' 'unsafe-inline' https://cdn.jsdelivr.net https://va.vercel-scripts.com
style-src  'self' 'unsafe-inline' https://fonts.googleapis.com
```

`'unsafe-inline'` anuleaza mare parte din protectia XSS oferita de CSP. Singura bariera ramasa contra unui XSS reflex/stored care scapa de `sanitizeAI` este DOMPurify — si DOMPurify nu protejeaza atacuri care vin pe alte cai (ex: data attribute injection, eval-like contexts).

## De ce e prezent `unsafe-inline`

Regula arhitecturala "Single HTML" din CLAUDE.md: `public/index.html` contine tot CSS-ul si JS-ul inline (minified). Fara `unsafe-inline`, browserul respinge toate `<style>` si `<script>` tag-uri inline.

## Optiuni migrare — comparatie

### Optiunea A — **Nonce per request** [NU RECOMANDAT pentru Hobby]

CSP permite `'nonce-<random>'` in loc de `'unsafe-inline'`. La fiecare request, serverul:
1. Genereaza un nonce random (16 bytes base64)
2. Injecteaza nonce-ul in fiecare `<script>` si `<style>` din HTML
3. Seteaza header `Content-Security-Policy: script-src 'nonce-<value>'`

**Pro:**
- Protectie maxima — doar script-urile marcate de server ruleaza
- Standard industry, bine suportat
- Functioneaza inclusiv daca atacatorul reuseste sa injecteze HTML static

**Contra:**
- Necesita **runtime HTML generation** — Vercel Hobby nu suporta middleware pe static files
- Ar trebui sa transformi `index.html` intr-un endpoint Edge Runtime care proceseaza HTML la fiecare request
- Impact performanta: +30–80ms TTFB, incompatibil cu CDN caching obisnuit
- Complexitate: ~4h implementare + testare

**Limite:**
- MINIM (demo 1 user): functioneaza, acceptabil latency
- TIPIC (10 users): TTFB degradeaza, cache hit rate scade
- MAXIM (1000+ users): bottleneck la renderer, Hobby plan insuficient

**Verdict:** [NU RECOMANDAT] pentru Hobby plan + single-HTML arhitectura.

---

### Optiunea B — **Hash-based CSP** [RECOMANDAT]

CSP permite `'sha256-<hash>'` — serverul calculeaza hash-ul fiecarui bloc `<script>`/`<style>` si il adauga in header. Hash-urile sunt **statice** pentru continut static — nu e nevoie de runtime generation.

**Cum functioneaza:**
1. La build (scripts/minify-html.js), extrage fiecare bloc `<script>` si `<style>` inline
2. Calculeaza SHA-256 per bloc, base64 encode
3. Scrie lista de hash-uri intr-un fisier JSON (ex: `public/_csp-hashes.json`)
4. La deploy, `vercel.json` citeste hash-urile si le injecteaza in CSP header
5. **Problema:** `vercel.json` e static — nu poate citi alt fisier

**Solutie:** genereaza `vercel.json` la build time cu `scripts/build-csp.js`

**Pro:**
- Zero overhead runtime — hash-urile sunt precomputate
- Compatibil 100% cu Vercel Hobby + CDN caching
- Protectie comparabila cu nonce pentru continut static
- Fara schimbari structurale (HTML ramane single-file)

**Contra:**
- Orice modificare la un bloc inline → trebuie reruleaza build-csp.js
- Daca uiti rebuild → CSP blocheaza scripturile tale, pagina spart
- `style="..."` inline attributes **tot au nevoie de** `'unsafe-hashes'` CSP3 (recent, suport browser bun dar nu 100%)

**Limite:**
- MINIM: functioneaza perfect
- TIPIC: functioneaza perfect
- MAXIM: functioneaza perfect

**Verdict:** [RECOMANDAT] — cea mai buna balanta complexitate/protectie pentru acest proiect.

---

### Optiunea C — **Extragere in fisiere externe** [RELEVANT]

Muta tot CSS-ul intr-un fisier `public/styles.css` si tot JS-ul inline (pe cel care nu e deja in `app.js`) in fisiere externe. Elimina complet `<style>` si `<script>` inline → CSP poate fi `script-src 'self'`.

**Pro:**
- Cea mai simpla conceptual
- Browser caching pentru CSS/JS separate (scade retransmisia)
- Elimina intreaga problema CSP inline
- Sursa mai curata, debuggable

**Contra:**
- **Incalca regula "Single HTML"** din CLAUDE.md
- Necesita request-uri aditionale la first load (net slower pentru first paint)
- Refactor major — estimare 6–8h pentru extragere + teste regresie
- Pierzi atomicitate deploy (HTML si CSS se pot de-sync la CDN)

**Verdict:** [RELEVANT] — ideal arhitectural dar contrazice regula proiectului. Intreaba Roland daca vrea reconsiderare.

---

### Optiunea D — **Strict-dynamic + hash pentru bootstrap** [OVERKILL]

Combina hash pentru un mic bootstrap script cu `'strict-dynamic'` care permite bootstrap-ului sa incarce alte script-uri. Relevant pentru SPA moderne.

**Verdict:** [OVERKILL] — nu e SPA dinamic, nu beneficiezi.

---

## Plan implementare detaliat — Optiunea B (hash-based)

### Faza 1 — Scripturi build (2h)

**1.1.** Creeaza `scripts/build-csp.js`:
```javascript
// scripts/build-csp.js
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const html = readFileSync('public/index.html', 'utf8');
const hashes = { script: [], style: [] };

// Match <script>...</script> (not <script src="...">)
html.replace(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/g, (_, body) => {
  const hash = createHash('sha256').update(body).digest('base64');
  hashes.script.push(`'sha256-${hash}'`);
  return _;
});

// Match <style>...</style>
html.replace(/<style[^>]*>([\s\S]*?)<\/style>/g, (_, body) => {
  const hash = createHash('sha256').update(body).digest('base64');
  hashes.style.push(`'sha256-${hash}'`);
  return _;
});

// Build vercel.json with injected hashes
const vercelTemplate = JSON.parse(readFileSync('vercel.template.json', 'utf8'));
const csp = [
  "default-src 'self'",
  `script-src 'self' ${hashes.script.join(' ')} https://cdn.jsdelivr.net https://va.vercel-scripts.com`,
  `style-src 'self' ${hashes.style.join(' ')} 'unsafe-hashes' https://fonts.googleapis.com`,
  "font-src https://fonts.gstatic.com",
  "img-src 'self' https://*.public.blob.vercel-storage.com data: blob:",
  "connect-src 'self' https://fonts.googleapis.com https://fonts.gstatic.com https://api.open-meteo.com https://api.groq.com https://generativelanguage.googleapis.com https://cdn.jsdelivr.net",
].join('; ');

vercelTemplate.headers
  .find((h) => h.source === '/(.*)')
  .headers.find((h) => h.key === 'Content-Security-Policy').value = csp;

writeFileSync('vercel.json', JSON.stringify(vercelTemplate, null, 2));
console.log(`CSP built: ${hashes.script.length} script hashes, ${hashes.style.length} style hashes`);
```

**1.2.** Muta `vercel.json` curent → `vercel.template.json` (fara CSP value concret, doar placeholder).

**1.3.** Integreaza `scripts/build-csp.js` in `scripts/minify-html.js` — rul-o dupa minify, inainte de deploy.

**1.4.** Update `package.json`:
```json
"scripts": {
  "build": "node scripts/minify-html.js && node scripts/build-csp.js",
  "deploy": "npm run build && vercel --prod"
}
```

### Faza 2 — Rezolvare inline attributes (2h)

CSP Level 3 `'unsafe-hashes'` permite hash pe `style="..."` atributes, **dar doar Chrome 105+, Firefox 128+**. Pentru suport mai larg:

**Solutie:** extrage TOATE `style="..."` inline din `index.html` in clase CSS in `<style>` bloc. Scripts deja nu au onclick atat de mult (majoritatea sunt in `app.js`), dar:

```bash
# Grep pentru onclick/onerror/onload inline
grep -o 'onclick="[^"]*"' public/index.html | wc -l
# → ~10 (gestionabil manual)
```

Refactor: inlocuieste `onclick="copyTextEl('id')"` cu `data-copy-target="id"` + event delegation in app.js.

**1.5.** Refactor inline handlers:
```javascript
// app.js — la init:
document.addEventListener('click', (e) => {
  const target = e.target.closest('[data-copy-target]');
  if (target) copyTextEl(target.dataset.copyTarget);
});
```

**1.6.** Inline styles → CSS classes:
```bash
# In index.html, gasi style="font-size:0.8rem;..." → clasa .tmp-inline-1
```

### Faza 3 — Testare regresie (2h)

**1.7.** Rulea `npm test` — niciun test nu ar trebui sa se sparga (testele actuale nu depind de CSP).

**1.8.** Manual testing in browser cu DevTools deschis:
- Console trebuie sa fie curata (nici un CSP violation)
- Toate functionalitatile core (cauta, tab switch, jurnal, diagnostic) trebuie sa functioneze
- Network tab: verifica ca pagina incarca OK

**1.9.** Test productie pe preview Vercel (nu direct main):
```bash
vercel # preview deploy
# verifica URL preview manual pe telefon + desktop
# doar dupa OK → vercel --prod
```

**1.10.** Monitor Vercel runtime logs 24h post-deploy pentru CSP violations.

### Faza 4 — Cleanup + documentare (0.5h)

**1.11.** Update `CLAUDE.md`:
```markdown
## CSP (Content Security Policy)

CSP nu mai permite `'unsafe-inline'`. Sursa de adevar: `vercel.template.json` + `scripts/build-csp.js`.

**La orice modificare inline CSS/JS in index.html → ruleaza `npm run build` inainte de deploy.**

Hash-urile script/style sunt recalculate automat la build.
```

**1.12.** Update README.md cu sectiune "Build pipeline".

**1.13.** Commit cu mesaj: `security: remove unsafe-inline from CSP via hash-based allowlist (H1)`

---

## Risc pe implementare

| Risc | Probabilitate | Mitigare |
|---|---|---|
| Script blocat in productie post-deploy | MEDIUM | Preview deploy + smoke test inainte de --prod |
| Uiti sa rulezi `npm run build` dupa edit inline | HIGH | Adauga pre-commit hook: `husky` cu verify |
| `'unsafe-hashes'` nu e suportat pe iOS Safari vechi | LOW | Acceptabil, iOS 16+ OK |
| Hash mismatch dupa minify (spatii albi diferiti) | HIGH | Ruleaza minify INAINTE de build-csp, in aceeasi rulare |
| DOMPurify extern CDN → `cdn.jsdelivr.net` ramane in CSP | N/A | E explicit in allowlist, OK |

## Verificare post-deploy

```bash
# 1. CSP header returnat
curl -I https://livada-mea-psi.vercel.app | grep -i content-security
# Trebuie sa NU contina 'unsafe-inline'

# 2. DevTools Console in browser
# Zero "Content Security Policy" warning-uri
```

## Decizii deschise (intreaba Roland)

1. **Cand implementezi?** Imediat (risc blocking) sau asteapta stabilizare V2? Recomandare: **dupa V2 complet** (actualmente V2 e la F6, F7 e in discutie).
2. **Vrei pre-commit hook** care forteaza `npm run build`? Husky adauga o dep aditionala.
3. **Accepti riscul de preview broken** in primele rulari? Sau vrei feature flag cu fallback `unsafe-inline` si trigger prin env var?

---

## Recomandare finala

**Prioritate: MEDIE** (risc real dar fara exploit activ cunoscut).
**Momentul ideal:** dupa V2 complet (F7 decis), inainte de V3.
**Optiunea aleasa:** **B — Hash-based CSP** cu script build dedicat.
**Estimare:** 6–8h implementare + 2h testare regresie = 1 sesiune de munca focused.

Dupa implementare, scorul Securitate urca de la 85 → ~95/100 si OWASP de la 85 → ~95/100.
