// « Als bereit gemeldet, war es nicht » und « Machbarkeitsnachweis neu prüfen » (JUMEAU-3, 25.12.2026) : wann sie gehen, an wen, ohne Namen ; und was der Schirm danebenstellt.
import { afterEach, describe, expect, it } from "vitest";
import { falschGlocken, falschId, falschMelden, nachweisGlocke, schichtVon, signalHausSetzen, signalWeg } from "../bereitSignal1225.js";
import { vergleichen } from "../../../../modules/zwillingFolgen/machbarVorher1225.js";

const JETZT = new Date("2026-12-23T09:00:00Z"), W = [{ tag: "21.12-27.12.26", monday: new Date(2026, 11, 21), blocks: [{ titles: ["", "", "", "Musterstadt", "", "", ""] }] }];
afterEach(() => signalHausSetzen(null));

describe("Als bereit gemeldet, war es nicht", () => {
  it("eine Glocke je Schicht an die Einsatzleitung, mit Ort, Tag und Uhrzeit", () => {
    const g = falschGlocken([{ ursache: "person", id: "schicht:2026-12-21:0-3", am: "2026-12-22T13:05:00Z" }, { ursache: "zusage", id: "schicht:0-3", am: "2026-12-22T14:00:00Z" }], W, JETZT);
    expect(g.length).toBe(1); expect(g[0]).toMatchObject({ an: "dispo:einsatzleiter", typ: "v2_falsch_bereit", ziel: { view: "plan", weekTag: "21.12-27.12.26", bi: 0 } });
    expect(g[0].text).toBe("Musterstadt, 24.12.2026: war am 22.12.2026 um 14:05 gelöst und ist wieder offen. Bitte die Schicht neu lösen.");
  });
  it("nichts für eine vergangene Schicht, ein Papier oder etwas, das nie gelöst war", () => {
    expect(falschGlocken([{ ursache: "person", id: "schicht:2026-12-21:0-1", am: "2026-12-21T10:00:00Z" }, { ursache: "ln", id: "ln:2026-12-21:0-3", am: "2026-12-22T10:00:00Z" }, { ursache: "person", id: "schicht:2026-12-21:0-3" }], W, JETZT)).toEqual([]);
  });
  it("sie geht einmal hinaus, und weg, wenn es wieder stimmt", async () => {
    const los = [], weg = []; signalHausSetzen({ repo: async () => ({ sendeAlle: async (l) => los.push(...l.map((x) => x.id)), zurueckziehenAlle: async (l) => weg.push(...l) }), wochen: async () => W });
    const l = [{ ursache: "person", id: "schicht:2026-12-21:0-3", am: "2026-12-22T13:05:00Z" }]; await falschMelden(l, JETZT); await falschMelden(l, JETZT); const id = falschId(schichtVon(l[0].id, JETZT)); expect(los).toEqual([id]);
    await signalWeg([id]); expect(weg).toEqual([id]); await falschMelden(l, JETZT); expect(los.length).toBe(2);
  });
  it("ein Fehler der Glocke hält nichts auf", async () => { signalHausSetzen({ repo: async () => { throw new Error("Netz"); }, wochen: async () => { throw new Error("Netz"); } }); expect(await falschMelden([{ ursache: "person", id: "schicht:2026-12-21:0-3", am: "2026-12-22T13:05:00Z" }], JETZT)).toEqual([]); });
});

describe("Machbarkeitsnachweis neu prüfen", () => {
  const m = (antwort, satz = "") => ({ antwort, satz, je: { "w|0|3": { antwort, wort: antwort, satz } } }), T = (h) => new Date(`2026-12-23T${h}:00Z`);
  it("eine schlechtere Antwort steht neben der alten und meldet sich ; dieselbe Antwort danach nicht noch einmal", () => {
    const a = vergleichen(m("bereit", "Alle Plätze sind besetzt."), {}, T("07:00")); expect(a.schlechter).toEqual([]); expect(a.m.je["w|0|3"].vorher).toBeUndefined();
    const b = vergleichen(m("gesperrt", "1 Platz ohne Person."), a.neu, T("09:00")); expect(b.schlechter).toEqual(["w|0|3"]); expect(b.m.satz).toBe("1 Platz ohne Person. War heute um 08:00 „Bereit“.");
    const c = vergleichen(m("gesperrt", "1 Platz ohne Person."), b.neu, T("10:00")); expect(c.schlechter).toEqual([]); expect(c.m.satz).toBe(b.m.satz);
    const d = vergleichen(m("bereit", ""), c.neu, T("11:00")); expect(d.gut).toEqual(["w|0|3"]); expect(d.schlechter).toEqual([]);
  });
  it("« Nicht geprüft » ist keine Antwort : nichts wird gemerkt, nichts verglichen", () => {
    const a = vergleichen(m("bereit"), {}, T("07:00")), b = vergleichen(m("ungeprueft"), a.neu, T("09:00")); expect(b.neu).toEqual(a.neu); expect(b.schlechter).toEqual([]);
  });
  it("mit und ohne die Person des vollen Knopfs sind zwei Fragen", () => {
    const a = vergleichen(m("bereit"), {}, T("07:00"), { "w|0|3": { mit: true } }), b = vergleichen(m("gesperrt"), a.neu, T("08:00"), { "w|0|3": { mit: false } }); expect(b.schlechter).toEqual([]);
  });
  it("die Glocke nennt Ort und Tag, nie eine Person", () => {
    expect(nachweisGlocke({ s: schichtVon("schicht:2026-12-21:0-3"), ort: "Musterstadt", weekTag: "x", vor: { wort: "Bereit", am: "2026-12-23T07:00:00Z" }, wort: "Gesperrt" }, JETZT)).toMatchObject({ typ: "v2_nachweis_neu_pruefen", text: "Musterstadt, 24.12.2026: war heute um 08:00 „Bereit“, jetzt „Gesperrt“. Bitte die Schicht neu ansehen." });
  });
});
