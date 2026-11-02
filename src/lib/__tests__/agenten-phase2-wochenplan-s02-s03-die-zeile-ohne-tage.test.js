// ============================================================
//  05.09.2026 · S02 / S03 — LA LIGNE D'EINSATZ QUI PERDAIT SES JOURS,
//  ET LE NOM QUI REVENAIT VIDE.
//
//  CE QUE L'ŒIL A MESURÉ (docs/AUTOPILOT/V10/FEHLER-GESEHEN-2026-09-05.md,
//  S01 puis S02 et S03, mot pour mot) :
//
//    « Wochenplan — champ Name/GEMELDET ALS d'une ligne d'Einsatz du
//      Kasten … attendu : le nom saisi (ex. Ali Demir) persiste après
//      rechargement, comme le font le select Funktion et la case Auto de
//      la même ligne · lu : le champ revient vide après rechargement, sans
//      message d'erreur, reproduit par 3 méthodes de saisie différentes et
//      des attentes allant jusqu'à 7 s »
//
//  et, en cascade, TOUT S02 et TOUT S03 : « 0 ligne Marek/Piotr disponible
//  à confirmer — aucun Einsatz nommé n'existe (défaut amont) ».
//
//  LA CAUSE, LUE DANS LE CODE. `emptyBlock()` PROMET sept cases par ligne
//  de personnel (`leereZeile`, einsatzsteuerung/logic.js) et toute la
//  maison lit `pers[pi].perDay[d]` de 0 à 6 sans un mot : la colonne
//  « GEMELDET ALS » du Wochenplan, `zeileSichtbarAmTag`, `weekEinsaetze`,
//  `weekToRows`. La RELECTURE, elle, restituait exactement la longueur
//  STOCKÉE. Le remède du 05.09 pour S60 avait complété `titles` et `days` à
//  sept — « la relecture rend la forme que la maison promet » — et s'était
//  arrêté aux lignes de personnel.
//
//  Une ligne relue plus courte que sept — semis, import ancien, écriture
//  hors repository, exactement les sources que S60 nomme — rendait donc
//  `perDay[d]` INDÉFINI pour les jours manquants, avec DEUX effets :
//    · la ligne DISPARAISSAIT de la table du jour (`zeileSichtbarAmTag`
//      d'un `undefined` est faux) ;
//    · l'écriture d'un nom sur ce jour partait dans
//      `Object.assign(undefined, patch)` — une exception levée DANS
//      l'updater de `setData` (App.jsx `setP`, dernière ligne). Le nom tapé
//      n'atteignait jamais le magasin, et le champ (StabilesFeld, depuis
//      S01) revenait donc VIDE : la signature d'échec mesurée.
//
//  CE BANC MESURE la porte réelle de sérialisation — `packWeek` /
//  `unpackWeek` de `lib/woche.js` — et rejoue le geste EXACT de `setP` sur
//  l'objet relu. Rien n'est simulé : la fonction sous test est celle que le
//  démarrage, la synchro temps réel et le repository appellent.
// ============================================================
import { describe, it, expect } from "vitest";
import { packWeek, unpackWeek, emptyBlock, weekEinsaetze, blockHatEinsatz } from "../woche.js";
import { leereZeile, zeileSichtbarAmTag } from "../../modules/einsatzsteuerung/logic.js";

const MONTAG = "2026-09-07T00:00:00.000Z";

/** Une semaine STOCKÉE dont la ligne de personnel n'a que trois jours —
 *  la forme exacte qu'un semis ou un import ancien laisse en base. */
const gespeichertKurz = () => ({
  tag: "07.09-13.09.26", monday: MONTAG,
  blocks: [{
    a: "", rn: "", t: ["BS-KETTE-NORD"], d: [["07:00-15:00", "KD-NORD"]],
    p: [[["100 SI", "Ali Demir", "", ""], ["100 SI", "Ali Demir", "", ""], ["100 SI", "", "", ""]]],
    m: [],
  }],
});

describe("S02/S03 · la relecture rend les SEPT jours d'une ligne d'Einsatz", () => {
  it("① une ligne stockée à trois jours revient à sept", () => {
    const w = unpackWeek(gespeichertKurz());
    const zeile = w.blocks[0].pers[0];
    expect(zeile.perDay, "la maison promet sept cases, la relecture les rend").toHaveLength(7);
    // Les trois premières sont celles du stockage, inchangées.
    expect(zeile.perDay[0].gemeldet).toBe("Ali Demir");
    expect(zeile.perDay[1].gemeldet).toBe("Ali Demir");
    expect(zeile.perDay[2].funktion).toBe("100 SI");
    // Les quatre suivantes sont des cellules VIDES, jamais `undefined`.
    for (let d = 3; d < 7; d++) {
      expect(zeile.perDay[d], `le jour ${d} existe`).toBeTruthy();
      expect(zeile.perDay[d].gemeldet).toBe("");
      expect(zeile.perDay[d].funktion).toBe("");
    }
  });

  it("② LE GESTE DE `setP` : écrire un nom sur un jour manquant ne lève plus", () => {
    const w = unpackWeek(gespeichertKurz());
    // La dernière ligne de `setP` (App.jsx), verbatim dans sa forme :
    //   mut(w=>{Object.assign(w.blocks[bi].pers[pi].perDay[d], e.patch);})
    const schreiben = (d) => Object.assign(w.blocks[0].pers[0].perDay[d],
      { gemeldet: "Marek Nowak", maId: "p-ma-marek" });
    expect(() => schreiben(4), "le jeudi d'une ligne relue courte").not.toThrow();
    expect(w.blocks[0].pers[0].perDay[4].gemeldet,
      "le nom atteint le magasin — c'est LE rouge de S01/S02/S03").toBe("Marek Nowak");
  });

  it("③ signature d'échec, en négatif : la cellule manquante FAISAIT tomber l'écriture", () => {
    // La forme d'AVANT le remède, reconstruite à la main : trois cases.
    const alt = { perDay: [{ funktion: "100 SI", gemeldet: "", abgerechnet: "", auto: "" }] };
    expect(() => Object.assign(alt.perDay[4], { gemeldet: "Marek Nowak" }),
      "c'est exactement l'exception qui mangeait la saisie").toThrow();
  });

  it("④ la ligne redevient VISIBLE le jour où on l'écrit", () => {
    const w = unpackWeek(gespeichertKurz());
    const pd = w.blocks[0].pers[0].perDay[4];
    // Avant l'écriture : rien ce jour-là, donc rien à montrer — et c'est
    // une réponse, pas une exception.
    expect(zeileSichtbarAmTag(pd)).toBe(false);
    Object.assign(pd, { gemeldet: "Marek Nowak" });
    expect(zeileSichtbarAmTag(pd), "le nom écrit se voit dans la table du jour").toBe(true);
  });

  it("⑤ le nom écrit sur le jour complété REVIENT du magasin (aller-retour réel)", () => {
    const w = unpackWeek(gespeichertKurz());
    Object.assign(w.blocks[0].pers[0].perDay[4], { gemeldet: "Marek Nowak", maId: "p-ma-marek" });
    const relu = unpackWeek(packWeek(w));
    expect(relu.blocks[0].pers[0].perDay[4].gemeldet,
      "après rechargement — la mesure exacte du scénario").toBe("Marek Nowak");
    expect(relu.blocks[0].pers[0].perDay[4].maId).toBe("p-ma-marek");
    expect(relu.blocks[0].pers[0].perDay).toHaveLength(7);
  });

  it("⑥ l'invariant « aller-retour sans perte » tient : rien n'est INVENTÉ", () => {
    const w = unpackWeek(gespeichertKurz());
    // Une cellule complétée n'a PAS de champ d'identifiant : la relecture ne
    // doit rien restituer qui n'était pas dans le stockage (doctrine U0.1).
    expect(Object.prototype.hasOwnProperty.call(w.blocks[0].pers[0].perDay[5], "maId")).toBe(false);
    const paquet = packWeek(w);
    expect(paquet.blocks[0].p[0][5], "quatre champs, pas six").toHaveLength(4);
    // Et la semaine complète reste bit à bit la même après un aller-retour.
    const voll = { tag: "07.09-13.09.26", monday: MONTAG,
      blocks: [{ ...emptyBlock(), pers: [leereZeile()] }] };
    voll.blocks[0].pers[0].perDay[2].gemeldet = "Piotr Kowal";
    expect(unpackWeek(packWeek(unpackWeek(packWeek(voll))))).toEqual(unpackWeek(packWeek(voll)));
  });

  it("⑦ les lecteurs du plan lisent la ligne complétée sans tomber", () => {
    const w = unpackWeek(gespeichertKurz());
    Object.assign(w.blocks[0].pers[0].perDay[4], { gemeldet: "Marek Nowak" });
    // Le jour porte son horaire — sans lui, aucun Einsatz ne compte (règle
    // du plan, pas de ce banc) ; ce que l'on mesure ici est que la LIGNE
    // complétée est bien lue par les lecteurs du plan.
    w.blocks[0].days[4].uhrzeit = "07:00-15:00";
    expect(blockHatEinsatz(w.blocks[0])).toBe(true);
    const eins = weekEinsaetze(w);
    expect(eins.some((e) => e.name === "Marek Nowak" && e.tag === 4),
      "l'Einsatz nommé EXISTE — la condition de tout S02 et de tout S03").toBe(true);
  });
});
