// 03.11.2026 (Inhaber : « décide selon ton Vorschlag ») — die Einladung zu den
// Benachrichtigungen auf der Startseite : nur wenn das Gerät bereit wäre, « Später » ruht 14 Tage.
import { describe, it, expect, beforeEach, vi } from "vitest";
import fs from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

vi.mock("../../modules/notifications/push.js", () => ({ getPushStatus: async () => "inaktiv", subscribeToPush: async () => ({ ok: true }) }));
const speicher = new Map();
globalThis.window = globalThis.window || {};
window.localStorage = { getItem: (k) => (speicher.has(k) ? speicher.get(k) : null), setItem: (k, v) => speicher.set(k, String(v)), clear: () => speicher.clear() };
const { default: PushEinladung, EINLADUNG_RUHE_KEY, einladungRuht, einladungZeigen } = await import("../../modules/notifications/components/PushEinladung.jsx");

beforeEach(() => speicher.clear());

describe("PushEinladung", () => {
  it("nur ein bereites Gerät ohne Abo wird eingeladen", () => {
    expect(einladungZeigen("inaktiv", false)).toBe(true);
    for (const s of ["aktiv", "verweigert", "unsupported", "nicht_bereit", "kein_sw", "kein_schluessel", null]) expect(einladungZeigen(s, false)).toBe(false);
    expect(einladungZeigen("inaktiv", true)).toBe(false);
  });
  it("« Später » ruht 14 Tage auf diesem Gerät ; ohne Speicher : nie ein Fehler", () => {
    expect(einladungRuht()).toBe(false);
    window.localStorage.setItem(EINLADUNG_RUHE_KEY, String(Date.now()));
    expect(einladungRuht()).toBe(true);
    expect(einladungRuht(Date.now() + 15 * 864e5)).toBe(false);
    const alt = window.localStorage; window.localStorage = { getItem() { throw new Error("privat"); } };
    expect(einladungRuht()).toBe(false);
    window.localStorage = alt;
  });
  it("beim ersten Malen nichts (kein Flackern, bevor der Status gelesen ist)", () => {
    expect(renderToStaticMarkup(createElement(PushEinladung))).toBe("");
  });
  it("hängt auf der Mitarbeiter-Startseite « Heute », NICHT mehr auf der Dispo-Lage (le propriétaire 06.11.2026)", () => {
    const lage = fs.readFileSync("src/modules/smart/components/Lage.jsx", "utf8");
    const ma = fs.readFileSync("src/modules/smart/components/LageMitarbeiter.jsx", "utf8");
    expect(lage).not.toMatch(/<PushEinladung \/>/);
    expect(ma.match(/\{gruss\}<PushEinladung \/>/g)).toHaveLength(2);
  });
  it("die Feuille malt sie mit Jetons (kein Hex, kein rgba)", async () => {
    const { STARTSEITE_FEIN_CSS } = await import("../../styles/startseiteFein.js");
    const teil = STARTSEITE_FEIN_CSS.slice(STARTSEITE_FEIN_CSS.indexOf(".push-einladung{"));
    expect(teil).toMatch(/\.push-einladung-ja\{[^}]*var\(--akzent\)/);
    expect(STARTSEITE_FEIN_CSS).not.toMatch(/#[0-9a-fA-F]{3,6}\b|rgba?\(|!important/);
  });
});
