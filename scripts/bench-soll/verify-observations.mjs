import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const option = (key, fallback) => {
  const i = args.indexOf(key);
  return i < 0 ? fallback : args[i + 1];
};
const contractPath = path.resolve(option("--contract", path.join(here, "02-SOLL-144-ETAPES.json")));
const observedPath = path.resolve(option("--observations", path.join(here, "05-IST-NON-EXECUTE.json")));
const reportPath = path.resolve(option("--report", path.join(here, "09-VERIFICATION-IST.json")));
const load = (p) => JSON.parse(fs.readFileSync(p, "utf8").replace(/^\uFEFF/, ""));
const contract = load(contractPath);
const observed = load(observedPath);
const evidenceRoot = path.dirname(observedPath);
const issues = [];
const rows = [];
const states = new Set(contract.lifecycle_statuses);
const levels = new Set(contract.evidence_levels);

function proofOf(o, id) {
  const refs = o.evidence;
  if (!Array.isArray(refs) || !refs.length) {
    issues.push({ id, reason: "PASS sans preuve référencée" });
    return false;
  }
  let valid = true;
  for (const ref of refs) {
    const name = typeof ref === "string" ? ref : ref?.path;
    if (typeof name !== "string" || path.isAbsolute(name)) {
      issues.push({ id, reason: "preuve absente ou chemin absolu ; stocker sous evidence/" }); valid = false; continue;
    }
    const resolved = path.resolve(evidenceRoot, name);
    const relative = path.relative(evidenceRoot, resolved);
    if (relative.startsWith("..") || path.isAbsolute(relative) || !relative.replaceAll("\\", "/").startsWith("evidence/")) {
      issues.push({ id, reason: "preuve hors du dossier evidence/" }); valid = false; continue;
    }
    try {
      if (!fs.statSync(resolved).isFile() || fs.statSync(resolved).size === 0) {
        issues.push({ id, reason: "preuve non fichier ou vide", path: name }); valid = false;
      }
    } catch {
      issues.push({ id, reason: "preuve introuvable", path: name }); valid = false;
    }
  }
  return valid;
}

function index(values, name) {
  const result = new Map();
  for (const value of values || []) {
    if (result.has(value.id)) issues.push({ id: value.id, reason: "ID d'observation dupliqué", section: name });
    result.set(value.id, value);
  }
  return result;
}
const maps = {
  step: index(observed.step_instances, "step_instances"),
  department: index(observed.department_checks, "department_checks"),
  crosscut: index(observed.crosscuts, "crosscuts"),
  numeric: index(observed.numeric_oracles, "numeric_oracles"),
};
const required = { step: new Set(), department: new Set(), crosscut: new Set(), numeric: new Set() };
function evaluate(kind, expected, validate) {
  required[kind].add(expected.id);
  const actual = maps[kind].get(expected.id);
  if (!actual) { rows.push({ id: expected.id, kind, status: "MISSING" }); return; }
  const status = actual.status || "NOT_RUN";
  if (!states.has(status)) issues.push({ id: expected.id, reason: "statut inconnu", status });
  let pass = false;
  if (status === "PASS") {
    const before = issues.length;
    if (!/^[0-9a-f]{7,40}$/i.test(String(observed.application_sha || ""))) issues.push({ id: expected.id, reason: "SHA applicatif absent/invalide" });
    if (!observed.environment || !observed.executed_by) issues.push({ id: expected.id, reason: "environnement ou exécutant absent" });
    if (!actual.ist || typeof actual.ist !== "object") issues.push({ id: expected.id, reason: "Ist structuré absent" });
    if (!levels.has(actual.ist?.proof_level)) issues.push({ id: expected.id, reason: "niveau de preuve absent/invalide" });
    proofOf(actual, expected.id);
    validate(actual);
    pass = before === issues.length;
  }
  rows.push({ id: expected.id, kind, status: pass ? "PASS_WITH_EVIDENCE" : status === "PASS" ? "INVALID_PASS" : status });
}

for (const step of contract.steps) for (const instance of step.instances) {
  evaluate("step", instance, (actual) => {
    if (actual.ist?.actor_mode !== instance.expected_actor_mode) issues.push({ id: instance.id, reason: "mode d'acteur observé différent du contrat", expected: instance.expected_actor_mode, actual: actual.ist?.actor_mode });
    if (!(step.required_evidence_levels || []).includes(actual.ist?.proof_level)) issues.push({ id: instance.id, reason: "preuve moteur/statique insuffisante pour le geste dans l'application" });
    const assertions = new Map((actual.ist?.assertions || []).map((a) => [a.id, a]));
    for (const id of instance.required_assertion_ids) {
      const a = assertions.get(id);
      if (a?.actual !== true) issues.push({ id: instance.id, assertion: id, reason: "assertion non démontrée ou fausse" });
    }
  });
}
for (const department of contract.departments) for (const check of department.employee_checks) {
  evaluate("department", check, (actual) => {
    if (actual.ist?.employee !== check.employee || actual.ist?.role !== department.role) issues.push({ id: check.id, reason: "identité/rôle de contrôle différents" });
    if (actual.ist?.identity_correct !== true || actual.ist?.permission_checked !== true) issues.push({ id: check.id, reason: "identité ou contrôle de permission non démontré" });
  });
}
for (const check of contract.crosscuts) {
  evaluate("crosscut", check, (actual) => {
    if (actual.ist?.actual !== true) issues.push({ id: check.id, reason: "contrôle transversal non démontré" });
    if (!actual.ist?.scope) issues.push({ id: check.id, reason: "périmètre des portes testées absent" });
  });
}
for (const golden of contract.numeric_oracles) {
  evaluate("numeric", golden, (actual) => {
    if (actual.ist?.unit !== golden.unit || actual.ist?.checkpoint !== golden.checkpoint) issues.push({ id: golden.id, reason: "unité/checkpoint différents du Soll" });
    if (!Number.isFinite(actual.ist?.value) || actual.ist?.value !== golden.expected) issues.push({ id: golden.id, reason: "Abweichung numérique", soll: golden.expected, ist: actual.ist?.value ?? null,
      delta: Number.isFinite(actual.ist?.value) ? actual.ist.value - golden.expected : null });
    if (!actual.ist?.field || !actual.ist?.subject) issues.push({ id: golden.id, reason: "champ ou objet/personne observé absent" });
  });
}
for (const [kind, map] of Object.entries(maps)) for (const id of map.keys()) if (!required[kind].has(id)) {
  issues.push({ id, reason: "ID inconnu du contrat", section: kind });
}
const counts = {};
for (const row of rows) counts[row.status] = (counts[row.status] || 0) + 1;
const complete = rows.length > 0 && rows.every((r) => r.status === "PASS_WITH_EVIDENCE") && issues.length === 0;
const neverRun = rows.every((r) => r.status === "NOT_RUN" || r.status === "MISSING");
const report = {
  schema: "josan-ist-verification-v1",
  scope: "complétude des observations du contrat de simulation, pas preuve d'exécution indépendante du déclarant",
  verdict: complete ? "CONTRACT_OBSERVATIONS_COMPLETE" : neverRun ? "NOT_EXECUTED" : "PARTIAL_OR_FAILED",
  required_observations: rows.length, counts, issues, application_sha: observed.application_sha ?? null,
  all_contract_observations_valid: complete,
  application_execution_performed_by_this_verifier: false,
  deployment_authorized_by_this_verifier: false,
  note: "Le vérificateur contrôle les données et preuves référencées. Il n'exécute pas Josan, ne contrôle pas à lui seul la véracité des captures, ne remplace ni contre-vérification ni Gate Sweep/lint/suite/build/staging.",
  rows,
};
fs.writeFileSync(reportPath, JSON.stringify(report, null, 2) + "\n", "utf8");
console.log(JSON.stringify({ verdict: report.verdict, required: rows.length, counts, issue_count: issues.length, report: reportPath }));
process.exitCode = complete ? 0 : 2;
