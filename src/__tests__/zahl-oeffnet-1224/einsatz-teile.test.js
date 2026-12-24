// Z2, 24.12.2026 — Kosten & Erlöse, Monat & Statistik, Wochenbilanz : die Teile ergeben die Zahl, auf den Cent. Erfundene Daten.
import { describe, it, expect } from "vitest";
import { finanzenTeile, planTeile, bilanzListen, monatSorten, zeilenWort, LISTE, REST } from "../../modules/statistik/einsatzTeile1224.js";
import { SUMME } from "../../modules/statistik/zahlTeile1224.js";
import { computeWeek, weekEinsaetze, geplanteSchicht, allEinsaetze } from "../../lib/woche.js"; import { dayDate } from "../../lib/dates.js";
import { kw42 } from "../rev-smart-1111/_woche.js";

const ja = () => true, ct = (x) => Math.round(x * 100), summe = (x) => x.teile.reduce((a, t) => a + ct(t.betrag), 0);
const week = kw42(), weeks = [week], alle = allEinsaetze({ weeks }).map((e) => ({ ...e, date: dayDate(e.monday, e.tag) })).filter((e) => e.wirk.zaehlt);
const G = { valid: alle, all: alle, netBy: {}, lohnBy: Object.fromEntries(alle.map((e, i) => [e.id, 100.33 + i])), erloes: Object.fromEntries(alle.map((e, i) => [e.id, i % 2 ? 50.5 : 0])), erloesQuellen: Object.fromEntries(alle.map((e, i) => [e.id, i % 2 ? { "R-1": 50.5 } : {}])), rechnungen: [{ nr: "R-1", datum: "2026-10-20" }] };
const fuE = Object.assign(() => 3.1, { ohneEinsatz: [{ datum: "2026-10-13", betrag: 9.5, baustelle: "X" }] });
const c = { q: { weeks, res: { summe: { lohn: 10, kraftstoff: 5, material: 20, unterkunft: 7, sonstige: 3, pauschalUmlage: 1, kosten: 46, erloes: 100, gewinn: 54 }, zeilen: [] }, jePerson: false }, G, pe: alle, alle, fuE, kostZ: () => 1.25, zr: { mode: "monat", selM: "2026-10" } };

describe("Kosten & Erlöse", () => {
  it("jede Spalte je Tag, Monat, Kunde, Funktion und Kasten : Teile = Zahl", () => {
    const e = alle[0], tag = "2026-10-12"; expect(alle.length).toBeGreaterThan(4);
    for (const k of [LISTE, `tag:${tag}`, "monat:2026-10", `kunde:${e.kunde || "— ohne Kunde —"}`, `fn:${e.funktion}`, `kasten:${e.wi}|${e.block}`, `kasten:${e.wi}|${e.block}|${tag}`]) for (const s of ["ein", "lohn", "fuel", "aus", "h", "n"]) { const x = finanzenTeile({ k, s }, ja, c); expect([k, s, summe(x)]).toEqual([k, s, ct(x.wert)]); }
  });
  it("das Kraftstoff-Geld ohne Schicht steht mit seinem Tag da", () => {
    const x = finanzenTeile({ k: "tag:2026-10-13", s: "fuel" }, ja, c); expect(x.teile.some((t) => t.betrag === 9.5 && t.tag === "2026-10-13")).toBe(true);
    expect(finanzenTeile({ k: "tag:2026-10-12", s: "fuel" }, ja, c).teile.some((t) => t.betrag === 9.5)).toBe(false);
  });
  it("Lohn nie je Person : ein Kasten mit ein oder zwei Personen steht ohne Namen da ; wer den Verdienst sieht, sieht den Kasten", () => {
    const x = finanzenTeile({ k: LISTE, s: "lohn" }, ja, c), y = finanzenTeile({ k: LISTE, s: "lohn" }, ja, { ...c, q: { ...c.q, jePerson: true } });
    expect(x.teile.some((t) => t.wort === "Kästen mit ein oder zwei Personen")).toBe(true); expect(y.teile.some((t) => t.wort === "Kästen mit ein oder zwei Personen")).toBe(false); expect(ct(x.wert)).toBe(ct(y.wert));
    for (const t of [...x.teile, ...y.teile]) for (const e of alle) expect(t.wort).not.toBe(e.name);
  });
  it("Rechnung und Plan öffnen sich, aber nur, was im Menü steht", () => {
    const x = finanzenTeile({ k: LISTE, s: "ein" }, ja, c); expect(x.teile[0]).toMatchObject({ nr: "R-1", tag: "2026-10-20", ziel: { view: "ln" } });
    expect(finanzenTeile({ k: LISTE, s: "ein" }, () => false, c).teile[0].ziel).toBe(null); expect(finanzenTeile({ k: LISTE, s: "h" }, ja, c).teile[0].ziel).toMatchObject({ view: "plan", opt: { genau: true, weekTag: week.tag } });
  });
  it("übrige Kosten und Selbstkosten je Stunde nennen ihre Rechnung", () => {
    const r = finanzenTeile({ k: SUMME, s: REST }, ja, c); expect([r.wert, summe(r)]).toEqual([31, 3100]);
    const f = `fn:${alle[0].funktion}`, x = finanzenTeile({ k: f, s: "selbst" }, ja, c); expect(ct(x.wert)).toBe(Math.round(x.satz.ganz / (finanzenTeile({ k: f, s: "h" }, ja, c).wert / 60) * 100)); expect(x.teile.map((t) => t.wort)).toEqual(["Lohn", "Kraftstoff", "Ausgaben und Pauschalen"]);
    expect(finanzenTeile({ k: "gibtesnicht", s: "kosten" }, ja, c)).toBe(null);
  });
});
describe("Monat & Statistik, Wochenbilanz", () => {
  it("Schichten, Stunden und Personen", () => {
    const sorten = monatSorten(alle), z = (k, s) => planTeile({ k, s }, ja, { liste: alle, weeks, sorten });
    expect(z("alle", "n").wert).toBe(alle.length); expect(z("alle", "h").wert).toBe(alle.reduce((a, e) => a + e.net, 0)); const p = z("alle", "personen"); expect(p.wert).toBe(new Set(alle.map((e) => e.name.toLowerCase())).size); expect(p.teile.length).toBe(p.wert);
    const ma = z(p.teile[0].sprung.k, "h"); expect(ma.wert).toBe(p.teile[0].betrag); expect(ma.teile.every((t) => t.wort !== p.teile[0].wort)).toBe(true); expect(z("bst:gibtesnicht", "h").teile).toEqual([]);
  });
  it("die Kacheln der Woche : genau die Zahl von computeWeek", () => {
    const nm = (e) => e.ab || e.gm, W = computeWeek(week, nm, { basis: "geplant" }), plan = weekEinsaetze(week).filter(geplanteSchicht), l = bilanzListen({ week, E: plan.map((e) => ({ ...e, name: nm(e) })), alle: plan });
    const w = (k, s) => planTeile({ k, s }, ja, { ...l, weeks }).wert; expect([w("alle", "n"), w("alle", "h"), w("tage", "n"), w("erfolgreich", "n"), w("kritisch", "n"), w("doppel", "n"), w("alle", "personen")]).toEqual([W.schichten, W.net, W.bstTage, W.status.Erfolgreich || 0, W.kritisch, W.doppel.length, W.maCount]);
  });
  it("der Name über der Liste", () => { expect([zeilenWort("tag:2026-10-12", { tagWort: () => "12.10.26" }), zeilenWort("kunde:DB : Netz"), zeilenWort("alle")]).toEqual(["12.10.26", "DB : Netz", ""]); const e = alle[0]; expect(finanzenTeile({ k: `kasten:${e.wi}|${e.block}|2026-10-12`, s: "h" }, ja, { ...c, wortVon: () => "Mo" }).titel[0]).toBe(`${e.baustelle}, Mo`); });
});
