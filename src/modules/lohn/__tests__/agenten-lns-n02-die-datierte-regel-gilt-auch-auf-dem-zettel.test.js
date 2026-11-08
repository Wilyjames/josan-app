import "../../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// ============================================================
//  BEFUND LNS-N02 (kritisch) — LE NACHWEIS NE CONNAISSAIT PAS LA DATE D'UNE
//  RÈGLE DE ZUSCHLAG. Banc de non-régression, 05.09.2026.
//
//  CE QUI SE PASSAIT. La décision 3 (05.09) donne à chaque règle son « gültig
//  ab » et tranche : deux versions d'une même règle ne se cumulent pas, la plus
//  récente EN VIGUEUR gagne (`lib/lohn.js#zuschlagAusserKraftAm`). La porte de
//  la paie juge donc la règle au JOUR DE LA SCHICHT. `nachweisSaetze`, lui,
//  passait par une recherche qui prenait la PREMIÈRE règle active du type et ne
//  lisait jamais la date.
//
//  Au premier relais de version — le geste même que la décision 3 rend possible
//  — le Stundenzettel imprimait donc le pourcentage périmé et calculait son
//  montant avec, pendant que la fiche de paie et le fichier du Steuerberater
//  versaient le nouveau. Mesuré au test allégé VT-LNS : 114,19 € d'écart sur
//  deux feuilles du même mois, les HEURES étant identiques des deux côtés —
//  elles venaient, elles, du moteur daté `zuschlaegeFuer`. Le document mélangeait
//  la fenêtre datée et le taux d'avant, et rien ne le signalait.
// ============================================================
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung, geldLinie, ZUSCHLAG_DEF } from "../../../lib/lohn.js";
import { nachweisMonat, nachweisSaetze } from "../nachweis.js";
import { berechneLohnMonat } from "../logic.js";

const NAME = "P-LNSN02-VERSION";
const ALT = 125, NEU = 200;

/** Deux versions du MÊME Zuschlag : celle de la maison (sans date, elle vaut
 *  depuis toujours) et la relayante, en vigueur au 01.10 — le geste que la
 *  décision 3 demande, jamais l'édition en place qui effacerait septembre. */
const regeln = (gueltigAb) => [
  ...ZUSCHLAG_DEF.regeln.map((r) => (r.typ === "feiertag" ? { ...r, proz: ALT } : r)),
  { id: "lns-n02-fz-2", name: "Feiertagszuschlag", proz: NEU, typ: "feiertag",
    von: "", bis: "", tage: [], aktiv: true, lohnart: 8102, gueltigAb },
];

const sdMit = (gueltigAb, feiertage) => normSd({
  mitarbeiter: [{ id: "m1", name: NAME, vertrag: "vollzeit_168" }],
  loehne: { m1: { std: 20 } },
  zuschlaege: { regeln: regeln(gueltigAb), feiertage },
});

/** Une journée pleine, sur le lundi demandé. */
const schicht = (iso) => ({
  name: NAME, monday: new Date(`${iso}T00:00:00.000Z`).toISOString(), tag: 0,
  funktion: "100 SI", von: "07:00", bis: "15:00", net: 450, baustelle: "Speyer Bf",
  wirk: statusWirkung(""), uhrzeit: "07:00-15:00", date: new Date(`${iso}T00:00:00.000Z`),
});
const KONFIG = { nurBestaetigt: false };

const lohnZeile = (sd, einsaetze, monat) => berechneLohnMonat({ einsaetze, sd,
  konfig: KONFIG, monat }).rows[0];

// ------------------------------------------------------------
//  ① LE RELAIS ENTRE DEUX MOIS — chacun garde SON taux.
// ------------------------------------------------------------
describe("LNS-N02 · deux mois, deux versions — et un mois clos garde ses valeurs", () => {
  const SEP = "2026-09-14", OKT = "2026-10-05";        // deux lundis fériés
  const SD = sdMit("2026-10-01", [SEP, OKT]);
  const EINSAETZE = [schicht(SEP), schicht(OKT)];

  it("le taux IMPRIMÉ se juge au mois du document, pas au jour où on l'ouvre", () => {
    expect(nachweisSaetze(SD, "2026-09").fz, "septembre : la version d'avant").toBe(ALT);
    expect(nachweisSaetze(SD, "2026-10").fz, "octobre : la relayante").toBe(NEU);
    expect(nachweisSaetze(SD, "2026-09-30").fz, "la veille encore").toBe(ALT);
    expect(nachweisSaetze(SD, "2026-10-01").fz, "le jour même").toBe(NEU);
  });

  it("RÉPARÉ — l'euro du document EST celui de la paie, des deux côtés du relais", () => {
    for (const [monat, proz] of [["2026-09", ALT], ["2026-10", NEU]]) {
      const n = nachweisMonat({ monat, name: NAME, sd: SD, einsaetze: EINSAETZE });
      const row = lohnZeile(SD, EINSAETZE, monat);
      expect(n.lohnkosten.zuschlaege.fz.prozent, `${monat} · le taux imprimé`).toBe(proz);
      expect(n.lohnkosten.zuschlaege.fz.stunden, `${monat} · les heures`).toBe(7.5);
      expect(n.lohnkosten.zuschlaege.fz.summe, `${monat} · l'euro`)
        .toBe(geldLinie(row.zuschlaege.Feiertagszuschlag.eur));
      expect(n.lohnkosten.zuschlaege.fz.summe).toBe(geldLinie(7.5 * 20 * proz / 100));
      expect(n.lohnkosten.stdUndZulagen, `${monat} · le Brutto`).toBe(row.brutto);
    }
  });

  it("LE DÉFAUT, NOMMÉ — le taux périmé sur octobre valait 112,50 € de moins", () => {
    const n = nachweisMonat({ monat: "2026-10", name: NAME, sd: SD, einsaetze: EINSAETZE });
    const avant = geldLinie(7.5 * 20 * ALT / 100);
    expect(avant).toBe(187.5);
    expect(n.lohnkosten.zuschlaege.fz.summe).toBe(300);
    expect(geldLinie(n.lohnkosten.zuschlaege.fz.summe - avant)).toBe(112.5);
  });

  it("et les deux versions ne se CUMULENT jamais — 200 %, pas 325 %", () => {
    const n = nachweisMonat({ monat: "2026-10", name: NAME, sd: SD, einsaetze: EINSAETZE });
    expect(n.lohnkosten.zuschlaege.fz.summe)
      .not.toBe(geldLinie(7.5 * 20 * (ALT + NEU) / 100));
    expect(n.lohnkosten.zuschlaege.fz.versionen.map((v) => v.prozent)).toEqual([NEU]);
  });
});

// ------------------------------------------------------------
//  ② UN MOIS À CHEVAL — le document imprime les DEUX versions.
// ------------------------------------------------------------
describe("LNS-N02 · un mois à cheval sur deux versions les porte toutes les deux", () => {
  const AVANT = "2026-09-14", APRES = "2026-09-21";   // deux lundis du même mois
  const SD = sdMit("2026-09-20", [AVANT, APRES]);
  const EINSAETZE = [schicht(AVANT), schicht(APRES)];
  const n = nachweisMonat({ monat: "2026-09", name: NAME, sd: SD, einsaetze: EINSAETZE });
  const row = lohnZeile(SD, EINSAETZE, "2026-09");

  it("chaque version est nommée, avec SES heures et SON euro", () => {
    expect(n.lohnkosten.zuschlaege.fz.versionen).toEqual([
      { prozent: ALT, stunden: 7.5, summe: geldLinie(7.5 * 20 * ALT / 100) },
      { prozent: NEU, stunden: 7.5, summe: geldLinie(7.5 * 20 * NEU / 100) },
    ]);
    expect(n.lohnkosten.zuschlaege.fz.stunden, "15 h majorées en tout").toBe(15);
  });

  it("…et leur somme est la LIGNE DE LOHNART du mois, celle que la paie verse", () => {
    expect(n.lohnkosten.zuschlaege.fz.summe)
      .toBe(geldLinie(row.zuschlaege.Feiertagszuschlag.eur));
    expect(n.lohnkosten.zuschlaege.fz.summe).toBe(487.5); // 187,50 + 300,00
    expect(n.lohnkosten.stdUndZulagen).toBe(row.brutto);
  });
});

// ------------------------------------------------------------
//  ③ CE QUI NE DOIT PAS BOUGER — aucune configuration d'aujourd'hui n'est datée.
// ------------------------------------------------------------
describe("LNS-N02 · une règle SANS date d'effet ne bouge pas d'un pouce", () => {
  it("les taux de la maison restent ceux de la règle, à n'importe quelle date", () => {
    const SD = normSd({ mitarbeiter: [{ id: "m1", name: NAME, vertrag: "vollzeit_168" }],
      loehne: { m1: { std: 20 } } });
    const base = nachweisSaetze(SD);
    for (const tag of ["2020-01-01", "2026-09", "2099-12-31"])
      expect(nachweisSaetze(SD, tag)).toEqual(base);
    const fz = ZUSCHLAG_DEF.regeln.find((r) => r.typ === "feiertag");
    expect(base.fz).toBe(Number(fz.proz));
  });
});
