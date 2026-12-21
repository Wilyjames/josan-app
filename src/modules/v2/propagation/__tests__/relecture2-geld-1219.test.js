// V2 · C2-RELECTURE (F29, lot 2, 19.12.2026) — geldAuftrag.js `minuten` (clé concept:v2_events_factures_1219) :
// un horodatage SANS fuseau (« 2026-12-18 10:00:00 ») était lu par Date.parse dans le fuseau du processus → résultat
// différent en UTC et à Berlin. Règle du kern : une heure sans fuseau est une heure de Berlin. Avec fuseau : inchangé.
// À lancer en UTC ET Europe/Berlin (même résultat attendu).
import { describe, it, expect } from "vitest";
import { minuten } from "../geldAuftrag.js";
import { berlinMinuten } from "../../kern/zeit.js";

describe("concept 12.1 · relecture 2 — Zeitstempel ohne Zone = Berlin, unabhängig vom Prozess", () => {
  it("ohne Zone (Leerzeichen oder T, mit/ohne Sekunden)", () => {
    expect(minuten("2026-12-18 10:00:00")).toBe(berlinMinuten("2026-12-18", "10:00"));
    expect(minuten("2026-12-18T10:00")).toBe(berlinMinuten("2026-12-18", "10:00"));
    expect(minuten("2026-07-01T23:30:15.5")).toBe(berlinMinuten("2026-07-01", "23:30"));
  });
  it("mit Zone : unverändert", () => {
    expect(minuten("2026-12-18T09:00:00+00:00")).toBe(berlinMinuten("2026-12-18", "10:00"));
    expect(minuten("2026-12-18T09:00:00Z")).toBe(berlinMinuten("2026-12-18", "10:00"));
    expect(minuten("2026-12-18")).toBe(Math.floor(Date.UTC(2026, 11, 18) / 60000));
    expect(minuten(null)).toBeNull();
    expect(minuten("kaputt")).toBeNull();
  });
});
