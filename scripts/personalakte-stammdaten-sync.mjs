import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const repo = path.resolve(".");
const APPLY = process.argv.includes("--apply");
const SKIP_MISSING = process.argv.includes("--skip-missing");
const INPUT_INDEX = process.argv.indexOf("--input");
const inputPath = INPUT_INDEX >= 0 ? path.resolve(process.argv[INPUT_INDEX + 1]) : null;
const outputDir = path.resolve("tmp/personalakte-db");

const refFrom = (file) => readFileSync(path.join(repo, file), "utf8")
  .match(/VITE_SUPABASE_URL\s*=\s*"?https:\/\/([a-z0-9]+)\.supabase\.co/i)?.[1];
const refs = { production: refFrom(".env"), staging: refFrom(".env.staging") };
if (!refs.production || !refs.staging || refs.production === refs.staging) {
  throw new Error("Supabase production/staging references are missing or identical");
}

const token = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File",
  path.join(repo, "scripts", "v10", "balayage", "jeton-lesen.ps1")],
{ encoding: "utf8", timeout: 60_000, windowsHide: true }).trim();
if (!token.startsWith("sbp_")) throw new Error("Supabase management token unavailable");

async function sql(ref, query) {
  const response = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
    signal: AbortSignal.timeout(120_000),
  });
  const body = await response.text();
  if (!response.ok) throw new Error(`Supabase SQL ${ref.slice(0, 4)}... ${response.status}: ${body.slice(0, 300)}`);
  return JSON.parse(body);
}

function valueOf(row) {
  return typeof row.value === "string" ? JSON.parse(row.value) : row.value;
}

function sqlJson(value) {
  return `convert_from(decode('${Buffer.from(JSON.stringify(value), "utf8").toString("base64")}', 'base64'), 'UTF8')::jsonb`;
}

async function readState(environment, ref) {
  const rows = await sql(ref, "select key, value, version, updated_at from public.app_state where key in ('app:stammdaten','state:lohnsaetze') order by key");
  const byKey = Object.fromEntries(rows.map((row) => [row.key, row]));
  if (!byKey["app:stammdaten"]) throw new Error(`${environment}: app:stammdaten not found`);
  if (!byKey["state:lohnsaetze"]) throw new Error(`${environment}: state:lohnsaetze not found`);
  return {
    environment, ref,
    stammdatenRow: byKey["app:stammdaten"],
    lohnsaetzeRow: byKey["state:lohnsaetze"],
    stammdaten: valueOf(byKey["app:stammdaten"]),
    lohnsaetze: valueOf(byKey["state:lohnsaetze"]),
  };
}

mkdirSync(outputDir, { recursive: true });
const states = {};
for (const [environment, ref] of Object.entries(refs)) {
  const state = await readState(environment, ref);
  states[environment] = state;
  writeFileSync(path.join(outputDir, `${environment}-before.json`), JSON.stringify({
    stammdatenVersion: state.stammdatenRow.version,
    stammdatenUpdatedAt: state.stammdatenRow.updated_at,
    lohnsaetzeVersion: state.lohnsaetzeRow.version,
    lohnsaetzeUpdatedAt: state.lohnsaetzeRow.updated_at,
    stammdaten: state.stammdaten,
    lohnsaetze: state.lohnsaetze,
  }, null, 2), "utf8");
}

if (!APPLY) {
  for (const state of Object.values(states)) {
    console.log(JSON.stringify({
      environment: state.environment,
      stammdatenVersion: state.stammdatenRow.version,
      lohnsaetzeVersion: state.lohnsaetzeRow.version,
      updatedAt: state.stammdatenRow.updated_at,
      employees: Array.isArray(state.stammdaten?.mitarbeiter) ? state.stammdaten.mitarbeiter.length : 0,
      wages: Object.keys(state.lohnsaetze?.loehne || {}).length,
    }));
  }
  process.exit(0);
}

if (!inputPath) throw new Error("--apply requires --input <updates.json>");
const plan = JSON.parse(readFileSync(inputPath, "utf8"));
if (!Array.isArray(plan.updates) || !plan.updates.length) throw new Error("update plan is empty");

const byId = new Map(plan.updates.map((item) => [item.id, item]));
const reports = [];
for (const state of Object.values(states)) {
  const seen = new Set();
  const changed = [];
  const stammdaten = {
    ...state.stammdaten,
    mitarbeiter: (state.stammdaten.mitarbeiter || []).map((employee) => {
      const patch = byId.get(employee.id);
      if (!patch) return employee;
      seen.add(employee.id);
      const next = { ...employee };
      for (const field of ["start", "vertrag"]) {
        if (patch[field] == null || patch[field] === "") continue;
        if (next[field] !== patch[field]) {
          changed.push({ id: employee.id, name: employee.name, field,
            before: next[field] ?? "", after: patch[field] });
          next[field] = patch[field];
        }
      }
      return next;
    }),
  };
  const missing = plan.updates.filter((item) => !seen.has(item.id)).map((item) => item.id);
  if (missing.length && !SKIP_MISSING) throw new Error(`${state.environment}: ${missing.length} employee ids missing: ${missing.join(", ")}`);
  const lohnsaetze = { ...state.lohnsaetze, loehne: { ...(state.lohnsaetze.loehne || {}) } };
  for (const item of plan.updates.filter((candidate) => seen.has(candidate.id))) {
    if (item.std == null && item.zusaetze == null) continue;
    const previous = lohnsaetze.loehne[item.id] || {};
    const next = { ...previous };
    if (item.std != null && item.std !== "" && next.std !== item.std) {
      changed.push({ id: item.id, name: item.name, field: "std", before: next.std ?? "", after: item.std });
      next.std = item.std;
    }
    if (item.zusaetze && typeof item.zusaetze === "object") {
      const nextZusaetze = { ...(next.zusaetze || {}) };
      for (const [code, amount] of Object.entries(item.zusaetze)) {
        if (amount == null || amount === "") continue;
        if (nextZusaetze[code] !== amount) {
          changed.push({ id: item.id, name: item.name, field: `zusaetze.${code}`,
            before: nextZusaetze[code] ?? "", after: amount });
          nextZusaetze[code] = amount;
        }
      }
      next.zusaetze = nextZusaetze;
    }
    lohnsaetze.loehne[item.id] = next;
  }
  const stammChanged = changed.some((item) => item.field === "start" || item.field === "vertrag");
  const lohnChanged = changed.some((item) => item.field === "std" || item.field.startsWith("zusaetze."));
  if (stammChanged || lohnChanged) {
    const guards = [];
    if (stammChanged) guards.push(`if not exists (select 1 from public.app_state where key='app:stammdaten' and version=${Number(state.stammdatenRow.version)}) then raise exception 'concurrent app:stammdaten change'; end if`);
    if (lohnChanged) guards.push(`if not exists (select 1 from public.app_state where key='state:lohnsaetze' and version=${Number(state.lohnsaetzeRow.version)}) then raise exception 'concurrent state:lohnsaetze change'; end if`);
    const statements = ["begin", `do $guard$ begin ${guards.join("; ")}; end $guard$`];
    if (stammChanged) statements.push(`update public.app_state set value=${sqlJson(stammdaten)}, version=version+1, updated_at=now() where key='app:stammdaten' and version=${Number(state.stammdatenRow.version)}`);
    if (lohnChanged) statements.push(`update public.app_state set value=${sqlJson(lohnsaetze)}, version=version+1, updated_at=now() where key='state:lohnsaetze' and version=${Number(state.lohnsaetzeRow.version)}`);
    statements.push("commit");
    await sql(state.ref, statements.join(";\n") + ";");
  }
  const after = await readState(state.environment, state.ref);
  for (const item of plan.updates.filter((candidate) => seen.has(candidate.id))) {
    const employee = (after.stammdaten.mitarbeiter || []).find((candidate) => candidate.id === item.id);
    if (!employee) throw new Error(`${state.environment}: verification employee missing ${item.id}`);
    for (const field of ["start", "vertrag"]) {
      if (item[field] != null && item[field] !== "" && employee[field] !== item[field]) {
        throw new Error(`${state.environment}: verification failed for ${employee.name}.${field}`);
      }
    }
    const wage = (after.lohnsaetze.loehne || {})[item.id] || {};
    if (item.std != null && item.std !== "" && wage.std !== item.std) {
      throw new Error(`${state.environment}: verification failed for ${employee.name}.std`);
    }
    for (const [code, amount] of Object.entries(item.zusaetze || {})) {
      if (amount != null && amount !== "" && (wage.zusaetze || {})[code] !== amount) {
        throw new Error(`${state.environment}: verification failed for ${employee.name}.zusaetze.${code}`);
      }
    }
  }
  writeFileSync(path.join(outputDir, `${state.environment}-after.json`), JSON.stringify({
    stammdatenVersion: after.stammdatenRow.version,
    stammdatenUpdatedAt: after.stammdatenRow.updated_at,
    lohnsaetzeVersion: after.lohnsaetzeRow.version,
    lohnsaetzeUpdatedAt: after.lohnsaetzeRow.updated_at,
    stammdaten: after.stammdaten,
    lohnsaetze: after.lohnsaetze,
  }, null, 2), "utf8");
  reports.push({ environment: state.environment, changed: changed.length,
    missingEmployeesSkipped: missing.length,
    stammdatenVersion: after.stammdatenRow.version, lohnsaetzeVersion: after.lohnsaetzeRow.version });
}
console.log(JSON.stringify({ applied: true, reports }, null, 2));
