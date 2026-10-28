// ============================================================
//  R3.5.4 · 28.10.2026 — EXT-25 « Lesen schreibt nie » (master).
//  Prod-Sweep 3.5.3: master schreibt beim bloßen Öffnen von ~20 Ansichten
//  `state:lohnkosten`, `state:eventlog`, `state:eventlog_stand` (Start bei
//  `rentab`). Ursache (Boot-Bank `--waechter --rollen master --lohnkosten-veraltet`):
//  der Eröffnungs-Dépôt der Rentabilität (benannte Ausnahme lohnkosten_ablage)
//  wird gesperrt (403) ; sSet legt ihn als « verweigert » in die Warteschlange,
//  und `OfflineLeiste.automatischSenden` (Timer 10 s) spielt ihn in den
//  Folge-Ansichten nach — PATCH state:lohnkosten erneut + Verlauf-Spur
//  « ausstand_automatisch_beiseitegelegt » (eventlog, eventlog_stand).
//  Koordinator-Entscheid (#20, 17:43Z): Option A bleibt, idempotent ; Zusatz B.
//   A① zweimal öffnen ohne Datenänderung: 0 Schreibungen, eventlog eingeschlossen ;
//   A② mit Datenänderung: genau 1 Dépôt und 1 Verlauf-Zeile ;
//   A③ die Wächter-Ausnahme deckt genau diese eine Zeile, nie ohne Dépôt
//      (rot ohne Fix: die Zeile zählte als Schreibversuch) ;
//   B① eine OHNE Geste entstandene, verweigerte Schreibung geht nicht in die
//      Warteschlange — weder Timer (ausstandSenden) noch Start spielen sie
//      nach (rot ohne Fix) ;
//   B② eine verweigerte Schreibung einer Geste bleibt wie bisher in der Warteschlange ;
//   B③ der Dépôt der Rentabilität schreibt als « ohne Geste ».
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo } from "../lib/storage.js";
import { setVerlaufAkteur } from "../lib/verlauf.js";
import * as lk from "../modules/statistik/lohnkosten.js";
import { benannteAusnahme } from "../lib/leseAufrufe.js";

const AG = { "Baustelle A": 10000, "Baustelle B": 2500 };
const hinterlegtZeilen = () => JSON.stringify(MEM).split("lohnkosten_hinterlegt").length - 1;

describe("A · der Eröffnungs-Dépôt ist idempotent", () => {
  beforeEach(() => {
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(true); lk._ablageVersuchtLeeren();
    setVerlaufAkteur({ name: "Master", rolle: "Administrator", drole: "master" });
  });
  it("A② + A① mit Änderung genau 1 + 1 ; danach zweimal öffnen ohne Änderung: 0", async () => {
    const r1 = await lk.lohnkostenAblegen("2026", AG);
    expect(r1.geschrieben).toBe(true);
    expect(hinterlegtZeilen()).toBe(1);
    const nach = JSON.stringify(MEM);
    for (let i = 0; i < 2; i++) {   // zwei neue Seitenladungen, gleiche Daten
      lk._ablageVersuchtLeeren();
      const r = await lk.lohnkostenAblegen("2026", { ...AG });
      expect(r.geschrieben).toBe(false);
      expect(r.grund).toBe("unverändert");
    }
    expect(JSON.stringify(MEM)).toBe(nach);
    lk._ablageVersuchtLeeren();
    expect((await lk.lohnkostenAblegen("2026", { ...AG, "Baustelle B": 3000 })).geschrieben).toBe(true);
    expect(hinterlegtZeilen()).toBe(2);
  });
  it("A③ Wächter: eine Verlauf-Zeile je gezähltem Dépôt, keine ohne Dépôt", () => {
    const z = new Map();
    expect(benannteAusnahme("state:eventlog", { zaehler: z })).toBe(null);   // ohne Dépôt: ein Versuch
    expect(benannteAusnahme("state:lohnkosten", { zaehler: z })).toBe("lohnkosten_ablage");
    expect(benannteAusnahme("state:eventlog", { zaehler: z })).toBe("lohnkosten_ablage");
    expect(benannteAusnahme("state:eventlog_stand", { zaehler: z })).toBe("lohnkosten_ablage");
    expect(benannteAusnahme("state:eventlog", { zaehler: z })).toBe(null);
    expect(benannteAusnahme("state:eventlog_stand", { zaehler: z })).toBe(null);
    expect(benannteAusnahme("state:lohnkosten", { zaehler: z })).toBe(null);
  });
});

const VERWEIGERT = { code: "42501", message: "bank: blockiert", status: 403 };
function stubWelt() {
  const lager = new Map(); const setKeys = []; let wirft = null;
  const teamSpeicher = {
    async get(k) { return lager.has(k) ? { value: lager.get(k), version: 1, da: true } : null; },
    async set(k, v) { setKeys.push(k); if (wirft) throw wirft; lager.set(k, v); return { version: 2 }; },
    sitzungBeenden() {}, subscribe() { return () => {}; },
  };
  return { lager, setKeys, teamSpeicher, wirf: (e) => { wirft = e; } };
}

describe("B · verweigert ohne Geste: nie automatisch nachgespielt", () => {
  let welt, S;
  beforeEach(async () => {
    welt = stubWelt();
    const m = new Map();
    vi.stubGlobal("window", {});
    vi.stubGlobal("localStorage", { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) });
    vi.resetModules();
    S = await import("../lib/storage.js");
    S.setDemo(false);
    window.storage = welt.teamSpeicher;
    vi.spyOn(console, "warn").mockImplementation(() => {});
    vi.spyOn(console, "info").mockImplementation(() => {});
  });
  afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

  it("B① ohne Geste: keine Warteschlange, kein Nachspielen per Timer oder Start", async () => {
    welt.wirf(VERWEIGERT);
    await expect(S.sSet("state:lohnkosten", { "2026": { A: 1 } }, { ohneGeste: true })).rejects.toBeTruthy();
    expect(welt.setKeys).toEqual(["state:lohnkosten"]);
    expect(S.ausstehendeSchreibungen()).toHaveLength(0);
    await S.ausstandSenden();     // was der Timer (OfflineLeiste.automatischSenden) ruft
    await S.ausstandBeimStart();  // was der Start ruft
    expect(welt.setKeys).toEqual(["state:lohnkosten"]);
  });
  it("B② mit Geste (ohne Marke): bleibt wie bisher in der Warteschlange", async () => {
    welt.wirf(VERWEIGERT);
    await expect(S.sSet("state:material", { a: 1 })).rejects.toBeTruthy();
    const [e] = S.ausstehendeSchreibungen();
    expect(e && e.grund).toBe("verweigert");
  });
  it("B③ der Dépôt der Rentabilität schreibt als « ohne Geste »", () => {
    const LK = readFileSync("src/modules/statistik/lohnkosten.js", "utf8");
    expect(LK).toMatch(/await sSet\(LOHNKOSTEN_KEY, \{ \.\.\.alt, \[p\]: \{ \.\.\.agregat, _ts: new Date\(\)\.toISOString\(\) \} \}, \{ ohneGeste: true \}\);/);
  });
});
