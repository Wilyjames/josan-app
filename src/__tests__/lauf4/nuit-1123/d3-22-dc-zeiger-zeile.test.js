// ============================================================
//  NUIT 23.11 · n°606 · d3-22 — DEUX PROPOSITIONS ET UN SEUL BOUTON.
//  Datencenter, liste des propositions (`.dc-zeile`) : la ligne n'a que `key={v.zeiger.id}`,
//  qui n'arrive jamais dans le DOM ; les boutons « bestätigen » / « verwerfen » sont jumeaux
//  d'une ligne à l'autre. Rien ne dit quelle proposition un bouton vise.
//  Correctif sous read_from["datencenter:zeiger_zeile_1123"] = "an" (AUS par défaut) :
//  la ligne porte `data-zeiger` = l'id entier du Zeiger.
//  Données inventées.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import DatencenterSituationen from "../../../modules/datencenter/components/DatencenterSituationen.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";

const SCHALTER = "datencenter:zeiger_zeile_1123";
const ID_A = "dr:q:re:RE-TEST-0001>kasten:TEST-B01>weistNach";
const ID_B = "dr:q:re:RE-TEST-0002>kasten:TEST-B02>weistNach";
const zeiger = (id, wurzel) => ({ id, wurzel, ziel: { art: "kasten", id: "TEST-B01" },
  rolle: "weistNach", indizien: [{ art: "nummer", text: "Rechnungsnummer im Namen" }] });
const markup = () => renderToStaticMarkup(createElement(DatencenterSituationen, {
  situationen: { anzahl: 2, deckung: null, ohneZeiger: [], fehlendeQuellen: null,
    vorschlaege: [
      { zeiger: zeiger(ID_A, "dr:q:re:RE-TEST-0001"), eintrag: { id: "e1", name: "RE-TEST-0001.pdf" } },
      { zeiger: zeiger(ID_B, "dr:q:re:RE-TEST-0002"), eintrag: null },
    ] },
  zielName: (z) => z.id, akteur: "Test Akteur", weeks: [], toast: () => {}, onFiche: () => {}, registerFehler: null,
}));
const attr = (id) => `data-zeiger="${id.replace(/>/g, "&gt;")}"`;
afterEach(() => schalterLeserSetzen(null));

describe("d3-22 · la ligne d'une proposition se laisse viser", () => {
  it("AN : chaque ligne porte SON id de Zeiger, entier, une fois", () => {
    schalterLeserSetzen(() => ({ [SCHALTER]: "an" }));
    const m = markup();
    expect(m.split(attr(ID_A)).length - 1).toBe(1);
    expect(m.split(attr(ID_B)).length - 1).toBe(1);
    expect(m.split('data-anker="datencenter.vorschlag"').length - 1).toBe(2);
  });
  it("AUS (défaut) : le rendu d'avant, sans attribut", () => {
    expect(markup()).not.toContain("data-zeiger=");
  });
});
