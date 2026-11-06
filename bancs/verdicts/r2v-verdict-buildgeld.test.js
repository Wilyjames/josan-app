// VERDICT R2 (auditeur) : la Statistik, appelée COMME L'ÉCRAN (StatistikBereich.jsx :
// buildGeld(data, fin, { ist, befund, lohnZaehlt })), rend le même euro que la paie.
import "../_ln-konformitaet-aus.js";
import { describe, it, expect } from "vitest";
import { normSd } from "../../lib/lohn.js";
import { buildGeld } from "../../lib/geld.js";
import { allEinsaetze } from "../../lib/woche.js";
import { dayDate } from "../../lib/dates.js";
import { berechneLohnMonat } from "../../modules/lohn/logic.js";
import { lohnPforte } from "../../modules/statistik/lohnPforte.js";
import { befundKarte } from "../../modules/zeitbefund/leser.js";
import { zeitbefundId } from "../../modules/zeitbefund/logic.js";

const NAME = "Testd Delta";
const sd = normSd({ mitarbeiter: [{ id: "x-d", name: NAME, vertrag: "vollzeit_168" }], loehne: { "x-d": { std: 20 } }, zuschlaege: { feiertage: [], regeln: [] } });
const TAG = "KW37-2026";
const mk = (tage) => ({ weeks: [{ tag: TAG, monday: new Date(2026, 8, 7).toISOString(), blocks: [{ titles: Array(7).fill("AUD-B2"),
  days: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? { uhrzeit: "07:00-15:00", status: "Erfolgreich" } : {})),
  pers: [{ perDay: Array.from({ length: 7 }, (_, d) => (tage.includes(d) ? { gemeldet: NAME, status: "Erfolgreich" } : {})) }] }] }], stammdaten: sd });
const IST = { [`${TAG}_0_0_0`]: { von: "07:00", bis: "15:00", st: "ok", ts: "2026-09-07T15:00:00Z" }, [`${TAG}_0_1_0`]: { von: "06:00", bis: "16:00", st: "ok", ts: "2026-09-08T16:00:00Z" } };
const ZUSATZ = { [zeitbefundId({ tag: "2026-09-07", person: { name: NAME } })]: { korrekturen: [{ id: "k1", art: "abrechnung", minuten: 300, kategorie: "sonstiges", text: "A", akteur: "l", rolle: "lohn", ts: "2026-09-08T08:00:00Z", version: 1 }] } };
const stat = (data, opts) => { const g = buildGeld(data, {}, { ist: IST, ...opts }); return Object.values(g.lohnBy).reduce((s, v) => s + v, 0); };
const paie = (data, konfig, statusMap, befund) => berechneLohnMonat({ einsaetze: allEinsaetze(data).map((e) => ({ ...e, date: dayDate(e.monday, e.tag) })), sd, konfig, ist: IST, befund, statusMap, monat: "2026-09" }).summe.brutto;

describe("VERDICT R2 · Statistik (chemin de l'écran) = paie", () => {
  it("décompte Lohn-Manager sur un jour + Ist brut l'autre jour", () => {
    const data = mk([0, 1]); const befund = befundKarte({ ist: IST, zusatz: ZUSATZ });
    const K = { nurBestaetigt: false };
    expect(stat(data, { befund, lohnZaehlt: lohnPforte(K, null) })).toBeCloseTo(paie(data, K, null, befund), 2);
  });
  it("nur bestätigt : rien de confirmé → 0 € des deux côtés", () => {
    const data = mk([0, 1]); const befund = befundKarte({ ist: IST, zusatz: ZUSATZ });
    const K = { nurBestaetigt: true };
    expect(stat(data, { befund, lohnZaehlt: lohnPforte(K, new Map()) })).toBeCloseTo(paie(data, K, new Map(), befund), 2);
    expect(paie(data, K, new Map(), befund)).toBe(0);
  });
  it("nur bestätigt : un jour confirmé → même euro", () => {
    const data = mk([0, 1]); const befund = befundKarte({ ist: IST, zusatz: ZUSATZ });
    const K = { nurBestaetigt: true }; const sm = new Map([[`${TAG}_0_1_0`, { st: "bestaetigt" }]]);
    expect(stat(data, { befund, lohnZaehlt: lohnPforte(K, sm) })).toBeCloseTo(paie(data, K, sm, befund), 2);
    expect(paie(data, K, sm, befund)).toBeGreaterThan(0);
  });
  it("sans befund ni porte (autres appelants) : comportement d'avant inchangé", () => {
    const data = mk([0]);
    expect(stat(data, {})).toBeCloseTo(150, 2);
  });
});
