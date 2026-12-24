// 24.12.2026 · Schlüssel kraftstoff:teil_rueckforderung_1224 : eine Anfrage, drei Tage, 60 € (erfunden).
import { describe, it, expect, beforeEach } from "vitest";
import { kraftstoffAusnahme, kraftstoffRepository as ks } from "../repository.js";
import { rueckzahlungsFaelle } from "../logic.js";
import { faelleHeute, TEIL_RUECKFORDERUNG_SCHALTER, teilForderung } from "../teilRueckforderung1224.js";
import { _readFromFuerBank } from "../../../data/backendFlag.js";
import { KF, S, fordern, lohnSumme, saldo, vorschuss, weltNeu } from "./paie-1224-helfer.js";

const AN = { [TEIL_RUECKFORDERUNG_SCHALTER]: "an", "kraftstoff:rueckzahlung_nur_genehmigt": "an", "kraftstoff:rueckzahlung_ausnahme": "ein" };
const TAGE = ["Mo", "Di", "Mi"], fahrten = (wege = [1, 1, 1]) => TAGE.map((t, i) => ({ schichtId: `w_0_${i}_0`, datumIso: `2026-12-0${7 + i}`, tagLabel: t, wege: wege[i] }));
const woche = (weg = []) => [{ tag: "w", blocks: [{ days: TAGE.map((_, i) => ({ status: weg.includes(i) ? "Storniert" : "" })),
  pers: [{ perDay: Object.fromEntries(TAGE.map((_, i) => [i, { gemeldet: "Test Person", abgerechnet: "", maId: "ma-x" }])) }] }] }];

beforeEach(() => weltNeu(AN));
async function anfrage(betrag = 60, wege) {
  const a = await ks.einreichen({ maId: "ma-x", name: "Test Person", zielAdresse: "Speyer", betragVorschlag: betrag, schichtId: "w_0_0_0", schichtInfo: { datum: "07.12.26" }, fahrten: fahrten(wege) });
  const r = await ks.annehmen({ anfrageId: a.id, betragFreigegeben: betrag, notiz: "ok", ...KF });
  return { a, tx: r.transaktionId };
}
const faelle = async (weg) => { const l = await ks.leitstand(); return faelleHeute({ anfragen: l.anfragen, weeks: woche(weg), rueckzahlungen: (await S()).rueckzahlungen || [] }); };
const anfordern = (f) => ks.rueckzahlungAnfordern({ anfrageId: f.anfrage.id, maId: "ma-x", maName: "Test Person", betrag: f.betrag, grund: f.grundLabel, fahrten: f.teil.fahrten, ...KF });

describe("AN : nur der Anteil der ausgefallenen Fahrten", () => {
  it("1 Fahrt = 20, 2 = 40, 3 = 60 ; auch wenn der erste Tag stattfindet", async () => {
    await anfrage();
    const betraege = []; for (const weg of [[], [0], [2], [1, 2], [0, 1, 2]]) betraege.push((await faelle(weg)).map((f) => f.betrag));
    expect(betraege).toEqual([[], [20], [20], [40], [60]]);
    expect((await faelle([1]))[0].teil.text).toBe("1 von 3 Fahrten: Di");
  });
  it("mehrere Wege an einem Tag zählen mit", async () => {
    await anfrage(60, [2, 1, 1]);
    expect((await faelle([0]))[0].betrag).toBe(30);
  });
  it("auf den Cent : 50 € für 3 Fahrten, nacheinander = 16,67 + 16,66 + 16,67 = 50", async () => {
    await anfrage(50);
    const teile = [];
    for (const weg of [[0], [0, 1], [0, 1, 2]]) { const f = (await faelle(weg))[0]; teile.push(f.betrag); await anfordern(f); }
    expect(teile).toEqual([16.67, 16.66, 16.67]);
    expect((await S()).rueckzahlungen).toHaveLength(1);
    expect((await S()).rueckzahlungen[0]).toMatchObject({ status: "offen", betrag: 50, teilGefordert: 50 });
    expect(await faelle([0, 1, 2])).toEqual([]);
  });
  it("dieselbe Fahrt zweimal (zwei Personen, Doppelklick) : Absage", async () => {
    await anfrage(); const f = (await faelle([0]))[0];
    const r = await Promise.allSettled([anfordern(f), anfordern(f)]);
    expect(r.map((x) => x.status).sort()).toEqual(["fulfilled", "rejected"]);
    expect(String(r.find((x) => x.reason).reason.message)).toMatch(/schon angefordert/);
    expect((await S()).rueckzahlungen[0].betrag).toBe(20);
  });
  it("Mo bar bezahlt, dann fällt Di aus : 20 € neu offen, der bezahlte Teil bleibt lesbar ; vom Lohn geht nur der neue Teil", async () => {
    await anfrage(); const rz = await anfordern((await faelle([0]))[0]);
    await ks.rueckzahlungErledigen({ id: rz.id, art: "zurückgezahlt", ...KF });
    await anfordern((await faelle([0, 1]))[0]);
    expect((await S()).rueckzahlungen).toMatchObject([{ id: rz.id, status: "offen", betrag: 20, teilGefordert: 40, teilErledigt: [{ betrag: 20, art: "zurückgezahlt" }] }]);
    await ks.rueckzahlungErledigen({ id: rz.id, art: "mit Lohn aufgerechnet", mitLohn: true, ...KF });
    expect(await lohnSumme()).toBe(20);
  });
  it("fehlendes Geld bucht nur den geforderten Teil ; ein weiterer Tag sagt den Weg", async () => {
    const { tx } = await anfrage(); const rz = await anfordern((await faelle([0]))[0]);
    await ks.vorschussFehlend({ transaktionId: tx, grund: "nicht gezahlt" }, "Test-Manager", "kraftstoff");
    await ks.rueckzahlungErledigen({ id: rz.id, art: "fehlendes Geld gebucht", ...KF });
    expect(await saldo()).toBe(-20);
    await expect(anfordern((await faelle([0, 1]))[0])).rejects.toThrow(/Buchung zurücknehmen/);
    await ks.bewegungStornieren({ bewegungId: (await S()).bewegungen[0].id, grund: "Di dazu", ...KF });
    await ks.rueckzahlungWiederOeffnen({ id: rz.id, grund: "Di dazu", ...KF });
    await anfordern((await faelle([0, 1]))[0]);
    await ks.vorschussFehlend({ transaktionId: tx, grund: "nicht gezahlt" }, "Test-Manager", "kraftstoff");
    expect(await saldo()).toBe(-40);
  });
  it("Beleg-Differenz steht schon am Konto : zusammen nie mehr als der Anteil", async () => {
    const { tx } = await anfrage();
    await ks.belegEinreichen({ maId: "ma-x", transaktionId: tx, dateiId: "f1", belegBetrag: 45 });
    expect([await saldo(), (await faelle([0]))[0].betrag, (await faelle([0, 1, 2]))[0].betrag]).toEqual([-15, 5, 45]);
  });
  it("alter Bildschirm : anderer Betrag wird abgewiesen", async () => {
    await anfrage(); const f = (await faelle([0]))[0];
    await expect(anfordern({ ...f, betrag: 60 })).rejects.toThrow(/Betrag hat sich geändert/);
  });
  it("Ausnahme für einen Tag : 20 €, auch nach dem Zurücknehmen", async () => {
    const { a } = await anfrage(); const f = (await faelle([0]))[0];
    const aus = await kraftstoffAusnahme.rueckzahlungAusnahmeGewaehren({ anfrageId: a.id, grund: "war dort", fahrten: f.teil.fahrten, ...KF });
    expect(aus.betrag).toBe(20);
    await kraftstoffAusnahme.rueckzahlungAusnahmeZuruecknehmen({ id: aus.id, grund: "Irrtum", ...KF });
    expect((await S()).rueckzahlungen[0]).toMatchObject({ status: "offen", betrag: 20 });
    expect((await faelle([0, 1]))[0].betrag).toBe(20);
  });
  it("eine ganze Forderung von gestern bleibt ganz : kein zweiter Fall", async () => {
    const { a } = await anfrage(); _readFromFuerBank({}); await fordern(a, 60); _readFromFuerBank(AN);
    expect(await faelle([0, 1, 2])).toEqual([]);
  });
});

describe("AUS : wie heute", () => {
  it("dieselben Fälle, dieselbe Zeile, auch wenn der Schirm Fahrten mitschickt", async () => {
    weltNeu({ "kraftstoff:rueckzahlung_nur_genehmigt": "an" });
    const { a } = await anfrage(); const l = await ks.leitstand();
    for (const weg of [[], [0], [1], [0, 1, 2]]) expect(JSON.stringify(await faelle(weg))).toBe(JSON.stringify(rueckzahlungsFaelle({ anfragen: l.anfragen, weeks: woche(weg), rueckzahlungen: [] })));
    expect((await faelle([0]))[0].betrag).toBe(60);
    const r = await ks.rueckzahlungAnfordern({ anfrageId: a.id, maId: "ma-x", maName: "Test Person", betrag: 60, grund: "x", fahrten: ["w_0_0_0"], ...KF });
    expect(Object.keys(r).sort()).toEqual(["anfrageId", "betrag", "createdAt", "grund", "id", "maId", "maName", "status", "wer"]);
    await expect(fordern(a, 60)).rejects.toThrow("Rückzahlung bereits angefordert");
  });
  it("AN, eine einzelne Fahrt : derselbe Fall wie heute", async () => {
    await vorschuss({ betrag: 50, monat: "2026-12" });
    const l = await ks.leitstand(), args = { anfragen: l.anfragen, weeks: woche([1]), rueckzahlungen: [] };
    expect(faelleHeute(args)).toEqual(rueckzahlungsFaelle(args)); expect(faelleHeute(args)).toHaveLength(1);
  });
  it("ohne freigegebene Fahrten kein Betrag", () => expect(teilForderung({ status: "angenommen", betragFreigegeben: 60 }, null, ["w_0_0_0"]).betrag).toBe(0));
});
