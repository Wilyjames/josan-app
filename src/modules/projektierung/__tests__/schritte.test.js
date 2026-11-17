// ============================================================
//  PROJEKTIERUNG · LE PARCOURS ET LA FEUILLE DE STYLE DU MODULE
//
//  Ordre du propriétaire, 17.11.2026 : aucune pastille, pas d'exemples qui
//  remplissent l'écran, le contrôle de la planification facile à trouver,
//  des écrans rangés. Ce banc épingle ce qui tient cet ordre :
//    · le parcours en cinq étapes numérotées, son état en clair ;
//    · les onglets d'une étape, les outils groupés à part ;
//    · la feuille `projektierung.css` ne déborde pas du module et ne
//      redessine aucune pastille ;
//    · les écrans du module n'emploient plus la puce de jour (`wchip`).
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import fs from "node:fs";
import path from "node:path";
import { Schritte, SchrittReiter, SchrittWeiter } from "../components/Schritte.jsx";

const ORDNER = path.resolve(process.cwd(), "src/modules/projektierung");
const html = (k, props) => renderToStaticMarkup(createElement(k, props));
const SCHRITTE = [
  { id: "uebersicht", nr: 1, titel: "Sicherungsplan" }, { id: "pruefung", nr: 2, titel: "Prüfen" }, { id: "warnsystem", nr: 3, titel: "Projektierung" },
  { id: "einsatz", nr: 4, titel: "Wochenplan" }, { id: "ablage", nr: 5, titel: "Ausgabe" },
];

describe("① le parcours", () => {
  const bild = html(Schritte, { schritte: SCHRITTE, werkzeuge: { id: "werkzeuge", titel: "Weitere Werkzeuge" }, aktiv: "einsatz", stand: { pruefung: "2 offen", einsatz: "keine Schicht" } });

  it("cinq étapes numérotées dans l'ordre, chacune à son ancre", () => {
    const ordre = SCHRITTE.map((b) => bild.indexOf(`data-anker="projektierung.bereich-${b.id}"`));
    expect(ordre.every((i) => i > -1)).toBe(true);
    expect([...ordre].sort((a, b) => a - b)).toEqual(ordre);
    for (const b of SCHRITTE) expect(bild).toContain(`<span class="pj-schritt-nr">${b.nr}</span>`);
  });
  it("l'étape ouverte est dite (aria-current), les autres non", () => {
    expect(bild.match(/aria-current="step"/g)).toHaveLength(1);
    expect(bild).toMatch(/class="pj-schritt an" aria-current="step" data-anker="projektierung\.bereich-einsatz"/);
  });
  it("l'état d'une étape est une phrase courte, jamais une pastille", () => {
    expect(bild).toContain('<span class="pj-schritt-stand">2 offen</span>');
    expect(bild).toContain('<span class="pj-schritt-stand">keine Schicht</span>');
    expect(bild).not.toContain("kf-chip");
    expect(bild).not.toContain("wchip");
  });
  it("les outils d'occasion sont à part, hors de la numérotation", () => {
    expect(bild).toMatch(/class="pj-werkzeuge" aria-pressed="false" data-anker="projektierung\.bereich-werkzeuge"/);
    expect(html(Schritte, { schritte: SCHRITTE, werkzeuge: null, aktiv: "uebersicht" })).not.toContain("pj-werkzeuge");
  });
  it("le geste rend l'étape choisie", () => {
    let wahl = null;
    const baum = Schritte({ schritte: SCHRITTE.slice(0, 1), aktiv: "uebersicht", onWahl: (id) => { wahl = id; } });
    const knopf = baum.props.children[0].props.children[0].props.children;
    knopf.props.onClick();
    expect(wahl).toBe("uebersicht");
  });
});

describe("② les onglets et le pied d'une étape", () => {
  const WORT = { wochenplan: "Kontrolle der Planung", bedarf: "Personal und Material", einweisung: "Einweisung" };
  it("un seul écran : pas d'onglets", () => {
    expect(html(SchrittReiter, { reiter: ["dossier"], aktiv: "dossier", wort: {} })).toBe("");
  });
  it("les onglets portent leur mot et leur ancre ; l'ouvert est marqué", () => {
    const bild = html(SchrittReiter, { reiter: ["wochenplan", "bedarf", "einweisung"], aktiv: "wochenplan", wort: WORT });
    expect(bild).toMatch(/aria-selected="true" class="pj-reiter-knopf an" data-anker="projektierung-reiter-wochenplan">Kontrolle der Planung</);
    expect(bild.match(/role="tab"/g)).toHaveLength(3);
  });
  it("les outils sont groupés ; un groupe vide ne paraît pas", () => {
    const bild = html(SchrittReiter, { reiter: ["parameter", "rechenweg", "akustik"], aktiv: "parameter", wort: {},
      gruppen: [{ titel: "Nachvollziehen", segs: ["parameter", "rechenweg"] }, { titel: "Technik", segs: ["akustik", "lf"] }, { titel: "Haus", segs: ["kalkulation"] }] });
    expect(bild).toContain("Nachvollziehen");
    expect(bild).toContain("Technik");
    expect(bild).not.toContain("Haus");
    expect(bild).not.toContain("projektierung-reiter-lf");
  });
  it("le pied nomme l'étape suivante ; rien à la dernière", () => {
    expect(html(SchrittWeiter, { naechster: SCHRITTE[3] })).toContain("Weiter: 4 · Wochenplan");
    expect(html(SchrittWeiter, { naechster: null })).toBe("");
  });
});

describe("③ la feuille du module", () => {
  const css = fs.readFileSync(path.join(ORDNER, "projektierung.css"), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const regeln = [...css.matchAll(/([^{}]+)\{[^{}]*\}/g)].map((m) => m[1].trim()).filter((sel) => sel && !sel.startsWith("@"));

  it("chaque règle reste dans le module (.pj…) : rien ne déborde sur le reste de l'app", () => {
    expect(regeln.length).toBeGreaterThan(60);
    const dehors = regeln.flatMap((sel) => sel.split(",").map((x) => x.trim())).filter((x) => !/^\.pj(\b|-)/.test(x));
    expect(dehors).toEqual([]);
  });
  it("aucune pastille : pas de bord arrondi en pilule, pas de majuscules forcées sur un état", () => {
    expect(css).not.toMatch(/border-radius:\s*999px/);
    const chip = css.match(/\.pj \.kf-chip, \.pj-ruhig \.kf-chip \{([^}]*)\}/);
    expect(chip, "la règle qui remplace la pastille").toBeTruthy();
    expect(chip[1]).toMatch(/background:\s*none\s*!important/);
    expect(chip[1]).toMatch(/text-transform:\s*none/);
    expect(chip[1]).toMatch(/border-radius:\s*0/);
  });
  it("les écrans du module n'emploient plus la puce de jour, ni les exemples sur l'écran d'accueil", () => {
    const dateien = fs.readdirSync(path.join(ORDNER, "components")).filter((f) => f.endsWith(".jsx"));
    const mitWchip = dateien.filter((f) => /\bwchip\b/.test(fs.readFileSync(path.join(ORDNER, "components", f), "utf8")));
    expect(mitWchip).toEqual([]);
    const bereich = fs.readFileSync(path.join(ORDNER, "components", "ProjektierungBereich.jsx"), "utf8");
    expect(bereich, "les exemples ne s'ouvrent qu'à la demande").toMatch(/beispieleOffen && <BeispielWahl/);
    expect(bereich).not.toContain("ErsteSchritte");
  });
});
