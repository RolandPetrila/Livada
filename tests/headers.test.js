// AU-9-4 — Permissions-Policy din vercel.json: microfonul permis pentru propriul site
// (dictarea vocala din jurnal / Intreaba). Verificat 2026-12-03 in Chrome headless:
// `microphone=()` → SpeechRecognition „not-allowed” chiar cu permisiunea data; `(self)` → porneste.
import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const cfg = JSON.parse(fs.readFileSync(path.join(__dirname, "../vercel.json"), "utf-8"));

function header(name) {
  for (const h of cfg.headers || []) {
    for (const x of h.headers || []) if (x.key.toLowerCase() === name.toLowerCase()) return x.value;
  }
  return null;
}

describe("vercel.json Permissions-Policy", () => {
  const pol = header("Permissions-Policy");

  it("exista", () => {
    expect(pol).toBeTruthy();
  });

  it("microfon si camera doar pentru propriul site; geolocatie oprita", () => {
    const parts = Object.fromEntries(
      pol.split(",").map((p) => p.trim().split("=")).map(([k, v]) => [k, v]),
    );
    expect(parts.microphone).toBe("(self)");
    expect(parts.camera).toBe("(self)");
    expect(parts.geolocation).toBe("()");
  });
});
