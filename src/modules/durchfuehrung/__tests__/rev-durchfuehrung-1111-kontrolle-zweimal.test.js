// ============================================================
//  11.11.2026 · REVUE DU DOMAINE « durchfuehrung » (REV-DF-1111) — R1
//  CONFIRMER UNE SECONDE FOIS CE QUI EST DÉJÀ CONFIRMÉ N'EST PAS UN ACTE.
//
//  « ✓ Situation bestätigen » reste à l'écran une fois la situation confirmée.
//  Un second clic (une minute plus tard, ou par une collègue) réécrivait
//  `state:elkontrolle` — l'attestation d'origine (qui, quand) ÉCRASÉE par la
//  seconde — et laissait une ligne « bestaetigt → bestaetigt » au Verlauf.
//  C'est le défaut que le n°239 nomme (« l'attestation d'origine ÉCRASÉE ») et
//  la règle Q20 / n°465 : le rejeu ne réécrit pas le magasin.
//  Une décision qui CHANGE (autre statut, autre remarque) s'écrit toujours.
//  Mondes inventés, aucune personne réelle.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { EVENTLOG_KEY, setVerlaufAkteur } from "../../../lib/verlauf.js";
import { kontrolleRepository, KONTROLLE_KEY, kontrollKey } from "../kontrolle.js";

const durchLog = async () =>
  (await sGet(EVENTLOG_KEY, [])).filter((x) => x && x.domaene === "durchfuehrung");
const SCHICHT = { tag: "KW41", bi: 0, d: 0, baustelle: "BS-ERFUNDEN", schichtDatum: "2026-10-05",
  rolle: "einsatzleiter" };
const K = kontrollKey("KW41", 0, 0);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Testleitung Eins", rolle: "einsatzleiter" });
});

describe("R1 · la seconde confirmation d'une situation déjà confirmée", () => {
  it("garde l'attestation d'origine et n'écrit aucune seconde ligne", async () => {
    await kontrolleRepository.setzen({ ...SCHICHT, status: "bestaetigt", wer: "Testleitung Eins" });
    const erste = (await sGet(KONTROLLE_KEY, {}))[K];
    await new Promise((r) => setTimeout(r, 5));
    await kontrolleRepository.setzen({ ...SCHICHT, status: "bestaetigt", wer: "Testleitung Zwei" });
    const danach = (await sGet(KONTROLLE_KEY, {}))[K];
    expect(danach).toEqual(erste);
    expect(danach.wer).toBe("Testleitung Eins");
    const log = await durchLog();
    expect(log.filter((x) => x.aktion === "kontrolle_bestaetigt").length).toBe(1);
  });

  it("« abschließen » deux fois : une seule clôture au Verlauf", async () => {
    await kontrolleRepository.setzen({ ...SCHICHT, status: "abgeschlossen", wer: "Testleitung Eins" });
    await kontrolleRepository.setzen({ ...SCHICHT, status: "abgeschlossen", wer: "Testleitung Eins" });
    expect((await durchLog()).filter((x) => x.aktion === "kontrolle_abgeschlossen").length).toBe(1);
  });

  it("une décision qui change s'écrit toujours (bestätigt → abgeschlossen, autre remarque)", async () => {
    await kontrolleRepository.setzen({ ...SCHICHT, status: "bestaetigt", wer: "Testleitung Eins" });
    await kontrolleRepository.setzen({ ...SCHICHT, status: "abgeschlossen", wer: "Testleitung Eins" });
    await kontrolleRepository.setzen({ ...SCHICHT, status: "offen", wer: "Testleitung Eins" });
    await kontrolleRepository.setzen({ ...SCHICHT, status: "abgeschlossen", wer: "Testleitung Eins", bemerkung: "alles da" });
    await kontrolleRepository.setzen({ ...SCHICHT, status: "abgeschlossen", wer: "Testleitung Eins", bemerkung: "Stundenzettel nachgereicht" });
    const log = await durchLog();
    expect(log.map((x) => x.aktion)).toEqual(["kontrolle_bestaetigt", "kontrolle_abgeschlossen",
      "kontrolle_offen", "kontrolle_abgeschlossen", "kontrolle_abgeschlossen"]);
    expect((await sGet(KONTROLLE_KEY, {}))[K].bemerkung).toBe("Stundenzettel nachgereicht");
  });
});
