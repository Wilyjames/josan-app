// Eine Aufgabe von Wily trägt ihre Sache mit (V7, FONCTIONS-1, 25.12.2026). Namen und Kennzeichen erfunden.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { dossierSetzen } from "../../../lib/zwilling/loesen/beweis-lauf.js";
import { sachenVon } from "../../../lib/zwilling/loesen/relais.js";
import { koordinationRepository } from "../../koordination/repository.js";
import { FERTIGE_AUFGABE } from "../handelnBueroHilfe.js";
import { lohnZeilen, zeilenAus } from "../diensteSachen1225.js";
import { dasWeiter, sacheAus, sacheFeld, sacheFinden, sacheWort, terminWahl } from "../aufgabeSache1225.js";
import { unterwegs } from "../unterwegs.js";
import { schickDas } from "../voll1224/schickDas.js";

const KARTE = { "josan:zwilling_eins_1223": "an" };
vi.mock("../../../data/backendFlag.js", async (o) => ({ ...(await o()), readFromKarte: () => KARTE, schalterAn: (k) => KARTE[k] === "an" }));
const { mitBueroTueren } = await import("../handelnBuero.js"), bueroTueren = () => mitBueroTueren({ sende: async () => ({}), gehZu: () => {} });

const Z = [
  { ursache: "fahrzeug", text: "TÜV läuft ab", dinge: [{ id: "fahrzeug:f1", name: "XX-UE 102 · Kombi 3 (Übung)", grund: "TÜV läuft ab" }, { id: "fahrzeug:f2", name: "XX-UE 103 · Bus 6 (Übung)", grund: "TÜV läuft ab" }] },
  { ursache: "termin", text: "Führerschein läuft ab", dinge: [{ id: "schein:m1", name: "Ada Muster", grund: "Führerschein läuft ab" }] },
  { ursache: "bestand", text: "Bestand ist zu klein", dinge: [{ id: "artikel:a1", name: "Handlampe (Übung)" }] },
  { ursache: "lohn", text: "165 Schichten haben keinen Stundensatz", dinge: [{ id: "lohnschritt:pruefung", name: "Prüfung" }] },
  { ursache: "person", text: "Posten offen", dinge: [{ id: "schicht:2026-12-21:1-4", name: "Testdorf BÜ" }] },
  { ursache: "zusage", text: "Zusage fehlt", dinge: [{ id: "schicht:2026-12-21:1-4", name: "Testdorf BÜ" }] },
], ids = (titel, an) => sacheAus(titel, an, Z).map((x) => `${x.u}|${x.id}`);
beforeEach(() => { setDemo(true); schalterLeserSetzen(() => KARTE); for (const k of Object.keys(MEM)) delete MEM[k]; dossierSetzen(true); });
afterEach(() => dossierSetzen(null));

describe("welche Sache der Satz meint", () => {
  it("das Kennzeichen, der Name, der Artikel ; nur beim Dienst, dem sie gehört", () => {
    expect(ids("TÜV für XX-UE 102 machen", "fuhrpark")).toEqual(["fahrzeug|fahrzeug:f1"]); expect(ids("Führerschein von Ada Muster klären", "fuhrpark")).toEqual(["termin|schein:m1"]); expect(ids("Handlampe nachbestellen", "material")).toEqual(["bestand|artikel:a1"]);
    expect(ids("TÜV für XX-UE 102 machen", "lohn")).toEqual([]);
  });
  it("kein Name : das Thema, wenn nur eine Zeile dazu passt ; zwei Schichten am selben Ort : der Satz entscheidet", () => {
    expect(ids("Stundensätze eintragen", "lohn")).toEqual(["lohn|lohnschritt:pruefung"]); expect(ids("TÜV machen", "fuhrpark")).toEqual(["fahrzeug|fahrzeug:f1", "fahrzeug|fahrzeug:f2"]);
    expect(ids("Zusage für Testdorf BÜ holen", "einsatzleiter")).toEqual(["zusage|schicht:2026-12-21:1-4"]); expect(ids("Posten für Testdorf BÜ finden", "einsatzleiter")).toEqual(["person|schicht:2026-12-21:1-4"]);
  });
  it("nichts Passendes : nichts geraten ; Schalter aus : es wird nicht einmal gesucht", async () => {
    expect(ids("Räder wechseln", "fuhrpark")).toEqual([]); expect(ids("Bitte klären", "fuhrpark")).toEqual([]); let n = 0; const zeilen = async () => { n += 1; return Z; }, dienst = async () => [];
    expect(await sacheFinden({ titel: "TÜV für XX-UE 102 machen", an: "fuhrpark", drole: "chefin", zeilen, dienst })).toHaveLength(1); dossierSetzen(false); expect(await sacheFinden({ titel: "TÜV für XX-UE 102 machen", an: "fuhrpark", drole: "chefin", zeilen, dienst })).toEqual([]); expect(n).toBe(1);
  });
  it("die Karte nennt sie beim Namen", () => { expect(sacheWort([1, 2, 3, 4].map((n) => ({ name: `Bus ${n}` })))).toBe("Bus 1, Bus 2, Bus 3 und 1 weitere"); expect(sacheWort([{ name: "Prüfung", grund: "3 Schichten haben keinen Stundensatz" }])).toBe("Prüfung: 3 Schichten haben keinen Stundensatz"); });
});
describe("was die Lage nicht nennt, nennt das Haus des Dienstes", () => {
  const O = [{ id: "bett:u1:Bett 1", name: "Haus Probe · Bett 1", zustand: "offen", grund: "Aufenthalt zu bestätigen" }, { id: "bett:u1:Bett 2", name: "Haus Probe · Bett 2", zustand: "ok", grund: "Frei" }], M = [{ id: "rueckgabe:r1", name: "Handlampe von Ada Muster", zustand: "offen", grund: "Noch nicht geprüft" }];
  it("nur Offenes, unter der Ursache, bei der es einen Knopf hat", () => {
    expect(zeilenAus(O, "unterkunft")).toMatchObject([{ ursache: "aufenthalt", dinge: [{ id: "bett:u1:Bett 1" }] }]); expect(zeilenAus(M, "material")).toMatchObject([{ ursache: "pruefen", dinge: [{ id: "rueckgabe:r1" }] }]); expect(zeilenAus(M, "lohn")).toEqual([]);
  });
  it("Lohn : der Schritt mit seinem eigenen Grund ; ein fertiger oder ungelesener nicht", () => {
    const l = lohnZeilen([{ id: "pruefung", name: "Prüfung", stand: "offen", grund: ["12 Schichten haben keinen Stundensatz"] }, { id: "datev", name: "Export für DATEV", stand: "wartet", grund: [] }, { id: "abzuege", name: "Abzüge", stand: "fertig" }, { id: "vorschuss", name: "Vorschuss", stand: "nicht_gelesen" }]);
    expect(l.map((z) => z.dinge[0].id)).toEqual(["lohnschritt:pruefung", "lohnschritt:datev"]); expect(sacheAus("Stundensätze eintragen", "lohn", l)).toMatchObject([{ u: "lohn", id: "lohnschritt:pruefung" }]); expect(sacheAus("DATEV-Datei erstellen", "lohn", l)).toMatchObject([{ id: "lohnschritt:datev" }]);
  });
  it("« Rückgabe prüfen » findet die Rückgabe, « Aufenthalt klären » das Bett, auch wenn ihr Name es nicht sagt", () => {
    expect(sacheAus("Rückgabe prüfen", "material", zeilenAus(M, "material"))).toHaveLength(1); expect(zeilenAus([{ id: "bett:u1:Bett 1", name: "Haus Probe · Bett 1", zustand: "blockiert", grund: "Ob Ada Muster noch hier wohnt, ist seit 23.12.2026 zu bestätigen." }], "unterkunft")).toMatchObject([{ ursache: "aufenthalt" }]);
  });
  it("eine Meldung geht mit ihrer Sache mit ; die Karte nennt sie einmal", async () => {
    const l = await sacheFinden({ titel: "Abweichung bewerten", an: "qm", drole: "chefin", zeilen: async () => [{ ursache: "abweichung", text: "Eine Abweichung ist noch nicht bewertet", dinge: [{ id: "kompass:nk_bewertung_offen:nk-1", name: "Absperrung (Übung)" }] }], dienst: async () => [] });
    expect(l.map((x) => x.id)).toEqual(["abweichung:nk-1", "kompass:nk_bewertung_offen:nk-1"]); expect(sacheWort(l)).toBe("Absperrung (Übung)"); expect(sachenVon(sacheFeld(l)).map((x) => !!x.meldung)).toEqual([false, true]);
  });
  it("die Lage zuerst ; findet sie nichts, das Haus ; ein Haus, das nicht gelesen ist, hält die Aufgabe nicht an", async () => {
    const g = (dienst) => sacheFinden({ titel: "Rückgabe von Ada Muster annehmen", an: "material", drole: "chefin", zeilen: async () => Z, dienst }); expect(await g(async () => zeilenAus(M, "material"))).toMatchObject([{ u: "pruefen", id: "rueckgabe:r1" }]);
    const w = vi.spyOn(console, "warn").mockImplementation(() => {}); expect(await g(async () => { throw new Error("nicht gelesen"); })).toEqual([]); w.mockRestore();
  });
  it("vier Zeilen einer Person sind eine Aufgabe mit vier Sachen", () => {
    const l = [1, 2, 3, 4].map((n) => ({ ursache: "nachweis", text: "Ein Nachweis fehlt", dinge: [{ id: `kompass:nachweis_laeuft_ab:${n}`, name: n < 4 ? "Ada Muster" : "Ben Beispiel" }] })); expect(sacheAus("Nachweise von Ada Muster nachreichen", "verwaltung", l)).toHaveLength(3); expect(sacheAus("Fehlende Nachweise klären", "verwaltung", l)).toHaveLength(4);
  });
});
describe("die Aufgabe", () => {
  it("was nach dem Doppelpunkt steht, ist der Titel : unterwegs.js macht keinen anderen Satz daraus", () => {
    const o = { kontext: { drole: "chefin", person: { name: "P" } }, welt: { data: { weeks: [], stammdaten: { mitarbeiter: [{ id: "m1", name: "Ada Muster" }] } } } }; for (const q of ["Aufgabe an den Fuhrpark: Führerschein von Ada Muster anfordern, bis morgen", "Gib der Verwaltung eine Aufgabe: Nachweise von Ada Muster nachreichen, bis morgen"]) expect(unterwegs(q, o), q).toBe(null);
    for (const q of ["Mach mir eine Aufgabe: Ada anrufen", "Aufgabe für mich: Ada anrufen", "Schick Ada eine Nachricht: Aufgabe an dich: komm"]) expect(FERTIGE_AUFGABE.test(q), q).toBe(false);
  });
  it("ohne Termin : drei Knöpfe geben ihn, der Satz bleibt ; Schalter aus : keiner", () => {
    const l = terminWahl("Aufgabe an den Fuhrpark: TÜV machen.").vorschlaege; expect(l.map((x) => x.text)).toEqual(["Bis morgen", "Bis Freitag", "Bis Montag"]); expect(l[0].frage).toBe("Aufgabe an den Fuhrpark: TÜV machen, bis morgen"); dossierSetzen(false); expect(terminWahl("Aufgabe an den Fuhrpark: TÜV machen")).toBe(null);
  });
  it("trägt die Sache, und « Rückgängig » nimmt sie weg", async () => {
    const T = bueroTueren(), sachen = sacheAus("TÜV für XX-UE 102 machen", "fuhrpark", Z), r = await T.aufgabeAnlegen({ an: "fuhrpark", titel: "TÜV für XX-UE 102 machen", bis: "2026-12-30", profil: "chefin", sachen }), lies = async () => (await koordinationRepository.uebersicht({ drole: "chefin" })).todos.find((x) => x.id === r.id);
    expect(sachenVon(await lies())).toMatchObject([{ u: "fahrzeug", id: "fahrzeug:f1" }]); expect((await T.aufgabeWeg({ profil: "chefin", ergebnis: r })).ok).toBe(true); expect(await lies()).toBeUndefined();
    const o = await T.aufgabeAnlegen({ an: "fuhrpark", titel: "Räder wechseln", bis: "2026-12-30", profil: "chefin" }); expect(sachenVon((await koordinationRepository.uebersicht({ drole: "chefin" })).todos.find((x) => x.id === o.id))).toEqual([]);
  });
  it("« Gib das an den Fuhrpark weiter » nach einer Sache mit Knöpfen : die Sache geht mit ; « Schick das … » bleibt eine Nachricht", async () => {
    const f = { saetze: [{ text: "Der TÜV läuft ab." }], loesen: { ursache: "termin", dinge: [{ id: "fahrzeug:f1", name: "XX-UE 102", grund: "TÜV läuft ab" }] } }, k = { drole: "chefin" }, g = (x) => x.f.saetze[0].text;
    expect(schickDas("Gib das an den Fuhrpark weiter", [{ f }], k, g).satz).toBe("Weise der Fuhrpark eine Aufgabe zu: XX-UE 102, TÜV läuft ab, bis morgen"); expect(await sacheFinden({ titel: "XX-UE 102, TÜV läuft ab", an: "fuhrpark", drole: "chefin", zeilen: async () => [], dienst: async () => [] })).toMatchObject([{ u: "termin", id: "fahrzeug:f1" }]);
    expect(schickDas("Schick das an den Fuhrpark", [{ f }], k, g).satz).toMatch(/^Frag die /u); expect(dasWeiter({ saetze: [] })).toBe(null);
  });
});
it("Z1 26.12 : ein Bedarf hängt an seinem Artikel, nie nur am selben Ort", async () => {
  const { sacheAus } = await import("../aufgabeSache1225.js"), { dienstVon } = await import("../../../lib/zwilling/loesen/vertrag.js"), d = { id: "nichterhalten:s#m2", name: "Arvid Brachfeld", grund: "Schutzhelm ist nicht bereit" }, z = [{ ursache: "material", dinge: [d], text: "Material für eine Schicht ist nicht bereit Musterstadt Gbf Schutzhelm" }], an = dienstVon("material", [d]);
  expect(sacheAus("Bedarf für Musterstadt Gbf: 20 Absperrgitter", an, z)).toEqual([]); expect(sacheAus("Bedarf für Musterstadt Gbf: 2 Schutzhelme", an, z)).toHaveLength(1);
});
