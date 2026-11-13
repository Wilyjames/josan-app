// AUDIT calcul · TÉMOINS (verts) : ce que le moteur fait AUJOURD'HUI, à faire trancher.
//  T1 — Feiertag tombant un dimanche : SZ 50 % ET FZ 100 % se CUMULENT (150 %). Steuerlich ist
//       bei Sonntag = Feiertag nur der Feiertagszuschlag steuerfrei (R 3b LStR) ; aucune décision écrite.
//  T2 — ÜZ « über 8 h » jugé PAR EINSATZ (QCM B1.1 a « par mission ») alors que KONFORMITAET.md écrit
//       « ÜZ 25 % über 8 h netto je Tag » : 2 Einsätze de 6 h le même jour = 12 h, 0 h ÜZ.
//       07.11.2026 · m6 TRANCHÉ (coord/lohn-mineurs) : PAR JOUR (KONFORMITAET 04.11, la plus récente) → 4 h d'ÜZ = 20 €.
//  T3 — changement d'heure : 24.10.2026 22–06 = 9 h vécues (510 min nettes), 28.03.2026 = 7 h (390).
import { describe, it, expect } from "vitest";
import { lohnVoll, netMinutes } from "../../../../lib/lohn.js";
import { berechneLohnMonat } from "../../logic.js";
import { sdMit, schicht } from "./_audit-welt.js";

describe("témoins calcul", () => {
  it("T1 · So 03.10.2027 08–16 : SZ 75 € + FZ 150 € (cumul)", () => {
    const d = new Date(2027, 9, 3);
    const zu = lohnVoll(sdMit(), schicht(d, "08:00", "16:00"), d).zu.list.map((z) => [z.name, z.eur]);
    expect(zu).toEqual([["Sonntagszuschlag", 75], ["Feiertagszuschlag", 150]]);
  });
  it("T2 · Di 06.10.2026 06–12 + 13–19 : 720 min, 4 h d'ÜZ (m6 : par jour)", () => {
    const d = new Date(2026, 9, 6);
    const r = berechneLohnMonat({ einsaetze: [schicht(d, "06:00", "12:00"), schicht(d, "13:00", "19:00")], sd: sdMit(), konfig: { nurBestaetigt: false }, monat: "2026-10" }).rows[0];
    expect(r.netMin).toBe(720);
    expect(r.zuschlaege).toEqual({ "Überstundenzuschlag": expect.objectContaining({ h: 4, eur: 20 }) });
  });
  it("T3 · nuits du changement d'heure (TZ Europe/Berlin seulement)", () => {
    if (Intl.DateTimeFormat().resolvedOptions().timeZone !== "Europe/Berlin") return;
    expect(netMinutes("22:00", "06:00", new Date(2026, 9, 24))).toBe(510);
    expect(netMinutes("22:00", "06:00", new Date(2026, 2, 28))).toBe(390);
  });
});
