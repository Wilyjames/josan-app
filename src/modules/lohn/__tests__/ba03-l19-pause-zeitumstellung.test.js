// M1.ba-03 · L19 (audit M2 lohn.md, MAJEURE, fuseau Europe/Berlin) — interrupteur AUS `lohn:nachweis_pause_gelebt`.
// Nuit du 24./25.10.2026 (fin de l'heure d'été) : 22:00–06:00 = 9 h vécues, 8,5 h nettes → Pause 0,5 h (pas −0,5 h).
// DONNÉES INVENTÉES.
import "../../../__tests__/_ln-konformitaet-aus.js";
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
const schalter = vi.hoisted(() => ({ an: {} }));
vi.mock("../../../data/backendFlag.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true })); vi.mock("../../../lib/schalterKarte.js", async (orig) => ({ ...(await orig()), schalterAn: (d) => schalter.an[d] === true }));   // T40 B (KS-05) : nachweis.js lit l'interrupteur dans schalterKarte, le même mock y est posé
import { normSd, statusWirkung, netMinutes } from "../../../lib/lohn.js";
import { nachweisMonat, NACHWEIS_PAUSE_GELEBT_SCHALTER } from "../nachweis.js";

let alt; beforeEach(() => { schalter.an = {}; alt = process.env.TZ; process.env.TZ = "Europe/Berlin"; });
afterEach(() => { if (alt === undefined) delete process.env.TZ; else process.env.TZ = alt; });
const MA = { id: "x-4", name: "Ma Test", vertrag: "vollzeit_168" };
const SD = normSd({ mitarbeiter: [MA], loehne: { [MA.id]: { std: 15 } } });
const schicht = (mo, tag, iso) => { const date = new Date(iso + "T00:00:00");
  return { id: "d" + iso, name: MA.name, monday: new Date(mo + "T00:00:00").toISOString(), tag, date, funktion: "100 SI", von: "22:00", bis: "06:00", net: netMinutes("22:00", "06:00", date), status: "Erfolgreich", wirk: statusWirkung("Erfolgreich") }; };
const pause = (e) => nachweisMonat({ monat: "2026-10", name: MA.name, sd: SD, einsaetze: [e], kategorien: [] }).zeilen[0].pause;

describe("L19 · Pause = durée vécue − net", () => {
  it("la clé", () => expect(NACHWEIS_PAUSE_GELEBT_SCHALTER).toBe("lohn:nachweis_pause_gelebt"));
  it("AUS : comme aujourd'hui (−0,5 h la nuit du 24.10)", () => {
    expect(pause(schicht("2026-10-19", 5, "2026-10-24"))).toBe(-0.5);
  });
  it("AN : 0,5 h la nuit du 24.10", () => {
    schalter.an[NACHWEIS_PAUSE_GELEBT_SCHALTER] = true;
    expect(pause(schicht("2026-10-19", 5, "2026-10-24"))).toBe(0.5);
  });
  it("AN : une nuit ordinaire (17.10) ne change pas", () => {
    const aus = pause(schicht("2026-10-12", 5, "2026-10-17"));
    schalter.an[NACHWEIS_PAUSE_GELEBT_SCHALTER] = true;
    expect(pause(schicht("2026-10-12", 5, "2026-10-17"))).toBe(aus);
  });
});
