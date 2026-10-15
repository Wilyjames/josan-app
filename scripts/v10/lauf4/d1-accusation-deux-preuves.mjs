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
 *  Sortie nue : 0 si les accusations tiennent à l'identique des deux côtés ;
 *  1 dès qu'une colonne diffère de l'autre (il y a alors quelque chose à
 *  instruire, et le détail dit quoi).
 *
 *  DEUX COURSES, ET LA SECONDE EST COMMISSIONNÉE PAR COORD LE 15.10 :
 *    (défaut)                 — les entrées « chez D1 », les miennes, avec la
 *                               clause stricte : un seul chiffre non reproduit
 *                               et je ne publie RIEN.
 *    `--toutes` / D1_TOUTES=1 — LES 59 PORTES, tous lots. Je rends le
 *                               RECOMPTE, pas le verdict : `chez` · publiés ·
 *                               aujourd'hui · écart, et les entrées tombées à
 *                               ZÉRO nommées à part — ce sont celles à retirer
 *                               de la file avant qu'un lot les corrige. Juger
 *                               l'entrée d'un autre lot ne m'appartient pas.
 *                               Là, une entrée que je ne reproduis pas n'arrête
 *                               pas la course : elle est NOMMÉE et elle n'a PAS
 *                               de colonne « aujourd'hui » — refuser un
 *                               chiffre vaut mieux qu'en rendre un faux, et
 *                               taire les 63 autres ne servirait personne.
 */
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { causesDe, defautDe } from "../../../docs/AUTOPILOT/VT2609/LAUF-4/outils/M4/file-des-defauts.mjs";

const RACINE = path.resolve(import.meta.dirname, "../../..");
const LAUF4 = "docs/AUTOPILOT/VT2609/LAUF-4";
const PART_D = `${LAUF4}/BEFUNDE-M4-PART-D-APP.jsonl`;
const MOI = "D1";
const TOUTES = process.argv.includes("--toutes") || process.env.D1_TOUTES === "1";
/** LE DÉCLENCHEUR, demandé par COORD le 15.10 : « fais-le tourner après chaque
 *  rejeu du banc, sans me demander — si `BEWEIS-BANC-*.jsonl` a bougé depuis ta
 *  dernière course, relance `--toutes` ». Une règle ne se périme pas, mais MA
 *  MÉMOIRE SI : je me souviens de ce que j'ai voulu faire, pas de ce que j'ai
 *  fait. Le déclencheur est donc MESURÉ et rangé sur disque — l'empreinte des
 *  28 jours à la dernière course — et jamais « il me semble que ça n'a pas
 *  bougé ». `--declencheur` ne mesure QUE ça : 0 = rien à refaire, 1 = la
 *  preuve a bougé, une course est due. */
const DECLENCHEUR = process.argv.includes("--declencheur");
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
const TOUT = partDHier.split("\n").filter(Boolean).map((l) => JSON.parse(l)).filter((o) => !o._entete);
const ACCUSATIONS = TOUT.filter((o) => TOUTES ? !o.clos : (o.chez === MOI && !o.clos));
const CLOSES = TOUT.filter((o) => o.clos);
if (!ACCUSATIONS.length) mort(TOUTES ? "aucune accusation ouverte dans sa part d'app"
  : `aucune accusation « chez ${MOI} » ouverte dans sa part d'app`);

// ---- 1. LES DEUX JEUX DE PREUVE --------------------------------------------
const JOURS = fs.readdirSync(path.join(RACINE, LAUF4))
  .filter((f) => /^BEWEIS-BANC-.*\.jsonl$/.test(f)).sort();
if (!JOURS.length) mort("aucun BEWEIS-BANC-*.jsonl sur ma tête : rien à mesurer");

// ---- 1bis. LE DÉCLENCHEUR : L'EMPREINTE DES 28 JOURS, RANGÉE SUR DISQUE ----
const MEMOIRE = path.join(RACINE, "scripts/v10/lauf4/d1-dernier-recompte.json");
/** L'empreinte de la preuve d'aujourd'hui : un sha256 par jour, puis un
 *  sha256 de la liste. Les NOMS y sont, pas seulement les hachages : un jour
 *  qui disparaît doit changer l'empreinte autant qu'un jour qui change. */
function empreinte() {
  const h = createHash("sha256");
  for (const f of JOURS) {
    const un = createHash("sha256");
    try { un.update(fs.readFileSync(path.join(RACINE, LAUF4, f))); } catch { un.update("ABSENT"); }
    h.update(`${f}:${un.digest("hex")}\n`);
  }
  return h.digest("hex");
}
const EMPREINTE = empreinte();
function derniere() {
  try { return JSON.parse(fs.readFileSync(MEMOIRE, "utf8")); } catch { return null; }
}
if (DECLENCHEUR) {
  const d = derniere();
  console.log(`LES ${JOURS.length} JOURS DE PREUVE, EMPREINTE : ${EMPREINTE.slice(0, 16)}`);
  if (!d) { console.log("AUCUNE COURSE RANGÉE : une course est due."); process.exit(1); }
  console.log(`DERNIÈRE COURSE : ${d.quand} · part d'app ${String(d.commit).slice(0, 9)} · empreinte ${String(d.empreinte).slice(0, 16)}`);
  if (d.empreinte !== EMPREINTE) {
    console.log("LA PREUVE A BOUGÉ DEPUIS MA DERNIÈRE COURSE : relancer `--toutes`.");
    process.exit(1);
  }
  if (d.commit !== commit) {
    console.log(`LA PART D'APP A ÉTÉ REPUBLIÉE (${String(d.commit).slice(0, 9)} -> ${commit.slice(0, 9)}) : relancer \`--toutes\`.`);
    process.exit(1);
  }
  console.log("NI LA PREUVE NI LA PART D'APP N'ONT BOUGÉ : rien à refaire.");
  process.exit(0);
}

/** Compte, pour chaque (tor | défaut), les GESTES FAIL qui le portent — un
 *  geste compté UNE fois, comme son en-tête l'exige. `textes` garde le motif
 *  de l'issue, qui est la seule chose qui dise POURQUOI. */
function compter(lire) {
  const parCle = new Map(); const textes = new Map(); const parId = new Map();
  let lus = 0, fails = 0, absents = 0;
  for (const f of JOURS) {
    const brut = lire(f);
    if (brut == null) { absents++; continue; }
    for (const l of brut.split("\n")) {
      if (!l.trim()) continue;
      let o; try { o = JSON.parse(l); } catch { continue; }
      lus++;
      parId.set(o.id, { verdict: o.verdict, modus: (o.aufruf || {}).modus ?? null,
        objekt: (o.aufruf || {}).objekt === null ? "null" : typeof (o.aufruf || {}).objekt,
        motif: String((o.ergebnis || {}).motif || "").slice(0, 110) });
      if (o.verdict !== "FAIL") continue;
      fails++;
      const vus = new Set();
      for (const c of causesDe(o)) { const d = defautDe(c, o); if (d) vus.add(d); }
      parId.get(o.id).defauts = [...vus].sort();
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
  return { parCle, textes, parId, lus, fails, absents };
}

const HIER = compter((f) => lignesDuCommit(`${LAUF4}/${f}`, commit));
const AUJ = compter((f) => { try { return fs.readFileSync(path.join(RACINE, LAUF4, f), "utf8"); } catch { return null; } });
if (HIER.absents === JOURS.length) mort(`les 28 jours sont introuvables au commit ${commit.slice(0, 9)}`);
if (!HIER.fails || !AUJ.fails) mort("un des deux jeux de preuve ne porte aucun FAIL : rien n'a été mesuré");

// ---- 2. LA CLAUSE QUI ME RÉFUTE --------------------------------------------
const ecarts = ACCUSATIONS.map((a) => ({ a, recompte: HIER.parCle.get(`${a.tor} | ${a.defaut}`) || 0 }))
  .filter((x) => x.recompte !== x.a.gestes);
const NON_REPRODUITES = new Set(ecarts.map((x) => `${x.a.tor} | ${x.a.defaut}`));
if (ecarts.length && !TOUTES) {
  console.log(`MON INSTRUMENT EST FAUX — sur SA preuve (${commit.slice(0, 9)}) je ne retrouve pas ses chiffres :`);
  for (const { a, recompte } of ecarts) console.log(`   ${a.tor} | ${a.defaut} : elle publie ${a.gestes}, je recompte ${recompte}`);
  console.log("Rien n'est publié : un écart sur SA preuve ne dit rien de l'app, il dit que je lis mal son classeur.");
  process.exit(1);
}

// ---- 3. LES DEUX COLONNES ---------------------------------------------------
console.log(`SA PREUVE   : commit ${commit.slice(0, 9)} · ${JOURS.length - HIER.absents}/${JOURS.length} jours · ${HIER.lus} gestes lus · ${HIER.fails} FAIL`);
console.log(`MA PREUVE   : ma tête          · ${JOURS.length - AUJ.absents}/${JOURS.length} jours · ${AUJ.lus} gestes lus · ${AUJ.fails} FAIL`);
console.log(`SES CHIFFRES REPRODUITS SUR SA PREUVE : ${ACCUSATIONS.length - NON_REPRODUITES.size}/${ACCUSATIONS.length} entrées`);

// ---- 3bis. LA COURSE DES 59 PORTES, pour COORD : LE RECOMPTE, PAS LE VERDICT.
if (TOUTES) {
  const lignes = [], tombees = [], refusees = [], parLotH = new Map(), parLotJ = new Map();
  for (const a of ACCUSATIONS) {
    const k = `${a.tor} | ${a.defaut}`;
    const h = HIER.parCle.get(k) || 0, j = AUJ.parCle.get(k) || 0;
    if (NON_REPRODUITES.has(k)) { refusees.push({ a, publie: a.gestes, recompte: h }); continue; }
    parLotH.set(a.chez, (parLotH.get(a.chez) || 0) + h);
    parLotJ.set(a.chez, (parLotJ.get(a.chez) || 0) + j);
    lignes.push({ a, h, j, ecart: j - h });
    if (j === 0) tombees.push({ a, h });
  }
  lignes.sort((x, y) => (x.ecart - y.ecart) || (y.h - x.h));
  const pad = (v, n) => String(v).padStart(n);
  console.log(`\nLE RECOMPTE DES ${new Set(ACCUSATIONS.map((a) => a.tor)).size} PORTES (${ACCUSATIONS.length} entrées ouvertes). JE RENDS LE RECOMPTE, PAS LE VERDICT.`);
  console.log("  publiés  aujourd'hui  écart  | chez | défaut | porte");
  for (const { a, h, j, ecart } of lignes)
    console.log(`  ${pad(h, 7)}  ${pad(j, 11)}  ${pad(ecart > 0 ? "+" + ecart : ecart, 5)}  | ${a.chez} | ${a.defaut} | ${a.tor}`);
  console.log(`\nLES ENTRÉES TOMBÉES À ZÉRO — à retirer de la file avant qu'un lot les corrige : ${tombees.length}`);
  // POURQUOI elle est tombée se MESURE, il ne se devine pas : je reprends les
  // gestes NOMMÉS dans sa preuve et je les relis un à un dans la mienne. Trois
  // sorts possibles, et ils ne demandent pas le même geste du lot : le geste a
  // DISPARU du rejeu ; il est encore là et il est PASSÉ ; il est encore là,
  // encore FAIL, mais sous un autre défaut. Je nomme le sort, pas la suite à
  // donner — juger l'entrée d'un autre lot ne m'appartient pas.
  for (const { a, h } of tombees) {
    console.log(`   ${pad(h, 4)} -> 0  | ${a.chez} | ${a.defaut} | ${a.tor} | ${a.ort}`);
    const sorts = new Map();
    for (const t of HIER.textes.get(`${a.tor} | ${a.defaut}`) || []) {
      const j = AUJ.parId.get(t.id);
      const sort = !j ? "le geste a DISPARU du rejeu"
        : j.verdict !== "FAIL" ? `encore là, PASSÉ (modus=${j.modus}, objekt=${j.objekt})`
          : `encore là, encore FAIL sous ${(j.defauts || []).join(" + ") || "AUCUN défaut rangé"} (modus=${j.modus}, objekt=${j.objekt})`;
      sorts.set("__n" + (!j ? "disparu" : j.verdict !== "FAIL" ? "passe" : "rouge"),
        (sorts.get("__n" + (!j ? "disparu" : j.verdict !== "FAIL" ? "passe" : "rouge")) || 0) + 1);
      sorts.set(sort, (sorts.get(sort) || 0) + 1);
      if (!sorts.has("__ex" + sort)) sorts.set("__ex" + sort, t.id);
    }
    for (const [k, v] of sorts) {
      if (k.startsWith("__")) continue;   // mes compteurs, pas des sorts
      console.log(`          ${v} geste(s) : ${k}`);
      console.log(`             ex. ${sorts.get("__ex" + k)}`);
      console.log(`             hier : modus=${(HIER.textes.get(`${a.tor} | ${a.defaut}`) || [])[0].modus} objekt=${(HIER.textes.get(`${a.tor} | ${a.defaut}`) || [])[0].objekt} · ${(HIER.textes.get(`${a.tor} | ${a.defaut}`) || [])[0].motif}`);
    }
  }
  // LE SORT DES GESTES DES ENTRÉES TOMBÉES, ADDITIONNÉ PAR L'INSTRUMENT ET
  // NON DANS MA TÊTE : une somme faite de mémoire est une rumeur.
  const sortTotal = { disparu: 0, passe: 0, rouge: 0 };
  for (const { a } of tombees)
    for (const t of HIER.textes.get(`${a.tor} | ${a.defaut}`) || []) {
      const j = AUJ.parId.get(t.id);
      sortTotal[!j ? "disparu" : j.verdict !== "FAIL" ? "passe" : "rouge"] += 1;
    }
  const totalTombes = sortTotal.disparu + sortTotal.passe + sortTotal.rouge;
  console.log(`\nLE SORT DES ${totalTombes} GESTES DES ENTRÉES TOMBÉES : ${sortTotal.passe} PASSENT · ${sortTotal.rouge} ENCORE ROUGES, RANGÉS SOUS UN AUTRE CODE · ${sortTotal.disparu} DISPARUS`);
  console.log("   UNE ENTRÉE TOMBÉE À ZÉRO NE DIT PAS QUE LE GESTE EST VERT :");
  console.log("   elle dit que ce geste n'est plus accusé SOUS CE CODE.");
  console.log("\nPAR LOT, EN GESTES (seulement les entrées dont je reproduis le chiffre publié) :");
  for (const [lot, h] of [...parLotH.entries()].sort((x, y) => y[1] - x[1]))
    console.log(`   ${pad(h, 5)} -> ${pad(parLotJ.get(lot) || 0, 5)}  ${lot}`);
  console.log(`\nENTRÉES DONT JE NE REPRODUIS PAS LE CHIFFRE PUBLIÉ — PAS DE RECOMPTE RENDU : ${refusees.length}`);
  for (const { a, publie, recompte } of refusees)
    console.log(`   elle publie ${publie}, je recompte ${recompte} sur SA preuve | ${a.chez} | ${a.defaut} | ${a.tor}`);
  if (CLOSES.length) {
    console.log(`\nPOUR MÉMOIRE, LES ENTRÉES CLOSES (personne ne les ouvre) : ${CLOSES.length}`);
    for (const a of CLOSES) {
      const k = `${a.tor} | ${a.defaut}`;
      console.log(`   publiés ${a.gestes} · aujourd'hui ${AUJ.parCle.get(k) || 0} | ${a.chez} | ${a.defaut} | ${a.tor}`);
    }
  }
  const bouges2 = JOURS.filter((f) => lignesDuCommit(`${LAUF4}/${f}`, commit)
    !== (() => { try { return fs.readFileSync(path.join(RACINE, LAUF4, f), "utf8"); } catch { return null; } })());
  console.log(`\nLES JOURS DE PREUVE QUI ONT CHANGÉ depuis sa publication : ${bouges2.length}/${JOURS.length}`);
  // La course rangée : c'est elle qui rend `--declencheur` possible. Écrite
  // APRÈS la course, jamais avant — une empreinte rangée d'avance dirait
  // « déjà fait » d'une course qui n'a pas eu lieu.
  fs.writeFileSync(MEMOIRE, JSON.stringify({
    quand: new Date().toISOString().slice(0, 10), commit, empreinte: EMPREINTE,
    jours: JOURS.length, entrees: ACCUSATIONS.length,
    immobiles: lignes.filter((x) => x.ecart === 0).length,
    bougees: lignes.filter((x) => x.ecart !== 0).length,
    tombees: tombees.length, sansRecompte: refusees.length, sortDesGestesTombes: sortTotal,
    _quoi: "LA DERNIÈRE COURSE `--toutes` DE d1-accusation-deux-preuves.mjs. "
      + "`empreinte` = sha256 des 28 BEWEIS-BANC-*.jsonl (nom + contenu). "
      + "`--declencheur` la compare à celle d'aujourd'hui et sort 1 si une course est due. "
      + "Ce fichier est une MÉMOIRE, pas une source : aucun chiffre ne s'en lit, ils se remesurent.",
  }, null, 1) + "\n");
  const immobiles = lignes.filter((x) => x.ecart === 0).length;
  console.log(`\n${immobiles} entrée(s) à l'identique · ${lignes.length - immobiles} ont bougé · ${tombees.length} tombée(s) à zéro · ${refusees.length} sans recompte`);
  process.exit(lignes.length - immobiles || refusees.length ? 1 : 0);
}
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
