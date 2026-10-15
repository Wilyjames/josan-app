// ------------------------------------------------------------
//  K3 · LES QUATRE NOTES DU RELIQUAT, ET LE FAIT QU'ELLES NE PEUVENT PLUS
//  DISPARAÎTRE EN SILENCE (15.10.2026)
// ------------------------------------------------------------
//  Décision 3 du §12 du concept, ligne 396 : « Ce qui a un Rückweg est défait
//  par lui à l'écran, et compte comme preuve de RÜCKWEG ; LE RESTE EST INSCRIT
//  DANS L'ORACLE AVEC UNE NOTE ÉCRITE. Motif : ne rien effacer à la main, et ne
//  rien laisser que l'oracle ignore. »
//
//  La moitié écran était faite (`BEWEIS-2026-11-25.jsonl`, 10 lignes) ; la
//  moitié oracle ne l'était pas. Les quatre notes vivent dans leur source
//  relue (`RELIQUAT-SANS-RUECKWEG.json`) et l'oracle les PORTE par dérivation,
//  parce qu'une note est un JUGEMENT et non un nombre dérivé — et parce qu'un
//  fichier qui se dit « DÉRIVÉ, jamais posé » ne doit pas porter de ligne
//  écrite à la main.
//
//  CE BANC EST LE GARDIEN DE CE LIEN. Sans lui, la dérivation suivante pourrait
//  cesser de porter les notes et personne ne le verrait : l'oracle recommencerait
//  à IGNORER quatre objets, ce que la décision 3 interdit en propres termes.
// ------------------------------------------------------------
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const lire = (rel) => JSON.parse(readFileSync(fileURLToPath(new URL(rel, import.meta.url)), "utf8"));
const SOURCE = lire("../../../docs/AUTOPILOT/VT2609/LAUF-4/RELIQUAT-SANS-RUECKWEG.json");
const ORAKEL = lire("../vt2609/welt/orakel.json");

/** Les quatre objets que la phrase de répartition de M2 (RAPPORTS/M2-PHASE-E.md
 *  ligne 108) range du côté de l'oracle, nommés ici une seule fois. */
const LES_QUATRE = ["Statuts de déplacement", "Documents dérivés", "Journal", "Semaine vide KW 49"];

describe("K3 · le reliquat sans Rückweg est dans l'oracle, et nommé", () => {
  it("① la source porte les quatre notes, et chacune est complète", () => {
    expect(SOURCE.notes.map((n) => n.objet)).toEqual(LES_QUATRE);
    for (const n of SOURCE.notes) {
      // Une note qui ne dit pas CE QUE L'OBJET EST, POURQUOI il n'a pas de
      // Rückweg et QU'IL RESTE SCIEMMENT ne remplit pas la décision 3.
      expect(n.ce_que_c_est, `${n.objet} : ce que l'objet est`).toBeTruthy();
      expect(n.pourquoi_sans_rueckweg, `${n.objet} : pourquoi sans Rückweg`).toBeTruthy();
      expect(n.reste_en_place_sciemment, `${n.objet} : reste en place sciemment`).toMatch(/^Oui/);
      expect(n.ce_que_l_oracle_en_dit, `${n.objet} : ce que l'oracle en dit`).toBeTruthy();
      expect(n.valeur_mesuree, `${n.objet} : la valeur mesurée`).toBeTruthy();
      expect(n.ou, `${n.objet} : où elle vit`).toBeTruthy();
    }
  });

  it("② l'oracle les PORTE — c'est la moitié qui manquait", () => {
    const r = ORAKEL.reliquatOhneRueckweg;
    expect(r, "l'oracle du LAUF 4 doit porter le reliquat, sinon il l'ignore").toBeTruthy();
    expect(r.notes.map((n) => n.objet)).toEqual(LES_QUATRE);
    // Porté par DÉRIVATION, donc identique à la source, au caractère près.
    expect(JSON.stringify(r), "l'oracle porte la source telle quelle, sans retouche")
      .toBe(JSON.stringify(SOURCE));
  });

  it("③ Cloche et Lohnkosten NE SONT PAS notés : personne n'a tranché leur répartition", () => {
    // Le relevé de M2 leur donne un Rückweg dans son TABLEAU et ne les cite pas
    // dans sa phrase de répartition. Un objet qu'un relevé compte d'un côté et
    // oublie de l'autre est un RELEVÉ à corriger, pas un objet oublié : écrire
    // leur note figerait à l'oracle une répartition que personne n'a décidée.
    const texte = JSON.stringify(SOURCE.notes);
    for (const nom of ["Cloche", "Lohnkosten"]) {
      expect(SOURCE.notes.some((n) => n.objet === nom), `${nom} ne doit pas être noté`).toBe(false);
      expect(texte.includes(`"objet":"${nom}"`), `${nom} ne doit pas être noté`).toBe(false);
    }
    expect(SOURCE.pas_a_moi_et_pas_note_ici.objets, "et l'abstention doit être écrite, pas tacite")
      .toEqual(["Cloche", "Lohnkosten"]);
    expect(SOURCE.pas_a_moi_et_pas_note_ici.motif).toBeTruthy();
  });

  it("④ la moitié écran reste distincte de la moitié oracle", () => {
    // Un objet défait par son Rückweg ne doit PAS recevoir de note : il est une
    // preuve de RÜCKWEG, pas un reliquat. Les deux moitiés ne se recouvrent pas.
    const ecran = SOURCE.moitie_ecran_deja_faite;
    expect(ecran.lignes, "le registre d'écran porte ses dix lignes").toBe(10);
    expect(ecran.registre).toMatch(/BEWEIS-2026-11-25\.jsonl$/);
    for (const mot of ["Bestätigung", "Vorschuss", "Wochenbestätigung", "ligne en trop"]) {
      expect(SOURCE.notes.some((n) => n.objet.includes(mot)),
        `${mot} a un Rückweg : il ne se note pas`).toBe(false);
    }
  });
});
