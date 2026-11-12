// ============================================================
//  DÉFAUT n°282 — LE RÉGIME « ÜZ AUSBEZAHLT » PAYAIT L'HEURE
//  SUPPLÉMENTAIRE ET LA FAISAIT DISPARAÎTRE DU COMPTE.
//
//  DÉCISION DE LE PROPRIÉTAIRE, 19.08.2026 (Wortlaut 154), verbatim :
//      « les heures supplementaire vont au compteur »
//      « et sont considerer le moi d apres »
//
//  LA RÈGLE ENTIÈRE, EN TROIS TEMPS :
//    ① toute heure au-delà du contrat va au COMPTE (Aufbau) — TOUJOURS ;
//    ② elle ne se paie JAMAIS en plus le mois où elle est faite ;
//    ③ elle est prise en compte le MOIS SUIVANT, par le report du compteur.
//
//  Le régime « Zuschlag » du Wortlaut 46 — heures PAYÉES majorées, gardées
//  hors du compte — n'existe plus, et il n'y a plus rien à régler par
//  Mitarbeiter sur ce point. Le défaut n°229 (17.08), qui avait porté cette
//  majoration jusqu'aux portes d'export, est RÉTRACTÉ, pas corrigé : son
//  banc encodait un régime que son auteur a supprimé. Même geste que les
//  bancs n°223/n°225/n°227 retournés par le n°272.
//
//  MESURÉ EN PRODUCTION LE 20.08.2026 (build index-BiQaXqKH.js, profil
//  Geschäftsführung), AVANT toute ligne de code :
//    · 69 Mitarbeiter lus au `select` des Stundenlöhne PAR `input.value` :
//      ZÉRO réglé sur « zuschlag ». Aucune paie réelle ne change.
//    · le régime était pourtant VIVANT. Sur T4-MA-STORNO (Teilzeit 80 h
//      ramené à 2 h, 4 h faites le 20.08, Grundlohn 15,00 €/h), au même
//      Stundenzettel et au même Lohn-Monat :
//        régime « azk »      → AZK Aufbau +2 · NEU 2 · ÜZ « — »
//                              · Lohnkosten-Gesamt 88,00 € · Brutto 88,00 €
//        régime « zuschlag » → « UEZ – 25 % · 2 h · 7,50 € »
//                              · Lohnkosten-Gesamt 95,50 € · Brutto 95,50 €
//                              · AZK Ist plafonné 4 → 2, Aufbau « — »,
//                                « Noch keine AZK-Bewegung »
//      Les deux heures étaient payées ET effacées du compte : exactement
//      ce que la décision interdit.
//
//  FAMILLE (ii) — une valeur que personne ne doit plus lire : le réglage
//  `ma.ueberzeit` survivra dans de vieilles fiches ; aucune porte ne doit
//  plus pouvoir le rouvrir.
//  Invariants : MONEY (l'euro n'est ni inventé ni versé deux fois) ·
//  TIME (chaque heure réelle a UNE destination) · SINGLE_SOURCE (l'excédent
//  a une seule autorité, `lib/vertrag.js#azkMonat`).
//
//  LES ATTENDUS SE DÉDUISENT DU WORTLAUT ET DES RÉGLAGES, jamais de
//  l'implémentation. Sonde : contrat Teilzeit 80 h ramené à 10 h/mois
//  (Bloc 12 : tous les volumes restent réglables), deux journées ouvrables
//  de 7,5 h nettes en août 2026 = 15 h, Grundlohn 15,00 €/h.
//      excédent = 15 h − 10 h ................................ =  5 h
//      ① au compte : Aufbau 5 h, Ist 15 h (JAMAIS plafonné à 10)
//      ② au Brutto : 0,00 € d'ÜZ — l'ancien régime aurait versé
//         5 × 15,00 € × 25 % ................................. = 18,75 €
//      ③ le mois suivant : Vormonat = 5 h, sans une saisie humaine
// ============================================================
import { describe, it, expect } from "vitest";
import { statusWirkung, normSd } from "../../../lib/lohn.js";
import * as vertragModul from "../../../lib/vertrag.js";
import * as lohnModul from "../../../lib/lohn.js";
import { azkMonat } from "../../../lib/vertrag.js";
import { nachweisMonat, azkVormonatAuto, azkJournalFuer } from "../nachweis.js";
import { berechneLohnMonat, datevZeilen, maVerlauf } from "../logic.js";

const MONDAY_KW32 = new Date(2026, 7, 3);           // lundi 03.08.2026
const tagEinsatz = (id, tag, iso) => ({
  id, name: "P-N282-UEZ", date: new Date(iso + "T00:00:00"),
  monday: MONDAY_KW32, tag, funktion: "100 SI",
  von: "07:00", bis: "15:00", net: 450, uhrzeit: "07:00-15:00",
  baustelle: "P-N282-BAU", wirk: statusWirkung(""),
});
const EINSAETZE = [
  tagEinsatz("n282-e1", 0, "2026-08-03"),           // lundi
  tagEinsatz("n282-e2", 1, "2026-08-04"),           // mardi
];

// La fiche porte ENCORE l'ancien réglage : c'est tout l'intérêt du banc.
const SD = normSd({
  mitarbeiter: [{ id: "u282", name: "P-N282-UEZ", vertrag: "teilzeit_80", ueberzeit: "zuschlag" }],
  loehne: { u282: { std: 15 } },
  vertragStunden: { teilzeit_80: 10 },
});

const SOLL = 10;
const IST = 15;
const EXCEDENT = 5;
const UEZ_DE_L_ANCIEN_REGIME = 18.75;   // 5 × 15,00 € × 25 % — plus jamais versé

// ============================================================
//  UNIT — la règle par la surface exportée des modules qui la portent
// ============================================================
describe("n282 UNIT — il n'y a plus qu'un régime, et il ne se règle plus", () => {
  it("① le réglage par Mitarbeiter a DISPARU des modules, dans les deux fichiers", () => {
    expect(vertragModul.UEBERZEIT_REGELN, "le catalogue des régimes").toBeUndefined();
    expect(vertragModul.ueberzeitRegel, "la lecture du réglage").toBeUndefined();
    expect(vertragModul.ueberzeitRegelLabel, "son libellé d'écran").toBeUndefined();
    expect(lohnModul.ueberzeitZuschlagFuer, "le calcul de la majoration").toBeUndefined();
  });

  it("② azkMonat verse l'excédent au compte sans consulter personne", () => {
    // La fonction ne reçoit AUCUN Mitarbeiter : elle ne peut donc plus
    // dépendre d'un réglage, et c'est ce qui rend la règle indéformable.
    expect(azkMonat({ soll: SOLL, ist: IST, vormonat: 0 }))
      .toEqual({ soll: 10, ist: 15, vormonat: 0, aufbau: EXCEDENT, abbau: 0, neu: 5, unterdeckung: false });
  });

  it("③ le Stundenzettel : Ist non plafonné, Aufbau versé, ligne ÜZ à zéro", () => {
    const n = nachweisMonat({ monat: "2026-08", name: "P-N282-UEZ", sd: SD, einsaetze: EINSAETZE, azkVormonat: 0 });
    expect(n.lohnkosten.grundlohn.stunden, "les 15 h réelles").toBe(IST);
    expect(n.azk.soll).toBe(SOLL);
    expect(n.azk.ist, "① l'ancien régime plafonnait ici à 10").toBe(IST);
    expect(n.azk.aufbau, "② les 5 h vont au compte").toBe(EXCEDENT);
    expect(n.azk.neu).toBe(EXCEDENT);
    expect(n.lohnkosten.zuschlaege.uez.stunden, "③ plus une heure majorée").toBe(0);
    expect(n.lohnkosten.zuschlaege.uez.summe, "④ plus un euro d'ÜZ").toBe(0);
    // ⑤ l'euro du mois EST le Grundlohn + les Zulagen de fonction, rien de plus
    expect(n.lohnkosten.gesamt).toBe(n.lohnkosten.stdUndZulagen);
    expect(n.lohnkosten.gesamt, "aucun des 18,75 € de l'ancien régime")
      .toBeLessThan(n.lohnkosten.grundlohn.summe + UEZ_DE_L_ANCIEN_REGIME + n.lohnkosten.stdUndZulagen);
  });

  it("④ sous le contrat, l'Abbau reste l'Abbau — la rétractation n'a rien cassé", () => {
    const n = nachweisMonat({ monat: "2026-08", name: "P-N282-UEZ", sd: SD,
      einsaetze: [EINSAETZE[0]], azkVormonat: 20 });   // 7,5 h sur 10 h
    expect(n.azk.abbau).toBe(2.5);
    expect(n.azk.neu).toBe(17.5);
    expect(n.lohnkosten.zuschlaege.uez.summe).toBe(0);
  });
});

// ============================================================
//  KETTE — les vrais modules voisins, dans les DEUX sens
// ============================================================
describe("n282 KETTE — amont : la porte de paie ne verse plus d'ÜZ", () => {
  it("berechneLohnMonat (module lohn/logic) ne pose aucune ligne « Überzeit (ÜZ) »", () => {
    const res = berechneLohnMonat({ einsaetze: EINSAETZE, sd: SD, monat: "2026-08" });
    const A = res.rows.find((r) => r.name === "P-N282-UEZ");
    expect(A, "le Mitarbeiter a bien sa ligne de paie").toBeTruthy();
    expect(Object.keys(A.zuschlaege), "① aucune Lohnart d'Überzeit").not.toContain("Überzeit (ÜZ)");
    expect(A.uez, "② et plus d'objet ÜZ à traîner").toBeUndefined();
    expect(A.brutto, "③ le Brutto = le Grundlohn du mois, sans majoration").toBe(A.grund);
    expect(A.zuschlagSum).toBe(0);
  });

  it("le Mitarbeiter-Verlauf du mois dit le MÊME Brutto que la porte de paie", () => {
    const res = berechneLohnMonat({ einsaetze: EINSAETZE, sd: SD, monat: "2026-08" });
    const A = res.rows.find((r) => r.name === "P-N282-UEZ");
    const v = maVerlauf({ einsaetze: EINSAETZE, sd: SD, name: "P-N282-UEZ", periode: "monat" });
    const g = v.rows.find((r) => r.key === "2026-08");
    expect(g, "le mois existe au Verlauf").toBeTruthy();
    expect(g.zuschlaege["Überzeit (ÜZ)"], "① pas d'ÜZ ici non plus").toBeUndefined();
    expect(g.brutto, "② les deux écrans, le même euro (n°225)").toBe(A.brutto);
  });
});

describe("n282 KETTE — aval : ce que les consommateurs reçoivent", () => {
  it("le fichier du Steuerberater ne porte aucune Lohnart d'Überzeit", () => {
    const res = berechneLohnMonat({ einsaetze: EINSAETZE, sd: SD, monat: "2026-08" });
    const zeilen = datevZeilen(res, SD);
    expect(zeilen.length, "le mois sort bien par cette porte").toBeGreaterThan(0);
    expect(zeilen.map((z) => z.bezeichnung)).not.toContain("Überzeit (ÜZ)");
    const total = zeilen.reduce((s, z) => s + z.betrag, 0);
    const A = res.rows.find((r) => r.name === "P-N282-UEZ");
    expect(Math.round(total * 100) / 100, "l'euro déclaré = l'euro versé (MONEY)").toBe(A.brutto);
  });

  it("③ LE MOIS SUIVANT : le NEU devient le Vormonat, sans une saisie humaine", () => {
    // le propriétaire : « et sont considerer le moi d apres ». C'est le report du
    // compteur qui l'exécute — la chaîne remonte les mois toute seule.
    const vormonatSeptembre = azkVormonatAuto({
      monat: "2026-09", name: "P-N282-UEZ", sd: SD, einsaetze: EINSAETZE,
      maId: "u282", merk: {},               // AUCUNE mémoire manuelle
    });
    expect(vormonatSeptembre, "les 5 h d'août ouvrent septembre").toBe(EXCEDENT);

    // …et le mois suivant les REPREND quand il est sous le contrat :
    // c'est là que l'heure supplémentaire « compte ».
    const septembre = nachweisMonat({ monat: "2026-09", name: "P-N282-UEZ", sd: SD,
      einsaetze: EINSAETZE, azkVormonat: vormonatSeptembre });
    expect(septembre.azk.vormonat).toBe(EXCEDENT);
  });

  it("le journal AZK raconte le mouvement — et il le raconte en Aufbau", () => {
    const j = azkJournalFuer({ name: "P-N282-UEZ", sd: SD, einsaetze: EINSAETZE,
      maId: "u282", bisMonat: "2026-08", merk: {} });
    const aout = j.find((l) => l.monat === "2026-08");
    expect(aout, "le mois a bien un mouvement").toBeTruthy();
    expect(aout.art, "① Aufbau — pas un silence, pas un paiement").toBe("aufbau");
    expect(aout.stunden).toBe(EXCEDENT);
    expect(aout.danach, "② et le solde après le porte").toBe(EXCEDENT);
  });
});
