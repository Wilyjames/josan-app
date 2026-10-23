// ===========================================================================
//  SIM5 O1 · REFUS D ADRESSE 42501 — OU IL ARRIVE, ET CE QU IL DIT.
//  23.10.2026.
//
//  LA MESURE DEMANDEE : « ou ce refus arrive-t-il a l ecran — AdressenErfassen,
//  qui est a la principale, ou un toast dans App.jsx ? »
//
//  REPONSE : DANS App.jsx, ET AUX DEUX BOUTS.
//   · `AdressenErfassen.jsx` est un formulaire PUR : il appelle
//     `onSpeichern(maWerte, bauWerte)` (l.166) et ne porte ni `catch` ni
//     `toast`. Le refus NE PEUT PAS y paraitre.
//   · Le gestionnaire `onSpeichern` vit dans App.jsx:11327-11336 — chez moi.
//   · Et le refus, lui, arrive par la file des Stammdaten : App.jsx:2441,
//     `aufFehler` de `stammdatenFolge`.
//
//  CE QUE J Y AI TROUVE, ET LES DEUX MOITIES SONT CHEZ MOI :
//
//  ① LE MOT N ETAIT PAS TRADUIT. `schreibFehlerText` (storage.js:332) rend
//     `e.message` — le texte BRUT du serveur — des que ce n est pas une
//     collision. Pour un 42501, la personne lisait donc le motif du serveur
//     (« Schreibrechte ändert nur Geschäftsführung oder Administrator »), en
//     allemand, dans les cinq langues, et SANS le geste a faire. C est la
//     moitie que ce commit repare.
//
//  ② LE SUCCES PART SANS VERDICT, et je ne le repare PAS ici : je le nomme.
//     `setStammdaten` (App.jsx:2445-2448) pose dans la file
//     (`stammdatenFolge.plane`) et ne rend RIEN. Le gestionnaire ne peut donc
//     rien attendre : il ferme le dialogue et annonce un toast VERT chiffre
//     (« N Startadressen · M Baustellen-Adressen ») quoi qu il arrive. La
//     doctrine de la maison dit l inverse, et elle est ecrite a dix lignes de
//     la (App.jsx:1959-1960) : « tout ce qui a des consequences — trace,
//     message de succes — attend de savoir ». LA RECETTE EST ROUTEE : passer
//     l ecriture des adresses par `mutiereStammdaten` (App.jsx:2453), qui rend
//     une promesse ET rejoue le geste sur une LECTURE FRAICHE — la reponse
//     exacte au blob `app:stammdaten` perime nomme par la mesure — puis
//     n annoncer qu apres. Ce n est pas un 1:1 : c est la decision de la
//     principale.
//
//  ET LE MOTIF DU SERVEUR N EST PAS EFFACE. La doctrine (App.jsx:2049-2051) :
//  « la phrase de la porte est celle qu on montre — jamais une phrase de la
//  maison posee par-dessus, qui effacerait le motif ». La phrase de la maison
//  (traduite, actionnable) PRECEDE donc le motif du serveur, elle ne le
//  remplace pas. Et `schreibFehlerSatz` ne pouvait pas servir ici : il ajoute
//  l ETAT du serveur (`serverStand` : heure, fassung, valeur), jamais son
//  message.
//
//  LA DETECTION EST LUE, PAS REFAITE : `istRechtRefus` (planung.js:506), le
//  seul detecteur exporte de ce depot pour « 42501 ou Keine Berechtigung ».
//  Aucun code HTTP ni code SQL n est ecrit dans App.jsx — clause ⑤. Son
//  module d origine est la planung ; son corps, lui, ne parle d aucun domaine.
//  Entre importer l autorite et en ecrire une seconde, cette maison a tranche
//  (« l autorite, pas une copie », faute n°97).
// ===========================================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import auto from "../i18n.auto.js";
import { istRechtRefus } from "../data/repositories/planung.js";

const APP = fs.readFileSync(path.resolve("src/legacy/App.jsx"), "utf8");
const FORM = fs.readFileSync(
  path.resolve("src/modules/einsatzsteuerung/components/AdressenErfassen.jsx"), "utf8");
const LANGUES = ["fr", "en", "tr", "pl", "ro"];
const PHRASE = "Keine Berechtigung für diese Änderung — die Eingabe wurde nicht gespeichert. Rechte können geändert worden sein: bitte neu laden.";

describe("le refus 42501 d une adresse : ou il arrive, et ce qu il dit", () => {
  it("① OU — le formulaire ne peut pas le dire, le gestionnaire est dans App.jsx", () => {
    expect(FORM, "le formulaire rend la saisie a son appelant")
      .toContain("onClick={() => onSpeichern(maWerte, bauWerte)}");
    expect(FORM, "et il ne porte aucun toast").not.toContain("toast(");
    expect(FORM, "ni aucun catch").not.toContain("catch");
    //  23.10 : cette clause epinglait la FORME du gestionnaire
    //  (`onSpeichern={(maWerte,bauWerte)=>{`), et elle a rougi le jour ou il est
    //  devenu `async` pour attendre son verdict. Elle nomme desormais ce qui
    //  doit rester vrai — le gestionnaire est dans App.jsx, pas dans le
    //  formulaire — sans figer la facon dont il est ecrit.
    expect(APP, "le gestionnaire, lui, est ici").toMatch(/onSpeichern=\{(?:async)?\(maWerte,bauWerte\)=>\{/);
    expect(APP, "et le refus arrive par la file des Stammdaten")
      .toContain("if(!e?.bereitsGemeldet)toast(");
  });

  it("② LE REFUS DE DROIT DIT LE GESTE A FAIRE, et il le dit traduit", () => {
    expect(APP, "la phrase de la maison est posee").toContain(PHRASE);
    const manque = LANGUES.filter((l) => !auto[l] || !auto[l][PHRASE]);
    expect(manque, "langues manquantes").toEqual([]);
    for (const l of LANGUES) expect(auto[l][PHRASE], "non traduite en " + l).not.toBe(PHRASE);
  });

  it("③ ET IL N EFFACE PAS LE MOTIF DU SERVEUR", () => {
    //  La phrase de la maison PRECEDE le motif, elle ne le remplace pas
    //  (doctrine App.jsx:2049-2051).
    const i = APP.indexOf(PHRASE);
    expect(i, "la phrase est la").toBeGreaterThan(-1);
    const apres = APP.slice(i, i + 400);
    expect(apres, "le motif du serveur suit la phrase")
      .toContain("tt(schreibFehlerText(e))");
  });

  it("④ LE CHEMIN ORDINAIRE NE CHANGE PAS — un refus qui n est pas de droit garde son mot", () => {
    const ligne = APP.split("\\n").filter((l) => l.includes("if(!e?.bereitsGemeldet)toast("))[0];
    expect(ligne, "la ligne du refus a bien ete lue").toBeTruthy();
    expect(ligne, "le cas ordinaire reste exactement la phrase d hier")
      .toContain(':tt(schreibFehlerText(e)),"err")');
  });

  it("⑤ LA DETECTION EST LUE, PAS REFAITE", () => {
    const ligne = APP.split("\\n").filter((l) => l.includes("if(!e?.bereitsGemeldet)toast("))[0];
    expect(ligne, "l autorite est appelee").toContain("istRechtRefus(e)");
    expect(/42501/.test(ligne), "aucun code SQL ecrit ici").toBe(false);
    expect(/[^a-zA-Z]4\\d\\d[^a-zA-Z]/.test(ligne), "aucun code HTTP ecrit ici").toBe(false);
  });

  it("⑥ ET L AUTORITE DIT BIEN CE QU ON CROIT", () => {
    expect(istRechtRefus({ code: "42501" }), "42501 : refus de droit").toBe(true);
    expect(istRechtRefus({ message: "Keine Berechtigung, den Wochenplan zu lesen" }),
      "le texte aussi").toBe(true);
    expect(istRechtRefus({ status: 500 }), "une panne serveur n est pas un refus de droit").toBe(false);
    expect(istRechtRefus(null), "et rien n est rien").toBe(false);
  });
});
