//  S054-7 (LOW) — le titre d'une section restait seul en bas de page.
//
//  Avant de poser le titre d'une section, la mesure reservait « le titre plus
//  UNE ligne ». Un premier champ plus haut que cela appelait ensuite
//  `platz(h)`, partait a la page suivante, et laissait son titre tout seul au
//  bas de la precedente. Degat de mise en page seulement — aucune donnee
//  perdue — mais c'est la feuille qui part chez le donneur d'ordre.
import { describe, it, expect } from "vitest";
import { messeDokumentPdf, ZEILE } from "../../../lib/dokument/pdf.js";

await import("jspdf");

const feld = (wert) => ({ wert, schicht: "manuell", herkunft: null });
//  Un premier champ qui se coupe en plusieurs lignes, sans mot trop large.
const MEHRZEILIG = Array.from({ length: 30 }, (_, i) => `Wort${i}`).join(" ");

//  Assez de champs de remplissage pour que la section suivante commence tout
//  en bas de la premiere page.
const fuellung = (n) => Array.from({ length: n }, (_, i) => ({ feld: `f${i}`, label: `F${i}` }));

const bauen = (anzahl) => {
  const G = {
    id: "g-titel", version: "1", titel: "Leistungsnachweis", kopf: [],
    abschnitte: [
      { art: "felder", titel: null, felder: fuellung(anzahl) },
      { art: "felder", titel: "B. Zweiter Abschnitt", felder: [{ feld: "lang", label: "Lang" }] },
    ],
    unterschriften: [],
  };
  const felder = { lang: feld(MEHRZEILIG) };
  for (let i = 0; i < anzahl; i += 1) felder[`f${i}`] = feld("kurz");
  return [G, { id: "d-1", wurzel: "d-1", version: 1, vorlage: "g-titel", vorlageVersion: "1", felder }];
};

describe("S054-7 — un titre ne part jamais seul au bas d'une page", () => {
  it("le titre et son premier champ sont TOUJOURS sur la meme page", async () => {
    //  On balaye les hauteurs de remplissage : l'une d'elles place le titre
    //  juste au bord. Avant la correction, cette hauteur-la les separait.
    for (let n = 30; n <= 60; n += 1) {
      const plan = await messeDokumentPdf(...bauen(n));
      const titel = plan.bloecke.find((b) => b.art === "abschnittTitel" && b.titel === "B. Zweiter Abschnitt");
      expect(titel, `n=${n}`).toBeTruthy();
      const premier = plan.bloecke.filter((b) => b.art === "feld").pop();
      expect(premier.zeilen.length, `n=${n} : le champ ne se coupe pas`).toBeGreaterThan(1);
      expect(premier.seite, `n=${n} : le titre est reste seul en bas de la page ${titel.seite}`)
        .toBe(titel.seite);
    }
  });

  it("et la hauteur reservee suit bien le premier element", async () => {
    //  Un premier champ d'UNE ligne garde la reservation d'avant.
    const [G, D] = bauen(30);
    D.felder.lang = feld("kurz");
    const plan = await messeDokumentPdf(G, D);
    const titel = plan.bloecke.find((b) => b.art === "abschnittTitel" && b.titel === "B. Zweiter Abschnitt");
    const premier = plan.bloecke.filter((b) => b.art === "feld").pop();
    expect(premier.seite).toBe(titel.seite);
    expect(ZEILE).toBe(11);
  });
});
