// ============================================================
//  R3.3 Einsatzsteuerung — WER AUS DER SCHICHT FAELLT, BEKOMMT KEIN
//  « NEU BESTAETIGEN ».
//
//  Befund (Koordinator, Agent D): faellt eine Schicht weg (Zeile geloescht,
//  Person ersetzt), blieb « Neu bestätigen » beim MA offen. Gemessen:
//   ① Zeile loeschen: `meldeAenderung` lief VOR dem Splice und schickte der
//     geloeschten Zeile selbst « Schicht geändert — neu bestätigen »; ihre
//     Glocken wurden nie zurueckgezogen (kein `meldeEntfernt`).
//   ② « Zwilling fertig »: auch die aus der Zelle ENTFERNTE Person bekam
//     « neu bestätigen ».
//  Name leeren, Person ersetzen, Tag/Schicht loeschen liefen schon ueber
//  `meldeEntfernt` -> `schichtGlockenErledigen` (idempotent, nur diese
//  Person und diese Schicht) — das bleibt so und wird hier mitgeprueft.
//  Fixtures erfunden.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { bestaetigteDerSchicht, zwillingNeuBestaetigen } from "../personen.js";
import { beantworteteSchichtNotifs } from "../../notifications/ereignisse.js";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

const eins = [
  { id: "W_0_2_0", block: 0, tag: 2, pi: 0, name: "Max Beispiel", maId: "m1" },
  { id: "W_0_2_1", block: 0, tag: 2, pi: 1, name: "Eva Muster", maId: "m2" },
  { id: "W_0_3_0", block: 0, tag: 3, pi: 0, name: "Max Beispiel", maId: "m1" },
];
const status = new Map([["W_0_2_0", { st: "bestaetigt" }], ["W_0_2_1", { st: "geaendert" }], ["W_0_3_0", { st: "bestaetigt" }]]);

describe("R3.3 · entfernt heisst: kein neues « neu bestätigen »", () => {
  it("① die geloeschte Zeile ist nicht unter den Empfaengern der Aenderung", () => {
    const r = bestaetigteDerSchicht(eins, status, { block: 0, tag: 2, ohnePi: 0 });
    expect(r.map((e) => e.maId)).toEqual(["m2"]);
    // ohne ohnePi: beide (das Verhalten fuer echte Aenderungen bleibt)
    expect(bestaetigteDerSchicht(eins, status, { block: 0, tag: 2 }).map((e) => e.maId)).toEqual(["m1", "m2"]);
  });

  it("① App: Zeile loeschen zieht die Glocken der Zeile zurueck und schliesst sie von der Aenderung aus", () => {
    const i = APP.indexOf("const delPersonenZeile=");
    const block = APP.slice(i, APP.indexOf("const addP=", i));
    expect(block).toMatch(/meldeEntfernt\(bi,pi,d,/);
    expect(block).toMatch(/meldeAenderung\(bi,d,null,pi\)/);
    const m = APP.indexOf("const meldeAenderung=");
    expect(APP.slice(m, m + 400)).toMatch(/bestaetigteDerSchicht\(/);
  });

  it("die anderen Entfernen-Wege ziehen schon zurueck (meldeEntfernt -> schichtGlockenErledigen)", () => {
    const m = APP.indexOf("const meldeEntfernt=");
    expect(APP.slice(m, m + 1200)).toMatch(/schichtGlockenErledigen\(altMaId,\{weekTag:week\.tag,block:bi,tag:d\}\)/);
    const d = APP.indexOf("const delSchichtAusfuehren=");
    expect(APP.slice(d, d + 1500)).toMatch(/meldeEntfernt\(bi,pi,d,eff\.name,eff\.maId\)/);
  });

  it("der Rueckzug trifft nur diese Person und diese Schicht, und ein zweiter Lauf findet nichts mehr", () => {
    const z = (tag) => ({ tab: "plan", weekTag: "W", block: 0, tag });
    const liste = [
      { id: "a", an: "ma:m1", typ: "schicht_aenderung", ziel: z(2) },
      { id: "b", an: "ma:m1", typ: "schicht_zuweisung", ziel: z(2) },
      { id: "c", an: "ma:m1", typ: "schicht_aenderung", ziel: z(3) },   // andere Schicht derselben Person
      { id: "d", an: "ma:m2", typ: "schicht_aenderung", ziel: z(2) },   // andere Person derselben Schicht
    ];
    // so filtert schichtenGlockenErledigen (notifications/repository.js)
    const ziehen = (l) => beantworteteSchichtNotifs(l.filter((n) => n.an === "ma:m1"), { weekTag: "W", block: 0, tag: 2 });
    expect(ziehen(liste).sort()).toEqual(["a", "b"]);
    const danach = liste.filter((n) => !["a", "b"].includes(n.id));
    expect(ziehen(danach)).toEqual([]);
  });

  it("② Zwilling: nur wer die Zelle jetzt traegt, muss neu bestaetigen", () => {
    const seit = { "0|0|2": { name: "Max Beispiel", maId: "m1", uhrzeit: "07:00-15:00" },
      "0|1|2": { name: "Eva Muster", maId: "m2", uhrzeit: "07:00-15:00" } };
    const jetzt = { "0|0|2": { name: "Tom Probe", maId: "m3", uhrzeit: "07:00-15:00" },
      "0|1|2": { name: "Eva Muster", maId: "m2", uhrzeit: "08:00-16:00" } };
    const r = zwillingNeuBestaetigen(seit, jetzt);
    expect([...r.keys()].sort()).toEqual(["m2", "m3"]);
    expect(r.has("m1"), "Max wurde ersetzt: kein neu bestätigen").toBe(false);
    expect(r.get("m2")).toEqual({ block: 0, tag: 2 });
    expect(APP).toMatch(/zwillingNeuBestaetigen\(bl\.seit,jetzt\)/);
  });
});
