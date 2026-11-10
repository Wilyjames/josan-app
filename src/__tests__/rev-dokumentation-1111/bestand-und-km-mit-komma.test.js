// rev-dokumentation 6 (11.11.2026) — mod-dokumentation 13 a mis la virgule
// allemande dans les sommes du Bestandsbuch, mais pas dans les autres lignes
// du même livre : « Im Lager 97.5 → 95 m », « Draußen 2.5 m », la table des
// Bewegungen « 2.5 m », « Mindestbestand 97.5 m ». La Fahrzeugakte écrivait
// « 400.4000000000233 km » (différence de deux km-Stände à virgule).
import { describe, it, expect } from "vitest";
import { bestandsbuch } from "../../modules/dokumentation/buecher/material.js";
import { fahrzeugakte } from "../../modules/dokumentation/buecher/fuhrpark.js";

const SEP = { art: "monat", von: "2026-09-01", bis: "2026-09-30" };
const JETZT = new Date(2026, 8, 30, 12);

describe("Bestandsbuch — toutes les quantités à virgule", () => {
  it("résumé, table des mouvements et sous-titre : aucune quantité avec un point", () => {
    const { buch } = bestandsbuch({ verlauf: [], weeks: [], material: {
      inventar: [{ id: "i1", name: "Absperrband", einheit: "m", bestand: 100, mindest: 97.5 }],
      bewegungen: [{ id: "m1", ts: "2026-09-10T08:00:00", typ: "ausgabe", artikelId: "i1", menge: 2.5, empfaenger: "Mia Muster", baustelle: "Musterbahnhof" }],
    } }, { spanne: SEP, jetzt: JETZT });
    const o = buch.objekte.find((x) => x.titel === "Absperrband");
    const alles = JSON.stringify(o) + JSON.stringify(buch.auffaelligkeiten) + JSON.stringify(buch.offen);
    expect(alles).toContain("2,5 m");
    expect(alles).toContain("97,5 m");
    expect(alles).not.toMatch(/\d\.\d+ (m|von)\b/);
  });
});

describe("Fahrzeugakte — les kilomètres au centième, à virgule", () => {
  it("km-Stände 120000,3 et 120400,7 → « 400,4 km », pas « 400.4000000000233 km »", () => {
    const fz = { id: "f1", kennzeichen: "KL-XX 1", typ: "Transporter", status: "aktiv" };
    const pr = [{ id: "p1", fahrzeugId: "f1", ts: "2026-09-02T07:00:00", art: "uebergabe", km: 120000.3 },
      { id: "p2", fahrzeugId: "f1", ts: "2026-09-20T07:00:00", art: "rueckgabe", km: 120400.7 }];
    const welt = { verlauf: [], weeks: [], fuhrpark: { fahrzeuge: [fz], protokolle: pr, ereignisse: [], zuordnungen: [], kosten: [] } };
    const { buch } = fahrzeugakte(welt, { spanne: SEP, jetzt: JETZT });
    const text = JSON.stringify(buch);
    expect(text).toContain("400,4 km");
    expect(text).not.toMatch(/400\.4/);
  });
});
