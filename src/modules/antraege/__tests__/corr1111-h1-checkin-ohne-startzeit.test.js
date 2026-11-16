// ============================================================
//  11.11.2026 · CORRECTIFS ANTRAEGE — H1 (audit notation) :
//  UN CHECK-IN SANS HEURE DE DÉBUT PLANIFIÉE N'EST PAS « PÜNKTLICH ».
//
//  `checkinBuchen` sans `startIso` (Schicht sans Uhrzeit au plan) écrivait
//  { minuten: 0, stufe: "puenktlich" } et PROPOSAIT donc « +1 pünktlich » à
//  la note — une ponctualité que personne n'a mesurée. Attendu : la
//  présence s'écrit (elle reste la base du LN), la ponctualité est
//  « unbekannt », aucune proposition de note. Pareil à la correction.
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { puenktlichkeit, puenktlichkeitInfo } from "../logic.js";

vi.mock("../../notifications/repository.js", async (orig) => {
  const echt = await orig();
  return { ...echt, notificationsRepository: { ...echt.notificationsRepository, sende: async (n) => n, zurueckziehen: async () => {} } };
});
const { sonstigeAntraegeRepository: repo } = await import("../repository.js");
const { notationRepository } = await import("../../notation/repository.js");
const vorschlaege = async () => ((await notationRepository.uebersicht()).notenVorschlaege || []).filter((v) => v.quelle === "puenktlichkeit");

beforeEach(() => { setDemo(true); for (const k of Object.keys(MEM)) delete MEM[k]; });

describe("H1 · check-in sans heure de début planifiée", () => {
  it("① la présence s'écrit, la ponctualité est « unbekannt », AUCUNE proposition de note", async () => {
    const c = await repo.checkinBuchen({ zuweisungRef: "KW-h1:0:1:ma-h1", mitarbeiterId: "ma-h1", startIso: null, baustelle: "P-H1" });
    expect(c).toMatchObject({ mitarbeiterId: "ma-h1", startIso: null, minuten: 0, stufe: "unbekannt" });
    expect(await vorschlaege()).toEqual([]);
  });
  it("② une heure de début ILLISIBLE ne prouve rien non plus", async () => {
    expect(puenktlichkeit("2026-11-11T06:00:00Z", "pas-une-date")).toEqual({ minuten: 0, stufe: "unbekannt" });
    const c = await repo.checkinBuchen({ zuweisungRef: "KW-h1:0:2:ma-h1", mitarbeiterId: "ma-h1", startIso: "pas-une-date", baustelle: "P-H1" });
    expect(c.stufe).toBe("unbekannt");
    expect(await vorschlaege()).toEqual([]);
  });
  it("③ l'écran ne dit pas « pünktlich » : il dit que rien n'est noté", () => {
    const i = puenktlichkeitInfo("unbekannt");
    expect(i.label).not.toBe("pünktlich");
    expect(i).toEqual({ label: "ohne Startzeit — nicht gewertet", farbe: "grau", ic: "⚪" });
  });
  it("④ la correction d'un tel pointage ne propose rien non plus", async () => {
    const c = await repo.checkinBuchen({ zuweisungRef: "KW-h1:0:3:ma-h1", mitarbeiterId: "ma-h1", startIso: null, baustelle: "P-H1" });
    const neu = await repo.checkinKorrigieren({ checkinId: c.id, amNeu: new Date(Date.parse(c.am) - 600000).toISOString(),
      grund: "Uhr falsch", akteur: "Bank", rolle: "einsatzleiter" });
    expect(neu.stufe).toBe("unbekannt");
    expect(await vorschlaege()).toEqual([]);
  });
  it("⑤ témoin : AVEC heure de début, le pointage à l'heure propose toujours son point", async () => {
    const c = await repo.checkinBuchen({ zuweisungRef: "KW-h1:0:4:ma-h1", mitarbeiterId: "ma-h1", startIso: new Date().toISOString(), baustelle: "P-H1" });
    expect(c.stufe).toBe("puenktlich");
    expect(await vorschlaege()).toHaveLength(1);
    expect(puenktlichkeitInfo("puenktlich").label).toBe("pünktlich");
    expect(puenktlichkeitInfo(undefined).label, "un ancien pointage sans stufe se lit comme avant").toBe("pünktlich");
  });
});
