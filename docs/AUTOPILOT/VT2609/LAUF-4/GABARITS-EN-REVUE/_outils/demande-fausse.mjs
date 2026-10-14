#!/usr/bin/env node
// LA QUESTION : une demande d'ancre de mon brief est-elle encore une demande ?
//
// TROISIÈME FORME DE L'INSTRUMENT, ET MES DEUX PREMIÈRES ERREURS SONT ÉCRITES ICI POUR QU'ON NE LES
// REFASSE PAS :
//   (1) j'ai d'abord lu l'arbre D'AUJOURD'HUI avec les numéros de ligne DATÉS du brief (271759dd9).
//       Un numéro appartient à un arbre : à la même ligne vit souvent un AUTRE élément. Tout verdict
//       tiré d'un seul arbre est sans valeur.
//   (2) ma regexp de « prop » (`anker=`) matchait `data-anker=`, le tiret faisant frontière de mot.
//       Les neuf « prop » du premier jet étaient des `data-anker` littéraux.
//
// LA FORME SAINE EST UNE COMPARAISON DE DEUX ARBRES, À LA MÊME LIGNE, AVEC PREUVE D'IDENTITÉ :
// on lit la balise couvrante dans l'arbre DATÉ (--base) et dans l'arbre D'AUJOURD'HUI (--tete) ;
// le verdict n'est rendu que si c'est RECONNAISSABLEMENT LE MÊME ÉLÉMENT (même nom de balise et
// même squelette d'attributs une fois les prises retirées). Sinon : « à retrouver par son nom ».
//
// Il ne dit toujours PAS « cette porte a une ancre » — c'est la question large qui a fait échouer
// mes deux instruments précédents. Il dit seulement : CETTE DEMANDE-CI est servie, ou elle tient.
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";

const PRISE = /data-anker|data-testid|data-geste|(^|[^A-Za-z0-9_$.-])(anker|ankerName|ankerBasis)\s*=/;

function baliseCouvrant(lignes, L) {
  for (let d = L - 1; d >= 0 && d >= L - 60; d--) {
    const m = /<([A-Za-z][A-Za-z0-9_.]*)/.exec(lignes[d]);
    if (!m) continue;
    let prof = 0, fin = -1, i = m.index + m[0].length, y = d, chaine = null;
    boucle: for (; y < lignes.length && y <= d + 60; y++, i = 0) {
      const s = lignes[y];
      for (; i < s.length; i++) {
        const c = s[i];
        if (chaine) { if (c === chaine && s[i - 1] !== "\\") chaine = null; continue; }
        if (c === '"' || c === "'" || c === "`") { chaine = c; continue; }
        if (c === "{" || c === "(" || c === "[") prof++;
        else if (c === "}" || c === ")" || c === "]") prof--;
        else if (c === ">" && prof === 0) { fin = y; break boucle; }
      }
    }
    if (fin < 0) continue;
    if (fin + 1 >= L) return { tag: m[1], texte: lignes.slice(d, fin + 1).join("\n") };
    if (d + 1 <= L && fin + 1 < L) return null;
  }
  return null;
}
// le SQUELETTE : la balise sans ses prises ni ses blancs — ce qui permet de dire « même élément ».
const squelette = (t) => t
  .replace(/\s(data-anker|data-testid|data-geste)\s*=\s*(\{[^}]*\}|"[^"]*")/g, "")
  .replace(/\s(anker|ankerName|ankerBasis)\s*=\s*(\{[^}]*\}|"[^"]*")/g, "")
  .replace(/\s+/g, " ").trim();

const [, , mdPath, base, tete] = process.argv;
const lire = (ref, f) => { try { return execFileSync("git", ["show", `${ref}:${f}`], { encoding: "utf8", maxBuffer: 1 << 28 }).split("\n"); } catch { return null; } };
const cache = new Map();
const arbre = (ref, f) => { const k = ref + ":" + f; if (!cache.has(k)) cache.set(k, lire(ref, f)); return cache.get(k); };

const md = readFileSync(mdPath, "utf8").split("\n");
let fichier = null; const res = [];
for (const l of md) {
  const h = /^###\s+`([^`]+)`/.exec(l);
  if (h) { fichier = h[1]; continue; }
  const r = /^\|\s*(\d+)\s*(⚠?)\s*\|(.*?)\|\s*`([^`]+)`/.exec(l);
  if (!r || !fichier || r[2]) continue;
  const L = Number(r[1]), porte = r[4];
  const A = arbre(base, fichier), B = arbre(tete, fichier);
  if (!A || !B) { res.push({ fichier, L, porte, verdict: "fichier absent d'un des deux arbres" }); continue; }
  const a = L <= A.length ? baliseCouvrant(A, L) : null;
  const b = L <= B.length ? baliseCouvrant(B, L) : null;
  if (!a || !b) { res.push({ fichier, L, porte, verdict: "à retrouver par son nom" }); continue; }
  if (a.tag !== b.tag || squelette(a.texte) !== squelette(b.texte)) {
    res.push({ fichier, L, porte, verdict: "à retrouver par son nom" }); continue;
  }
  const pa = PRISE.test(a.texte), pb = PRISE.test(b.texte);
  res.push({ fichier, L, porte, tag: b.tag,
    verdict: pa ? "DEMANDE FAUSSE DÈS L'ORIGINE" : pb ? "SERVIE DEPUIS" : "la demande tient",
    prise: pb ? (/data-anker\s*=\s*(\{[^}]*\}|"[^"]*")/.exec(b.texte) || [""])[0] : "",
    extrait: b.texte.split("\n")[0].trim().slice(0, 120) });
}
console.log(JSON.stringify(res, null, 1));
