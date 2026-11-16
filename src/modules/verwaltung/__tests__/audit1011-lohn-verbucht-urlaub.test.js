// ============================================================
//  AUDIT 10.11.2026 · URLAUB M2 — la Lohnbuchhaltung accorde un Urlaub, mais
//  « Urlaubstage konnten NICHT vom Konto abgezogen werden » : urlaubVerbuchen /
//  urlaubStornieren retombaient sur le domaine `verwaltung`. Le compte a son
//  domaine (`urlaubkonto`, standard ⊇ verwaltung + lohn). DROIT AJOUTÉ (Lohn).
//  ROUGE sur b3166c1009.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { setSchreibRechteAktuell } from "../../../lib/roles.js";
import { verwaltungRepository, VERWALTUNG_KEY } from "../repository.js";

beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); MEM[VERWALTUNG_KEY] = { urlaubKonto: { m1: { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 } } }; });
afterEach(() => { setVerlaufAkteur(null); setSchreibRechteAktuell(null); setDemo(false); });

describe("Urlaub M2 · qui accorde le congé peut le réserver au compte", () => {
  it("① Lohnbuchhaltung : verbuchen puis stornieren passent, le compte suit", async () => {
    setVerlaufAkteur({ name: "Lohn A1011", rolle: "Lohnbuchhaltung", drole: "lohn" });
    await verwaltungRepository.urlaubVerbuchen({ maId: "m1", antragId: "u1", von: "2026-11-23", bis: "2026-11-24", akteur: "Lohn" });
    expect(MEM[VERWALTUNG_KEY].urlaubKonto.m1.genommen).toBe(2);
    await verwaltungRepository.urlaubStornieren({ maId: "m1", antragId: "u1", akteur: "Lohn", grund: "Banc audit 10.11" });
    expect(MEM[VERWALTUNG_KEY].urlaubKonto.m1.genommen).toBe(0);
  });
  it("② Verwaltung garde son droit (rien retiré)", async () => {
    setVerlaufAkteur({ name: "Verw A1011", rolle: "Verwaltung", drole: "verwaltung" });
    await verwaltungRepository.urlaubVerbuchen({ maId: "m1", antragId: "u2", von: "2026-11-23", bis: "2026-11-23", akteur: "Verwaltung" });
    expect(MEM[VERWALTUNG_KEY].urlaubKonto.m1.genommen).toBe(1);
  });
  it("③ un profil sans le domaine reste refusé (QM)", async () => {
    setVerlaufAkteur({ name: "QM A1011", rolle: "Qualitätsmanagement", drole: "qm" });
    await expect(verwaltungRepository.urlaubVerbuchen({ maId: "m1", antragId: "u3", von: "2026-11-23", bis: "2026-11-23", akteur: "QM" }))
      .rejects.toThrow(/Keine Berechtigung/);
  });
});
