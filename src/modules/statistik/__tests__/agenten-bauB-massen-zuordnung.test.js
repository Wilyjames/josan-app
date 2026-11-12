// ============================================================
//  BANC DE CONSTRUCTION — STATISTIK / KOSTEN-ZUORDNUNG, RONDE ABC (04.09.2026)
//
//  CE QU'IL MESURE, ET POURQUOI IL EXISTE. La liste B du 04.09, bloc
//  « Argent », nomme quatre manques sur CET écran :
//
//   ① `StatistikBereich` n'envoyait pas `datum` à `kostenZuordnen`. La
//      commande §14.1 transporte pourtant `datum` et `drole` jusqu'à la porte
//      depuis la ronde 7 : les deux gardes du repository (`rollenWache`,
//      `monatsWache`) tournaient donc à vide côté porte, et la seule barrière
//      du mois clos était le `monatsWache(kp.datum)` que l'écran pose juste
//      avant. Un appelant qui court-circuite l'écran écrivait dans un mois payé
//      sans rien rencontrer.
//   ② Les gardes de rôle lisaient la liste PAR DÉFAUT du domaine « kosten »
//      (`darfSchreiben("kosten", drole)`, sans la matrice réglée) : le tableau
//      des droits pouvait ouvrir le domaine à un profil de plus — le
//      repository le laissait écrire — et l'écran continuait de lui cacher les
//      boutons ; ou l'inverse.
//   ③ « Alle ablehnen → pauschal » n'existait pas. Accepter en masse, oui,
//      depuis le 19.07 ; refuser en masse — c'est-à-dire SORTIR l'argent d'un
//      chantier nommé pour l'envoyer à la Pauschal-Umlage — se faisait une
//      position à la fois, donc en pratique jamais.
//   ④ Aucun des deux gestes de masse ne portait sur une SÉLECTION : c'était
//      « tout ou rien » sur une file où douze lignes sont évidentes et
//      trente-huit demandent un œil.
//
//  AUCUN MOCK : le magasin en mémoire (MEM/DEMO de lib/storage.js), le vrai
//  journal (lib/verlauf.js) et son lecteur, le vrai dépôt de clôture
//  (modules/abschluss), les vraies cloches. Le composant est RENDU par
//  react-dom/server. Modèle : `agenten-bau7-statistik-rueckwege.test.js`.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { statistikRepository, STATISTIK_KEY } from "../repository.js";
import { abschlussRepository } from "../../abschluss/repository.js";
import { notificationsRepository } from "../../notifications/repository.js";
import { ZuordnungTab } from "../components/StatistikBereich.jsx";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Statistiker" });
});

async function zeile(aktion, ref) {
  const log = await verlaufListe("statistik");
  return log.find((e) => e.aktion === aktion && (ref == null || e.ref === ref));
}

async function monatSchliessen(monat) {
  await abschlussRepository.schliessen({ monat, akteur: "Chefin", rolle: "master" });
  expect(await abschlussRepository.istGeschlossen(monat)).toBe(true);
}

const LOT = ["kp-1", "kp-2"];
const DATEN = { "kp-1": "2026-09-02", "kp-2": "2026-08-30" };

// ============================================================
//  ③ REFUSER EN MASSE — la porte, ses gardes, sa trace, sa cloche
// ============================================================
describe("③ « Alle ablehnen → pauschal » est une porte, pas un raccourci", () => {
  it("SANS MOTIF, rien ne bouge — l'argent quitte une Baustelle, on dit pourquoi", async () => {
    await expect(statistikRepository.zuordnungenEntscheiden({
      kostenIds: LOT, status: "abgelehnt", akteur: "le propriétaire", drole: "statistiker",
      grund: "   ", daten: DATEN })).rejects.toThrow(/Grund/i);
    expect(await sGet(STATISTIK_KEY, null)).toBeNull();
    expect(await zeile("kosten_zuordnungen_entschieden")).toBeUndefined();
  });

  it("SANS DROIT, la porte refuse — le profil Kraftstoff n'impute pas des coûts", async () => {
    await expect(statistikRepository.zuordnungenEntscheiden({
      kostenIds: LOT, status: "abgelehnt", akteur: "Winter", drole: "kraftstoff",
      grund: "Sammelposten", daten: DATEN })).rejects.toThrow(/Schreibrechte/i);
    expect(await zeile("kosten_zuordnung", "kp-1")).toBeUndefined();
  });

  it("le geste écrit, laisse SA ligne par position ET la ligne d'ensemble", async () => {
    const r = await statistikRepository.zuordnungenEntscheiden({
      kostenIds: LOT, status: "abgelehnt", akteur: "le propriétaire", drole: "statistiker",
      grund: "Keine Baustelle zuordenbar", daten: DATEN });
    expect(r.entschieden).toHaveLength(2);
    const S = await sGet(STATISTIK_KEY, null);
    expect(S.zuordnungen["kp-1"].status).toBe("abgelehnt");
    expect(S.zuordnungen["kp-1"].baustelle).toBeNull();

    const einzeln = await zeile("kosten_zuordnung", "kp-1");
    expect(einzeln.vorher).toBe("vorschlag");
    expect(einzeln.nachher).toBe("abgelehnt");
    expect(einzeln.grund).toBe("Keine Baustelle zuordenbar");
    expect(einzeln.details.massenaktion).toBe(true);

    const gesamt = await zeile("kosten_zuordnungen_entschieden");
    expect(gesamt.akteur).toBe("le propriétaire");
    expect(gesamt.grund).toBe("Keine Baustelle zuordenbar");
    expect(gesamt.vorher).toBe("2 ausgewählt");
    expect(gesamt.nachher).toContain("2 × abgelehnt");
  });

  it("le MOIS CLOS retient sa position et la NOMME — jamais avalée", async () => {
    await monatSchliessen("2026-08");
    const r = await statistikRepository.zuordnungenEntscheiden({
      kostenIds: LOT, status: "abgelehnt", akteur: "le propriétaire", drole: "statistiker",
      grund: "Sammelposten", daten: DATEN });
    expect(r.entschieden.map((z) => z.kostenId)).toEqual(["kp-1"]);
    expect(r.gesperrt.map((g) => g.kostenId)).toEqual(["kp-2"]);
    const S = await sGet(STATISTIK_KEY, null);
    expect(S.zuordnungen["kp-2"]).toBeUndefined();
    const gesamt = await zeile("kosten_zuordnungen_entschieden");
    expect(gesamt.nachher).toContain("gesperrt");
  });

  it("la CLOCHE part au bureau qui tient la rentabilité, avec le motif", async () => {
    await statistikRepository.zuordnungenEntscheiden({
      kostenIds: LOT, status: "abgelehnt", akteur: "le propriétaire", drole: "statistiker",
      grund: "Keine Baustelle zuordenbar", daten: DATEN });
    const ns = await notificationsRepository.list({ art: "dispo", drole: "statistiker" });
    // La boîte de démo vit hors de MEM : on lit la DERNIÈRE cloche de ce type.
    const n = ns.filter((x) => x.typ === "statistik_zuordnungen_entschieden").at(-1);
    expect(n).toBeTruthy();
    expect(n.text).toContain("Keine Baustelle zuordenbar");
    expect(n.titel).toContain("Pauschal-Umlage");
  });

  it("« manuell » et « vorschlag » ne sont PAS des gestes de masse", async () => {
    await expect(statistikRepository.zuordnungenEntscheiden({
      kostenIds: LOT, status: "manuell", akteur: "le propriétaire", drole: "statistiker",
      grund: "x", daten: DATEN })).rejects.toThrow(/annehmen|ablehnen/i);
  });

  it("une position DÉJÀ dans cet état ne fabrique pas de ligne de journal", async () => {
    await statistikRepository.zuordnungenEntscheiden({
      kostenIds: ["kp-1"], status: "abgelehnt", akteur: "le propriétaire", drole: "statistiker",
      grund: "Erstes Mal", daten: DATEN });
    const r = await statistikRepository.zuordnungenEntscheiden({
      kostenIds: ["kp-1"], status: "abgelehnt", akteur: "le propriétaire", drole: "statistiker",
      grund: "Zweites Mal", daten: DATEN });
    expect(r.entschieden).toHaveLength(0);
    expect(r.unveraendert).toEqual(["kp-1"]);
  });
});

// ============================================================
//  ②④ L'ÉCRAN — les boutons suivent le droit, et la matrice RÉGLÉE
// ============================================================
describe("②④ L'écran porte le refus de masse et la sélection", () => {
  const st = {
    alleKosten: [
      { id: "kp-1", betrag: 900, datum: "2026-09-02", kategorie: "material", baustelle: "Karlsruhe Gbf" },
      { id: "kp-2", betrag: 120, datum: "2026-09-03", kategorie: "material", baustelle: "Karlsruhe Gbf" },
    ],
    zuordnungen: {},
    einstellungen: { kostenmodell: {} },
  };
  const rendere = (drole, schreibRechte = null) =>
    renderToStaticMarkup(createElement(ZuordnungTab,
      { st, data: { weeks: [] }, toast: () => {}, drole, schreibRechte }));

  it("le Statistiker VOIT « Alle ablehnen → pauschal » et les cases à cocher", () => {
    const html = rendere("statistiker");
    expect(html).toContain("Alle ablehnen");
    expect(html).toContain("Alle Vorschläge annehmen");
    expect(html).toContain("checkbox");
    expect(html).toContain("Einzelne Positionen ankreuzen");
  });

  it("le profil Kraftstoff ne voit NI le geste de masse NI les cases", () => {
    const html = rendere("kraftstoff");
    expect(html).not.toContain("Alle ablehnen");
    expect(html).not.toContain("Alle Vorschläge annehmen");
    expect(html).not.toContain("checkbox");
  });

  it("la MATRICE RÉGLÉE fait foi des deux côtés : ouverte au Kraftstoff, il voit", () => {
    // Le tableau des droits (state:stammdaten.schreibrechte) ouvre « kosten »
    // à un profil de plus : l'écran suit la même autorité que le repository.
    const html = rendere("kraftstoff", { kosten: ["master", "chefin", "statistiker", "kraftstoff"] });
    expect(html).toContain("Alle ablehnen");
  });

  it("…et fermée au Statistiker, il ne voit plus rien — dans les deux sens", () => {
    const html = rendere("statistiker", { kosten: ["master", "chefin"] });
    expect(html).not.toContain("Alle ablehnen");
    expect(html).not.toContain("Alle Vorschläge annehmen");
  });
});
