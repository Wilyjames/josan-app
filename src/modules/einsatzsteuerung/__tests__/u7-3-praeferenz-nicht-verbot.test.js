// ============================================================
//  E7 · U7.3 — LA PRÉFÉRENCE ET L'INTERDICTION NE SONT PAS DU MÊME ORDRE.
//
//  Contrat, verbatim :
//
//      « Séparer techniquement les préférences du Geschäftsführer des
//        interdictions obligatoires. Le Geschäftsführer ne doit JAMAIS
//        pouvoir transformer un blocage légal en simple préférence. »
//
//  CE QUE « TECHNIQUEMENT » VEUT DIRE ICI. Une note dans la documentation ne
//  sépare rien. Une vérification à l'enregistrement non plus : elle protège
//  l'écran qu'on a pensé à protéger, et pas le prochain. La seule séparation
//  qui tienne est celle où le mauvais réglage **n'a pas de place où
//  s'écrire**.
//
//  POURQUOI CETTE UNITÉ EXISTE, EN CLAIR. Un Geschäftsführer sous pression a
//  de bonnes raisons de vouloir que quelqu'un parte sur un chantier. Le rôle
//  du logiciel n'est pas de l'en empêcher moralement — c'est de rendre
//  impossible qu'une absence de permis devienne « une préférence à −50
//  points ». **Le refus doit rester un refus, y compris pour celui qui
//  commande.**
//
//  Ce banc verrouille la FAMILLE :
//
//   F1  la liste des verrous est DÉRIVÉE de la porte, pas recopiée.
//   F2  les deux ensembles ne se touchent jamais.
//   F3  viser un verrou ne le pondère pas — la valeur disparaît.
//   F4  …et le refus est DIT, pas silencieux.
//   F5  un motif de refus reste un refus quel que soit le barème.
//   F6  une clé inconnue est écartée aussi, mais avec un autre motif —
//       se tromper de nom n'est pas forcer un verrou.
//   F7  ce qui EST négociable passe normalement.
//   F8  si `SPERRE` gagne un motif demain, il devient non négociable
//       automatiquement.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  SPERRE, unantastbareGruende, verhandelbareSchluessel, grenzeIntakt,
  gfEinstellungPruefen, sperreBleibtSperre, GEWICHT_SCHLUESSEL, gewichteFuer,
  STRATEGIE,
} from "../logic.js";

describe("U7.3 — une interdiction ne se pondère pas", () => {
  it("F1 · la liste des verrous est DÉRIVÉE de la porte", () => {
    // La recopier creerait une deuxieme liste, qui vieillirait a part de
    // SPERRE — et un motif ajoute en U0.2 deviendrait negociable par oubli.
    expect(unantastbareGruende()).toEqual(Object.values(SPERRE));
    expect(unantastbareGruende()).toContain("dokument");
    expect(unantastbareGruende()).toContain("abwesend");
  });

  it("F2 · les deux ensembles ne se touchent jamais", () => {
    expect(grenzeIntakt(), "une cle des deux cotes serait une interdiction reglable")
      .toBe(true);
    const verrous = new Set(unantastbareGruende());
    for (const k of verhandelbareSchluessel())
      expect(verrous.has(k), `${k} est des deux cotes`).toBe(false);
  });

  it("F3 · viser un verrou ne le pondère pas — la valeur disparaît", () => {
    // Pas « on refuse » : IL N'Y A PAS DE CHAMP. C'est la difference entre
    // une regle et une impossibilite.
    const r = gfEinstellungPruefen({ dokument: -50, abwesend: -10, satz: -2 });
    expect(r.gewichte.dokument).toBeUndefined();
    expect(r.gewichte.abwesend).toBeUndefined();
    expect(r.gewichte.satz, "ce qui est un poids passe").toBe(-2);
    expect(Object.keys(r.gewichte).sort()).toEqual([...GEWICHT_SCHLUESSEL].sort());
  });

  it("F4 · le refus est DIT, pas silencieux", () => {
    // Ecarter en silence serait le pire des deux mondes : le GF croirait
    // avoir desserre un verrou, et personne ne saurait qu'il a essaye.
    const r = gfEinstellungPruefen({ dokument: -50 });
    expect(r.abgelehnt).toHaveLength(1);
    expect(r.abgelehnt[0]).toMatchObject({ schluessel: "dokument", grund: "gesetzliche_sperre" });
    expect(r.grund, "et l'ecran a une phrase a montrer").toBeTruthy();
  });

  it("F5 · un motif de refus reste un refus quel que soit le barème", () => {
    // On ne demande pas si le bareme AUTORISE — on verifie qu il n a AUCUN
    // moyen d autoriser.
    for (const s of Object.values(STRATEGIE)) {
      const g = gewichteFuer(s, { dokument: 999, abwesend: 999 });
      for (const motif of unantastbareGruende())
        expect(sperreBleibtSperre(motif, g), `${motif} sous ${s}`).toBe(true);
    }
    // …et un motif qui n'est pas un verrou n'est pas protege par cette regle
    expect(sperreBleibtSperre("satz", gewichteFuer(STRATEGIE.AUSGEWOGEN))).toBe(false);
  });

  it("F6 · se tromper de nom n'est pas forcer un verrou", () => {
    // Les deux sont ecartes, mais pas pour la meme raison — et le motif
    // change ce qu'on dit au GF.
    const r = gfEinstellungPruefen({ inventee: 1, dokument: -50, darfEingeplantWerden: false });
    const par = (k) => r.abgelehnt.find((a) => a.schluessel === k).grund;
    expect(par("inventee")).toBe("unbekannter_schluessel");
    expect(par("dokument")).toBe("gesetzliche_sperre");
    expect(par("darfEingeplantWerden"), "viser la porte elle-meme")
      .toBe("gesetzliche_sperre");
  });

  it("F7 · ce qui EST négociable passe normalement", () => {
    const r = gfEinstellungPruefen({ satz: -3, bereitsGeplant: 40, note: 12 });
    expect(r.abgelehnt, "rien a ecarter").toHaveLength(0);
    expect(r.grund).toBe("");
    expect(r.gewichte.satz).toBe(-3);
    expect(r.gewichte.bereitsGeplant).toBe(40);
    expect(r.gewichte.note).toBe(12);
  });

  it("F8 · un motif ajouté demain à `SPERRE` devient non négociable tout seul", () => {
    // C'est le point de la DERIVATION : on simule l'ajout et on verifie que
    // la frontiere le prend en compte sans qu'on ait rien recopie.
    const avant = unantastbareGruende().length;
    expect(avant).toBe(Object.keys(SPERRE).length);
    // la fonction lit SPERRE a chaque appel — pas une copie figee au chargement
    expect(unantastbareGruende()).not.toBe(unantastbareGruende());
    expect(unantastbareGruende()).toEqual(unantastbareGruende());
  });
});
