#!/usr/bin/env node
// SIM5 · Consolidateur de l'Ist
//
// Lit tout ce que les lignes de mesure ont déposé sous RUN/ist/, et compose
// RUN/IST-observations.json au format EXACT attendu par
// RUN/paket/08-VERIFIER-RESULTATS.mjs (lu ligne à ligne avant d'écrire ceci).
//
// Règles de fond, non négociables :
//   - Ne JUGE rien, ne MESURE rien : il ne fait que rassembler ce que d'autres
//     ont observé, en gardant les IDs du gabarit RUN/paket/05-IST-NON-EXECUTE.json.
//   - Ne réécrit JAMAIS le Soll (02-SOLL-144-ETAPES.json) ni le gabarit (05) ni
//     le vérificateur (08) : ces trois fichiers ne sont ouverts qu'en lecture.
//   - N'invente aucune valeur. Ce qu'aucune ligne n'a mesuré reste NOT_RUN.
//   - Refuse un PASS dont la preuve n'existe pas sur le disque ou est vide.
//   - Nomme (sans les absorber) : un ID inconnu du contrat, un doublon entre
//     fichiers, une preuve hors du dossier evidence/, un statut inconnu.
//   - Ne touche jamais RUN/ist/*, RUN/etat/*, RUN/WELT-SIM5.json ni
//     RUN/STATE.json : un fichier, un écrivain, et ce ne sont pas les miens.
//
// Usage : node RUN/scripts/consolider-ist.mjs

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execFileSync } from "node:child_process";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const RUN = path.resolve(HERE, "..");
const PAKET = path.join(RUN, "paket");
const IST_DIR = path.join(RUN, "ist");
const CONTRACT_PATH = path.join(PAKET, "02-SOLL-144-ETAPES.json");
const GABARIT_PATH = path.join(PAKET, "05-IST-NON-EXECUTE.json");
const OUT_OBSERVATIONS = path.join(RUN, "IST-observations.json");
const OUT_COUVERTURE = path.join(RUN, "COUVERTURE.md");
const OUT_RAPPORT = path.join(RUN, "IST-consolidation-rapport.json");

const STAGING_URL = "https://josan-app-staging.josan-cockpit.workers.dev";

function load(p) {
  return JSON.parse(fs.readFileSync(p, "utf8").replace(/^﻿/, ""));
}

function stableStringify(value) {
  const seen = new WeakSet();
  const sort = (v) => {
    if (v && typeof v === "object") {
      if (seen.has(v)) return "[cycle]";
      seen.add(v);
      if (Array.isArray(v)) return v.map(sort);
      const out = {};
      for (const k of Object.keys(v).sort()) out[k] = sort(v[k]);
      return out;
    }
    return v;
  };
  return JSON.stringify(sort(value));
}

function listJsonFiles(dir) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  const walk = (d) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.isFile() && entry.name.toLowerCase().endsWith(".json")) out.push(full);
    }
  };
  walk(dir);
  out.sort();
  return out;
}

function nowBerlin() {
  try {
    return new Intl.DateTimeFormat("fr-FR", {
      timeZone: "Europe/Berlin",
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", second: "2-digit",
    }).format(new Date()) + " (Europe/Berlin)";
  } catch {
    return new Date().toISOString();
  }
}

// ---------------------------------------------------------------------------
// 1. Sources en lecture seule : contrat, gabarit
// ---------------------------------------------------------------------------

if (!fs.existsSync(CONTRACT_PATH)) {
  console.error(`Contrat introuvable : ${CONTRACT_PATH}`);
  process.exit(1);
}
if (!fs.existsSync(GABARIT_PATH)) {
  console.error(`Gabarit introuvable : ${GABARIT_PATH}`);
  process.exit(1);
}

const contract = load(CONTRACT_PATH);
const gabarit = load(GABARIT_PATH);
const output = JSON.parse(JSON.stringify(gabarit)); // clone profond, jamais le gabarit lui-même

const validStatuses = new Set(contract.lifecycle_statuses || []);
// Les niveaux de preuve (evidence_levels) ne sont volontairement pas rejugés
// ici : juger si un proof_level convient au geste est le travail du
// vérificateur (08) et des lignes de mesure, pas du consolidateur.

// IDs requis par le contrat, par section — mêmes ensembles que ceux que
// construit 08-VERIFIER-RESULTATS.mjs.
const stepLookup = new Map();
for (const step of contract.steps || []) {
  for (const instance of step.instances || []) stepLookup.set(instance.id, { step, instance });
}
const depLookup = new Map();
for (const department of contract.departments || []) {
  for (const check of department.employee_checks || []) depLookup.set(check.id, { department, check });
}
const crosscutLookup = new Map((contract.crosscuts || []).map((c) => [c.id, c]));
const numericLookup = new Map((contract.numeric_oracles || []).map((o) => [o.id, o]));

function categoryOf(id) {
  if (stepLookup.has(id)) return "step";
  if (depLookup.has(id)) return "department";
  if (crosscutLookup.has(id)) return "crosscut";
  if (numericLookup.has(id)) return "numeric";
  return null;
}

// ---------------------------------------------------------------------------
// 2. Moisson de RUN/ist/ — par ID, jamais par nom de fichier
// ---------------------------------------------------------------------------

// Alias top-level reconnus pour les trois champs d'en-tête. "build_servi" en
// est volontairement absent : dans les fichiers réels, c'est un OBJET (nom du
// bundle + heure de lecture), pas le SHA — le confondre avec application_sha
// a produit une fausse contradiction dès le premier essai sur l'arbre réel.
const metaAliases = {
  application_sha: ["application_sha", "commit", "build_commit", "sha", "commit_sha"],
  environment: ["environment", "monde", "env"],
  executed_by: ["executed_by", "ligne", "session", "executedBy"],
};
// Chemins imbriqués connus, en plus des alias plats ci-dessus — observés
// dans les fichiers réels de S4 (`code_mesure.head`).
const metaNestedPaths = {
  application_sha: [["code_mesure", "head"], ["build_servi", "commit"], ["build_servi", "sha"]],
};
const SHA_RE = /^[0-9a-f]{7,40}$/i;
const metaCandidates = { application_sha: [], environment: [], executed_by: [] };

const recordsByCategory = { step: new Map(), department: new Map(), crosscut: new Map(), numeric: new Map() };
const idsInconnus = []; // { id, fichier }
const fichiersIllisibles = []; // { fichier, erreur }
const fichiersContributeurs = new Set(); // fichiers ayant livré au moins une fiche reconnue
const racinesParsees = new Map(); // relFile -> objet racine, pour la moisson d'en-tête différée

function pushMetaCandidate(metaKey, value, relFile, via) {
  if (typeof value !== "string" || value === "") return;
  if (metaKey === "application_sha" && !SHA_RE.test(value)) return; // pas un SHA plausible : ignoré, pas deviné
  metaCandidates[metaKey].push({ value, fichier: relFile, via });
}

function collectMeta(node, relFile) {
  if (!node || typeof node !== "object" || Array.isArray(node)) return;
  for (const [metaKey, aliases] of Object.entries(metaAliases)) {
    for (const alias of aliases) {
      if (node[alias] !== undefined && node[alias] !== null) { pushMetaCandidate(metaKey, node[alias], relFile, alias); break; }
    }
  }
  for (const [metaKey, paths] of Object.entries(metaNestedPaths)) {
    for (const p of paths) {
      let v = node;
      for (const step of p) v = v && typeof v === "object" ? v[step] : undefined;
      if (v !== undefined && v !== null) pushMetaCandidate(metaKey, v, relFile, p.join("."));
    }
  }
}

// Une fiche d'observation se reconnaît à sa FORME (id + status + ist), pas au
// seul fait qu'un champ s'appelle "id" et reprenne par coïncidence une chaîne
// du contrat. Beaucoup de fichiers sous RUN/ist/ sont des notes de travail
// ENGINE (ex. S4 : des sous-contrôles internes "CONS-1-LAGER", un tableau
// `resultats` avec `ok`/`moteur`/`soll_recalcule` mais sans `status` ni
// `ist`) : ce ne sont pas encore des fiches Ist, et les lire comme telles
// fabriquerait une consolidation à partir de ce qui n'a pas été déclaré
// comme tel — exactement ce qu'il ne faut jamais faire.
function looksLikeObservationRecord(item) {
  return !!item && typeof item === "object" && !Array.isArray(item)
    && typeof item.id === "string" && "status" in item && "ist" in item;
}

function harvestArray(arr, relFile) {
  if (!Array.isArray(arr)) return;
  for (const item of arr) {
    if (!looksLikeObservationRecord(item)) continue;
    const cat = categoryOf(item.id);
    if (!cat) { idsInconnus.push({ id: item.id, fichier: relFile }); continue; }
    fichiersContributeurs.add(relFile);
    const list = recordsByCategory[cat].get(item.id) || [];
    list.push({ fichier: relFile, record: item });
    recordsByCategory[cat].set(item.id, list);
  }
}

const CONTAINER_KEYS = new Set(["step_instances", "department_checks", "crosscuts", "numeric_oracles"]);

// La moisson reste volontairement PEU profonde : un tableau à la racine du
// fichier, ou à un niveau d'emballage (ex. {data:{step_instances:[...]}}), est
// un tableau de fiches ; on n'y descend jamais plus bas (les `assertions`
// d'une fiche `ist` ne sont pas des fiches, et ne doivent jamais être lues
// comme telles).
// Ne moissonne QUE les fiches (id+status+ist) ; l'en-tête (application_sha,
// environment, executed_by) se lit plus tard, et seulement dans les fichiers
// qui ont effectivement livré au moins une fiche reconnue (cf. §2 bis) — un
// fichier de notes ENGINE qui ne livre aucune fiche ne doit pas pouvoir
// réclamer ou contredire le SHA de la consolidation.
function harvestFromParsed(parsed, relFile) {
  if (Array.isArray(parsed)) {
    harvestArray(parsed, relFile);
    return;
  }
  if (!parsed || typeof parsed !== "object") return;

  const hasContainer = Object.keys(parsed).some((k) => CONTAINER_KEYS.has(k) && Array.isArray(parsed[k]));
  if (!hasContainer) {
    // Le fichier entier est peut-être une fiche isolée (harvestArray revérifie
    // sa forme avec looksLikeObservationRecord ; sinon elle est ignorée ici).
    harvestArray([parsed], relFile);
  }

  for (const key of Object.keys(parsed)) {
    const val = parsed[key];
    if (Array.isArray(val)) {
      harvestArray(val, relFile);
    } else if (val && typeof val === "object") {
      for (const innerKey of Object.keys(val)) {
        const innerVal = val[innerKey];
        if (Array.isArray(innerVal)) harvestArray(innerVal, relFile);
      }
    }
  }
}

// §2 bis — en-tête : lue seulement sur les fichiers contributeurs, à la
// racine et sur un niveau d'emballage (ex. {meta:{ligne, code_mesure:{...}}}).
function collectMetaIfContributor(parsed, relFile) {
  if (!fichiersContributeurs.has(relFile) || !parsed || typeof parsed !== "object" || Array.isArray(parsed)) return;
  collectMeta(parsed, relFile);
  for (const key of Object.keys(parsed)) {
    const val = parsed[key];
    if (val && typeof val === "object" && !Array.isArray(val)) collectMeta(val, relFile);
  }
}

const istFiles = listJsonFiles(IST_DIR);
for (const abs of istFiles) {
  const rel = path.relative(RUN, abs).replaceAll("\\", "/");
  let parsed;
  try {
    parsed = load(abs);
  } catch (e) {
    fichiersIllisibles.push({ fichier: rel, erreur: String(e && e.message || e) });
    continue;
  }
  racinesParsees.set(rel, parsed);
  harvestFromParsed(parsed, rel);
}
for (const [rel, parsed] of racinesParsees) collectMetaIfContributor(parsed, rel);

// ---------------------------------------------------------------------------
// 3. Doublons — un ID vu dans plus d'un fichier se nomme, ne se fusionne pas
//    silencieusement. S'il s'agit du même contenu, il n'est pas bloquant.
// ---------------------------------------------------------------------------

const doublons = []; // { id, section, fichiers, conflit }
const resolved = { step: new Map(), department: new Map(), crosscut: new Map(), numeric: new Map() };

for (const cat of Object.keys(recordsByCategory)) {
  for (const [id, list] of recordsByCategory[cat]) {
    if (list.length === 1) {
      resolved[cat].set(id, list[0]);
      continue;
    }
    const serialized = list.map((x) => stableStringify(x.record));
    const conflit = !serialized.every((s) => s === serialized[0]);
    doublons.push({ id, section: cat, fichiers: list.map((l) => l.fichier), conflit });
    if (!conflit) resolved[cat].set(id, list[0]);
    // en cas de conflit : on ne choisit pas, l'ID reste au défaut du gabarit (NOT_RUN)
  }
}

// ---------------------------------------------------------------------------
// 4. Preuve — même règle de confinement que le vérificateur (evidenceRoot = RUN)
// ---------------------------------------------------------------------------

function checkEvidence(refs) {
  if (!Array.isArray(refs) || refs.length === 0) return { ok: false, reason: "aucune preuve référencée" };
  for (const ref of refs) {
    const name = typeof ref === "string" ? ref : ref?.path;
    if (typeof name !== "string" || path.isAbsolute(name)) {
      return { ok: false, reason: `preuve absente ou chemin absolu (${JSON.stringify(ref)})` };
    }
    const resolvedPath = path.resolve(RUN, name);
    const relative = path.relative(RUN, resolvedPath);
    if (relative.startsWith("..") || path.isAbsolute(relative) || !relative.replaceAll("\\", "/").startsWith("evidence/")) {
      return { ok: false, reason: `preuve hors du dossier evidence/ (${name})` };
    }
    try {
      const st = fs.statSync(resolvedPath);
      if (!st.isFile() || st.size === 0) return { ok: false, reason: `preuve non fichier ou vide (${name})` };
    } catch {
      return { ok: false, reason: `preuve introuvable sur le disque (${name})` };
    }
  }
  return { ok: true };
}

// ---------------------------------------------------------------------------
// 5. Application sur le clone du gabarit — jamais une valeur inventée
// ---------------------------------------------------------------------------

const statutsInconnus = []; // { id, section, statut, fichier }
const passRefuses = []; // { id, section, fichier, raison }
const appliques = { step: 0, department: 0, crosscut: 0, numeric: 0 };

function applyCategory(section, outArray, resolvedMap) {
  const indexById = new Map(outArray.map((r, i) => [r.id, i]));
  for (const [id, { fichier, record }] of resolvedMap) {
    const idx = indexById.get(id);
    if (idx === undefined) {
      // Ne devrait jamais arriver : categoryOf() s'appuie déjà sur le contrat,
      // dont le gabarit est le miroir. Nommé plutôt qu'absorbé, au cas où.
      idsInconnus.push({ id, fichier, raison: "absent du gabarit malgré une catégorie reconnue" });
      continue;
    }
    const target = outArray[idx];
    const statut = typeof record.status === "string" ? record.status : "NOT_RUN";
    if (!validStatuses.has(statut)) {
      statutsInconnus.push({ id, section, statut, fichier });
      continue; // record ignoré, le gabarit garde NOT_RUN
    }
    if (statut === "PASS") {
      const verif = checkEvidence(record.evidence);
      if (!verif.ok) {
        passRefuses.push({ id, section, fichier, raison: verif.reason });
        continue; // PASS refusé : l'ID reste au défaut du gabarit (NOT_RUN)
      }
    }
    target.status = statut;
    target.ist = record.ist ?? null;
    target.evidence = Array.isArray(record.evidence) ? record.evidence : [];
    appliques[section]++;
  }
}

applyCategory("step", output.step_instances, resolved.step);
applyCategory("department", output.department_checks, resolved.department);
applyCategory("crosscut", output.crosscuts, resolved.crosscut);
applyCategory("numeric", output.numeric_oracles, resolved.numeric);

// ---------------------------------------------------------------------------
// 6. En-tête : application_sha, environment, executed_by — jamais inventés
// ---------------------------------------------------------------------------

function resolveSingleMeta(key) {
  const candidates = metaCandidates[key];
  const distinct = [...new Set(candidates.map((c) => c.value))];
  return { distinct, candidates };
}

const shaMeta = resolveSingleMeta("application_sha");
const envMeta = resolveSingleMeta("environment");
const execMeta = resolveSingleMeta("executed_by");

let application_sha = null, application_sha_source = null, application_sha_conflit = false;
if (shaMeta.distinct.length === 1) {
  application_sha = shaMeta.distinct[0];
  application_sha_source = `mesuré (déclaré par ${shaMeta.candidates[0].fichier})`;
} else if (shaMeta.distinct.length > 1) {
  application_sha_conflit = true;
  application_sha_source = `CONTRADICTION non résolue entre fichiers ist/ : ${shaMeta.distinct.join(", ")}`;
} else {
  // Repli explicitement autorisé par la mission : le SHA de la branche.
  // Ciblé sur origin/sim5/kampagne — jamais le HEAD local de cet arbre, qui
  // est un worktree partagé et réassigné d'une ligne à l'autre en cours de
  // campagne (vu de mes propres yeux le 21.10 : cet arbre a changé de
  // branche PENDANT cette exécution). Le HEAD local de "cet arbre, là,
  // maintenant" ne dit rien d'utile sur le code de la campagne.
  let branchActuelle = null;
  try { branchActuelle = execFileSync("git", ["rev-parse", "--abbrev-ref", "HEAD"], { cwd: RUN, encoding: "utf8" }).trim(); } catch { /* ignoré */ }
  try {
    const sha = execFileSync("git", ["rev-parse", "origin/sim5/kampagne"], { cwd: RUN, encoding: "utf8" }).trim();
    application_sha = sha;
    application_sha_source = `repli git (aucune ligne n'a encore déclaré de build_servi) : tip de origin/sim5/kampagne` +
      (branchActuelle && branchActuelle !== "sim5/kampagne" ? ` (cet arbre est actuellement sur la branche ${branchActuelle}, pas kampagne — ignoré à dessein)` : "") +
      `, non confirmé par une lecture d'écran`;
  } catch {
    try {
      const sha = execFileSync("git", ["rev-parse", "HEAD"], { cwd: RUN, encoding: "utf8" }).trim();
      application_sha = sha;
      application_sha_source = `repli git (origin/sim5/kampagne illisible ici) : HEAD de la branche ${branchActuelle || "?"} dans cet arbre, non confirmé par une lecture d'écran`;
    } catch {
      application_sha_source = "introuvable (ni fichier ist/, ni git disponible)";
    }
  }
}

let environment = null, environment_source = null, environment_conflit = false;
if (envMeta.distinct.length === 1) {
  environment = envMeta.distinct[0];
  environment_source = `mesuré (déclaré par ${envMeta.candidates[0].fichier})`;
} else if (envMeta.distinct.length > 1) {
  environment_conflit = true;
  environment_source = `CONTRADICTION non résolue entre fichiers ist/ : ${envMeta.distinct.join(", ")}`;
} else {
  environment = STAGING_URL;
  environment_source = "constante documentée dans RUN.md (monde de jeu de la campagne), aucune ligne n'a encore déclaré son environnement mesuré";
}

let executed_by = null, executed_by_source;
if (execMeta.distinct.length > 0) {
  executed_by = execMeta.distinct.sort();
  executed_by_source = `déclaré par : ${execMeta.candidates.map((c) => c.fichier).join(", ")}`;
} else {
  executed_by_source = "aucune ligne n'a encore déclaré son identité dans ses fichiers ist/";
}

output.application_sha = application_sha_conflit ? null : application_sha;
output.environment = environment_conflit ? null : environment;
output.executed_by = executed_by;

// ---------------------------------------------------------------------------
// 7. Tableau de bord
// ---------------------------------------------------------------------------

const SECTIONS = [
  { key: "step", label: "Étapes (step_instances)", total: (contract.counts && contract.counts.instances) || output.step_instances.length, array: output.step_instances },
  { key: "department", label: "Contrôles de profil (department_checks)", total: (contract.counts && contract.counts.department_checks) || output.department_checks.length, array: output.department_checks },
  { key: "crosscut", label: "Transversaux (crosscuts)", total: (contract.counts && contract.counts.crosscuts) || output.crosscuts.length, array: output.crosscuts },
  { key: "numeric", label: "Oracles numériques (numeric_oracles)", total: (contract.counts && contract.counts.numeric_oracles) || output.numeric_oracles.length, array: output.numeric_oracles },
];

const STATUTS_DASHBOARD = ["PASS", "FAILED", "BLOCKED_ENV", "BLOCKED_CALENDAR", "SOLL_TO_DECIDE", "NOT_RUN"];

function countsFor(array) {
  const counts = {};
  for (const row of array) counts[row.status] = (counts[row.status] || 0) + 1;
  return counts;
}

const dashboard = SECTIONS.map((s) => ({ ...s, counts: countsFor(s.array) }));

console.log("=== SIM5 · tableau de bord de la campagne (consolidation Ist) ===");
for (const s of dashboard) {
  const parts = STATUTS_DASHBOARD.map((st) => `${st}=${s.counts[st] || 0}`);
  const autres = Object.keys(s.counts).filter((k) => !STATUTS_DASHBOARD.includes(k));
  const autresTxt = autres.length ? ` (+ ${autres.map((k) => `${k}=${s.counts[k]}`).join(", ")})` : "";
  console.log(`${s.label} — ${s.array.length}/${s.total} : ${parts.join(", ")}${autresTxt}`);
}
console.log(`Fichiers ist/ lus : ${istFiles.length} ; appliqués : step=${appliques.step}, department=${appliques.department}, crosscut=${appliques.crosscut}, numeric=${appliques.numeric}`);
console.log(`Anomalies nommées : IDs inconnus=${idsInconnus.length}, doublons=${doublons.length} (dont conflits=${doublons.filter((d) => d.conflit).length}), PASS refusés=${passRefuses.length}, statuts inconnus=${statutsInconnus.length}, fichiers illisibles=${fichiersIllisibles.length}`);

// ---------------------------------------------------------------------------
// 8. Écriture — IST-observations.json (format exact), rapport, COUVERTURE.md
// ---------------------------------------------------------------------------

fs.writeFileSync(OUT_OBSERVATIONS, JSON.stringify(output, null, 2) + "\n", "utf8");

const rapport = {
  schema: "josan-ist-consolidation-rapport-v1",
  genere_le: new Date().toISOString(),
  fichiers_ist_lus: istFiles.map((p) => path.relative(RUN, p).replaceAll("\\", "/")),
  en_tete: {
    application_sha: { valeur: output.application_sha, source: application_sha_source, conflit: application_sha_conflit, candidats: shaMeta.candidates },
    environment: { valeur: output.environment, source: environment_source, conflit: environment_conflit, candidats: envMeta.candidates },
    executed_by: { valeur: output.executed_by, source: executed_by_source, candidats: execMeta.candidates },
  },
  appliques,
  ids_inconnus_du_contrat: idsInconnus,
  doublons,
  pass_refuses: passRefuses,
  statuts_inconnus: statutsInconnus,
  fichiers_illisibles: fichiersIllisibles,
};
fs.writeFileSync(OUT_RAPPORT, JSON.stringify(rapport, null, 2) + "\n", "utf8");

function md(s) { return String(s).replaceAll("|", "\\|"); }

function wrapIds(ids, perLigne = 10) {
  if (!ids.length) return "_aucun_";
  const lines = [];
  for (let i = 0; i < ids.length; i += perLigne) lines.push(ids.slice(i, i + perLigne).join(", "));
  return lines.join("\n");
}

let lines = [];
lines.push(`# SIM5 · Couverture de l'Ist`);
lines.push("");
lines.push(`Consolidé le ${nowBerlin()} par \`RUN/scripts/consolider-ist.mjs\`, depuis ${istFiles.length} fichier(s) sous \`RUN/ist/\`. Ce document ne juge rien et ne mesure rien : il recense ce que les lignes ont produit jusqu'ici.`);
lines.push("");
lines.push(`Source exacte : \`RUN/IST-observations.json\` (format attendu par \`RUN/paket/08-VERIFIER-RESULTATS.mjs\`). Rapport détaillé : \`RUN/IST-consolidation-rapport.json\`.`);
lines.push("");
lines.push(`## En-tête`);
lines.push("");
lines.push(`- \`application_sha\` : ${output.application_sha ? `\`${output.application_sha}\`` : "_absent_"} — ${application_sha_source}`);
lines.push(`- \`environment\` : ${output.environment ? `\`${output.environment}\`` : "_absent_"} — ${environment_source}`);
lines.push(`- \`executed_by\` : ${output.executed_by && output.executed_by.length ? output.executed_by.map((e) => `\`${e}\``).join(", ") : "_absent_"} — ${executed_by_source}`);
lines.push("");
lines.push(`## Tableau de bord de la campagne (NUMÉRATEUR / DÉNOMINATEUR)`);
lines.push("");
for (const s of dashboard) {
  lines.push(`### ${s.label} — ${s.array.length}/${s.total}`);
  lines.push("");
  lines.push("| Statut | Compte | Sur |");
  lines.push("|---|---|---|");
  for (const st of STATUTS_DASHBOARD) lines.push(`| ${st} | ${s.counts[st] || 0} | ${s.total} |`);
  const autres = Object.keys(s.counts).filter((k) => !STATUTS_DASHBOARD.includes(k));
  for (const k of autres) lines.push(`| ${md(k)} (hors liste) | ${s.counts[k]} | ${s.total} |`);
  lines.push("");
}
lines.push(`## Anomalies de consolidation — nommées, jamais absorbées`);
lines.push("");
lines.push(`### IDs inconnus du contrat (${idsInconnus.length})`);
lines.push("");
if (idsInconnus.length) for (const a of idsInconnus) lines.push(`- \`${a.id}\` — fichier \`${a.fichier}\`${a.raison ? ` — ${a.raison}` : ""}`);
else lines.push("_aucun_");
lines.push("");
lines.push(`### Doublons entre fichiers ist/ (${doublons.length}, dont ${doublons.filter((d) => d.conflit).length} en conflit de contenu)`);
lines.push("");
if (doublons.length) for (const d of doublons) lines.push(`- \`${d.id}\` (${d.section}) — fichiers : ${d.fichiers.map((f) => `\`${f}\``).join(", ")} — ${d.conflit ? "**CONFLIT : contenus différents, ID non consolidé, reste au défaut du gabarit**" : "contenu identique, consolidé sans arbitrage"}`);
else lines.push("_aucun_");
lines.push("");
lines.push(`### PASS refusés — preuve absente, vide ou hors de evidence/ (${passRefuses.length})`);
lines.push("");
if (passRefuses.length) for (const p of passRefuses) lines.push(`- \`${p.id}\` (${p.section}) — fichier \`${p.fichier}\` — ${p.raison}`);
else lines.push("_aucun_");
lines.push("");
lines.push(`### Statuts inconnus du contrat, ignorés (${statutsInconnus.length})`);
lines.push("");
if (statutsInconnus.length) for (const s of statutsInconnus) lines.push(`- \`${s.id}\` (${s.section}) — statut \`${s.statut}\` — fichier \`${s.fichier}\``);
else lines.push("_aucun_");
lines.push("");
lines.push(`### Fichiers ist/ illisibles (${fichiersIllisibles.length})`);
lines.push("");
if (fichiersIllisibles.length) for (const f of fichiersIllisibles) lines.push(`- \`${f.fichier}\` — ${f.erreur}`);
else lines.push("_aucun_");
lines.push("");
lines.push(`## Ce qui reste ouvert, nommément`);
lines.push("");
for (const s of dashboard) {
  lines.push(`### ${s.label}`);
  lines.push("");
  for (const st of ["FAILED", "BLOCKED_ENV", "BLOCKED_CALENDAR", "SOLL_TO_DECIDE"]) {
    const ids = s.array.filter((r) => r.status === st).map((r) => r.id);
    if (ids.length) {
      lines.push(`**${st} (${ids.length})**`);
      lines.push("");
      lines.push(wrapIds(ids));
      lines.push("");
    }
  }
  const notRun = s.array.filter((r) => r.status === "NOT_RUN").map((r) => r.id);
  lines.push(`**NOT_RUN (${notRun.length})**`);
  lines.push("");
  lines.push(wrapIds(notRun));
  lines.push("");
}
fs.writeFileSync(OUT_COUVERTURE, lines.join("\n") + "\n", "utf8");

console.log(`Écrit : ${path.relative(RUN, OUT_OBSERVATIONS).replaceAll("\\", "/")}`);
console.log(`Écrit : ${path.relative(RUN, OUT_COUVERTURE).replaceAll("\\", "/")}`);
console.log(`Écrit : ${path.relative(RUN, OUT_RAPPORT).replaceAll("\\", "/")}`);
