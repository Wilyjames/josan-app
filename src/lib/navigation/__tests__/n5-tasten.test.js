// ============================================================
//  CLAUSE 407, LOT N5 — LE JEU COURT DE RACCOURCIS. (Concept §3.4 ; clause
//  417 : 7A.)
//
//  Étage 1 : chaque touche dit ce qu'elle veut, rien ne part dans un champ
//  de saisie, « G » attend sa lettre un temps borné. Étage 2 : la coque
//  exécute la décision, « G puis lettre » passe par `go`, la feuille « ? »
//  ne montre que les écrans du profil.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect } from "vitest";
import { tasteDeuten, imEingabefeld, GEHE_ZU, GEHE_ZU_FENSTER_MS } from "../tasten.js";
import auto from "../../../i18n.auto.js";

const SRC = path.resolve(process.cwd(), "src");
const lire = (rel) => fs.readFileSync(path.join(SRC, rel), "utf8");
const T = (key, extra = {}) => ({ key, ctrlKey: false, metaKey: false, altKey: false, shiftKey: false, target: { tagName: "BODY" }, ...extra });

describe("N5 · étage 1 : ce que veut dire une touche", () => {
  it("Ctrl+K, Alt+←, Alt+→, « / », « ? »", () => {
    expect(tasteDeuten(T("k", { ctrlKey: true })).aktion).toBe("lupe");
    expect(tasteDeuten(T("K", { metaKey: true })).aktion).toBe("lupe");
    expect(tasteDeuten(T("ArrowLeft", { altKey: true })).aktion).toBe("zurueck");
    expect(tasteDeuten(T("ArrowRight", { altKey: true })).aktion).toBe("vor");
    expect(tasteDeuten(T("/")).aktion).toBe("suchfeld");
    expect(tasteDeuten(T("?", { shiftKey: true })).aktion).toBe("blatt");
  });

  it("« G » attend sa lettre, un temps borné", () => {
    const g = tasteDeuten(T("g"), { gSeit: null }, 1000);
    expect(g.aktion).toBeNull();
    expect(g.stand.gSeit).toBe(1000);
    const w = tasteDeuten(T("w"), g.stand, 1000 + GEHE_ZU_FENSTER_MS - 1);
    expect(w).toEqual({ aktion: "gehe", view: "plan", stand: { gSeit: null } });
    // TÉMOIN : sans borne, un « w » tapé une minute plus tard ouvrirait le plan.
    expect(tasteDeuten(T("w"), g.stand, 1000 + GEHE_ZU_FENSTER_MS + 1).aktion).toBeNull();
    expect(tasteDeuten(T("x"), g.stand, 1100).aktion).toBeNull();
  });

  it("rien ne part dans un champ où l'on écrit", () => {
    for (const target of [{ tagName: "INPUT", type: "text" }, { tagName: "TEXTAREA" }, { tagName: "SELECT" }, { tagName: "DIV", isContentEditable: true }]) {
      expect(imEingabefeld(target)).toBe(true);
      expect(tasteDeuten(T("/", { target })).aktion).toBeNull();
      expect(tasteDeuten(T("g", { target })).stand.gSeit).toBeNull();
    }
    expect(imEingabefeld({ tagName: "INPUT", type: "checkbox" })).toBe(false);
    expect(imEingabefeld({ tagName: "BUTTON" })).toBe(false);
  });

  it("les lettres de « G » sont uniques et visent des écrans du menu", () => {
    const tasten = GEHE_ZU.map((g) => g.taste);
    expect(new Set(tasten).size).toBe(tasten.length);
    const APP = lire("legacy/App.jsx");
    for (const g of GEHE_ZU) expect(APP, g.view).toContain(`["${g.view}",`);
  });
});

describe("N5 · étage 2 : la coque et la feuille", () => {
  const APP = lire("legacy/App.jsx");
  const BLATT = lire("modules/navigation/Tastenblatt.jsx");

  it("la coque exécute la décision, et « G puis lettre » passe par `go`", () => {
    expect(APP).toMatch(/const r=tasteDeuten\(e,tastenStand\.current\);tastenStand\.current=r\.stand;/);
    expect(APP).toMatch(/else if\(r\.aktion==="gehe"\)tastenGo\.current\(r\.view\);/);
    expect(APP).toMatch(/useEffect\(\(\)=>\{tastenGo\.current=go;\}\);/);
    // Ctrl+K reste à l'effet d'origine de la loupe.
    expect(APP).toMatch(/if\(!r\.aktion\|\|r\.aktion==="lupe"\)return;/);
  });

  it("la feuille ne montre que les écrans du profil, et porte son ancre", () => {
    expect(BLATT).toMatch(/GEHE_ZU\.filter\(\(g\) => allow\.includes\(g\.view\)\)/);
    expect(BLATT).toMatch(/data-anker="nav\.tasten"/);
  });

  it("les mots neufs sont dits dans les cinq langues", () => {
    for (const lang of ["fr", "en", "tr", "pl", "ro"]) {
      for (const k of ["Vor", "Suchfeld dieses Bildschirms", "Diese Übersicht", "Tastenkürzel",
        "Im Eingabefeld gelten die Kürzel nicht. Alles bleibt auch mit Maus und Finger erreichbar."]) {
        expect(auto[lang][k], `${lang}: ${k}`).toBeTruthy();
      }
    }
  });
});
