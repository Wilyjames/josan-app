// ============================================================
//  05.09.2026 — S74 « Ein Ziel, das erreicht bleibt — und die Eskalation,
//  wenn nichts kommt » (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md, l.2827).
//
//  LE RENDU DU MESUREUR, MOT POUR MOT : le pan tractable (une Aufgabe
//  assignée, vérifiée des deux côtés, supprimée) est passé 19/19 à l'écran.
//  QUATRE cellules du tableau d'impact sont restées « non jouées », toutes
//  pour la même raison — le temps, pas un refus de l'app :
//   ① « erreicht am 25.09.2026, inchangé le 28.09 » (écran Ziele) ;
//   ② « 1 alarme `LN fehlt: P-4105`, QUI NOMME SON OBJET » (Überwachung) ;
//   ③ « escalade à 24 h sans réponse, cloche `kritisch` chez Jörg ET chez
//      Sabine, avec le nom de l'objet » ;
//   ④ le Nachtrag chiffré et son Erlös en `offen`.
//
//  CE QUE LA LECTURE DU CODE A ÉTABLI, ET CE BANC AVEC ELLE :
//   ① `zielStatus` n'écrivait AUCUNE date de verdict. Le statut était un mot
//      seul ; le QUAND ne vivait qu'au Verlauf, un écran plus loin. La ligne
//      du Ziel ne POUVAIT donc pas dire « erreicht am 25.09.2026 » — la
//      valeur que S74 demande de lire sur cette ligne-là. Famille (i).
//   ② le radar ne rendait que des NOMBRES, et la population `ohneLn` —
//      celle que le scénario nomme — n'avait AUCUNE ligne de radar : elle
//      n'alimentait qu'un booléen (« alle Anfragen beantwortet »).
//   ③ AUCUNE cloche n'existait pour une Aufgabe restée sans réponse. Le
//      seul canal était « N Aufgabe(n) überfällig », un compte, sur l'écran
//      du seul Teamleiter, et seulement s'il l'ouvrait. Famille (iii).
//
//  Rien n'est semé sous un nom réel : tout porte P-KETTE et vit dans MEM.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { koordinationRepository } from "../repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { eskalationen, eskalationsNamen, ESK_NENN_MAX,
  eskalationsFaelligeAufgaben, aufgabePoseur, AUFGABE_ESKALATION_STUNDEN } from "../logic.js";
import { aufgabeEskalationNotifikationen, aufgabeEskalationId,
  AUFGABE_ESKALATION_TYP } from "../../notifications/ereignisse.js";

const TITEL_ZIEL = "P-KETTE-S74 — LN-Quote ≥ 95 % bis Quartalsende";
const TITEL_AUF = "P-KETTE-S74 — Nachtrag N-KETTE-017 einreichen";
const BAU = "P-KETTE-S74-4105";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
  setVerlaufAkteur({ name: "P-KETTE Sabine", rolle: "Geschäftsführung" });
});
afterEach(() => { for (const k of Object.keys(MEM)) delete MEM[k]; });

const holeZiel = async (id) =>
  (await koordinationRepository.uebersicht()).ziele.find((z) => z.id === id);
const glocke = (drole) => notificationsRepository.list({ art: "dispo", drole });

// ---------------------------------------------------------------
//  ① LE ZIEL ATTEINT RESTE ATTEINT — AVEC SA DATE D'ATTEINTE.
// ---------------------------------------------------------------
describe("S74 ① — un Ziel atteint garde sa date, et le 28.09 ne réécrit pas le 25.09", () => {

  it("le verdict `erreicht` écrit la date d'atteinte sur le Ziel lui-même", async () => {
    const z = await koordinationRepository.zielSpeichern({
      titel: TITEL_ZIEL, periode: "woche", datum: "2026-09-25", rolle: "teamleiter" });
    expect(z.erreichtAm == null).toBe(true);   // rien n'est atteint à la pose

    const nach = await koordinationRepository.zielStatus({
      id: z.id, status: "erreicht", wer: "Sabine", rolle: "teamleiter" });
    expect(nach.status).toBe("erreicht");
    // LA VALEUR QUE S74 DEMANDE DE LIRE : un jour, sur la ligne du Ziel.
    expect(typeof nach.erreichtAm).toBe("string");
    expect(Number.isFinite(new Date(nach.erreichtAm).getTime())).toBe(true);
    expect((await holeZiel(z.id)).erreichtAm).toBe(nach.erreichtAm);
  });

  it("le 28.09, un nouvel écart NE RÉÉCRIT PAS le passé : la date d'atteinte survit", async () => {
    const z = await koordinationRepository.zielSpeichern({
      titel: TITEL_ZIEL, periode: "woche", datum: "2026-09-25", rolle: "teamleiter" });
    const erreicht = await koordinationRepository.zielStatus({
      id: z.id, status: "erreicht", wer: "Sabine", rolle: "teamleiter" });
    const jour = erreicht.erreichtAm;

    // La signature d'échec du scénario : « le Ziel repasse in Arbeit le
    // 28.09 ». Même si un homme rouvre l'objectif (R6 : toute décision
    // reste révisable), CE QUI A ÉTÉ ATTEINT L'A ÉTÉ.
    const rouvert = await koordinationRepository.zielStatus({
      id: z.id, status: "offen", wer: "Sabine", rolle: "teamleiter" });
    expect(rouvert.erreichtAm).toBe(jour);
    const verfehlt = await koordinationRepository.zielStatus({
      id: z.id, status: "verfehlt", wer: "Sabine", rolle: "teamleiter" });
    expect(verfehlt.erreichtAm).toBe(jour);
    expect((await holeZiel(z.id)).erreichtAm).toBe(jour);
  });

  it("une seconde atteinte ne redate pas la première", async () => {
    const z = await koordinationRepository.zielSpeichern({
      titel: TITEL_ZIEL, periode: "woche", datum: "2026-09-25", rolle: "teamleiter" });
    const a = await koordinationRepository.zielStatus({ id: z.id, status: "erreicht", rolle: "teamleiter" });
    await koordinationRepository.zielStatus({ id: z.id, status: "offen", rolle: "teamleiter" });
    const b = await koordinationRepository.zielStatus({ id: z.id, status: "erreicht", rolle: "teamleiter" });
    expect(b.erreichtAm).toBe(a.erreichtAm);
  });

  it("le Verlauf porte la date d'atteinte AVEC le verdict — le passé s'y relit", async () => {
    const z = await koordinationRepository.zielSpeichern({
      titel: TITEL_ZIEL, periode: "woche", datum: "2026-09-25", rolle: "teamleiter" });
    await koordinationRepository.zielStatus({ id: z.id, status: "erreicht", rolle: "teamleiter" });
    await koordinationRepository.zielStatus({ id: z.id, status: "verfehlt", rolle: "teamleiter" });
    const lignes = (await verlaufListe("koordination"))
      .filter((e) => e.aktion === "ziel_status_geaendert" && e.ref === z.id);
    expect(lignes.length).toBe(2);
    for (const l of lignes) expect(l.details.erreichtAm).toBeTruthy();
  });
});

// ---------------------------------------------------------------
//  ② L'ALARME NOMME SON OBJET.
// ---------------------------------------------------------------
describe("S74 ② — une alarme distincte, qui nomme le chantier en écart", () => {

  it("les Baustellen sans Nachweis ouvrent une alarme À PART, qui les nomme", () => {
    const E = eskalationen({ lnFehlt: [BAU] });
    const alarme = E.find((e) => e.ziel === "ln" && /LN fehlt/.test(e.text));
    expect(alarme).toBeTruthy();
    expect(alarme.schwere).toBe("rot");
    // La signature d'échec : « l'alarme ne nomme pas P-4105 ».
    expect(alarme.objekte).toEqual([BAU]);
    expect(alarme.text).toContain("(1)");
  });

  it("un même chantier sur cinq jours = UNE alarme et UN nom, pas cinq", () => {
    const E = eskalationen({ lnFehlt: [BAU, BAU, BAU, BAU, BAU] });
    const alarme = E.find((e) => /LN fehlt/.test(e.text));
    expect(alarme.objekte).toEqual([BAU]);
    expect(alarme.text).toContain("(1)");
  });

  it("l'alarme du LN refusé 2× nomme elle aussi, sans perdre son compte", () => {
    const E = eskalationen({ lnAbgelehnt2x: [{ title: BAU }, { title: "P-KETTE-S74-4104" }] });
    const alarme = E.find((e) => /LN abgelehnt/.test(e.text));
    expect(alarme.text).toContain("2");
    expect(alarme.objekte).toEqual([BAU, "P-KETTE-S74-4104"]);
  });

  it("un radar qui nomme trop long reste lisible : les premiers, puis « +n »", () => {
    const viele = Array.from({ length: ESK_NENN_MAX + 3 }, (_, i) => `P-KETTE-S74-${i}`);
    const namen = eskalationsNamen(viele);
    expect(namen.length).toBe(ESK_NENN_MAX + 1);
    expect(namen[namen.length - 1]).toBe("+3");
  });

  it("rien à nommer = rien d'inventé : aucune alarme LN fehlt", () => {
    expect(eskalationen({ lnFehlt: [] }).some((e) => /LN fehlt/.test(e.text))).toBe(false);
    expect(eskalationen({ lnFehlt: ["", null] }).some((e) => /LN fehlt/.test(e.text))).toBe(false);
  });
});

// ---------------------------------------------------------------
//  ③ L'ESCALADE, QUAND RIEN NE VIENT.
// ---------------------------------------------------------------
const aufgabe = (extra = {}) => ({
  id: "P-KETTE-S74-auf", titel: TITEL_AUF, quelle: "zugewiesen",
  status: "zugewiesen", besitzerRolle: "projektmanager",
  zugewiesenVon: "teamleiter", deadline: "2026-09-29T00:00:00.000Z",
  createdAt: "2026-09-28T09:30:00.000Z", ...extra });

const T24 = new Date("2026-09-29T09:30:00.000Z");
const T23 = new Date("2026-09-29T08:30:00.000Z");

describe("S74 ③ — 24 h sans la moindre réponse : l'escalade part, et une seule fois", () => {

  it("le délai de la maison est celui du terrain : 24 h", () => {
    expect(AUFGABE_ESKALATION_STUNDEN).toBe(24);
  });

  it("à 23 h, rien : on ne relance pas quelqu'un qui a encore le temps", () => {
    expect(eskalationsFaelligeAufgaben([aufgabe()], T23)).toEqual([]);
  });

  it("à 24 h sans organisation ni statut, la tâche est désignée", () => {
    expect(eskalationsFaelligeAufgaben([aufgabe()], T24).map((t) => t.id))
      .toEqual(["P-KETTE-S74-auf"]);
  });

  it("une organisation proposée EST une réponse — pas d'escalade", () => {
    expect(eskalationsFaelligeAufgaben([aufgabe({ organisationStatus: "vorgeschlagen" })], T24))
      .toEqual([]);
  });

  it("un statut touché EST une réponse — `in_arbeit` ne s'escalade pas", () => {
    expect(eskalationsFaelligeAufgaben([aufgabe({ status: "in_arbeit" })], T24)).toEqual([]);
  });

  it("une tâche fermée, ou qu'on s'est donnée à soi-même, ne réveille personne", () => {
    expect(eskalationsFaelligeAufgaben([aufgabe({ status: "erledigt" })], T24)).toEqual([]);
    expect(eskalationsFaelligeAufgaben([aufgabe({ quelle: "selbst", zugewiesenVon: null })], T24))
      .toEqual([]);
  });

  it("la cloche part au POSEUR ET À LA GESCHÄFTSFÜHRUNG, en `kritisch`, et nomme l'objet", () => {
    const N = aufgabeEskalationNotifikationen(
      eskalationsFaelligeAufgaben([aufgabe()], T24), { poseurVon: aufgabePoseur });
    expect(N.map((n) => n.an).sort()).toEqual(["dispo:chefin", "dispo:teamleiter"]);
    for (const n of N) {
      expect(n.prioritaet).toBe("kritisch");
      // La signature d'échec : « l'escalade n'arrive qu'à Jörg et pas à
      // Sabine » — et une escalade anonyme envoie chercher au lieu d'appeler.
      expect(n.text).toContain(TITEL_AUF);
      expect(n.typ).toBe(AUFGABE_ESKALATION_TYP);
    }
  });

  it("le poseur EST la chefin : une seule cloche, pas deux pour la même personne", () => {
    const N = aufgabeEskalationNotifikationen(
      eskalationsFaelligeAufgaben([aufgabe({ zugewiesenVon: "chefin" })], T24),
      { poseurVon: aufgabePoseur });
    expect(N.length).toBe(1);
    expect(N[0].an).toBe("dispo:chefin");
  });

  it("BORD (3) — la sentinelle repasse 24 fois : UNE cloche par tâche, pas 24", async () => {
    const faellig = eskalationsFaelligeAufgaben([aufgabe()], T24);
    for (let i = 0; i < 24; i++)
      await notificationsRepository.sendeAlle(
        aufgabeEskalationNotifikationen(faellig, { poseurVon: aufgabePoseur }));
    const chez = async (r) =>
      (await glocke(r)).filter((n) => n.typ === AUFGABE_ESKALATION_TYP);
    expect((await chez("teamleiter")).length).toBe(1);
    expect((await chez("chefin")).length).toBe(1);
    expect((await chez("teamleiter"))[0].id)
      .toBe(aufgabeEskalationId("P-KETTE-S74-auf", "teamleiter", "projektmanager"));   // F1 (30.11) : le porteur dans l'id
  });

  it("la réponse arrive : la tâche quitte le soll — la cloche n'a plus d'objet", () => {
    const faellig = eskalationsFaelligeAufgaben([aufgabe({ organisationStatus: "vorgeschlagen" })], T24);
    expect(aufgabeEskalationNotifikationen(faellig, { poseurVon: aufgabePoseur })).toEqual([]);
  });
});
