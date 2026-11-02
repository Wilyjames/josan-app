// ============================================================
//  LE PANNEAU DE SEMIS N'EST PAS POUR TOUT LE MONDE.
//
//  POURQUOI CE BANC EXISTE.
//
//  `saatSichtbar()` ne demandait qu'un paramètre d'URL. Ça se défendait tant
//  que l'outil vivait sur un poste de développement — un paramètre ne se tape
//  pas par hasard, et c'était la barrière d'INTENTION voulue.
//
//  Puis le panneau est parti EN PRODUCTION. Et il écrit dans la base réelle :
//  « Skala säen » ajoute huit chantiers et vingt-quatre personnes au plan de
//  la semaine. Une barrière d'intention ne suffit plus : une URL se colle
//  dans un message, se lit par-dessus une épaule, reste dans un historique de
//  navigateur.
//
//  Le rôle est le DROIT, le paramètre reste l'INTENTION. Les deux, ou rien.
//
//  ET LA GARDE A ÉTÉ RENDUE PURE POUR CE BANC. Elle lisait
//  `window.location.search` ; les bancs de ce dépôt tournent SANS DOM, donc
//  elle n'était vérifiable qu'au navigateur — c'est-à-dire pas vérifiée. Une
//  garde qui décide qui peut écrire dans le plan de la semaine ne peut pas
//  dépendre d'un environnement que ses tests n'ont pas.
//
//  On vérifie les DEUX directions : qu'un non-master soit refusé même AVEC le
//  paramètre, et qu'un master soit refusé SANS. Tester une seule direction
//  laisserait passer la garde qui dit toujours oui.
// ============================================================
import { describe, it, expect } from "vitest";
import { saatSichtbar } from "../saat.js";

describe("le semis n'est visible que pour master, et seulement avec ?saat=1", () => {
  it("F1 · master + ?saat=1 → visible", () => {
    expect(saatSichtbar("master", "?saat=1")).toBe(true);
    expect(saatSichtbar("master", "?a=1&saat=1&b=2")).toBe(true);
  });

  it("F2 · le paramètre SEUL ne suffit plus — aucun autre rôle ne passe", () => {
    // La liste couvre les profils qui planifient : ce sont eux qui ouvrent le
    // Wochenplan, donc eux qui verraient le panneau si la garde cédait.
    for (const r of ["chefin", "teamleiter", "einsatzleiter", "statistiker",
      "kraftstoff", "lohn", "material", "lnb", "dispo", "", null, undefined]) {
      expect(saatSichtbar(r, "?saat=1"), `« ${r} » ne doit pas voir le semis`).toBe(false);
    }
  });

  it("F3 · master SANS le paramètre → invisible", () => {
    for (const q of ["", "?", "?saat=0", "?saat=", "?autre=1", "?saatx=1"]) {
      expect(saatSichtbar("master", q), `« ${q} » ne doit rien ouvrir`).toBe(false);
    }
  });

  it("F4 · un rôle qui RESSEMBLE à master ne passe pas", () => {
    // `String(rolle) !== "master"` est une égalité stricte, pas une inclusion.
    // Ce banc fixe ce choix : le jour où quelqu'un passerait à `includes` pour
    // « être souple », « master-lesend » ou « nichtmaster » ouvriraient la
    // porte sans que personne ne le remarque.
    for (const r of ["Master", "MASTER", "master ", " master", "master-lesend",
      "nichtmaster", "submaster"]) {
      expect(saatSichtbar(r, "?saat=1"), `« ${r} » n'est pas master`).toBe(false);
    }
  });

  it("F5 · sans DOM et sans argument, elle refuse — elle ne devine pas", () => {
    // Hors navigateur il n'y a pas d'URL à lire. Le repli est le REFUS : une
    // garde qui s'ouvrirait faute d'information serait exactement l'inverse
    // d'une garde.
    expect(saatSichtbar("master")).toBe(false);
  });
});
