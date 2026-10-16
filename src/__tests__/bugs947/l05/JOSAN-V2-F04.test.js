//  JOSAN-V2-F04 — la grille d'en-tete du PDF comptait UNE ligne par case.
//
//  Chaque valeur est coupee en plusieurs lignes (`zeilen`), mais la hauteur du
//  bloc etait figee a `reihen * (ZEILE + 4) + 10` et chaque rangee posee a
//  `reihe * (ZEILE + 4)`. Une valeur longue debordait donc sur la rangee
//  suivante et sortait du cadre. Rien ne le signalait : seul le mot le plus
//  long etait mesure, et une valeur qui se coupe proprement n'a pas de mot
//  trop long. C'est le meme defaut que le n°452, celui que la mesure devait
//  justement empecher.
//
//  Chaque rangee porte desormais la hauteur de sa case la plus haute, et
//  chaque case son decalage reel (`yOff`).
import { describe, it, expect } from "vitest";
import { messeDokumentPdf, ZEILE } from "../../../lib/dokument/pdf.js";

await import("jspdf");

//  Deux rangees de deux cases. La case 0 porte une valeur qui se coupe en
//  plusieurs lignes, sans aucun mot trop long pour sa colonne.
const LANG = "Infrago Bereich Mitte Abschnitt Nord Baustelle Kandel Gleis sieben acht neun zehn elf";
const GABARIT = {
  id: "g-kopf", version: "1", titel: "Leistungsnachweis",
  kopf: [
    { feld: "ort", label: "Ort" },
    { feld: "kunde", label: "Kunde" },
    { feld: "datum", label: "Datum" },
    { feld: "schicht", label: "Schicht" },
  ],
  abschnitte: [], unterschriften: [],
};
const feld = (wert) => ({ wert, schicht: "manuell", herkunft: null });
const DOK = {
  id: "d-1", wurzel: "d-1", version: 1, vorlage: "g-kopf", vorlageVersion: "1",
  felder: { ort: feld(LANG), kunde: feld("Infrago"), datum: feld("07.10.2026"), schicht: feld("F") },
};
const DOK_KURZ = {
  ...DOK,
  felder: { ort: feld("Kandel"), kunde: feld("Infrago"), datum: feld("07.10.2026"), schicht: feld("F") },
};

const gitterVon = (plan) => plan.bloecke.find((b) => b.art === "kopfgitter");

describe("JOSAN-V2-F04 — une valeur coupee en trois ne tient pas sur une ligne", () => {
  it("la valeur longue est bien coupee, et sans mot trop long", async () => {
    const g = gitterVon(await messeDokumentPdf(GABARIT, DOK));
    const zelle = g.zellen.find((z) => z.feld === "ort");
    expect(zelle.zeilen.length).toBeGreaterThan(1);
    //  Le vieux garde-fou ne voit rien ici : aucun mot ne depasse.
    expect(zelle.ueberlauf).toBe(false);
  });

  it("le bloc est haut comme la somme de ses rangees", async () => {
    const plan = await messeDokumentPdf(GABARIT, DOK);
    const g = gitterVon(plan);
    const reiheH = [];
    for (const z of g.zellen) {
      reiheH[z.reihe] = Math.max(reiheH[z.reihe] || 0, z.zeilen.length * ZEILE + 4);
    }
    const somme = reiheH.reduce((a, b) => a + b, 0);
    expect(g.hoehe).toBeGreaterThanOrEqual(somme);
  });

  it("la seconde rangee commence SOUS la derniere ligne de la premiere", async () => {
    const g = gitterVon(await messeDokumentPdf(GABARIT, DOK));
    const premiere = g.zellen.filter((z) => z.reihe === 0);
    const seconde = g.zellen.filter((z) => z.reihe === 1);
    const hautePremiere = Math.max(...premiere.map((z) => z.zeilen.length));
    expect(seconde[0].yOff).toBeGreaterThanOrEqual(premiere[0].yOff + (hautePremiere - 1) * ZEILE);
  });

  it("une grille de valeurs courtes garde exactement sa hauteur d'avant", async () => {
    //  La correction ne change rien au cas ordinaire : une case d'une ligne
    //  vaut toujours ZEILE + 4, et le bloc toujours reihen * (ZEILE + 4) + 10.
    const g = gitterVon(await messeDokumentPdf(GABARIT, DOK_KURZ));
    expect(g.hoehe).toBe(2 * (ZEILE + 4) + 10);
    expect(g.zellen.filter((z) => z.reihe === 0).every((z) => z.yOff === 0)).toBe(true);
    expect(g.zellen.filter((z) => z.reihe === 1).every((z) => z.yOff === ZEILE + 4)).toBe(true);
  });
});
