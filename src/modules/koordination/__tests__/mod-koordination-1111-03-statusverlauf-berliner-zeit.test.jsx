// MOD-KOORDINATION 11.11.2026 · 03 — « Alle Aufgaben »: der letzte Schritt des
// Statusverlaufs (🕓) zeigte den rohen UTC-Stempel « 2026-10-12 22:30 » — eine
// bis zwei Stunden falsch, um Mitternacht der falsche Tag, und kein deutsches
// Datum. Derselbe Fehler wie BUGS-947 S139-5 im BerichtLeser, im Zwilling
// stehen geblieben.
import { createElement } from "react";
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { AufgabeZeile } from "../components/TeamleiterBereich.jsx";

const zeile = (ts) => renderToStaticMarkup(createElement(AufgabeZeile, {
  t: { id: "t-erfunden", titel: "Aufgabe (erfunden)", status: "erledigt", quelle: "zugewiesen",
    besitzerRolle: "lohn", prioritaet: "info",
    statusVerlauf: [{ von: "in_arbeit", nach: "erledigt", wer: "A. Erfunden", ts }] },
  ko: {}, toast: () => {}, akteur: "teamleiter" }));

describe("mod-koordination 03 — der Statusverlauf spricht Berliner Zeit", () => {
  it("22:30 UTC am 12.10. steht als 13.10.2026, 00:30", () => {
    const html = zeile("2026-10-12T22:30:00.000Z");
    expect(html).toContain("13.10.2026, 00:30");
    expect(html).not.toContain("2026-10-12 22:30");
  });
  it("Winterzeit: 08:15 UTC ist 09:15 in Berlin", () => {
    expect(zeile("2026-11-10T08:15:00.000Z")).toContain("10.11.2026, 09:15");
  });
});
