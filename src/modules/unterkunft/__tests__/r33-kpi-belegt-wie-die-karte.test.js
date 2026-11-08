// ============================================================
//  R33 · UNTERKUNFT — DER KPI « KAPAZITÄT GESAMT » ZÄHLTE NUR DIE ZUORDNUNGEN.
//
//  Rolle Unterkunft (und jede Rolle mit der Ansicht), Übersicht : « 0/5 »,
//  die Hauskarte daneben « 1/3 belegt · 2 geplant » — gemessen im Browser
//  auf der Demo (Pension Bahnblick). Die Karte nimmt das Maximum aus
//  Zuordnung und Belegungen des Tages, der KPI nur die Zuordnung.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { kapazitaetGesamt, belegungsAnzeige, belegungAm, belegungSagen, kapazitaetsBilanz, auslastungsScore } from "../logic.js";

const TAG = "2026-10-27";
const bahnblick = { id: "u1", name: "Pension Bahnblick", plaetze: 3, status: "Aktiv",
  belegungen: [{ id: "b1", name: "Marlène", von: "2026-10-20", bis: "" }] };
const rhein = { id: "u2", name: "Rheinhafen", plaetze: 2, status: "Aktiv", belegungen: [] };
const zu = [{ id: "z1", unterkunftId: "u1", baustelle: "BS", von: "2026-10-01", bis: "2026-11-30", geplant: 2, tatsaechlich: 0 }];

describe("R33 — der KPI sagt « belegt » wie die Hauskarte", () => {
  it("die Summe der Karten ist der KPI", () => {
    const karten = [bahnblick, rhein].map((u) => belegungsAnzeige(u, zu, TAG, belegungAm(u, TAG).length));
    expect(karten.map((k) => k.belegt)).toEqual([1, 0]);
    const kpi = belegungSagen(kapazitaetGesamt([bahnblick, rhein], zu, TAG));
    expect(kpi.belegt).toBe(karten.reduce((s, k) => s + k.belegt, 0));
    expect(kpi.kapazitaet).toBe(5);
    expect(kpi.frei).toBe(karten.reduce((s, k) => s + k.frei, 0));
  });

  it("wer heute im Haus schläft, zählt auch neben einer Zuordnung (kein « KRITISCH LEER »)", () => {
    expect(kapazitaetsBilanz(bahnblick, zu, TAG).tatsaechlich).toBe(1);
    expect(kapazitaetsBilanz(bahnblick, zu, TAG).frei).toBe(1);
    expect(auslastungsScore(bahnblick, zu, TAG).stufe).not.toBe("kritisch_leer");
    expect(auslastungsScore(rhein, zu, TAG).stufe).toBe("kritisch_leer");
  });

  it("die Übersicht rechnet mit derselben Funktion", () => {
    const src = readFileSync(new URL("../components/UnterkunftUebersicht.jsx", import.meta.url), "utf8");
    expect(src).toContain("kapazitaetGesamt(unterkuenfte, zuordnungen, tag)");
  });
});
