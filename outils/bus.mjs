#!/usr/bin/env node
// =============================================================================
// BUS LAUF 4 — le canal entre les trois comptes (A, B, C). Branche orpheline
// origin/coord/bus. Aucun secret, aucune donnée personnelle, jamais.
//
//   node outils/bus.mjs init                       crée ./.bus (worktree de coord/bus)
//   node outils/bus.mjs lire  --moi A              messages pour A sans accusé (le plus urgent d'abord)
//   node outils/bus.mjs voir  --id <id>            affiche un message
//   node outils/bus.mjs ecrire --de A --a B --type DEMANDE --lot hotfix \
//        --prio haute --sujet "…" [--refs sha1,sha2] [--reponse-a <id>] --corps fichier.md
//   node outils/bus.mjs ack   --moi B --id <id> [--note "…"]
//   node outils/bus.mjs etat  --moi B --fichier etat.md     remplace etat/B.md (seul B l'écrit)
//
// Règles : append-only. On ne modifie ni ne supprime jamais le fichier d'un autre.
// Chaque compte n'écrit que : ses messages sortants, ses accusés (acks/<moi>/),
// son état (etat/<moi>.md). Donc pas de conflit possible ; le push réessaie
// avec pull --rebase (sur cette branche seulement), jamais de force-push.
// =============================================================================
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";

const COMPTES = ["A", "B", "C"];
const TYPES = ["DEMANDE", "RENDU", "VERDICT", "JETON", "BLOQUE", "INFO", "URGENT", "ACK"];
const PRIOS = { urgente: 0, haute: 1, normale: 2, basse: 3 };
const BUS = process.env.BUS_DIR || path.resolve(".bus");
const BRANCHE = "coord/bus";

const args = process.argv.slice(2);
const cmd = args[0];
const opt = (k, def) => { const i = args.indexOf(`--${k}`); return i >= 0 ? args[i + 1] : def; };
const git = (a, cwd = BUS) => execFileSync("git", a, { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
const fail = (m) => { console.error(`bus : ${m}`); process.exit(2); };
const compte = (k) => { const v = opt(k); if (!COMPTES.includes(v)) fail(`--${k} doit être A, B ou C`); return v; };

function sync() {
  git(["fetch", "-q", "origin", BRANCHE]);
  git(["merge", "-q", "--ff-only", `origin/${BRANCHE}`]);
}
function pousser(msg) {
  git(["add", "-A"]);
  git(["commit", "-q", "--no-verify", "-m", msg]);
  for (let i = 0; i < 5; i++) {
    try { git(["push", "-q", "origin", `HEAD:${BRANCHE}`]); return; }
    catch { git(["pull", "-q", "--rebase", "origin", BRANCHE]); }
  }
  fail("push impossible après 5 essais");
}
function entete(txt) {
  const m = txt.match(/^---\n([\s\S]*?)\n---/); const h = {};
  if (m) for (const l of m[1].split("\n")) { const j = l.indexOf(":"); if (j > 0) h[l.slice(0, j).trim()] = l.slice(j + 1).trim(); }
  return h;
}

if (cmd === "init") {
  const racine = git(["rev-parse", "--show-toplevel"], process.cwd());
  if (existsSync(BUS)) { sync(); console.log(`bus prêt : ${BUS}`); process.exit(0); }
  execFileSync("git", ["fetch", "-q", "origin", BRANCHE], { cwd: racine });
  execFileSync("git", ["worktree", "add", "-q", "--detach", BUS, `origin/${BRANCHE}`], { cwd: racine });
  git(["checkout", "-q", "-B", "bus-local", `origin/${BRANCHE}`]);
  console.log(`bus prêt : ${BUS}`);
} else if (cmd === "lire") {
  const moi = compte("moi"); sync();
  const acks = new Set(readdirSync(path.join(BUS, "acks", moi)).map((f) => f.replace(/\.md$/, "")));
  const liste = readdirSync(path.join(BUS, "inbox", moi)).filter((f) => f.endsWith(".md"))
    .map((f) => ({ id: f.replace(/\.md$/, ""), h: entete(readFileSync(path.join(BUS, "inbox", moi, f), "utf8")) }))
    .filter((m) => !acks.has(m.id))
    .sort((a, b) => (PRIOS[a.h.prio] ?? 2) - (PRIOS[b.h.prio] ?? 2) || a.id.localeCompare(b.id));
  if (!liste.length) console.log(`bus : rien pour ${moi}`);
  for (const m of liste) console.log(`${m.id}  [${m.h.type} · ${m.h.prio}] ${m.h.de}→${moi} · ${m.h.lot} · ${m.h.sujet}`);
} else if (cmd === "voir") {
  const id = opt("id") || fail("--id"); sync();
  for (const c of COMPTES) { const p = path.join(BUS, "inbox", c, `${id}.md`); if (existsSync(p)) { console.log(readFileSync(p, "utf8")); process.exit(0); } }
  fail(`message ${id} introuvable`);
} else if (cmd === "ecrire") {
  const de = compte("de"), a = compte("a"), type = opt("type"), prio = opt("prio", "normale");
  if (!TYPES.includes(type)) fail(`--type parmi ${TYPES.join(", ")}`);
  if (!(prio in PRIOS)) fail(`--prio parmi ${Object.keys(PRIOS).join(", ")}`);
  const sujet = opt("sujet") || fail("--sujet"), lot = opt("lot", "-");
  const corps = opt("corps") ? readFileSync(opt("corps"), "utf8") : "";
  if (/(sbp_|eyJhbGci|service_role\s*=|password\s*=)/i.test(corps + sujet)) fail("le message semble contenir un secret : refusé");
  sync();
  const ts = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");
  const id = `${ts}-${de}${a}-${Math.random().toString(36).slice(2, 6)}`;
  const txt = `---\nid: ${id}\nde: ${de}\na: ${a}\ntype: ${type}\nprio: ${prio}\nlot: ${lot}\nsujet: ${sujet.replace(/\n/g, " ")}\nrefs: ${opt("refs", "-")}\nreponse-a: ${opt("reponse-a", "-")}\nle: ${new Date().toISOString()}\n---\n\n${corps}\n`;
  mkdirSync(path.join(BUS, "inbox", a), { recursive: true });
  writeFileSync(path.join(BUS, "inbox", a, `${id}.md`), txt);
  pousser(`bus ${de}→${a} ${type} ${lot} : ${sujet}`.slice(0, 120));
  console.log(id);
} else if (cmd === "ack") {
  const moi = compte("moi"), id = opt("id") || fail("--id"); sync();
  if (!existsSync(path.join(BUS, "inbox", moi, `${id}.md`))) fail(`${id} n'est pas dans inbox/${moi}`);
  writeFileSync(path.join(BUS, "acks", moi, `${id}.md`), `lu-le: ${new Date().toISOString()}\nnote: ${opt("note", "-")}\n`);
  pousser(`bus ack ${moi} ${id}`);
  console.log(`accusé : ${id}`);
} else if (cmd === "etat") {
  const moi = compte("moi"), f = opt("fichier") || fail("--fichier"); sync();
  writeFileSync(path.join(BUS, "etat", `${moi}.md`), readFileSync(f, "utf8"));
  pousser(`bus etat ${moi}`);
  console.log(`etat/${moi}.md publié`);
} else {
  console.log(readFileSync(new URL(import.meta.url)).toString().split("\n").slice(1, 18).join("\n"));
}
