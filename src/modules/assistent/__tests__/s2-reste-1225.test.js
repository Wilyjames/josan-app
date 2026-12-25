// S2, 25.12.2026 — was beim Durchspielen aller Aufträge in der App aufgefallen ist (Compte 4). Jeder Fall war ein echter Halt am Bildschirm. Alles erfunden.
import { it, expect } from "vitest";
import { dieSache } from "../voll1224/koord.js"; import { fwdTag } from "../voll1224/dokument1225.js"; import { alsFunktion } from "../voll1224/funktionsWorte.js"; import { sagtNicht } from "../voll1224/nichtWache1225.js"; import { kartenLuecke } from "../voll1224/kartenWache.js"; import { werteImSatz } from "../voll1224/werteImSatz1225.js";
const L = ["Bus tauschen", "Bus tauschen", "Absperrung sammeln"].map((t, i) => ({ id: i, t })), W = { was: "Vorschläge", welche: "Welchen Vorschlag", bsp: "Zum Beispiel: Nummer 1" };
it("« Nummer 2 » ist der zweite in der gezeigten Liste ; ohne Nummer fragt Wily und nummeriert", () => {
  expect(dieSache("Vorschlag Nummer 2", L, (x) => x.t, W).eins).toMatchObject({ id: 1 }); expect(dieSache("den Vorschlag „Bus tauschen“ Nummer 1", L, (x) => x.t, W).eins).toMatchObject({ id: 0 });
  const r = dieSache("den Vorschlag „Bus tauschen“", L, (x) => x.t, W); expect(r.eins).toBeUndefined(); expect(r.zeilen[0][1]).toContain("1. Bus tauschen"); expect(dieSache("„Absperrung sammeln“", L, (x) => x.t, W).eins).toMatchObject({ id: 2 });
});
it("die Karte zu « Nummer 2 » bleibt : die Nummer ist ein Platz in der Liste", () => {
  const b = { titel: "Vorschlag als Aufgabe", auftrag: { id: "x", titel: "Vorschlag als Aufgabe", schritte: [{ porte: "x", args: {}, text: "Aufgabe anlegen" }], vorschau: ["Aufgabe anlegen"] }, entwurf: { art: "buero", zeilen: [["Vorschlag", "Bus tauschen"]] }, pruefungen: [] };
  expect(kartenLuecke(["Mach aus dem Vorschlag Nummer 2 eine Aufgabe"], b, { welt: { data: { stammdaten: { mitarbeiter: [] }, weeks: [] } }, jetzt: new Date(), kontext: { drole: "chefin" } })).toBe(null);
});
it("« MO 14 » auf dem FWD-Blatt ist der nächste solche Tag neben der Zeile davor", () => {
  expect(fwdTag("MO 13", "2026-07-13")).toBe("2026-07-13"); expect(fwdTag("DI 14", "2026-07-13")).toBe("2026-07-14"); expect(fwdTag("MO 14", "2026-12-07")).toBe("2026-12-14"); expect(fwdTag("MO 14", "2026-12-16")).toBe("2026-12-14"); expect(fwdTag("XX 40", "2026-12-07")).toBe("");
});
it("« als Ist-Zeit » ist keine Funktion ; « als Maurer » bleibt eine Frage", () => { expect(alsFunktion("Übernimm die Planzeit von Max Muster als Ist-Zeit")).toBe(null); expect(alsFunktion("Setz Max Muster als Maurer ein")).toEqual({ fremd: "Maurer" }); });
it("« ab, da steht … und kein Diesel » ist ein Grund, kein Nein", () => { expect(sagtNicht("Lehn den Beleg von Piet Entwurf ab da steht Zigaretten drauf und kein Diesel")).toBe(false); expect(sagtNicht("Lehn den Beleg von Piet Entwurf nicht ab")).toBe(true); });
it("« der Fünfer », « beim Hunderter » : der Wagen, auch mit Zusatz in Klammern", () => {
  const welt = { fragen: {}, wissen: { r_fuhrpark: { fahrzeuge: [["Kastenwagen 1 (Übung)", "XX-UE 100"], ["Bus 5 (Übung)", "XX-UE 104"]].map(([name, kennzeichen], i) => ({ id: `f${i}`, name, kennzeichen })) } }, data: { stammdaten: { mitarbeiter: [], kunden: [] }, weeks: [] } }, w = (s) => werteImSatz(s, { welt, jetzt: new Date("2026-12-24T09:00:00Z") }).wagen;
  expect(w("wie lange ist der fünfer beim schrauber")).toMatch(/Bus 5/u); expect(w("trag beim hunderter 148300 kilometer ein")).toBe("XX-UE 100"); expect(w("der bauleiter kommt") || "").toBe("");
});
it("« neu bis Dezember 28 » steht als 31.12.2028 auf der Karte", () => {
  const b = { titel: "TÜV eintragen", auftrag: { id: "x", titel: "TÜV eintragen", schritte: [{ porte: "x", args: {}, text: "TÜV eintragen" }], vorschau: ["TÜV eintragen"] }, entwurf: { art: "buero", zeilen: [["Fahrzeug", "Kombi 3 · XX-UE 102"], ["Neuer TÜV", "31.12.2028"]] }, pruefungen: [] };
  expect(kartenLuecke(["tüv für da kombi drei isch durch, neu bis dezember 28", "Kombi 3 hat neuen TÜV bis 31.12.2028"], b, { welt: { data: { stammdaten: { mitarbeiter: [] }, weeks: [] } }, jetzt: new Date("2026-12-25T10:00:00Z"), kontext: { drole: "fuhrpark" } })).toBe(null);
});
