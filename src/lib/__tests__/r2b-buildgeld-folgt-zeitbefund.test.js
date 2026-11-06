// ============================================================
//  LAUF 4 · R2 (audit remontée) — banc de CORRECTION, chemin RÉEL de la
//  Statistik : `buildGeld` (StatistikBereich.jsx / firmenkosten.js).
//  Le banc de l'auditeur (r2-statistik-ignoriert-…) refait l'ancien calcul
//  (`lohnVoll(…, IST[e.id])`) à la main : aucune correction ne peut le faire
//  passer au vert. Celui-ci appelle `buildGeld` avec ce que la Statistik
//  possède (`befund`, et la porte de la paie `lohnZaehlt`).
//  Données inventées.
// ============================================================
import "../../__tests__/_ln-konformitaet-aus.js";
import { describe, it, expect } from "vitest";
import { normSd } from "../lohn.js";
import { allEinsaetze } from "../woche.js";
import { dayDate } from "../dates.js";
import { buildGeld } from "../geld.js";
import { berechneLohnMonat, zaehltMit } from "../../modules/lohn/logic.js";
import { befundKarte } from "../../modules/zeitbefund/leser.js";
import { zeitbefundId } from "../../modules/zeitbefund/logic.js";

const NAME = "Testd Delta";
const SD = normSd({ mitarbeiter: [{ id: "x-d", name: NAME, vertrag: "vollzeit_168" }],
  loehne: { "x-d": { std: 20 } }, zuschlaege: { feiertage: [], regeln: [] } });
const TAG = "KW37-2026";
const DATA = { stammdaten: SD, weeks: [{ tag: TAG, monday: new Date(2026, 8, 7).toISOString(),
  blocks: [{ titles: ["AUD-Baustelle-2"], days: [{ uhrzeit: "07:00-15:00", status: "Erfolgreich" }],
    pers: [{ perDay: [{ gemeldet: NAME, status: "Erfolgreich" }] }] }] }] };
const EINS = allEinsaetze(DATA).map((e) => ({ ...e, date: dayDate(e.monday, e.tag) }));
const IST = { [`${TAG}_0_0_0`]: { von: "07:00", bis: "15:00", st: "ok", ts: "2026-09-07T15:00:00Z" } };
const ZUSATZ = { [zeitbefundId({ tag: "2026-09-07", person: { name: NAME } })]: {
  korrekturen: [{ id: "k-aud-1", art: "abrechnung", minuten: 300, kategorie: "sonstiges", text: "Audit",
    akteur: "lohn", rolle: "lohn", ts: "2026-09-08T08:00:00Z", version: 1 }] } };
const summe = (g) => Object.values(g.lohnBy).reduce((s, x) => s + x, 0);

describe("R2 · buildGeld (Statistik) = paie", () => {
  it("le décompte du Lohn-Manager (300 min) fait le Lohn du chantier", () => {
    const befund = befundKarte({ ist: IST, zusatz: ZUSATZ });
    const paie = berechneLohnMonat({ einsaetze: EINS, sd: SD, konfig: { nurBestaetigt: false }, ist: IST, befund, monat: "2026-09" }).summe.brutto;
    expect(paie).toBe(100);
    expect(summe(buildGeld(DATA, {}, { ist: IST, befund }))).toBeCloseTo(paie, 2);
  });
  it("« nur bestätigt » : la Schicht non confirmée ne coûte rien, comme en paie", () => {
    const konfig = { nurBestaetigt: true }, statusMap = new Map();
    const paie = berechneLohnMonat({ einsaetze: EINS, sd: SD, konfig, ist: IST, statusMap, monat: "2026-09" }).summe.brutto;
    expect(paie).toBe(0);
    const g = buildGeld(DATA, {}, { ist: IST, lohnZaehlt: (e) => zaehltMit(e, konfig, statusMap) });
    expect(summe(g)).toBeCloseTo(paie, 2);
    expect(g.valid.length).toBe(1);   // la Schicht reste un Einsatz (Tage, Erlös) — seul son Lohn tombe
  });
  it("sans befund ni lohnZaehlt : l'ancien calcul, inchangé (150 €)", () => {
    expect(summe(buildGeld(DATA, {}, { ist: IST }))).toBeCloseTo(150, 2);
  });
});

import { lohnPforte } from "../../modules/statistik/lohnPforte.js";
describe("R2b · la porte ne juge que la Bestätigung", () => {
  it("une Schicht future reste un coût (bisTag effacé)", () => {
    const g = buildGeld(DATA, {}, { ist: IST, lohnZaehlt: lohnPforte({ nurBestaetigt: false, bisTag: "2026-09-01" }, null) });
    expect(summe(g)).toBeCloseTo(150, 2);
  });
  it("une Schicht non comptée n'a ni minutes ni taux (pas de plancher 8 h)", () => {
    const g = buildGeld(DATA, {}, { ist: IST, lohnZaehlt: () => false });
    const id = EINS[0].id;
    expect(g.netBy[id]).toBe(0);
    expect(id in g.rateBy).toBe(false);
  });
});
