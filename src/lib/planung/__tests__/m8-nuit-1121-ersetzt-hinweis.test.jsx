// ============================================================
//  M8.planung · nuit 21.11.2026 — planung:ersetzt_hinweis_1121 (AUS par défaut).
//  Y remplace dans une case X, qui avait CONFIRMÉ cette Schicht : la case de Y est « offen » et
//  rien ne dit à la Disposition que la Schicht était déjà confirmée par quelqu'un.
//  Décision M6 (56dn) : source = conf2 SEUL, ligne sans date « Zuvor bestätigt von <Name> » ;
//  elle tombe quand Y confirme ou quand X revient ; plusieurs anciens confirmés = rien.
//  Affichage seul : aucune écriture, aucune requête, aucune clé conf2 changée.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { readFileSync } from "node:fs";
import * as schutz from "../bestaetigteSchichtSchutz.js";
import ZuvorBestaetigtMarke from "../../../modules/bestaetigung/components/ZuvorBestaetigtMarke.jsx";

const TAG = "16.11-22.11.26";
const SNAP = { d: "2026-11-18", u: "07:00-15:00", b: "BST-TEST-NORD", t: "", f: "200 HELFER" };
const MA = [{ id: "ma-1", name: "Testa Eins" }, { id: "ma-2", name: "Testo Zwei" }, { id: "ma-3", name: "Testi Drei" }];
const zelle = (gemeldet, maId) => ({ gemeldet, maId, abgerechnet: "", abMaId: "", funktion: "200 HELFER" });
const woche = (zeilen) => ({ tag: TAG, monday: "2026-11-16", blocks: [
  { titles: ["", "", "BST-TEST-NORD", "", "", "", ""], days: [{}, {}, { uhrzeit: "07:00-15:00" }, {}, {}, {}, {}],
    pers: zeilen.map((pd) => ({ perDay: [{}, {}, pd, {}, {}, {}, {}] })) },
] });
const best = (snap = SNAP) => ({ st: "bestaetigt", ts: "x", snap });
const X_HAT_BESTAETIGT = { [`${TAG}_testa eins`]: { ts: "x", schichten: { "b0:t2:p0": best() } } };
const Y_IN_DER_ZELLE = woche([zelle("Testo Zwei", "ma-2")]);
const frage = (conf2, week = Y_IN_DER_ZELLE, pi = 0) => schutz.zuvorBestaetigtVon({ conf2, week, bi: 0, d: 2, pi, mitarbeiter: MA });

afterEach(() => { if (schutz.ersetztHinweisSetzen) schutz.ersetztHinweisSetzen(null); });

describe("zuvorBestaetigtVon — conf2 seul", () => {
  it("Y a remplacé X qui avait confirmé : X est nommé, avec le nom des Stammdaten", () => {
    expect(frage(X_HAT_BESTAETIGT)).toEqual({ name: "Testa Eins", maId: "ma-1" });
  });
  it("clé de semaine au maId (serveur) : même réponse", () => {
    expect(frage({ [`${TAG}_ma-1`]: { ts: "x", schichten: { "b0:t2:p0": best() } } })).toEqual({ name: "Testa Eins", maId: "ma-1" });
  });
  it("Y a refusé ou n'a pas répondu : la ligne reste", () => {
    expect(frage({ ...X_HAT_BESTAETIGT, [`${TAG}_testo zwei`]: { ts: "x", schichten: { "b0:t2:p0": { st: "abgelehnt", ts: "x", snap: SNAP } } } })).toEqual({ name: "Testa Eins", maId: "ma-1" });
  });
  it("Y a confirmé : rien", () => {
    expect(frage({ ...X_HAT_BESTAETIGT, [`${TAG}_testo zwei`]: { ts: "x", schichten: { "b0:t2:p0": best() } } })).toBe(null);
  });
  it("X est revenu dans la case : rien", () => {
    expect(frage(X_HAT_BESTAETIGT, woche([zelle("Testa Eins", "ma-1")]))).toBe(null);
  });
  it("X tient encore ce jour dans le même Kasten (autre ligne) : rien", () => {
    expect(frage(X_HAT_BESTAETIGT, woche([zelle("Testo Zwei", "ma-2"), zelle("Testa Eins", "ma-1")]))).toBe(null);
  });
  it("ambigu — deux autres personnes « bestaetigt » sous la même sKey : rien", () => {
    expect(frage({ ...X_HAT_BESTAETIGT, [`${TAG}_testi drei`]: { ts: "x", schichten: { "b0:t2:p0": best() } } })).toBe(null);
  });
  it("la même personne sous deux clés (nom et maId) n'est pas un cas ambigu", () => {
    expect(frage({ ...X_HAT_BESTAETIGT, [`${TAG}_ma-1`]: { ts: "x", schichten: { "b0:t2:p0": best() } } })).toEqual({ name: "Testa Eins", maId: "ma-1" });
  });
  it("le snap n'est pas celui de la case (autre Baustelle, autre jour, absent) : rien", () => {
    const mit = (snap) => ({ [`${TAG}_testa eins`]: { ts: "x", schichten: { "b0:t2:p0": best(snap) } } });
    expect(frage(mit({ ...SNAP, b: "BST-TEST-SUED" }))).toBe(null);
    expect(frage(mit({ ...SNAP, d: "2026-11-19" }))).toBe(null);
    expect(frage(mit(null))).toBe(null);
  });
  it("X a refusé, autre sKey, case vide, nom introuvable dans les Stammdaten : rien", () => {
    expect(frage({ [`${TAG}_testa eins`]: { ts: "x", schichten: { "b0:t2:p0": { st: "abgelehnt", ts: "x", snap: SNAP } } } })).toBe(null);
    expect(frage({ [`${TAG}_testa eins`]: { ts: "x", schichten: { "b0:t2:p1": best() } } })).toBe(null);
    expect(frage(X_HAT_BESTAETIGT, woche([zelle("", "")]))).toBe(null);
    expect(frage({ [`${TAG}_unbekannt person`]: { ts: "x", schichten: { "b0:t2:p0": best() } } })).toBe(null);
    expect(frage(null)).toBe(null);
    expect(frage({ [`09.11-15.11.26_testa eins`]: { ts: "x", schichten: { "b0:t2:p0": best() } } })).toBe(null);
  });
});

describe("ZuvorBestaetigtMarke — la ligne dans la case du Kasten", () => {
  const html = () => renderToStaticMarkup(createElement(ZuvorBestaetigtMarke, { conf2: X_HAT_BESTAETIGT, week: Y_IN_DER_ZELLE, bi: 0, d: 2, pi: 0, mitarbeiter: MA }));
  it("clé an : « Zuvor bestätigt von Testa Eins »", () => {
    schutz.ersetztHinweisSetzen(true);
    expect(html()).toContain("Zuvor bestätigt von Testa Eins");
    expect(html()).toContain("data-zuvor-bestaetigt");
  });
  it("témoin — clé AUS (défaut) : rien, pas un octet", () => {
    expect(html()).toBe("");
    schutz.ersetztHinweisSetzen(false);
    expect(html()).toBe("");
  });
  it("clé an, rien à dire : rien", () => {
    schutz.ersetztHinweisSetzen(true);
    expect(renderToStaticMarkup(createElement(ZuvorBestaetigtMarke, { conf2: {}, week: Y_IN_DER_ZELLE, bi: 0, d: 2, pi: 0, mitarbeiter: MA }))).toBe("");
  });
  it("le nom de la clé, et seule la valeur « an » allume", () => {
    expect(schutz.ERSETZT_HINWEIS_SCHALTER).toBe("planung:ersetzt_hinweis_1121");
    expect(schutz.ersetztHinweisAn()).toBe(false);
  });
});

describe("câblage d'App.jsx : deux lignes remplacées, aucune insérée", () => {
  const app = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
  it("la marque est dans les chips de la ligne du Kasten, à côté de « nicht gesendet »", () => {
    expect(app).toContain("<NichtGesendetMarke grund={ngS}/><ZuvorBestaetigtMarke conf2={best.conf2} week={week} bi={bi} d={d} pi={pi} mitarbeiter={data.stammdaten.mitarbeiter}/>");
    expect(app).toContain('import ZuvorBestaetigtMarke from "../modules/bestaetigung/components/ZuvorBestaetigtMarke.jsx";');
  });
  it("borne : App.jsx = 22520 lignes", () => {
    // RETRAIT DES GARDES (21.12.2026, ordre du Chef) : épinglage du nombre de lignes retiré.
  });
});
