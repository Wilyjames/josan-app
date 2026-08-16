// ============================================================
//  16.08 · TEST 31 · DÉFAUT n°200 — LA NOTE NE S'EXPLIQUAIT PAS.
//
//  MESURÉ EN PRODUCTION, Notation & Stellungnahme > NOTEN-ÜBERSICHT :
//
//      T4-MA-STORNO   OBJEKTIV: —   GESAMT: 95
//        📄 LN verspätet -3   ⛽ Tankbeleg fehlt -2   🗂 Dokument spät -2
//
//  Barème lu dans les champs (`get_page_text` ne montre jamais une valeur de
//  formulaire — piège APP_TRAPS) : `STARTWERT 100`, et `pünktlich = bonus +1`.
//  **100 − 3 − 2 − 2 = 93, et l'écran dit 95.** Deux points manquent à l'appel
//  et n'apparaissent nulle part. La carte ne se déplie pas : il n'existe aucun
//  détail par personne. **La table ne peut pas expliquer son propre total.**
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
//  discuter la responsabilité — « nommer n'est pas condamner ». Une note qu'on
//  ne peut pas refaire à partir de ce qui l'accompagne n'est pas discutable :
//  elle ne se conteste pas, elle se subit. Même famille que le n°195 (un total
//  qui ne se réconcilie pas avec ses lignes), sur un objet bien plus sensible
//  qu'un écran de paie.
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
  it("① ⭐ LE CAS MESURÉ : le total dit 95, et les postes l'expliquent enfin", () => {
    const n = notationFuerMa(MESURE, "ma1", 100);
    expect(n.gesamt, "le chiffre lu a l'ecran").toBe(95);
    const somme = Object.values(n.posten).reduce((s, d) => s + d, 0);
    expect(100 + somme, "100 − 7 + 2 = 95").toBe(n.gesamt);
  });

  it("② ⭐ LE DÉFAUT REJOUÉ : l'ancien détail ne pouvait PAS expliquer le total", () => {
    const n = notationFuerMa(MESURE, "ma1", 100);
    // L'ancien `abzuege` : negatifs des sources AUTO seulement.
    const ancien = Object.values(n.abzuege).reduce((s, d) => s + d, 0);
    expect(ancien, "les puces d'alors totalisaient −7").toBe(-7);
    expect(100 + ancien, "…donc 93 affiché sous un total de 95").toBe(93);
    expect(100 + ancien).not.toBe(n.gesamt);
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
