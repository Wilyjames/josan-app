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
//
//  03.09.2026 — ETAT. Plus aucun `it.fails` ici : les quatre defauts du 02.09
//  sont retournes. Mais deux d'entre eux n'etaient reparees qu'a MOITIE, et ce
//  banc les avait laisses passer parce qu'il ne lisait que le depot :
//    · A3 — `monatOeffnen` existait, aucun ecran ne l'appelait ;
//    · A1 — `rolleFehler` existait, personne ne lui passait de rolle, et il
//      lisait la liste standard sans la surcharge de la matrice (§14.2).
//  Le banc lit desormais AUSSI la surface (BueroTab.jsx) et juge le droit sur
//  le comportement, plus sur la presence d'un mot dans la source : un import
//  decoratif satisfaisait l'ancienne preuve.
// ============================================================
import { describe, it, expect, beforeEach } from "vitest";
import { readFileSync } from "node:fs";
import process from "node:process";
import { MEM, setDemo, sGet } from "../../../lib/storage.js";
import { bueroRepository, BUERO_ABSCHLUSS_KEY } from "../buero.js";

const SRC = () => readFileSync(process.cwd() + "/src/modules/lohn/buero.js", "utf8");
// 03.09.2026 : le dépôt n'est que la moitié du verrou. R05/A1 demande « qui
// ferme, qui rouvre » et A3 « pose, teste, ROUVERT, repose » — les deux se
// jouent dans l'ÉCRAN. On lit donc aussi la seule surface qui appelle ce dépôt.
const PRODUKT = () => readFileSync(process.cwd() + "/src/modules/lohn/components/BueroTab.jsx", "utf8");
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
    await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "master");
    await expect(bueroRepository.eintragen({
      maId: "dorian-hellmann", datum: MONAT + "-12", stunden: 8, akteur: "Lohnbüro",
    })).rejects.toThrow(/geschlossen/);
    expect(Object.keys(await sGet(BUERO_ABSCHLUSS_KEY, {}))).toEqual([MONAT]);

    // ROUVERT — jamais en silence : un motif est exige.
    await expect(bueroRepository.monatOeffnen(MONAT, "  ", "Lohnbüro", "master")).rejects.toThrow(/Grund/);
    const auf = await bueroRepository.monatOeffnen(MONAT, "falscher Monat getroffen", "Lohnbüro", "master");
    expect(auf.status).toBe("offen");
    expect(auf.wiedergeoeffnetGrund).toBe("falscher Monat getroffen");
    const ein = await bueroRepository.eintragen({
      maId: "dorian-hellmann", datum: MONAT + "-12", stunden: 8, akteur: "Lohnbüro",
    });
    expect(ein.stunden, "les heures du mois rentrent de nouveau").toBe(8);

    // REPOSE — et l'histoire des deux gestes tient dans la clef.
    const zu = await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "master");
    expect(zu.status).toBe("geschlossen");
    expect(zu.verlauf.map((v) => v.aktion)).toEqual(["geschlossen", "geoeffnet", "geschlossen"]);
    await expect(bueroRepository.eintragen({
      maId: "dorian-hellmann", datum: MONAT + "-13", stunden: 8, akteur: "Lohnbüro",
    })).rejects.toThrow(/geschlossen/);
  });

  // 03.09.2026, reparation : le CONSTAT du 02.09 disait « aucune fonction du
  // PRODUIT ne peut defaire la pose ». Le depot avait recu son `monatOeffnen`,
  // mais aucun ecran ne l'appelait : du fauteuil de le propriétaire le defaut tenait
  // entier — la chip verte « Monat geschlossen », et rien d'autre. La porte du
  // retour existe maintenant la ou le verrou se pose, avec les mots du
  // Monatsabschluss (motif exige, Verlauf montre).
  it("le chemin du retour a une PORTE dans l'ecran, pas seulement dans le depot", () => {
    const p = PRODUKT();
    expect(p, "aucun appel a monatOeffnen dans l'ecran du Buero")
      .toMatch(/bueroRepository\.monatOeffnen\(monat, grund, wer/);
    expect(p, "on ne rouvre pas en silence : le motif est saisi").toMatch(/Warum wird der Monat wieder geöffnet\?/);
    expect(p, "et le bouton du retour se voit").toMatch(/Monat wieder öffnen/);
  });

  it("la double pose, elle, est bien refusee — et le dit", async () => {
    await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "master");
    await expect(bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "master"))
      .rejects.toThrow(/bereits geschlossen/);
  });
});

describe("R05 A1 — qui ferme la paie du Buero, et qui se voit refuser", () => {
  // Le verrou du mois (abschluss/repository.js:38) juge l'appelant :
  // `darfSchreiben("abschluss", rolle, schreibRechte)`. Le verrou du Buero fige
  // la MEME matiere — la paie d'un mois. Question de REGLE tranchee par le propriétaire
  // le 02.09 (Q14) : memes droits que la cloture du mois de paie.
  //
  // 03.09.2026 : le CONSTAT ne lisait que le TEXTE de la source (`toMatch(
  // /darfSchreiben|rolleFehler/)`) — un import decoratif l'aurait satisfait, et
  // c'est exactement ce qui se passait : `rolleFehler` existait, personne ne lui
  // passait de role. La preuve se joue desormais sur le COMPORTEMENT.
  it("monatSchliessen refuse un profil non autorise, comme le verrou du mois", async () => {
    await expect(bueroRepository.monatSchliessen(MONAT, "Material", "material"))
      .rejects.toThrow(/schliessen einen Monat/);
    expect(Object.keys(await sGet(BUERO_ABSCHLUSS_KEY, {})),
      "rien ne reste derriere le refus").toEqual([]);
    const ok = await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn");
    expect(ok.status).toBe("geschlossen");
  });

  // 03.09.2026, reparation : le verrou du Buero lisait la liste STANDARD seule.
  // La GF regle la matrice (§14.2, `stammdaten.schreibrechte`) ; le verrou du
  // mois obeissait, celui du Buero l'ignorait — le meme profil, refuse d'un
  // cote, figeait la paie du bureau de l'autre. Les deux etages lisent la meme
  // surcharge, et le refus NOMME la liste effective au lieu de trois noms en dur.
  it("la surcharge de la matrice vaut pour le Buero comme pour le mois", async () => {
    const ohneLohn = { abschluss: ["master", "chefin"] };
    await expect(bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "lohn", ohneLohn))
      .rejects.toThrow(/Administrator, Geschäftsführung schliessen einen Monat/);
    const mitVerwaltung = { abschluss: ["master", "chefin", "verwaltung"] };
    const zu = await bueroRepository.monatSchliessen(MONAT, "Verwaltung", "verwaltung", mitVerwaltung);
    expect(zu.status).toBe("geschlossen");
    // Et la reouverture juge la meme table : on ne rouvre pas plus large qu'on ne ferme.
    await expect(bueroRepository.monatOeffnen(MONAT, "Irrtum", "Lohnbüro", "lohn", mitVerwaltung))
      .rejects.toThrow(/schliessen einen Monat/);
  });

  // 03.09.2026 : le droit juge dans le depot ET s'affiche dans l'ecran. Le
  // bouton vivait derriere une liste RECOPIEE (`["master","chefin","lohn"]`) —
  // le defaut que le n°392 a corrige six lignes plus haut pour les taux, et le
  // MonatsAbschluss le 02.09 pour ce meme domaine.
  it("l'ecran lit la matrice, il ne la recopie pas — et passe la rolle au depot", () => {
    const p = PRODUKT();
    expect(p, "l'ecran juge le droit de fermer a la source")
      .toMatch(/rechteDienst\.darf\("abschluss"/);
    expect(p, "la rolle et la surcharge partent au depot")
      .toMatch(/monatSchliessen\(monat, wer, drole \|\| null, schreibRechte\)/);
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
    await expect(bueroRepository.monatSchliessen("august", "Lohnbüro", "master")).rejects.toThrow();
  });

  it("un treizieme mois est refuse", async () => {
    await expect(bueroRepository.monatSchliessen("2026-13", "Lohnbüro", "master")).rejects.toThrow();
  });

  // 02.09.2026, reparation : le CONSTAT mesurait la clef decorative « august »
  // qui s'installait et ne bloquait rien. Elle ne s'installe plus du tout ;
  // le constat mesure donc que RIEN ne reste derriere le refus.
  it("le mois mal forme ne laisse aucune clef derriere lui", async () => {
    await expect(bueroRepository.monatSchliessen("august", "Lohnbüro", "master")).rejects.toThrow(/JJJJ-MM/);
    const ein = await bueroRepository.eintragen({
      maId: "dorian-hellmann", datum: "2026-08-12", stunden: 8, akteur: "Lohnbüro",
    });
    expect(ein.stunden, "aout reste ouvert, et on le SAIT").toBe(8);
    expect(Object.keys(await sGet(BUERO_ABSCHLUSS_KEY, {}))).toEqual([]);
  });

  it("le verrou correctement pose, LUI, tient ses trois portes", async () => {
    const ein = await bueroRepository.eintragen({
      maId: "dorian-hellmann", datum: MONAT + "-12", stunden: 8, akteur: "Lohnbüro",
    });
    await bueroRepository.monatSchliessen(MONAT, "Lohnbüro", "master");
    await expect(bueroRepository.eintragen({
      maId: "dorian-hellmann", datum: MONAT + "-13", stunden: 8, akteur: "Lohnbüro",
    })).rejects.toThrow(/geschlossen/);
    await expect(bueroRepository.loeschen(ein.id, "Lohnbüro")).rejects.toThrow(/geschlossen/);
  });

  it("A13 — la pose du verrou Buero, elle, ecrit bien sa ligne au Verlauf", () => {
    expect(SRC()).toMatch(/logEreignis\(\{[^}]*buero_monat_geschlossen/s);
  });
});
