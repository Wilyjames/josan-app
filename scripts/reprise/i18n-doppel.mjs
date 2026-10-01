// Après une fusion par union du dictionnaire : une clé posée par deux agents
// apparaît deux fois dans un même bloc de langue. On garde la PREMIÈRE (celle
// de HEAD) quand les deux traductions sont identiques ; sinon on la nomme et on
// garde aussi la première, en le disant. Les cinq blocs sont vérifiés à la fin.
// 01.10.2026 · LE VERT QUI PARLAIT D'UN AUTRE FICHIER (trouvé par l'agent I1).
//  Le défaut visait le dépôt PRINCIPAL en dur : lancé sans argument depuis un
//  arbre d'agent, ce script vérifiait le dictionnaire du dépôt principal et
//  rendait un vert qui ne parlait pas du travail en cours. Le défaut est
//  maintenant l'arbre COURANT, et le fichier lu est annoncé à chaque fois : un
//  instrument qui ne dit pas ce qu'il a mesuré ne mesure rien.
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
const F = process.argv[2] || resolve(process.cwd(), "src/i18n.auto.js");
console.log("i18n-doppel lit " + F);
const LANG = ["fr", "en", "tr", "pl", "ro"];
let src = readFileSync(F, "utf8");
if (/^<<<<<<< |^=======$|^>>>>>>> /m.test(src)) { console.error("MARQUEURS DE CONFLIT dans " + F); process.exit(2); }
const lignes = src.split("\n");
const sortie = [];
let bloc = null;
let gesehen = new Map();
let entfernt = 0, verschieden = 0;
for (const l of lignes) {
  const m = /^  "(fr|en|tr|pl|ro)": \{$/.exec(l);
  if (m) { bloc = m[1]; gesehen = new Map(); sortie.push(l); continue; }
  if (bloc && /^  \},?$/.test(l)) { bloc = null; sortie.push(l); continue; }
  const k = bloc ? /^    ("(?:[^"\\]|\\.)*"): (.*)$/.exec(l) : null;
  if (k) {
    if (gesehen.has(k[1])) {
      entfernt++;
      if (gesehen.get(k[1]) !== k[2]) { verschieden++; console.log(`  ${bloc} ${k[1]} : deux traductions, la première gardée :\n     ${gesehen.get(k[1])}\n     ${k[2]}`); }
      continue;
    }
    gesehen.set(k[1], k[2]);
  }
  sortie.push(l);
}
const neu = sortie.join("\n");
if (neu !== src) writeFileSync(F, neu, "utf8");
// Le compte par bloc, pour voir qu'aucune langue n'a perdu une clé.
const zaehl = {};
let b = null;
for (const l of neu.split("\n")) {
  const m = /^  "(fr|en|tr|pl|ro)": \{$/.exec(l);
  if (m) { b = m[1]; zaehl[b] = 0; continue; }
  if (b && /^  \},?$/.test(l)) { b = null; continue; }
  if (b && /^    "(?:[^"\\]|\\.)*": /.test(l)) zaehl[b]++;
}
console.log(`doublons retirés : ${entfernt} (dont ${verschieden} aux traductions différentes) ; clés par langue : ${LANG.map((x) => x + "=" + zaehl[x]).join(" ")}`);
