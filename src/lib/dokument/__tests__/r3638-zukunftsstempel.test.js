/**
 * R3638 · 01.11.2026 — EIN ZEITSTEMPEL IN DER ZUKUNFT SPERRT KEINE LN-UNTERSCHRIFT MEHR.
 *
 * Befund (Staging 01:22Z, LN VT2609-B01 KW43) : « Letzter Stand: Wochenplan ·
 * geändert am 26.11.2026 06:02 », ~25 Tage in der Zukunft (Geräteuhr eines
 * Plan-Schreibers). `fassungUeberholt` hielt damit JEDE danach erzeugte Fassung
 * für überholt, auch direkt nach « Auf den letzten Stand bringen » ; jeder
 * abgelehnte Versuch schickte eine Glocke.
 *
 * Bänke (Fixtures erfunden) :
 *  (a) Plan-Stempel +25 Tage, frische Fassung → Unterschrift erlaubt ;
 *  (b) echte spätere Plan-Änderung → weiterhin gesperrt ;
 *  (c) « Auf den letzten Stand bringen » löst die Sperre ;
 *  (d) fünf abgelehnte Versuche → höchstens eine Glocke.
 *  (e) liegt bei der Schreib-Tür : src/data/repositories/__tests__/r3638-zukunftsstempel-schreiben.test.js
 */
import { describe, it, expect, beforeEach } from "vitest";
import { emptyBlock } from "../../woche.js";
import { lnwPlanFassung } from "../../lnwPlanEingaben.js";
import { neuesDokument, normDokument } from "../objekt.js";
import { fassungUeberholt, gruppeDesDokuments } from "../fassungStand.js";
import * as LA from "../lnAktualisierung.js";

const KEY = "15.06-21.06.26|0";
const JETZT = Date.parse("2026-06-17T10:00:00.000Z");           // die Uhr dessen, der prüft
const ERSTELLT = "2026-06-17T09:00:00.000Z";                    // die frische Fassung
const FRUEHER = { am: "2026-06-16T08:00:00.000Z", von: "P-Planer" };
const ECHT_SPAETER = { am: "2026-06-17T09:30:00.000Z", von: "P-Planer" };   // nach der Fassung, vor JETZT
const ZUKUNFT = { am: "2026-07-12T06:02:00.000Z", von: "P-Planer Uhr vor" }; // +25 Tage

function welt(stand0, { uhrzeit0 = "07:00-15:00", stand1 = stand0 } = {}) {
  const b = emptyBlock();
  b.titles = Array(7).fill("P-Baustelle Muster");
  b.days[0] = { ...b.days[0], uhrzeit: uhrzeit0, kunde: "P-Kunde", anr: "A-9001", sid: "s-0", stand: stand0 };
  b.days[1] = { ...b.days[1], uhrzeit: "07:00-15:00", kunde: "P-Kunde", anr: "A-9001", sid: "s-1", stand: stand1 };
  b.pers = [
    { perDay: Array(7).fill(null).map((_, i) => (i < 2 ? { funktion: "150 SA", gemeldet: "P-Sakra Muster" } : {})) },
    { perDay: Array(7).fill(null).map((_, i) => (i < 2 ? { funktion: "150 SA", gemeldet: "P-Arbeiter Muster" } : {})) },
  ];
  return [{ tag: "15.06-21.06.26", monday: "2026-06-15", blocks: [b] }];
}
const SD_DISPO = { mitarbeiter: [
  { id: "m1", name: "P-Sakra Muster", personalnr: "4711", funktionen: ["150 SA"] },
  { id: "m2", name: "P-Arbeiter Muster", personalnr: "4712", funktionen: ["150 SA"] }], kunden: [] };
const SD_SAKRA = { mitarbeiter: [
  { id: "m1", name: "P-Sakra Muster", personalnr: "4711", funktionen: ["150 SA"] },
  { id: "m2", name: "P-Arbeiter Muster", funktionen: ["150 SA"] }], kunden: [] };

/** Die Fassung, wie die Dispo sie aus dem Plan ablegt. */
function abgelegt(weeks, { id = "dok-zk-1", jetzt = ERSTELLT, version = 1 } = {}) {
  const g = gruppeDesDokuments(weeks, { baustelle: KEY });
  const [v] = lnwPlanFassung({ weeks, stammdaten: SD_DISPO }, g).vorbereitungen;
  const d = neuesDokument({ id, ...v.entwurf, jetzt, erstelltVon: "P-Manager" });
  return { ...normDokument(d), version, zustand: "gesendet" };
}
/** Eine Korrektur des LN-Managements NACH der Fassung (Bemerkung, Zeile 1). */
function korrigiert(dok, am = "2026-06-17T09:40:00.000Z") {
  const z = dok.tabellen.blatt1[0];
  const frei = (z.frei || []).filter((f) => f !== "bemerkungen");
  const zeile = { ...z, bemerkungen: "P-Korrektur Muster", frei: [...frei, "bemerkungen"],
    quellen: { ...(z.quellen || {}), bemerkungen: { herkunft: "ln-manager", am, von: "P-LN-Management" } } };
  return normDokument({ ...dok, tabellen: { ...dok.tabellen, blatt1: [zeile, ...dok.tabellen.blatt1.slice(1)] } });
}
const pruef = (dok, weeks, sd) => fassungUeberholt(dok, weeks, sd, { jetzt: JETZT });

describe("R3638 — Zukunftsstempel im Wochenplan", () => {
  it("(a) Plan-Stempel +25 Tage, frische Fassung → Unterschrift erlaubt (mit und ohne Stammdaten, auch mit späterer Korrektur)", () => {
    const plan = welt(ZUKUNFT);
    const dok = abgelegt(plan);
    expect(pruef(dok, plan), "ohne Stammdaten (Datum allein) : die falsche Uhr sperrt nicht").toBe(null);
    expect(pruef(dok, plan, SD_SAKRA)).toBe(null);
    expect(pruef(dok, plan, SD_DISPO)).toBe(null);
    const k = korrigiert(dok);
    expect(pruef(k, plan, SD_DISPO), "die Korrektur NACH der Fassung schlägt den Zukunftsstempel").toBe(null);
    expect(pruef(k, plan, SD_SAKRA)).toBe(null);
  });

  it("(b) echte spätere Plan-Änderung → weiterhin gesperrt (Datum, Inhalt, gemischte Stempel, Zukunfts-Schreiber mit Inhaltsänderung)", () => {
    const dok = abgelegt(welt(FRUEHER));
    const geaendert = welt(ECHT_SPAETER, { uhrzeit0: "06:00-14:00" });
    expect(pruef(dok, geaendert)?.code).toBe("fassung_vom_plan_ueberholt");
    expect(pruef(dok, geaendert, SD_SAKRA)?.code).toBe("fassung_vom_plan_ueberholt");
    expect(pruef(dok, geaendert, SD_DISPO)?.planAm).toBe(ECHT_SPAETER.am);
    // ein Tag mit Zukunftsstempel, der andere echt später geändert : die echte Änderung sperrt
    const gemischt = welt(ZUKUNFT, { uhrzeit0: "06:00-14:00", stand1: ECHT_SPAETER });
    expect(pruef(dok, gemischt)?.code).toBe("fassung_vom_plan_ueberholt");
    // der Schreiber mit vorgehender Uhr ändert den Inhalt : mit Stammdaten entscheidet der Inhalt → gesperrt
    const zukunftGeaendert = welt(ZUKUNFT, { uhrzeit0: "06:00-14:00" });
    expect(pruef(dok, zukunftGeaendert, SD_SAKRA)?.code).toBe("fassung_vom_plan_ueberholt");
    expect(pruef(dok, zukunftGeaendert, SD_DISPO)?.code).toBe("fassung_vom_plan_ueberholt");
  });

  it("(c) « Auf den letzten Stand bringen » löst die Sperre — die neue Fassung ist signierbar", () => {
    const v1 = abgelegt(welt(FRUEHER));
    const plan = welt(ZUKUNFT, { uhrzeit0: "06:00-14:00" });
    expect(pruef(v1, plan, SD_SAKRA)?.code, "v1 trägt den alten Inhalt").toBe("fassung_vom_plan_ueberholt");
    // die neue Fassung, aus dem Plan von jetzt (wie nachfuehren), NACH dem Zukunfts-Schreiben
    const v2 = abgelegt(plan, { id: "dok-zk-2", jetzt: "2026-06-17T09:50:00.000Z", version: 2 });
    expect(pruef(v2, plan), "ohne Stammdaten").toBe(null);
    expect(pruef(v2, plan, SD_SAKRA)).toBe(null);
    expect(pruef(v2, plan, SD_DISPO)).toBe(null);
  });

  it("Toleranz 5 min (R70 N1) : ein echter Stempel bis +4 min nach der Prüfer-Uhr (Uhr des Prüfers etwas nach) sperrt weiter", () => {
    const dok = abgelegt(welt(FRUEHER));
    const knapp = { am: new Date(JETZT + 4 * 60_000).toISOString(), von: "P-Planer" };
    const geaendert = welt(knapp, { uhrzeit0: "06:00-14:00" });
    expect(pruef(dok, geaendert)?.code, "ohne Stammdaten : Datum").toBe("fassung_vom_plan_ueberholt");
    expect(pruef(dok, geaendert)?.planAm).toBe(knapp.am);
    // jenseits der Toleranz (+6 min) : Zeit unbekannt — ohne Stammdaten keine Datums-Sperre
    const weit = welt({ am: new Date(JETZT + 6 * 60_000).toISOString(), von: "P-Planer" }, { uhrzeit0: "06:00-14:00" });
    expect(pruef(dok, weit)).toBe(null);
    expect(pruef(dok, weit, SD_SAKRA)?.code, "mit Stammdaten sperrt der Inhalt").toBe("fassung_vom_plan_ueberholt");
  });

  it("Wortlaut 448/452 bleibt : ein Plan ohne Datum sperrt nicht, ohne `jetzt` gilt der alte Vergleich", () => {
    const dok = abgelegt(welt(FRUEHER));
    expect(pruef(dok, welt(null))).toBe(null);
    expect(fassungUeberholt(dok, welt(ECHT_SPAETER, { uhrzeit0: "06:00-14:00" }))?.code).toBe("fassung_vom_plan_ueberholt");
  });
});

describe("R3638 — Glocke je abgelehntem Versuch", () => {
  beforeEach(() => { if (typeof LA._lnAktualisierungVergessen === "function") LA._lnAktualisierungVergessen(); });
  const nein = { code: "fassung_vom_plan_ueberholt", text: "Der Wochenplan wurde nach dieser Fassung geändert." };
  const dok = { id: "dok-zk-g", wurzel: "dok-zk-g", version: 3, titel: "P-LN Muster" };

  it("(d) fünf abgelehnte Versuche → höchstens eine Glocke ; der MA liest jedes Mal « informiert »", async () => {
    const gesendet = [];
    const sende = async (m) => { gesendet.push(m.id); return m; };
    for (let i = 0; i < 5; i += 1) {
      const r = await LA.lnAktualisierungFordern(dok, nein, { person: { name: "P-Sakra Muster" }, sende });
      expect(r.refus.text).toContain(LA.LN_WIRD_AKTUALISIERT);
      expect(r.refus.code).toBe("fassung_vom_plan_ueberholt");
    }
    expect(gesendet.length, "eine Glocke, nicht fünf").toBeLessThanOrEqual(1);
    expect(gesendet).toEqual([LA.lnAktualisierungQuelleId(dok)]);
    // eine neue Fassung, wieder überholt : sie läutet für SICH
    await LA.lnAktualisierungFordern({ ...dok, version: 4 }, nein, { sende });
    expect(gesendet.length).toBe(2);
  });

  it("(d'') zwei MA auf demselben Gerät, dieselbe Fassung : jede Person läutet einmal (R70 N5)", async () => {
    const gesendet = [];
    const sende = async (m) => { gesendet.push(m.text); return m; };
    for (let i = 0; i < 3; i += 1) await LA.lnAktualisierungFordern(dok, nein, { person: { name: "P-Sakra Muster" }, sende });
    for (let i = 0; i < 3; i += 1) await LA.lnAktualisierungFordern(dok, nein, { person: { name: "P-Zweiter Muster" }, sende });
    expect(gesendet.length).toBe(2);
    expect(gesendet[1]).toContain("P-Zweiter Muster");
  });

  it("(d') ein fehlgeschlagenes Senden wird nicht gemerkt : der nächste Versuch läutet", async () => {
    let n = 0;
    const r1 = await LA.lnAktualisierungFordern(dok, nein, { sende: async () => { n += 1; throw new Error("netz"); } });
    expect(r1.refus.text).not.toContain(LA.LN_WIRD_AKTUALISIERT);
    const r2 = await LA.lnAktualisierungFordern(dok, nein, { sende: async (m) => { n += 1; return m; } });
    expect(r2.refus.text).toContain(LA.LN_WIRD_AKTUALISIERT);
    expect(n).toBe(2);
  });
});
