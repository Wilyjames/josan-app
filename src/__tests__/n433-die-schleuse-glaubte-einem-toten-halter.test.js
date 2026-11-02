// ============================================================
//  n°433 · L'ECLUSE CROYAIT UN PORTEUR MORT SUR PAROLE.
//
//  MESURE QUI L'A PROVOQUE (01.09, tick de jugement sur le dossier
//  « neuf rubriques rendues vertes sans ecran ») : le verrou CHROME
//  etait tenu par `fahrer-23860`, pose a 18:44. A 19:02 le processus
//  23860 etait MORT — verifie a la machine — et pourtant l'ecluse
//  repondait « tenue » : `schleuseVerdikt` ne juge que l'AGE. Le tick
//  suivant a donc attendu vingt-cinq minutes un navigateur que plus
//  personne ne tenait.
//
//  POURQUOI C'EST EXACTEMENT LE DEFAUT DU DOSSIER. L'ecluse a ete
//  posee pour que six mesureurs ne lancent pas six Chrome sur 7,2 Go —
//  c'est-a-dire pour que plus aucune rubrique ne soit rendue « verte »
//  faute de memoire. Une ecluse qui garde la porte fermee sur un mort
//  produit le MEME manque par l'autre bout : la fenetre passe, la
//  rubrique n'est pas jouee.
//
//  ET LA MEME FAMILLE QU'UN PORT OUVERT (17.08) : un fichier de verrou
//  ne prouve pas un porteur vivant, comme un port ouvert ne prouvait
//  pas un navigateur vivant. On demande au SERVICE, pas au canal.
//
//  LA FORME DU CORRECTIF. `schleuseVerdikt` reste PUR : la liveness est
//  INJECTEE (`lebtPid`), jamais lue depuis logik.mjs. Et le sens du
//  doute est choisi : seul un `false` EXPLICITE libere. Un `null` (« je
//  ne sais pas ») laisse le verrou tenu — se tromper vers l'attente
//  coute des minutes, se tromper vers la reprise lance deux Chrome sur
//  une machine qui n'en supporte qu'un.
// ============================================================
import { describe, it, expect } from "vitest";
import { schleuseVerdikt } from "../../scripts/v10/moteur/logik.mjs";

const JETZT = Date.parse("2026-09-01T19:02:00Z");
const FRISCH = { wer: "fahrer-23860", pid: 23860, seit: "2026-09-01T18:44:02Z" };

describe("n°433 · l'ecluse ne croit plus un porteur mort sur parole", () => {
  it("① sans juge de vie, rien ne change : un verrou frais reste tenu", () => {
    const v = schleuseVerdikt(FRISCH, JETZT, 25);
    expect(v.frei).toBe(false);
    expect(v.wer).toBe("fahrer-23860");
    expect(v.alterMin).toBe(18);
  });

  it("② LE DEFAUT : un porteur MORT tenait encore la porte fermee", () => {
    const v = schleuseVerdikt(FRISCH, JETZT, 25, () => false);
    expect(v.frei, "un verrou de 18 min pose par un processus mort doit etre repris").toBe(true);
    expect(v.verwaist).toBe(true);
    expect(String(v.grund)).toMatch(/mort/i);
    expect(String(v.grund), "le motif nomme le pid mesure — un refus, comme une reprise, exige son motif")
      .toMatch(/23860/);
  });

  it("③ le doute ne libere pas : `null` (pid inconnu, pid absent) laisse tenu", () => {
    expect(schleuseVerdikt(FRISCH, JETZT, 25, () => null).frei).toBe(false);
    expect(schleuseVerdikt(FRISCH, JETZT, 25, () => undefined).frei).toBe(false);
    expect(schleuseVerdikt({ wer: "sans-pid", seit: FRISCH.seit }, JETZT, 25, () => false).frei,
      "sans pid ecrit, il n'y a personne a interroger — on attend l'age").toBe(false);
  });

  it("④ le juge de vie n'est INTERROGE que sur un verrou par ailleurs tenu", () => {
    const gefragt = [];
    const juge = (pid) => { gefragt.push(pid); return true; };
    // libre : pas de fichier
    expect(schleuseVerdikt(null, JETZT, 25, juge).frei).toBe(true);
    // deja orphelin par l'age
    const alt = { wer: "x", pid: 111, seit: "2026-09-01T18:00:00Z" };
    expect(schleuseVerdikt(alt, JETZT, 25, juge).verwaist).toBe(true);
    expect(gefragt, "ni le verrou absent ni le verrou perime n'ont besoin d'un juge de vie").toEqual([]);
    schleuseVerdikt(FRISCH, JETZT, 25, juge);
    expect(gefragt).toEqual([23860]);
  });

  it("⑤ un juge de vie qui explose ne rend pas la maison inutilisable", () => {
    const v = schleuseVerdikt(FRISCH, JETZT, 25, () => { throw new Error("acces refuse"); });
    expect(v.frei, "on ne sait pas : on attend, comme avant le correctif").toBe(false);
  });
});
