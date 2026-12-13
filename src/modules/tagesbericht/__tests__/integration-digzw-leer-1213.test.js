// ============================================================
//  Z1 · REVUE D'INTÉGRATION AVANT LA POSE (13.12.2026) — DÉFAUT N° 5 (clé zwilling:digzw_premium_1213).
//   Digitaler Zwilling › Kalender (et Übersicht), personne avec Tagesbericht dans la période : le total existe mais ne
//   compte rien (0 Soll-Tag, 0 jour saisi) — l'écran disait « 0 Tage erfasst · Lückenlos · offene Tage 0 · Stunden 0 h »
//   (et l'Übersicht « Alles erfasst · offene Tage 0 »). Rien n'est mesuré : « Noch nichts gemessen », valeurs null.
//   Témoins : un total qui compte (Soll > 0) garde ses chiffres, y compris un vrai 0 (« 0 offene Tage » quand tout est là).
//   N° 5b — Offene Berichte, personne zugeordnet : « Alle sind auf dem Laufenden · Keine Lücke · 0 · 0 · 0 · 0 » → « Im
//   Zeitraum ist niemand zugeordnet », nicht gemessen. N° 5c — Berichte : « Personen 15 » (tous les comptes connus) à côté de
//   « Keine Personen mit Tagesbericht in diesem Zeitraum » → les personnes AVEC Tagesbericht dans la période (comme le Kalender).
//   N° 5d — Vertretung, 0 Funktion au plan : « Jede Funktion ist gedeckt · Gedeckt · 0 · 0 · 0 » → « Keine Funktion im Plan ».
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { kalenderLage, uebersichtLage, gesamtGemessen, standLage, vertretungLage } from "../digzwLage.js";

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

describe("⑤b Offene Berichte : personne zugeordnet", () => {
  it("nicht gemessen, pas « Alle sind auf dem Laufenden »", () => {
    const l = standLage({ verzug: [], aktuell: [], zeitraum: "07.12.–13.12." });
    expect(l.titel).toBe("Im Zeitraum ist niemand zugeordnet");
    expect(l.status.text).toBe("Noch nichts gemessen");
    expect(l.zahlen.every((z) => z.wert === null)).toBe(true);
  });
  it("témoin : des personnes à jour — « Alle sind auf dem Laufenden », 0 offene Tage", () => {
    const l = standLage({ verzug: [], aktuell: [{ name: "A" }, { name: "B" }], zeitraum: "x" });
    expect(l.titel).toBe("Alle sind auf dem Laufenden");
    expect(l.zahlen.find((z) => z.key === "tage").wert).toBe("0");
    expect(l.zahlen.find((z) => z.key === "aktuell").wert).toBe("2");
  });
  it("témoin : en chargement, rien n'est dit", () => {
    expect(standLage({ laedt: true, verzug: [], aktuell: [] }).status.text).toBe("Noch nichts gemessen");
  });
});

describe("⑤c Berichte : « Personen » = les personnes avec Tagesbericht dans la période", () => {
  it("l'onglet passe personen.length (comme le Kalender), jamais le nombre de comptes connus", () => {
    const src = fs.readFileSync(path.resolve(process.cwd(), "src/modules/tagesbericht/components/TagesberichteTeam.jsx"), "utf8");
    const z = src.split("\n").find((l) => l.includes("berichteLage({"));
    expect(z).toContain("personen: personen.length");
    expect(z).not.toContain("Object.keys(namen)");
    expect(src).toMatch(/kalenderLage\(\{ gesamt, personen: personen\.length/);
  });
});

describe("⑤d Vertretung : aucune Funktion au plan", () => {
  it("nicht gemessen, pas « Jede Funktion ist gedeckt »", () => {
    const l = vertretungLage({ daten: { funktionen: [], tage: [], hinweise: [] }, heute: "2026-12-13", zeitraum: "x" });
    expect(l.titel).toBe("Keine Funktion im Plan");
    expect(l.status.text).toBe("Noch nichts gemessen");
    expect(l.zahlen.every((z) => z.wert === null)).toBe(true);
  });
  it("témoin : une Funktion couverte — « Jede Funktion ist gedeckt », ungedeckt 0", () => {
    const l = vertretungLage({ daten: { funktionen: [{ id: 1, zellen: {} }], tage: ["2026-12-14"], hinweise: [] }, heute: "2026-12-13", zeitraum: "x" });
    expect(l.titel).toBe("Jede Funktion ist gedeckt");
    expect(l.zahlen.find((z) => z.key === "ungedeckt").wert).toBe("0");
  });
});
