// ============================================================
//  TUTORIAL · LA VRAIE FONCTION DE TRADUCTION, ET LA LISTE QUI RESTE BRANCHÉE.
//
//  CE BANC NE REFAIT PAS LA LISTE DES TEXTES. Elle existe une seule fois, dans
//  `scripts/tutorial/texte.mjs`, et c'est elle que lit déjà le banc du moteur
//  (`tutorial-moteur-monde-chapitres.test.js`, cas des six langues). Une
//  seconde liste finirait par diverger de la première, et le jour où elles ne
//  diraient plus la même chose personne ne saurait laquelle a tort. On importe
//  donc `tutorialTexte()`.
//
//  CE QU'IL AJOUTE, et il n'ajoute que cela :
//
//   ① IL APPELLE LA FONCTION DE TRADUCTION DE L'ÉCRAN, au lieu de vérifier
//     qu'une clé se trouve dans un fichier. Les deux ne disent pas la même
//     chose : une clé rangée dans le mauvais bloc de langue EXISTE sans jamais
//     sortir, et `uebersetzungenEinmischen` doit avoir eu lieu pour que le
//     tableau auto réponde. Ce qui compte n'est pas qu'une chaîne soit écrite
//     quelque part, c'est que `tt()` la rende.
//
//   ② IL RELIT LA LISTE DES CHAMPS CHEZ LE JOUEUR. Une règle juste que rien
//     n'appelle ne garde rien : si quelqu'un affiche demain un champ `hinweis`
//     de plus, `texte.mjs` l'ignorerait en silence et les deux bancs
//     resteraient verts. On lit donc les champs que les écrans passent à `tt()`
//     et on exige que `texte.mjs` les connaisse.
//
//  CE QUI L'A FAIT ÉCRIRE, pour que personne ne le réécrive par erreur. Le
//  garde général des traductions (`src/__tests__/i18n.logik.test.js`) cherche
//  les textes dans le SOURCE avec deux expressions régulières, et la seconde
//  exige la chaîne suivie de la fin de ligne. Mesuré le 02.10 sur les trois
//  chapitres : 27 phrases vues sur 83, parce que « satz: "…" }, » met la phrase
//  et l'accolade sur la même ligne et qu'une chaîne de « merke: [ … ] » n'a pas
//  de nom de champ devant elle. Cette régex n'a PAS été élargie, et c'est
//  volontaire : elle balaie tout `src/`, et l'élargir ferait rougir des
//  fichiers qui ne sont pas de l'écran. Le Tutorial est gardé ici, par ses
//  objets, où la mise en page ne peut rien cacher.
//
//  ET IL SE GARDE DE DEVENIR MUET : un banc qui parcourt zéro phrase est vert.
//  Un témoin positif, un témoin NÉGATIF qui doit échouer à traduire, et un
//  plancher sur le nombre de phrases vues.
// ============================================================
import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { tutorialTexte } from "../../../../scripts/tutorial/texte.mjs";
import auto from "../../../i18n.auto.js";
import { ttFor, uebersetzungenEinmischen } from "../../../i18n.js";

/** Les cinq langues que la maison tient à côté de l'allemand. */
const LANGUES = ["fr", "en", "tr", "pl", "ro"];

/**
 *  LES MOTS QUI S'ÉCRIVENT PAREIL, NOMMÉS UN PAR UN AVEC LEUR RAISON.
 *
 *  Ce banc juge « traduit » par « ce que `tt()` rend diffère de l'allemand ».
 *  C'est juste pour une phrase, et faux pour un mot international : « Tutorial »
 *  s'écrit ainsi en français, en anglais et en roumain, et « Administrator »
 *  en polonais. Les déclarer absents serait un faux rouge, et relever le
 *  critère (par exemple « au moins la moitié des phrases ») lui ferait perdre
 *  ses dents sur TOUT le Tutorial.
 *
 *  ON NOMME DONC LE MOT, avec sa langue et son motif, comme le fait
 *  `MOTS_LEGITIMES` de la digue n337. Un mot nommé ne perd ses dents que sur
 *  lui-même ; toute ligne ajoutée ici porte son motif écrit.
 */
// 02.10.2026 · Wortlaut 373 : la feuille affiche désormais le MODULE de chaque
// chapitre, et deux noms de module sont des mots internationaux. « Profil »
// s'écrit ainsi en français, en turc, en polonais et en roumain ; « Audit » en
// français, en anglais et en roumain. Leurs traductions sont au dictionnaire et
// valent exactement ce mot ; ce n'est pas un oubli. « Plan », nom du module du
// Wochenplan, s'écrit aussi ainsi en anglais.
const GLEICHLAUT = {
  // « Tutorial » est le mot employé tel quel dans ces trois langues.
  fr: new Set(["Tutorial", "Profil", "Audit"]),
  en: new Set(["Tutorial", "Audit", "Plan"]),
  ro: new Set(["Tutorial", "Profil", "Audit"]),
  tr: new Set(["Profil"]),
  // « Administrator » s'écrit de la même façon en polonais.
  pl: new Set(["Administrator", "Profil"]),
};
const gleichlautErlaubt = (lg, t) => (GLEICHLAUT[lg] || new Set()).has(t);

let TEXTE = null;
beforeAll(async () => {
  // Le tableau auto n'est pas fusionné tout seul dans un banc : la maison
  // expose la porte exprès pour cela, et elle est idempotente.
  uebersetzungenEinmischen(auto);
  TEXTE = await tutorialTexte();
});

describe("Tutorial · le banc peut crier, et il le prouve avant de juger", () => {
  it("témoin POSITIF : la fonction de traduction de l'écran répond", () => {
    expect(ttFor("fr", "Montag")).toBe("Lundi");
    // Et elle répond aussi pour une clé du tableau AUTO, qui n'arrive qu'après
    // la fusion : sans cette ligne, ce banc pourrait être vert sur un
    // dictionnaire à moitié chargé, et c'est exactement ce qu'il surveille.
    expect(ttFor("pl", "Kosten und Erlös einer Baustelle lesen"))
      .not.toBe("Kosten und Erlös einer Baustelle lesen");
  });

  it("témoin NÉGATIF : une phrase que personne n'a traduite se rend telle quelle", () => {
    // Si cette attente tombait, `ttFor` inventerait des traductions et tout le
    // reste de ce fichier ne prouverait plus rien.
    const inventee = "Ein Satz den niemand jemals übersetzt hat, und niemand sollte.";
    for (const lg of LANGUES) expect(ttFor(lg, inventee)).toBe(inventee);
  });

  it("la liste unique rend vraiment des phrases, et elles sont toutes du texte", () => {
    // UN PLANCHER, parce qu'un banc qui parcourt zéro phrase est vert. Le
    // nombre est bas exprès : il garde contre le vide, pas contre la croissance.
    expect(TEXTE.length, "scripts/tutorial/texte.mjs ne rend presque rien").toBeGreaterThan(80);
    const creux = TEXTE.filter((t) => typeof t !== "string" || !t.trim());
    expect(creux, "la liste porte une entree vide ou absente").toEqual([]);
  });
});

describe("Tutorial · chaque phrase affichée SORT du dictionnaire", () => {
  for (const lg of LANGUES) {
    it(`aucune phrase ne reste en allemand en « ${lg} »`, () => {
      // La différence avec une recherche de clé : ici c'est `tt()` qui parle.
      const manquantes = TEXTE
        .filter((t) => ttFor(lg, t) === t && !gleichlautErlaubt(lg, t))
        .map((t) => t.slice(0, 64));
      expect(manquantes, `phrases que tt() rend en allemand (${lg}) :\n  ` + manquantes.join("\n  "))
        .toEqual([]);
    });
  }

  it("la liste des mots identiques ne peut jamais avaler une PHRASE", () => {
    // UNE LISTE D'EXCLUSION DEVIENT UN TROU si rien ne la borne. Deux bornes :
    // un seul mot, et pas de ponctuation. « Tutorial » peut y entrer, « Wähle
    // zuerst die Baustelle » ne pourra jamais.
    for (const [lg, mots] of Object.entries(GLEICHLAUT)) {
      for (const m of mots) {
        expect(m.split(/\s+/).length, `${lg} : « ${m} » n'est pas un seul mot`).toBe(1);
        expect(/[.,;:!?]/.test(m), `${lg} : « ${m} » porte de la ponctuation`).toBe(false);
      }
    }
  });

  it("et chaque mot nommé est encore VRAI : sinon la ligne se retire", () => {
    // Une exception périmée est une dent en moins pour rien. Si la maison
    // traduit un jour « Tutorial » en français, cette attente tombe et on vient
    // retirer la ligne — au lieu de la laisser couvrir autre chose.
    const morts = [];
    for (const [lg, mots] of Object.entries(GLEICHLAUT)) {
      for (const m of mots) {
        if (!TEXTE.includes(m)) morts.push(`${lg} : « ${m} » n'est plus affiche par le Tutorial`);
        else if (ttFor(lg, m) !== m) morts.push(`${lg} : « ${m} » est maintenant traduit`);
      }
    }
    expect(morts, `lignes a retirer de GLEICHLAUT : ${morts.join(" | ")}`).toEqual([]);
  });

  it("et aucune traduction n'est vide : une chaîne vide efface la phrase", () => {
    const vides = [];
    for (const lg of LANGUES) {
      for (const t of TEXTE) {
        const u = ttFor(lg, t);
        if (typeof u !== "string" || !u.trim()) vides.push(`${lg} · ${t.slice(0, 48)}`);
      }
    }
    expect(vides).toEqual([]);
  });
});

// ============================================================
//  LE DÉCLENCHEUR QUI NE DOIT PAS MANQUER. `texte.mjs` nomme les champs qu'il
//  relève un par un. Rien ne l'avertit le jour où un écran affiche un champ de
//  plus : sa liste resterait juste pour les anciens champs et muette sur le
//  nouveau. On lit donc les champs CHEZ LE JOUEUR et on exige que la liste les
//  connaisse.
// ============================================================
const JOUEURS = ["TutorialSpieler.jsx", "TutorialStart.jsx", "TutorialHost.jsx"];
const WURZEL = process.cwd();
const lire = (rel) => fs.readFileSync(path.resolve(WURZEL, rel), "utf8");

describe("Tutorial · la liste unique reste branchée sur le joueur", () => {
  it("tout champ qu'un écran traduit est relevé par texte.mjs", () => {
    const quelle = lire("scripts/tutorial/texte.mjs");
    const vus = new Set();
    for (const f of JOUEURS) {
      const src = lire(path.join("src/modules/tutorial", f));
      // `tt(kapitel.titel)`, `tt(k.wozu)`, `tt(schritt.satz)`, `tt(profilText.name)`
      for (const m of src.matchAll(/tt\((?:kapitel|schritt|k|profilText|p)\.([a-zA-Z]+)\)/g)) vus.add(m[1]);
      // `kapitel.merke.map(…)` et `(kapitel.fehler || []).length`
      for (const m of src.matchAll(/(?:kapitel|k|profilText|p)\.([a-zA-Z]+)\.map\(/g)) vus.add(m[1]);
      for (const m of src.matchAll(/\((?:kapitel|k|profilText|p)\.([a-zA-Z]+)\s*\|\|\s*\[\]\)/g)) vus.add(m[1]);
    }
    // Ce garde ne prouverait rien s'il ne lisait aucun champ.
    expect(vus.size, "aucun champ lu chez le joueur : la lecture a cesse de marcher").toBeGreaterThan(3);
    // Les champs de navigation ne sont pas du texte : les traduire casserait
    // l'écran, et aucun écran ne les passe à `tt()`.
    const oublies = [...vus].filter((f) => !new RegExp(`\\b${f}\\b`).test(quelle));
    expect(oublies, `des ecrans traduisent des champs que texte.mjs ne releve pas : ${oublies.join(", ")}`)
      .toEqual([]);
  });

  it("les lignes de métier d'un profil sont bien celles que l'écran lit", () => {
    // `zeilen` passe par une variable locale (`const zeilen = …`), donc la
    // lecture ci-dessus ne peut pas l'attraper. On la vérifie en clair plutôt
    // que de la supposer.
    const src = lire("src/modules/tutorial/TutorialStart.jsx");
    expect(src.includes("profilText.zeilen"), "l'ecran ne lit plus les lignes de metier").toBe(true);
    expect(src.includes("zeilen.map("), "les lignes de metier ne sont plus affichees").toBe(true);
    expect(lire("scripts/tutorial/texte.mjs").includes("zeilen"),
      "texte.mjs ne releve plus les lignes de metier").toBe(true);
  });

  it("et les trois écrans que texte.mjs lit sont bien les trois qui existent", () => {
    const quelle = lire("scripts/tutorial/texte.mjs");
    for (const f of JOUEURS) {
      expect(quelle.includes(f), `texte.mjs ne lit pas ${f}`).toBe(true);
    }
    const dossier = fs.readdirSync(path.resolve(WURZEL, "src/modules/tutorial"))
      .filter((f) => f.endsWith(".jsx"));
    // UN QUATRIÈME ÉCRAN APPARAÎTRAIT ICI. `texte.mjs` nomme ses trois fichiers
    // en dur ; un écran de plus passerait inaperçu, et ses phrases avec lui.
    expect(dossier.sort(), `un ecran du Tutorial n'est releve par personne : ${dossier.join(", ")}`)
      .toEqual([...JOUEURS].sort());
  });
});
