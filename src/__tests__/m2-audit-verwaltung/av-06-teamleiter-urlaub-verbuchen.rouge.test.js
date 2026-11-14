// M2.audit-verwaltung · AV-06 — BANC .ROUGE. Faute : src/modules/verwaltung/repository.js:3593 (carte `je` :
// urlaubVerbuchen / urlaubStornieren → domaine « urlaubkonto » = master, chefin, verwaltung, lohn).
// Le Teamleiter DÉCIDE un Urlaub (antraege/logic.js, kannBearbeiten("teamleiter","urlaub") = true), mais la
// cascade qui DÉCOMPTE les jours lui est refusée : l'Antrag est genehmigt, `genommen` ne bouge pas,
// le solde affiché est trop haut (abwesenheit/wirkung.js avale le refus en toast).
// ATTENDU APRÈS CORRECTION : la cascade du décideur passe (urlaubVerbuchen ne lève pas pour lui).
// Ne joue que sur demande : VERW_ROUGE=1. DONNÉES INVENTÉES.
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import process from "node:process";
import { MEM, setDemo } from "../../lib/storage.js";
import { setVerlaufAkteur } from "../../lib/verlauf.js";
import { verwaltungRepository } from "../../modules/verwaltung/repository.js";
import { kannBearbeiten } from "../../modules/antraege/logic.js";

const AN = process.env.VERW_ROUGE === "1";
describe.skipIf(!AN)("AV-06 .rouge — le Teamleiter décide le congé, le compte n'est pas décompté", () => {
  beforeEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; setDemo(true); });
  afterEach(() => setVerlaufAkteur(null));
  it("urlaubVerbuchen passe pour le décideur Teamleiter", async () => {
    expect(kannBearbeiten("teamleiter", "urlaub")).toBe(true);   // il décide
    setVerlaufAkteur({ name: "Teamleiterin Erfunden", drole: "teamleiter" });
    let fehler = null;
    try { await verwaltungRepository.urlaubVerbuchen({ maId: "m-erf", antragId: "a-erf", von: "2026-11-16", bis: "2026-11-18", akteur: "Teamleiterin Erfunden", art: "Urlaub" }); }
    catch (e) { fehler = e.message; }
    expect(fehler).toBe(null);   // ROUGE aujourd'hui : « Keine Berechtigung … Urlaubskonten »
  });
});
