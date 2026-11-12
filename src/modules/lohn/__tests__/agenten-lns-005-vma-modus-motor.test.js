import "../../../__tests__/_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// 28.10.2026 · EXT-06b · E06-4 (Inhaber-Entscheid, Koordinator #10) — les fichiers de paie écrivent désormais Dezimalkomma + CRLF : découpe des lignes (/\r?\n/), littéraux décimaux et lecture des nombres nachgezogen ; aucune zusicherung retirée ni affaiblie.
// ============================================================
//  BEFUND LNS-005 — LE VMA EST IMPRIMÉ ET N'EST VERSÉ PAR AUCUNE PORTE.
//  Banc du MOTEUR, 05.09.2026 (ordre de le propriétaire, 23 h 15 :
//  « programme de telle sorte qu'on puisse choisir soit A soit B »).
//
//  CE QUI ÉTAIT MESURÉ (VT-LNS, BEFUNDE.jsonl n°4). `nachweisMonat` calcule le
//  Verpflegungsmehraufwand — 14,00 € par jour dès 8 h NETTES en déplacement,
//  exonéré d'impôt et de charges — et l'imprime dans « Lohnkosten-Gesamt » du
//  Stundenzettel remis à l'homme. La PAIE ne le connaissait pas :
//  `berechneLohnMonat` n'avait pas de ligne pour lui, `datevZeilen` pas de
//  Lohnart, `csvMonat` pas de colonne. 910,00 € annoncés sur six documents
//  officiels, versés par personne.
//
//  LES DEUX LECTURES SONT LÉGITIMES — cahier VT-LNS §8 et gabarit
//  « Lohnkosten-VMA » (A : il se verse) ; cahier des 150, S039 (B : « VMA 14 €
//  sur le Nachweis, hors Brutto »). D'où un RÉGLAGE, `sd.vma.modus`, qui vit
//  là où vivent les règles de Zuschlag et porte comme elles un « gültig ab ».
//
//  CE QUE CE BANC TIENT :
//   ① défaut « hinweis » — la paie est celle d'avant, à l'octet près, et le
//     Nachweis cesse d'ajouter à son total ce que personne ne verse ;
//   ② « auszahlung » — une ligne de Lohnart 1005, l'Auszahlung qui monte de
//     satz × jours, DATEV / CSV / freigabeSumme cohérents, la Statistik du
//     chantier qui la porte, et le Nachweis ÉGAL à la paie ;
//   ③ « gültig ab » — la Schicht d'avant la date garde l'ancien régime ;
//   ④ l'arithmétique du jour éligible est UNE, partagée par les deux surfaces.
// ============================================================
import { describe, it, expect } from "vitest";
import { normSd, statusWirkung, geldLinie, vmaRegelAm, vmaTagesSatz,
  vmaMonatLinie, VMA_DEF } from "../../../lib/lohn.js";
import { VMA_LOHNART } from "../../../lib/lohnarten.js";
import { nachweisMonat } from "../nachweis.js";
import { berechneLohnMonat, mitAbzuegen, datevZeilen, csvMonat, freigabeSumme,
  freigabeAuswahl } from "../logic.js";
import { baustellenBasis, ct } from "../../statistik/logic.js";
import { VERMERK_SPALTEN } from "../../abschluss/logic.js";

// Le nom ne porte PAS les trois lettres « VMA » : plusieurs assertions de ce
// banc cherchent le mot dans un fichier entier, et un nom qui le contient
// rendrait la mesure fausse dans le sens le plus dangereux (verte à tort).
const NAME = "P-LNS005-TAGE";
const BAUSTELLE = "Speyer Bf";
const KONFIG = { nurBestaetigt: false };

const SD_ROH = {
  mitarbeiter: [{ id: "m1", name: NAME, personalnr: "P-005", vertrag: "vollzeit_168" }],
  loehne: { m1: { std: 20 } },
  // Aucune majoration : le banc mesure le VMA, pas les Zuschläge.
  zuschlaege: { regeln: [], feiertage: [] },
};
const sdMit = (vma) => normSd(vma ? { ...SD_ROH, vma } : SD_ROH);

const MONTAG = new Date("2026-09-07T00:00:00.000Z").toISOString(); // lundi 07.09.2026
const tagDatum = (i) => new Date(Date.UTC(2026, 8, 7 + i));
/** Deux journées LONGUES (9 h nettes → VMA dû) et une COURTE (7,5 h → non).
 *  C'est le discriminant du cahier §4 : 8 h NETTES, pas brutes. */
const EINSAETZE = [
  { tag: 0, von: "06:00", bis: "16:00", net: 540 },   // 9,00 h — VMA
  { tag: 1, von: "06:00", bis: "16:00", net: 540 },   // 9,00 h — VMA
  { tag: 2, von: "07:00", bis: "15:00", net: 450 },   // 7,50 h — pas de VMA
].map((x) => ({
  id: `e-${x.tag}`, name: NAME, monday: MONTAG, tag: x.tag, funktion: "225 ARB W",
  von: x.von, bis: x.bis, net: x.net, baustelle: BAUSTELLE,
  wirk: statusWirkung(""), uhrzeit: `${x.von}-${x.bis}`, date: tagDatum(x.tag),
}));

const MONAT = "2026-09";
const STUNDEN = (540 + 540 + 450) / 60;            // 25,5 h
const BRUTTO = geldLinie(STUNDEN * 20);            // 510,00 €
const monatMit = (sd) => berechneLohnMonat({ einsaetze: EINSAETZE, sd, konfig: KONFIG, monat: MONAT });
const nwMit = (sd, vmaAusLohn = null) => nachweisMonat({ monat: MONAT, name: NAME, sd,
  einsaetze: EINSAETZE, vmaAusLohn });

// ------------------------------------------------------------
describe("LNS-005 ④ · UNE arithmétique du jour éligible, pas deux", () => {
  it("la règle vit dans lib/lohn.js et les DEUX surfaces la demandent", () => {
    const r = vmaRegelAm(sdMit({ modus: "auszahlung" }), MONAT);
    expect(vmaTagesSatz(540, r), "9 h nettes ≥ 8 h").toBe(14);
    expect(vmaTagesSatz(450, r), "7,5 h nettes : rien").toBe(0);
    expect(vmaTagesSatz(480, r), "exactement 8 h : dû").toBe(14);
    // Le Stundenzettel pose la MÊME question, ligne par ligne.
    const nw = nwMit(sdMit({ modus: "auszahlung" }));
    expect(nw.zeilen.map((z) => z.vma)).toEqual([14, 14, 0]);
  });

  it("la ligne du mois s'arrondit UNE fois (n°230), jamais par jour", () => {
    expect(vmaMonatLinie(2, { satz: 14, lohnart: VMA_LOHNART }))
      .toEqual({ tage: 2, satz: 14, lohnart: VMA_LOHNART, betrag: 28 });
    // Un taux à décimales ne fabrique pas deux arrondis : 3 × 13,335 = 40,005
    // → 40,01 €, et non 3 × 13,34 = 40,02 €.
    expect(vmaMonatLinie(3, { satz: 13.335 }).betrag).toBe(40.01);
  });
});

// ------------------------------------------------------------
describe("LNS-005 ① · le DÉFAUT de la maison est « hinweis » — aucun euro ne bouge", () => {
  const sd = sdMit(null);   // rien de réglé : le défaut s'applique
  const res = mitAbzuegen(monatMit(sd), new Map());
  const A = res.rows[0];
  const nw = nwMit(sd);

  it("le régime par défaut est « hinweis », 14,00 €, seuil 8 h", () => {
    expect(VMA_DEF.modus).toBe("hinweis");
    expect(vmaRegelAm(sd, MONAT)).toMatchObject({ modus: "hinweis", satz: 14, schwelle: 8 });
  });

  it("la PAIE est celle d'avant : pas de ligne, pas d'euro, pas de colonne", () => {
    expect(A.vma).toBe(0);
    expect(A.vmaTage).toBe(0);
    expect(A.brutto).toBe(BRUTTO);
    expect(A.auszahlung, "Brutto − Abzüge, comme avant").toBe(BRUTTO);
    expect(datevZeilen(res, sd).some((z) => /VMA|Verpflegung/i.test(z.bezeichnung))).toBe(false);
    expect(csvMonat(res, sd)).not.toMatch(/VMA/i);
    // L'en-tête du CSV reste intact — les cinq colonnes du n°231 sont les
    // dernières, et aucune colonne neuve ne s'est glissée devant elles.
    expect(csvMonat(res, sd).split(/\r?\n/)[0])
      .toContain("Brutto;Abzuege;Auszahlung;Rundung;MonatStatus");
  });

  it("le NACHWEIS imprime toujours la ligne — et son total ne la compte PLUS", () => {
    expect(nw.lohnkosten.vma, "2 jours × 14,00 €").toBe(28);
    expect(nw.lohnkosten.vmaTage).toBe(2);
    expect(nw.lohnkosten.vmaHinweis, "information, pas versement").toBe(true);
    expect(nw.lohnkosten.vmaAusgezahlt).toBe(0);
    expect(nw.lohnkosten.gesamt, "Gesamt = Std. + Zulagen, rien de plus")
      .toBe(nw.lohnkosten.stdUndZulagen);
    // C'EST LE BEFUND, FERMÉ : le document ne dit plus un montant que la fiche
    // de paie ne verse pas.
    expect(nw.lohnkosten.gesamt).toBe(A.brutto);
  });
});

// ------------------------------------------------------------
describe("LNS-005 ② · « auszahlung » — la ligne de Lohnart traverse toutes les portes", () => {
  const sd = sdMit({ modus: "auszahlung" });
  const res = mitAbzuegen(monatMit(sd), new Map([[NAME, 60]]));   // 60,00 € de retenue
  const A = res.rows[0];
  const nw = nwMit(sd, A.vma);

  it("une LOHNART de la maison — 1005, prise dans la table, jamais inventée", () => {
    expect(VMA_LOHNART, "le premier numéro libre du bloc 1000").toBe(1005);
    expect(A.vmaLohnart).toBe(VMA_LOHNART);
    // Et elle reste SAISISSABLE, comme celle d'une règle de Zuschlag.
    expect(vmaRegelAm(sdMit({ modus: "auszahlung", lohnart: 1099 }), MONAT).lohnart).toBe(1099);
  });

  it("la ligne du mois : 2 jours × 14,00 € = 28,00 €, steuerfrei et sans AZK", () => {
    expect(A.vmaTage).toBe(2);
    expect(A.vma).toBe(28);
    expect(A.brutto, "le VMA ne monte PAS le brut imposable").toBe(BRUTTO);
    expect(A.zuschlagSum, "aucun Zuschlag ne se pose dessus").toBe(0);
    // Sans AZK : le compte-temps ne connaît que des HEURES, et le VMA se
    // compte en JOURS — le Nachweis le prouve, son AZK est identique.
    expect(nwMit(sd).azk).toEqual(nwMit(sdMit(null)).azk);
  });

  it("l'AUSZAHLUNG le porte : Brutto + VMA − Abzüge", () => {
    expect(A.abzuege).toBe(60);
    expect(A.auszahlung).toBe(geldLinie(BRUTTO + 28 - 60));
    expect(A.auszahlung).toBe(478);
    // …et le mois SANS le régime versait 450,00 € : +28,00 € exactement.
    const ohne = mitAbzuegen(monatMit(sdMit(null)), new Map([[NAME, 60]])).rows[0];
    expect(geldLinie(A.auszahlung - ohne.auszahlung)).toBe(28);
  });

  it("DATEV : une ligne, son numéro, ses jours — et pas d'heures inventées", () => {
    const z = datevZeilen(res, sd).find((x) => x.lohnart === VMA_LOHNART);
    expect(z).toBeTruthy();
    expect(z.bezeichnung).toBe("Verpflegungsmehraufwand (VMA)");
    expect(z.betrag).toBe(28);
    expect(z.stunden, "le VMA se compte en jours, pas en heures").toBe(0);
    expect(z.tage).toBe(2);
    // La somme du fichier EST l'euro versé (Q49) : Grundlohn + VMA − Abzüge.
    const somme = geldLinie(datevZeilen(res, sd).reduce((s, x) => s + x.betrag, 0));
    expect(somme).toBe(A.auszahlung);
  });

  it("CSV : deux colonnes, et seulement parce qu'il y a du VMA à dire", () => {
    const csv = csvMonat(res, sd);
    const kopf = csv.trim().split(/\r?\n/)[0].split(";");
    expect(kopf).toContain("VMATage");
    expect(kopf).toContain("VMA");
    // Les cinq colonnes du n°231 restent les DERNIÈRES (banc n231) : les deux
    // colonnes neuves se glissent AVANT elles, jamais à la place.
    expect(kopf.slice(-5)).toEqual(VERMERK_SPALTEN.split(";"));
    expect(kopf[kopf.length - 6]).toBe("VMA");
    const i = kopf.indexOf("VMA");
    expect(csv.trim().split(/\r?\n/)[1].split(";")[i]).toBe("28,00");
    // La ligne « Summe » dit la même chose.
    expect(csv.trim().split(/\r?\n/)[2].split(";")[i]).toBe("28,00");
  });

  it("freigabeSumme (décision 27) : la même arithmétique que le mois", () => {
    const s = freigabeSumme(res.rows, res);
    expect(s.vma).toBe(28);
    expect(s.vmaTage).toBe(2);
    expect(s.auszahlung).toBe(A.auszahlung);
    // Et le tri de la décision 1 ne perd pas la ligne quand il ne filtre rien.
    expect(freigabeAuswahl(res, null).summe.auszahlung).toBe(res.summe.auszahlung);
    // Un homme resté DEHORS retire son VMA du total, comme son Brutto — et le
    // total ne prétend pas verser quoi que ce soit (`auszahlung` se tait, la
    // règle d'avant : « il ne l'invente pas à 0,00 € »).
    const leer = freigabeAuswahl(res, () => false);
    expect(leer.summe.vma).toBe(0);
    expect(leer.summe.brutto).toBe(0);
    expect(leer.summe.auszahlung).toBeNull();
  });

  it("STATISTIK : le chantier porte la ligne, arrondie par (mois, Lohnart)", () => {
    const teile = {};
    for (const e of EINSAETZE) {
      const r = vmaRegelAm(sd, e.date);
      teile[e.id] = { grund: (e.net / 60) * 20, zu: [],
        vma: vmaTagesSatz(e.net, r), vmaLohnart: r.lohnart };
    }
    const bs = baustellenBasis({ einsaetze: EINSAETZE, lohnBy: {}, fuelBy: {}, erloes: {},
      lohnTeile: teile, periode: "jahr", ankerIso: new Date(2026, 8, 15) });
    const row = bs.get(BAUSTELLE);
    expect(row._lohnLinien.get(`2026-09|${VMA_LOHNART}`), "deux jours à 14,00 €").toBe(28);
    expect(row.lohnCt, "Grundlohn 510,00 € + VMA 28,00 €").toBe(ct(BRUTTO) + ct(28));
    // Sans le régime, la Rentabilität ne bouge pas d'un centime.
    const ohne = {};
    for (const e of EINSAETZE) ohne[e.id] = { grund: (e.net / 60) * 20, zu: [], vma: 0 };
    expect(baustellenBasis({ einsaetze: EINSAETZE, lohnBy: {}, fuelBy: {}, erloes: {},
      lohnTeile: ohne, periode: "jahr", ankerIso: new Date(2026, 8, 15) })
      .get(BAUSTELLE).lohnCt).toBe(ct(BRUTTO));
  });

  it("NACHWEIS : la ligne est LUE de la paie, et le Gesamt EST la paie", () => {
    expect(nw.lohnkosten.vmaAusLohn, "recopiée, jamais recalculée").toBe(true);
    expect(nw.lohnkosten.vma).toBe(A.vma);
    expect(nw.lohnkosten.vmaHinweis).toBe(false);
    expect(nw.lohnkosten.gesamt).toBe(geldLinie(A.brutto + A.vma));
    // Le critère ① du §20 (« Lohn → Nachweis : identique ») tenu dans les DEUX
    // régimes : ici AVEC le VMA, plus haut SANS lui.
    expect(nw.lohnkosten.stdUndZulagen).toBe(A.brutto);
  });
});

// ------------------------------------------------------------
describe("LNS-005 ③ · « gültig ab » — la Schicht d'avant la date garde son régime", () => {
  // Le régime passe à « auszahlung » au 09.09.2026 : les journées du 07 et du
  // 08 restent sous l'ancien (« hinweis »), celle du 09 non — mais elle ne
  // fait que 7,5 h, donc elle n'ouvre aucun VMA. Résultat attendu : la paie
  // ne verse RIEN, exactement comme si la case n'avait pas été cochée.
  const sd = sdMit({ modus: "auszahlung", gueltigAb: "2026-09-09" });

  it("le régime se juge à la DATE de la Schicht, jamais au jour de la lecture", () => {
    expect(vmaRegelAm(sd, new Date(Date.UTC(2026, 8, 7))).modus).toBe("hinweis");
    expect(vmaRegelAm(sd, new Date(Date.UTC(2026, 8, 8))).modus).toBe("hinweis");
    expect(vmaRegelAm(sd, new Date(Date.UTC(2026, 8, 9))).modus).toBe("auszahlung");
  });

  it("les deux jours de VMA sont ANTÉRIEURS : la paie ne verse rien", () => {
    const A = mitAbzuegen(monatMit(sd), new Map()).rows[0];
    expect(A.vma).toBe(0);
    expect(A.auszahlung).toBe(BRUTTO);
    // …et le Nachweis les imprime toujours, sans les compter.
    const nw = nwMit(sd, A.vma);
    expect(nw.lohnkosten.vma).toBe(28);
    expect(nw.lohnkosten.gesamt).toBe(nw.lohnkosten.stdUndZulagen);
  });

  it("un mois CLOS garde son régime : la même date d'effet ne le rouvre pas", () => {
    // Le mois d'AOÛT n'a rien à voir avec la date d'effet de septembre :
    // quoi qu'on coche aujourd'hui, il reste ce qu'il était.
    const aout = EINSAETZE.map((e, i) => ({ ...e,
      monday: new Date("2026-08-03T00:00:00.000Z").toISOString(),
      date: new Date(Date.UTC(2026, 7, 3 + i)), id: `a-${i}` }));
    const avant = berechneLohnMonat({ einsaetze: aout, sd: sdMit(null), konfig: KONFIG, monat: "2026-08" }).rows[0];
    const apres = berechneLohnMonat({ einsaetze: aout, sd, konfig: KONFIG, monat: "2026-08" }).rows[0];
    expect(apres.brutto).toBe(avant.brutto);
    expect(apres.vma, "pas un euro de plus sur un mois déjà payé").toBe(0);
  });

  it("une date ILLISIBLE ne met rien en vigueur — on ne devine pas l'argent", () => {
    const flou = sdMit({ modus: "auszahlung", gueltigAb: "2026-09" });   // un mois, pas un jour
    // `gueltigAbVon` n'accepte que « YYYY-MM-DD » : ici, « depuis toujours ».
    expect(vmaRegelAm(flou, new Date(Date.UTC(2026, 8, 7))).gueltigAb).toBe("");
    expect(vmaRegelAm(flou, new Date(Date.UTC(2026, 8, 7))).modus).toBe("auszahlung");
  });
});
