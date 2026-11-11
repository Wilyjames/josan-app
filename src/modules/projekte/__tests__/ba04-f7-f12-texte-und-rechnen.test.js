// m1/ba-04-chantier-1111 (11.11.2026) — revue rev-projekte F7, F8, F9, F10, F12 (EXÉCUTÉS par la revue).
//  F7  : PDF du projet — l'Ist corrigé à la main : Summe ≠ somme des lignes, sans un mot → la phrase de l'écran.
//  F8  : « Verlängerung … gemessen » comptait des Schichten À VENIR → projektIstRand s'arrête à `heute`.
//  F9  : « 1 liegen seit über 14 Tagen » (pluriel pour un ; « über 14 » faux pour un genehmigt au seuil 7).
//  F10 : cloche LV « über 1 Lose ».
//  F12 : un numéro porté seulement par des Schichten stornées était proposé comme projet.
//  Données inventées.
import { describe, it, expect } from "vitest";
import { projektDokument } from "../export.js";
import { projektIstRand, unbekannteNummern } from "../logic.js";
import { nachtragUebersicht } from "../nachtrag.js";
import { lvAlarme } from "../lvLose.js";

const MONTAG = new Date("2026-11-23T00:00:00.000Z").toISOString();
const frei = { funktion: "", gemeldet: "", abgerechnet: "", auto: "" };
const tagFelder = { ln: "", lo: "", re: "", kritisch: "", tp: "", ap: "", shareId: "", sap: "" };
const leer = { uhrzeit: "", kunde: "", anr: "", status: "", pnr: "", ...tagFelder };
const woche = (status = "") => ({ tag: "23.11-29.11.26", monday: MONTAG, blocks: [{
  addr: "", rechnr: "", titles: ["BA04 Baustelle", "", "", "", "", "", ""],
  days: [{ uhrzeit: "07:00-15:00", kunde: "BA04 Kunde", anr: "A-404", status, pnr: "P-404", ...tagFelder }, leer, leer,
    { uhrzeit: "07:00-15:00", kunde: "BA04 Kunde", anr: "A-404", status, pnr: "P-404", ...tagFelder }, leer, leer, leer],
  pers: [{ perDay: [{ funktion: "100 SI", gemeldet: "BA04 Person", abgerechnet: "", auto: "" }, frei, frei,
    { funktion: "100 SI", gemeldet: "BA04 Person", abgerechnet: "", auto: "" }, frei, frei, frei] }], mat: [] }] });
const texte = (doc) => JSON.stringify(doc);

describe("F7 · le PDF dit que l'Ist est corrigé à la main", () => {
  const ist = { perioden: { kw: [{ label: "KW 48", schichten: 2, stunden: 16, verbraucht: 800 }] }, schichten: 2, gesamtStunden: 20, verbraucht: 1000, korrigiert: true };
  it("korrigiert → une phrase explique l'écart Summe / lignes", () => {
    expect(texte(projektDokument({ projekt: { titel: "P" }, ist, budget: { gesamt: 0, verbraucht: 1000, rest: 0 } }))).toMatch(/von Hand korrigiert/);
  });
  it("témoin : sans correction, pas de phrase", () => {
    expect(texte(projektDokument({ projekt: { titel: "P" }, ist: { ...ist, korrigiert: false }, budget: { gesamt: 0, verbraucht: 800, rest: 0 } }))).not.toMatch(/von Hand korrigiert/);
  });
});

describe("F8 · la Verlängerung se mesure sur ce qui a eu lieu", () => {
  const projekt = { id: "p", pnr: "P-404", anrs: [], baustellen: [] };
  it("heute = mardi 24.11 : la Schicht du jeudi 26.11 ne compte pas", () => {
    expect(projektIstRand({ weeks: [woche()], projekt, heute: "2026-11-24" }).bisDatum).toBe("2026-11-23");
  });
  it("témoin : sans `heute`, la règle d'avant (tout le plan)", () => {
    expect(projektIstRand({ weeks: [woche()], projekt }).bisDatum).toBe("2026-11-26");
  });
  it("l'écran passe le jour de Berlin", async () => {
    const { readFileSync } = await import("node:fs");
    const src = readFileSync(new URL("../components/ProjekteBereich.jsx", import.meta.url), "utf8");
    expect(src).toMatch(/projektIstRand\(\{ weeks, projekt, heute: berlinTag\(new Date\(\)\) \}\)/);
  });
});

describe("F9 · « liegt / liegen seit … » dit vrai", () => {
  it("un seul Nachtrag : singulier, et la durée réelle la plus courte", () => {
    const u = nachtragUebersicht([{ id: "n", status: "erfasst", betrag: 10, ts: "2026-07-01T08:00:00Z" }], { heute: new Date("2026-08-10T12:00:00") });
    expect(u.text).toContain("1 liegt seit mindestens 40 Tagen");
  });
  it("genehmigt au seuil 7 : pas « über 14 »", () => {
    const u = nachtragUebersicht([{ id: "n", status: "genehmigt", betrag: 10, genehmigtTs: "2026-08-01T08:00:00Z" },
      { id: "m", status: "erfasst", betrag: 10, ts: "2026-07-01T08:00:00Z" }], { heute: new Date("2026-08-10T12:00:00") });
    expect(u.text).toContain("2 liegen seit mindestens 9 Tagen");
    expect(u.text).not.toContain("über 14");
  });
});

describe("F10 · la cloche LV accorde « Los »", () => {
  it("un seul Los → « über 1 Los »", () => {
    const projekt = { id: "p", titel: "P", lose: [{ id: "l1", projektNr: "L-1", positionen: [{ nr: "1", kurztext: "Einsatz", einheit: "h", preis: 10, mengeLV: 100, mengeNT: 0 }],
      abrufe: [{ ln: "LN 1", rechnungNr: "R-1", mengen: { 1: 99 } }], rechnungsSchluessel: [] }] };
    const r = lvAlarme([projekt], { reg: [{ nr: "R-1", anr: "L-1", netto: 990, von: "2026-11-01" }], zuordnung: { k: { nr: "R-1", bestaetigt: true } } });
    const gesamt = r.meldungen.filter((m) => m.id.includes(":gesamt:"));
    expect(gesamt.length).toBeGreaterThan(0);
    expect(gesamt[0].text).toContain("über 1 Los");
    expect(gesamt[0].text).not.toContain("1 Lose");
  });
});

describe("F12 · un numéro des seules Schichten stornées n'est pas proposé", () => {
  it("stornées → aucun Vorschlag", () => { expect(unbekannteNummern({ weeks: [woche("Storniert")], projekte: [] })).toEqual([]); });
  it("témoin : Schicht vivante → le Vorschlag", () => { expect(unbekannteNummern({ weeks: [woche()], projekte: [] })).toHaveLength(1); });
});
