// MA-2 · 23.12.2026 — « Fall öffnen » eines Themas zeigte nur den letzten von drei Fällen : die Liste klappt jetzt auf. Welt erfunden.
import { it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { ZnGruppe } from "../../modules/zwillingNeu/kern/Karten.jsx";
it("Thema : mehrere Fälle ohne eigenen Bildschirm klappen auf ; einer, oder ein eigener Bildschirm : wie bisher", () => {
  const g = { regel: "x", thema: "Fehler", einheit: "offene Punkte", anzahl: 2, geste: "Fall öffnen", ids: ["a", "b"], ziel: { view: "lage" } }, eintraege = [{ id: "a", ids: ["a"] }, { id: "b", ids: ["b"] }, { id: "c", ids: ["c"] }];
  const h = (p) => renderToStaticMarkup(createElement(ZnGruppe, { oeffnen: () => {}, eintraege, gruppe: g, ...p }));
  expect(h({})).toMatch(/aria-expanded="false"[^>]*>Alle zeigen/); expect(h({ gruppe: { ...g, ids: ["a"] } })).toContain("Fall öffnen"); expect(h({ gruppe: { ...g, ziel: { view: "ln" } } })).toContain("Fall öffnen"); expect(h({ eintraege: undefined })).toContain("Fall öffnen");
});
