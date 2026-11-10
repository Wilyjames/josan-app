// ============================================================
//  10.11.2026 · MIETMATERIAL — LE BANC DE LA RELECTURE, CÔTÉ PORTES
//  (magasin DÉMO, sans réseau). Un constat, un `describe` ; chaque cas joue
//  la porte et relit ce qu'elle a écrit. Le mois clos (C1) a son propre banc.
//  Noms fictifs.
// ============================================================
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { materialRepository } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";
import { MIETE_FEHLER, mieteStatus } from "../miete.js";
import { entwurfAus } from "../mieteGesten.js";

const RECHT = { rolle: "material", schreibRechte: null };
const daten = (x = {}) => ({ bezeichnung: "Rüttelplatte", menge: "1", vermieter: { name: "Muster-Verleih" }, baustelle: "Bahnhof Nord",
  beginn: "2026-11-01", rueckgabeGeplant: "2026-11-20", preisArt: "tag", preis: "37,77", nebenkosten: [{ art: "lieferung", betrag: "15" }], ...x });

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-11-10T10:00:00Z"));
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false); _resetDemo();
  setVerlaufAkteur({ name: "Nadja Lager", rolle: "Material", drole: "material" });
});
afterEach(() => { vi.useRealTimers(); });

const lesen = async (id) => ((await materialRepository.uebersicht()).miete || []).find((x) => x.id === id);
const anlegen = (x) => materialRepository.mieteSpeichern({ daten: daten(x), wer: "Nadja Lager", ...RECHT });
const aendern = (id, x) => materialRepository.mieteSpeichern({ daten: { ...daten(x), id }, wer: "Nadja Lager", ...RECHT });

describe("C8 · « Zurückgegeben » ne s'écrit pas sans date de retour", () => {
  it("une location neuve au statut « zurueckgegeben » est refusée, rien n'est écrit", async () => {
    await expect(anlegen({ status: "zurueckgegeben" })).rejects.toThrow(MIETE_FEHLER.statusOhneRueckgabe);
    expect((await materialRepository.uebersicht()).miete || []).toEqual([]);
    expect(MIETE_FEHLER.statusOhneRueckgabe).toMatch(/Rückgabe bestätigen/);
  });
  it("une location ouverte ne passe pas à « zurueckgegeben » par la modification : elle reste ouverte et se rend encore", async () => {
    const a = await anlegen();
    await expect(aendern(a.id, { status: "zurueckgegeben" })).rejects.toThrow(MIETE_FEHLER.statusOhneRueckgabe);
    expect(await lesen(a.id)).toMatchObject({ status: "im_einsatz", rueckgabeIst: null });
    const r = await materialRepository.mieteRueckgabeBestaetigen({ id: a.id, datum: "2026-11-04", wer: "Nadja Lager", ...RECHT });
    expect(r).toMatchObject({ status: "zurueckgegeben", rueckgabeIst: "2026-11-04" });
  });
  it("une location RENDUE (avec sa date) se modifie toujours, et garde son statut", async () => {
    const a = await anlegen();
    await materialRepository.mieteRueckgabeBestaetigen({ id: a.id, datum: "2026-11-04", wer: "Nadja Lager", ...RECHT });
    await aendern(a.id, { status: "zurueckgegeben", notiz: "Rechnung geprüft" });
    expect(await lesen(a.id)).toMatchObject({ status: "zurueckgegeben", rueckgabeIst: "2026-11-04", notiz: "Rechnung geprüft" });
  });
  it("les trois autres statuts passent comme avant", async () => {
    const a = await anlegen();
    for (const status of ["unterwegs", "im_einsatz", "rueckgabe_faellig"]) {
      await aendern(a.id, { status });
      expect((await lesen(a.id)).status).toBe(status);
    }
  });
});

describe("C9 · le Beginn d'une location rendue ne passe pas après son retour", () => {
  it("rendue le 04.11 : un Beginn au 06.11 est refusé, la durée et le coût final restent", async () => {
    const a = await anlegen({ preis: "20" });
    await materialRepository.mieteRueckgabeBestaetigen({ id: a.id, datum: "2026-11-04", wer: "Nadja Lager", ...RECHT });
    await expect(aendern(a.id, { preis: "20", beginn: "2026-11-06" })).rejects.toThrow(MIETE_FEHLER.beginnNachRueckgabe);
    expect(await lesen(a.id)).toMatchObject({ beginn: "2026-11-01", rueckgabeIst: "2026-11-04", endkosten: 4 * 20 + 15 });
  });
  it("le Beginn LE JOUR du retour passe (un jour d'utilisation), un Beginn antérieur aussi", async () => {
    const a = await anlegen({ preis: "20" });
    await materialRepository.mieteRueckgabeBestaetigen({ id: a.id, datum: "2026-11-04", wer: "Nadja Lager", ...RECHT });
    expect(await aendern(a.id, { preis: "20", beginn: "2026-11-04" })).toMatchObject({ beginn: "2026-11-04", endkosten: 1 * 20 + 15 });
    expect(await aendern(a.id, { preis: "20", beginn: "2026-10-30" })).toMatchObject({ beginn: "2026-10-30", endkosten: 6 * 20 + 15 });
  });
  it("une location OUVERTE déplace son Beginn librement (même dans le futur)", async () => {
    const a = await anlegen();
    expect(await aendern(a.id, { beginn: "2026-11-15" })).toMatchObject({ beginn: "2026-11-15", rueckgabeIst: null });
  });
});

describe("C16 · le statut « automatisch » suit le calendrier, aussi en modification", () => {
  const spaeter = () => vi.setSystemTime(new Date("2026-11-16T10:00:00Z"));
  it("créée avec un Beginn futur : « Unterwegs » ; modifiée en automatique après son début : « Im Einsatz »", async () => {
    const a = await anlegen({ beginn: "2026-11-15" });
    expect(a).toMatchObject({ status: "unterwegs", statusAuto: true });
    spaeter();
    expect(await aendern(a.id, { beginn: "2026-11-15", notiz: "angeliefert" })).toMatchObject({ status: "im_einsatz", statusAuto: true });
  });
  it("sans aucune écriture, l'affichage passe à « Im Einsatz » le jour du début", async () => {
    const a = await anlegen({ beginn: "2026-11-15", rueckgabeGeplant: "2026-12-20" });
    expect(mieteStatus(a, "2026-11-14")).toBe("unterwegs");
    expect(mieteStatus(a, "2026-11-15")).toBe("im_einsatz");
    expect(mieteStatus(a, "2026-12-18"), "l'alerte de retour passe toujours devant").toBe("rueckgabe_faellig");
  });
  it("en automatique, le Beginn repoussé dans le futur ramène « Unterwegs »", async () => {
    const a = await anlegen();
    expect(a.status).toBe("im_einsatz");
    expect(await aendern(a.id, { beginn: "2026-11-15" })).toMatchObject({ status: "unterwegs" });
  });
  it("un statut CHOISI à la main n'est pas recalculé, ni à l'écriture ni à l'affichage", async () => {
    const a = await anlegen({ beginn: "2026-11-15", rueckgabeGeplant: "2026-12-20", status: "unterwegs" });
    expect(a).toMatchObject({ status: "unterwegs", statusAuto: false });
    spaeter();
    expect(await aendern(a.id, { beginn: "2026-11-15", rueckgabeGeplant: "2026-12-20", status: "unterwegs" })).toMatchObject({ status: "unterwegs", statusAuto: false });
    expect(mieteStatus(await lesen(a.id), "2026-11-16")).toBe("unterwegs");
    expect(mieteStatus({ ...a, status: "rueckgabe_faellig" }, "2026-11-16")).toBe("rueckgabe_faellig");
  });
  it("revenir de « manuel » à « automatisch » recalcule", async () => {
    const a = await anlegen({ status: "rueckgabe_faellig" });
    expect(await aendern(a.id, { status: "" })).toMatchObject({ status: "im_einsatz", statusAuto: true });
  });
  it("un retour confirmé n'est JAMAIS écrasé par l'automatique", async () => {
    const a = await anlegen();
    await materialRepository.mieteRueckgabeBestaetigen({ id: a.id, datum: "2026-11-04", wer: "Nadja Lager", ...RECHT });
    expect(await aendern(a.id, { status: "", notiz: "Rechnung geprüft" })).toMatchObject({ status: "zurueckgegeben", rueckgabeIst: "2026-11-04" });
    expect(mieteStatus(await lesen(a.id), "2026-11-16")).toBe("zurueckgegeben");
  });
  it("une location stornierte / archivée ne se modifie pas : son état reste", async () => {
    const a = await anlegen({ beginn: "2026-11-15" });
    await materialRepository.mieteArchivieren({ id: a.id, art: "storniert", grund: "doppelt erfasst", wer: "Nadja Lager", ...RECHT });
    spaeter();
    await expect(aendern(a.id, { beginn: "2026-11-15" })).rejects.toThrow(MIETE_FEHLER.archiviert);
    expect(await lesen(a.id)).toMatchObject({ status: "unterwegs", archiv: { art: "storniert" } });
  });
  it("le formulaire rouvre un statut automatique en « automatisch », un statut choisi tel quel", async () => {
    expect(entwurfAus(await anlegen({ beginn: "2026-11-15" })).status).toBe("");
    expect(entwurfAus(await anlegen({ status: "rueckgabe_faellig" })).status).toBe("rueckgabe_faellig");
  });
});

describe("C6 · le journal de la maison (Verlauf) ne porte aucun montant de location", () => {
  it("erfassen, ändern, Rückgabe bestätigen : ni prix, ni coût à ce jour, ni coût final dans la trace", async () => {
    const a = await anlegen();
    await aendern(a.id, { preis: "41,13" });
    const r = await materialRepository.mieteRueckgabeBestaetigen({ id: a.id, datum: "2026-11-04", wer: "Nadja Lager", ...RECHT });
    expect(r.endkosten, "le coût final reste sur la location").toBe(Math.round((4 * 41.13 + 15) * 100) / 100);
    const spur = (await verlaufListe()).filter((e) => String(e.aktion).startsWith("material_miete_"));
    expect(spur.map((e) => e.aktion).sort()).toEqual(["material_miete_angelegt", "material_miete_geaendert", "material_miete_rueckgabe_bestaetigt"]);
    for (const e of spur) {
      const text = JSON.stringify(e);
      for (const feld of ["preis\"", "kostenBisHeute", "endkosten"]) expect(text, `${e.aktion} · ${feld}`).not.toContain(feld);
      for (const zahl of ["37.77", "41.13", "37,77", "41,13", String(r.endkosten)]) expect(text, `${e.aktion} · ${zahl}`).not.toContain(zahl);
      expect(text, "ce qui identifie la location reste").toContain("Rüttelplatte");
    }
    const rueck = spur.find((e) => e.aktion === "material_miete_rueckgabe_bestaetigt");
    expect(JSON.stringify(rueck), "la durée et la date du retour restent").toMatch(/2026-11-04/);
  });
});
