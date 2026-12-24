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

describe("« Welche Woche? » : la réponse courte suffit", () => {
  it("« KW 52 » complète l'ordre qui attend", () => { const x = { id: "x1", text: "Ordne einen Scan der Baustelle Musterstadt Gbf zu", stand: "offen", befehl: { blockiert: true, pruefungen: [{ text: "Diese Baustelle läuft in mehreren Wochen. Welche Woche? Zum Beispiel: KW 52" }] } };
    expect(unterwegs("KW 52", { welt, kontext, faden: [x], jetzt })).toMatchObject({ satz: "Ordne einen Scan der Baustelle Musterstadt Gbf zu KW 52" }); });
  const wartet = (text, frage) => ({ id: "x2", text, stand: "offen", befehl: { blockiert: true, pruefungen: [{ text: frage }] } }), sagt = (q, x) => unterwegs(q, { welt, kontext, faden: [x], jetzt });
  it("« Nummer 2 », « 2 », « Nr. 2 » choisissent dans la liste montrée ; un second choix remplace le premier", () => {
    const f = "In dieser Woche steht die Baustelle mehrmals im Plan. Welche Nummer? Zum Beispiel: Nummer 1", t = "Ordne einen Scan der Baustelle Musterstadt Gbf zu KW 52";
    for (const q of ["Nummer 2", "2", "Nr. 2", "die 2"]) expect(sagt(q, wartet(t, f)), q).toMatchObject({ satz: `${t}, Nummer 2` });
    expect(sagt("Nummer 3", wartet(`${t}, Nummer 2`, f))).toMatchObject({ satz: `${t}, Nummer 3` });
  });
  it("« Welcher Scan? » : le nom du fichier suffit", () => { expect(sagt("blatt-zwei.pdf", wartet("Ordne einen Scan der Baustelle Hanau zu", "Welcher Scan? Zum Beispiel: Ordne den Scan a.pdf der Baustelle Hanau zu, KW 52"))).toMatchObject({ satz: "Ordne einen Scan der Baustelle Hanau zu blatt-zwei.pdf" }); });
});
