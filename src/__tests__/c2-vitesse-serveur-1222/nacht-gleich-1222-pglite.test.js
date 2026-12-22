// ============================================================
//  C2-VITESSE-SERVEUR (22.12.2026) · AU-5.4 : minuit, dimanche-lundi et changement d'heure coupés au même endroit, serveur et écran.
//   ① la durée : zwilling_q6_uhrzeit_stunden (serveur) et weekEinsaetze (écran, les deux clés de paie de la prod) ne diffèrent que
//      par la pause, la MÊME une semaine ordinaire, la semaine du 25.10.2026 et celle du 28.03.2027, chaque jour, chaque début ;
//   ② le jour : une nuit appartient entière à son jour de DÉBUT ; celle du dimanche reste dans sa semaine (lohn_schicht_tag = écran).
//  Fuseau de l'appareil : UTC et Europe/Berlin (le banc est lancé dans les deux). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../m2-s-droits/_welt.js";
import { schalterLeserSetzen } from "../../lib/schalterKarte.js";
import { _readFromFuerBank } from "../../data/backendFlag.js";
import { weekEinsaetze } from "../../lib/woche.js";
import { dayDate, isoDay } from "../../lib/dates.js";

const KARTE = { "lohn:minuten_seit_basis_berlin": "an", "lohn:entscheide_1111_uhrzeit": "an" };
const WOCHEN = { "05.10-11.10.26": "2026-10-05", "19.10-25.10.26": "2026-10-19", "22.03-28.03.27": "2027-03-22" };   // ordinaire · fin de l'heure d'été · début de l'heure d'été
const UHR = ["22:00-06:00", "18:00-06:00", "20:30-04:30", "00:00-08:00", "23:45-07:15", "01:30-05:30", "14:00-22:00", "16:00-00:00"];
const zwei = (n) => String(n).padStart(2, "0");
const woche = (tag, montag, uhr) => ({ tag, monday: `${montag}T10:00:00.000Z`, blocks: [{ titles: Array(7).fill("Nord (erfunden)"), days: Array.from({ length: 7 }, () => ({ uhrzeit: uhr })),
  pers: [{ perDay: Object.fromEntries(Array.from({ length: 7 }, (_, d) => [d, { gemeldet: "Person A (erfunden)", funktion: "150" }])) }] }] });
let W;
beforeAll(async () => { W = await weltAufbauen(); }, 240000);
afterAll(async () => { schalterLeserSetzen(null); _readFromFuerBank(null); if (W) await W.close(); });
const netto = (tag, montag, uhr) => { schalterLeserSetzen(() => KARTE); _readFromFuerBank(KARTE); return weekEinsaetze(woche(tag, montag, uhr)).map((e) => ({ tag: e.tag, net: e.net })); };

describe("AU-5.4 · la nuit, serveur et écran", () => {
  it("① même durée, à la pause près, les trois semaines et les sept jours", async () => {
    const halbe = Array.from({ length: 48 }, (_, i) => `${zwei(Math.floor(i / 2))}:${i % 2 ? "30" : "00"}-${zwei((Math.floor(i / 2) + 8) % 24)}:${i % 2 ? "30" : "00"}`);
    for (const uhr of [...UHR, ...halbe]) {
      const brutto = Number((await W.query("select public.zwilling_q6_uhrzeit_stunden($1) h", [uhr])).rows[0].h) * 60;
      const pausen = new Set();
      for (const [tag, montag] of Object.entries(WOCHEN)) { const E = netto(tag, montag, uhr); expect(E, `${uhr} ${tag}`).toHaveLength(7); for (const e of E) pausen.add(Math.round(brutto - e.net)); }
      expect([...pausen], uhr).toHaveLength(1); const p = [...pausen][0]; expect(p, uhr).toBeGreaterThanOrEqual(0); expect(p, uhr).toBeLessThanOrEqual(60);
    }
  }, 60000);
  it("② la nuit du dimanche reste dans sa semaine ; le jour du serveur est celui de l'écran", async () => {
    for (const [tag, montag] of Object.entries(WOCHEN)) for (let d = 0; d < 7; d += 1) {
      const server = (await W.query("select to_char(public.lohn_schicht_tag($1, $2), 'YYYY-MM-DD') t", [`${tag}_x`, `b0:t${d}`])).rows[0].t;
      const iso = new Date(Date.parse(`${montag}T00:00:00Z`) + d * 864e5).toISOString().slice(0, 10);
      expect(server, `${tag} ${d}`).toBe(iso); expect(isoDay(dayDate(`${montag}T10:00:00.000Z`, d)), `${tag} ${d}`).toBe(iso);
    }
  });
});
