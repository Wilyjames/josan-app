// PREUVE (banc du parcours, sans « .rouge » : vert sur la prod 32b @59df7dbdb8) — était : dans le PDF « Premium » (Dokumentation, Lohn…), le libellé d'une Kennzahl replié sur deux lignes passe SOUS le chiffre et se coupe au milieu d'un mot (« PFLICHTDOKUMENT / E FEHLEND ») — à verdir par la correction dans src/lib/export/pdf.js (zeichneKpis)
// ============================================================
//  PARCOURS 048 (11.11.2026) · Verwaltung · Dokumentation → « Als PDF
//  herunterladen » (Buch Verwaltung, Tag). La pièce envoyée à la
//  Geschäftsführung porte huit Kennzahlen sur une rangée : « MITARBEITER IM
//  BUCH », « DOKUMENTE ABGELAUFEN », « PFLICHTDOKUMENTE FEHLEND » se replient
//  en deux lignes ; la deuxième ligne (y+~22) est dessinée là où le chiffre
//  en 15 pt (ligne de base y+33, donc haut ≈ y+22) est posé : « BUCH » est
//  sous le « 3 », et jsPDF coupe le mot trop long au caractère
//  (« PFLICHTDOKUMENT » / « E FEHLEND »).
//
//  Le banc rend une VRAIE pièce (pdfBytes) et la relit avec pdfjs : il juge
//  les positions et le texte, pas la source.
// ============================================================
import { describe, it, expect } from "vitest";
import { pdfBytes } from "../../lib/export/pdf.js";
import { neuesDokument, kpiBlock } from "../../lib/export/dokument.js";

const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");

const LABELS = ["Mitarbeiter im Buch", "Dokumente abgelaufen", "Dokumente fällig", "Pflichtdokumente fehlend",
  "Urlaubstage", "Kranktage", "AU fehlend", "Anträge offen"];
const WERTE = ["37", "41", "42", "93", "54", "65", "76", "87"];   // des chiffres uniques, retrouvables

async function items() {
  const dok = neuesDokument({ titel: "Dokumentation — Verwaltung", meta: [["Abteilung", "Verwaltung"]],
    bloecke: [kpiBlock(LABELS.map((label, i) => ({ label, wert: WERTE[i] })))], querformat: true, dateiname: "x.pdf" });   // la Dokumentation sort en paysage (buch.js l.251)
  const doc = await pdfjs.getDocument({ data: new Uint8Array(await pdfBytes(dok)), disableFontFace: true }).promise;
  const tc = await (await doc.getPage(1)).getTextContent();
  return tc.items.filter((i) => i.str.trim()).map((i) => ({ s: i.str, x: i.transform[4], y: i.transform[5], h: i.height || Math.abs(i.transform[3]) }));
}

describe("parcours 048 · PDF : les libellés des Kennzahlen restent lisibles", () => {
  it("aucun mot de libellé n'est coupé au milieu", async () => {
    const it_ = await items();
    const woerter = new Set(it_.flatMap((i) => i.s.split(/\s+/)).filter(Boolean));
    for (const l of LABELS) for (const w of l.toUpperCase().split(" "))
      expect(woerter.has(w), `« ${w} » (de « ${l} ») doit sortir entier`).toBe(true);
  });

  it("aucune ligne de libellé ne descend dans la hauteur du chiffre de sa tuile", async () => {
    const it_ = await items();
    for (let i = 0; i < WERTE.length; i++) {
      const wert = it_.find((x) => x.s.trim() === WERTE[i]);
      expect(wert, "chiffre " + WERTE[i]).toBeTruthy();
      const oben = wert.y + wert.h * 0.75;   // haut des chiffres (coordonnées PDF : y monte)
      // les morceaux de libellé de la même tuile : même colonne (x proche), au-dessus de la tuile
      const label = it_.filter((x) => x !== wert && Math.abs(x.x - wert.x) < 2 && x.y > wert.y - 1 && x.y < wert.y + 40 && !/^\d+$/.test(x.s.trim()));
      for (const z of label) expect(z.y, `« ${z.s} » chevauche le chiffre ${WERTE[i]} (${LABELS[i]})`).toBeGreaterThan(oben + 1);
    }
  });
});
