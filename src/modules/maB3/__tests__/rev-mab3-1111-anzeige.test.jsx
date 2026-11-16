// rev-mab3 11.11 · Anzeige-Fehler (statischer Rendu, Verhalten) :
//  ① km der Anfrage : ein Fließkomma-Rest (0,1 + 0,2) stand als « ≈ 0,30000000000000004 km » auf der Karte → « ≈ 0,3 km ».
//  ② Tage in Tank / Konto / Material nach Baustelle : der Tag des Geräts statt des Berliner Tags (Gerät außerhalb von Berlin,
//     Anfrage um 00:30 Berlin → « 10.11. » statt « 11.11. »).
//  ③ « Mein Verlauf » : 7 KALENDERtage — in der Stunde nach der Zeitumstellung reichte 7 × 24 h einen Tag weiter zurück (8 Tage).
import { describe, it, expect, vi, afterEach } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import process from "node:process";

let KF = { laedt: false, anfragen: [], saldo: 0, bewegungen: [] };
vi.mock("../../kraftstoff/hooks.js", () => ({ useKraftstoff: () => KF, useFahrzeuge: () => ({ fahrzeuge: [], gelesen: true }) }));
vi.mock("../useKaNummern.js", async (orig) => ({ ...(await orig()), default: (a) => a }));
vi.mock("../../kraftstoff/components/KraftstoffAnfrage.jsx", () => ({ default: () => null }));
vi.mock("../../kraftstoff/components/VerbrauchMeineWoche.jsx", () => ({
  useMeineWoche: () => ({ weeksQ: { isLoading: false, isError: false, data: null }, laedt: false, fehler: false, w: null, z: null }),
}));
import TankMa from "../TankMa.jsx";
import TankBlattKonto from "../TankBlattKonto.jsx";
import TankBlattDetail from "../TankBlattDetail.jsx";
import MaterialBlattBs from "../MaterialBlattBs.jsx";
import { verlaufImFenster } from "../verlaufFenster.js";

const TZ = process.env.TZ;
afterEach(() => { process.env.TZ = TZ; });
const anfrage = (extra) => ({ id: "a1", status: "eingereicht", besonderheit: false, schichtInfo: { baustelle: "BS-1" }, createdAt: "2026-11-10T23:30:00Z", ...extra });

describe("rev-mab3 · Anzeige", () => {
  it("① km mit Fließkomma-Rest : eine Nachkommastelle, deutsches Komma", () => {
    KF = { laedt: false, anfragen: [anfrage({ kmBerechnet: 0.1 + 0.2, hinRueck: true }), anfrage({ id: "a2", kmBerechnet: 1234.56 })], saldo: 0, bewegungen: [] };
    const h = renderToStaticMarkup(<TankMa me={{ id: "ma1" }} name="T" />);
    expect(h).toContain("≈ 0,3 km ⇄");
    expect(h).not.toContain("30000000000000004");
    expect(h).toContain("≈ 1.234,6 km");
  });
  it("② Berliner Tag, auch wenn das Gerät in New York steht", () => {
    process.env.TZ = "America/New_York";
    KF = { laedt: false, anfragen: [anfrage({})], saldo: 0, bewegungen: [] };
    expect(renderToStaticMarkup(<TankMa me={{ id: "ma1" }} name="T" />)).toMatch(/Mi\.?, 11\.11\./);
    expect(renderToStaticMarkup(<TankBlattDetail anfrage={anfrage({})} />)).toMatch(/Mi\.?, 11\.11\./);
    expect(renderToStaticMarkup(<TankBlattKonto saldo={-1} bewegungen={[{ id: "b", betrag: -1, grund: "lohnabzug", createdAt: "2026-11-10T23:30:00Z" }]} />)).toContain("11.11.");
    expect(renderToStaticMarkup(<MaterialBlattBs mein={[{ artikelId: "x", baustelle: "BS-1", name: "Lampe", menge: 1, seit: "2026-11-10T23:30:00Z" }]} />)).toContain("seit 11.11.");
  });
  it("③ Verlauf-Fenster : Kalendertage über die Zeitumstellung (30.03.2026 00:30 Berlin)", () => {
    const jetzt = new Date("2026-03-29T22:30:00Z");   // Mo. 30.03. 00:30 CEST
    expect(verlaufImFenster("2026-03-22T22:30:00Z", jetzt)).toBe(false);   // So. 22.03. 23:30 CET : 8. Tag zurück
    expect(verlaufImFenster("2026-03-22T23:30:00Z", jetzt)).toBe(true);    // Mo. 23.03. 00:30 CET : heute − 7
    expect(verlaufImFenster("2026-10-31T23:30:00Z", new Date("2026-11-08T09:00:00Z"))).toBe(true);   // So. 01.11. = 08.11. − 7
    expect(verlaufImFenster("2026-10-31T22:59:00Z", new Date("2026-11-08T09:00:00Z"))).toBe(false);  // Sa. 31.10. 23:59
    expect(verlaufImFenster(null)).toBe(true);
  });
});
