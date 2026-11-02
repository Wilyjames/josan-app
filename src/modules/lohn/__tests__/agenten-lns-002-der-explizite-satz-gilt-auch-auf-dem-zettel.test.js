// ============================================================
//  BEFUND LNS-002 (kritisch) — LE NACHWEIS IGNORAIT UN TAUX EXPLICITE PAR
//  FONCTION. Banc de non-régression, 05.09.2026.
//
//  CE QUI SE PASSAIT. La porte de la paie compose le taux d'une heure par
//  `lib/lohn.js#rateFor` : un taux EXPLICITE saisi pour CE Mitarbeiter et CETTE
//  fonction PRIME — il dit déjà le total, et aucun Funktionszusatz ne se pose
//  par-dessus (`satzHerkunft`, branche `fest`). Le Stundenzettel, lui,
//  composait toujours « Grundlohn nu + Zusatz du code », sans jamais poser la
//  question du taux explicite.
//
//  Le cas du cahier §10, mesuré au test allégé VT-LNS sur NW03 · code 400 : le
//  taux de cette fonction n'a jamais été saisi, il vaut donc ZÉRO ; la paie ne
//  verse rien pour ces heures et les compte « sans taux » (le Prüfassistent
//  bloque la Freigabe). Le document remis au Mitarbeiter, lui, annonçait
//  126,00 € en septembre et 378,01 € en octobre — 504,00 € imprimés sur trois
//  documents officiels et versés par aucun fichier.
//
//  LA RÈGLE : le Nachweis EST la paie, imprimée. Il lit le taux par la MÊME
//  autorité, par Einsatz — jamais une seconde arithmétique.
// ============================================================
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung, rateFor, satzHerkunft, geldLinie } from "../../../lib/lohn.js";
import { nachweisMonat } from "../nachweis.js";
import { berechneLohnMonat } from "../logic.js";

const MONTAG = new Date("2026-08-10T00:00:00.000Z").toISOString(); // lundi 10.08.2026
const NAME = "P-LNS002-EXPLIZIT";

//  Le barème : Grundlohn 16,80 €/h, Funktionszusatz +1,60 €/h sur le code 400
//  — et, pour CE Mitarbeiter, un taux explicite sur ce code : il n'a jamais été
//  saisi, donc il vaut zéro. C'est la forme exacte du monde VT-LNS.
const SD = normSd({
  mitarbeiter: [{ id: "m1", name: NAME, vertrag: "vollzeit_168" }],
  loehne: { m1: { std: 16.8, "400 ATWS B": 0 } },
  funktionsZusaetze: { "400": 1.6 },
});

const schicht = (over = {}) => ({
  name: NAME, monday: MONTAG, tag: 0, funktion: "100 SI",
  von: "07:00", bis: "15:00", net: 450, baustelle: "Speyer Bf",
  wirk: statusWirkung(""), uhrzeit: "07:00-15:00",
  date: new Date("2026-08-10T00:00:00.000Z"), ...over,
});

const EINSAETZE = [
  schicht(),                                                        // 7,5 h · 100 SI
  schicht({ tag: 1, funktion: "400 ATWS B",                         // 7,5 h · 400
    date: new Date("2026-08-11T00:00:00.000Z") }),
];
const KONFIG = { nurBestaetigt: false };

describe("LNS-002 · le taux explicite d'une fonction gouverne les DEUX documents", () => {
  const nw = nachweisMonat({ monat: "2026-08", name: NAME, sd: SD, einsaetze: EINSAETZE });
  const row = berechneLohnMonat({ einsaetze: EINSAETZE, sd: SD, konfig: KONFIG,
    monat: "2026-08" }).rows[0];

  it("LA SOURCE — la paie fait primer le taux explicite, et il vaut zéro", () => {
    expect(rateFor(SD, "m1", "100 SI"), "sans taux explicite : Grundlohn nu").toBe(16.8);
    expect(rateFor(SD, "m1", "400 ATWS B"), "avec : il DIT le total").toBe(0);
    expect(satzHerkunft(SD, "m1", "400 ATWS B"))
      .toMatchObject({ art: "fest", satz: 0, grund: 0, zusatz: 0 });
    expect(satzHerkunft(SD, "m1", "100 SI"))
      .toMatchObject({ art: "zusammengesetzt", grund: 16.8, zusatz: 0 });
    expect(row.grund, "7,5 h × 16,80 € — les heures du 400 ne paient rien").toBe(126);
    expect(row.ohneSatz, "et la paie les compte sans taux").toBe(1);
  });

  it("RÉPARÉ — le Stundenzettel ne paie plus les heures que la paie ne verse pas", () => {
    expect(nw.lohnkosten.stdUndZulagen).toBe(row.brutto);
    expect(nw.lohnkosten.stdUndZulagen).toBe(126);
    // Ce que le document annonçait avant : Grundlohn nu sur les 15 h + le
    // Zusatz du code 400 sur ses 7,5 h.
    expect(geldLinie(15 * 16.8 + 7.5 * 1.6), "l'euro d'avant la réparation").toBe(264);
    expect(nw.lohnkosten.stdUndZulagen).not.toBe(264);
  });

  it("RÉPARÉ — la ligne du code 400 garde ses HEURES et perd son euro", () => {
    // n°104 : ce qui n'est pas payé reste DOCUMENTÉ. Le damier et la colonne
    // Total ne bougent pas ; seul l'argent suit la paie.
    expect(nw.zaehler.funktionen["400"], "les heures sont là").toBe(7.5);
    expect(nw.lohnkosten.funktionen["400"])
      .toMatchObject({ stunden: 7.5, zusatz: 0, summe: 0 });
    // …et le code SANS taux explicite garde le sien, inchangé.
    expect(nw.lohnkosten.funktionen["100"]).toMatchObject({ stunden: 7.5, zusatz: 0, summe: 0 });
  });

  it("RÉPARÉ — les lignes imprimées du panneau S'ADDITIONNENT à l'euro versé", () => {
    const fkt = Object.values(nw.lohnkosten.funktionen).reduce((s, x) => s + x.summe, 0);
    const kat = Object.values(nw.lohnkosten.kategorien).reduce((s, x) => s + x.summe, 0);
    const zu = Object.values(nw.lohnkosten.zuschlaege).reduce((s, x) => s + x.summe, 0);
    expect(geldLinie(nw.lohnkosten.grundlohn.summe + fkt + zu)).toBe(nw.lohnkosten.stdUndZulagen);
    expect(geldLinie(nw.lohnkosten.grundlohn.summe - kat + fkt), "la part des Einsätze")
      .toBe(row.grund);
  });

  it("LA GARDE — un taux explicite NON nul est lui aussi lu par le document", () => {
    // Le défaut ne tenait pas au zéro : c'est la branche entière qui manquait.
    const sd2 = normSd({
      mitarbeiter: [{ id: "m1", name: NAME, vertrag: "vollzeit_168" }],
      loehne: { m1: { std: 16.8, "400 ATWS B": 25 } },
      funktionsZusaetze: { "400": 1.6 },
    });
    const n2 = nachweisMonat({ monat: "2026-08", name: NAME, sd: sd2, einsaetze: EINSAETZE });
    const r2 = berechneLohnMonat({ einsaetze: EINSAETZE, sd: sd2, konfig: KONFIG,
      monat: "2026-08" }).rows[0];
    expect(rateFor(sd2, "m1", "400 ATWS B"), "25 €/h, et pas 16,80 + 1,60").toBe(25);
    expect(n2.lohnkosten.stdUndZulagen).toBe(r2.brutto);
    expect(n2.lohnkosten.stdUndZulagen, "7,5 × 16,80 + 7,5 × 25").toBe(313.5);
    expect(n2.lohnkosten.funktionen["400"].zusatz, "aucun Zusatz par-dessus un taux fixe").toBe(0);
  });
});
