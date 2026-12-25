// 25.12.2026 · DER BEWEIS (ZWILLING-SMART-3) : Rechnung, Zahlung, Lohn, Stunden, Durchführung, Nachweis. Echte Regeln, ERFUNDENE Welt ; das Haus (Lesen) ist nachgebaut.
import { describe, expect, it } from "vitest";
import { beweisAus, bittetNur } from "../beweis.js";
import { lageLesen, leserFuer, QUELLE } from "../beweis-leser.js";
import { emptyBlock } from "../../../woche.js";
import { lnKey } from "../../../../modules/ln/logic.js";

const am = new Date("2026-12-24T11:00:00Z"), W1 = "30.11-06.12.26", W2 = "07.12-13.12.26", ORT = "Test Strecke Nord";
const Q = (m = {}, speicher = {}) => ({ ...QUELLE, jetzt: () => am, planFrisch: async () => {}, wer: () => ({ drole: "lohn", name: "Test Lohn" }), lies: async (k, leer) => { if (speicher[k] instanceof Error) throw speicher[k]; return speicher[k] ?? leer; }, ...m });
const eins = async (u, id, q) => (await lageLesen(u, [{ id }], q)).get(id);

describe("Rechnung und Zahlung", () => {
  const woche = (tag, mo, ln = "X") => { const b = emptyBlock(); b.days = b.days.map((x) => ({ ...x, ln })); for (const d of [0, 1]) { b.titles[d] = ORT; b.days[d] = { ...b.days[d], uhrzeit: "07:00-15:00", kunde: "Test Kunde", anr: "A-1", ln }; } b.pers = [{ perDay: Array.from({ length: 7 }, (_, d) => ({ funktion: d < 2 ? "100 SI" : "", gemeldet: d < 2 ? "Test Anna" : "" })) }]; return { tag, monday: mo.toISOString(), blocks: [b] }; };
  const LN = Object.fromEntries([W1, W2].flatMap((t) => [0, 1].map((d) => [lnKey(t, 0, d), { st: "geprueft" }]))), re = (nr, m = {}) => ({ nr, netto: 100, eingNetto: 0, eingB: 0, brutto: 119, status: "offen", baustelle: ORT, faellig: "2026-12-20", ...m });
  const haus = (m = {}, h = {}) => ({ geldHaus: { heute: () => "2026-12-24", baustellen: async () => [{ id: "b-1", name: ORT }], projekte: async () => [], fakten: async () => [], rechnungen: async () => ({ weeks: [woche(W1, new Date(2026, 10, 30)), woche(W2, new Date(2026, 11, 7))], rechnreg: { rows: [] }, zuordnung: {}, lnState: LN, dokumente: [], ...m }), ...h } });
  it("die Rechnung fehlt noch, mit der Zahl der Wochen ; ohne Nachweis heißt es das ; eine unbekannte Baustelle ist kein Urteil", async () => {
    expect(await eins("rechnung", "ergebnis:b-1", Q(haus()))).toEqual({ offen: true, grund: "Für 2 Wochen fehlt die Rechnung noch." });
    expect(await eins("rechnung", "ergebnis:b-1", Q(haus({ lnState: {}, weeks: [woche(W1, new Date(2026, 10, 30), ""), woche(W2, new Date(2026, 11, 7), "")] })))).toMatchObject({ offen: true, grund: "Bei 2 Wochen fehlt noch der Leistungsnachweis." });
    expect(await eins("rechnung", "projekt:weg", Q(haus()))).toBe(null);
    const mit = (nr) => { const w = [woche(W1, new Date(2026, 10, 30)), woche(W2, new Date(2026, 11, 7))]; for (const x of w) x.blocks[0].rechnr = nr; return w; }, da = { weeks: mit("RE-1"), rechnreg: { rows: [re("RE-1")] }, zuordnung: Object.fromEntries([W1, W2].map((t) => [`${t}|0`, { nr: "RE-1", bestaetigt: true }])) };
    expect(await eins("rechnung", "ergebnis:b-1", Q(haus(da)))).toEqual({ offen: false, eingetragen: true });
  });
  it("die Meldung ist aus ihrer Liste verschwunden : weg ; steht sie noch da, zählt die Woche", async () => {
    const id = "kompass:rechnung_fehlt:aelter|test-strecke-nord"; expect(await eins("rechnung", id, Q(haus()))).toEqual({ offen: false });
    expect(await eins("rechnung", `stoerungen:${id}`, Q(haus({}, { fakten: async (l) => l.map((x) => ({ id: x, daten: { baustelle: ORT, ursache: "ohne Rechnungsnummer: KW 49." } })) })))).toEqual({ offen: true, grund: "Für KW 49 fehlt die Rechnung noch." });
  });
  it("nicht gelesen ist nie gelöst : Rechnungen, Dokumente, ein Speicher, der Plan aus dem Gerät", async () => {
    await expect(eins("rechnung", "ergebnis:b-1", Q({ geldHaus: { ...haus().geldHaus, rechnungen: async () => null } }))).rejects.toThrow(/nicht gelesen/); await expect(eins("rechnung", "ergebnis:b-1", Q(haus({ dokumente: null })))).rejects.toThrow(/nicht gelesen/);
    await expect(eins("zahlung", "rechnung:RE-1", Q(haus(), { "state:rechnreg": new Error("weg") }))).rejects.toThrow(); await expect(eins("zahlung", "rechnung:RE-1", Q({ ...haus(), planFrisch: async () => { throw new Error("Plan nicht gelesen"); } }))).rejects.toThrow();
  });
  it("Zahlung : bezahlt, überfällig, noch nicht fällig, unbekannt", async () => {
    const q = Q(haus({ rechnreg: { rows: [re("RE-1"), re("RE-2"), re("RE-3", { faellig: "2027-01-15" })] }, zuordnung: { a: { nr: "RE-1", bestaetigt: true, bezahltAm: "2026-12-23" } } })), r = await lageLesen("zahlung", ["RE-1", "RE-2", "RE-3", "RE-9"].map((n) => ({ id: `rechnung:${n}` })), q);
    expect([...r.values()]).toEqual([{ offen: false, eingetragen: true }, { offen: true, grund: "Rechnung RE-2 ist noch überfällig." }, { offen: true, grund: "Die Zahlung zu Rechnung RE-3 fehlt noch." }, null]);
  });
  it("eine Aufgabe schreibt noch keine Rechnung : danach heißt es warten, nie gelöst", () => { for (const p of ["geldRechnungLoesen", "geldAufgabe", "geldNachweiseAnfordern", "lohnNaechsterSchritt"]) expect(bittetNur(p), p).toBe(true); for (const p of ["geldRechnungNummer", "geldRechnungBezahlt", "lohnStundenEntscheiden", "lohnFertigeFreigeben"]) expect(bittetNur(p), p).toBe(false); });
});

describe("Lohn und Stunden", () => {
  const haus = ({ schritte = {}, offen = {}, stunden = [], faelle = [], luecken = [], steht = true } = {}) => { const S = ["stunden", "freigabe"].map((id) => ({ id, name: { stunden: "Stunden", freigabe: "Freigabe" }[id], stand: "fertig", grund: [], ...(schritte[id] || {}) }));
    return { lohnHaus: { jetzt: () => +am, monat: async () => ({ D: { darf: true, monat: "2026-12", offen: { istFehlt: [], ...offen }, stunden: async () => stunden }, kette: { schritte: S } }), klaerung: async () => ({ liste: async () => faelle }), istLuecken: async (gilt) => { if (steht) gilt({ tag: "KW51", montag: "2026-12-14" }, { block: 0, tag: 1 }); return luecken; } } }; };
  it("der Monat, ein Schritt, eine Person : fertig heißt weg ; nicht gelesen ist kein Urteil", async () => {
    expect(await eins("lohn", "haus:lohn", Q(haus()))).toEqual({ offen: false, eingetragen: true }); expect(await eins("lohn", "haus:lohn", Q(haus({ schritte: { stunden: { stand: "offen" } } })))).toEqual({ offen: true, grund: "Stunden ist noch nicht fertig." });
    expect(await eins("lohn", "haus:lohn", Q(haus({ schritte: { stunden: { stand: "haengt", grund: ["165 Schichten haben keinen Stundensatz"] } } })))).toEqual({ offen: true, grund: "165 Schichten haben keinen Stundensatz" });
    expect(await eins("lohn", "haus:lohn", Q(haus({ schritte: { freigabe: { stand: "nicht_gelesen" } } })))).toBe(null); expect(await eins("lohn", "lohnschritt:freigabe", Q(haus({ schritte: { freigabe: { stand: "nicht_gelesen" } } })))).toBe(null);
    const p = (h) => eins("lohn", "lohnperson:m1", Q(haus(h))); expect(await p()).toMatchObject({ offen: false }); expect(await p({ schritte: { freigabe: { stand: "offen", bereite: [{ mitarbeiterId: "m1" }] } } })).toEqual({ offen: true, grund: "Der Lohn ist noch nicht freigegeben." }); expect(await p({ schritte: { freigabe: { stand: "offen", bereite: [] } } })).toBe(null); expect(await p({ offen: { istFehlt: [{ maId: "m1" }] } })).toMatchObject({ offen: true, grund: "Eine Ist-Zeit fehlt noch." });
    await expect(eins("lohn", "haus:lohn", Q({ lohnHaus: { ...haus().lohnHaus, monat: async () => null } }))).rejects.toThrow(/nicht gelesen/);
  });
  it("andere Stunden : wie viele noch offen sind, sonst weg ; die Schicht ohne Ist-Zeit ; eine Schicht, die nicht im Plan steht, ist kein Urteil", async () => {
    const f = { id: "f1", sid: "s1", tag: "2026-12-08", monat: "2026-12", baustelle: ORT, person: { name: "Test A", maId: "m1" } }, id = "kompass:lohn_ist_abweichung:alle"; expect(await eins("stunden", id, Q(haus({ stunden: [f] })))).toEqual({ offen: true, grund: "Bei 1 Schicht sind die Stunden noch nicht entschieden." }); expect(await eins("stunden", id, Q(haus()))).toEqual({ offen: false, eingetragen: true });
    const s = "schicht:2026-12-14:0-1"; expect(await eins("stunden", s, Q(haus({ luecken: [{ name: "Test A" }] })))).toEqual({ offen: true, grund: "Die Ist-Zeit von Test A fehlt noch." }); expect(await eins("stunden", s, Q(haus()))).toEqual({ offen: false, eingetragen: true }); expect(await eins("stunden", s, Q(haus({ steht: false })))).toBe(null);
  });
  it("Klärung : gefragt ist noch nicht entschieden ; freigegeben ist weg ; unbekannt ist kein Urteil", async () => {
    const l = (status) => lageLesen("lohn", [{ id: "klaerung:k1" }, { id: "klaerung:k9" }], Q(haus({ faelle: [{ id: "k1", monat: "2026-12", status }] }))).then((r) => [...r.values()]); expect(await l("Frage gesendet")).toEqual([{ offen: true, grund: "Die Antwort der Einsatzleitung fehlt noch." }, null]); expect(await l("für Lohn freigegeben")).toEqual([{ offen: false, eingetragen: true }, null]);
  });
});

describe("Nachweis und Schulung", () => {
  it("die Meldung vom Server : da oder weg ; ohne Antwort wirft es", async () => {
    const id = "kompass:nachweis_laeuft_ab:m1|x", q = (l) => Q({ fakten: async () => l }); expect(await eins("nachweis", id, q({ fakten: [{ id }] }))).toEqual({ offen: true, grund: "Der Nachweis fehlt noch." }); expect(await eins("nachweis", id, q({ fakten: [] }))).toEqual({ offen: false }); await expect(eins("nachweis", id, q(null))).rejects.toThrow(/nicht gelesen/);
  });
  it("Schulung : ein Termin ist noch keine Schulung ; erst eine gültige löst es", async () => {
    const alt = { id: "s1", mitarbeiterId: "m1", thema: "Ersthelfer", ablaufAm: "2026-12-20", datum: "2024-12-20" }, l = (...x) => eins("nachweis", "schulung:s1", Q({}, { "state:verwaltung": { schulungen: [alt, ...x] } })), neu = { id: "s2", mitarbeiterId: "m1", thema: "ersthelfer" };
    expect(await l()).toEqual({ offen: true, grund: "Eine gültige Schulung fehlt noch." }); const t = await l({ ...neu, von: "2027-01-04", bis: "2027-01-04" }); expect(t).toMatchObject({ offen: true, wartet: true, grund: "Der Termin am 04.01.2027 steht. Die Schulung selbst fehlt noch." }); expect(beweisAus({ ids: ["schulung:s1"], lagen: new Map([["schulung:s1", t]]), porte: "qualitaetTun", am })).toMatchObject({ stand: "wartet" });
    expect(await l({ ...neu, datum: "2026-12-22", ablaufAm: "2028-12-22" })).toEqual({ offen: false, eingetragen: true }); await expect(eins("nachweis", "schulung:s1", Q())).rejects.toThrow(/nicht gelesen/); expect(leserFuer("nachweis", [{ id: "pflicht:x" }])).toBe(null);
  });
});
