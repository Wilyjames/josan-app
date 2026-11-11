// Revue 11.11 (A.l-pdf) · FAUTE : dans une table, la colonne des montants est
// alignée à droite (`ausrichtung: "r"`) — mais seulement dans le CORPS. L'en-tête
// et la ligne « Summe » sortaient à gauche : le total n'était pas sous les
// montants qu'il additionne (pièce Lohn, Rentabilität, Kraftstoff).
import { describe, it, expect } from "vitest";
import { neuesDokument, tabelleBlock } from "../dokument.js";
import { seiten } from "./_pdfLesen.js";

describe("PDF · l'en-tête et la somme suivent l'alignement de leur colonne", () => {
  it("colonne à droite : en-tête, montants et somme finissent au même bord", async () => {
    const [s] = await seiten(neuesDokument({ titel: "T", bloecke: [tabelleBlock({
      kopf: ["Name", "Betrag"], zeilen: [["Person A", "1.111,00 €"], ["Person B", "2,00 €"]], summe: ["Summe", "1.113,00 €"], ausrichtung: ["l", "r"] })] }));
    const rechts = (t) => { const i = s.items.find((x) => x.s === t); expect(i, t).toBeTruthy(); return i.x + i.w; };
    const bord = rechts("1.111,00 €");
    expect(Math.abs(rechts("2,00 €") - bord)).toBeLessThan(3);
    expect(Math.abs(rechts("1.113,00 €") - bord), "la somme n'est pas sous ses montants").toBeLessThan(3);
    expect(Math.abs(rechts("Betrag") - bord), "l'en-tête n'est pas au-dessus de ses montants").toBeLessThan(3);
  });
  it("colonne à gauche et colonne centrée : inchangées pour le corps, suivies par l'en-tête", async () => {
    const [s] = await seiten(neuesDokument({ titel: "T", bloecke: [tabelleBlock({
      kopf: ["Name", "Status"], zeilen: [["Person A", "offen"]], summe: ["Summe", "eins"], ausrichtung: ["l", "c"] })] }));
    const f = (t) => s.items.find((x) => x.s === t);
    expect(Math.abs(f("Name").x - f("Person A").x)).toBeLessThan(1);
    expect(Math.abs(f("Summe").x - f("Person A").x)).toBeLessThan(1);
    const mitte = (i) => i.x + i.w / 2;
    expect(Math.abs(mitte(f("Status")) - mitte(f("offen")))).toBeLessThan(3);
    expect(Math.abs(mitte(f("eins")) - mitte(f("offen")))).toBeLessThan(3);
  });
});
