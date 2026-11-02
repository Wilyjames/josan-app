// ============================================================
//  22.08 · DÉFAUT n°327 — LA MAISON HABITÉE ÉTAIT DÉCLARÉE VIDE EN ARGENT.
//
//  MESURÉ À L'ÉCRAN AVANT D'ÉCRIRE UNE LIGNE DE CODE (production,
//  josan-cockpit.de, chunk `index-Bc7UpOiu.js`, profil 🏠 Unterkunft,
//  22.08.2026), onglet 📊 Übersicht — la MÊME rangée de KPI :
//
//      KAPAZITÄT GESAMT               « 1/16 · 15 frei
//                                       6.25 % genutzt · 93.75 % leer (heute) »
//      MIETE GESAMT / MONAT           « 2300,00 € »
//      LEERSTAND (BEZAHLT, UNBEWOHNT) « 2300,00 € »   ← 100 % de la location
//
//  …et douze lignes plus bas, dans le panneau « KOSTET FÜR NICHTS », sur la
//  maison qui porte justement la tête comptée par le premier KPI :
//
//      UNTERBELEGT · P-TEST51-TEILBELEGT: 1/4 belegt — 1000,00 € je Kopf
//                    · 750,00 €/Monat für 3 leere Plätze
//
//  Un homme dort dans une maison à 1000,00 €/Monat ; le panneau chiffre sa
//  vacance à 750,00 €, le KPI la chiffre à 1000,00 €. Deux chiffres d'argent
//  pour la MÊME vacance, sur le MÊME écran — précisément ce que le
//  commentaire du KPI (UnterkunftUebersicht l. 99-103) déclarait interdit.
//
//  POURQUOI. L'AUDIT G05 a tranché qui répond à « combien de têtes dorment
//  ici » : les Zuordnungen quand il y en a, les Belegungen legacy sinon —
//  `koepfeAm` (logic l. 48-60) et `kapazitaetsBilanz` (l. 584) portent ce
//  repli. Le modèle §13 des EUROS ne l'a jamais reçu : `aufteilungJeBaustelle`
//  ne regardait que les Zuordnungen et rendait `leerstand.anteil = 1` dès
//  qu'aucune ne couvrait le mois. Le parc mesuré n'a QU'UNE Zuordnung, et
//  elle est `beendet:true` sur une autre maison : le modèle euros voyait donc
//  un parc entièrement vide.
//
//  FAMILLE (ii) — UNE VALEUR QUE PERSONNE NE LIT : les Belegungen sont lues
//  par l'autorité des têtes et ignorées par celle des euros.
//
//  BALAYAGE DE LA FAMILLE, même commit : tous les lecteurs d'occupation du
//  module passent par le repli — `koepfeAm`, `belegungAm`, `kapazitaetsBilanz`,
//  `auslastungsScore` (via la Bilanz), `verschwendung`, `unterkunftImpakt`,
//  `unterkunftZusammenlegung` (via le score). `aufteilungJeBaustelle` était le
//  SEUL à ne pas l'avoir. `kuendigungsEmpfehlung` reste volontairement
//  Zuordnung-seule : elle raisonne sur la FIN d'un besoin planifié, qu'une
//  Belegung legacy ne porte pas — rendre `null` y est honnête, pas défectueux.
//
//  ATTENDUS : dérivés de la règle NUITS-PLACES que le module s'est lui-même
//  donnée (§13 + AUDIT G05 : Σ(têtes × nuits) ÷ (capacité × nuits du mois))
//  et des valeurs relevées à l'écran (1/4 belegt, 1000,00 €/Monat,
//  750,00 €/Monat de places vides) — jamais recopiés de l'implémentation.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { aufteilungJeBaustelle, verschwendung, koepfeAm, kapazitaetsBilanz,
  naechteImMonat } from "../logic.js";
// KETTE amont — le VRAI dépôt du module (seul le stockage est en mémoire) :
// la maison et son occupant sont écrits par le geste réel, puis relus.
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { unterkunftRepository } from "../repository.js";
// KETTE aval — le VRAI module voisin qui compte l'argent de l'entreprise.
import { kostenAusUnterkunft } from "../../statistik/sammler.js";

const HEUTE = "2026-08-22";
const MONAT = "2026-08";
const NAECHTE_AUGUST = 31;

// Le parc tel que l'écran l'a montré, maison par maison.
const TEILBELEGT = { id: "u51", name: "P-TEST51-TEILBELEGT", plaetze: 4,
  kostenMonat: 1000, status: "Aktiv", baustelle: "T12-D-APRES",
  vertragsBeginn: "2026-08-01", vertragsEnde: "2026-12-31",
  belegungen: [{ id: "b1", maId: "t14b", name: "T14-MA-B",
    von: "2026-08-01", bis: "2026-12-31" }] };

// Sa voisine : personne, jamais — le témoin qui doit rester 100 % vide.
const FRIST_NAH = { id: "u52", name: "P-TEST51-FRIST-NAH", plaetze: 2,
  kostenMonat: 500, status: "Aktiv", baustelle: "T12-B",
  vertragsBeginn: "2026-06-01", vertragsEnde: "2026-09-15", belegungen: [] };

// Et celle d'UNE SEULE NUIT dans le mois — le cas qui distingue « habitée »
// de « habitée tout le mois ». Écran : 0/4 BELEGT aujourd'hui, mais la nuit
// du 19.08 a bien été payée pour quelqu'un.
const UNE_NUIT = { id: "u53", name: "P-TEST51-LEER-OHNE-BAUSTELLE", plaetze: 4,
  kostenMonat: 800, status: "Aktiv", baustelle: "",
  vertragsBeginn: "2026-08-01", vertragsEnde: "2026-12-31",
  belegungen: [{ id: "b2", maId: "t14b", name: " T14-MA-B",
    von: "2026-08-19", bis: "2026-08-19" }] };

/** LE SOLL, écrit d'après la règle du module (§13 + AUDIT G05) et non
 *  d'après son code : la part payée pour personne = loyer × (1 − nuits-places
 *  occupées ÷ (capacité × nuits du mois)). */
const sollLeerstand = (kostenMonat, naechtePlaetze, plaetze) => {
  const quote = Math.min(1, naechtePlaetze / (plaetze * NAECHTE_AUGUST));
  return Math.round((kostenMonat - kostenMonat * quote) * 100) / 100;
};

/** L'ANCIENNE RÈGLE, écrite d'après la spec d'avant : sans Zuordnung couvrant
 *  le mois, la maison est vide À 100 %. Sert de rouge-avant. */
const alteRegel = (u, zuordnungen, monat) => {
  const aktive = (zuordnungen || []).filter((z) => z.unterkunftId === u.id && !z.beendet
    && naechteImMonat(z.von, z.bis, monat) > 0);
  return aktive.length ? null : { anteil: 1, betrag: u.kostenMonat };
};

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

// ════════════════════════════════════════════════════════════
//  ÉTAGE 1 — UNIT : la règle par la surface exportée du module.
// ════════════════════════════════════════════════════════════
describe("n°327 · UNIT — la vacance en euros suit enfin l'autorité des têtes", () => {
  it("① LE DÉFAUT, au banc : l'ancienne règle dit 100 % vide sur un lit occupé", () => {
    // ce que l'écran comptait comme têtes, au même instant
    expect(koepfeAm(TEILBELEGT, HEUTE, []), "« 1/4 belegt »").toBe(1);
    expect(kapazitaetsBilanz(TEILBELEGT, [], HEUTE).tatsaechlich,
      "la Bilanz, autorité du KPI Kapazität, compte la même tête").toBe(1);
    // ce que l'ancienne règle des euros répondait sur la même maison
    const avant = alteRegel(TEILBELEGT, [], MONAT);
    expect(avant.anteil, "100 % « bezahlt, unbewohnt »").toBe(1);
    expect(avant.betrag, "les 1000,00 € entiers déclarés payés pour personne").toBe(1000);
  });

  it("② le module chiffrait DÉJÀ la bonne vacance, douze lignes plus bas", () => {
    const ligne = verschwendung([TEILBELEGT], { datum: HEUTE })
      .find((f) => f.typ === "unterbelegt");
    expect(ligne, "« UNTERBELEGT · P-TEST51-TEILBELEGT »").toBeTruthy();
    expect(ligne.leerKostenMonat, "« 750,00 €/Monat für 3 leere Plätze »").toBe(750);
    expect(ligne.leerePlaetze, "trois places vides sur quatre").toBe(3);
  });

  it("③ LE CORRECTIF : la maison habitée n'est plus vide qu'aux trois quarts", () => {
    const r = aufteilungJeBaustelle({ unterkunft: TEILBELEGT, zuordnungen: [], monat: MONAT,
      kosten: 1000 });
    expect(r.naechtePlaetze, "une tête × 31 nuits d'août").toBe(31);
    expect(r.leerstand.betrag, "1000 × (1 − 31/124) = 750,00 €")
      .toBe(sollLeerstand(1000, 31, 4));
    expect(r.leerstand.betrag).toBe(750);
    expect(r.leerstand.anteil, "trois quarts du mois payés pour personne").toBe(0.75);
    expect(r.teile, "aucune Baustelle nommée par une Belegung : rien n'est réparti")
      .toHaveLength(0);
  });

  it("④ SINGLE_SOURCE : le KPI et le panneau disent le MÊME euro", () => {
    const panneau = verschwendung([TEILBELEGT], { datum: HEUTE })
      .find((f) => f.typ === "unterbelegt");
    const kpi = aufteilungJeBaustelle({ unterkunft: TEILBELEGT, zuordnungen: [],
      monat: MONAT, kosten: 1000 });
    expect(kpi.leerstand.betrag, "750,00 € des deux côtés de l'écran")
      .toBe(panneau.leerKostenMonat);
  });

  it("⑤ TÉMOIN NÉGATIF : la maison où personne n'a jamais dormi reste 100 % vide", () => {
    const r = aufteilungJeBaustelle({ unterkunft: FRIST_NAH, zuordnungen: [], monat: MONAT,
      kosten: 500 });
    expect(r.naechtePlaetze).toBe(0);
    expect(r.leerstand.anteil).toBe(1);
    expect(r.leerstand.betrag, "les 500,00 € entiers, comme avant").toBe(500);
  });

  it("⑥ UNE SEULE NUIT n'achète qu'une seule nuit — le temps compte", () => {
    const r = aufteilungJeBaustelle({ unterkunft: UNE_NUIT, zuordnungen: [], monat: MONAT,
      kosten: 800 });
    expect(r.naechtePlaetze, "une tête, une nuit").toBe(1);
    expect(r.leerstand.betrag, "800 × (1 − 1/124) = 793,55 €")
      .toBe(sollLeerstand(800, 1, 4));
    expect(r.leerstand.betrag).toBe(793.55);
    // et l'écran d'aujourd'hui a raison de dire « 0/4 BELEGT » : le 22.08,
    // plus personne. Le mois et le jour sont deux questions différentes.
    expect(koepfeAm(UNE_NUIT, HEUTE, []), "au 22.08, la maison est vide").toBe(0);
  });

  it("⑦ sans capacité connue, on n'invente aucune vacance", () => {
    const sansPlaetze = { ...TEILBELEGT, id: "u54", plaetze: 0 };
    const r = aufteilungJeBaustelle({ unterkunft: sansPlaetze, zuordnungen: [], monat: MONAT,
      kosten: 1000 });
    expect(r.leerstand.betrag, "quote = 1 comme dans la branche Zuordnung").toBe(0);
    // et la maison SANS occupant ni capacité garde la réponse d'avant
    const vide = { ...sansPlaetze, belegungen: [] };
    const rv = aufteilungJeBaustelle({ unterkunft: vide, zuordnungen: [], monat: MONAT,
      kosten: 1000 });
    expect(rv.leerstand.betrag, "personne nulle part : vacance totale").toBe(1000);
    expect(rv.leerstand.anteil).toBe(1);
  });

  it("⑧ LE MODÈLE MODERNE NE BOUGE PAS D'UN CENTIME", () => {
    // Une Zuordnung couvre le mois : elle prime, la Belegung n'est pas lue.
    const ZZ = [{ id: "z1", unterkunftId: "u51", baustelle: "T12-D-APRES",
      von: "2026-08-01", bis: "2026-08-31", geplant: 0, tatsaechlich: 2, beendet: false }];
    const r = aufteilungJeBaustelle({ unterkunft: TEILBELEGT, zuordnungen: ZZ, monat: MONAT,
      kosten: 1000 });
    expect(r.naechtePlaetze, "2 têtes × 31 nuits — la Belegung ne s'y ajoute pas").toBe(62);
    expect(r.leerstand.betrag, "1000 × (1 − 62/124) = 500,00 €").toBe(500);
    expect(r.teile, "la part suit la Zuordnung, comme avant").toHaveLength(1);
    expect(r.teile[0].baustelle).toBe("T12-D-APRES");
    expect(r.teile[0].betrag, "la totalité de la part utilisable").toBe(500);
  });
});

// ════════════════════════════════════════════════════════════
//  ÉTAGE 2 — KETTE : les VRAIS modules voisins, dans les deux sens.
// ════════════════════════════════════════════════════════════
describe("n°327 · KETTE — du geste qui loge un homme jusqu'à l'argent de la Statistik", () => {
  it("⑨ AMONT · le VRAI dépôt écrit l'occupant, et le modèle euros le voit", async () => {
    const u = await unterkunftRepository.anlegen({ name: "P-N327-HAUS", plaetze: 4,
      kostenMonat: 1000, baustelle: "T12-D-APRES", vertragsBeginn: "2026-08-01",
      vertragsEnde: "2026-12-31" }, "banc");
    await unterkunftRepository.belegen(u.id,
      { maId: "t14b", name: "T14-MA-B", von: "2026-08-01", bis: "2026-12-31" }, "banc");
    const relu = (await unterkunftRepository.liste()).find((x) => x.id === u.id);
    expect(relu.belegungen, "le geste réel a bien écrit une Belegung").toHaveLength(1);
    // l'autorité des têtes et celle des euros, sur le MÊME objet persisté
    expect(koepfeAm(relu, HEUTE, []), "un homme y dort").toBe(1);
    const r = aufteilungJeBaustelle({ unterkunft: relu, zuordnungen: [], monat: MONAT,
      kosten: 1000 });
    expect(r.leerstand.betrag, "750,00 €, pas 1000,00 €").toBe(750);
  });

  // R3.4 S2 (28.10.2026, test d'écran) — CETTE BRANCHE CHANGE, et c'est voulu :
  // une Belegung legacy prend désormais SES nuits-places (1 lit sur 4 tout le
  // mois = 250 €), le reste est Leerstand VISIBLE, non réparti. Avant, le
  // Soll entier allait au chantier de la fiche. Aucun euro ne se perd.
  // ENTSCHEID DU PROPRIÉTAIRE (28.10.2026) : coûts par nuits-lits et par
  // Baustelle ; le Leerstand reste visible et n'est imputé à personne. Le
  // n°327 ⑩ (Soll entier au chantier de la fiche) est remplacé.
  it("⑩ AVAL · la Statistik ne perd ni ne gagne AUCUN euro — la Belegung prend ses nuits (R3.4 S2)", () => {
    const positions = kostenAusUnterkunft({ unterkuenfte: [TEILBELEGT] },
      { bisMonat: MONAT, unterkunftZuordnungen: [], unterkunftVertraege: [] });
    const aout = positions.filter((p) => p.datum === `${MONAT}-01`);
    expect(aout, "la part de la Belegung et le Leerstand").toHaveLength(2);
    const bel = aout.find((p) => p.belegung);
    expect(bel.betrag, "1 lit sur 4, tout le mois").toBe(250);
    expect(bel.baustelle, "repli : le chantier de la fiche").toBe("T12-D-APRES");
    expect(aout.find((p) => p.leerstand).betrag, "750 € payés pour des lits vides").toBe(750);
    // MONEY : ce que la maison coûte au mois est intégralement porté
    const somme = aout.reduce((s, p) => s + p.betrag, 0);
    expect(somme, "1000,00 € entrés, 1000,00 € sortis").toBe(1000);
  });

  it("⑪ AVAL · avec une Zuordnung, la répartition de la Statistik est intacte", () => {
    const ZZ = [{ id: "z1", unterkunftId: "u51", baustelle: "T12-D-APRES",
      von: "2026-08-01", bis: "2026-08-31", geplant: 0, tatsaechlich: 2, beendet: false }];
    const positions = kostenAusUnterkunft({ unterkuenfte: [TEILBELEGT] },
      { bisMonat: MONAT, unterkunftZuordnungen: ZZ, unterkunftVertraege: [] })
      .filter((p) => p.datum === `${MONAT}-01`);
    const part = positions.find((p) => p.id.startsWith("unterkunft:zuordnung:"));
    const leer = positions.find((p) => p.leerstand);
    expect(part, "la part du chantier existe toujours").toBeTruthy();
    expect(part.betrag, "500,00 € utilisés").toBe(500);
    expect(part.baustelle).toBe("T12-D-APRES");
    expect(leer, "et le Leerstand reste une position VISIBLE").toBeTruthy();
    expect(leer.betrag, "500,00 € payés pour personne").toBe(500);
    expect(leer.baustelle, "jamais réparti en douce sur un chantier").toBeNull();
    expect(leer.wirkung).toBe("nicht_umlegen");
    // MONEY : la somme des deux fait le loyer, au centime
    expect(Math.round((part.betrag + leer.betrag) * 100) / 100,
      "1000,00 € au total, ni plus ni moins").toBe(1000);
  });
});
