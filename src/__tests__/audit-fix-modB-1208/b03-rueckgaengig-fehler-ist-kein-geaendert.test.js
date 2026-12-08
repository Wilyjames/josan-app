// ============================================================
//  AUDIT-FIX modB 08.12.2026 · B03 — RÜCKGÄNGIG : EINE ABGELEHNTE RÜCKNAHME
//  HIESS « INZWISCHEN GEÄNDERT ».
//  `angebotAnnehmen` : wirft die Tür der Rücknahme ohne Nachricht (ein Objekt,
//  ein leerer Fehler), war der Text GEAENDERT_TEXT — « Inzwischen geändert ».
//  Niemand hatte etwas geändert : die Tür hatte abgelehnt. Und eine rohe
//  technische Meldung (« Failed to fetch ») ging ungeschliffen in den Toast.
//  ROT auf c7856fce90.
// ============================================================
import { describe, it, expect } from "vitest";
import { angebotBauen, angebotAnnehmen, GEAENDERT_TEXT } from "../../modules/rueckgaengig/angebot.js";
import * as A from "../../modules/rueckgaengig/angebot.js";

const bau = (zurueck) => angebotBauen({ was: "x", text: "t", stand: "s", standJetzt: () => "s", zurueck, jetzt: 1000 });

describe("B03 · die Tür lehnt ab → kein « inzwischen geändert »", () => {
  it("Fehler ohne Nachricht → eigener Satz, nicht GEAENDERT_TEXT", async () => {
    const r = await angebotAnnehmen({ angebot: bau(async () => { throw {}; }), jetzt: 2000 });
    expect(r.status).toBe("fehler");
    expect(r.text).not.toBe(GEAENDERT_TEXT);
    expect(r.text).toBe(A.FEHLER_TEXT);
  });
  it("Netzfehler → deutscher Klartext", async () => {
    const r = await angebotAnnehmen({ angebot: bau(async () => { throw new TypeError("Failed to fetch"); }), jetzt: 2000 });
    expect(r.status).toBe("fehler");
    expect(r.text).not.toBe("Failed to fetch");
  });
  it("deutsche Meldung der Tür bleibt", async () => {
    const r = await angebotAnnehmen({ angebot: bau(async () => { throw new Error("Monat ist abgeschlossen."); }), jetzt: 2000 });
    expect(r.text).toContain("Monat ist abgeschlossen");
  });
});
