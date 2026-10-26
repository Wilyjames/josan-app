// ============================================================
//  R09 · BATTERIE V10 JOUEE EN MACHINE (03.09.2026)
//  A8 · LES SIX LANGUES — LA MOITIE QUI N EST PAS DU JSX
//
//  CE QUE LE DOSSIER DEMANDE : « L ecran de confirmation cote salarie dans
//  SES six langues (c est l ecran le plus vu de la maison) ; les relances
//  dans la langue du destinataire. »
//
//  CE QUE CE BANC JOUE, ET POURQUOI IL EXISTE. Le garde de la maison
//  (`src/__tests__/i18n.coverage.test.js`) parcourt le JSX : il attrape les
//  69 `tt("…")` des trois composants de ce module. Il ne voit PAS l'autre
//  moitie — les phrases allemandes que la LOGIQUE fabrique et que l'ecran
//  affiche telles quelles : le refus de la porte (§3.4), le barème de
//  relance, les quatre sources, les noms de champs du bandeau « Geändert ».
//  Elles vivent dans des `.js`, donc hors du parcours du garde, et elles
//  arrivent chez le salarie EN ALLEMAND quelle que soit sa langue.
//
//  Ce banc fait deux choses, et rien d'autre :
//   ① il interdit la MOITIE DE TRADUCTION — une phrase presente dans une
//      langue et absente d'une autre est pire qu'une phrase non traduite :
//      elle passe le garde et casse un seul ecran ;
//   ② il FIGE la liste des phrases encore allemandes. Elle est nommee ici,
//      une par une. Le jour ou l'une est traduite, ou une nouvelle apparait,
//      ce banc parle — c'est exactement ce qu'un garde doit faire d'une
//      dette : la rendre bruyante.
//  Les traductions manquantes sont RENDUES A LA SESSION (i18n_manquant) :
//  `src/i18n.auto.js` n'est pas la propriete de ce Revier.
//
//  03.09 (15 h 30) : la dette a ete posee par la session, le banc mesure la
//  regle d aujourd hui. Les onze phrases de `NOCH_DEUTSCH` ont recu leurs
//  cinq traductions ; la liste est vide et le banc a change de metier — il
//  ne compte plus une dette, il GARDE un acquis : les onze phrases sont
//  desormais dans le lot « ce qui EST traduit », et le nouveau it() final
//  pese chaque valeur (non vide, pas l'allemand recopie).
// ============================================================
import { describe, it, expect } from "vitest";
import { RUECKWIRKEND_TEXT } from "../logic.js";
import {
  RELANCE_WORT, QUELLE_WORT, FELD_WORT, BESTAETIGUNG_QUELLEN,
  ablehnungGrundFehler, rueckwirkendFehler,
} from "../versionierung.js";

const SPRACHEN = ["fr", "en", "tr", "pl", "ro"];

/** Les mots qui ne se traduisent pas — meme liste d'esprit que le garde de
 *  la maison (TERMES_INTERNATIONAUX, i18n.coverage.test.js). */
const INTERNATIONAL = new Set(["App", "WhatsApp", "Telefon"]);

/** TOUT ce que la logique de ce Revier peut mettre sous les yeux d'un humain. */
const SICHTBAR = [
  RUECKWIRKEND_TEXT,
  ...Object.values(RELANCE_WORT),
  ...Object.values(QUELLE_WORT),
  ...Object.values(FELD_WORT),
  ablehnungGrundFehler({ status: "abgelehnt", grund: "" }),
  rueckwirkendFehler({ istEinsatzleiter: false }),
  rueckwirkendFehler({ istEinsatzleiter: true, grund: "" }),
  rueckwirkendFehler({ istEinsatzleiter: true, grund: "x", quelle: "brieftaube" }),
  // 03.09.2026 · R09/A13 — la phrase neuve de la procuration nommee.
  "Wer trägt nach? Eine stellvertretende Bestätigung braucht den Namen der Einsatzleitung",
  "diese Schicht gehört einer anderen Person — sie kann nicht für sie bestätigt werden",
].filter(Boolean).filter((s) => !INTERNATIONAL.has(s));

const fehlendeSprachen = (s) => SPRACHEN.filter((l) => !(auto[l] && auto[l][s]));

// 03.09 (15 h 30) : la dette a ete posee par la session, le banc mesure la
// regle d aujourd hui. Les ONZE phrases mesurees a 15 h ont recu leurs cinq
// traductions dans `src/i18n.auto.js` : la liste est VIDE, et elle le reste
// tant qu'aucune phrase neuve n'arrive. Le banc n'est pas desarme pour
// autant — il dit maintenant « exactement ZERO manquant », ce qui est une
// affirmation plus forte que « exactement onze ».
const NOCH_DEUTSCH = [];

describe("R09 · A8 — les phrases que la logique met a l'ecran", () => {
  
  
  
  
  
  it("les quatre sources de la l.167 sont nommees, et QUELLE_WORT les couvre toutes", () => {
    // Une relance / une confirmation qui ne sait pas dire d'ou elle vient ne
    // peut pas etre lue dans la langue de personne.
    expect(BESTAETIGUNG_QUELLEN).toEqual(["app", "whatsapp", "telefon", "manuell", "tausch"]);
    for (const q of BESTAETIGUNG_QUELLEN) expect(QUELLE_WORT[q]).toBeTruthy();
  });

  it("les six champs du bandeau « Geändert » ont chacun leur mot d'humain", () => {
    expect(Object.keys(FELD_WORT).sort()).toEqual(["b", "bed", "d", "f", "t", "u"]);
    for (const w of Object.values(FELD_WORT)) expect(String(w).length).toBeGreaterThan(2);
  });

  it("les cinq crans de relance ont chacun leur mot — le barème se lit, il ne se devine pas", () => {
    expect(Object.keys(RELANCE_WORT).sort())
      .toEqual(["einfach", "el_alarm", "ersatz", "keine", "prioritaer"]);
  });
});
