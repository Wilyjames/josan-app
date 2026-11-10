// P008-1 (MAJEUR, part App.jsx) — le Plan du Mitarbeiter comptait dans « N Einsätze · H h » une Schicht
// PASSÉE jamais confirmée, que Stunden ne compte pas (règle de la maison : « eine vergangene unbestätigte zählt nie »).
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { zeile, ausfuehren } from "./_app.js";
import { geplanteSchicht } from "../../lib/woche.js";
import { dayDate } from "../../lib/dates.js";
import { istGeleistet } from "../../modules/zeitbefund/maStundenZeitraum.js";

beforeAll(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-10T12:00:00+01:00")); });   // mardi midi, KW 46
afterAll(() => { vi.useRealTimers(); });

const week = { tag: "09.11-15.11.26", monday: new Date(2026, 10, 9).toISOString() };
const e = (tag, uhrzeit, net, zaehlt, extra = {}) => ({ tag, uhrzeit, von: uhrzeit.slice(0, 5), bis: uhrzeit.slice(6), net, status: "Erfolgreich", name: "Testperson Eins", wirk: { zaehlt }, ...extra });
const total = (eins) => {
  const m = /const total=(.*?);\s*(\/\*|$)/.exec(zeile("const total=eins.filter("));
  return ausfuehren(`return ${m[1]};`, { eins, week, geplanteSchicht, dayDate, istGeleistet });
};

describe("LOT C · P008-1 — le total du Plan", () => {
  it("lundi fini et jamais confirmé : ne compte pas ; mardi soir à confirmer : compte", () => {
    const mo = e(0, "07:00-15:00", 450, false, { unbestaetigt: true });
    const di = e(1, "20:00-04:30", 480, false, { unbestaetigt: true });
    expect(geplanteSchicht(mo) && geplanteSchicht(di), "les deux sont des Schichten planifiées").toBe(true);
    expect(total([mo, di])).toBe(480);
  });
  it("une Schicht passée CONFIRMÉE compte ; une stornierte jamais", () => {
    expect(total([e(0, "07:00-15:00", 450, true)])).toBe(450);
    expect(total([e(3, "07:00-15:00", 450, false, { status: "Storniert" })]), "stornierte : ni comptée ni à confirmer").toBe(0);
  });
});
