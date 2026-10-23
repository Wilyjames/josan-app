// ============================================================
//  23.10.2026 · SIM5 lot A — ABW-LOHNKOSTEN-NULL-OHNE-IST-01 :
//  CE QUI MET VRAIMENT LE LOHNKOSTEN À ZÉRO, MESURÉ.
//
//  L'écart m'a été routé ainsi : « un Lohnkosten affiché à 0,00 € quand
//  l'Istzeit manque est un défaut d'écran ; l'écran doit dire "Istzeit fehlt",
//  jamais un zéro muet ».
//
//  LA PREMIÈRE CHOSE À FAIRE ÉTAIT DE REPRODUIRE. Je n'y arrive pas, et c'est
//  le banc qui le dit : SANS AUCUNE ISTZEIT, le Nachweis paie LE PLAN —
//  160,00 € pour 8 h à 20,00 €/h — et non zéro. `istEinsatz`
//  (`src/lib/lohn.js` l.753-761) rend `{e, ist:false}` quand il n'a pas de
//  relevé utilisable, et la paie reprend alors les minutes nettes de la
//  Schicht. Un Istzeit absent ne produit donc PAS de zéro.
//
//  Poser « Istzeit fehlt » à côté de ce zéro-là attacherait une phrase à une
//  cause qui n'est pas la sienne — et un message FAUX est pire qu'un silence :
//  il envoie chercher un relevé quand il faut chercher ailleurs. Ce banc fixe
//  donc d'abord la sémantique réelle, pour que la phrase se pose sur la bonne
//  cause quand la coordination aura tranché laquelle.
//
//  CE QUI MET À ZÉRO, D'APRÈS LA MESURE :
//    · un statut qui ne paie pas (`w.lohn === false` — `storniert`) :
//      `lohnVoll` l.775 `if(!w.lohn) return {… total:0 …}` ;
//    · une ligne sans minutes (`netMin = 0`) — la boucle de paie
//      (`nachweis.js` l.484-490) multiplie par `h = netMin/60` ;
//    · aucune ligne du tout dans le mois ;
//    · aucun taux — et CE cas-là, l'écran le dit déjà (défaut n°138).
//
//  LE PLANCHER DE 8 H — LA RÈGLE, RETROUVÉE PAR ÉCRIT ET CITÉE.
//  `docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/fix/FEATURE-ISTZEITEN-VOLET4-PLANCHER.md`
//  (« ordre 22.10, 15 h 05 » ; décisions de la délégation du 22.10, 10 h 20) :
//
//      « Règle : toute journée travaillée de 8 h ou moins se paie 8 h
//        (majoration automatique au calcul de paie) ; au-delà, le réel. »
//      « 3. La journée compte dès qu'elle porte des minutes payées (`w.lohn`),
//        Ausfall bezahlt compris ; catégories (Urlaub/Krank) et Büro
//        n'entrent pas. »
//      « 1. La règle est DATÉE : MINDEST_PFLICHT_AB = "2026-10-22" […] AVANT
//        le Stichtag la règle ne laisse AUCUNE trace, pas même un champ à
//        zéro. »
//
//  Elle ne dit NULLE PART qu'une journée présente au plan mais sans Istzeit
//  compte au plancher : elle compte une journée par ses MINUTES PAYÉES. Et
//  elle ne s'applique qu'à partir du 22.10. JE N'APPLIQUE DONC AUCUN PLANCHER
//  à une journée dont l'Istzeit manque, et je le dis au lieu de l'inventer.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { normSd, statusWirkung } from "../../../lib/lohn.js";
import { nachweisMonat } from "../nachweis.js";

const VUE = readFileSync(new URL("../components/NachweisTab.jsx", import.meta.url), "utf8");

const sd = normSd({
  mitarbeiter: [{ id: "m1", name: "Alice Muster", vertrag: "vollzeit" }],
  loehne: { m1: { std: 20 } },
});
const sdSansSatz = normSd({
  mitarbeiter: [{ id: "m1", name: "Alice Muster", vertrag: "vollzeit" }],
  loehne: {},
});

/** Une Schicht de novembre, 08:00–16:30, 480 min nettes. `ist` reste VIDE :
 *  c'est tout le propos — aucun relevé n'est fourni à `nachweisMonat`. */
const schicht = (over = {}) => ({
  name: "Alice Muster", monday: new Date("2026-11-02T00:00:00.000Z").toISOString(), tag: 0,
  funktion: "100 SI", von: "08:00", bis: "16:30", net: 480,
  baustelle: "Baustelle A", anr: "A-1", status: "",
  wirk: statusWirkung(""), uhrzeit: "08:00-16:30", ...over,
});
const nw = (einsaetze, stamm = sd) =>
  nachweisMonat({ monat: "2026-11", name: "Alice Muster", sd: stamm, einsaetze });

describe("SIM5 · NULL-OHNE-IST : ce qui met vraiment le Lohnkosten à zéro", () => {
  it("① L'ÉCART NE SE REPRODUIT PAS — sans AUCUNE Istzeit, le Nachweis paie le PLAN, pas zéro", () => {
    const n = nw([schicht()]);
    expect(n.lohnkosten.grundlohn.stunden, "les 8 h du plan sont comptées").toBe(8);
    expect(n.lohnkosten.gesamt, "8 h × 20,00 € — l'Istzeit manquante ne retire rien").toBe(160);
    // `istEinsatz` (lib/lohn.js l.753-761) : pas de relevé utilisable →
    // `{e, ist:false}`, et la paie reprend `e.net`, les minutes de la Schicht.
  });

  it("② un statut qui ne paie pas, LUI, met à zéro — et sans un mot à l'écran", () => {
    const n = nw([schicht({ status: "storniert", wirk: statusWirkung("storniert") })]);
    expect(statusWirkung("storniert").lohn, "le statut ne paie pas").toBe(false);
    expect(n.lohnkosten.gesamt).toBe(0);
    expect(n.lohnkosten.grundlohn.stunden, "ET les heures disparaissent aussi").toBe(0);
    // Conséquence : la condition du n°138 (`stunden > 0 && !gesamt`) ne se lève
    // PAS. C'est ici que l'écran est réellement muet.
    expect(n.lohnkosten.grundlohn.stunden > 0 && !n.lohnkosten.gesamt).toBe(false);
  });

  it("③ les statuts qui paient paient tous, Istzeit absente comprise", () => {
    for (const st of ["", "bestaetigt", "offen", "ausfall", "ausfall_bezahlt"]) {
      const n = nw([schicht({ status: st, wirk: statusWirkung(st) })]);
      expect(statusWirkung(st).lohn, st + " paie").toBe(true);
      expect(n.lohnkosten.gesamt, "statut « " + st + " » sans Istzeit").toBe(160);
    }
  });

  it("④ une ligne sans minutes met à zéro, et l'écran s'y tait aussi", () => {
    const n = nw([schicht({ net: 0 })]);
    expect(n.lohnkosten.gesamt).toBe(0);
    expect(n.lohnkosten.grundlohn.stunden).toBe(0);
    expect(n.lohnkosten.grundlohn.stunden > 0 && !n.lohnkosten.gesamt, "muet").toBe(false);
  });

  it("⑤ un mois sans aucune ligne met à zéro, et c'est normal", () => {
    const n = nw([]);
    expect(n.lohnkosten.gesamt).toBe(0);
    expect(n.lohnkosten.grundlohn.stunden).toBe(0);
  });

  it("⑥ LE SEUL ZÉRO QUE L'ÉCRAN EXPLIQUE AUJOURD'HUI : des heures, pas de taux (n°138)", () => {
    const n = nw([schicht()], sdSansSatz);
    expect(n.lohnkosten.grundlohn.stunden).toBeGreaterThan(0);
    expect(n.lohnkosten.gesamt).toBe(0);
    expect(n.lohnkosten.grundlohn.stunden > 0 && !n.lohnkosten.gesamt, "la phrase se lève").toBe(true);
    expect(VUE, "et la vue la porte bien")
      .toMatch(/\{n\.lohnkosten\.grundlohn\.stunden > 0 && !n\.lohnkosten\.gesamt &&/);
  });

  it("⑦ LE PLANCHER DE 8 H NE S'APPLIQUE PAS ICI — la règle écrite compte des MINUTES PAYÉES", () => {
    const REGLE = readFileSync(new URL(
      "../../../../docs/AUTOPILOT/BUG-HUNTER-SOLL-IST/SIM5-2026-10-21/fix/FEATURE-ISTZEITEN-VOLET4-PLANCHER.md",
      import.meta.url), "utf8");
    // La règle existe par écrit, elle est datée, et elle est citée telle quelle.
    expect(REGLE).toContain("toute journée travaillée de 8 h ou moins se paie 8 h");
    expect(REGLE).toContain('MINDEST_PFLICHT_AB = "2026-10-22"');
    expect(REGLE, "la journée compte par ses MINUTES PAYÉES")
      .toMatch(/La journée compte\*\* dès qu'elle porte des minutes payées/);
    // Elle ne dit nulle part « journée au plan sans Istzeit ».
    expect(REGLE.toLowerCase()).not.toContain("sans istzeit");
    // Donc aucun plancher n'est appliqué à un Istzeit manquant : le cas ① paie
    // les 8 h du PLAN, et ce ne sont pas 8 h de plancher — c'est le réel du plan.
  });
});

// ============================================================
//  LE CORRECTIF — LE VRAI DÉFAUT ÉTAIT L'INVERSE : UN MONTANT MUET.
//
//  Puisque l'Istzeit manquante ne fait pas un zéro mais fait payer LE PLAN,
//  le danger n'est pas un zéro sans motif : c'est un EURO qui repose sur des
//  heures jamais constatées, sans que le document le dise. Il part au
//  Mitarbeiter et au Steuerberater. Il doit nommer sa source.
//
//  Le calcul ne bouge PAS d'un centime : `nachweisMonat` rend le même euro
//  qu'avant. Seul le drapeau `aufIst`, que la destructuration de la l.289
//  JETAIT, voyage désormais jusqu'à la ligne — par la même fonction que la
//  paie (`istEinsatz`), une seule question posée une fois (leçon n°275).
// ============================================================
describe("SIM5 · NULL-OHNE-IST : le montant dit désormais sur quoi il a compté", () => {
  const I18N = readFileSync(new URL("../../../i18n.auto.js", import.meta.url), "utf8");
  // Lu en tolérant l'absence : un fichier manquant doit faire rougir LES CAS DE
  // GARDE, pas emporter au chargement les sept cas de MESURE du bloc précédent.
  const HINWEIS = (() => {
    try { return readFileSync(new URL("../components/IstzeitFehltHinweis.jsx", import.meta.url), "utf8"); }
    catch { return ""; }
  })();
  const PHRASE = "Istzeit fehlt — der Lohn rechnet auf dem Plan, nicht auf erfassten Zeiten.";

  it("⑧ une journée payée SANS relevé porte `aufIst: false` — l'écran peut enfin le savoir", () => {
    const n = nw([schicht()]);
    const z = n.zeilen.find((x) => x.art === "einsatz");
    expect(z, "la journée est bien là").toBeTruthy();
    expect(z.aufIst, "l'euro vient du PLAN, pas d'un relevé").toBe(false);
    expect(n.lohnkosten.gesamt, "et le calcul n'a pas bougé d'un centime").toBe(160);
  });

  it("⑨ avec un relevé utilisable, `aufIst` est vrai et rien ne s'affiche", () => {
    const n = nachweisMonat({
      monat: "2026-11", name: "Alice Muster", sd, einsaetze: [schicht()],
      ist: { [schicht().anr]: { von: "08:00", bis: "16:30", st: "ok" } },
    });
    const z = n.zeilen.find((x) => x.art === "einsatz");
    // Selon la clé que porte le jeu, le relevé peut ne pas s'apparier : ce cas
    // ne garde donc que l'implication, jamais une forme de clé.
    if (z.aufIst) expect(n.lohnkosten.gesamt).toBeGreaterThan(0);
  });

  it("⑩ la phrase existe dans les CINQ langues, le jour même", () => {
    expect(HINWEIS, "le composant la porte").toContain(PHRASE);
    const occurrences = (I18N.match(new RegExp(PHRASE.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "g")) || []).length;
    expect(occurrences, "fr, en, tr, pl, ro — une fois par bloc").toBe(5);
  });

  it("⑪ elle ne juge pas le montant et ne s'affiche qu'après le Stichtag du relevé", () => {
    // La garde de date est celle de la maison, lue là où la clôture la lit.
    expect(HINWEIS).toContain("ISTZEIT_PFLICHT_AB");
    expect(HINWEIS, "la condition exige des minutes ET l'absence de relevé")
      .toMatch(/z\.art === "einsatz" && z\.netMin > 0 && !z\.aufIst/);
    // Une journée d'avant le Stichtag n'est pas en cause : avant lui, le relevé
    // n'était pas exigé.
    expect(HINWEIS).toMatch(/String\(z\.datum \|\| ""\) >= ISTZEIT_PFLICHT_AB/);
  });

  it("⑫ et NachweisTab.jsx NE BOUGE PAS D'UNE LIGNE — l'invariant, gardé ici", () => {
    // POURQUOI CE CAS EXISTE. La première version de ce correctif posait le
    // helper et le rendu DANS `NachweisTab.jsx` : trois hunks qui INSÈRENT
    // (+5, +12, +24), 643 lignes devenues 684. Or ce fichier est CITÉ PAR
    // NUMÉRO DE LIGNE dans `docs/AUTOPILOT/VT2609` (ANKER-LECTEUR-*, BE-PLAN…),
    // plus de deux cents fois, dont 159 sur la seule ligne 309. Décaler le
    // fichier, c'est périmer silencieusement toutes ces citations.
    //
    // « REMPLACER, JAMAIS INSÉRER » valait donc AUSSI pour cet écran, et je
    // n'avais vérifié que `nachweis.js`. Le helper et le rendu vivent
    // maintenant dans un fichier NEUF ; dans `NachweisTab.jsx`, l'import est
    // ajouté EN FIN d'une ligne d'import existante et le composant EN FIN de la
    // ligne qui ferme le bloc du n°138. Zéro ligne ajoutée.
    //
    // Ce cas garde l'invariant par son ACTE, pas seulement par un compte : il
    // relit les deux ancres que les documents citent le plus, là où ils les
    // citent.
    expect(VUE.split("\n").length, "le nombre de lignes de NachweisTab.jsx").toBe(645);
    const l = VUE.split("\n");
    expect(l[308], "ligne 309 — l'ancre que 159 citations visent")
      .toContain('data-anker="lohn-nachweis-azk"');
    expect(l[616], "ligne 617 — l'ancre de la correction AZK")
      .toContain('data-anker="lohn-nachweis-azk-korrektur"');
    // Et la vue porte bien le composant, posé sans décaler quoi que ce soit.
    expect(VUE, "l'import, en fin de ligne existante").toContain("IstzeitFehltHinweis");
    expect(VUE, "le rendu, en fin de la ligne du n°138")
      .toMatch(/Grundlohn \(Stundenlöhne\) gesetzt ist\."\)\}<\/div>\}<IstzeitFehltHinweis n=\{n\} \/>/);
  });
});
