// 28.10.2026 · EXT-06b · E06-4 (Inhaber-Entscheid, Koordinator #10) — les fichiers de paie écrivent désormais Dezimalkomma + CRLF : découpe des lignes (/\r?\n/), littéraux décimaux et lecture des nombres nachgezogen ; aucune zusicherung retirée ni affaiblie.
// ============================================================
//  05.09.2026 (16 h) · DÉCISION 27 — LES QUATRE AUTRES PORTES D'EXPORT
//  FILTRENT SUR LA FREIGABE, ET LEUR LIGNE « SUMME » NE COMPTE QUE CE QU'ELLES
//  EMPORTENT.
//
//  LA DÉCISION, mot pour mot (docs/AUTOPILOT/V10/ENTSCHEIDUNGEN-26-2026-09-05.md,
//  § « Les quatre décisions du 05.09 (16 h) », n° 27, sur S24) : « Les quatre
//  autres portes d'export de la paie (CSV du mois, PDF, Excel, Verlauf-MA) —
//  Filtrer sur la Freigabe ET recalculer la ligne “Summe” sur les seuls hommes
//  retenus ; le fichier porte la mention “teilweise — N von M freigegeben”. Le
//  DATEV (décision 1) reste filtré de la même façon. »
//
//  CE QUI ÉTAIT ÉCRIT DANS LA SOURCE, ET QUE LA DÉCISION DÉFAIT. `logic.js`
//  portait, dans le bloc de la décision 1 : « CE QUI RESTE DEHORS, ET C'EST
//  DÉLIBÉRÉ : csvMonat garde toutes ses lignes. Filtrer les siennes obligerait
//  à RECALCULER sa ligne Summe sur les seuls hommes retenus — un montant neuf,
//  jamais décidé. » Il est décidé. Le montant neuf n'est plus un inconnu : il
//  vaut la somme des lignes que le fichier porte, et rien d'autre.
//
//  POURQUOI CELA COMPTE. Un fichier à trois lignes dont le pied additionne
//  sept hommes se lit comme un fichier COMPLET dont quatre lignes auraient
//  disparu au transport. C'est la faute du n°231 à l'envers (« il bookait
//  759,91 € pour un mois clos à 709,29 €, précisément unbemerkt ») : ce qui
//  manque doit se voir, et le total doit dire la vérité de SES lignes.
//
//  CE QUE CE BANC GARDE, porte par porte :
//   ① CSV DU MOIS — les lignes non libérées ne sortent pas, et le total du
//     fichier ÉGALE la somme de ses lignes retenues (Brutto, Abzüge,
//     Auszahlung, heures, Einsätze), jamais celui du mois entier ;
//   ② CSV DU MOIS — la mention « teilweise — N von M freigegeben » est sur le
//     fichier, sur chaque ligne (un fragment reste lisible seul) ;
//   ③ PDF + EXCEL — l'arithmétique qu'ils impriment est CELLE-LÀ
//     (`freigabeSumme`), et l'écran la leur donne au lieu de `resA.summe` ;
//   ④ VERLAUF-MA — une rangée ne sort que si TOUS les mois qu'elle touche sont
//     libérés, et la ligne « Summe » du fichier ne compte que ces rangées ;
//   ⑤ `maVerlauf` NOMME les mois de chaque rangée : sans cela la porte devrait
//     deviner le mois d'une semaine à cheval, et se tromperait ;
//   ⑥ SANS QUESTION POSÉE, RIEN NE CHANGE — à l'octet près, pour les quatre
//     portes, les bancs d'avant et les appelants legacy ;
//   ⑦ TOUS LIBÉRÉS = RIEN DE PLUS : « et rien quand ils le sont tous ».
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  csvMonat, csvVerlauf, maVerlauf, freigabeAuswahl, freigabeSumme,
  freigabeVermerk, verlaufFreigabeAuswahl, verlaufSumme,
  FREIGABE_VERMERK_SPALTE, FREIGABE_VERMERK_MUSTER, rund2,
} from "../logic.js";
import { statusWirkung } from "../../../lib/lohn.js";

const MONAT = "2026-09";

// Trois hommes, trois lignes de paie. Ce banc ne juge PAS l'arithmétique de la
// paie (n°230 s'en charge) : il juge QUI descend dans le fichier, et ce que le
// pied du fichier additionne.
const RES = () => ({
  monat: MONAT, rundung: "none",
  rows: [
    { name: "Uwe Pfaff", count: 4, netMin: 1560, grund: 351, zuschlagSum: 37.6,
      ausfallMin: 0, katStunden: 0, katBetrag: 0, katJe: {}, zuschlaege: {},
      brutto: 388.6, bruttoGerundet: 388.6, abzuege: 15.8, auszahlung: 372.8, rundung: 0 },
    { name: "Sabine Krug", count: 2, netMin: 780, grund: 175.5, zuschlagSum: 18.8,
      ausfallMin: 0, katStunden: 0, katBetrag: 0, katJe: {}, zuschlaege: {},
      brutto: 194.3, bruttoGerundet: 194.3, abzuege: 0, auszahlung: 194.3, rundung: 0 },
    { name: "Elena Vogt", count: 3, netMin: 1200, grund: 264, zuschlagSum: 0,
      ausfallMin: 0, katStunden: 8, katBetrag: 88, katJe: {}, zuschlaege: {},
      brutto: 352, bruttoGerundet: 352, abzuege: 40, auszahlung: 312, rundung: 0 },
  ],
  summe: { mitarbeiter: 3, count: 9, netMin: 3540, grund: 790.5, zuschlagSum: 56.4,
    ausfallMin: 0, katStunden: 8, katBetrag: 88, brutto: 934.9, bruttoGerundet: 934.9,
    abzuege: 55.8, auszahlung: 879.1, rundung: 0 },
});

const SD = { mitarbeiter: [
  { name: "Uwe Pfaff", personalnr: "P-77", steuerklasse: "1" },
  { name: "Sabine Krug", personalnr: "P-78", steuerklasse: "3" },
  { name: "Elena Vogt", personalnr: "P-79", steuerklasse: "1" },
] };

/** La question que l'écran apporte : Krug n'est pas libérée. */
const OHNE_KRUG = (name) => name !== "Sabine Krug";
const ALLE_FREI = () => true;

const kopf = (csv) => csv.trim().split(/\r?\n/)[0].split(";");
const zeilen = (csv) => csv.trim().split(/\r?\n/).slice(1).map((l) => l.split(";"));
const spalte = (csv, name) => {
  const i = kopf(csv).indexOf(name);
  return zeilen(csv).map((z) => z[i]);
};
/** Le pied « Summe » : premier champ du CSV du mois, second de celui du
 *  Verlauf (qui ouvre par le nom de l'homme). */
const istFuss = (z) => z.slice(0, 2).some((v) => /^"?Summe"?$/.test(String(v)));
/** Les lignes de données (tout sauf le pied « Summe »). */
const daten = (csv) => zeilen(csv).filter((z) => !istFuss(z));
const fuss = (csv) => zeilen(csv).find(istFuss);
const zahl = (csv, name, z) => +String(z[kopf(csv).indexOf(name)]).replace(",", ".");

describe("Décision 27 · les quatre portes trient, et leur Summe suit", () => {
  it("① CSV DU MOIS — le total du fichier ÉGALE la somme de SES lignes", () => {
    const csv = csvMonat(RES(), SD, null, { istFrei: OHNE_KRUG });
    const d = daten(csv);
    expect(d.map((z) => z[0]),
      "une ligne non libérée est descendue chez le Steuerberater")
      .toEqual(['"Uwe Pfaff"', '"Elena Vogt"']);
    const f = fuss(csv);
    for (const sp of ["Einsaetze", "Grundlohn", "Zuschlaege", "AbwesenheitBezahlt",
      "Brutto", "Abzuege", "Auszahlung", "Rundung"]) {
      const somme = rund2(d.reduce((s, z) => s + zahl(csv, sp, z), 0));
      expect(zahl(csv, sp, f), `la colonne ${sp} du pied ne dit pas la somme de ses lignes`)
        .toBe(somme);
    }
    // Et surtout : ce n'est PLUS le total du mois entier.
    expect(zahl(csv, "Brutto", f), "le pied comptait encore les trois hommes").toBe(740.6);
    expect(zahl(csv, "Brutto", f)).not.toBe(RES().summe.brutto);
    // Les heures aussi : NettoStunden est écrit en heures décimales.
    expect(+fuss(csv)[kopf(csv).indexOf("NettoStunden")].replace(",", ".")).toBe(46);
  });

  it("② CSV DU MOIS — la mention est sur le fichier, et sur chaque ligne", () => {
    const csv = csvMonat(RES(), SD, null, { istFrei: OHNE_KRUG });
    expect(kopf(csv), "la colonne de la mention manque à l'en-tête")
      .toContain(FREIGABE_VERMERK_SPALTE);
    const attendu = '"teilweise — 2 von 3 freigegeben"';
    expect(spalte(csv, FREIGABE_VERMERK_SPALTE),
      "un fragment de ce fichier ne dirait plus qu'il est amputé")
      .toEqual([attendu, attendu, attendu]);
    // LE FICHIER RESTE EN ALLEMAND. R01/A8 (banc ⑪) : `logic.js` porte les
    // portes de FICHIER et n'importe pas `tt` — un CSV entre dans un logiciel
    // comptable, il ne se lit pas. La mention y sort donc telle que la
    // décision l'écrit, quelle que soit la langue de l'écran.
    const a = freigabeAuswahl(RES(), OHNE_KRUG);
    expect(freigabeVermerk(a)).toBe("teilweise — 2 von 3 freigegeben");
    // Et UNE SEULE rédaction pour les deux lecteurs : le document qui se LIT
    // (PDF, Excel, Übersicht) passe son traducteur, et les nombres entrent
    // APRÈS — une langue qui range le total avant le compte garde son ordre.
    expect(FREIGABE_VERMERK_MUSTER).toBe("teilweise — {n} von {m} freigegeben");
    expect(freigabeVermerk(a, (s) => (s === FREIGABE_VERMERK_MUSTER
      ? "{m} kişiden {n} kişi onaylandı" : s)))
      .toBe("3 kişiden 2 kişi onaylandı");
    // Un traducteur muet ne casse pas la mention : elle retombe en allemand.
    expect(freigabeVermerk(a, () => "")).toBe("teilweise — 2 von 3 freigegeben");
  });

  it("③ PDF + EXCEL — ils impriment CE total-là, et l'écran le leur donne", () => {
    // L'arithmétique, prouvée là où elle vit : les deux documents premium
    // n'en ont pas d'autre.
    const a = freigabeAuswahl(RES(), OHNE_KRUG);
    expect(a.summe.mitarbeiter, "le KPI « Mitarbeiter » annonçait encore le mois entier").toBe(2);
    expect(a.summe.brutto).toBe(740.6);
    expect(a.summe.auszahlung).toBe(684.8);
    expect(a.summe.netMin).toBe(2760);
    expect(a.summe.katBetrag).toBe(88);
    expect(a.summe.bruttoGerundet, "le Brutto arrondi suit le même tri").toBe(740.6);
    expect(freigabeSumme(a.rows, RES()), "deux autorités pour un même total").toEqual(a.summe);
    // Et le câblage : les deux portes de l'écran lisent la SÉLECTION, jamais
    // le mois entier. Ce fait-là ne se lit que dans la source qui les porte.
    const SRC = readFileSync(new URL("../components/LohnBereich.jsx", import.meta.url), "utf8");
    const pdf = SRC.slice(SRC.indexOf("const pdf = async"), SRC.indexOf("const excel = async"));
    const excel = SRC.slice(SRC.indexOf("const excel = async"), SRC.indexOf("return (", SRC.indexOf("const excel = async")));
    for (const [nom, bloc] of [["PDF", pdf], ["Excel", excel]]) {
      expect(bloc.length, `le bloc ${nom} ne se retrouve plus dans l'écran`).toBeGreaterThan(200);
      expect(bloc, `la porte ${nom} ne demande plus la sélection de la Freigabe`)
        .toContain("freigabeAuswahl(resA, istFreiFuerExport)");
      expect(bloc, `la porte ${nom} imprime encore le total du mois entier`)
        .not.toContain("resA.summe");
      expect(bloc, `la porte ${nom} imprime encore les lignes du mois entier`)
        .not.toContain("resA.rows");
      // Un PDF et un Excel se LISENT : leur mention passe par le dictionnaire.
      // (Le CSV, lui, reste en allemand — R01/A8, banc ⑪.)
      expect(bloc, `la mention du ${nom} ne se traduit plus`)
        .toContain("freigabeVermerk(A0, tt)");
    }
  });

  it("④ VERLAUF-MA — la rangée sort si TOUS ses mois sont libérés, et le pied suit", () => {
    const V = {
      name: "Uwe Pfaff", periode: "monat",
      rows: [
        { key: "2026-08", titel: "August 2026", monate: ["2026-08"], n: 4, netMin: 1560,
          grund: 351, zuschlagSum: 37.6, katBetrag: 0, brutto: 388.6, abzuege: 15.8, auszahlung: 372.8 },
        { key: "2026-09", titel: "September 2026", monate: ["2026-09"], n: 2, netMin: 780,
          grund: 175.5, zuschlagSum: 18.8, katBetrag: 0, brutto: 194.3, abzuege: 0, auszahlung: 194.3 },
      ],
      summe: { n: 6, netMin: 2340, grund: 526.5, zuschlagSum: 56.4, katStunden: 0,
        katBetrag: 0, brutto: 582.9, abzuege: 15.8, auszahlung: 567.1 },
    };
    const nurAugust = (m) => m === "2026-08";
    const csv = csvVerlauf(V, { istFreiMonat: nurAugust });
    const d = daten(csv);
    expect(d, "septembre, non libéré, est sorti quand même").toHaveLength(1);
    const f = fuss(csv);
    for (const sp of ["Einsaetze", "Grundlohn", "Zuschlaege", "Brutto", "Abzuege", "Auszahlung"])
      expect(zahl(csv, sp, f), `le pied du Verlauf ment sur la colonne ${sp}`)
        .toBe(rund2(d.reduce((s, z) => s + zahl(csv, sp, z), 0)));
    expect(zahl(csv, "Brutto", f), "le pied comptait encore les deux mois").toBe(388.6);
    expect(spalte(csv, FREIGABE_VERMERK_SPALTE),
      "la mention manque à une ligne — le pied compris")
      .toEqual(['"teilweise — 1 von 2 freigegeben"', '"teilweise — 1 von 2 freigegeben"']);
    // Une rangée qui touche DEUX mois ne sort que si les deux sont libérés :
    // il n'existe aucune façon d'en emporter la moitié.
    const jahr = { name: "Uwe Pfaff", periode: "jahr", summe: V.summe,
      rows: [{ key: "2026", titel: "2026", monate: ["2026-08", "2026-09"], n: 6, netMin: 2340,
        grund: 526.5, zuschlagSum: 56.4, katBetrag: 0, brutto: 582.9, abzuege: 15.8, auszahlung: 567.1 }] };
    const aus = verlaufFreigabeAuswahl(jahr, nurAugust);
    expect(aus.rows, "une année à moitié libérée est sortie entière").toHaveLength(0);
    expect(aus.summe.brutto, "et son total est celui de rien du tout").toBe(0);
    expect(verlaufSumme(aus.rows)).toEqual(aus.summe);
    // Une rangée sans mois connu reste dehors : on ne fait pas sortir de
    // l'argent au bénéfice du doute.
    const nu = { name: "X", rows: [{ key: "2026-08", titel: "August", n: 1, netMin: 60,
      grund: 11, zuschlagSum: 0, katBetrag: 0, brutto: 11, abzuege: 0, auszahlung: 11 }],
      summe: { n: 1, netMin: 60, grund: 11, zuschlagSum: 0, katStunden: 0, katBetrag: 0,
        brutto: 11, abzuege: 0, auszahlung: 11 } };
    expect(verlaufFreigabeAuswahl(nu, ALLE_FREI).rows).toHaveLength(0);
  });

  it("⑤ `maVerlauf` NOMME les mois de chaque rangée — la semaine à cheval le prouve", () => {
    const NAME = "Uwe Pfaff";
    const sd = { mitarbeiter: [{ id: "ma-1", name: NAME, vertrag: "vollzeit_168" }],
      loehne: { "ma-1": { std: 11 } } };
    const schicht = (id, d) => ({ id, date: d, name: NAME, funktion: "100 SI",
      von: "08:00", bis: "16:00", net: 480, uhrzeit: "08:00-16:00", status: "",
      wirk: statusWirkung("") });
    // Lundi 31 août et mercredi 2 septembre 2026 : UNE semaine, DEUX mois.
    const E = [schicht("s-1", new Date(2026, 7, 31)), schicht("s-2", new Date(2026, 8, 2))];
    const woche = maVerlauf({ einsaetze: E, sd, konfig: {}, name: NAME, periode: "woche" });
    expect(woche.rows, "les deux jours ne sont plus dans la même semaine").toHaveLength(1);
    expect(woche.rows[0].monate, "la rangée ne dit pas les deux mois qu'elle touche")
      .toEqual(["2026-08", "2026-09"]);
    // Et la porte s'en sert : août seul libéré ⇒ la semaine reste dehors.
    expect(verlaufFreigabeAuswahl(woche, (m) => m === "2026-08").rows).toHaveLength(0);
    expect(verlaufFreigabeAuswahl(woche, () => true).rows).toHaveLength(1);
    // Au mois, chaque rangée ne touche que le sien.
    const mon = maVerlauf({ einsaetze: E, sd, konfig: {}, name: NAME, periode: "monat" });
    expect(mon.rows.map((r) => r.monate)).toEqual([["2026-08"], ["2026-09"]]);
  });

  it("⑥ SANS question posée, les fichiers sont ceux d'avant — À L'OCTET PRÈS", () => {
    const csv = csvMonat(RES(), SD, null);
    expect(kopf(csv), "la colonne de la mention s'invite dans un fichier non filtré")
      .not.toContain(FREIGABE_VERMERK_SPALTE);
    // n°231 : les cinq colonnes de la clôture restent les CINQ DERNIÈRES.
    expect(kopf(csv).slice(-5)).toEqual(["MonatStatus", "MonatAbschlussBrutto",
      "MonatAbweichung", "MonatAbschlussAuszahlung", "MonatAbweichungAuszahlung"]);
    expect(daten(csv)).toHaveLength(3);
    expect(zahl(csv, "Brutto", fuss(csv))).toBe(934.9);
    // Et la sélection nue rend l'objet d'origine, pas une copie recalculée.
    const nu = freigabeAuswahl(RES(), null);
    expect(nu.gefiltert).toBe(false);
    expect(nu.teilweise).toBe(false);
    expect(freigabeVermerk(nu)).toBe("");
  });

  it("⑦ TOUS LIBÉRÉS = le fichier du mois entier, et rien de plus", () => {
    const alle = csvMonat(RES(), SD, null, { istFrei: ALLE_FREI });
    expect(alle, "un mois entièrement libéré ne rend plus le fichier du mois")
      .toBe(csvMonat(RES(), SD, null));
    expect(freigabeVermerk(freigabeAuswahl(RES(), ALLE_FREI)),
      "« et rien quand ils le sont tous »").toBe("");
    // Un export est une LECTURE : deux appels rendent le même octet.
    expect(csvMonat(RES(), SD, null, { istFrei: OHNE_KRUG }))
      .toBe(csvMonat(RES(), SD, null, { istFrei: OHNE_KRUG }));
  });
});
