// ============================================================
//  Bloc 4 (mission 48) — « Ne charge pas toutes les années en une seule
//  fois » : fenêtre récente d'abord, le reste par vagues, ordre d'index
//  préservé, l'état vivant gagne toujours sur l'hydratation.
// ============================================================
import { describe, it, expect } from "vitest";
import { tagEnde, wochenFenster, inBloecken, ordneNachIndex } from "../ladeplan.js";

describe("tagEnde — la fin de semaine encodée dans le tag", () => {
  it("« 13.07-19.07.26 » → 19.07.2026", () => {
    const d = tagEnde("13.07-19.07.26");
    expect([d.getFullYear(), d.getMonth() + 1, d.getDate()]).toEqual([2026, 7, 19]);
  });
  it("yy ≥ 70 → 19yy (personne ne planifie 1926)", () => {
    expect(tagEnde("22.12-28.12.98").getFullYear()).toBe(1998);
  });
  it("tag illisible → null", () => {
    expect(tagEnde("kaputt")).toBeNull();
    expect(tagEnde("")).toBeNull();
    expect(tagEnde(null)).toBeNull();
  });
});

describe("wochenFenster — la fenêtre récente d'abord, le reste après", () => {
  const heute = new Date(2026, 7, 4); // 04.08.2026
  it("vieil historique et futur lointain partent en arrière-plan", () => {
    const idx = [
      "05.01-11.01.15",  // 2015 — archive lointaine
      "13.07-19.07.26",  // il y a 3 semaines — fenêtre
      "03.08-09.08.26",  // semaine courante — fenêtre
      "04.01-10.01.27",  // dans 5 mois — fenêtre
      "06.01-12.01.81",  // année 2081 — futur lointain
    ];
    const f = wochenFenster(idx, heute);
    expect(f.sofort).toEqual(["13.07-19.07.26", "03.08-09.08.26", "04.01-10.01.27"]);
    expect(f.spaeter).toEqual(["05.01-11.01.15", "06.01-12.01.81"]);
  });
  it("un tag illisible reste dans la fenêtre (prudence : jamais perdu)", () => {
    expect(wochenFenster(["n-importe-quoi"], heute).sofort).toEqual(["n-importe-quoi"]);
  });
  it("index vide / absent → deux listes vides", () => {
    expect(wochenFenster(null, heute)).toEqual({ sofort: [], spaeter: [] });
  });
});

describe("inBloecken — les vagues d'hydratation", () => {
  it("45 tags par vagues de 20 → 20+20+5", () => {
    const wellen = inBloecken(Array.from({ length: 45 }, (_, i) => "t" + i), 20);
    expect(wellen.map((w) => w.length)).toEqual([20, 20, 5]);
  });
  it("rien à charger → aucune vague", () => {
    expect(inBloecken([], 20)).toEqual([]);
  });
});

describe("ordneNachIndex — l'ordre de l'index fait foi", () => {
  const w = (tag, marke) => ({ tag, marke });
  it("range selon l'index, ignore les semaines pas (encore) chargées", () => {
    const out = ordneNachIndex(["a", "b", "c"], [w("c", 1), w("a", 2)]);
    expect(out.map((x) => x.tag)).toEqual(["a", "c"]);
  });
  it("doublon de tag : la PREMIÈRE occurrence gagne — l'état vivant passe AVANT les vagues", () => {
    const out = ordneNachIndex(["a"], [w("a", "vivant"), w("a", "hydratation")]);
    expect(out[0].marke).toBe("vivant");
  });
});
