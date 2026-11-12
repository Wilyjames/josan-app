// ============================================================
//  04.09.2026 — LA DEMANDE TRANCHÉE, ET LA COUPE DE SALAIRE SANS RETOUR
//
//  Audit ENTSCHEIDUNGEN-OHNE-RUECKWEG, § 2 (ANTRÄGE) :
//    · « Antrag **abgelehnt** — la porte existe, l'écran l'ignore »
//      (`SonstigeAntraegeBereich.jsx:86`) → RÉVISABLE SANS ÉCRAN : « un
//      bouton, zéro code de porte ». La doctrine était déjà écrite dans le
//      module (`timeline.js` : `abgelehnt: ["pruefung"]` — « une décision se
//      rouvre, elle ne s'efface pas ») et l'écran ne la servait pas ;
//    · « Antrag **genehmigt** » → IRRÉVERSIBLE : `timeline.js` ne mène qu'à
//      `abgezogen / umgesetzt / entfallen`. Un accord donné par erreur ne
//      pouvait plus être repris ;
//    · « **Coupe du Vorschuss sur la paie** » → IRRÉVERSIBLE, « argent,
//      montant non corrigeable après écriture ».
//
//  RÈGLE POSÉE PAR LE PROPRIÉTAIRE (04.09) : toute décision tranchée reste RÉVISABLE
//  par un rôle habilité, avec MOTIF obligatoire, Verlauf avant/après (n°158),
//  cloche au demandeur, et refus sur mois clos.
//
//  DEUX ÉTAGES : les PORTES jouées sur le vrai magasin (MEM/DEMO), puis
//  l'ÉCRAN de production rendu (react-dom/server) — le bouton doit être là
//  pour le décideur, absent pour qui ne décide pas.
//
//  À DESSEIN, ET NON TOUCHÉ : `entfallen` reste sans sortie. Le module le
//  motive noir sur blanc (`timeline.js`) : « une Schicht qui n'a plus lieu ne
//  se rétablit pas dans le dos du demandeur — il redépose, et le circuit
//  recommence proprement, avec sa trace. » Ce banc le VÉRIFIE au lieu de le
//  contourner.
// ============================================================
import { describe, it, expect, beforeEach, beforeAll, afterAll, vi } from "vitest";

// 16.09.2026 — CE BANC LISAIT L'HORLOGE RÉELLE PAR LE DÉPÔT (`jetzt()`) et
// supposait un « aujourd'hui » d'avant le 15.09 : au 16.09 l'échéance d'un
// Vorschuss glissait en octobre et quatre assertions tombaient. Sept bancs du
// module figent déjà leur date ; celui-ci le fait désormais, au dernier jour
// où la suite entière était verte. Seule `Date` est figée.
// 01.10.2026 : MONAT se lit sur l'horloge GELÉE, pas sur l'horloge réelle au
// chargement du fichier. Chargé après minuit le 01.10, le fichier posait
// MONAT = « 2026-10 » puis gelait le temps au 13.09 : clore « 2026-10 » devenait
// « un mois dans le futur », rouge sans qu'une ligne de src/ ait bougé.
let MONAT;
beforeAll(() => {
  vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date("2026-09-13T09:00:00.000Z"));
  MONAT = new Date().toISOString().slice(0, 7);
});
afterAll(() => { vi.useRealTimers(); });
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo } from "../../../lib/storage.js";
import { sonstigeAntraegeRepository } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { notificationsRepository, _resetDemo } from "../../notifications/repository.js";
import { verlaufListe } from "../../../lib/verlauf.js";
import { ANTRAG_UEBERGANG } from "../timeline.js";
import { AntragKarte } from "../components/SonstigeAntraegeBereich.jsx";

const HASAN = { id: "ma-hasan", name: "Hasan Yilmaz" };
// (MONAT est posé dans beforeAll, sur l'horloge gelée : voir plus haut.)
const MOTIF = "Falsch entschieden — die Bescheinigung lag doch vor";

const txt = (n) => (n.titel || "") + " " + (n.text || "");
const beimMa = async () => notificationsRepository.list({ art: "ma", id: HASAN.id });
const antraegeVerlauf = async () => (await verlaufListe("antraege")) || [];
const lies = async (id) =>
  (await sonstigeAntraegeRepository.uebersicht()).antraege.find((x) => x.id === id);

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  _resetDemo();
});

/** Le chemin réel : le salarié dépose son Vorschuss depuis son écran. */
async function vorschuss(betrag = 300) {
  return sonstigeAntraegeRepository.antragStellen({
    typ: "vorschuss", mitarbeiterId: HASAN.id, name: HASAN.name,
    betrag, grund: "Miete" });
}

// ------------------------------------------------------------
//  ① LE REFUS — la porte existait, il manquait le bouton
// ------------------------------------------------------------
describe("PORTE — un Antrag refusé retourne en Prüfung", () => {
  it("la doctrine du module est déjà écrite : `abgelehnt → pruefung`", () => {
    expect(ANTRAG_UEBERGANG.abgelehnt,
      "« une décision se rouvre, elle ne s'efface pas » — timeline.js").toEqual(["pruefung"]);
  });

  it("le chemin passe, avec son motif et sa trace", async () => {
    // 27.10.2026 — le Vorschuss se décide chez la GF et le Lohn (Inhaber, §6.17 ①).
    const a = await vorschuss();
    await sonstigeAntraegeRepository.antragBearbeiten({
      id: a.id, status: "abgelehnt", notiz: "Keine Bescheinigung", bearbeitetVon: "lohn" });

    const neu = await sonstigeAntraegeRepository.antragBearbeiten({
      id: a.id, status: "pruefung", notiz: MOTIF, bearbeitetVon: "lohn" });

    expect(neu.status).toBe("pruefung");
    const e = (await antraegeVerlauf()).find((x) => x.aktion === "antrag_pruefung");
    expect(e.vorher).toBe("abgelehnt");
    expect(e.nachher).toBe("pruefung");
    expect(e.grund).toBe(MOTIF);
  });
});

// ------------------------------------------------------------
//  ② L'ACCORD — la porte est neuve
// ------------------------------------------------------------
describe("PORTE — une Genehmigung se retire, tant que rien n'a été exécuté", () => {
  async function genehmigt() {
    const a = await vorschuss();
    await sonstigeAntraegeRepository.antragBearbeiten({
      id: a.id, status: "genehmigt", notiz: "ok", bearbeitetVon: "chefin" });
    return a.id;
  }

  it("l'accord repart en Prüfung, sans toucher à l'échéance déjà annoncée", async () => {
    const id = await genehmigt();
    const vor = await lies(id);
    expect(vor.abzugFaellig, "n°115 : l'échéance est posée à l'accord").toBeTruthy();

    const neu = await sonstigeAntraegeRepository.genehmigungZuruecknehmen({
      id, grund: MOTIF, akteur: "Frau Josan", rolle: "chefin" });

    expect(neu.status).toBe("pruefung");
    expect(neu.ruecknahmeGrund).toBe(MOTIF);
    expect(neu.abzugFaellig,
      "l'échéance annoncée au Mitarbeiter est un fait daté — elle ne se rejoue pas")
      .toBe(vor.abzugFaellig);
  });

  it("SANS DROIT et SANS MOTIF — deux refus, zéro écriture", async () => {
    const id = await genehmigt();
    await expect(sonstigeAntraegeRepository.genehmigungZuruecknehmen({
      id, grund: MOTIF, akteur: "Lager", rolle: "material" }))
      .rejects.toThrow(/zust[äa]ndige Stelle/);
    await expect(sonstigeAntraegeRepository.genehmigungZuruecknehmen({
      id, grund: "  ", akteur: "Frau Josan", rolle: "chefin" }))
      .rejects.toThrow(/Grund/);
    expect((await lies(id)).status).toBe("genehmigt");
  });

  it("un accord DÉJÀ COUPÉ sur la paie n'est pas repris par ici", async () => {
    const id = await genehmigt();
    await sonstigeAntraegeRepository.vorschussAbziehen({
      id, monat: MONAT, abgezogenVon: "Irina Lohn" });
    await expect(sonstigeAntraegeRepository.genehmigungZuruecknehmen({
      id, grund: MOTIF, akteur: "Frau Josan", rolle: "chefin" }),
    "l'argent parti est un fait : il a sa propre porte (`abzugStornieren`)")
      .rejects.toThrow(/bereits abgezogen/);
  });

  it("VERLAUF et CLOCHE — le demandeur apprend que l'accord ne tient plus", async () => {
    const id = await genehmigt();
    await sonstigeAntraegeRepository.genehmigungZuruecknehmen({
      id, grund: MOTIF, akteur: "Frau Josan", rolle: "chefin" });

    const e = (await antraegeVerlauf()).find((x) => x.aktion === "antrag_genehmigung_zurueckgenommen");
    expect(e.vorher).toBe("genehmigt");
    expect(e.nachher).toBe("pruefung");
    expect(e.grund).toBe(MOTIF);

    const n = (await beimMa()).filter((x) => /erneut gepr/i.test(txt(x)));
    expect(n, "il avait reçu « genehmigt » : le silence le ferait compter sur cet argent")
      .toHaveLength(1);
    expect(txt(n[0])).toContain(MOTIF);
  });
});

// ------------------------------------------------------------
//  ③ L'ARGENT DÉJÀ COUPÉ — rang 1 de l'audit
// ------------------------------------------------------------
describe("PORTE — une coupe de Vorschuss écrite sur la paie se stornie", () => {
  async function abgezogen(betrag = 300) {
    const a = await vorschuss(betrag);
    await sonstigeAntraegeRepository.antragBearbeiten({
      id: a.id, status: "genehmigt", notiz: "ok", bearbeitetVon: "chefin" });
    await sonstigeAntraegeRepository.vorschussAbziehen({
      id: a.id, monat: MONAT, abgezogenVon: "Irina Lohn" });
    return a.id;
  }

  it("la ligne quitte `abzuege` — c'est elle que la paie additionne — et reste tracée", async () => {
    const id = await abgezogen();
    expect((await lies(id)).status).toBe("abgezogen");

    const neu = await sonstigeAntraegeRepository.abzugStornieren({
      id, abzugIndex: 0, grund: MOTIF, akteur: "Irina Lohn", rolle: "lohn" });

    expect(neu.abzuege, "la paie ne doit plus rien retenir").toHaveLength(0);
    expect(neu.status, "l'engagement redevient un accord à exécuter").toBe("genehmigt");
    expect(neu.abzugStornos, "rien n'est détruit : la coupe est déplacée avec sa trace")
      .toHaveLength(1);
    expect(neu.abzugStornos[0].betrag).toBe(300);
    expect(neu.abzugStornos[0].stornoGrund).toBe(MOTIF);
    expect(neu.abzugStornos[0].storniertVon).toBe("Irina Lohn");
  });

  it("SANS DROIT, SANS MOTIF, MOIS CLOS — les trois refus", async () => {
    const id = await abgezogen();
    // 05.09.2026 · S30 (confirmation KONF2) — LE REFUS NOMME LE DROIT. Cette
    // porte disait « Nur die Lohnbuchhaltung storniert einen Lohnabzug » : dit
    // à la Lohnbuchhaltung à qui l'on VIENT de retirer `lohn_abzuege`, la
    // phrase lui apprenait qu'elle devrait être ce qu'elle est déjà (signature
    // d'échec de S19). Elle vient désormais de `rechtEntzogenText`, comme la
    // porte d'ALLER. L'attente ne s'affaiblit pas, elle se DURCIT : on exigeait
    // le nom du MÉTIER, on exige maintenant la clef du DROIT — celle qu'on lit
    // au tableau des SCHREIBRECHTE — et l'einsatzleiter reste refusé.
    await expect(sonstigeAntraegeRepository.abzugStornieren({
      id, grund: MOTIF, akteur: "Dispo", rolle: "einsatzleiter" }))
      .rejects.toThrow(/lohn_abzuege/);
    await expect(sonstigeAntraegeRepository.abzugStornieren({
      id, grund: " ", akteur: "Irina Lohn", rolle: "lohn" }))
      .rejects.toThrow(/Grund/);

    await abschlussRepository.schliessen({ monat: MONAT, akteur: "Frau Josan", rolle: "master" });
    await expect(sonstigeAntraegeRepository.abzugStornieren({
      id, grund: MOTIF, akteur: "Irina Lohn", rolle: "lohn" }),
    "la fiche de paie est partie : on ne corrige pas dans le dos de la clôture")
      .rejects.toThrow(new RegExp(MONAT));

    expect((await lies(id)).abzuege, "trois refus, zéro écriture").toHaveLength(1);
  });

  it("VERLAUF et CLOCHES — l'homme l'apprend, et le Lohn retrouve le travail à faire", async () => {
    const id = await abgezogen();
    await sonstigeAntraegeRepository.abzugStornieren({
      id, grund: MOTIF, akteur: "Irina Lohn", rolle: "lohn" });

    const e = (await antraegeVerlauf()).find((x) => x.aktion === "vorschuss_abzug_storniert");
    expect(e.vorher).toBe("abgezogen");
    expect(e.nachher).toBe("genehmigt");
    expect(e.grund).toBe(MOTIF);

    const n = (await beimMa()).filter((x) => /zur[üu]ckgenommen/i.test(txt(x)));
    expect(n).toHaveLength(1);
    const beimLohn = await notificationsRepository.list({ art: "dispo", drole: "lohn" });
    expect(beimLohn.some((x) => /vom Lohn abziehen/i.test(txt(x))),
      "§11.1 à l'envers : le fait redevient à faire, la cloche revient").toBe(true);
  });
});

// ------------------------------------------------------------
//  ④ À DESSEIN — ce qui a une doctrine écrite ne se touche pas
// ------------------------------------------------------------
describe("À DESSEIN — `entfallen` reste sans sortie, et c'est motivé", () => {
  it("aucune porte de retour n'a été ouverte sur une demande tombée", () => {
    expect(ANTRAG_UEBERGANG.entfallen,
      "« une Schicht qui n'a plus lieu ne se rétablit pas dans le dos du demandeur »")
      .toEqual([]);
  });
});

// ------------------------------------------------------------
//  ⑤ L'ÉCRAN — le bouton pour le décideur, rien pour les autres
// ------------------------------------------------------------
describe("SCHIRM — la carte tranchée porte enfin son bouton", () => {
  const sa = { antragBearbeiten: async () => {}, genehmigungZuruecknehmen: async () => {},
    tauschUmsetzen: async () => {} };
  const karte = (a, drole) => renderToStaticMarkup(createElement(AntragKarte,
    { a, sa, drole, toast: null, mitarbeiter: [], tauschAnwenden: null }));
  const ABGELEHNT = { id: "x1", typ: "vorschuss", status: "abgelehnt", betrag: 300,
    mitarbeiterId: HASAN.id, name: HASAN.name, grund: "Miete",
    bearbeitungNotiz: "Keine Bescheinigung", createdAt: new Date().toISOString() };

  it("le décideur voit « Entscheidung zurücknehmen » sur un refus", () => {
    expect(karte(ABGELEHNT, "chefin")).toMatch(/Entscheidung zur/);
  });

  it("un profil qui ne décide pas ne reçoit aucune promesse", () => {
    const html = karte(ABGELEHNT, "verwaltung");
    expect(html).not.toMatch(/Entscheidung zur/);
    expect(html, "il voit toujours la décision et son motif").toContain("Keine Bescheinigung");
  });

  it("un accord se reprend — mais plus une fois l'argent coupé", () => {
    const genehmigt = { ...ABGELEHNT, status: "genehmigt", bearbeitungNotiz: "ok" };
    expect(karte(genehmigt, "chefin")).toMatch(/Entscheidung zur/);
    const abgezogen = { ...genehmigt,
      abzuege: [{ monat: MONAT, betrag: 300, am: new Date().toISOString() }] };
    expect(karte(abgezogen, "chefin"),
      "l'argent parti a sa propre porte, côté Lohn — l'écran ne promet pas l'autre")
      .not.toMatch(/Entscheidung zur/);
  });
});
