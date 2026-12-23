// ============================================================
//  12.11.2026 · M1.ba-06 · geste Büro n°1 (Urlaubsantrag), joué à 390 px.
//
//  La boîte « Antrag genehmigen? » disait « Kein Urlaubskonto gefunden —
//  Rest nicht prüfbar », puis le toast disait « 🏖 3 Urlaubstag(e) vom Konto
//  abgezogen ». Les deux ne peuvent pas être vrais en même temps. Ce qui se
//  passe vraiment : `urlaubVerbuchen` CRÉE un compte sans Anspruch et y compte
//  les 3 jours.
//  Décision M1 (23:43Z) : l'écran doit dire la vérité. La porte doit donc
//  DIRE qu'elle a créé le compte (`kontoNeu`), pour que le toast écrive
//  « gezählt — Urlaubskonto neu angelegt, Anspruch fehlt » et non « vom
//  Konto abgezogen ».
// ============================================================
import { describe, it, expect, beforeEach, afterAll, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../repository.js";
vi.useFakeTimers({ toFake: ["Date"], now: new Date("2026-12-10T10:00:00+01:00") }); afterAll(() => vi.useRealTimers());   // C2-JAHRESWECHSEL 23.12 : les dates de ce banc sont de 2026 — l'horloge aussi, sinon il devient rouge au 01.01.2027

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });

describe("BA06-B5 · un Urlaub sans compte : la porte dit qu'elle crée le compte", () => {
  it("① sans compte : 3 jours comptés ET kontoNeu (le compte est créé, sans Anspruch)", async () => {
    const r = await verwaltungRepository.urlaubVerbuchen({ maId: "ma-ohne", antragId: "a1", von: "2026-12-07", bis: "2026-12-09", akteur: "Verwaltung" });
    expect(r.tage).toBe(3);
    expect(r.kontoNeu).toBe(true);
    const k = (MEM[VERWALTUNG_KEY].urlaubKonto || {})["ma-ohne"];
    expect(+k.genommen).toBe(3);
    expect(k.anspruch == null || k.anspruch === "").toBe(true);
  });
  it("② avec un compte : kontoNeu faux", async () => {
    await verwaltungRepository.urlaubSpeichern("ma-mit", { anspruch: 24, genommen: 0 }, "Verwaltung");
    const r = await verwaltungRepository.urlaubVerbuchen({ maId: "ma-mit", antragId: "a2", von: "2026-12-07", bis: "2026-12-09", akteur: "Verwaltung" });
    expect(r.tage).toBe(3);
    expect(r.kontoNeu).toBe(false);
  });
});
