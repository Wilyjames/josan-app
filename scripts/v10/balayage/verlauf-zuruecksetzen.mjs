// ============================================================
//  V10 · BALAYAGE — REMETTRE À ZÉRO LE VERLAUF « WER HAT WAS GETAN »
//  (ordre de le propriétaire du 12.09.2026, Wortlaut 196).
//
//  Ce fichier ne change AUCUNE règle de l'application : le journal reste
//  append-only pour tout le monde, et l'écran Verlauf n'a toujours aucun
//  bouton d'effacement. Il rejoue, depuis le poste de commande, le geste que
//  la maison possède déjà sous Diagnose > « Alle System- und
//  Materialprotokolle endgültig leeren » (`src/lib/backup.js#
//  adminProtokolleLoeschen`) : une PHOTO d'abord, un MOTIF obligatoire, le
//  vidage, une ligne dans l'audit des remises à zéro, et l'ACTE FONDATEUR
//  comme première entrée du journal neuf (R26 ⒬ : « un journal qu'on efface
//  ne prouve plus rien » — la première ligne du journal neuf dit qui l'a
//  effacé, quand, et pourquoi).
//
//  CE QU'IL FAIT, ET RIEN D'AUTRE
//    1. DEUX TEMPS. Sans `--anwenden`, il n'écrit RIEN : il lit les DEUX
//       mondes (production et staging), compte, montre, s'arrête. Écrire
//       exige `--anwenden` ET `--welt=prod|staging` — jamais de monde par
//       défaut : un outil qui écrit là où l'opérateur n'a pas regardé est un
//       piège (leçon des scripts jetables, produktion-putzen.mjs).
//    2. LA PHOTO NE QUITTE PAS LA BASE. `backup:verlauf-reset:<ts>` est
//       construite PAR SQL (jsonb_build_object) dans l'enveloppe de la maison
//       (`app`, `typ`, `version`, `welt`, `erstelltAm`, `keys`) : le journal et
//       ses archives peuvent peser des méga-octets, ils ne traversent pas
//       l'API. Le chemin de retour est `--wiederherstellen=<ts>`.
//    3. PORTÉE = L'ÉCRAN NOMMÉ PAR L'ORDRE. `state:eventlog` (fenêtre vive)
//       et `state:eventlog_archiv` (archives) : ce sont les deux clés que
//       `VerlaufView.jsx` lit. Le protocole du Material (`state:material.audit`),
//       que le bouton de l'app vide en même temps, n'est touché QUE sous
//       `--auch-material`.
//    4. IL ÉCRIT SOUS COMPARE-AND-SWAP. Même contrat que le client
//       (src/supabase.js `storage.set`) : `where key = … and version = <lue>`,
//       puis `version + 1`. Si quelqu'un a écrit entre la lecture et
//       l'écriture, ZÉRO ligne est touchée et l'outil s'arrête en le disant.
//    5. IL N'IMPRIME JAMAIS UN SECRET : ni le jeton, ni une adresse
//       électronique, ni le contenu d'une entrée — des comptes, des dates,
//       des domaines, des codes d'action.
//    6. IL RELIT APRÈS AVOIR ÉCRIT, et c'est la relecture qui fait le bilan.
//
//  Même chemin d'accès que la garde des migrations et produktion-putzen :
//  jeton sbp_ du coffre Windows par `jeton-lesen.ps1`, références des deux
//  projets lues dans `.env` (VITE_SUPABASE_URL_PRODUKTION / _STAGING), SQL
//  par l'API de gestion Supabase. Chemins ABSOLUS, dérivés de import.meta.url.
//
//  Usage :
//    node scripts/v10/balayage/verlauf-zuruecksetzen.mjs
//        → lecture seule, les deux mondes
//    node scripts/v10/balayage/verlauf-zuruecksetzen.mjs --welt=staging --anwenden
//    node scripts/v10/balayage/verlauf-zuruecksetzen.mjs --welt=prod --anwenden [--auch-material]
//    node scripts/v10/balayage/verlauf-zuruecksetzen.mjs --welt=prod --wiederherstellen=<ts>
//        → remet le journal et ses archives tels que la photo <ts> les porte
// ============================================================
import { historischGesperrt } from "../../lib/historisch.mjs";
import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { randomUUID } from "node:crypto";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import process from "node:process";

const ici = dirname(fileURLToPath(import.meta.url));
const repo = join(ici, "..", "..", "..");

const APP_STATE = "public.app_state";
export const EVENTLOG_KEY = "state:eventlog";
export const EVENTLOG_ARCHIV_KEY = "state:eventlog_archiv";
export const MATERIAL_KEY = "state:material";
export const ADMIN_RESET_AUDIT_KEY = "state:admin_reset_audit";
export const BACKUP_PRAEFIX = "backup:verlauf-reset";
const BACKUP_VERSION = 2;            // src/lib/backup.js#BACKUP_VERSION
const AKTION = "protokolle_geloescht"; // le code que l'app emploie déjà (aktionen.js l.408)
const WERKZEUG = "scripts/v10/balayage/verlauf-zuruecksetzen.mjs";

// ------------------------------------------------------------
//  LES RÈGLES PURES (aucune I/O)
// ------------------------------------------------------------
/** Le SQL d'une chaîne, sans jamais coller une apostrophe dans une requête. */
export function sqlText(s) { return `'${String(s == null ? "" : s).replace(/'/g, "''")}'`; }

/** L'horodatage d'une clé de photo : ISO, sans `:` ni `.` (même forme que
 *  `backup:reset-september:<clef>:2026-09-04T20-30-49-371Z`). */
export function backupStempel(jetzt = new Date()) {
  return jetzt.toISOString().replace(/[:.]/g, "-");
}

/** La clé de la photo. */
export function backupKey(stempel) { return `${BACKUP_PRAEFIX}:${stempel}`; }

/** Le motif que l'audit et l'acte fondateur portent, mot pour mot. */
export function grundText(wortlaut) {
  return `Zurücksetzen auf Anordnung von le propriétaire (12.09.2026, Wortlaut 196): „${wortlaut}“`;
}

/** L'entrée d'AUDIT (`state:admin_reset_audit`), dans la forme de
 *  `adminProtokolleLoeschen` : id, aktion, wer, grund, ts, backupAm. */
export function auditEintrag({ wer, grund, backupAm, backupKey: bk, umfang, jetzt = new Date() }) {
  return {
    id: "admin-protokolle-" + jetzt.getTime(), aktion: AKTION, wer,
    grund, ts: jetzt.toISOString(), backupAm, backupKey: bk, umfang, werkzeug: WERKZEUG,
  };
}

/** L'ACTE FONDATEUR du journal neuf, dans la forme EXACTE de `logEreignis`
 *  (src/lib/verlauf.js) : id, ts, domaene, aktion, akteur, rolle, grund,
 *  ref, details, demo. `akteur` nomme la personne qui a ordonné le geste,
 *  `rolle` son profil ; l'outil se nomme dans `details`, pas dans le rôle. */
export function gruendungsEintrag({ wer, rolle = "Administrator", grund, backupKey: bk, backupAm, umfang, jetzt = new Date() }) {
  return {
    id: randomUUID(), ts: jetzt.toISOString(),
    domaene: "system", aktion: AKTION,
    akteur: wer, rolle,
    grund,
    ref: ADMIN_RESET_AUDIT_KEY,
    details: { backup: bk, backupAm, umfang, werkzeug: WERKZEUG },
    demo: false,
  };
}

/** Les drapeaux. `--anwenden` et `--wiederherstellen` exigent `--welt`. */
export function drapeauLesen(argv) {
  const a = argv.slice(2);
  const anwenden = a.includes("--anwenden");
  const auchMaterial = a.includes("--auch-material");
  const weltArg = a.find((x) => x.startsWith("--welt="));
  const welt = weltArg ? weltArg.slice("--welt=".length) : null;
  const wArg = a.find((x) => x.startsWith("--wiederherstellen="));
  const wiederherstellen = wArg ? wArg.slice("--wiederherstellen=".length) : null;
  if (welt != null && !["prod", "staging"].includes(welt)) throw new Error(`--welt= accepte « prod » ou « staging » (lu : « ${welt} »)`);
  if ((anwenden || wiederherstellen) && !welt) throw new Error("--anwenden et --wiederherstellen exigent --welt=prod ou --welt=staging — aucun monde par défaut");
  if (anwenden && wiederherstellen) throw new Error("--anwenden et --wiederherstellen s'excluent");
  if (wiederherstellen != null && !/^\d{4}-\d{2}-\d{2}T\d{2}-\d{2}-\d{2}-\d{3}Z$/.test(wiederherstellen))
    throw new Error(`--wiederherstellen= attend l'horodatage d'une photo (AAAA-MM-JJTHH-MM-SS-mmmZ), lu : « ${wiederherstellen} »`);
  return { anwenden, auchMaterial, welt, wiederherstellen };
}

// ------------------------------------------------------------
//  LES PORTES (I/O) — même chemin que produktion-putzen.mjs
// ------------------------------------------------------------
function jetonLesen() {
  const j = execFileSync("powershell.exe",
    ["-NoProfile", "-ExecutionPolicy", "Bypass", "-File", join(ici, "jeton-lesen.ps1")],
    { encoding: "utf8", timeout: 60_000, windowsHide: true }).trim();
  if (!j.startsWith("sbp_")) throw new Error("jeton sbp_ absent du coffre Windows (npx supabase login)");
  return j;
}
function refs() {
  const env = readFileSync(join(repo, ".env"), "utf8");
  const lire = (nom) => {
    const m = env.match(new RegExp(`^${nom}\\s*=\\s*"?https://([a-z0-9]+)\\.supabase\\.co`, "m"));
    return m ? m[1] : null;
  };
  const prod = lire("VITE_SUPABASE_URL_PRODUKTION") || lire("VITE_SUPABASE_URL");
  const staging = lire("VITE_SUPABASE_URL_STAGING");
  if (!prod || !staging) throw new Error(".env : VITE_SUPABASE_URL_PRODUKTION et VITE_SUPABASE_URL_STAGING sont requis");
  if (prod === staging) throw new Error(".env : les deux mondes pointent la même base");
  return { prod, staging };
}
async function sql(jeton, ref, query) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${jeton}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
    signal: AbortSignal.timeout(180_000),
  });
  const texte = await r.text();
  if (!r.ok) throw new Error(`API ${r.status} (${ref.slice(0, 4)}…) : ${texte.slice(0, 300)}`);
  try { return JSON.parse(texte); }
  catch { throw new Error(`réponse illisible de l'API (non-JSON, ${texte.length} caractères)`); }
}
const zeilen = (l, was) => { if (!Array.isArray(l)) throw new Error(`${was} : l'API n'a pas rendu de lignes`); return l; };

/** Une clé, telle que le client la lit : { value, version } ou null. */
async function schluesselLesen(jeton, ref, key) {
  const l = zeilen(await sql(jeton, ref, `select value, version from ${APP_STATE} where key = ${sqlText(key)}`), `lecture de ${key}`);
  return l.length ? { value: l[0].value, version: l[0].version } : null;
}
/** L'écriture conditionnelle du client (compare-and-swap). Lève sur collision. */
async function schluesselSchreiben(jeton, ref, key, value, version) {
  const l = await sql(jeton, ref,
    `update ${APP_STATE} set value = ${sqlText(value)}, version = ${Number(version) + 1}, updated_at = now()
     where key = ${sqlText(key)} and version = ${Number(version)} returning key`);
  if (!Array.isArray(l) || l.length !== 1)
    throw new Error(`COLLISION sur ${key} : la version ${version} n'est plus celle de la base — quelqu'un a écrit entre-temps. RIEN d'autre n'a été changé par cette étape ; relancer sans drapeau puis --anwenden.`);
}
const jsonOderNull = (s) => { try { return JSON.parse(s); } catch { return null; } };

// ------------------------------------------------------------
//  L'INVENTAIRE D'UN MONDE — tout se compte DANS la base (jsonb), rien ne
//  traverse l'API sauf des nombres, des dates, des codes.
// ------------------------------------------------------------
async function journalZaehlen(jeton, ref, key) {
  const k = sqlText(key);
  const kopf = zeilen(await sql(jeton, ref,
    `select version, length(value) as bytes, jsonb_typeof(value::jsonb) as typ,
            case when jsonb_typeof(value::jsonb) = 'array' then jsonb_array_length(value::jsonb) else null end as n
       from ${APP_STATE} where key = ${k}`), `en-tête de ${key}`);
  if (!kopf.length) return { da: false };
  const h = kopf[0];
  const out = { da: true, version: h.version, bytes: Number(h.bytes || 0), typ: h.typ, n: h.n == null ? null : Number(h.n) };
  if (h.typ !== "array" || !out.n) return out;
  const E = `${APP_STATE}, jsonb_array_elements(value::jsonb) e`;
  out.spanne = zeilen(await sql(jeton, ref,
    `select min(e->>'ts') as von, max(e->>'ts') as bis, count(*) filter (where (e->>'demo') = 'true')::int as demo from ${E} where key = ${k}`), "bornes")[0];
  out.domaenen = zeilen(await sql(jeton, ref,
    `select coalesce(e->>'domaene','—') as domaene, count(*)::int as n from ${E} where key = ${k} group by 1 order by 2 desc, 1`), "domaines");
  out.akteure = zeilen(await sql(jeton, ref,
    `select coalesce(e->>'akteur','—') as akteur, count(*)::int as n from ${E} where key = ${k} group by 1 order by 2 desc, 1 limit 12`), "acteurs");
  out.aktionen = zeilen(await sql(jeton, ref,
    `select coalesce(e->>'aktion','—') as aktion, count(*)::int as n from ${E} where key = ${k} group by 1 order by 2 desc, 1 limit 12`), "actions");
  out.letzte = zeilen(await sql(jeton, ref,
    `select e->>'ts' as ts, e->>'domaene' as domaene, e->>'aktion' as aktion from ${E} where key = ${k} order by e->>'ts' desc limit 5`), "dernières");
  return out;
}
async function materialAudit(jeton, ref) {
  const l = zeilen(await sql(jeton, ref,
    `select version, jsonb_typeof(value::jsonb) as typ,
            case when jsonb_typeof(value::jsonb->'audit') = 'array' then jsonb_array_length(value::jsonb->'audit') else null end as n
       from ${APP_STATE} where key = ${sqlText(MATERIAL_KEY)}`), "material");
  return l.length ? { da: true, version: l[0].version, typ: l[0].typ, n: l[0].n == null ? null : Number(l[0].n) } : { da: false };
}
async function photosListe(jeton, ref) {
  return zeilen(await sql(jeton, ref,
    `select key, length(value) as bytes from ${APP_STATE} where key like ${sqlText(BACKUP_PRAEFIX + ":%")} order by key`), "photos");
}
/** La personne qui ordonne le geste — nommée, jamais un rôle ni une adresse
 *  (n°159 : le journal nomme un être humain). L'ordre est de le propriétaire. */
const WER = "le propriétaire";

const kurz = (ts) => (ts ? String(ts).replace("T", " ").slice(0, 19) : "—");
function journalDrucken(name, j) {
  if (!j.da) { console.log(`  ${name} : ABSENTE de la base`); return; }
  if (j.typ !== "array") { console.log(`  ${name} : v${j.version}, ${j.bytes} octets, forme « ${j.typ} » (pas une liste) — NE SERA PAS TOUCHÉE`); return; }
  console.log(`  ${name} : ${j.n} entrée(s), v${j.version}, ${j.bytes} octets`);
  if (!j.n) return;
  console.log(`     de ${kurz(j.spanne.von)} à ${kurz(j.spanne.bis)} · démo : ${j.spanne.demo}`);
  console.log(`     domaines : ${j.domaenen.map((d) => `${d.domaene} ${d.n}`).join(" · ")}`);
  console.log(`     acteurs  : ${j.akteure.map((d) => `${d.akteur} ${d.n}`).join(" · ")}`);
  console.log(`     actions  : ${j.aktionen.map((d) => `${d.aktion} ${d.n}`).join(" · ")}`);
  console.log(`     dernières: ${j.letzte.map((e) => `${kurz(e.ts)} ${e.domaene}/${e.aktion}`).join(" | ")}`);
}

async function inventar(jeton, ref, name) {
  console.log(`\n── ${name} (${ref.slice(0, 4)}…) ──`);
  const vive = await journalZaehlen(jeton, ref, EVENTLOG_KEY);
  const archiv = await journalZaehlen(jeton, ref, EVENTLOG_ARCHIV_KEY);
  const mat = await materialAudit(jeton, ref);
  const fotos = await photosListe(jeton, ref);
  journalDrucken(EVENTLOG_KEY, vive);
  journalDrucken(EVENTLOG_ARCHIV_KEY, archiv);
  console.log(mat.da ? `  ${MATERIAL_KEY}.audit : ${mat.n == null ? "aucune liste audit" : mat.n + " entrée(s)"}, v${mat.version}` : `  ${MATERIAL_KEY} : ABSENTE`);
  console.log(`  photos ${BACKUP_PRAEFIX}:* : ${fotos.length ? fotos.map((f) => `${f.key.slice(BACKUP_PRAEFIX.length + 1)} (${f.bytes} o)`).join(" · ") : "aucune"}`);
  return { vive, archiv, mat, fotos };
}

// ------------------------------------------------------------
//  LE GESTE
// ------------------------------------------------------------
async function zuruecksetzen(jeton, ref, name, { auchMaterial, wortlaut }) {
  const inv = await inventar(jeton, ref, name);
  const { vive, archiv, mat } = inv;
  if (!vive.da) throw new Error(`${EVENTLOG_KEY} est ABSENTE sur ${name} — rien à remettre à zéro, rien n'est écrit`);
  if (vive.typ !== "array") throw new Error(`${EVENTLOG_KEY} n'est pas une liste sur ${name} — RIEN n'est touché`);
  if (archiv.da && archiv.typ !== "array") throw new Error(`${EVENTLOG_ARCHIV_KEY} n'est pas une liste sur ${name} — RIEN n'est touché`);
  if (auchMaterial && mat.da && mat.typ !== "object") throw new Error(`${MATERIAL_KEY} n'est pas un objet sur ${name} — RIEN n'est touché`);

  const jetzt = new Date();
  const stempel = backupStempel(jetzt);
  const bk = backupKey(stempel);
  const wer = WER;
  const grund = grundText(wortlaut);
  const umfang = [EVENTLOG_KEY, ...(archiv.da ? [EVENTLOG_ARCHIV_KEY] : []), ...(auchMaterial && mat.da ? [MATERIAL_KEY + ".audit"] : [])];
  console.log(`\n── ${name} : REMISE À ZÉRO ──`);
  console.log(`  portée : ${umfang.join(", ")}`);
  console.log(`  motif  : ${grund}`);

  // ① LA PHOTO, construite dans la base : l'enveloppe de la maison, avec les
  //    clés telles qu'elles sont à cet instant (l'audit y est aussi, pour
  //    mémoire — il n'est jamais restauré par --wiederherstellen).
  const teil = (k) => `(select value::jsonb from ${APP_STATE} where key = ${sqlText(k)})`;
  const ins = zeilen(await sql(jeton, ref,
    `insert into ${APP_STATE} (key, value, version, updated_at)
     select ${sqlText(bk)},
            jsonb_build_object(
              'app', 'josan-cockpit', 'typ', 'backup', 'version', ${BACKUP_VERSION}, 'welt', 'real',
              'erstelltAm', ${sqlText(jetzt.toISOString())},
              'quelle', ${sqlText(WERKZEUG)},
              'wochen', 0,
              'keys', jsonb_strip_nulls(jsonb_build_object(
                ${sqlText(EVENTLOG_KEY)}, ${teil(EVENTLOG_KEY)},
                ${sqlText(EVENTLOG_ARCHIV_KEY)}, ${teil(EVENTLOG_ARCHIV_KEY)},
                ${sqlText(MATERIAL_KEY)}, ${teil(MATERIAL_KEY)},
                ${sqlText(ADMIN_RESET_AUDIT_KEY)}, ${teil(ADMIN_RESET_AUDIT_KEY)}
              ))
            )::text, 1, now()
     on conflict (key) do nothing returning key, length(value) as bytes`), "photo");
  if (ins.length !== 1) throw new Error(`la photo ${bk} n'a pas été posée (clé déjà prise ?) — RIEN n'est effacé`);
  // La photo est RELUE avant tout vidage : elle doit porter le journal.
  const pr = zeilen(await sql(jeton, ref,
    `select jsonb_array_length(value::jsonb->'keys'->${sqlText(EVENTLOG_KEY)}) as n,
            (value::jsonb->'keys') ? ${sqlText(EVENTLOG_ARCHIV_KEY)} as archiv_da
       from ${APP_STATE} where key = ${sqlText(bk)}`), "relecture de la photo")[0];
  if (Number(pr.n) !== vive.n) throw new Error(`la photo porte ${pr.n} entrée(s) vives, la base ${vive.n} — RIEN n'est effacé`);
  if (archiv.da && !pr.archiv_da) throw new Error(`la photo ne porte pas ${EVENTLOG_ARCHIV_KEY} — RIEN n'est effacé`);
  console.log(`  ① photo posée : ${bk} (${ins[0].bytes} octets, ${pr.n} entrées vives${archiv.da ? `, archives ${archiv.n}` : ""})`);

  // ② LES ARCHIVES, puis le protocole du Material (option), puis l'AUDIT.
  if (archiv.da) {
    await schluesselSchreiben(jeton, ref, EVENTLOG_ARCHIV_KEY, "[]", archiv.version);
    console.log(`  ② ${EVENTLOG_ARCHIV_KEY} : ${archiv.n} → 0`);
  }
  if (auchMaterial && mat.da) {
    const l = await sql(jeton, ref,
      `update ${APP_STATE} set value = (value::jsonb || '{"audit": []}'::jsonb)::text, version = ${Number(mat.version) + 1}, updated_at = now()
        where key = ${sqlText(MATERIAL_KEY)} and version = ${Number(mat.version)} returning key`);
    if (!Array.isArray(l) || l.length !== 1) throw new Error(`COLLISION sur ${MATERIAL_KEY} — les archives sont déjà vides, le journal vif ne l'est pas encore ; relancer`);
    console.log(`  ② ${MATERIAL_KEY}.audit : ${mat.n ?? 0} → 0`);
  }
  const audit = await schluesselLesen(jeton, ref, ADMIN_RESET_AUDIT_KEY);
  const auditListe = audit ? jsonOderNull(audit.value) : null;
  const auditNeu = [...(Array.isArray(auditListe) ? auditListe : []),
    auditEintrag({ wer, grund, backupAm: jetzt.toISOString(), backupKey: bk, umfang, jetzt })];
  if (audit) await schluesselSchreiben(jeton, ref, ADMIN_RESET_AUDIT_KEY, JSON.stringify(auditNeu), audit.version);
  else zeilen(await sql(jeton, ref,
    `insert into ${APP_STATE} (key, value, version, updated_at) values (${sqlText(ADMIN_RESET_AUDIT_KEY)}, ${sqlText(JSON.stringify(auditNeu))}, 1, now()) returning key`), "audit");
  console.log(`  ③ ${ADMIN_RESET_AUDIT_KEY} : +1 (${auditNeu.length} au total)`);

  // ④ LE JOURNAL VIF : vidé ET fondé dans la même écriture — sa première
  //    entrée est l'acte d'effacement, comme chez adminProtokolleLoeschen.
  const akt = gruendungsEintrag({ wer, grund, backupKey: bk, backupAm: jetzt.toISOString(), umfang, jetzt });
  await schluesselSchreiben(jeton, ref, EVENTLOG_KEY, JSON.stringify([akt]), vive.version);
  console.log(`  ④ ${EVENTLOG_KEY} : ${vive.n} → 1 (acte fondateur « ${AKTION} », acteur ${wer})`);

  // ⑤ LA RELECTURE fait le bilan.
  console.log(`\n── ${name} : RELECTURE ──`);
  const nach = await inventar(jeton, ref, name);
  const ok = nach.vive.n === 1 && nach.vive.letzte[0].aktion === AKTION
    && (!archiv.da || nach.archiv.n === 0)
    && (!auchMaterial || !mat.da || nach.mat.n === 0)
    && nach.fotos.some((f) => f.key === bk);
  console.log(ok ? `\nFAIT sur ${name} : journal remis à zéro, photo ${stempel}. Retour : --welt=${name === "production" ? "prod" : "staging"} --wiederherstellen=${stempel}`
    : `\nATTENTION sur ${name} : la relecture ne dit pas ce qui était attendu — voir ci-dessus.`);
  return { ok, stempel, bk };
}

async function wiederherstellen(jeton, ref, name, stempel) {
  const bk = backupKey(stempel);
  console.log(`\n── ${name} : RESTAURATION depuis ${bk} ──`);
  const foto = await schluesselLesen(jeton, ref, bk);
  if (!foto) throw new Error(`aucune photo ${bk} sur ${name}`);
  const obj = jsonOderNull(foto.value);
  const keys = obj && obj.keys && typeof obj.keys === "object" ? obj.keys : null;
  if (!keys || !Array.isArray(keys[EVENTLOG_KEY])) throw new Error(`la photo ${bk} ne porte pas de liste ${EVENTLOG_KEY} — RIEN n'est écrit`);
  const wer = WER;
  for (const k of [EVENTLOG_KEY, EVENTLOG_ARCHIV_KEY]) {
    if (!Array.isArray(keys[k])) { console.log(`  ${k} : absente de la photo — laissée telle quelle`); continue; }
    const jetzt = await schluesselLesen(jeton, ref, k);
    if (jetzt) await schluesselSchreiben(jeton, ref, k, JSON.stringify(keys[k]), jetzt.version);
    else zeilen(await sql(jeton, ref, `insert into ${APP_STATE} (key, value, version, updated_at) values (${sqlText(k)}, ${sqlText(JSON.stringify(keys[k]))}, 1, now()) returning key`), k);
    console.log(`  ${k} : ${keys[k].length} entrée(s) remises`);
  }
  if (keys[MATERIAL_KEY] && Array.isArray(keys[MATERIAL_KEY].audit)) {
    const m = await schluesselLesen(jeton, ref, MATERIAL_KEY);
    if (m) {
      const cur = jsonOderNull(m.value);
      if (cur && typeof cur === "object" && !Array.isArray(cur)) {
        await schluesselSchreiben(jeton, ref, MATERIAL_KEY, JSON.stringify({ ...cur, audit: keys[MATERIAL_KEY].audit }), m.version);
        console.log(`  ${MATERIAL_KEY}.audit : ${keys[MATERIAL_KEY].audit.length} entrée(s) remises (le reste du Material n'est pas touché)`);
      }
    }
  }
  const audit = await schluesselLesen(jeton, ref, ADMIN_RESET_AUDIT_KEY);
  const liste = audit ? jsonOderNull(audit.value) : null;
  const e = { id: "admin-protokolle-wieder-" + Date.now(), aktion: "verlauf_wiederhergestellt", wer,
    grund: `Rückgängig: Verlauf aus ${bk} wiederhergestellt`, ts: new Date().toISOString(), backupKey: bk, werkzeug: WERKZEUG };
  if (audit) await schluesselSchreiben(jeton, ref, ADMIN_RESET_AUDIT_KEY, JSON.stringify([...(Array.isArray(liste) ? liste : []), e]), audit.version);
  console.log(`  ${ADMIN_RESET_AUDIT_KEY} : +1 (verlauf_wiederhergestellt)`);
  await inventar(jeton, ref, name);
}

// ------------------------------------------------------------
//  LE COURS DE L'OUTIL
// ------------------------------------------------------------
export const WORTLAUT_196 = "VERLAUF — WER HAT WAS GETAN - zurucksetzen ce verlauf";

async function main() {
  const D = drapeauLesen(process.argv);
  const jeton = jetonLesen();
  const R = refs();
  console.log(`production ${R.prod.slice(0, 4)}… · staging ${R.staging.slice(0, 4)}… · mode ${D.anwenden ? `--ANWENDEN sur ${D.welt}` : D.wiederherstellen ? `--WIEDERHERSTELLEN ${D.wiederherstellen} sur ${D.welt}` : "lecture seule"}`);
  if (!D.welt) {
    await inventar(jeton, R.prod, "production");
    await inventar(jeton, R.staging, "staging");
    console.log("\nlecture seule : RIEN n'a été écrit.");
    return;
  }
  const ref = D.welt === "prod" ? R.prod : R.staging;
  const name = D.welt === "prod" ? "production" : "staging";
  if (D.wiederherstellen) { await wiederherstellen(jeton, ref, name, D.wiederherstellen); return; }
  if (!D.anwenden) { await inventar(jeton, ref, name); console.log("\nlecture seule : RIEN n'a été écrit."); return; }
  const r = await zuruecksetzen(jeton, ref, name, { auchMaterial: D.auchMaterial, wortlaut: WORTLAUT_196 });
  if (!r.ok) process.exitCode = 1;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  historischGesperrt("verlauf-zuruecksetzen");   // 06.11.2026 : fermé (écrivait state:eventlog en direct)
  main().catch((e) => { console.error(`ÉCHEC : ${e.message}`); process.exitCode = 1; });
}
