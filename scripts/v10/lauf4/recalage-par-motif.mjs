// ============================================================
//  RECALER UNE CITATION PAR SON MOTIF, DANS LE CORPS DE SA PORTE (18.10.2026).
//
//  COMPAGNON de `recalage.mjs`, pas son remplacant. Celui-la recale une
//  citation par son VOISINAGE et son INDENTATION, apres un lot nomme ; il
//  demande une ref de base et il est excellent pour un diff connu. Celui-ci
//  part du MOTIF que la fiche cite et le cherche dans le corps de SA PORTE :
//  il n a besoin d aucune base, et il trouve les citations perimees depuis
//  longtemps, celles qu aucun diff recent n explique.
//
//  Il refuse de trancher plutot que de deviner, et il NOMME ce qu il refuse.
// ============================================================
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import process from "node:process";

const WURZEL = process.cwd();
const CITEUR = join(WURZEL, "scripts/v10/lauf4/kontrollen.mjs");
const ecrire = process.argv.includes("--ecrire");

const registre = JSON.parse(readFileSync(join(WURZEL, "src/diagnose/gate-sweep.json"), "utf8"));
// Par fichier : les lignes de debut de chaque porte, triees.
const portesParFichier = new Map();
const ligneDe = new Map();
for (const t of registre.tore || []) {
  ligneDe.set(t.porte, { datei: t.datei, zeile: t.zeile });
  if (!portesParFichier.has(t.datei)) portesParFichier.set(t.datei, []);
  portesParFichier.get(t.datei).push(t.zeile);
}
for (const l of portesParFichier.values()) l.sort((a, b) => a - b);

const cache = new Map();
const lignesDe = (f) => {
  if (!cache.has(f)) {
    const p = join(WURZEL, f);
    cache.set(f, existsSync(p) ? readFileSync(p, "utf8").split(/\r?\n/) : null);
  }
  return cache.get(f);
};

let texte = readFileSync(CITEUR, "utf8");
// Chaque fiche commence par `  "<porte>": {` en debut de ligne.
const fiches = [...texte.matchAll(/^ {2}"([A-Za-z_$][\w$.]*)": \{/gm)]
  .map((m, i, a) => ({ porte: m[1], von: m.index, bis: i + 1 < a.length ? a[i + 1].index : texte.length }));

const plan = []; const aTrancher = [];
for (const f of fiches) {
  const bout = texte.slice(f.von, f.bis);
  const ou = ligneDe.get(f.porte);
  for (const m of bout.matchAll(/"motif":"((?:[^"\\]|\\.)*)","quelle":"([^"]+):(\d+)"/g)) {
    const motif = JSON.parse(`"${m[1]}"`);
    const [fichier, nLigne] = [m[2], Number(m[3])];
    const lignes = lignesDe(fichier);
    if (!lignes) continue;
    const frag = motif.split("{")[0].trim().replace(/\s+/g, " ").slice(0, 44);
    if (frag.length < 10) continue;
    if ((lignes[nLigne - 1] || "").includes(frag)) continue;      // deja juste
    // La fenetre de SA porte : de sa ligne a la porte suivante du meme fichier.
    // LA LIGNE DU REGISTRE PEUT ÊTRE CELLE D'UNE FAÇADE. `psaArtikelLoeschen`
    // existe deux fois dans son fichier : le CORPS (l.3079) et la façade d'une
    // ligne qui délègue à `kv` (l.3524). Le registre nomme parfois la seconde,
    // et la fenêtre partait alors après le vrai corps. On cherche donc toutes
    // les déclarations de la méthode et on écarte celles qui ne font que
    // déléguer ; s'il en reste une, c'est le corps.
    const nomMethode = f.porte.split(".").pop();
    const declarations = [];
    for (let k = 0; k < lignes.length; k++) {
      if (!new RegExp(`\\b(?:async\\s+)?${nomMethode}\\s*\\(`).test(lignes[k])) continue;
      if (/\breturn\s+(?:kv|_[A-Za-z]|[A-Za-z]+Roh)\s*\./.test(lignes[k])) continue;   // façade d'une ligne
      declarations.push(k + 1);
    }
    let depuis = 0, jusqu = lignes.length;
    const ancre = declarations.length === 1 ? declarations[0]
      : (ou && ou.datei === fichier && declarations.includes(ou.zeile) ? ou.zeile
        : (ou && ou.datei === fichier ? ou.zeile : null));
    if (ancre) {
      depuis = ancre - 1;
      const suivantes = (portesParFichier.get(fichier) || []).concat(declarations)
        .filter((z) => z > ancre).sort((a, b) => a - b);
      if (suivantes.length) jusqu = suivantes[0] - 1;
    }
    const dans = []; const partout = [];
    for (let k = 0; k < lignes.length; k++) {
      if (!lignes[k].includes(frag)) continue;
      partout.push(k + 1);
      if (k >= depuis && k < jusqu) dans.push(k + 1);
    }
    // UNIQUEMENT dans le corps de sa porte. Le repli « une seule occurrence
    // dans tout le fichier » a été essayé puis retiré : il proposait des sauts
    // en arrière (une porte de la ligne 1618 renvoyée à 773) parce que le
    // motif vivait dans une aide partagée, hors de la porte. Une citation
    // repointée hors de sa porte serait un mensonge écrit, pas une réparation.
    const choix = dans.length === 1 ? dans[0] : null;
    if (!choix) { aTrancher.push(`${f.porte} · ${fichier}:${nLigne} « ${frag.slice(0, 34)} » → ${dans.length} dans sa porte, ${partout.length} en tout`); continue; }
    plan.push({ tout: m[0], neuf: m[0].replace(`"${fichier}:${nLigne}"`, `"${fichier}:${choix}"`),
      quoi: `${f.porte} · ${fichier}:${nLigne} -> ${choix}` });
  }
}

console.log(`${fiches.length} fiches · ${plan.length} a repointer · ${aTrancher.length} a trancher`);
for (const p of plan) console.log("   ", p.quoi);
for (const a of aTrancher.slice(0, 12)) console.log("  ? ", a);

if (ecrire && plan.length) {
  for (const p of plan) texte = texte.split(p.tout).join(p.neuf);
  writeFileSync(CITEUR, texte, "utf8");
  console.log(`ecrit : ${plan.length} citations repointees.`);
}
