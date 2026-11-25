// ============================================================
//  TAGESBERICHT · D3 — LA CLÉ tagesbericht:vertretung DANS LES DEUX ÉCRANS (AUS = identique).
//   ① la clé : "an" seulement avec tagesbericht:modul = "an" ; absente, autre valeur, lecteur en panne : AUS ;
//   ② « Mein Tagesbericht », onglet Tag : clé AUS → l'arbre d'hier (aucun MeineVertretung, le même TagEditor) ;
//     clé AN → « Meine Vertretung » au-dessus du jour, avec le jour, aujourd'hui et les tâches du rapport ;
//     jamais en lecture (la GF qui lit le rapport d'un autre) ;
//   ③ « Tagesberichte · Team » : clé AUS → les mêmes onglets et Bereiche (LES MÊMES objets) ;
//     clé AN → l'onglet « Vertretung » en dernier, qui monte le Vertretungsplan (sans la barre de période commune).
//  Sans DOM : petit banc à cases pour les hooks (comme team-kalender), arbres parcourus. Données inventées.
// ============================================================
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { Children, isValidElement, Fragment } from "react";

const H = vi.hoisted(() => ({ cases: [], i: 0 }));
vi.mock("react", async (orig) => {
  const R = await orig();
  const useState = (init) => {
    const k = H.i++;
    if (!(k in H.cases)) H.cases[k] = typeof init === "function" ? init() : init;
    return [H.cases[k], (v) => { H.cases[k] = typeof v === "function" ? v(H.cases[k]) : v; }];
  };
  return { ...R, useState, useEffect: () => {}, useMemo: (f) => f(), useCallback: (f) => f, useRef: (v) => ({ current: v }), useId: () => "id" };
});
const D = vi.hoisted(() => ({ bericht: null }));
vi.mock("../hooks.js", () => ({
  useBericht: () => ({ bericht: D.bericht, laedt: false, fehler: null, neuLaden: () => {} }),
  useTeam: () => ({ team: { personen: [] }, laedt: false, fehler: null }),
  useTagSpeichern: () => ({ speichern: () => {} }), useStamm: () => ({ stamm: null }),
}));
const B = vi.hoisted(() => ({ meldungen: [] }));
vi.mock("../../gemeinsam/enteteModell.js", () => ({ enteteVueAn: () => false, useModulBandMelden: (v, d) => { B.meldungen.push([v, d]); } }));
vi.mock("../../dispoteam/kontenLeser.js", () => ({ dispoKontenLesen: async () => ({ konten: null }) }));
vi.mock("../components/TagEditor.jsx", () => ({ default: function TagEditor() { return null; } }));
vi.mock("../components/MeineVertretung.jsx", () => ({ default: function MeineVertretung() { return null; } }));
vi.mock("../components/Vertretungsplan.jsx", () => ({ default: function Vertretungsplan() { return null; } }));
vi.mock("../components/TeamCockpit.jsx", () => ({ default: function TeamCockpit() { return null; } }));
vi.mock("../components/StammEditor.jsx", () => ({ default: function StammEditor() { return null; } }));
vi.mock("../components/ErfassungsStand.jsx", () => ({ default: function ErfassungsStand() { return null; } }));

import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { tagesberichtVertretungAn, VERTRETUNG_SCHALTER } from "../schalter.js";
import MeinTagesbericht from "../components/MeinTagesbericht.jsx";
import TagesberichteTeam from "../components/TagesberichteTeam.jsx";
import MeineVertretung from "../components/MeineVertretung.jsx";
import Vertretungsplan from "../components/Vertretungsplan.jsx";
import TagEditor from "../components/TagEditor.jsx";

const HEUTE = "2026-11-25";
const alle = (el, out = []) => {
  if (Array.isArray(el)) { el.forEach((x) => alle(x, out)); return out; }
  if (!isValidElement(el)) return out;
  out.push(el); Children.forEach(el.props.children, (c) => alle(c, out)); return out;
};
const rendern = (C, props) => { H.i = 0; return alle(C(props)); };
const neu = () => { H.cases = []; H.i = 0; B.meldungen = []; };
const karte = (k) => schalterLeserSetzen(() => k);
const ohneFunktionen = (baum) => baum.map((e) => [typeof e.type === "function" ? e.type.name : e.type === Fragment ? "F" : e.type, e.props["data-reiter"] || e.props["data-panel"] || ""]);

beforeEach(() => {
  neu();
  D.bericht = { profil_id: "p", funktionen: [], zuordnungen: [], themen: [{ id: "t1", funktion_id: "f", titel: "Demo-Thema" }], tage: [], vertretung_aktiv: [] };
  try { globalThis.localStorage?.clear?.(); } catch { /* sans stockage */ }
});
afterEach(() => schalterLeserSetzen(null));

describe("① la clé tagesbericht:vertretung", () => {
  it("\"an\" seulement avec la clé du module ; sinon AUS", () => {
    expect(VERTRETUNG_SCHALTER).toBe("tagesbericht:vertretung");
    karte({}); expect(tagesberichtVertretungAn()).toBe(false);
    karte({ "tagesbericht:vertretung": "an" }); expect(tagesberichtVertretungAn()).toBe(false);
    karte({ "tagesbericht:modul": "an", "tagesbericht:vertretung": "ein" }); expect(tagesberichtVertretungAn()).toBe(false);
    karte({ "tagesbericht:modul": "an", "tagesbericht:vertretung": "an" }); expect(tagesberichtVertretungAn()).toBe(true);
    schalterLeserSetzen(() => { throw new Error("panne"); }); expect(tagesberichtVertretungAn()).toBe(false);
  });
});

describe("② « Mein Tagesbericht » (onglet Tag)", () => {
  const props = { heute: HEUTE, ansicht: "tag", datum: HEUTE };
  it("AUS : l'arbre d'hier — aucun MeineVertretung, le même TagEditor", () => {
    karte({ "tagesbericht:modul": "an" });
    const aus = rendern(MeinTagesbericht, props);
    expect(aus.some((e) => e.type === MeineVertretung)).toBe(false);
    neu();
    karte({ "tagesbericht:modul": "an", "tagesbericht:vertretung": "aus" });
    const auch = rendern(MeinTagesbericht, props);
    expect(ohneFunktionen(auch)).toEqual(ohneFunktionen(aus));
    expect(aus.filter((e) => e.type === TagEditor)).toHaveLength(1);
  });
  it("AN : « Meine Vertretung » au-dessus du jour, avec le jour, aujourd'hui, les tâches et le rapport (noms, affectations, rang)", () => {
    karte({ "tagesbericht:modul": "an", "tagesbericht:vertretung": "an" });
    const baum = rendern(MeinTagesbericht, props);
    const mv = baum.find((e) => e.type === MeineVertretung);
    expect(mv.props).toEqual({ datum: HEUTE, heute: HEUTE, themen: D.bericht.themen, bericht: D.bericht });
    expect(baum.findIndex((e) => e.type === MeineVertretung)).toBeLessThan(baum.findIndex((e) => e.type === TagEditor));
  });
  it("AN mais en lecture (la GF lit le rapport d'un autre) : rien de D3", () => {
    karte({ "tagesbericht:modul": "an", "tagesbericht:vertretung": "an" });
    expect(rendern(MeinTagesbericht, { ...props, nurLesen: true, profil: "x" }).some((e) => e.type === MeineVertretung)).toBe(false);
  });
  it("AN, autres onglets (KW) : rien de D3", () => {
    karte({ "tagesbericht:modul": "an", "tagesbericht:vertretung": "an" });
    expect(rendern(MeinTagesbericht, { ...props, ansicht: "kw" }).some((e) => e.type === MeineVertretung)).toBe(false);
  });
});

describe("③ « Tagesberichte · Team »", () => {
  const reiter = (baum) => baum.filter((e) => e.props["data-reiter"]).map((e) => e.props["data-reiter"]);
  it("AUS : les onglets et les Bereiche d'hier, LES MÊMES objets", () => {
    karte({ "tagesbericht:modul": "an" });
    rendern(TagesberichteTeam, { heute: HEUTE });
    const ohne = B.meldungen.at(-1)[1].bereiche;
    neu();
    karte({ "tagesbericht:modul": "an", "tagesbericht:vertretung": "nein" });
    const baum = rendern(TagesberichteTeam, { heute: HEUTE });
    expect(reiter(baum)).toEqual(["cockpit", "kalender", "lesen", "stamm"]);
    expect(B.meldungen.at(-1)[1].bereiche).toBe(ohne);
    expect(baum.some((e) => e.type === Vertretungsplan)).toBe(false);
    neu();
    expect(rendern(TagesberichteTeam, { heute: HEUTE, start: "vertretung" }).some((e) => e.props["data-panel"] === "cockpit")).toBe(true);
  });
  it("AN : l'onglet « Vertretung » en dernier, il monte le Vertretungsplan sans la barre de période commune", () => {
    karte({ "tagesbericht:modul": "an", "tagesbericht:vertretung": "an" });
    let baum = rendern(TagesberichteTeam, { heute: HEUTE });
    expect(reiter(baum)).toEqual(["cockpit", "kalender", "lesen", "stamm", "vertretung"]);
    expect(B.meldungen.at(-1)[1].bereiche.at(-1)).toMatchObject({ id: "vertretung", titel: "Vertretung", segs: ["vertretung"] });
    neu();
    baum = rendern(TagesberichteTeam, { heute: HEUTE, start: "vertretung" });
    const vp = baum.find((e) => e.type === Vertretungsplan);
    expect(vp.props).toMatchObject({ heute: HEUTE });
    expect(baum.some((e) => e.props["aria-label"] === "Zeitraum")).toBe(false);
  });
  it("AN avec tagesbericht:erinnerung : Stand puis Vertretung", () => {
    karte({ "tagesbericht:modul": "an", "tagesbericht:vertretung": "an", "tagesbericht:erinnerung": "an" });
    expect(reiter(rendern(TagesberichteTeam, { heute: HEUTE }))).toEqual(["cockpit", "kalender", "lesen", "stamm", "stand", "vertretung"]);
  });
});
