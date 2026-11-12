// ============================================================
//  D2 — 26.10.2026 · DÉCISION DE LE PROPRIÉTAIRE : « forcer la résolution ».
//  Une Schicht PASSÉE, confirmée, dont l'Einsatzleitung n'a pas constaté la
//  Durchführung (constat « offen ») et sans pointage (Ist-Zeit), n'est PAS
//  payée tant que ce n'est pas tranché. Un pointage suffit à la payer.
//
//  Dernier mois payé : septembre 2026 → Stichtag 01.10.2026. Une Schicht
//  d'avant garde la paie d'avant, au centime. Une Schicht d'aujourd'hui ou à
//  venir reste dans la projection : on ne constate pas l'avenir.
//  Une seule autorité (`lib/lohn.js#konstatOffen`) : paie, Stundenzettel,
//  coût par chantier, Statistik et bandeau du plan lisent la même réponse.
// ============================================================
import "../../../__tests__/_ln-konformitaet-aus.js";   // LN-KONFORMITÄT 05.11.2026 : geeicht vor dem Rejeu der Nachweise (die sechs neuen Regeln aus)
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { lohnVoll, statusWirkung, konstatOffen, KONSTAT_PFLICHT_AB, KONSTAT_OFFEN } from "../../../lib/lohn.js";
import { nachweisMonat } from "../nachweis.js";
import { berechneLohnMonat, lohnkostenJeBaustelle } from "../logic.js";
import { setDurchfuehrung } from "../../../lib/woche.js";
import { welt, einsaetzeVon } from "./e2b-welt.js";

const NAME = "P-D2";
const SD = { mitarbeiter: [{ id: "u1", name: NAME, vertrag: "teilzeit_80" }], loehne: { u1: { std: 18 } } };
// Montag + Tag : un mardi 07:00-15:00 (450 min nettes), sans fenêtre de majoration.
const schicht = (monday, { durchgefuehrt, status = "", id } = {}) => {
  const d = new Date(monday); d.setDate(d.getDate() + 1);
  const e = { id: id || "d2-" + monday.getTime() + "-" + status, name: NAME, date: d, monday, tag: 1, funktion: "100 SI",
    von: "07:00", bis: "15:00", net: 450, uhrzeit: "07:00-15:00", baustelle: "P-D2",
    status, wirk: statusWirkung(status) };
  if (durchgefuehrt !== undefined) { e.durchgefuehrt = durchgefuehrt; e.konstatOffen = !durchgefuehrt; }   // ce que pose weekEinsaetze, état chargé
  return e;
};
const SEPT = new Date(2026, 8, 28);   // mardi 29.09 — mois payé
const OKT = new Date(2026, 9, 12);    // mardi 13.10 — passé
const NOV = new Date(2026, 10, 2);    // mardi 03.11 — à venir
const IST = { von: "07:00", bis: "13:00", st: "ok" };
const GRUND = 135;                    // 450 min × 18 €

beforeEach(() => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-10-26T10:00:00.000Z")); });
afterEach(() => vi.useRealTimers());

describe("D2 UNIT — une seule question : cette Schicht attend-elle son constat ?", () => {
  it("le Stichtag est le 01.10.2026", () => {
    expect(KONSTAT_PFLICHT_AB).toBe("2026-10-01");
    expect(KONSTAT_OFFEN).toMatchObject({ lohn: false, zuschl: false, pending: true });
  });

  it("octobre passé, constat offen, sans pointage : non payée, « à trancher »", () => {
    const e = schicht(OKT, { durchgefuehrt: false });
    expect(konstatOffen(e, null, e.date)).toBe(true);
    const L = lohnVoll(SD, e, e.date, null);
    expect(L.total).toBe(0);
    expect(L.net).toBe(0);
    expect(L.wirk).toBe(KONSTAT_OFFEN);
  });

  it("un pointage suffit : payée sur l'Ist-Zeit", () => {
    const e = schicht(OKT, { durchgefuehrt: false });
    expect(konstatOffen(e, IST, e.date)).toBe(false);
    const L = lohnVoll(SD, e, e.date, IST);
    expect(L.ist).toBe(true);
    expect(L.total).toBe(99);   // 07:00-13:00 : 6 h moins 30 min de pause (Pausenregel dès 5 h) = 5,5 h × 18 €
  });

  it("ce que D2 ne touche pas", () => {
    // constat posé
    expect(lohnVoll(SD, schicht(OKT, { durchgefuehrt: true }), schicht(OKT).date, null).total).toBe(GRUND);
    // mois payé (septembre)
    const s = schicht(SEPT, { durchgefuehrt: false });
    expect(konstatOffen(s, null, s.date)).toBe(false);
    expect(lohnVoll(SD, s, s.date, null).total).toBe(GRUND);
    // l'avenir reste projeté
    const n = schicht(NOV, { durchgefuehrt: false });
    expect(lohnVoll(SD, n, n.date, null).total).toBe(GRUND);
    // aujourd'hui non plus n'est pas encore « passé »
    const heute = schicht(new Date(2026, 9, 25), { durchgefuehrt: false });
    expect(heute.date.getDate()).toBe(26);
    expect(lohnVoll(SD, heute, heute.date, null).total).toBe(GRUND);
    // un Ausfall bezahlt n'a pas de Durchführung à constater
    const a = schicht(OKT, { durchgefuehrt: false, status: "Ausfallschicht bezahlt" });
    expect(lohnVoll(SD, a, a.date, null).total).toBe(GRUND);
    // un objet qui ne porte pas le constat (import, banc) n'est pas jugé
    const sans = schicht(OKT);
    expect(lohnVoll(SD, sans, sans.date, null).total).toBe(GRUND);
  });
});

describe("D2 KETTE — paie, Stundenzettel et chantier disent la même chose", () => {
  const OFFEN = schicht(OKT, { durchgefuehrt: false, id: "offen" });
  const GEPRUEFT = { ...schicht(new Date(2026, 9, 19), { durchgefuehrt: true, id: "ok" }) };
  const ALLE = [OFFEN, GEPRUEFT];

  it("la paie d'octobre ne compte que la Schicht constatée", () => {
    const res = berechneLohnMonat({ einsaetze: ALLE, sd: SD, konfig: {}, monat: "2026-10" });
    const row = res.rows.find((r) => r.name === NAME);
    expect(row.brutto).toBe(GRUND);
    expect(row.count).toBe(1);
    expect(row.netMin).toBe(450);
  });

  it("le Stundenzettel n'imprime pas la Schicht en attente", () => {
    const nw = nachweisMonat({ monat: "2026-10", name: NAME, sd: SD, einsaetze: ALLE, kategorien: [] });
    expect(nw.zeilen.filter((z) => z.art === "einsatz")).toHaveLength(1);
    expect(nw.lohnkosten.gesamt).toBe(GRUND);
  });

  it("le coût par chantier se referme sur la paie", () => {
    const b = lohnkostenJeBaustelle({ einsaetze: ALLE, sd: SD, konfig: {}, vonMonat: "2026-10", bisMonat: "2026-10" });
    expect(b.summe.gesamt).toBe(GRUND);
  });

  it("pointée, la Schicht en attente rentre dans la paie", () => {
    const ist = { [OFFEN.id]: IST };
    const res = berechneLohnMonat({ einsaetze: ALLE, sd: SD, konfig: {}, ist, monat: "2026-10" });
    expect(res.rows[0].brutto).toBe(GRUND + 99);
  });
});

describe("D2 SOURCE — weekEinsaetze marque la Schicht, et seulement quand l'état est chargé", () => {
  it("sans état de Durchführung posé, la porte reste muette (banc, import, démo hors app)", () => {
    const ein = einsaetzeVon(welt());
    expect(ein.length).toBeGreaterThan(0);
    expect(ein.some((e) => e.konstatOffen)).toBe(false);
  });
  it("état posé (même vide) : chaque Schicht sans constat est marquée « offen »", () => {
    setDurchfuehrung({});
    const ein = einsaetzeVon(welt()).filter((e) => e.wirk && e.wirk.zuschl);
    expect(ein.length).toBeGreaterThan(0);
    expect(ein.every((e) => e.konstatOffen === true)).toBe(true);
  });
});
