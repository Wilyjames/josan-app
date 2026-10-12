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
  const nommes = [...new Set([...idx.t.matchAll(/(?:src|href)="([^"]*\/?assets\/[^"]+\.js)"/g)].map((m) => m[1]))];
  const entree = (nommes.find((x) => /\/index-[^/]+\.js$/.test(x)) || nommes[0] || null);
  const vus = [];
  const lus = [];
  let octets = 0;
  const lire = async (chemin) => {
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
    for (const m of t.matchAll(/["'](\.?\/?[\w./-]*assets\/[\w.-]+\.js)["']/g)) {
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
  // Un zéro n'est fiable que si la fouille est allée au bout : sinon c'est un
  // inconnu, et un inconnu se montre comme un fait, pas comme un zéro.
  const zeroFiable = vus.length > 0 || fouille.complete;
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
  const verdict = !calc.utilisable ? `MARQUEURS INUTILISABLES — ${calc.pourquoi}`
    : vus.length === 0 && !zeroFiable ? `ZERO NON FIABLE : aucun marqueur vu, mais la fouille n est pas allee au bout — c est un INCONNU, pas une absence. ${etendue} Releve un plafond plus haut, ou nomme un litteral porte par l entree.`
    : vus.length === 0 ? `AUCUN marqueur dans ce que le serveur sert, fouille allee au bout : le paquet est bati d une source qui ne les a pas (l arbre de reference, ou plus ancien). UNE MESURE FAITE ICI NE PROUVE RIEN DE CET ARBRE. ${etendue}`
    : vus.length === M.length ? `TOUS les marqueurs : le paquet servi est bati d une source aussi recente que celle d ici. ${etendue}`
    : `${vus.length}/${M.length} marqueurs : bati d une source de CET arbre, plus ancienne que sa tete (manque ${manquants.join(", ")}). ${etendue}`;
  // Un « ok » exige les DEUX quand les deux sont demandes : des marqueurs
  // utilisables ET vus, et l entree concordante si elle a ete nommee. Un zero
  // non fiable n est pas un oui : il refuse, comme un zero fiable, mais son
  // motif dit que la cause peut etre la fouille et non le paquet.
  const ok = calc.utilisable && vus.length > 0 && identite.ok !== false;
  return {
    ok, entree, entree_servie: entreeNue, marqueurs: M, marqueurs_utilisables: calc.utilisable, marqueurs_pourquoi: calc.pourquoi,
    reference: calc.reference, vus, manquants, fichiers: lus, octets,
    fouille, zero_fiable: zeroFiable,
    preuve_de: "LIGNEE (le paquet est bati d une source qui porte ou non ce que cet arbre a ajoute)" + (identite.ok === true ? " et IDENTITE (entree concordante)" : ", PAS l identite — deux branches nees du meme socle portent les memes litteraux"),
    identite: identite.dit, identite_ok: identite.ok,
    verdict: verdict + " " + identite.dit, base: racine, releve_le: new Date().toISOString(),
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
  const { statSync } = await import("node:fs");
  const calc = marqueursCalcules();
  const M = calc.marqueurs;
  console.log(`### AUTOCONTROLE · reference ${calc.reference} · ${M.length} marqueurs calcules\n   ${M.join("\n   ")}\n`);
  if (!calc.utilisable) { console.log("marqueurs inutilisables : " + calc.pourquoi); return 1; }

  const servir = (racine) => new Promise((res) => {
    const s = createServer((q, p) => {
      const chemin = decodeURIComponent(q.url.split("?")[0]);
      const f = join(racine, chemin === "/" ? "index.html" : chemin);
      if (!existsSync(f) || !statSync(f).isFile()) { p.writeHead(404); return p.end("non"); }
      p.writeHead(200, { "content-type": /\.html$/.test(f) ? "text/html" : "application/javascript" });
      p.end(readFileSync(f));
    });
    s.listen(0, "127.0.0.1", () => res({ s, port: s.address().port }));
  });

  const BON = "C:/Users/wilfr/JosanV10/lauf4-dist-B5qs7fIN";
  const PERIME = join(AUTRE_ARBRE, "dist");
  const cas = [
    { nom: "le paquet de CET arbre (copie figee du J0)", racine: BON, opts: { marqueurs: M }, veut: (r) => r.ok && r.vus.length > 0, attendu: "PASSE : des marqueurs vus" },
    { nom: "le dist de l ARBRE PRINCIPAL", racine: PERIME, opts: { marqueurs: M }, veut: (r) => !r.ok && r.vus.length === 0, attendu: "REFUS : aucun marqueur" },
    // Le cas que craint la coordination pour les fenetres cloud : sans arbre de
    // reference, la soustraction rend TOUS les litteraux et le paquet les porte
    // forcement. La garde doit REFUSER, pas se laisser flatter.
    { nom: "le bon paquet, mais SANS arbre de reference", racine: BON, opts: { reference: "C:/un-arbre-qui-nexiste-pas" }, veut: (r) => !r.ok && r.marqueurs_utilisables === false, attendu: "REFUS : marqueurs non discriminants" },
    // L identite, la ou les marqueurs ne disent que la lignee.
    { nom: "le bon paquet, mais une ENTREE ATTENDUE qui ne colle pas", racine: BON, opts: { marqueurs: M, attenduEntree: "index-PASCELUILA.js" }, veut: (r) => !r.ok && r.identite_ok === false, attendu: "REFUS : entree discordante" },
    { nom: "le bon paquet avec SON entree attendue", racine: BON, opts: { marqueurs: M, attenduEntree: "index-B5qs7fIN.js" }, veut: (r) => r.ok && r.identite_ok === true, attendu: "PASSE : entree concordante" },
    // LE CAS QU'A FAIT TROUVER LA FENÊTRE DES LECTURES : un littéral absent du
    // morceau d'entrée n'est pas un littéral absent. Fouille coupée au premier
    // morceau sur un paquet qui ne porte AUCUN marqueur : le zéro ne doit pas
    // se donner pour une absence, il doit se dire INCONNU.
    { nom: "le paquet perime, fouille COUPEE au premier morceau", racine: PERIME, opts: { marqueurs: M, maxFichiers: 1 }, veut: (r) => !r.ok && r.vus.length === 0 && r.zero_fiable === false && r.fouille.complete === false, attendu: "REFUS, et le zero dit NON FIABLE" },
    // Et le même paquet, fouille entière : là le zéro vaut une absence.
    { nom: "le paquet perime, fouille ENTIERE", racine: PERIME, opts: { marqueurs: M }, veut: (r) => !r.ok && r.vus.length === 0 && r.zero_fiable === true && r.fouille.complete === true, attendu: "REFUS, et le zero vaut une ABSENCE" },
  ];
  let fautes = 0, joues = 0;
  for (const c of cas) {
    if (!existsSync(join(c.racine, "index.html"))) { console.log(`  ? ${c.nom} : absent du disque, cas non joue (${c.racine})`); continue; }
    const { s, port } = await servir(c.racine);
    try {
      const r = await datierLeServi(`http://127.0.0.1:${port}`, c.opts);
      const bon = c.veut(r); joues += 1;
      if (!bon) fautes += 1;
      console.log(`  ${bon ? "✔" : "✗ FAUTE"} ${c.nom}`);
      console.log(`      ok=${r.ok} · entree ${r.entree_servie} · vus ${r.vus.length}/${r.marqueurs.length} · utilisables ${r.marqueurs_utilisables} · identite ${r.identite_ok}`);
      console.log(`      attendu : ${c.attendu}`);
    } finally { s.close(); }
  }
  // LE BILAN SE COMPTE : il annonçait « cinq cas » alors qu'il en joue sept, et
  // un chiffre écrit en dur périme dès qu'on ajoute un cas.
  console.log(fautes
    ? `\n${fautes} FAUTE(S) sur ${joues} cas joues : la garde ne distingue pas ces cas, elle ne garde rien.`
    : `\nLes ${joues} cas tiennent : la garde VOIT le bon paquet, se TAIT sur l ancien, REFUSE une reference absente, REFUSE une entree qui ne colle pas, et distingue un ZERO NON FIABLE d une absence.`);
  return fautes ? 1 : 0;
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
