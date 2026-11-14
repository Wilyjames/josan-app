// ============================================================
//  LAUF 4 · Mineur C.aud-stat (FIN audit statistik, 07.11 05:45Z) —
//  « Kosten / Erlös je Mitarbeiterstunde » (WirtschaftCockpit.jsx:536,
//  wirtschaft.js:1467) divisait un Lohn calculé sur les minutes POINTÉES
//  (R2 : Zeitbefund, décompte du Lohn-Manager, porte de la paie) par les
//  minutes du PLAN (`e.net`). Les heures se lisent désormais là où le Lohn
//  les a lues : `geld.netBy` (0 pour une Schicht que la paie ne compte pas).
//  Données inventées.
// ============================================================
import "../../../__tests__/_ln-konformitaet-aus.js";
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { normSd } from "../../../lib/lohn.js";
import { buildGeld } from "../../../lib/geld.js";
import { zaehltMit } from "../../lohn/logic.js";
import { befundKarte } from "../../zeitbefund/leser.js";
import { zeitbefundId } from "../../zeitbefund/logic.js";
import { einsatzKennzahlenJeBaustelle } from "../wirtschaft.js";

const NAME = "Testd Delta";
const SD = normSd({ mitarbeiter: [{ id: "x-d", name: NAME, vertrag: "vollzeit_168" }],
  loehne: { "x-d": { std: 20 } }, zuschlaege: { feiertage: [], regeln: [] } });
const TAG = "KW37-2026";
const DATA = { stammdaten: SD, weeks: [{ tag: TAG, monday: new Date(2026, 8, 7).toISOString(),
  blocks: [{ titles: ["AUD-Baustelle-2"], days: [{ uhrzeit: "07:00-15:00", status: "Erfolgreich" }],
    pers: [{ perDay: [{ gemeldet: NAME, status: "Erfolgreich" }] }] }] }] };
const IST = { [`${TAG}_0_0_0`]: { von: "07:00", bis: "15:00", st: "ok", ts: "2026-09-07T15:00:00Z" } };
const ZUSATZ = { [zeitbefundId({ tag: "2026-09-07", person: { name: NAME } })]: {
  korrekturen: [{ id: "k-aud-1", art: "abrechnung", minuten: 300, kategorie: "sonstiges", text: "Audit",
    akteur: "lohn", rolle: "lohn", ts: "2026-09-08T08:00:00Z", version: 1 }] } };
const ANKER = new Date("2026-09-20T12:00:00");
const KEY = "aud-baustelle-2";
const lohn = (g) => Object.values(g.lohnBy).reduce((s, x) => s + x, 0);
const kennzahlen = (g) => einsatzKennzahlenJeBaustelle({ einsaetze: g.all, periode: "monat", anker: ANKER, netBy: g.netBy });

describe("Mineur Statistik · les heures « je Mitarbeiterstunde » sont celles du Lohn", () => {
  it("décompte du Lohn-Manager 300 min : 100 € de Lohn sur 5 h = 20 €/h (le plan dirait moins)", () => {
    const g = buildGeld(DATA, {}, { ist: IST, befund: befundKarte({ ist: IST, zusatz: ZUSATZ }) });
    expect(lohn(g)).toBeCloseTo(100, 2);
    const planStunden = g.all.reduce((s, e) => s + e.net / 60, 0);
    expect(planStunden).toBeGreaterThan(5);           // le plan : la Schicht entière
    expect(kennzahlen(g).stunden[KEY]).toBe(5);       // les minutes payées
    expect(Math.round(lohn(g) / kennzahlen(g).stunden[KEY] * 100) / 100).toBe(20);
  });
  it("« nur bestätigt » : la Schicht que la paie ne compte pas n'apporte aucune heure", () => {
    const konfig = { nurBestaetigt: true }, statusMap = new Map();
    const g = buildGeld(DATA, {}, { ist: IST, lohnZaehlt: (e) => zaehltMit(e, konfig, statusMap) });
    expect(lohn(g)).toBe(0);
    expect(kennzahlen(g).stunden[KEY] || 0).toBe(0);
    expect(kennzahlen(g).unbestaetigt[KEY] || 0).toBe(einsatzKennzahlenJeBaustelle({ einsaetze: g.all, periode: "monat", anker: ANKER }).unbestaetigt[KEY] || 0);
  });
  it("sans netBy : l'ancien calcul (minutes du plan), inchangé", () => {
    const g = buildGeld(DATA, {}, { ist: IST });
    const k = einsatzKennzahlenJeBaustelle({ einsaetze: g.all, periode: "monat", anker: ANKER });
    expect(k.stunden[KEY]).toBeCloseTo(g.all.reduce((s, e) => s + e.net / 60, 0), 6);
  });
  it("le cockpit passe geld.netBy", () => {
    const src = readFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "components", "WirtschaftCockpit.jsx"), "utf8");
    expect(src).toMatch(/einsatzKennzahlenJeBaustelle\(\{[^}]*netBy:\s*geld\.netBy/);
  });
});
