// PLAN 1222 · DINGE — les vues, sur la semaine inventée : ce qui s'écrit, ce qui n'est jamais écrit. Les vrais clics : scripts/planspiel-plan-1222/dinge-seite.mjs (navigateur).
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { graphBauen, dingId } from "../graph.js";
import { probeWelt, grosseWelt } from "../_probe.js";
import { dingePunkte } from "../punkte.js";
import { dingeMerken } from "../halten.js";
import { lichtAmOrt } from "../karte.js";
import { schichtZoom } from "../schicht.js";
import { vorgaengeAus } from "../vorgaenge.js";
import { DINGE_CSS } from "../dinge.css.js";
import teil from "../teil.js";
import * as V from "../DingeAnsicht.jsx";

function zeigen(Vue, k = {}, welt = probeWelt()) {
  const app = { _q: {} }; if (welt) dingeMerken(app, graphBauen(welt));
  const html = renderToStaticMarkup(<Vue k={{ app, profil: "chefin", stand: null, zoom: { stufe: "unternehmen", id: null }, wahl: null, sicht: "netz", ...k }} />);
  return { html, text: html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " "), zahl: (re) => (html.match(re) || []).length };
}
const KACHEL = /class="pdg-kachel"/g;

describe("la carte", () => {
  it("les dix sortes, la semaine, la légende", () => {
    const { html, text } = zeigen(V.DingeKarte);
    for (const n of ["Projekte", "LV-Positionen", "Baustellen", "Schichten", "Personen", "Fahrzeuge", "Unterkünfte", "Materialien", "Nachweise", "Leistungsnachweise"]) expect(text).toContain(n);
    expect(text).toContain("KW 52 · 6 Schichten"); expect(html).toContain("Musterbaustelle 1 · Mo 21.12.2026"); expect(text).toContain("doppelt verlangt oder zu knapp");
  });
  it("un choix allume ses Kacheln et éteint les autres", () => {
    const { zahl } = zeigen(V.DingeKarte, { wahl: "schicht:s2" });
    expect(zahl(/pdg-kachel"[^>]*data-licht="ja"/g)).toBe(1); expect(zahl(/pdg-kachel"[^>]*data-licht="nein"/g)).toBe(5);
  });
  it("600 Schichten : un nombre borné de Kacheln", () => {
    const { text, zahl } = zeigen(V.DingeKarte, {}, grosseWelt(600));
    expect(zahl(KACHEL)).toBeLessThanOrEqual(84); expect(text).toMatch(/weitere Zeilen: \d+ Schichten/);
  });
  it("pas encore lu : le dit ; plan non lu : « nicht gelesen », jamais une carte vide", () => {
    expect(zeigen(V.DingeKarte, {}, null).text).toContain("werden gelesen");
    expect(zeigen(V.DingeKarte, {}, { ...probeWelt(), schichten: [], gelesen: { plan: false } }).text).toContain("Wochenplan: nicht gelesen");
  });
});

describe("les zooms", () => {
  it("projet : sept maillons, Nachtrag, preuve ; l'id nu d'un autre morceau suffit", () => {
    const { text, zahl } = zeigen(V.ProjektZoom, { zoom: { stufe: "projekt", id: "p1" } });
    expect(zahl(/class="pdg-glied"/g)).toBe(7); expect(text).toContain("Nachtrag vorbereiten"); expect(text).toContain("Blockiert: 1 Schicht, 15 Std.");
  });
  it("Schicht : conditions, remplaçant tout de suite ; le conflit rend la condition rouge", () => {
    const { text } = zeigen(V.SchichtZoom, { zoom: { stufe: "schicht", id: "schicht:s4" } });
    for (const n of ["Person in Regel", "Fahrzeug und Fahrer", "Kraftstoff", "System", "es fehlt: 150 SA", "Sofort möglich: 1 Person", "Person 2"]) expect(text).toContain(n);
    expect(schichtZoom(graphBauen(probeWelt()), "schicht:s2").bedingungen.find((b) => b.key === "fahrzeug").zustand).toBe("rot");
  });
  it("un id inconnu : une phrase et un retour, jamais une page blanche", () => {
    for (const [Vue, stufe] of [[V.ProjektZoom, "projekt"], [V.SchichtZoom, "schicht"]]) { const { text } = zeigen(Vue, { zoom: { stufe, id: "weg" } }); expect(text).toContain("ist nicht im Plan der Woche"); expect(text).toContain("Alle Projekte zeigen"); }
  });
  it("un Einsatz de l'état commun ouvre sa Schicht", () => { expect(dingId(graphBauen(probeWelt()), "schicht", "s2_1")).toBe("schicht:s2"); });
});

describe("dépendances et lumière", () => {
  it("la personne demandée à deux endroits se voit, avec les deux Schichten sur le même axe", () => {
    const { text, zahl } = zeigen(V.Abhaengigkeiten, { sicht: "abhaengigkeiten", wahl: "person:m1" });
    expect(text).toContain("Person 1 wird zur selben Zeit zweimal verlangt"); expect(text).toContain("An Person 1 hängen 3 Schichten"); expect(zahl(/class="pdg-leiste"/g)).toBe(2);
  });
  it("la fiche allume maillons, conditions, profils, Abläufe ensemble ; un seul bouton principal", () => {
    const { text, zahl } = zeigen(V.DingeLicht, { wahl: "schicht:s2" });
    expect(zahl(/data-wie="selbst"/g)).toBeGreaterThanOrEqual(4); expect(text).toContain("Schichttausch"); expect(zahl(/data-art="haupt"/g)).toBe(1);
  });
  it("un maillon choisi n'est pas un objet : la fiche se tait, la carte allume ses Schichten", () => {
    expect(zeigen(V.DingeLicht, { wahl: "g3" }).html).toBe("");
    const g = graphBauen(probeWelt()); expect(lichtAmOrt(g, "g3").has("schicht:s4")).toBe(true); expect(lichtAmOrt(g, "prof.lnb")).toBe(null);
  });
  it("points sur la chaîne : au contrat, un par lieu, le trait suit le choix", () => {
    const g = graphBauen(probeWelt()), m = dingePunkte(g, "schicht:s2");
    expect(new Set(m.punkte.map((p) => p.an)).size).toBe(m.punkte.length); for (const p of m.punkte) { expect(p.an).toMatch(/^(g[1-7]|bed\.\w+)$/); expect(["rot", "offen"]).toContain(p.zustand); expect(g.dinge.has(p.ziel)).toBe(true); }
    expect(m.linien.length).toBeGreaterThan(3); expect(dingePunkte(null)).toEqual({ punkte: [], linien: [] }); expect(teil.modell({ app: {}, wahl: null }).punkte).toEqual([]);
  });
});

describe("les dossiers en cours et la feuille", () => {
  it("un dossier touche son projet, sa personne ou ses Einsätze ; pas lu = null", () => {
    const stand = { projekte: [{ id: "p1", name: "Musterprojekt Nord" }], schichten: [{ id: "s2_0", projekt: "p1", baustelle: "Musterbaustelle 1" }] };
    const l = vorgaengeAus({ punkte: [{ id: "a", name: "A", ablauf: "x", zustand: "orange" }, { id: "b", name: "B", ablauf: "y", zustand: "gruen" }], dossiers: { ketten: [{ kette: { id: "a", kontext: { projekt: "Musterprojekt Nord", maId: "m1" } } }] }, kettenDossiers: [{ id: "b", kontext: { schichtId: "s2_0" } }], stand });
    expect(l[0]).toMatchObject({ zustand: "offen", bezug: ["projekt:p1", "person:m1"], einsaetze: [] }); expect(l[1]).toMatchObject({ zustand: "ok", bezug: [], einsaetze: ["s2_0"] });
    expect(vorgaengeAus({})).toBe(null);
  });
  it("aucun px sauf 1px, mouvement réduit respecté ; aucun id technique ni <select> à l'écran", () => {
    expect(DINGE_CSS.match(/(?<![\d.])(?!1px)\d*\.?\d+px/g)).toBe(null); expect(DINGE_CSS).toContain("prefers-reduced-motion");
    for (const [Vue, k] of [[V.DingeKarte, {}], [V.ProjektZoom, { zoom: { stufe: "projekt", id: "p1" } }], [V.SchichtZoom, { zoom: { stufe: "schicht", id: "s2" } }], [V.Abhaengigkeiten, { wahl: "schicht:s3" }], [V.DingeLicht, { wahl: "person:m1" }]]) {
      const { html, text } = zeigen(Vue, k); expect(html).not.toContain("<select"); expect(text).not.toMatch(/undefined|NaN|\[object|schicht:|person:|projekt:/);
    }
  });
});
