// Z4 · 23.12.2026 — « Heute kein Einsatz. » dit à un Mitarbeiter qui travaille. La carte de la coque (ma:heute_karte) venait de nextShifts, qui laisse tomber une
// Schicht commencée il y a plus de 6 h : à 13:30, celle de 07:00 n'était plus « Heute ». Ici la VRAIE ligne d'App.jsx est jouée, à plusieurs heures du jour. Données inventées.
import { afterEach, describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import { nextShifts, emptyBlock } from "../../lib/woche.js";
import { isoDay } from "../../lib/dates.js";
import { heuteKarteBauen, heuteKarteSchreiben } from "../../modules/einsatzsteuerung/maHeuteKarte.js";
import { heuteKarteLesen } from "../../ma/maSchale.js";

const APP = fs.readFileSync(new URL("../../legacy/App.jsx", import.meta.url), "utf8");
const ZEILE = /heuteKarteSchreiben\(heuteKarteBauen\(\{.*?\{schalter:true\}\)/.exec(APP)[0];
const spielen = new Function("nextShifts", "isoDay", "heuteKarteBauen", "heuteKarteSchreiben", "data", "name", "maHeuteKonto", "localStorage", `return ${ZEILE.replace("undefined,{schalter:true}", "localStorage,{schalter:true}")};`);
const woche = (tage) => {
  const b = emptyBlock(), leer = () => ({ funktion: "", gemeldet: "", abgerechnet: "" }), p = { perDay: Array.from({ length: 7 }, leer) };
  for (const [t, zeit] of tage) { b.titles[t] = "Baustelle Probe"; Object.assign(b.days[t], { uhrzeit: zeit, kunde: "Probekunde" }); Object.assign(p.perDay[t], { gemeldet: "Erika Beispiel", funktion: "100 SI" }); }
  b.pers.push(p); return { weeks: [{ tag: "21.12-27.12.26", monday: new Date("2026-12-21T00:00:00").toISOString(), blocks: [b] }] };
};
const karteUm = (iso, tage) => {
  vi.useFakeTimers({ now: new Date(iso), toFake: ["Date"] });
  const sp = { v: null, setItem(_k, v) { this.v = v; }, getItem() { return this.v; } };
  spielen(nextShifts, isoDay, heuteKarteBauen, heuteKarteSchreiben, woche(tage), "Erika Beispiel", "konto-erika", sp);
  return heuteKarteLesen({ konto: "konto-erika", heute: isoDay(new Date()), speicher: sp });
};
afterEach(() => vi.useRealTimers());

describe("la Schicht d'aujourd'hui reste celle d'aujourd'hui jusqu'à minuit", () => {
  const TAGE = [[1, "07:00-15:00"], [2, "07:00-15:00"], [3, "07:00-15:00"]];   // mardi 22, mercredi 23, jeudi 24
  it.each(["05:00", "07:30", "12:59", "13:30", "18:00", "23:50"])("%s : Heute 07:00-15:00, ensuite jeudi", (h) => {
    const k = karteUm(`2026-12-23T${h}:00`, TAGE); expect(k.heute).toMatchObject({ zeit: "07:00-15:00" }); expect(k.naechste).toMatchObject({ tag: "2026-12-24", zeit: "07:00-15:00" });
  });
  it("un vrai jour libre reste un jour libre ; celle d'hier ne devient jamais celle d'aujourd'hui", () => {
    const k = karteUm("2026-12-23T04:00:00", [[1, "22:00-23:30"], [3, "07:00-15:00"]]); expect(k.heute).toBe(null); expect(k.naechste).toMatchObject({ tag: "2026-12-24" });
  });
});
