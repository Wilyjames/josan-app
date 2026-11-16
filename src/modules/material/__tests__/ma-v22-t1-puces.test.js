// MA v22 · t-1 — les deux puces de la carte « Noch bei mir » (lecture seule, champs optionnels).
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { kartenPuces } from "../maKartenPuces.js";

describe("kartenPuces", () => {
  it("sans champ : aucune puce (rien n'est inventé)", () => {
    expect(kartenPuces({ name: "Handlampe", menge: 2, seit: "2026-11-02T06:20:00Z" })).toEqual([]);
    expect(kartenPuces(null)).toEqual([]);
  });
  it("rueckgabeBis valide : « zurück bis … », ton ambre", () => {
    const p = kartenPuces({ rueckgabeBis: "2026-11-13T12:00:00Z" });
    expect(p).toEqual([{ art: "frist", text: "zurück bis Fr., 13.11.", ton: "amber" }]);
  });
  it("rueckgabeBis illisible : pas de puce", () => {
    expect(kartenPuces({ rueckgabeBis: "pas une date" })).toEqual([]);
  });
  it("abholungAngefragt : « Abholung angefragt », ton bleu, après la frist", () => {
    const p = kartenPuces({ rueckgabeBis: "2026-11-13T12:00:00Z", abholungAngefragt: true });
    expect(p.map((x) => x.art)).toEqual(["frist", "abh"]);
    expect(p[1]).toEqual({ art: "abh", text: "Abholung angefragt", ton: "blue" });
  });
  it("le module n'écrit rien", () => {
    const q = readFileSync(new URL("../maKartenPuces.js", import.meta.url), "utf8");
    expect(q).not.toMatch(/repository|supabase|rpc|fetch|localStorage/i);
  });
});

describe("t-1 · contraste et thème sombre (verdict C.rel-dt MJ-M1)", () => {
  const lies = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
  it("la carte n'emploie plus de couleur en ligne pour les puces", () => {
    expect(lies("../components/MaterialMaBereich.jsx")).not.toMatch(/c\.ton === "amber"|#8A5119|#3C6598/);
    expect(lies("../components/MaterialMaBereich.jsx")).toContain('className={"ma-mat-puce " + c.art}');
  });
  it("la feuille colore chaque puce par un JETON de statut, qui porte déjà le thème sombre (plus aucune couleur en dur)", () => {
    const css = lies("../../../styles/maPremium.js");
    expect(css).toContain(".ma-mat-meta .ma-mat-puce.frist{color:var(--st-warn)}");
    expect(css).toContain(".ma-mat-meta .ma-mat-puce.abh{color:var(--st-info)}");
    expect(css).not.toMatch(/ma-mat-puce\.(frist|abh)\{color:#/);
  });
  it("contraste ≥ 4.5 des jetons : clair sur blanc, sombre sur #171D26 (valeurs lues dans la feuille)", async () => {
    const { css } = await import("../../../styles.js");
    const jeton = (nom, i) => (css.match(new RegExp("--st-" + nom + ":(#[0-9A-Fa-f]{6});", "g")) || []).map((x) => x.slice(-8, -1))[i];
    const lum = (h) => { const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
    const kr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
    const alle = (nom) => (css.match(new RegExp("--st-" + nom + ":(#[0-9A-Fa-f]{6});", "g")) || []).map((x) => x.slice(-8, -1));
    for (const nom of ["warn", "info"]) {
      const werte = alle(nom);
      expect(werte.length, nom).toBeGreaterThanOrEqual(2);
      expect(jeton(nom, 0)).toBeTruthy();
      expect(werte.some((w) => kr(w, "#FFFFFF") >= 4.5), nom + " : une valeur lisible sur blanc").toBe(true);
      expect(werte.some((w) => kr(w, "#171D26") >= 4.5), nom + " : une valeur lisible sur #171D26").toBe(true);
    }
  });
});
