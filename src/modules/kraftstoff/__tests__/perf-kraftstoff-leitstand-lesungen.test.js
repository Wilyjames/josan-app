// ============================================================
//  K4-PERF-KRAFTSTOFF · 30.10.2026 — « Die App ist immer noch sehr langsam:
//  Kraftstoff » (Inhaber, Koordinator #43). Bank für die LESUNGEN des
//  Kraftstoff-Leitstands, Team-Modus, Host-Doppel mit Laufzeit.
//
//  GEMESSENE URSACHEN (Basis r363 `ad11ace5f`) :
//   (a) `leitstand`, `fahrzeuge` und `lohnabzuege` sind REINE Lesungen, liefen
//       aber durch die SCHREIB-Warteschlange von `state:fuelreq`
//       (`seriellesRepository`, `nurLesen` ohne sie). Folge : beim Öffnen wartet
//       `fahrzeuge` auf die volle Lesung von `leitstand` (eine Welle mehr), und
//       jede Lesung des Leitstands wartet hinter einem laufenden Schreiben.
//   (b) Beim Öffnen fragen `leitstand`, `verbrauchRegeln` und `doppelVersuche`
//       im selben Takt je für sich die GANZE Clef `state:fuelreq` an (Staging :
//       131 844 B, 56 Anfragen) : drei volle Lesungen statt einer, und nach
//       jeder Invalidierung von ["kraftstoff"] drei Versionsköpfe statt einem.
//
//  Fälle :
//   ① kalt öffnen : genau 1 volle Lesung von `state:fuelreq` (ROT : 3) ;
//   ② kalt öffnen : `fahrzeuge` startet, bevor `state:fuelreq` zurück ist —
//      eine Welle (ROT : zwei Wellen, `fuhrpark` erst nach `fuelreq`) ;
//   ③ warm (nach der ersten Lesung, wie nach einer Invalidierung) : 1 Kopf
//      auf `state:fuelreq`, 0 volle Lesungen (ROT : 3 Köpfe) ;
//   ④ ein laufendes Schreiben hält die Lesung des Leitstands nicht auf
//      (ROT : `leitstand` wartet das Schreiben ab) ;
//   ⑤ Verhalten gleich : dieselben Daten wie die Einzellesung, und eine Lesung
//      in einem SPÄTEREN Takt liest neu (kein Veralten durch das Teilen) ;
//   ⑥ Schreibwege bleiben in der Schlange (die Reihenfolge der Schreibungen).
//  Alle Daten erfunden ; Größe nach Staging (nur Zähler/Bytes gelesen).
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";

const LATENZ_MS = 40;

// Erfundene Welt in der Größe von Staging (30.10.2026, nur Zähler gelesen) :
// 56 Anfragen, 36 Transaktionen, 58 Belege, 12 Bewegungen, 6 Lohnabzüge,
// 2 Belegverluste — ≈ 132 kB.
function fuelreqWelt(faktor = 1) {
  const anfragen = []; const transaktionen = []; const belege = []; const bewegungen = [];
  for (let i = 0; i < 56 * faktor; i++) {
    anfragen.push({ id: `a${i}`, maId: `ma${i % 14}`, name: `Person ${i % 14} (erfunden)`, status: i % 3 ? "angenommen" : "eingereicht",
      betragVorschlag: 40 + (i % 7), createdAt: `2026-10-${String(1 + (i % 28)).padStart(2, "0")}T08:00:00Z`,
      schichtId: `w2026-43_b${i % 4}_t${i % 5}_p0`, notiz: "x".repeat(400) });
    if (i % 3) transaktionen.push({ id: `t${i}`, anfrageId: `a${i}`, betrag: 40, createdAt: "2026-10-02T09:00:00Z" });
  }
  for (let i = 0; i < 58 * faktor; i++)
    belege.push({ id: `b${i}`, transaktionId: `t${i}`, status: i % 2 ? "eingereicht" : "fehlt", betrag: 39.5,
      ocrText: "OCR ".repeat(300), createdAt: "2026-10-03T10:00:00Z" });
  for (let i = 0; i < 12 * faktor; i++) bewegungen.push({ id: `bw${i}`, maId: `ma${i % 14}`, betrag: -2, createdAt: "2026-10-04T10:00:00Z" });
  return { anfragen, transaktionen, belege, bewegungen, chats: [], rueckzahlungen: [],
    lohnabzuege: [{ id: "l1", maId: "ma1", monat: "2026-10", createdAt: "2026-10-05" }], belegverluste: [], konten: { ma1: { aufrechnung: true } },
    verbrauchRegeln: { schwelleProzent: 25 } };
}
const fuhrparkWelt = () => ({ fahrzeuge: [{ id: "fz-1", kennzeichen: "X-1 (erfunden)", verbrauch: 8 }], einstellungen: {} });

function hostWelt() {
  const lager = new Map(); const versionen = new Map(); const spur = []; let uhr = 0;
  const neuAm = () => new Date(Date.UTC(2026, 9, 30, 12, 0, uhr++)).toISOString();
  const setzen = (k, v) => { lager.set(k, typeof v === "string" ? v : JSON.stringify(v)); versionen.set(k, { v: (versionen.get(k)?.v || 0) + 1, am: neuAm() }); };
  const warte = () => new Promise((r) => setTimeout(r, LATENZ_MS));
  const host = {
    async get(k) { spur.push(`start:get:${k}`); await warte(); spur.push(`ende:get:${k}`);
      if (!lager.has(k)) return null; const s = versionen.get(k); return { value: lager.get(k), version: s.v, am: s.am, da: true }; },
    async kopf(k) { spur.push(`start:kopf:${k}`); await warte(); spur.push(`ende:kopf:${k}`);
      if (!lager.has(k)) return { version: null, am: null, da: false }; const s = versionen.get(k); return { version: s.v, am: s.am, da: true }; },
    async set(k, v) { spur.push(`set:${k}`); await warte(); setzen(k, v); return { version: versionen.get(k).v }; },
    subscribe() { return () => {}; },
    sitzungBeenden() {},
  };
  return { host, spur, setzen, lager };
}

const lagerVon = (m) => ({ getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, v), removeItem: (k) => m.delete(k) });
let welt, S, K;
async function laden() {
  welt = hostWelt();
  welt.setzen("state:fuelreq", fuelreqWelt());
  welt.setzen("state:fuhrpark", fuhrparkWelt());
  vi.stubGlobal("window", {});
  vi.stubGlobal("localStorage", lagerVon(new Map()));
  vi.stubGlobal("sessionStorage", lagerVon(new Map()));
  vi.resetModules();
  S = await import("../../../lib/storage.js");
  K = await import("../repository.js");
  S.setDemo(false); window.storage = welt.host;
}
const zaehle = (art, key) => welt.spur.filter((x) => x === `start:${art}:${key}`).length;
// Was TanStack im selben Takt startet, wenn der Leitstand aufgeht (useLeitstand,
// useFahrzeuge, VERBRAUCH_REGELN_QK, DOPPELVERSUCHE_QK).
const oeffnen = () => Promise.all([K.kraftstoffRepository.leitstand(), K.kraftstoffRepository.fahrzeuge(),
  K.kraftstoffRepository.verbrauchRegeln(), K.kraftstoffRepository.doppelVersuche()]);

beforeEach(async () => {
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
  await laden();
});
afterEach(() => { vi.unstubAllGlobals(); vi.resetModules(); vi.restoreAllMocks(); });

describe("K4-PERF-KRAFTSTOFF — Lesungen des Leitstands", () => {
  it("① kalt öffnen : genau eine volle Lesung von state:fuelreq", async () => {
    const [lt, , regeln] = await oeffnen();
    expect(lt.anfragen.length).toBe(56);
    expect(regeln.schwelleProzent).toBe(25);
    expect(zaehle("get", "state:fuelreq")).toBe(1);
  });

  it("② kalt öffnen : der Fuhrpark wartet nicht auf state:fuelreq (eine Welle)", async () => {
    await oeffnen();
    const i = (x) => welt.spur.indexOf(x);
    expect(i("start:get:state:fuhrpark")).toBeGreaterThanOrEqual(0);
    expect(i("start:get:state:fuhrpark")).toBeLessThan(i("ende:get:state:fuelreq"));
  });

  it("③ warm (wie nach einer Invalidierung) : ein Kopf, keine volle Lesung", async () => {
    await oeffnen();
    welt.spur.length = 0;
    const [lt] = await oeffnen();
    expect(lt.anfragen.length).toBe(56);
    expect(zaehle("get", "state:fuelreq")).toBe(0);
    expect(zaehle("kopf", "state:fuelreq")).toBe(1);
  });

  it("④ ein laufendes Schreiben hält die Lesung des Leitstands nicht auf", async () => {
    let freigeben; const schreiben = S.sSeriell("state:fuelreq", () => new Promise((r) => { freigeben = r; }));
    const reihenfolge = [];
    const lesen = K.kraftstoffRepository.leitstand().then((lt) => { reihenfolge.push("gelesen"); return lt; });
    const fz = K.kraftstoffRepository.fahrzeuge().then(() => reihenfolge.push("fahrzeuge"));
    await new Promise((r) => setTimeout(r, LATENZ_MS * 4));
    reihenfolge.push("schreiben-fertig"); freigeben(); await schreiben;
    await Promise.all([lesen, fz]);
    expect(reihenfolge.indexOf("gelesen")).toBeLessThan(reihenfolge.indexOf("schreiben-fertig"));
    expect(reihenfolge.indexOf("fahrzeuge")).toBeLessThan(reihenfolge.indexOf("schreiben-fertig"));
  });

  it("⑤ Verhalten gleich : dieselben Daten, und ein späterer Takt liest neu", async () => {
    const [geteilt] = await oeffnen();
    const einzeln = await K.kraftstoffRepository.leitstand();
    expect(geteilt).toEqual(einzeln);
    // Eine Lesung läuft noch ; der Server ändert sich ; eine Lesung im NÄCHSTEN
    // Takt darf sich nicht an die alte hängen.
    const alt = K.kraftstoffRepository.leitstand();
    await new Promise((r) => setTimeout(r, 5));
    const neu = fuelreqWelt(); neu.anfragen = neu.anfragen.slice(0, 3); welt.setzen("state:fuelreq", neu);
    const spaeter = K.kraftstoffRepository.leitstand();
    await alt;
    expect((await spaeter).anfragen.length).toBe(3);
    // Die geteilte Lesung gibt jedem Aufrufer seine eigene Liste.
    const [a, b] = await Promise.all([K.kraftstoffRepository.uebersicht("ma1"), K.kraftstoffRepository.uebersicht("ma1")]);
    expect(a).toEqual(b);
    expect(a.anfragen).not.toBe(b.anfragen);
  });

  it("⑥ Schreibwege bleiben in der Schlange", async () => {
    const reihenfolge = [];
    let freigeben; const schreiben = S.sSeriell("state:fuelreq", () => new Promise((r) => { freigeben = r; }));
    const zweites = K.kraftstoffRepository.aufrechnungFreischalten({ maId: "ma2", an: true })
      .then(() => reihenfolge.push("zweites"), () => reihenfolge.push("zweites"));
    await new Promise((r) => setTimeout(r, LATENZ_MS * 3));
    reihenfolge.push("erstes"); freigeben(); await schreiben; await zweites;
    expect(reihenfolge).toEqual(["erstes", "zweites"]);
  });
});
