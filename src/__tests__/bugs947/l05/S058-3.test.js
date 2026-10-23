//  S058-3 / S058-2 (MEDIUM) — la quatrieme verification ne regardait pas le
//  plan.
//
//  Le commentaire de `freigabePapierPruefen` promet ceci, en toutes lettres :
//  « Une obligation manuscrite n'est tenable que si la feuille qui la porte
//  s'imprime — DONC SI LE PLAN DU PDF EXISTE ET PLACE LA CASE. Une obligation
//  declaree que le gabarit ne situe NULLE PART (ni dans le bloc des
//  signatures, ni dans une colonne d'une table du document) n'a pas de chemin :
//  personne ne pourra jamais la fermer, et le dossier attendrait pour
//  l'eternite. »
//
//  Le code ne verifiait que deux choses : plan.seiten >= 1, et un libelle sur
//  chaque obligation. Un plan qui ne porte PAS la case passait au vert. Un plan
//  perime, ou mesure sur un autre gabarit que celui qui declare les
//  obligations, liberait donc un document dont une obligation manuscrite
//  n'avait aucune place pour etre fermee.
import { describe, it, expect } from "vitest";
import { freigabePapierPruefen, planPlatzFuer } from "../../../lib/dokument/vertrauen.js";
import { messeDokumentPdf } from "../../../lib/dokument/pdf.js";

await import("jspdf");

//  Deux obligations manuscrites : une zone de signature papier (aucun `recht`,
//  donc `art` papier) et une colonne de table marquee `papierpflicht`.
const gabarit = (mitSpalte) => ({
  id: "g-papier", version: "1", titel: "Leistungsnachweis",
  kopf: [],
  abschnitte: [{
    art: "tabelle", tabelle: "stunden", titel: "Stunden",
    spalten: [
      { feld: "name", label: "Name", gewicht: 2 },
      ...(mitSpalte ? [{ feld: "zeichen", label: "Unterschrift MA", gewicht: 1, papierpflicht: "mitarbeiter" }] : []),
    ],
  }],
  unterschriften: [{ label: "Bauueberwacher", id: "bu" }],
});

const DOK = {
  id: "d-1", wurzel: "d-1", version: 1, vorlage: "g-papier", vorlageVersion: "1",
  tabellen: { stunden: [{ name: "Alain Nguemnang" }] },
};

describe("S058-3 / S058-2 — une obligation que le plan ne situe pas est refusee", () => {
  it("le plan du MEME gabarit place les deux obligations : c'est un oui", async () => {
    const g = gabarit(true);
    const plan = await messeDokumentPdf(g, DOK);
    expect(freigabePapierPruefen(DOK, g, plan)).toBeNull();
  });

  it("un plan qui a perdu la colonne refuse, et il nomme l'obligation", async () => {
    //  Le gabarit declare l'obligation de colonne ; le plan a ete mesure sans
    //  elle (un plan perime, ou mesure sur une autre version du modele).
    const g = gabarit(true);
    const planOhne = await messeDokumentPdf(gabarit(false), DOK);
    const r = freigabePapierPruefen(DOK, g, planOhne);
    expect(r).not.toBeNull();
    expect(r.code).toBe("freigabe_ohne_papierweg");
    expect(r.grund).toBe("kein_platz_im_plan");
    expect(r.pflichten).toEqual(["stunden.zeichen"]);
  });

  it("planPlatzFuer dit OU se trouve chaque obligation", async () => {
    const g = gabarit(true);
    const plan = await messeDokumentPdf(g, DOK);
    expect(planPlatzFuer(plan, { quelle: "spalte", tabelle: "stunden", spalte: "zeichen", id: "stunden.zeichen" }))
      .toMatchObject({ art: "tabelle", tabelle: "stunden", spalte: "zeichen" });
    expect(planPlatzFuer(plan, { quelle: "unterschriften", id: "bu", label: "Bauueberwacher" }))
      .toMatchObject({ art: "unterschrift", id: "bu" });
    //  Et elle ne trouve pas ce qui n'est pas la.
    expect(planPlatzFuer(plan, { quelle: "spalte", tabelle: "stunden", spalte: "nirgends", id: "x" })).toBe(null);
    expect(planPlatzFuer(plan, { quelle: "unterschriften", id: "niemand", label: "Niemand" })).toBe(null);
    expect(planPlatzFuer(null, { quelle: "unterschriften", id: "bu", label: "Bauueberwacher" })).toBe(null);
  });

  it("un plan trop maigre pour etre interroge ne fabrique pas de refus", async () => {
    //  Une absence de mise en page ne PROUVE pas qu'une case manque : la
    //  maison verifie ce qu'elle sait lire et n'invente pas le reste.
    const g = gabarit(true);
    expect(freigabePapierPruefen(DOK, g, { seiten: 1 })).toBeNull();
  });
});
