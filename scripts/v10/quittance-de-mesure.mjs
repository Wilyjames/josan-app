#!/usr/bin/env node
// ============================================================
//  V10 · LA QUITTANCE DE MESURE — AVANT DE CITER UN CHIFFRE, DIRE D'OU IL VIENT.
//
//  D'OU VIENT CET OUTIL. Dans la nuit du 24 au 25.10.2026, deux fenetres (pose
//  et coordination) se sont reprises NEUF fois en se verifiant l'une l'autre.
//  Aucune des neuf n'a porte sur une etourderie : les deux savaient ce qu'elles
//  voulaient dire. Les neuf ont porte sur ce que l'outil rendait.
//
//    ①  un quitus mesure sur le mauvais ARBRE (v2-socle au lieu de la tete du train)
//    ②  un commit identifie par le md5 d'un de ses BLOBS — rendu : la naissance
//        du blob, pas le commit cherche (le meme blob traverse N commits)
//    ③  `git log -- <chemin>` pris pour l'histoire d'un fichier : il ne liste
//        que les commits ou le fichier a CHANGE
//    ④  un ref LOCAL pris pour son homonyme DISTANT (`v2-socle` vs `origin/v2-socle`)
//    ⑤  une empreinte citee sans TAILLE : elle dit QUE c'est autre chose, jamais
//        COMBIEN ni dans quel sens (387 lignes contre 1179 criait ; le md5 non)
//    ⑥  des COMPTES de commits et une ASCENDANCE mesures dans un clone TRONQUE
//    ⑦  `--is-ancestor` dont l'echec vaut « non » alors qu'il peut valoir
//        « je ne sais pas » (sortie 1 dans les deux cas ; seul 128 se reconnait)
//    ⑧  `$?` lu APRES une substitution de commande, qui l'avait ecrase
//    ⑨  deux instruments de MEME ROLE a deux endroits, nommes par le role et
//        non par le chemin — on mesure le jumeau
//
//  CE QU'IL FAIT. Il ne juge rien et ne corrige rien : il IMPRIME le perimetre
//  d'une mesure avant qu'on la cite. L'arbre, la taille, le chemin, et ce qu'il
//  n'a pas pu savoir. Une loi se retient mal et se contourne bien ; un releve
//  qui imprime son perimetre ne laisse pas le choix.
//
//  USAGE
//    node scripts/v10/quittance-de-mesure.mjs <ref|ref:chemin> [...] [--ancetre A B]
//  EXEMPLES
//    node scripts/v10/quittance-de-mesure.mjs origin/v2-socle:src/styles.js
//    node scripts/v10/quittance-de-mesure.mjs v2-socle HEAD --ancetre origin/v2-socle HEAD
//
//  Sortie 0 s'il a pu tout dire ; 1 s'il a du laisser une case en « inconnu »
//  — parce qu'une quittance incomplete qui sort 0 serait exactement le defaut
//  qu'elle combat.
// ============================================================
import { execSync } from "node:child_process";

const W = process.cwd();
const g = (cmd, maxBuffer = 1 << 20) => {
  try { return { ok: true, t: execSync(`git ${cmd}`, { cwd: W, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], maxBuffer }).trim() }; }
  catch (e) { return { ok: false, code: e && typeof e.status === "number" ? e.status : null }; }
};
//  25.10.2026 — CET OUTIL A MENTI SUR LUI-MEME AU PREMIER ESSAI, et c'est sa
//  propre honnetete qui l'a dit : « taille illisible » sur src/styles.js
//  (21 320 lignes). La cause n'etait pas git mais le `maxBuffer` d'`execSync`,
//  1 Mo par defaut : le contenu depassait, l'appel jetait, et l'outil rendait
//  « je ne sais pas » la ou il savait. Un instrument qui mesure des gros
//  fichiers doit DIRE combien il peut lire. Les octets viennent desormais de
//  `cat-file -s` (qui ne lit pas le contenu), les lignes d'une lecture bornee
//  a 64 Mo — et au-dela, la case reste « je ne sais pas » avec sa raison.
const LIRE_MAX = 64 << 20;
let inconnu = 0;
let ambigu = 0;
const dis = (s) => console.log(s);
const je_ne_sais_pas = (s) => { inconnu += 1; console.log(`   ?  ${s}`); };
//  25.10.2026, 01h15 — TROUVE PAR L'USAGE, PAS PAR MOI. La pose a joue les
//  quatre temoins sur son depot complet et rapporte le cas D : un nom ambigu
//  imprimait son encadre et sortait 0. Elle allait mettre cette quittance dans
//  une CHAINE, des le premier geste du train. Or une chaine ne lit pas un
//  encadre, elle lit un code : l'ambiguite passait, et c'est exactement la
//  faute ④ — celle qui a coute la nuit — refaite A TRAVERS l'outil bati pour
//  l'empecher. Un nom ambigu n'est pas de l'ignorance (les deux oid sont
//  connus et imprimes), donc il ne peut pas valoir 1 ; mais il EXIGE une
//  decision de l'appelant, donc il ne peut pas valoir 0. D'ou un troisieme
//  code, et la regle : 1 l'emporte sur 2, parce que ne pas savoir est plus
//  grave que devoir choisir.

// ---- ① LE DEPOT : tout compte et toute ascendance en dependent -------------
const tronque = g("rev-parse --is-shallow-repository").t === "true";
const profondeur = g("rev-list --count HEAD");
const racines = g("rev-list --max-parents=0 --all");
const nbRacines = racines.ok ? racines.t.split("\n").filter(Boolean).length : null;
dis("══ LE DEPOT ═══════════════════════════════════════════════════");
dis(`   tronque (shallow)   : ${tronque ? "OUI" : "non"}`);
dis(`   profondeur de HEAD  : ${profondeur.ok ? profondeur.t + " commits" : "inconnue"}`);
dis(`   racines             : ${nbRacines === null ? "inconnues" : nbRacines}`);
if (tronque) {
  dis("   ┌─ CE DEPOT NE PEUT PAS REPONDRE :");
  dis("   │  aucun COMPTE de commits et aucune ASCENDANCE n'est valide ici.");
  dis("   │  Les CONTENUS d'arbre, eux, se mesurent (oid et taille sont exacts).");
  dis("   └─ `git fetch --unshallow` avant de citer un nombre de commits.");
}

// ---- ② LES REFERENCES : le piege du nom nu ---------------------------------
const args = process.argv.slice(2);
const iAnc = args.indexOf("--ancetre");
const cibles = (iAnc >= 0 ? args.slice(0, iAnc) : args).filter(Boolean);
const anc = iAnc >= 0 ? args.slice(iAnc + 1, iAnc + 3) : [];
if (!cibles.length && !anc.length) {
  dis("\n   rien a mesurer. Donner <ref> ou <ref:chemin>, et/ou --ancetre A B.");
  process.exit(inconnu ? 1 : 0);
}
const refsVues = new Set();
if (cibles.length) dis("\n══ LES REFERENCES ═════════════════════════════════════════════");
for (const c of cibles) {
  const ref = c.includes(":") ? c.slice(0, c.indexOf(":")) : c;
  if (refsVues.has(ref)) continue;
  refsVues.add(ref);
  const r = g(`rev-parse ${ref}`);
  if (!r.ok) { je_ne_sais_pas(`${ref} : aucune reference de ce nom`); continue; }
  dis(`   ${ref}  ->  ${r.t}`);
  // Le nom NU : s'il existe aussi en distant, dire LES DEUX. C'est la faute ④.
  if (!ref.startsWith("origin/") && ref !== "HEAD") {
    const d = g(`rev-parse origin/${ref}`);
    if (d.ok && d.t !== r.t) {
      ambigu += 1;
      dis(`   ┌─ NOM AMBIGU : « ${ref} » designe DEUX objets differents.`);
      dis(`   │  local        ${r.t}`);
      dis(`   │  origin/${ref}  ${d.t}`);
      dis("   └─ ecrire le ref en entier. Un nom nu a deja coute une nuit.");
    } else if (d.ok) dis(`      (origin/${ref} vaut le meme objet)`);
  }
}

// ---- ③ LES CHEMINS : oid ET taille, jamais l'un sans l'autre ---------------
const avecChemin = cibles.filter((c) => c.includes(":"));
if (avecChemin.length) dis("\n══ LES CHEMINS ════════════════════════════════════════════════");
for (const c of avecChemin) {
  const i = c.indexOf(":");
  const ref = c.slice(0, i), chemin = c.slice(i + 1);
  const oid = g(`rev-parse ${ref}:${chemin}`);
  if (!oid.ok) { je_ne_sais_pas(`${ref}:${chemin} : ce chemin n'existe pas sous cette reference`); continue; }
  const type = g(`cat-file -t ${ref}:${chemin}`);
  const octets = g(`cat-file -s ${ref}:${chemin}`);
  dis(`   ${chemin}`);
  dis(`      sous ${ref} : ${type.ok ? type.t : "?"} ${oid.t}`);
  // La TAILLE a cote de l'empreinte : faute ⑤. Un oid dit QUE, une taille dit COMBIEN.
  if (type.ok && type.t !== "blob") { dis(`      (ce n'est pas un fichier : ${type.t})`); continue; }
  const n = octets.ok ? Number(octets.t) : null;
  if (n === null) je_ne_sais_pas(`      taille en octets illisible`);
  else dis(`      octets     : ${n}`);
  if (n !== null && n > LIRE_MAX) { je_ne_sais_pas(`      lignes : non comptees — ${n} octets depasse la borne de lecture (${LIRE_MAX})`); continue; }
  const contenu = g(`cat-file -p ${ref}:${chemin}`, LIRE_MAX);
  if (!contenu.ok) je_ne_sais_pas(`      lignes : lecture refusee par git`);
  else dis(`      lignes     : ${contenu.t.split("\n").length}`);
}

// ---- ④ L'ASCENDANCE : trois etats, jamais deux ----------------------------
if (anc.length === 2) {
  const [a, b] = anc;
  dis("\n══ L'ASCENDANCE ═══════════════════════════════════════════════");
  const oa = g(`rev-parse ${a}`), ob = g(`rev-parse ${b}`);
  if (!oa.ok || !ob.ok) je_ne_sais_pas(`${!oa.ok ? a : b} : reference introuvable — la question ne se pose pas`);
  else if (tronque) je_ne_sais_pas(`« ${a} est-il ancetre de ${b} ? » : INDECIDABLE dans un clone tronque.\n      `
    + "`--is-ancestor` y sort 1 exactement comme pour un vrai « non » : le code de\n      "
    + "sortie ne distingue pas un refus d'un manque. Seul un depot complet repond.");
  else {
    const r = g(`merge-base --is-ancestor ${a} ${b}`);
    if (r.ok) dis(`   OUI : ${a} est ancetre de ${b}`);
    else if (r.code === 1) dis(`   NON : ${a} n'est pas ancetre de ${b} (depot complet, le non est sur)`);
    else je_ne_sais_pas(`sortie ${r.code} : git n'a pas repondu a la question (objet inconnu ?), ce n'est PAS un « non »`);
  }
}

// ---- ⑤ LE PERIMETRE : ce qu'il a regarde, et ce qu'il n'a pas pu dire ------
dis("\n══ LE PERIMETRE DE CETTE QUITTANCE ════════════════════════════");
dis(`   references lues : ${refsVues.size ? [...refsVues].join(", ") : "aucune"}`);
dis(`   chemins lus     : ${avecChemin.length}`);
dis(`   ascendance      : ${anc.length === 2 ? `${anc[0]} vs ${anc[1]}` : "non demandee"}`);
dis(`   cases « je ne sais pas » : ${inconnu}`);
dis(`   noms ambigus             : ${ambigu}`);
dis(inconnu
  ? "   → sortie 1 : cette quittance est INCOMPLETE. Ne pas citer un chiffre qu'elle n'a pas donne."
  : ambigu
    ? "   → sortie 2 : tout a pu etre dit, mais un nom designe DEUX objets. Choisir le ref en entier\n"
      + "     avant de continuer — une chaine ne lit pas un encadre, elle lit ce code."
    : "   → sortie 0 : tout ce qui a ete demande a pu etre dit, et rien n'exige de choix.");
// 1 l'emporte sur 2 : ne pas savoir est plus grave que devoir choisir.
process.exit(inconnu ? 1 : ambigu ? 2 : 0);
