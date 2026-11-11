// REVUE navigation 1111 · 6 — « Mehr » ouvre le TIROIR du menu latéral (une
// navigation, pas un `role="menu"`). `aria-haspopup="menu"` promettait au
// lecteur d'écran un menu à flèches qui n'existe pas. Le bouton garde son mot
// visible « Mehr » pour nom (règle label-in-name), sans fausse promesse.
import { describe, it, expect } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import Mobbar from "../../modules/schale/components/Mobbar.jsx";

const NAV = [["PLANUNG", [["plan", "Wochenplan", "📅"], ["ln", "Leistungsnachweise", "🧾"]]]];

describe("Mobbar — « Mehr » ne promet pas un menu ARIA", () => {
  it("pas d'aria-haspopup=menu, le nom accessible reste le mot visible « Mehr »", () => {
    const html = renderToStaticMarkup(h(Mobbar, { drole: "zzz", nav: NAV, file: [], view: "plan", onGo() {}, onMehr() {} }));
    const knopf = (html.match(/<button[^>]*data-anker="schale-mobbar-mehr"[^>]*>/) || [""])[0];
    expect(knopf).not.toBe("");
    expect(knopf).not.toContain("aria-haspopup");
    expect(knopf, "pas d'aria-label qui masquerait le mot visible").not.toContain("aria-label");
    expect(html).toMatch(/data-anker="schale-mobbar-mehr"[^>]*>.*<span>Mehr<\/span>/);
  });
});
