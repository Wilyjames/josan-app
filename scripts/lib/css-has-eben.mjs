// ============================================================
//  C2-VITESSE · 23.12.2026 — les quelques `:has(…:not(…))` et `:has(*)` qui faisaient recalculer TOUTE la page.
//  Mesuré (Lage, 3 600 éléments, sans frein) : une seule règle de cette forme suffit pour que chaque `<link>` ou `<style>` ajouté dans
//  `<head>` coûte 45 à 70 ms (au téléphone ×4) ; sans elles : 0,2 et 2 ms. Un élément neuf « n'est pas .b » : le navigateur doit alors
//  revoir tout ce qui dépend d'un `:has()`. Les 780 autres `:has()` de l'app (classe, id, attribut, :first-child, :empty) ne le font pas.
//  La table donne, règle par règle, l'écriture de même sens et de MÊME PRIORITÉ ; `gilt` dit ce qui la rend exacte dans le DOM de l'app.
//  Une forme neuve dans les sources doit entrer ici (banc : src/__tests__/c2-tempo-1223/css-has-eben.test.js, qui les cherche toutes).
// ============================================================
const H = ":is([hidden],:empty)";
export const HAS_EBEN = Object.freeze([
  { alt: ".content .sec:not(:has(*))", neu: ".content .sec:not(:has(>:where(:first-child)))", gilt: "un élément a un enfant ⇔ il a un premier enfant" },
  { alt: ":not(:has([data-zeile=ist] input:not(:disabled)))", neu: ":not(:has([data-zeile=ist] input:enabled))", gilt: "un input est :enabled ou :disabled" },
  { alt: ":not(:has(.tut-anstoss-stand:not(.tut-anstoss-fortsetzen)))", neu: ":is(:not(:has(.tut-anstoss-stand)),:has(.tut-anstoss-stand.tut-anstoss-fortsetzen))", gilt: "un seul Stand par bouton (TutorialAnstoss.jsx)" },
  { alt: ".tb-tag:has(.tb-d3-gespeichert:not([data-ton]))", neu: ".tb-tag:where(:has(.tb-d3-gespeichert)):not(:has(.tb-d3-gespeichert[data-ton]))", gilt: "une seule pastille par jour (TagEditor.jsx)" },
  { alt: ".crow:has([data-kaudio]:not([data-kaudio=bereit]):not([data-kaudio=fehler]))", neu: ".crow:where(:has([data-kaudio])):not(:has([data-kaudio][data-kaudio][data-kaudio=bereit],[data-kaudio][data-kaudio][data-kaudio=fehler]))", gilt: "un seul micro par ligne de saisie (KommAudio.jsx)" },
  { alt: "html:has(.shell .main>.mainbar>.wp):has(.wm-scroll:not([style*=max-height]) .wm-linien .wm-kopfzeile)", neu: "html:has(.shell .main>.mainbar>.wp):where(:has(.wm-scroll .wm-linien .wm-kopfzeile)):not(:has(.wm-scroll[style*=max-height] .wm-linien .wm-kopfzeile))", gilt: "un seul Wochenplan à l'écran" },
  { alt: ".zwk:not(:has(>:not(style)))", neu: ".zwk:not(:has(>:is(:where(:nth-child(2)),nie)))", gilt: "le <style> est toujours le premier enfant (WochenplanKarten1215.jsx)" },
  { alt: ".zer-z:has(.zer-gesten>.zer-k:not([data-leise]))", neu: ".zer-z:is(:has(.zer-gesten>.zer-k+.zer-k),:where(:has(.zer-gesten>.zer-k)):not(:has(.zer-gesten>.zer-k[data-leise])))", gilt: "au plus un « Details » (data-leise), toujours le dernier (EinsatzRuhig1215.jsx)" },
  { alt: ".tb-zwei-oben:not(:has(>:not([hidden]):not(:empty)))", neu: `.tb-zwei-oben:is(:not(:has(>:first-child:first-child)),:has(>:only-child${H}),:has(>:where(${H}:first-child)+:last-child${H}),:has(>:where(${H}:first-child)+:where(${H})+:last-child${H}))`, gilt: "au plus trois enfants cachés ou vides à la fois (MeinTagesbericht.jsx : un seul peut l'être)" },
  { alt: ".mx-page.mx-page:not(:has(>:nth-child(2):not(:empty)))", neu: ".mx-page.mx-page:is(:not(:has(>:nth-child(2))),:has(>:nth-child(2):empty))", gilt: "un seul deuxième enfant" },
  { alt: ":has(>.tb-zwei-josan:not(:empty))", neu: ":where(:has(>.tb-zwei-josan)):not(:has(>.tb-zwei-josan:empty))", gilt: "une seule case Josan (MeinTagesbericht.jsx)" },
  { alt: ":has(>.tb-zwei-seit:not(:empty))", neu: ":where(:has(>.tb-zwei-seit)):not(:has(>.tb-zwei-seit:empty))", gilt: "une seule case « seit » (MeinTagesbericht.jsx)" },
  { alt: ".mx-kv:has(>b:not(.mx-plak))", neu: ".mx-kv:has(>b:first-of-type)", gilt: "la première valeur d'une grille n'est jamais une plaque (ProfilMaquette.jsx, ses deux grilles)" },
  { alt: ".mx-sh-f:has(>#wferr:not([hidden]))", neu: ".mx-sh-f:where(:has(>#wferr)):not(:has(>#wferr[hidden]))", gilt: "un seul message d'erreur par pied de feuille (MaC2Einreichen.jsx)" },
  { alt: ":has(>.tbl:not(.zr-regeln)>tbody>tr:nth-child(5))", neu: ":has(>.tbl.tbl>tbody>tr:nth-child(5)):not(:where(:has(>.zr-regeln)))", gilt: "un seul tableau par cadre (gleitTabelle1226.css)" },
  { alt: ":not(:has(>.tbl>tbody>tr>td:not([colspan]) :is(input,select,textarea)))", neu: ":not(:has(>.tbl>tbody>tr>td:is(:nth-child(n+2),:nth-last-child(n+2)) :is(input,select,textarea)))", gilt: "dans ces tableaux, une cellule colspan est seule dans sa ligne, ou sans saisie (gleitTabelle1226.css)" },
  { alt: ":not(:has(>tbody>tr>td:not([colspan]) :is(input,select,textarea)))", neu: ":not(:has(>tbody>tr>td:is(:nth-child(n+2),:nth-last-child(n+2)) :is(input,select,textarea)))", gilt: "la même chose, dite depuis le tableau" },
]);
/** Sans les blancs et guillemets que les outils ajoutent ou retirent : `:has(> :not(x))` = `:has(>:not(x))`, `[a="b"]` = `[a=b]`. */
export const glatt = (s) => s.replace(/\s*([>+~,(])\s*/g, "$1").replace(/\s+\)/g, ")").replace(/=(["'])([-\w]+)\1/g, "=$2").replace(/\s+/g, " ");
/** Un prélude de règle → le même, ou son écriture de la table. */
export function hasEben(kopf) {
  if (!kopf.includes(":has(")) return kopf;
  const g = glatt(kopf); let neu = g;
  for (const r of HAS_EBEN) if (neu.includes(r.alt)) neu = neu.replaceAll(r.alt, r.neu);
  return neu === g ? kopf : neu;
}
/** Un `:has()` qui fait tout recalculer : `*` ou `:not()` dans son argument. */
export function hasTeuer(sel) {
  for (let i = 0; (i = sel.indexOf(":has(", i)) >= 0; i += 5) {
    let t = 1, j = i + 5; for (; j < sel.length && t; j++) t += sel[j] === "(" ? 1 : sel[j] === ")" ? -1 : 0;
    if (/:not\(|(^|[\s>+~,(])\*(?!=)/.test(sel.slice(i + 5, j - 1))) return true;
  }
  return false;
}
