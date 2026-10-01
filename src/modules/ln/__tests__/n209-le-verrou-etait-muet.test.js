// n°209 — UN VERROU MUET N EST PAS UN VERROU JUSTE
//
// La regle « on ne refuse pas un document qu on n a pas ouvert » est saine, et
// les deux surfaces de controle la portent. Mais dans la table `Klassisch`
// (`src/legacy/App.jsx`), les handlers `pruefen` et `ablehnen` commencent par
//     if (lnMustRead(r)) return toast("Bitte zuerst den Nachweis oeffnen");
// alors que leur SEUL declencheur est rendu `disabled={lnMustRead(r)}`.
// Un bouton desactive n emet pas de clic : l explication etait ecrite, calculee
// et STRUCTURELLEMENT INATTEIGNABLE. Famille (ii) — une valeur que personne ne
// lit. L utilisateur voyait un bouton mort, sans un mot.
//
// Le voisin correct existait deja trois fichiers plus loin :
// `LnManagementView.jsx:351` affiche « zuerst oeffnen » en ambre des que
// `mussOeffnen(e)` est vrai. Le correctif reprend SA convention.
//
// Reference : decision du 09.08 — « un refus exige son motif ». Elle ne vaut
// pas que pour les refus qu on adresse a un salarie : elle vaut aussi pour les
// refus que l interface s adresse a elle-meme.

import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

import { ungeleseneDateien, entscheidungGesperrt } from "../management.js";
import DICT from "../../../i18n.auto.js";

const RACINE = join(dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

/** Le texte source sans ses commentaires — un banc qui casse quand on
 *  documente apprend a ne plus documenter. */
function sansCommentaires(rel) {
  return readFileSync(join(RACINE, rel), "utf8")
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/^[ \t]*\/\/.*$/gm, " ");
}

/** Les balises <button ...> completes, attributs compris. */
function boutons(src) {
  return src.match(/<button\b[^>]*>/g) || [];
}

describe("n209 — UNIT : un bouton verrouille dit pourquoi", () => {
  it("aucun bouton de decision LN n est desactive sans porter son motif", () => {
    const src = sansCommentaires(join("legacy", "App.jsx"));
    // 01.10.2026 · E3 cable (update 11) — CE BANC EST ETENDU, PAS AFFAIBLI.
    // Les deux boutons portent desormais DEUX verrous : `lnMustRead(r)`
    // (n°209) et `nurLesen` (Klassisch devenu une vue de lecture, decision 15
    // du concept E3). Le motif reste donc exige, et on exige EN PLUS que le
    // `title` nomme CHACUN des deux : un second verrou qui s abriterait
    // derriere la phrase du premier serait exactement le tort de n°209, en
    // plus discret — l utilisateur lirait « ouvrir le Nachweis d abord » et
    // ouvrirait pour rien, puisque c est la lecture seule qui le bloque.
    const verrouilles = boutons(src).filter((b) => /disabled=\{[^}]*lnMustRead\(/.test(b));

    // La porte existe bien a deux endroits : verifier et refuser.
    expect(verrouilles.length).toBe(2);

    const muets = verrouilles.filter((b) => !/\btitle=/.test(b));
    expect(muets).toEqual([]);

    // Chaque verrou nomme dans `disabled` doit se retrouver dans `title`.
    for (const b of verrouilles) {
      const dis = (b.match(/disabled=\{([^}]*)\}/) || [])[1] || "";
      const titre = (b.match(/title=\{((?:[^{}]|\{[^{}]*\})*)\}/) || [])[1] || "";
      if (/\bnurLesen\b/.test(dis)) {
        expect(titre, `le verrou « nurLesen » est muet dans ${b}`).toMatch(/\bnurLesen\b/);
      }
      if (/lnMustRead\(/.test(dis)) {
        expect(titre, `le verrou « lnMustRead » est muet dans ${b}`).toMatch(/lnMustRead\(/);
      }
    }
  });

  it("la table Klassisch rend l indice visible, pas seulement un attribut", () => {
    const src = sansCommentaires(join("legacy", "App.jsx"));
    // Un `title` ne se voit qu au survol : la souris n existe pas sur mobile.
    // Le voisin correct affiche un texte. On exige le meme.
    expect(src).toMatch(/lnMustRead\(r\)\s*&&\s*<span[^>]*>[^<]*zuerst öffnen/);
  });

  it("le voisin dont on a repris la convention ne l a pas perdue", () => {
    const src = sansCommentaires(join("modules", "ln", "components", "LnManagementView.jsx"));
    expect(src).toMatch(/mussOeffnen\(e\)\s*&&\s*<span/);
    expect(src).toMatch(/zuerst öffnen/);
  });
});

describe("n209 — KETTE : la porte, le motif et les cinq langues", () => {
  // Sens 1 — AMONT : la regle du module LN decide bien du verrou que l ecran
  // affiche. Si `entscheidungGesperrt` cessait d etre vrai sur un fichier non
  // lu, l indice de l ecran deviendrait un mensonge.
  it("le module LN ferme la porte tant qu un depot n a pas ete ouvert", () => {
    const eintrag = { rec: { dateien: [{ fileId: "f1", fname: "LN_a.png" }, { fileId: "f2", fname: "LN_b.png" }] } };

    expect(entscheidungGesperrt(eintrag, new Set())).toBe(true);
    expect(ungeleseneDateien(eintrag, new Set()).length).toBe(2);

    // Ouvrir UN seul des deux ne suffit pas : la porte reste fermee.
    expect(entscheidungGesperrt(eintrag, new Set(["f1"]))).toBe(true);
    expect(ungeleseneDateien(eintrag, new Set(["f1"])).map((d) => d.fileId)).toEqual(["f2"]);

    // Tout ouvert : la porte s ouvre.
    expect(entscheidungGesperrt(eintrag, new Set(["f1", "f2"]))).toBe(false);
    expect(ungeleseneDateien(eintrag, new Set(["f1", "f2"]))).toEqual([]);
  });

  it("un Nachweis sans fichier ne verrouille rien — on ne bloque pas sur du vide", () => {
    expect(entscheidungGesperrt({}, new Set())).toBe(false);
    expect(entscheidungGesperrt({ rec: { dateien: [] } }, new Set())).toBe(false);
  });

  // Sens 2 — AVAL : le motif que l ecran affiche doit exister dans les cinq
  // langues. Un verrou qui ne parle qu allemand reste muet pour la moitie des
  // equipes (I6). On mesure les DEUX chaines que le correctif consomme.
  it("les deux phrases du verrou sont livrees dans les cinq langues", () => {
    const attendues = ["zuerst öffnen", "Bitte zuerst den Nachweis öffnen"];
    const autres = Object.keys(DICT);

    // fr · en · tr · pl · ro — l allemand est la source, il n a pas d entree.
    expect(autres.sort()).toEqual(["en", "fr", "pl", "ro", "tr"]);

    for (const phrase of attendues) {
      for (const lang of autres) {
        const trad = DICT[lang] && DICT[lang][phrase];
        expect(trad, `${phrase} manque en ${lang}`).toBeTruthy();
        expect(trad, `${phrase} non traduit en ${lang}`).not.toBe(phrase);
      }
    }
  });
});
