import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import process from "node:process";
import { historischGesperrt } from "./lib/historisch.mjs";

const here = dirname(fileURLToPath(import.meta.url));
const repo = join(here, "..");
const APP_STATE = "public.app_state";

export const CLEAN_EMPLOYEE_BACKUP =
  "backup:reset-september:app:stammdaten:2026-09-04T20-30-49-371Z";
export const CLEAN_VEHICLE_BACKUP =
  "backup:reset-september:state:fuhrpark:2026-09-04T20-30-49-371Z";
export const CLEAN_MATERIAL_BACKUP =
  "backup:reset-september:state:material:2026-09-04T20-03-30-236Z";

export const RETAINED_STATE_KEYS = [
  "app:stammdaten",
  "state:dispoprofiles",
  "state:fuhrpark",
  "state:material",
];

// ===========================================================================
//  C16 (Inhaber, QCM 30.10.2026, réponse a) — « Confirmation supplémentaire en
//  production, texte « données réelles », un seul droit commun ».
// ===========================================================================
//  Ce script N'EXISTE QUE pour la production (jeton de management + ref du
//  projet) et ne crée AUCUNE sauvegarde (voir printPlan). Jusqu'ici
//  `--anwenden` suffisait. Désormais tout passage destructeur exige en plus le
//  texte exact de l'Inhaber, mot pour mot.
//
//  Le « seul droit commun » est DÉJÀ en place et n'est pas rebâti ici :
//  `sonder.werksreset` (src/lib/rechteKatalog.js:140, standard ["master"])
//  garde les trois chemins — la graine/réinitialisation
//  (src/modules/einsatzsteuerung/saat.js:694), le monde de démo
//  (src/modules/demo/global.js:58) et le retour d'une sauvegarde
//  (src/lib/backup.js:1043).
//
//  ENTSCHIEDEN : le texte est comparé au caractère près, sans rogner les
//  espaces ni ignorer la casse ou les accents. L'Inhaber a nommé des mots
//  précis ; exiger exactement ces mots est la direction sûre, et une faute de
//  frappe doit arrêter un effacement de production, pas le laisser passer.
export const BESTAETIGUNG_FLAG = "--bestaetigung";
export const BESTAETIGUNG_TEXT = "données réelles";
export const ZERSTOEREND_FLAGS = ["--anwenden", "--finaliser", "--fahrzeuge-finalisieren"];

/** Rend null si le passage est permis, sinon la phrase à afficher (et rien
 *  n'est écrit). `--pruefen` seul reste libre : il ne touche à rien. */
export function bestaetigungPruefen(args) {
  const liste = (Array.isArray(args) ? args : []).map((a) => String(a));
  const zerstoerend = liste.filter((a) => ZERSTOEREND_FLAGS.includes(a));
  if (!zerstoerend.length) return null;
  const treffer = liste.filter((a) => a === BESTAETIGUNG_FLAG || a.startsWith(`${BESTAETIGUNG_FLAG}=`));
  if (treffer.length === 0) {
    return `${zerstoerend.join(" ")} touche la PRODUCTION et ne crée aucune sauvegarde.`
      + ` Confirmation requise (C16) : ${BESTAETIGUNG_FLAG}="${BESTAETIGUNG_TEXT}". Rien n'a été écrit.`;
  }
  if (treffer.length > 1) {
    return `${BESTAETIGUNG_FLAG} une seule fois, pas ${treffer.length}. Rien n'a été écrit.`;
  }
  const wert = treffer[0] === BESTAETIGUNG_FLAG ? null : treffer[0].slice(`${BESTAETIGUNG_FLAG}=`.length);
  if (wert !== BESTAETIGUNG_TEXT) {
    return `${BESTAETIGUNG_FLAG} attend exactement « ${BESTAETIGUNG_TEXT} »`
      + ` (au caractère près). Rien n'a été écrit.`;
  }
  return null;
}

const MANUAL_RESET_STATE_KEYS = [
  ...RETAINED_STATE_KEYS,
  "state:eventlog",
  "state:notifv2",
  "state:sentinelle",
];

const TECHNICAL_STAMMDATEN_FIELDS = [
  "funktionen", "verbrauch", "preis", "dispoPin", "psa", "rollen",
  "chefTel", "fuelBudget", "zielStunden", "istToleranz", "urlaubTage",
  "pausenregel", "verbrauchBus", "absenzRegeln", "vertragStunden",
  "dokumentRegel", "schreibrechte",
];

const clean = (value) => String(value == null ? "" : value).trim();
const lower = (value) => clean(value).toLocaleLowerCase("de");
const asObject = (value) => value && typeof value === "object" && !Array.isArray(value) ? value : {};
const asArray = (value) => Array.isArray(value) ? value : [];

export function isTestLabel(value) {
  const label = clean(value);
  return /^(p-|t\d+-|test|finaltest)/i.test(label)
    || /^(p|neuer mitarbeiter)$/i.test(label);
}

function entryLabels(family, entry) {
  if (family === "vehicle") return [entry?.name, entry?.kennzeichen].filter(Boolean);
  return [entry?.name].filter(Boolean);
}

function identity(entry) {
  return clean(entry?.id) || clean(entry?.source_key) || lower(entry?.name);
}

export function keepFromCleanBaseline(current, baseline, family) {
  const allowed = new Set(asArray(baseline).map(identity).filter(Boolean));
  return asArray(current).filter((entry) => {
    if (!allowed.has(identity(entry))) return false;
    return !entryLabels(family, entry).some(isTestLabel);
  });
}

export function sanitizeVehicles(vehicles) {
  return asArray(vehicles).map((vehicle) => {
    const { mitarbeiterId: _mitarbeiterId, ...masterData } = asObject(vehicle);
    return masterData;
  });
}

export function sanitizeOrphanVehicleAssignments(vehicles, employeeIds) {
  return asArray(vehicles).map((vehicle) => {
    if (!clean(vehicle?.mitarbeiterId) || employeeIds.has(clean(vehicle.mitarbeiterId))) {
      return vehicle;
    }
    const { mitarbeiterId: _mitarbeiterId, ...masterData } = asObject(vehicle);
    return masterData;
  });
}

function pick(source, fields) {
  const out = {};
  for (const field of fields) {
    if (Object.prototype.hasOwnProperty.call(source, field)) out[field] = source[field];
  }
  return out;
}

export function buildFactoryState(rows) {
  const read = (key) => {
    const row = rows[key];
    if (!row) throw new Error(`required app_state key missing: ${key}`);
    try { return JSON.parse(row.value); }
    catch { throw new Error(`invalid JSON in app_state key: ${key}`); }
  };

  const stammdaten = asObject(read("app:stammdaten"));
  const employeeBaseline = asObject(read(CLEAN_EMPLOYEE_BACKUP));
  const fuhrpark = asObject(read("state:fuhrpark"));
  const vehicleBaseline = asObject(read(CLEAN_VEHICLE_BACKUP));
  const material = asObject(read("state:material"));
  const materialBaseline = asObject(read(CLEAN_MATERIAL_BACKUP));
  const profiles = asObject(read("state:dispoprofiles"));

  const mitarbeiter = keepFromCleanBaseline(
    stammdaten.mitarbeiter, employeeBaseline.mitarbeiter, "employee");
  const fahrzeuge = sanitizeVehicles(keepFromCleanBaseline(
    fuhrpark.fahrzeuge, vehicleBaseline.fahrzeuge, "vehicle"));
  const inventar = keepFromCleanBaseline(
    material.inventar, materialBaseline.inventar, "material");
  const realProfiles = Object.fromEntries(Object.entries(profiles)
    .filter(([email]) => !/@josan-test\.invalid$/i.test(clean(email))));

  if (mitarbeiter.length !== asArray(employeeBaseline.mitarbeiter).length) {
    throw new Error(`employee guard failed: ${mitarbeiter.length} retained, `
      + `${asArray(employeeBaseline.mitarbeiter).length} expected`);
  }

  const values = {
    "app:stammdaten": {
      ...pick(stammdaten, TECHNICAL_STAMMDATEN_FIELDS),
      mitarbeiter,
      kunden: [],
      baustellenAdr: {},
      imports: [],
      austritte: [],
    },
    "state:dispoprofiles": realProfiles,
    "state:fuhrpark": {
      fahrzeuge,
      einstellungen: asObject(fuhrpark.einstellungen),
      zuordnungen: [],
      ereignisse: [],
      kfzKosten: [],
      versicherungen: [],
      fuehrerscheine: {},
      protokolle: [],
      dokumente: [],
      fahrzeugAnfragen: [],
    },
    "state:material": {
      inventar,
      qrEinzelKategorien: asArray(material.qrEinzelKategorien),
      bewegungen: [],
      rueckgaben: [],
      vorschlagEntscheidungen: [],
      audit: [],
      geloeschteStammdaten: [],
    },
  };

  return {
    values,
    counts: {
      appStateBefore: Object.keys(rows).length,
      appStateAfter: RETAINED_STATE_KEYS.length,
      employeesBefore: asArray(stammdaten.mitarbeiter).length,
      employeesAfter: mitarbeiter.length,
      vehiclesBefore: asArray(fuhrpark.fahrzeuge).length,
      vehiclesAfter: fahrzeuge.length,
      materialBefore: asArray(material.inventar).length,
      materialAfter: inventar.length,
      profilesBefore: Object.keys(profiles).length,
      profilesAfter: Object.keys(realProfiles).length,
      documents: Object.keys(rows).filter((key) => key.startsWith("file:")).length,
      backups: Object.keys(rows).filter((key) => key.startsWith("backup:")).length,
      demoKeys: Object.keys(rows).filter((key) => key.startsWith("demo:")).length,
    },
  };
}

function managementToken() {
  const token = execFileSync("powershell.exe", [
    "-NoProfile", "-ExecutionPolicy", "Bypass", "-File",
    join(repo, "scripts", "v10", "balayage", "jeton-lesen.ps1"),
  ], { encoding: "utf8", timeout: 60_000, windowsHide: true }).trim();
  if (!token.startsWith("sbp_")) throw new Error("Supabase management token missing");
  return token;
}

function projectRef() {
  const env = readFileSync(join(repo, ".env"), "utf8");
  const match = env.match(/VITE_SUPABASE_URL\s*=\s*"?https:\/\/([a-z0-9]+)\.supabase\.co/);
  if (!match) throw new Error("Supabase project reference missing from .env");
  return match[1];
}

async function sql(token, ref, query) {
  const response = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
    signal: AbortSignal.timeout(120_000),
  });
  const body = await response.text();
  if (!response.ok) throw new Error(`Supabase SQL API ${response.status}: ${body.slice(0, 500)}`);
  return JSON.parse(body);
}

async function serviceRoleKey(token, ref) {
  const response = await fetch(`https://api.supabase.com/v1/projects/${ref}/api-keys`, {
    headers: { Authorization: `Bearer ${token}` },
    signal: AbortSignal.timeout(60_000),
  });
  if (!response.ok) throw new Error(`Supabase API keys ${response.status}`);
  const keys = await response.json();
  const key = Array.isArray(keys) ? keys.find((item) => item.name === "service_role") : null;
  if (!key?.api_key) throw new Error("Supabase service role key missing");
  return key.api_key;
}

async function readAppState(token, ref) {
  const result = await sql(token, ref, `select key, value, version from ${APP_STATE} order by key`);
  if (!Array.isArray(result)) throw new Error("app_state query returned no rows");
  return Object.fromEntries(result.map((row) => [row.key, row]));
}

function sqlText(value) {
  return `'${String(value == null ? "" : value).replace(/'/g, "''")}'`;
}

function applySql(rows, plan) {
  const guards = RETAINED_STATE_KEYS.map((key) => {
    const version = Number(rows[key]?.version);
    if (!Number.isFinite(version)) throw new Error(`version missing for ${key}`);
    return `if not exists (select 1 from ${APP_STATE} where key = ${sqlText(key)} and version = ${version}) then
      raise exception 'concurrent change detected for ${key}';
    end if;`;
  }).join("\n");

  const updates = RETAINED_STATE_KEYS.map((key) => {
    const version = Number(rows[key].version);
    return `update ${APP_STATE}
      set value = ${sqlText(JSON.stringify(plan.values[key]))}, version = ${version + 1}, updated_at = now()
      where key = ${sqlText(key)} and version = ${version};`;
  }).join("\n");

  const keep = RETAINED_STATE_KEYS.map(sqlText).join(", ");
  return `begin;
do $guard$
begin
${guards}
end
$guard$;

do $clear$
declare item record;
begin
  for item in
    select schemaname, tablename
    from pg_tables
    where schemaname = 'public'
      and tablename not in (
        'app_state', 'app_config', 'role_permissions', 'plan_spalten_rechte',
        'profiles', 'mitarbeiter', 'fahrzeuge', 'material_katalog', 'material_bestand',
        'ln_ablehnungsgruende'
      )
      and not exists (
        select 1 from pg_inherits
        where inhrelid = format('%I.%I', schemaname, tablename)::regclass
      )
  loop
    execute format('truncate table %I.%I restart identity cascade', item.schemaname, item.tablename);
  end loop;
end
$clear$;

update public.mitarbeiter set created_by = null
where created_by in (select id from public.profiles where email ilike '%@josan-test.invalid');
update public.fahrzeuge set created_by = null
where created_by in (select id from public.profiles where email ilike '%@josan-test.invalid');
update public.profiles set mitarbeiter_uuid = null, mitarbeiter_id = null
where mitarbeiter_uuid in (
  select id from public.mitarbeiter
  where deleted_at is not null or name ~* '^(p-|t[0-9]+-|test|finaltest)'
     or lower(trim(name)) in ('p', 'neuer mitarbeiter')
);

delete from public.mitarbeiter
where deleted_at is not null or name ~* '^(p-|t[0-9]+-|test|finaltest)'
   or lower(trim(name)) in ('p', 'neuer mitarbeiter');
delete from public.fahrzeuge
where kennzeichen ~* '^(p-|t[0-9]+-|test|finaltest)'
   or coalesce(source_key, '') ~* '^(p-|t[0-9]+-|test|finaltest)';
delete from public.material_bestand where material_id in (
  select id from public.material_katalog where name ~* '^(p-|t[0-9]+-|test|finaltest)'
);
delete from public.material_katalog where name ~* '^(p-|t[0-9]+-|test|finaltest)';
truncate table public.event_log, public.event_idempotenz restart identity;
${updates}
delete from ${APP_STATE} where key not in (${keep});
commit;`;
}

async function listTestUsers(serviceKey, ref) {
  const users = [];
  for (let page = 1; page <= 20; page += 1) {
    const response = await fetch(`https://${ref}.supabase.co/auth/v1/admin/users?page=${page}&per_page=1000`, {
      headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
      signal: AbortSignal.timeout(60_000),
    });
    if (!response.ok) throw new Error(`Auth user list ${response.status}`);
    const batch = (await response.json()).users || [];
    users.push(...batch.filter((user) => /@josan-test\.invalid$/i.test(clean(user.email))));
    if (batch.length < 1000) break;
  }
  return users;
}

async function deleteTestUsers(serviceKey, ref, users) {
  for (const user of users) {
    const response = await fetch(`https://${ref}.supabase.co/auth/v1/admin/users/${user.id}`, {
      method: "DELETE",
      headers: { apikey: serviceKey, Authorization: `Bearer ${serviceKey}` },
      signal: AbortSignal.timeout(60_000),
    });
    if (!response.ok && response.status !== 404) {
      throw new Error(`Auth user deletion failed for ${user.email}: HTTP ${response.status}`);
    }
  }
}

function printPlan(plan, testUsers) {
  const c = plan.counts;
  console.log("PRODUCTION FACTORY RESET");
  console.log(`app_state: ${c.appStateBefore} -> ${c.appStateAfter}`);
  console.log(`Mitarbeiter: ${c.employeesBefore} -> ${c.employeesAfter}`);
  console.log(`Fahrzeuge: ${c.vehiclesBefore} -> ${c.vehiclesAfter}`);
  console.log(`Lagerbestand: ${c.materialBefore} -> ${c.materialAfter}`);
  console.log(`Disposition profiles: ${c.profilesBefore} -> ${c.profilesAfter}`);
  console.log(`Documents: ${c.documents} file keys -> 0`);
  console.log(`Archives/backups: ${c.backups} keys -> 0`);
  console.log(`Demo/test stores: ${c.demoKeys} keys -> 0`);
  console.log(`Test Auth accounts: ${testUsers.length} -> 0`);
  console.log("No backup or archive will be created.");
}

async function verify(token, ref, serviceKey) {
  const rows = await readAppState(token, ref);
  const stammdaten = JSON.parse(rows["app:stammdaten"].value);
  const fuhrpark = JSON.parse(rows["state:fuhrpark"].value);
  const material = JSON.parse(rows["state:material"].value);
  const users = await listTestUsers(serviceKey, ref);
  const residue = Object.keys(rows).filter((key) => !RETAINED_STATE_KEYS.includes(key));
  const eventCountRows = await sql(token, ref, "select count(*)::int as n from public.event_log");
  const eventLogs = Number(eventCountRows?.[0]?.n ?? -1);
  const assignedVehicles = asArray(fuhrpark.fahrzeuge)
    .filter((vehicle) => clean(vehicle?.mitarbeiterId)).length;
  if (residue.length || users.length || eventLogs || assignedVehicles) {
    throw new Error(`verification failed: ${residue.length} extra state keys, `
      + `${users.length} test accounts, ${eventLogs} event logs, `
      + `${assignedVehicles} assigned vehicles`);
  }
  return {
    appState: Object.keys(rows).length,
    employees: asArray(stammdaten.mitarbeiter).length,
    vehicles: asArray(fuhrpark.fahrzeuge).length,
    material: asArray(material.inventar).length,
    testAccounts: users.length,
    eventLogs,
    assignedVehicles,
  };
}

async function main() {
  const args = process.argv.slice(2);
  const apply = args.includes("--anwenden");
  const finalize = args.includes("--finaliser");
  const finalizeVehicles = args.includes("--fahrzeuge-finalisieren");
  if (args.some((arg) => ![
    "--pruefen", "--anwenden", "--finaliser", "--fahrzeuge-finalisieren",
  ].includes(arg) && arg !== BESTAETIGUNG_FLAG && !arg.startsWith(`${BESTAETIGUNG_FLAG}=`))) {
    throw new Error("accepted flags: --pruefen, --anwenden, --finaliser, --fahrzeuge-finalisieren"
      + ` or ${BESTAETIGUNG_FLAG}="${BESTAETIGUNG_TEXT}"`);
  }
  // C16 : en production, une confirmation de plus avant tout passage destructeur.
  const fehlt = bestaetigungPruefen(args);
  if (fehlt) throw new Error(fehlt);
  const token = managementToken();
  const ref = projectRef();
  const serviceKey = await serviceRoleKey(token, ref);

  if (finalizeVehicles) {
    const current = await readAppState(token, ref);
    const users = await listTestUsers(serviceKey, ref);
    const unexpected = Object.keys(current).filter((key) => !MANUAL_RESET_STATE_KEYS.includes(key));
    if (Object.keys(current).length !== MANUAL_RESET_STATE_KEYS.length || unexpected.length || users.length) {
      throw new Error("vehicle finalizer guard failed: production is not in the verified manual-reset state");
    }
    const row = current["state:fuhrpark"];
    const version = Number(row?.version);
    const fuhrpark = JSON.parse(row.value);
    const stammdaten = JSON.parse(current["app:stammdaten"].value);
    const employeeIds = new Set(asArray(stammdaten.mitarbeiter).map(identity).filter(Boolean));
    const before = asArray(fuhrpark.fahrzeuge);
    const orphanedBefore = before.filter((vehicle) => clean(vehicle?.mitarbeiterId)
      && !employeeIds.has(clean(vehicle.mitarbeiterId))).length;
    if (orphanedBefore !== 3) {
      throw new Error(`vehicle finalizer guard failed: ${orphanedBefore} orphan assignments found, 3 expected`);
    }
    const value = {
      ...fuhrpark,
      fahrzeuge: sanitizeOrphanVehicleAssignments(before, employeeIds),
    };
    const updated = await sql(token, ref, `update ${APP_STATE}
      set value = ${sqlText(JSON.stringify(value))}, version = ${version + 1}, updated_at = now()
      where key = 'state:fuhrpark' and version = ${version}
      returning key`);
    if (!Array.isArray(updated) || updated.length !== 1) {
      throw new Error("vehicle finalizer failed: concurrent state change detected");
    }
    const afterRows = await readAppState(token, ref);
    const afterFuhrpark = JSON.parse(afterRows["state:fuhrpark"].value);
    const orphanedAfter = asArray(afterFuhrpark.fahrzeuge)
      .filter((vehicle) => clean(vehicle?.mitarbeiterId)
        && !employeeIds.has(clean(vehicle.mitarbeiterId))).length;
    if (JSON.stringify(afterFuhrpark) !== JSON.stringify(value) || orphanedAfter !== 0) {
      throw new Error("vehicle finalizer verification failed");
    }
    console.log(`VEHICLES FINALIZED: ${JSON.stringify({
      vehicles: asArray(afterFuhrpark.fahrzeuge).length,
      orphanAssignmentsRemoved: orphanedBefore,
      orphanAssignmentsRemaining: orphanedAfter,
      testAccounts: users.length,
    })}`);
    return;
  }

  if (finalize) {
    const current = await readAppState(token, ref);
    const users = await listTestUsers(serviceKey, ref);
    const unexpected = Object.keys(current).filter((key) => !RETAINED_STATE_KEYS.includes(key));
    if (Object.keys(current).length !== RETAINED_STATE_KEYS.length || unexpected.length || users.length) {
      throw new Error("finalizer guard failed: production is not in the verified factory-reset state");
    }
    const events = await sql(token, ref,
      "select id, am, typ from public.event_log order by am");
    if (!Array.isArray(events) || events.length !== 1 || events[0].typ !== "mitarbeiter.delete") {
      throw new Error("finalizer guard failed: the single expected reset event is not present");
    }
    const deleted = await sql(token, ref, `delete from public.event_log
      where id = ${Number(events[0].id)} and am = ${sqlText(events[0].am)}
        and typ = 'mitarbeiter.delete' returning id`);
    if (!Array.isArray(deleted) || deleted.length !== 1) {
      throw new Error("finalizer failed: the expected reset event was not deleted");
    }
    const result = await verify(token, ref, serviceKey);
    console.log(`FINALIZED: ${JSON.stringify(result)}`);
    return;
  }

  const rows = await readAppState(token, ref);
  const plan = buildFactoryState(rows);
  const testUsers = await listTestUsers(serviceKey, ref);
  printPlan(plan, testUsers);

  if (!apply) {
    console.log("READ ONLY: nothing was changed.");
    return;
  }

  await sql(token, ref, applySql(rows, plan));
  await deleteTestUsers(serviceKey, ref, testUsers);
  const result = await verify(token, ref, serviceKey);
  console.log(`VERIFIED: ${JSON.stringify(result)}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  historischGesperrt("production-factory-reset");   // 06.11.2026 : fermé (décision du coordinateur) — rouvert le jour d'une remise à zéro décidée explicitement
  main().catch((error) => {
    console.error(`RESET FAILED: ${error.message}`);
    process.exitCode = 1;
  });
}
