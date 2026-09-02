// ============================================================
//  R05 · LE QUATRIEME VERROU — state:bueroabschluss
//
//  CE QUI L'A FAIT NAITRE. Le dossier R5 nomme QUATRE cles de territoire :
//  state:abschluss, state:monatsabschluss, state:lohnabschluss et
//  state:bueroabschluss ; sa rubrique A3 exige, pour chacune, « pose, teste,
//  ROUVERT, repose », et sa rubrique A1 exige de savoir « qui ferme, qui
//  rouvre, qui est refuse ». On est donc alle lire le verrou du Buero
//  (src/modules/lohn/buero.js) et on lui a demande les memes comptes qu'au
//  verrou du mois — celui-la, lui, exige un role, refuse la double pose,
//  refuse un mois mal forme et sait rouvrir avec motif.
//
//  CE QUI EST MESURE. Le depot reel, sur le magasin memoire, et le TEXTE de
//  la source pour ce qui n'existe pas (on ne prouve pas une absence en
//  l'appelant : on la lit). Les `it.fails` sont les defauts constates.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import process from "node:process";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { bueroRepository, BUERO_ABSCHLUSS_KEY } from "../buero.js";

const SRC = () => readFileSync(process.cwd() + "/src/modules/lohn/buero.js", "utf8");
const MONAT = "2026-08";

beforeEach(() => {
  for (const k of Object.keys(MEM)) delete MEM[k];
  setDemo(true);
});

describe("R05 A3 — le verrou du Buero se pose et ne se leve JAMAIS", () => {
  // buero.js:141 `monatSchliessen(monat, akteur)` est seul de son espece : le
  // fichier ne contient aucun `monatOeffnen`, aucun geste qui retire une cle
  // de state:bueroabschluss. Or `wennOffen` (buero.js:38) jette sur cette cle
  // pour TOUTE ecriture Buero du mois : saisie, suppression, validation.
  it("un mois Buero ferme peut etre rouvert avec un motif, comme le mois", () => {
    expect(SRC(), "aucun geste de reouverture dans le depot Buero")
      .toMatch(/monatOeffnen|monatWiederOeffnen/);
  });

  // 02.09.2026, reparation : le CONSTAT disait « aucune fonction du produit ne
  // peut defaire la pose » ; monatOeffnen existe desormais, alors le constat
  // devient la MESURE du cycle complet exige par A3 : pose, teste, ROUVERT,
  // repose — et la clef garde son histoire d'un bout a l'autre.
  it("pose, teste, rouvert, repose — le cycle complet du verrou Buero", async () => {
    // Scenario reel : on visait juillet, on a frappe le mois courant.
    await bueroRepository.monatSchliessen(MONAT, "Lohnbüro");
    await expect(bueroRepository.eintragen({
      maId: "daniel-hebinger", datum: MONAT + "-12", stunden: 8, akteur: "Lohnbüro",
    })).rejects.toThrow(/geschlossen/);
    expect(Object.keys(await sGet(BUERO_ABSCHLUSS_KEY, {}))).toEqual([MONAT]);

    // ROUVERT — jamais en silence : un motif est exige.
    await expect(bueroRepository.monatOeffnen(MONAT, "  ", "Lohnbüro")).rejects.toThrow(/Grund/);
    const auf = await bueroRepository.monatOeffnen(MONAT, "falscher Monat getroffen", "Lohnbüro");
    expect(auf.status).toBe("offen");
    expect(auf.wiedergeoeffnetGrund).toBe("falscher Monat getroffen");
    const ein = await bueroRepository.eintragen({
      maId: "daniel-hebinger", datum: MONAT + "-12", stunden: 8, akteur: "Lohnbüro",
    });
    expect(ein.stunden, "les heures du mois rentrent de nouveau").toBe(8);

    // REPOSE — et l'histoire des deux gestes tient dans la clef.
    const zu = await bueroRepository.monatSchliessen(MONAT, "Lohnbüro");
    expect(zu.status).toBe("geschlossen");
    expect(zu.verlauf.map((v) => v.aktion)).toEqual(["geschlossen", "geoeffnet", "geschlossen"]);
    await expect(bueroRepository.eintragen({
      maId: "daniel-hebinger", datum: MONAT + "-13", stunden: 8, akteur: "Lohnbüro",
    })).rejects.toThrow(/geschlossen/);
  });

  it("la double pose, elle, est bien refusee — et le dit", async () => {
    await bueroRepository.monatSchliessen(MONAT, "Lohnbüro");
    await expect(bueroRepository.monatSchliessen(MONAT, "Lohnbüro"))
      .rejects.toThrow(/bereits geschlossen/);
  });
});

describe("R05 A1 — le verrou du Buero se pose sans droit et sans trace de role", () => {
  // Le verrou du mois (abschluss/repository.js:23) juge l'appelant :
  // `darfSchreiben("abschluss", rolle)`. Le verrou du Buero fige la MEME
  // matiere — la paie d'un mois — et n'accepte aucun role, donc n'en refuse
  // aucun. C'est une question de REGLE : qui a le droit de figer la paie du
  // bureau ? (regle_metier — Wilfrid tranche.)
  it("monatSchliessen juge l'appelant, comme le verrou du mois", () => {
    expect(SRC(), "aucun darfSchreiben / rolle dans le depot Buero")
      .toMatch(/darfSchreiben|rolleFehler/);
  });

  it("MESURE VOISINE — le verrou du mois, lui, refuse un profil non autorise", async () => {
    const { abschlussRepository } = await import("../../abschluss/repository.js");
    await expect(abschlussRepository.schliessen({ monat: MONAT, akteur: "Material", rolle: "material" }))
      .rejects.toThrow(/schliessen einen Monat/);
  });
});

describe("R05 A12/A5 — le mois du verrou Buero n'est pas verifie", () => {
  // buero.js:142 : `if (!monat) throw ...` — c'est tout. Aucune forme, aucun
  // calendrier. La cle posee est celle qu'on a passee.
  it("un mois mal forme est refuse", async () => {
    await expect(bueroRepository.monatSchliessen("august", "Lohnbüro")).rejects.toThrow();
  });

  it("un treizieme mois est refuse", async () => {
    await expect(bueroRepository.monatSchliessen("2026-13", "Lohnbüro")).rejects.toThrow();
  });

  // 02.09.2026, reparation : le CONSTAT mesurait la clef decorative « august »
  // qui s'installait et ne bloquait rien. Elle ne s'installe plus du tout ;
  // le constat mesure donc que RIEN ne reste derriere le refus.
  it("le mois mal forme ne laisse aucune clef derriere lui", async () => {
    await expect(bueroRepository.monatSchliessen("august", "Lohnbüro")).rejects.toThrow(/JJJJ-MM/);
    const ein = await bueroRepository.eintragen({
      maId: "daniel-hebinger", datum: "2026-08-12", stunden: 8, akteur: "Lohnbüro",
    });
    expect(ein.stunden, "aout reste ouvert, et on le SAIT").toBe(8);
    expect(Object.keys(await sGet(BUERO_ABSCHLUSS_KEY, {}))).toEqual([]);
  });

  it("le verrou correctement pose, LUI, tient ses trois portes", async () => {
    const ein = await bueroRepository.eintragen({
      maId: "daniel-hebinger", datum: MONAT + "-12", stunden: 8, akteur: "Lohnbüro",
    });
    await bueroRepository.monatSchliessen(MONAT, "Lohnbüro");
    await expect(bueroRepository.eintragen({
      maId: "daniel-hebinger", datum: MONAT + "-13", stunden: 8, akteur: "Lohnbüro",
    })).rejects.toThrow(/geschlossen/);
    await expect(bueroRepository.loeschen(ein.id, "Lohnbüro")).rejects.toThrow(/geschlossen/);
  });

  it("A13 — la pose du verrou Buero, elle, ecrit bien sa ligne au Verlauf", () => {
    expect(SRC()).toMatch(/logEreignis\(\{[^}]*buero_monat_geschlossen/s);
  });
});
