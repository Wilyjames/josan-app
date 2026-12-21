// ============================================================
//  BA-06 · AV-06 (M2.audit-verwaltung, verwaltung.md:59) — LE DÉCIDEUR DU
//  CONGÉ LE DÉCOMPTE AUSSI.
//
//  Le Teamleiter genehmigt l'Urlaub (antraege/logic.js kannBearbeiten), mais
//  la carte `je` de la garde envoyait urlaubVerbuchen/urlaubStornieren sur le
//  domaine `urlaubkonto` (master, chefin, verwaltung, lohn) : « Keine
//  Berechtigung », `genommen` inchangé, solde trop haut — et
//  abwesenheit/wirkung.js s'arrêtant sur l'échec, la libération des Schichten
//  n'était pas demandée à l'Einsatzleitung. Le serveur laissait déjà passer
//  (verwaltung.write du Teamleiter, migration 20260902180000_n403).
//  Désormais : domaine `antraege` (celui du décideur, ⊇ urlaubkonto), comme
//  einsatzFreigabeAnfordern depuis le 24.10. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { verwaltungRepository } from "../repository.js";
import { kannBearbeiten } from "../../antraege/logic.js";

const verbuchen = (akteur) => verwaltungRepository.urlaubVerbuchen({ maId: "m-erf", antragId: "a-erf", von: "2026-11-16", bis: "2026-11-18", akteur, art: "Urlaub" });

describe("BA-06 AV-06 · le Teamleiter qui genehmigt verbucht aussi", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });
  afterEach(() => setVerlaufAkteur(null));
  it("prémisse : le Teamleiter décide le congé", () => {
    expect(kannBearbeiten("teamleiter", "urlaub")).toBe(true);
  });
  it("urlaubVerbuchen passe pour le Teamleiter et décompte les jours", async () => {
    setVerlaufAkteur({ name: "Teamleiterin Erfunden", drole: "teamleiter" });
    let fehler = null, r = null;
    try { r = await verbuchen("Teamleiterin Erfunden"); } catch (e) { fehler = e.message; }
    expect(fehler).toBe(null);
    expect(r && r.tage).toBe(3);
  });
  it("urlaubStornieren passe pour le Teamleiter", async () => {
    setVerlaufAkteur({ name: "Teamleiterin Erfunden", drole: "teamleiter" });
    await verbuchen("Teamleiterin Erfunden");
    let fehler = null;
    try { await verwaltungRepository.urlaubStornieren({ maId: "m-erf", antragId: "a-erf", akteur: "Teamleiterin Erfunden", grund: "Plan geändert" }); } catch (e) { fehler = e.message; }
    expect(fehler).toBe(null);
  });
  it("personne ne perd : Lohn et Verwaltung verbuchen toujours", async () => {
    for (const drole of ["lohn", "verwaltung"]) {
      for (const k of Object.keys(MEM)) delete MEM[k];
      setVerlaufAkteur({ name: "Büro Erfunden", drole });
      let fehler = null; try { await verbuchen("Büro Erfunden"); } catch (e) { fehler = e.message; }
      expect(fehler, drole).toBe(null);
    }
  });
  it("un profil qui ne décide pas (QM) ne verbucht pas", async () => {
    setVerlaufAkteur({ name: "QM Erfunden", drole: "qm" });
    let fehler = null; try { await verbuchen("QM Erfunden"); } catch (e) { fehler = e.message; }
    expect(fehler).toBeTruthy();
  });
});
