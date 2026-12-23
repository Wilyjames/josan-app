// MA-TELEFON 23.12.2026 — ① Das bestätigte PSA-Kästchen war ein grünes Feld OHNE Haken : das <i> von .mx-chk war leer, die Feuille blendet
// nur ein svg ein. ② Urlaub und Krankmeldung : der Tag stand doppelt (« Mo., 11.01.2027 » und darunter « Mo »).
import { describe, it, expect } from "vitest";
import fs from "node:fs";

describe("MA-Telefon — PSA-Haken und Wochentag", () => {
  it("jedes Kästchen .mx-chk mit aria-pressed trägt ein Zeichen", () => {
    for (const d of ["src/modules/maDesign2/plan/Plan.jsx", "src/modules/maTeamB1/TeamFuerDich.jsx"]) {
      const t = fs.readFileSync(d, "utf8"), n = t.split('className="mx-chk').length - 1;
      expect(n, d).toBeGreaterThan(0);
      for (const stueck of t.split('className="mx-chk').slice(1)) expect(stueck.slice(0, 700).match(/<i ?\/>|<i><\/i>|<i>/)[0], d).toBe("<i>");
    }
  });
  it("der Wochentag unter dem Datum erscheint nicht, wenn das Datumsfeld ihn schon sagt", () => {
    expect(fs.readFileSync("src/styles/maPremium.js", "utf8")).toContain(".maapp .modal .datum-feld:not(.leer)+.antrag-wt{display:none}");
  });
});
