// AU-7-1 + AU-8-4 — service worker: aplicatia in memoria offline la instalare, abonament push reinnoit
import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (f) => fs.readFileSync(path.join(ROOT, f), "utf-8").replace(/\r\n/g, "\n");
const SW = read("public/sw.js");
const HTML = read("public/index.html");
const APP = read("public/app.js");

describe("sw.js — precache la instalare (AU-7-1)", () => {
  const shell = SW.match(/const APP_SHELL = \[([\s\S]*?)\n\];/);

  it("lista contine HTML-ul, app.js si DOMPurify", () => {
    expect(shell).not.toBeNull();
    expect(shell[1]).toContain('["/", {}]');
    expect(shell[1]).toContain('["/app.js", {}]');
  });

  it("DOMPurify din SW = exact scriptul din index.html (altfel offline lipseste sanitizarea)", () => {
    const src = HTML.match(/src="(https:\/\/cdn\.jsdelivr\.net\/npm\/dompurify@[^"]+)"/);
    expect(src).not.toBeNull();
    expect(shell[1]).toContain(`"${src[1]}"`);
    // cerut CORS, ca tag-ul cu crossorigin="anonymous" → SRI verificabil din cache
    expect(shell[1]).toMatch(/mode: "cors", credentials: "omit"/);
  });

  it("instalarea nu pica daca un fisier nu se descarca (fiecare cerere ne-fatala)", () => {
    const fn = SW.match(/function precacheAppShell\(\) \{[\s\S]*?\n\}/)[0];
    expect(fn).toMatch(/\.catch\(\(\) => null\)/);
    expect(fn).not.toContain("addAll");
    expect(SW).toMatch(/precacheAppShell\(\),\n\s+precacheSpecii\(\),/);
  });

  it("fallback-ul offline foloseste aceeasi cheie (\"/\")", () => {
    expect(SW).toContain('caches.match("/")');
  });
});

describe("push — dezabonare reala (AU-8-4)", () => {
  it("sw.js trateaza pushsubscriptionchange: noul abonament trimis, cel vechi scos", () => {
    const h = SW.match(/addEventListener\("pushsubscriptionchange"[\s\S]*?\n\}\);/)[0];
    expect(h).toContain("/api/push-subscribe");
    expect(h).toContain('action: "unsubscribe"');
    expect(h).toContain("event.waitUntil");
  });

  it("dezactivarea notificarilor din aplicatie anunta serverul si anuleaza abonamentul", () => {
    const toggle = APP.match(/function toggleLivadaNotif\(\) \{[\s\S]*?\n\}/)[0];
    expect(toggle).toContain("livadaPushUnsubscribe()");
    expect(toggle).toContain("livadaEnsurePushSubscription()");
    const unsub = APP.match(/async function livadaPushUnsubscribe\(\) \{[\s\S]*?\n\}/)[0];
    // serverul intai (dupa unsubscribe() endpoint-ul nu mai e disponibil), apoi browserul
    expect(unsub.indexOf('action: "unsubscribe"')).toBeLessThan(unsub.indexOf("sub.unsubscribe()"));
  });
});
