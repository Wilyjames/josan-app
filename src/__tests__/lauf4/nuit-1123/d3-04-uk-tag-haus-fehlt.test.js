// ============================================================
//  NUIT 23.11 · n°606 · d3-04 — L'AVIS QUI NE PART PAS (`unterkunftRepository.tagSetzen`).
//  Appelée avec un `unterkunftId` qui ne désigne aucune maison, la porte rend `[]` en silence
//  et écrit « tag_gesetzt » au Verlauf : le geste a l'air fait, aucune cloche ne part, rien
//  n'est posé. Correctif sous read_from["unterkunft:tag_haus_fehlt_1123"] = "an" (AUS par
//  défaut) : la porte refuse par son nom, « Unterkunft nicht gefunden. », rien n'est écrit.
//  Données inventées.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";

const S = await import("../../../lib/storage.js");
S.setDemo(true);
const { setVerlaufAkteur, verlaufListe } = await import("../../../lib/verlauf.js");
const { unterkunftRepository, UNTERKUNFT_KEY } = await import("../../../modules/unterkunft/repository.js");
const { schalterLeserSetzen } = await import("../../../lib/schalterKarte.js");

const SCHALTER = "unterkunft:tag_haus_fehlt_1123";
const haus = () => unterkunftRepository.anlegen({
  name: "Testhaus Süd", adresse: "Testweg 2", plaetze: 2, kostenMonat: 500, betten: ["T1", "T2"] }, "Test Admin");
const GESTE = (unterkunftId) => ({ maId: null, name: "Test Person", datum: "2099-11-27", unterkunftId });
const tagGesetzt = async () => ((await verlaufListe("unterkunft")) || []).filter((l) => l.aktion === "tag_gesetzt");
const AN = () => schalterLeserSetzen(() => ({ [SCHALTER]: "an" }));

beforeEach(() => { for (const k of Object.keys(S.MEM)) delete S.MEM[k]; setVerlaufAkteur({ name: "Test Einsatzleitung", rolle: "einsatzleiter" }); });
afterEach(() => schalterLeserSetzen(null));

describe("d3-04 · une maison introuvable est refusée, pas tue", () => {
  it("AN : id inconnu → « Unterkunft nicht gefunden. », pas de « tag_gesetzt », magasin inchangé", async () => {
    await haus(); AN();
    const vorher = JSON.stringify(await S.sGet(UNTERKUNFT_KEY, null));
    await expect(unterkunftRepository.tagSetzen(GESTE("uk-test-gibt-es-nicht"), "Test Einsatzleitung"))
      .rejects.toThrow("Unterkunft nicht gefunden.");
    expect(await tagGesetzt()).toEqual([]);
    expect(JSON.stringify(await S.sGet(UNTERKUNFT_KEY, null))).toBe(vorher);
  });
  it("AN : avec le vrai id, le jour se pose comme avant", async () => {
    const u = await haus(); AN();
    const schritte = await unterkunftRepository.tagSetzen(GESTE(u.id), "Test Einsatzleitung");
    expect(schritte).toEqual([{ aktion: "tag_gesetzt", haus: u.name }]);
  });
  it("AN : sans maison (Auszug du jour), pas de refus", async () => {
    await haus(); AN();
    await expect(unterkunftRepository.tagSetzen(GESTE(null), "Test Einsatzleitung")).resolves.toBeTruthy();
  });
  it("AUS (défaut) : le comportement d'avant — `[]` en silence", async () => {
    await haus();
    await expect(unterkunftRepository.tagSetzen(GESTE("uk-test-gibt-es-nicht"), "Test Einsatzleitung")).resolves.toEqual([]);
  });
});
