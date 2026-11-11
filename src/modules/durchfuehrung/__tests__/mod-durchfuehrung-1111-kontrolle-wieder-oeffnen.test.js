// ============================================================
//  11.11.2026 · AUDIT DU DOMAINE « durchfuehrung » (MOD-DF-1111) — ⑦ ROUVRIR UNE KONTROLLE
//  QUI N'EST PAS DÉCIDÉE N'EST PAS UN ACTE : le second tap sur « ↩ wieder
//  öffnen » écrivait une ligne « offen → offen » au Verlauf.
//  Mondes inventés, aucune personne réelle.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { EVENTLOG_KEY, setVerlaufAkteur } from "../../../lib/verlauf.js";
import { kontrolleRepository, KONTROLLE_KEY } from "../kontrolle.js";

const durchLog = async () =>
  (await sGet(EVENTLOG_KEY, [])).filter((x) => x && x.domaene === "durchfuehrung");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Testleitung Eins", rolle: "einsatzleiter" });
});

describe("⑦ rouvrir une Kontrolle qui n'est pas décidée n'est pas un acte", () => {
  const SCHICHT = { tag: "KW41", bi: 0, d: 0, baustelle: "BS-ERFUNDEN", schichtDatum: "2026-10-05",
    rolle: "einsatzleiter", wer: "Testleitung Eins" };

  it("« offen » sur rien : ni écriture, ni ligne « offen → offen »", async () => {
    const r = await kontrolleRepository.setzen({ ...SCHICHT, status: "offen" });
    expect(r).toBe(null);
    expect(await durchLog()).toEqual([]);
    expect(Object.keys(await sGet(KONTROLLE_KEY, {}))).toEqual([]);
  });

  it("le second tap sur « ↩ wieder öffnen » ne laisse qu'UNE ligne", async () => {
    await kontrolleRepository.setzen({ ...SCHICHT, status: "bestaetigt" });
    await Promise.all([
      kontrolleRepository.setzen({ ...SCHICHT, status: "offen" }),
      kontrolleRepository.setzen({ ...SCHICHT, status: "offen" }),
    ]);
    const log = await durchLog();
    expect(log.filter((x) => x.aktion === "kontrolle_offen").length).toBe(1);
    expect(log.length).toBe(2);
  });

  it("rouvrir une décision qui existe reste tracé (bestätigt → offen)", async () => {
    await kontrolleRepository.setzen({ ...SCHICHT, status: "abgeschlossen" });
    await kontrolleRepository.setzen({ ...SCHICHT, status: "offen" });
    const log = await durchLog();
    expect(log.find((x) => x.aktion === "kontrolle_offen")).toMatchObject({ vorher: "abgeschlossen", nachher: "offen" });
  });
});
