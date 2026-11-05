// ============================================================
//  05.11.2026 · LN-KONFORMITÄT — DIE SECHS REGELN AUS DEM REJEU ALLER LOHNNACHWEISE (2025/2026).
//
//  Inhaber : « tout réaligné selon et UNIQUEMENT selon les documents ». Jede Regel : August 2026 (vor dem
//  Stichtag) rechnet wie bisher, September 2026 nach den Nachweisen ; je Regel ein Feld der Stammdaten
//  (« YYYY-MM-DD » oder « aus »), sonst sd.lnAbgleichAb, sonst 01.09.2026. Quellen (anonymisiert) :
//  docs/LN-ABGLEICH/KONFORMITAET.md.
//
//  MONDE INVENTÉ : « LK-Voll », « LK-Mini », « LK-Teil », « LK-Werk », Sätze erfunden.
// ============================================================
import { describe, it, expect } from "vitest";
import { normSd, lohnVoll, netMinutes, statusWirkung } from "../../../lib/lohn.js";
import { lnAbgleichAb, LN_KONFORMITAET_FELDER, LN_ABGLEICH_FELDER } from "../../../lib/lnAbgleich.js";
import { vmaVertragErlaubt, zuschlaegeErlaubt } from "../../../lib/vertrag.js";
import { nachweisMonat, azkVormonatAuto } from "../nachweis.js";
import { azkAuszahlungJeMa } from "../azkAuszahlungMonat.js";
import { berechneLohnMonat, mindestJeTag } from "../logic.js";

const VZ = { id: "lk-v", name: "LK-Voll", vertrag: "vollzeit_168" };
const MJ = { id: "lk-m", name: "LK-Mini", vertrag: "geringfuegig_40" };
const TZ = { id: "lk-t", name: "LK-Teil", vertrag: "teilzeit_100" };
const WS = { id: "lk-w", name: "LK-Werk", vertrag: "werkstudent_80" };
const roh = (extra = {}) => ({ mitarbeiter: [VZ, MJ, TZ, WS], loehne: { [VZ.id]: { std: 16 }, [MJ.id]: { std: 15 }, [TZ.id]: { std: 15 }, [WS.id]: { std: 15 } }, funktionsZusaetze: {}, ...extra });
const wirk = statusWirkung("Erfolgreich");
const R2 = (x) => Math.round(x * 100) / 100;
const schicht = (ma, von, bis, iso, fn = "100 SI") => {
  const d = new Date(iso + "T00:00:00"); const wd = (d.getDay() + 6) % 7; const mon = new Date(d); mon.setDate(d.getDate() - wd);
  return { id: `${ma.id}-${iso}-${von}`, name: ma.name, funktion: fn, von, bis, net: netMinutes(von, bis, d), date: d, monday: new Date(Date.UTC(mon.getFullYear(), mon.getMonth(), mon.getDate())).toISOString(), tag: wd, status: "Erfolgreich", wirk, baustelle: "LK-Baustelle" };
};
const zu = (L, typ) => R2(L.zu.list.filter((x) => (x.typ || x.name || "").toString().toLowerCase().includes(typ)).reduce((s, x) => s + x.h, 0));

describe("LN-KONFORMITÄT · die Felder", () => {
  it("sechs neue Felder, Teil der Abgleich-Felder, Standard 01.09.2026 (azkImKontoAb : « aus », Entscheid des Inhabers vom 05.11.2026), « aus » = nie", () => {
    expect(LN_KONFORMITAET_FELDER).toEqual(["zuschlagVertragAb", "vmaVertragAb", "pause6hAb", "pauseNachMitternachtAb", "azkImKontoAb", "mindestAusAb"]);
    for (const f of LN_KONFORMITAET_FELDER) { expect(LN_ABGLEICH_FELDER).toContain(f); expect(lnAbgleichAb({}, f)).toBe(f === "azkImKontoAb" ? "9999-12-31" : "2026-09-01"); }
    expect(lnAbgleichAb({ vmaVertragAb: "aus" }, "vmaVertragAb")).toBe("9999-12-31");
  });
});

describe("① Geringfügig und Teilzeit : keine Zuschläge (Nachweise : Nachtschichten 22:00–06:30 ohne NZ)", () => {
  const sd = normSd(roh());
  const nacht = (ma, iso) => lohnVoll(sd, schicht(ma, "22:00", "06:30", iso), new Date(iso + "T00:00:00"), null);
  it("August : Minijob mit NZ (wie bisher) ; September : ohne — Vollzeit behält sie", () => {
    expect(nacht(MJ, "2026-08-18").zu.sum).toBeGreaterThan(0);
    expect(nacht(MJ, "2026-09-15").zu.sum).toBe(0);
    expect(nacht(TZ, "2026-09-15").zu.sum).toBe(0);
    expect(nacht(VZ, "2026-09-15").zu.sum).toBe(26);   // 23–06 = 7 h − 0,5 h Pause = 6,5 h × 16 € × 25 %
    expect(nacht(WS, "2026-09-15").zu.sum).toBeGreaterThan(0);
  });
  it("einstellbar : zuschlagVertragAb « aus » lässt den Minijob bei den Zuschlägen", () => {
    expect(zuschlaegeErlaubt(MJ, { zuschlagVertragAb: "aus" }, "2026-09-15")).toBe(true);
    expect(zuschlaegeErlaubt(MJ, {}, "2026-09-15")).toBe(false);
  });
});

describe("② VMA nur Vollzeit und Werkstudent", () => {
  it("September : Minijob und Teilzeit ohne VMA, Vollzeit und Werkstudent mit ; August wie bisher", () => {
    expect(vmaVertragErlaubt(MJ, {}, "2026-09-15")).toBe(false);
    expect(vmaVertragErlaubt(TZ, {}, "2026-09-15")).toBe(false);
    expect(vmaVertragErlaubt(VZ, {}, "2026-09-15")).toBe(true);
    expect(vmaVertragErlaubt(WS, {}, "2026-09-15")).toBe(true);
    expect(vmaVertragErlaubt(MJ, {}, "2026-08-15")).toBe(true);
    expect(vmaVertragErlaubt({ id: "x", name: "ohne" }, {}, "2026-09-15")).toBe(true);   // ohne Vertrag : wie bisher
  });
  it("der Nachweis eines Minijobs : 5 × 8 h im September → VMA 0 € (Vollzeit : 40 €)", () => {
    const sd = normSd(roh());
    const tage = (ma) => ["2026-09-14", "2026-09-15", "2026-09-16", "2026-09-17", "2026-09-18"].map((iso) => schicht(ma, "08:00", "16:30", iso));
    expect(nachweisMonat({ monat: "2026-09", name: MJ.name, sd, einsaetze: tage(MJ) }).lohnkosten.vmaAusgezahlt).toBe(0);
    expect(nachweisMonat({ monat: "2026-09", name: VZ.name, sd, einsaetze: tage(VZ) }).lohnkosten.vmaAusgezahlt).toBe(40);
  });
});

describe("③ Pause : bis 6 h brutto keine (Nachweise : 08:00–14:00 = 6 h)", () => {
  it("08:00–14:00 : August 5,5 h, September 6 h ; 07:00–14:00 (7 h) bleibt 6,5 h", () => {
    normSd(roh());
    expect(netMinutes("08:00", "14:00", new Date(2026, 7, 18))).toBe(330);
    expect(netMinutes("08:00", "14:00", new Date(2026, 8, 15))).toBe(360);
    expect(netMinutes("11:00", "16:00", new Date(2026, 8, 15))).toBe(300);
    expect(netMinutes("07:00", "14:00", new Date(2026, 8, 15))).toBe(390);
  });
  it("einstellbar : pause6hAb « aus »", () => {
    normSd(roh({ pause6hAb: "aus" }));
    expect(netMinutes("08:00", "14:00", new Date(2026, 8, 15))).toBe(330);
    normSd(roh());
  });
});

describe("④ über Mitternacht liegt die Pause nach 00:00", () => {
  const sd = normSd(roh());
  it("Sonntag 20:00–05:45 (45 min) : SZ 4 h (20–24, ohne Abzug), NZ 6 h (23–05:45 − 0,75)", () => {
    const d = new Date("2026-09-13T00:00:00");   // Sonntag
    const L = lohnVoll(sd, schicht(VZ, "20:00", "05:45", "2026-09-13"), d, null);
    const sz = L.zu.list.filter((x) => /sonntag/i.test(x.name)).reduce((s, x) => s + x.h, 0);
    const nz = L.zu.list.filter((x) => /nacht/i.test(x.name)).reduce((s, x) => s + x.h, 0);
    expect(R2(sz)).toBe(4); expect(R2(nz)).toBe(6);
  });
  it("Samstag 20:00–05:00 (45 min, 9 h brutto → 30 min ab Sept.) : SZ 0–05 = 5 − 0,5 = 4,5 h", () => {
    const L = lohnVoll(sd, schicht(VZ, "20:00", "05:00", "2026-09-12"), new Date("2026-09-12T00:00:00"), null);
    expect(R2(L.zu.list.filter((x) => /sonntag/i.test(x.name)).reduce((s, x) => s + x.h, 0))).toBe(4.5);
  });
  it("August (vor dem Stichtag) : die Pause geht auch vom Sonntagsteil ab", () => {
    const L = lohnVoll(sd, schicht(VZ, "20:00", "05:45", "2026-08-16"), new Date("2026-08-16T00:00:00"), null);
    expect(R2(L.zu.list.filter((x) => /sonntag/i.test(x.name)).reduce((s, x) => s + x.h, 0))).toBeLessThan(4);
  });
});

describe("⑤ AZK : der Aufbau bleibt im Konto (Nachweise : Vormonat 112,5 → 134,5 → 179,75 h, nie ausgezahlt) — seit dem 05.11.2026 nur noch per Stammdaten (azkImKontoAb)", () => {
  // 05.11.2026 · Entscheid des Inhabers (« B : on garde ta règle, les heures AZK sont payées le mois suivant ») : der Standard
  // zahlt den Aufbau im Folgemonat aus ; diese Prüfwelt schaltet die Regel der Nachweise per Feld wieder ein.
  const sd = normSd(roh({ azkImKontoAb: "2026-09-01" }));
  const woche = (ma, mo) => [0, 1, 2, 3, 4].map((i) => { const d = new Date(mo + "T00:00:00"); d.setDate(d.getDate() + i); return schicht(ma, "07:00", "19:00", d.toISOString().slice(0, 10)); });
  // September : 4 Wochen × 5 × 11 h = 220 h gegen 168 → 52 h Aufbau ; Oktober : 1 Woche 55 h → 113 h Abbau, Saldo 52
  const EINS = [...woche(VZ, "2026-09-07"), ...woche(VZ, "2026-09-14"), ...woche(VZ, "2026-09-21"), ...woche(VZ, "2026-09-28").slice(0, 3), ...woche(VZ, "2026-10-05")];
  const nw = (monat, s = sd) => { const k = azkVormonatAuto({ monat, name: VZ.name, sd: s, einsaetze: EINS, maId: VZ.id, mitAufbau: true });
    return nachweisMonat({ monat, name: VZ.name, sd: s, einsaetze: EINS, azkVormonat: k.vormonat, azkVormonatAufbau: k.vormonatAufbau, azkBezahlbar: k.bezahlbar }); };
  it("September : 18 Tage × 11 h = 198 h → 30 h Aufbau einbehalten (−480 €)", () => {
    const n = nw("2026-09");
    expect(n.azk.aufbau).toBe(30); expect(n.lohnkosten.azkAuszahlung.aufbauEuro).toBe(480);
  });
  it("Oktober : keine Auszahlung des September-Aufbaus ; 55 h gegen 168 → Abbau 30 h aus dem Konto bezahlt (+480 €), NEU 0", () => {
    const n = nw("2026-10");
    expect(n.azk.ausgezahlt).toBe(0); expect(n.azk.abbau).toBe(30); expect(n.azk.neu).toBe(0);
    expect(n.lohnkosten.azkAuszahlung.vormonatEuro).toBe(0); expect(n.lohnkosten.azkAuszahlung.abbauEuro).toBe(480);
  });
  it("der Lohn-Monat sagt dieselbe Zahl (Abbau aus dem Saldo, auch wenn die Probe ihn nicht kennt)", () => {
    const karte = azkAuszahlungJeMa({ monat: "2026-10", sd, einsaetze: EINS, merk: {}, azkKorrekturen: [], personal: [VZ] });
    const res = berechneLohnMonat({ einsaetze: EINS, sd, konfig: { nurBestaetigt: false }, monat: "2026-10", azkAuszahlungJeMa: karte });
    expect(res.rows[0].azkAuszahlung).toBe(480);
  });
  it("Standard (ohne Feld) : der September-Aufbau steht im Oktober zur Auszahlung an (Entscheid B vom 05.11.2026) — der Abbau verbraucht ihn zuerst", () => {
    expect(nw("2026-10").azk.vormonatAufbau).toBe(0);
    const std = nw("2026-10", normSd(roh()));
    expect(std.azk.vormonatAufbau).toBe(30); expect(std.azk.abbau).toBe(30); expect(std.azk.ausgezahlt).toBe(0); expect(std.azk.neu).toBe(0);
    expect(nw("2026-10", normSd(roh({ azkImKontoAb: "aus" }))).azk.vormonatAufbau).toBe(30);
  });
});

describe("⑥ kein 8-h-Boden (Nachweise : 2-h-Schichten mit 2 h bezahlt)", () => {
  const rows = [{ date: "2026-10-27", L: { netMin: 120, rate: 15 } }];
  it("ab 01.09.2026 keine Aufstockung ; « aus » : der Boden vom 22.10.2026", () => {
    expect(mindestJeTag(rows, { sd: {} }).eur).toBe(0);
    expect(R2(mindestJeTag(rows, { sd: { mindestAusAb: "aus" } }).eur)).toBe(90);
  });
});
