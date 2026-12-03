/**
 * AU-10-2 — minificarea lui public/app.js, functie pura (testabila). CLI: scripts/minify-js.js.
 * esbuild transform fara `format`: scriptul ramane clasic, numele globale raman neschimbate.
 * `charset: "utf8"` pastreaza diacriticele si emoji-urile ca text (nu \u escape-uri).
 */
import { transformSync } from "esbuild";

export function minifyAppJs(code) {
  const r = transformSync(code, {
    loader: "js",
    minify: true,
    charset: "utf8",
    legalComments: "none",
  });
  return r.code;
}
