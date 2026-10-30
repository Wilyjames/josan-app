// ============================================================
//  30.10.2026 · K3 Bereich 16 mittel (Audit Business 16-M1, 16-M2, 16-M6).
//
//   M6 « Monat übernehmen » : `bueroRepository.eintragenViele` — 21 Tage in
//      EINER Schreibung von state:buero und EINER Verlauf-Zeile (vorher :
//      21 × eintragen, je Liste ganz gelesen und geschrieben) ; gleiche
//      Wächter : Büro-Monat zu → alles abgelehnt, nichts geschrieben ;
//      Freigabe → abgelehnt ; Sperrstand unlesbar → abgelehnt (fail-closed) ;
//      ungültige Stunden je Tag ; Rejeu mit denselben Schlüsseln → keine
//      zweite Zeile. Der Kalender ruft die Sammelbuchung.
//   M2 DATEV (Büro) : der Vermerk kommt aus dem BÜRO-Abschluss, nicht aus dem
//      Baustellen-Abschluss ; offener Büro-Monat → Rückfrage vor der Datei.
//   M1 Ein Monat für alle Lohn-Reiter : LohnBereich hält ihn, Monat, Nachweis,
//      Büro und Klärung lesen und setzen ihn.
//  Ohne den Fix : alle rot.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import fs from "node:fs";

const DB = new Map();
const FAELLT = new Set();
const SETS = [];
function speicher() {
  return {
    async get(key) {
      if (FAELLT.has(key)) throw Object.assign(new Error("JWT expired"), { status: 401 });
      const r = DB.get(key);
      return r ? { value: r.value, version: r.version, da: true } : null;
    },
    async set(key, value) { SETS.push(key); const r = DB.get(key); const v = (r ? r.version : 0) + 1; DB.set(key, { value, version: v }); return { version: v }; },
    async delete(key) { DB.delete(key); return {}; },
    async list() { return { keys: [...DB.keys()] }; },
  };
}
let S, B;
async function laden() {
  vi.resetModules();
  DB.clear(); FAELLT.clear(); SETS.length = 0;
  const ls = new Map();
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { storage: speicher(), addEventListener: () => {}, removeEventListener: () => {},
    dispatchEvent: () => true, location: { search: "" }, localStorage: globalThis.localStorage });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
  S = await import("../../lib/storage.js");
  S.setDemo(false);
  B = await import("../../modules/lohn/buero.js");
  DB.set(B.BUERO_ABSCHLUSS_KEY, { value: "{}", version: 1 });
  DB.set("state:lohnfreigabe", { value: "{}", version: 1 });
}
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

const tage = (n) => Array.from({ length: n }, (_, i) => ({ maId: "m1", datum: `2026-09-${String(i + 1).padStart(2, "0")}`,
  von: "08:00", bis: "16:30", stunden: null, notiz: "", quelle: "nach_vertrag", clientRequestId: `lot-m1-2026-09-${i + 1}` }));
const buero = () => JSON.parse((DB.get("state:buero") || { value: "[]" }).value);

describe("K3 · 16-M6 « Monat übernehmen » in einem Zug", () => {
  it("21 Tage : eine Schreibung von state:buero, alle gebucht", async () => {
    await laden();
    expect(typeof B.bueroRepository.eintragenViele, "eintragenViele").toBe("function");
    const r = await B.bueroRepository.eintragenViele(tage(21), { akteur: "Lohnbuero" });
    expect(r.fehler).toEqual([]);
    expect(r.geschrieben).toHaveLength(21);
    expect(SETS.filter((k) => k === "state:buero"), "EINE Schreibung").toHaveLength(1);
    expect(buero()).toHaveLength(21);
    expect(buero().every((e) => e.stunden > 0 && e.quelle === "nach_vertrag" && e.akteur === "Lohnbuero")).toBe(true);
  });

  it("Rejeu mit denselben Schlüsseln : keine zweite Zeile, keine zweite Schreibung", async () => {
    await laden();
    await B.bueroRepository.eintragenViele(tage(5), { akteur: "Lohnbuero" });
    const r = await B.bueroRepository.eintragenViele(tage(5), { akteur: "Lohnbuero" });
    expect(r.geschrieben).toHaveLength(5);
    expect(buero()).toHaveLength(5);
    expect(SETS.filter((k) => k === "state:buero")).toHaveLength(1);
  });

  it("Büro-Monat geschlossen : alles abgelehnt, nichts geschrieben", async () => {
    await laden();
    DB.set(B.BUERO_ABSCHLUSS_KEY, { value: JSON.stringify({ "2026-09": { status: "geschlossen" } }), version: 2 });
    const r = await B.bueroRepository.eintragenViele(tage(3), { akteur: "Lohnbuero" });
    expect(r.geschrieben).toEqual([]);
    expect(r.fehler).toHaveLength(3);
    expect(r.fehler[0].message).toMatch(/geschlossen/);
    expect(DB.has("state:buero")).toBe(false);
  });

  it("Sperrstand unlesbar : abgelehnt (fail-closed), nichts geschrieben", async () => {
    await laden();
    FAELLT.add(B.BUERO_ABSCHLUSS_KEY);
    const r = await B.bueroRepository.eintragenViele(tage(2), { akteur: "Lohnbuero" });
    expect(r.geschrieben).toEqual([]);
    expect(r.fehler[0].message).toMatch(/Sperrstand nicht lesbar/);
    expect(DB.has("state:buero")).toBe(false);
  });

  it("Lohn freigegeben : abgelehnt ; ungültige Stunden : nur dieser Tag", async () => {
    await laden();
    const { freigabeSchluessel } = await import("../../modules/lohn/repository.js");
    DB.set("state:lohnfreigabe", { value: JSON.stringify({ [freigabeSchluessel("2026-09", "m2")]: { status: "freigegeben" } }), version: 2 });
    const liste = [...tage(2), { maId: "m2", datum: "2026-09-03", stunden: 4, quelle: "manuell", clientRequestId: "x-m2" },
      { maId: "m1", datum: "2026-09-04", von: "", bis: "", stunden: 0, quelle: "manuell", clientRequestId: "x-null" }];
    const r = await B.bueroRepository.eintragenViele(liste, { akteur: "Lohnbuero" });
    expect(r.geschrieben.map((e) => e.datum)).toEqual(["2026-09-01", "2026-09-02"]);
    expect(r.fehler.map((f) => f.datum)).toEqual(["2026-09-03", "2026-09-04"]);
    expect(r.fehler[0].message).toMatch(/freigegeben/);
  });

  it("der Kalender ruft die Sammelbuchung, keine Schleife über eintragen", () => {
    const K = fs.readFileSync("src/modules/lohn/components/BueroKalender.jsx", "utf8");
    expect(K).toMatch(/bueroRepository\.eintragenViele\(/);
    expect(K).not.toMatch(/for \(const e of neue\) \{\s*try \{\s*await bueroRepository\.eintragen\(/);
  });
});

describe("K3 · 16-M2 DATEV (Büro) nennt den Büro-Monat", () => {
  it("Vermerk aus dem Büro-Abschluss ; offen → Rückfrage", async () => {
    const V = await import("../../modules/lohn/bueroExportVermerk.js");
    expect(V.bueroExportVermerk(null).status).toBe("offen");
    expect(V.bueroExportVermerk({ status: "offen" }).status).toBe("offen");
    const zu = V.bueroExportVermerk({ status: "geschlossen", schnappschuss: { x: 1 } });
    expect(zu.status).toBe("geschlossen");
    expect([zu.damals, zu.jetzt, zu.differenz], "kein erfundener Abstand").toEqual([null, null, null]);
    const fragen = [];
    const frage = async (o) => { fragen.push(o); return false; };
    expect(await V.bueroExportOffenBestaetigt({ geschlossen: true, monat: "2026-09", frage })).toBe(true);
    expect(fragen).toEqual([]);
    expect(await V.bueroExportOffenBestaetigt({ geschlossen: false, monat: "2026-09", frage })).toBe(false);
    expect(fragen).toHaveLength(1);
    expect(await V.bueroExportOffenBestaetigt({ geschlossen: false, monat: "2026-09", frage: async () => true })).toBe(true);
  });
  it("BueroTab : der Export liest den Baustellen-Abschluss nicht mehr", () => {
    const T = fs.readFileSync("src/modules/lohn/components/BueroTab.jsx", "utf8");
    expect(T).toMatch(/await bueroExportOffenBestaetigt\(\{ geschlossen, monat, frage \}\)/);
    expect(T).toMatch(/const vermerk = bueroExportVermerk\(bAbschluss\);/);
    expect(T).not.toMatch(/vermerk = abschlussVermerk\(await abschlussRepository\.fuerMonat\(monat\)/);
  });
});

describe("K3 · 16-M1 ein Monat für alle Lohn-Reiter", () => {
  const LB = fs.readFileSync("src/modules/lohn/components/LohnBereich.jsx", "utf8");
  it("LohnBereich hält den Monat und reicht ihn an Monat, Nachweis, Büro, Klärung", () => {
    expect(LB).toMatch(/const \[lohnMonat, setLohnMonat\] = useState\(null\);/);
    for (const tab of ["MonatTab", "NachweisTab", "BueroTab", "KlaerungTab"])
      expect(LB, tab).toMatch(new RegExp(`<${tab} [^\\n]*gemeinsamerMonat=\\{lohnMonat\\} onMonat=\\{setLohnMonat\\}`));
  });
  it("jeder Reiter startet mit dem geteilten Monat und meldet die Wahl zurück", () => {
    for (const f of ["BueroTab", "NachweisTab", "KlaerungTab"]) {
      const T = fs.readFileSync(`src/modules/lohn/components/${f}.jsx`, "utf8");
      expect(T, f).toMatch(/useState\(gemeinsamerMonat \|\| monthKey\(new Date\(\)\)\)/);
      expect(T, f).toMatch(/if \(onMonat && m\) onMonat\(m\)/);
    }
    expect(LB).toMatch(/useState\(gemeinsamerMonat \|\| null\); useEffect\(\(\) => \{ if \(mkGewaehlt && onMonat\) onMonat\(mkGewaehlt\); \}/);
  });
});
