// ============================================================
//  COCKPIT-TEST K10.14s — „Korrektur anfordern“: der Grund wird genannt,
//  aus der Gründe-Liste der Maison (ABLEHNUNG_GRUENDE) oder als Notiz.
//  Auftrag #20 6524717732. Am Schirm (Staging, LN-Postfach) schickte der Knopf
//  sofort einen erfundenen Grund. Der Ablauf ist von K3-LN-FILTER (13-M1,
//  `fix/k3-ln-mittel`): dieser Delta hängt nur die Liste in LnPruefDialog ein.
// ============================================================
import { describe, it, expect } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import LnPruefDialog from "../../modules/ln/components/LnPruefDialog.jsx";
import { korrekturGrundText } from "../../modules/ln/korrekturGrund.js";
import { ABLEHNUNG_GRUENDE } from "../../modules/ln/management.js";

const dialog = (wert) => renderToStaticMarkup(createElement(LnPruefDialog, {
  wert: { art: "korrektur", ...wert }, setWert: () => {}, laeuft: false, onAnnehmen: () => {}, onKorrektur: () => {} }));
const SENDEN_GESPERRT = /<button[^>]*disabled=""[^>]*data-anker="ln-postfach\.korrektur-senden"|<button[^>]*data-anker="ln-postfach\.korrektur-senden"[^>]*disabled=""/;

describe("K10.14s · die Gründe-Liste der Maison im Korrektur-Dialog", () => {
  it("der Dialog bietet die Liste an (eine Quelle: ABLEHNUNG_GRUENDE)", () => {
    const html = dialog({ grund: "" });
    expect(html).toContain('data-anker="ln-postfach.korrektur-grund"');
    expect(ABLEHNUNG_GRUENDE.length).toBeGreaterThan(3);
  });
  it("ein gewählter Grund genügt; „Sonstiges“ nur mit Notiz; leer bleibt gesperrt", () => {
    expect(dialog({ grund: "", grundId: "unterschrift_fehlt" })).not.toMatch(SENDEN_GESPERRT);
    expect(dialog({ grund: "", grundId: "sonstiges" })).toMatch(SENDEN_GESPERRT);
    expect(dialog({ grund: "", grundId: "" })).toMatch(SENDEN_GESPERRT);
    expect(dialog({ grund: "TEST-COCKPIT Seite 2 fehlt" })).not.toMatch(SENDEN_GESPERRT);
  });
  it("der gesendete Text trägt Grund und Notiz", () => {
    expect(korrekturGrundText("falsches_datum", "TEST-COCKPIT 28. statt 29.")).toBe("Falsches Datum — TEST-COCKPIT 28. statt 29.");
    expect(korrekturGrundText("unterschrift_fehlt", "")).toBe("Unterschrift fehlt");
    expect(korrekturGrundText("sonstiges", " ")).toBeNull();
    expect(korrekturGrundText("erfunden", "x")).toBeNull();
  });
});
