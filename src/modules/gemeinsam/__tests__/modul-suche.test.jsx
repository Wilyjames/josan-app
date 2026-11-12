// ============================================================
//  09.11.2026 · LAUF 4, FUHRPARK-SUCHE — BANC DE <ModulSuche> (partagé).
//  le propriétaire : « dans le module fuhrpark tu dois instaurer un systeme de
//  recherche » ; élargi : « dans les modules où il y a beaucoup de données ».
//  Ce banc tient la règle commune : normalisation (casse, accents, espaces,
//  tirets), groupes dans l'ordre déclaré, borne par groupe, clavier, ARIA.
// ============================================================
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import {
  suchNorm, suchKompakt, suchGewicht, modulSuchen, trefferFlach, listePasst, istSuchTaste, JE_GRUPPE,
} from "../modulSuche.js";
import ModulSuche from "../ModulSuche.jsx";

const quelle = (id, liste, extra = {}) => ({
  id, titel: id.toUpperCase(), lesen: () => liste, felder: (o) => o.f,
  zeile: (o) => ({ titel: o.t || o.f[0], art: id, bezug: "B" }), schluessel: (o) => o.id, oeffnen: () => {}, ...extra,
});

describe("① la normalisation : casse, accents, ß, espaces, tirets", () => {
  it("le Kennzeichen se retrouve quelle que soit la frappe", () => {
    for (const q of ["GG-JS 214", "gg js214", "ggjs214", "GG JS-214", "Gg-Js-214", "js 214", "js214"])
      expect(suchGewicht(["GG-JS 214"], q), q).toBeGreaterThan(0);
    expect(suchGewicht(["GG-JS 214"], "gg-js 2140")).toBe(0);
    expect(suchGewicht(["GG-JS 214"], "GG-JS 214")).toBe(4);
  });
  it("accents et ß ne comptent pas", () => {
    expect(suchNorm("Rühl Straße")).toBe("ruhl strasse");
    expect(suchGewicht(["Dylan Rühl"], "ruhl")).toBeGreaterThan(0);
    expect(suchGewicht(["Führerschein"], "fuhrer")).toBeGreaterThan(0);
    expect(suchKompakt(" DEMO-B0714-DH ")).toBe("demob0714dh");
  });
  it("chaque mot au début d'un mot, dans n'importe quel ordre", () => {
    expect(suchGewicht(["Honnore Nzoupet Kaptuemen"], "nzoupet hon")).toBeGreaterThan(0);
    expect(suchGewicht(["Honnore Nzoupet Kaptuemen"], "oupet")).toBe(1); // dans la forme compacte seulement
    expect(suchGewicht(["Crafter"], "x")).toBe(0); // une lettre ne cherche pas
    expect(suchGewicht([false, null, undefined], "fa")).toBe(0); // un champ absent n'est pas le mot « false »
  });
});

describe("② les résultats groupés", () => {
  const q = [
    quelle("fahrzeuge", [{ id: "a", f: ["GG-JS 214", "VW Caddy"] }, { id: "b", f: ["GG-JS 88", "VW Crafter"] }]),
    quelle("kosten", Array.from({ length: 9 }, (_, i) => ({ id: "k" + i, f: ["Kfz-Steuer VW Caddy", "GG-JS 214"] }))),
    quelle("leer", [{ id: "z", f: ["nichts"] }]),
  ];
  it("dans l'ordre déclaré, sans les catégories vides, bornés par groupe", () => {
    const g = modulSuchen(q, "caddy");
    expect(g.map((x) => x.id)).toEqual(["fahrzeuge", "kosten"]);
    expect(g[1].gesamt).toBe(9);
    expect(g[1].treffer).toHaveLength(JE_GRUPPE);
    expect(trefferFlach(g).map((t) => t.schluessel).slice(0, 2)).toEqual(["a", "k0"]);
  });
  it("le plus lourd d'abord dans un groupe (le Kennzeichen exact avant le voisin)", () => {
    const g = modulSuchen([quelle("f", [{ id: "1", f: ["GG-JS 2140"] }, { id: "2", f: ["GG-JS 214"] }])], "ggjs214");
    expect(g[0].treffer.map((t) => t.schluessel)).toEqual(["2", "1"]);
  });
  it("frappe vide ou trop courte : aucun panneau ; une source qui casse ne casse pas les autres", () => {
    expect(modulSuchen(q, "")).toEqual([]);
    expect(modulSuchen(q, "c")).toEqual([]);
    const kaputt = { ...quelle("x", []), lesen: () => { throw new Error("lu"); } };
    expect(modulSuchen([kaputt, ...q], "crafter").map((x) => x.id)).toEqual(["fahrzeuge"]);
  });
  it("le filtre de liste parle la même grammaire, et laisse tout passer à vide", () => {
    expect(listePasst(["GG-JS 214"], "")).toBe(true);
    expect(listePasst(["GG-JS 214"], "gg js214")).toBe(true);
    expect(listePasst(["GG-JS 88"], "gg js214")).toBe(false);
  });
});

describe("③ le clavier : « / » hors d'un champ, Strg+K / ⌘K partout", () => {
  const champ = { tagName: "INPUT", type: "text" };
  it("les touches qui appellent la recherche", () => {
    expect(istSuchTaste({ key: "/", target: { tagName: "DIV" } })).toBe(true);
    expect(istSuchTaste({ key: "/", target: champ })).toBe(false);
    expect(istSuchTaste({ key: "k", ctrlKey: true, target: champ })).toBe(true);
    expect(istSuchTaste({ key: "K", metaKey: true, target: { tagName: "BODY" } })).toBe(true);
    expect(istSuchTaste({ key: "k", ctrlKey: true, altKey: true })).toBe(false);
    expect(istSuchTaste({ key: "a", target: { tagName: "BODY" } })).toBe(false);
  });
});

describe("④ l'écran : combobox nommé, sans couleur en dur", () => {
  it("le champ est un combobox étiqueté qui contrôle une listbox", () => {
    const html = renderToStaticMarkup(<ModulSuche modulId="fuhrpark" quellen={[]} label="Fuhrpark durchsuchen" platzhalter="Kennzeichen …" />);
    expect(html).toMatch(/role="combobox"/);
    expect(html).toMatch(/aria-label="Fuhrpark durchsuchen"/);
    expect(html).not.toMatch(/aria-controls=/);   // revue 11.11 (R2) : fermée, la liste n'existe pas — ouverte, rev-gemeinsam-1111/aria-controls-zeigt-auf-etwas
    expect(html).toMatch(/aria-expanded="false"/);
    expect(html).toMatch(/role="status"/);
    expect(html).toMatch(/data-modulsuche="fuhrpark"/);
  });
  it("la feuille de style ne tient que des jetons (posée par JS : aucun asset de plus)", async () => {
    const { MODUL_SUCHE_CSS } = await import("../modulSucheStil.js");
    const css = MODUL_SUCHE_CSS.replace(/\/\*[\s\S]*?\*\//g, "");
    expect(css).toMatch(/\.msuche-pop\{/);
    expect(css).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgba?\(|hsla?\(/);
    expect(css).not.toMatch(/!important/);
    expect(css).not.toMatch(/overflow-wrap:\s*anywhere/);
  });
});
