import "../../_ln-abgleich-aus.js";   // LN-ABGLEICH 04.11.2026 : Orakel auf der Rechnung vor dem Abgleich geeicht — Stichtag « aus » (vor allen anderen Importen)
// 28.10.2026 · EXT-06b · E06-4 (Inhaber-Entscheid, Koordinator #10) — les fichiers de paie écrivent désormais Dezimalkomma + CRLF : découpe des lignes (/\r?\n/), littéraux décimaux et lecture des nombres nachgezogen ; aucune zusicherung retirée ni affaiblie.
// ============================================================
//  VT-LNS · LOHN ② — LES ABZÜGE (cahier §9)
//
//  « NW01 : Vorschuss 300 € et Kraftstoff-Abzug 25 €. NW02 : Vorschuss 200 €.
//    NW03 : Kraftstoff-Abzug 40 €. Cela permet de vérifier : Lohnart 2000 ;
//    deux lignes différentes sur NW01 ; absence de fusion incorrecte ;
//    Auszahlung finale. »
//
//  ET LA RÈGLE DE LA MAISON QUE LE CAHIER NE DIT PAS (tranchée par la session
//  du 05.09) : une retenue réduit l'AUSZAHLUNG, jamais les LOHNKOSTEN. C'est
//  la frontière que la Statistik lit de l'autre côté — si un Abzug entrait
//  dans le Brutto, le coût d'un chantier baisserait parce qu'un homme a reçu
//  une avance. Ce banc mesure les deux surfaces du MÊME mois, avant et après
//  `mitAbzuegen`, et exige qu'elles soient identiques au centime sur tout ce
//  qui n'est pas la retenue elle-même.
//
//  LES DEUX RETENUES DE NW01 VIENNENT DE DEUX PORTES DIFFÉRENTES — l'avance
//  par le circuit des Anträge (beantragt → genehmigt → abgezogen, décision
//  26a), le carburant par la chaîne réelle du Tankbeleg (Anfrage → Freigabe →
//  Beleg → Prüfung → Lohnabzug). Deux décisions, deux motifs : le fichier
//  comptable doit porter DEUX lignes (S52), jamais leur somme.
//
//  À BLANC : aucune écriture ici. Le monde et le calendrier ont déjà poussé
//  les portes ; ce banc ne fait que lire ce qu'elles ont laissé.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { datevZeilen, csvMonat, abzuegeJeMitarbeiter } from "../../../modules/lohn/logic.js";
import { kraftstoffRepository } from "../../../modules/kraftstoff/repository.js";
import { ORAKEL, ORAKEL_LOHN, MONATE, E2, DATENSATZ,
  weltAufbauen, quellenLesen, lohnMonat, lohnMonatOhneAbzuege, zeile } from "./bank.js";

let Q = null;
let MONAT = null;      // { "2026-09": res, "2026-10": res } — avec retenues
let NACKT = null;      // le même mois AVANT `mitAbzuegen`

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 1), toFake: ["Date"] });
  await weltAufbauen("2026-10-31");
  Q = await quellenLesen();
  MONAT = {}; NACKT = {};
  for (const monat of MONATE) {
    MONAT[monat] = await lohnMonat(Q, monat);
    NACKT[monat] = lohnMonatOhneAbzuege(Q, monat);
  }
}, 120000);

afterAll(() => vi.useRealTimers());

// ============================================================
//  ① LES DEUX CHAÎNES QUI PRODUISENT LA RETENUE
// ============================================================
describe("① Abzüge · chaque euro retenu vient d'une porte, avec son motif", () => {
  it("les trois Vorschüsse ont traversé le circuit jusqu'à « abgezogen »", () => {
    const vors = Q.sonstige.filter((a) => a.typ === "vorschuss");
    expect(vors, "cahier §9 : NW01 300 € et NW02 200 €").toHaveLength(2);
    for (const a of vors) {
      expect(a.status, `${a.name} : décision 26a — beantragt → genehmigt → abgezogen`)
        .toBe("abgezogen");
      expect(a.grund).toBe("Vorschuss August");
    }
    expect(vors.find((a) => a.name.startsWith("NW01")).betrag).toBe(300);
    expect(vors.find((a) => a.name.startsWith("NW02")).betrag).toBe(200);
  });

  it("les deux dettes de carburant viennent du Tankbeleg, pas d'une saisie", async () => {
    const abz = await kraftstoffRepository.lohnabzuege("2026-09");
    expect(abz, "NW01 25 € et NW03 40 €").toHaveLength(2);
    const je = Object.fromEntries(abz.map((l) => [l.maId, l]));
    expect(E2(je.nw01.betrag)).toBe(25);
    expect(je.nw01.grund).toBe("Tankbeleg-Differenz KW37");
    expect(E2(je.nw03.betrag)).toBe(40);
    expect(je.nw03.grund).toBe("Rückzahlung Kraftstoff KW38");
    for (const l of abz) expect(l.monat).toBe("2026-09");
  });

  it("la coupe garde le DÉTAIL de ses positions — deux pour NW01, une pour les autres", async () => {
    const je = abzuegeJeMitarbeiter({ antraege: Q.sonstige,
      kraftstoff: await kraftstoffRepository.lohnabzuege("2026-09"), monat: "2026-09" });
    for (const m of DATENSATZ.mitarbeiter) {
      const o = ORAKEL_LOHN.abzuege[m.id.toUpperCase()];
      expect(E2(je.get(m.name)), `${m.name} : la somme retenue`).toBe(o.abzuege);
      expect(je.positionen.get(m.name), `${m.name} : le nombre de décisions`)
        .toHaveLength(o.positionen);
    }
    const pos = je.positionen.get(DATENSATZ.mitarbeiter[0].name)
      .map((p) => p.bezeichnung).sort();
    expect(pos, "deux motifs distincts, écrits aux deux portes qui ont décidé")
      .toEqual(["Kraftstoff · Tankbeleg-Differenz KW37", "Vorschuss · Vorschuss August"]);
  });
});

// ============================================================
//  ② L'AUSZAHLUNG DESCEND, LES LOHNKOSTEN NE BOUGENT PAS
// ============================================================
describe("② Abzüge · la retenue mord sur le versement, jamais sur le coût", () => {
  it("Brutto − Abzüge = Auszahlung, pour les trois, au centime", () => {
    for (const m of DATENSATZ.mitarbeiter) {
      const o = ORAKEL_LOHN.abzuege[m.id.toUpperCase()];
      const A = zeile(MONAT["2026-09"], m.id);
      expect(A.brutto, `${m.name} brutto`).toBe(o.brutto);
      expect(A.abzuege, `${m.name} abzüge`).toBe(o.abzuege);
      expect(A.auszahlung, `${m.name} auszahlung`).toBe(o.auszahlung);
      expect(E2(A.brutto - A.abzuege)).toBe(A.auszahlung);
      // …et l'oracle du monde dit le même euro (docs/…/ORAKEL.json).
      expect(A.auszahlung).toBe(ORAKEL.auszahlung[m.id.toUpperCase()]["2026-09"]);
    }
    // Le régime d'arrondi est « none » : aucune ligne 2001 ne s'intercale.
    expect(Q.konfig.rundung).toBe("none");
    for (const A of MONAT["2026-09"].rows) expect(A.rundung).toBe(0);
  });

  it("`mitAbzuegen` n'ajoute que la retenue — le reste du mois est INTACT", () => {
    for (const monat of MONATE) {
      for (const m of DATENSATZ.mitarbeiter) {
        const nu = zeile(NACKT[monat], m.id);
        const mit = zeile(MONAT[monat], m.id);
        expect(mit.grund, `${m.name} ${monat} : le Grundlohn`).toBe(nu.grund);
        expect(mit.zuschlagSum, `${m.name} ${monat} : les Zuschläge`).toBe(nu.zuschlagSum);
        expect(mit.katBetrag, `${m.name} ${monat} : les absences payées`).toBe(nu.katBetrag);
        expect(mit.netMin, `${m.name} ${monat} : les minutes`).toBe(nu.netMin);
        expect(mit.brutto, `${m.name} ${monat} : le Brutto`).toBe(nu.brutto);
        // La surface NUE ne connaît même pas le mot.
        expect(nu.auszahlung).toBeUndefined();
        expect(nu.abzuege).toBeUndefined();
      }
    }
  });

  it("le LOHN DE CHANTIER — celui que la Statistik agrège — ignore les retenues", () => {
    // Décision 4 : la Statistik agrège Grundlohn + Zuschläge par ligne de
    // Lohnart. Ces deux postes sont ceux du tableau ci-dessus : ils ne
    // bougent pas d'un centime, donc les 565,00 € retenus ce mois-ci ne
    // peuvent pas maigrir un chantier.
    const chantier = (res) => res.rows.reduce((s, A) => s + A.grund + A.zuschlagSum, 0);
    expect(E2(chantier(MONAT["2026-09"]))).toBe(E2(chantier(NACKT["2026-09"])));
    const retenu = MONAT["2026-09"].rows.reduce((s, A) => s + A.abzuege, 0);
    expect(E2(retenu), "cahier §9 : 325 + 200 + 40").toBe(565);
    expect(E2(chantier(MONAT["2026-09"]) + chantier(MONAT["2026-10"])),
      "et la masse de chantier des deux mois reste celle du cahier §8")
      .toBe(ORAKEL.lohn_einsatz_je_mitarbeiter.summe);
  });

  it("une retenue appartient à SON mois — octobre ne porte rien", () => {
    for (const m of DATENSATZ.mitarbeiter) {
      const A = zeile(MONAT["2026-10"], m.id);
      expect(A.abzuege, `${m.name} : aucune retenue en octobre`).toBe(0);
      expect(A.auszahlung, `${m.name} : le versement EST le Brutto`).toBe(A.brutto);
      expect(A.auszahlung).toBe(ORAKEL_LOHN.abzuege.oktober_ohne_abzug[m.id.toUpperCase()]);
    }
  });
});

// ============================================================
//  ③ LOHNART 2000 — UNE LIGNE PAR HOMME AU FICHIER, LE DÉTAIL À L'ÉCRAN
//
//  06.09.2026 — RESSERRÉ PAR LA DÉCISION 2 DE LE PROPRIÉTAIRE : « Lohnart 2000 unique
//  au DATEV — une ligne, doctrine n°113 tient ; LE CAHIER SE CORRIGE »
//  (docs/AUTOPILOT/V10/ENTSCHEIDUNGEN-26-2026-09-05.md). Ce bloc mesurait la
//  lecture du cahier S52 — « deux retenues, deux lignes 2000 » — sur laquelle
//  une passe du 05.09 avait câblé le code. C'est la MÊME question que le propriétaire
//  avait tranchée le matin même sur S30, dans l'autre sens ; une décision
//  prime le cahier, et l'oracle a été corrigé avec elle (ORAKEL-LOHN.json,
//  `datev.abzug_zeilen`).
//
//  LE BANC NE SE DÉSARME PAS, IL CHANGE DE PORTE. Ce que S52 protège — « celui
//  qui conteste UNE des deux retenues doit voir laquelle » — reste exigé, au
//  même endroit qu'avant : sur la ligne du mois (`abzugPositionen`), avec ses
//  deux montants et ses deux motifs signés à leur porte. Ce qui change est le
//  destinataire : le FICHIER du Steuerberater garde sa ligne unique, l'ÉCRAN
//  porte le détail. Une fusion qui perdrait AUSSI le détail ferait rougir
//  l'assertion ci-dessous sur-le-champ.
// ============================================================
describe("③ Abzüge · le fichier comptable porte UNE ligne 2000 par homme (décision 2)", () => {
  it("NW01 sort UNE Lohnart 2000 portant la somme — et ses deux motifs restent lisibles", () => {
    const z = datevZeilen(MONAT["2026-09"], Q.sd)
      .filter((x) => x.lohnart === 2000 && x.name.startsWith("NW01"));
    expect(z, "décision 2 : une ligne, la doctrine n°113 tient").toHaveLength(1);
    expect(z.map((x) => ({ betrag: x.betrag, bezeichnung: x.bezeichnung })))
      .toEqual(ORAKEL_LOHN.datev.abzug_zeilen.NW01);
    // La ligne unique EST la retenue de l'écran — le fichier ne peut pas
    // annoncer un total différent (la garde de `datevZeilen`).
    expect(E2(-z[0].betrag)).toBe(zeile(MONAT["2026-09"], "nw01").abzuege);
    expect(E2(-z[0].betrag), "cahier §9 : 300 € de Vorschuss + 25 € de carburant").toBe(325);
    // ET RIEN N'EST PERDU : les DEUX décisions voyagent sur la ligne du mois,
    // chacune sous le motif écrit à la porte qui l'a prise. C'est ce que lit
    // l'homme qui en conteste une seule.
    const pos = zeile(MONAT["2026-09"], "nw01").abzugPositionen;
    expect(pos, "deux décisions, deux positions — le détail survit à la fusion")
      .toHaveLength(2);
    expect([...pos].map((p) => ({ betrag: E2(p.betrag), bezeichnung: p.bezeichnung }))
      .sort((a, b) => a.betrag - b.betrag))
      .toEqual([...ORAKEL_LOHN.datev.abzug_positionen.NW01].sort((a, b) => a.betrag - b.betrag));
    expect(E2(pos.reduce((s, p) => s + p.betrag, 0)),
      "et le détail se referme sur la ligne du fichier").toBe(E2(-z[0].betrag));
  });

  it("une SEULE retenue reste une ligne, sous le libellé historique du n°113", () => {
    for (const id of ["nw02", "nw03"]) {
      const nom = DATENSATZ.mitarbeiter.find((m) => m.id === id).name;
      const z = datevZeilen(MONAT["2026-09"], Q.sd)
        .filter((x) => x.lohnart === 2000 && x.name === nom);
      expect(z, `${nom} : une retenue, une ligne`).toHaveLength(1);
      expect(z[0].bezeichnung).toBe("Abzuege (Vorschuss/Kraftstoff)");
      expect(z[0].betrag).toBe(ORAKEL_LOHN.datev.abzug_zeilen[id.toUpperCase()][0].betrag);
    }
  });

  it("la Lohnart 2000 est la SEULE ligne négative — et elle porte 0,00 h", () => {
    const zeilen = datevZeilen(MONAT["2026-09"], Q.sd);
    for (const z of zeilen) {
      if (z.lohnart === 2000) { expect(z.betrag).toBeLessThan(0); expect(z.stunden).toBe(0); }
      else expect(z.betrag, `Lohnart ${z.lohnart} · ${z.name}`).toBeGreaterThanOrEqual(0);
    }
    // Et la somme du fichier EST l'euro versé, pour les trois.
    for (const A of MONAT["2026-09"].rows) {
      expect(E2(zeilen.filter((z) => z.name === A.name).reduce((s, z) => s + z.betrag, 0)),
        `${A.name} : le fichier et l'écran disent le même versement`).toBe(A.auszahlung);
    }
  });

  it("le CSV du mois se referme sur les mêmes trois nombres", () => {
    const lignes = csvMonat(MONAT["2026-09"], Q.sd).split(/\r?\n/);
    for (const m of DATENSATZ.mitarbeiter) {
      const c = lignes.find((l) => l.includes(m.name)).split(";");
      const o = ORAKEL_LOHN.abzuege[m.id.toUpperCase()];
      expect(+c[7].replace(",", "."), `${m.name} Brutto`).toBe(o.brutto);
      expect(+c[8].replace(",", "."), `${m.name} Abzüge`).toBe(o.abzuege);
      expect(+c[9].replace(",", "."), `${m.name} Auszahlung`).toBe(o.auszahlung);
      expect(E2(+c[7].replace(",", ".") - +c[8].replace(",", ".") + +c[10].replace(",", "."))).toBe(+c[9].replace(",", "."));
    }
  });
});
