// AU-6-4 — backup si restaurare folosesc ACEEASI lista de chei.
// Testeaza codul REAL din public/app.js: blocul dintre `// BACKUP-KEYS:start` si `:end`
// e extras si rulat izolat (app.js intreg are dependente de browser).
import { describe, it, expect } from "vitest";
import fs from "fs";
import path from "path";
import vm from "vm";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const APP = fs.readFileSync(path.join(__dirname, "../public/app.js"), "utf-8");

function loadBlock() {
  const m = APP.match(/\/\/ BACKUP-KEYS:start\r?\n([\s\S]*?)\/\/ BACKUP-KEYS:end/);
  if (!m) throw new Error("Markerii BACKUP-KEYS lipsesc din public/app.js");
  const ctx = {};
  vm.createContext(ctx);
  vm.runInContext(m[1], ctx);
  return ctx;
}

// localStorage minimal (aceeasi interfata: length, key(i), getItem, setItem)
function fakeStorage(obj) {
  const map = new Map(Object.entries(obj));
  return {
    get length() {
      return map.size;
    },
    key: (i) => Array.from(map.keys())[i] ?? null,
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    dump: () => Object.fromEntries(map),
  };
}

const { isBackupKey, collectBackup, pickRestorable, BACKUP_KEYS } = loadBlock();

// Starea unui telefon real: date + setari + cache-uri + cozi de sincronizare
const PHONE = {
  "livada-jurnal": '[{"id":1,"type":"tratament"}]',
  "livada-costs": '[{"id":2,"suma":50}]',
  "livada-trees": '[{"id":"t1","species":"cires"}]',
  "livada-tree-map": '{"t1":{"x":1,"y":2}}',
  "livada-stoc-produse": '[{"id":"p1","nume":"Zeama"}]',
  "livada:tank-volume": "12",
  "livada-theme": "light",
  "livada-text-large": "1",
  "livada-ai-chat:stoc": '[{"rol":"user","text":"cat am?"}]',
  // NU trebuie sa intre:
  "livada:log": "[]",
  "livada-api-token": "secret",
  "livada-alerts-cache": "{}",
  "livada-last-sync": "123",
  "livada-marcaje": "[]",
  "livada-marcaje-pending": "[]",
  "livada-marcaje-sync": "1",
  "livada-dismissed:frost:2026-12-01": "1",
  "livada-notif-sent:frost:2026-12-01": "1",
  "livada-meteo-hist-w": "{}",
  "livada-last-backup": "1",
  "livada-entries-at-backup": "3",
  "alt-site": "x",
};

const INCLUSE = [
  "livada-jurnal",
  "livada-costs",
  "livada-trees",
  "livada-tree-map",
  "livada-stoc-produse",
  "livada:tank-volume",
  "livada-theme",
  "livada-text-large",
  "livada-ai-chat:stoc",
];

describe("lista unica de chei (AU-6-4)", () => {
  it("contine pomii, stocul, setarile si livada:tank-volume", () => {
    for (const k of [
      "livada-trees",
      "livada-tree-map",
      "livada-stoc-produse",
      "livada:tank-volume",
      "livada-theme",
    ]) {
      expect(isBackupKey(k)).toBe(true);
    }
  });

  it("exclude cache-uri, cozi de sincronizare, tokenul si jurnalul de depanare", () => {
    for (const k of Object.keys(PHONE).filter((k) => !INCLUSE.includes(k))) {
      expect(isBackupKey(k), k).toBe(false);
    }
    expect(isBackupKey("livada-ai-chat:")).toBe(false); // prefix gol
    expect(isBackupKey(undefined)).toBe(false);
  });

  it("fiecare cheie din lista e folosita efectiv in app.js", () => {
    for (const k of BACKUP_KEYS) {
      const uses = APP.split(`"${k}"`).length - 1;
      expect(uses, k).toBeGreaterThanOrEqual(2); // in lista + cel putin o folosire
    }
  });
});

describe("backup → restaurare (dus-intors)", () => {
  it("backup-ul nou contine exact cheile incluse", () => {
    const backup = collectBackup(fakeStorage(PHONE));
    expect(Object.keys(backup).sort()).toEqual([...INCLUSE].sort());
  });

  it("restaurarea pe un telefon gol readuce tot ce era in backup", () => {
    const backup = JSON.parse(JSON.stringify(collectBackup(fakeStorage(PHONE))));
    const nou = fakeStorage({});
    for (const k of pickRestorable(backup)) nou.setItem(k, backup[k]);
    for (const k of INCLUSE) expect(nou.getItem(k), k).toBe(PHONE[k]);
  });

  it("fisier vechi (toate cheile livada-*) → restaureaza pomii si stocul, ignora restul", () => {
    const vechi = { ...PHONE }; // backup-ul vechi exporta orice `livada-*` (fara token)
    delete vechi["livada-api-token"];
    delete vechi["livada:tank-volume"]; // prefixul `livada:` nu intra in backup-ul vechi
    const keys = pickRestorable(vechi).sort();
    expect(keys).toEqual(INCLUSE.filter((k) => k !== "livada:tank-volume").sort());
    expect(keys).toContain("livada-trees");
    expect(keys).toContain("livada-stoc-produse");
    expect(keys).not.toContain("livada-last-sync");
    expect(keys).not.toContain("livada-marcaje-pending");
  });

  it("valorile care nu sunt text sunt ignorate; fisier non-obiect → nimic", () => {
    expect(
      pickRestorable({ "livada-trees": [1, 2], "livada-theme": "dark", "livada-costs": null }),
    ).toEqual(["livada-theme"]);
    expect(pickRestorable([1, 2])).toEqual([]);
    expect(pickRestorable(null)).toEqual([]);
    expect(pickRestorable("text")).toEqual([]);
  });
});

// Functiile REALE backupData / restoreData (de la markerul BACKUP-KEYS:start pana la sectiunea
// urmatoare), rulate cu browser-ul simulat: FileReader, confirm, alert, location, Blob, document.
function loadUi(storageObj, { confirmAnswer = true, failOn = [] } = {}) {
  const start = APP.indexOf("// BACKUP-KEYS:start");
  const end = APP.indexOf("// ====== CHECKLIST PRE-STROPIRE");
  if (start < 0 || end < start) throw new Error("Sectiunea backup lipseste din app.js");
  const storage = fakeStorage(storageObj);
  const realSet = storage.setItem;
  storage.setItem = (k, v) => {
    if (failOn.includes(k)) {
      const e = new Error("QuotaExceededError");
      e.name = "QuotaExceededError";
      throw e;
    }
    return realSet(k, v);
  };
  const calls = { alerts: [], confirms: [], reloads: 0, logs: [], downloads: [] };
  const ctx = {
    localStorage: storage,
    alert: (m) => calls.alerts.push(m),
    confirm: (m) => (calls.confirms.push(m), confirmAnswer),
    location: { reload: () => calls.reloads++ },
    livadaLog: (...a) => calls.logs.push(a),
    getJurnalEntries: () => JSON.parse(storage.getItem("livada-jurnal") || "[]"),
    todayLocal: () => "2026-12-03",
    JSON,
    Date,
    String,
    Object,
    Array,
    Blob: class {
      constructor(parts) {
        this.text = parts.join("");
      }
    },
    URL: { createObjectURL: (b) => (calls.downloads.push(b.text), "blob:x"), revokeObjectURL() {} },
    document: {
      createElement: () => ({ click() {} }),
      getElementById: () => null,
      addEventListener() {},
    },
    // fara indexedDB: copiile automate (V3-E8) esueaza silentios, restaurarea merge mai departe
    window: {},
    setTimeout,
    FileReader: class {
      readAsText(file) {
        this.onload({ target: { result: file.text } });
      }
    },
  };
  vm.createContext(ctx);
  vm.runInContext(APP.slice(start, end), ctx);
  // restaurarea asteapta intai copia „inainte de restaurare” (promisiune) → asteptam si noi
  const restore = async (text) => {
    const input = { files: [{ text }], value: "x" };
    ctx.restoreData(input);
    await new Promise((r) => setTimeout(r, 0));
    return input;
  };
  return { ctx, storage, calls, restore };
}

describe("backupData / restoreData (codul real din app.js)", () => {
  it("backupData descarca doar cheile din lista", () => {
    const { ctx, calls } = loadUi(PHONE);
    ctx.backupData();
    expect(Object.keys(JSON.parse(calls.downloads[0])).sort()).toEqual([...INCLUSE].sort());
  });

  it("restaurare dintr-un backup nou → toate datele, mesaj de succes, reload", async () => {
    const { ctx, calls: c1 } = loadUi(PHONE);
    ctx.backupData();
    const ui = loadUi({});
    const input = await ui.restore(c1.downloads[0]);
    for (const k of INCLUSE) expect(ui.storage.getItem(k), k).toBe(PHONE[k]);
    expect(ui.calls.alerts[0]).toMatch(/Restaurare complet/);
    expect(ui.calls.reloads).toBe(1);
    expect(ui.storage.getItem("livada-last-backup")).toMatch(/^\d+$/);
    expect(ui.storage.getItem("livada-entries-at-backup")).toBe("1");
    expect(input.value).toBe(""); // acelasi fisier poate fi ales din nou
  });

  it("fisier vechi (toate cheile livada-*) → pomii si stocul revin, cache-urile nu", async () => {
    const vechi = { ...PHONE };
    delete vechi["livada-api-token"];
    const ui = loadUi({});
    await ui.restore(JSON.stringify(vechi));
    expect(ui.storage.getItem("livada-trees")).toBe(PHONE["livada-trees"]);
    expect(ui.storage.getItem("livada-stoc-produse")).toBe(PHONE["livada-stoc-produse"]);
    expect(ui.storage.getItem("livada-marcaje-pending")).toBeNull();
    expect(ui.storage.getItem("livada-last-sync")).toBeNull();
    expect(ui.storage.getItem("livada:log")).toBeNull();
  });

  it("JSON stricat → mesaj de eroare, nimic scris, fara reload", async () => {
    const ui = loadUi({ "livada-trees": "[]" });
    await ui.restore("{nu e json");
    expect(ui.calls.alerts[0]).toMatch(/JSON stricat/);
    expect(ui.calls.confirms).toHaveLength(0);
    expect(ui.calls.reloads).toBe(0);
    expect(ui.storage.getItem("livada-trees")).toBe("[]");
  });

  it("fisier fara date Livada → mesaj, fara confirmare", async () => {
    const ui = loadUi({});
    await ui.restore(JSON.stringify({ altceva: "x" }));
    expect(ui.calls.alerts[0]).toMatch(/nu con/);
    expect(ui.calls.confirms).toHaveLength(0);
  });

  it("utilizatorul refuza confirmarea → nimic scris", async () => {
    const ui = loadUi({}, { confirmAnswer: false });
    await ui.restore(JSON.stringify({ "livada-trees": "[1]" }));
    expect(ui.storage.getItem("livada-trees")).toBeNull();
    expect(ui.calls.reloads).toBe(0);
  });

  it("memorie plina la o cheie → restul se scriu, mesaj de restaurare partiala, reload", async () => {
    const ui = loadUi({}, { failOn: ["livada-trees"] });
    await ui.restore(JSON.stringify({ "livada-trees": "[1]", "livada-theme": "dark" }));
    expect(ui.storage.getItem("livada-theme")).toBe("dark");
    expect(ui.calls.alerts[0]).toMatch(/parțial/);
    expect(ui.calls.alerts[0]).toContain("livada-trees");
    expect(ui.calls.logs[0]).toEqual(["Backup", "restaurare", "PARTIAL", "1/2"]);
    expect(ui.calls.reloads).toBe(1);
  });
});
