// =============================================================================
// scripts/schalter/verlauf-pruefen.mjs — K4-SCHALTER-VERLAUF (29.10.2026, #43 6498682407) :
// PARITÄT KV-Verlauf ↔ event_log, NUR LESEND, vor und nach jedem Schritt aus
// docs/schalter/verlauf.md (Übernahme, read_from.verlauf kv → dual → tables).
// =============================================================================
//   node scripts/schalter/verlauf-pruefen.mjs --ref <staging>
//   node scripts/schalter/verlauf-pruefen.mjs --ref <prod> --nur-lesen-prod
//
// · Misst : Einträge mit gültiger id in state:eventlog* (alle Familien, wie
//   verlauf_uebernahme_aus_kv), davon doppelt im KV ; Zeilen in event_log
//   (quelle_key = 'verlauf'), davon doppelt ; LÜCKE = KV-id ohne Zeile in
//   event_log ; nur in der Tabelle (live geschrieben) ; letzter Zeitstempel je
//   Seite ; den Schalter read_from.verlauf und ob die Zeile read_from existiert ;
//   LUECKE_GESPERRT = Lücke, deren id event_idempotenz schon kennt (die
//   Übernahme überspringt sie, ein zweiter Lauf hilft nicht).
// · Übernahme vorhergesagt (K4-VERLAUF-TROCKEN, #43 6501959058) : KV-Einträge,
//   deren id event_idempotenz noch nicht kennt — uebernahme_trocken_neu je
//   VORKOMMEN (= „neu“ von verlauf_uebernahme_aus_kv(false)), uebernahme_neu je
//   id (= „neu“ von (true)), uebernahme_doppelt = Differenz (gehen beim Anwenden
//   nach dem ersten Insert in „bereits“). Kein Einfluss auf das Urteil.
// · Urteil : GLEICH (Exit 0) wenn Lücke = 0 und Tabelle ohne Doppel ;
//   sonst DOPPELT / LUECKE_GESPERRT / LUECKE (Exit 4). Lesefehler : Exit 3, KEIN Urteil.
// · Zugang : fremde/fehlende Ref → Exit 2 ; Prod ohne --nur-lesen-prod → Exit 2 ;
//   ohne SUPABASE_ACCESS_TOKEN → Exit 1 — alles VOR jedem Netzaufruf.
// · Schreib-Wache : nurLesend aus scripts/domaenen/verlauf-messung.mjs ; jede
//   Abfrage in `begin transaction read only; … ; rollback;` mit read_only: true.
// · Ausgabe : nur Zähler, Schalter und zwei Zeitstempel. Kein Wert, keine id.
// =============================================================================
import process from "node:process";
import { pathToFileURL } from "node:url";
import { nurLesend, STAGING, PRODUKTION } from "../domaenen/verlauf-messung.mjs";

export { STAGING, PRODUKTION, nurLesend };

const ID_OK = `'^[A-Za-z0-9_-]{1,64}$'`;

export const PARITAET = `with t as (
    select a.key, case when a.value is not null and a.value ~ '^\\s*\\[' then a.value::jsonb end as l from public.app_state a
     where a.key = 'state:eventlog' or a.key = 'state:eventlog_archiv'
        or a.key like 'state:eventlog\\_tag\\_%' or a.key like 'state:eventlog\\_archiv\\_tag\\_%'),
  k as (select x ->> 'id' as id, x ->> 'ts' as ts from t, jsonb_array_elements(t.l) x
         where t.l is not null and (x ->> 'id') ~ ${ID_OK}),
  e as (select substring(idempotenz_key from 9) as id, am from public.event_log
         where quelle_key = 'verlauf' and idempotenz_key like 'verlauf:%'),
  o as (select k.id from k where not exists (select 1 from public.event_idempotenz i where i.idempotenz_key = 'verlauf:' || k.id))
  select (select count(*) from k)::bigint kv_eintraege,
         (select count(distinct id) from k)::bigint kv_ids,
         (select count(*) - count(distinct id) from k)::bigint kv_doppelt,
         (select count(*) from public.event_log where quelle_key = 'verlauf')::bigint tab_zeilen,
         (select count(*) - count(distinct id) from e)::bigint tab_doppelt,
         (select count(distinct k.id) from k where not exists (select 1 from e where e.id = k.id))::bigint luecke,
         (select count(distinct k.id) from k where not exists (select 1 from e where e.id = k.id)
            and exists (select 1 from public.event_idempotenz i where i.idempotenz_key = 'verlauf:' || k.id))::bigint luecke_gesperrt,
         (select count(distinct e.id) from e where not exists (select 1 from k where k.id = e.id))::bigint nur_tabelle,
         (select count(*) from o)::bigint uebernahme_trocken_neu,
         (select count(distinct id) from o)::bigint uebernahme_neu,
         (select count(*) - count(distinct id) from o)::bigint uebernahme_doppelt,
         (select max(ts) from k) kv_letzter_ts,
         (select to_char(max(am) at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') from e) tab_letzter_am,
         coalesce((select value ->> 'verlauf' from public.app_config where key = 'read_from'), 'kv') read_from_verlauf,
         exists (select 1 from public.app_config where key = 'read_from') read_from_zeile`;

/** Urteil aus einer Zeile der Paritätsabfrage. */
export function urteil(r) {
  const n = (x) => Number(x || 0);
  if (n(r.tab_doppelt) > 0) return { urteil: "DOPPELT", exit: 4 };
  // id in event_idempotenz, Zeile fehlt : die Übernahme überspringt sie — nicht nachholen, anhalten
  if (n(r.luecke_gesperrt) > 0) return { urteil: "LUECKE_GESPERRT", exit: 4 };
  if (n(r.luecke) > 0) return { urteil: "LUECKE", exit: 4 };
  return { urteil: "GLEICH", exit: 0 };
}

/** Zugang VOR jedem Netzaufruf. */
export function zugangPruefen(argv, env) {
  const i = argv.indexOf("--ref");
  const ref = i >= 0 ? argv[i + 1] : null;
  if (ref !== STAGING && ref !== PRODUKTION) return { exit: 2, grund: "verlauf-pruefen : --ref <staging|prod> (Erlaubnisliste, nur lesend)" };
  if (ref === PRODUKTION && !argv.includes("--nur-lesen-prod")) return { exit: 2, grund: "verlauf-pruefen : Prod nur mit --nur-lesen-prod" };
  if (!env.SUPABASE_ACCESS_TOKEN) return { exit: 1, grund: "SUPABASE_ACCESS_TOKEN fehlt" };
  return { exit: 0, ref };
}

/** Paritätsmessung über `lesenFn(sql)` (Management-API oder PGlite im Banc). */
export async function pruefen(lesenFn) {
  const zeile = (await lesenFn(nurLesend(PARITAET)))[0];
  return { ...zeile, ...urteil(zeile) };
}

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

async function main() {
  const argv = process.argv.slice(2);
  const z = zugangPruefen(argv, process.env);
  if (z.exit) { console.error(z.grund); process.exit(z.exit); }
  let aus;
  try { aus = await pruefen((sql) => lesen(z.ref, sql)); } catch (e) {
    console.error("Lesefehler, KEIN Urteil :", String((e && e.message) || e).slice(0, 200)); process.exit(3);
  }
  const { exit, ...rest } = aus;
  console.log(JSON.stringify({ ref: z.ref === PRODUKTION ? "prod" : "staging", am: new Date().toISOString(), ...rest }, null, 2));
  process.exit(exit);
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  main().catch((e) => { console.error("Fehler, KEIN Urteil :", String((e && e.message) || e).slice(0, 200)); process.exit(3); });
}
