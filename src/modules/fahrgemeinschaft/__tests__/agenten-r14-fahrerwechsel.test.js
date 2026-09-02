// ============================================================
//  R14 · FAHRGEMEINSCHAFT — LE CHANGEMENT EN COURS DE SEMAINE
//  (dossier R14, A3 « le cycle de vie », A12 « le changement en cours de
//  semaine », scénario V.5 « TEST 78 — changement de véhicule ET DE
//  CONDUCTEUR »).
//
//  CE QUI A FAIT NAÎTRE CE FICHIER. Le repository du module a écrit
//  lui-même, à `aendern`, la raison pour laquelle une garde ne peut pas
//  vivre à la seule création (src/modules/fahrgemeinschaft/repository.js
//  l.84-86, verbatim) :
//
//    « Changer le véhicule d'une Fahrt existante passe par le même
//      contrôle : sinon la règle ne tiendrait qu'à la création, et une
//      modification suffirait à y mettre la voiture qui est au garage. »
//
//  La même phrase vaut mot pour mot pour le CONDUCTEUR — Wortlaut 170,
//  décision Q16 du 26.08 : « personne ne conduit pour l'entreprise sans
//  permis au dossier ». `anlegen` appelle `fuehrerscheinPruefen`
//  (repository.js l.51) ; `aendern` (l.77-94) ne l'appelle pas. Et le
//  TEST 78 du ledger est précisément le geste qui passe par `aendern`.
//
//  De la même façon, la règle du Bloc 25 (« justification si plusieurs
//  véhicules sont utilisés », repository.js l.54-60) n'est posée qu'à
//  `anlegen` : déplacer une Fahrt existante sur une Baustelle déjà
//  desservie ne la réveille pas.
//
//  CE QUI EST MESURÉ ICI : le comportement du repository, et le TEXTE de
//  la source pour la chaîne. Rien n'est supposé.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { fahrgemeinschaftRepository } from "../repository.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
const quelle = (p) => readFileSync(join(RACINE, "src", p), "utf8");

const TAG = "2026-09-07";
const GUELTIG = { nummer: "B-1", klasse: "B", gueltigBis: "2030-01-01" };
const ABGELAUFEN = { nummer: "B-9", klasse: "B", gueltigBis: "2026-01-01" };
const SCHEINE = { "ma-anna": GUELTIG, "ma-boris": ABGELAUFEN };

beforeEach(() => {
  setDemo(true); setGlobalDemo(false);
  Object.keys(MEM).forEach((k) => delete MEM[k]);
});

describe("R14 · A12 — le changement de conducteur passe-t-il la porte du permis ?", () => {
  it("la porte de CRÉATION tient : Boris (permis périmé) est refusé à `anlegen`", async () => {
    await expect(fahrgemeinschaftRepository.anlegen({
      datum: TAG, baustelle: "Worms Hbf", fahrerId: "ma-boris", fahrerName: "Boris",
      plaetze: 3, fuehrerscheine: SCHEINE }, "EL"))
      .rejects.toThrow(/abgelaufen/);
  });

  // MESURE : Anna conduit (permis valide). En cours de semaine on change de
  // conducteur — le geste du TEST 78 — pour Boris, dont le permis est périmé
  // depuis le 01.01.2026, et la table des permis est fournie exactement comme
  // à la création. ATTENDU (Wortlaut 170) : refus nommé. OBSERVÉ : la Fahrt
  // est réécrite, Boris est conducteur, aucun mot.
  it("A12 · le MÊME permis périmé passe par `aendern` — la porte n'existe qu'à la création", async () => {
    const f = await fahrgemeinschaftRepository.anlegen({
      datum: TAG, baustelle: "Worms Hbf", fahrerId: "ma-anna", fahrerName: "Anna",
      plaetze: 3, fuehrerscheine: SCHEINE }, "EL");
    await expect(fahrgemeinschaftRepository.aendern(f.id,
      { fahrerId: "ma-boris", fahrerName: "Boris", fuehrerscheine: SCHEINE }, "EL"),
      "Wortlaut 170 : personne ne conduit sans permis au dossier — au changement aussi")
      .rejects.toThrow(/Führerschein|abgelaufen/);
  });

  // MESURE (KETTE) : la garde du permis est nommée une seule fois dans le
  // repository, à `anlegen`. On épingle la règle : les DEUX chemins qui
  // désignent un conducteur doivent la traverser.
  it("A12 · KETTE — `aendern` du repository n'appelle jamais `fuehrerscheinPruefen`", () => {
    const src = quelle("modules/fahrgemeinschaft/repository.js");
    const bloc = src.slice(src.indexOf("  async aendern(id, patch, akteur)"),
      src.indexOf("  async loeschen(id, akteur, grund)"));
    expect(bloc.length, "le bloc `aendern` des Fahrten a bien été isolé").toBeGreaterThan(200);
    expect(bloc, "le changement de conducteur doit passer par la même porte que la création")
      .toContain("fuehrerscheinPruefen");
  });
});

describe("R14 · Bloc 25 — la justification du deuxième véhicule survit-elle au déplacement ?", () => {
  it("à la création, la règle tient : 2e véhicule même jour/Baustelle → Grund Pflicht", async () => {
    await fahrgemeinschaftRepository.anlegen({
      datum: TAG, baustelle: "Worms Hbf", fahrerId: "ma-anna", fahrerName: "Anna", plaetze: 3 }, "EL");
    await expect(fahrgemeinschaftRepository.anlegen({
      datum: TAG, baustelle: "Worms Hbf", fahrerId: "ma-cem", fahrerName: "Cem", plaetze: 2 }, "EL"))
      .rejects.toThrow(/Grund.*Pflicht/);
  });

  // MESURE : la Fahrt de Cem naît sur Mainz Hbf (aucun Grund exigé, c'est la
  // première voiture de ce chantier), puis on la DÉPLACE sur Worms Hbf, où
  // Anna roule déjà le même jour. Deux véhicules, même jour, même chantier,
  // `mehrfahrzeugGrund: null` — l'objectif du Bloc 25 (« pas de véhicules
  // inutiles ») est contourné par un simple changement de destination.
  it("A12 · déplacer une Fahrt sur une Baustelle déjà desservie ne réveille pas la règle", async () => {
    await fahrgemeinschaftRepository.anlegen({
      datum: TAG, baustelle: "Worms Hbf", fahrerId: "ma-anna", fahrerName: "Anna", plaetze: 3 }, "EL");
    const cem = await fahrgemeinschaftRepository.anlegen({
      datum: TAG, baustelle: "Mainz Hbf", fahrerId: "ma-cem", fahrerName: "Cem", plaetze: 2 }, "EL");
    await expect(fahrgemeinschaftRepository.aendern(cem.id, { baustelle: "Worms Hbf" }, "EL"),
      "Bloc 25 : un deuxième véhicule sur la même Baustelle le même jour exige son Grund")
      .rejects.toThrow(/Grund/);
  });

  // La preuve du dommage, quand le refus n'a pas eu lieu : l'état final.
  it("A12 · l'état après le déplacement : deux voitures, un chantier, aucune justification", async () => {
    await fahrgemeinschaftRepository.anlegen({
      datum: TAG, baustelle: "Worms Hbf", fahrerId: "ma-anna", fahrerName: "Anna", plaetze: 3 }, "EL");
    const cem = await fahrgemeinschaftRepository.anlegen({
      datum: TAG, baustelle: "Mainz Hbf", fahrerId: "ma-cem", fahrerName: "Cem", plaetze: 2 }, "EL");
    await fahrgemeinschaftRepository.aendern(cem.id, { baustelle: "Worms Hbf" }, "EL").catch(() => {});
    const liste = await fahrgemeinschaftRepository.liste();
    const worms = liste.filter((f) => f.datum === TAG && f.baustelle === "Worms Hbf");
    // 02.09.2026 — l'assertion est ADAPTÉE à la règle appliquée : le
    // déplacement sans Grund est désormais REFUSÉ, l'état final ne peut donc
    // plus montrer les deux voitures ensemble. Ce qui est mesuré reste le
    // DOMMAGE nommé par le défaut (« deux véhicules, un chantier, aucune
    // justification »), pas le chemin par lequel on l'évite.
    expect(worms.filter((f) => !f.mehrfahrzeugGrund).length,
      "au plus UNE voiture sans justification sur un chantier le même jour (Bloc 25)").toBe(1);
    expect(liste.find((f) => f.id === cem.id).baustelle,
      "le refus n'écrit rien à moitié : la Fahrt est restée où elle était").toBe("Mainz Hbf");
    // Et le geste LÉGITIME existe toujours : avec son motif, le déplacement passe.
    await fahrgemeinschaftRepository.aendern(cem.id,
      { baustelle: "Worms Hbf", mehrfahrzeugGrund: "Material passt nicht in ein Fahrzeug" }, "EL");
    const nachher = (await fahrgemeinschaftRepository.liste())
      .filter((f) => f.datum === TAG && f.baustelle === "Worms Hbf");
    expect(nachher.length, "deux véhicules vers Worms Hbf le même jour").toBe(2);
    expect(nachher.filter((f) => !f.mehrfahrzeugGrund).length,
      "le deuxième véhicule porte sa justification").toBe(1);
  });
});
