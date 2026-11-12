// ============================================================
//  BUGS-947 · L01 · S011-2 — L'UNTERKUNFT ETAIT LOUEE AU HOMONYME.
//
//  La cellule du plan connaît la personne EFFECTIVE de la rangée :
//  `effektiveZelle(pd)` porte son `maId`, posé par la porte d'écriture
//  (c'est « abgerechnet als »). Le code voisin (l. 10642-10667) le lit
//  bien. Celui-ci, non : il repartait du NOM, par
//  `maByName(data.stammdaten,nmw)`, qui rend LE PREMIER homonyme. Deux
//  salariés du même nom, et la maison était réservée au mauvais.
//
//  Second manque, sur la même ligne : aucune lecture du mois clos, alors
//  que tous les autres gestes de la cellule passent par `monatSperrt(d)`.
// ============================================================
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

describe("S011-2 · l'Unterkunft suit la personne effective", () => {
  it("le maId vient d'abord de la cellule, le nom n'est plus que le repli", () => {
    expect(APP).not.toContain("                      const maId=(maByName(data.stammdaten,nmw)||{}).id||null;");
    expect(APP).toContain("const maId=effektiveZelle(pd).maId||(maByName(data.stammdaten,nmw)||{}).id||null;");
  });

  //  25.10.2026 — CES DEUX CLAUSES EPINGLAIENT LE MENU MANUEL DE LOGEMENT, et
  //  ce menu a ete RETIRE de l'Einsatztabelle le 24.10 sur l'ordre de le propriétaire
  //  (« Il doit etre enleve du Einsatztabelle, je ne sais pas a quoi il sert »,
  //  lot `dd1b366eb`). Elles cherchaient son `onChange` et son ecriture
  //  `unterkunftRepository.tagSetzen` : les deux ont disparu avec lui.
  //
  //  CE QUE LA CLAUSE VEUT DIRE N'A PAS BOUGE D'UN MOT — la personne se designe
  //  par `effektiveZelle(pd).maId` et jamais par le nom, qui rend le PREMIER
  //  homonyme ; et le mois clos se lit avant d'agir. Les gestes qui restent dans
  //  la colonne (la case 🏠 de l'Einsatzleitung, le bouton 🔍 de recherche) le
  //  font tous les deux. On mesure donc l'intention sur ce qui existe.
  //
  //  ET ON MESURE PLUS QU'AVANT : l'ancienne version prouvait qu'UNE ecriture
  //  etait gardee ; celle-ci prouve qu'il n'en reste AUCUNE de non gardee.

  it("le geste demande le mois clos, comme ses voisins", () => {
    const i = APP.indexOf("const maId=effektiveZelle(pd).maId||");
    expect(i, "le geste existe").toBeGreaterThan(-1);
    const avant = APP.slice(Math.max(0, i - 700), i);
    //  le menu etait un `onChange`, le bouton qui reste est un `onClick` : c'est
    //  la GARDE qu'on epingle, pas la sorte de poignee.
    expect(avant, "la garde du mois clos precede le geste")
      .toMatch(/on(Change|Click)=\{async[^}]*\{try\{if\(monatSperrt\(d\)\)return;/);
  });

  it("plus aucune ecriture de logement n'echappe a la garde", () => {
    //  le menu retire etait le SEUL appelant de `tagSetzen` dans l'ecran.
    expect(APP, "le menu manuel ne revient pas par la bande")
      .not.toContain("unterkunftRepository.tagSetzen(");
    //  et chaque geste restant de la colonne lit le mois clos.
    const gestes = APP.match(/on(?:Change|Click)=\{async[\s\S]{0,80}?\{try\{/g) || [];
    expect(gestes.length, "des gestes asynchrones existent bien dans l'ecran").toBeGreaterThan(0);
    //  on designe chaque geste par son ANCRE, unique, et pas par une classe
    //  CSS : « k2-marke » attrape d'abord le conteneur « k2-marken ».
    for (const g of ['data-anker="wochenplan.unterkunft-berechtigt"', "Unterkunft suchen lassen"]) {
      const i = APP.indexOf(g);
      expect(i, `${g} est dans l'ecran`).toBeGreaterThan(-1);
      const fenetre = APP.slice(i, i + 1400);
      expect(fenetre, `${g} : le mois clos est lu`).toContain("monatSperrt(d)");
      expect(fenetre, `${g} : la personne vient de la cellule, pas du nom`).toContain("effektiveZelle(pd).maId");
    }
  });
});
