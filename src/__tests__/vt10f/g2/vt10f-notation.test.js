// ============================================================
//  VT10F · G2 · NOTATION / STELLUNGNAHME — module 20 du CONTRAT
//
//  Au moins 1 preuve positive + 1 garde négative (§3) : une Stellungnahme
//  s'ouvre, nomme des Mitarbeiter, produit une demande d'explication ; la
//  Schuldfrage tranchée pose (ou retire) un malus de note, tracé au Verlauf ;
//  le Wortlaut n°32 (la note reste interne) est vérifié comme garde négative —
//  `meineStellungnahmen` ne rend jamais le chiffre de la note ni les autres
//  noms de l'affaire à l'intéressé.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { verlaufListe } from "../../../lib/verlauf.js";
import { notationRepository } from "../../../modules/notation/repository.js";
import { weltBauen, AKTEURE, alsAkteur, DATENSATZ } from "../welt/welt.js";
import { kalenderSpielen } from "../welt/kalender.js";

const maParRolle = (code) => {
  const m = (DATENSATZ.mitarbeiter || []).find((x) =>
    x && (x.testRolle === code || x.rolle === code || x.code === code
      || String(x.id || "").toUpperCase() === code));
  if (!m) throw new Error(`Mitarbeiter ${code} introuvable dans DATENSATZ.mitarbeiter`);
  return m;
};

let T01 = null;
let T02 = null;

beforeAll(async () => {
  vi.useFakeTimers({ now: new Date(2026, 8, 20), toFake: ["Date"] });
  await weltBauen();
  await kalenderSpielen(DATENSATZ.periode.bis);
  T01 = maParRolle("T01");
  T02 = maParRolle("T02");
}, 180000);

afterAll(() => vi.useRealTimers());

// ============================================================
//  ① PREUVE POSITIVE — OUVRIR UNE AFFAIRE, LA TRANCHER
// ============================================================
describe("① Notation VT10F · une Stellungnahme s'ouvre, se répond, se tranche", () => {
  let ST = null;

  it("ouvrir la Stellungnahme nomme T01 et T02, et chacun reçoit une demande", async () => {
    ST = await alsAkteur(AKTEURE.einsatzleiter, () => notationRepository.stellungnahmeSpeichern({
      baustelle: "VT10F · Baustelle B01", betreff: "VT10F · Verspätung ohne Meldung",
      text: "Ankunft 45 Min. nach Schichtbeginn, keine Rückmeldung.",
      verursacher: [T01.id, T02.id], erstelltVon: AKTEURE.einsatzleiter.drole }));
    expect(ST.id).toBeTruthy();
    expect(ST.verursacher.sort()).toEqual([T01.id, T02.id].sort());
    const spur = (await verlaufListe("notation")).find((e) => e.aktion === "stellungnahme_erstellt" && e.ref === ST.id);
    expect(spur, "n°158 : la naissance du dossier se trace").toBeTruthy();
  });

  it("T01 répond, et sa réponse revient dans l'affaire — jamais son chiffre de note", async () => {
    await alsAkteur(AKTEURE.master, () => notationRepository.stellungnahmeAntworten({
      id: ST.id, mitarbeiterId: T01.id, text: "Bahn hatte 40 Min. Verspätung.",
      sprache: "de", wer: T01.name }));
    const mine = await notationRepository.meineStellungnahmen(T01.id);
    const zeile = mine.find((m) => m.id === ST.id);
    expect(zeile.beantwortet).toBe(true);
    expect(zeile).not.toHaveProperty("verursacher");
    expect(zeile).not.toHaveProperty("schuldfrage");
  });

  it("la Schuldfrage tranchée « verschuldet » pose un malus tracé au Verlauf", async () => {
    const uebersichtAvant = await notationRepository.uebersicht();
    const noteAvant = uebersichtAvant.bewertungEreignisse
      .filter((e) => e.mitarbeiterId === T01.id).reduce((s, e) => s + (+e.delta || 0), 0);
    const neu = await alsAkteur(AKTEURE.einsatzleiter, () => notationRepository.schuldEntscheiden({
      id: ST.id, mitarbeiterId: T01.id, entscheidung: "verschuldet",
      begruendung: "VT10F · Verspätung bestätigt, keine frühere Meldung möglich gewesen.",
      entschiedenVon: AKTEURE.einsatzleiter.name }));
    expect(neu.schuldfrage[T01.id].status).toBe("verschuldet");
    const uebersichtApres = await notationRepository.uebersicht();
    const noteApres = uebersichtApres.bewertungEreignisse
      .filter((e) => e.mitarbeiterId === T01.id).reduce((s, e) => s + (+e.delta || 0), 0);
    expect(noteApres, "un malus verschuldet doit faire baisser la note").toBeLessThan(noteAvant);
    const spur = (await verlaufListe("notation"))
      .find((e) => e.aktion === "schuldfrage_entschieden" && e.nachher === "verschuldet");
    expect(spur, "§1 : ancien → nouveau, motif obligatoire, tracé").toBeTruthy();
    expect(spur.grund).toContain("Verspätung bestätigt");
  });

  it("revenir sur la décision retire le malus posé — réversible, jamais effacé de l'histoire", async () => {
    const uebersichtAvant = await notationRepository.uebersicht();
    const noteAvant = uebersichtAvant.bewertungEreignisse
      .filter((e) => e.mitarbeiterId === T01.id).reduce((s, e) => s + (+e.delta || 0), 0);
    await alsAkteur(AKTEURE.einsatzleiter, () => notationRepository.schuldEntscheiden({
      id: ST.id, mitarbeiterId: T01.id, entscheidung: "kein_verschulden",
      entschiedenVon: AKTEURE.einsatzleiter.name }));
    const uebersichtApres = await notationRepository.uebersicht();
    const noteApres = uebersichtApres.bewertungEreignisse
      .filter((e) => e.mitarbeiterId === T01.id).reduce((s, e) => s + (+e.delta || 0), 0);
    expect(noteApres, "le malus retiré rend la note").toBeGreaterThan(noteAvant);
  });
});

// ============================================================
//  ② GARDE NÉGATIVE — SANS NOM, SANS MOTIF, RIEN NE PASSE
// ============================================================
describe("② Notation VT10F · gardes négatives — Wortlaut n°32 et motifs obligatoires", () => {
  it("trancher la Schuldfrage d'un homme NON nommé dans l'affaire est refusé", async () => {
    const st = await alsAkteur(AKTEURE.einsatzleiter, () => notationRepository.stellungnahmeSpeichern({
      baustelle: "VT10F · Baustelle B02", betreff: "VT10F · Garde négative",
      verursacher: [T02.id], erstelltVon: AKTEURE.einsatzleiter.drole }));
    await expect(alsAkteur(AKTEURE.einsatzleiter, () => notationRepository.schuldEntscheiden({
      id: st.id, mitarbeiterId: T01.id, entscheidung: "verschuldet",
      begruendung: "x", entschiedenVon: AKTEURE.einsatzleiter.name })))
      .rejects.toThrow(/nicht genannt/);
  });

  it("« verschuldet » SANS motif est refusé — le malus ne se pose jamais sans raison écrite", async () => {
    const st = await alsAkteur(AKTEURE.einsatzleiter, () => notationRepository.stellungnahmeSpeichern({
      baustelle: "VT10F · Baustelle B03", betreff: "VT10F · Motif obligatoire",
      verursacher: [T02.id], erstelltVon: AKTEURE.einsatzleiter.drole }));
    await expect(alsAkteur(AKTEURE.einsatzleiter, () => notationRepository.schuldEntscheiden({
      id: st.id, mitarbeiterId: T02.id, entscheidung: "verschuldet",
      entschiedenVon: AKTEURE.einsatzleiter.name }))).rejects.toThrow();
  });

  it("le Mitarbeiter n'apprend JAMAIS le chiffre de sa note par cette porte (Wortlaut n°32)", async () => {
    const mine = await notationRepository.meineStellungnahmen(T02.id);
    for (const z of mine) {
      expect(z).not.toHaveProperty("delta");
      expect(z).not.toHaveProperty("note");
      expect(z).not.toHaveProperty("punkte");
    }
  });
});
