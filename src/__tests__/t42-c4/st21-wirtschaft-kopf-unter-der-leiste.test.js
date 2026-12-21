// ============================================================
//  14.11.2026 · M1.allumage · TRAIN 42 · ST-21 (couloir C4) — ROUGE D'ABORD.
//
//  L'ITEM (registre TRAIN-42, l.98) : « `.wis-kopf` (Wirtschaft) colle à 0 sous un fil à 3 niveaux ».
//
//  CE QUE J'AI MESURÉ, et qui corrige l'item sur deux points (sonde
//  scripts/css-mobil/wirtschaft-kopf-klebt.mjs, Chromium du conteneur, monde du banc) :
//   ① le fil de cet écran a DEUX niveaux, pas trois — le défaut n'attend pas le troisième ;
//   ② l'en-tête n'est pas « décalé », il est INVISIBLE : il colle à 0, la .mainbar occupe 0→57,
//      et `document.elementFromPoint` au milieu de son bord haut rend `header.mainbar`.
//      Le choix du chantier, la complétude et le verdict — les trois choses que le commentaire
//      de styles.js l.13718-13721 promet de garder sous les yeux — sont sous la barre.
//
//  LA CORRECTION, UNE LIGNE REMPLACÉE, 0 INSERTION : la maison a DÉJÀ la variable et DÉJÀ la règle.
//  `src/styles/refonte/kopf.js` l.131 pose `top:var(--rf-kopf-unten)` sur `:is(.schirm-kopf,.ze-filter)`
//  — les quatre écrans qui avaient le même défaut (LN-Dossier, Zeiterfassung, Funktionsliste,
//  Berichtleser). `.wis-kopf` a simplement été oublié dans cette liste. On l'y met.
//
//  DEUX PIÈGES PAYÉS EN MESURANT, ÉPINGLÉS ICI POUR QU'ILS NE REVIENNENT PAS :
//   ⓐ la ligne doit RESTER dans `@media screen and (min-width:1300px)`. Posée à la racine, sous
//     1300 px `--rf-kopf-unten` n'existe pas, `top:var(--rf-kopf-unten)` devient invalide et `top`
//     retombe à `auto` : l'en-tête ne colle plus DU TOUT. Mesuré : 1280 et 1024 passaient de
//     « recouvert » à « ne colle plus ». La correction évidente était pire que le défaut.
//   ⓑ `kopf.js` a un plafond « aucun !important » (banc p0). La ligne gagne par la seule
//     spécificité, et le témoin la pose sans !important pour le prouver.
//
//  HORS PORTÉE, MESURÉ ET DIT, PAS CORRIGÉ ICI (ce n'est pas ST-21, et personne ne me l'a demandé) :
//   · sous 1300 px, même recouvrement de 57 px — mais les quatre frères de `.wis-kopf` y sont
//     logés à la même enseigne : c'est l'état de la maison, pas un trou de cet item ;
//   · au téléphone (430, 390), `.wis-kopf` ne colle pas du tout (wisTop −644), et `div.content`
//     est en `overflow-x:clip` dans ses ancêtres.
// ============================================================
import { describe, it, expect } from "vitest";
import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const W = resolve(dirname(fileURLToPath(import.meta.url)), "../../..");
const KOPF = readFileSync(resolve(W, "src/styles/refonte/kopf.js"), "utf8");
const STYLES = readFileSync(resolve(W, "src/styles.js"), "utf8");
const lies = (p) => JSON.parse(readFileSync(resolve(W, p), "utf8"));

/** Le bloc de texte d'une @media, depuis son ouverture jusqu'à l'accolade qui l'équilibre. */
function mediaBlock(src, kopfZeile) {
  const i = src.indexOf(kopfZeile); if (i < 0) return "";
  let n = 0, j = src.indexOf("{", i);
  for (let k = j; k < src.length; k++) {
    if (src[k] === "{") n++; else if (src[k] === "}") { n--; if (!n) return src.slice(j + 1, k); }
  }
  return "";
}
const BLOC1300 = mediaBlock(KOPF, "@media screen and (min-width:1300px)");

describe("ST-21 · l'en-tête de Wirtschaft se pose sous la barre, il ne passe plus dessous", () => {
  it("⓪ les deux feuilles se CHARGENT — un banc qui lit du texte ne voit pas une erreur de syntaxe", () => {
    // PAYÉ EN POSANT LA LIGNE : mon commentaire de fin de ligne contenait des accents graves.
    // kopf.js et styles.js sont des gabarits JS (template literals) : un accent grave FERME la
    // chaîne. Le fichier ne se compilait plus, six bancs voisins tombaient à la compilation —
    // et ces dix cas-ci restaient VERTS, parce qu'ils lisent le fichier comme du texte.
    // Depuis : on importe vraiment les deux feuilles. Jamais d accent grave ni de ${…} dans un
    // commentaire pose dans ces fichiers.
    return Promise.all([import("../../styles/refonte/kopf.js"), import("../../styles.js")]).then(([k, s]) => {
      expect(typeof k.REFONTE_KOPF_CSS, "kopf.js exporte bien son CSS").toBe("string");
      expect(k.REFONTE_KOPF_CSS, "et la regle de ST-21 y est, une fois le gabarit calcule").toContain(".wis-kopf){top:var(--rf-kopf-unten)}");
      expect(Object.keys(s).length, "styles.js se charge").toBeGreaterThan(0);
    });
  });

  it("① la règle qui décale les en-têtes d'écran nomme .wis-kopf", () => {
    const m = KOPF.match(/>\.content :is\(([^)]*)\)\{top:var\(--rf-kopf-unten\)\}/);
    expect(m, "la règle :is(...){top:var(--rf-kopf-unten)} doit exister dans kopf.js").toBeTruthy();
    const noms = m[1].split(",").map((s) => s.trim());
    expect(noms, "elle liste déjà ses quatre frères").toContain(".schirm-kopf");
    expect(noms, "elle liste déjà ses quatre frères").toContain(".ze-filter");
    expect(noms, "et .wis-kopf doit y être : c'est tout ST-21").toContain(".wis-kopf");
  });

  it("② elle vit dans @media(min-width:1300px) — sinon la variable n'existe pas et top retombe à auto", () => {
    expect(BLOC1300, "le bloc @media(min-width:1300px) doit se lire").not.toBe("");
    expect(BLOC1300, "--rf-kopf-unten est défini là, et nulle part ailleurs").toContain("--rf-kopf-unten:calc(");
    expect(BLOC1300, "la règle doit être DANS ce bloc").toMatch(/>\.content :is\([^)]*\.wis-kopf[^)]*\)\{top:var\(--rf-kopf-unten\)\}/);
  });

  it("③ aucun !important dans le CSS de kopf.js (plafond de la feuille, banc p0)", () => {
    // LE PLAFOND PORTE SUR LE CSS, PAS SUR LA PROSE. Premiere version de ce cas : je cherchais
    // « !important » dans tout le fichier et il rougissait — les deux occurrences sont dans
    // l'en-tete de commentaire, qui ENONCE la regle (« aucun !important »). Un banc qui rougit
    // sur sa propre citation est un faux rouge : on retire les commentaires avant de chercher.
    const css = KOPF.replace(/\/\*[\s\S]*?\*\//g, "").split("\n").filter((z) => !z.trim().startsWith("//")).join("\n");
    expect(css.includes("!important"), "kopf.js gagne par la spécificité, jamais par !important").toBe(false);
    const m = css.match(/>\.content :is\([^)]*\)\{top:var\(--rf-kopf-unten\)\}/);
    expect(m && m[0].includes("!important"), "la ligne de ST-21 non plus").toBeFalsy();
  });

  it("④ styles.js n'est pas touché : .wis-kopf y garde son top:0 et le fichier ses 21440 lignes", () => {
    expect(STYLES, "la règle d'origine reste telle quelle").toContain(".wis-kopf{position:sticky;top:0;z-index:3;");
    expect(STYLES.replace(/\n$/, "").split("\n").length, "aucune ligne ajoutée ni retirée").toBe(21441); // rouges-1202 : + l'import de MOBIL-A (30.11, f0c191eabd) ; styles.js non touché
  });

  it("⑤ TÉMOIN — la mesure : 57 px de recouvrement sans la ligne, 0 avec, et rien ne bouge ailleurs", () => {
    const nom = lies("scripts/css-mobil/wirtschaft-kopf-klebt.json");
    const kor = lies("scripts/css-mobil/wirtschaft-kopf-klebt-mit-korrektur.json");

    const grands = nom.out.filter((m) => m.imBereich);
    expect(grands.length, "trois tailles >= 1300 px : 1500, 1440, 1300 (la borne exacte)").toBe(3);
    expect(nom.rot, "sans la ligne, les trois rougissent").toBe(3);
    for (const m of grands) {
      expect(m.recouvert, `${m.w}px : l en-tete est recouvert par la barre`).toBe(57);
      expect(m.cache, `${m.w}px : elementFromPoint ne rend pas .wis-kopf`).toBe(true);
      expect(m.cachePar, `${m.w}px : c est la .mainbar qui est devant`).toContain("mainbar");
      expect(m.rfUnten, `${m.w}px : la variable de la maison vaut deja la hauteur mesuree`).toBe("calc(44px + 12px + 1px + 0px)");
      expect(m.niveaux, "le fil a DEUX niveaux, pas trois : l item se trompe sur ce point").toBe(2);
    }

    expect(kor.rot, "avec la ligne, plus un rouge").toBe(0);
    for (const m of kor.out.filter((x) => x.imBereich)) {
      expect(m.wisOben, `${m.w}px : top passe de 0 a la hauteur de la barre`).toBe("57px");
      expect(m.recouvert, `${m.w}px : plus de recouvrement`).toBe(0);
      expect(m.klebt, `${m.w}px : il colle toujours`).toBe(true);
      expect(m.cachePar, `${m.w}px : c est lui qu on touche a son bord haut`).toContain("wis-kopf");
    }

    // AUCUN DEGAT HORS PORTEE : sous 1300 px et au telephone, la ligne ne change rien du tout.
    const horsN = nom.out.filter((m) => !m.imBereich), horsK = kor.out.filter((m) => !m.imBereich);
    for (let i = 0; i < horsN.length; i++) {
      expect(horsK[i].wisOben, `${horsN[i].w}px : hors de la media query, top reste ce qu il etait`).toBe(horsN[i].wisOben);
      expect(horsK[i].wisTop, `${horsN[i].w}px : rien ne bouge`).toBe(horsN[i].wisTop);
    }
  });
});
