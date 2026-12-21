// ============================================================
//  BA-07 F1 (audit métier GF, 11.11.2026) — « MEINE AUFGABEN » AU TÉLÉPHONE.
//
//  Vu au banc local (390 et 820 px, profils chefin, statistiker, lohn…) :
//  sous la liste vide « Keine Aufgabe. » s'affichait une seconde boîte
//  « Keine Aufgabe gewählt. — Links eine Zeile wählen ». Sous 1020 px la
//  feuille met le détail SOUS la liste (styles.js .aufg-raster) : il n'y a
//  pas de « links », et sans aucune ligne il n'y a rien à choisir.
//  Règle : (1) liste vide → pas de boîte de détail vide ; (2) le texte ne
//  dit plus où est la liste (il vaut pour les deux mises en page).
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import AufgabePanel from "../components/AufgabePanel.jsx";

const rendern = (props) => renderToStaticMarkup(createElement(AufgabePanel, props));
const JETZT = new Date("2026-11-11T10:00:00.000Z");
const eine = { id: "t-erf-1", titel: "Erfundene Aufgabe", besitzerRolle: "chefin", quelle: "selbst", status: "offen", prioritaet: "normal", deadline: "2026-11-20T10:00:00.000Z" };

describe("BA-07 F1 — le détail vide ne parle pas de « links »", () => {
  it("liste vide : une seule boîte vide, pas de « Keine Aufgabe gewählt »", () => {
    const html = rendern({ todos: [], profil: "chefin", now: JETZT });
    expect(html).toContain("Keine Aufgabe.");
    expect(html).not.toContain("Keine Aufgabe gewählt");
    expect(html).not.toContain("aufg-leer-detail");
  });
  it("liste non vide, rien de choisi : le texte vaut pour les deux mises en page", () => {
    const html = rendern({ todos: [eine], profil: "chefin", now: JETZT });
    expect(html).toContain("Keine Aufgabe gewählt");
    expect(html).not.toMatch(/Links eine Zeile/);
  });
});
