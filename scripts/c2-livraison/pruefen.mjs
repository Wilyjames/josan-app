// C2-LIVRAISON · lot interne I12 (18.12.2026) — contrôle docs-only de docs/plan-1217/compte2/LIVRAISON-C2.md.
// Ce script ne lit QUE le document et git (aucun fichier de src/, aucun fichier de paie) :
//   1. chaque sha citée entre ` ` (10 caractères hexadécimaux) existe et est contenue par au moins une branche d'origin ;
//   2. chaque paire « branche @ `sha` » (ou ligne de tableau « | reprise/… | `sha` | ») : la sha est un ancêtre de origin/<branche> ;
//   3. chaque clé citée (concept:, zwilling:, fix:, hotfix:, n3:) a sa fiche docs/schalter/<clé>.md, trouvée sur la base
//      (origin/reprise/pose-1217-l), dans l'arbre d'une sha citée, ou créée par un patch (« +++ b/docs/schalter/… ») d'une sha citée ;
//   4. il compte les branches (a2), les clés (c1), les migrations (d) et les BESOIN (e), dont ceux avec patch.
// Usage : node scripts/c2-livraison/pruefen.mjs [--check] [--doc <fichier>] [--base <ref>]
//   --check : code 1 si un contrôle échoue. Faire `git fetch` avant (les branches reprise/c2-* et la base).
import fs from "node:fs";
import { execFileSync } from "node:child_process";

export const DOC = "docs/plan-1217/compte2/LIVRAISON-C2.md";
export const BASE = "origin/reprise/pose-1217-l";

const SHA = /`([0-9a-f]{10})`/g;
const PAAR = /((?:reprise\/)?(?:c2-|audit-|p-audit-)[a-z0-9-]+) @ `([0-9a-f]{10})`/g;
const ZEILE = /^\| (reprise\/[a-z0-9-]+) \| `([0-9a-f]{10})`/gm;
const SCHLUESSEL = /\b((?:concept|zwilling|fix|hotfix|n3):[a-z0-9_]+_\d{4})\b/g;

// ——— fonctions pures (bancs sans git) ———
export function shasAus(text) {
  return [...new Set([...String(text).matchAll(SHA)].map((m) => m[1]))];
}

export function brancheVoll(name) {
  let b = name.startsWith("reprise/") ? name : `reprise/${name}`;
  if (!/-12\d\d$/.test(b)) b += "-1219";
  return b;
}

export function paareAus(text) {
  const t = String(text);
  const out = new Map();
  for (const m of t.matchAll(PAAR)) out.set(`${brancheVoll(m[1])}@${m[2]}`, { branche: brancheVoll(m[1]), sha: m[2] });
  for (const m of t.matchAll(ZEILE)) out.set(`${m[1]}@${m[2]}`, { branche: m[1], sha: m[2] });
  return [...out.values()];
}

export function schluesselAus(text) {
  return [...new Set([...String(text).matchAll(SCHLUESSEL)].map((m) => m[1]))].sort();
}

export function ficheFuer(schluessel) {
  const [art, rest] = schluessel.split(":");
  return `docs/schalter/${art}-${rest.replace(/_/g, "-")}.md`;
}

export function abschnitt(text, buchstabe) {
  const z = String(text).split("\n");
  const i = z.findIndex((l) => l.startsWith(`## (${buchstabe})`));
  if (i < 0) return "";
  let j = i + 1;
  while (j < z.length && !(z[j].startsWith("## ") && !z[j].startsWith(`## (${buchstabe})`))) j++;
  return z.slice(i, j).join("\n");
}

// lignes de données d'un tableau markdown (ni en-tête, ni séparateur)
export function datenZeilen(teil) {
  const z = String(teil).split("\n");
  return z.filter((l, i) => l.startsWith("| ") && !/^\|[-| ]+\|$/.test(l) && !(z[i + 1] || "").match(/^\|[-| ]+\|$/));
}

export function zaehlen(text) {
  const a2 = abschnitt(text, "a").split("### (a3)")[0].split("### (a2)")[1] || "";
  const c1 = abschnitt(text, "c").split("### (c2)")[0];
  const d = abschnitt(text, "d");
  const e = abschnitt(text, "e");
  const besoin = datenZeilen(e);
  return {
    branchen: datenZeilen(a2).length,
    schluessel: datenZeilen(c1).length,
    migrationen: datenZeilen(d).length,
    besoin: besoin.length,
    mitPatch: besoin.filter((l) => /\*\*oui : \d\d/.test(l)).length,
  };
}

// ——— contrôles git ———
function git(args) {
  try {
    return execFileSync("git", args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return null;
  }
}

export function pruefen({ doc = DOC, base = BASE } = {}) {
  const text = fs.readFileSync(doc, "utf8");
  const fehler = [];
  const shas = shasAus(text);
  // un seul relevé : tout l'historique des branches d'origin (≈ 130 000 commits, ~2 s)
  const origin = new Set((git(["rev-list", "--remotes=origin"]) || "").split("\n").map((s) => s.slice(0, 10)));
  for (const s of shas) if (!origin.has(s)) fehler.push(`sha ${s} : sur aucune branche d'origin`);
  const paare = paareAus(text);
  for (const { branche, sha } of paare) {
    if (git(["rev-parse", "--verify", "--quiet", `origin/${branche}`]) === null) { fehler.push(`${branche} @ ${sha} : branche absente d'origin`); continue; }
    if (git(["merge-base", "--is-ancestor", sha, `origin/${branche}`]) === null) fehler.push(`${branche} @ ${sha} : sha hors de la branche`);
  }
  // fiches : arbre docs/schalter de la base et de chaque sha citée, plus les fiches créées par un patch
  const fiches = new Set();
  for (const t of [base, ...shas.filter((s) => origin.has(s))]) {
    for (const f of (git(["ls-tree", "-r", "--name-only", t, "docs/schalter/"]) || "").split("\n")) if (f) fiches.add(f);
    const patch = git(["grep", "-h", "-o", "-E", "^\\+\\+\\+ b/docs/schalter/[^ ]+\\.md", t, "--", "docs/plan-1217/compte2/besoins"]);
    for (const l of (patch || "").split("\n")) if (l) fiches.add(l.replace(/^.*\+\+\+ b\//, ""));
  }
  const schluessel = schluesselAus(text);
  for (const k of schluessel) if (!fiches.has(ficheFuer(k))) fehler.push(`clé ${k} : fiche ${ficheFuer(k)} introuvable`);
  return { shas: shas.length, paare: paare.length, schluessel: schluessel.length, zahlen: zaehlen(text), fehler };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const arg = process.argv.slice(2);
  const wert = (n) => (arg.includes(n) ? arg[arg.indexOf(n) + 1] : undefined);
  const r = pruefen({ doc: wert("--doc") || DOC, base: wert("--base") || BASE });
  const z = r.zahlen;
  console.log(`LIVRAISON-C2 : ${r.shas} sha, ${r.paare} paires branche@sha, ${r.schluessel} clés citées`);
  console.log(`comptes : ${z.branchen} branches (a2) · ${z.schluessel} clés (c1) · ${z.migrationen} migration(s) (d) · ${z.besoin} BESOIN (e), dont ${z.mitPatch} avec patch`);
  for (const f of r.fehler) console.log(`ROUGE ${f}`);
  console.log(r.fehler.length ? `${r.fehler.length} écart(s)` : "0 écart");
  if (arg.includes("--check") && r.fehler.length) process.exit(1);
}
