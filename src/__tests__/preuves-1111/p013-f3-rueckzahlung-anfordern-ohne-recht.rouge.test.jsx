// ROUGE VOULU : le Teamleiter voit « ↩ Rückzahlung anfordern » actif (Belege & Geld › Rückzahlungen) ;
// au clic : « Keine Berechtigung … » — à verdir par la correction dans
// src/modules/kraftstoff/components/LeitstandRueckzahlungen.jsx:163-165 (bouton data-anker="kraftstoff-rueckzahlung-anfordern").
//
// Joué (parcours 013, 11.11.2026) : « ERKANNTE FÄLLE — GELD MUSS ZURÜCK (1) » → « Rückzahlung anfordern » :
// toast « Keine Berechtigung: Rolle „Teamleiter“ darf im Bereich „Kraftstoff“ nicht schreiben ».
// Le composant calcule déjà `darfRevidieren` (ligne 120) mais ne l'applique pas à ce bouton.
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import LeitstandRueckzahlungen from "../../modules/kraftstoff/components/LeitstandRueckzahlungen.jsx";
import { rueckzahlungsFaelle } from "../../modules/kraftstoff/logic.js";
import { freigegebenOhneBeleg, ltVon } from "./p013-welt.js";

// Un cas « Geld muss zurück » : la Schicht payée a été stornée au plan (inventé).
const a = freigegebenOhneBeleg();
const weeks = [{ tag: "09.11-15.11.26", monday: "2026-11-08T23:00:00.000Z",
  blocks: [{ titles: ["", "Bank Baustelle", "", "", "", "", ""], days: [{}, { status: "Storniert", uhrzeit: "07:00-15:00" }, {}, {}, {}, {}, {}],
    pers: [{ perDay: [{}, { gemeldet: "Bank Person 001" }, {}, {}, {}, {}, {}] }] }] }];
const durchfuehrungNicht = null;
const props = (drole) => ({ lt: ltVon([a]), weeks, toast: () => {}, drole, durchfuehrungNicht, wer: "Bank" });
const html = (drole) => renderToStaticMarkup(<LeitstandRueckzahlungen {...props(drole)} />);

describe("parcours 013 · F3 — « Rückzahlung anfordern » n'est offert qu'à qui peut écrire Kraftstoff", () => {
  it("préalable : le monde porte bien un cas à rembourser", () => {
    const f = rueckzahlungsFaelle({ anfragen: [a], weeks, rueckzahlungen: [], durchfuehrungNicht });
    expect(f.length).toBeGreaterThan(0);
  });
  it("Kraftstoff-Manager : le bouton est là", () => {
    expect(html("kraftstoff")).toContain('data-anker="kraftstoff-rueckzahlung-anfordern"');
  });
  it("Teamleiter : pas de bouton (le cas reste LISIBLE)", () => {
    const h = html("teamleiter");
    expect(h).toContain("GELD MUSS ZURÜCK");
    expect(h).not.toContain('data-anker="kraftstoff-rueckzahlung-anfordern"');
  });
});
