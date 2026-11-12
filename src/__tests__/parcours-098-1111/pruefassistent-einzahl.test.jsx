// ROUGE VOULU : la pastille du Prüfassistent dit « ⚠ 1 schwere Punkte offen » — allemand faux au
// singulier (« 1 schwerer Punkt offen ») — à verdir par la correction dans
// src/modules/lohn/components/PruefassistentPanel.jsx l.124 (accord selon blocker.gesamt).
//
// Parcours 098 (Administrator · Lohn & Gehalt › Lohn-Monat), au navigateur : le monde de banc porte
// une seule faute lourde en novembre 2026 → en-tête « PRÜFASSISTENT · 2026-11  ⚠ 1 schwere Punkte offen ».
import { describe, it, expect } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import PruefassistentPanel from "../../modules/lohn/components/PruefassistentPanel.jsx";

const rendre = (n) => renderToStaticMarkup(
  <PruefassistentPanel monat="2026-11" sd={{ mitarbeiter: [] }}
    res={{ rows: Array.from({ length: n }, (_, i) => ({ name: `Erfundene Person ${i + 1}`, ohneSatz: 1, brutto: 0, einsaetze: [] })), summe: { brutto: 0 } }} />);
const chip = (html) => (/⚠ (\d+) ([^<]*)</.exec(html) || [])[0] || "";

describe("parcours 098 · Prüfassistent — l'en-tête s'accorde au nombre", () => {
  it("un seul point lourd : « 1 schwerer Punkt offen »", () => {
    const c = chip(rendre(1));
    expect(c).toContain("⚠ 1 ");
    expect(c).toContain("1 schwerer Punkt offen");
  });
  it("deux points lourds : « 2 schwere Punkte offen » (inchangé)", () => {
    expect(chip(rendre(2))).toContain("2 schwere Punkte offen");
  });
});
