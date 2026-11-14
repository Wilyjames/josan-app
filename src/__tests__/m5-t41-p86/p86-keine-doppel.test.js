// P86 (T41, C-QM) — D1 Gate Sweep ⑦ (l4c-d1 @17d296bb40) derrière `nk:keine_doppel_massnahme` (read_from, Standard AUS).
// EIN : la même mesure (art, texte, responsable, délai) et la même question à la même personne (encore ouverte)
// ne s'inscrivent qu'une fois, même sans clientRequestId. AUS : comme hier (seule la clef d'envoi dédoublonne).
import { describe, it, expect, beforeEach, afterEach } from "vitest";

const S = await import("../../lib/storage.js");
const { setVerlaufAkteur } = await import("../../lib/verlauf.js");
const NK = await import("../../lib/audit/nichtkonformitaeten.js");
const { _resetDemo } = await import("../../modules/notifications/repository.js");
const { _readFromFuerBank } = await import("../../data/backendFlag.js");

const ZIEL = { art: "akte", id: "AKTE-P86", bezeichnung: "TEST-Baustelle" };
const JETZT = "2026-10-30T08:00:00.000Z";
const R = NK.nichtkonformitaetenRepository;

async function fall() {
  setVerlaufAkteur({ name: "TEST-QM", drole: "qm" });
  const r = await R.erfassen({ herkunft: "kontrolle", herkunftRef: "KON-P86", ziel: ZIEL, titel: "TEST Abweichung", beschreibung: "TEST", jetzt: JETZT, von: "TEST-QM", drole: "qm" });
  expect(r.art, JSON.stringify(r)).toBe("erfasst");
  return r.nichtkonformitaet.id;
}
const MASS = (id) => ({ id, art: "korrektur", text: "Absperrung erneuern", verantwortlich: "TEST-TL", frist: "2026-11-05", von: "TEST-QM", drole: "qm", jetzt: JETZT });
const FRAGE = (id) => ({ id, maId: "ma-1", name: "Anna Muster", frage: "Was ist passiert?", von: "TEST-QM", drole: "qm", jetzt: JETZT });
const akte = async (id) => (await R.liste()).find((n) => n.id === id);

beforeEach(() => { S.setDemo(true); for (const k of Object.keys(S.MEM)) delete S.MEM[k]; _resetDemo(); _readFromFuerBank(null); });
afterEach(() => { setVerlaufAkteur(null); _readFromFuerBank(null); });

describe("P86 · une seule mesure, une seule question", () => {
  it("la clé", () => { expect(NK.NK_KEINE_DOPPEL_SCHALTER).toBe("nk:keine_doppel_massnahme"); });
  it("AUS : deux fois la même mesure sans clef d'envoi → deux mesures, comme hier", async () => {
    const id = await fall();
    await R.massnahmeHinzufuegen(MASS(id)); await R.massnahmeHinzufuegen(MASS(id));
    expect((await akte(id)).massnahmen.length).toBe(2);
  });
  it("EIN : la même mesure deux fois → une seule ; une autre mesure passe", async () => {
    _readFromFuerBank({ "nk:keine_doppel_massnahme": "an" });
    const id = await fall();
    await R.massnahmeHinzufuegen(MASS(id));
    await R.massnahmeHinzufuegen(MASS(id));
    expect((await akte(id)).massnahmen.length, "le second clic n'inscrit rien").toBe(1);
    await R.massnahmeHinzufuegen({ ...MASS(id), frist: "2026-11-12" });
    expect((await akte(id)).massnahmen.length).toBe(2);
  });
  it("AUS : la même question deux fois → deux demandes, comme hier", async () => {
    const id = await fall();
    await R.erklaerungAnfordern(FRAGE(id)); await R.erklaerungAnfordern(FRAGE(id));
    expect((await akte(id)).erklaerungen.length).toBe(2);
  });
  it("EIN : la même question à la même personne → une seule demande", async () => {
    _readFromFuerBank({ "nk:keine_doppel_massnahme": "an" });
    const id = await fall();
    await R.erklaerungAnfordern(FRAGE(id)); await R.erklaerungAnfordern(FRAGE(id));
    await R.erklaerungAnfordern({ ...FRAGE(id), maId: "ma-2", name: "Bert Muster" });
    expect((await akte(id)).erklaerungen.length).toBe(2);
  });
});
