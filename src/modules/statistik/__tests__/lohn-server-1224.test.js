// 24.12.2026 (COORD, 17:56) — la somme des Lohnkosten refaite par le serveur : le paquet `rechner.gen.js` rend, au centime, ce que l'écran dépose ;
//  un mois calculé avec ses seules semaines = le mois calculé avec toute l'année ; l'année de l'écran = la somme des mois. Monde de démonstration, inventé.
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { MEM, setDemo, sSet, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { demoData } from "../../../lib/demoData.js";
import { packWeek, unpackWeek } from "../../../lib/woche.js";
import { normSd } from "../../../lib/lohn.js";
import { normFin, buildGeld } from "../../../lib/geld.js";
import { rentabilitaetGesamt, mitFirmenSeaue, lohnOhneSatz } from "../firmenkosten.js";
import { firmenQuellenLesen } from "../firmenQuellen.js";
import { lohnQuellenLesen } from "../lohnPforte.js";
import { agregatVon } from "../lohnkosten.js";
import { LOHN_SERVER_QUELLEN, planFenster, wochenDesMonats, ohneSatzGrund } from "../lohnServer1224.js";
import * as PAKET from "../../../../supabase/functions/lohnkosten-rechnen/rechner.gen.js";
import { buendel } from "../../../../scripts/lohn-server-buendel-1224.mjs";

const HEUTE = "2026-10-26";
let D, wochen, werte, monate;
const montag = (w) => { const m = /^(\d{2})\.(\d{2})-(\d{2})\.(\d{2})\.(\d{2})$/.exec(w.tag) || []; return `20${m[5]}-${m[2]}-${m[1]}`; };
const summe = (a) => Object.values(a).reduce((x, y) => x + y, 0);
const ohneNull = (a) => Object.fromEntries(Object.entries(a).filter(([, v]) => v !== 0).sort(([x], [y]) => x.localeCompare(y)));
const paket = (monat, l = wochen) => PAKET.rechnen({ monat, werte, wochen: l, karte: {}, heute: HEUTE });
const schirm = async (periode, anker) => {
  const weeks = wochen.map(unpackWeek), sd = normSd(D.stammdaten), data = { weeks, stammdaten: sd }, lq = await lohnQuellenLesen(sGet, data);
  const geld = buildGeld(data, normFin(null), { fuelwk: {}, rechnreg: { rows: [] }, ist: werte["state:ist"] || {}, befund: lq.befund, lohnZaehlt: lq.lohnZaehlt });
  const res = rentabilitaetGesamt({ geld, st: { alleKosten: [] }, periode, anker });
  return agregatVon(res.zeilen, mitFirmenSeaue(res, { geld, sd, quellen: await firmenQuellenLesen(), periode, anker, ist: werte["state:ist"] || {}, befund: lq.befund }).lohnSeaue);
};

beforeAll(async () => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(`${HEUTE}T10:00:00.000Z`));
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setVerlaufAkteur({ name: "Lohn Probe", rolle: "Lohn" });
  D = demoData(); const [A, B] = D.stammdaten.mitarbeiter;
  for (const m of [A, B]) { m.eintritt = "2024-01-01"; m.vertrag = "vollzeit"; D.stammdaten.loehne = { ...(D.stammdaten.loehne || {}), [m.id]: { ...((D.stammdaten.loehne || {})[m.id] || {}), std: 20.37 } }; }
  wochen = D.weeks.map(packWeek);
  werte = Object.fromEntries(LOHN_SERVER_QUELLEN.map((k) => [k, null]));
  Object.assign(werte, { "app:stammdaten": D.stammdaten, "state:lohnsaetze": { loehne: D.stammdaten.loehne },
    "state:antraege": [{ id: "ur", name: A.name, maId: A.id, typ: "urlaub", status: "genehmigt", von: "2026-10-06", bis: "2026-10-07" }],
    "state:buero": [{ id: "bu", maId: B.id, datum: "2026-10-06", von: "08:00", bis: "13:00", stunden: 5, geprueft: true }, { id: "weg", maId: B.id, datum: "2026-10-07", von: "08:00", bis: "13:00", stunden: 5, geprueft: true, geloescht: true }] });
  for (const [k, v] of Object.entries(werte)) if (v != null) await sSet(k, v);
  monate = [...new Set(D.weeks.map((w) => montag(w).slice(0, 7)))].filter((m) => /^2026/.test(m));
}, 120000);
afterAll(() => { vi.useRealTimers(); setDemo(false); });

describe("die Summe der Lohnkosten, vom Server gerechnet", () => {
  it("das Paket ist aus dem heutigen Quelltext gebaut (sonst : node scripts/lohn-server-buendel-1224.mjs)", async () => {
    expect((await buendel()) === fs.readFileSync("supabase/functions/lohnkosten-rechnen/rechner.gen.js", "utf8")).toBe(true);
  }, 120000);
  it("je Monat : auf den Cent, was der Schirm ablegt, mit Urlaub und Büro", async () => {
    let gesamt = 0;
    for (const m of monate) { const r = await paket(m), s = await schirm("monat", `${m}-15`); expect(ohneNull(r.perioden[m]), m).toEqual(ohneNull(s)); gesamt += summe(s); }
    expect(gesamt).toBeGreaterThan(0);
    const okt = (await paket("2026-10")).perioden["2026-10"];
    expect(okt["#ohneBaustelle:kategorien"]).toBeGreaterThan(0); expect(okt["#ohneBaustelle:buero"]).toBe(5 * 2037);
  }, 120000);
  it("ein Planname ohne gleiche Akte bricht die Rechnung nicht ab (25.12.2026 : ein leeres Modul im Paket, « is not a function »)", async () => {
    const sd = structuredClone(werte["app:stammdaten"]); for (const m of sd.mitarbeiter) m.name = `${m.name} Zusatz`;
    const r = await PAKET.rechnen({ monat: "2026-10", werte: { ...werte, "app:stammdaten": sd }, wochen, karte: {}, heute: HEUTE });
    expect(r.einsaetze).toBeGreaterThan(0);
  }, 120000);
  it("je Woche : dasselbe wie der Schirm", async () => {
    const r = await paket("2026-10"); let n = 0;
    for (const t of wochenDesMonats("2026-10")) { const [k] = Object.entries(r.perioden).filter(([x]) => /W/.test(x))[n++]; const s = await schirm("woche", t); expect(ohneNull(r.perioden[k]), k).toEqual(ohneNull(s)); }
    expect(n).toBe(5);
  }, 120000);
  it("nur die Wochen des Fensters : derselbe Monat", async () => {
    const f = planFenster("2026-10", D.stammdaten), nah = D.weeks.filter((w) => montag(w) >= f.von && montag(w) <= f.bis).map(packWeek);
    expect((await paket("2026-10", nah)).perioden).toEqual((await paket("2026-10")).perioden);
  }, 120000);
  it("das Jahr des Schirms = die Summe der Monate, je Baustelle und je Posten ohne Baustelle", async () => {
    const jahr = {}; for (let m = 1; m <= 12; m++) for (const [k, v] of Object.entries((await paket(`2026-${String(m).padStart(2, "0")}`)).perioden[`2026-${String(m).padStart(2, "0")}`])) jahr[k] = (jahr[k] || 0) + v;
    expect(ohneNull(jahr)).toEqual(ohneNull(await schirm("jahr", "2026-06-15")));
  }, 120000);
  it("eine fehlende Quelle : keine Summe", async () => {
    await expect(PAKET.rechnen({ monat: "2026-10", werte: { ...werte, "state:lohnsaetze": null }, wochen, karte: {}, heute: HEUTE })).rejects.toThrow("Lohnsätze");
    const ohne = { ...werte }; delete ohne["state:ist"];
    await expect(PAKET.rechnen({ monat: "2026-10", werte: ohne, wochen, karte: {}, heute: HEUTE })).rejects.toThrow("Quelle nicht übergeben");
  });
  it("ohne Stundensatz : je Grund gezählt, zusammen dieselbe Zahl, kein Name", () => {
    const P = (id, name, x = {}) => ({ id, name, vertrag: "vollzeit_168", ...x });
    const sd = normSd({ mitarbeiter: [P("a", "Probe Eins"), P("b", "Probe Zwei", { einsatzbereich: "buero" }), P("c", "Probe Drei")], loehne: { c: { std: 15 } } });
    const e = (id, name) => ({ id, name, date: "2026-10-06" });
    const geld = { all: [e(1, "Probe Eins"), e(2, "probe  eins"), e(3, "Probe Zwei"), e(4, "Probe Drei"), e(5, "Probe Fremd"), { ...e(6, "Probe Vier"), date: "2026-09-06" }, e(7, "Probe Null")],
      netBy: { 1: 480, 2: 480, 3: 480, 4: 480, 5: 480, 6: 480, 7: 0 }, rateBy: {} };
    const f = { periode: "monat", anker: "2026-10-15" }, g = ohneSatzGrund(geld, sd, { ...f, heute: "2026-12-25" });
    expect(g).toEqual({ schreibweise: 0, geloescht: 0, firma: 0, platzhalter: 0, unbekannt: 1, spaeter: 1, buero: 1, leer: 1 });
    expect(Object.values(g).reduce((x, y) => x + y, 0)).toBe(lohnOhneSatz(geld, f));
  });
});
