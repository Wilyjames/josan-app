// ============================================================
//  EXT-05b · 28.10.2026 — MONATSSPERRE : ERLAUBEN, ABER VERFOLGEN.
//
//  Inhaber-Entscheid vom 28.10.2026 (Koordinator, PR #6) : « Eine Rechnung
//  darf auch einem abgeschlossenen Lohnmonat zugeordnet (bestätigt) werden,
//  denn die Rechnung ändert keinen Lohn. Der Vorgang wird im Verlauf vermerkt
//  („nach Abschluss zugeordnet“). `ablehnen` und `aufheben` folgen derselben
//  Regel, also ebenfalls erlaubt und verfolgt. »
//
//  VORHER (gemessen) : die Sperre war doppelt falsch. `bestaetigen` prüfte
//  nur `zrVon` — der Vorschlag 1:1 übergibt keins und ging in einen
//  geschlossenen Monat STILL durch (kein Vermerk). Mit Zeitraum, und bei
//  `ablehnen`, `aufheben`, `vorschlagWiederherstellen`, `zeitraumZuordnen`
//  wurde der Geste verweigert. Jetzt : jede dieser Türen geht durch und
//  schreibt in den Verlauf, welcher geschlossene Lohnmonat betroffen war.
//
//  Der Rückweg `vorschlagWiederherstellen` (hebt ein `ablehnen` auf) folgt
//  derselben Regel : einen Refus zuzulassen und seine Rücknahme zu sperren,
//  wäre eine Tür ohne Rückweg.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { readFileSync } from "node:fs";

const magazin = new Map();
let geschlossene = new Set();
const ereignisse = [];
const glocken = [];

vi.mock("../../../lib/storage.js", () => ({
  sGet: async (k, d) => (magazin.has(k) ? magazin.get(k) : d),
  sSet: async (k, v) => { magazin.set(k, v); },
  seriellesRepository: (_key, roh) => roh,
  // 31.10.2026 (FEHLER 130) : lib/verlauf.js meldet beim Import die eventlog-Tür am KERN an
  // (U1 c52, zeilenTuerSetzen). Ohne sie im Mock fällt die Datei beim Import (« no tests »).
  zeilenTuerSetzen: () => {},
}));
vi.mock("../../../lib/torwache.js", () => ({ torWache: () => ({}) }));
vi.mock("../../../data/queryClient.js", () => ({ queryClient: { invalidateQueries: () => {} } }));
vi.mock("../managementRepository.js", () => ({
  logEreignis: async (e) => { ereignisse.push(e); },
}));
vi.mock("../../notifications/repository.js", () => ({
  notificationsRepository: { sende: async (n) => { glocken.push(n); } },
}));
vi.mock("../../abschluss/repository.js", () => ({
  abschlussRepository: { istGeschlossen: async (m) => geschlossene.has(m) },
}));

const { rechnungRepository, RECHNUNG_ZUORDNUNG_KEY } = await import("../rechnungRepository.js");
const { verlaufVermerk } = await import("../rechnung.js");

// VT2609 : B05, KW 23.11-29.11 ; der Lohn schließt den November am 03.12.
const KEY = "23.11-29.11.26|0";
const KEY_DEZ = "07.12-13.12.26|2";
const NR = "RE-VT2609-9005";
const ort = { akteur: "LN-Management", baustelle: "VT2609-B05 Darmstadt" };
const zuordnung = () => magazin.get(RECHNUNG_ZUORDNUNG_KEY) || {};
const letztes = () => ereignisse[ereignisse.length - 1];

beforeEach(() => {
  magazin.clear();
  geschlossene = new Set(["2026-11"]);
  ereignisse.length = 0;
  glocken.length = 0;
});

describe("bestaetigen in einen geschlossenen Lohnmonat", () => {
  it("① Vorschlag 1:1 (ohne Zeitraum) : geht durch UND wird vermerkt — der Monat kommt aus dem Kasten", async () => {
    const r = await rechnungRepository.bestaetigen({ key: KEY, nr: NR, betrag: 21000, ...ort });
    expect(r.rec.bestaetigt).toBe(true);
    expect(r.rec.nach_abschluss).toEqual(["2026-11"]);
    expect(letztes()).toMatchObject({ aktion: "rechnung_zugeordnet", ref: KEY,
      details: { nachAbschluss: ["2026-11"], vermerk: "nach Abschluss zugeordnet" } });
    // die Glocke an GF + Projektmanager geht wie immer
    expect(glocken.map((g) => g.an)).toEqual(["dispo:chefin", "dispo:projektmanager"]);
  });

  it("② mit Leistungszeitraum im geschlossenen Monat : keine Verweigerung mehr", async () => {
    const r = await rechnungRepository.bestaetigen({ key: KEY, nr: NR, betrag: 21000, ...ort,
      manuell: true, zrVon: "2026-11-26", zrBis: "2026-12-09" });
    expect(zuordnung()[KEY]).toMatchObject({ nr: NR, bestaetigt: true, manuell: true, nach_abschluss: ["2026-11"] });
    expect(r.rec.zr_von).toBe("2026-11-26");
    expect(letztes().details).toMatchObject({ vermerk: "nach Abschluss zugeordnet", nachAbschluss: ["2026-11"] });
  });

  it("③ offener Monat : kein Vermerk (Gegenprobe)", async () => {
    await rechnungRepository.bestaetigen({ key: KEY_DEZ, nr: NR, betrag: 21000, ...ort });
    expect(zuordnung()[KEY_DEZ].nach_abschluss).toBeUndefined();
    expect(letztes().details.vermerk).toBeUndefined();
    expect(letztes().details.nachAbschluss).toBeUndefined();
  });

  it("④ die Wiederholung bleibt still (n°465) : kein zweiter Eintrag, keine zweite Glocke", async () => {
    await rechnungRepository.bestaetigen({ key: KEY, nr: NR, betrag: 21000, ...ort });
    const e = ereignisse.length, g = glocken.length;
    await rechnungRepository.bestaetigen({ key: KEY, nr: NR, betrag: 21000, ...ort });
    expect([ereignisse.length, glocken.length]).toEqual([e, g]);
  });
});

describe("zeitraumZuordnen — dieselbe Regel", () => {
  it("⑤ Leistungszeitraum ab einem geschlossenen Monat : geht durch, vermerkt", async () => {
    await rechnungRepository.zeitraumZuordnen({ keys: [KEY, KEY_DEZ], nr: NR, betrag: 21000,
      von: "2026-11-26", bis: "2026-12-09", akteur: "LN-Management", baustellen: ["VT2609-B05 Darmstadt"] });
    expect(zuordnung()[KEY]).toMatchObject({ bestaetigt: true, nach_abschluss: ["2026-11"] });
    expect(letztes()).toMatchObject({ aktion: "rechnung_zeitraum_zugeordnet",
      details: { vermerk: "nach Abschluss zugeordnet", nachAbschluss: ["2026-11"] } });
  });
});

describe("ablehnen, aufheben, wiederherstellen — dieselbe Regel", () => {
  it("⑥ ablehnen : erlaubt, vermerkt — der Grund bleibt Pflicht", async () => {
    await expect(rechnungRepository.ablehnen({ key: KEY, nr: NR, betrag: 21000, ...ort, grund: "" }))
      .rejects.toThrow(/Grund ist Pflicht/);
    const r = await rechnungRepository.ablehnen({ key: KEY, nr: NR, betrag: 21000, ...ort, grund: "falsche A-Nr." });
    expect(r.rec).toMatchObject({ abgelehnt: true, nach_abschluss: ["2026-11"] });
    expect(letztes()).toMatchObject({ aktion: "rechnung_vorschlag_abgelehnt", grund: "falsche A-Nr.",
      details: { vermerk: "nach Abschluss abgelehnt", nachAbschluss: ["2026-11"] } });
  });

  it("⑦ vorschlagWiederherstellen : erlaubt, vermerkt", async () => {
    await rechnungRepository.ablehnen({ key: KEY, nr: NR, betrag: 21000, ...ort, grund: "falsche A-Nr." });
    await rechnungRepository.vorschlagWiederherstellen({ key: KEY, ...ort });
    expect(zuordnung()[KEY]).toBeUndefined();
    expect(letztes()).toMatchObject({ aktion: "rechnung_vorschlag_wiederhergestellt",
      details: { vermerk: "nach Abschluss wiederhergestellt", nachAbschluss: ["2026-11"] } });
  });

  it("⑧ aufheben : erlaubt, vermerkt — der Grund bleibt Pflicht", async () => {
    await rechnungRepository.bestaetigen({ key: KEY, nr: NR, betrag: 21000, ...ort });
    await expect(rechnungRepository.aufheben({ key: KEY, ...ort, grund: " " })).rejects.toThrow(/Grund ist Pflicht/);
    await rechnungRepository.aufheben({ key: KEY, ...ort, grund: "doppelt gebucht" });
    expect(zuordnung()[KEY]).toBeUndefined();
    expect(letztes()).toMatchObject({ aktion: "rechnung_zuordnung_aufgehoben", grund: "doppelt gebucht",
      details: { vermerk: "nach Abschluss aufgehoben", nachAbschluss: ["2026-11"] } });
  });

  it("⑨ die Jahreswoche (S161-1) : der Monat des MONTAGS, Jahr inklusive", async () => {
    geschlossene = new Set(["2026-12"]);
    await rechnungRepository.ablehnen({ key: "28.12-03.01.27|2", nr: NR, betrag: 1, ...ort, grund: "x" });
    expect(letztes().details).toMatchObject({ nachAbschluss: ["2026-12"] });
  });
});

describe("der Verlauf liest den Vermerk", () => {
  it("⑩ verlaufVermerk : Wortlaut + Monat ; nichts ohne Vermerk", () => {
    expect(verlaufVermerk({ vermerk: "nach Abschluss zugeordnet", nachAbschluss: ["2026-11"] }))
      .toBe("nach Abschluss zugeordnet (Lohnmonat 2026-11 geschlossen)");
    expect(verlaufVermerk({ vermerk: "nach Abschluss aufgehoben", nachAbschluss: ["2026-11", "2026-12"] }))
      .toBe("nach Abschluss aufgehoben (Lohnmonate 2026-11, 2026-12 geschlossen)");
    expect(verlaufVermerk({})).toBe("");
    expect(verlaufVermerk(null)).toBe("");
  });

  it("⑪ die LN-Verlauf-Zeile zeigt ihn, der Hook-Kommentar sagt nicht mehr « refuse un mois clos »", () => {
    const view = readFileSync(new URL("../components/LnManagementView.jsx", import.meta.url), "utf8");
    expect(view).toMatch(/verlaufVermerk\(d\)/);
    const hooks = readFileSync(new URL("../hooks.js", import.meta.url), "utf8");
    expect(hooks).not.toMatch(/bestaetigen` refuse un mois clos/);
  });
});

describe("die Tage des Kastens, nicht nur sein Montag (VT2609, gemessen im Ende-zu-Ende-Banc)", () => {
  // Die Woche 30.11–06.12 beginnt im November. B03 bi 16 arbeitet dort nur am 01. und 02.12.
  const KEY_WECHSEL = "30.11-06.12.26|16";

  it("⑫ mit `tage` [1, 2] (01.–02.12.) : kein Vermerk — der Kasten berührt den November nicht", async () => {
    const r = await rechnungRepository.bestaetigen({ key: KEY_WECHSEL, nr: NR, betrag: 1, ...ort, tage: [1, 2] });
    expect(r.rec.nach_abschluss).toBeUndefined();
    expect(letztes().details.vermerk).toBeUndefined();
  });

  it("⑬ mit `tage` [0, 1] (30.11. dabei) : vermerkt ; ohne `tage` gilt der Montag wie bisher", async () => {
    const r = await rechnungRepository.ablehnen({ key: KEY_WECHSEL, nr: NR, betrag: 1, ...ort, grund: "x", tage: [0, 1] });
    expect(r.rec.nach_abschluss).toEqual(["2026-11"]);
    await rechnungRepository.vorschlagWiederherstellen({ key: KEY_WECHSEL, ...ort });
    expect(letztes().details).toMatchObject({ nachAbschluss: ["2026-11"] });
  });

  it("⑭ aufheben liest auch den Leistungszeitraum der Zuordnung, die geht ; der Lot liest von–bis, Monat in der Mitte inklusive", async () => {
    geschlossene = new Set(["2026-10", "2026-11"]);
    await rechnungRepository.bestaetigen({ key: KEY_DEZ, nr: NR, betrag: 5, ...ort, manuell: true, zrVon: "2026-10-28", zrBis: "2026-12-09", tage: [2] });
    expect(zuordnung()[KEY_DEZ].nach_abschluss).toEqual(["2026-10", "2026-11"]);
    await rechnungRepository.aufheben({ key: KEY_DEZ, ...ort, grund: "falsch", tage: [2] });
    expect(letztes().details).toMatchObject({ nachAbschluss: ["2026-10", "2026-11"] });
    await rechnungRepository.zeitraumZuordnen({ keys: [KEY_DEZ], nr: NR, betrag: 6, von: "2026-12-07", bis: "2026-12-09",
      akteur: "LN-Management", baustellen: ["VT2609-B05 Darmstadt"] });
    expect(zuordnung()[KEY_DEZ].nach_abschluss).toBeUndefined();
  });

  it("⑮ die Türen des Schirms reichen die Tage weiter (Hook, rechnungInsPlan)", () => {
    const hooks = readFileSync(new URL("../hooks.js", import.meta.url), "utf8");
    expect(hooks.match(/tage: e\.tage \}\)/g) || []).toHaveLength(3);
    const plan = readFileSync(new URL("../rechnungInsPlan.js", import.meta.url), "utf8");
    expect(plan.match(/tage: e\.tage \}\)/g) || []).toHaveLength(3);
  });
});
