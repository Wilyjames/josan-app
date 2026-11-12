// ============================================================
//  05.09.2026 · S43 — « LE MATÉRIEL PERDU RESTAIT BEI MIR ».
//
//  CE QUE LE CORRECTEUR DE S43 AVAIT LAISSÉ EN `offen`, mot pour mot
//  (docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/43.fix.json) :
//
//    « LE MATERIEL PERDU RESTE "BEI MIR" CHEZ L'HOMME. `meinMaterial` ne
//      solde une position que sur `typ==='ausgabe'` au nom de l'Empfaenger
//      ou `typ==='rueckgabe'` au nom du `wer`. `verlustBuchen` ecrit
//      `empfaenger: null` et `wer` = le gestionnaire (Nadja Ritter), jamais
//      le porteur : les 2 Rotlichter restent comptees chez P-MA-KOWALSKI
//      apres le Schaden ET le Verlust, alors que le stock, lui, l'a soldee.
//      … Chiffres du cas : 2 unites sorties, 2 soldees au stock, 2 encore
//      comptees chez l'homme. »
//
//  et il posait la question de fond à le propriétaire : (a) nommer un porteur,
//  (b) répartir au prorata, (c) laisser la position ouverte.
//
//  LA RÉPONSE EST (a), ET ELLE EST DANS LE MANDAT : « le materiel perdu ne
//  reste plus "bei mir" (porteur nomme) ». La porte prend donc un
//  `empfaenger` FACULTATIF — une perte constatée à l'inventaire ne nomme
//  personne — et, quand il est nommé, elle le VÉRIFIE : un homme qui ne
//  porte rien ici est refusé, une quantité supérieure à sa part aussi. On
//  ne décharge pas un homme d'un matériel qu'un autre détient.
//
//  LE SECOND DÉFAUT, TROUVÉ EN RÉPARANT LE PREMIER : `verteilungRejeu`
//  (l'autorité de répartition, n°295) ne connaissait que deux gestes —
//  « sortir » et « rendre ». Les types `verlust` et `schaden` du 04.09
//  tombaient dans la branche « sortir » : un `empfaenger` posé sur une
//  perte AURAIT AJOUTÉ la marchandise perdue au solde de l'homme qui venait
//  de la perdre. Mesuré ci-dessous en ③ : sans le remède, la somme des
//  soldes vaut 5 pour une position qui en tient 3.
//
//  DÉCISION n°6 DU 05.09, RESPECTÉE À LA LETTRE : nommer le porteur ne
//  déclenche AUCUNE retenue. « Un Verlust se constate, la retenue exige un
//  accord écrit hors app. » Ce banc le vérifie en ⑧ : aucune écriture
//  d'argent, aucune dette.
//
//  Toutes les mesures passent par les PORTES réelles sur le magasin en
//  mémoire ; rien n'est supposé.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { materialRepository } from "../repository.js";
import { artikelStand, meinMaterial, traegerAnteile, positionsTraeger } from "../logic.js";
import { _resetDemo } from "../../notifications/repository.js";

const CHEF = "P-S43-RITTER";
const KOWALSKI = "P-MA-KOWALSKI";
const MUELLER = "P-MA-MUELLER";
const BAUSTELLE = "P-S41-BAHNHOF-NORD";
const RECHT = { rolle: "material" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: CHEF, rolle: "Material" });
});

/** Le sol : 8 Rotlichter, 2 chez Kowalski (servi en premier), 3 chez Müller.
 *  L'attente entre les deux sorties n'est pas un confort : la répartition
 *  ordinaire (`entlasten`, n°295) décharge du DERNIER servi au premier, et
 *  elle lit les horodatages. Deux Ausgaben bookées dans la même milliseconde
 *  ne sont pas ordonnables — ce banc doit mesurer une règle, pas la vitesse
 *  de la machine qui l'exécute. */
const kurzWarten = () => new Promise((r) => { setTimeout(r, 5); });
async function zweiTraeger() {
  const art = await materialRepository.inventarSpeichern(
    { rolle: "material", name: "P-ART-ROTLICHT", kategorie: "absperrung", einheit: "Stück",
      bestand: 8, mindest: 3, preis: 148.5 });
  await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe",
    menge: 2, baustelle: BAUSTELLE, wer: "Lager", empfaenger: KOWALSKI,
    empfaengerId: "p-ma-kowalski", uebergabeArt: "direkt" });
  await kurzWarten();
  await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe",
    menge: 3, baustelle: BAUSTELLE, wer: "Lager", empfaenger: MUELLER,
    empfaengerId: "p-ma-mueller", uebergabeArt: "direkt" });
  return art.id;
}
const lage = async (artId) => {
  const u = await materialRepository.uebersicht();
  const art = u.inventar.find((a) => a.id === artId);
  return { u, art, stand: artikelStand(art, u.bewegungen) };
};

describe("S43 · le porteur que la perte décharge", () => {
  it("① le sol : 5 dehors, 2 chez Kowalski, 3 chez Müller", async () => {
    const artId = await zweiTraeger();
    const { u, stand } = await lage(artId);
    expect(stand.draussen).toBe(5);
    expect(meinMaterial(u.inventar, u.bewegungen, KOWALSKI)[0].menge).toBe(2);
    expect(meinMaterial(u.inventar, u.bewegungen, MUELLER)[0].menge).toBe(3);
  });

  it("② LE ROUGE : un Verlust NOMMÉ décharge CET homme-là, pas un autre", async () => {
    const artId = await zweiTraeger();
    await materialRepository.verlustBuchen({ artikelId: artId, art: "verlust",
      baustelle: BAUSTELLE, menge: 2, grund: "Zwischen zwei Schwellen gefallen",
      wer: CHEF, empfaenger: KOWALSKI, empfaengerId: "p-ma-kowalski", ...RECHT });
    const { u, art, stand } = await lage(artId);
    expect(art.bestand, "le Verlust écrit le trou dans le patrimoine").toBe(6);
    expect(stand.draussen, "5 − 2").toBe(3);
    expect(meinMaterial(u.inventar, u.bewegungen, KOWALSKI),
      "il ne doit plus rien : c'est LE défaut resté en offen").toEqual([]);
    expect(meinMaterial(u.inventar, u.bewegungen, MUELLER)[0].menge,
      "et son voisin garde exactement ses trois pièces").toBe(3);
  });

  it("③ signature d'échec, mesurée : sans le remède, la perte SERVAIT le porteur", async () => {
    const artId = await zweiTraeger();
    await materialRepository.verlustBuchen({ artikelId: artId, art: "verlust",
      baustelle: BAUSTELLE, menge: 2, grund: "Zwischen zwei Schwellen gefallen",
      wer: CHEF, empfaenger: KOWALSKI, ...RECHT });
    const { u, stand } = await lage(artId);
    const { anteile } = traegerAnteile(u.bewegungen,
      { artikelId: artId, baustelle: BAUSTELLE, menge: stand.jeBaustelle[BAUSTELLE] });
    const summe = anteile.reduce((s, t) => s + t.menge, 0);
    expect(summe, "invariant n°295 : la somme des soldes vaut ce qui est dehors")
      .toBe(stand.jeBaustelle[BAUSTELLE]);
    expect(summe, "5 était la mesure d'avant — pour une position qui en tient 3").toBe(3);
    // Et la ligne du magasin dit la même chose que la carte du Mitarbeiter.
    const { traeger, ohneTraeger } = positionsTraeger(u.bewegungen,
      { artikelId: artId, baustelle: BAUSTELLE, menge: stand.jeBaustelle[BAUSTELLE] });
    expect(traeger.map((t) => t.name)).toEqual([MUELLER]);
    expect(traeger[0].menge).toBe(3);
    expect(ohneTraeger, "aucune pièce sans porteur").toBe(0);
  });

  it("④ un SCHADEN nommé décharge aussi — et le patrimoine, lui, ne bouge pas", async () => {
    const artId = await zweiTraeger();
    await materialRepository.verlustBuchen({ artikelId: artId, art: "schaden",
      baustelle: BAUSTELLE, menge: 2, grund: "Glas zerbrochen",
      wer: CHEF, empfaenger: KOWALSKI, ...RECHT });
    const { u, art, stand } = await lage(artId);
    expect(art.bestand, "la pièce cassée est au dépôt — S43, décision du 09.08").toBe(8);
    expect(stand.defekt).toBe(2);
    expect(stand.draussen).toBe(3);
    expect(meinMaterial(u.inventar, u.bewegungen, KOWALSKI)).toEqual([]);
    expect(meinMaterial(u.inventar, u.bewegungen, MUELLER)[0].menge).toBe(3);
  });

  it("⑤ LE PORTEUR EST FACULTATIF : sans nom, la règle ordinaire reprend", async () => {
    const artId = await zweiTraeger();
    // Perte constatée à l'inventaire : personne n'est nommé. La répartition
    // décharge alors du DERNIER servi au premier (`entlasten`, n°295).
    await materialRepository.verlustBuchen({ artikelId: artId, art: "verlust",
      baustelle: BAUSTELLE, menge: 2, grund: "Bei der Inventur nicht auffindbar",
      wer: CHEF, ...RECHT });
    const { u, stand } = await lage(artId);
    expect(stand.draussen).toBe(3);
    expect(meinMaterial(u.inventar, u.bewegungen, MUELLER)[0].menge,
      "le dernier servi, comme pour une Rückgabe anonyme").toBe(1);
    expect(meinMaterial(u.inventar, u.bewegungen, KOWALSKI)[0].menge).toBe(2);
  });

  it("⑥ LA PORTE REJUGE : un nom qui ne porte rien ici est refusé", async () => {
    const artId = await zweiTraeger();
    await expect(materialRepository.verlustBuchen({ artikelId: artId, art: "verlust",
      baustelle: BAUSTELLE, menge: 1, grund: "x", wer: CHEF,
      empfaenger: "P-MA-NIEMAND", ...RECHT })).rejects.toThrow(/nichts von diesem Artikel/);
    const { art } = await lage(artId);
    expect(art.bestand, "un refus n'écrit rien").toBe(8);
  });

  it("⑦ …et une quantité au-dessus de SA part aussi : on ne décharge pas le voisin", async () => {
    const artId = await zweiTraeger();
    await expect(materialRepository.verlustBuchen({ artikelId: artId, art: "verlust",
      baustelle: BAUSTELLE, menge: 3, grund: "x", wer: CHEF,
      empfaenger: KOWALSKI, ...RECHT })).rejects.toThrow(/nur 2/);
    const { u } = await lage(artId);
    expect(meinMaterial(u.inventar, u.bewegungen, MUELLER)[0].menge,
      "Müller n'a pas payé pour Kowalski").toBe(3);
  });

  it("⑧ DÉCISION n°6 : nommer le porteur ne déclenche AUCUNE retenue", async () => {
    const artId = await zweiTraeger();
    await materialRepository.verlustBuchen({ artikelId: artId, art: "verlust",
      baustelle: BAUSTELLE, menge: 2, grund: "Zwischen zwei Schwellen gefallen",
      wer: CHEF, empfaenger: KOWALSKI, ...RECHT });
    // Aucun magasin d'argent n'a été touché par ce geste.
    expect(MEM["state:lohn"], "la paie ne bouge pas").toBeUndefined();
    expect(MEM["state:lohnabzuege"]).toBeUndefined();
    expect(MEM["state:kraftstoff"], "aucune dette n'est ouverte").toBeUndefined();
  });

  it("⑨ n°158 — LA TRACE NOMME celui que la perte décharge", async () => {
    const artId = await zweiTraeger();
    await materialRepository.verlustBuchen({ artikelId: artId, art: "verlust",
      baustelle: BAUSTELLE, menge: 2, grund: "Zwischen zwei Schwellen gefallen",
      wer: CHEF, empfaenger: KOWALSKI, ...RECHT });
    const zeile = (await verlaufListe()).find((e) => e.aktion === "material_verlust");
    expect(zeile, "un acte, une ligne").toBeTruthy();
    expect(zeile.details.empfaenger,
      "sans lui, la ligne disait ce qui manquait au stock sans dire chez qui").toBe(KOWALSKI);
    expect(zeile.vorher).toBe("8");
    expect(zeile.nachher).toBe("6");
    // Et l'audit du module porte le même nom, pour le même fait.
    const u = await materialRepository.uebersicht();
    const a = (u.audit || []).find((x) => x.aktion === "material_verlust");
    expect(a.empfaenger).toBe(KOWALSKI);
  });
});
