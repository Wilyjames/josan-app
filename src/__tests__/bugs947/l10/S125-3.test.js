// ============================================================
//  BUGS-947 / L10 · S125-3 — UNE PRESENCE N'EST PAS UNE SIGNATURE.
//
//  Le fait : `urheber()` prenait la PREMIERE presence dont le `kasten`
//  portait le titre du Kasten du conflit, et en faisait l'auteur de la valeur
//  enregistree. Contre sa propre promesse (« on ne devine personne ») :
//   · une presence dit « cette session tient ce Kasten MAINTENANT », jamais
//     « cette session a ecrit CETTE valeur » — un collegue qui a seulement
//     ouvert le Kasten etait nomme auteur, dans la boite ou l'on tranche
//     entre sa saisie et la sienne ;
//   · deux Kaesten de MEME titre sont indiscernables : c'est alors l'autre
//     qui est nomme ;
//   · la presence expire en 90 s, donc le meme fait changeait d'auteur.
//  Et le conflit que `planMerge` rend — { pfad, meins, server, basis } — ne
//  porte AUCUN auteur : il n'y avait rien a lire.
//
//  Fixtures inventees, aucune donnee personnelle.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import AUTO from "../../../i18n.auto.js";
import { uebersetzungenEinmischen } from "../../../i18n.js";
import PlanKonflikte from "../../../modules/einsatzsteuerung/components/PlanKonflikte.jsx";
import { planZusammenfuehren } from "../../../lib/planMerge.js";

beforeAll(() => { uebersetzungenEinmischen(AUTO); });

const lisbar = (html) => String(html)
  .replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, "&");
const rendre = (p) => lisbar(renderToStaticMarkup(createElement(PlanKonflikte, p)));

// Deux Kaesten, et ils portent le MEME titre — le planning en a.
const WOCHE = {
  tag: "2026-KW41", monday: "2026-10-05T00:00:00.000Z",
  blocks: [
    { addr: "", rechnr: "", titles: Array(7).fill("Nordstrecke"), days: [], pers: [], mat: [] },
    { addr: "", rechnr: "", titles: Array(7).fill("Nordstrecke"), days: [], pers: [], mat: [] },
  ],
};
const KONFLIKT = { pfad: "blocks.1.days.1.uhrzeit", meins: "22:00", server: "06:00", basis: "18:00" };
// Un collegue qui a seulement OUVERT le premier Kasten du meme nom.
const PRAESENZ = [{ sitzung: "sz-2", name: "Planer Nord", kasten: "Nordstrecke",
  seit: "2026-10-05T07:12:00.000Z" }];

describe("S125-3 · l'ecran ne nomme personne qu'il n'a pas mesure", () => {
  it("un conflit que planMerge rend ne porte aucun auteur", () => {
    const basis = { tag: "T", blocks: [{ days: [{ uhrzeit: "18:00" }] }] };
    const meins = { tag: "T", blocks: [{ days: [{ uhrzeit: "22:00" }] }] };
    const server = { tag: "T", blocks: [{ days: [{ uhrzeit: "06:00" }] }] };
    const lauf = planZusammenfuehren(basis, meins, server);
    expect(lauf.konflikte.length).toBeGreaterThan(0);
    for (const k of lauf.konflikte) {
      expect(Object.keys(k).sort()).toEqual(["basis", "meins", "pfad", "server"]);
      expect(k.urheber).toBeUndefined();
    }
  });

  it("une presence sur un Kasten du meme nom n'est plus prise pour l'auteur", () => {
    const h = rendre({ konflikte: [KONFLIKT], woche: WOCHE, praesenz: PRAESENZ,
      onWahl: () => {}, onSchliessen: () => {} });
    expect(h).not.toContain("Planer Nord");
    expect(h).toContain("Eingabe aus einer anderen Sitzung");
  });

  it("sans presence du tout, l'ecran dit la meme chose — et c'est ce qu'il sait", () => {
    const h = rendre({ konflikte: [KONFLIKT], woche: WOCHE, praesenz: [],
      onWahl: () => {}, onSchliessen: () => {} });
    expect(h).toContain("Eingabe aus einer anderen Sitzung");
  });

  it("un auteur PORTE par le conflit se dit, avec son heure", () => {
    const h = rendre({
      konflikte: [{ ...KONFLIKT, urheber: { name: "Planer Nord", seit: "2026-10-05T07:12:00.000Z" } }],
      woche: WOCHE, praesenz: [], onWahl: () => {}, onSchliessen: () => {} });
    expect(h).toContain("Planer Nord");
    expect(h).toContain("Eingabe von");
    expect(h).not.toContain("Eingabe aus einer anderen Sitzung");
  });

  it("une chaine nue vaut un nom, et un nom vide ne se dit pas", () => {
    expect(rendre({ konflikte: [{ ...KONFLIKT, urheber: "Planer Sued" }], woche: WOCHE,
      onWahl: () => {}, onSchliessen: () => {} })).toContain("Planer Sued");
    expect(rendre({ konflikte: [{ ...KONFLIKT, urheber: { name: "  " } }], woche: WOCHE,
      onWahl: () => {}, onSchliessen: () => {} })).toContain("Eingabe aus einer anderen Sitzung");
  });
});
