#!/usr/bin/env node
/** D1 · LES QUATRE ACCUSATIONS ROUTÉES, LUES SUR DEUX PREUVES.
 *
 *  COORD : « AVANT TOUT CORRECTIF, VÉRIFIE L'ACCUSATION — sur 53 défauts
 *  « à attribuer » cette nuit, 32 N'EN ÉTAIENT PAS. »
 *
 *  Vérifier une accusation, ce n'est pas la relire : c'est la REMESURER. Et
 *  une accusation se mesure sur la preuve qui l'a portée, pas sur celle qui
 *  traîne aujourd'hui dans l'arbre — les deux ne sont pas le même objet.
 *  Alors je les lis TOUTES LES DEUX, et j'écris les deux colonnes :
 *
 *    ① LA PREUVE DE M4  — les 28 BEWEIS-BANC-*.jsonl tels qu'ils étaient au
 *      commit qui a publié sa part d'app. `git show <commit>:<chemin>`, jamais
 *      une copie que j'aurais rangée quelque part.
 *    ② LA PREUVE D'AUJOURD'HUI — les mêmes 28 fichiers sur ma tête.
 *
 *  LE CLASSEUR EST LE SIEN, IMPORTÉ, JAMAIS RECOPIÉ (doctrine S-072) : si je
 *  réécrivais `defautDe`, je mesurerais ma lecture de sa règle et non sa
 *  règle. Et ses chiffres publiés sont LUS dans son fichier, pas tapés ici.
 *
 *  LA CLAUSE QUI ME RÉFUTE : sur SA preuve, mon recompte doit rendre
 *  EXACTEMENT ses `gestes` publiés, entrée par entrée. S'il en manque un seul,
 *  c'est mon instrument qui est faux, et il sort 1 SANS RIEN PUBLIER — un
 *  chiffre d'écart sur sa preuve ne prouve rien sur l'app, il prouve que je
 *  lis mal son classeur.
 *
 *  Sortie nue : 0 si les quatre accusations tiennent à l'identique des deux
 *  côtés ; 1 dès qu'une colonne diffère de l'autre (il y a alors quelque chose
 *  à instruire, et le détail dit quoi).
 */
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { execFileSync } from "node:child_process";
import { causesDe, defautDe } from "../../../docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/file-des-defauts.mjs";

const RACINE = path.resolve(import.meta.dirname, "../../..");
const LAUF4 = "docs/AUTOPILOT/VT2609/LAUF-4";
const PART_D = `${LAUF4}/BEFUNDE-M4-PART-D-APP.jsonl`;
const MOI = "D1";
const dur = [];
const mort = (m) => { console.log("ARRÊT : " + m); process.exit(1); };

// ---- 0. LE COMMIT QUI A PUBLIÉ SA PART D'APP, et ses chiffres LUS ----------
const commit = (() => {
  try {
    return execFileSync("git", ["log", "-1", "--format=%H", "--", PART_D],
      { cwd: RACINE, encoding: "utf8" }).trim();
  } catch (e) { return mort("git log a échoué sur " + PART_D + " : " + e.message); }
})();
if (!/^[0-9a-f]{40}$/.test(commit)) mort("aucun commit ne publie " + PART_D);

function lignesDuCommit(chemin, c) {
  try {
    return execFileSync("git", ["show", `${c}:${chemin}`], { cwd: RACINE, encoding: "utf8", maxBuffer: 1 << 28 });
  } catch { return null; }
}

const partDHier = lignesDuCommit(PART_D, commit);
if (!partDHier) mort(`${PART_D} est introuvable au commit ${commit.slice(0, 9)}`);
const ACCUSATIONS = partDHier.split("\n").filter(Boolean).map((l) => JSON.parse(l))
  .filter((o) => !o._entete && o.chez === MOI && !o.clos);
if (!ACCUSATIONS.length) mort(`aucune accusation « chez ${MOI} » ouverte dans sa part d'app`);

// ---- 1. LES DEUX JEUX DE PREUVE --------------------------------------------
const JOURS = fs.readdirSync(path.join(RACINE, LAUF4))
  .filter((f) => /^BEWEIS-BANC-.*\.jsonl$/.test(f)).sort();
if (!JOURS.length) mort("aucun BEWEIS-BANC-*.jsonl sur ma tête : rien à mesurer");

/** Compte, pour chaque (tor | défaut), les GESTES FAIL qui le portent — un
 *  geste compté UNE fois, comme son en-tête l'exige. `textes` garde le motif
 *  de l'issue, qui est la seule chose qui dise POURQUOI. */
function compter(lire) {
  const parCle = new Map(); const textes = new Map(); let lus = 0, fails = 0, absents = 0;
  for (const f of JOURS) {
    const brut = lire(f);
    if (brut == null) { absents++; continue; }
    for (const l of brut.split("\n")) {
      if (!l.trim()) continue;
      let o; try { o = JSON.parse(l); } catch { continue; }
      lus++;
      if (o.verdict !== "FAIL") continue;
      fails++;
      const vus = new Set();
      for (const c of causesDe(o)) { const d = defautDe(c, o); if (d) vus.add(d); }
      for (const d of vus) {
        const k = `${o.tor} | ${d}`;
        parCle.set(k, (parCle.get(k) || 0) + 1);
        if (!textes.has(k)) textes.set(k, []);
        textes.get(k).push({ id: o.id, modus: (o.aufruf || {}).modus ?? null,
          objekt: (o.aufruf || {}).objekt === null ? "null" : typeof (o.aufruf || {}).objekt,
          motif: String((o.ergebnis || {}).motif || "").slice(0, 150) });
      }
    }
  }
  return { parCle, textes, lus, fails, absents };
}

const HIER = compter((f) => lignesDuCommit(`${LAUF4}/${f}`, commit));
const AUJ = compter((f) => { try { return fs.readFileSync(path.join(RACINE, LAUF4, f), "utf8"); } catch { return null; } });
if (HIER.absents === JOURS.length) mort(`les 28 jours sont introuvables au commit ${commit.slice(0, 9)}`);
if (!HIER.fails || !AUJ.fails) mort("un des deux jeux de preuve ne porte aucun FAIL : rien n'a été mesuré");

// ---- 2. LA CLAUSE QUI ME RÉFUTE --------------------------------------------
const ecarts = ACCUSATIONS.map((a) => ({ a, recompte: HIER.parCle.get(`${a.tor} | ${a.defaut}`) || 0 }))
  .filter((x) => x.recompte !== x.a.gestes);
if (ecarts.length) {
  console.log(`MON INSTRUMENT EST FAUX — sur SA preuve (${commit.slice(0, 9)}) je ne retrouve pas ses chiffres :`);
  for (const { a, recompte } of ecarts) console.log(`   ${a.tor} | ${a.defaut} : elle publie ${a.gestes}, je recompte ${recompte}`);
  console.log("Rien n'est publié : un écart sur SA preuve ne dit rien de l'app, il dit que je lis mal son classeur.");
  process.exit(1);
}

// ---- 3. LES DEUX COLONNES ---------------------------------------------------
console.log(`SA PREUVE   : commit ${commit.slice(0, 9)} · ${JOURS.length - HIER.absents}/${JOURS.length} jours · ${HIER.lus} gestes lus · ${HIER.fails} FAIL`);
console.log(`MA PREUVE   : ma tête          · ${JOURS.length - AUJ.absents}/${JOURS.length} jours · ${AUJ.lus} gestes lus · ${AUJ.fails} FAIL`);
console.log(`SES CHIFFRES REPRODUITS SUR SA PREUVE : ${ACCUSATIONS.length}/${ACCUSATIONS.length} entrées, écart 0`);
const identiques = [];
for (const a of ACCUSATIONS) {
  const k = `${a.tor} | ${a.defaut}`;
  const h = HIER.parCle.get(k) || 0, j = AUJ.parCle.get(k) || 0;
  const etat = h === j ? "TIENT À L'IDENTIQUE" : (j === 0 ? "A DISPARU DE LA PREUVE" : "A CHANGÉ DE TAILLE");
  console.log(`\n${a.defaut} · ${a.tor}`);
  console.log(`   ${a.ort}`);
  console.log(`   sa preuve ${h} gestes · ma preuve ${j} gestes · ${etat}`);
  for (const t of (AUJ.textes.get(k) || HIER.textes.get(k) || []).slice(0, 4))
    console.log(`     ${t.id}\n       modus=${t.modus} objekt=${t.objekt} · ${t.motif}`);
  if (h === j) identiques.push(k); else dur.push(`${k} : ${h} -> ${j}`);
}

// ---- 4. LES JOURS QUI ONT BOUGÉ SOUS L'ACCUSATION --------------------------
const bouges = JOURS.filter((f) => {
  const a = lignesDuCommit(`${LAUF4}/${f}`, commit), b = (() => { try { return fs.readFileSync(path.join(RACINE, LAUF4, f), "utf8"); } catch { return null; } })();
  return a !== b;
});
console.log(`\nLES JOURS DE PREUVE QUI ONT CHANGÉ depuis sa publication : ${bouges.length}/${JOURS.length}`);
if (bouges.length) console.log("   " + bouges.map((f) => f.replace(/^BEWEIS-BANC-|\.jsonl$/g, "")).join(" "));

console.log(`\n${identiques.length} accusation(s) tiennent à l'identique · ${dur.length} ont bougé`);
if (dur.length) { for (const d of dur) console.log("   " + d); process.exit(1); }
process.exit(0);
