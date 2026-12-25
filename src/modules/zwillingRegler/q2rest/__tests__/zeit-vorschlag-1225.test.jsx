// Z1 · 25.12.2026 — die Fristen und Ziele aus dem, was wirklich passiert ist : fünf Regeln, der Grund mit gezählten Fällen, « Übernehmen », « Rückgängig ». ERFUNDENE Zahlen.
import { describe, it, expect, vi } from "vitest";
import { createElement as h } from "react";
import { renderToStaticMarkup as r } from "react-dom/server";
import { zeitVorschlaege, zeitVorschlag, profilzielVorschlag } from "../zeitVorschlag1225.js";
import { schreibAuftrag, vorschlagUebernehmen, letzteAenderungen, aenderungZurueck } from "../schwellenVorschlag.js";
import { FRISTEN_KATALOG, F2B_FRISTEN, Q1_FRISTEN, LN_FRISTEN } from "../../leitstand/fristenWirken.js";
import { SIGNAL_FRISTEN } from "../../../signale1216/signalStandard.js";
import { profilSollKarte } from "../../eineSeite/sollZieleRein.js";
import SchwellenVorschlaege from "../SchwellenVorschlaege.jsx";

const KATALOG = [...FRISTEN_KATALOG, ...F2B_FRISTEN, ...Q1_FRISTEN, ...LN_FRISTEN, ...SIGNAL_FRISTEN];
const zeile = (element, quelle, einheit, fertig, unter, offen = 0, offen_ab = {}) => ({ element, quelle, einheit, fertig, offen, unter, offen_ab });
const M = (mehr = {}) => ({ am: "2026-12-16T12:00:00Z", tage: 90, liste_seit: "2026-10-01", zeiten: [], ziele: {}, ziele_spaet: {}, profilziele: [], vorlauf: null, frische: { n: 0, p95_std: null }, fristen: null, ...mehr });
const k = (art, element) => KATALOG.find((x) => x.art === art && x.element === element);
const TANK = zeile("objektiv:beleg_48h", "tankbelege_geprueft", "stunden", 40, { 2: 4, 4: 10, 8: 20, 12: 26, 24: 36, 48: 39, 72: 40 }, 2, { 24: 1, 48: 0 });
const ZUSAGE = zeile("relance:bestaetigung", "zusagen", "tage", 50, { 1: 30, 2: 41, 3: 45, 4: 47, 5: 48, 7: 50 }, 9, {});

describe("die fünf Regeln", () => {
  it("Ziel : die kleinste Zahl, mit der 8 von 10 rechtzeitig gewesen wären ; ein offener Fall darüber zählt als zu spät", () => {
    const { vorschlag: v } = zeitVorschlag(k("objektiv", "beleg_48h"), M({ zeiten: [TANK] }));
    expect([v.aktuell, v.vorschlag, v.einheit, v.richtung, v.stichprobe, v.sicher]).toEqual([48, 24, "stunden", "enger", 40, true]);
    expect(v.begruendung).toBe("36 von 41 Tankbelegen waren in weniger als 24 Stunden geprüft. 48 Stunden sind länger als nötig.");
  });
  it("Ziel : zu eng heißt, der Grund nennt, was mit der heutigen Zahl herausgekommen wäre", () => {
    const { vorschlag: v } = zeitVorschlag(k("objektiv", "ruecklauf_2t"), M({ zeiten: [zeile("objektiv:ruecklauf_2t", "ln_geprueft", "werktage", 20, { 1: 2, 2: 8, 3: 13, 4: 17, 5: 20 })] }));
    expect([v.aktuell, v.vorschlag, v.richtung]).toEqual([2, 4, "weiter"]);
    expect(v.begruendung).toBe("17 von 20 Leistungsnachweisen waren in weniger als 4 Werktagen geprüft. Mit 2 Werktagen wären es nur 8 von 20.");
  });
  it("die erste Quelle mit Fällen gilt ; keine : kein Vorschlag, der Grund wird gesagt", () => {
    const liste = zeile("objektiv:beleg_48h", "liste", "stunden", 10, { 24: 9, 48: 10 });
    expect(zeitVorschlag(k("objektiv", "beleg_48h"), M({ zeiten: [liste] })).vorschlag.vorschlag).toBe(24);
    expect(zeitVorschlag(k("objektiv", "beleg_48h"), M()).ohne.grund).toBe("In den letzten 90 Tagen kein gemessener Fall.");
    expect(zeitVorschlag(k("objektiv", "beleg_48h"), M({ zeiten: [zeile("objektiv:beleg_48h", "liste", "stunden", 0, { 24: 0 }, 3, { 24: 3 })] })).ohne.grund).toBe("Noch keiner der 3 Fälle ist erledigt, es gibt noch keine Dauer.");
  });
  it("nie genug : keine größere Zahl, sondern der wahre Grund", () => {
    const o = zeitVorschlag(k("objektiv", "nk_5t"), M({ zeiten: [zeile("objektiv:nk_5t", "liste", "werktage", 10, { 5: 2, 30: 6 })] })).ohne;
    expect(o.grund).toBe("Auch nach 30 Werktagen waren erst 6 von 10 Nichtkonformitäten bewertet. Hier fehlt etwas anderes als Zeit.");
  });
  it("Erinnerung : die erste nach 8 von 10, die zweite nach 19 von 20 und immer nach der ersten", () => {
    const a = zeitVorschlaege(M({ zeiten: [ZUSAGE] }), F2B_FRISTEN).vorschlaege, wert = (e) => (a.find((v) => v.element === e) || {}).vorschlag;
    expect([wert("bestaetigung:1"), wert("bestaetigung:2")]).toEqual([2, 5]);
    expect(a.find((v) => v.element === "bestaetigung:1").begruendung).toBe("41 von 50 Zusagen waren in weniger als 2 Tagen da. Wer dann noch fehlt, meldet sich meist nicht von allein.");
    const schnell = zeitVorschlaege(M({ zeiten: [zeile("relance:bestaetigung", "zusagen", "tage", 20, { 1: 20, 2: 20, 3: 20 })] }), F2B_FRISTEN).vorschlaege;
    expect(schnell.find((v) => v.element === "bestaetigung:2").vorschlag).toBe(2);   // nie am selben Tag wie die erste
  });
  it("Vorwarnung : 19 von 20 waren vor dem Ablauf erledigt", () => {
    const { vorschlag: v } = zeitVorschlag(k("vorwarnung", "nachweis"), M({ zeiten: [zeile("vorwarnung:nachweis", "liste", "tage", 20, { 14: 12, 21: 16, 30: 18, 45: 19, 60: 20 })] }));
    expect([v.vorschlag, v.begruendung]).toEqual([45, "19 von 20 Nachweisen waren in weniger als 45 Tagen erneuert. So bleibt vor dem Ablauf genug Zeit."]);
  });
  it("Vorlauf vor dem Montag, und das Alter einer Messung", () => {
    const vorlauf = [[0, 50, 48, 50], [1, 50, 44, 50], [2, 48, 30, 50], [3, 40, 10, 50]];
    expect(zeitVorschlag(k("objektiv", "plan_bestaetigt"), M({ vorlauf })).vorschlag).toMatchObject({ aktuell: 2, vorschlag: 1, begruendung: "44 von 50 Zusagen waren 1 Tag vor dem Montag da, 30 waren es 2 Tage vorher." });
    expect(zeitVorschlag(k("veraltet", "messung"), M({ frische: { n: 30, p95_std: 9.4 } })).vorschlag.vorschlag).toBe(12);
    expect(zeitVorschlag(k("veraltet", "messung"), M({ frische: { n: 30, p95_std: 20 } })).ohne.grund).toContain("Passt");
  });
  it("Meldungen : die Arten einer Klasse zusammen ; eine feste Uhrzeit bleibt", () => {
    const z = [zeile("signal:antrag_neu", "meldungen", "werktage", 10, { 1: 2, 2: 9 }), zeile("signal:aufgabe_blockiert", "meldungen", "werktage", 10, { 1: 3, 2: 8 }), zeile("signal:antrag_neu", "meldungen", "stunden", 10, { 24: 9 })];
    const { vorschlag: v } = zeitVorschlag(k("relance", "signal:person"), M({ zeiten: z }));
    expect([v.vorschlag, v.stichprobe]).toEqual([2, 20]);
    expect(zeitVorschlag(k("relance", "signal:vortag"), M({ zeiten: z })).ohne.grund).toBe("Hat eine feste Uhrzeit.");
  });
  it("jede Frist des Katalogs hat eine Antwort : Vorschlag oder Grund, nie nichts", () => {
    const a = zeitVorschlaege(M({ zeiten: [TANK, ZUSAGE] }), KATALOG), alle = [...a.vorschlaege, ...a.ohne].map((x) => `${x.fristArt}:${x.element}`);
    expect(KATALOG.filter((x) => !/</.test(x.element)).map((x) => `${x.art}:${x.element}`).filter((x) => !alle.includes(x))).toEqual([]);
    expect(a.ohne.every((o) => o.grund && o.schwelle)).toBe(true);
  });
  it("die eingestellte Frist ist der heutige Wert, nicht der Standard", () => {
    expect(zeitVorschlag(k("objektiv", "beleg_48h"), M({ zeiten: [TANK], fristen: [["objektiv", "beleg_48h", "firma", 24, "stunden"]] })).ohne.grund).toBe("Passt: 36 von 41 Tankbelegen waren in weniger als 24 Stunden geprüft.");
  });
  it("nicht gelesen : nichts vorgeschlagen, nichts behauptet", () => { for (const m of [null, undefined, { fehler: true }]) expect(zeitVorschlaege(m, KATALOG)).toEqual({ vorschlaege: [], ohne: [] }); });
});

describe("die Grenzen (die echten Muster vom 25.12.)", () => {
  it("höchstens das Doppelte des Standards, und nur wenn dann die Hälfte rechtzeitig ist", () => {
    const tank = zeile("objektiv:beleg_48h", "tankbelege_geprueft", "stunden", 88, { 24: 39, 36: 47, 48: 51, 72: 56, 96: 61, 120: 65, 336: 85 }, 10, { 48: 8, 72: 8, 96: 8, 120: 7, 336: 3 });
    const v = zeitVorschlag(k("objektiv", "beleg_48h"), M({ zeiten: [tank] })).vorschlag;
    expect([v.vorschlag, v.begruendung]).toEqual([96, "61 von 96 Tankbelegen waren in weniger als 96 Stunden geprüft, mit 48 Stunden nur 51. Länger als das Doppelte des Standards wird eine Frist nicht."]);
    const leer = zeile("objektiv:ruecklauf_2t", "ln_geprueft", "werktage", 7, { 1: 4, 2: 6, 3: 6, 4: 7, 30: 7 }, 28, { 1: 28, 2: 28, 3: 28, 4: 28, 30: 13 });
    expect(zeitVorschlag(k("objektiv", "ruecklauf_2t"), M({ zeiten: [leer] })).ohne.grund).toMatch(/^Auch nach 30 Werktagen waren erst 7 von 20/);
  });
  it("fehlen mehr Zusagen als da sind, wird nicht später erinnert", () => {
    expect(zeitVorschlag(k("relance", "bestaetigung:1"), M({ zeiten: [{ ...ZUSAGE, offen: 314 }] })).ohne.grund).toBe("Bleibt: 314 von 364 Zusagen fehlen noch. Später erinnern hilft hier nicht.");
  });
  it("sechs Fälle reichen nicht, um später zu warnen ; alte Messungen brauchen neue Messungen, keine weitere Grenze", () => {
    const nw = zeile("vorwarnung:nachweis", "liste", "tage", 6, { 7: 5, 14: 6, 30: 6 });
    expect(zeitVorschlag(k("vorwarnung", "nachweis"), M({ zeiten: [nw] })).ohne.grund).toMatch(/^Bleibt: Erst 6 gemessene Fälle/);
    expect(zeitVorschlag(k("veraltet", "messung"), M({ frische: { n: 101, p95_std: 156 } })).ohne.grund).toMatch(/Hier fehlen neue Messungen/);
  });
});

describe("die Ziele je Profil", () => {
  const reihe = (f) => Array.from({ length: 28 }, (_, i) => f(i));
  it("ein Ziel über 0 nur, wenn die 0 weit weg ist : die Hälfte von heute ; ein gesetztes wird nicht leichter", () => {
    const m = (x) => M({ ziele_spaet: { "objektiv:nk_5t": reihe((i) => (i < 27 ? 55 : x)) } });
    const { vorschlag: v } = profilzielVorschlag(["qm", "nk_5t", 0, true], m(42));
    expect([v.aktuell, v.vorschlag, v.sicher]).toEqual([0, 21, true]);
    expect(v.begruendung).toBe("Zuletzt 42 Fälle zu spät, 0 wurde nie erreicht. Der erste Schritt ist die Hälfte.");
    expect(profilzielVorschlag(["qm", "nk_5t", 0, true], m(8)).ohne.grund).toBe("Passt: Zuletzt war 8 Fälle zu spät, die 0 ist in Reichweite.".replace("war", "waren"));
    expect(profilzielVorschlag(["qm", "nk_5t", 21, false], m(50)).ohne.grund).toMatch(/^Bleibt: Zuletzt 50 Fälle zu spät/);
    expect(profilzielVorschlag(["qm", "nk_5t", 21, false], m(6)).vorschlag.vorschlag).toBe(0);
  });
  it("mehrere Regeln eines Ziels werden je Tag zusammengezählt ; nur Tage, an denen schon gemessen wurde", () => {
    const m = M({ liste_seit: "2026-12-06", ziele: { material_nicht_bereit: reihe(() => 1), bestand_niedrig: reihe((i) => (i < 18 ? 0 : 20)) } });
    expect(profilzielVorschlag(["material", "bereit", 0, true], m).vorschlag).toMatchObject({ vorschlag: 11, stichprobe: 10, sicher: false });
  });
  it("wo jeder Fall ein Verstoß ist, bleibt die Null, egal was war", () => {
    const m = M({ ziele: { fahrzeug_tuev_laeuft_ab: reihe(() => 4) } });
    expect(profilzielVorschlag(["fuhrpark", "tuev", 0, true], m).ohne.grund).toBe("Bleibt bei 0. Ein Fahrzeug ohne TÜV darf nicht fahren.");
    expect(profilzielVorschlag(["fuhrpark", "tuev", 2, false], m).vorschlag.vorschlag).toBe(0);
  });
  it("ein Ziel, das geteilt wurde, wirkt auf beide Hälften, bis jede ihr eigenes hat", () => {
    const m = profilSollKarte({ soll: [{ profil: "fahrgemeinschaft", ziel: "fahrt", wert: 2 }, { profil: "fahrgemeinschaft", ziel: "gruppe_fahrer", wert: 0 }] });
    expect([m.get("fahrgemeinschaft:fahrt_person").wert, m.get("fahrgemeinschaft:gruppe_fahrer").wert]).toEqual([2, 0]);
  });
});

describe("Übernehmen und Rückgängig", () => {
  it("Übernehmen schreibt durch die Tür des Reglers, mit dem Grund", async () => {
    const P = { fristSetzen: vi.fn(async () => ({ wert: 24 })), profilzielSetzen: vi.fn(async () => ({ wert: 2 })) }, v = zeitVorschlag(k("objektiv", "beleg_48h"), M({ zeiten: [TANK] })).vorschlag;
    await vorschlagUebernehmen(P, v);
    expect(P.fristSetzen).toHaveBeenCalledWith({ art: "objektiv", element: "beleg_48h", portee: "firma", ref: "", wert: 24, einheit: "stunden", grund: expect.stringContaining("36 von 41") });
    expect(schreibAuftrag({ art: "profilziel", profil: "qm", zielId: "nk_5t", vorschlag: 2, begruendung: "x" })).toEqual({ port: "profilzielSetzen", args: { profil: "qm", ziel: "nk_5t", wert: 2, grund: "Vorgeschlagene Schwelle: x" } });
  });
  const V = (art, ziel, vorher, nachher, am, grund = "Vorgeschlagene Schwelle: x") => ({ art, ziel, vorher, nachher, am, grund });
  const verlauf = [V("frist", "objektiv:beleg_48h@firma", null, { wert: 24, einheit: "stunden" }, "2026-12-16T10:00:00Z"), V("frist", "relance:bestaetigung:1@firma", { wert: 1, einheit: "tage" }, { wert: 2, einheit: "tage" }, "2026-12-16T09:00:00Z"),
    V("frist", "relance:bestaetigung:1@firma", null, { wert: 1, einheit: "tage" }, "2026-12-15T09:00:00Z"), V("soll", "profilziel:qm:nk_5t", { wert: 0 }, { wert: 2 }, "2026-12-14T09:00:00Z", null),
    V("soll", "profilziel:fuhrpark:tuev", null, { wert: 0 }, "2026-12-13T09:00:00Z", "Standardwert"), V("frist", "relance:nachtrag@firma", { wert: 7, einheit: "tage" }, { wert: 14, einheit: "tage" }, "2026-12-12T09:00:00Z", "Rückgängig gemacht: Der Wert davor gilt wieder."), V("autonomie", "x", {}, {}, "2026-12-16T11:00:00Z")];
  it("Rückgängig : der Wert davor kommt zurück ; war es der Standard, verschwindet die Einstellung", async () => {
    const l = letzteAenderungen(verlauf), P = { fristSetzen: vi.fn(async () => ({})), profilzielSetzen: vi.fn(async () => ({})) };
    expect(l.map((a) => [a.port, a.vorher, a.nachher])).toEqual([["fristSetzen", null, 24], ["fristSetzen", 1, 2], ["profilzielSetzen", 0, 2]]);
    for (const a of l) await aenderungZurueck(P, a);
    expect(P.fristSetzen.mock.calls.map(([a]) => [a.element, a.wert, a.einheit])).toEqual([["beleg_48h", null, "stunden"], ["bestaetigung:1", 1, "tage"]]);
    expect(P.profilzielSetzen.mock.calls[0][0]).toMatchObject({ profil: "qm", ziel: "nk_5t", wert: 0 });
  });
  it("der Schirm : Vorschlag, Grund, beide Knöpfe ; die letzte Änderung mit « Rückgängig » ; ohne Recht kein Knopf", () => {
    const daten = { darf_regeln: true, ziele: [], verlauf }, m = M({ zeiten: [TANK], profilziele: [["qm", "nk_5t", 0, true]], ziele_spaet: { "objektiv:nk_5t": Array.from({ length: 28 }, () => 30) } });
    const html = (darf) => r(h(SchwellenVorschlaege, { daten: { ...daten, darf_regeln: darf }, P: {}, details: [], zeiten: m }));
    const a = html(true);
    for (const s of ["Ziel Kraftstoff: Tankbeleg geprüft", "36 von 41 Tankbelegen", "24 Stunden", "15 Fälle", "Zuletzt geändert", "Standard → 24 Stunden", "Übernehmen"]) expect(a).toContain(s);
    expect((a.match(/data-geste="schwelle-zurueck"/g) || []).length).toBe(3);
    const b = html(false); expect(b).not.toContain("data-geste"); expect(b).toContain("36 von 41 Tankbelegen");
  });
});
