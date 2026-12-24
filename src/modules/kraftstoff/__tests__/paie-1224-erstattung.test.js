// 24.12.2026 · Schlüssel lohn:abzug_erstattung_1224 : 91,59 € abgezogen, richtig wären 15,90 € ; 75,69 € zurück (erfunden).
import { describe, it, expect, beforeEach } from "vitest";
import { kraftstoffErstattung as er, kraftstoffRepository as ks } from "../repository.js";
import { ABZUG_ERSTATTUNG_SCHALTER } from "../abzugZuViel1224.js";
import { abzuegeJeMitarbeiter, csvMonat, datevZeilen, mitAbzuegen } from "../../lohn/logic.js";
import { abzugVerfuegbar } from "../../lohn/abzugVerfuegbar.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { sGet, sSet } from "../../../lib/storage.js";
import { KF, MONAT, S, VORMONAT, glocke, lohnFrei, monatPlus, monatZu, saldo, vorschuss, weltNeu } from "./paie-1224-helfer.js";

const LOHN = { bearbeiter: "Lohn-Person", rolle: "lohn" }, AN = { [ABZUG_ERSTATTUNG_SCHALTER]: "an" };
async function zuViel() {
  const { tx } = await vorschuss({ betrag: 100 });
  const b = (await ks.belegEinreichen({ maId: "ma-x", transaktionId: tx, dateiId: "f1", belegBetrag: 84.1 })).beleg.id;
  await ks.belegPruefen({ belegId: b, betragFinal: 8.41, ...KF });
  const v = await ks.lohnabzugVorschlagen({ maId: "ma-x", maName: "Test Person", monat: VORMONAT, ...KF });
  await ks.lohnabzugBestaetigen({ id: v.id, monat: VORMONAT, bearbeiter: "Lohn-Person" });
  await ks.pruefungWiederOeffnen({ belegId: b, grund: "84,10 statt 8,41", ...KF });
  await ks.belegPruefen({ belegId: b, betragFinal: 84.1, ...KF });
  await monatZu(VORMONAT);
}
const zahlen = (betrag = 75.69) => er.abzugErstatten({ maId: "ma-x", betrag, ...LOHN });
const lohn = async (monat, brutto = 1000) => mitAbzuegen({ monat, rundung: "none", summe: { mitarbeiter: 1, brutto }, rows: [{ name: "Test Person", maId: "ma-x", brutto, bruttoGerundet: brutto, grund: brutto, zuschlaege: {}, rows: [], count: 1, netMin: 600, zuschlagSum: 0, katJe: {} }] },
  abzuegeJeMitarbeiter({ kraftstoff: await ks.lohnabzuege(monat), monat }));

describe("AN : der Lohn gibt das Zuviel zurück", () => {
  beforeEach(() => weltNeu(AN));
  it("einmal, im ersten offenen Monat ; Konto auf 0 ; der abgeschlossene Monat bleibt gleich", async () => {
    await zuViel(); const altVorher = JSON.stringify(await lohn(VORMONAT));
    expect(await er.zuViel()).toEqual([{ maId: "ma-x", maName: "Test Person", betrag: 75.69 }]);
    expect(await zahlen()).toEqual({ maId: "ma-x", betrag: 75.69, monat: MONAT });
    expect(await saldo()).toBe(0); expect(await er.zuViel()).toEqual([]);
    expect(JSON.stringify(await lohn(VORMONAT))).toBe(altVorher);
    expect((await S()).lohnabzuege).toHaveLength(1);
    expect(await glocke("ks-abzug-zu-viel:ma-x:7569")).toBe(null);
    await new Promise((r) => setTimeout(r, 20));
    expect((await verlaufListe("kraftstoff")).find((e) => e.aktion === "lohnabzug_erstattet")).toMatchObject({ akteur: "Lohn-Person", details: { betrag: "75,69 €", monat: MONAT } });
  });
  it("Schirm, CSV und DATEV desselben Monats zeigen dasselbe Geld", async () => {
    await zuViel(); await zahlen();
    const r = await lohn(MONAT), A = r.rows[0];
    expect([A.abzuege, A.auszahlung, r.summe.auszahlung]).toEqual([-75.69, 1075.69, 1075.69]);
    expect(A.abzugPositionen).toEqual([{ betrag: -75.69, bezeichnung: `Kraftstoff · zu viel abgezogen (Lohn ${VORMONAT})` }]);
    expect(datevZeilen(r, { mitarbeiter: [{ id: "ma-x", name: "Test Person" }] }).filter((z) => z.lohnart === 2000).map((z) => z.betrag)).toEqual([75.69]);
    expect(csvMonat(r)).toMatch(/-75[.,]69/);
    expect(abzugVerfuegbar({ name: "Test Person", maId: "ma-x", monat: MONAT, zeilen: r.rows, kraftstoff: await ks.lohnabzuege() })).toBe(1075.69);
  });
  it("Doppelklick oder zwei Personen : nur einmal", async () => {
    await zuViel(); const r = await Promise.allSettled([zahlen(), zahlen()]);
    expect(r.map((x) => x.status).sort()).toEqual(["fulfilled", "rejected"]);
    await expect(zahlen()).rejects.toThrow(/nichts mehr zurückzuzahlen/);
    expect((await S()).lohnabzuege[0].erstattungen).toHaveLength(1); expect(await saldo()).toBe(0);
  });
  it("Lohn schon freigegeben oder Monat zu : der nächste", async () => {
    await zuViel(); await lohnFrei(MONAT);
    await sSet("state:monatsabschluss", { ...(await sGet("state:monatsabschluss", {})), [monatPlus(MONAT, 1)]: { status: "geschlossen" } });
    expect((await zahlen()).monat).toBe(monatPlus(MONAT, 2));
  });
  it("alter Bildschirm, falsche Rolle, danach stornieren : Absage", async () => {
    await zuViel();
    await expect(zahlen(80)).rejects.toThrow(/hat sich geändert \(jetzt 75,69 €\)/);
    await expect(er.abzugErstatten({ maId: "ma-x", betrag: 75.69, bearbeiter: "x", rolle: "kraftstoff" })).rejects.toThrow(/Nur die Lohnbuchhaltung/);
    await zahlen(); await sSet("state:monatsabschluss", {});
    await expect(ks.lohnabzugStornieren({ id: (await S()).lohnabzuege[0].id, grund: "x", ...LOHN })).rejects.toThrow(/schon Geld zurückgegeben/);
  });
  it("Schreibt nur, was der Server dem Lohn erlaubt : keine neue Abzugszeile, nur Bewegungen « lohnabzug_storno »", async () => {
    await zuViel(); const v = await S(); await zahlen(); const n = await S();
    expect(n.lohnabzuege.map((l) => [l.id, l.maId, l.monat, l.betrag, l.status])).toEqual(v.lohnabzuege.map((l) => [l.id, l.maId, l.monat, l.betrag, l.status]));
    expect(n.bewegungen.slice(0, v.bewegungen.length)).toEqual(v.bewegungen);
    expect(n.bewegungen.slice(v.bewegungen.length).map((b) => b.grund)).toEqual(["lohnabzug_storno"]);
    const rest = (x) => JSON.stringify({ ...x, lohnabzuege: 0, bewegungen: 0 }); expect(rest(n)).toBe(rest(v));
  });
});
describe("AUS : wie heute", () => {
  it("die Porte sagt ab, nichts geschrieben", async () => {
    weltNeu(); await zuViel(); const v = JSON.stringify(await S());
    await expect(zahlen()).rejects.toThrow(/nicht eingeschaltet/);
    expect(JSON.stringify(await S())).toBe(v);
  });
});
