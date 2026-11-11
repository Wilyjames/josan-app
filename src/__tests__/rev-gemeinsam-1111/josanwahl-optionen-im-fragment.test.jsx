// ============================================================
//  REVUE gemeinsam 11.11.2026 · R7 — LES <option> D'UN FRAGMENT SONT DES OPTIONS.
//  Un <select> natif montre `{cond && <><option/><option/></>}` ; JosanWahl (« exactement ce que prend
//  un select ») les perdait : `React.Children.forEach` ne descend pas dans un Fragment.
// ============================================================
import { describe, it, expect } from "vitest";
import { Fragment } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { optionenVon } from "../../modules/gemeinsam/josanWahlOptionen.js";
import JosanWahl from "../../modules/gemeinsam/JosanWahl.jsx";

describe("JosanWahl · Fragment", () => {
  it("options dans un Fragment (même imbriqué) lues dans l'ordre", () => {
    const o = optionenVon([<option key="a" value="a">A</option>,
      <Fragment key="f"><option value="b">B</option><><option value="c" disabled>C</option></></Fragment>, false, null]);
    expect(o).toEqual([{ wert: "a", text: "A", gesperrt: false }, { wert: "b", text: "B", gesperrt: false }, { wert: "c", text: "C", gesperrt: true }]);
  });
  it("la valeur choisie dans un Fragment s'affiche (pas « — wählen — »)", () => {
    const h = renderToStaticMarkup(<JosanWahl value="b" onChange={() => {}}><option value="">-</option><><option value="b">Baustelle B</option></></JosanWahl>);
    expect(h).toContain(">Baustelle B<");
    expect(h).not.toContain("wählen");
  });
});
