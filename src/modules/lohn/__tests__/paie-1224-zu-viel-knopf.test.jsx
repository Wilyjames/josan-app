// 24.12.2026 · « Zu viel abgezogen: zurückzahlen » am Schirm (statisch gerendert) : AUS nichts ; AN Zeile und Knopf, Knopf nur mit Recht.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "../../../data/queryClient.js";
import { weltNeu } from "../../kraftstoff/__tests__/paie-1224-helfer.js";
import Teil from "../components/ZuVielAbgezogenTeil.jsx";

const bild = (schalter, liste, darf = true) => {
  weltNeu(schalter); queryClient.setQueryData(["kraftstoff", "zu_viel_abgezogen"], liste);
  return renderToStaticMarkup(<QueryClientProvider client={queryClient}><Teil drole="lohn" darf={darf} /></QueryClientProvider>);
};
const AN = { "lohn:abzug_erstattung_1224": "an" }, EINE = [{ maId: "ma-x", maName: "Test Person", betrag: 75.69 }];

describe("Zu viel abgezogen", () => {
  it("AUS : nichts, auch mit Daten", () => expect(bild({}, EINE)).toBe(""));
  it("AN : Name, Betrag, Knopf ; ohne Fall nichts", () => {
    expect(bild(AN, EINE)).toMatch(/Test Person.*75,69 €.*<button.*Zu viel abgezogen: zurückzahlen/);
    expect(bild(AN, [])).toBe("");
  });
  it("ohne Recht : lesen, kein Knopf", () => { const h = bild(AN, EINE, false); expect(h).toMatch(/75,69 €/); expect(h).not.toMatch(/<button/); });
});
