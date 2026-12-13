// ============================================================
//  Z1 · REVUE D'INTÉGRATION AVANT LA POSE (13.12.2026) — DÉFAUT N° 5 (clé zwilling:digzw_premium_1213).
//   Digitaler Zwilling › Kalender (et Übersicht), personne avec Tagesbericht dans la période : le total existe mais ne
//   compte rien (0 Soll-Tag, 0 jour saisi) — l'écran disait « 0 Tage erfasst · Lückenlos · offene Tage 0 · Stunden 0 h »
//   (et l'Übersicht « Alles erfasst · offene Tage 0 »). Rien n'est mesuré : « Noch nichts gemessen », valeurs null.
//   Témoins : un total qui compte (Soll > 0) garde ses chiffres, y compris un vrai 0 (« 0 offene Tage » quand tout est là).
// ============================================================
import { describe, it, expect } from "vitest";
import { kalenderLage, uebersichtLage, gesamtGemessen } from "../digzwLage.js";

const LEER = { erfasst: 0, soll: 0, offen: 0, wochenende: 0, stunden: 0, tageMitZeit: 0, ohneZeit: 0 };
const VOLL = { erfasst: 20, soll: 20, offen: 0, stunden: 160, ohneZeit: 0, quote: 1 };
const wert = (lage, key) => lage.zahlen.find((z) => z.key === key).wert;

describe("⑤ un total qui ne compte rien n'est pas « lückenlos »", () => {
  it("Kalender : Noch nichts gemessen, aucune valeur inventée", () => {
    const l = kalenderLage({ gesamt: LEER, personen: 0, periode: "Dez 2026" });
    expect(l.status.text).toBe("Noch nichts gemessen");
    expect(l.titel).toBe("Noch keine Berichte im Zeitraum");
    for (const k of ["erfasst", "offen", "ohneZeit", "stunden"]) expect(wert(l, k), k).toBeNull();
  });
  it("Übersicht : ni « Alles erfasst », ni « offene Tage 0 »", () => {
    const l = uebersichtLage({ heute: [], gesehen: new Set(), gesamt: LEER, periode: "Dez 2026", ungedeckt: null, fristen: null });
    expect(l.status.text).toBe("Noch nichts gemessen");
    expect(wert(l, "offen")).toBeNull();
  });
  it("témoin : un total qui compte garde ses chiffres — un vrai 0 reste 0", () => {
    const k = kalenderLage({ gesamt: VOLL, personen: 3, periode: "Dez 2026" });
    expect(k.status.text).toBe("Lückenlos");
    expect(wert(k, "offen")).toBe("0");
    expect(wert(k, "stunden")).toBe("160 h");
    const u = uebersichtLage({ heute: [], gesehen: new Set(), gesamt: VOLL, periode: "Dez 2026", ungedeckt: null, fristen: null });
    expect(u.status.text).toBe("Alles erfasst");
    expect(wert(u, "offen")).toBe("0");
  });
  it("témoin : des jours saisis sans Soll comptent (erfasst > 0)", () => {
    expect(gesamtGemessen({ ...LEER, erfasst: 2 })).not.toBeNull();
    expect(gesamtGemessen(null)).toBeNull();
  });
});
