// ============================================================
//  Test final 10.08 · S-127 — DÉFAUT n°51 : UNE LISTE VIDE VOULAIT DIRE
//  « TOUT ».
//
//  Mesuré à l'écran, en production, sur le profil Statistiker. Son entrée au
//  catalogue est explicite :
//
//      ROLE_TOPICS.statistiker = []      // aucun sujet de Mitarbeiter
//
//  L'écran des Mitteilungen faisait pourtant :
//
//      const allowed = (topics && topics.length) ? topics : Object.keys(TOPICS);
//
//  `[]` est falsy une fois passé par `.length` — la liste vide tombait dans le
//  repli et rendait les SIX sujets. Le Statistiker lisait le fil privé de
//  FINALTEST-MA-01 : une demande de congé, un **arrêt maladie approuvé**, et
//  le message privé du test. Avec le champ d'envoi actif.
//
//  `undefined` (rôle absent du catalogue) et `[]` (rôle qui n'a droit à rien)
//  ne sont pas la même chose. Ces bancs tiennent la différence.
// ============================================================
import { describe, it, expect } from "vitest";
import { ROLE_TOPICS, TOPICS } from "../lib/roles.js";

/** La règle telle qu'elle est écrite dans l'écran, isolée pour être éprouvée. */
const themenFuer = (topics) => (Array.isArray(topics) ? topics : Object.keys(TOPICS));

/** L'ancienne règle, gardée pour montrer précisément ce qui a changé. */
const alteRegel = (topics) => ((topics && topics.length) ? topics : Object.keys(TOPICS));

describe("n°51 · une liste de sujets vide reste vide", () => {
  it("① le Statistiker n'a AUCUN sujet — c'est le catalogue qui le dit", () => {
    expect(ROLE_TOPICS.statistiker).toEqual([]);
  });

  it("② …et l'écran lui en donne zéro", () => {
    expect(themenFuer(ROLE_TOPICS.statistiker)).toEqual([]);
  });

  it("③ l'ancienne règle lui en donnait SIX — le défaut, reproduit", () => {
    expect(alteRegel(ROLE_TOPICS.statistiker)).toEqual(Object.keys(TOPICS));
    expect(alteRegel(ROLE_TOPICS.statistiker).length).toBeGreaterThan(0);
  });

  it("④ un rôle ABSENT du catalogue garde son repli — c'est le seul cas légitime", () => {
    expect(themenFuer(ROLE_TOPICS.rolle_die_es_nicht_gibt)).toEqual(Object.keys(TOPICS));
    expect(themenFuer(undefined)).toEqual(Object.keys(TOPICS));
    expect(themenFuer(null)).toEqual(Object.keys(TOPICS));
  });

  it("⑤ les rôles qui ont des sujets gardent EXACTEMENT les leurs", () => {
    expect(themenFuer(ROLE_TOPICS.lohn)).toEqual(["lohn"]);
    expect(themenFuer(ROLE_TOPICS.kraftstoff)).toEqual(["kraftstoff"]);
    expect(themenFuer(ROLE_TOPICS.material)).toEqual(["material"]);
    expect(themenFuer(ROLE_TOPICS.lnb)).toEqual(["ln"]);
    expect(themenFuer(ROLE_TOPICS.einsatzleiter)).toEqual(["allgemein", "problem"]);
  });

  it("⑥ la direction garde tout — la correction ne resserre personne d'autre", () => {
    for (const r of ["master", "chefin", "teamleiter"]) {
      expect(themenFuer(ROLE_TOPICS[r])).toEqual(Object.keys(TOPICS));
    }
  });

  it("⑦ sans sujet, aucun message n'est visible — la porte, pas l'affichage", () => {
    const allowed = themenFuer(ROLE_TOPICS.statistiker);
    const vis = (m) => allowed.includes(m.topic);
    const fil = [
      { topic: "allgemein", text: "Krankmeldung (AU) — genehmigt" },
      { topic: "lohn", text: "Lohnabrechnung" },
      { topic: "ln", text: "LN akzeptiert" },
    ];
    expect(fil.filter(vis)).toEqual([]);
  });

  it("⑧ le Lohnbüro ne voit QUE la paie — le voisin ne déborde pas", () => {
    const allowed = themenFuer(ROLE_TOPICS.lohn);
    const vis = (m) => allowed.includes(m.topic);
    const fil = [
      { topic: "lohn", text: "Lohnabrechnung Juli" },
      { topic: "allgemein", text: "Krankmeldung (AU) — genehmigt" },
      { topic: "material", text: "Warnweste fehlt" },
    ];
    expect(fil.filter(vis).map((m) => m.topic)).toEqual(["lohn"]);
  });
});
