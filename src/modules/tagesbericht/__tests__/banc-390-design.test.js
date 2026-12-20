// ============================================================
//  TAGESBERICHT · BANC VISUEL 390/360 (M8.ersatz-m3) — les défauts de style relevés au téléphone et en sombre,
//  sur la feuille CONSTRUITE de toute l'app (src/styles.js → css), avec ET sans la clé tagesbericht:design
//  (.tb-modul[data-design]) : aucune des règles fautives ne vivait sous design seul, le correctif vaut donc partout.
//   ① la barre de période du Team (7 enfants) tient à 390 et 360 : Jahr/Monat/KW sur une ligne, puis ‹ période › Heute ;
//     PeriodenNavi (4 enfants) garde sa grille.
//   ② l'onglet actif (button.tb-reiter.tb-reiter-aktiv, aria-selected) retrouve sa couleur et son trait — sous la clé design.
//   ③ le monogramme en tête d'une ligne du Stamm reste rond (:first-child ne l'étire plus) — sous la clé design.
//   ④ Ziele : un seul cadre — fermé, le <details> ne dessine plus le sien autour du bouton.
//   ⑧ la Hindernis-Tafel : la 1re colonne a un plancher (7,5 rem, comme la colonne Person de MonatsMatrix).
//  Le résolveur ne lit pas :first-child : l'élément le porte dans `etat`, comme partout dans les bancs de cascade.
//  Il ne retient, par règle, que le PREMIER sélecteur qui touche : chaque correctif est donc une règle à lui.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { css } from "../../../styles.js";
import { resolveur, spezifitaet } from "../../../__tests__/_kaskade.js";

const R = resolveur(css);
const HTML = (thema) => ({ tag: "html", classes: [], attrs: thema === "dunkel" ? { "data-theme": "dark" } : {}, etat: [] });
const el = (tag, classes = [], attrs = {}, etat = []) => ({ tag, classes, attrs, etat });
const PILE = (thema, design, ...els) => [HTML(thema), el("main", ["content"]),
  el("div", ["tb-modul"], design ? { "data-design": "ja" } : {}), ...els];
const quelle = (f) => fs.readFileSync(path.join(process.cwd(), "src/modules/tagesbericht/components", f), "utf8");
const FAELLE = [];
for (const thema of ["hell", "dunkel"]) for (const design of [false, true]) FAELLE.push({ thema, design, n: `${thema}${design ? " design" : ""}` });
const w = (m, p) => (m.get(p) || {}).wert;
const vor = (a, b) => { const x = spezifitaet(a), y = spezifitaet(b); return x[0] - y[0] || x[1] - y[1] || x[2] - y[2]; };

describe("① la barre de période du Team au téléphone", () => {
  const NAV = el("nav", ["tb-navi", "tb-navi-team"]);
  it("TagesberichteTeam porte la classe propre à sa barre sous la clé design (AUS : les octets d'hier) ; PeriodenNavi, Vertretungsplan et ZieleTeam non", () => {
    expect(quelle("TagesberichteTeam.jsx")).toMatch(/<nav className=\{designAn\(\) \? "tb-navi tb-navi-team" : "tb-navi"\} aria-label=\{tt\("Zeitraum"\)\}>\s*\{PERIODEN\.map/);
    for (const f of ["PeriodenNavi.jsx", "Vertretungsplan.jsx", "ZieleTeam.jsx"]) expect(quelle(f), f).not.toContain("tb-navi-team");
  });
  for (const { thema, design, n } of FAELLE) {
    it(`[${n}] à 360 et 390 : flex qui passe à la ligne ; trois périodes par ligne, puis ‹ période › Heute`, () => {
      for (const breite of [360, 390]) {
        const nav = R.rechnen(PILE(thema, design, NAV), { breite, thema });
        expect(w(nav, "display"), "@" + breite).toBe("flex");
        expect(w(nav, "flex-wrap"), "@" + breite).toBe("wrap");
        const periode = R.rechnen(PILE(thema, design, NAV, el("button", ["tb-knopf"], { "data-periode": "monat", "aria-pressed": "true" })), { breite, thema });
        // le tiers de la ligne moins les deux espaces (et 1 px de jeu) : trois tiennent, le 4e enfant (‹) passe dessous
        expect(w(periode, "flex"), "@" + breite).toBe("1 1 calc((100% - 2 * var(--sp-1)) / 3 - 1px)");
        expect(w(periode, "min-width")).toBe("0");
        const label = R.rechnen(PILE(thema, design, NAV, el("strong", [], { "aria-live": "polite" })), { breite, thema });
        expect(w(label, "flex"), "le libellé prend le reste de la 2e ligne @" + breite).toBe("1 1 0");
        expect(w(label, "min-width")).toBe("0");
        const pfeil = R.rechnen(PILE(thema, design, NAV, el("button", ["tb-navi-pfeil"])), { breite, thema });
        expect(w(pfeil, "flex")).toBe("0 0 auto");
        expect(w(pfeil, "width")).toBe("var(--tap)");
        const heute = R.rechnen(PILE(thema, design, NAV, el("button", ["tb-navi-heute"])), { breite, thema });
        expect(w(heute, "flex") || "", "Heute garde sa largeur").not.toMatch(/^1 /);
      }
    });
    it(`[${n}] PeriodenNavi (4 enfants) garde sa grille à 4 colonnes sous le seuil`, () => {
      for (const breite of [360, 390]) {
        const nav = R.rechnen(PILE(thema, design, el("nav", ["tb-navi"])), { breite, thema });
        expect(w(nav, "display")).toBe("grid");
        expect(w(nav, "grid-template-columns")).toBe("var(--tap) minmax(0,1fr) var(--tap) auto");
      }
    });
  }
  it("au-dessus du seuil la barre du Team reste la barre de toujours (flex, périodes 1 1 10rem)", () => {
    const nav = R.rechnen(PILE("hell", false, NAV), { breite: 1500 });
    expect(w(nav, "display")).toBe("flex");
    const periode = R.rechnen(PILE("hell", false, NAV, el("button", ["tb-knopf"], { "data-periode": "jahr" })), { breite: 1500 });
    expect(w(periode, "flex")).toBe("1 1 10rem");
  });
});

describe("② l'onglet actif est marqué", () => {
  const WERKZEUG = el("div", ["tb-werkzeug"], { role: "tablist" });
  for (const { thema, design, n } of FAELLE) {
    it(`[${n}] button.tb-reiter.tb-reiter-aktiv (aria-selected) : encre et trait d'accent, à 390 et 1500`, () => {
      for (const breite of [390, 1500]) {
        const aktiv = R.rechnen(PILE(thema, design, WERKZEUG, el("button", ["tb-reiter", "tb-reiter-aktiv"], { role: "tab", "aria-selected": "true" })), { breite, thema });
        if (!design) {
          // clé AUS : le rendu d'hier (k97p M3 tefy), l'onglet actif n'est pas marqué par cette règle
          expect(w(aktiv, "color"), "@" + breite).toBe("var(--tx-muted)");
          continue;
        }
        expect(w(aktiv, "color"), "@" + breite).toBe("var(--tinte)");
        expect(w(aktiv, "border-bottom-color"), "@" + breite).toBe("var(--akzent)");
        // le trait ne perd pas contre le raccourci border-bottom (2px solid transparent) de button.tb-reiter
        const trait = aktiv.get("border-bottom-color"), raccourci = aktiv.get("border-bottom");
        expect(vor(trait.sel, raccourci.sel) > 0 || (vor(trait.sel, raccourci.sel) === 0 && trait.ordre > raccourci.ordre), trait.sel + " / " + raccourci.sel).toBe(true);
        // sans la classe, aria-selected seul suffit aussi
        const nurAria = R.rechnen(PILE(thema, design, WERKZEUG, el("button", ["tb-reiter"], { role: "tab", "aria-selected": "true" })), { breite, thema });
        expect(w(nurAria, "color")).toBe("var(--tinte)");
        expect(w(nurAria, "border-bottom-color")).toBe("var(--akzent)");
        // un onglet inactif reste en retrait
        const ruhig = R.rechnen(PILE(thema, design, WERKZEUG, el("button", ["tb-reiter"], { role: "tab", "aria-selected": "false" })), { breite, thema });
        expect(w(ruhig, "color")).toBe("var(--tx-muted)");
      }
    });
  }
});

describe("③ le monogramme du Stamm · Personen reste rond", () => {
  for (const { thema, design, n } of FAELLE) {
    it(`[${n}] en tête de ligne (:first-child) : ni étiré ni rétréci, 2,5 rem de côté`, () => {
      for (const breite of [360, 390, 1500]) {
        const m = R.rechnen(PILE(thema, design, el("section", ["tb-stamm-form"]), el("ul", ["tb-stamm-liste"]), el("li", ["tb-stamm-zeile"]),
          el("span", ["tb-monogramm"], { "aria-hidden": "true" }, ["first-child"])), { breite, thema });
        if (!design) { expect(w(m, "flex"), "AUS = hier @" + breite).toBe("1 1 12rem"); continue; }
        expect(w(m, "flex"), "@" + breite).toBe("0 0 auto");
        expect(w(m, "width")).toBe("2.5rem");
        expect(w(m, "height")).toBe("2.5rem");
        expect(w(m, "font-weight")).toBe("700");
      }
      // le premier enfant ordinaire d'une ligne garde sa règle (le champ prend la place)
      const feld = R.rechnen(PILE(thema, design, el("li", ["tb-stamm-zeile"]), el("label", ["tb-feld"], {}, ["first-child"])), { breite: 390, thema });
      expect(w(feld, "flex")).toBe("1 1 12rem");
    });
  }
});

describe("④ Ziele : un seul cadre", () => {
  for (const { thema, design, n } of FAELLE) {
    it(`[${n}] fermé : le <details> sans cadre ni fond, le bouton seul porte le sien ; ouvert : le cadre du formulaire`, () => {
      for (const breite of [360, 390, 1500]) {
        const zu = R.rechnen(PILE(thema, design, el("details", ["tb-ziel-form"])), { breite, thema });
        expect(w(zu, "border"), "@" + breite).toBe("1px solid transparent");
        expect(w(zu, "background"), "@" + breite).toBe("transparent");
        for (const s of ["top", "right", "bottom", "left"]) expect(w(zu, "padding-" + s)).toBe("0");
        const knopf = R.rechnen(PILE(thema, design, el("details", ["tb-ziel-form"]), el("summary", ["tb-knopf"])), { breite, thema });
        expect(w(knopf, "border")).toBe("1px solid var(--linie-stark)");
        const offen = R.rechnen(PILE(thema, design, el("details", ["tb-ziel-form"], { open: "" })), { breite, thema });
        expect(w(offen, "border")).toBe("1px solid var(--linie)");
        expect(w(offen, "background")).toBe("var(--flaeche)");
      }
    });
  }
  it("ZieleTeam : les deux formulaires restent des <details class=tb-ziel-form> à <summary class=tb-knopf>", () => {
    expect(quelle("ZieleTeam.jsx").match(/<details className="tb-ziel-form"[^>]*>\s*<summary className="tb-knopf">/g) || []).toHaveLength(2);
  });
});

describe("⑧ la Hindernis-Tafel : la 1re colonne a un plancher", () => {
  for (const { thema, design, n } of FAELLE) {
    it(`[${n}] en-tête et lignes : min-width 7,5 rem au téléphone et au PC`, () => {
      for (const breite of [360, 390, 1500]) {
        for (const pile of [[el("thead"), el("tr"), el("th", [], { scope: "col" }, ["first-child"])], [el("tbody"), el("tr"), el("th", [], { scope: "row" }, ["first-child"])]]) {
          const m = R.rechnen(PILE(thema, design, el("div", ["tb-ziel-tafel"]), el("table"), ...pile), { breite, thema });
          expect(w(m, "min-width"), "@" + breite).toBe("7.5rem");
        }
        // les autres colonnes ne prennent pas ce plancher
        const zelle = R.rechnen(PILE(thema, design, el("div", ["tb-ziel-tafel"]), el("table"), el("tbody"), el("tr"), el("td", ["tb-ziel-zelle"])), { breite, thema });
        expect(w(zelle, "min-width")).toBeUndefined();
      }
    });
  }
});
