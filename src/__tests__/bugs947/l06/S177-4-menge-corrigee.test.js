// BUGS-947 · L06 · S177-4 — LA CONTRE-ECRITURE DONT LA MENGE AVAIT ETE
// CORRIGEE SE FAISAIT DEMENTIR EN SILENCE.
//
// LE FAIT. Une remise « depot » que l'homme REFUSE produit une contre-ecriture
// qui ramene la marchandise au Lager. Quelqu'un corrige ensuite la MENGE de
// cette contre-ecriture — il n'en etait pas rentre quatre, mais trois. Puis
// `annahmeKorrigieren` dement le refus : la contre-ecriture s'en va, et avec
// elle la correction du tiers. Sans un mot. Le stock, lui, etait tenu par le
// plafond du Lager ; c'est la TRACE qui manquait — et un refus muet est la
// moitie du defaut qu'on corrige.
//
// POURQUOI CE BANC ARRIVE APRES LES AUTRES. Ce qui manquait n'etait pas un
// calcul, c'etait une PHRASE, et une phrase visible neuve demande ses cinq
// traductions. J'ai d'abord essaye de la faire passer par la liste de dette du
// banc des six langues — le chemin que ce banc prevoit pour un correcteur qui
// ne possede pas `src/i18n*.js`. Le banc a refuse : cette liste est plafonnee
// a DEUX entrees en dur. J'ai retire la correction plutot que de monter le
// plafond, et la phrase a ete traduite d'abord (commit 329694862 de la
// coordination). Un plafond qui gene est souvent un plafond qui travaille.
import { describe, it, expect, beforeEach } from "vitest";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur, verlaufListe } from "../../../lib/verlauf.js";
import { materialRepository } from "../../../modules/material/repository.js";
import { artikelStand } from "../../../modules/material/logic.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";

const LAGER = "P-L06-S1774";
const BAU = "Bf Dammtor";
const MANN = "Marek Nowak";
const ROLLE = { rolle: "material" };
const PHRASE = "Die Menge der Gegenbuchung wurde bereits korrigiert — diese Annahme lässt sich nicht mehr ändern";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: LAGER, rolle: "Material" });
});

const lage = async (artId) => {
  const u = await materialRepository.uebersicht();
  const art = u.inventar.find((a) => a.id === artId);
  return { u, stand: artikelStand(art, u.bewegungen, { verbrauch: u.verbrauch }),
    bew: u.bewegungen.filter((b) => b.artikelId === artId) };
};

/** Une remise « depot » de 4 que l'homme REFUSE : 4 pieces reviennent. */
async function refusDeQuatre() {
  const art = await materialRepository.inventarSpeichern(
    { ...ROLLE, name: "Leitkegel S177-4", kategorie: "absperrung", einheit: "Stück", bestand: 20, preis: 14 });
  const b = await materialRepository.bewegungBuchen({ artikelId: art.id, typ: "ausgabe",
    menge: 4, baustelle: BAU, wer: LAGER, empfaenger: MANN, empfaengerId: "ma-marek-s1774",
    uebergabeArt: "depot" });
  await materialRepository.uebergabeBestaetigen(b.id, MANN,
    { annahme: "abgelehnt", notiz: "falsches Material geliefert" });
  const l = await lage(art.id);
  const gegen = l.bew.find((x) => x.quelle === "annahme_abgelehnt");
  return { artId: art.id, bId: b.id, gegenId: gegen && gegen.id };
}

describe("S177-4 · une contre-ecriture dont la MENGE a ete corrigee ne se dement plus en silence", () => {
  it("le decor tient : le refus produit bien UNE contre-ecriture, et les 4 sont rentres", async () => {
    const { artId, gegenId } = await refusDeQuatre();
    expect(gegenId, "la contre-ecriture du refus existe").toBeTruthy();
    const l = await lage(artId);
    expect([l.stand.imLager, l.stand.draussen], "20 au Lager, rien dehors").toEqual([20, 0]);
  });

  it("LE COMPTE DES PIECES : la MENGE corrigee, le dementi est REFUSE et rien ne bouge", async () => {
    const { artId, bId, gegenId } = await refusDeQuatre();
    // Un tiers constate qu'il n'en est rentre que trois.
    await materialRepository.bewegungMengeKorrigieren(gegenId, 3, "nur drei im Lager angekommen", LAGER, ROLLE);
    const avant = await lage(artId);
    expect([avant.stand.imLager, avant.stand.draussen],
      "la correction du tiers est en place : 19 au Lager, 1 encore dehors").toEqual([19, 1]);
    const tracesAvant = (await verlaufListe("material")).length;

    await expect(materialRepository.annahmeKorrigieren(bId,
      { annahme: "voll", grund: "Der Mitarbeiter hatte die falsche Karte angetippt" }, LAGER, ROLLE))
      .rejects.toThrow(/bereits korrigiert/);

    const apres = await lage(artId);
    expect([apres.stand.imLager, apres.stand.draussen],
      "le refus n'a rien deplace").toEqual([19, 1]);
    expect(apres.bew.filter((b) => b.quelle === "annahme_abgelehnt"),
      "la contre-ecriture corrigee est toujours la").toHaveLength(1);
    expect(apres.bew.find((b) => b.id === gegenId).menge,
      "et elle porte toujours les 3 du tiers, pas les 4 d'origine").toBe(3);
    expect((await verlaufListe("material")).length,
      "un refus ne journalise pas une correction qui n'a pas eu lieu").toBe(tracesAvant);
  });

  it("le refus NOMME la cause, au mot pres", async () => {
    const { bId, gegenId } = await refusDeQuatre();
    await materialRepository.bewegungMengeKorrigieren(gegenId, 3, "nur drei angekommen", LAGER, ROLLE);
    await expect(materialRepository.annahmeKorrigieren(bId,
      { annahme: "voll", grund: "Irrtum" }, LAGER, ROLLE)).rejects.toThrow(PHRASE);
  });

  it("et la phrase vit dans les CINQ langues — sinon l'homme lirait de l'allemand", async () => {
    // Le banc des six langues le verifie deja pour tout le module. Ici on le
    // dit pour CETTE phrase, parce que c'est elle qui a impose l'ordre des
    // deux gestes : les traductions d'abord, la ligne ensuite.
    const dicts = await import("../../../i18n.auto.js");
    for (const langue of ["fr", "en", "tr", "pl", "ro"]) {
      const t = dicts.default[langue] && dicts.default[langue][PHRASE];
      expect(t, `la phrase manque en ${langue}`).toBeTruthy();
      expect(t, `en ${langue}, la phrase est restee allemande`).not.toBe(PHRASE);
    }
  });

  it("SANS correction de menge, le dementi passe encore — on n'a pas ferme la porte voisine", async () => {
    // La garde doit mordre sur le cas nomme, et sur lui seul. Une contre-
    // ecriture intacte se dement comme avant : les 4 repartent chez l'homme.
    const { artId, bId } = await refusDeQuatre();
    const neu = await materialRepository.annahmeKorrigieren(bId,
      { annahme: "voll", grund: "Der Mitarbeiter hatte die falsche Karte angetippt" }, LAGER, ROLLE);
    expect(neu.annahme).toBe("voll");
    expect(neu.ersteAnnahme, "la premiere reponse reste lisible").toBe("abgelehnt");
    const l = await lage(artId);
    expect([l.stand.imLager, l.stand.draussen], "les 4 sont chez l'homme").toEqual([16, 4]);
    expect(l.bew.filter((b) => b.quelle === "annahme_abgelehnt"),
      "la contre-ecriture intacte, elle, n'a plus lieu d'etre").toHaveLength(0);
  });
});
