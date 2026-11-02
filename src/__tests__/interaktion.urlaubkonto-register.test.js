// ============================================================
//  JOSAN-P1-026 — AJUSTER L'ANSPRUCH À LA MAIN EFFAÇAIT LE REGISTRE
//  DES CONGÉS DÉJÀ DÉCOMPTÉS (06.08.2026).
//
//  n°64.2 : « Droit aux congés : TEILZEIT = 12, VOLLZEIT = 24 (défaut dérivé
//  du contrat ; LA VERWALTUNG PEUT AJUSTER À LA MAIN). »
//  Bloc 10 : « un genehmigt storniert rend ses jours au compte. »
//
//  `urlaubSpeichern` reconstruisait le compte À NEUF avec quatre champs —
//  anspruch, genommen, uebertrag, jahr — et perdait donc `gebuchteAntraege`,
//  le registre qui dit QUELS Anträge ont déjà été décomptés et de combien de
//  jours chacun.
//
//  Le geste que la clause invite explicitement — la Verwaltung ouvre
//  « ✎ bearbeiten » pour saisir l'Anspruch — effaçait ce registre. Le storno
//  d'un congé approuvé ne retrouvait alors plus son entrée et rendait
//  **0 jour** : le salarié perdait des congés qu'il n'avait pas pris.
//
//  Et rien ne le signalait : « pas d'entrée au registre » est indiscernable
//  de « rien à rendre ». C'est le fil de tout cet audit — l'absence ne lève
//  pas d'erreur.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../lib/storage.js";
import { verwaltungRepository } from "../modules/verwaltung/repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("la saisie corrige les chiffres, elle n'efface pas l'histoire", () => {
  it("un ajustement de l'Anspruch CONSERVE le registre des Anträge décomptés", async () => {
    await verwaltungRepository.urlaubSpeichern("ma-anna", { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 });
    // Un congé approuvé : 5 jours décomptés, tracés au registre.
    await verwaltungRepository.urlaubVerbuchen({ maId: "ma-anna", antragId: "a-1",
      von: "2026-08-10", bis: "2026-08-14" });
    const avant = (await verwaltungRepository.uebersicht()).urlaubKonto["ma-anna"];
    expect(avant.gebuchteAntraege["a-1"], "le congé est bien au registre").toBeTruthy();

    // Le geste du n°64.2 : la Verwaltung ajuste l'Anspruch à la main.
    await verwaltungRepository.urlaubSpeichern("ma-anna",
      { anspruch: 26, genommen: avant.genommen, uebertrag: 0, jahr: 2026 });

    const apres = (await verwaltungRepository.uebersicht()).urlaubKonto["ma-anna"];
    expect(apres.anspruch, "le chiffre saisi s'applique").toBe(26);
    expect(apres.gebuchteAntraege && apres.gebuchteAntraege["a-1"],
      "c'était effacé : le storno rendait ensuite 0 jour").toBeTruthy();
  });

  it("et le storno rend bien ses jours APRÈS un ajustement manuel", async () => {
    await verwaltungRepository.urlaubSpeichern("ma-ben", { anspruch: 24, genommen: 0, uebertrag: 0, jahr: 2026 });
    await verwaltungRepository.urlaubVerbuchen({ maId: "ma-ben", antragId: "a-2",
      von: "2026-09-01", bis: "2026-09-03" });
    const apresBuchung = (await verwaltungRepository.uebersicht()).urlaubKonto["ma-ben"];
    const genommen = apresBuchung.genommen;
    expect(genommen).toBeGreaterThan(0);

    await verwaltungRepository.urlaubSpeichern("ma-ben",
      { anspruch: 30, genommen, uebertrag: 0, jahr: 2026 });

    const r = await verwaltungRepository.urlaubStornieren({ maId: "ma-ben", antragId: "a-2", grund: "Banc: geprüfte Löschung" });
    expect(r.tage, "le salarié récupère ses jours").toBe(genommen);
    const fin = (await verwaltungRepository.uebersicht()).urlaubKonto["ma-ben"];
    expect(fin.genommen).toBe(0);
    expect(fin.anspruch, "l'ajustement manuel tient toujours").toBe(30);
  });

  it("un compte neuf n'invente pas de registre", async () => {
    await verwaltungRepository.urlaubSpeichern("ma-neu", { anspruch: 12, genommen: 0, uebertrag: 0, jahr: 2026 });
    const k = (await verwaltungRepository.uebersicht()).urlaubKonto["ma-neu"];
    expect(k.anspruch).toBe(12);
    expect(k.gebuchteAntraege == null || Object.keys(k.gebuchteAntraege).length === 0).toBe(true);
  });
});
