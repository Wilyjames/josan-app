// =============================================================================
// scripts/w4-storage/messung.mjs — W4 STORAGE : ce que pèsent les binaires, où
// ils vivent, et qui peut les lire. LECTURE SEULE (27.10.2026).
// =============================================================================
//   node scripts/w4-storage/messung.mjs --ref <ref>            → JSON sur stdout
//   node scripts/w4-storage/messung.mjs --ref <ref> --rollen   + sonde de lecture par rôle
//
// · Chaque requête part dans `begin transaction read only; … ; rollback;` avec
//   `read_only: true` (API de gestion) : la base refuse toute écriture.
// · La sortie ne porte AUCUNE valeur, aucun nom de fichier, aucune clé en
//   clair : des comptes, des octets, des types MIME, des empreintes courtes de
//   clé (md5, 10 caractères).
// · Le jeton (SUPABASE_ACCESS_TOKEN) ne s'imprime jamais.
// =============================================================================
import process from "node:process";
import { pathToFileURL } from "node:url";

const PRODUKTION = "uvtruhrykxkvjutbzkup";
const STAGING = "sbiwnyrmfroabvnbjslj";
const DATEI = "key ~ '^(demo:)?(file|foto):'";

// `nurLeser = false` (la seule sonde de rôles) : l'utilisateur lecture-seule de
// l'API ne peut pas `set role authenticated` ; la sonde part donc avec le rôle
// par défaut, MAIS toujours dans `begin transaction read only … rollback` :
// la base refuse toute écriture, et rien n'est validé.
async function lesen(ref, sql, nurLeser = true) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: `begin transaction read only; ${sql}; rollback;`, ...(nurLeser ? { read_only: true } : {}) }),
    signal: AbortSignal.timeout(300_000),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`${r.status} ${t.slice(0, 300)}`);
  return JSON.parse(t);
}

export const ABFRAGEN = {
  // EXT-28 (28.10.2026) · Teil 2 : ce que pèsent les signatures inline de
  // state:dokumente, octets compris (signaturen_inline ne comptait que les images).
  dokumente_anteile: `select a.key schluessel, octet_length(a.value)::bigint bytes,
      (select count(*) from regexp_matches(a.value, '"bild":"data:[^"]*"', 'g'))::int bilder,
      (select coalesce(sum(octet_length(m[1])), 0) from regexp_matches(a.value, '"bild":"(data:[^"]*)"', 'g') m)::bigint bilder_bytes
    from public.app_state a where a.key in ('state:dokumente', 'demo:state:dokumente') order by 1`,
  familien: `select substring(key from '^((demo:)?(file|foto):(d:)?)') familie, count(*)::int n,
      coalesce(sum(octet_length(value)), 0)::bigint bytes, coalesce(max(octet_length(value)), 0)::int max_bytes,
      count(*) filter (where value is null or value = 'null')::int leer
    from public.app_state where ${DATEI} group by 1 order by 1`,
  typen: `select coalesce(substring(value from '"type":"([^"]{1,80})"'), case when key like '%foto:%' then '(portrait dataURL)' else '?' end) typ,
      count(*)::int n, sum(octet_length(value))::bigint bytes
    from public.app_state where ${DATEI} and value is not null and value <> 'null' group by 1 order by 3 desc`,
  groesste: `select left(md5(key), 10) key_md5, substring(key from '^((demo:)?(file|foto):)') familie, octet_length(value) bytes,
      substring(value from '"type":"([^"]{1,80})"') typ
    from public.app_state where ${DATEI} and value is not null order by octet_length(value) desc limit 10`,
  dubletten: `select count(*)::int gruppen, coalesce(sum(n - 1), 0)::int ueberzaehlig, coalesce(sum((n - 1) * b), 0)::bigint bytes_doppelt
    from (select md5(coalesce(substring(value from '"data":"([^"]*)"'), value)) h, count(*) n, max(octet_length(value)) b
            from public.app_state where key like 'file:%' and value is not null and value <> 'null' group by 1 having count(*) > 1) x`,
  base64_andere_kv: `select split_part(key, ':', 1) || ':' || split_part(key, ':', 2) praefix, count(*)::int n, sum(octet_length(value))::bigint bytes
    from public.app_state where not (${DATEI}) and value like '%;base64,%' group by 1 order by 3 desc`,
  signaturen_inline: `select count(*)::int dokumente_mit_bild,
      coalesce(sum((length(value) - length(replace(value, '"bild":"data:', ''))) / length('"bild":"data:')), 0)::int bilder,
      coalesce(sum(octet_length(value)), 0)::bigint bytes_schluessel
    from public.app_state where key in ('state:dokumente', 'demo:state:dokumente') and value like '%"bild":"data:%'`,
  base64_tabellen: `select * from (select c.table_name tabelle, c.column_name spalte,
      (xpath('/row/n/text()', query_to_xml(format('select count(*) n from %I.%I where %I::text like %L',
        c.table_schema, c.table_name, c.column_name, '%;base64,%'), false, true, '')))[1]::text::int n,
      (xpath('/row/b/text()', query_to_xml(format('select coalesce(sum(octet_length(%I::text)), 0) b from %I.%I where %I::text like %L',
        c.column_name, c.table_schema, c.table_name, c.column_name, '%;base64,%'), false, true, '')))[1]::text::bigint bytes
    from information_schema.columns c join information_schema.tables t using (table_schema, table_name)
   where c.table_schema = 'public' and t.table_type = 'BASE TABLE' and c.table_name <> 'app_state'
     and c.data_type in ('text', 'jsonb', 'json', 'character varying')) x where n > 0 order by bytes desc`,
  buckets: `select b.id, b.public, b.file_size_limit, b.allowed_mime_types,
      (select count(*) from storage.objects o where o.bucket_id = b.id)::int objekte,
      (select coalesce(sum((o.metadata->>'size')::bigint), 0) from storage.objects o where o.bucket_id = b.id)::bigint bytes,
      (select count(*) from storage.objects o where o.bucket_id = b.id and o.name like 'sicherung/%')::int sicherungen
    from storage.buckets b order by 1`,
  policies: `select policyname, cmd, roles::text roles, qual, with_check from pg_policies where schemaname = 'storage' order by 1`,
  stand: `select to_regclass('public.kv_dateien_stand') is not null tabelle,
      (select count(*) from pg_trigger where tgname like 'trg_96_kv_dateien_stand%')::int trigger,
      (select count(*) from public.app_state where ${DATEI})::int kv_zeilen`,
  stand_abgleich: `select count(*)::int zeilen,
      count(*) filter (where s.sha256 is distinct from case when a.value is null then null else encode(sha256(convert_to(a.value, 'UTF8')), 'hex') end)::int abweichend
    from public.kv_dateien_stand s join public.app_state a using (key)`,
  schalter: `select value->>'dateien' dateien from public.app_config where key = 'read_from'`,
  lesematrix: `select grundschluessel, permission, scharf from public.app_state_lesematrix
    where grundschluessel ~ '^(demo:)?(file|foto):' order by 1`,
};

/** La sonde : pour chaque couple (role, drole) des profils, ce que voit UN compte de ce couple. */
async function rollenSonde(ref, mitStand) {
  const paare = await lesen(ref, `select role, drole, (array_agg(id order by id))[1]::text id
    from public.profiles group by 1, 2 order by 1, 2`);
  const aus = [];
  for (const p of paare) {
    const rolle = p.drole || p.role;
    const claims = JSON.stringify({ sub: p.id, role: "authenticated", user_role: rolle, user_roles: [rolle] }).replace(/'/g, "''");
    const r = await lesen(ref, `select set_config('request.jwt.claims', '${claims}', true);
      set local role authenticated;
      select (select count(*) from public.app_state where ${DATEI})::int kv,
             (select count(*) from storage.objects where bucket_id = 'kv-dateien' and name ~ '^(demo:)?(file|foto):')::int bucket
             ${mitStand ? ", (select count(*) from public.kv_dateien_stand)::int stand" : ""}`, false);
    aus.push({ role: p.role, drole: p.drole, ...(r[0] || {}) });
  }
  return aus;
}

async function main() {
  const argv = process.argv.slice(2);
  const i = argv.indexOf("--ref");
  const ref = i >= 0 ? argv[i + 1] : null;
  if (![PRODUKTION, STAGING].includes(ref)) { console.error("--ref <staging|production ref> obligatoire"); process.exit(2); }
  if (!process.env.SUPABASE_ACCESS_TOKEN) { console.error("SUPABASE_ACCESS_TOKEN fehlt"); process.exit(2); }
  const aus = { ref, am: new Date().toISOString() };
  for (const [name, sql] of Object.entries(ABFRAGEN)) {
    if (name === "stand_abgleich" && !(aus.stand && aus.stand[0] && aus.stand[0].tabelle)) { aus[name] = "kv_dateien_stand fehlt"; continue; }
    try { aus[name] = await lesen(ref, sql); } catch (e) { aus[name] = { fehler: String(e.message || e).slice(0, 300) }; }
  }
  if (argv.includes("--rollen")) {
    try { aus.rollen = await rollenSonde(ref, !!(aus.stand && aus.stand[0] && aus.stand[0].tabelle)); }
    catch (e) { aus.rollen = { fehler: String(e.message || e).slice(0, 300) }; }
  }
  console.log(JSON.stringify(aus, null, 2));
}

// EXT-28 : lancé en ligne de commande seulement ; importé (banc), il ne part pas.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main().catch((e) => { console.error(String((e && e.message) || e)); process.exit(1); });
