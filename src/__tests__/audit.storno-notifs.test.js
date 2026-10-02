// ============================================================
//  Test final 10.08 · S-077 — LA CLOCHE DEMANDAIT DE CONFIRMER UNE SCHICHT
//  DÉJÀ ANNULÉE.
//
//  Mesuré en production sur l'écran de Dorian Hellmann, une minute après
//  l'annulation de FINALTEST-BAU-007 (mercredi 12.08). Son PLAN était juste :
//  pastille STORNIERT, boutons Bestätigen/Ablehnen retirés. Sa CLOCHE portait
//  les deux lignes, toutes deux dans « ZU ERLEDIGEN » :
//
//      Baustelle storniert     · « Dieser Einsatz findet nicht statt. »
//      Neue Schicht zugewiesen · « bitte bestätigen. »  [✓ Bestätigen] [✕ Ablehnen]
//
//  Deux points de sortie, une seule règle appliquée.
// ============================================================
import { describe, it, expect } from "vitest";
import { veralteteSchichtNotifs, VERALTET_BEI_STORNO, stornoNotifikationen } from "../modules/notifications/ereignisse.js";
import { aktionenFuer } from "../modules/notifications/logic.js";

const ZIEL = { weekTag: "10.08-16.08.26", block: 2, tag: 2 };
const mk = (id, typ, ziel) => ({ id, typ, an: "ma:dorian-hellmann", ziel: { tab: "plan", ...ziel } });

const LISTE = [
  mk("n1", "schicht_zuweisung", ZIEL),                                   // la Schicht annulée
  mk("n2", "baustelle_storniert", ZIEL),                                 // le message d'annulation
  mk("n3", "schicht_zuweisung", { ...ZIEL, tag: 1 }),                     // le MARDI — intact
  mk("n4", "schicht_zuweisung", { ...ZIEL, block: 0 }),                   // un AUTRE chantier
  mk("n5", "schicht_zuweisung", { ...ZIEL, weekTag: "03.08-09.08.26" }),  // une AUTRE semaine
  mk("n6", "schicht_aenderung", ZIEL),                                    // « neu bestätigen » — sans objet aussi
  mk("n7", "material_ausgegeben", ZIEL),                                  // rien à voir : le matériel est sorti
];

describe("S-077 · ce qui n'a plus d'objet se retire", () => {
  it("① retire la demande de confirmation ET le « neu bestätigen » de CETTE Schicht", () => {
    expect(veralteteSchichtNotifs(LISTE, ZIEL).sort()).toEqual(["n1", "n6"]);
  });

  it("② ne touche ni au mardi, ni à l'autre chantier, ni à l'autre semaine", () => {
    const ids = veralteteSchichtNotifs(LISTE, ZIEL);
    for (const intact of ["n3", "n4", "n5"]) expect(ids).not.toContain(intact);
  });

  it("③ ne retire pas le message d'annulation lui-même — c'est lui qui doit rester", () => {
    expect(veralteteSchichtNotifs(LISTE, ZIEL)).not.toContain("n2");
  });

  it("④ ne touche pas à ce qui a survécu à l'annulation : le matériel déjà sorti", () => {
    expect(veralteteSchichtNotifs(LISTE, ZIEL)).not.toContain("n7");
  });

  it("⑤ une cible incomplète ne retire RIEN — jamais de purge à l'aveugle", () => {
    expect(veralteteSchichtNotifs(LISTE, {})).toEqual([]);
    expect(veralteteSchichtNotifs(LISTE, { weekTag: "10.08-16.08.26" })).toEqual([]);
    expect(veralteteSchichtNotifs(LISTE, { block: 2, tag: 2 })).toEqual([]);
    expect(veralteteSchichtNotifs(LISTE, null)).toEqual([]);
  });

  it("⑥ tient sur une liste vide, absente, ou pleine de trous", () => {
    expect(veralteteSchichtNotifs([], ZIEL)).toEqual([]);
    expect(veralteteSchichtNotifs(null, ZIEL)).toEqual([]);
    expect(veralteteSchichtNotifs([null, {}, { typ: "schicht_zuweisung" }], ZIEL)).toEqual([]);
  });

  it("⑦ compare les indices comme des NOMBRES — bloc 2 et « 2 » sont le même bloc", () => {
    const texte = [mk("s1", "schicht_zuweisung", { weekTag: "10.08-16.08.26", block: "2", tag: "2" })];
    expect(veralteteSchichtNotifs(texte, ZIEL)).toEqual(["s1"]);
  });

  it("⑧ c'est bien la demande de confirmation qui portait les boutons actifs", () => {
    // La preuve du défaut : sans retrait, la cloche proposait ces deux actions.
    //
    // 16.08 (n°191) — ce test dépendait de l'HORLOGE. `ZIEL` vise le mercredi
    // 12.08.26 ; écrit quand cette semaine était encore devant, il est passé au
    // rouge le jour où elle est devenue du passé, parce que les actions à
    // échéance tombent désormais une fois le jour révolu. Le banc avait raison
    // sur le fond et tort sur sa date : on fige donc le « maintenant » AU SEIN
    // de la semaine visée. Un banc qui change de verdict avec le calendrier ne
    // mesure pas une structure — il mesure la date du jour.
    const IN_DER_WOCHE = new Date(2026, 7, 11);   // mardi 11.08.26
    const actions = aktionenFuer(mk("n1", "schicht_zuweisung", ZIEL),
      { now: IN_DER_WOCHE }).map((a) => a.kind);
    expect(actions).toContain("bestaetigen");
    expect(actions).toContain("ablehnen");
    expect(VERALTET_BEI_STORNO).toContain("schicht_zuweisung");
  });
});

// ============================================================
//  Et les deux manques du message d'annulation lui-même, mesurés sur la
//  même cloche : il arrivait SANS ciblage (clic → le plan, pas la Schicht)
//  et SANS id (trois bascules = trois messages identiques empilés).
// ============================================================
describe("S-077 · le message d'annulation sait où il pointe, et ne s'empile pas", () => {
  const EINS = [
    { id: "10.08-16.08.26_2_2_0", name: "Dorian Hellmann", baustelle: "FINALTEST-BAU-007" },
    { id: "10.08-16.08.26_2_2_1", name: "FINALTEST-MA-04", baustelle: "FINALTEST-BAU-007" },
  ];
  const IDS = { "Dorian Hellmann": "dorian-hellmann", "FINALTEST-MA-04": "fx12lpp" };
  const maId = (n) => IDS[n];
  const ZIEL_FEIN = { wi: 1, weekTag: "10.08-16.08.26", block: 2, tag: 2 };

  it("⑨ un message par personne planifiée, jamais de diffusion", () => {
    const out = stornoNotifikationen(EINS, "Storniert", maId, null, ZIEL_FEIN);
    expect(out.map((n) => n.an).sort()).toEqual(["ma:dorian-hellmann", "ma:fx12lpp"]);
  });

  it("⑩ chaque message porte les coordonnées exactes de SA Schicht", () => {
    const [n] = stornoNotifikationen(EINS, "Storniert", maId, null, ZIEL_FEIN);
    expect(n.ziel).toMatchObject({ tab: "plan", weekTag: "10.08-16.08.26", block: 2, tag: 2 });
  });

  it("⑪ l'id est déterministe : ré-annuler REMPLACE au lieu d'empiler", () => {
    const a = stornoNotifikationen(EINS, "Storniert", maId, null, ZIEL_FEIN);
    const b = stornoNotifikationen(EINS, "Storniert", maId, null, ZIEL_FEIN);
    expect(a.map((n) => n.id)).toEqual(b.map((n) => n.id));
    expect(a[0].id).toBe("baustelle-storniert:dorian-hellmann:10.08-16.08.26:2:2");
  });

  it("⑫ une AUTRE Schicht garde son propre message", () => {
    const mardi = stornoNotifikationen(EINS, "Storniert", maId, null, { ...ZIEL_FEIN, tag: 1 });
    const mittwoch = stornoNotifikationen(EINS, "Storniert", maId, null, ZIEL_FEIN);
    expect(mardi[0].id).not.toBe(mittwoch[0].id);
  });

  it("⑬ sans coordonnées, pas d'id inventé — l'ancien comportement tient", () => {
    const out = stornoNotifikationen(EINS, "Storniert", maId, null);
    expect(out[0].id).toBeUndefined();
    expect(out[0].ziel).toEqual({ tab: "plan" });
  });

  it("⑭ un statut qui n'est pas une annulation ne produit toujours rien", () => {
    expect(stornoNotifikationen(EINS, "Problem", maId, null, ZIEL_FEIN)).toEqual([]);
    expect(stornoNotifikationen(EINS, "Erfolgreich", maId, null, ZIEL_FEIN)).toEqual([]);
  });
});
