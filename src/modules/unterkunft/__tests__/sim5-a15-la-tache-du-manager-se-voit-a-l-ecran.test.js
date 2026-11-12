// ============================================================
//  SIM5 — O6 · A15, POINT ② : LA TÂCHE DU MANAGER SE VOIT À L'ÉCRAN.
//
//  ORDRE DE LE PROPRIÉTAIRE, 23.10.2026 à 04 h 43 (ses mots, §0 bis 38267cb2f,
//  vérifié à la source) : « construit stp c est urgent et corrige tout..
//  optimise ». Point (1) de sa liste : « Unterkunft décidée dans le
//  Wochenplan, tâche "chercher le logement" chez le Unterkunft-Manager,
//  "Unterkunft freigegeben" dans les infos du salarié (A15) ».
//
//  CE QUE LA MESURE A TROUVÉ D'ABORD, ET C'EST POURQUOI CE BANC EXISTE.
//  `planFreigabe.js` (171 lignes) porte DÉJÀ les trois faits d'A15 —
//  `PLAN_FREIGABE_SCHRITT`, `sucheAufgabe`, `freigabeHinweis`, `planFreigaben`
//  — et son banc les prouve (sim5-a15-le-plan-decide-le-manager-cherche).
//  Mais AUCUN FICHIER DE PRODUCTION NE LES APPELLE : seul le banc les
//  importe. Des faits sans écran — exactement la forme que j'ai déjà nommée
//  pour la porte Nachfassen du QM. Le manager ne voit donc rien.
//
//  CE QUE CE BANC JUGE, ET RIEN D'AUTRE : que la tâche « chercher le
//  logement » ARRIVE À L'ÉCRAN du module Unterkunft, avec le nom de l'homme,
//  ses nuits, son chantier et son ancre. Le rendu se mesure par
//  `renderToStaticMarkup`, le motif de la maison
//  (einsatzsteuerung/__tests__/kasten-auftrag-01-10.test.js) : le dépôt n'a
//  ni jsdom ni testing-library, et `planFreigabe.js` le dit lui-même en
//  en-tête.
//
//  CE QUI N'EST PAS À MOI ET N'EST PAS JUGÉ ICI : le Kasten du Wochenplan
//  (`einsatzsteuerung`, à la coordination principale, qui y fait la
//  Doppelbelegung) et l'écran du salarié (App.jsx, à O1). Je les NOMME dans
//  ROUTAGE.jsonl avec la fonction qui les sert déjà (`freigabeHinweis`),
//  plutôt que d'y toucher.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { planFreigaben, UK_SUCHE_TYP } from "../planFreigabe.js";
import { UNTERKUNFT_SCHRITTE } from "../entscheidung.js";

const RACINE = join(import.meta.dirname, "..", "..", "..", "..");
const SCHIRM = join(RACINE, "src", "modules", "unterkunft", "components", "UnterkunftUebersicht.jsx");
const COCKPIT = join(RACINE, "src", "modules", "unterkunft", "components", "UnterkunftBereich.jsx");

/** Un dossier décidé DEPUIS LE PLAN : le premier pas, rien de réservé.
 *  LE CHAMP EST `wahl`, PAS `entscheidung` — mesuré à la source
 *  (`sucheOffen`, planFreigabe.js:99, teste `clean(e.wahl) !== "unterkunft"`).
 *  Ma première écriture de ce banc avait inventé `entscheidung` : la clause ⑤,
 *  qui ne touche pourtant pas au panneau, est tombée sur un `undefined` et m'a
 *  dit que ma donnée d'essai ne décrivait aucun dossier réel. Cette forme est
 *  celle du banc A15 qui existe déjà (sim5-a15-le-plan-decide-le-manager-cherche). */
const vomPlan = (p = {}) => ({
  id: "e-a15-1", baustelle: "VT2609-B03", mitarbeiterId: "m10", mitarbeiterName: "Tobias Kern",
  wahl: "unterkunft", von: "2026-11-02", bis: "2026-11-08",
  schritt: UNTERKUNFT_SCHRITTE[0], entschiedenVon: "Einsatzplanung", ...p,
});

/** Le panneau, chargé À LA DEMANDE : tant qu'il n'existe pas, la clause le dit
 *  en un mot au lieu de faire tomber le fichier entier au chargement. */
const panneau = async () => {
  try { return await import("../components/UnterkunftSucheAufgaben.jsx"); }
  catch { return null; }
};

describe("SIM5 O6 — A15 ② : le Unterkunft-Manager voit qu'il doit chercher le logement", () => {
  it("① l'ECRAN du module monte la tache — aujourd'hui il ne montre rien", () => {
    const src = readFileSync(SCHIRM, "utf8");
    // MA PREMIERE CLAUSE NE PROUVAIT RIEN, ET C'EST LA SONDE QUI L'A DIT.
    // Elle cherchait le mot « UnterkunftSucheAufgaben » dans le fichier : la
    // ligne d'import le porte, donc retirer le MONTAGE la laissait verte. Un
    // import sans montage, c'est exactement le defaut qu'on corrige ici — des
    // faits que personne n'appelle. Les deux se jugent donc separement.
    expect(src.includes('from "./UnterkunftSucheAufgaben.jsx"'),
      "UnterkunftUebersicht.jsx n'importe pas le panneau").toBe(true);
    expect(/<SucheAufgabenTafel\s/.test(src),
      "l'ecran connait le panneau mais ne le MONTE pas : le manager ne voit rien").toBe(true);
    // ET LES DEUX ETAGES, CHACUN A SA PLACE. L'ecran est PUR : il ne lit pas,
    // il recoit. C'est le cockpit qui lit le depot et compose les taches. Mon
    // premier montage greffait la lecture DANS l'ecran : dix-sept clauses
    // existantes ont rougi (« No QueryClient set »), parce que leurs bancs
    // rendent cet ecran sans fournisseur. La clause ⑥ garde ce bord.
    const cockpit = readFileSync(COCKPIT, "utf8");
    expect(cockpit.includes("planFreigaben"),
      "le cockpit ne compose aucune tache de recherche").toBe(true);
    expect(/sucheAufgaben=\{/.test(cockpit),
      "le cockpit ne passe pas les taches a l'ecran").toBe(true);
  });

  it("② le panneau existe et rend la tache avec son ancre", async () => {
    const m = await panneau();
    expect(m, "le panneau UnterkunftSucheAufgaben.jsx n'existe pas encore").toBeTruthy();
    const aufgaben = planFreigaben({ entscheidungen: [vomPlan()] });
    expect(aufgaben.aufgaben.length, "un dossier decide depuis le plan donne une tache").toBe(1);
    const html = renderToStaticMarkup(createElement(m.SucheAufgabenTafel, { aufgaben: aufgaben.aufgaben }));
    expect(html).toContain("unterkunft.uebersicht.suche");
    expect(html).toContain("Tobias Kern");
    expect(html).toContain("VT2609-B03");
    // LE NOM EST LA TETE DE LA LIGNE, pas une mention en petit : sans cela,
    // toutes les taches du manager porteraient le meme libelle en gras et la
    // seule chose qui les distingue serait noyee. L'ordre demande une tache
    // NOMMEE (« qui, quelles nuits, quel chantier »).
    expect(html, "le nom de l'homme est en tete de ligne").toContain("<b>Tobias Kern</b>");
    // LA MAISON COMPTE LES NUITS, PAS LES JOURS, et ma premiere clause disait
    // sept : du 02 au 08 novembre il y a SIX nuits. La mesure m'a corrige,
    // c'est `naechteDesDossiers` qui a raison. Le chiffre est fige ici pour
    // qu'un correctif qui compterait les jours tombe.
    expect(html, "les nuits sont dites, et ce sont des nuits").toContain("6 Nächte");
    // ET CHAQUE CHOSE UNE SEULE FOIS : mon premier panneau rendait le nom en
    // tete PUIS `text` en entier, donc le nom deux fois et les nuits trois.
    expect(html.split("Tobias Kern").length - 1, "le nom n'est dit qu'une fois").toBe(1);
    // Le MOT « Nächte », lui, parait deux fois a bon droit : la phrase d'entete
    // du panneau annonce ce qu'on va lire (« wer, welche Nächte, welche
    // Baustelle »). Mon premier compte la prenait pour un doublon. C'est le
    // CHIFFRE qui ne doit pas se repeter.
    expect(html.split("6 Nächte").length - 1, "le compte des nuits n'est dit qu'une fois").toBe(1);
  });

  it("③ le panneau se TAIT quand il n'y a rien a chercher — pas de section vide", async () => {
    const m = await panneau();
    expect(m).toBeTruthy();
    const html = renderToStaticMarkup(createElement(m.SucheAufgabenTafel, { aufgaben: [] }));
    expect(html, "une section vide dit « il y a du travail » quand il n'y en a pas").toBe("");
  });

  it("④ un dossier DEJA reserve ne demande plus de chercher", async () => {
    const m = await panneau();
    expect(m).toBeTruthy();
    const r = planFreigaben({ entscheidungen: [vomPlan({ gebucht: true, schritt: "gebucht" })] });
    expect(r.aufgaben.length, "gebucht : la recherche est finie").toBe(0);
    const html = renderToStaticMarkup(createElement(m.SucheAufgabenTafel, { aufgaben: r.aufgaben }));
    expect(html).toBe("");
  });

  it("⑥ L'AUTRE BORD : l'ecran reste PUR — il se rend sans fournisseur de requetes", async () => {
    // LE DEFAUT QUE J'AI MOI-MEME FABRIQUE, puis mesure. Un enfant qui appelle
    // `useQuery` dans un ecran pur jette « No QueryClient set » chez TOUS ceux
    // qui le rendent — ici dix-sept clauses, dans trois fichiers que je n'avais
    // pas ecrits. Cette clause rend ce retour impossible sans bruit : l'ecran
    // se rend nu, sans fournisseur, sans provider, sans rien.
    const m = await import("../components/UnterkunftUebersicht.jsx");
    expect(() => renderToStaticMarkup(createElement(m.default, {})),
      "l'ecran ne se rend plus sans fournisseur : un enfant y lit le depot").not.toThrow();
  });

  it("⑤ l'avis du manager garde le type et l'id de la maison, pas un mot neuf", async () => {
    const r = planFreigaben({ entscheidungen: [vomPlan()] });
    const a = r.aufgaben[0];
    expect(a.typ, "le type vient de planFreigabe.js, seule autorite").toBe(UK_SUCHE_TYP);
    expect(String(a.id), "l'id est deterministe et porte le prefixe de la maison").toContain("uk-suche:");
  });
});
