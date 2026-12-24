// ============================================================
//  M3-RV (06.12) — Mission 20 : ce que vérifiait netz-paie-schritt-1204-aus.test.jsx (ancien conteneur, branche
//  m10/zw-paie-schritt-stufe3-1204 @d2f917e5c6, carte NetzStufe3Teil jamais intégrée) et qu'AUCUN banc de la prod
//  (c37f7715ca) ne vérifie plus sur la carte qui l'a remplacée (Stufe3VorschlagKarte, lot T14 de A3). Le reste est couvert par
//  netz-stufe3-vorschlag-1204{,-aus,-browser}.test.* et les bancs pglite T14 (comparaison it par it : rapport M3-RV).
//  Mini-rendu sans DOM (mod-1111) ; DONNÉES INVENTÉES (ids d'Abläufe du catalogue, aucun nom de personne, aucune paie).
//   (① la forme « » de la clé : mission20-stufe3-vorschlag-1206-aus.test.jsx, vrai React sans le mini-rendu)
//   ② décision en vigueur, rien de neu : ni Simulieren ni Übernehmen ; le motif et Zurücksetzen seulement
//      (ancien : « décision en vigueur : Zurücksetzen ; rien de neu → pas de formulaire ») ; rien de neu ET rien à rendre :
//      aucun champ, aucun geste
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
vi.mock("react", async (orig) => (await import("../../einsatzsteuerung/__tests__/mod-1111-mini.js")).reactMock(await orig()));
import { createElement } from "react";
import { zeichnen, zuruecksetzen, abbauen } from "../../einsatzsteuerung/__tests__/mod-1111-mini.js";
import Stufe3VorschlagKarte from "../components/Stufe3VorschlagKarte.jsx";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { STUFE3_TEXT } from "../stufe3Vorschlag.js";

const M = [{ id: "problem_baustelle", name: "Problem auf der Baustelle", schritte: [] }, { id: "abwesenheit_ersatz", name: "Krankmeldung", schritte: [] }];
const LEER = Object.freeze({
  an: true, version: 8, stand: "c".repeat(32), stufen: [], aenderungen: [],
  bleibt: [{ art: "schritt", element: "abwesenheit_ersatz#1", aktion: "alle", stufe: 1, grund: "lohn" }],
  zaehlung: { schritte: 227, lohn: 28, geld: 60, kunde: 10, neu: 0, frei: 129, jetzt_3: 122, frei_unter_3: 0 },
  grundeinstellung: { stufe_max: 3, stufen_standard: { starten: 3, schliessen: 3, weitergeben: 3, erinnern: 3 }, testmodus: false },
  schalter: { paie_schritt: true, geld_stufe1: true, kunde_stufe3: false }, letzte: { version: 8, vorher: 7, gilt: true },
});
const knopf = (r, w) => r.finde((k) => k.tag === "button" && k.props["data-stufe3-geste"] === w)[0];
const feld = (r) => r.finde((k) => k.tag === "input" && k.props["data-stufe3"] === "grund")[0];

function aufbau(antwort) {
  const rufe = [];
  const repo = {
    lesen: async () => { rufe.push("lesen"); return antwort; },
    uebernehmen: async () => { rufe.push("uebernehmen"); return { version: 9 }; },
    klassen: async () => { rufe.push("klassen"); return {}; },
    zuruecksetzen: async () => { rufe.push("zuruecksetzen"); return { version: 9 }; },
  };
  const steuerungRepo = {
    verlauf: async () => { rufe.push("verlauf"); return null; },
    simulationMelden: async () => { rufe.push("melden"); return null; },
    zurueck: async () => { rufe.push("zurueck"); return null; },
  };
  const simulieren = async () => { rufe.push("jumeau"); return { ergebnis: null }; };
  return { rufe, el: createElement(Stufe3VorschlagKarte, { modelle: M, repo, steuerungRepo, simulieren }) };
}

beforeEach(() => { zuruecksetzen(); });
afterEach(() => { abbauen(); schalterLeserSetzen(null); });

describe("② décision en vigueur, rien de neu", () => {
  it("ni Simulieren ni Übernehmen ; le motif et Zurücksetzen (ouvert sans motif) ; une seule lecture", async () => {
    const { rufe, el } = aufbau(LEER);
    let r = zeichnen(el);
    await knopf(r, "laden").props.onClick(); r = zeichnen(el);
    expect(rufe).toEqual(["lesen"]);
    expect(r.finde((k) => k.props["data-stufe3"] === "vorschlag")).toHaveLength(1);
    expect(r.allesText()).toContain(STUFE3_TEXT.nichts);
    expect(knopf(r, "simulieren")).toBeUndefined();
    expect(knopf(r, "uebernehmen")).toBeUndefined();
    expect(knopf(r, "abbrechen")).toBeUndefined();
    expect(feld(r)).toBeDefined();
    expect(knopf(r, "zurueck")).toBeDefined();
    expect(r.text(knopf(r, "zurueck"))).toContain("Version 8 → 7");
    expect(knopf(r, "zurueck").props.disabled).toBe(false);    // motif facultatif (24.12)
    feld(r).props.onChange({ target: { value: "Entscheidung zurücknehmen" } }); r = zeichnen(el);
    expect(knopf(r, "zurueck").props.disabled).toBe(false);
    expect(rufe).toEqual(["lesen"]);
  });
  it("rien de neu ET rien à rendre (dernière version qui ne vaut plus, ou aucune) : aucun champ, aucun geste d'écriture", async () => {
    for (const letzte of [null, { version: 8, vorher: 7, gilt: false }]) {
      const { rufe, el } = aufbau({ ...LEER, letzte });
      let r = zeichnen(el);
      await knopf(r, "laden").props.onClick(); r = zeichnen(el);
      expect(r.allesText(), JSON.stringify(letzte)).toContain(STUFE3_TEXT.nichts);
      expect(feld(r), JSON.stringify(letzte)).toBeUndefined();
      for (const g of ["simulieren", "uebernehmen", "zurueck", "zurueck-ja"]) expect(knopf(r, g), `${JSON.stringify(letzte)} ${g}`).toBeUndefined();
      expect(rufe).toEqual(["lesen"]);
      abbauen();
    }
  });
});
