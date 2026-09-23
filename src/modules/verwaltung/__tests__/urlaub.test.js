// ============================================================
//  LE CONGÉ : décompte des jours et libération par l'Einsatzleitung
//  Wortlaut 25.07 (33) : « pour les urlaub l influence sur le insatz doit au
//  prealable etre freigegeben par le einsatzleiter »
//
//  Deux défauts corrigés le 25.07 :
//   · un congé approuvé ne décomptait AUCUN jour — le solde affiché au
//     Mitarbeiter restait faux toute l'année ;
//   · et il retirait (ou non) des gens du plan sans que l'Einsatzleitung ait
//     son mot à dire, alors que c'est elle qui sait si le chantier tient.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { verwaltungRepository } from "../repository.js";
import { urlaubstage, urlaubRest } from "../logic.js";

const ANNA = { id: "ma-anna", name: "Anna Muster" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("Compter les jours — les week-ends ne se prennent pas sur le solde", () => {
  it("une semaine complète vaut cinq jours ouvrés", () => {
    // Lundi 20.07.2026 → dimanche 26.07 : 5 jours ouvrés, pas 7.
    expect(urlaubstage("2026-07-20", "2026-07-26")).toBe(5);
  });
  it("un seul jour vaut un jour ; un samedi ne vaut rien", () => {
    expect(urlaubstage("2026-07-21", "2026-07-21"), "un mardi").toBe(1);
    expect(urlaubstage("2026-07-25", "2026-07-25"), "un samedi").toBe(0);
    expect(urlaubstage("2026-07-22"), "sans date de fin = ce jour-là").toBe(1);
  });
  it("des dates absurdes ne produisent aucun décompte", () => {
    expect(urlaubstage(null, null)).toBe(0);
    expect(urlaubstage("2026-07-26", "2026-07-20"), "fin avant début").toBe(0);
    expect(urlaubstage("pas-une-date", "2026-07-20")).toBe(0);
  });
});

describe("Le décompte sur le compte du Mitarbeiter", () => {
  beforeEach(async () => {
    await verwaltungRepository.urlaubSpeichern(ANNA.id,
      { anspruch: 30, genommen: 0, uebertrag: 3, jahr: 2026 });
  });

  it("approuver un congé retire les jours — et le solde suit", async () => {
    const r = await verwaltungRepository.urlaubVerbuchen({
      maId: ANNA.id, antragId: "a1", von: "2026-07-20", bis: "2026-07-24", akteur: "Verwaltung" });
    expect(r.tage, "① cinq jours ouvrés").toBe(5);
    const u = await verwaltungRepository.uebersicht();
    expect(u.urlaubKonto[ANNA.id].genommen, "② décomptés").toBe(5);
    // Lecture datée avant le 30.03 — après, le report de 3 serait déjà tombé.
    expect(urlaubRest(u.urlaubKonto[ANNA.id], new Date("2026-02-15")), "③ 30 + 3 − 5 = 28 restants").toBe(28);
  });

  it("approuver DEUX FOIS le même congé ne décompte qu'une fois", async () => {
    // Sans cette garde, chaque clic sur « genehmigen » — ou une réouverture
    // suivie d'une re-validation — grignoterait le solde en silence.
    const args = { maId: ANNA.id, antragId: "a1", von: "2026-07-20", bis: "2026-07-24" };
    await verwaltungRepository.urlaubVerbuchen(args);
    const zweite = await verwaltungRepository.urlaubVerbuchen(args);
    expect(zweite.schonGebucht, "la seconde est reconnue et ignorée").toBe(true);
    const u = await verwaltungRepository.uebersicht();
    expect(u.urlaubKonto[ANNA.id].genommen, "toujours cinq").toBe(5);
  });

  it("retirer l'approbation REND les jours", async () => {
    await verwaltungRepository.urlaubVerbuchen({
      maId: ANNA.id, antragId: "a1", von: "2026-07-20", bis: "2026-07-24" });
    await verwaltungRepository.urlaubStornieren({ maId: ANNA.id, antragId: "a1", akteur: "Verwaltung", grund: "Banc: geprüfte Löschung" });
    const u = await verwaltungRepository.uebersicht();
    expect(u.urlaubKonto[ANNA.id].genommen, "le solde remonte").toBe(0);
  });

  it("annuler un congé jamais décompté ne crée pas de crédit", async () => {
    const r = await verwaltungRepository.urlaubStornieren({ maId: ANNA.id, antragId: "jamais", grund: "Banc: geprüfte Löschung" });
    expect(r.tage).toBe(0);
    const u = await verwaltungRepository.uebersicht();
    expect(u.urlaubKonto[ANNA.id].genommen).toBe(0);
  });

  it("deux congés lancés EN MÊME TEMPS se décomptent tous les deux", async () => {
    await Promise.all([
      verwaltungRepository.urlaubVerbuchen({ maId: ANNA.id, antragId: "a1", von: "2026-07-20", bis: "2026-07-21" }),
      verwaltungRepository.urlaubVerbuchen({ maId: ANNA.id, antragId: "a2", von: "2026-08-03", bis: "2026-08-04" }),
    ]);
    const u = await verwaltungRepository.uebersicht();
    expect(u.urlaubKonto[ANNA.id].genommen, "2 + 2 = 4 — aucun perdu").toBe(4);
  });
});

describe("La libération par l'Einsatzleitung — Wortlaut (33)", () => {
  const schichten = [{ weekTag: "20.07-26.07", baustelle: "Speyer Bf", datum: "2026-07-21" }];

  it("un congé qui touche des Schichten DEMANDE la libération", async () => {
    const f = await verwaltungRepository.einsatzFreigabeAnfordern({
      antragId: "a1", maId: ANNA.id, maName: ANNA.name,
      von: "2026-07-20", bis: "2026-07-24", schichten });
    expect(f.status, "① la question est posée, pas tranchée").toBe("offen");
    expect(f.schichten, "② et elle nomme les Schichten concernées").toHaveLength(1);
    const liste = await verwaltungRepository.einsatzFreigaben();
    expect(liste, "③ elle apparaît dans la file de l'Einsatzleitung").toHaveLength(1);
  });

  it("tant que ce n'est pas tranché, rien n'est libéré", async () => {
    await verwaltungRepository.einsatzFreigabeAnfordern({
      antragId: "a1", maId: ANNA.id, von: "2026-07-20", bis: "2026-07-24", schichten });
    const liste = await verwaltungRepository.einsatzFreigaben();
    expect(liste[0].status, "le conflit reste VISIBLE, pas résolu en douce").toBe("offen");
    expect(liste[0].entschiedenVon).toBeNull();
  });

  it("l'Einsatzleitung libère — avec son nom et la date", async () => {
    await verwaltungRepository.einsatzFreigabeAnfordern({
      antragId: "a1", maId: ANNA.id, von: "2026-07-20", bis: "2026-07-24", schichten });
    const f = await verwaltungRepository.einsatzFreigabeEntscheiden({
      antragId: "a1", status: "freigegeben", akteur: "Einsatzleitung" });
    expect(f.status).toBe("freigegeben");
    expect(f.entschiedenVon, "on sait qui a libéré").toBe("Einsatzleitung");
    expect(f.entschiedenAm, "…et quand").toBeTruthy();
  });

  it("elle peut REFUSER — le congé reste approuvé, le plan ne bouge pas", async () => {
    // Cas réel : le chantier ne tient pas sans lui. Le congé RH existe, mais
    // l'arbitrage revient aux deux humains — l'app ne tranche pas à leur place.
    await verwaltungRepository.einsatzFreigabeAnfordern({
      antragId: "a1", maId: ANNA.id, von: "2026-07-20", bis: "2026-07-24", schichten });
    const f = await verwaltungRepository.einsatzFreigabeEntscheiden({
      antragId: "a1", status: "abgelehnt", grund: "Kein Ersatz für die Sakra-Schicht",
      akteur: "Einsatzleitung" });
    expect(f.status).toBe("abgelehnt");
    expect(f.grund, "avec le motif, pour que la Verwaltung puisse en parler")
      .toContain("Ersatz");
  });

  it("on ne tranche pas deux fois la même libération", async () => {
    await verwaltungRepository.einsatzFreigabeAnfordern({
      antragId: "a1", maId: ANNA.id, von: "2026-07-20", bis: "2026-07-24", schichten });
    await verwaltungRepository.einsatzFreigabeEntscheiden({ antragId: "a1", status: "freigegeben", akteur: "EL" });
    await expect(verwaltungRepository.einsatzFreigabeEntscheiden({
      antragId: "a1", status: "abgelehnt", akteur: "EL" })).rejects.toThrow(/Bereits entschieden/);
  });

  it("une décision inventée est refusée", async () => {
    await verwaltungRepository.einsatzFreigabeAnfordern({
      antragId: "a1", maId: ANNA.id, von: "2026-07-20", bis: "2026-07-24", schichten });
    await expect(verwaltungRepository.einsatzFreigabeEntscheiden({
      antragId: "a1", status: "vielleicht", akteur: "EL" })).rejects.toThrow(/Ungültige/);
  });
});
