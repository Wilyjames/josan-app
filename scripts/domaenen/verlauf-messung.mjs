// =============================================================================
// scripts/domaenen/verlauf-messung.mjs — K3-F2-PLANUNG (29.10.2026, #36 6494212965) :
// Z « VERLAUF » — UMFANG MESSEN, NUR LESEND, vor der Übernahme und vor
// read_from.verlauf = tables (docs/BETRIEB-VERLAUF-TABELLE.md, „Vor Schritt 1: messen“).
// =============================================================================
//   node scripts/domaenen/verlauf-messung.mjs --ref <staging|prod>          (Tabelle)
//   node scripts/domaenen/verlauf-messung.mjs --ref <staging|prod> --json   (JSON, nicht committen)
//
// · Misst : ① die KV-Familien state:eventlog* (Schlüssel, Bytes, Einträge, Versionen,
//   letzte Schreibung) ; ② event_log (quelle_key = 'verlauf') je Domäne und Monat ;
//   ③ den Stand der Übernahme (Einträge mit gültiger id, davon schon in event_idempotenz,
//   ohne id, unlesbare Tranchen) — dieselbe Zählung wie verlauf_uebernahme_aus_kv(false),
//   als reines SELECT (die Funktion selbst darf hier niemand rufen) ; ④ die Schalter
//   (read_from.verlauf, Lesezeile state:eventlog* scharf, eventlog_stand vom Server) ;
//   ⑤ die Partitionen von event_log (Zeilen geschätzt, Größe).
// · SCHREIB-WACHE : jede Abfrage geht durch `nurLesend` (eine Anweisung, SELECT/WITH,
//   kein Schreibwort) und läuft in `begin transaction read only; … ; rollback;` mit
//   `read_only: true` (Management-API) : die Datenbank verweigert jede Schreibung.
// · Ausgabe : Familien, Domänen, Monate, Zähler, Bytes. KEIN Wert, keine id, kein Name,
//   kein Datum aus einem Schlüsselnamen (Tranchen nur als Familie `…_tag_*`).
// · Erlaubnisliste : Staging und Prod (nur lesend). Jede andere Ref : EXIT 2.
// · Das Token (SUPABASE_ACCESS_TOKEN) kommt aus der Umgebung und wird nie ausgegeben.
// =============================================================================
import process from "node:process";
import { pathToFileURL } from "node:url";

export const PRODUKTION = "uvtruhrykxkvjutbzkup";
export const STAGING = "sbiwnyrmfroabvnbjslj";
export const ERLAUBTE_REFS = Object.freeze([STAGING, PRODUKTION]);
export const refErlaubt = (ref) => ERLAUBTE_REFS.includes(ref);

/** Schreib-Wache : eine Anweisung, SELECT oder WITH, kein Schreibwort (außerhalb von '…'). */
export function nurLesend(sql) {
  const s = String(sql).replace(/--[^\n]*/g, " ").trim().replace(/;\s*$/, "");
  if (s.includes(";")) throw new Error("nurLesend : eine Anweisung");
  if (!/^(select|with)\b/i.test(s)) throw new Error("nurLesend : nur SELECT oder WITH");
  if (/\b(insert|update|delete|merge|truncate|create|alter|drop|grant|revoke|vacuum|analyze|refresh|copy|call|do|set|lock|perform|execute|nextval|setval|pg_advisory_lock|verlauf_uebernahme_aus_kv|verlauf_anhaengen)\b/i
    .test(s.replace(/'[^']*'/g, "''")))
    throw new Error("nurLesend : Schreibwort abgewiesen");
  return s;
}

const FAMILIE = `case when key ~ '^state:eventlog(_archiv)?_tag_' then substring(key from '^(state:eventlog(_archiv)?_tag_)') || '*'
                      else key end`;
// eine Tranche als Liste lesen, ohne an fremder Form zu scheitern
const LISTE = `case when value is not null and value ~ '^\\s*\\[' then value::jsonb end`;

export const ABFRAGEN = {
  kv: `select ${FAMILIE} as familie, count(*)::int schluessel,
      coalesce(sum(octet_length(value)), 0)::bigint bytes, coalesce(max(octet_length(value)), 0)::int max_bytes,
      coalesce(sum(jsonb_array_length(${LISTE})), 0)::bigint eintraege,
      max(version)::bigint max_version, sum(version)::bigint summe_versionen,
      to_char(max(updated_at), 'YYYY-MM-DD') zuletzt
    from public.app_state where key like 'state:eventlog%' group by 1 order by 3 desc`,
  tabelle: `select domaene, to_char(date_trunc('month', am), 'YYYY-MM') monat, count(*)::int zeilen,
      coalesce(sum(pg_column_size(payload)), 0)::bigint payload_bytes,
      count(*) filter (where payload ? 'uebernommen_aus')::int uebernommen
    from public.event_log where quelle_key = 'verlauf' group by 1, 2 order by 2 desc, 3 desc`,
  uebernahme: `with t as (
      select a.key, ${LISTE.replace(/value/g, "a.value")} as l from public.app_state a
       where a.key = 'state:eventlog' or a.key = 'state:eventlog_archiv'
          or a.key like 'state:eventlog\\_tag\\_%' or a.key like 'state:eventlog\\_archiv\\_tag\\_%'),
    e as (select x ->> 'id' as id from t, jsonb_array_elements(t.l) x where t.l is not null)
    select (select count(*) from t where l is null)::int unlesbare_tranchen,
           (select count(*) from t)::int tranchen,
           count(*)::bigint gelesen,
           count(*) filter (where id is null or id !~ '^[A-Za-z0-9_-]{1,64}$')::bigint ohne_id,
           count(*) filter (where id ~ '^[A-Za-z0-9_-]{1,64}$'
             and exists (select 1 from public.event_idempotenz i where i.idempotenz_key = 'verlauf:' || e.id))::bigint bereits,
           count(*) filter (where id ~ '^[A-Za-z0-9_-]{1,64}$'
             and not exists (select 1 from public.event_idempotenz i where i.idempotenz_key = 'verlauf:' || e.id))::bigint neu
      from e`,
  schalter: `select coalesce((select value ->> 'verlauf' from public.app_config where key = 'read_from'), 'kv') read_from_verlauf,
      (select scharf from public.app_state_lesematrix where grundschluessel = 'state:eventlog*') lesezeile_scharf,
      (select (value::jsonb ->> 'server') = 'true' from public.app_state where key = 'state:eventlog_stand') stand_vom_server`,
  partitionen: `select c.relname partition, c.reltuples::bigint zeilen_geschaetzt, pg_total_relation_size(c.oid)::bigint bytes
      from pg_inherits i join pg_class c on c.oid = i.inhrelid
     where i.inhparent = 'public.event_log'::regclass order by 1`,
};

async function lesen(ref, sql) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: `begin transaction read only; ${nurLesend(sql)}; rollback;`, read_only: true }),
    signal: AbortSignal.timeout(300_000),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`${r.status} ${t.slice(0, 300)}`);
  return JSON.parse(t);
}

/** Alle Abfragen über `lesenFn(sql)` (Management-API oder PGlite im Banc) ; jede geht durch die Wache. */
export async function messen(lesenFn) {
  const aus = {};
  for (const [name, sql] of Object.entries(ABFRAGEN)) {
    try { aus[name] = await lesenFn(nurLesend(sql)); } catch (e) { aus[name] = { fehler: String((e && e.message) || e).slice(0, 300) }; }
  }
  return aus;
}

export function tabelle(aus) {
  const z = [];
  const kb = (b) => (Number(b) >= 1048576 ? (Number(b) / 1048576).toFixed(2) + " MB" : (Number(b) / 1024).toFixed(1) + " KB");
  const block = (titel, zeilen, kopf, fn) => {
    z.push(`## ${titel}`);
    if (!Array.isArray(zeilen)) { z.push("FEHLER " + ((zeilen && zeilen.fehler) || "?")); return; }
    z.push(kopf);
    for (const r of zeilen) z.push(fn(r).join(" | "));
  };
  block("KV state:eventlog*", aus.kv, "familie | schluessel | bytes | max | eintraege | max_version | Σ versionen | zuletzt",
    (r) => [r.familie, r.schluessel, kb(r.bytes), kb(r.max_bytes), r.eintraege, r.max_version, r.summe_versionen, r.zuletzt]);
  block("event_log (verlauf) je Domäne/Monat", aus.tabelle, "domaene | monat | zeilen | payload | uebernommen",
    (r) => [r.domaene, r.monat, r.zeilen, kb(r.payload_bytes), r.uebernommen]);
  block("Übernahme (Stand, wie verlauf_uebernahme_aus_kv(false))", aus.uebernahme,
    "tranchen | unlesbar | gelesen | ohne_id | bereits | neu",
    (r) => [r.tranchen, r.unlesbare_tranchen, r.gelesen, r.ohne_id, r.bereits, r.neu]);
  block("Schalter", aus.schalter, "read_from.verlauf | lesezeile scharf | stand vom server",
    (r) => [r.read_from_verlauf, r.lesezeile_scharf, r.stand_vom_server]);
  block("Partitionen event_log", aus.partitionen, "partition | zeilen (geschätzt) | bytes",
    (r) => [r.partition, r.zeilen_geschaetzt, kb(r.bytes)]);
  return z.join("\n");
}

async function main() {
  const argv = process.argv.slice(2);
  const i = argv.indexOf("--ref");
  const ref = i >= 0 ? argv[i + 1] : null;
  if (!refErlaubt(ref)) { console.error("verlauf-messung : --ref <staging|prod> (Erlaubnisliste, nur lesend)"); process.exit(2); }
  if (!process.env.SUPABASE_ACCESS_TOKEN) { console.error("SUPABASE_ACCESS_TOKEN fehlt"); process.exit(2); }
  const aus = { ref, am: new Date().toISOString(), ...(await messen((sql) => lesen(ref, sql))) };
  console.log(argv.includes("--json") ? JSON.stringify(aus, null, 2) : tabelle(aus));
  if (Object.values(aus).some((x) => x && x.fehler)) process.exit(1);
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  main().catch((e) => { console.error(String((e && e.message) || e)); process.exit(1); });
}
