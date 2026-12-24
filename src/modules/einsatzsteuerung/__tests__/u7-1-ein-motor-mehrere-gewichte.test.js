// ============================================================
//  E7 · U7.1 — QUATRE STRATÉGIES, UN SEUL MOTEUR.
//
//  Contrat, verbatim :
//
//      « Ausgewogen, Günstig, Wenigste Änderungen, Benutzerdefiniert. UN
//        SEUL MOTEUR, plusieurs jeux de poids. »
//
//  CE QUE « UN SEUL MOTEUR » INTERDIT. La tentation est d'écrire quatre
//  fonctions de classement — une par stratégie — parce que chacune « a sa
//  logique ». Six mois plus tard, une correction faite dans l'une manque
//  dans les trois autres, et personne ne sait plus laquelle fait foi. C'est
//  la famille fermée en U0.2, appliquée au classement.
//
//  Une stratégie ne change donc QUE DES NOMBRES. Jamais un chemin.
//
//  LA FRONTIÈRE QUE U7.3 DEVRA DÉFENDRE, POSÉE ICI D'AVANCE :
//    · `SCHEIN_GEWICHT.fehlt = -400` est un POIDS — il écrase, mais il se
//      discute ;
//    · `darfEingeplantWerden` est un VERROU — il ne se pondère pas, il
//      refuse.
//  Un jeu de poids ne peut contenir QUE des clés connues : une stratégie qui
//  voudrait désactiver un verrou n'a **nulle part où l'écrire**. Ce n'est
//  pas une consigne, c'est une absence de place.
//
//  Ce banc verrouille la FAMILLE :
//
//   F1  `Ausgewogen` ne change RIEN au classement d'aujourd'hui.
//   F2  les quatre stratégies existent et sont nommées.
//   F3  `Günstig` durcit le coût — et SEULEMENT le coût.
//   F4  `Wenigste Änderungen` est la seule à utiliser le poids neuf, qui
//       vaut zéro partout ailleurs.
//   F5  un barème personnalisé n'accepte QUE les clés connues.
//   F6  …et ce qu'il a proposé d'inconnu est RENDU VISIBLE, pas avalé.
//   F7  aucune stratégie ne peut atteindre un VERROU.
//   F8  une stratégie inconnue retombe sur la base, elle n'invente rien.
// ============================================================
import { describe, it, expect } from "vitest";
import {
  STRATEGIE, STRATEGIE_LABEL, strategieGewichte, gewichteBasis,
  GEWICHT_SCHLUESSEL, gewichteFuer, unbekannteSchluessel, STRATEGIE_UNANTASTBAR,
} from "../logic.js";
import { GEWICHT, SCHEIN_GEWICHT } from "../../../lib/planungsAssistent.js";

describe("U7.1 — un seul moteur, plusieurs jeux de poids", () => {
  it("F1 · `Ausgewogen` ne change RIEN au classement d'aujourd'hui", () => {
    // Sinon on ne saurait pas si une difference vient de la strategie ou de
    // nous. Le poids neuf vaut ZERO : il n'existe que pour une autre.
    const g = gewichteFuer(STRATEGIE.AUSGEWOGEN);
    for (const k of Object.keys(GEWICHT))
      expect(g[k], `${k} a bouge`).toBe(GEWICHT[k]);
    expect(g.bereitsGeplant, "le poids neuf est inerte ici").toBe(0);
  });

  // 01.10.2026 · clause 306 : le barème s'élargit de trois choix (volontaires,
  // expérience, charge partagée). Les quatre d'origine gardent leur clé.
  it("F2 · les huit stratégies existent et sont nommées", () => {
    expect(Object.values(STRATEGIE).sort()).toEqual([
      "ausgewogen", "benutzerdefiniert", "erfahrung", "freiwillige", "guenstig", "kurze_wege", "last_teilen", "wenigste_aenderungen",
    ]);
    for (const s of Object.values(STRATEGIE))
      expect(STRATEGIE_LABEL[s], `${s} sans libelle`).toBeTruthy();
  });

  it("F3 · `Günstig` durcit le coût, et SEULEMENT le coût", () => {
    const g = gewichteFuer(STRATEGIE.GUENSTIG);
    // CE BANC ENCODAIT LA BAVURE. Il comparait a `GEWICHT.satz * 3`, c'est-a-
    // dire au resultat de LA MEME multiplication flottante — donc il passait
    // pendant que la table portait `-1.7999999999999998`, et il l'aurait
    // protege indefiniment.
    //
    // Une assertion « la valeur egale sa formule » ne peut rien dire de la
    // formule. On compare desormais a la valeur ARRONDIE, et l'intention
    // (« trois fois plus lourd ») reste ecrite juste en dessous.
    expect(g.satz, "le tarif pese trois fois plus")
      .toBe(Math.round(GEWICHT.satz * 3 * 1000) / 1000);
    expect(g.satz).toBeLessThan(GEWICHT.satz);        // plus negatif
    // tout le reste est intact — une strategie « moins chere » ne doit pas
    // relacher les avertissements ni la charge en passant.
    for (const k of GEWICHT_SCHLUESSEL.filter((x) => x !== "satz"))
      expect(g[k], `${k} n'avait pas a bouger`).toBe(gewichteBasis()[k]);
  });

  it("F4 · seul `Wenigste Änderungen` utilise le poids neuf", () => {
    // « Preferer qui est deja la » n'etait exprime nulle part : c'est le
    // seul jeu qui avait besoin d'un poids qui n'existait pas.
    expect(gewichteFuer(STRATEGIE.WENIGSTE_AENDERUNGEN).bereitsGeplant)
      .toBeGreaterThan(0);
    for (const s of [STRATEGIE.AUSGEWOGEN, STRATEGIE.GUENSTIG])
      expect(gewichteFuer(s).bereitsGeplant, s).toBe(0);
  });

  it("F5 · un barème personnalisé n'accepte que les clés connues", () => {
    const g = gewichteFuer(STRATEGIE.BENUTZERDEFINIERT, {
      satz: -2, bereitsGeplant: 50,
      darfEingeplantWerden: false,          // tentative sur un VERROU
      schein_fehlt: 0,                      // tentative sur le titre
      inventee: 999,
    });
    expect(g.satz).toBe(-2);
    expect(g.bereitsGeplant).toBe(50);
    expect(g.darfEingeplantWerden, "un verrou n'a pas de place ici").toBeUndefined();
    expect(g.schein_fehlt).toBeUndefined();
    expect(g.inventee).toBeUndefined();
    // les cles non fournies gardent la base
    expect(g.willArbeiten).toBe(GEWICHT.willArbeiten);
    // …et une valeur non numerique ne passe pas non plus
    expect(gewichteFuer(STRATEGIE.BENUTZERDEFINIERT, { satz: "beaucoup" }).satz)
      .toBe(GEWICHT.satz);
  });

  it("F6 · ce qui a été ignoré est RENDU VISIBLE", () => {
    // Un reglage ignore en silence est un reglage que son auteur croit
    // actif — et il expliquera un classement par une valeur qui n'a jamais
    // servi.
    const inconnues = unbekannteSchluessel({
      satz: -2, darfEingeplantWerden: false, inventee: 1,
    });
    expect(inconnues.sort()).toEqual(["darfEingeplantWerden", "inventee"]);
    expect(unbekannteSchluessel({ satz: -2 })).toEqual([]);
    expect(unbekannteSchluessel(null)).toEqual([]);
  });

  it("F7 · aucune stratégie ne peut atteindre un VERROU", () => {
    // Le verrou ne se pondere pas : il refuse. C'est la frontiere que U7.3
    // devra defendre, et elle est deja infranchissable ici.
    for (const verrou of STRATEGIE_UNANTASTBAR)
      expect(GEWICHT_SCHLUESSEL, `${verrou} ne doit pas etre ponderable`)
        .not.toContain(verrou);
    for (const s of Object.values(STRATEGIE)) {
      const g = gewichteFuer(s, { darfEingeplantWerden: false, SPERRE: null });
      expect(Object.keys(g).sort(), `${s} expose autre chose que des poids`)
        .toEqual([...GEWICHT_SCHLUESSEL].sort());
    }
    // le titre garde ses poids d'origine, hors de portee des strategies
    expect(SCHEIN_GEWICHT).toEqual({ ja: 60, unbekannt: 0, fehlt: -400, abgelaufen: -500 });
  });

  it("F8 · une stratégie inconnue retombe sur la base", () => {
    expect(gewichteFuer("inventee")).toEqual(gewichteBasis());
    expect(gewichteFuer("")).toEqual(gewichteBasis());
    expect(gewichteFuer(null)).toEqual(gewichteBasis());
    // …et les jeux predefinis ne se laissent pas modifier par l'appelant
    const g = gewichteFuer(STRATEGIE.GUENSTIG); g.satz = 999;
    expect(strategieGewichte()[STRATEGIE.GUENSTIG].satz, "la table est protegee")
      .toBe(Math.round(GEWICHT.satz * 3 * 1000) / 1000);
  });

  it("F-PROPRE - aucun poids ne porte de bavure de virgule flottante", () => {
    // MESURE A L ECRAN, pas une precaution abstraite : la trace d un
    // changement de bareme affichait « satz -1.7999999999999998 → -0.6 ».
    //
    // Cette trace existe pour etre relue six mois plus tard par quelqu un qui
    // conteste un classement. Un nombre pareil se lit comme un bug, et
    // discredite tout ce qui l entoure. Pire : `baremId` est DERIVE des
    // valeurs — l empreinte portait la bavure, donc deux baremes identiques
    // au millieme pouvaient recevoir des identifiants differents.
    //
    // Le banc verifie TOUTES les strategies, pas seulement celle qui a rate :
    // le defaut vient d une multiplication, et toute strategie future qui en
    // fera une retombera dedans.
    const table = strategieGewichte();
    for (const [nom, g] of Object.entries(table)) {
      for (const [k, v] of Object.entries(g)) {
        expect(typeof v, `${nom}.${k}`).toBe("number");
        const arrondi = Math.round(v * 1000) / 1000;
        expect(v, `${nom}.${k} porte une bavure : ${v}`).toBe(arrondi);
      }
    }
  });
});
