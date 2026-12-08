// ============================================================
//  AUDIT-FIX modB 08.12.2026 · B04 — ZWILLING : ZWEI REJEUX AUF DEMSELBEN
//  WORKER — DER ERSTE WARTETE EWIG.
//  `globalRechnenNetz` teilt EINEN Worker je gelesenem Verlauf (Modulzustand
//  `sitzung`). Ein zweiter Aufruf, solange der erste lief, schickte den
//  Verlauf ein zweites Mal (der Worker setzt dabei seinen Verlauf auf null)
//  und ÜBERSCHRIEB `onmessage` : die Antwort des ersten kam an, wurde
//  verworfen (fremde id), und sein Versprechen blieb offen — « Die
//  Simulation läuft noch … » für immer. Jetzt : die Aufrufe einer Sitzung
//  laufen nacheinander, jeder bekommt seine Antwort, der Verlauf geht einmal.
//  ROT auf c7856fce90.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { globalRechnenNetz, globalRechnerSchliessen, _bancGlobalWorkerSetzen } from "../../modules/zwillingRechner/rejeuGlobalRechner.js";

function fakeWorker(log) {
  const w = { onmessage: null, onerror: null, onmessageerror: null,
    postMessage(m) {
      log.push(m.typ);
      if (m.typ === "rechnen") setTimeout(() => { if (w.onmessage) w.onmessage({ data: { typ: "ergebnis", id: m.id, ok: true, wert: "r" + m.a } }); }, 5);
    },
    terminate() {} };
  return w;
}
const sofort = () => Promise.resolve();
const zeitlimit = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error("haengt")), ms))]);

afterEach(() => { globalRechnerSchliessen(); _bancGlobalWorkerSetzen(null); });

describe("B04 · zwei Rejeux nacheinander auf einer Sitzung", () => {
  it("beide Ergebnisse kommen an, der Verlauf geht einmal", async () => {
    const log = [];
    _bancGlobalWorkerSetzen(() => fakeWorker(log));
    const verlauf = { zeilen: [1, 2, 3] };
    const faden = () => (function* () { yield 0; return "faden"; })();
    const a = globalRechnenNetz(verlauf, 1, { faden, ruhe: sofort });
    const b = globalRechnenNetz(verlauf, 2, { faden, ruhe: sofort });
    const [ra, rb] = await zeitlimit(Promise.all([a.ergebnis, b.ergebnis]), 1000);
    expect(ra).toMatchObject({ wert: "r1", worker: true });
    expect(rb).toMatchObject({ wert: "r2", worker: true });
    expect(log.filter((t) => t === "kopf")).toHaveLength(1);
  });
  it("ein abgebrochener erster lässt den zweiten rechnen", async () => {
    const log = [];
    _bancGlobalWorkerSetzen(() => fakeWorker(log));
    const verlauf = { zeilen: [1] };
    const faden = () => (function* () { yield 0; return "faden"; })();
    const a = globalRechnenNetz(verlauf, 1, { faden, ruhe: sofort });
    const b = globalRechnenNetz(verlauf, 2, { faden, ruhe: sofort });
    a.abbrechen();
    await expect(a.ergebnis).rejects.toMatchObject({ abgebrochen: true });
    const rb = await zeitlimit(b.ergebnis, 1000);
    expect(rb.wert === "r2" || rb.wert === "faden").toBe(true);
  });
});
