// ============================================================
//  AUDIT REMONTÉE (LAUF 4, 06.11.2026) · R2 — LA STATISTIK NE VOIT PAS LE
//  DÉCOMPTE DU LOHN-MANAGER (ni le filtre « nur bestätigt »).
//
//  Paie   : lohn/logic.js berechneLohnMonat → karte.istFuer(e) → istMitAbrechnung
//           (zeitbefund/abrechnung.js:746) : les minutes décomptées par le
//           Lohn-Manager (state:zeitbefunde, korrekturen art « abrechnung ») priment.
//  Statistik : StatistikBereich.jsx:266 buildGeld(data, fin, { ist }) →
//           lib/geld.js:488 `lohnVoll(sd, e, e.date, istMap[e.id])` — Ist BRUT,
//           sans Zeitbefund ; le `befund` n'y sert qu'à l'AZK (firmenkosten.js:120).
//  Attendu : le coût salarial d'une Schicht en Statistik = son euro en paie.
//  Données inventées. TZ=Europe/Berlin npx vitest run <ce fichier>
// ============================================================
import "../_ln-konformitaet-aus.js";
import { describe, it, expect } from "vitest";
import { normSd, lohnVoll } from "../../lib/lohn.js";
import { allEinsaetze } from "../../lib/woche.js";
import { dayDate } from "../../lib/dates.js";
import { berechneLohnMonat } from "../../modules/lohn/logic.js";
import { befundKarte } from "../../modules/zeitbefund/leser.js";
import { zeitbefundId } from "../../modules/zeitbefund/logic.js";

const NAME = "Testd Delta";
const SD = normSd({ mitarbeiter: [{ id: "x-d", name: NAME, vertrag: "vollzeit_168" }],
  loehne: { "x-d": { std: 20 } }, zuschlaege: { feiertage: [], regeln: [] } });
const TAG = "KW37-2026";
const DATA = { weeks: [{ tag: TAG, monday: new Date(2026, 8, 7).toISOString(),
  blocks: [{ titles: ["AUD-Baustelle-2"], days: [{ uhrzeit: "07:00-15:00", status: "Erfolgreich" }],
    pers: [{ perDay: [{ gemeldet: NAME, status: "Erfolgreich" }] }] }] }] };
const EINS = allEinsaetze(DATA).map((e) => ({ ...e, date: dayDate(e.monday, e.tag) }));
const IST = { [`${TAG}_0_0_0`]: { von: "07:00", bis: "15:00", st: "ok", ts: "2026-09-07T15:00:00Z" } };
// Le Lohn-Manager décompte 5 h (300 min) au lieu de l'Ist.
const ZUSATZ = { [zeitbefundId({ tag: "2026-09-07", person: { name: NAME } })]: {
  korrekturen: [{ id: "k-aud-1", art: "abrechnung", minuten: 300, kategorie: "sonstiges", text: "Audit",
    akteur: "lohn", rolle: "lohn", ts: "2026-09-08T08:00:00Z", version: 1 }] } };

describe("R2 · Statistik = Paie pour une Schicht décomptée par le Lohn-Manager", () => {
  it("la paie suit le décompte (300 min) — décor sain", () => {
    const befund = befundKarte({ ist: IST, zusatz: ZUSATZ });
    const r = berechneLohnMonat({ einsaetze: EINS, sd: SD, konfig: { nurBestaetigt: false }, ist: IST, befund, monat: "2026-09" });
    expect(r.rows[0].netMin).toBe(300);
    expect(r.rows[0].brutto).toBe(100);
  });
  it("la Statistik (chemin geld.js:488) donne le même euro", () => {
    const befund = befundKarte({ ist: IST, zusatz: ZUSATZ });
    const paie = berechneLohnMonat({ einsaetze: EINS, sd: SD, konfig: { nurBestaetigt: false }, ist: IST, befund, monat: "2026-09" }).summe.brutto;
    const stat = EINS.reduce((s, e) => s + lohnVoll(SD, e, e.date, IST[e.id]).total, 0);
    expect(stat, "Lohnkosten Statistik vs Brutto paie").toBeCloseTo(paie, 2);
  });
  it("mode « nur bestätigt » : une Schicht non confirmée n'est pas payée — la Statistik la compte-t-elle ?", () => {
    const paie = berechneLohnMonat({ einsaetze: EINS, sd: SD, konfig: { nurBestaetigt: true }, ist: IST, statusMap: new Map(), monat: "2026-09" }).summe.brutto;
    const stat = EINS.reduce((s, e) => s + lohnVoll(SD, e, e.date, IST[e.id]).total, 0);
    expect(stat, "Statistik compte une Schicht que la paie ne paie pas").toBeCloseTo(paie, 2);
  });
});
