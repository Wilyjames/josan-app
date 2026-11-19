#!/usr/bin/env node
// =============================================================================
// BUS 1111 — le canal entre les comptes (A = chef, M1…M9 = sous-coordinateurs)
// ET entre leurs fenêtres. Branche orpheline origin/coord/bus-1111. Aucun secret, aucune donnée
// personnelle, jamais.
//
// ADRESSES : un coordinateur = « A » ou « M1 »…« M9 ». Une fenêtre = « <compte>.<nom> »,
//   p. ex. « M1.paie », « A.train ». Nom : minuscules, chiffres, tirets, 1 à 40.
//   Toute fenêtre peut écrire à toute adresse. Chaque message entre deux fenêtres
//   est COPIÉ aux coordinateurs des deux comptes (dossier cc/), qui gardent le suivi.
//
//   node outils/bus.mjs init                       crée ./.bus (worktree de coord/bus-1111)
//   node outils/bus.mjs lire  --moi M1.paie          messages sans accusé (le plus urgent d'abord)
//   node outils/bus.mjs suivi --moi M1 [--n 30]     copies du trafic des fenêtres de M1 (coordinateurs)
//   node outils/bus.mjs voir  --id <id>             affiche un message
//   node outils/bus.mjs ecrire --de M1.paie --a A --type RENDU --lot paie \
//        --prio haute --sujet "…" [--refs sha1,sha2] [--reponse-a <id>] --corps fichier.md
//   node outils/bus.mjs ack   --moi M1.paie --id <id> [--note "…"]
//   node outils/bus.mjs etat  --moi M1 --fichier etat.md    remplace etat/M1.md (coordinateur seul)
//   node outils/bus.mjs annuaire --moi M1 --fichier annu.md remplace annuaire/M1.md : adresse → session
//
// Règles : append-only. On n'écrit que ses messages sortants, ses accusés
// (acks/<moi>/), et pour un coordinateur son état et son annuaire. Pas de conflit
// possible ; le push réessaie avec pull --rebase (sur cette branche seulement),
// jamais de force-push.
// =============================================================================
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const COMPTES = ["A", "M1", "M2", "M3", "M4", "M5", "M6", "M7", "M8", "M9"];
const TYPES = ["DEMANDE", "RENDU", "VERDICT", "JETON", "BLOQUE", "INFO", "URGENT", "ACK"];
const PRIOS = { urgente: 0, haute: 1, normale: 2, basse: 3 };
const ADRESSE = /^(A|M[1-9])(\.[a-z0-9][a-z0-9-]{0,39})?$/;
const BUS = process.env.BUS_DIR || path.resolve(".bus");
const BRANCHE = "coord/bus-1111";

const args = process.argv.slice(2);
const cmd = args[0];
const opt = (k, def) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : def; };
const git = (a, cwd = BUS) => execFileSync("git", a, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const fail = (m) => { console.error(`bus : ${m}`); process.exit(2); };
const adresse = (k) => { const v = opt(k); if (!v || !ADRESSE.test(v)) fail(`--${k} doit être A, M1…M9 ou <compte>.<nom> (minuscules, chiffres, tirets)`); return v; };
const coord = (k) => { const v = opt(k); if (!COMPTES.includes(v)) fail(`--${k} doit être A ou M1…M9 (coordinateur)`); return v; };
const compteDe = (a) => a.split(".")[0];
const lsMd = (d) => (existsSync(d) ? readdirSync(d).filter((f) => f.endsWith(".md")) : []);

function sync() {
  git(["fetch", "-q", "origin", BRANCHE]);
  // rebase (et non ff-only) : un message resté local après un push raté repart au prochain envoi.
  git(["rebase", "-q", `origin/${BRANCHE}`]);
}
function pousser(msg) {
  git(["add", "-A"]);
  git(["commit", "-q", "--no-verify", "-m", msg]);
  // Beaucoup de fenêtres écrivent en même temps : chacune n'écrit que ses propres
  // fichiers, donc le rebase réussit toujours ; on espace les essais au hasard
  // (attente exponentielle avec gigue) pour que les pushes ne se percutent plus.
  const dormir = (ms) => Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
  for (let i = 0; i < 12; i++) {
    try { git(["push", "-q", "origin", `HEAD:${BRANCHE}`]); return; }
    catch {
      dormir(Math.min(8000, 300 * 2 ** Math.min(i, 5)) * (0.5 + Math.random()));
      try { git(["pull", "-q", "--rebase", "origin", BRANCHE]); } catch { /* réessaie au tour suivant */ }
    }
  }
  fail("push impossible après 12 essais (le message est commité localement : relance la même commande plus tard)");
}
function entete(txt) {
  const m = txt.match(/^---\n([\s\S]*?)\n---/); const h = {};
  if (m) for (const l of m[1].split("\n")) { const j = l.indexOf(":"); if (j > 0) h[l.slice(0, j).trim()] = l.slice(j + 1).trim(); }
  return h;
}
function trouver(id) {
  for (const base of ["inbox", "cc"]) {
    const racine = path.join(BUS, base);
    if (!existsSync(racine)) continue;
    for (const d of readdirSync(racine)) { const p = path.join(racine, d, `${id}.md`); if (existsSync(p)) return p; }
  }
  return null;
}

if (cmd === "init") {
  const racine = git(["rev-parse", "--show-toplevel"], process.cwd());
  if (existsSync(BUS)) { sync(); console.log(`bus prêt : ${BUS}`); process.exit(0); }
  execFileSync("git", ["fetch", "-q", "origin", BRANCHE], { cwd: racine });
  execFileSync("git", ["worktree", "add", "-q", "--detach", BUS, `origin/${BRANCHE}`], { cwd: racine });
  git(["checkout", "-q", "-B", "bus-local", `origin/${BRANCHE}`]);
  console.log(`bus prêt : ${BUS}`);
} else if (cmd === "lire") {
  const moi = adresse("moi"); sync();
  const acks = new Set(lsMd(path.join(BUS, "acks", moi)).map((f) => f.replace(/\.md$/, "")));
  const liste = lsMd(path.join(BUS, "inbox", moi))
    .map((f) => ({ id: f.replace(/\.md$/, ""), h: entete(readFileSync(path.join(BUS, "inbox", moi, f), "utf8")) }))
    .filter((m) => !acks.has(m.id))
    .sort((a, b) => (PRIOS[a.h.prio] ?? 2) - (PRIOS[b.h.prio] ?? 2) || a.id.localeCompare(b.id));
  if (!liste.length) console.log(`bus : rien pour ${moi}`);
  for (const m of liste) console.log(`${m.id}  [${m.h.type} · ${m.h.prio}] ${m.h.de}→${moi} · ${m.h.lot} · ${m.h.sujet}`);
} else if (cmd === "suivi") {
  const moi = coord("moi"), n = Number(opt("n", "30")); sync();
  const liste = lsMd(path.join(BUS, "cc", moi)).sort().slice(-n)
    .map((f) => ({ id: f.replace(/\.md$/, ""), h: entete(readFileSync(path.join(BUS, "cc", moi, f), "utf8")) }));
  if (!liste.length) console.log(`bus : aucune copie pour ${moi}`);
  for (const m of liste) console.log(`${m.id}  [${m.h.type} · ${m.h.prio}] ${m.h.de}→${m.h.a} · ${m.h.lot} · ${m.h.sujet}`);
} else if (cmd === "voir") {
  const id = opt("id") || fail("--id"); sync();
  const p = trouver(id); if (!p) fail(`message ${id} introuvable`);
  console.log(readFileSync(p, "utf8"));
} else if (cmd === "ecrire") {
  const de = adresse("de"), a = adresse("a"), type = opt("type"), prio = opt("prio", "normale");
  if (!TYPES.includes(type)) fail(`--type parmi ${TYPES.join(", ")}`);
  if (!(prio in PRIOS)) fail(`--prio parmi ${Object.keys(PRIOS).join(", ")}`);
  const sujet = opt("sujet") || fail("--sujet"), lot = opt("lot", "-");
  // 19.11 (M6) : une option inconnue (ex. --fichier) était ignorée en silence et le message partait VIDE (10 messages M6.diag).
  const permises = ["de", "a", "type", "prio", "sujet", "lot", "refs", "reponse-a", "corps"];
  for (const x of args.slice(1)) if (x.startsWith("--") && !permises.includes(x.slice(2))) fail(`option inconnue ${x} (permises : --${permises.join(", --")})`);
  const corps = opt("corps") ? readFileSync(opt("corps"), "utf8") : "";
  if (!corps.trim() && type !== "ACK") fail("corps vide : --corps <fichier non vide> est requis (sauf ACK)");
  if (/(sbp_|eyJhbGci|service_role\s*=|password\s*=)/i.test(corps + sujet)) fail("le message semble contenir un secret : refusé");
  sync();
  const ts = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  const court = (x) => x.replace(".", "_");
  const id = `${ts}-${court(de)}-${court(a)}-${Math.random().toString(36).slice(2, 6)}`;
  const txt = `---\nid: ${id}\nde: ${de}\na: ${a}\ntype: ${type}\nprio: ${prio}\nlot: ${lot}\nsujet: ${sujet.replace(/\n/g, " ")}\nrefs: ${opt("refs", "-")}\nreponse-a: ${opt("reponse-a", "-")}\nle: ${new Date().toISOString()}\n---\n\n${corps}\n`;
  mkdirSync(path.join(BUS, "inbox", a), { recursive: true });
  writeFileSync(path.join(BUS, "inbox", a, `${id}.md`), txt);
  // Copie aux coordinateurs des deux comptes, sauf au destinataire et à l'expéditeur eux-mêmes.
  for (const c of new Set([compteDe(de), compteDe(a)])) {
    if (c === a || c === de) continue;
    mkdirSync(path.join(BUS, "cc", c), { recursive: true });
    writeFileSync(path.join(BUS, "cc", c, `${id}.md`), txt);
  }
  pousser(`bus ${de}→${a} ${type} ${lot} : ${sujet}`.slice(0, 120));
  console.log(id);
} else if (cmd === "ack") {
  const moi = adresse("moi"), id = opt("id") || fail("--id"); sync();
  if (!existsSync(path.join(BUS, "inbox", moi, `${id}.md`))) fail(`${id} n'est pas dans inbox/${moi}`);
  mkdirSync(path.join(BUS, "acks", moi), { recursive: true });
  writeFileSync(path.join(BUS, "acks", moi, `${id}.md`), `lu-le: ${new Date().toISOString()}\nnote: ${opt("note", "-")}\n`);
  pousser(`bus ack ${moi} ${id}`);
  console.log(`accusé : ${id}`);
} else if (cmd === "etat" || cmd === "annuaire") {
  const moi = coord("moi"), f = opt("fichier") || fail("--fichier"); sync();
  const dossier = cmd === "etat" ? "etat" : "annuaire";
  mkdirSync(path.join(BUS, dossier), { recursive: true });
  writeFileSync(path.join(BUS, dossier, `${moi}.md`), readFileSync(f, "utf8"));
  pousser(`bus ${dossier} ${moi}`);
  console.log(`${dossier}/${moi}.md publié`);
} else {
  console.log(readFileSync(new URL(import.meta.url)).toString().split("\n").slice(1, 26).join("\n"));
}
