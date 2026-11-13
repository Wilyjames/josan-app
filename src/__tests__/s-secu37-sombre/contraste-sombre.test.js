// ============================================================
//  M2.s-secu37 · 13.11.2026 — BANC DE CONTRASTE DU MODE SOMBRE (node, statique : ni navigateur ni réseau).
//  Instrument : scripts/s-secu37/audit-sombre.mjs (méthode de l'« audit sombre » du 12.11, bus …hlya).
//  ROUGE sur ee18deeb2c : 65 sélecteurs sous 4,5:1 en sombre (C 42 clair sur clair, D 12 sombre sur sombre,
//  A 11 îlots blancs). VERT avec le bloc « 13.11.2026 · M2.s-secu37 » de src/styles/dunkel.js.
//  Limite dite : la paire est lue par SÉLECTEUR ; une règle claire plus spécifique ailleurs n'est pas vue.
//  Les cas que la lecture statique ne tranche pas (jeton introuvable, image) sont « indécis », comptés à part.
// ============================================================
import { describe, it, expect } from "vitest";
import { inventar, ratio, hexRgb } from "../../../scripts/s-secu37/audit-sombre.mjs";
import { css } from "../../styles.js";
import { DUNKEL_CSS } from "../../styles/dunkel.js";

describe("mode sombre · contraste ≥ 4,5:1 (s-secu37)", () => {
  it("⓪ témoin : l'instrument voit C, D et A, et une règle sombre du même sélecteur les efface", () => {
    const faux = ":root{--tinte:#E4EAF2}[data-theme=dark]{--flaeche:#1B222D}"
      + ".t-c{background:#F8EFD8}.t-d{color:#1C2027}.t-a{background:#fff}.t-ok{background:#F8EFD8}"
      + "[data-theme=dark] .t-ok{background:var(--flaeche)}";
    const f = inventar(faux);
    expect(f.map((x) => x.klasse + x.sel).sort()).toEqual(["A.t-a", "C.t-c", "D.t-d"]);
    expect(ratio(hexRgb("#000000"), hexRgb("#FFFFFF"))).toBeCloseTo(21, 5);
  });
  it("① feuille complète : aucun sélecteur sous 4,5:1 en sombre", () => {
    const f = inventar(css);
    expect(f.map((x) => `${x.klasse} ${x.ratio}:1 ${x.bg}/${x.color} ${x.sel}`)).toEqual([]);
  });
  it("② les indécis ne grandissent pas (34 au 13.11)", () => {
    expect(inventar(css).indecis.length).toBeLessThanOrEqual(34);
  });
  it("③ le bloc du 13.11 ne touche QUE le sombre : chaque sélecteur commence par [data-theme=dark]", () => {
    const i = DUNKEL_CSS.indexOf("M2.s-secu37");
    expect(i).toBeGreaterThan(0);
    const bloc = DUNKEL_CSS.slice(DUNKEL_CSS.indexOf("*/", i) + 2);
    const sels = [...bloc.matchAll(/([^{}]+)\{[^}]*\}/g)].map((m) => m[1].trim()).filter(Boolean);
    expect(sels.length).toBeGreaterThan(10);
    for (const s of sels) for (const x of s.split(",")) expect(x.trim(), s).toMatch(/^\[data-theme=dark\] /);
  });
});
