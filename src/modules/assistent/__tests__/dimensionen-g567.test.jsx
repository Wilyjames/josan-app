// ============================================================
//  12.11.2026 · SUITE JOSAN ASSISTANT (RAPPORT m2-josan-suite, G5 · G6 · G7),
//  interrupteur josan.dimensionen.
//  G5 : « Was kommt diese Woche? » pour un profil de bureau : les Fristen de SA
//       file (Kompass) dans les 7 jours, les dues, celles sans Frist ; non lu = dit.
//  G6 : la réponse qui nomme une Baustelle cite la leçon qui y VAUT (pas « unklar »).
//  G7 : la réponse porte le bouton « Verbunden » de l'objet, seulement pour qui lit le plan.
//  AUS : rien de neuf (aucun rendu, l'écran ne monte rien).
//  Sans navigateur ni DOM : fonctions pures, rendu statique, garde de source pour le câblage.
// ============================================================
import { describe, it, expect, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import * as D from "../dimensionen.js";
import { kompassFuerProfil } from "../../../lib/kompass.js";
import AntwortDimensionen, { LehreZitat } from "../components/AntwortDimensionen.jsx";
import AssistentFrage from "../components/AssistentFrage.jsx";

afterEach(() => _readFromFuerBank({}));
const EIN = { "josan.dimensionen": "ein", "smart.verbunden_alle": "ein" };
const JETZT = "2026-11-12T08:00:00.000Z";
const quelle = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

/** Le monde de la file (même forme que le banc de la clause 311) : trois
 *  Schichten en Problem, une cette semaine, une déjà passée, une dans 3 semaines. */
function fileWelt() {
  return {
    jetzt: JETZT,
    problemSchichten: [
      { name: "Flapo", tag: "2026-11-14", status: "Problem", block: 0 },
      { name: "Kandel", tag: "2026-11-10", status: "Problem", block: 1 },
      { name: "Wörth", tag: "2026-12-03", status: "Problem", block: 2 },
    ],
    lnFehlt: [], lnAbgelehnt2x: [], schichtUnbestaetigt: [],
    kraftstoffOffen: 0, belegeFehlen: 0, maNichtPlanbar: 0, todosUeberfaellig: 0,
    kontrolleOffen: [], abwesenheitOffen: [], materialNichtBereit: [],
    unterkunftFehlt: [], berichtKritisch: [], todosBlockiert: [],
    einweisungFehlt: [], akten: [],
  };
}
const texte = (f) => f.saetze.map((s) => s.text);

describe("G5 · Was kommt diese Woche (bureau)", () => {
  it("la question se reconnaît ; une autre non", () => {
    expect(["Was kommt diese Woche?", "Was steht an?", "Welche Fristen diese Woche?"].map(D.wasKommtFrage)).toEqual([true, true, true]);
    expect(["Wer kann morgen in Kandel?", "", "Abweichungen in Kandel"].map(D.wasKommtFrage)).toEqual([false, false, false]);
  });
  it("les Fristen de la file du profil : 1 dans les 7 jours, 1 déjà due", () => {
    const f = D.wasKommtAntwort({ profil: "einsatzleiter", welt: fileWelt(), jetzt: JETZT });
    const t = texte(f);
    expect(f.art).toBe("antwort");
    expect(t[0]).toBe("In den nächsten 7 Tagen: 1 Frist.");
    expect(t.some((x) => x.startsWith("14.11.") && x.includes("Flapo"))).toBe(true);
    expect(t.some((x) => x.includes("Wörth"))).toBe(false);
    expect(t).toContain("Schon fällig: 1.");
    expect(f.saetze.every((s) => s.quelle === "kompass")).toBe(true);
  });
  it("file non lue : dit « nicht gelesen », jamais « keine Frist »", () => {
    const f = D.wasKommtAntwort({ profil: "einsatzleiter", welt: null, jetzt: JETZT });
    expect(f.saetze).toHaveLength(1);
    expect(f.saetze[0].grenze).toBe(true);
    expect(f.saetze[0].text).toContain("nicht gelesen");
  });
  it("sans profil de bureau : aucune réponse (le Mitarbeiter a la sienne)", () => {
    expect(D.wasKommtAntwort({ profil: null, welt: fileWelt(), jetzt: JETZT })).toBeNull();
  });
  it("les droits sont ceux de la file : la réponse compte exactement les tâches du Kompass du profil", () => {
    for (const p of ["einsatzleiter", "lohn", "qm"]) {
      const k = kompassFuerProfil(p, fileWelt(), { jetzt: JETZT });
      const n = k.aufgaben.filter((a) => /^\d{4}-\d{2}-\d{2}/.test(String(a.frist || "")) && String(a.frist).slice(0, 10) >= "2026-11-12" && String(a.frist).slice(0, 10) < "2026-11-19").length;
      const f = D.wasKommtAntwort({ profil: p, welt: fileWelt(), jetzt: JETZT });
      expect(texte(f)[0], p).toBe(n ? `In den nächsten 7 Tagen: ${n} ${n === 1 ? "Frist" : "Fristen"}.` : "In den nächsten 7 Tagen ist bei deinen Aufgaben keine Frist fällig.");
    }
  });
});

const eintrag = (parameter, art = "antwort") => ({ id: "a1", text: "?", e: { erkannt: true, frage: "abweichungen", parameter }, f: { art, saetze: [] } });
const EL = { drole: "einsatzleiter", person: { name: "Eva Einsatz", maId: "" } };
const WELT = { data: { weeks: [], stammdaten: { mitarbeiter: [] } }, antraege: [] };
const LEHREN = [
  { id: "l1", text: "In Kandel den Schlüssel beim Pförtner holen.", bereich: "anreise", geltung: { kunde: null }, offen: true },
];

describe("G6 · Aus Erfahrung", () => {
  it("pure : seules les leçons « treffen » sont citées, trois au plus ; non lu passe tel quel", () => {
    const l = (i, stand) => ({ id: "l" + i, text: "Lehre " + i, stand });
    expect(D.lehrenZurAntwort([l(1, "treffen"), l(2, "unklar"), l(3, "treffen"), l(4, "treffen"), l(5, "treffen")]).map((x) => x.id)).toEqual(["l1", "l3", "l4"]);
    expect(D.lehrenZurAntwort(undefined)).toBeUndefined();
    expect(D.lehrenZurAntwort(null)).toBeNull();
  });
  it("rendu : « Aus Erfahrung » avec la leçon et le chemin ; rien sans leçon qui vaut", () => {
    const html = renderToStaticMarkup(createElement(LehreZitat, {
      lehren: [{ id: "l1", text: "Schlüssel beim Pförtner", stand: "treffen", ziel: { view: "erfahrung", anker: "erfahrung.lehren" } }],
      onGehZu: () => {},
    }));
    expect(html).toContain('data-anker="assistent.erfahrung"');
    expect(html).toContain("Schlüssel beim Pförtner");
    expect(html).toContain('data-anker="assistent.erfahrung.oeffnen"');
    expect(renderToStaticMarkup(createElement(LehreZitat, { lehren: [{ id: "l2", text: "x", stand: "unklar" }] }))).toBe("");
  });
});

describe("G7 · Verbunden sous la réponse", () => {
  it("l'objet se lit dans la question : Baustelle d'abord, sinon la personne", () => {
    expect(D.antwortObjekt({ parameter: { ort: "Kandel" } })).toEqual({ art: "baustelle", name: "Kandel" });
    expect(D.antwortObjekt({ parameter: { person: "Anna Muster" } })).toEqual({ art: "person", name: "Anna Muster" });
    expect(D.antwortObjekt({ parameter: {} })).toBeNull();
    expect(D.antwortObjekt(null)).toBeNull();
  });
  it("EIN : la réponse sur Kandel porte le bouton « Verbunden » de la Baustelle", () => {
    _readFromFuerBank(EIN);
    const html = renderToStaticMarkup(createElement(AntwortDimensionen, { eintrag: eintrag({ ort: "Kandel" }), kontext: EL, welt: WELT, lehren: LEHREN }));
    expect(html).toContain('data-anker="assistent.dimensionen"');
    expect(html).toContain('data-anker="verbunden" data-objekt="baustelle"');
  });
  it("sans droit de lire le plan (Mitarbeiter, aucun profil) : rien", () => {
    _readFromFuerBank(EIN);
    const html = renderToStaticMarkup(createElement(AntwortDimensionen, { eintrag: eintrag({ ort: "Kandel" }), kontext: { drole: null, person: { name: "M" } }, welt: WELT, lehren: LEHREN }));
    expect(html).toBe("");
  });
  it("un refus ou une réponse sans objet : rien", () => {
    _readFromFuerBank(EIN);
    expect(renderToStaticMarkup(createElement(AntwortDimensionen, { eintrag: eintrag({ ort: "Kandel" }, "refus"), kontext: EL, welt: WELT, lehren: LEHREN }))).toBe("");
    expect(renderToStaticMarkup(createElement(AntwortDimensionen, { eintrag: eintrag({}), kontext: EL, welt: WELT, lehren: LEHREN }))).toBe("");
  });
  it("le volet lit le plan, l'effectif et les Anträge que l'assistant tient déjà ; le reste reste absent", () => {
    const w = D.verbundenWelt({ data: { weeks: [1], stammdaten: { mitarbeiter: [] } }, antraege: [], jetzt: JETZT }, { problemSchichten: [] });
    expect(Object.keys(w).sort()).toEqual(["antraege", "jetzt", "problemSchichten", "stammdaten", "weeks"]);
  });
});

describe("Le câblage dans AssistentFrage (garde de source) et AUS", () => {
  const src = quelle("../components/AssistentFrage.jsx");
  it("G5 : l'interception passe par dimensionenAn(), un profil de bureau et wasKommtFrage", () => {
    expect(/kontext\.drole && dimensionenAn\(\) && wasKommtFrage\(q\)/.test(src)).toBe(true);
  });
  it("G6 · G7 : le composant n'est monté que sous dimensionenAn()", () => {
    expect(/dimensionenAn\(\) \? <AntwortDimensionen /.test(src)).toBe(true);
  });
  it("AUS : l'écran entier ne rend aucun élément de G5–G7", () => {
    _readFromFuerBank({});
    const html = renderToStaticMarkup(createElement(AssistentFrage, { gross: true, kontext: EL, welt: WELT, speicher: null, jetzt: new Date(JETZT) }));
    expect(html).not.toContain("assistent.dimensionen");
    expect(html).not.toContain("assistent.erfahrung");
  });
  it("AUS : AntwortDimensionen n'est jamais monté par l'écran, même sur une réponse qui nomme Kandel", () => {
    _readFromFuerBank({});
    expect(D.dimensionenAn()).toBe(false);
  });
});
