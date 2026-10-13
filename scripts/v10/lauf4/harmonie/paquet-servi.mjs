// ============================================================
//  DATER LE PAQUET QUE LE SERVEUR SERT VRAIMENT, AVANT DE MESURER.
//
//  POURQUOI AVANT. Le vérificateur d'avant-fonte classe NON VÉRIFIABLE toute
//  preuve d'écran dont la note ne porte pas la provenance du paquet et le
//  marqueur relevé AVANT la mesure, avec son compte. Une mesure faite sur un
//  paquet non daté ne prouve rien : le piège du 13.10 (`preview_start` par NOM
//  lit le `launch.json` du checkout principal et lance Vite depuis CETTE
//  racine) a servi l'App.jsx de l'arbre principal — à 4fb68befc, 2 082 commits
//  de retard — à une fenêtre qui croyait mesurer la sienne.
//
//  POURQUOI SUR LE SERVEUR ET NON SUR UN DOSSIER. Un dossier sur le disque
//  n'est pas ce que le navigateur reçoit : un serveur peut servir une autre
//  racine, un cache, un repli sur index.html. On relève donc le marqueur PAR
//  HTTP, sur la même adresse que celle où la mesure ira.
//
//  POURQUOI PAR LITTÉRAUX, et pas par noms d'identifiants. Mesuré le 13.10 sur
//  trois paquets construits (la copie figée du J0, le dist de ce worktree,
//  celui de l'arbre principal) : `kastenFortsetzen`, `WOCHENPLAN_DICHTE_KEY`,
//  `uebersetzungenLaden`, `zeilenOrdnen` lisent 0 / 0 / 1 / 0 dans LES TROIS.
//  Le minificateur mâche les noms ; les littéraux, eux, traversent le build.
//  Le test par noms reste juste sur la SOURCE et sur un serveur Vite, qui sert
//  des modules non minifiés.
//
//  LES MARQUEURS SE CALCULENT, ils ne s'écrivent pas en dur : une liste en dur
//  vieillit dès la prochaine fusion.
//
//  LA LECTURE EST BORNÉE : index.html, puis les morceaux qu'il nomme, puis au
//  besoin ceux que l'entrée importe — au plus 8 fichiers et 30 Mo, et on
//  s'arrête dès qu'un marqueur est vu.
//
//   node scripts/v10/lauf4/harmonie/paquet-servi.mjs --base http://…
//   node scripts/v10/lauf4/harmonie/paquet-servi.mjs --selbsttest
// ============================================================
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const W = resolve(fileURLToPath(import.meta.url), "../../../../..");
const AUTRE_ARBRE = "C:/Users/wilfr/josan-app";
const MAX_FICHIERS = Number(process.env.PAQUET_MAX_FICHIERS || 400);
const MAX_OCTETS = Number(process.env.PAQUET_MAX_OCTETS || 40 * 1024 * 1024);

/** Les littéraux « josan:… » d'un arbre. Ils survivent à la minification. */
const litterauxDe = (racine) => {
  const out = new Set();
  const src = join(racine, "src");
  if (!existsSync(src)) return out;
  const marcher = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      const p = join(d, e.name);
      if (e.isDirectory()) { if (!/^(node_modules|__tests__|dist)$/.test(e.name)) marcher(p); continue; }
      if (!/\.(js|jsx)$/.test(e.name) || /\.test\.js$/.test(e.name)) continue;
      for (const m of readFileSync(p, "utf8").matchAll(/["']((?:josan:|josan_)[a-z0-9:._-]{6,60})["']/gi)) out.add(m[1]);
    }
  };
  marcher(src);
  return out;
};

/**
 * Les marqueurs du jour : les littéraux que CET arbre porte et que l'arbre de
 * RÉFÉRENCE n'a pas.
 *
 * CE QUE CETTE MESURE ÉTABLIT, et c'est moins que ce que son nom suggère : la
 * LIGNÉE et le MILLÉSIME du paquet servi, pas son IDENTITÉ. Elle dit « bâti
 * d'une source qui porte (ou non) ce que cet arbre a ajouté ». Deux branches
 * nées du même socle portent les mêmes littéraux : le build de l'une passerait
 * le test de l'autre. Pour l'identité, il faut `attenduEntree` (plus bas).
 *
 * ET UNE RÉFÉRENCE ABSENTE NE DONNE PAS UN BON RÉSULTAT, elle n'en donne
 * AUCUN. Si l'arbre de référence manque — le cas d'une fenêtre cloud, qui n'a
 * pas le checkout principal sous la main — `litterauxDe` rend un ensemble vide,
 * la soustraction rend TOUS mes littéraux, et le paquet servi les porte
 * forcément : le test « passe » par absence de référence et non par
 * concordance. C'est le faux vert le plus dangereux de cette garde, donc elle
 * refuse de rendre des marqueurs qu'elle sait non discriminants.
 */
export function marqueursCalcules(reference = AUTRE_ARBRE) {
  const mien = litterauxDe(W);
  const propres = [...mien].filter((x) => !x.endsWith(":")).sort();
  // AUCUNE RÉFÉRENCE NOMMÉE n'est un cas à part, et son refus doit dire où en
  // trouver une : l'histoire du dépôt en contient un, et c'est le bon.
  if (!reference) {
    return {
      marqueurs: [], reference: null, utilisable: false,
      pourquoi: `aucun arbre de reference nomme (--reference). Sans lui il n y a rien a soustraire, donc rien a chercher : les ${propres.length} litteraux d ici passeraient tous, et le test « passerait » par absence de reference. ON N A PAS BESOIN QU ON NOUS EN PRETE UN : « git worktree add <dossier> 4fb68befc » materialise le checkout principal du piege, qui porte 9 litteraux josan: contre 14 a la tete — cinq marqueurs discriminants, et c est le bon arbre puisque c est celui dont on veut prouver qu on ne le mesure pas.`,
    };
  }
  if (!existsSync(join(reference, "src"))) {
    return {
      marqueurs: [], reference, utilisable: false,
      pourquoi: `l arbre de reference « ${reference} » n a pas de src/ : la soustraction rendrait TOUS les ${propres.length} litteraux de cet arbre, que le paquet servi porte forcement. Un « passe » viendrait de l absence de reference, pas d une concordance. Nomme une reference qui existe (--reference <chemin>), ou date le paquet par son ENTREE (--attendu-entree index-XXXX.js), qui prouve l identite et non la lignee.`,
    };
  }
  const sien = litterauxDe(reference);
  const marqueurs = propres.filter((x) => !sien.has(x));
  if (!marqueurs.length) {
    return {
      marqueurs: [], reference, utilisable: false,
      pourquoi: `cet arbre et « ${reference} » portent les MEMES litteraux : rien ne les departage. Ce n est pas une panne, c est un resultat — mais il ne peut pas servir de garde, donc la mesure doit se dater autrement (--attendu-entree).`,
    };
  }
  return { marqueurs, reference, utilisable: true, pourquoi: null };
}

/**
 * UN RELEVÉ SE DATE AU JOUR, ET LE JOUR SE CALCULE UNE SEULE FOIS.
 *
 * `new Date().toISOString()` rend un instant **UTC**. MESURÉ heure par heure sur
 * cette machine plutôt qu'affirmé — ma première version de ce commentaire disait
 * « entre 22 h et minuit », ce qui est la fenêtre d'un fuseau EN RETARD sur UTC,
 * et celui-ci est en AVANCE : à UTC+2, le jour UTC diffère du jour vécu à **0 h
 * et 1 h locales**, donc au DÉBUT de la journée. La largeur de cette fenêtre
 * change entre janvier (UTC+1) et juillet (UTC+2), mais elle reste au début.
 *
 * Et ce jour faux VOYAGEAIT : `p5-verifier-ouverture.mjs` recopie `releve_le`
 * dans le dossier de preuve, que le vérificateur d'avant-fonte lit. Un
 * enregistrement qui se trompe d'un jour ne produit AUCUN diff : personne ne le
 * voit. C'est la même famille que « une heure de Berlin écrite en dur est fausse
 * six mois sur douze ».
 *
 * LA PARADE EST CELLE DE K3, qui l'a payée sur son oracle : NORMALISER AU JOUR,
 * et JAMAIS RE-DÉRIVER. Le jour est calculé ici, une fois, en heure locale, et
 * stocké tel quel ; un lecteur le compare sans le recalculer, donc sans que son
 * fuseau entre en jeu. L'instant complet reste — la minute a de la valeur pour
 * une provenance — mais il porte SON DÉCALAGE, pour que personne n'ait à
 * deviner le fuseau d'un `Z` qui n'est pas le sien.
 *
 * Le symptôme à reconnaître, et c'est lui qui a mis K3 sur la piste : UN BANC
 * ROUGE SANS DIFF DE CODE.
 */
export function horodatage(d = new Date()) {
  const deux = (n) => String(n).padStart(2, "0");
  const jour = `${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}`;
  const min = -d.getTimezoneOffset();
  const signe = min >= 0 ? "+" : "-";
  const decalage = `${signe}${deux(Math.floor(Math.abs(min) / 60))}:${deux(Math.abs(min) % 60)}`;
  return {
    releve_le: jour,
    releve_a: `${jour}T${deux(d.getHours())}:${deux(d.getMinutes())}:${deux(d.getSeconds())}${decalage}`,
    releve_en_utc: d.toISOString(),
  };
}

// `fetch` JETTE quand la connexion est refusée : sans catch, la garde meurt
// par une trace de pile au lieu de REFUSER avec son motif, et un refus sans
// motif n'apprend rien à qui le reçoit.
const texte = async (u) => {
  try {
    const r = await fetch(u, { redirect: "follow" });
    if (!r.ok) return { ok: false, statut: r.status, t: "", grund: `HTTP ${r.status}` };
    return { ok: true, statut: r.status, t: await r.text() };
  } catch (e) {
    return { ok: false, statut: 0, t: "", grund: `la connexion n aboutit pas : ${e && e.cause ? e.cause.code || e.cause.message : e.message}` };
  }
};

/**
 * Date le paquet servi par `base`. Rend
 * { ok, entree, marqueurs, vus, manquants, fichiers, octets, verdict }.
 */
export async function datierLeServi(base, { marqueurs = null, reference = AUTRE_ARBRE, attenduEntree = null, maxFichiers = MAX_FICHIERS, maxOctets = MAX_OCTETS } = {}) {
  // `marqueurs` passé à la main reste accepté (l'autocontrôle s'en sert) ;
  // sinon on les calcule, et un calcul non utilisable est un REFUS, pas un oui.
  const calc = marqueurs ? { marqueurs, reference: "(fournis a la main)", utilisable: true, pourquoi: null } : marqueursCalcules(reference);
  const M = calc.marqueurs;
  const racine = base.replace(/\/+$/, "");
  const idx = await texte(racine + "/index.html");
  if (!idx.ok) return { ok: false, grund: `index.html ne se lit pas sur ${racine} — ${idx.grund} : le serveur ne sert pas, ou pas la` };

  // Les morceaux que la page nomme elle-même (script + modulepreload).
  // UN SERVEUR VITE DE DÉVELOPPEMENT NE NOMME AUCUN `assets/*.js` : son
  // index.html nomme `/@vite/client` et un module `/src/…`. Ma première version
  // n'y trouvait rien, `entree` valait null, et `lire(null)` LEVAIT — sortie 1
  // par PLANTAGE. Or un garde qui plante n'est pas un garde qui refuse : le
  // script appelant ne distingue pas les deux, et c'est le sol même des passes
  // du cloud, qui mesurent un Vite. On prend donc l'entrée du
  // `<script type="module" src="…">` quel que soit son chemin.
  const scripts = [...new Set([...idx.t.matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((m) => m[1]))];
  const prechargees = [...new Set([...idx.t.matchAll(/<link[^>]*\shref="([^"]+\.(?:js|jsx|ts|tsx|mjs))"/g)].map((m) => m[1]))];
  const nommes = [...new Set([...scripts, ...prechargees])].filter((x) => !/^https?:\/\//.test(x) || x.includes(racine));
  // Le type de serveur décide de la BARRE qui s'applique, donc on le nomme.
  const viteDev = /\/@vite\/client|\/@react-refresh/.test(idx.t);
  const entree = nommes.find((x) => /\/index-[^/]+\.js$/.test(x))
    || nommes.find((x) => /\/src\/(main|index)\.[jt]sx?$/.test(x))
    || nommes.find((x) => !/@vite|@react-refresh/.test(x))
    || nommes[0] || null;
  if (!entree) {
    return {
      ok: false,
      grund: `index.html se lit sur ${racine} mais ne nomme AUCUN module : ni assets/*.js, ni /src/… Le serveur sert peut-etre autre chose qu une app (une page d erreur, un repli). ${scripts.length} <script src> et ${prechargees.length} <link> vus.`,
      serveur: viteDev ? "vite-dev" : "inconnu",
    };
  }
  const vus = [];
  const lus = [];
  let octets = 0;
  const lire = async (chemin) => {
    // Un chemin nul ne se lit pas : sans cette ligne, `lire(null)` LEVAIT et le
    // garde mourait au lieu de refuser.
    if (!chemin) return;
    if (lus.length >= maxFichiers || octets >= maxOctets) return;
    const u = chemin.startsWith("http") ? chemin : racine + (chemin.startsWith("/") ? "" : "/") + chemin.replace(/^\.\//, "");
    const r = await texte(u);
    if (!r.ok) { lus.push({ chemin, statut: r.statut, octets: 0 }); return; }
    lus.push({ chemin, statut: r.statut, octets: r.t.length });
    octets += r.t.length;
    for (const m of M) if (r.t.includes(m) && !vus.includes(m)) vus.push(m);
    return r.t;
  };

  // ----------------------------------------------------------
  //  LE BALAYAGE SE SUIT DE FAÇON TRANSITIVE, ET SON ÉTENDUE SE DIT.
  //
  //  FAUTE RELEVÉE PAR LA FENÊTRE DES LECTURES, et elle était grave : ma
  //  première version ne suivait les imports que si rien n'avait encore été
  //  vu, et ROMPAIT au premier marqueur trouvé. Deux conséquences. Un morceau
  //  chargé plus profond lui échappait — mesuré sur un dist de 245 fichiers,
  //  `josan:wochenplan:dichte` est dans l'entrée mais `josan:assistent:stimme`
  //  vit dans `stimme-*.js` et `kamera_verweigert_android` dans
  //  `MaterialScan-*.js`. Et le choix du littéral n'était donc pas libre : une
  //  fenêtre qui en nomme un vivant dans un morceau profond lirait ZÉRO sur un
  //  paquet qui le contient.
  //
  //  UN ZÉRO NE VAUT QUE CE QUE VAUT LA FOUILLE. On suit donc le graphe des
  //  imports jusqu'au bout, et quand le budget s'épuise avant la fin, le
  //  relevé le DIT : `fouille.complete` est faux et `zero_fiable` avec lui. Un
  //  zéro sous une fouille incomplète n'est pas une absence, c'est un
  //  inconnu — et les deux ne se disent pas de la même façon.
  // ----------------------------------------------------------
  const file = [entree, ...nommes.filter((n) => n !== entree)].filter(Boolean);
  const vu = new Set();
  let coupe = false;
  while (file.length) {
    if (lus.length >= maxFichiers || octets >= maxOctets) { coupe = true; break; }
    const chemin = file.shift();
    const cle = String(chemin).split("/").pop();
    if (vu.has(cle)) continue;
    vu.add(cle);
    const t = await lire(chemin);
    if (!t) continue;
    // Tous les marqueurs trouvés : inutile d'aller plus loin, la réponse
    // positive est complète.
    if (M.length && vus.length === M.length) break;
    // Les deux formes de voisin : un morceau construit (`assets/x-HASH.js`) et
    // un module servi par Vite en développement (`/src/…`, `/node_modules/
    // .vite/deps/…`), avec son `?v=` que le dev server ajoute.
    for (const m of t.matchAll(/["'](\.?\/?(?:[\w./-]*assets\/[\w.-]+\.js|\/(?:src|node_modules)\/[\w./@-]+\.[jt]sx?(?:\?[\w=.-]+)?))["']/g)) {
      const suivant = m[1];
      if (!vu.has(suivant.split("/").pop())) file.push(suivant);
    }
  }
  const tousVus = M.length > 0 && vus.length === M.length;
  const fouille = {
    morceaux_lus: lus.length,
    octets,
    morceaux_en_attente: file.length,
    complete: !coupe && (file.length === 0 || tousVus),
    plafond: `${maxFichiers} morceaux, ${Math.round(maxOctets / 1024 / 1024)} Mo`,
    morceaux: lus.map((x) => String(x.chemin).split("/").pop()),
  };
  const manquants = M.filter((m) => !vus.includes(m));
  // UN ZÉRO N'EST FIABLE QUE SI LA FOUILLE A VRAIMENT LU QUELQUE CHOSE.
  //
  // FAUTE MESURÉE PAR LA FENÊTRE DES LECTURES : sur un Vite de développement,
  // zéro morceau lu donnait « fouille allée au bout » — un graphe VIDE est
  // trivialement épuisé — donc `zero_fiable: true` et le verdict « le paquet
  // est bâti d'une source qui ne les a pas ». Son propre arbre frais était
  // déclaré périmé. Un balayage qui n'a rien lu ne peut prononcer AUCUNE
  // absence : c'est l'invariant qui manquait, et il tient quelle que soit la
  // cause (dev server, 404, repli sur index.html).
  const lusVraiment = lus.filter((x) => x.octets > 0).length;
  const zeroFiable = vus.length > 0 || (fouille.complete && lusVraiment > 0);
  fouille.morceaux_vraiment_lus = lusVraiment;
  // L ENTREE ATTENDUE PROUVE L IDENTITE, là où les marqueurs ne prouvent que la
  // lignée : le nom du morceau d entrée porte l empreinte de son contenu, donc
  // deux builds différents ne le partagent pas. C est la garde de K9
  // (`einfrieren --erwartet`), appliquée au serveur au lieu du disque.
  const entreeNue = String(entree || "").split("/").pop();
  const identite = attenduEntree
    ? (entreeNue === attenduEntree
      ? { ok: true, dit: `ENTREE CONCORDANTE : le serveur sert bien ${attenduEntree}.` }
      : { ok: false, dit: `ENTREE DISCORDANTE : attendu ${attenduEntree}, servi ${entreeNue || "(aucune)"}. Ce n est pas le paquet annonce.` })
    : { ok: null, dit: "identite NON verifiee : aucune --attendu-entree donnee. Les marqueurs ne disent que la lignee, pas l identite — deux branches nees du meme socle portent les memes litteraux." };

  const etendue = `Fouille : ${fouille.morceaux_lus} morceaux, ${Math.round(octets / 1024)} Ko${fouille.complete ? ", ALLEE AU BOUT du graphe des imports" : `, COUPEE au plafond (${fouille.plafond}) avec ${fouille.morceaux_en_attente} morceaux en attente`}.`;
  const verdict = identite.ok === true && !calc.utilisable ? `IDENTITE PROUVEE PAR L ENTREE — ${identite.dit} Les marqueurs ne sont pas applicables ici (${calc.pourquoi}), et ils n avaient pas a l etre : l entree concordante est la barre HAUTE et elle suffit.`
    : !calc.utilisable ? `MARQUEURS INUTILISABLES — ${calc.pourquoi}`
    : vus.length === 0 && lusVraiment === 0 ? `AUCUN MORCEAU LU : index.html ne menait a aucun module lisible. Ce n est PAS un arbre perime, c est un sol d une autre sorte — un serveur de DEVELOPPEMENT se date par la SOURCE (barre ① : les quatre marqueurs de noms avec leur compte). ${etendue}`
    : vus.length === 0 && !zeroFiable ? `ZERO NON FIABLE : aucun marqueur vu, mais la fouille n est pas allee au bout — c est un INCONNU, pas une absence. ${etendue} Releve un plafond plus haut, ou nomme un litteral porte par l entree.`
    : vus.length === 0 ? `AUCUN marqueur dans ce que le serveur sert, fouille allee au bout : le paquet est bati d une source qui ne les a pas (l arbre de reference, ou plus ancien). UNE MESURE FAITE ICI NE PROUVE RIEN DE CET ARBRE. ${etendue}`
    : vus.length === M.length ? `TOUS les marqueurs : le paquet servi est bati d une source aussi recente que celle d ici. ${etendue}`
    // UN VERDICT N'AFFIRME PAS PLUS QUE LA MESURE. Quand la fouille est COUPEE,
    // les marqueurs manquants n ont pas ete cherches partout : dire « plus
    // ancienne que sa tete » affirmerait une absence qu on n a pas mesuree.
    // C est la meme famille que le zero d un graphe vide : la fouille coupee
    // doit porter son verdict, pas se faire oublier dedans.
    : !fouille.complete ? `${vus.length}/${M.length} marqueurs VUS, et c est deja un sol de CET arbre. Les ${manquants.length} autres n ont PAS ETE ATTEINTS, la fouille etant coupee : on ne peut pas en conclure qu ils sont absents, donc rien ne dit si ce paquet est plus ancien que la tete. ${etendue}`
    : `${vus.length}/${M.length} marqueurs, fouille allee au bout : bati d une source de CET arbre, plus ancienne que sa tete (manque vraiment ${manquants.join(", ")}). ${etendue}`;
  // UNE ENTRÉE CONCORDANTE SUFFIT, et à défaut on retombe sur les marqueurs.
  //
  // FAUX ROUGE MESURÉ PAR LA FENÊTRE DES LECTURES, dans le cas EXACT pour lequel
  // je venais d'outiller la garde : au cloud il n'y a pas d'arbre de référence,
  // donc `calc.utilisable` est faux, donc mon `ok` était faux et la sortie 1 —
  // ALORS QUE `identite_ok` valait true sur son propre build, avec sa vraie
  // entrée. La preuve d'identité passait et la garde refusait quand même, parce
  // que la barre BASSE n'était pas applicable. Or la barre haute est la plus
  // forte des deux : le nom du morceau d'entrée porte l'empreinte de son
  // contenu, là où les littéraux ne disent que la lignée. Elle ne peut pas être
  // tenue en échec par l'absence de la barre faible.
  const ok = identite.ok === true || (calc.utilisable && vus.length > 0 && identite.ok !== false);
  return {
    ok, entree, entree_servie: entreeNue, marqueurs: M, marqueurs_utilisables: calc.utilisable, marqueurs_pourquoi: calc.pourquoi,
    reference: calc.reference, vus, manquants, fichiers: lus, octets,
    // LE TYPE DE SERVEUR DECIDE DE LA BARRE DE LA GRILLE : sur un Vite de
    // developpement les modules ne sont pas minifies, donc la barre ① (les
    // quatre marqueurs de NOMS, avec leur compte) s applique et vaut mieux que
    // mes litteraux. On le dit au lieu de laisser deviner.
    serveur: viteDev ? "vite-dev" : "paquet-construit",
    barre_qui_s_applique: viteDev
      ? "① source ou Vite non minifie : les quatre marqueurs de NOMS avec leur compte (kastenFortsetzen, WOCHENPLAN_DICHTE_KEY, uebersetzungenLaden, zeilenOrdnen)"
      : "② (nom du morceau d entree + le commit du dist) ou ③ (ces litteraux, lignee et non identite)",
    fouille, zero_fiable: zeroFiable,
    preuve_de: "LIGNEE (le paquet est bati d une source qui porte ou non ce que cet arbre a ajoute)" + (identite.ok === true ? " et IDENTITE (entree concordante)" : ", PAS l identite — deux branches nees du meme socle portent les memes litteraux"),
    identite: identite.dit, identite_ok: identite.ok,
    verdict: verdict + " " + identite.dit, base: racine, ...horodatage(),
  };
}

// ------------------------------------------------------------
//  AUTOCONTRÔLE : la garde VOIT-elle, et SAIT-elle se taire ?
//
//  Un « ok » ne vaut que si quelque chose prouve que la garde regarde. On la
//  met donc devant les deux cas, servis pour de vrai en HTTP depuis ce même
//  processus : le paquet de CET arbre — elle doit voir des marqueurs — et celui
//  de l'arbre principal — elle doit n'en voir AUCUN. Une garde qui crie
//  toujours ou se taît toujours ne garde rien.
// ------------------------------------------------------------
async function selbsttest() {
  const { createServer } = await import("node:http");
  const { mkdtempSync, mkdirSync, writeFileSync, rmSync, statSync } = await import("node:fs");
  const { tmpdir } = await import("node:os");

  // ----------------------------------------------------------
  //  SES PROPRES PAQUETS, FABRIQUÉS ICI.
  //
  //  FAUTE RELEVÉE PAR DEUX FENÊTRES, et c'était la pire des deux : mes cas
  //  pointaient `C:/Users/wilfr/…`, deux chemins absolus d'UNE machine. Ailleurs
  //  — dans le cloud, précisément là où les trois passes vont se jouer — les
  //  dossiers manquent, la boucle sautait chaque cas, `fautes` restait à zéro et
  //  l'autocontrôle imprimait « les cas tiennent » avec sortie 0 SANS avoir joué
  //  un seul cas. Un vert à vide, et c'est ma propre règle qui le condamne : un
  //  « ok » ne vaut que si quelque chose prouve que la garde regarde.
  //
  //  Il fabrique donc ses paquets et les sert lui-même, en HTTP, depuis ce
  //  processus. Il tient partout, et il garde la porte : zéro cas joué est une
  //  FAUTE, pas un succès.
  // ----------------------------------------------------------
  const MARQUEUR = "josan:fixture:marqueur-de-controle";
  const PROFOND = "josan:fixture:marqueur-profond";
  const M = [MARQUEUR, PROFOND];
  const racineTmp = mkdtempSync(join(tmpdir(), "paquet-servi-controle-"));
  const poser = (nom, fichiers) => {
    const d = join(racineTmp, nom);
    for (const [chemin, contenu] of Object.entries(fichiers)) {
      const f = join(d, chemin);
      mkdirSync(join(f, ".."), { recursive: true });
      writeFileSync(f, contenu, "utf8");
    }
    return d;
  };
  const page = (modules) => `<!doctype html><html><head>${modules.map((m) => `<script type="module" src="${m}"></script>`).join("")}</head><body></body></html>`;

  const BON = poser("bon", {
    "index.html": page(["/assets/index-FIXTURE1.js"]),
    "assets/index-FIXTURE1.js": `const a="${MARQUEUR}";const b="${PROFOND}";export default [a,b];`,
  });
  // DEUX morceaux, et non un : avec un seul, la fouille est COMPLÈTE même sous
  // un plafond de un, donc le zéro y est fiable à bon droit — mon cas « fouille
  // coupée » ne mesurait rien. C'est l'autocontrôle qui me l'a appris, en
  // refusant de valider une attente mal posée.
  const PERIME = poser("perime", {
    "index.html": page(["/assets/index-FIXTURE2.js"]),
    "assets/index-FIXTURE2.js": 'import "/assets/suite-FIXTURE2.js";export default "rien de cet arbre ici";',
    "assets/suite-FIXTURE2.js": "export default 'ni ici';",
  });
  // Le marqueur ne vit QUE dans un morceau profond : c'est le piège qu'une
  // fenêtre a nommé (un littéral absent de l'entrée n'est pas un littéral
  // absent) et le balayage transitif doit l'atteindre.
  const PROFONDEUR = poser("profond", {
    "index.html": page(["/assets/index-FIXTURE3.js"]),
    "assets/index-FIXTURE3.js": 'import "/assets/milieu-FIXTURE3.js";export default 1;',
    "assets/milieu-FIXTURE3.js": 'import "/assets/fond-FIXTURE3.js";export default 2;',
    "assets/fond-FIXTURE3.js": `export default "${PROFOND}";`,
  });
  // La forme d'un Vite de DÉVELOPPEMENT : aucun `assets/*.js`, `/@vite/client`
  // et un module `/src/…`. C'est le sol des trois passes du cloud, et c'est là
  // que ma garde PLANTAIT au lieu de refuser.
  const VITE = poser("vitedev", {
    "index.html": `<!doctype html><html><head><script type="module" src="/@vite/client"></script><script type="module" src="/src/main.jsx"></script></head><body></body></html>`,
    "@vite/client": "export default 'client';",
    "src/main.jsx": `import "/src/lib/cles.js";export default 0;`,
    "src/lib/cles.js": `export const K="${MARQUEUR}";`,
  });

  const servir = (racine) => new Promise((res) => {
    const s = createServer((q, p) => {
      const c = decodeURIComponent(q.url.split("?")[0]);
      const f = join(racine, c === "/" ? "index.html" : c);
      if (!existsSync(f) || !statSync(f).isFile()) { p.writeHead(404); return p.end("non"); }
      p.writeHead(200, { "content-type": /\.html$/.test(f) ? "text/html" : "application/javascript" });
      p.end(readFileSync(f));
    });
    s.listen(0, "127.0.0.1", () => res({ s, port: s.address().port }));
  });

  const cas = [
    { nom: "un paquet qui PORTE les marqueurs", racine: BON, opts: { marqueurs: M }, veut: (r) => r.ok && r.vus.length === 2, attendu: "PASSE : les deux marqueurs vus" },
    { nom: "un paquet qui ne les porte PAS, fouille entiere", racine: PERIME, opts: { marqueurs: M }, veut: (r) => !r.ok && r.vus.length === 0 && r.zero_fiable === true && r.fouille.complete === true, attendu: "REFUS, et le zero vaut une ABSENCE" },
    { nom: "le meme, fouille COUPEE au premier morceau", racine: PERIME, opts: { marqueurs: M, maxFichiers: 1 }, veut: (r) => !r.ok && r.vus.length === 0 && r.zero_fiable === false, attendu: "REFUS, et le zero dit NON FIABLE" },
    { nom: "un marqueur qui ne vit QUE dans un morceau profond", racine: PROFONDEUR, opts: { marqueurs: [PROFOND] }, veut: (r) => r.ok && r.vus.includes(PROFOND) && r.fouille.morceaux_lus >= 3, attendu: "PASSE : le balayage transitif l atteint" },
    { nom: "le meme, fouille coupee a l entree seule", racine: PROFONDEUR, opts: { marqueurs: [PROFOND], maxFichiers: 1 }, veut: (r) => !r.ok && r.zero_fiable === false, attendu: "REFUS : zero NON FIABLE, pas une absence" },
    { nom: "un VITE DE DEVELOPPEMENT (aucun assets/*.js)", racine: VITE, opts: { marqueurs: M }, veut: (r) => !r.grund && r.serveur === "vite-dev" && r.vus.includes(MARQUEUR), attendu: "ne PLANTE pas, se dit vite-dev, et trouve le marqueur" },
    { nom: "une ENTREE ATTENDUE qui ne colle pas", racine: BON, opts: { marqueurs: M, attenduEntree: "index-PASCELUILA.js" }, veut: (r) => !r.ok && r.identite_ok === false, attendu: "REFUS : entree discordante" },
    { nom: "l entree attendue qui colle", racine: BON, opts: { marqueurs: M, attenduEntree: "index-FIXTURE1.js" }, veut: (r) => r.ok && r.identite_ok === true, attendu: "PASSE : entree concordante" },
    { nom: "SANS arbre de reference", racine: BON, opts: { reference: join(racineTmp, "pas-un-arbre") }, veut: (r) => !r.ok && r.marqueurs_utilisables === false, attendu: "REFUS : marqueurs non discriminants" },
    // LE CAS DU CLOUD, et le faux ROUGE que j y faisais : pas d arbre de
    // reference, donc la barre basse est inapplicable — mais l entree concorde,
    // et la barre HAUTE suffit. Elle ne doit pas etre tenue en echec par
    // l absence de la barre faible.
    { nom: "SANS reference mais ENTREE CONCORDANTE (le cas du cloud)", racine: BON, opts: { reference: join(racineTmp, "pas-un-arbre"), attenduEntree: "index-FIXTURE1.js" }, veut: (r) => r.ok && r.identite_ok === true && r.marqueurs_utilisables === false, attendu: "PASSE : l identite suffit, sans les marqueurs" },
    // ET UN BALAYAGE QUI N A RIEN LU NE PRONONCE AUCUNE ABSENCE : index.html
    // nomme un module qui n existe pas, zero octet lu, donc le zero n est pas
    // fiable meme si le graphe est trivialement epuise.
    { nom: "un index.html qui ne mene a RIEN de lisible", racine: poser("vide", { "index.html": page(["/assets/index-ABSENT.js"]) }), opts: { marqueurs: M }, veut: (r) => !r.ok && r.zero_fiable === false && r.fouille.morceaux_vraiment_lus === 0, attendu: "REFUS, et le zero NON FIABLE : rien n a ete lu" },
    // UN VERDICT N AFFIRME PAS PLUS QUE LA MESURE : fouille coupee avec un
    // marqueur vu et un autre hors d atteinte, le verdict ne doit PAS dire
    // « plus ancienne que sa tete ».
    { nom: "fouille COUPEE avec un marqueur vu : le verdict se retient", racine: PROFONDEUR, opts: { marqueurs: [MARQUEUR, PROFOND], maxFichiers: 1 }, veut: (r) => !/plus ancienne que sa tete/.test(r.verdict) && /PAS ETE ATTEINTS|NON FIABLE/.test(r.verdict), attendu: "le verdict dit « pas atteints », jamais « plus ancienne »" },
    // Aucune reference NOMMEE : refus, et il dit ou en trouver une sans pret.
    { nom: "aucune reference nommee (--reference absent)", racine: BON, opts: { reference: null }, veut: (r) => !r.ok && r.marqueurs_utilisables === false && /git worktree add/.test(String(r.marqueurs_pourquoi)), attendu: "REFUS, et il nomme git worktree add 4fb68befc" },
  ];

  console.log(`### AUTOCONTROLE · ${cas.length} cas, sur des paquets FABRIQUES ICI (il tient sur n importe quelle machine)\n`);
  let fautes = 0, joues = 0;
  try {
    for (const c of cas) {
      const { s, port } = await servir(c.racine);
      try {
        const r = await datierLeServi(`http://127.0.0.1:${port}`, c.opts);
        const bon = c.veut(r); joues += 1;
        if (!bon) fautes += 1;
        console.log(`  ${bon ? "✔" : "✗ FAUTE"} ${c.nom}`);
        console.log(`      ok=${r.ok} · serveur ${r.serveur || "(refus: " + String(r.grund).slice(0, 60) + ")"} · entree ${r.entree_servie || "—"} · vus ${(r.vus || []).length}/${(r.marqueurs || []).length} · utilisables ${r.marqueurs_utilisables} · identite ${r.identite_ok} · zero_fiable ${r.zero_fiable} · morceaux ${r.fouille ? r.fouille.morceaux_lus : "—"}`);
        console.log(`      attendu : ${c.attendu}`);
      } finally { s.close(); }
    }
  } finally {
    try { rmSync(racineTmp, { recursive: true, force: true }); } catch { /* le tmp se nettoie seul */ }
  }

  // ZÉRO CAS JOUÉ EST UNE FAUTE, jamais un succès : c'est la porte que le
  // compteur ne gardait pas.
  const manques = cas.length - joues;
  if (manques) console.log(`\n${manques} cas NON JOUE(S) : l autocontrole ne peut pas conclure.`);
  console.log(fautes || manques
    ? `\n${fautes} FAUTE(S) et ${manques} cas non joue(s) sur ${cas.length} : la garde n est pas prouvee.`
    : `\nLes ${joues} cas tiennent : la garde VOIT les marqueurs, se TAIT sur un paquet qui ne les a pas, ATTEINT un morceau profond, ne PLANTE pas sur un Vite de developpement, distingue un ZERO NON FIABLE d une absence, et REFUSE une entree discordante comme une reference absente.`);
  return (fautes || joues < cas.length) ? 1 : 0;
}

if (process.argv[1] && process.argv[1].endsWith("paquet-servi.mjs")) {
  const a = (n, d = null) => { const i = process.argv.indexOf(n); return i > 0 && process.argv[i + 1] ? process.argv[i + 1] : d; };
  if (process.argv.includes("--selbsttest")) process.exit(await selbsttest());
  const base = a("--base");
  if (!base) { console.log("emploi : --base http://… [--reference <arbre>] [--attendu-entree index-XXXX.js] | --selbsttest"); process.exit(2); }
  const r = await datierLeServi(base, { reference: a("--reference", AUTRE_ARBRE), attenduEntree: a("--attendu-entree") });
  console.log(JSON.stringify(r, null, 1));
  process.exit(r.ok ? 0 : 1);
}
