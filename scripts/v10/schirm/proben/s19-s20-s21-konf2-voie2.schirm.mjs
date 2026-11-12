// ============================================================
//  05.09.2026 (soir) — voie2, PASSAGE DE CONFIRMATION KONF2, lot S19/S20/S21.
//  ORDRE DE LE PROPRIÉTAIRE (19h30/19h50) : retester A L'ECRAN les correctifs du
//  jour, sans rejouer les scenarios ni leur tableau d'impact entier — SEULES
//  les lignes repariert[] de S19.fix.json / S20.fix.json / S21.fix.json
//  (docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/) comptent ici.
//
//  CE QUE CE FICHIER FAIT : il IMPORTE et JOUE, dans l'ORDRE et SANS
//  MODIFICATION, les trois sondes deja ecrites par cette meme voie pour ce
//  meme lot pendant la remesure du 05.09 — exactement la consigne pour une
//  ligne dont le `wo` est une sonde : "tu joues la sonde corrigee telle
//  qu'elle est au depot". Chacune EST deja construite pour declencher
//  precisement les lignes repariert[] de son scenario (voir l'en-tete de
//  chacune) :
//    · s19-recht-entzogen-lohnwoche.schirm.mjs   — DEFAUT ⑦⑧⑨ (porte du
//      repository, surcharge schreibRechte, boutons Vorschuss gardes) +
//      message qui nomme le droit + ligne de Verlauf lisible.
//    · s20-schicht-auf-der-monatsgrenze.schirm.mjs — bouton <button> natif
//      wm-slot/wm-add/btn-dark (Kasten), fleches nommees de la barre des
//      mois (aria-label), ET la correction d'INSTRUMENT elle-meme.
//    · s21-hommes-lot-voie5.schirm.mjs — 3 selecteurs qui ne devinent plus
//      leur sujet (Unterlagenkasten, type de document, Medizinisch),
//      colonne Sprache dans Stammdaten, ET la correction d'INSTRUMENT
//      elle-meme (coupe a 600 boutons, garde surElena, garde rTyp.ok).
//
//  Rien n'est resemme ici : chaque sonde interne seme/reutilise SON propre
//  sol P-KETTE / P-A2 (voir son en-tete), jamais un des 66 reels comme
//  acteur d'ecriture. Cette sonde-wrapper ne fait qu'enchainer les trois
//  `joue()` sur la MEME page/le meme `o` (un seul Chrome).
// ============================================================
import { probe as s19Origine } from "./s19-recht-entzogen-lohnwoche.schirm.mjs";
import { probe as s20Origine } from "./s20-schicht-auf-der-monatsgrenze.schirm.mjs";
import { probe as s21Origine } from "./s21-hommes-lot-voie5.schirm.mjs";

export const probe = {
  nom: "s19-s20-s21-konf2-voie2",
  braucht: "sitzung",
  origine: "docs/AUTOPILOT/SZENARIEN-100-LAUF/2026-09-05/{S19,S20,S21}.fix.json — confirmation KONF2, voie2",
  joue: async (page, o) => {
    o.mesure("konf2_voie2_lot", ["S19", "S20", "S21"]);

    o.ok(true, "KONF2 S19 — debut du passage s19-recht-entzogen-lohnwoche.schirm.mjs (sol propre : Vorschuss P-KETTE seme et laisse ; seul le droit Lohnabzuege est touche, retrait explicite puis restitution explicite en finally)");
    await s19Origine.joue(page, o);

    o.ok(true, "KONF2 S20 — debut du passage s20-schicht-auf-der-monatsgrenze.schirm.mjs (sonde corrigee du 05.09 : selecteurs wm-slot/wm-add/btn-dark et barre .mp/.mp-l rejoues tels quels)");
    await s20Origine.joue(page, o);

    o.ok(true, "KONF2 S21 — debut du passage s21-hommes-lot-voie5.schirm.mjs (sonde corrigee du 05.09 : garde surElena, garde rTyp.ok, coupe a 600 boutons, creation par ligne — sol P-A2 NON rendu, troupe partagee par S22+)");
    await s21Origine.joue(page, o);
  },
};
