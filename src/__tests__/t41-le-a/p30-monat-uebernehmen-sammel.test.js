// ============================================================
//  14.11.2026 · P1 P30 (train 41, couloir LE-a) — « Monat übernehmen » en un
//  envoi (16-M6). Reprise de la partie 16-M6 de
//  src/__tests__/k3-sperre/bereich16-mittel.test.js (fix/k3-sperre-failclosed
//  @de6bf0a54f) : la porte (buero.js, écrite par le couloir LM,
//  m3/t41-lm2-1114 @8531252824) et l'appel du calendrier (BueroKalender.jsx,
//  LE-a), interrupteurs buero:monat_uebernehmen_sammel et lohn:sperre_failclosed
//  EIN ; ⑦ AUS. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach, vi } from "vitest";
import fs from "node:fs";

// Les deux clés de P30 et de P27 jouées EIN (le comportement neuf) ; ⑦ joue AUS.
const SCH = vi.hoisted(() => ({ an: true }));
vi.mock("../../data/backendFlag.js", async (orig) => ({ ...(await orig()),
  schalterAn: (k) => ((k === "buero:monat_uebernehmen_sammel" || k === "lohn:sperre_failclosed") ? SCH.an : false) }));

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
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); SCH.an = true; });

const tage = (n) => Array.from({ length: n }, (_, i) => ({ maId: "m1", datum: `2026-09-${String(i + 1).padStart(2, "0")}`,
  von: "08:00", bis: "16:30", stunden: null, notiz: "", quelle: "nach_vertrag", clientRequestId: `lot-m1-2026-09-${i + 1}` }));
const buero = () => JSON.parse((DB.get("state:buero") || { value: "[]" }).value);

describe("K3 · 16-M6 « Monat übernehmen » in einem Zug", () => {
  it("21 Tage : eine Schreibung von state:buero, alle gebucht", async () => {
    await laden();
    const r = await B.bueroRepository.eintragen({ sammel: tage(21), akteur: "Lohnbuero" });
    expect(r.fehler).toEqual([]);
    expect(r.geschrieben).toHaveLength(21);
    expect(SETS.filter((k) => k === "state:buero"), "EINE Schreibung").toHaveLength(1);
    expect(buero()).toHaveLength(21);
    expect(buero().every((e) => e.stunden > 0 && e.quelle === "nach_vertrag" && e.akteur === "Lohnbuero")).toBe(true);
  });

  it("Rejeu mit denselben Schlüsseln : keine zweite Zeile, keine zweite Schreibung", async () => {
    await laden();
    await B.bueroRepository.eintragen({ sammel: tage(5), akteur: "Lohnbuero" });
    const r = await B.bueroRepository.eintragen({ sammel: tage(5), akteur: "Lohnbuero" });
    expect(r.geschrieben).toHaveLength(5);
    expect(buero()).toHaveLength(5);
    expect(SETS.filter((k) => k === "state:buero")).toHaveLength(1);
  });

  it("Büro-Monat geschlossen : alles abgelehnt, nichts geschrieben", async () => {
    await laden();
    DB.set(B.BUERO_ABSCHLUSS_KEY, { value: JSON.stringify({ "2026-09": { status: "geschlossen" } }), version: 2 });
    const r = await B.bueroRepository.eintragen({ sammel: tage(3), akteur: "Lohnbuero" });
    expect(r.geschrieben).toEqual([]);
    expect(r.fehler).toHaveLength(3);
    expect(r.fehler[0].message).toMatch(/geschlossen/);
    expect(DB.has("state:buero")).toBe(false);
  });

  it("Sperrstand unlesbar : abgelehnt (fail-closed), nichts geschrieben", async () => {
    await laden();
    FAELLT.add(B.BUERO_ABSCHLUSS_KEY);
    const r = await B.bueroRepository.eintragen({ sammel: tage(2), akteur: "Lohnbuero" });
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
    const r = await B.bueroRepository.eintragen({ sammel: liste, akteur: "Lohnbuero" });
    expect(r.geschrieben.map((e) => e.datum)).toEqual(["2026-09-01", "2026-09-02"]);
    expect(r.fehler.map((f) => f.datum)).toEqual(["2026-09-03", "2026-09-04"]);
    expect(r.fehler[0].message).toMatch(/freigegeben/);
  });

  it("der Kalender ruft die Sammelbuchung, keine Schleife über eintragen", () => {
    const K = fs.readFileSync("src/modules/lohn/components/BueroKalender.jsx", "utf8");
    expect(K).toMatch(/if \(sammelAn\(\)\) \{ try \{ const r = await bueroRepository\.eintragen\(\{ akteur: wer, sammel: neue\.map\(/);
    expect(K, "AUS : la boucle d'avant reste").toMatch(/\} else for \(const e of neue\) \{[^\n]*\n\s*try \{\s*await bueroRepository\.eintragen\(\{ maId: e\.maId/);
  });
});

describe("P30 · buero:monat_uebernehmen_sammel AUS", () => {
  it("⑦ AUS : sammel est ignoré par la porte (comme avant), rien n'est écrit en lot", async () => {
    SCH.an = false;
    await laden();
    let f = null; try { await B.bueroRepository.eintragen({ sammel: tage(3), akteur: "Lohnbuero" }); } catch (e) { f = e; }
    expect(buero().length, "aucun lot sous AUS").toBe(0);
    expect(f, "AUS : la porte d'avant refuse un appel sans maId/datum").toBeTruthy();
  });
});
