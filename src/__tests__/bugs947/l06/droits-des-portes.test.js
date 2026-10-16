// BUGS-947 · L06 — LE DROIT SUR LES TROIS PORTES QUI L'ATTENDAIENT.
//
// S176-8  ausgabeStornieren     : poser un storno ramene de la marchandise
// S177-1  rueckgabeEntscheiden  : freigeber ECRIT du stock ET DECHARGE un homme
// S177-2  rueckgabeNeuEntscheiden : reviser ajoute ou retire ce mouvement
//
// POURQUOI CE FICHIER EXISTE SEPAREMENT. Ces trois gardes etaient ecrites
// dans RAPPORT-L06.md comme « a router » : la ligne refusait les appels sans
// role que portaient des bancs hors du perimetre du lot. La coordination a
// etendu le perimetre a ces fichiers, les appels ont recu leur role, et les
// gardes sont entrees. Ce banc est leur preuve — et la preuve qu'elles
// REFUSENT vraiment, pas qu'elles sont une ligne morte.
//
// LA LECON QUI A DICTE LA FORME. Deux fois dans ce lot, une « garde » posee
// de bonne foi ne pouvait jamais jouer (S177-2 et S177-4 cherchaient un
// `imLager` negatif, qu'`artikelStand` plancher a zero). Une garde ne se
// prouve donc pas en montrant qu'elle passe : elle se prouve en montrant
// qu'elle REFUSE, et qu'apres le refus l'etat n'a PAS bouge. Chaque cas
// ci-dessous compte les pieces des deux cotes du refus.
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { readFileSync } from "node:fs";
import { MEM, setDemo, setGlobalDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { materialRepository } from "../../../modules/material/repository.js";
import { artikelStand } from "../../../modules/material/logic.js";
import { MATERIAL_SCHREIBT, istProfil } from "../../../lib/roles.js";
import { _resetDemo } from "../../../modules/notifications/repository.js";

const LAGER = "P-L06-DROIT-LAGER";
const BAU = "Bf Harburg";
const MA = { id: "ma-p-l06-droit", name: "Pekka Virtanen" };
// `lohn` est un VRAI profil de la maison qui n'a pas le droit d'ecrire du
// materiel : c'est lui qui doit se faire refuser. Le banc le verifie plutot
// que de le supposer — si la matrice changeait, c'est ici qu'on l'apprendrait.
//
// POURQUOI PAS « mitarbeiter », qui serait venu plus naturellement : ce n'est
// pas un profil du tout (`istProfil` le dit faux). Il se fait bien refuser,
// mais pour la mauvaise raison, et surtout une SURCHARGE qui le nommerait
// serait jugee inexploitable et retomberait sur la liste standard
// (roles.js#schreibRollen). Mesurer la surcharge demande donc un vrai profil.
const SANS_DROIT = { rolle: "lohn" };
const PAS_UN_PROFIL = { rolle: "mitarbeiter" };
const DEPOT = { rolle: "material" };
const GF = { rolle: "chefin" };

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true); setGlobalDemo(false);
  _resetDemo();
  setVerlaufAkteur({ name: LAGER, rolle: "Material" });
});
afterEach(() => { vi.restoreAllMocks(); });

const artikel = (bestand = 20) => materialRepository.inventarSpeichern(
  { rolle: "material", name: "Leitkegel L06-droit", kategorie: "absperrung", einheit: "Stück", bestand, preis: 14 });

const stand = async (artId) => {
  const u = await materialRepository.uebersicht();
  return artikelStand(u.inventar.find((a) => a.id === artId), u.bewegungen, { verbrauch: u.verbrauch });
};

/** Une Ausgabe de `menge` vers la Baustelle, au compte de MA. */
async function ausgabe(menge = 4) {
  const a = await artikel(20);
  const b = await materialRepository.bewegungBuchen({
    artikelId: a.id, typ: "ausgabe", baustelle: BAU, menge,
    wer: LAGER, empfaenger: MA.name, empfaengerId: MA.id });
  return { artId: a.id, bewId: b.id };
}

/** Une Rückgabe de `menge`, deposee et laissee en Prüfung. */
async function rueckgabeInPruefung(menge = 4) {
  const { artId } = await ausgabe(menge);
  const r = await materialRepository.rueckgabeEinreichen({
    artikelId: artId, baustelle: BAU, menge, maId: MA.id, maName: MA.name, fotoId: "f-droit" });
  return { artId, rId: r.id };
}

describe("L06 · la matrice des roles, telle que les gardes la lisent", () => {
  it("MATERIAL_SCHREIBT contient le depot et la GF, et pas la paie", () => {
    expect(MATERIAL_SCHREIBT).toContain("material");
    // n°304 / Wortlaut 161 : la Geschäftsführung a « voller Zugriff (wie
    // Master) » sur Material — c'est pour cela que le banc n304 passe
    // `chefin` et non `material` a son Storno.
    expect(MATERIAL_SCHREIBT).toContain("chefin");
    // `lohn` EST un profil, et il n'ecrit pas de materiel : les deux moities
    // de l'hypothese du banc, posees cote a cote.
    expect(istProfil("lohn")).toBe(true);
    expect(MATERIAL_SCHREIBT).not.toContain("lohn");
    // tandis que celui-ci n'est pas un profil de la maison
    expect(istProfil("mitarbeiter")).toBe(false);
  });
});

describe("S176-8 · ausgabeStornieren exige le droit d'ecrire du materiel", () => {
  it("LE COMPTE DES PIECES : un profil sans droit est refuse, et RIEN n'a bouge", async () => {
    const { artId, bewId } = await ausgabe(4);
    const avant = await stand(artId);
    expect([avant.imLager, avant.jeBaustelle[BAU]], "4 sorties sur 20").toEqual([16, 4]);

    await expect(materialRepository.ausgabeStornieren(bewId, LAGER, "Falsch gebucht", SANS_DROIT))
      .rejects.toThrow(/Materialverwaltung/);

    const apres = await stand(artId);
    expect([apres.imLager, apres.jeBaustelle[BAU]],
      "le refus n'a ni rendu la menge ni decharge le chantier").toEqual([16, 4]);
    const u = await materialRepository.uebersicht();
    expect(u.bewegungen.find((b) => b.id === bewId).storniert,
      "la Buchung n'est pas marquee stornee par un refus").toBeFalsy();
    expect(u.bewegungen.filter((b) => b.artikelId === artId).length,
      "aucune contre-ecriture fabriquee").toBe(1);
  });

  it("…sans role du tout, et avec un role qui n'est pas un profil : refuses tous deux", async () => {
    const { bewId } = await ausgabe(4);
    await expect(materialRepository.ausgabeStornieren(bewId, LAGER, "Falsch gebucht"))
      .rejects.toThrow(/Materialverwaltung/);
    await expect(materialRepository.ausgabeStornieren(bewId, LAGER, "Falsch gebucht", PAS_UN_PROFIL))
      .rejects.toThrow(/Materialverwaltung/);
  });

  it("le depot passe, et la menge rentre vraiment", async () => {
    const { artId, bewId } = await ausgabe(4);
    await materialRepository.ausgabeStornieren(bewId, LAGER, "Falsch gebucht", DEPOT);
    const s = await stand(artId);
    expect([s.imLager, s.jeBaustelle[BAU] || 0], "les 4 sont rentres").toEqual([20, 0]);
  });

  it("la Geschaeftsfuehrung passe aussi — le pouvoir que n°304 lui a rendu est VRAI a la porte", async () => {
    const { artId, bewId } = await ausgabe(4);
    await materialRepository.ausgabeStornieren(bewId, LAGER, "P-N304-bis", GF);
    const s = await stand(artId);
    expect(s.imLager, "la GF storne, et le stock revient").toBe(20);
  });

  it("le DROIT se verifie AVANT le motif : un refus dit la cause la plus haute", async () => {
    const { bewId } = await ausgabe(4);
    // Sans droit ET sans motif : c'est le droit qui parle. Autrement un
    // profil non autorise apprendrait d'abord qu'il lui manque un motif —
    // on lui ferait ecrire un motif pour un geste qu'il ne peut pas faire.
    await expect(materialRepository.ausgabeStornieren(bewId, LAGER, "  ", SANS_DROIT))
      .rejects.toThrow(/Materialverwaltung/);
    expect(MATERIAL_SCHREIBT).not.toContain(SANS_DROIT.rolle);
    await expect(materialRepository.ausgabeStornieren(bewId, LAGER, "  ", DEPOT))
      .rejects.toThrow(/Grund/);
  });
});

describe("S177-1 · rueckgabeEntscheiden exige le droit", () => {
  it("LE COMPTE DES PIECES : refusee sans droit, la Rueckgabe reste en Pruefung et rien ne rentre", async () => {
    const { artId, rId } = await rueckgabeInPruefung(4);
    const avant = await stand(artId);
    expect([avant.imLager, avant.jeBaustelle[BAU]]).toEqual([16, 4]);

    await expect(materialRepository.rueckgabeEntscheiden(
      { ...SANS_DROIT, id: rId, status: "akzeptiert", wer: LAGER }))
      .rejects.toThrow(/Materialverwaltung/);

    const apres = await stand(artId);
    expect([apres.imLager, apres.jeBaustelle[BAU]],
      "rien n'est rentre au Lager, l'homme reste debiteur de ses 4").toEqual([16, 4]);
    const u = await materialRepository.uebersicht();
    const r = u.rueckgaben.find((x) => x.id === rId);
    expect(r.status, "la demande n'a pas ete tranchee").toBe("pruefung");
    expect(r.pruefer, "et personne n'est nomme comme l'ayant jugee").toBeFalsy();
  });

  it("un REFUS sans droit ne decharge pas davantage : il ne se passe rien", async () => {
    const { rId } = await rueckgabeInPruefung(4);
    await expect(materialRepository.rueckgabeEntscheiden(
      { ...SANS_DROIT, id: rId, status: "abgelehnt", wer: LAGER, notiz: "x" }))
      .rejects.toThrow(/Materialverwaltung/);
    const u = await materialRepository.uebersicht();
    expect(u.rueckgaben.find((x) => x.id === rId).status).toBe("pruefung");
  });

  it("le depot passe, et les 4 rentrent", async () => {
    const { artId, rId } = await rueckgabeInPruefung(4);
    await materialRepository.rueckgabeEntscheiden(
      { ...DEPOT, id: rId, status: "akzeptiert", wer: LAGER });
    const s = await stand(artId);
    expect([s.imLager, s.jeBaustelle[BAU] || 0], "les 4 sont rentres").toEqual([20, 0]);
  });

  it("une surcharge de Stammdaten ouvre la porte a un profil que la matrice standard refuse", async () => {
    // VT10F-G1-003/004 : `schreibRechte` est la surcharge que l'ecran tend
    // aux portes. Elle doit porter ici aussi, sinon la maison ne pourrait
    // pas confier le depot a un profil de son choix.
    const { artId, rId } = await rueckgabeInPruefung(4);
    await materialRepository.rueckgabeEntscheiden({
      id: rId, status: "akzeptiert", wer: LAGER,
      rolle: "lohn", schreibRechte: { material: ["lohn"] } });
    const s = await stand(artId);
    expect(s.imLager, "la surcharge a ete lue par la garde").toBe(20);
  });
});

describe("S177-2 · rueckgabeNeuEntscheiden exige le droit", () => {
  it("LE COMPTE DES PIECES : reviser sans droit est refuse, la premiere decision tient", async () => {
    const { artId, rId } = await rueckgabeInPruefung(4);
    await materialRepository.rueckgabeEntscheiden(
      { ...DEPOT, id: rId, status: "abgelehnt", wer: LAGER, notiz: "Foto unscharf" });
    const avant = await stand(artId);
    expect([avant.imLager, avant.jeBaustelle[BAU]],
      "un refus ne decharge personne : les 4 restent dehors").toEqual([16, 4]);

    await expect(materialRepository.rueckgabeNeuEntscheiden(
      { ...SANS_DROIT, id: rId, status: "akzeptiert", wer: LAGER, grund: "doch" }))
      .rejects.toThrow(/Materialverwaltung/);

    const apres = await stand(artId);
    expect([apres.imLager, apres.jeBaustelle[BAU]], "rien n'a bouge").toEqual([16, 4]);
    const u = await materialRepository.uebersicht();
    expect(u.rueckgaben.find((x) => x.id === rId).status,
      "la decision d'origine n'a pas ete dementie").toBe("abgelehnt");
  });

  it("le depot passe, et la revision rentre la marchandise", async () => {
    const { artId, rId } = await rueckgabeInPruefung(4);
    await materialRepository.rueckgabeEntscheiden(
      { ...DEPOT, id: rId, status: "abgelehnt", wer: LAGER, notiz: "Foto unscharf" });
    await materialRepository.rueckgabeNeuEntscheiden(
      { ...DEPOT, id: rId, status: "akzeptiert", wer: LAGER, grund: "Foto war doch lesbar" });
    const s = await stand(artId);
    expect([s.imLager, s.jeBaustelle[BAU] || 0], "les 4 rentrent a la revision").toEqual([20, 0]);
  });

  it("le DROIT se verifie AVANT le motif Pflicht, comme a la porte voisine", async () => {
    const { rId } = await rueckgabeInPruefung(4);
    await materialRepository.rueckgabeEntscheiden(
      { ...DEPOT, id: rId, status: "abgelehnt", wer: LAGER, notiz: "Foto unscharf" });
    await expect(materialRepository.rueckgabeNeuEntscheiden(
      { ...SANS_DROIT, id: rId, status: "akzeptiert", wer: LAGER, grund: "  " }))
      .rejects.toThrow(/Materialverwaltung/);
    await expect(materialRepository.rueckgabeNeuEntscheiden(
      { ...DEPOT, id: rId, status: "akzeptiert", wer: LAGER, grund: "  " }))
      .rejects.toThrow(/Grund/);
  });
});

describe("L06 · le role traverse les relais, et ne tombe pas en route", () => {
  // LE PIEGE N°1 DE CE LOT, mesure ici pour qu'il ne renaisse pas : la facade
  // `kv.` en bas de repository.js laissait tomber le 4e argument
  // d'`ausgabeStornieren`, si bien que `materialRechtFehler(undefined)`
  // refusait TOUT LE MONDE, Materialverwaltung comprise. Une garde juste,
  // rendue fausse par un relais distrait. Les trois portes passent par cette
  // facade — `materialRepository` EST la facade — donc les cas ci-dessus la
  // traversent deja. Ce cas-la nomme le defaut, pour que le banc parle si
  // quelqu'un rouvre ce chemin.
  it("la facade passe le 4e argument d'ausgabeStornieren (sinon le depot serait refuse)", async () => {
    const { artId, bewId } = await ausgabe(4);
    await expect(materialRepository.ausgabeStornieren(bewId, LAGER, "Falsch gebucht", DEPOT))
      .resolves.toBeTruthy();
    expect((await stand(artId)).imLager).toBe(20);
  });

  it("la facade passe l'objet entier aux deux portes de la Rueckgabe", async () => {
    const { rId } = await rueckgabeInPruefung(4);
    // Si la facade reconstruisait l'objet champ par champ, `rolle` y
    // disparaitrait et le depot se verrait refuser son propre geste.
    await expect(materialRepository.rueckgabeEntscheiden(
      { ...DEPOT, id: rId, status: "akzeptiert", wer: LAGER })).resolves.toBeTruthy();
  });
});

// ============================================================
//  S178-2 · inventarSpeichern — LA PORTE LA PLUS LARGE DU MODULE
//
//  Elle cree et reecrit l'article entier, `bestand` et `preis` compris, donc
//  de l'argent, et elle ne demandait AUCUN droit. Ses deux voisines sur la
//  meme fiche (`verbrauchsartSetzen`, `bewegungMengeKorrigieren`) l'exigeaient
//  toutes deux. Seul l'ecran limitait qui pouvait ouvrir le formulaire — et un
//  ecran n'est pas une porte.
//
//  CE QUE CE BLOC FIXE EN PLUS : par OU le role arrive. Il arrive dans l'objet
//  de l'article, parce que les deux relais de cette porte transmettent l'objet
//  sans le reconstruire, tandis qu'un deuxieme argument dependrait de deux
//  relais qui le forwardent pour toujours. Ce lot a vu ce piege deux fois.
// ============================================================
describe("S178-2 · inventarSpeichern lit le droit DANS l'objet de l'article", () => {
  const ART = { name: "P-L06-Droit-Artikel", kategorie: "absperrung", einheit: "Stück", bestand: 7, preis: 9 };

  it("LE COMPTE DES ARTICLES : un profil sans droit est refuse, et rien n'est cree", async () => {
    const avant = (await materialRepository.uebersicht()).inventar.length;
    await expect(materialRepository.inventarSpeichern({ ...ART, ...SANS_DROIT }))
      .rejects.toThrow(/Materialverwaltung/);
    const apres = (await materialRepository.uebersicht()).inventar;
    expect(apres.length, "le catalogue n'a pas grandi").toBe(avant);
    expect(apres.some((a) => a.name === ART.name), "et l'article n'existe pas").toBe(false);
  });

  it("…et il ne peut pas davantage REECRIRE le bestand d'un article existant", async () => {
    const a = await materialRepository.inventarSpeichern({ ...ART, ...DEPOT });
    await expect(materialRepository.inventarSpeichern(
      { ...ART, id: a.id, bestand: 999, ...SANS_DROIT })).rejects.toThrow(/Materialverwaltung/);
    const u = await materialRepository.uebersicht();
    expect(u.inventar.find((x) => x.id === a.id).bestand, "le bestand d'origine tient").toBe(7);
  });

  it("LA FORME DE PRODUCTION : `rolle: drole || \"\"` entre dans la garde et s'y fait refuser", async () => {
    // L'ecran envoie `drole || ""`. La chaine vide n'est PAS `null` : elle
    // franchit donc le `rolle != null` et `darfSchreiben` la refuse. C'est ce
    // qui ferme le chemin reel sans attendre que `rolle` devienne Pflicht.
    await expect(materialRepository.inventarSpeichern({ ...ART, rolle: "", schreibRechte: null }))
      .rejects.toThrow(/Materialverwaltung/);
  });

  it("le depot passe, et les deux champs de droit NE SONT PAS ecrits dans l'article", async () => {
    const a = await materialRepository.inventarSpeichern(
      { ...ART, rolle: "material", schreibRechte: { material: ["material"] } });
    expect(a.name).toBe(ART.name);
    // `felder` est une LISTE BLANCHE et il n'y a aucun `...artikel` : les deux
    // champs servent a la garde et ne deviennent pas des colonnes du magasin.
    expect(a.rolle, "le role n'est pas devenu une donnee de l'article").toBeUndefined();
    expect(a.schreibRechte).toBeUndefined();
    const u = await materialRepository.uebersicht();
    const range = u.inventar.find((x) => x.id === a.id);
    expect(range.rolle).toBeUndefined();
    expect(range.schreibRechte).toBeUndefined();
  });

  it("le deuxieme argument reste lu, en repli — un role mis la ne passe pas inapercu", async () => {
    // Pas par gout du double chemin : l'ignorer serait pire. Un appelant qui
    // mettrait son role en 2e argument se croirait garde et passerait sans
    // l'etre. Ici il est refuse, donc il l'apprend.
    await expect(materialRepository.inventarSpeichern({ ...ART }, SANS_DROIT))
      .rejects.toThrow(/Materialverwaltung/);
    await expect(materialRepository.inventarSpeichern({ ...ART }, DEPOT)).resolves.toBeTruthy();
  });

  it("LE ROLE EST Pflicht : sans role du tout, la porte REFUSE", async () => {
    // Cette mesure disait l'inverse il y a une heure, et c'etait honnete :
    // les 25 derniers appels sans role vivaient dans 11 fichiers hors du
    // perimetre de ce lot. La coordination les a joints, ils portent leur
    // role, et la mesure s'est retournee — ce qui est tout ce qu'on
    // demandait a l'endroit ou elle etait posee.
    await expect(materialRepository.inventarSpeichern({ ...ART }))
      .rejects.toThrow(/Materialverwaltung/);
    const u = await materialRepository.uebersicht();
    expect(u.inventar.some((a) => a.name === ART.name),
      "et rien n'a ete ecrit au passage").toBe(false);
  });
});

// ============================================================
//  LES DEUX RELAIS DE `inventarSpeichern`, MESURES SUR LA SOURCE.
//
//  C'est le pendant du choix explique plus haut : le role arrive dans
//  l'objet PARCE QUE ces deux relais transmettent l'objet sans le
//  reconstruire. Si quelqu'un les reecrit un jour champ par champ, le role
//  disparaitra en route et la garde s'eteindra sans un bruit — exactement ce
//  qui est arrive au 4e argument d'`ausgabeStornieren` dans ce meme module.
//  Ces deux mesures sont la pour que ce jour-la, ce banc parle.
// ============================================================
describe("L06 · les relais d'inventarSpeichern transmettent l'objet, sans le reconstruire", () => {
  const lire = (p) => readFileSync(new URL(p, import.meta.url), "utf8");

  it("le hook passe l'objet tel quel (c'est le chemin de l'ecran de production)", () => {
    const src = lire("../../../modules/material/hooks.js");
    expect(src).toMatch(/inventarSpeichern:\s*aktion\(\(a\)\s*=>\s*materialRepository\.inventarSpeichern\(a\)\)/);
  });

  it("la facade `kv.` passe l'objet ET le deuxieme argument", () => {
    const src = lire("../../../modules/material/repository.js");
    // Le 2e argument est forwarde depuis la correction de ce lot : la facade
    // le laissait tomber, et c'est ce qui avait fait refuser tout le monde.
    expect(src).toMatch(/async inventarSpeichern\(a, opt\) \{ return kv\.inventarSpeichern\(a, opt\); \}/);
    expect(src).toMatch(/async ausgabeStornieren\(id, wer, grund, opt\) \{ return kv\.ausgabeStornieren\(id, wer, grund, opt\); \}/);
  });

  it("la porte lit le role dans l'objet, et garde le 2e argument en repli", () => {
    const src = lire("../../../modules/material/repository.js");
    expect(src).toMatch(/async inventarSpeichern\(artikel, opt = \{\}\)/);
    expect(src).toMatch(/_a\.rolle !== undefined \? _a\.rolle : _o\.rolle/);
  });
});
