// ============================================================
//  18.08 · DÉFAUT n°247 — LA GARDE A VIDÉ LA COLONNE, PERSONNE N'EST
//  VENU LA REMPLIR.
//
//  Mesuré en production, Rentabilität je Baustelle, vue Jahr 2026, sur
//  P-TEST17-STORNO — un chantier pour lequel 7,00 € de carburant ont été
//  réellement LIBÉRÉS (TEST 57) :
//
//      BAUSTELLE          LOHN     KRAFTSTOFF   SONSTIGE
//      P-TEST17-STORNO    88,00 €    0,00 €      7,00 €
//      T12-A               0,00 €    0,00 €      6,98 €
//
//  …et, sur la Defizit-Analyse du même chantier, le poste nommé :
//
//      Sonstige Kosten    7,00 €   0.1 %
//      Kraftstoff         0,00 €   0 %      médian 0,00 €   Δ 0,00 €
//
//  L'euro était au bon CHANTIER — le total et le Gewinn sont justes. Il
//  n'était pas au bon POSTE.
//
//  Pourquoi : `baustellenBasis` fait taire l'ESTIMATION hebdomadaire là où
//  le carburant réel est connu (« Là où le réel existe, l'estimation se
//  tait »). La garde est juste. Mais le réel arrivait par le canal des
//  Kosten-Positionen, et ce canal ne connaissait que deux portes —
//  `material` ou `sonstige`. Il n'y avait pas de troisième porte.
//
//  Famille (ii) : une valeur que personne ne lit. La garde a caché le manque.
//
//  Ce banc ne garde pas « la ligne carburant de P-TEST17-STORNO ». Il garde
//  la RÈGLE : une catégorie de coût qui possède sa propre colonne y arrive,
//  par les TROIS chemins de ventilation, sans qu'un euro apparaisse ou
//  disparaisse au passage.
//
//  Valeurs attendues : dérivées du Wortlaut §64 (« le tank pour un baustelle
//  n est rien qu attribuer a ce baustelle ») et du montant LIBÉRÉ mesuré à
//  l'écran — jamais recopiées de l'implémentation.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  kostenSpalte, rentabilitaetJeBaustelle, defizitAnalyse, rentabilitaetCsv,
} from "../logic.js";
import { kostenAusKraftstoff, baustellenMitEchtemKraftstoff } from "../sammler.js";
// Le module VOISIN, pas une copie : c'est lui qui dit ce qu'une Anfrage a coûté.
import { betragDerAnfrage, istGenehmigt } from "../../kraftstoff/logic.js";

const ANKER = new Date("2026-08-18T00:00:00");
const ISO = "2026-08-18T06:00:00.000Z";

/** Une demande de carburant ACCEPTÉE, arbitrée à la main : proposée 8,62 €,
 *  libérée 7,00 € — la forme exacte du TEST 57. */
const ANFRAGE = {
  id: "a-n247",
  name: "T14-MA-B",
  status: "angenommen",
  createdAt: ISO,
  betragVorschlag: 8.62,
  betragFreigegeben: 7.0,
  schichtId: "KW34-2026_0_3_0",
  schichtInfo: { baustelle: "P-TEST17-STORNO" },
};

/** Un Einsatz du plan sur ce même chantier, coché « mit Auto » : c'est lui
 *  qui portait l'ESTIMATION. Il sert à prouver qu'elle ne s'additionne pas. */
const EINSATZ = {
  id: "e-n247", baustelle: "P-TEST17-STORNO", date: "2026-08-20",
  wi: 0, tag: 3, net: 480, auto: true, wirk: { zaehlt: true, fuel: true },
};

const rechne = (opts = {}) => rentabilitaetJeBaustelle({
  einsaetze: [EINSATZ], lohnBy: { "e-n247": 88 }, erloes: {},
  periode: "jahr", ankerIso: ANKER, ...opts,
});

const zeileVon = (res, name) => res.zeilen.find((z) => z.baustelle === name);

// ============================================================
//  ÉTAGE 1 — UNIT : la règle du module par sa surface exportée.
// ============================================================
describe("n247 · UNIT — une catégorie qui a sa colonne y arrive", () => {
  it("kostenSpalte nomme UNE colonne par catégorie, et « Sonstige » par défaut", () => {
    expect(kostenSpalte("material")).toBe("materialCt");
    expect(kostenSpalte("kraftstoff")).toBe("kraftstoffCt");
    // Tout le reste tombe dans Sonstige — y compris l'inconnu et le vide.
    expect(kostenSpalte("leasing")).toBe("sonstigeCt");
    expect(kostenSpalte(undefined)).toBe("sonstigeCt");
  });

  it("① AFFECTATION DIRECTE — le carburant réel entre en Kraftstoff, pas en Sonstige", () => {
    const res = rechne({
      kostenPositionen: [{
        id: "k1", kategorie: "kraftstoff", betrag: 7.0,
        datum: "2026-08-18", baustelle: "P-TEST17-STORNO",
      }],
      echterKraftstoff: new Set(["P-TEST17-STORNO"]),
    });
    const z = zeileVon(res, "P-TEST17-STORNO");
    expect(z.kraftstoff).toBe(7.0);
    expect(z.sonstige).toBe(0);
  });

  it("② L'EURO NE BOUGE PAS DE MONTANT en changeant de colonne (MONEY)", () => {
    const positionen = [{
      id: "k1", kategorie: "kraftstoff", betrag: 7.0,
      datum: "2026-08-18", baustelle: "P-TEST17-STORNO",
    }];
    const res = rechne({ kostenPositionen: positionen,
      echterKraftstoff: new Set(["P-TEST17-STORNO"]) });
    const z = zeileVon(res, "P-TEST17-STORNO");
    // Les composantes font le total, et le total vaut Lohn + le carburant libéré.
    expect(z.lohn + z.kraftstoff + z.material + z.sonstige + z.pauschalUmlage)
      .toBeCloseTo(z.kosten, 2);
    expect(z.kosten).toBeCloseTo(88 + 7.0, 2);
    expect(z.gewinn).toBeCloseTo(-(88 + 7.0), 2);
  });

  it("③ AUCUN DOUBLE COMPTE — l'estimation reste muette là où le réel existe", () => {
    // La même essence, devinée : 12,40 € d'estimation hebdomadaire sur le
    // MÊME Einsatz. Elle ne doit pas s'ajouter aux 7,00 € réellement versés.
    const res = rechne({
      fuelBy: { "e-n247": 12.4 },
      kostenPositionen: [{
        id: "k1", kategorie: "kraftstoff", betrag: 7.0,
        datum: "2026-08-18", baustelle: "P-TEST17-STORNO",
      }],
      echterKraftstoff: new Set(["P-TEST17-STORNO"]),
    });
    const z = zeileVon(res, "P-TEST17-STORNO");
    expect(z.kraftstoff).toBe(7.0);
    expect(z.kraftstoff).not.toBeCloseTo(7.0 + 12.4, 2);
  });

  it("③ bis — SANS carburant réel, l'estimation garde la colonne (le contre-exemple)", () => {
    const res = rechne({ fuelBy: { "e-n247": 12.4 }, echterKraftstoff: new Set() });
    expect(zeileVon(res, "P-TEST17-STORNO").kraftstoff).toBeCloseTo(12.4, 2);
  });

  it("④ RÉPARTITION SUR PLUSIEURS CHANTIERS — chaque part arrive en Kraftstoff", () => {
    const res = rechne({
      kostenPositionen: [{
        id: "k2", kategorie: "kraftstoff", betrag: 10.0, datum: "2026-08-18",
        verteilungsregel: "aufteilen",
        aufteilung: [{ baustelle: "P-TEST17-STORNO", prozent: 60 },
          { baustelle: "T12-A", prozent: 40 }],
      }],
      echterKraftstoff: new Set(["P-TEST17-STORNO", "T12-A"]),
    });
    expect(zeileVon(res, "P-TEST17-STORNO").kraftstoff).toBeCloseTo(6.0, 2);
    expect(zeileVon(res, "T12-A").kraftstoff).toBeCloseTo(4.0, 2);
    expect(zeileVon(res, "P-TEST17-STORNO").sonstige).toBe(0);
    expect(zeileVon(res, "T12-A").sonstige).toBe(0);
  });

  it("⑤ LEISTUNGSZEITRAUM — la part au prorata des jours arrive en Kraftstoff", () => {
    const res = rechne({
      kostenPositionen: [{
        id: "k3", kategorie: "kraftstoff", betrag: 20.0, datum: "2026-08-18",
        von: "2026-08-01", bis: "2026-08-31",
      }],
      echterKraftstoff: new Set(["P-TEST17-STORNO"]),
    });
    const z = zeileVon(res, "P-TEST17-STORNO");
    // Un seul chantier actif dans la période : il prend tout.
    expect(z.kraftstoff).toBeCloseTo(20.0, 2);
    expect(z.sonstige).toBe(0);
  });

  it("⑥ MATERIAL N'A PAS BOUGÉ — la porte voisine répond toujours", () => {
    const res = rechne({
      kostenPositionen: [{
        id: "k4", kategorie: "material", betrag: 33.0,
        datum: "2026-08-18", baustelle: "P-TEST17-STORNO",
      }],
    });
    const z = zeileVon(res, "P-TEST17-STORNO");
    expect(z.material).toBe(33.0);
    expect(z.kraftstoff).toBe(0);
    expect(z.sonstige).toBe(0);
  });

  it("⑦ UNE CATÉGORIE SANS COLONNE reste en Sonstige", () => {
    const res = rechne({
      kostenPositionen: [{
        id: "k5", kategorie: "leasing", betrag: 50.0,
        datum: "2026-08-18", baustelle: "P-TEST17-STORNO",
      }],
    });
    const z = zeileVon(res, "P-TEST17-STORNO");
    expect(z.sonstige).toBe(50.0);
    expect(z.kraftstoff).toBe(0);
  });
});

// ============================================================
//  ÉTAGE 2 — KETTE : les VRAIS modules voisins, aux deux bouts.
//
//   AMONT   kraftstoff (la demande acceptée)  →  statistik (la rentabilité)
//   AVAL    statistik (la ligne)              →  Defizit-Analyse & export CSV
// ============================================================
describe("n247 · KETTE — de la demande acceptée jusqu'au poste de coût", () => {
  /** La chaîne réelle : le magasin Kraftstoff → le collecteur → la rentabilité. */
  const chaine = () => {
    const fuelreq = { anfragen: [ANFRAGE], belege: [], transaktionen: [] };
    const positionen = kostenAusKraftstoff(fuelreq, {});
    return {
      positionen,
      res: rechne({
        kostenPositionen: positionen,
        echterKraftstoff: baustellenMitEchtemKraftstoff(positionen),
      }),
    };
  };

  it("AMONT — ce que le module Kraftstoff remet est EXACTEMENT ce que la Baustelle porte", () => {
    // Bout amont, mesuré chez le voisin : le montant engagé de la demande.
    expect(istGenehmigt(ANFRAGE.status)).toBe(true);
    const remis = betragDerAnfrage(ANFRAGE);
    expect(remis).toBe(7.0);            // le LIBÉRÉ, pas la proposition de 8,62 €
    expect(remis).not.toBe(ANFRAGE.betragVorschlag);

    // Bout aval, mesuré ici : la colonne Kraftstoff du chantier.
    const { res } = chaine();
    const z = zeileVon(res, "P-TEST17-STORNO");
    expect(z.kraftstoff).toBe(remis);   // 7,00 € = 7,00 €
    expect(z.sonstige).toBe(0);
  });

  it("AMONT — une demande SANS chantier reste pauschale (Wortlaut §64)", () => {
    // « le tank pour un baustelle n est rien qu attribuer a ce baustelle » —
    // et l'inverse : une Besondere Fahrt ne charge aucun chantier en direct.
    const besondere = { ...ANFRAGE, id: "a-besondere", besonderheit: true,
      schichtId: null, schichtInfo: null };
    const positionen = kostenAusKraftstoff(
      { anfragen: [besondere], belege: [], transaktionen: [] }, {});
    expect(positionen).toHaveLength(1);
    expect(positionen[0].baustelle).toBeNull();
    // Elle ne rentre donc dans la colonne Kraftstoff d'aucun chantier.
    expect(baustellenMitEchtemKraftstoff(positionen).size).toBe(0);
    const res = rechne({ kostenPositionen: positionen });
    expect(zeileVon(res, "P-TEST17-STORNO").kraftstoff).toBe(0);
  });

  it("AVAL — la Defizit-Analyse nomme le poste « Kraftstoff » et le chiffre", () => {
    const { res } = chaine();
    const z = zeileVon(res, "P-TEST17-STORNO");
    const analyse = defizitAnalyse(z, res.zeilen);
    const kraftstoffPosten = analyse.posten.find((p) => p.key === "kraftstoff");
    expect(kraftstoffPosten.label).toBe("Kraftstoff");
    expect(kraftstoffPosten.wert).toBe(7.0);   // l'écran disait 0,00 €
    // 05.09.2026 · S59 — LA DEFIZIT-ANALYSE EST EN CINQ POSTES (Lohn,
    // Unterkunft, Kraftstoff, Material, Kfz), ceux du cahier, et leur somme EST
    // `row.kosten`. « Sonstige Kosten » et « Pauschal-Umlage » ne sont plus des
    // postes : c'est là que l'euro du carburant se cachait, et il n'y a plus de
    // sac où le cacher. La clause de ce banc ne se desserre pas — elle se
    // mesure sur les cinq : l'euro est dans « Kraftstoff », dans AUCUN autre.
    // 05.09.2026 · BEFUND LNS-007 — un SIXIÈME poste, « Sonstige », a été rendu
    // à ce qui n'est ni parc, ni logement, ni carburant, ni matériel. La clause
    // de ce banc ne se desserre toujours pas : elle se mesure maintenant sur
    // les six, et l'euro du carburant n'est dans aucun autre.
    expect(analyse.posten.map((p) => p.key).sort())
      .toEqual(["kfz", "kraftstoff", "lohn", "material", "pauschal", "sonstige", "unterkunft"]);   // 27.10.2026 · le propriétaire « sépare le Kfz » : la Pauschal-Umlage sous son nom
    for (const p of analyse.posten.filter((p) => p.key !== "kraftstoff"))
      expect(p.wert, `« ${p.label} » ne porte pas l'euro du carburant`).not.toBe(7.0);
  });

  it("AVAL — le CSV descend le même euro dans la colonne Kraftstoff", () => {
    const { res } = chaine();
    const csv = rentabilitaetCsv(res);
    const lignes = csv.split(/\r?\n/).filter(Boolean);
    const kopf = lignes.find((l) => l.includes("Baustelle")).split(";");
    const iKraftstoff = kopf.indexOf("Kraftstoff");
    const iSonstige = kopf.indexOf("Sonstige");
    expect(iKraftstoff).toBeGreaterThan(-1);
    const ligne = lignes.find((l) => l.startsWith("P-TEST17-STORNO")).split(";");
    expect(ligne[iKraftstoff]).toBe("7,00");   // virgule allemande (n°88)
    expect(ligne[iSonstige]).toBe("0,00");
  });

  it("AVAL — le total et le Gewinn du chantier ne bougent pas d'un centime", () => {
    // Le correctif DÉPLACE un euro de colonne ; il n'en crée ni n'en détruit.
    const { res } = chaine();
    const z = zeileVon(res, "P-TEST17-STORNO");
    expect(z.kosten).toBeCloseTo(88 + 7.0, 2);
    expect(z.gewinn).toBeCloseTo(-(88 + 7.0), 2);
    expect(res.summe.kosten).toBeCloseTo(z.kosten, 2);
    expect(res.summe.kraftstoff).toBeCloseTo(7.0, 2);
  });
});
