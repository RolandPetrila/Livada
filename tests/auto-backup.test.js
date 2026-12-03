// V3-E8 — copii automate zilnice (IndexedDB): functiile pure din blocul AUTO-BACKUP al app.js
import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import vm from "vm";
import { fileURLToPath } from "url";

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const APP = fs.readFileSync(path.join(ROOT, "public/app.js"), "utf-8").replace(/\r\n/g, "\n");
const HTML = fs.readFileSync(path.join(ROOT, "public/index.html"), "utf-8").replace(/\r\n/g, "\n");
const m = APP.match(/\/\/ AUTO-BACKUP:start\n([\s\S]*?)\/\/ AUTO-BACKUP:end/);
if (!m) throw new Error("Markerii AUTO-BACKUP lipsesc din app.js");
const ctx = {};
vm.createContext(ctx);
vm.runInContext(m[1], ctx);
const { autoBackupToDelete, autoBackupSummary, AUTO_BACKUP_KEEP, AUTO_BACKUP_PRE_RESTORE } = ctx;

describe("autoBackupToDelete", () => {
  const zile = (n) =>
    Array.from({ length: n }, (_, i) => `2026-11-${String(20 + i).padStart(2, "0")}`);
  it("pastreaza ultimele 7 zile, sterge restul (cele mai vechi)", () => {
    expect(AUTO_BACKUP_KEEP).toBe(7);
    const del = autoBackupToDelete(zile(10), 7);
    expect([...del].sort()).toEqual(["2026-11-20", "2026-11-21", "2026-11-22"]);
  });
  it("ordinea cheilor nu conteaza; peste an nou corect", () => {
    const keys = ["2027-01-02", "2026-12-30", "2027-01-01", "2026-12-31"];
    expect([...autoBackupToDelete(keys, 2)].sort()).toEqual(["2026-12-30", "2026-12-31"]);
  });
  it("sloturile „inainte de restaurare” si „ultima” nu se sterg niciodata", () => {
    const del = autoBackupToDelete([...zile(9), AUTO_BACKUP_PRE_RESTORE, ctx.AUTO_BACKUP_LATEST], 7);
    expect(del).not.toContain(AUTO_BACKUP_PRE_RESTORE);
    expect(del).not.toContain("ultima");
  });
  it("sub limita → nimic de sters", () => {
    expect(autoBackupToDelete(zile(3), 7)).toHaveLength(0);
  });
});

describe("autoBackupSummary", () => {
  it("numara interventiile, pomii, cheltuielile", () => {
    const s = autoBackupSummary({
      "livada-jurnal": JSON.stringify([{ id: 1 }, { id: 2 }]),
      "livada-trees": JSON.stringify([{ id: "a" }]),
      "livada-costs": "[]",
      "livada-theme": "dark",
    });
    expect({ ...s }).toEqual({ jurnal: 2, pomi: 1, costuri: 0, chei: 4 });
  });
  it("date stricate sau lipsa → 0, fara exceptii", () => {
    expect({ ...autoBackupSummary({ "livada-jurnal": "{nu e json" }) }).toMatchObject({ jurnal: 0, pomi: 0 });
    expect({ ...autoBackupSummary(null) }).toEqual({ jurnal: 0, pomi: 0, costuri: 0, chei: 0 });
  });
});

describe("legatura cu aplicatia", () => {
  it("butonul „Copii automate” si lista exista in Setari rapide", () => {
    expect(HTML).toContain('onclick="showAutoBackups()"');
    expect(HTML).toContain('id="autoBackupList"');
  });
  it("copia foloseste aceleasi chei ca backup-ul manual; copia zilei nu se suprascrie (merge in „ultima”)", () => {
    const fn = APP.match(/function saveAutoBackup\(key\) \{[\s\S]*?\n\}/)[0];
    expect(fn).toContain("collectBackup(localStorage)");
    expect(fn).toMatch(/exists \? AUTO_BACKUP_LATEST : today/);
  });
  it("restaurarea (fisier sau copie) salveaza intai starea curenta in slotul pre-restaurare", () => {
    const fn = APP.match(/function applyRestore\(data, sursa\) \{[\s\S]*?\n\}/)[0];
    expect(fn).toMatch(/Promise\.race\(\[\s*saveAutoBackup\(AUTO_BACKUP_PRE_RESTORE\),\s*new Promise/);
    expect(APP).toMatch(/function restoreData\(input\) \{[\s\S]*?applyRestore\(data, "fișier"\);/);
  });
});
