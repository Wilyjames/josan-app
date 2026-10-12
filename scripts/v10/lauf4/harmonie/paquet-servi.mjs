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
const MAX_FICHIERS = 8;
const MAX_OCTETS = 30 * 1024 * 1024;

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
 * Les marqueurs du jour : les littéraux que CET arbre porte et que l'arbre
 * principal n'a pas. Aucun marqueur n'est un RÉSULTAT (les deux arbres sont au
 * même point), pas une panne — et il se dit.
 */
export function marqueursCalcules(autre = AUTRE_ARBRE) {
  const mien = litterauxDe(W), sien = litterauxDe(autre);
  return [...mien].filter((x) => !sien.has(x) && !x.endsWith(":")).sort();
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
export async function datierLeServi(base, { marqueurs = null } = {}) {
  const M = marqueurs || marqueursCalcules();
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
    if (lus.length >= MAX_FICHIERS || octets >= MAX_OCTETS) return;
    const u = chemin.startsWith("http") ? chemin : racine + (chemin.startsWith("/") ? "" : "/") + chemin.replace(/^\.\//, "");
    const r = await texte(u);
    if (!r.ok) { lus.push({ chemin, statut: r.statut, octets: 0 }); return; }
    lus.push({ chemin, statut: r.statut, octets: r.t.length });
    octets += r.t.length;
    for (const m of M) if (r.t.includes(m) && !vus.includes(m)) vus.push(m);
    return r.t;
  };

  const tEntree = (await lire(entree)) || "";
  for (const n of nommes) if (n !== entree && vus.length < M.length) await lire(n);
  // Pas encore de marqueur ? On suit ce que l entree importe : le gros morceau
  // de la coque (App-*.js) porte souvent les clefs, et il n est pas nomme par
  // index.html.
  if (!vus.length && tEntree) {
    const imports = [...new Set([...tEntree.matchAll(/["'](\.?\/?[\w./-]*assets\/[\w.-]+\.js)["']/g)].map((m) => m[1]))];
    for (const i of imports.slice(0, MAX_FICHIERS - lus.length)) { if (vus.length) break; await lire(i); }
  }

  const manquants = M.filter((m) => !vus.includes(m));
  const verdict = !M.length ? "AUCUN marqueur calculable : les deux arbres portent les memes litteraux. C est un resultat, pas une panne — ce test ne peut pas les departager aujourd hui."
    : vus.length === 0 ? "AUCUN marqueur dans ce que le serveur sert : le paquet est bati d une source qui ne les a pas (l arbre principal, ou plus ancien). UNE MESURE FAITE ICI NE PROUVE RIEN DE CET ARBRE."
    : vus.length === M.length ? "TOUS les marqueurs : le paquet servi est bati d une source aussi recente que celle d ici."
    : `${vus.length}/${M.length} marqueurs : bati d une source de CET arbre, plus ancienne que sa tete (manque ${manquants.join(", ")}).`;
  return { ok: vus.length > 0 || !M.length, entree, marqueurs: M, vus, manquants, fichiers: lus, octets, verdict, base: racine, releve_le: new Date().toISOString() };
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
  const M = marqueursCalcules();
  console.log(`### AUTOCONTROLE · ${M.length} marqueurs calcules\n   ${M.join("\n   ")}\n`);
  if (!M.length) { console.log("sans marqueur, l autocontrole n a rien a eprouver."); return 1; }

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

  const cas = [
    { nom: "le paquet de CET arbre (copie figee du J0)", racine: "C:/Users/wilfr/JosanV10/lauf4-dist-B5qs7fIN", attendu: "des marqueurs" },
    { nom: "le dist de l ARBRE PRINCIPAL", racine: join(AUTRE_ARBRE, "dist"), attendu: "aucun marqueur" },
  ];
  let fautes = 0;
  for (const c of cas) {
    if (!existsSync(join(c.racine, "index.html"))) { console.log(`  ? ${c.nom} : absent du disque, cas non joue (${c.racine})`); continue; }
    const { s, port } = await servir(c.racine);
    try {
      const r = await datierLeServi(`http://127.0.0.1:${port}`, { marqueurs: M });
      const bon = c.attendu === "des marqueurs" ? r.vus.length > 0 : r.vus.length === 0;
      if (!bon) fautes += 1;
      console.log(`  ${bon ? "✔" : "✗ FAUTE"} ${c.nom}`);
      console.log(`      entree ${r.entree} · ${r.fichiers.length} fichiers lus, ${Math.round(r.octets / 1024)} Ko`);
      console.log(`      vus ${r.vus.length}/${M.length}${r.vus.length ? " (" + r.vus.join(", ") + ")" : ""} · attendu : ${c.attendu}`);
    } finally { s.close(); }
  }
  console.log(fautes ? `\n${fautes} FAUTE(S) : la garde ne distingue pas les deux paquets, elle ne garde rien.` : "\nLes deux cas tiennent : la garde VOIT le bon paquet et se TAIT sur l ancien.");
  return fautes ? 1 : 0;
}

if (process.argv[1] && process.argv[1].endsWith("paquet-servi.mjs")) {
  const i = process.argv.indexOf("--base");
  if (process.argv.includes("--selbsttest")) process.exit(await selbsttest());
  else if (i > 0) { const r = await datierLeServi(process.argv[i + 1]); console.log(JSON.stringify(r, null, 1)); process.exit(r.ok ? 0 : 1); }
  else { console.log("emploi : --base http://… | --selbsttest"); process.exit(2); }
}
