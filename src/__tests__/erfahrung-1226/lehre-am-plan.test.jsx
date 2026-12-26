// ERFAHRUNG 26.12.2026 — am Wochenplan : « Stimmt nicht mehr » nur für den, der die Lehre schließen darf ; nicht gelesen steht da. (Schließen und « Rückgängig » : im Browser gespielt.) DONNÉES INVENTÉES.
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, expect, it, vi } from "vitest";
import { LEHREN, WOCHE } from "./welt.js";
const m = vi.hoisted(() => ({ darf: () => true }));
vi.mock("../../lib/erfahrung/lehrenEigen1224.js", async (o) => ({ ...(await o()), darfLehre: (l) => m.darf(l) }));
import { queryClient } from "../../data/queryClient.js";
import { LehrenDerWoche } from "../../modules/planenSmart/planung/LehrenDerWoche.jsx";
const html = (daten) => { queryClient.clear(); queryClient.setQueryData(["lehren", "lage"], daten); return renderToStaticMarkup(createElement(LehrenDerWoche, { week: WOCHE })); };
const knoepfe = (h) => (h.match(/planung\.lehre-schliessen/g) || []).length;
beforeEach(() => { m.darf = () => true; });
it("eine Zeile und ein Knopf je Lehre, die doppelt gehaltene einmal", () => { const h = html(LEHREN); expect(knoepfe(h)).toBe(4); expect(h.match(/Unterschrift gleich vor Ort holen\.<\/p>/g)).toHaveLength(1); });
it("nur wer darf ; bei einer doppelt gehaltenen Lehre muss er beide dürfen", () => {
  m.darf = () => false; const h = html(LEHREN); expect(knoepfe(h)).toBe(0); expect(h).toContain("Immer fünf Leute einplanen.");
  m.darf = (l) => l.id !== "dopp"; expect(html(LEHREN)).not.toContain("Stimmt nicht mehr: Unterschrift");
});
it("nicht gelesen steht da ; gelesen und leer : nichts", () => { expect(html(null)).toContain("nicht gelesen"); expect(html([])).toBe(""); });
