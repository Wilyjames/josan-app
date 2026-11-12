// ============================================================
//  CLAUSE 345 · LE SEMIS DE DÉMONSTRATION DU SCHICHT-DETAIL.
//
//  Ordre de le propriétaire : « Il faut egalement update les données demo que ca soit
//  adaptée a tt les nouveaux updates du systeme.. » (345) et « Tout les ecrans
//  doivent etre bien expliquées par les données demo » (346).
//
//  CE QUE CE BANC GARDE, ET DANS CET ORDRE.
//   ① LA DÉMONSTRATION PORTE VRAIMENT LES DOUZE POINTS. Pas « le semis dit
//     qu'elle les porte » : le banc les relit un par un, PAR LE CHEMIN DE
//     L'ÉCRAN et APRÈS l'aller-retour `packWeek`/`unpackWeek` que `App.jsx`
//     fait avant d'afficher. Un champ qui ne survit pas à l'emballage n'existe
//     pas pour l'écran, même s'il est écrit dans la source.
//   ② REJOUÉ, LE SEMIS NE DOUBLE RIEN. Il n'écrit aucune clé, donc rien ne
//     peut doubler ; le banc l'exige quand même, parce que c'est la règle de
//     tous les semis de la maison et qu'elle doit tenir si le fichier change.
//   ③ UN MONDE VIDE EST DIT VIDE. Sur une semaine qui ne porte rien, le semis
//     NOMME ce qui manque au lieu de rendre une phrase rassurante. C'est le
//     seul cas où ce fichier a une valeur : le jour où quelqu'un fera tomber
//     la Betra de `demoData.js`, la démonstration le dira d'elle-même.
//
//  AUCUNE DONNÉE PERSONNELLE : les chantiers et les personnes sont ceux,
//  inventés, de `demoData()`.
// ============================================================
import { describe, it, expect } from "vitest";
import { demoData } from "../demoData.js";
import { lageVon } from "../demoWeltOktober.js";
import { seede, ERWARTET } from "../demo/schichtDetail.demodata.js";
import { packWeek, unpackWeek } from "../woche.js";
import { materialAusPlan, nachweisMaterial } from "../nachweis.js";
import { materialStatusAmTag, istAmTag } from "../lnwMaterial.js";
import { isoDay, dayDate } from "../dates.js";

/** La démo telle que l'écran la reçoit : passée par l'emballage. */
function weltWieAmSchirm() {
  const d = demoData();
  return { ...d, weeks: d.weeks.map((w) => unpackWeek(packWeek(w))) };
}

const kastenMit = (woche, titel) => (woche.blocks || [])
  .find((b) => (b.titles || []).some((t) => t === titel));

describe("Clause 345 · ① la démonstration porte les douze points", () => {
  const d = weltWieAmSchirm();
  const w1 = d.weeks[1];
  const jour = (t) => isoDay(dayDate(w1.monday, t));

  it("le volet documentaire du jour est rempli : Betra, SiPla, Art der Arbeit", () => {
    const kl = kastenMit(w1, "Kaiserslautern Hbf");
    expect(kl, "le chantier de la démonstration est là").toBeTruthy();
    expect(kl.days[0].z.betra).toMatch(/Betra/);
    expect(kl.days[0].z.sipla).toMatch(/SiPla/);
    expect(kl.days[0].z.artDerArbeit).toBeTruthy();
    // un deuxième jour ne porte QUE l'Art der Arbeit : le champ se tient seul,
    // et l'écran doit savoir montrer un volet partiellement rempli.
    expect(kl.days[1].z.artDerArbeit).toBeTruthy();
    expect(kl.days[1].z.betra).toBeUndefined();
  });

  it("l'Auftrag est tranché des deux côtés, et la Fremdfirma est NOMMÉE", () => {
    expect(kastenMit(w1, "Kaiserslautern Hbf").eigentum).toEqual({ massnahme: "josan" });
    const ma = kastenMit(w1, "Mannheim Rbf");
    expect(ma.eigentum.massnahme).toBe("fremd");
    // « fremd » sans la firme serait un demi-fait : le concept dit qu'une
    // entreprise étrangère inconnue est un champ À RENSEIGNER, jamais Josan.
    expect(ma.eigentum.firma).toBeTruthy();
  });

  it("les quatre statuts des manuels, un statut LIBRE, et un matériel SANS statut", () => {
    const kl = kastenMit(w1, "Kaiserslautern Hbf");
    const tage = [0, 1, 2].map((t) => ({ datum: jour(t), mat: kl.mat.filter((m) => Number(m.tag) === t) }));
    const zeilen = nachweisMaterial(kl.nachweis, materialAusPlan(tage));
    const parArtikel = Object.fromEntries(zeilen.map((z) => [String(z.artikel).toLowerCase(), z]));

    expect(materialStatusAmTag(parArtikel.atws, jour(0))).toBe("Aufbau");
    expect(materialStatusAmTag(parArtikel.atws, jour(1))).toBe("Vorhaltung");
    expect(materialStatusAmTag(parArtikel.atws, jour(2))).toBe("Abbau");
    // le statut libre : le propriétaire, 01.10 — « nous devons pouvoir ajouter nous
    // meme les statuts que nous voulons..pas seulement choisir parmis une
    // liste predefinie ».
    expect(materialStatusAmTag(parArtikel.handlampe, jour(1))).toBe("Ersatzgerät aus dem Lager");

    // ET LA DISTINCTION QUI COMPTE : le matériel laissé sans statut par
    // DÉCISION est PRÉSENT ce jour-là, il n'a simplement pas de statut.
    // « la ou on ne souhaiterais pas mettre le statut on laissera vide ».
    expect(materialStatusAmTag(parArtikel.warnweste, jour(0))).toBeNull();
    expect(istAmTag(parArtikel.warnweste, jour(0))).toBe(true);

    // le quatrième statut vit sur l'autre chantier : posé et repris le même jour
    const ma = kastenMit(w1, "Mannheim Rbf");
    const tageMa = [1, 2, 3].map((t) => ({ datum: jour(t), mat: ma.mat.filter((m) => Number(m.tag) === t) }));
    const bake = nachweisMaterial(ma.nachweis, materialAusPlan(tageMa))
      .find((z) => String(z.artikel).toLowerCase() === "absperrbake");
    expect(materialStatusAmTag(bake, jour(1))).toBe("Aufbau und Abbau");
  });

  it("les ATWS portent leur nombre de Box, et SEULS les ATWS le gardent", () => {
    const kl = kastenMit(w1, "Kaiserslautern Hbf");
    const atws = kl.mat.filter((m) => m.name === "ATWS");
    expect(atws.length, "trois jours de suite, pour que les trois statuts aient lieu").toBe(3);
    for (const m of atws) expect(m.boxen).toBe(4);
    // `packWeek` ne garde `boxen` que pour un ATWS (`istAtws`) : aucun autre
    // article ne doit en porter après l'aller-retour, sinon un « 4 Box » posé
    // par erreur traverserait un chemin d'écriture.
    for (const m of kl.mat) if (m.name !== "ATWS") expect(m.boxen).toBeUndefined();
  });

  it("les fiches client existent pour les trois gabarits, et deux clients restent sans fiche", () => {
    const fiches = demoData().stammdaten.kundenStammdaten;
    expect(fiches.map((k) => k.lnwTyp).sort()).toEqual(["FSG", "FWD", "InfraGO"]);
    // Un client SANS fiche est un état que l'écran sait dire ; la démonstration
    // le garde, sinon elle ne montre jamais la lettre restée ouverte.
    expect(fiches.some((k) => k.name === "DB Netz")).toBe(false);
  });
});

describe("Clause 345 · ② et ③ le semis dit vrai, et il le redit pareil", () => {
  it("rejoué, il ne double rien : la phrase est la même au second tour", async () => {
    const l = lageVon(weltWieAmSchirm());
    const un = await seede(l);
    const deux = await seede(l);
    expect(un).toBe(deux);
  });

  it("sur la démonstration, les douze points sont là et le semis le dit", async () => {
    const phrase = await seede(lageVon(weltWieAmSchirm()));
    expect(phrase).toContain(String(ERWARTET.length) + " Punkte im Plan");
    expect(phrase).not.toMatch(/fehlen/);
  });

  it("LE CAS QUI DONNE SA VALEUR AU SEMIS : un monde nu est dit nu, point par point", async () => {
    const vide = { monday: new Date().toISOString(), tag: "x", blocks: [] };
    const phrase = await seede({ ma: [], w0: null, w1: vide, w2: null, data: null });
    expect(phrase).toContain("0 von " + ERWARTET.length);
    // chaque point manquant est NOMMÉ : un total ne dirait pas lequel est tombé
    for (const p of ERWARTET) expect(phrase).toContain(p);
  });

  it("sans aucune semaine, il ne prétend rien", async () => {
    expect(await seede({ ma: [], w0: null, w1: null, w2: null, data: null })).toMatch(/keine Woche/);
  });
});
