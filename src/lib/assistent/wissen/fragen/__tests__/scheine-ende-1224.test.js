// Z3 24.12 : « Welche Scheine laufen im Dezember ab? », « Wer darf ab dem 1. Januar nicht mehr arbeiten? », et la ligne en tête (scheineEnde1224.js). Erfundene Namen.
import { describe, it, expect } from "vitest";
import { frag, text, id, mit } from "./hilfe-neu-1224.js";
import { welt } from "./welt.js";
import { scheineEnde, scheineSatz, jePerson } from "../../../../../modules/verwaltung/scheineEnde1224.js";
import { berlinTagPlus } from "../../../../dates.js";

const TYP = [{ id: "si", name: "Prüfungsschein 100 SI", kategorie: "pruefung" }, { id: "sa", name: "Prüfungsschein 150 SA", kategorie: "pruefung" }, { id: "med", name: "GEHEIM-ARZT", kategorie: "medizinisch" }, { id: "tit", name: "Aufenthaltstitel", kategorie: "aufenthalt_arbeit" }];
const dok = (n, ma, typId, ablaufAm, mehr = {}) => ({ id: n, mitarbeiterId: ma, typId, ablaufAm, createdAt: "2026-01-01", pruefung: { status: "geprueft" }, ...mehr });
const DOK = [dok("a", "m1", "si", "2026-12-31"), dok("b", "m1", "sa", "2026-12-31"), dok("c", "m2", "si", "2026-12-31"), dok("d", "m3", "si", "2027-01-10"), dok("e", "m3", "med", "2026-12-31"), dok("f", "m2", "tit", "2026-12-30")];
const w = (d = DOK) => mit("verwaltung", { ...welt().fragen.verwaltung.wert, dokumentTypen: TYP, maDokumente: d });
const LEUTE = [{ id: "m1", name: "Max Muster" }, { id: "m2", name: "Beispiel Ben" }, { id: "m3", name: "Anna Musterfrau" }, { id: "m4", name: "Weg Weiter", aktiv: false }];
const ende = (o = {}) => scheineEnde({ maDokumente: DOK, dokumentTypen: TYP, mitarbeiter: LEUTE, heute: "2026-12-24", jetzt: new Date("2026-12-24T12:00:00Z"), plus: berlinTagPlus, ...o });

describe("die Zeile", () => {
  it("der Tag mit den meisten Scheinen führt, ohne Plan ; Gesundheit, Titel und Ausgetretene zählen nicht", () => {
    const s = ende({ maDokumente: [...DOK, dok("x", "m4", "si", "2026-12-31")] }); expect(s.satz).toBe("3 Scheine von 2 Personen enden am 31.12."); expect(s.dazu).toBe("Dazu endet 1 Schein am 10.01."); expect(s.imPlan).toBe(0); expect(JSON.stringify(s)).not.toMatch(/GEHEIM|Aufenthalt|Weg/);
    expect(s.sorten.map((x) => [x.name, x.leute.length])).toEqual([["Prüfungsschein 100 SI", 3], ["Prüfungsschein 150 SA", 1]]);
  });
  it("am Tag danach verschwindet sie nicht ; ein gültiger neuer Schein nimmt die Person heraus", () => {
    expect(ende({ heute: "2027-01-02", jetzt: new Date("2027-01-02T12:00:00Z") }).satz).toBe("3 Scheine von 2 Personen sind am 31.12. abgelaufen.");
    expect(ende({ maDokumente: [...DOK, dok("neu", "m2", "si", "2029-12-31")] }).satz).toBe("2 Scheine von 1 Person enden am 31.12."); expect(ende({ maDokumente: [] })).toBe(null); expect(scheineSatz([])).toBe("");
  });
  it("ein neuer, noch ungeprüfter Schein wird genannt und nicht noch einmal angefordert ; was angefragt ist, auch nicht", () => {
    const s = ende({ glocken: [{ id: "dokument-angefordert:m1:si", stuecke: [{ typ: "sa" }] }], maDokumente: [...DOK, dok("neu", "m2", "si", "2029-12-31", { pruefung: null, createdAt: "2026-12-20" })] });
    expect(s.wartet).toBe(1); expect(s.gefragt).toBe(1); expect(s.offen.map((x) => x.dokumentId)).toEqual(["d"]);
    expect(jePerson(ende({ glocken: [] }).offen)[0]).toEqual({ mitarbeiterId: "m1", stuecke: [{ typId: "si", dokumentId: "a" }, { typId: "sa", dokumentId: "b" }] });
  });
  it("im Plan : Personen, nicht Schichten", () => expect(ende({ schichten: [{ maId: "m1", datum: "2026-12-26" }, { maId: "m1", datum: "2026-12-27" }, { name: "Beispiel Ben", datum: "2026-12-25" }, { maId: "m3", datum: "2027-01-05" }] }).imPlan).toBe(2));
});

describe("Wily", () => {
  for (const p of ["verwaltung", "einsatzleiter", "chefin"]) it(p, () => {
    const a = frag(p, "Welche Scheine laufen im Dezember ab?", w()); expect(id(a)).toBe("pers-f1"); expect(text(a)).toContain("3 Scheine laufen im Dezember 2026 ab, bei 2 Personen. Dazu 2 selbst eingetragene."); expect(text(a)).not.toMatch(/GEHEIM|Aufenthalt/);
    const b = frag(p, "Wer darf ab dem 1. Januar nicht mehr arbeiten?", w()); expect(id(b)).toBe("pers-f2"); expect(text(b)).toContain("Bei 2 Personen endet vorher ein Schein"); expect(text(b)).toContain("Max Muster: Prüfungsschein 100 SI bis 31.12.2026, Prüfungsschein 150 SA bis 31.12.2026"); expect(text(b)).not.toMatch(/GEHEIM|Anna/);
    expect(text(frag(p, "Wie viele Scheine enden am 31.12.?", w()))).toContain("3 Scheine laufen am Donnerstag, 31.12.2026 ab");
  });
  it("die Einsatzleitung bekommt nur Scheine, auch wenn sie nach Dokumenten fragt ; andere Profile nichts", () => {
    expect(text(frag("einsatzleiter", "Welche Nachweise laufen demnächst ab?", w()))).not.toMatch(/GEHEIM|Aufenthalt/); expect(frag("fuhrpark", "Welche Scheine laufen im Dezember ab?", w()).refus.code).toBe("kein_recht");
  });
});
