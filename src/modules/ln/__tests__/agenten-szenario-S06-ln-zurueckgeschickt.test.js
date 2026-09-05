// ============================================================
//  AGENT S06 · 05.09.2026 — LE LEISTUNGSNACHWEIS QUE LE CLIENT RENVOIE.
//
//  SCÉNARIO (docs/AUTOPILOT/SZENARIEN-100-TERRAIN.md § S06) : Tobias Lang
//  (lnb) dépose le LN de KW37 pour BS-KETTE-NORD ; le client le renvoie
//  REFUSÉ — « Donnerstag: nur 9,00 h gemeldet ». Le document dit ensuite,
//  mot pour mot :
//
//    « 11:25 — escalade : la maison doit envoyer une notification a
//      l'einsatzleiter ET ouvrir une entree de Koordination — jamais une
//      decision automatique. »
//
//  et son tableau d'impact demande DEUX cloches ciblées, `einsatzleiter` et
//  `projektmanager`, « avec un contenu qui dit LE FAIT ».
//
//  MESURÉ À L'ÉCRAN LE 05.09 (rendu S06 du mesureur, `Koordination`) :
//  « fonctionnel, VIDE de toute escalade LN » — ESKALATIONEN(1) portait un
//  Nachweis manquant, rien du LN. Le module ne connaissait qu'UN destinataire
//  d'escalade, `dispo:teamleiter`, et seulement À PARTIR DU 2ᵉ REFUS
//  (`LN_ESKALATION_SCHWELLE`). Ce seuil-là juge la QUALITÉ RÉPÉTÉE d'un
//  déposant ; un refus du CLIENT est un autre fait — il doit atteindre tout
//  de suite celui qui détient la preuve (einsatzleiter, qui a le
//  procès-verbal de retard du Bauzug) et celui qui décide d'un Nachtrag
//  (projektmanager).
//
//  ET UNE PROPOSITION, JAMAIS UNE DÉCISION : l'entrée de Koordination naît
//  `quelle: "auto_vorschlag"`, statut `offen`, chez l'einsatzleiter. L'app
//  n'ouvre aucun Nachtrag et ne corrige aucune heure — la signature d'échec
//  du scénario est justement « le Nachtrag cree tout seul sans Clara ».
//
//  SECOND DÉFAUT DU MÊME ACTE, dans l'écran (App.jsx · LNView) : le <select>
//  de statut passait à « abgelehnt » SANS dialogue et écrivait un motif
//  INVENTÉ, `"unleserlich / unvollständig"` — l'accusation exacte que le
//  n°27 avait fait retirer du bouton voisin. S06 exige « le motif du client »
//  dans le Verlauf ; un motif fabriqué par l'app n'est pas celui du client.
//  Ce banc-ci garde la porte ; le chemin muet de l'écran est fermé en
//  renvoyant le <select> vers `ablehnen()`, qui exige le motif.
//
//  Le banc agit par les PORTES RÉELLES et relit la Koordination avec le
//  lecteur réel de son écran (`uebersicht`).
// ============================================================
import { describe, it, expect, beforeEach, vi } from "vitest";
import { MEM, setDemo } from "../../../lib/storage.js";
import { lnAblehnungEskalieren, LN_ABLEHNUNG_EMPFAENGER, lnManagementRepository } from "../managementRepository.js";
import { koordinationRepository } from "../../koordination/repository.js";
import { notificationsRepository } from "../../notifications/repository.js";

const KEY = "07.09-13.09.26|0|3";           // KW37 · BS-KETTE-NORD · Donnerstag
const MOTIF = "Donnerstag: nur 9,00 h gemeldet";

let gesendet;

beforeEach(() => {
  setDemo(true);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
  gesendet = [];
  vi.spyOn(notificationsRepository, "sende").mockImplementation(async (n) => {
    gesendet.push(n); return n;
  });
});

const todos = async () => (await koordinationRepository.uebersicht()).todos;
const anEmpfaenger = (rolle) => gesendet.filter((n) => n.an === "dispo:" + rolle);

// ---------------------------------------------------------------
//  ÉTAGE 1 — LE SOCLE : sans refus, rien n'existe.
// ---------------------------------------------------------------
describe("S06 · socle", () => {
  it("la Koordination part vide — aucune escalade LN n'est inventée", async () => {
    expect(await todos()).toHaveLength(0);
    expect(gesendet).toHaveLength(0);
  });

  it("les deux destinataires du refus sont NOMMÉS et exportés", () => {
    expect(LN_ABLEHNUNG_EMPFAENGER).toEqual(["einsatzleiter", "projektmanager"]);
  });
});

// ---------------------------------------------------------------
//  ÉTAGE 2 — LA PORTE D'ESCALADE, SEULE.
// ---------------------------------------------------------------
describe("S06 · l'escalade d'un LN refusé", () => {
  const escalader = (extra = {}) => lnAblehnungEskalieren({
    key: KEY, baustelle: "BS-KETTE-NORD", wer: "Marek Nowak",
    motiv: MOTIF, anzahl: 1, akteur: "Tobias Lang", datum: "10.09.2026", ...extra,
  });

  it("DEUX cloches ciblées partent dès le PREMIER refus — einsatzleiter et projektmanager", async () => {
    await escalader();
    expect(anEmpfaenger("einsatzleiter"), "l'einsatzleiter n'apprend pas le refus").toHaveLength(1);
    expect(anEmpfaenger("projektmanager"), "le projektmanager n'apprend pas le refus").toHaveLength(1);
  });

  it("la cloche dit LE FAIT : le chantier, la date et le motif du client", async () => {
    await escalader();
    const n = anEmpfaenger("einsatzleiter")[0];
    expect(n.titel).toContain("BS-KETTE-NORD");
    expect(n.titel).toContain("10.09.2026");
    expect(n.text, "le motif du client n'est pas dans la cloche").toContain(MOTIF);
    expect(n.prioritaet).toBe("wichtig");
  });

  it("UNE entrée de Koordination naît : ouverte, chez l'einsatzleiter, PROPOSITION", async () => {
    await escalader();
    const t = await todos();
    expect(t, "l'escalade LN n'atteint pas la Koordination").toHaveLength(1);
    expect(t[0].besitzerRolle).toBe("einsatzleiter");
    expect(t[0].status).toBe("offen");
    expect(t[0].quelle, "une décision automatique au lieu d'une proposition").toBe("auto_vorschlag");
    expect(t[0].titel).toContain("BS-KETTE-NORD");
    expect(t[0].beschreibung).toContain(MOTIF);
    expect(t[0].refTabelle).toBe("ln");
    expect(t[0].refId).toBe(KEY);
    expect(t[0].zugewiesenVon).toBe("lnb");
  });

  it("BORD du scénario — re-refuser (ou revenir après F5) ne sème pas une DEUXIÈME entrée", async () => {
    await escalader();
    await escalader({ anzahl: 2 });
    const t = await todos();
    expect(t, "deux entrées pour un seul LN refusé").toHaveLength(1);
    expect(t[0].beschreibung).toContain("2×");
  });

  it("une entrée déjà CLOSE par la Koordination ne se rouvre pas toute seule", async () => {
    await escalader();
    const t0 = (await todos())[0];
    await koordinationRepository.todoStatus({ id: t0.id, status: "erledigt", wer: "Nadine Roth" });
    await escalader({ anzahl: 2 });
    const t = await todos();
    expect(t).toHaveLength(1);
    expect(t[0].status, "le refus suivant a rouvert une escalade close").toBe("erledigt");
  });

  it("sans clé, l'escalade ne fabrique rien", async () => {
    expect(await lnAblehnungEskalieren({ key: "", baustelle: "X" })).toBe(null);
    expect(await todos()).toHaveLength(0);
  });

  it("une Koordination en panne n'empêche PAS le refus — l'escalade est best-effort", async () => {
    const kaputt = vi.spyOn(koordinationRepository, "todoSpeichern")
      .mockRejectedValue(new Error("Koordination weg"));
    const res = await escalader();
    expect(res.todo).toBe(null);
    expect(anEmpfaenger("einsatzleiter"), "la cloche est tombée avec la Koordination").toHaveLength(1);
    kaputt.mockRestore();
  });
});

// ---------------------------------------------------------------
//  ÉTAGE 3 — LA PORTE DE REFUS COMPLÈTE : `ablehnen` escalade elle-même.
// ---------------------------------------------------------------
describe("S06 · la porte `ablehnen` escalade dès le premier refus", () => {
  it("refuser un LN ouvre l'entrée de Koordination et sonne les deux cloches", async () => {
    const res = await lnManagementRepository.ablehnen({
      key: KEY, rec: { st: "hochgeladen", wer: "Marek Nowak" },
      grundId: "", note: MOTIF, akteur: "Tobias Lang",
      baustelle: "BS-KETTE-NORD", wer: "Marek Nowak", maId: null,
      sprache: "de", datum: "10.09.2026",
    });
    expect(res.rec.st).toBe("abgelehnt");
    expect(res.anzahl).toBe(1);
    // Le seuil historique n'est PAS atteint — et l'escalade part quand même.
    expect(res.eskalation).toBe(false);
    expect(anEmpfaenger("einsatzleiter")).toHaveLength(1);
    expect(anEmpfaenger("projektmanager")).toHaveLength(1);
    const t = await todos();
    expect(t).toHaveLength(1);
    expect(t[0].status).toBe("offen");
    expect(t[0].beschreibung, "le motif du client manque à l'entrée").toContain(MOTIF);
  });

  it("le refus reste écrit même si la Koordination refuse la tâche", async () => {
    const kaputt = vi.spyOn(koordinationRepository, "todoSpeichern")
      .mockRejectedValue(new Error("Koordination weg"));
    const res = await lnManagementRepository.ablehnen({
      key: KEY, rec: { st: "hochgeladen" }, grundId: "", note: MOTIF,
      akteur: "Tobias Lang", baustelle: "BS-KETTE-NORD", wer: "", maId: null, sprache: "de",
    });
    expect(res.rec.st).toBe("abgelehnt");
    expect(res.rec.note).toBe(MOTIF);
    kaputt.mockRestore();
  });
});
