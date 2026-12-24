// S2 24.12 — le « Ja », le « Nein » et la correction dits en français, anglais, turc, polonais, roumain, quand un ordre attend. Rien de vrai.
import { describe, it, expect, beforeEach, afterAll } from "vitest"; import { schalterLeserSetzen } from "../../lib/schalterKarte.js"; import { unterwegs } from "../../modules/assistent/unterwegs.js"; import { antwortAufDeutsch } from "../../lib/assistent/antwortSprachen1224.js";
beforeEach(() => schalterLeserSetzen(() => ({ "josan:zwilling_eins_1223": "an" }))); afterAll(() => schalterLeserSetzen(null));
const jetzt = new Date("2026-12-24T10:00:00Z"), welt = { data: { stammdaten: { mitarbeiter: [{ id: "m1", name: "Max Muster" }, { id: "m2", name: "Eva Probe" }] }, weeks: [] } }, kontext = { drole: "einsatzleiter", person: { name: "Lea Test" } };
const offen = (text) => ({ id: "x1", text, stand: "offen", befehl: { blockiert: false, auftrag: { id: "a", schritte: [] }, pruefungen: [], buero: { id: "aufgabe", satz: text } } }), O = "Weise Max Muster eine Aufgabe zu: Schlüssel zählen, bis Montag";
const sag = (q, text = O) => unterwegs(q, { welt, kontext, faden: [offen(text)], jetzt });
describe("la réponse dans la langue de la personne", () => {
  it("oui → l'ordre part ; non → il s'arrête, dans les cinq langues", () => {
    for (const q of ["Oui", "oui, vas-y", "Yes", "Yes, do it.", "Evet", "Tamam", "Tak", "Tak, proszę", "Da, te rog", "De acord"]) expect(sag(q), q).toMatchObject({ ja: { id: "x1" } });
    for (const q of ["Non", "Laisse tomber", "No", "Never mind", "Hayır", "Vazgeç", "Nie", "Anuluj", "Nu", "Anulează"]) expect(sag(q), q).toMatchObject({ nein: { id: "x1" } });
  });
  it("« Da » seul ne vaut oui que si l'ordre a été dit en roumain", () => { expect((sag("Da") || {}).ja).toBeUndefined(); expect(antwortAufDeutsch("Da", { vorher: "Amână sarcina „Contract” pe vineri" })).toBe("Ja"); });
  it("« non, vendredi » corrige le jour, et la carte est refaite ; rien ne part", () => {
    for (const q of ["Non, vendredi", "No, on Friday", "No, make it Friday", "Hayır, cuma günü", "Nie, w piątek", "Nu, vineri"]) { const r = sag(q); expect(r && r.satz, q).toBe("Weise Max Muster eine Aufgabe zu: Schlüssel zählen, bis Freitag"); expect(r.statt.id).toBe("x1"); }
    expect(sag("Non, pour Eva Probe").satz).toContain("Eva Probe");
  });
  it("heures et semaines ; ce qui n'est pas connu reste mot pour mot ; l'allemand ne change pas", () => {
    expect(["Nie, od 7 do 15", "Hayır, saat 7'de", "Non, semaine 53", "Nu, de la 7 la 15"].map((q) => antwortAufDeutsch(q, { offen: true }))).toEqual(["Nein, von 7 bis 15 Uhr", "Nein, um 7 Uhr", "Nein, KW 53", "Nein, von 7 bis 15 Uhr"]);
    for (const q of ["Nein, am Freitag", "Morgen", "am Montag", "Wer arbeitet morgen?", "Ja"]) expect(antwortAufDeutsch(q, { offen: true })).toBe(q);
    expect((sag("No, because it rains") || {}).ja).toBeUndefined();
  });
});
