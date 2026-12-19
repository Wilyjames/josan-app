#!/usr/bin/env node
// ============================================================
//  C2-INTEGRATION (lot 16) · INVENTAIRE FINAL — GÉNÉRÉ, JAMAIS ÉCRIT À LA MAIN.
//  Produit docs/plan-1217/compte2/INTEGRATION-FINAL.md à partir de deux sources seulement :
//   · `git log --first-parent <base>..<tete>` de reprise/c2-integration-1219 : ordre de fusion, sha fusionné
//     (2e parent de chaque merge), commits d'intégration (ajustements) ;
//   · le bus docs/plan-1217/compte2/PRETS.md (branche reprise/plan-1217) : chaque branche reprise/c2-* annoncée
//     → son DERNIER sha, la date et la fenêtre de ce PRÊT ; contenue ⇔ `git merge-base --is-ancestor sha tete`.
//  Les shas du bus doivent avoir été fetchés par leur nom ; un sha absent est dit « non lu ».
//  Les raisons d'une NON-intégration sont celles des consignes du lot 16 et de la COORDINATION 2 (table RAISON
//  ci-dessous) ; sans entrée, la raison est déduite de la base (pose m / pose n) ou dite « à préciser ».
//  Aucun réseau, aucun secret, aucune lecture de fichier de paie (seuls des noms de branches et des shas).
//  Usage : node scripts/c2-integration/final.mjs [--tete HEAD] [--base origin/reprise/pose-1217-l]
//          [--bus origin/reprise/plan-1217] [--aus docs/plan-1217/compte2/INTEGRATION-FINAL.md] [--check]
// ============================================================
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { execFileSync } from "node:child_process";

const R = new URL("../../", import.meta.url).pathname.replace(/\/$/, "");
const arg = (n, d) => { const i = process.argv.indexOf(n); return i > 0 && process.argv[i + 1] && !process.argv[i + 1].startsWith("--") ? process.argv[i + 1] : d; };
const TETE = arg("--tete", "HEAD");
const BASE = arg("--base", "origin/reprise/pose-1217-l");
const BUS = arg("--bus", "origin/reprise/plan-1217");
const AUS = arg("--aus", join(R, "docs/plan-1217/compte2/INTEGRATION-FINAL.md"));
const git = (...a) => { try { return execFileSync("git", a, { cwd: R, encoding: "utf8", maxBuffer: 64 << 20, stdio: ["ignore", "pipe", "ignore"] }).trimEnd(); } catch { return null; } };
const ist = (a, b) => git("merge-base", "--is-ancestor", a, b) !== null;
const kurz = (s) => (git("rev-parse", "--short=10", s) || s.slice(0, 10));

// Raisons connues (consignes du lot 16 et messages de la COORDINATION 2), jamais devinées.
const RAISON = {
  "c2-einstellen-a-1219": "exclue par la consigne du lot 16 (« ne pas intégrer »)",
  "c2-einstellen-b-1219": "exclue par la consigne du lot 16 (« ne pas intégrer »)",
  "c2-kontinuitaet-experte-1219": "exclue par la consigne du lot 16 (« ne pas intégrer »)",
  "c2-zugang-c1-1219": "pour le compte 1 (consigne du lot 16)",
  "c2-zwei-tabs-c1-1219": "pour le compte 1 (consigne du lot 16)",
  "c2-sicht-ma-planspiel-1219": "basée sur la pose m/n (consigne du lot 16)",
  "c2-rouges-pose-n-1219": "basée sur la pose n → ESSAI-N-PLUS / compte 1 (B) ; seul dddd250cef visé, sans objet ici (rueckkehr.js absent)",
  "c2-r10-503600-1219": "basée sur la pose n → ESSAI-N-PLUS / compte 1 (B)",
  "c2-stil-cle-1219": "basée sur la pose n → ESSAI-N-PLUS / compte 1 (B)",
  "c2-reprise-mutation-bancs-1219": "doublon : mutation-bancs 09c96b00c3 entre par c2-einmal-pur-1219",
  "c2-solveur-1219": "remplacée par c2-solveur-reprise-1219 (même contenu, conflits résolus)",
  "c2-solveur-schnell-1219": "remplacée par c2-solveur-reprise-1219 (même contenu, conflits résolus)",
  "c2-168-appelant-1219": "remplacée par 168-purete 1e0c4e75f3, posée en pose n (n°86) — décision COORDINATION 2",
  "c2-livraison-1219": "rapport / bancs de relecture, n'entre pas — décision COORDINATION 2",
  "c2-relecture-c1-pose-l-1219": "rapport / bancs de relecture, n'entre pas — décision COORDINATION 2",
  "c2-relecture-pose-n-1219": "rapport / bancs de relecture, n'entre pas — décision COORDINATION 2",
  "c2-profil-double-1219": "reprise par c2-reprise-profil-double-1219 @e6cbdb62ce (cherry-pick de 54f7db240a sur la tête, contenue)",
  "c2-perf-1219": "entre par c2-solveur-reprise-1219 (contenue dans solveur et solveur-schnell)",
};
const POSE_M = git("rev-parse", "origin/reprise/pose-1218-m");
const POSE_N = git("rev-parse", "origin/reprise/pose-1218-n-essai");
// « contient du propre de la pose X » ⇔ la base commune avec X n'est pas déjà dans la pose l.
const enthaeltPose = (pose, sha) => { if (!pose) return false; const mb = git("merge-base", sha, pose); return !!mb && !ist(mb, BASE); };
const basisRaison = (sha) => {
  // contenu équivalent déjà dans la tête (cherry-pick / reprise) : `git cherry` ne marque aucun commit « + ».
  const ch = git("cherry", TETE, sha);
  if (ch !== null && ch !== "" && !ch.split("\n").some((l) => l.startsWith("+"))) return "contenu déjà dans la tête sous un autre sha (git cherry : tous les commits équivalents)";
  // pose n contient la pose m : « pose n » seulement si la base commune avec n dépasse la pose m.
  const mbN = POSE_N ? git("merge-base", sha, POSE_N) : null;
  if (mbN && !ist(mbN, BASE) && !(POSE_M && ist(mbN, POSE_M))) return "basée sur la pose n (pose-1218-n-essai) — hors intégration (base pose l)";
  if (enthaeltPose(POSE_M, sha)) return "basée sur la pose m (pose-1218-m) — hors intégration (base pose l)";
  if (enthaeltPose(git("rev-parse", BUS), sha)) return "basée sur reprise/plan-1217 (branche de documents du bus) — documents de coordination, hors intégration";
  const mb = git("merge-base", sha, TETE);
  const dateien = mb ? (git("diff", "--name-only", mb, sha) || "").split("\n").filter(Boolean) : [];
  if (dateien.length && dateien.every((p) => p.startsWith("docs/"))) return `documents / patchs seuls (${dateien.length} fichiers sous docs/) — relecture ou BESOIN pour le compte 1, rien à fusionner dans src`;
  return null;
};

// 1. Bus : dernier PRÊT de chaque branche reprise/c2-*.
const prets = git("show", `${BUS}:docs/plan-1217/compte2/PRETS.md`) || "";
const busSha = kurz(BUS);
const bus = new Map();
for (const z of prets.split("\n")) {
  if (!z.startsWith("| 20")) continue;
  const c = z.split("|").map((x) => x.trim());
  const m = /reprise\/(c2-[a-z0-9-]+) @ ([0-9a-f]{7,40})/.exec(c[3] || "");
  if (!m) continue;
  bus.set(m[1], { sha: m[2], datum: c[1], fenster: c[2].replace(/\*\*/g, "") });
}

// 2. Ordre de fusion (first-parent).
const log = (git("log", "--first-parent", "--reverse", "--format=%H%x09%P%x09%s", `${BASE}..${TETE}`) || "").split("\n").filter(Boolean);
const shaZuName = new Map([...bus].map(([n, v]) => [git("rev-parse", v.sha) || v.sha, n]));
const fusions = [];
const anpassungen = [];
for (const l of log) {
  const [h, p, s] = l.split("\t");
  const eltern = p.split(" ");
  if (eltern.length < 2) {
    // le commit qui pose cet inventaire (et son script) n'est pas un ajustement : sinon le fichier ne serait jamais à jour.
    const nur = (git("diff", "--name-only", `${h}^`, h) || "").split("\n").filter(Boolean);
    if (nur.length && nur.every((f) => f === "docs/plan-1217/compte2/INTEGRATION-FINAL.md" || f.startsWith("scripts/c2-integration/"))) continue;
    anpassungen.push({ h: h.slice(0, 10), s }); continue;
  }
  const zweiter = eltern[1];
  const name = (/reprise\/(c2-[a-z0-9-]+)/.exec(s) || [])[1] || shaZuName.get(zweiter) || (/(c2-[a-z0-9-]+-1219)/.exec(s) || [])[1] || `commit isolé : ${(git("log", "-1", "--format=%s", zweiter) || "").slice(0, 80)}`;
  fusions.push({ h: h.slice(0, 10), name, sha: zweiter.slice(0, 10) });
}

// 3. Bus × tête.
const drin = [], draussen = [];
for (const [name, v] of [...bus].sort((a, b) => a[0].localeCompare(b[0]))) {
  const voll = git("rev-parse", "--verify", "--quiet", `${v.sha}^{commit}`);
  if (!voll) { draussen.push({ name, ...v, raison: "sha non lu (non fetché)" }); continue; }
  if (ist(voll, TETE)) { drin.push({ name, ...v, nr: fusions.findIndex((f) => f.name === name) + 1 }); continue; }
  draussen.push({ name, ...v, raison: RAISON[name] || basisRaison(voll) || "à préciser par la COORDINATION 2" });
}

const tete = kurz(TETE);
const out = [];
out.push("# C2-INTEGRATION — inventaire final de reprise/c2-integration-1219 — GÉNÉRÉ");
out.push("");
out.push("> Généré par `node scripts/c2-integration/final.mjs` — ne pas modifier à la main. `--check` vérifie qu'il est à jour.");
out.push(`> Tête lue : ${tete} (le commit qui ajoute ce fichier vient juste après) · Base : \`${BASE}\` @ ${kurz(BASE)} · Bus : \`${BUS}:docs/plan-1217/compte2/PRETS.md\` @ ${busSha}.`);
out.push("> « Contenue » = le DERNIER sha annoncé au bus est un ancêtre de la tête (`git merge-base --is-ancestor`). La paie n'est jamais lue.");
out.push("");
out.push(`## 1. Ordre de fusion (git log --first-parent, ${fusions.length} fusions)`);
out.push("");
out.push("| n° | merge | branche | sha fusionné | PRÊT du bus (dernier) |");
out.push("|---|---|---|---|---|");
fusions.forEach((f, i) => {
  const b = bus.get(f.name);
  const pret = b ? `${b.datum} · ${b.fenster} · @ ${b.sha}${b.sha.slice(0, 10) === f.sha ? "" : " (plus récent que le sha fusionné)"}` : "—";
  out.push(`| ${i + 1} | ${f.h} | ${f.name} | ${f.sha} | ${pret} |`);
});
out.push("");
out.push(`## 2. Lots du bus CONTENUS dans la tête (${drin.length})`);
out.push("");
out.push("| branche | dernier sha du bus | PRÊT du bus | entrée (n° de fusion, 0 = par une autre branche) |");
out.push("|---|---|---|---|");
for (const d of drin) out.push(`| ${d.name} | ${d.sha} | ${d.datum} · ${d.fenster} | ${d.nr} |`);
out.push("");
out.push(`## 3. Lots du bus NON contenus (${draussen.length})`);
out.push("");
out.push("| branche | dernier sha du bus | PRÊT du bus | raison |");
out.push("|---|---|---|---|");
for (const d of draussen) out.push(`| ${d.name} | ${d.sha} | ${d.datum} · ${d.fenster} | ${d.raison} |`);
out.push("");
out.push(`## 4. Commits d'intégration (ajustements, ${anpassungen.length})`);
out.push("");
for (const a of anpassungen) out.push(`- ${a.h} ${a.s}`);
out.push("");
out.push("## 5. Rouges connus hors lot (propriétaire)");
out.push("");
out.push("- `src/__tests__/chiffres-einsatz-1215` ⑤ et bancs -1215 de styles.js : `src/styles.js` de la pose (4d335bf1ec) → COMPTE 1.");
out.push("- `src/modules/v2/anschluss/__tests__/sicht-1218.test.js` ④ (lecteurs de echt.js / lage.js) : → ROUGES-POSE-N (base pose n, hors intégration).");
out.push("");
out.push("## 6. BESOIN COMPTE 1 (non appliqués ici)");
out.push("");
out.push("- styles.js 4d335bf1ec (gardes -1215) ; zielUebung.js:10/:61 → `sucheFuer()` ; patch bestaetigung-verantwortlich ;");
out.push("  patches `docs/plan-1217/compte2/besoins/` (c2-besoins, paie-jsx : 1-c2-sorties-faul-supabase, 2-lage-port-T4, 9-keine-paie-jsx-DERNIER).");
out.push("");
const text = out.join("\n").split("\n").map((l) => (l.startsWith("| ") ? `| ${l.slice(2, -2).split(" | ").map((c) => c.replace(/\|/g, "¦")).join(" | ")} |` : l)).join("\n");
if (process.argv.includes("--check")) {
  let alt = ""; try { alt = readFileSync(AUS, "utf8"); } catch { /* absent */ }
  // La ligne « Tête lue » change à chaque commit : comparée hors de cette ligne.
  const ohne = (t) => t.split("\n").filter((l) => !l.startsWith("> Tête lue")).join("\n");
  if (ohne(alt) !== ohne(text)) { console.error("INTEGRATION-FINAL.md n'est pas à jour"); process.exit(1); }
  console.log("INTEGRATION-FINAL.md à jour");
} else {
  writeFileSync(AUS, text);
  console.log(`${AUS} : ${fusions.length} fusions, ${drin.length} contenus, ${draussen.length} non contenus, ${anpassungen.length} ajustements`);
}
