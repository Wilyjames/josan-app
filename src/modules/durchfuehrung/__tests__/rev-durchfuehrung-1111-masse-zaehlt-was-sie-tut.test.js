// ============================================================
//  11.11.2026 · REVUE (REV-DF-1111) — R3, SUITE DE MOD-DF-1111 ⑥.
//  Le geste de masse ne réécrit plus un constat déjà « durchgeführt » (audit
//  ⑥) — mais son compteur le comptait encore : « Alle als durchgeführt
//  erfasst (2) » pour UNE Schicht écrite, et `details.anzahl` au Verlauf
//  disait de même. Règle déjà épinglée (agenten-axe-r10-a5 ②) : « le compteur
//  annonce ce qu'il a VRAIMENT fait ».
//  Mondes inventés, aucune personne réelle.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { EVENTLOG_KEY, setVerlaufAkteur } from "../../../lib/verlauf.js";
import { durchfuehrungRepository } from "../repository.js";

const durchLog = async () =>
  (await sGet(EVENTLOG_KEY, [])).filter((x) => x && x.domaene === "durchfuehrung");

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "Testleitung Eins", rolle: "einsatzleiter" });
});

describe("R3 · le compteur du geste de masse = ce qui a été écrit", () => {
  const TAG = "05.10-11.10.26";
  const schon = { name: "Erfundene Zwei", schichtKey: "b0:t0:p0", datum: "2026-10-05" };
  const offen = { name: "Erfundener Drei", schichtKey: "b0:t0:p1", datum: "2026-10-05" };

  it("une déjà constatée + une ouverte : anzahl 1, et le Verlauf dit 1", async () => {
    await durchfuehrungRepository.setzen({ tag: TAG, name: schon.name, schichtKey: schon.schichtKey,
      status: "durchgefuehrt", akteur: "Testleitung Eins", schichtDatum: schon.datum });
    const res = await durchfuehrungRepository.alleDurchgefuehrt({ tag: TAG, eintraege: [schon, offen],
      akteur: "Testleitung Zwei" });
    expect(res.anzahl).toBe(1);
    const masse = (await durchLog()).filter((x) => x.details && x.details.sammelbestaetigung);
    expect(masse.length).toBe(1);
    expect(masse[0].details.anzahl).toBe(1);
  });

  it("tout déjà constaté : anzahl 0", async () => {
    await durchfuehrungRepository.setzen({ tag: TAG, name: schon.name, schichtKey: schon.schichtKey,
      status: "durchgefuehrt", akteur: "Testleitung Eins", schichtDatum: schon.datum });
    const res = await durchfuehrungRepository.alleDurchgefuehrt({ tag: TAG, eintraege: [schon],
      akteur: "Testleitung Zwei" });
    expect(res.anzahl).toBe(0);
  });
});
