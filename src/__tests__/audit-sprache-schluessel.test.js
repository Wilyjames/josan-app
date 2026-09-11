// ============================================================
//  AUDIT · UNE CLEF i18n EST DU TEXTE ALLEMAND
//  (ordre de Wilfrid du 11.09.2026 : « examiner toute l'app pour voir des
//   erreurs et les corriger ».)
//
//  LE MÉCANISME, ET POURQUOI IL N'Y AVAIT AUCUN GARDE-FOU. Dans cette
//  maison, `tt("…")` prend en ARGUMENT le texte allemand lui-même : la
//  clef EST la phrase que lit un germanophone. En allemand — la langue par
//  défaut, celle de l'immense majorité des écrans — `tt` rend la clef
//  telle quelle, sans jamais consulter le dictionnaire. Une clef écrite
//  dans une autre langue est donc affichée dans cette autre langue, et
//  aucune traduction ne peut la rattraper : il n'y a rien à traduire, la
//  chaîne est déjà « la bonne ».
//
//  PIRE QUE L'AFFICHAGE : LES CINQ TRADUCTIONS EN DÉCOULENT. Le script
//  `scripts/complete-i18n.cjs` traduit À PARTIR DE LA CLEF. Une clef
//  française produit donc cinq traductions faites depuis du français, et
//  les machines s'y trompent. Mesuré le 11.09 sur les trois clefs
//  trouvées :
//
//    « Sortie d'usine »            → tr « Bir çeşit çeşit » (une sorte de sorte)
//    « REMONTÉES AUS DEN ABTEILUNGEN » → pl « ZDALNI Z WYDZIAŁÓW » (les
//                                     gens à distance) ; tr même contresens
//    « Keine Remontées. »          → pl « Żadnych remontowców. » (aucun
//                                     ouvrier de rénovation)
//
//  Un Polonais et un Turc lisaient, sur l'écran du Statistiker, une phrase
//  qui ne parle pas de ce que la section montre. Les trois défauts sont
//  réparés (DiagnoseView.jsx, StatistikBereich.jsx) ; ce banc est la
//  garde qui empêche le quatrième.
//
//  CE QUE LE BANC MESURE, ET SA LIMITE. Il ne sait pas reconnaître
//  « l'allemand » : il cherche deux marques qui n'existent PAS dans
//  l'orthographe allemande — l'élision à l'apostrophe (d', l', qu', n',
//  s', j', c', m', t') et les accents français (é è ê ë à â ç ù û ô î œ).
//  L'allemand écrit ä ö ü ß, jamais ceux-là. C'est donc un détecteur de
//  FRANÇAIS, pas un juge de langue : il ne verra ni un mot anglais ni un
//  mot polonais glissé dans une clef. Il attrape la faute qui s'est
//  vraiment produite ici, et il le dit.
//
//  LE MOT QUI RESTE, ET QUI EST UNE DÉCISION. « Barème » est employé
//  exprès par la maison (BaremEditor, baremRepository, STRATEGIE…) et il
//  est traduit dans les cinq langues avec du sens (« Ranking scale »,
//  « Değerlendirme ölçeği », « Skala oceny »). Il est donc TOLÉRÉ ici,
//  nommément, et la question — garder ce mot français dans l'interface
//  allemande, ou dire « Bewertungsschema » — est consignée pour Wilfrid
//  (BEFUNDE.jsonl, classe D). Toute autre clef française fait rougir.
//
//  Ce banc ne lit que des fichiers. Aucun réseau, aucune écriture.
// ============================================================
import { describe, it, expect } from "vitest";
import auto from "../i18n.auto.js";

const LANGUES = ["fr", "en", "tr", "pl", "ro"];

/** Élision à l'apostrophe — inconnue de l'orthographe allemande. */
const ELISION = /(?:^|[\s(«"'])(?:d|l|qu|n|s|j|c|m|t)['’](?=[a-zA-ZàâéèêîôûùÀÂÉÈÊÎÔÛÙ])/;
/** Accents français — l'allemand n'écrit que ä ö ü ß. */
const ACCENT_FR = /[éèêëàâçùûôîœÉÈÊËÀÂÇÙÛÔÎŒ]/;

/** Mots français employés EXPRÈS, et traduits avec du sens dans les cinq
 *  langues. Chacun est une décision, pas un oubli : la liste est nommée
 *  pour que l'ajout d'un sixième soit un geste conscient. */
const TOLERE = [/Barème/];

const clefsFrancaises = () => Object.keys(auto.fr).filter((k) => {
  if (TOLERE.some((re) => re.test(k))) return false;
  return ELISION.test(k) || ACCENT_FR.test(k);
});

describe("AUDIT · aucune clef i18n n'est écrite en français", () => {
  it("le dictionnaire porte les cinq langues, et rien ne leur manque", () => {
    const union = new Set();
    for (const l of LANGUES) for (const k of Object.keys(auto[l])) union.add(k);
    for (const l of LANGUES) {
      const absentes = [...union].filter((k) => !(k in auto[l]));
      expect(absentes.slice(0, 8), l + " : " + absentes.length + " clefs sans traduction").toEqual([]);
    }
  });

  it("une clef allemande ne porte ni élision ni accent français", () => {
    const mauvaises = clefsFrancaises();
    expect(mauvaises,
      "clef(s) affichée(s) telles quelles au lecteur allemand, et traduites DEPUIS le français : "
      + mauvaises.map((k) => JSON.stringify(k)).join(" · ")).toEqual([]);
  });

  it("les trois clefs réparées le 11.09 ne reviennent pas", () => {
    const mortes = [
      "Sortie d'usine",
      "REMONTÉES AUS DEN ABTEILUNGEN",
      "Keine Remontées.",
      "DATEV Lohn-Récap je Mitarbeiter (Stunden & Bruttolohn)",
      "Der Statistiker bleibt flexibel: eigene Kosten und freie Kategorien zusätzlich zu den Remontées aus den Abteilungen.",
    ];
    for (const l of LANGUES) for (const m of mortes)
      expect(auto[l][m], l + " porte encore la clef française " + JSON.stringify(m)).toBeUndefined();
  });

  it("et leurs remplaçantes allemandes disent quelque chose dans les cinq langues", () => {
    const neuves = [
      "Werksreset",
      "KOSTEN AUS DEN ABTEILUNGEN",
      "Keine Kosten aus den Abteilungen.",
      "DATEV Lohn-Übersicht je Mitarbeiter (Stunden & Bruttolohn)",
      "Der Statistiker bleibt flexibel: eigene Kosten und freie Kategorien zusätzlich zu den Kosten aus den Abteilungen.",
    ];
    for (const n of neuves) {
      for (const l of LANGUES) {
        const v = auto[l][n];
        expect(typeof v, l + " · " + JSON.stringify(n)).toBe("string");
        expect(v.length, l + " · " + JSON.stringify(n) + " : traduction vide").toBeGreaterThan(0);
        // une traduction qui recopie la clef n'en est pas une, pour une PHRASE
        if (n.includes(" ")) expect(v, l + " · " + JSON.stringify(n) + " : non traduite").not.toBe(n);
      }
    }
  });
});
