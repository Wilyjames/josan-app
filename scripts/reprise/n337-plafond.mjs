// Recompte les candidats « sans signes » (même règle que le banc n337) et
// réécrit la digue PLAFOND du banc — vers le BAS seulement : une digue ne
// monte jamais. S'arrête et nomme la langue si un compte dépasse la digue.
//
// 02.10.2026 — TROIS DÉFAUTS CORRIGÉS. Les deux premiers tenaient au même
// travers : ce script écrivait ailleurs que chez lui, et racontait autre chose
// que ce qu'il venait de faire.
//
//   · LES CHEMINS ÉTAIENT ABSOLUS, vers la copie principale du dépôt. Lancé
//     depuis un arbre de travail, il mesurait le dictionnaire d'une AUTRE
//     fenêtre et réécrivait le banc de cette autre fenêtre, sans le dire, et
//     par-dessus un travail peut-être non commité. Les chemins se déduisent
//     maintenant de l'emplacement du script : il ne touche que son propre
//     arbre.
//   · LE COMMENTAIRE DE LA DIGUE RACONTAIT TOUJOURS LE 30.09. Il était écrit
//     en dur dans le gabarit, et le motif ne portait que sur la réécriture de
//     ce jour-là ; chaque réécriture suivante en posait une copie neuve
//     au-dessus du nombre neuf, si bien qu'un chiffre de ce mois-ci portait la
//     cause du mois dernier, et deux fois. Le script écrit désormais une ligne
//     DATÉE et MARQUÉE, qu'il remplace lui-même à la réécriture suivante, et il
//     ne prétend plus connaître la raison : il nomme le mouvement (de combien à
//     combien, et dans quelle langue) et renvoie à son journal pour les mots.
//   · ET LE TROISIEME, LE PIRE : il annoncait « la meme regle que le banc »
//     et il ne connaissait pas les MOTS LEGITIMES, ces mots nus qui sont de
//     vrais mots et que le banc ecarte un par un. Il comptait donc plus haut
//     que le banc (quatorze en francais la ou le banc en compte neuf, sept en
//     roumain la ou il en compte six), il s arretait sur « DEPASSE » devant un
//     dictionnaire que le banc accepte, et s il avait ecrit, il aurait ecrit un
//     plafond qui n est pas celui de la regle. La liste est maintenant la meme
//     source pour les deux : n337-mots-legitimes.js, a cote du banc.
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
const RACINE = new URL("../../", import.meta.url);
const B = fileURLToPath(new URL("src/modules/koordination/__tests__/n337-das-woerterbuch-nahm-den-woertern-ihre-zeichen.test.js", RACINE));
const m = await import(new URL("src/i18n.auto.js", RACINE).href + "?x=" + Date.now());
const { MOTS_LEGITIMES } = await import(new URL("src/modules/koordination/__tests__/n337-mots-legitimes.js", RACINE).href);
const auto = m.AUTO || m.default || m;
const DIAC = /[À-ÖØ-öø-ÿĀ-ſȘșȚțİıĞğŞş]/;
const sansSignes = (s) => s.normalize("NFD").replace(/[̀-ͯ]/g, "")
  .replace(/[ıİ]/g, (c) => (c === "ı" ? "i" : "I")).replace(/[ğĞ]/g, (c) => (c === "ğ" ? "g" : "G"))
  .replace(/[şŞșȘ]/g, (c) => (/[şș]/.test(c) ? "s" : "S")).replace(/[țȚ]/g, (c) => (c === "ț" ? "t" : "T"))
  .replace(/[łŁ]/g, (c) => (c === "ł" ? "l" : "L"));
const motsDe = (s) => String(s).split(/[^A-Za-zÀ-ÖØ-öø-ÿĀ-ſȘșȚțİıĞğŞş]+/).filter((w) => w.length >= 4);
const compte = {};
for (const langue of ["fr", "tr", "pl", "ro"]) {
  const dict = auto[langue] || {};
  const entrees = Object.entries(dict);
  const accentue = new Map(); const nuLegitime = new Set();
  for (const [, v] of entrees) {
    const porte = DIAC.test(v);
    for (const w of motsDe(v)) { const nu = sansSignes(w).toLowerCase(); if (DIAC.test(w)) { if (!accentue.has(nu)) accentue.set(nu, w); } else if (porte) nuLegitime.add(w.toLowerCase()); }
  }
  let n = 0;
  for (const [cle, val] of entrees) {
    if (DIAC.test(val)) continue;
    const nommes = MOTS_LEGITIMES[langue] || new Set();
    const casses = motsDe(val).filter((w) => {
      const nu = w.toLowerCase();
      if (nommes.has(nu)) return false;
      const ref = accentue.get(nu);
      return ref && ref.toLowerCase() !== nu && !nuLegitime.has(nu);
    });
    if (casses.length) { n++; console.log(`  ${langue} · ${cle} → ${val} [${casses.join(", ")}]`); }
  }
  compte[langue] = n;
}
// La ligne de la digue, et le bloc daté que ce script a pu poser au-dessus
// d'elle la fois précédente : les deux sont remplacés ensemble, pour que les
// explications ne s'empilent pas. Un commentaire écrit à la main, lui, n'est
// pas marqué et reste donc en place.
const MARQUE = "// digue réécrite par scripts/reprise/n337-plafond.mjs";
const RE = /(?:^\/\/ digue réécrite par scripts\/reprise\/n337-plafond\.mjs[^\n]*\n(?:^\/\/[^\n]*\n)*)?^const PLAFOND = \{ fr: (\d+), tr: (\d+), pl: (\d+), ro: (\d+) \};/m;
let src = readFileSync(B, "utf8");
const mm = RE.exec(src);
if (!mm) throw new Error("PLAFOND introuvable");
const alt = { fr: +mm[1], tr: +mm[2], pl: +mm[3], ro: +mm[4] };
console.log("digue actuelle", JSON.stringify(alt), "→ compte", JSON.stringify(compte));
let depasse = false;
for (const l of Object.keys(alt)) if (compte[l] > alt[l]) { console.log("DÉPASSE :", l, alt[l], "→", compte[l]); depasse = true; }
if (depasse) process.exit(1);
const neu = `const PLAFOND = { fr: ${compte.fr}, tr: ${compte.tr}, pl: ${compte.pl}, ro: ${compte.ro} };`;
const ancienne = `const PLAFOND = { fr: ${alt.fr}, tr: ${alt.tr}, pl: ${alt.pl}, ro: ${alt.ro} };`;
if (neu !== ancienne) {
  const bouge = Object.keys(alt).filter((l) => compte[l] !== alt[l]).map((l) => `${l} ${alt[l]} → ${compte[l]}`).join(", ");
  const bloc = `${MARQUE} le ${new Date().toISOString().slice(0, 10)}\n`
    + `// La digue baisse : ${bouge}. La cause n'est pas devinée ici : les clés et\n`
    + `// les mots encore en cause sont nommés par le journal de ce script.\n${neu}`;
  src = src.slice(0, mm.index) + bloc + src.slice(mm.index + mm[0].length);
  writeFileSync(B, src, "utf8");
  console.log("PLAFOND réécrit :", neu);
} else console.log("PLAFOND inchangé");
