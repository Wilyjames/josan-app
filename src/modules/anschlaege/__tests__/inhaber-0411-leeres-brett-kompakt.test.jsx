// ============================================================
//  Inhaber 04.11 (Profil LN, Mitteilungen) — « ce n'est pas beau du tout
//  cette fenêtre ». Ein LEERES Schwarzes Brett nahm eine ganze Karte ein.
//  Leer ist es jetzt EINE Zeile ; der Knopf « Aushang erstellen » nur, wer
//  veröffentlichen darf (darfVerwalten — die Matrix, unverändert). Das
//  Formular bleibt im DOM, eingeklappt in <details>.
// ============================================================
import { describe, it, expect, vi } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import SchwarzesBrett from "../components/SchwarzesBrett.jsx";

vi.mock("../hooks.js", () => ({
  useAnschlaege: () => ({
    laedt: false, liste: [], lesungen: {}, ungelesen: 0, leserId: "x",
    hatGelesen: () => false, bilanz: () => ({ gelesen: 0, gesamt: 0, dispo: 0, alle: 0 }),
    offeneLeser: () => [],
    erstellen: async () => {}, loeschen: async () => {}, alsGelesen: async () => {},
    aendern: async () => {}, lesungZuruecknehmen: async () => {}, erinnern: async () => {},
  }),
}));

describe("Schwarzes Brett · leer = eine Zeile", () => {
  it("ohne Recht : eine Zeile, kein Knopf, kein Formular, keine Karte", () => {
    const html = renderToStaticMarkup(<SchwarzesBrett leser={{ id: "x" }} darfVerwalten={false} />);
    expect(html).toContain("an-kompakt");
    expect(html).toContain("Noch keine Anschläge.");
    expect(html).not.toContain("Aushang erstellen");
    expect(html).not.toContain("Titel des Anschlags");
    expect(html).not.toContain("sec-sub");
    expect(html).not.toContain("<details");
  });
  it("mit Recht : eine Zeile + « Aushang erstellen », das Formular eingeklappt", () => {
    const html = renderToStaticMarkup(<SchwarzesBrett leser={{ id: "x" }} darfVerwalten />);
    expect(html).toContain("Aushang erstellen");
    expect(html).toMatch(/<details class="an-kompakt-d">/);
    expect(html).not.toMatch(/<details[^>]*\bopen\b/);
    expect(html).toContain("Titel des Anschlags");
    expect(html).toContain("pm-aushang-veroeffentlichen");
  });
});
