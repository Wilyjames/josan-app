// ============================================================
//  K3-COCKPIT-29 · K29.29 (ROT, am Schirm auf Staging 30.10.2026 14:36Z und 14:50Z) —
//  Übergabe Plan → Mitarbeiter bricht : liest der Kaltstart `app:stammdaten` nicht (Staging :
//  57014 « canceling statement due to statement timeout » auf app_state_eigen_lesen),
//  gibt `sGet` den Rückfall `null` (src/lib/storage.js:469–484), `stammdatenLesen` reicht ihn
//  weiter (src/lib/lohnsaetze.js:221), `normSd(null)` macht daraus eine LEERE Mitarbeiterliste
//  (src/legacy/App.jsx:1527), und `maStartZiel` urteilt « keine_akte » (src/lib/profil-laden.js:188–191) :
//  der Mitarbeiter liest « Kein Mitarbeiter-Datensatz … wende dich an die Disposition »
//  (App.jsx:3129), obwohl sein Satz in `app:stammdaten` steht. Ein Lesefehler ist keine Antwort.
//  Erwartet : nicht gelesen ⇒ « warten » (bzw. erneut lesen), nie « keine_akte ».
// ============================================================
import { describe, it, expect } from "vitest";
import { maStartZiel } from "../../lib/profil-laden.js";
import { normSd } from "../../lib/lohn.js";

describe("K29.29 · MA-Start bei Lesefehler der Stammdaten", () => {
  it("ein nicht gelesener Stammdaten-Block führt nicht zu « Kein Mitarbeiter-Datensatz »", () => {
    const nichtGelesen = null;   // was sGet beim Kaltstart ohne Zwischenstand nach einem Fehler zurückgibt
    const sd = normSd(nichtGelesen);
    const z = maStartZiel({ role: "mitarbeiter", mitarbeiterId: "TEST-COCKPIT-ma", email: "p-rolle-mitarbeiter@josan-test.invalid", mitarbeiter: sd.mitarbeiter });
    expect(z.ziel).not.toBe("keine_akte");
  });
});
