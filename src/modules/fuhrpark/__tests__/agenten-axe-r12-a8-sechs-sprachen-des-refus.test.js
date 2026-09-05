// ------------------------------------------------------------
//  R12 · FUHRPARK — A8 (LES SIX LANGUES), LA PART QUI SE JOUE EN MACHINE.
//
//  LA QUESTION DE LA RUBRIQUE, du DOSSIER R12 §III : « Les ecrans du
//  Fuhrpark et les motifs de refus (n332 : avec la date) dans les six
//  langues. »
//
//  CE BANC NE JOUE QUE LA MOITIE MESURABLE — les MOTIFS DE REFUS. Ils
//  ne naissent pas dans le JSX : ils naissent dans `logic.js` et sont
//  jetes par `repository.js` comme messages d'Error, puis rendus a
//  l'ecran. Le garde de la maison (`src/__tests__/i18n.coverage.test.js`)
//  parcourt le JSX et ne les voit donc PAS : une phrase de refus peut
//  rester allemande pour les cinq autres langues sans que rien ne rougisse.
//  C'est exactement le trou que cette rubrique demande de sonder.
//
//  L'ECRAN du Fuhrpark (la matrice de l'Oeil, la loi du pouce, le
//  self-service au telephone) reste a la ronde : voir `am_schirm`.
//
//  Les cinq langues du contrat : fr, en, tr, pl, ro (la sixieme est
//  l'allemand, qui est la source).
// ------------------------------------------------------------
import { describe, it, expect } from "vitest";
import auto from "../../../i18n.auto.js";
import {
  fuehrerscheinSperre, fuehrerscheinStatus, fuehrerscheinSperrText,
  fahrzeugNutzungssperre, fahrzeugWarnung, statusInfo, ereignisTypLabel,
  kfzKostenArtLabel, panneStatusInfo, TUEV_ABGELAUFEN_MARKE, fahrzeugAuswahlLabel,
} from "../logic.js";

const LANGUES = ["fr", "en", "tr", "pl", "ro"];
const tag = (t) => new Date(Date.now() + t * 86400000).toISOString().slice(0, 10);
// RESSERRÉ 05.09.2026 — DÉCISION DE WILFRID n°26c-date (ENTSCHEIDUNGEN-26 §C) :
// « la date en clair », `fuehrerscheinSperrText` dit « abgelaufen seit
// 30.06.2026 ». La clause de ⑥ (« la date ne se traduit pas — elle se cite »)
// est inchangée ; ce qui change est la forme citée.
const tagDe = (t) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(tag(t)); return `${m[3]}.${m[2]}.${m[1]}`; };

/** Une chaine allemande est-elle traduite dans les cinq langues ? */
const fehlendeSprachen = (s) =>
  LANGUES.filter((l) => !(auto[l] && auto[l][s] && String(auto[l][s]).trim()));

// LA DETTE MESUREE LE 03.09.2026, PLAFONNEE ET NOMMEE.
//  Huit etiquettes du Fuhrpark n'existent dans AUCUNE des cinq langues. Elles
//  sont rendues a l'ecran telles quelles : un Mitarbeiter turc lit « Panne »
//  et « stillgelegt » en allemand dans une interface qu'il a mise en turc.
//  Le garde de la maison ne les voit pas, parce qu'elles ne sont pas ecrites
//  dans le JSX : elles sortent de `logic.js` (statusInfo, ereignisTypLabel,
//  kfzKostenArtLabel) et arrivent a l'ecran par une variable.
//
//  PAYER CETTE DETTE APPARTIENT A `src/i18n.auto.js` — HORS de ce Revier
//  (interdit d'ecriture pour l'agent R12) : les cinq traductions sont
//  parties en `i18n_manquant`, la ligne en `offen`.
//
//  03.09 (15 h 30) : la dette a ete posee par la session, le banc mesure la
//  regle d aujourd hui. LES HUIT etiquettes ont recu leurs cinq traductions.
//  `SCHULD_03_09` est donc VIDE — et le banc n'est pas desarme pour autant :
//  il disait « la dette est exactement de huit », il dit maintenant « la
//  dette est exactement de ZERO », ce qui est l'affirmation la plus forte
//  qu'il puisse porter. Le mecanisme reste arme : qu'une etiquette du
//  Fuhrpark perde ses traductions, ou qu'une neuve arrive sans elles, et
//  ②bis rougit sur-le-champ.
const SCHULD_03_09 = new Set([]);
const pruefe = (s, was) => {
  const fehlt = fehlendeSprachen(s);
  if (SCHULD_03_09.has(s)) {
    expect(fehlt.length, `« ${s} » est REPARE : sortir la de SCHULD_03_09`).toBeGreaterThan(0);
    return;
  }
  expect(fehlt, `${was} « ${s} »`).toEqual([]);
};

/** 03.09 (15 h 30) — LES HUIT ETIQUETTES PAYEES, nommees pour etre gardees.
 *  Une clef posee vide, ou l'allemand recopie, ne serait pas une traduction :
 *  ②ter pese chaque valeur. */
const BEZAHLT_15H30 = [
  "stillgelegt", "Panne", "Unfall", "Wartung", "TÜV / HU",
  "Kfz-Steuer", "Leasing", "Reparatur",
];

/** LES MOTS QUI NE CHANGENT PAS EN CHANGEANT DE LANGUE. « Panne » est le mot
 *  francais que l'allemand a emprunte ; « Leasing » est le mot anglais que
 *  le francais, le polonais et le roumain ont emprunte a leur tour. Une
 *  valeur identique a l'allemand n'est donc PAS une traduction manquee, la —
 *  mais elle l'est partout ailleurs. La liste est exhaustive : elle nomme la
 *  seule exception admise, langue par langue. */
const GLEICH_WIE_DEUTSCH = {
  "Panne": ["fr"],
  "Leasing": ["fr", "en", "pl", "ro"],
};

describe("R12 · A8 — les etiquettes du lieu parlent les six langues", () => {
  it("① les quatre statuts de vehicule", () => {
    for (const st of ["verfuegbar", "unterwegs", "werkstatt", "stillgelegt"])
      pruefe(statusInfo(st).label, "statut");
  });

  it("② les cinq types d'Ereignis et les cinq natures de Kfz-Kosten", () => {
    for (const t of ["panne", "unfall", "wartung", "tuev", "sonstiges"])
      pruefe(ereignisTypLabel(t), "Ereignis");
    for (const a of ["kfz_steuer", "versicherung", "leasing", "reparatur", "sonstiges"])
      pruefe(kfzKostenArtLabel(a), "Kfz-Kosten");
  });

  it("②bis LA DETTE EST EXACTEMENT DE ZERO ETIQUETTE, pas une de plus", () => {
    const alle = [
      ...["verfuegbar", "unterwegs", "werkstatt", "stillgelegt"].map((x) => statusInfo(x).label),
      ...["panne", "unfall", "wartung", "tuev", "sonstiges"].map(ereignisTypLabel),
      ...["kfz_steuer", "versicherung", "leasing", "reparatur", "sonstiges"].map(kfzKostenArtLabel),
      ...["gemeldet", "geschaetzt", "an_leitung", "erledigt"].map((x) => panneStatusInfo(x).label),
    ];
    const offen = [...new Set(alle.filter((s) => fehlendeSprachen(s).length))].sort();
    expect(offen, "la dette du 03.09 ne grandit pas en silence")
      .toEqual([...SCHULD_03_09].sort());
    expect(offen, "03.09 (15 h 30) : plus AUCUNE etiquette du Fuhrpark n'est allemande seule")
      .toEqual([]);
  });

  // 03.09 (15 h 30) : la dette a ete posee par la session, le banc mesure la
  // regle d aujourd hui — l'acquis se garde comme la dette se comptait.
  it("②ter LES HUIT ETIQUETTES PAYEES sont de VRAIES traductions, valeur par valeur", () => {
    expect(BEZAHLT_15H30, "le lot paye a 15 h 30").toHaveLength(8);
    for (const s of BEZAHLT_15H30) {
      expect(fehlendeSprachen(s), `« ${s} » : langue(s) manquante(s)`).toEqual([]);
      const emprunt = GLEICH_WIE_DEUTSCH[s] || [];
      for (const l of LANGUES) {
        const v = String(auto[l][s]).trim();
        expect(v.length, `${l} · « ${s} » : valeur vide`).toBeGreaterThan(0);
        if (emprunt.includes(l))
          expect(v, `${l} · « ${s} » est un mot emprunte : il se cite tel quel`).toBe(s);
        else
          expect(v, `${l} · « ${s} » : l'allemand a ete recopie`).not.toBe(s);
      }
    }
  });

  it("③ les quatre etapes du cycle de la panne (A7 se lit aussi en turc)", () => {
    for (const s of ["gemeldet", "geschaetzt", "an_leitung", "erledigt"])
      expect(fehlendeSprachen(panneStatusInfo(s).label), panneStatusInfo(s).label).toEqual([]);
  });

  it("④ les quatre etats du Fuehrerschein", () => {
    for (const fs of [null, { nummer: "x", gueltigBis: tag(-1) },
      { nummer: "x", gueltigBis: tag(900) }])
      expect(fehlendeSprachen(fuehrerscheinStatus(fs).label),
        fuehrerscheinStatus(fs).label).toEqual([]);
  });

  it("⑤ n°332/n°333 — LES DEUX MOTIFS DE REFUS et leurs deux conseils", () => {
    const fehlt = fuehrerscheinSperre(fuehrerscheinStatus(null));
    const alt = fuehrerscheinSperre(fuehrerscheinStatus({ nummer: "x", gueltigBis: tag(-1) }));
    expect(fehlt.art).toBe("fehlt");
    expect(alt.art).toBe("abgelaufen");
    for (const sp of [fehlt, alt]) {
      expect(fehlendeSprachen(sp.grund), `motif « ${sp.grund} »`).toEqual([]);
      expect(fehlendeSprachen(sp.hinweis), `conseil « ${sp.hinweis} »`).toEqual([]);
    }
  });

  it("⑥ le refus PORTE SA DATE, et la date ne se traduit pas — elle se cite", () => {
    const txt = fuehrerscheinSperrText({ nummer: "x", gueltigBis: tag(-30) }, "Anna");
    expect(txt, "n°332 + n°26c-date : la date EN CLAIR est dans le refus").toContain(tagDe(-30));
    expect(txt, "n°26c-date : et jamais en ISO").not.toContain(tag(-30));
    expect(txt, "n°333 : et le refus dit LEQUEL des deux").toMatch(/abgelaufen/);
    // La phrase entiere est composee : ce qui doit se traduire, ce sont ses
    // MORCEAUX FIXES — ils sont couverts par ⑤. Le nom et la date, non.
    expect(txt.startsWith("Anna · ")).toBe(true);
  });

  it("⑦ les deux blocages de la voiture : TUV expire, et les deux avertissements de statut", () => {
    const sperre = fahrzeugNutzungssperre({ tuevBis: tag(-1) });
    expect(fehlendeSprachen(sperre), sperre).toEqual([]);
    for (const st of ["werkstatt", "stillgelegt"]) {
      const w = fahrzeugWarnung({ status: st });
      expect(fehlendeSprachen(w), w).toEqual([]);
    }
  });

  it("⑧ Q27 — la marque « TÜV abgelaufen » des <select> comptables", () => {
    expect(fehlendeSprachen(TUEV_ABGELAUFEN_MARKE), TUEV_ABGELAUFEN_MARKE).toEqual([]);
    const l = fahrzeugAuswahlLabel({ kennzeichen: "P-R12 40", name: "P-Bus", tuevBis: tag(-1) });
    expect(l, "le libelle porte la marque, et la marque seule est a traduire")
      .toContain(TUEV_ABGELAUFEN_MARKE);
  });

  it("⑨ SAIN — une phrase INVENTEE n'est evidemment pas traduite : le banc mord vraiment", () => {
    expect(fehlendeSprachen("P-R12 Phrase die es nicht gibt")).toEqual(LANGUES);
  });
});
