// ============================================================
//  FENÊTRE P · H6 (clé planspiel:liste_1218) — la vue Liste et le bandeau, rendus.
//   ① AUS : ListeTor rend ses enfants tels quels (à l'octet) ; rien n'est lu dans la ville ;
//   ② AN : bandeau Echt / Simulation, bascule Karte | Liste, la ville reste montée ;
//   ③ la liste : boutons (aucun <select>), tri, « nicht gelesen », « nur in der Liste », pas de px, Std. ;
//   ④ ausDerStadt / inDerStadtOeffnen : seulement ce que la ville a déjà ; innen sinon la fiche.
//  DONNÉES INVENTÉES, aucun nom réel.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import ListeTor, { ArbeitsBand } from "../PlanspielListe.jsx";
import PlanspielListe from "../ListeInhalt.jsx";
import { ausDerStadt, inDerStadtOeffnen, kwInDerStadt, ABLAUF_INNEN_SCHALTER as STADT_INNEN } from "../stadt.js";
import { ABLAUF_INNEN_SCHALTER } from "../../lesen/innen/ablauf.js";
import { KATALOG_1217 } from "../../lesen/katalog1217.js";
import { LISTE_CSS } from "../stil.js";
import { listeSchichtSetzen } from "../schicht.js";
import { LISTE_SCHALTER } from "../../lesen/liste.js";

const AN = (k) => k === LISTE_SCHALTER;
const AUS = () => false;
const KIND = h("div", { className: "ps1215-platz", "data-anker": "planspiel-1215" });
const Q = {
  baustellen: { standard: "2026-12-14", wochen: [{ montag: "2026-12-14", kw: "51", gelesen: true,
    mit: [{ id: "bau.a", name: "Teststraße", schichten: 2, stunden: 16, projekt: { text: "ohne Projekt" }, zustand: { art: "offen", zeichen: "!", wort: "1 Schicht nicht bestätigt" }, leute: [{ name: "Test Person" }] }],
    ohne: [], ohneName: null }] },
  ablaeufe: { eintraege: [{ art: "ablauf", id: "x_test", name: "Testablauf", von: 3, schritte: [] }, { art: "ablauf", id: "abwesenheit_ersatz", name: "Ersatz", von: 2, schritte: [] }] },
  signale: { eintraege: [{ art: "signal", id: "aufgabe_blockiert", name: "Aufgabe blockiert", an: ["chefin"], anzahl: 1, fuerMich: true }] },
  elemente: ["bau.a", "abl.abwesenheit_ersatz", "sig.aufgabe_blockiert"],
};

describe("① AUS : rien ne change", () => {
  it("ListeTor = les enfants, à l'octet ; holen n'est jamais appelé", () => {
    let gelesen = 0;
    const html = r(h(ListeTor, { an: AUS, holen: () => { gelesen += 1; return {}; } }, KIND));
    expect(html).toBe(r(KIND));
    expect(gelesen).toBe(0);
  });
});

describe("① AUS, mode couche : rien n'est créé", () => {
  it("listeSchichtSetzen rend null et ne touche pas le conteneur ; AN sans conteneur : null", () => {
    let beruehrt = 0;
    const ort = { insertBefore: () => { beruehrt += 1; }, querySelector: () => { beruehrt += 1; return null; } };
    expect(listeSchichtSetzen(ort, { an: AUS, wurzel: () => { beruehrt += 1; } })).toBeNull();
    expect(beruehrt).toBe(0);
    expect(listeSchichtSetzen(null, { an: AN })).toBeNull();
  });
  it("couche : sans enfants, ListeTor ne rend que le bandeau et la bascule (aucune enveloppe de la ville)", () => {
    const html = r(h(ListeTor, { an: AN, stadt: { style: {} }, holen: () => ({ quellen: Q, modus: "echt", stand: "22:40" }) }));
    expect(html).toContain("Echte Daten · Stand 22:40");
    expect(html).not.toMatch(/<div hidden|\shidden=""/);
    expect(html).toMatch(/^<div class="ps-liste-tor" data-blick="karte"><p class="ps-liste-band"/);
  });
});

describe("② AN : bandeau et bascule", () => {
  it("Echt avec l'heure ; la ville montée, la liste pas encore", () => {
    const html = r(h(ListeTor, { an: AN, holen: () => ({ quellen: Q, modus: "echt", stand: "22:40" }) }, KIND));
    expect(html).toContain("Echte Daten · Stand 22:40");
    expect(html).toContain('data-art="echt"');
    expect(html).toContain(">Karte<");
    expect(html).toContain(">Liste<");
    expect(html).toContain('data-anker="planspiel-1215"');
    expect(html).not.toContain('data-anker="planspiel-liste"');
  });
  it("un Spiel dans la ville : « Simulation · keine Änderungen am Einsatzplan »", () => {
    const html = r(h(ListeTor, { an: AN, holen: () => ({ quellen: Q, modus: "spiel", stand: null }) }, KIND));
    expect(html).toContain("Simulation · keine Änderungen am Einsatzplan");
    expect(html).toContain('data-art="simulation"');
  });
  it("ArbeitsBand sans état : jamais « Echt » par défaut", () => {
    expect(r(h(ArbeitsBand, {}))).toContain("Echt oder Simulation: nicht gelesen");
  });
});

describe("③ la liste", () => {
  const html = r(h(PlanspielListe, { profil: "chefin", quellen: Q, oeffnen: () => {} }));
  it("trois arts, tri par boutons", () => {
    // 22.12 (C2-GARDES-RETRAIT-4, point 5) : règles d'écran du Planspiel retirées (select, px, tailles, #000, heures).
    expect(html).toContain("in der KW 51");
    expect(html).toContain('data-anker="planspiel-liste.kw"');
    for (const t of [">Art<", ">Name<", ">Zustand<", "Baustellen", "Abläufe", "Signale"]) expect(html).toContain(t);
    expect(html).toContain('type="search"');
  });
  it("chaque ligne : icône + mot ; Std. ; le nom pour le bureau ; « nur in der Liste » sans intérieur", () => {
    expect(html).toContain("2 Schichten · 16 Std. · ohne Projekt");
    expect(html).toContain("1 Schicht nicht bestätigt");
    expect(html).toContain("Wer: Test Person");
    expect(html).toContain("Kommt zu dir");
    expect(html).toMatch(/data-id="ablauf:x_test" aria-disabled="true"/);
    expect(html).toContain("Ablauf · nur in der Liste");
    expect(html).toMatch(/data-id="ablauf:abwesenheit_ersatz"(?! aria-disabled)/);
  });
  it("hors du bureau : aucun nom", () => {
    expect(r(h(PlanspielListe, { profil: "gast", quellen: Q }))).not.toContain("Test Person");
  });
  it("rien lu : « nicht gelesen », jamais 0", () => {
    const leer = r(h(PlanspielListe, { profil: "chefin", quellen: null }));
    expect(leer).toContain("Baustelle: nicht gelesen");
    expect(leer).toContain("Die Stadt ist noch nicht gelesen.");
    expect(leer).not.toMatch(/<em>0<\/em>/);
  });
  it("CSS : rem seulement (1px permis), aucun noir pur", () => {
    for (const m of LISTE_CSS.matchAll(/(-?\d*\.?\d+)px\b/g)) expect(Number(m[1])).toBe(1);
    expect(LISTE_CSS).not.toMatch(/#000(?:000)?(?![0-9a-f])/i);
  });
});

describe("④ la ville", () => {
  it("ausDerStadt : ce que la ville a déjà ; Spiel → « spiel » ; heure Berlin", () => {
    const w = { PL_APP: { baustellen: Q.baustellen, lesen: { ablaeufe: Q.ablaeufe, signale: Q.signale }, gelesenAm: "2026-12-18T21:40:00Z" },
      PL: { bauWoche: () => "2026-12-14", ids: () => Q.elemente }, PL_SEITE: { stand: () => ({ spielt: true }) } };
    const a = ausDerStadt(w);
    expect(a.modus).toBe("spiel");
    expect(a.stand).toBe("22:40");
    expect(a.quellen).toMatchObject({ kw: "2026-12-14", elemente: Q.elemente, ablaeufe: Q.ablaeufe });
    expect(ausDerStadt({}).modus).toBe("echt");
    expect(ausDerStadt({}).stand).toBeNull();
    expect(ausDerStadt({ PL: { ids: () => { throw new Error("x"); } } }).quellen.elemente).toBeNull();
  });
  it("inDerStadtOeffnen : innen d'abord, sinon la fiche ; sans ville : rien", () => {
    const log = [];
    const w = (innen) => ({ PL_SEITE: { innen: (id) => { log.push(`innen:${id}`); return innen; }, oeffne: (id) => log.push(`fiche:${id}`) } });
    expect(inDerStadtOeffnen("sig.x", w(true))).toBe(true);
    expect(inDerStadtOeffnen("sig.y", w(false))).toBe(true);
    expect(log).toEqual(["innen:sig.x", "innen:sig.y", "fiche:sig.y"]);
    expect(inDerStadtOeffnen("sig.z", {})).toBe(false);
  });
  it("le bouton « Innen » : clé planspiel:ablauf_innen_1218 lue par stadt.js (la même que PLANSPIEL-2) ; AN → bouton sur la ligne", () => {
    expect(STADT_INNEN).toBe(ABLAUF_INNEN_SCHALTER);
    expect(ausDerStadt({}, (k) => k === ABLAUF_INNEN_SCHALTER).quellen.ablaufInnenAn).toBe(true);
    expect(ausDerStadt({}, () => false).quellen.ablaufInnenAn).toBe(false);
    expect(ausDerStadt({}, () => { throw new Error("x"); }).quellen.ablaufInnenAn).toBe(false);
    const Qa = { ablaeufe: { eintraege: [{ art: "ablauf", id: KATALOG_1217.ablaeufe[0].id, name: "Ersatz", von: 2, schritte: [] }] } };
    const an = r(h(PlanspielListe, { profil: "chefin", quellen: { ...Qa, ablaufInnenAn: true } }));
    expect(an).toMatch(/<button type="button" class="kn pl-innen" data-innen="ablauf\.[A-Za-z0-9_.]+" aria-label="Innen: Ersatz">Innen<\/button>/);
    expect(r(h(PlanspielListe, { profil: "chefin", quellen: { ...Qa, ablaufInnenAn: false } }))).not.toContain("pl-innen");
  });
  it("kwInDerStadt : le curseur de la ville (PL.bauWoche), rien d'autre ; sans ville : rien", () => {
    const log = [];
    expect(kwInDerStadt("2026-12-07", { PL: { bauWoche: (m) => log.push(m) } })).toBe(true);
    expect(log).toEqual(["2026-12-07"]);
    expect(kwInDerStadt("2026-12-07", {})).toBe(false);
    expect(kwInDerStadt("", { PL: { bauWoche: () => {} } })).toBe(false);
  });
  it("ausDerStadt : dossiers, starts et heute de la lecture déjà faite (app._q, app._heute)", () => {
    const a = ausDerStadt({ PL_APP: { _q: { dossiers: { ketten: [] }, ereignisStarts: { starts: [] } }, _heute: "2026-12-18" } });
    expect(a.heute).toBe("2026-12-18");
    expect(a.quellen.dossiers).toEqual({ ketten: [] });
    expect(a.quellen.ereignisStarts).toEqual({ starts: [] });
  });
  it("le léger : ListeTor n'importe ni le lecteur ni les catalogues (la liste vient par import())", () => {
    const src = fs.readFileSync(path.resolve(__dirname, "../PlanspielListe.jsx"), "utf8");
    expect(src).not.toMatch(/from "\.\.\/lesen\//);
    expect(src).not.toMatch(/from "\.\/ListeInhalt\.jsx"/);
    expect(src).toContain('import("./ListeInhalt.jsx")');
    const tor = fs.readFileSync(path.resolve(__dirname, "../tor.js"), "utf8");
    expect(tor).not.toMatch(/^import /m);
  });
  it("hors host/** ; aucune lecture réseau dans le composant", () => {
    const src = fs.readFileSync(path.resolve(__dirname, "../PlanspielListe.jsx"), "utf8") + fs.readFileSync(path.resolve(__dirname, "../stadt.js"), "utf8") + fs.readFileSync(path.resolve(__dirname, "../ListeInhalt.jsx"), "utf8");
    expect(src).not.toMatch(/supabase|fetch\(|\.rpc\(|localStorage/);
  });
});
