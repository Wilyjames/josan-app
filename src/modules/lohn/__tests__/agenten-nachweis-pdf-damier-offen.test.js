// ============================================================
//  Q10 · LE GABARIT IMPRIMÉ PORTE LUI AUSSI LA CASE « (offen) »
//  (décision de le propriétaire du 03.09.2026 — « toutes les questions ont comme
//   réponse ta recommandation »).
//
//  CE QUI L'A FAIT NAÎTRE. Le 03.09 au matin, R02 a rendu ses heures au
//  compteur : une Schicht sans code de fonction — une saisie ORDINAIRE depuis
//  Q25, où « + Mitarbeiter » ne pré-choisit plus de fonction et où la carte
//  dit « (offen) » — alimente désormais `zaehler.ohneFunktion`, et l'écran
//  (NachweisTab.jsx) lui ouvre une colonne. Le PAPIER, lui, n'avait pas bougé.
//
//  MESURE (une Schicht 06:45–15:20, 485 min nettes, août 2026, sans fonction,
//  Grundlohn 18,00 €/h) :
//    · tableau journalier du PDF : « Gesamt 8,08 » — la ligne est imprimée ;
//    · damier du MÊME feuillet, dix lignes plus haut : 0,00 h sur les treize
//      codes, 0,00 h sur Krank/Urlaub/Feiertag/UP/Büro — le total imprimé du
//      damier valait 0,00 h contre 8,08 h au tableau.
//  Deux chiffres qui se contredisent sur une page remise à un salarié, à la
//  comptabilité ou à un contrôleur, et le contrôle n° 1 de
//  docs/VORLAGE-NACHWEIS.md §2 (« ce damier est la somme des lignes du tableau
//  journalier ») invérifiable À L'ŒIL sur le document lui-même.
//
//  POSÉ. `nachweisVorlageDaten` produit la case « (offen) » entre les codes et
//  Krank quand — et seulement quand — elle porte des heures ; `nachweisPdf`
//  lui donne la case libre de la grille, sous Büro, et la laisse VIDE sinon.
//  Aucun euro déplacé : ni code inventé (donc aucun Funktionszusatz ouvert),
//  ni UP inventé (un chantier travaillé n'est pas de l'improductif), ni
//  couleur inventée — le template officiel n'en donne aucune à cette case.
//
//  INVARIANT : sur le papier comme à l'écran, damier = Gesamt ; et le gabarit
//  de le propriétaire reste intact, case par case, tant que chaque Schicht a son code.
// ============================================================
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { nachweisMonat } from "../nachweis.js";
import { nachweisVorlageDaten } from "../nachweisVorlage.js";
import { damierGitter } from "../nachweisPdf.js";

const MONTAG = new Date("2026-08-10T00:00:00.000Z").toISOString();
const SD = normSd({
  mitarbeiter: [{ id: "m1", name: "P-Q10-OHNE", vertrag: "vollzeit_168" }],
  loehne: { m1: { std: 18 } },
});
const SCHICHT = {
  name: "P-Q10-OHNE", monday: MONTAG, tag: 0, funktion: "",
  von: "06:45", bis: "15:20", net: 485, baustelle: "Speyer Bf",
  wirk: statusWirkung(""), uhrzeit: "06:45-15:20",
  date: new Date("2026-08-10T00:00:00.000Z"),
};
const vorlage = (over = {}) => nachweisVorlageDaten(nachweisMonat({
  monat: "2026-08", name: "P-Q10-OHNE", sd: SD,
  einsaetze: [{ ...SCHICHT, ...over }], kategorien: [],
}));

/** Les cases du damier que le PDF peint RÉELLEMENT, valeur comprise. */
const gedruckteFelder = (d) => damierGitter(d.damier).flat().filter(Boolean)
  .map((label) => ({ label, wert: (d.damier.find((c) => c.label === label) || {}).wert }));
/** Le total imprimé du damier : les heures du mois, sans le bloc AZK
 *  (Vormonat/NEU sont des soldes de compte, pas des heures du feuillet). */
const damierSumme = (d) => Math.round(gedruckteFelder(d)
  .filter((f) => !f.label.startsWith("AZK"))
  .reduce((s, f) => s + (+f.wert || 0), 0) * 100) / 100;

describe("Q10 · le damier IMPRIMÉ redevient la somme des lignes imprimées", () => {
  const d = vorlage();

  it("MESURE — la journée sans code vaut 8,08 h au tableau journalier du PDF", () => {
    expect(d.tabelle.zeilen).toHaveLength(1);
    expect(d.tabelle.zeilen[0][2], "la colonne « als » n'invente aucune fonction").toBe("");
    expect(d.tabelle.gesamt[6], "le pied « Gesamt » de la colonne Std.").toBe(8.08);
  });

  it("POSÉ — la case « (offen) » est produite pour le gabarit, avec ses heures", () => {
    const c = d.damier.find((x) => x.label === "(offen)");
    expect(c, "la Vorlage la produit").toBeTruthy();
    expect(c.wert).toBe(8.08);
    expect(c.farbe, "aucune couleur inventée : le template n'en donne pas").toBeUndefined();
  });

  it("POSÉ — le PDF lui donne une case de la grille, et une seule", () => {
    const cases = damierGitter(d.damier).flat().filter((l) => l === "(offen)");
    expect(cases, "placée exactement une fois — un total compté double serait pire").toHaveLength(1);
    // Sa place : la case libre sous Büro, dans la colonne des fonctions.
    expect(damierGitter(d.damier)[2][3]).toBe("(offen)");
  });

  it("POSÉ — damier imprimé = Gesamt imprimé : le contrôle n° 1 se lit À L'ŒIL", () => {
    expect(damierSumme(d), "le damier du feuillet").toBe(8.08);
    expect(damierSumme(d)).toBe(d.tabelle.gesamt[6]);
  });

  it("POSÉ — le prix de la case : zéro euro, zéro fonction, zéro UP", () => {
    const feld = (l) => (d.damier.find((c) => c.label === l) || {}).wert;
    for (const code of ["100", "150", "175", "200", "225", "250", "275",
      "300", "325", "350", "375", "400", "425"])
      expect(feld(code), `le code ${code} reste à zéro`).toBe(0);
    expect(feld("UP"), "un chantier travaillé n'est pas de l'improductif").toBe(0);
    expect(d.lohnkosten.zeilen.filter((z) => /^\d{3} - /.test(z.label))
      .every((z) => z.total === 0), "aucune ligne de Zusatz ouverte").toBe(true);
  });
});

describe("Q10 · SAIN — le gabarit de le propriétaire reste intact quand la case serait à zéro", () => {
  const d = vorlage({ funktion: "100 SI" });

  it("la case n'est ni produite, ni peinte", () => {
    expect(d.damier.some((c) => c.label === "(offen)"), "rien à produire").toBe(false);
    expect(damierGitter(d.damier).flat().includes("(offen)"), "rien à peindre").toBe(false);
    expect(damierGitter(d.damier)[2][3], "la case redevient vide, comme sur le template").toBe("");
  });

  it("les vingt-deux cases du gabarit, dans l'ordre du template, et rien de plus", () => {
    expect(d.damier.map((c) => c.label)).toEqual([
      "100", "150", "175", "200", "225", "250", "275", "300", "325", "350",
      "375", "400", "425", "Krank", "Urlaub", "Feiertag", "UP", "Büro",
      "AZK Aufbau (-)", "AZK Abbau (+)", "AZK Vormonat", "AZK NEU"]);
  });

  it("et le damier totalise toujours la journée — par le code, cette fois", () => {
    expect((d.damier.find((c) => c.label === "100") || {}).wert).toBe(8.08);
    expect(damierSumme(d)).toBe(d.tabelle.gesamt[6]);
  });
});
