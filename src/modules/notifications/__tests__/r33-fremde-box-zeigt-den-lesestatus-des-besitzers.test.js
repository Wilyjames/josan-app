// ============================================================
//  R33 · ETAPPE 2 — DIE FREMDE BOX ZEIGT DEN LESESTATUS IHRES BESITZERS.
//
//  Weg: Administrator öffnet in der Glocke die Box „LN-Management“
//  (dispo:lnb). Der Tronc commun (`an: "dispo"`) und die Rundmeldung an alle
//  Mitarbeiter (`an: "ma:*"`) haben keinen eigenen Carnet; die Union zeigte
//  für sie nur den FLACHEN Status — „ungelesen“, obwohl der Box-Besitzer sie
//  längst gelesen hatte (sein Carnet `dispo:lnb` / `ma:<id>` trug es).
// ============================================================
import { describe, it, expect } from "vitest";
import { statusJeBesitzer, postfachFilter } from "../postfach.js";

const T = "2026-10-27T08:00:00.000Z";
const LISTE = [
  { id: "tronc", an: "dispo", titel: "Für alle Profile", gelesen_am: null, bestaetigt_am: null },
  { id: "rund", an: "ma:*", titel: "An alle Mitarbeiter", gelesen_am: null, bestaetigt_am: null },
  { id: "eigen", an: "dispo:lnb", titel: "Nur LN", gelesen_am: null, bestaetigt_am: null },
];
const RAW = {
  "dispo:lnb": { tronc: { g: T }, eigen: { g: T } },
  "ma:dorian-hellmann": { rund: { g: T } },
};

describe("R33 · statusJeBesitzer mit Box", () => {
  it("Box dispo:lnb: der Tronc commun trägt den Lesestatus von LN-Management", () => {
    const l = statusJeBesitzer(LISTE, RAW, { box: "dispo:lnb" });
    expect(l.find((n) => n.id === "tronc").gelesen_am, "LN hat den Tronc gelesen").toBe(T);
    expect(l.find((n) => n.id === "eigen").gelesen_am).toBe(T);
  });

  it("Box ma:dorian-hellmann: die Rundmeldung ma:* trägt Dorians Lesestatus", () => {
    const l = statusJeBesitzer(LISTE, RAW, { box: "ma:dorian-hellmann" });
    expect(l.find((n) => n.id === "rund").gelesen_am, "Dorian hat die Rundmeldung gelesen").toBe(T);
  });

  it("ein anderer Besitzer liest nicht mit: Box dispo:lohn zeigt den Tronc ungelesen", () => {
    const l = statusJeBesitzer(LISTE, RAW, { box: "dispo:lohn" });
    expect(l.find((n) => n.id === "tronc").gelesen_am).toBeNull();
    expect(l.find((n) => n.id === "rund").gelesen_am, "ma:* gehört keiner Dispo-Box").toBeNull();
  });

  it("ohne Box (Union / Postfach allgemein) bleibt es beim flachen Status", () => {
    const l = statusJeBesitzer(LISTE, { ...RAW, tronc: { g: "2026-10-01T00:00:00.000Z" } });
    expect(l.find((n) => n.id === "tronc").gelesen_am).toBe("2026-10-01T00:00:00.000Z");
    expect(l.find((n) => n.id === "rund").gelesen_am).toBeNull();
  });

  it("in der gefilterten Box kommt der Besitzer-Status an", () => {
    const box = "dispo:lnb";
    const sicht = postfachFilter(statusJeBesitzer(LISTE, RAW, { box }), box, { fremd: true });
    const tronc = sicht.find((n) => n.id === "tronc");
    expect(tronc, "der Tronc ohne Ziel erreicht LN").toBeTruthy();
    expect(tronc.gelesen_am).toBe(T);
    expect(sicht.find((n) => n.id === "eigen").gelesen_am).toBe(T);
  });
});
