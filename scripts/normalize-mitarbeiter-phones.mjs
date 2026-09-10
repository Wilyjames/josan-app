import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";

const repo = path.resolve(".");
const APPLY = process.argv.includes("--apply");
const env = readFileSync(path.join(repo, ".env"), "utf8");
const ref = env.match(/VITE_SUPABASE_URL\s*=\s*"?https:\/\/([a-z0-9]+)\.supabase\.co/i)?.[1];
if (!ref) throw new Error("Production Supabase reference missing");

const token = execFileSync("powershell.exe", ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File",
  path.join(repo, "scripts", "v10", "balayage", "jeton-lesen.ps1")],
{ encoding: "utf8", timeout: 60_000, windowsHide: true }).trim();
if (!token.startsWith("sbp_")) throw new Error("Supabase management token unavailable");

async function sql(query) {
  const response = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
    signal: AbortSignal.timeout(120_000),
  });
  const body = await response.text();
  if (!response.ok) throw new Error(`Supabase SQL ${response.status}: ${body.slice(0, 300)}`);
  return JSON.parse(body);
}

function normTel(value) {
  let digits = String(value || "").replace(/[^0-9]/g, "");
  if (!digits) return "";
  if (digits.startsWith("00")) digits = digits.slice(2);
  else if (digits.startsWith("0")) digits = `49${digits.slice(1)}`;
  return digits;
}

const [row] = await sql("select value, version, updated_at from public.app_state where key='app:stammdaten'");
if (!row) throw new Error("app:stammdaten not found");
const state = typeof row.value === "string" ? JSON.parse(row.value) : row.value;
const employees = Array.isArray(state?.mitarbeiter) ? state.mitarbeiter : [];
let changed = 0;
const next = { ...state, mitarbeiter: employees.map((employee) => {
  if (!employee?.tel) return employee;
  const tel = normTel(employee.tel);
  if (tel === employee.tel) return employee;
  changed += 1;
  return { ...employee, tel };
}) };

mkdirSync(path.join(repo, "tmp", "phone-normalization"), { recursive: true });
writeFileSync(path.join(repo, "tmp", "phone-normalization", "production-before.json"), JSON.stringify({
  version: row.version, updatedAt: row.updated_at, state,
}, null, 2), "utf8");

console.log(JSON.stringify({ environment: "production", employees: employees.length,
  phones: employees.filter((employee) => !!employee?.tel).length, changed, apply: APPLY }));
if (!APPLY || !changed) process.exit(0);

const encoded = Buffer.from(JSON.stringify(next), "utf8").toString("base64");
const result = await sql(`update public.app_state
  set value=convert_from(decode('${encoded}', 'base64'), 'UTF8')::jsonb,
      version=version+1, updated_at=now()
  where key='app:stammdaten' and version=${Number(row.version)}
  returning version`);
if (result.length !== 1) throw new Error("Concurrent app:stammdaten change — no update applied");

const [afterRow] = await sql("select value, version, updated_at from public.app_state where key='app:stammdaten'");
const after = typeof afterRow.value === "string" ? JSON.parse(afterRow.value) : afterRow.value;
const remaining = (after?.mitarbeiter || []).filter((employee) => employee?.tel && normTel(employee.tel) !== employee.tel);
if (remaining.length) throw new Error(`${remaining.length} phone numbers are still not canonical`);
writeFileSync(path.join(repo, "tmp", "phone-normalization", "production-after.json"), JSON.stringify({
  version: afterRow.version, updatedAt: afterRow.updated_at, state: after,
}, null, 2), "utf8");
console.log(JSON.stringify({ applied: true, changed, version: afterRow.version, remaining: 0 }));
