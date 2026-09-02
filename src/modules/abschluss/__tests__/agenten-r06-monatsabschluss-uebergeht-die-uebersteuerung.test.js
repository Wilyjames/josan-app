// ============================================================
//  R06 · LA MATRICE EST RÉGLABLE, ET LA PORTE DU MOIS NE LIT PAS LE
//  RÉGLAGE.
//
//  CE QUI L'A FAIT NAÎTRE. Le Wortlaut §14.2 a fait entrer quatorze
//  domaines dans une seule table (`SCHREIB_BEREICHE`, roles.js l.526),
//  précisément pour qu'on puisse les LIRE à un seul endroit et les
//  RÉGLER pareil : « la règle d'accès et d'écriture […] peut être
//  changée par l'administrateur, le geschäftsführer ou le chef
//  d'équipe ». `darfSchreiben(bereich, drole, overrides)` porte ce
//  troisième argument exprès.
//
//  Deux consommateurs seulement le passent — le Wochenplan et le
//  Material (App.jsx l.2373 et l.2377, `darfSchreiben("plan",drole,
//  schreibRechte)`). Le Monatsabschluss, lui, pose la question sans lui,
//  aux DEUX étages :
//
//    src/modules/abschluss/repository.js l.23
//      const rolleFehler = (rolle) => (rolle && !darfSchreiben("abschluss", rolle)
//        ? "Nur Geschaeftsfuehrung, Lohnbuchhaltung und Administrator …" : null);
//    src/modules/abschluss/components/MonatsAbschluss.jsx l.42
//      const darfSchliessen = rechteDienst.darf("abschluss", drole || "");
//
//  Or fermer un mois, c'est figer la photo de la paie (A11 : « les
//  portes d'argent n'obéissent qu'aux profils autorisés »).
//
//  CE QUI EST MESURÉ — le TEXTE des deux fichiers, et la fonction
//  `darfSchreiben` exercée avec et sans surcharge. Aucun écran rendu.
//
//  LE SCÉNARIO, dans les deux sens.
//   ① La GF ajoute la Verwaltung au domaine `abschluss` (surcharge
//      ["master","chefin","lohn","verwaltung"]). L'écran, qui ne lit pas
//      la surcharge, garde le bouton CACHÉ pour la Verwaltung : le
//      réglage n'a aucun effet, et personne ne dit pourquoi.
//   ② Elle retire la Lohnbuchhaltung (surcharge ["master","chefin"]).
//      L'écran continuerait d'afficher le bouton, et surtout le DÉPÔT
//      accepte encore `rolle:"lohn"` : `darfSchreiben("abschluss","lohn")`
//      sans surcharge vaut `true`. Le mois se ferme quand même — la
//      décision d'un administrateur est annulée par un argument manquant.
//   ③ Et le refus, quand il tombe, MENT : il énonce trois profils fixes
//      (« Nur Geschaeftsfuehrung, Lohnbuchhaltung und Administrator »)
//      alors que la table est réglable et peut en nommer d'autres.
//
//  QUATRIÈME MESURE, le même fichier : `schliessen({ …, rolle = null })`
//  — la garde ne juge QUE l'appelant qui se nomme (l.23, « rolle &&
//  … »). Un appelant qui omet `rolle` ferme le mois sans être jugé.
//  L'audit G17 le dit lui-même en commentaire ; c'est une porte laissée
//  ouverte volontairement, elle revient donc à Wilfrid.
//
//  RÈGLE MÉTIER — oui pour ④ (une garde facultative est une décision).
//  Non pour ①-③ : la table dit qu'elle est réglable, et deux étages sur
//  trois ne lisent pas le réglage.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { darfSchreiben, SCHREIB_BEREICHE } from "../../../lib/roles.js";

const REPO = readFileSync(new URL("../repository.js", import.meta.url), "utf8");
const SCHIRM = readFileSync(new URL("../components/MonatsAbschluss.jsx", import.meta.url), "utf8");
const APP = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");

/** La surcharge qu'un Administrator a le droit d'enregistrer (Wortlaut §14.2). */
const OHNE_LOHN = { abschluss: ["master", "chefin"] };
const MIT_VERWALTUNG = { abschluss: ["master", "chefin", "lohn", "verwaltung"] };

describe("R06 · garde-fou du banc — les deux étages sont bien ceux-là", () => {
  it("le dépôt pose la question sans troisième argument", () => {
    expect(REPO).toContain('darfSchreiben("abschluss", rolle)');
  });
  it("l'écran aussi", () => {
    expect(SCHIRM).toContain('rechteDienst.darf("abschluss", drole || "")');
  });
  it("SAIN — le domaine existe bien dans la table réglable, avec ses trois profils", () => {
    expect(SCHREIB_BEREICHE.abschluss.standard).toEqual(["master", "chefin", "lohn"]);
  });
  it("SAIN — la forme complète existe et vit : le Wochenplan lit la surcharge", () => {
    expect(APP).toContain('darfSchreiben("plan",drole,schreibRechte)');
  });
  it("SAIN — la surcharge fonctionne, elle : la fonction sait la lire", () => {
    expect(darfSchreiben("abschluss", "lohn")).toBe(true);
    expect(darfSchreiben("abschluss", "lohn", OHNE_LOHN)).toBe(false);
  });
});

describe("R06 · le Monatsabschluss et la matrice réglable", () => {
  it.fails("① le dépôt juge la rôle CONTRE la surcharge enregistrée", () => {
    expect(REPO).toMatch(/darfSchreiben\(\s*"abschluss"\s*,\s*rolle\s*,/);
  });

  it.fails("② l'écran cache le bouton selon la surcharge, pas selon la seule règle standard", () => {
    expect(SCHIRM).toMatch(/rechteDienst\.darf\(\s*"abschluss"[^)]*,[^)]*,/);
  });

  it.fails("③ un droit RETIRÉ par surcharge est refusé aussi au dépôt", () => {
    // Ce que le dépôt calcule vraiment (l.23) contre ce que l'administrateur a réglé.
    const wasDasDepotSagt = darfSchreiben("abschluss", "lohn");
    const wasGeregeltIst = darfSchreiben("abschluss", "lohn", OHNE_LOHN);
    expect(wasDasDepotSagt).toBe(wasGeregeltIst);
  });

  it.fails("④ un droit AJOUTÉ par surcharge passe la porte du dépôt", () => {
    const wasDasDepotSagt = darfSchreiben("abschluss", "verwaltung");
    const wasGeregeltIst = darfSchreiben("abschluss", "verwaltung", MIT_VERWALTUNG);
    expect(wasDasDepotSagt).toBe(wasGeregeltIst);
  });

  it.fails("⑤ le message de refus ne récite pas trois profils quand la table est réglable", () => {
    expect(REPO).not.toContain("Nur Geschaeftsfuehrung, Lohnbuchhaltung und Administrator");
  });

  it.fails("⑥ la garde du dépôt n'est pas facultative — un appelant sans rôle est jugé aussi", () => {
    expect(REPO).not.toMatch(/rolle\s*=\s*null/);
  });
});
