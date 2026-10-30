// K3-COCKPIT-08 (30.10.2026) — Schirm-Test nach der Josan-Cockpit-Beschreibung,
// Kapitel 08 „Anwesenheit, Ist-Zeiten und Durchführung“. Je Aussage des
// Kapitels ein Punkt K08.n (Katalog: docs/COCKPIT-TEST/ERGEBNIS-k3-k08.md).
// Ist eine Aussage im Code kaputt, ist ihr Punkt hier rot.
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";

const GESENDET = [];
vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository,
    sende: async (n) => { GESENDET.push(n); return n; }, zurueckziehen: async () => {} } };
});

const { MEM, setDemo, sGet } = await import("../../../lib/storage.js");
const { rechteDienst } = await import("../../../lib/dienste.js");
const L = await import("../logic.js");
const Z = await import("../zeiterfassung.js");
const A = await import("../abrechnung.js");
const { maZeitFehler, pruefStempel, ZEIT_MA_GEPRUEFT } = await import("../maRecht.js");
const { zeitbefundRepository } = await import("../repository.js");
const { istEinsatz, konstatOffen, KONSTAT_OFFEN } = await import("../../../lib/lohn.js");
const { statusFuer } = await import("../../bestaetigung/logic.js");
const { schnappschuss, fingerprint } = await import("../../../lib/woche.js");

const SRC = (p) => readFileSync(new URL(p, import.meta.url), "utf8");
const ANTR_REPO = SRC("../../antraege/repository.js");
const APP = SRC("../../../legacy/App.jsx");

const P = { name: "TEST-COCKPIT Tom", maId: "tc-1" };
const ORT = { weekTag: "KW45-K08", bi: 0, d: 1, pi: 2 };
const TAG = "2026-11-03";

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; GESENDET.length = 0; });

describe("K08 · Anwesenheit, Ist-Zeiten und Durchführung", () => {
  it("K08.1 geplant, bestätigt, gemeldet und geprüft sind vier getrennte Felder", () => {
    const zb = L.leererZeitbefund({ sid: "S1", tag: TAG, person: P, ort: ORT });
    expect(zb.plan).toBeNull();
    expect(zb.versprechen).toBeNull();
    expect(zb.praesenz.status).toBe("offen");
    expect(zb.ist).toBeNull();
    expect(zb.durchfuehrung.status).toBe("offen");
  });

  it("K08.2 ein Zeitbefund je Person + Schicht, ohne Schicht je Person + Tag", () => {
    expect(L.zeitbefundId({ sid: "S1", tag: TAG, person: P })).toMatch(/^s:S1\|p:/);
    expect(L.zeitbefundId({ tag: TAG, person: P })).toMatch(/^t:2026-11-03\|p:/);
    expect(L.zeitbefundId({ sid: "S1" })).toBe("");
  });

  it("K08.3 jeder Wert trägt seine Herkunft (wer, wann, Kanal)", async () => {
    expect(L.quelleVon({ wer: "x", kanal: "" })).toBeNull();
    expect(L.quelleFehler("")).toBe(L.KEIN_KANAL);
    const r = await zeitbefundRepository.istSetzen({ sid: "S1", tag: TAG, person: P, ort: ORT,
      von: "07:00", bis: "15:00", akteur: "TEST-COCKPIT EL", rolle: "einsatzleiter" });
    expect(r.quelle).toMatchObject({ wer: "TEST-COCKPIT EL", kanal: "einsatzleiter" });
    expect(r.quelle.wann).toBeTruthy();
  });

  it("K08.4 Planwerte werden nur mit ausdrücklicher Bestätigung zum Ist", async () => {
    expect(L.nachPlanFehler({ bestaetigt: false, von: "07:00", bis: "15:00" })).toBe(L.NACH_PLAN_UNBESTAETIGT);
    expect(L.nachPlanFehler({ bestaetigt: true, von: "07:00", bis: "15:00" })).toBe("");
    await expect(zeitbefundRepository.kastenNachPlan({ bestaetigt: false,
      eintraege: [{ sid: "S1", tag: TAG, person: P, ort: ORT, von: "07:00", bis: "15:00" }],
      akteur: "TEST-COCKPIT EL", rolle: "einsatzleiter" })).rejects.toThrow(/bestätigt/);
    expect(await sGet("state:ist", {})).toEqual({});
  });

  it("K08.5 ein Plan allein ist kein Beweis: offen, und eine vergangene Schicht ohne Befund wird nicht bezahlt", () => {
    const zb = { ...L.leererZeitbefund({ sid: "S1", tag: TAG, person: P, ort: ORT }),
      plan: { von: "07:00", bis: "15:00" } };
    expect(zb.praesenz.status).toBe("offen");
    expect(L.wasFehlt(zb)).toContain("praesenz");
    const e = { konstatOffen: true, wirk: { zaehlt: true, lohn: true, zuschl: true } };
    expect(konstatOffen(e, null, new Date("2026-10-05T10:00:00Z"))).toBe(true);
    expect(KONSTAT_OFFEN.lohn).toBe(false);
  });

  it("K08.6 der Mitarbeiter meldet abweichende Zeiten für sich, nie für eine geprüfte Zelle", () => {
    expect(maZeitFehler({ week: null, ort: ORT, wer: P, vorher: { geprueft: { von: "x" } } })).toBe(ZEIT_MA_GEPRUEFT);
    expect(pruefStempel({ rolle: "mitarbeiter", akteur: "x" })).toBeNull();
    expect(rechteDienst.darf("zeitbefund", "mitarbeiter", null)).toBe(false);
  });

  it("K08.7 der Sakra erfasst nur sein Team und nur den Tag selbst", () => {
    expect(L.sakraFehler({ melderTeam: "B1", schichtTeam: "B2", tag: TAG, heute: TAG })).toBe(L.SAKRA_FREMDES_TEAM);
    expect(L.sakraFehler({ melderTeam: "B1", schichtTeam: "B1", tag: "2026-11-02", heute: TAG })).toBe(L.SAKRA_ANDERER_TAG);
    expect(L.sakraFehler({ melderTeam: "B1", schichtTeam: "B1", tag: TAG, heute: TAG })).toBe("");
  });

  it("K08.8 der Sakra meldet, er qualifiziert nicht (kein Grund)", async () => {
    expect(L.sakraFehler({ tag: TAG, heute: TAG, grund: "krank" })).toBe(L.SAKRA_QUALIFIZIERT_NICHT);
    const r = await zeitbefundRepository.melden({ sid: "S1", tag: TAG, person: P, ort: ORT,
      status: "abwesend", melderTeam: "B1", schichtTeam: "B1", heute: TAG,
      melder: "TEST-COCKPIT Sakra", rolle: "mitarbeiter" });
    expect(r.quelle.kanal).toBe("sakra");
    expect(r.grund).toBeNull();
  });

  it("K08.9 die Einsatzleitung ordnet Abwesenheiten mit Pflicht-Grund ein", async () => {
    await expect(zeitbefundRepository.qualifizieren({ sid: "S1", tag: TAG, person: P, ort: ORT,
      status: "abwesend", grund: "", akteur: "TEST-COCKPIT EL", rolle: "einsatzleiter" })).rejects.toThrow();
    const r = await zeitbefundRepository.qualifizieren({ sid: "S1", tag: TAG, person: P, ort: ORT,
      status: "abwesend", grund: "krank", akteur: "TEST-COCKPIT EL", rolle: "einsatzleiter" });
    expect(r).toMatchObject({ status: "abwesend", grund: "krank" });
    expect(r.quelle.kanal).toBe("einsatzleiter");
  });

  it("K08.10 eine Abwesenheits-Meldung des Sakra geht zur Einordnung an die Einsatzleitung", async () => {
    await zeitbefundRepository.melden({ sid: "S1", tag: TAG, person: P, ort: ORT,
      status: "abwesend", melderTeam: "B1", schichtTeam: "B1", heute: TAG,
      melder: "TEST-COCKPIT Sakra", rolle: "mitarbeiter" });
    expect(GESENDET.some((n) => n.an === "dispo:einsatzleiter")).toBe(true);
  });

  it("K08.11 Prüfrechte und Freigaben sind gesondert (nicht jeder Erfasser gibt frei)", () => {
    expect(A.istFreigabeRolleFehler("lohn")).toBe("");
    expect(A.istFreigabeRolleFehler("mitarbeiter")).not.toBe("");
    expect(A.istFreigabeRolleFehler("fuhrpark")).not.toBe("");
  });

  it("K08.12 „Schicht bestätigt“ gilt für den bestätigten Planstand — ändert sich der Plan, ist sie neu zu bestätigen", () => {
    const monday = "2026-11-02T00:00:00.000Z";
    const e = { tag: 1, uhrzeit: "07:00-15:00", baustelle: "TEST-COCKPIT B", tp: "", funktion: "300" };
    const snap = schnappschuss(e, monday);
    const eintrag = { st: "bestaetigt", ts: "2026-10-30T08:00:00Z", v: fingerprint(snap), snap };
    expect(statusFuer(e, monday, null, eintrag).st).toBe("bestaetigt");
    expect(statusFuer({ ...e, baustelle: "TEST-COCKPIT C" }, monday, null, eintrag).st).toBe("geaendert");
    // Inhaber 22.10.2026 (woche.js:109): eine neue Uhrzeit hält die Zusage, wird aber angezeigt
    const z = statusFuer({ ...e, uhrzeit: "09:00-17:00" }, monday, null, eintrag);
    expect(z).toMatchObject({ st: "bestaetigt", uhrzeitAlt: "07:00-15:00", uhrzeitNeu: "09:00-17:00" });
  });

  it("K08.13 „Ich bin vor Ort“ schreibt eine Meldung mit Zeitpunkt (jetzt, nicht wählbar), einmal je Schicht", () => {
    const f = ANTR_REPO.slice(ANTR_REPO.indexOf("async checkinBuchen("), ANTR_REPO.indexOf("async checkinBuchen(") + 4000);
    expect(f).toMatch(/const am = jetzt\(\)/);
    expect(f).toMatch(/if \(schon\) return schon/);
    expect(f).toContain('aktion: "checkin_gebucht"');
  });

  it("K08.14 Ist-Zeiten werden erfasst und liegen neben dem Plan", async () => {
    await zeitbefundRepository.istSetzen({ sid: "S1", tag: TAG, person: P, ort: ORT,
      von: "07:00", bis: "16:00", akteur: "TEST-COCKPIT EL", rolle: "einsatzleiter" });
    const I = await sGet("state:ist", {});
    expect(Object.values(I)[0]).toMatchObject({ von: "07:00", bis: "16:00" });
  });

  it("K08.15 nur ein Berechtigter gibt frei; eine geänderte Ist-Zeit verliert die Freigabe", () => {
    expect(A.istMarkeNachKorrektur({ rolle: "lohn", vorher: null, von: "07:00", bis: "15:00" })).toBe("ok");
    expect(A.istMarkeNachKorrektur({ rolle: "teamleiter", vorher: { von: "07:00", bis: "15:00", st: "ok" },
      von: "07:00", bis: "19:00" })).toBeNull();
    expect(A.abgleichBeimSpeichern({ von: "07:00", bis: "15:00", abgleich: "ok" }, "07:00", "19:00")).toBeNull();
  });

  it("K08.16 Soll/Ist-Abweichungen werden sichtbar", () => {
    const ab = A.abweichungVon({ vorschlagMinuten: 480, abrechnungMinuten: 540 });
    expect(ab).toBeTruthy();
    expect(JSON.stringify(ab)).toMatch(/60/);
  });

  it("K08.17 für den Lohn zählt die qualifizierte Ist-Zeit, eine nicht freigegebene nicht", () => {
    const e = { von: "07:00", bis: "15:00", net: 480 };
    expect(istEinsatz(e, { von: "07:00", bis: "17:00", st: "ok" }, "2026-10-05").ist).toBe(true);
    expect(istEinsatz(e, { von: "07:00", bis: "17:00" }, "2026-10-05").ist).toBe(false);
    const r = Z.fuerLnwVorbereitung([{ ...L.leererZeitbefund({ sid: "S1", tag: TAG, person: P, ort: ORT }),
      ist: { von: "07:00", bis: "17:00" } }]);
    expect(r.nichtFreigegeben.length + r.offen.length).toBeGreaterThan(0);
  });

  it("K08.18 fehlende Angaben sind weder null Stunden noch eine erledigte Schicht", () => {
    const zb = { ...L.leererZeitbefund({ sid: "S1", tag: TAG, person: P, ort: ORT }),
      praesenz: { status: "anwesend", grund: null, quelle: null } };
    expect(L.wasFehlt(zb)).toEqual(expect.arrayContaining(["ist", "durchfuehrung"]));
    const h = Z.abschlussHindernis({ zeitbefunde: [zb], monat: "2026-11" });
    expect(h.erlaubt).toBe(false);
    expect(h.namen).toContain("TEST-COCKPIT Tom");
    expect(Z.abschlussHindernis({ zeitbefunde: null, monat: "2026-11" })).toBeNull();
  });

  it("K08.19 Korrekturen sind nachvollziehbar: Kategorie und Text Pflicht, im Verlauf", async () => {
    expect(L.korrekturFehler({ kategorie: "", text: "x" })).toBe(L.KORREKTUR_OHNE_KATEGORIE);
    expect(L.korrekturFehler({ kategorie: "zeit_falsch", text: "" })).toBe(L.KORREKTUR_OHNE_TEXT);
    await zeitbefundRepository.istSetzen({ sid: "S1", tag: TAG, person: P, ort: ORT,
      von: "07:00", bis: "15:00", akteur: "TEST-COCKPIT EL", rolle: "einsatzleiter" });
    await zeitbefundRepository.istSetzen({ sid: "S1", tag: TAG, person: P, ort: ORT,
      von: "07:00", bis: "16:00", akteur: "TEST-COCKPIT EL", rolle: "einsatzleiter" });
    const roh = JSON.stringify(MEM);
    expect(roh).toContain("zeitbefund_ist_gesetzt");
    expect(roh).toContain("07:00–15:00");
  });

  it("K08.20 der Check-in speichert keinen Standort; der Notfall-Standort ist ein eigener Vorgang", () => {
    const f = ANTR_REPO.slice(ANTR_REPO.indexOf("async checkinBuchen("), ANTR_REPO.indexOf("async checkinBuchen(") + 4000);
    const neu = f.slice(f.indexOf("const neu = {"), f.indexOf("};", f.indexOf("const neu = {")));
    expect(neu).not.toMatch(/lat|lng|coords|position|standort/i);
    expect(APP).not.toMatch(/watchPosition/);
    expect(APP).toContain("📍 Meinen Standort senden");
  });
});
