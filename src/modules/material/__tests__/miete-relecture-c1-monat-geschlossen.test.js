// ============================================================
//  10.11.2026 · MIETMATERIAL, RELECTURE C1 — LE MOIS CLOS ÉTAIT CONTOURNABLE.
//
//  LE SCÉNARIO : une location à 45 €/jour depuis le 15.09, encore ouverte ;
//  septembre est clos. `mieteSpeichern` ne demandait le verrou que pour une
//  location DÉJÀ rendue : passer le prix à 60 réécrivait septembre sans
//  refus ; de même un Beginn antidaté dans le mois clos, un Storno, une
//  archive, ou son retour.
//
//  LA RÈGLE : même verrou, même phrase (« Monat … ist geschlossen ») que les
//  autres portes du module, pour CHAQUE mois dont le coût change. Une
//  modification qui ne change le coût d'aucun mois clos (la Notiz, la date de
//  retour prévue) passe. Noms fictifs.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { materialRepository } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { istArchiviert, kostenImMonat } from "../miete.js";

const RECHT = { rolle: "material", schreibRechte: null };
const HEUTE = "2026-11-10";
const daten = (x = {}) => ({ bezeichnung: "Minibagger", menge: "1", vermieter: { name: "Muster-Verleih" }, baustelle: "Bahnhof Nord",
  beginn: "2026-09-15", rueckgabeGeplant: "2026-11-20", preisArt: "tag", preis: "45", nebenkosten: [], ...x });
const GESCHLOSSEN = /Monat 2026-09 ist geschlossen/;

let zu;   // les mois clos du scénario
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(`${HEUTE}T10:00:00Z`));
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: "Nadja Lager", rolle: "Material", drole: "material" });
  zu = new Set();
  vi.spyOn(abschlussRepository, "istGeschlossen").mockImplementation(async (m) => zu.has(m));
});
afterEach(() => { vi.restoreAllMocks(); vi.useRealTimers(); });

const lesen = async (id) => ((await materialRepository.uebersicht()).miete || []).find((x) => x.id === id);
const anlegen = (x) => materialRepository.mieteSpeichern({ daten: daten(x), wer: "Nadja Lager", ...RECHT });
const aendern = (id, x) => materialRepository.mieteSpeichern({ daten: { ...daten(x), id }, wer: "Nadja Lager", ...RECHT });

describe("C1 · mieteSpeichern : un mois clos ne se réécrit pas, location rendue ou non", () => {
  it("location OUVERTE depuis septembre, septembre clos : le prix 45 → 60 est refusé et rien ne change", async () => {
    const a = await anlegen();
    zu.add("2026-09");
    await expect(aendern(a.id, { preis: "60" })).rejects.toThrow(GESCHLOSSEN);
    const l = await lesen(a.id);
    expect(l.preis).toBe(45);
    expect(kostenImMonat(l, "2026-09", HEUTE)).toBe(16 * 45);
  });
  it("la Menge et la Preisart changent le coût de septembre : refusées elles aussi", async () => {
    const a = await anlegen();
    zu.add("2026-09");
    await expect(aendern(a.id, { menge: "3" })).rejects.toThrow(GESCHLOSSEN);
    await expect(aendern(a.id, { preisArt: "pauschal" })).rejects.toThrow(GESCHLOSSEN);
    await expect(aendern(a.id, { nebenkosten: [{ art: "lieferung", betrag: "80" }] })).rejects.toThrow(GESCHLOSSEN);
    expect(await lesen(a.id)).toMatchObject({ menge: 1, preisArt: "tag", nebenkosten: [] });
  });
  it("un Beginn antidaté DANS le mois clos est refusé", async () => {
    const a = await anlegen({ beginn: "2026-10-05" });
    zu.add("2026-09");
    await expect(aendern(a.id, { beginn: "2026-09-20" })).rejects.toThrow(GESCHLOSSEN);
    expect((await lesen(a.id)).beginn).toBe("2026-10-05");
  });
  it("un Beginn sorti du mois clos (le coût de septembre tomberait à zéro) est refusé", async () => {
    const a = await anlegen();
    zu.add("2026-09");
    await expect(aendern(a.id, { beginn: "2026-10-01" })).rejects.toThrow(GESCHLOSSEN);
    expect((await lesen(a.id)).beginn).toBe("2026-09-15");
  });
  it("une location NEUVE qui commence dans le mois clos est refusée, rien n'est écrit", async () => {
    zu.add("2026-09");
    await expect(anlegen({ beginn: "2026-09-20" })).rejects.toThrow(GESCHLOSSEN);
    expect((await materialRepository.uebersicht()).miete || []).toEqual([]);
  });
  it("le coût de septembre déplacé vers une autre Baustelle : refusé", async () => {
    const a = await anlegen();
    zu.add("2026-09");
    await expect(aendern(a.id, { baustelle: "Brücke Süd" })).rejects.toThrow(GESCHLOSSEN);
    expect((await lesen(a.id)).baustelle).toBe("Bahnhof Nord");
  });
  it("location RENDUE dans un mois clos : le prix reste refusé (comme avant)", async () => {
    const a = await anlegen();
    await materialRepository.mieteRueckgabeBestaetigen({ id: a.id, datum: "2026-09-30", wer: "Nadja Lager", ...RECHT });
    zu.add("2026-09");
    await expect(aendern(a.id, { preis: "60" })).rejects.toThrow(GESCHLOSSEN);
    expect(await lesen(a.id)).toMatchObject({ preis: 45, endkosten: 16 * 45 });
  });
  it("ce qui ne change le coût d'AUCUN mois clos passe : la Notiz, la date de retour prévue, le Mietschein", async () => {
    const a = await anlegen();
    zu.add("2026-09");
    await aendern(a.id, { notiz: "Schlüssel beim Polier", rueckgabeGeplant: "2026-11-25", vertragNr: "MS-0007" });
    expect(await lesen(a.id)).toMatchObject({ notiz: "Schlüssel beim Polier", rueckgabeGeplant: "2026-11-25", vertragNr: "MS-0007", preis: 45 });
  });
  it("un mois clos que la location ne touche pas ne bloque rien", async () => {
    const a = await anlegen({ beginn: "2026-10-05" });
    zu.add("2026-09");
    await aendern(a.id, { beginn: "2026-10-05", preis: "60" });
    expect(await lesen(a.id)).toMatchObject({ beginn: "2026-10-05", preis: 60 });
  });
  it("témoin : mois ouvert, le prix se change comme avant", async () => {
    const a = await anlegen();
    await aendern(a.id, { preis: "60" });
    expect((await lesen(a.id)).preis).toBe(60);
  });
});

describe("C1 · Stornieren / Archivieren / Wiederherstellen demandent le verrou de chaque mois couvert", () => {
  it("Stornieren d'une location ouverte depuis un mois clos : refusé, elle reste active", async () => {
    const a = await anlegen();
    zu.add("2026-09");
    await expect(materialRepository.mieteArchivieren({ id: a.id, art: "storniert", grund: "doppelt erfasst", wer: "Nadja Lager", ...RECHT }))
      .rejects.toThrow(GESCHLOSSEN);
    expect(istArchiviert(await lesen(a.id))).toBe(false);
  });
  it("Stornieren : mois ouvert, passe", async () => {
    const a = await anlegen();
    await materialRepository.mieteArchivieren({ id: a.id, art: "storniert", grund: "doppelt erfasst", wer: "Nadja Lager", ...RECHT });
    expect((await lesen(a.id)).archiv).toMatchObject({ art: "storniert" });
  });
  it("Archivieren d'une location rendue dans un mois clos : refusé", async () => {
    const a = await anlegen();
    await materialRepository.mieteRueckgabeBestaetigen({ id: a.id, datum: "2026-09-30", wer: "Nadja Lager", ...RECHT });
    zu.add("2026-09");
    await expect(materialRepository.mieteArchivieren({ id: a.id, art: "archiviert", grund: "abgerechnet", wer: "Nadja Lager", ...RECHT }))
      .rejects.toThrow(GESCHLOSSEN);
    expect(istArchiviert(await lesen(a.id))).toBe(false);
  });
  it("Archivieren : mois ouvert, passe", async () => {
    const a = await anlegen();
    await materialRepository.mieteRueckgabeBestaetigen({ id: a.id, datum: "2026-09-30", wer: "Nadja Lager", ...RECHT });
    await materialRepository.mieteArchivieren({ id: a.id, art: "archiviert", grund: "abgerechnet", wer: "Nadja Lager", ...RECHT });
    expect((await lesen(a.id)).archiv).toMatchObject({ art: "archiviert" });
  });
  it("Wiederherstellen d'une archive qui couvre un mois clos : refusé, elle reste archivée", async () => {
    const a = await anlegen();
    await materialRepository.mieteArchivieren({ id: a.id, art: "storniert", grund: "doppelt erfasst", wer: "Nadja Lager", ...RECHT });
    zu.add("2026-09");
    await expect(materialRepository.mieteWiederherstellen({ id: a.id, grund: "doch gebraucht", wer: "Nadja Lager", ...RECHT }))
      .rejects.toThrow(GESCHLOSSEN);
    expect(istArchiviert(await lesen(a.id))).toBe(true);
  });
  it("Wiederherstellen : mois ouvert, passe", async () => {
    const a = await anlegen();
    await materialRepository.mieteArchivieren({ id: a.id, art: "storniert", grund: "doppelt erfasst", wer: "Nadja Lager", ...RECHT });
    await materialRepository.mieteWiederherstellen({ id: a.id, grund: "doch gebraucht", wer: "Nadja Lager", ...RECHT });
    expect(istArchiviert(await lesen(a.id))).toBe(false);
  });
  it("une location d'octobre s'archive et se rouvre quand seul septembre est clos", async () => {
    const a = await anlegen({ beginn: "2026-10-05" });
    zu.add("2026-09");
    await materialRepository.mieteArchivieren({ id: a.id, art: "storniert", grund: "doppelt erfasst", wer: "Nadja Lager", ...RECHT });
    await materialRepository.mieteWiederherstellen({ id: a.id, grund: "doch gebraucht", wer: "Nadja Lager", ...RECHT });
    expect(istArchiviert(await lesen(a.id))).toBe(false);
  });
});
