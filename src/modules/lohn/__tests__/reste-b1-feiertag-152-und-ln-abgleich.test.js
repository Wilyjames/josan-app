// ============================================================
//  RESTE-NON-FAIT-1112 · B1 (clause 152, Wortlaut l.1447) — PREUVE
//  (M2.reste-partiel, 12.11.2026). Lecture seule de la paie : rien n'est changé.
//  Wortlaut, mot pour mot :
//    « il est payer si et seulement si il travaille ce jour la » — « non c est
//      payer avec zuschlag si le travail a ete geleistet pour tous..mais pour
//      le buro c est payer » (19.08.2026) →
//    ① CHANTIER, travaillé ce jour-là → heures effectuées + Feiertagszuschlag ;
//    ② CHANTIER, PAS travaillé → RIEN, « Vollzeit comprise » ;
//    ③ BÜRO → PAYÉ, travaillé ou non.
//  LE DOUTE (RESTE-NON-FAIT-1112 B, l.1447) : lib/lnAbgleich.js:21 dit
//  « Feiertag nicht gearbeitet : 8 h für Vollzeit ». Ce banc établit les DEUX
//  régimes tels qu'ils vivent dans la prod 33a (lohn/nachweis.js
//  kategorienAusDaten, la seule porte qui écrit la journée de férié) :
//   · AVANT le Stichtag `feiertagBezahltAb` (défaut 01.09.2026) : la clause 152
//     mot pour mot, ①②③ ;
//   · À PARTIR du Stichtag : la décision du propriétaire du 04.11.2026
//     (LN-ABGLEICH, « 3 paye », alignement sur les Lohnnachweise réels ;
//     docs/AUTOPILOT/VT2609/LAUF-4/PAIE-REELLE-CONSTAT.md l.29 et l.44)
//     REMPLACE ② pour le seul Vollzeit : 8 h au Grundlohn ; jamais Teilzeit
//     ni Minijob au chantier ; ① et ③ inchangés.
//  Le banc ne tranche rien : il fige ce que l'app fait, et le dit.
//  NB : le Vollzeit est écrit `vertrag: "vollzeit"` (lib/vertrag.js
//  istVollzeit) — pas `vertragsart`, que la porte ne lit pas.
//  Données inventées.
// ============================================================
import { describe, it, expect } from "vitest";
import { kategorienAusDaten } from "../nachweis.js";

const VZ = { id: "vz", name: "P-B1-VOLLZEIT", vertrag: "vollzeit" };
const TZ = { id: "tz", name: "P-B1-TEILZEIT", vertrag: "teilzeit_80" };
const MJ = { id: "mj", name: "P-B1-MINIJOB", vertrag: "geringfuegig_36" };
const einsatz = (ma, iso) => ({ id: "e-" + ma.id, name: ma.name, date: new Date(iso + "T00:00:00"), wirk: { zaehlt: true } });
const bueroTag = (ma, datum) => ({ maId: ma.id, datum, stunden: 6, geprueft: true });
const feiertagZeilen = (out) => out.filter((k) => k.kuerzel === "Feiertag");

// 01.05.2026 (vendredi) : AVANT le Stichtag. 25.12.2026 (vendredi) : APRÈS.
const ALT = { monat: "2026-05", tag: "2026-05-01", bueroTag: "2026-05-04" };
const NEU = { monat: "2026-12", tag: "2026-12-25", bueroTag: "2026-12-21" };
const lauf = (z, ma, extra = {}) => kategorienAusDaten({ monat: z.monat, ma, feiertage: [z.tag], sd: {}, ...extra });

describe("B1 · clause 152 — avant le Stichtag feiertagBezahltAb : mot pour mot", () => {
  it("② chantier, pas travaillé → RIEN, Vollzeit comprise", () => {
    for (const ma of [VZ, TZ, MJ]) expect(feiertagZeilen(lauf(ALT, ma))).toEqual([]);
  });
  it("① chantier, travaillé ce jour-là → aucune journée en plus (ses heures + FZ le paient)", () => {
    for (const ma of [VZ, TZ, MJ]) expect(feiertagZeilen(lauf(ALT, ma, { einsaetze: [einsatz(ma, ALT.tag)] }))).toEqual([]);
  });
  it("③ Büro → payé, non travaillé", () => {
    expect(feiertagZeilen(lauf(ALT, VZ, { buero: [bueroTag(VZ, ALT.bueroTag)] })))
      .toEqual([expect.objectContaining({ datum: ALT.tag, stunden: 8, buero: true })]);
  });
});

describe("B1 · à partir du Stichtag : décision du propriétaire du 04.11.2026 (LN-ABGLEICH) — remplace ② pour le Vollzeit seul", () => {
  it("chantier, Vollzeit, pas travaillé → 8 h (décision 04.11)", () => {
    expect(feiertagZeilen(lauf(NEU, VZ))).toEqual([expect.objectContaining({ datum: NEU.tag, stunden: 8 })]);
    expect(feiertagZeilen(lauf(NEU, VZ))[0].buero).toBeUndefined();
  });
  it("chantier, Teilzeit et Minijob, pas travaillé → RIEN (② tient)", () => {
    expect(feiertagZeilen(lauf(NEU, TZ))).toEqual([]);
    expect(feiertagZeilen(lauf(NEU, MJ))).toEqual([]);
  });
  it("① travaillé → aucune journée en plus, pour tous", () => {
    for (const ma of [VZ, TZ, MJ]) expect(feiertagZeilen(lauf(NEU, ma, { einsaetze: [einsatz(ma, NEU.tag)] }))).toEqual([]);
  });
  it("③ Büro → payé (hors Minijob)", () => {
    expect(feiertagZeilen(lauf(NEU, TZ, { buero: [bueroTag(TZ, NEU.bueroTag)] })))
      .toEqual([expect.objectContaining({ datum: NEU.tag, buero: true })]);
  });
  it("le Stichtag est réglable : reporté au 01.01.2027, la clause 152 ② vaut aussi en décembre 2026", () => {
    expect(feiertagZeilen(kategorienAusDaten({ monat: NEU.monat, ma: VZ, feiertage: [NEU.tag], sd: { feiertagBezahltAb: "2027-01-01" } }))).toEqual([]);
  });
});
