// AU-10-1 — minificatorul nu mai strica `calc()`.
// Testeaza functiile pure din scripts/minify-lib.js (aceleasi pe care le foloseste build-ul)
// si artefactul minificat al sursei reale public/index.html (in memorie, fara scriere).
import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { minifyCss, minifyHtml } from "../scripts/minify-lib.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SOURCE = fs.readFileSync(path.join(__dirname, "../public/index.html"), "utf-8");

// toate expresiile calc(...) (cu paranteze imbricate pe un nivel, ex. var())
function calcExpressions(css) {
  return css.match(/calc\((?:[^()]|\([^()]*\))*\)/g) || [];
}
// `+` sau `-` binar lipit de un operand (ex. `)+52px`, `100%+4px`) = regula invalida
const BINAR_LIPIT = /[\w%)][+-][\w(]|[\w%)][+-]\s|\s[+-][\w(]/;
function calcStricat(expr) {
  // scoatem variabilele (--header-h) si identificatorii cu cratima (safe-area-inset-top)
  const fara = expr
    .replace(/var\(--[\w-]+\)/g, "V")
    .replace(/[a-zA-Z]+(?:-[a-zA-Z]+)+/g, "I");
  return BINAR_LIPIT.test(fara);
}

describe("minifyCss", () => {
  it("pastreaza spatiile din jurul lui + si - in calc()", () => {
    expect(minifyCss(".a { top: calc(1px + 2px); }")).toBe(".a{top:calc(1px + 2px)}");
    expect(minifyCss(".a { width: calc(100vw - 24px); }")).toBe(".a{width:calc(100vw - 24px)}");
    expect(minifyCss(".a { top: calc(var(--h) + 52px); }")).toBe(".a{top:calc(var(--h) + 52px)}");
  });

  it("compacteaza in continuare separatorii obisnuiti", () => {
    expect(minifyCss("a > b ~ c , d { color : red ; }")).toBe("a>b~c,d{color:red}");
    expect(minifyCss("/* comentariu */\n.x {\n  margin: 0;\n}\n")).toBe(".x{margin:0}");
  });

  it("combinatorul + ramane valid (cu spatii)", () => {
    expect(minifyCss("a + b { color: red; }")).toBe("a + b{color:red}");
  });
});

describe("artefactul minificat din public/index.html", () => {
  const out = minifyHtml(SOURCE);
  const cssOut = (out.match(/<style>([\s\S]*?)<\/style>/g) || []).join("\n");
  const cssSrc = (SOURCE.match(/<style>([\s\S]*?)<\/style>/g) || [])
    .join("\n")
    .replace(/\/\*[\s\S]*?\*\//g, ""); // comentariile pot pomeni „calc()”

  it("are cel putin un bloc <style> si un calc()", () => {
    expect(cssOut.length).toBeGreaterThan(1000);
    expect(calcExpressions(cssOut).length).toBeGreaterThan(0);
  });

  it("niciun calc() cu + / - lipit, nici in sursa, nici dupa minificare", () => {
    const stricateSrc = calcExpressions(cssSrc).filter(calcStricat);
    const stricateOut = calcExpressions(cssOut).filter(calcStricat);
    expect(stricateSrc).toEqual([]);
    expect(stricateOut).toEqual([]);
  });

  it("acelasi numar de calc() inainte si dupa", () => {
    expect(calcExpressions(cssOut).length).toBe(calcExpressions(cssSrc).length);
  });

  it("reduce dimensiunea", () => {
    expect(out.length).toBeLessThan(SOURCE.length);
  });
});

// AU-10-3: scripturile inline nu mai sunt atinse (pasul vechi stergea `//…` → rupea URL-urile)
describe("scripturile inline raman neatinse", () => {
  it("un <script> cu URL si comentariu iese identic", () => {
    const js = '<script>var u = "https://x.ro/a"; // nota\nvar b = 1;</script>';
    expect(minifyHtml("<p>x</p>\n" + js)).toContain(js);
  });
  it("minify-lib nu mai exporta minificatorul JS", async () => {
    const lib = await import("../scripts/minify-lib.js");
    expect(lib.minifyInlineJs).toBeUndefined();
  });
});
