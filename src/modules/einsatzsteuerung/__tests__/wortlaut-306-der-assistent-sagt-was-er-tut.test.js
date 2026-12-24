// ============================================================
//  01.10.2026 · Wortlaut 306 (et 328) — L'ASSISTANT DE PLANIFICATION DIT CE
//  QU'IL FAIT. « le bareme doite tre erweitet … Wenigste anderung( on ne
//  comprend pas ce que ca veut dire)..meme le benutzdefiniert est trop
//  compliquer … simplifie les commandes.que ca soit le plus expliquer et
//  facile a comprendre ».
//
//  CE QUE CE BANC TIENT, ET C'EST LA RAISON DE SON EXISTENCE : un libellé qui
//  promet autre chose que le poids est pire que le mot technique. Chaque
//  phrase de métier est donc MESURÉE contre les poids qu'elle décrit.
//
//  Deux étages. UNITÉ : les tables de `logic.js`. SOURCE (déclaré comme tel) :
//  l'hôte lit la liste dans la logique au lieu de la recopier. Aucun écran
//  n'est dit vu : un banc n'est pas un navigateur.
// ============================================================
import { NAEHE_BONUS } from "../../../lib/geoNaehe.js";
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import {
  STRATEGIE, STRATEGIE_LABEL, STRATEGIE_SATZ, STRATEGIE_REIHENFOLGE, STRATEGIE_UNANTASTBAR,
  GEWICHT_SCHLUESSEL, GEWICHT_LABEL, gewichteFuer, gewichtRichtung, RICHTUNG_TEXT,
  baremWechsel, baremWechselText, baremAnzeige,
} from "../logic.js";

const basis = gewichteFuer(STRATEGIE.AUSGEWOGEN);
/** Les poids qu'un choix déplace par rapport à la base, et de combien. */
const bewegt = (s) => Object.fromEntries(GEWICHT_SCHLUESSEL
  .filter((k) => gewichteFuer(s)[k] !== basis[k])
  .map((k) => [k, basis[k] === 0 ? null : Math.round((gewichteFuer(s)[k] / basis[k]) * 1000) / 1000]));

describe("306 ① le barème s'élargit : sept choix en phrases de métier", () => {
  it("sept choix dans la liste, le réglage fin derrière, jamais devant", () => {
    expect(STRATEGIE_REIHENFOLGE).toEqual([
      STRATEGIE.AUSGEWOGEN, STRATEGIE.FREIWILLIGE, STRATEGIE.ERFAHRUNG,
      STRATEGIE.GUENSTIG, STRATEGIE.KURZE_WEGE, STRATEGIE.LAST_TEILEN, STRATEGIE.WENIGSTE_AENDERUNGEN,   // A1 24.12 : « kurze Wege », V5 §7.4.3
    ]);
    expect(STRATEGIE_REIHENFOLGE).not.toContain(STRATEGIE.BENUTZERDEFINIERT);
  });
  it("chaque choix a son libellé et sa phrase ; aucun des deux mots refusés par Proprietaire ne reste", () => {
    for (const s of Object.values(STRATEGIE)) {
      expect(STRATEGIE_LABEL[s], s).toBeTruthy();
      expect(STRATEGIE_SATZ[s], s).toBeTruthy();
    }
    const alle = Object.values(STRATEGIE_LABEL).join(" | ");
    expect(alle).not.toMatch(/Wenigste Änderungen|Benutzerdefiniert/);
    expect(alle).not.toMatch(/Stündens/);
  });
  it("un libellé tient dans une ligne de menu : quarante-cinq signes au plus", () => {
    for (const s of Object.values(STRATEGIE)) expect(STRATEGIE_LABEL[s].length, s).toBeLessThanOrEqual(45);
  });
});

describe("306 — la phrase dit ce que le POIDS fait, mesuré", () => {
  it("« Ausgewogen » ne déplace rien", () => {
    expect(bewegt(STRATEGIE.AUSGEWOGEN)).toEqual({});
    expect(STRATEGIE_SATZ[STRATEGIE.AUSGEWOGEN]).toMatch(/Nichts wird besonders betont/);
  });
  it("« kürzeste Wege » : la proximité seule, trois fois ; proche passe devant volontaire de loin, pas devant volontaire à distance moyenne", () => {
    expect(bewegt(STRATEGIE.KURZE_WEGE)).toEqual({ naehe: 3 }); expect(STRATEGIE_SATZ[STRATEGIE.KURZE_WEGE]).toMatch(/Nähe zur Baustelle wiegt dreimal/);
    expect(3 * (NAEHE_BONUS.nah - NAEHE_BONUS.fern)).toBeGreaterThan(basis.willArbeiten); expect(3 * (NAEHE_BONUS.nah - NAEHE_BONUS.mittel)).toBeLessThan(basis.willArbeiten);
  });
  it("« günstigste Stundensätze » : le tarif seul, trois fois", () => {
    expect(bewegt(STRATEGIE.GUENSTIG)).toEqual({ satz: 3 });
    expect(STRATEGIE_SATZ[STRATEGIE.GUENSTIG]).toMatch(/Stundensatz wiegt dreimal/);
    // « rund 33 €/h » : l'écart de tarif qui annule le volontariat.
    const euro = Math.abs(basis.willArbeiten / gewichteFuer(STRATEGIE.GUENSTIG).satz);
    expect(Math.round(euro)).toBe(Number(/rund (\d+) €/.exec(STRATEGIE_SATZ[STRATEGIE.GUENSTIG])[1]));
  });
  it("« wer sich gemeldet hat » : le volontariat seul, deux fois", () => {
    expect(bewegt(STRATEGIE.FREIWILLIGE)).toEqual({ willArbeiten: 2 });
    expect(STRATEGIE_SATZ[STRATEGIE.FREIWILLIGE]).toMatch(/doppelt/);
  });
  it("« die erfahrensten Leute » : la note seule, trois fois", () => {
    expect(bewegt(STRATEGIE.ERFAHRUNG)).toEqual({ note: 3 });
    expect(STRATEGIE_SATZ[STRATEGIE.ERFAHRUNG]).toMatch(/Leistungsbewertung wiegt dreimal/);
  });
  it("« gleichmäßig verteilen » : les trois poids de charge, trois fois, et rien d'autre", () => {
    expect(bewegt(STRATEGIE.LAST_TEILEN)).toEqual({ monatsLast: 3, wochenLast: 3, wochenLastMax: 3 });
    expect(STRATEGIE_SATZ[STRATEGIE.LAST_TEILEN]).toMatch(/Monats und der Woche wiegen dreimal/);
  });
  it("« möglichst wenig ändern » : être déjà prévu pèse PLUS que le volontariat, et la phrase le dit", () => {
    const g = gewichteFuer(STRATEGIE.WENIGSTE_AENDERUNGEN);
    expect(Object.keys(bewegt(STRATEGIE.WENIGSTE_AENDERUNGEN))).toEqual(["bereitsGeplant"]);
    expect(g.bereitsGeplant).toBeGreaterThan(g.willArbeiten);
    expect(STRATEGIE_SATZ[STRATEGIE.WENIGSTE_AENDERUNGEN]).toMatch(/stärker noch als eine Meldung/);
  });
  it("aucun choix ne touche un interdit : les verrous ne se pondèrent pas", () => {
    for (const s of STRATEGIE_REIHENFOLGE) {
      for (const k of STRATEGIE_UNANTASTBAR) expect(Object.keys(gewichteFuer(s)), `${s}/${k}`).not.toContain(k);
      expect(Object.keys(gewichteFuer(s)).sort()).toEqual([...GEWICHT_SCHLUESSEL].sort());
    }
  });
});

describe("306 ② le geste dit ce qu'il a fait, en mots de métier", () => {
  it("la direction d'un poids se juge sur sa valeur absolue", () => {
    expect(gewichtRichtung(-0.6, -1.8)).toBe("staerker");
    expect(gewichtRichtung(-1.8, -0.6)).toBe("schwaecher");
    expect(gewichtRichtung(120, 0)).toBe("aus");
    expect(gewichtRichtung(0, 120)).toBe("neu");
    expect(gewichtRichtung(5, 5)).toBe("gleich");
  });
  it("l'annonce nomme le poids et sa direction, plus aucun nom de variable ni flèche", () => {
    const r = baremWechsel({ von: { strategie: STRATEGIE.AUSGEWOGEN }, nach: { strategie: STRATEGIE.GUENSTIG },
      wer: "Geschäftsführung", abIso: "2026-10-01" });
    const t = baremWechselText(r.eintrag);
    expect(t).toContain("Stundensatz zählt stärker");
    expect(t).not.toMatch(/→|\bsatz\b|-1[.,]8/);
    const zurueck = baremWechsel({ von: { strategie: STRATEGIE.WENIGSTE_AENDERUNGEN }, nach: { strategie: STRATEGIE.AUSGEWOGEN },
      wer: "Geschäftsführung", abIso: "2026-10-01" });
    expect(baremWechselText(zurueck.eintrag)).toContain("Schon eingeplant zählt nicht mehr");
  });
  it("chaque poids a un nom de métier, et chaque direction sa phrase", () => {
    for (const k of GEWICHT_SCHLUESSEL) expect(GEWICHT_LABEL[k], k).toBeTruthy();
    expect(Object.keys(RICHTUNG_TEXT).sort()).toEqual(["aus", "gleich", "neu", "schwaecher", "staerker"]);
  });
  it("sans choix enregistré, l'écran ne parle plus de « Barème » ni de « Standardgewichte »", () => {
    const b = baremAnzeige([], "2026-10-01");
    expect(b.text).toBe("Noch nichts gewählt: es gilt die übliche Abwägung");
    expect(b.strategie).toBe(STRATEGIE.AUSGEWOGEN);
  });
});


describe("306 ③④ source — l'hôte lit la liste dans la logique, le design ne change pas", () => {
  const app = readFileSync(new URL("../../../legacy/App.jsx", import.meta.url), "utf8");
  const i = app.indexOf('<b>{tt("Reihenfolge der Vorschläge")}</b>');
  const bloc = i < 0 ? "" : app.slice(i, app.indexOf("</div>);", i));
  it("témoin : le bloc de la commande existe dans l'hôte", () => {
    expect(i).toBeGreaterThan(0);
    expect(bloc.length).toBeGreaterThan(400);
  });
  it("la liste vient de STRATEGIE_REIHENFOLGE, plus d'une liste recopiée à la main", () => {
    expect(bloc).toContain("STRATEGIE_REIHENFOLGE");
    expect(bloc).not.toMatch(/\[STRATEGIE\.AUSGEWOGEN,STRATEGIE\.GUENSTIG/);
  });
  it("la phrase du choix en vigueur est montrée, et le réglage fin a sa propre porte", () => {
    expect(bloc).toContain("STRATEGIE_SATZ[strategie]");
    expect(bloc).toContain('data-anker="barem.feinjustierung"');
  });
  it("les classes de la bande sont celles d'avant : geld-banner, k2-in, wchip", () => {
    const vor = app.slice(app.lastIndexOf("<div", i), i);
    expect(vor).toContain('className="geld-banner no-print reihe"');
    expect(bloc).toContain('className="k2-in"');
    expect(bloc).toContain('className="wchip"');
  });
});
