// CSS-BUERO (23.12.2026) — la place de la carte du Zwilling pendant la lecture : vide, elle a sa hauteur ; pleine, c'est la carte.
import { it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { renderToStaticMarkup } from "react-dom/server";
import ZvhPlatz from "../verhalten/ZvhPlatz.jsx";
const lies = (f) => readFileSync("src/modules/zwillingRegler/verhalten/" + f, "utf8");
it("vide : un cadre à la hauteur donnée ; plein : la carte dedans", () => {
  expect(renderToStaticMarkup(<ZvhPlatz name="a" hoehe={616} />)).toBe('<div class="zvh-platz" data-anker="zwilling.platz" style="--zvh-platz:616px"></div>');
  expect(renderToStaticMarkup(<ZvhPlatz name="a" hoehe={616}><i /></ZvhPlatz>)).toContain("<i></i></div>");
});
it("la feuille n'agit que vide, dès 768, et rien n'attend une animation (« weniger Bewegung » la coupe)", () => {
  const css = lies("zvhPlatz.css").replace(/\/\*[\s\S]*?\*\//g, "");
  expect(css).toContain("(min-width: 768px)"); expect(css).toContain(":not([data-zu]):empty"); expect(css).not.toContain("animation");
});
it("Kosten & Erlöse et WhatsApp gardent la place pendant la lecture, pas quand elle a échoué", () => {
  expect(lies("FinanzenWirtschaft.jsx")).toContain('<ZvhPlatz name="finanzen"'); expect(lies("WaErinnerung.jsx")).toContain("daten === undefined && !q.isError ? <ZvhPlatz");
});
