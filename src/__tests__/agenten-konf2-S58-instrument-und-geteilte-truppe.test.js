// ============================================================
//  S58 · KONF2 (06.09.2026) — LE ROUGE DE LA CONFIRMATION ÉTAIT UN ROUGE
//  D'INSTRUMENT, ET IL AVAIT TROIS CAUSES.
//
//  CE QUI EST ARRIVÉ. La confirmation KONF2 (voie4, mesureur, 5 passages)
//  a lu VRAI la ligne `repariert[0]` de `S58.fix.json` — la puce
//  `.k2-rechnr-doppelt` nomme le premier chantier à l'endroit même de la
//  saisie, sur deux Kästen frais sans une seule Schicht — puis a rendu
//  ROUGE la ligne `repariert[1]` : rejouée telle quelle, la sonde
//  `s58-rechnung-baustelle-voie4.schirm.mjs` ne retrouvait plus ses
//  propres Kästen, « carte .wm-card absente », cinq fois de suite.
//
//  LA PREUVE DE LA CAUSE EST DANS LE RAPPORT DU LAUF, pas dans une
//  hypothèse : `docs/AUTOPILOT/V10/SCHIRM-KONF2-VOIE4.json` porte, au
//  même passage, `s58_sol_kasten_crees = {c1:true, c2:true}` ET
//  `s58_bilan.sol_seme = []`. Or dans le code d'alors, UN SEUL chemin
//  rendait `true` sans rien pousser dans `sol_seme` : le retour anticipé
//  `if (corpsAvant.includes(titre)) return true;`. La sonde a donc
//  déclaré « déjà là » — sur le TEXTE DE TOUTE LA PAGE — un Kasten
//  qu'elle allait ensuite chercher dans la SEULE mosaïque montée
//  (`.wm-card > .wm-name`). Deux surfaces, une seule question : la
//  première contient strictement la seconde, « présent » n'a jamais
//  voulu dire « ouvrable ».
//
//  TROIS RÉPARATIONS, TOUTES DANS L'INSTRUMENT (l'app n'a pas bougé) :
//    (1) la porte pose la question aux MÊMES cellules que la réouverture,
//        et `kastenCreer` ne rend VRAI que si la carte paraît vraiment ;
//    (2) le semis vit dans un `try … finally` — sans lui, une exception
//        au milieu des actes laissait les deux Kästen dans le plan
//        PARTAGÉ, une semaine de plus à chaque passage interrompu : c'est
//        la fabrique du résidu observé (31.08.26 ET 07.09.26) ;
//    (3) la sonde travaille sur SON sol suffixé et ne supprime plus la
//        troupe partagée `P-KETTE-S58-{BAHNHOF,BRUECKE}`, que
//        `s58-konf-voie4` réutilise explicitement « sans resemis ».
//
//  ET CE BANC GARDE L'AUTRE MOITIÉ : que l'app avait RAISON de se taire
//  sur ce résidu. Deux Kästen du MÊME nom à deux dates sont UN chantier
//  sur deux semaines — doctrine n°274, « le prorata est même le bon
//  calcul ». Une sonde qui poserait deux fois la même facture sur deux
//  cartes homonymes lirait donc l'absence de puce comme un défaut de la
//  maison : c'est exactement le faux rouge que le suffixe empêche.
//
//  La règle d'argent du scénario (« la porte refuse ») reste NON TRANCHÉE
//  et part à le propriétaire : ce banc ne la referme pas, il interdit seulement
//  qu'on la referme sans décision.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { doppelteZuordnung, doppeltMitFuer } from "../lib/geld.js";

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const SONDE_PFAD = path.resolve(RACINE, "scripts", "v10", "schirm", "proben", "s58-rechnung-baustelle-voie4.schirm.mjs");
const SONDE = fs.readFileSync(SONDE_PFAD, "utf8");

/** Un Kasten nu : un titre, une Rechnungs-Nr., AUCUNE Schicht — la forme
 *  exacte que la confirmation KONF2 a semée à l'écran. */
const kasten = (titel, rechnr) => ({
  rechnr,
  titles: [titel, "", "", "", "", "", ""],
  days: Array.from({ length: 7 }, () => ({})),
});
const woche = (tag, blocks) => ({ tag, monday: tag, blocks });

describe("S58/KONF2 · l'app avait raison de se taire sur le résidu", () => {
  it("① le résidu observé — le MÊME nom aux deux dates 31.08 et 07.09 — n'est PAS un doublon", () => {
    // Les deux semaines que le menu de destination de S56 a montrées au
    // même lauf, avec la même Rechnungs-Nr. sur les deux instances.
    const data = {
      weeks: [
        woche("2026-08-31", [kasten("P-KETTE-S58-BAHNHOF", "P-S58-0001")]),
        woche("2026-09-07", [kasten("P-KETTE-S58-BAHNHOF", "P-S58-0001")]),
      ],
    };
    expect(Object.keys(doppelteZuordnung(data, { rows: [] })),
      "un chantier sur deux semaines : le prorata est le bon calcul (n°274)").toEqual([]);
  });

  it("② donc deux poses sur deux cartes HOMONYMES ne prouveraient rien — le suffixe est la mesure", () => {
    const homonymes = {
      weeks: [woche("2026-09-07", [
        kasten("P-KETTE-S58-BAHNHOF", "P-S58-0001"),
        kasten("P-KETTE-S58-BAHNHOF", "P-S58-0001"),
      ])],
    };
    // Aucune puce : la maison a RAISON. Une sonde qui lirait ça comme un
    // défaut accuserait l'app de son propre résidu.
    expect(doppeltMitFuer(doppelteZuordnung(homonymes, { rows: [] }), "P-S58-0001", "P-KETTE-S58-BAHNHOF"))
      .toEqual([]);
    // Avec le sol suffixé de la sonde réparée, deux chantiers DISTINCTS :
    // la puce nomme, et elle nomme l'autre, jamais soi-même.
    const suffixe = {
      weeks: [woche("2026-09-07", [
        kasten("P-KETTE-S58KOR-BAHNHOF", "P-S58-KOR-0001"),
        kasten("P-KETTE-S58KOR-BRUECKE", "P-S58-KOR-0001"),
      ])],
    };
    const d = doppelteZuordnung(suffixe, { rows: [] });
    expect(Object.keys(d)).toContain("P-S58-KOR-0001");
    expect(doppeltMitFuer(d, "P-S58-KOR-0001", "P-KETTE-S58KOR-BAHNHOF"))
      .toEqual(["P-KETTE-S58KOR-BRUECKE"]);
  });
});

describe("S58/KONF2 · l'instrument, réparé dans la sonde et dit", () => {
  // On borne la lecture au CORPS de la fonction : le bloc de commentaire
  // du correcteur, lui, CITE l'ancien code pour l'expliquer — un
  // `not.toContain` sur le fichier entier rougirait sur la mémoire du
  // défaut au lieu du défaut. (Le dépôt a déjà payé cette leçon sur les
  // bancs KETTE qui lisent le texte des sources.)
  const corpsDe = (nom, jusqua) => {
    const a = SONDE.indexOf(`async function ${nom}(`);
    const b = SONDE.indexOf(`async function ${jusqua}(`, a);
    expect(a, `la fonction ${nom} doit exister`).toBeGreaterThan(0);
    expect(b, `${nom} doit être bornée par ${jusqua}`).toBeGreaterThan(a);
    return SONDE.slice(a, b);
  };

  it("③ la porte interroge la mosaïque, plus le texte de toute la page", () => {
    const creer = corpsDe("kastenCreer", "kastenOeffnen");
    expect(creer, "le dédoublonnage sur le texte de page est retiré")
      .not.toContain("corpsAvant");
    expect(creer, "et il n'interroge plus corpsTexte du tout")
      .not.toContain("corpsTexte(page)");
    expect(SONDE, "une seule surface pour la question et pour la réouverture")
      .toContain("const mosaikNamen = (page) => page.evaluate(() =>");
    // La liste, pas un booléen : un nom porte parfois DEUX cartes, et ce
    // nombre-là est la mesure qui manquait aux cinq passages.
    expect(SONDE).toContain('[...document.querySelectorAll(".wm-card")]');
    expect(creer, "et `kastenCreer` s'en sert pour dédoublonner")
      .toContain("const avant = await mosaikNamen(page);");
  });

  it("④ créé n'est pas semé : la carte doit paraître, sinon la sonde ne repart pas avec un « vrai »", () => {
    const creer = corpsDe("kastenCreer", "kastenOeffnen");
    expect(creer, "relecture de la mosaïque APRÈS création")
      .toContain("const apres = await mosaikNamen(page);");
    expect(creer, "et le retour en dépend")
      .toContain("return nomEcrit && jourActive && visible > 0;");
    // `.k2-name` / `.k2-days` ne vivent que dans `#k2-detail` : le
    // sélecteur nu renommerait un Kasten du plan partagé.
    expect(creer).toContain('document.querySelector("#k2-detail .k2-name")');
    expect(creer).toContain('document.querySelector("#k2-detail .k2-days .daychip")');
  });

  it("⑤ une mesure qui échoue rend SA LECTURE (les cinq passages n'ont rendu qu'une phrase)", () => {
    const oeffnen = corpsDe("kastenOeffnen", "rechnrPosen");
    for (const champ of ["cartes:", "memeNom:", "noms:", "corpsContient:"]) {
      expect(oeffnen, `la lecture doit rendre ${champ}`).toContain(champ);
    }
    // Objet, plus booléen : les appelants lisent `.ok` et gardent le reste.
    expect(oeffnen).toContain("return { ok: false, ...vu,");
    expect(SONDE, "rechnrPosen lit désormais .ok").toContain("if (!ouvert.ok) return { ok: false, grund: ouvert.grund, lecture: ouvert };");
  });

  it("⑥ le sol ne fuit plus : semis dans un try, rendu dans le finally", () => {
    const joue = SONDE.slice(SONDE.indexOf("  joue: async (page, o) => {"));
    const iSemis = joue.indexOf("const c1 = await kastenCreer(");
    const iTry = joue.indexOf("\n    try {");
    const iFinally = joue.indexOf("\n    } finally {");
    expect(iSemis, "le semis doit exister").toBeGreaterThan(0);
    expect(iTry, "un try doit suivre le semis").toBeGreaterThan(iSemis);
    expect(iFinally, "et se fermer sur un finally").toBeGreaterThan(iTry);
    expect(joue.slice(iFinally), "le finally rend le sol")
      .toContain("await solRendre(page, o, bilan);");
    // Le bilan part TOUJOURS, même si les actes ont jeté.
    expect(joue.slice(iFinally)).toContain('o.mesure("s58_bilan", bilan);');
  });

  it("⑦ la troupe PARTAGÉE est lue, jamais créée ni supprimée", () => {
    expect(SONDE, "les deux noms sans suffixe sont nommés comme partagés")
      .toContain('const GETEILT = ["P-KETTE-S58-BAHNHOF", "P-KETTE-S58-BRUECKE"];');
    // Le sol de la sonde est suffixé — et c'est LUI, et lui seul, que le
    // nettoyage supprime.
    expect(SONDE).toContain('const B1 = "P-KETTE-S58KOR-BAHNHOF";');
    expect(SONDE).toContain('const B2 = "P-KETTE-S58KOR-BRUECKE";');
    const rendre = SONDE.slice(
      SONDE.indexOf("async function solRendre("),
      SONDE.indexOf("export const probe = {"),
    );
    expect(rendre.length).toBeGreaterThan(200);
    expect(rendre, "le nettoyage ne connaît que le sol suffixé").toContain("for (const titre of [B1, B2]) {");
    expect(rendre, "GETEILT n'est jamais supprimé").not.toContain("GETEILT");
    // Un passage précédent interrompu a pu laisser PLUSIEURS cartes du
    // même nom : le rendu boucle, borné.
    expect(rendre).toContain("for (let tour = 1; tour <= 3; tour += 1) {");
    // Et le résidu partagé reste DIT, en lecture seule.
    expect(SONDE).toContain('o.mesure("s58_residu_troupe_partagee", {');
  });

  it("⑧ la règle d'argent n'est pas refermée en passant : la sonde nomme, elle ne refuse pas", () => {
    // La sonde continue d'exiger que la saisie RESTE posée. Le jour où
    // le propriétaire tranchera pour le refus, cette assertion devra être
    // réécrite — c'est son métier.
    expect(SONDE).toContain("o.ok(pose2.valeur === RECHNR,");
    expect(SONDE).toContain("attendu_par_le_scenario: \"la porte refuse et dit pourquoi ; facture affectee entierement au Bahnhof\"");
  });
});
