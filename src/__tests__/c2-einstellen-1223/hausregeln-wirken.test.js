// C2-EINSTELLEN (23.12.2026) : chaque règle de la maison agit, ou l'écran dit qu'elle n'agit pas (clé fix:hausregeln_wirken_1223).
import { beforeEach, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
const S = vi.hoisted(() => ({ an: new Set() }));
vi.mock("../../data/backendFlag.js", async (o) => ({ ...(await o()), schalterAn: (k) => S.an.has(k) }));
import { absperrposten, selbstsicherung } from "../../modules/projektierung/weitereProjektierungen.js";
import RegelwerkEditor from "../../modules/projektierung/components/RegelwerkEditor.jsx";
const KEY = "fix:hausregeln_wirken_1223";
beforeEach(() => { S.an = new Set(["projektierung:modul"]); });
const klein = (haus) => selbstsicherung({ versicherte: 2, vKmh: 100, raeumzeitS: 5, sichtweiteM: 5000 }, { haus });
const posten = (haus) => absperrposten({ vArbeitKmh: 140 }, { versicherte: 2, haus }).hinweise.includes("absperrposten_ueber_160");
const seite = () => renderToStaticMarkup(createElement(RegelwerkEditor, { haus: {}, darfAendern: true, onSpeichern() {}, onZuruecksetzen() {} }));
describe("Hausregeln der Projektierung", () => {
  it("Schlüssel aus: wie bisher", () => {
    expect(klein({ fristMinBisDreiVersicherteS: 60 })).toEqual(klein({}));
    expect(posten({ vMaxAbsperrpostenKmh: 120 })).toBe(false);
    expect(seite()).not.toContain("projektierung-regelwerk-fest-");
  });
  it("Schlüssel an: Standardwerte rechnen wie bisher", () => {
    const vor = [klein({}), posten({})]; S.an.add(KEY);
    expect([klein({}), posten({})]).toEqual(vor);
  });
  it("Schlüssel an: Wert ändert das Ergebnis, zurück ist zurück", () => {
    S.an.add(KEY); const vor = klein({});
    expect(klein({ fristMinBisDreiVersicherteS: 60 })).not.toEqual(vor); expect(klein({})).toEqual(vor);
    expect([posten({}), posten({ vMaxAbsperrpostenKmh: 120 }), posten({})]).toEqual([false, true, false]);
  });
  it("Schlüssel an: die Regel ohne Wirkung hat kein Feld, ein Satz sagt es", () => {
    S.an.add(KEY); const h = seite();
    expect(h).toContain("projektierung-regelwerk-fest-warngeberJeRichtungMin");
    expect((h.match(/projektierung-regelwerk-fest-/g) || []).length).toBe(1);
  });
});
