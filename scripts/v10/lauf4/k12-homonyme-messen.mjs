// ============================================================
//  K12 — L'EXPOSITION AUX HOMONYMES DE MON PROPRE INSTRUMENT
//
//  M4 a trouvé une QUATRIÈME forme du défaut de façade : le `corpsDePorte`
//  de D2 prend LA PREMIÈRE DÉCLARATION DU NOM dans le fichier, et dans ce
//  dépôt une porte porte son nom deux fois — une fois dans `const kv = {`,
//  une fois dans `const _<dépôt>Roh = {`. Sur `bestaetigungRepository.
//  antwort`, la première est immobile quand la porte réelle a bougé.
//
//  CET OUTIL CHERCHE LA MÊME FORME CHEZ MOI, parce qu'une forme trouvée
//  chez un autre se cherche chez soi avant de se raconter. `hilfsObjekte`
//  et `hilfsFunktionen` rangent par NOM dans une `Map` : un second
//  homonyme dans le même fichier écraserait silencieusement le premier.
//
//  MESURÉ le 15.10.2026 sur 2 820 fichiers : ZÉRO objet et ZÉRO fonction
//  de même nom déclarés deux fois dans un fichier. Et mon balayage résout
//  ses délégués PAR OBJET QUALIFIÉ (`objName.mName(`), jamais par le nom
//  nu : sur le cas exact de M4, il prend la porte du `:303`
//  (`_bestaetigungRepositoryRoh`) et résout `kv.antwort` du `:137` comme
//  délégué. Les deux corps sont au corpus.
//
//  Usage :  node scripts/v10/lauf4/k12-homonyme-messen.mjs
//  Code de sortie : 1 si une exposition apparaît, 0 sinon.
// ============================================================
import { readFileSync } from "node:fs";
import { SRC } from "../gardes/gate-sweep.mjs";
import { nacktAlle } from "../gardes/g8-bildschirm-je-tuer.mjs";
import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";

function fichiers(d) {
  const out = [];
  for (const e of readdirSync(d)) {
    const p = join(d, e);
    if (statSync(p).isDirectory()) { if (e !== "node_modules") out.push(...fichiers(p)); }
    else if (/\.(js|mjs)$/.test(e)) out.push(p);
  }
  return out;
}
const OBJ = /^(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*\{\s*$/;
const FN = [/^(?:export\s+)?(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/,
            /^(?:export\s+)?const\s+([A-Za-z_$][\w$]*)\s*=\s*(?:async\s*)?\(/];
let objDouble = [], fnDouble = [], fichiersVus = 0;
for (const f of fichiers(SRC)) {
  const zeilen = readFileSync(f, "utf8").split("\n");
  const nz = nacktAlle(zeilen);
  fichiersVus++;
  const vuO = new Map(), vuF = new Map();
  nz.forEach((l, i) => {
    const o = OBJ.exec(l);
    if (o) { if (vuO.has(o[1])) objDouble.push([f, o[1], vuO.get(o[1]) + 1, i + 1]); else vuO.set(o[1], i); }
    for (const re of FN) { const m = re.exec(l); if (m) { if (vuF.has(m[1])) fnDouble.push([f, m[1], vuF.get(m[1]) + 1, i + 1]); else vuF.set(m[1], i); break; } }
  });
}
console.log("fichiers lus :", fichiersVus);
console.log("OBJETS de MÊME NOM deux fois dans un fichier :", objDouble.length);
for (const [f, n, a, b] of objDouble.slice(0, 12)) console.log("   " + f.replace("/home/user/josan-app/", "") + " · " + n + " · :" + a + " et :" + b);
console.log("FONCTIONS de MÊME NOM deux fois dans un fichier :", fnDouble.length);
for (const [f, n, a, b] of fnDouble.slice(0, 12)) console.log("   " + f.replace("/home/user/josan-app/", "") + " · " + n + " · :" + a + " et :" + b);
// Le verdict est DANS le code de sortie : un instrument dont le verdict
// n'est pas dans son code de sortie est un faux vert en attente (leçon du
// 01.10, et je l'ai écrite moi-même dans gate-sweep.mjs).
if (objDouble.length || fnDouble.length) process.exitCode = 1;
