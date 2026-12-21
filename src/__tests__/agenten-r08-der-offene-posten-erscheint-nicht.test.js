// ============================================================
//  R08 · A6 — LE POSTE OUVERT NE PARAIT PAS. LA PORTE DU PLANNING EST CLOSE.
//
//  MESURE A L'ECRAN, EN PRODUCTION (03.09.2026, profil einsatzleiter,
//  docs/AUTOPILOT/V10/R08-A6-REPETITION.json, cliche
//  r08-a6-p0-apres-plus-mitarbeiter.jpeg) : Kasten « P-R08-A6 » cree, jour
//  « Mo » actif, un clic sur « + Mitarbeiter » — et la table d'equipe reste
//  VIDE. `lignes_a_l_ecran: []`, `offen_sur_la_carte: 0`. Il n'existe aucun
//  champ ou taper un nom : on ne peut plus planifier personne.
//
//  CAUSE. Q25 (K-1429/K-1430, tranchee par Proprietaire le 02.09) a retire le
//  pre-choix de la fonction : `addP` ne pose plus que `leereZelle()`, dont
//  tous les champs sont vides. Or le corps de la table (App.jsx) filtre
//  chaque ligne par
//      const has = clean(pd.gemeldet)||clean(pd.abgerechnet)||clean(pd.funktion);
//      if(!has) return null;
//  Ce filtre est NECESSAIRE — `b.pers` est commun aux sept jours, sans lui
//  chaque jour montrerait les lignes de tous les autres. Mais avant Q25 la
//  fonction pre-choisie (« 100 SI ») rendait `has` vrai a la naissance ; en la
//  retirant, la ligne neuve est devenue invisible. La decision de Proprietaire
//  reste juste (« le selecteur porte deja son "— Funktion —" vide ») : elle
//  supposait la ligne VISIBLE. C'est son execution qui etait incomplete.
//
//  POURQUOI LE BANC DE Q25 N'A RIEN VU (der-offene-posten-erbt-keine-funktion,
//  5/5 vert) : ses assertions ④ et ⑤ verifient que l'ecran SAIT montrer une
//  ligne sans fonction — l'option vide du selecteur, le « — » de la carte.
//  Toutes deux vraies. Le filtre qui empeche la ligne d'ARRIVER jusqu'a elles
//  se tient entre les deux, et personne ne le regardait. K-1430 l'avait ecrit
//  lui-meme : « RESTE : la preuve d'ecran en production ».
//
//  LA REGLE, telle qu'elle doit etre : une ligne parait le jour ou elle porte
//  quelque chose, OU le jour ou le planificateur vient de l'ouvrir. Un poste
//  ouvert est un fait de l'ecran, pas une donnee de plus — il ne s'ecrit pas
//  dans la semaine, il vit tant que l'ecran le montre.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";
import { zeileSichtbarAmTag, leereZelle } from "../modules/einsatzsteuerung/logic.js";

const APP = readFileSync(join(process.cwd(), "src", "legacy", "App.jsx"), "utf8");

describe("R08/A6 — le poste ouvert parait le jour ou on l'ouvre", () => {
  it("① une cellule VIDE que l'on vient d'ouvrir se montre — c'est le defaut mesure a l'ecran", () => {
    expect(zeileSichtbarAmTag(leereZelle(), true)).toBe(true);
  });

  it("② la meme cellule vide, NON ouverte ce jour-la, reste cachee (les sept jours partagent `pers`)", () => {
    expect(zeileSichtbarAmTag(leereZelle(), false)).toBe(false);
    expect(zeileSichtbarAmTag(null, false)).toBe(false);
    expect(zeileSichtbarAmTag(undefined, false)).toBe(false);
  });

  it("③ une cellule qui porte quelque chose se montre sans qu'on l'ait ouverte a l'instant", () => {
    expect(zeileSichtbarAmTag({ ...leereZelle(), gemeldet: "P-R01-VOLLZEIT" }, false)).toBe(true);
    expect(zeileSichtbarAmTag({ ...leereZelle(), abgerechnet: "P-R01-VOLLZEIT" }, false)).toBe(true);
    expect(zeileSichtbarAmTag({ ...leereZelle(), funktion: "100 SI" }, false)).toBe(true);
    // Q25 tient : rien ici ne remet une fonction dans la cellule neuve.
    expect(leereZelle().funktion).toBe("");
  });

  it("④ l'ecran ne juge plus la ligne par un filtre inline : il appelle la regle", () => {
    expect(APP).toMatch(/zeileSichtbarAmTag\(/);
    expect(APP, "l'ancien filtre inline ne doit plus decider seul")
      .not.toMatch(/const has=clean\(pd\.gemeldet\)\|\|clean\(pd\.abgerechnet\)\|\|clean\(pd\.funktion\);if\(!has\)return null;/);
  });

  it("⑤ « + Mitarbeiter » declare la ligne qu'il vient d'ouvrir — sinon elle naitrait invisible", () => {
    // Le corps entier de addP (jusqu'à sa fermeture « \n  };») : la garde AUDIT
    // PLANUNG 08.12 (#30) posée en tête a poussé setFrischeZeilen au-delà des
    // 420 premiers caractères — la règle protégée, elle, n'a pas bougé.
    const debutAddP = APP.indexOf("const addP=");
    const addP = APP.slice(debutAddP, APP.indexOf("\n  };", debutAddP));
    expect(addP.length).toBeLessThan(1200);
    expect(addP).toMatch(/frischeZeilen|setFrischeZeilen/);
    // Q25 : toujours aucune fonction pre-choisie a la naissance.
    expect(addP).not.toMatch(/FUNKTIONEN\[0\]/);
  });
});
