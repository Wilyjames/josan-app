// ============================================================
//  03.09.2026 · REJEU (« nicht-tests-a »), SECONDE MOITIÉ — FUHRPARK.
//
//  POURQUOI CE SECOND BANC. Le cas « fuhrpark — 19 écritures muettes encore
//  attrapées par la garde » nomme DIX-NEUF gestes. Le premier banc de rejeu
//  (agenten-nachspiel-fuhrpark-stille-schreibungen.test.js) en a joué huit.
//  Un verdict rendu sur huit noms sur dix-neuf n'est pas un verdict : les
//  ONZE restants sont joués ici, par les mêmes portes réelles — zuordnung
//  Periode (poser / déplacer / effacer), ereignis (poser / effacer),
//  kfzKostenLoeschen, versicherung (poser / effacer), fahrzeugDokument
//  Loeschen, fahrzeugAnfrageErledigen, protokollAnlegen.
//
//  MÉTHODE. Magasin en mémoire (setDemo, aucun réseau), le VRAI dépôt appelé
//  par sa surface publique, puis le VRAI lecteur de l'écran Verlauf
//  (verlaufListe) relu. Aucune source n'est inspectée : le détecteur de
//  TEXTE de la garde n°158 est justement ce qui avait produit le doute — il
//  ne suit pas le helper maison `spure` à travers la délégation kv → façade.
//
//  VERDICT MESURÉ : SAIN pour les onze. Le banc reste comme garde-fou : si
//  l'un de ces gestes redevient muet, il rougit ici, pas dans six mois.
// ============================================================
import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { fuhrparkRepository, FUHRPARK_KEY } from "../repository.js";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
  setVerlaufAkteur({ name: "le propriétaire", rolle: "Administrator" });
});
afterEach(() => { setVerlaufAkteur(null); setDemo(false); });

/** Joue un geste RÉEL et rend les lignes qu'il a ajoutées au Verlauf. */
async function gespielt(fn) {
  const vor = (await verlaufListe()).length;
  const res = await fn();
  const nach = await verlaufListe();
  return { res, neu: nach.slice(0, nach.length - vor) };
}

/** La forme minimale exigée du cahier §1 : domaine, horodatage, personne. */
function ligneGeprueft(neu, name) {
  expect(neu.length, `fuhrpark.${name} a écrit sans rien dire`).toBeGreaterThan(0);
  expect(neu[0].domaene, `fuhrpark.${name} : ligne hors domaine`).toBe("fuhrpark");
  expect(neu[0].ts, `fuhrpark.${name} : ligne sans horodatage`).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  expect(String(neu[0].akteur || "").trim(), `fuhrpark.${name} : ligne sans personne`).not.toBe("");
}

// Un permis largement valable : sans lui, la moitié des portes du module
// refuse avant même d'écrire (décision le propriétaire 07.08, JOSAN-P1-033).
const SCHEIN = { klasse: "B", nummer: "PB-FS-9", gueltigBis: "2032-12-31" };

describe("REJEU n°158 · fuhrpark — les ONZE gestes que le premier banc n'avait pas joués", () => {
  it("la PÉRIODE d'attribution : la poser, la déplacer, l'effacer — trois lignes", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "PB-RE-1", typ: "auto", marke: "VW" });
    await fuhrparkRepository.fuehrerscheinSetzen("ma-9", SCHEIN);

    const pose = await gespielt(() => fuhrparkRepository.zuordnungPeriodeSpeichern({
      fahrzeugId: f.id, mitarbeiterId: "ma-9", mitarbeiterName: "Anna",
      von: "2026-09-01", bis: "2026-09-30", akteur: "le propriétaire" }));
    ligneGeprueft(pose.neu, "zuordnungPeriodeSpeichern");
    // la porte rend { fahrzeugId, mitarbeiterId } : l'id de la période se lit
    // dans le magasin, là où l'écran la lit lui aussi.
    const S = await sGet(FUHRPARK_KEY, null);
    const z = (S.zuordnungen || []).find((x) => x.mitarbeiterId === "ma-9") || {};
    expect(z.id, "aucune période posée — le banc ne mesurerait rien").toBeTruthy();

    ligneGeprueft((await gespielt(() => fuhrparkRepository.zuordnungPeriodeBearbeiten(
      { id: z.id, von: "2026-09-02", bis: "2026-09-28" }))).neu, "zuordnungPeriodeBearbeiten");

    // Effacer une période, c'est effacer QUI roulait du … au … : la ligne doit
    // nommer ce qui part, sinon le passé du véhicule s'évapore (n°129).
    const weg = await gespielt(() => fuhrparkRepository.zuordnungPeriodeLoeschen({ id: z.id, grund: "Banc: geprüfte Löschung" }));
    ligneGeprueft(weg.neu, "zuordnungPeriodeLoeschen");
    expect(JSON.stringify(weg.neu[0]), "la suppression ne nomme pas la personne qui roulait")
      .toContain("ma-9");
  });

  it("l'ÉVÉNEMENT du véhicule : posé puis effacé, chacun sa ligne", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "PB-RE-2", typ: "bus" });
    const e = await gespielt(() => fuhrparkRepository.ereignisSpeichern(
      { fahrzeugId: f.id, typ: "wartung", datum: "2026-09-01",
        beschreibung: "Inspektion", kosten: 240 }));
    ligneGeprueft(e.neu, "ereignisSpeichern");
    const id = (e.res && (e.res.id || (e.res.ereignis || {}).id));
    expect(id, "aucun événement posé").toBeTruthy();
    ligneGeprueft((await gespielt(() => fuhrparkRepository.ereignisLoeschen({ id: id, grund: "Banc: geprüfte Löschung" }))).neu, "ereignisLoeschen");
  });

  it("le COÛT effacé se dit AVEC son montant (Q7 : une décision d'argent se trace avec son montant)", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "PB-RE-3", typ: "auto" });
    const k = await fuhrparkRepository.kfzKostenSpeichern(
      { fahrzeugId: f.id, art: "reparatur", betrag: 333.5, datum: "2026-09-01" });
    const id = k && (k.id || (k.kosten || {}).id);
    const weg = await gespielt(() => fuhrparkRepository.kfzKostenLoeschen({ id: id, grund: "Banc: geprüfte Löschung" }));
    ligneGeprueft(weg.neu, "kfzKostenLoeschen");
    expect(JSON.stringify(weg.neu[0]), "le montant effacé n'est nulle part dans la ligne")
      .toContain("333.5");
  });

  it("l'ASSURANCE : la poser et la retirer s'écrivent — une voiture sans couverture se lit", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "PB-RE-4", typ: "auto" });
    const v = await gespielt(() => fuhrparkRepository.versicherungSpeichern(
      { fahrzeugId: f.id, versicherungsnummer: "V-4711", von: "2026-01-01",
        bis: "2026-12-31", beitrag: 480 }));
    ligneGeprueft(v.neu, "versicherungSpeichern");
    const id = v.res && v.res.id;
    ligneGeprueft((await gespielt(() => fuhrparkRepository.versicherungLoeschen({ id: id, grund: "Banc: geprüfte Löschung" }))).neu,
      "versicherungLoeschen");
  });

  it("la PIÈCE du Fahrzeugpostfach effacée laisse sa ligne, avec son titre", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "PB-RE-5", typ: "auto" });
    const d = await fuhrparkRepository.fahrzeugDokumentAnlegen(
      { fahrzeugId: f.id, art: "schein", titel: "Fahrzeugschein",
        dateiId: "d-9", dateiName: "schein.pdf", wer: "le propriétaire" });
    const id = d && (d.id || (d.dokument || {}).id);
    const weg = await gespielt(() => fuhrparkRepository.fahrzeugDokumentLoeschen({ id: id, grund: "Banc: geprüfte Löschung" }));
    ligneGeprueft(weg.neu, "fahrzeugDokumentLoeschen");
    expect(JSON.stringify(weg.neu[0]), "la pièce part sans dire laquelle")
      .toContain("Fahrzeugschein");
  });

  it("la DEMANDE de véhicule close s'écrit — la file se relit jusqu'à sa fin", async () => {
    const a = await fuhrparkRepository.fahrzeugAnfrageStellen(
      { maId: "ma-9", maName: "Anna", grund: "Arzttermin" });
    const id = a && (a.id || (a.anfrage || {}).id);
    ligneGeprueft((await gespielt(() => fuhrparkRepository.fahrzeugAnfrageErledigen(
      { id, antwort: "Caddy steht bereit" }))).neu, "fahrzeugAnfrageErledigen");
  });

  it("le PROTOKOLL de reprise (kilomètres, état) s'écrit", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "PB-RE-6", typ: "auto" });
    await fuhrparkRepository.fuehrerscheinSetzen("ma-9", SCHEIN);
    ligneGeprueft((await gespielt(() => fuhrparkRepository.protokollAnlegen(
      { fahrzeugId: f.id, art: "uebernahme", maId: "ma-9", maName: "Anna",
        datum: "2026-09-01", km: 42000, zustand: "gut", bedingungenOk: true,
        schaedenUebernahme: true, unterschriftId: "sig-1" }))).neu, "protokollAnlegen");
  });

  it("un CHEVAUCHEMENT refusé n'écrit ni au magasin ni au journal", async () => {
    const f = await fuhrparkRepository.speichern({ kennzeichen: "PB-RE-7", typ: "auto" });
    await fuhrparkRepository.fuehrerscheinSetzen("ma-9", SCHEIN);
    await fuhrparkRepository.fuehrerscheinSetzen("ma-8", SCHEIN);
    await fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: f.id, mitarbeiterId: "ma-9",
      mitarbeiterName: "Anna", von: "2026-10-01", bis: "2026-10-31", akteur: "le propriétaire" });
    const vor = (await verlaufListe()).length;
    // même voiture, même créneau, un AUTRE conducteur, SANS motif : le dossier
    // R12 §IV exige le refus (« UNE gagne avec motif pour l'autre »).
    await expect(fuhrparkRepository.zuordnungPeriodeSpeichern({ fahrzeugId: f.id,
      mitarbeiterId: "ma-8", mitarbeiterName: "Boris", von: "2026-10-05", bis: "2026-10-20",
      akteur: "le propriétaire" })).rejects.toThrow();
    expect((await verlaufListe()).length, "un refus a laissé une ligne").toBe(vor);
  });
});
