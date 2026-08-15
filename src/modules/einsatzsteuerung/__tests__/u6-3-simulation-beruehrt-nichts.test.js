// ============================================================
//  E6 · U6.3 — UNE SIMULATION NE TOUCHE À RIEN, ET ELLE LE DIT.
//
//  Contrat, verbatim :
//
//      « Une simulation ne doit envoyer aucune notification, ne doit pas
//        reset les confirmations, réserver une Unterkunft, créer un Fall ou
//        toucher Tank. Elle doit être clairement marquée et expirer. »
//
//  PROUVER UNE ABSENCE : LE PROBLÈME DE CETTE UNITÉ.
//  Toutes les autres unités prouvent qu'une chose ARRIVE. Celle-ci doit
//  prouver que cinq choses N'ARRIVENT PAS — et une absence ne se teste pas
//  en la constatant une fois. « Aucune notification n'est partie pendant mon
//  essai » ne dit rien du prochain essai.
//
//  La seule preuve qui tienne est STRUCTURELLE : la simulation ne doit pas
//  AVOIR LES MOYENS d'envoyer une notification. Pas « ne le fait pas » —
//  « NE LE PEUT PAS ».
//
//  C'est la même idée qu'en U4.3, où une fonction synchrone ne peut pas
//  attendre un `fetch` : on ne promet pas, on rend impossible.
//
//  CE QUI RESTE UNE PROMESSE, ÉCRIT COMME TEL : l'appelant qui APPLIQUERA le
//  plan, lui, aura ces moyens — c'est son métier. La garantie s'arrête à la
//  frontière de cette unité, et U6.5 devra la reprendre quand le chemin
//  d'écriture sortira d'`App.jsx`.
//
//  Ce banc verrouille la FAMILLE :
//
//   F1  les cinq interdits sont NOMMÉS — un ajout futur sera une décision.
//   F2  tendre un notificateur à la simulation est SANS EFFET : elle ne le
//       regarde pas. C'est la preuve structurelle.
//   F3  …et il n'est jamais appelé, même sur un plan de vingt actions.
//   F4  seules `lesen` et `tuer` survivent au filtre de capacités.
//   F5  une simulation est MARQUÉE, visiblement.
//   F6  elle dit que personne n'a été prévenu — c'est la phrase qui empêche
//       de croire le contraire.
//   F7  périmée, elle le dit AUSSI, et sans prétendre avoir notifié.
//   F8  aucun mot des cinq interdits n'apparaît dans le code des fonctions
//       de simulation (hors commentaires).
// ============================================================
import { describe, it, expect } from "vitest";
import {
  SIMULATION_VERBOTEN, SIMULATION_FAEHIGKEITEN, simulationMarkieren,
  nurLesefaehigkeiten, simulationAnlegen, uebernahmePlan, AKTION_ART,
} from "../logic.js";

const A = (o) => ({ art: AKTION_ART.ZUWEISEN, bi: 0, pi: 1, tag: 2, vorher: "", ...o });

/** Le code SEUL — commentaires **et chaînes** retirés.
 *
 *  TROISIÈME fois que ce piège se referme sur moi : U3.2 (« nicht
 *  angeklickt »), U4.3 (« routeKm(a, b) »), et ici « niemand wurde
 *  benachrichtigt » — le texte qui PROMET l'absence déclenchait la garde
 *  contre la présence. J'avais même commenté le piège juste au-dessus.
 *
 *  La formulation générale, enfin : un grep sur du source doit ignorer les
 *  commentaires ET LES CHAÎNES. Les deux sont « ce qui est DIT » ; seul le
 *  reste est « ce qui est FAIT ». */
const nurCode = (t) => String(t)
  .replace(/\/\*[\s\S]*?\*\//g, "")
  .split("\n").filter((l) => !/^\s*\/\//.test(l)).join("\n")
  .replace(/"(?:[^"\\]|\\.)*"/g, '""')
  .replace(/'(?:[^'\\]|\\.)*'/g, "''")
  .replace(/`(?:[^`\\]|\\.)*`/g, "``");

describe("U6.3 — une simulation ne touche à rien", () => {
  it("F1 · les cinq interdits sont nommés", () => {
    // Nommes pour qu'un ajout futur soit une DECISION, pas un oubli.
    expect(SIMULATION_VERBOTEN).toEqual([
      "benachrichtigung", "bestaetigung_reset", "unterkunft_belegung",
      "fall_anlegen", "tank",
    ]);
  });

  it("F2 · tendre un notificateur est SANS EFFET — la preuve structurelle", () => {
    // « Ne le fait pas » ne vaut rien. « Ne le peut pas », si.
    const appels = [];
    const piegeux = {
      lesen: () => "",
      tuer: () => ({ erlaubt: true }),
      benachrichtigen: (...a) => { appels.push(["notif", a]); },
      unterkunftBuchen: (...a) => { appels.push(["unterkunft", a]); },
      fallAnlegen: (...a) => { appels.push(["fall", a]); },
      tankSchreiben: (...a) => { appels.push(["tank", a]); },
      bestaetigungReset: (...a) => { appels.push(["reset", a]); },
    };
    const filtre = nurLesefaehigkeiten(piegeux);
    expect(Object.keys(filtre).sort()).toEqual(["lesen", "tuer"]);
    expect(filtre.benachrichtigen, "il n'a pas traverse").toBeUndefined();
    expect(appels, "et rien n'a ete appele").toHaveLength(0);
  });

  it("F3 · rien n'est appelé, même sur un plan de vingt actions", () => {
    const appels = [];
    const espion = (nom) => (...a) => { appels.push([nom, a]); };
    const aktionen = Array.from({ length: 20 }, (_, i) => A({ pi: i, wert: `MA-${i}` }));
    const sim = simulationAnlegen({ aktionen });
    const p = uebernahmePlan(sim, nurLesefaehigkeiten({
      lesen: () => "", tuer: () => ({ erlaubt: true }),
      benachrichtigen: espion("notif"), fallAnlegen: espion("fall"),
      unterkunftBuchen: espion("uk"), tankSchreiben: espion("tank"),
      bestaetigungReset: espion("reset"),
    }));
    expect(p.gesamt).toBe(20);
    expect(p.anwendbar).toHaveLength(20);
    expect(appels, "vingt actions, zero effet de bord").toHaveLength(0);
  });

  it("F4 · seules `lesen` et `tuer` survivent au filtre", () => {
    expect(SIMULATION_FAEHIGKEITEN).toEqual(["lesen", "tuer"]);
    // …et ce qui n'est pas une fonction ne passe pas non plus
    expect(Object.keys(nurLesefaehigkeiten({ lesen: "pas une fonction", tuer: () => ({}) })))
      .toEqual(["tuer"]);
    expect(Object.keys(nurLesefaehigkeiten({}))).toEqual([]);
    expect(Object.keys(nurLesefaehigkeiten(null))).toEqual([]);
  });

  it("F5 · une simulation est marquée, visiblement", () => {
    const m = simulationMarkieren(simulationAnlegen({ aktionen: [A({})] }), { heute: "2026-08-15" });
    expect(m.istSimulation).toBe(true);
    expect(m.marke).toBe("SIMULATION");
  });

  it("F6 · elle dit que personne n'a été prévenu", () => {
    // C'est la phrase qui empeche quelqu'un de croire le contraire — et de
    // fermer l'ecran en pensant que les gens savent.
    const m = simulationMarkieren(simulationAnlegen({ aktionen: [A({})] }), { heute: "2026-08-15" });
    expect(m.hinweis).toMatch(/niemand wurde benachrichtigt/);
    expect(m.hinweis).toMatch(/nichts wurde reserviert/);
  });

  it("F7 · périmée, elle le dit aussi — sans prétendre avoir notifié", () => {
    const vieille = simulationAnlegen({ aktionen: [A({})], gueltigBis: "2026-08-10" });
    const m = simulationMarkieren(vieille, { heute: "2026-08-15" });
    expect(m.abgelaufen).toBe(true);
    expect(m.hinweis).toMatch(/abgelaufen/);
    expect(m.hinweis, "meme perimee, elle n'a prevenu personne")
      .toMatch(/niemand wurde benachrichtigt/);
    expect(m.istSimulation, "elle reste une simulation").toBe(true);
  });

  it("F8 · aucun des cinq interdits n'apparaît dans le code de simulation", () => {
    // Grep hors commentaires ET HORS CHAINES. Ce banc a echoue du premier
    // coup sur MA PROPRE chaine « niemand wurde benachrichtigt » — le texte
    // qui promet l'absence declenchait la garde contre la presence.
    // Troisieme occurrence du meme piege dans cette campagne.
    const code = nurCode([
      simulationAnlegen, uebernahmePlan, nurLesefaehigkeiten, simulationMarkieren,
    ].map((f) => f.toString()).join("\n"));
    for (const mot of ["benachrichtig", "unterkunftBuch", "fallAnlegen", "tankSchreib", "bestaetigungReset"])
      expect(code, `« ${mot} » n'a rien a faire ici`).not.toMatch(new RegExp(mot, "i"));
  });
});
