// ===========================================================================
//  SIM5 O1 · LE JOURNAL PARLE LA LANGUE DE QUI LE LIT — 23.10.2026
//
//  POURQUOI CE BANC EXISTE, ET C EST UNE ERREUR DE MOI QUI L A FAIT NAITRE.
//  J avais route un rouge disant que le code `qm_nachgefasst` « n a pas de
//  libelle dans AKTION_LABEL ». C est FAUX : il en a un (aktionen.js:363,
//  « QM hat nachgefasst »). J avais mesure ma branche et pas le train. Mais
//  en le verifiant, le VRAI defaut est apparu, juste a cote : le libelle
//  existe et n est une CLE DANS AUCUNE DES CINQ LANGUES. Son voisin immediat
//  `nachfass_bestaetigt` l est. Une ligne du Verlauf sortait donc en allemand
//  nu pour un lecteur francais, turc, polonais ou roumain.
//
//  CE QUE LA MESURE DONNE (tete sim5/korrektur-o1 fusionnee avec le train 3) :
//  677 codes dans `AKTION_LABEL`, et DEUX muets seulement — `qm_nachgefasst`
//  et `einsatz_freigabe_entfallen`. La maison tient donc deja cette regle a
//  675/677 : elle n est pas inventee ici, elle est RENDUE EXIGIBLE.
//
//  LA FORME EST UN CRAN, PAS UN GEL. Le banc COMPTE les muets et interdit d en
//  ajouter ; il ne fige ni leur nombre ni leurs noms. Un libelle pose demain
//  sans ses cinq langues fait rougir celui qui le pose — et personne ne
//  devient rouge en REPARANT, puisque reparer fait baisser le compte.
//  i18n est mon perimetre (PERIMETRES-SIM5.md:92, mes cles en fin de bloc) :
//  les dix cles qui ferment ces deux-la sont posees dans le meme commit.
// ===========================================================================
import { describe, it, expect } from "vitest";
import auto from "../i18n.auto.js";
import { AKTION_LABEL } from "../modules/verlauf/aktionen.js";

const LANGUES = ["fr", "en", "tr", "pl", "ro"];

/** Les libelles muets, releves SUR LA TABLE et jamais sur une liste recopiee :
 *  un code ajoute demain entre dans la mesure sans qu on touche au banc
 *  (faute n°97 — « un deuxieme calcul de la meme regle »). */
const muets = () => Object.keys(AKTION_LABEL).filter((code) => {
  const texte = AKTION_LABEL[code];
  return typeof texte === "string" && texte
    && LANGUES.some((l) => !auto[l] || !auto[l][texte]);
});

describe("le journal parle la langue de qui le lit", () => {
  it("① la table et le dictionnaire sont bien tous les deux lisibles", () => {
    // Sans cette clause, un import casse rendrait les suivantes vertes pour
    // de mauvaises raisons : zero muet sur zero code n est pas une preuve.
    expect(Object.keys(AKTION_LABEL).length, "la table des libelles du Verlauf")
      .toBeGreaterThan(600);
    for (const l of LANGUES)
      expect(Object.keys(auto[l] || {}).length, "le bloc " + l).toBeGreaterThan(13000);
  });

  it("② CRAN — aucune action du journal ne sort en allemand nu", () => {
    expect(muets(), "libelle du Verlauf sans ses cinq langues").toEqual([]);
  });

  it("③ les cinq langues disent vraiment quelque chose d autre que l allemand", () => {
    // Une cle qui se recopie elle-meme passerait la clause ② sans rien
    // traduire. On le verifie sur les deux que ce commit ferme.
    for (const code of ["qm_nachgefasst", "einsatz_freigabe_entfallen"]) {
      const texte = AKTION_LABEL[code];
      expect(texte, "le libelle " + code + " existe dans la table").toBeTruthy();
      for (const l of LANGUES)
        expect(auto[l][texte], code + " en " + l).not.toBe(texte);
    }
  });

  it("④ et le voisin qui m a mis sur la piste n a pas bouge", () => {
    // `nachfass_bestaetigt` etait deja une cle : c est en le comparant a
    // `qm_nachgefasst` que le muet s est vu. Il reste la temoin de la regle.
    const voisin = AKTION_LABEL.nachfass_bestaetigt;
    expect(voisin).toBe("Belegung nachgefasst — weiterhin aktuell");
    for (const l of LANGUES) expect(auto[l][voisin]).toBeTruthy();
  });
});
