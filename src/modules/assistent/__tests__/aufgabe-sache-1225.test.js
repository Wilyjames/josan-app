// Eine Aufgabe von Wily trägt ihre Sache mit (V7, FONCTIONS-1, 25.12.2026). Namen und Kennzeichen erfunden.
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { dossierSetzen } from "../../../lib/zwilling/loesen/beweis-lauf.js";
import { sachenVon } from "../../../lib/zwilling/loesen/relais.js";
import { koordinationRepository } from "../../koordination/repository.js";
import { dasWeiter, sacheAus, sacheFinden, sacheWort, terminWahl } from "../aufgabeSache1225.js";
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
    expect(ids("Räder wechseln", "fuhrpark")).toEqual([]); expect(ids("Bitte klären", "fuhrpark")).toEqual([]); let n = 0; const zeilen = async () => { n += 1; return Z; };
    expect(await sacheFinden({ titel: "TÜV für XX-UE 102 machen", an: "fuhrpark", drole: "chefin", zeilen })).toHaveLength(1); dossierSetzen(false); expect(await sacheFinden({ titel: "TÜV für XX-UE 102 machen", an: "fuhrpark", drole: "chefin", zeilen })).toEqual([]); expect(n).toBe(1);
  });
  it("die Karte nennt sie beim Namen", () => { expect(sacheWort([1, 2, 3, 4].map((n) => ({ name: `Bus ${n}` })))).toBe("Bus 1, Bus 2, Bus 3 und 1 weitere"); });
});
describe("die Aufgabe", () => {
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
    expect(schickDas("Gib das an den Fuhrpark weiter", [{ f }], k, g).satz).toBe("Weise der Fuhrpark eine Aufgabe zu: XX-UE 102, TÜV läuft ab, bis morgen"); expect(await sacheFinden({ titel: "XX-UE 102, TÜV läuft ab", an: "fuhrpark", drole: "chefin", zeilen: async () => [] })).toMatchObject([{ u: "termin", id: "fahrzeug:f1" }]);
    expect(schickDas("Schick das an den Fuhrpark", [{ f }], k, g).satz).toMatch(/^Frag die /u); expect(dasWeiter({ saetze: [] })).toBe(null);
  });
});
