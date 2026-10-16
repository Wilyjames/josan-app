// ============================================================
//  04.09.2026 · CONSTRUCTEUR R6 — UN AUTOMATE ACCUSAIT, PERSONNE NE POUVAIT
//  LE DÉMENTIR.
//
//  CE QUI A FAIT NAÎTRE CE FICHIER — l'audit ENTSCHEIDUNGEN-OHNE-RUECKWEG
//  du 04.09.2026, §3, la ligne verbatim :
//
//    « **Fehlschlag "nicht angekommen"** — **posable par un automate seul**
//      | material/repository.js:482, verrou :486 ; MaterialVerfolgung.jsx:94
//      signe « System (automatisch) » | Ausgabe `fehlgeschlagen` | AUCUN
//      [écran de retour] | tout porteur de l'écran + l'automate |
//      **IRRÉVERSIBLE** | `fehlschlagAufheben(id, grund, wer)` »
//
//  CE QUE ÇA VEUT DIRE SUR LE TERRAIN. La veille des 14 jours
//  (`MaterialVerfolgung.jsx:94`) écrit toute seule, sur la remise faite à un
//  homme, qu'elle a ÉCHOUÉ — et rebooke le matériel au Lager. Un homme qui
//  a bien reçu sa perceuse et n'a simplement pas répondu à l'écran restait
//  marqué « nicht angekommen », et le stock disait qu'elle était rentrée.
//  Deux mensonges d'un coup : sur l'homme, et sur le Lager.
//
//  CE QUE MESURE CE BANC — les portes réelles jouées sur le magasin en
//  mémoire (MEM/DEMO), et l'écriture d'origine relue après le retour.
//  ATTENDUS dérivés de la doctrine du module elle-même (repository.js
//  l.479-481 : « l'écriture d'origine RESTE, marquée fehlgeschlagen avec
//  qui/quand/pourquoi ») et de la règle du 04.09.2026 : motif Pflicht,
//  Verlauf avant/après, cloche à l'équipe du Lager.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { materialRepository } from "../repository.js";
import { _resetDemo } from "../../notifications/repository.js";

const AKTEUR = "P-R6-MATERIAL";
const AUTOMAT = "System (automatisch)";
// BUGS-947 · S176-7 — LA PORTE DE RETOUR DEMANDE MAINTENANT LE DROIT, comme
// son frere jumeau `stornoAufheben` le fait depuis le 04.09. Le banc le lui
// donne : il mesure le MEME geste, il le nomme simplement avec sa main.
// `material` est le profil du Lager (roles.js#MATERIAL_SCHREIBT).
const ROLLE = { rolle: "material" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: AKTEUR, rolle: "Material" });
});

async function ausgabeAnEinenMann() {
  const art = await materialRepository.inventarSpeichern(
    { rolle: "material", name: "Bohrhammer TE-30", kategorie: "Werkzeug", einheit: "Stück", bestand: 10 });
  const bew = await materialRepository.bewegungBuchen(
    { artikelId: art.id, typ: "ausgabe", menge: 2, baustelle: "T12-C",
      uebergabeArt: "depot", wer: "Lager", empfaenger: "Marek" });
  return { artId: art.id, bewId: (bew && (bew.id || (bew.bewegung && bew.bewegung.id))) };
}

const stand = async (artId, bewId) => {
  const u = await materialRepository.uebersicht();
  return {
    ausgabe: u.bewegungen.find((b) => b.id === bewId),
    gegenbuchung: u.bewegungen.find((b) => b.quelle === "fehlschlag" && b.fehlschlagVon === bewId),
    alle: u.bewegungen.filter((b) => b.artikelId === artId),
    audit: u.audit || [],
  };
};

describe("R6 · le Fehlschlag posé par l'automate se lève par un homme", () => {
  it("l'automate pose, la porte de retour exige son MOTIF", async () => {
    const { artId, bewId } = await ausgabeAnEinenMann();
    await materialRepository.fehlschlagVerbuchen(bewId, AUTOMAT,
      "Übergabe seit 14 Tagen nicht bestätigt — automatisch zurück ins Lager");
    const vor = await stand(artId, bewId);
    expect(vor.ausgabe.fehlgeschlagen, "l'automate a bien marqué la ligne").toBe(true);
    expect(vor.gegenbuchung, "…et rebooké le matériel").toBeTruthy();
    await expect(materialRepository.fehlschlagAufheben(bewId, AKTEUR, "  ", ROLLE))
      .rejects.toThrow(/Grund/i);
  });

  it("avec MOTIF : la marque tombe, la contre-écriture s'en va, l'origine RESTE", async () => {
    const { artId, bewId } = await ausgabeAnEinenMann();
    await materialRepository.fehlschlagVerbuchen(bewId, AUTOMAT,
      "Übergabe seit 14 Tagen nicht bestätigt — automatisch zurück ins Lager");
    await materialRepository.fehlschlagAufheben(bewId, AKTEUR,
      "Marek hat den Hammer bekommen — er hat nur nie am Bildschirm geantwortet", ROLLE);
    const nach = await stand(artId, bewId);
    expect(nach.ausgabe, "l'écriture d'origine est toujours là").toBeTruthy();
    expect(nach.ausgabe.fehlgeschlagen, "elle n'accuse plus personne").toBeFalsy();
    expect(nach.ausgabe.fehlschlagAufgehobenGrund).toMatch(/nie am Bildschirm/);
    expect(nach.gegenbuchung, "le matériel n'est plus prétendu rentré").toBeFalsy();
    expect(nach.alle.filter((b) => b.typ === "rueckgabe"),
      "aucun retour fantôme ne reste au Lager").toHaveLength(0);
  });

  it("LE VERLAUF garde les DEUX pas — l'accusation et son démenti", async () => {
    const { bewId } = await ausgabeAnEinenMann();
    await materialRepository.fehlschlagVerbuchen(bewId, AUTOMAT, "14 Tage ohne Antwort");
    await materialRepository.fehlschlagAufheben(bewId, AKTEUR, "Irrtum des Automaten", ROLLE);
    const v = await verlaufListe("material");
    const hin = v.find((x) => x.aktion === "ausgabe_fehlgeschlagen");
    const zurueck = v.find((x) => x.aktion === "ausgabe_fehlschlag_aufgehoben");
    expect(hin, "le pas de l'automate reste").toBeTruthy();
    expect(zurueck, "le pas de l'homme est écrit").toBeTruthy();
    expect(zurueck.vorher, "l'avant nomme QUI avait accusé").toMatch(/System \(automatisch\)/);
    expect(zurueck.nachher).toBe("unterwegs");
    expect(zurueck.grund).toMatch(/Irrtum/);
    expect(zurueck.akteur, "et qui a démenti").toBe(AKTEUR);
  });

  it("le JOURNAL du module garde lui aussi les deux lignes", async () => {
    const { artId, bewId } = await ausgabeAnEinenMann();
    await materialRepository.fehlschlagVerbuchen(bewId, AUTOMAT, "14 Tage ohne Antwort");
    await materialRepository.fehlschlagAufheben(bewId, AKTEUR, "Irrtum des Automaten", ROLLE);
    const { audit } = await stand(artId, bewId);
    expect(audit.some((a) => a.aktion === "ausgabe_fehlgeschlagen")).toBe(true);
    const auf = audit.find((a) => a.aktion === "ausgabe_fehlschlag_aufgehoben");
    expect(auf, "le journal du module nomme le retour").toBeTruthy();
    expect(auf.vorher.fehlgeschlagenVon).toBe(AUTOMAT);
    expect(auf.nachher.status).toBe("unterwegs");
  });

  it("les non-gestes et les impasses : idempotence, et refus quand la contre-écriture a disparu", async () => {
    const { bewId } = await ausgabeAnEinenMann();
    // ① rien à lever sur une Ausgabe qui n'a pas échoué — pas de trace
    const avant = (await verlaufListe("material")).length;
    await materialRepository.fehlschlagAufheben(bewId, AKTEUR, "sans objet", ROLLE);
    expect((await verlaufListe("material")).length, "un non-geste ne se journalise pas")
      .toBe(avant);
    // ② deux levées de suite : la seconde ne fabrique rien
    await materialRepository.fehlschlagVerbuchen(bewId, AUTOMAT, "14 Tage ohne Antwort");
    await materialRepository.fehlschlagAufheben(bewId, AKTEUR, "Irrtum", ROLLE);
    const n1 = (await verlaufListe("material")).length;
    await materialRepository.fehlschlagAufheben(bewId, AKTEUR, "nochmal", ROLLE);
    expect((await verlaufListe("material")).length).toBe(n1);
  });
});
