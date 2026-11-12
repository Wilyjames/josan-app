// ============================================================
//  BANC · SMART §7.3 À L'ÉCRAN — LE MUR DEVIENT UNE PORTE, ET RIEN DE PLUS.
//
//  07.10.2026. Trois mesures : le bouton « Ja, fragen » ne paraît QUE sur un
//  refus de droit et seulement quand quelqu'un peut ; une réponse de relais
//  n'apparaît dans le fil que si l'hôte a passé ses notifications ; et une
//  question ordinaire n'offre aucun relais.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import AssistentFrage from "../components/AssistentFrage.jsx";
import { relaisAntworten, RELAIS_TYP } from "../../../lib/assistent/staffelstab.js";

const WELT = {
  jetzt: new Date(2026, 9, 7, 9, 0, 0),
  data: {
    stammdaten: { mitarbeiter: [{ name: "Alain Nguemnang" }], kunden: ["Infrago"] },
    weeks: [{ monday: "2026-10-05", blocks: [{ titles: ["Kandel", "", "", "", "", "", ""] }] }],
  },
};
/** Un profil qui n'a ni le plan ni la paie : ses questions seront refusées
 *  par le DROIT, et c'est exactement le cas que le relais sert. */
const MATERIAL = { drole: "material", schreibRechte: {}, person: { name: "le propriétaire" } };
const EINSATZLEITUNG = { drole: "einsatzleiter", schreibRechte: {}, person: { name: "le propriétaire" } };

const html = (props) => renderToStaticMarkup(createElement(AssistentFrage, {
  welt: WELT, sprache: "de", gross: true, jetzt: WELT.jetzt, speicher: null, ...props,
}));

describe("CHAÎNE · le relais à l'écran", () => {
  //  CE QUE CE BANC NE MESURE PAS, ET POURQUOI C'EST DIT. La proposition de
  //  relais naît d'une question REFUSÉE, donc d'une question tapée : un rendu
  //  statique ne tape pas. La règle elle-même (quand un relais se propose, qui
  //  le porte, ce que le message emporte) est mesurée au complet dans
  //  `lib/assistent/__tests__/smart-d3-staffelstab.test.js` ; le câblage de ce
  //  bouton se verra au navigateur, dans la chaîne. Ici on mesure ce qu'un
  //  rendu peut prouver, et on ne fait pas passer un banc pour un écran.
  it("un profil sans droit ouvre son écran sans relais tant qu'il n'a rien demandé", () => {
    const h = html({ kontext: MATERIAL, tueren: { sende: () => {}, logEreignis: () => {} } });
    expect(h).toContain("ja-gross");
    expect(h).not.toContain('data-anker="assistent.relais"');
  });

  it("un profil qui a le droit ne reçoit aucun relais", () => {
    const h = html({ kontext: EINSATZLEITUNG });
    expect(h).not.toContain('data-anker="assistent.relais"');
  });

  it("sans notifications de l'hôte, aucune réponse n'apparaît", () => {
    expect(html({ kontext: MATERIAL })).not.toContain('data-anker="assistent.relais-antwort"');
  });

  it("une réponse de relais passée par l'hôte apparaît dans le fil", () => {
    const antwort = relaisAntworten(
      { id: "rel-1", typ: RELAIS_TYP, von: "material", text: "Prüfe den Monat." },
      "Der Monat ist geprüft.", { profil: "lohn" },
    );
    const h = html({ kontext: MATERIAL, meldungen: [antwort] });
    expect(h).toContain('data-anker="assistent.relais-antwort"');
    expect(h).toContain("Der Monat ist geprüft.");
  });

  it("une notification qui n'est pas une réponse de relais n'entre pas dans le fil", () => {
    const h = html({ kontext: MATERIAL, meldungen: [{ id: "m-2", typ: "mitteilung", text: "Etwas anderes" }] });
    expect(h).not.toContain("Etwas anderes");
  });
});
