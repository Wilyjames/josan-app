// CORR-G3 7 (suche H4) · PersonalSuche sans rôle (`rolle` vide) ouvrait TOUTES les catégories, Kosten compris : ouvert par
// défaut. Aujourd'hui l'appelant passe toujours le rôle ; le défaut devient « fermé ». Aucun rôle réel ne perd de catégorie.
import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";

const gesehen = [];
vi.mock("../../modules/suche/SucheKopf.jsx", () => ({ default: (p) => { gesehen.push(p.quellen); return null; } }));
const { default: PersonalSuche } = await import("../../modules/verwaltung/components/PersonalSuche.jsx");
const { personalSuchQuellen, PERSONAL_VIEWS } = await import("../../modules/verwaltung/sucheQuellen.js");
const { ansichtenVon, ALLE_PROFILE } = await import("../../lib/roles.js");

const vw = {}; const mitarbeiter = [{ id: "m1", name: "Erika Beispiel" }];
const schluessel = (rolle) => { gesehen.length = 0; renderToStaticMarkup(<PersonalSuche vw={vw} mitarbeiter={mitarbeiter} view="dokumente" rolle={rolle} />); return gesehen[0].map((q) => q.id); };
const alle = personalSuchQuellen({ vw, mitarbeiter, menu: null, oeffnen: () => {} }).map((q) => q.id);
beforeEach(() => { gesehen.length = 0; });

describe("PersonalSuche : ohne Rolle geschlossen", () => {
  it("die Quellen kennen Kategorien (sonst prüft diese Bank nichts)", () => { expect(alle.length).toBeGreaterThan(1); expect(alle).toContain("kosten"); expect(alle.every((k) => typeof k === "string")).toBe(true); });
  it("rolle leer / undefined / null → keine Kategorie, auch nicht Kosten", () => {
    for (const r of ["", undefined, null]) expect(schluessel(r)).toEqual([]);
  });
  it("ein unbekanntes Profil → keine Kategorie", () => { expect(schluessel("gibt-es-nicht")).toEqual([]); });
  it("jedes echte Profil behält genau die Kategorien seines Menüs (kein Recht entzogen)", () => {
    for (const r of ALLE_PROFILE) {
      const soll = personalSuchQuellen({ vw, mitarbeiter, menu: ansichtenVon(r), oeffnen: () => {} }).map((q) => q.id);
      expect(schluessel(r), r).toEqual(soll);
    }
    expect(schluessel("verwaltung")).toEqual(alle);
    expect(PERSONAL_VIEWS.every((v) => ansichtenVon("verwaltung").includes(v))).toBe(true);
  });
});
