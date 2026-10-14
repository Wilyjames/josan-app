// LE PRÉREQUIS EST-IL LEVÉ ? — version durcie. La première était un instrument nul : elle acceptait
// « [data-id= » parce que le NOM de l'attribut existe quelque part dans l'arbre, ce qui ne dit rien
// de l'élément visé. Ici la règle est NÉGATIVE, cause par cause, et le doute bloque.
//   (ii) levée SEULEMENT si fakten-manque ne trouve plus RIEN à redire sur les valeurs que la
//        recette interpole (une valeur de remplacement qu'aucune recette n'utilise ne bloque pas) ;
//   (iii) jamais levée tant que K4 n'a pas rendu la famille par variante — mesuré : 0 porte ;
//   (iv) jamais levée sur parole : le balayage négatif du 14.10 (manque-comble) a rendu 6 candidates
//        sur 116, relues à la main, 1 reclassée, 0 gagnée. Le même arbre donne le même résultat ;
//   (v) jamais levée : la coordination tranche ;
//   (vi) à instruire porte par porte ;
//   (i) levée si la recette existe et n'interpole que des valeurs réelles (l'interpolation est
//        arrivée le 12.10) — et la productrice le mesure à `essai-pose.mjs` avant de poser.
import { readFileSync, writeFileSync } from "node:fs";
const S = process.argv[2];
const portes = JSON.parse(readFileSync(`${S}/levee.json`, "utf8"));
// DEUX TESTS NÉGATIFS AJOUTÉS APRÈS COUP, PARCE QUE MA CLASSE A SUR-PROMETTAIT (14.10, 23:50).
// Sur les quatre premières portes « levées », TROIS ne l'étaient pas : le registre DIT qu'elles
// restent bloquées, ou sa recette n'est qu'une esquisse en prose. Le verdict écrit par qui a ouvert
// le fichier l'emporte sur le mien, et une recette qui ne s'exécute pas n'est pas une recette.
const VERDICT_NEG = /reste bloqu|pas encore [ée]crivable|n'est pas [ée]crivable|injouable|^\s*bloqu[ée]e/i;
const TROU = /<[^>$]{3,}>/;                       // « <champ frage, sans ancre trouvée> », « <bouton envoyer> »
// « ${titel de ${eingabe.id}} », « ${amNeu en heure de Berlin} », ET « ${eingabe.deadline.slice(0,10)} » :
// le DSL INTERPOLE, il ne TRANSFORME pas — une parenthèse dans l'interpolation est un appel, donc un trou.
const INTERP_PROSE = /\$\{(?!eingabe\.[a-zA-Z0-9_.]+\})[^}]*\}/;

const lettres = (c) => (c.match(/\b(i{1,3}|iv|v|vi)\b/g) || []);
const DUR = { iii: "K4 doit rendre la famille par variante (mesuré ce jour : 0 rendue)", iv: "l'app doit poser l'ancre ou l'id sur l'objet (balayage négatif du 14.10 : 0 gagnée sur 116 lignes)", v: "aucun appelant d'écran : la coordination tranche", vi: "à instruire porte par porte" };
const out = portes.map((p) => {
  const L = lettres(p.cause);
  const dur = L.filter((l) => DUR[l]);
  let levee, motif;
  if (dur.length) { levee = false; motif = `cause (${dur.join("+")}) : ${dur.map((l) => DUR[l]).join(" ; ")}`; }
  else if (!p.recette) { levee = false; motif = `aucune recette au registre : la productrice n'aurait rien à écrire — relevé : ${(p.motif || "").replace(/^aucune recette au registre — /, "").slice(0, 150)}`; }
  else if (p.motif.startsWith("la recette interpole")) { levee = false; motif = p.motif; }
  else if (VERDICT_NEG.test(p.releve || "")) { levee = false; motif = `le registre la dit encore bloquée, et ce verdict a été écrit le fichier ouvert : ${(p.releve || "").replace(/\*/g, "").slice(0, 170)}`; }
  else if (TROU.test(p.recette)) { levee = false; motif = `la recette du registre est une esquisse : elle nomme encore en prose ce qu'elle devrait viser (${(p.recette.match(TROU) || [""])[0].slice(0, 70)})`; }
  else if (INTERP_PROSE.test(p.recette)) { levee = false; motif = `la recette interpole une valeur qui n'existe pas telle quelle dans l'eingabe (${(p.recette.match(INTERP_PROSE) || [""])[0].slice(0, 70)}) : le DSL interpole, il ne transforme pas`; }
  else { levee = true; motif = `recette au registre ; cause (${L.join("+") || p.cause}) ; ${p.refs.length} valeur(s) interpolée(s), toutes réelles ce jour`; }
  return { ...p, levee, motif };
});
writeFileSync(`${S}/levee2.json`, JSON.stringify(out, null, 1));
const parG = {}; for (const o of out) { parG[o.groupe] = parG[o.groupe] || [0, 0]; parG[o.groupe][o.levee ? 0 : 1]++; }
console.log(`359 portes · LEVÉES ${out.filter((o) => o.levee).length} · bloquées ${out.filter((o) => !o.levee).length}`);
for (const g of ["V", "IV", "II", "III", "I", "VI"]) console.log(`  ${g} : levées ${parG[g][0]} · bloquées ${parG[g][1]}`);
console.log("\nles levées :");
for (const o of out.filter((o) => o.levee)) console.log(`  ${o.groupe} ${o.tor} (${o.fautes}f, cause ${o.cause})`);
