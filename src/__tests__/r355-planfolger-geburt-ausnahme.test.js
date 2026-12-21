// ============================================================
//  R3.5.5 · 28.10.2026 — Nachtrag EXT-25 (Koordinator #34): benannte Ausnahme
//  `planfolger_geburt`. LN und Checkliste entstehen beim Laden des Plans ohne
//  Geste (Inhaber-Wortlaut 507/452/516, lib/dokument/planFolger.js). Die
//  Wächter-Bank deckt NUR die Geburt eines fehlenden Plan-Dokuments:
//   ① dokument_setzen einer Fiche in Version 1 ohne Vorgänger, je Dokument
//     einmal (rot ohne Fix: die Ausnahme fehlte) ;
//   ② ihre eine Verlauf-Zeile (eventlog + eventlog_stand) je Geburt ;
//   ③ nicht gedeckt: ohne Geburt (neue Version, Ganz-Schreiben von
//     state:dokumente), zweites Öffnen derselben Fiche, eventlog ohne Geburt.
//  Boot-Bank: `--waechter --rollen einsatzleiter --ansichten Wochenplan
//  --plan-geburt --durchlassen` (zweites Öffnen und Neustart: 0).
//  Nachtrag2 (Koordinator #34 18:50Z): die Geburt trägt die Marke `ohneGeste`
//   ④ verweigert geht sie nicht in die Warteschlange — kein Nachspielen per
//     Timer oder Start (rot ohne Fix) ; Boot-Bank gesperrt, Neustart: 0 ;
//   ⑤ planFolger → nachfuehren → sSet trägt die Marke ; Gesten nicht.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { benannteAusnahme, BENANNTE_AUSNAHMEN } from "../lib/leseAufrufe.js";

const DOK = "rpc/dokument_setzen[state:dokumente]";

describe("R3.5.5 · planfolger_geburt", () => {
  it("① + ② je Dokument eine Geburt, je Geburt eine Verlauf-Zeile", () => {
    expect(BENANNTE_AUSNAHMEN.map((a) => a.name)).toContain("planfolger_geburt");
    const z = new Map();
    expect(benannteAusnahme(DOK, { zaehler: z, detail: "dok-lnw-1" })).toBe("planfolger_geburt");
    expect(benannteAusnahme("state:eventlog", { zaehler: z })).toBe("planfolger_geburt");
    expect(benannteAusnahme("state:eventlog_stand", { zaehler: z })).toBe("planfolger_geburt");
    expect(benannteAusnahme(DOK, { zaehler: z, detail: "dok-check-1" })).toBe("planfolger_geburt");   // zweite Fiche derselben Grappe
    expect(benannteAusnahme("state:eventlog", { zaehler: z })).toBe("planfolger_geburt");
    expect(benannteAusnahme("state:eventlog", { zaehler: z })).toBe(null);   // mehr Zeilen als Geburten
  });
  it("③ nicht gedeckt: ohne Geburt, zweites Mal, Ganz-Schreiben, eventlog allein", () => {
    const z = new Map();
    expect(benannteAusnahme("state:eventlog", { zaehler: z })).toBe(null);
    expect(benannteAusnahme(DOK, { zaehler: z })).toBe(null);   // neue Version / kein Dokument
    expect(benannteAusnahme(DOK, { zaehler: z, detail: "dok-lnw-1" })).toBe("planfolger_geburt");
    expect(benannteAusnahme(DOK, { zaehler: z, detail: "dok-lnw-1" })).toBe(null);
    expect(benannteAusnahme("state:dokumente", { zaehler: z })).toBe(null);
  });
});

const VERWEIGERT = { code: "42501", message: "bank: blockiert", status: 403 };
describe("R3.5.5 · Nachtrag2: verweigerte Geburt ohne Geste wird nie nachgespielt", () => {
  let S, setTeile;
  beforeEach(async () => {
    setTeile = [];
    const m = new Map();
    vi.stubGlobal("window", {});
    vi.stubGlobal("localStorage", { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) });
    vi.resetModules();
    S = await import("../lib/storage.js");
    S.setDemo(false);
    window.storage = {
      async get() { return { value: "[]", version: 1, da: true }; },
      async set(k) { setTeile.push("set:" + k); throw VERWEIGERT; },
      async setTeil(k) { setTeile.push("setTeil:" + k); throw VERWEIGERT; },
      sitzungBeenden() {}, subscribe() { return () => {}; },
    };
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "info").mockImplementation(() => {});
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

  it("④ Geburt (dok + ohneGeste) verweigert: keine Warteschlange, kein Nachspielen", async () => {
    const dok = { id: "dok-lnw-1", wurzel: "dok-lnw-1", version: 1, vorgaenger: null };
    await expect(S.sSet("state:dokumente", [dok], { dok, ohneGeste: true })).rejects.toBeTruthy();
    expect(S.ausstehendeSchreibungen()).toHaveLength(0);
    await S.ausstandSenden();
    await S.ausstandBeimStart();
    expect(setTeile).toEqual(["setTeil:state:dokumente"]);
  });
  it("⑤ planFolger markiert, nachfuehren reicht die Marke an sSet weiter", () => {
    const PF = readFileSync("src/lib/dokument/planFolger.js", "utf8");
    // 28.10.2026 · train-r355 (EXT-14): mit EXT-27 26ab5a1fe trägt derselbe Aufruf zusätzlich { gebuendelt: true }
    // (eine Invalidierung je Durchgang). Die Marke ohneGeste bleibt Pflicht, nur der Aufruf ist länger.
    expect(PF).toContain("const r = await ablage.nachfuehren({ ...auftrag, ohneGeste: !geste, ...(haltNachKommando ? { nurGeburt: true } : {}) }, { gebuendelt: true });"); expect(PF).toContain("const geste = freigabe instanceof Set && freigabe.size > 0;");   // acte de registre 17.11 (M6.DIAG, dokument:nachfuehren_auf_kommando) : la même écriture groupée ; `ohneGeste` vaut `!geste`, VRAI pour tout passage (geste = un clic « Nach Plan aktualisieren » seulement) — la définition de `geste` est exigée à côté
    const AB = readFileSync("src/lib/dokument/ablage.js", "utf8");
    expect(AB).toContain("const nurDok = (dok, ohneGeste = false) => (ohneGeste ? { dok, ohneGeste: true } : { dok });");
    const i = AB.indexOf("  async nachfuehren({");
    // 28.10.2026 · train-r355 (EXT-14): mit EXT-27 26ab5a1fe nimmt nachfuehren ein zweites Argument { gebuendelt }
    // und invalidiert über invalidierenOderMerken(gebuendelt) ; ohneGeste bleibt im ersten Argument und geht an nurDok.
    const block = AB.slice(i, AB.indexOf("invalidierenOderMerken(gebuendelt);", AB.indexOf("nurDok(neu, ohneGeste)", i)));
    expect(block).toMatch(/ohneGeste = false \} = \{\}, \{ gebuendelt = false \} = \{\}\) \{/);
    expect(block).toContain("nurDok(dok, ohneGeste)");
    expect(block).toContain("nurDok(neu, ohneGeste)");
  });
});
