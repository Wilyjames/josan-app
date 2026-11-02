// ============================================================
//  E6 · U6.2 — REJOUER UNE PAR UNE, PAR LE CHEMIN NORMAL.
//
//  Contrat, verbatim :
//
//      « `Übernehmen` rejoue les actions UNE PAR UNE via le chemin normal :
//        droits, contrôles, impacts, Verlauf, notifications. Les actions
//        devenues impossibles doivent être SIGNALÉES. »
//
//  CE QUE « PAR LE CHEMIN NORMAL » INTERDIT. La tentation, en appliquant
//  vingt actions d'un coup, est de court-circuiter les vérifications
//  « puisqu'on a déjà vérifié pendant la simulation ». Deux choses rendent ce
//  raisonnement faux :
//   · la simulation a pu être faite hier, et le monde a bougé ;
//   · surtout, une vérification qu'on saute une fois est une vérification qui
//     n'existe plus. Il y a alors DEUX chemins d'écriture — celui qui
//     contrôle et celui qui se dépêche — et c'est la famille que U0.2 a
//     fermée au prix d'une refonte.
//
//  ET RIEN NE DISPARAÎT EN SILENCE. Un `Übernehmen` qui applique 17 actions
//  sur 20 sans dire lesquelles ni pourquoi laisse le planificateur croire
//  qu'il a fait ce qu'il voulait — et c'est exactement au moment où il ferme
//  l'écran que ça compte.
//
//  Ce banc verrouille la FAMILLE :
//
//   F1  cette unité n'applique RIEN : elle rend un verdict.
//   F2  la porte de U0.2 est APPELÉE, pas réimplémentée.
//   F3  une cellule qui a bougé → `veraltet`, avec ce qu'on avait vu.
//   F4  la porte refuse → `gesperrt`, avec ses motifs.
//   F5  RIEN ne disparaît : les quatre listes existent toujours, et leur
//       somme égale le total.
//   F6  retirer quelqu'un ne demande pas d'autorisation de planification —
//       on ne bloque pas la réparation de ce qui est cassé.
//   F7  le compte-rendu dit ce qui n'est PAS passé, pas seulement ce qui
//       est passé.
//   F8  sans lecteur de cellule, on ne déclare rien périmé (on ne juge pas
//       ce qu'on ne peut pas voir).
// ============================================================
import { describe, it, expect } from "vitest";
import {
  AKTION_ART, UEBERNAHME, simulationAnlegen, aktionVerdikt,
  uebernahmePlan, uebernahmeBericht,
} from "../logic.js";

const A = (o) => ({ art: AKTION_ART.ZUWEISEN, bi: 0, pi: 1, tag: 2, vorher: "", ...o });

/** Le monde tel qu'il est MAINTENANT. */
const monde = (cellules) => (bi, pi, tag) => cellules[`${bi}:${pi}:${tag}`] || "";
/** La porte U0.2, dans sa forme reelle : `{erlaubt, gruende}`. */
const porteOuverte = () => ({ erlaubt: true, gruende: [] });
const porteFermee = (gruende) => () => ({ erlaubt: false, gruende });

describe("U6.2 — rejouer une par une, par le chemin normal", () => {
  it("F1 · cette unité n'applique rien", () => {
    // Elle rend un VERDICT. L application passe par le chemin d ecriture
    // reel — que U6.5 sortira d App.jsx, pas avant et pas ici.
    const cellules = { "0:1:2": "" };
    const avant = JSON.stringify(cellules);
    const sim = simulationAnlegen({ aktionen: [A({ wert: "Anna" })] });
    const p = uebernahmePlan(sim, { lesen: monde(cellules), tuer: porteOuverte });
    expect(p.anwendbar).toHaveLength(1);
    expect(JSON.stringify(cellules), "le monde n'a pas bouge").toBe(avant);
  });

  it("F2 · la porte de U0.2 est APPELÉE, pas réimplémentée", () => {
    // On ne verifie pas « est-ce que ca marche » — on verifie QUE LA PORTE
    // EST CONSULTEE. Une unite qui rejugerait elle-meme creerait le deuxieme
    // chemin d ecriture que U0.2 a supprime.
    const vus = [];
    const espion = (wert, tag) => { vus.push({ wert, tag }); return { erlaubt: true }; };
    aktionVerdikt(A({ wert: "Anna", tag: 4 }), { tuer: espion });
    expect(vus, "la porte doit etre interrogee").toHaveLength(1);
    expect(vus[0]).toEqual({ wert: "Anna", tag: 4 });
  });

  it("F3 · une cellule qui a bougé → `veraltet`, avec ce qu'on avait vu", () => {
    const cellules = { "0:1:2": "Carla" };            // quelqu un est passe
    const v = aktionVerdikt(A({ wert: "Anna", vorher: "" }),
      { lesen: monde(cellules), tuer: porteOuverte });
    expect(v.stand).toBe(UEBERNAHME.VERALTET);
    expect(v.gesehen, "ce que la simulation avait vu").toBe("");
    expect(v.jetzt, "ce qu'il y a maintenant").toBe("Carla");
  });

  it("F4 · la porte refuse → `gesperrt`, avec ses motifs", () => {
    const v = aktionVerdikt(A({ wert: "Anna" }),
      { lesen: monde({}), tuer: porteFermee(["dokument", "abwesend"]) });
    expect(v.stand).toBe(UEBERNAHME.GESPERRT);
    expect(v.gruende, "sans motif, un refus ne se repare pas")
      .toEqual(["dokument", "abwesend"]);
  });

  it("F5 · RIEN ne disparaît : la somme des listes égale le total", () => {
    const cellules = { "0:2:2": "Carla" };            // la 2e a bouge
    const sim = simulationAnlegen({ aktionen: [
      A({ wert: "Anna" }),
      A({ pi: 2, wert: "Bernd", vorher: "" }),        // -> veraltet
      A({ pi: 3, wert: "GESPERRT" }),
    ] });
    const tuer = (wert) => ({ erlaubt: wert !== "GESPERRT", gruende: ["dokument"] });
    const p = uebernahmePlan(sim, { lesen: monde(cellules), tuer });
    expect(p.gesamt).toBe(3);
    expect(p.anwendbar.length + p.veraltet.length + p.gesperrt.length + p.ungueltig.length)
      .toBe(p.gesamt);
    expect(p.anwendbar).toHaveLength(1);
    expect(p.veraltet).toHaveLength(1);
    expect(p.gesperrt).toHaveLength(1);
    // les quatre listes existent MEME vides
    for (const k of ["anwendbar", "veraltet", "gesperrt", "ungueltig"])
      expect(Array.isArray(p[k]), k).toBe(true);
  });

  it("F6 · retirer quelqu'un ne demande pas d'autorisation de planification", () => {
    // On ne bloque pas une LIBERATION de place parce que la personne est
    // absente — ce serait refuser de reparer precisement ce qui est casse.
    const v = aktionVerdikt(
      { art: AKTION_ART.ENTFERNEN, bi: 0, pi: 1, tag: 2, wert: "", vorher: "Anna" },
      { lesen: monde({ "0:1:2": "Anna" }), tuer: porteFermee(["abwesend"]) });
    expect(v.stand, "retirer reste possible").toBe(UEBERNAHME.ANWENDBAR);
  });

  it("F7 · le compte-rendu dit ce qui n'est PAS passé", () => {
    const cellules = { "0:2:2": "Carla" };
    const sim = simulationAnlegen({ aktionen: [
      A({ wert: "Anna" }), A({ pi: 2, wert: "Bernd" }), A({ pi: 3, wert: "GESPERRT" }),
    ] });
    const tuer = (wert) => ({ erlaubt: wert !== "GESPERRT", gruende: [] });
    const txt = uebernahmeBericht(uebernahmePlan(sim, { lesen: monde(cellules), tuer }));
    expect(txt).toContain("1/3");
    expect(txt, "ce qui a bouge doit se dire").toMatch(/inzwischen geändert/);
    expect(txt, "ce qui est refuse aussi").toMatch(/nicht mehr möglich/);

    // …et quand TOUT passe, on ne fabrique pas d'alarme
    const tout = uebernahmeBericht(uebernahmePlan(
      simulationAnlegen({ aktionen: [A({ wert: "Anna" })] }),
      { lesen: monde({}), tuer: porteOuverte }));
    expect(tout).toBe("1/1 übernommen");
  });

  it("F8 · sans lecteur de cellule, on ne déclare rien périmé", () => {
    // On ne juge pas ce qu'on ne peut pas voir — meme doctrine que U3.2.
    const v = aktionVerdikt(A({ wert: "Anna", vorher: "Bernd" }), { tuer: porteOuverte });
    expect(v.stand).toBe(UEBERNAHME.ANWENDBAR);
    // …et une action malformee reste refusee
    expect(aktionVerdikt(null, {}).stand).toBe(UEBERNAHME.UNGUELTIG);
  });
});
