// ============================================================
//  16.08 · TEST 31 · DÉFAUT n°200 — LA NOTE NE S'EXPLIQUAIT PAS.
//
//  ⚠ CE BANC A D'ABORD ÉTÉ ÉCRIT SUR UNE PRÉMISSE FAUSSE — corrigée ici, car
//  un banc qui documente une erreur comme un fait la propage (I14).
//
//  J'avais écrit : « GESAMT 95 alors que les puces totalisent −7 sur un départ
//  de 100 — la table ne peut pas expliquer son propre total. » **C'était faux.**
//  Les trois lignes `📄 LN verspätet -3`, `⛽ Tankbeleg fehlt -2`,
//  `🗂 Dokument spät -2` ne sont PAS des puces de détail : ce sont les **BOUTONS
//  D'ACTION** en bas de carte, qui affichent le delta qu'ils *appliqueraient*.
//  `get_page_text` aplatit la page et un libellé de bouton s'y lit exactement
//  comme une donnée. Le seul poste réel était `manuell: -5`, et **100 − 5 = 95**
//  se refaisait parfaitement. `OBJEKTIV: —` était juste aussi : aucun événement
//  de source AUTO n'existait.
//
//  LE DÉFAUT RÉEL, lui, tient — et il est sérieux :
//  **un malus MANUEL, saisi par une main humaine, n'apparaissait NULLE PART.**
//  `abzuege` ne regardait que les sources AUTO (`manuell` et `stellungnahme`
//  n'en sont pas) ET n'en gardait que les négatifs. Sur l'écran même où le
//  Wortlaut exige qu'on puisse discuter la responsabilité, un reproche pesait
//  sur une note sans que personne puisse le lire. Mesuré à l'écran : la puce
//  `MANUELL: -5` est apparue APRÈS le correctif, et pas avant.
//
//  CAUSE, famille (ii) — une valeur que personne ne lit, et DEUX portes pour la
//  même exclusion :
//    · `logic.js` : `if (d < 0) abzuege[…]` — seuls les deltas NÉGATIFS, et
//      seulement des sources AUTO ;
//    · `StellungnahmeBereich.jsx` : `.filter(([, d]) => d < 0)` — le MÊME
//      filtre, une seconde fois, par-dessus.
//  Or `gesamt` = `zuverlaessigkeitWert` = `start + Σ de TOUS les deltas`,
//  toutes sources, bonus compris. Le total et son explication n'avaient donc
//  pas le même périmètre — par construction.
//
//  POURQUOI C'EST GRAVE ICI. Cette note nourrit l'assistant de planification et
//  se lit sur le dossier d'une personne. Le Wortlaut exige qu'on puisse
//  discuter la responsabilité — « nommer n'est pas condamner ». Un reproche
//  qu'on ne voit pas ne se conteste pas : il se subit.
//
//  LEÇON DE MÉTHODE, payée trois ticks (P9) : quand deux lectures d'écran sont
//  inconciliables, la première hypothèse à tester n'est pas « l'app se trompe »
//  mais « j'ai attribué un texte au mauvais élément ». Ici les deux
//  « incohérences » — le total et le `OBJEKTIV: —` — s'expliquaient d'un coup
//  par une seule erreur de lecture, et l'app avait raison sur les deux.
//
//  CORRECTIF — `posten` porte CHAQUE poste, du même périmètre que `gesamt` ;
//  la vue les affiche tous, un bonus en vert avec son signe `+`. `abzuege`
//  survit comme sous-ensemble « ce qui a coûté », pour qui ne veut que cela.
//
//  L'INVARIANT QUE CE BANC POSE, et qui vaut au-delà de ce défaut :
//      startwert + Σ(posten) === gesamt
//  Tant qu'il tient, l'écran est refaisable à la main. C'est la seule
//  formulation qui ne dépend ni du barème du jour ni des sources existantes.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { notationFuerMa, zuverlaessigkeitWert, NOTE_START, AUTO_QUELLEN } from "../logic.js";

const strip = (s) => s.split("\n").filter((l) => !l.trim().startsWith("//")).join("\n");
const VUE = strip(readFileSync(new URL("../components/StellungnahmeBereich.jsx", import.meta.url), "utf8"));

const ev = (quelle, delta, mitarbeiterId = "ma1") => ({ mitarbeiterId, quelle, delta });

/** Le cas mesuré en production : trois malus objectifs + deux check-ins
 *  ponctuels à +1, sur un Startwert de 100. */
const MESURE = [
  ev("ln_verspaetung", -3), ev("tankbeleg_fehlt", -2), ev("dokument_verspaetung", -2),
  ev("puenktlichkeit", 1), ev("puenktlichkeit", 1),
];

// ------------------------------------------------------------
//  ÉTAGE 1 — UNIT : le total et son explication ont le même périmètre.
// ------------------------------------------------------------
describe("n°200 · UNIT — un total se refait à partir de ce qu'on montre", () => {
  it("① ⭐ le total et les postes se refont l'un l'autre", () => {
    const n = notationFuerMa(MESURE, "ma1", 100);
    expect(n.gesamt).toBe(95);
    const somme = Object.values(n.posten).reduce((s, d) => s + d, 0);
    expect(100 + somme, "100 − 7 + 2 = 95").toBe(n.gesamt);
  });

  it("② ⭐ LE DÉFAUT RÉEL : un malus MANUEL n'apparaissait nulle part", () => {
    // `manuell` n'est pas une source AUTO : l'ancien `abzuege` l'ignorait
    // purement et simplement, alors qu'il pese sur la note.
    const lot = [ev("manuell", -5), ev("ln_verspaetung", -3)];
    const n = notationFuerMa(lot, "ma1", 100);
    expect(n.gesamt, "il compte dans le total").toBe(92);
    expect(n.posten.manuell, "et il se voit desormais").toBe(-5);
    // L'ancienne collecte, reproduite : sources AUTO uniquement.
    const ancien = Object.fromEntries(Object.entries(n.posten)
      .filter(([q, d]) => AUTO_QUELLEN.includes(q) && d < 0));
    expect(ancien.manuell, "un reproche humain, invisible").toBeUndefined();
    expect(Object.keys(ancien), "seul l'automatique se montrait").toEqual(["ln_verspaetung"]);
  });

  it("③ ⭐ L'INVARIANT, quel que soit le barème et les sources", () => {
    for (const start of [100, 80, 50, 1]) {
      for (const lot of [MESURE, [ev("stellungnahme", -5)], [ev("manuell", 4)],
        [ev("puenktlichkeit", 1)], [ev("ln_ablehnung", -3), ev("manuell", 10)]]) {
        const n = notationFuerMa(lot, "ma1", start);
        const somme = Object.values(n.posten).reduce((s, d) => s + d, 0);
        expect(n.gesamt, `start=${start}`).toBe(zuverlaessigkeitWert(lot, start));
        // borne [0,100] : l invariant vaut tant que le total n est pas ecrete
        const brut = start + somme;
        if (brut >= 0 && brut <= 100) expect(brut).toBe(n.gesamt);
      }
    }
  });

  it("④ ⭐ un poste MANUEL ou une Stellungnahme entre aussi dans le détail — "
    + "l'ancien code les jetait avec les bonus", () => {
    const n = notationFuerMa([ev("stellungnahme", -5), ev("manuell", 3)], "ma1", 100);
    expect(n.posten.stellungnahme, "une Stellungnahme coute et se voit").toBe(-5);
    expect(n.posten.manuell, "un geste manuel se voit aussi").toBe(3);
    expect(n.abzuege.manuell, "mais il n'est pas un « abzug »").toBeUndefined();
    expect(100 + Object.values(n.posten).reduce((s, d) => s + d, 0)).toBe(n.gesamt);
  });

  it("⑤ les deltas nuls n'encombrent pas le détail", () => {
    const n = notationFuerMa([ev("manuell", 0), ev("puenktlichkeit", 1)], "ma1", 100);
    expect(n.posten.manuell).toBeUndefined();
    expect(n.posten.puenktlichkeit).toBe(1);
  });

  it("⑥ `abzuege` reste un SOUS-ENSEMBLE exact de `posten`", () => {
    const n = notationFuerMa(MESURE, "ma1", 100);
    for (const [q, d] of Object.entries(n.abzuege)) {
      expect(d, `${q} doit etre negatif`).toBeLessThan(0);
      expect(n.posten[q], `${q} doit venir de posten`).toBe(d);
    }
    expect(n.posten.puenktlichkeit, "le bonus n'est pas dans abzuege").toBe(2);
    expect(n.abzuege.puenktlichkeit).toBeUndefined();
  });

  it("⑦ aucun événement → aucune note inventée", () => {
    const n = notationFuerMa([], "ma1", 100);
    expect(n.gesamt).toBeNull();
    expect(n.posten).toEqual({});
  });

  it("⑧ les événements d'un AUTRE Mitarbeiter n'entrent jamais", () => {
    const n = notationFuerMa([...MESURE, ev("stellungnahme", -50, "autre")], "ma1", 100);
    expect(n.gesamt).toBe(95);
    expect(n.posten.stellungnahme).toBeUndefined();
  });
});

// ------------------------------------------------------------
//  ÉTAGE 2 — KETTE : la logique, l'écran, et le périmètre commun.
//  Sens 1 (logique → vue)  : ce que la vue reçoit couvre bien tout le total.
//  Sens 2 (vue → lecteur)  : les deux portes `d < 0` ont disparu, et un bonus
//    s'affiche avec son signe — sans quoi la correction ne se verrait pas.
// ------------------------------------------------------------
describe("n°200 · KETTE — de la logique à la puce affichée", () => {
  /** Le rendu de la liste des puces, reproduit depuis la vue. */
  const puces = (n) => Object.entries(n.posten || {})
    .filter(([, d]) => d !== 0)
    .map(([q, d]) => `${q}: ${d > 0 ? `+${d}` : d}`);

  it("⑨ ⭐ LE CAS MESURÉ, jusqu'à l'écran : le bonus a enfin sa puce", () => {
    const p = puces(notationFuerMa(MESURE, "ma1", 100));
    expect(p).toContain("ln_verspaetung: -3");
    expect(p).toContain("tankbeleg_fehlt: -2");
    expect(p).toContain("dokument_verspaetung: -2");
    expect(p, "celle qui manquait, et qui explique les 2 points").toContain("puenktlichkeit: +2");
  });

  it("⑩ ⭐ P8 — la somme des puces AFFICHÉES redonne le total AFFICHÉ", () => {
    const n = notationFuerMa(MESURE, "ma1", 100);
    const somme = Object.entries(n.posten).filter(([, d]) => d !== 0)
      .reduce((s, [, d]) => s + d, 0);
    expect(100 + somme).toBe(n.gesamt);
  });

  it("⑪ ⭐ les DEUX portes `d < 0` ont disparu du chemin d'affichage", () => {
    const LOG = strip(readFileSync(new URL("../logic.js", import.meta.url), "utf8"));
    expect(LOG.includes("if (d < 0) abzuege[e.quelle]"),
      "la porte de la logique").toBe(false);
    expect(VUE.includes("Object.entries(n.abzuege || {}).filter(([, d]) => d < 0)"),
      "la porte de la vue").toBe(false);
    expect(VUE.includes("Object.entries(n.posten || {}).filter(([, d]) => d !== 0)")).toBe(true);
  });

  it("⑫ ⭐ un bonus s'affiche AVEC son signe — sinon « 2 » se lirait comme un malus", () => {
    expect(VUE.includes("d > 0 ? `+${d}` : d")).toBe(true);
    expect(VUE.includes('d > 0 ? "gruen" : "grau"'), "et il ne porte pas la couleur d'un reproche").toBe(true);
  });

  it("⑬ ⭐ le périmètre de `posten` couvre TOUTES les sources du total, "
    + "pas seulement les objectives", () => {
    // Le defaut d origine venait aussi de la : `abzuege` ne regardait que
    // AUTO_QUELLEN, alors que `gesamt` somme tout.
    const lot = [ev("stellungnahme", -5), ev("puenktlichkeit", 1)];
    const n = notationFuerMa(lot, "ma1", 100);
    expect(Object.keys(n.posten).sort()).toEqual(["puenktlichkeit", "stellungnahme"]);
    expect(AUTO_QUELLEN.includes("stellungnahme"), "elle n'est PAS une source auto").toBe(false);
    expect(100 + Object.values(n.posten).reduce((s, d) => s + d, 0)).toBe(n.gesamt);
  });

  it("⑭ le défaut par défaut du barème reste le point de départ documenté", () => {
    expect(NOTE_START).toBe(100);
  });
});
