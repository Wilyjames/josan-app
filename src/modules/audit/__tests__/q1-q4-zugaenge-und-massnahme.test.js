// ============================================================
//  07.10.2026 · Q1 et Q4 — LES ACCÈS DU QUALITÄTSMANAGERS, ET LA MESURE QUI
//  REVIENT À L'EINSATZLEITUNG.
//
//  L'ORDRE DE PROPRIETAIRE, ses mots : « il doit avoir l acces egalement a
//  document & scheine » et « Les abweichungen doivent etre egalement envoyer
//  au Einsatzlleiter...il les recoit et les bearbeiten sous le controle du
//  Qualitätsmanager. »
//
//  CE QUE CE BANC GARDE, et ce qu'il ne prétend pas prouver. Il lit la
//  MATRICE et la porte du registre, pas un écran : il dit qui a le droit et
//  qui voit quoi du registre, il ne dit pas qu'un bouton est peint. La garde
//  d'écran, c'est le lot Q3 qui la portera, et la lecture au navigateur n'est
//  remplacée par rien.
//
//  LA GARDE LA PLUS UTILE EST LA DERNIÈRE : le nom du domaine est écrit DEUX
//  FOIS dans la maison, en toutes lettres dans `lib/audit/nichtkonformitaeten.js`
//  (la couche lib ne dépend d'aucun module) et dans `modules/audit/rechte.js`.
//  Deux écritures d'un même nom divergent au premier renommage, et le jour où
//  elles divergeraient, l'Einsatzleitung garderait son bouton et ne verrait
//  plus un seul dossier. Le banc compare les deux textes.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { DISPO_ALLOW, SCHREIB_BEREICHE, darfSchreiben } from "../../../lib/roles.js";
import { NK_BEREICH } from "../rechte.js";
import { NK_MELDEN_AN, nkSichtbarFuer } from "../../../lib/audit/nichtkonformitaeten.js";

const SRC = path.resolve(process.cwd(), "src");
const NK_LIB = fs.readFileSync(path.join(SRC, "lib", "audit", "nichtkonformitaeten.js"), "utf8");
const REGISTER = fs.readFileSync(path.join(SRC, "modules", "audit", "components", "NkRegister.jsx"), "utf8");

describe("Q1 · les six vues que le concept donnait au Qualitätsmanagement", () => {
  // Chacune porte la raison qui la fait entrer : une vue ouverte sans motif
  // est une vue qu'on refermera au hasard.
  const NEUE = [
    ["dokumente", "les Scheine eux-mêmes — la demande de Proprietaire, mot pour mot"],
    ["schulungen", "les Unterweisungen et la date de la dernière Fortbildung"],
    ["durchfuehrung", "le CONSTATÉ, sans quoi il n'a que deux des trois états"],
    ["berichte", "son Qualitätsbericht à la Geschäftsführung, Aufgabe 8"],
    ["verlauf", "l'analyse de cause, Aufgabe 7"],
    ["psakleidung", "l'EH&S qu'un audit de la Deutsche Bahn regarde"],
  ];

  it.each(NEUE)("« %s » est ouverte au profil qm (%s)", (vue) => {
    expect(DISPO_ALLOW.qm).toContain(vue);
  });

  it("aucune de ces vues n'a ouvert un droit d'ÉCRITURE au passage", () => {
    // La garde du lot : un écran se demande à DISPO_ALLOW, un acte se demande
    // à darfSchreiben, et les deux questions ne se répondent jamais l'une par
    // l'autre. `durchfuehrung` est le cas le plus tentant : la vue entre, le
    // domaine du même nom ne doit PAS suivre.
    for (const bereich of ["durchfuehrung", "verlauf", "verwaltung", "dateien", "lohn"]) {
      if (!SCHREIB_BEREICHE[bereich]) continue;
      expect(darfSchreiben(bereich, "qm", null),
        `le Qualitätsmanagement ne doit pas écrire dans « ${bereich} »`).toBe(false);
    }
  });

  it("`berichte_lesen` est le SEUL droit de lecture que le lot ajoute, et il est nommé", () => {
    // Sans lui, la vue s'ouvrirait et GfCockpit ne montrerait aucun rapport :
    // un écran livré sans son droit est la faute jumelle de l'écran sans hôte.
    expect(SCHREIB_BEREICHE.berichte_lesen.standard).toContain("qm");
    expect(SCHREIB_BEREICHE.berichte_lesen.standard).toEqual(
      expect.arrayContaining(["master", "chefin", "teamleiter", "qm"]));
    expect(SCHREIB_BEREICHE.berichte_lesen.standard).toHaveLength(4);
  });

  it("médical, diagnose, Stammdaten : ouverts EN LECTURE (r35 Q4), aucun droit d'écriture avec", () => {
    // r35 Q4 (28.10.2026) : QM sieht alle Menüs NUR LESEND — Inhaber 27.10, 20261028030300 — la vue s'ouvre, l'acte reste fermé.
    for (const vue of ["medizinisch", "diagnose", "stamm"]) {
      expect(DISPO_ALLOW.qm, `« ${vue} » est dans sa liste, en lecture`).toContain(vue);
    }
    for (const b of ["stammdaten", "verwaltung", "lohn"]) expect(darfSchreiben(b, "qm"), b).toBe(false);
  });

  it("aucun AUTRE profil ne gagne ni ne perd une vue dans ce lot", () => {
    // On ne peut pas comparer à un passé qu'on n'a plus ; on garde donc les
    // deux invariants qui tomberaient au premier élargissement maladroit :
    // l'Übersicht du QM reste à lui seul, et personne d'autre n'a hérité de
    // son écran d'atterrissage.
    for (const [profil, vues] of Object.entries(DISPO_ALLOW)) {
      if (profil === "qm" || profil === "master" || profil === "chefin") continue;
      expect(vues, `« ${profil} » ne doit pas avoir qmcockpit`).not.toContain("qmcockpit");
    }
    expect(DISPO_ALLOW.qm[0]).toBe("qmcockpit");
  });
});

describe("Q4 · traiter un écart revient à qui commande le chantier", () => {
  it("le quatrième domaine existe, et il est nommé dans la matrice", () => {
    expect(NK_BEREICH.massnahme).toBe("nichtkonformitaet_massnahme");
    expect(SCHREIB_BEREICHE[NK_BEREICH.massnahme]).toBeTruthy();
  });

  it("l'Einsatzleitung TRAITE, et elle ne juge rien", () => {
    expect(darfSchreiben(NK_BEREICH.massnahme, "einsatzleiter", null)).toBe(true);
    // Ce qu'elle NE peut pas : évaluer la gravité, vérifier l'efficacité
    // (toutes deux sous `nichtkonformitaet`), clore le dossier.
    expect(darfSchreiben(NK_BEREICH.bearbeiten, "einsatzleiter", null)).toBe(false);
    expect(darfSchreiben(NK_BEREICH.abschluss, "einsatzleiter", null)).toBe(false);
  });

  it("le Qualitätsmanagement garde le contrôle, et ne clôt toujours pas", () => {
    expect(darfSchreiben(NK_BEREICH.bearbeiten, "qm", null)).toBe(true);
    expect(darfSchreiben(NK_BEREICH.massnahme, "qm", null)).toBe(true);
    // « il propose, il n'ordonne pas » (Wortlaut 287) : clore est une
    // décision, et elle reste aux trois décideurs.
    expect(darfSchreiben(NK_BEREICH.abschluss, "qm", null)).toBe(false);
  });

  it("les onze autres profils ne gagnent RIEN : signaler ne devient pas traiter", () => {
    for (const profil of ["lohn", "material", "fuhrpark", "verwaltung", "lnb",
      "statistiker", "projektmanager", "unterkunft", "fahrgemeinschaft", "kraftstoff"]) {
      expect(darfSchreiben(NK_BEREICH.massnahme, profil, null),
        `« ${profil} » ne doit pas traiter un écart`).toBe(false);
      expect(darfSchreiben(NK_BEREICH.melden, profil, null),
        `« ${profil} » doit toujours pouvoir signaler`).toBe(true);
    }
  });

  it("qui doit traiter VOIT le registre entier, sinon la boucle est morte", () => {
    const registre = [
      { id: "NK-1", titel: "A", erfasstVon: "Der Qualitätsmanager" },
      { id: "NK-2", titel: "B", erfasstVon: "Die Einsatzleitung" },
    ];
    // L'écart ouvert par le QM doit être visible de celle qui le traitera.
    expect(nkSichtbarFuer(registre, { drole: "einsatzleiter", person: "Die Einsatzleitung" }))
      .toHaveLength(2);
    // Un profil qui ne fait que signaler ne voit toujours que le sien.
    expect(nkSichtbarFuer(registre, { drole: "material", person: "Die Einsatzleitung" }))
      .toHaveLength(1);
  });

  it("la cloche atteint l'Einsatzleitung, une fois et sans doublon", () => {
    expect(NK_MELDEN_AN).toContain("einsatzleiter");
    expect(new Set(NK_MELDEN_AN).size).toBe(NK_MELDEN_AN.length);
    // Les trois destinataires d'avant ne sont pas remplacés : ils s'ajoutent.
    for (const an of ["teamleiter", "chefin", "qm"]) expect(NK_MELDEN_AN).toContain(an);
  });

  it("LE NOM EST ÉCRIT DEUX FOIS DANS LA MAISON, et les deux disent la même chose", () => {
    // `lib` ne peut pas importer `modules` : le nom y est donc littéral. Le
    // jour où l'un des deux serait renommé seul, l'Einsatzleitung garderait
    // son bouton et ne verrait plus un seul dossier.
    expect(NK_LIB).toContain(`darfSchreiben("${NK_BEREICH.massnahme}"`);
  });

  it("l'écran donne au nouveau domaine EXACTEMENT ses gestes d'exécution", () => {
    // Ni plus, ni moins : poser la mesure immédiate, poser la mesure avec son
    // responsable et son délai, déclarer la correction faite.
    const gestes = [...REGISTER.matchAll(
      /anker="(nk\.geste\.[a-z]+)"[\s\S]{0,400}?bereich=\{NK_BEREICH\.(\w+)\}/g)]
      .map((m) => [m[1], m[2]]);
    const parDomaine = (d) => gestes.filter(([, b]) => b === d).map(([a]) => a).sort();
    // R3.3 (27.10.2026) : plus le RETRAIT de la mesure — la porte
    // `massnahmeZurueckziehen` le garde sous ce domaine depuis le train 4
    // (18.10, « le Rückweg vit sous le droit de son aller ») ; le bouton
    // demandait encore `nichtkonformitaet` et restait ferme a l Einsatzleitung.
    // N6 (24.12) : plus le RÉSULTAT vu après la mesure, sous le même droit que « Erledigt melden ».
    expect(parDomaine("massnahme")).toEqual(
      ["nk.geste.ergebnis", "nk.geste.frist", "nk.geste.korrektur", "nk.geste.massnahme", "nk.geste.sofort", "nk.geste.zuruecknehmen"]);
    // L'évaluation, les causes et l'efficacité restent au Qualitätsmanagement.
    expect(parDomaine("bearbeiten")).toEqual(
      expect.arrayContaining(["nk.geste.bewerten", "nk.geste.ursache", "nk.geste.wirksamkeit"]));
    // Et la clôture ne bouge pas d'un mot.
    expect(parDomaine("abschluss")).toEqual(
      ["nk.geste.schliessen", "nk.geste.wiedereroeffnen"]);
  });
});
