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
import ListeTor, { PlanspielListe, ArbeitsBand } from "../PlanspielListe.jsx";
import { ausDerStadt, inDerStadtOeffnen } from "../stadt.js";
import { LISTE_CSS } from "../stil.js";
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
  it("trois arts, tri par boutons, aucun <select>", () => {
    expect(html).toContain("Baustellen der KW 51");
    for (const t of [">Art<", ">Name<", ">Zustand<", "Baustellen", "Abläufe", "Signale"]) expect(html).toContain(t);
    expect(html).not.toMatch(/<select/i);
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
  it("hors host/** ; aucune lecture réseau dans le composant", () => {
    const src = fs.readFileSync(path.resolve(__dirname, "../PlanspielListe.jsx"), "utf8") + fs.readFileSync(path.resolve(__dirname, "../stadt.js"), "utf8");
    expect(src).not.toMatch(/supabase|fetch\(|\.rpc\(|localStorage/);
  });
});
