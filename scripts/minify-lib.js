/**
 * Transformarile de minificare pentru index.html — functii pure (fara fisiere),
 * ca sa poata fi testate in vitest pe sursa reala (tests/minify.test.js).
 * CLI-ul care scrie fisierul este scripts/minify-html.js.
 */

// CSS: comentarii scoase, spatii comprimate, spatiile din jurul separatorilor eliminate.
// `+` NU este in clasa de caractere (AU-10-1): in `calc(a + b)` spatiile sunt OBLIGATORII,
// iar `calc(a+b)` e o regula invalida pe care browserul o ignora. Pretul: combinatorul `a + b`
// pastreaza spatiile (azi 0 aparitii in index.html). La fel `-` (nu a fost niciodata in clasa).
export function minifyCss(css) {
  let minified = css.replace(/\/\*[\s\S]*?\*\//g, "");
  minified = minified.replace(/\s+/g, " ");
  minified = minified.replace(/\s*([{};:,>~])\s*/g, "$1");
  minified = minified.replace(/;}/g, "}");
  return minified.trim();
}

// JS inline: neschimbat fata de versiunea veche (riscul pasului `//…` e AU-10-3, P2;
// azi nu exista niciun <script> inline fara atribute in index.html).
export function minifyInlineJs(js) {
  let minified = js.replace(/\/\*[\s\S]*?\*\//g, "");
  minified = minified.replace(/\/\/.*$/gm, "");
  minified = minified.replace(/\s+/g, " ");
  minified = minified.replace(/\s*([=(){};:,[\]])\s*/g, "$1");
  minified = minified.replace(/\s\s+/g, " ");
  return minified.trim();
}

// Intreg documentul. `log` primeste mesajele de progres (CLI-ul trimite console.log).
export function minifyHtml(html, log = () => {}) {
  let out = html.replace(/<style>([\s\S]*?)<\/style>/g, (match, css) => {
    const minified = minifyCss(css);
    log(`[MINIFY] CSS: ${css.length} → ${minified.length} bytes`);
    return `<style>${minified}</style>`;
  });

  out = out.replace(/<script>([\s\S]*?)<\/script>/g, (match, js) => {
    const minified = minifyInlineJs(js);
    log(`[MINIFY] JS: ${js.length} → ${minified.length} bytes`);
    return `<script>${minified}</script>`;
  });

  // Spatii intre taguri
  out = out.replace(/>\s+</g, "><");
  out = out.replace(/\n\s*/g, "\n");
  return out;
}
