// =============================================================================
// scripts/domaenen/bestand.mjs — K3-DOMAENEN (29.10.2026, #20 6491415913) :
// BESTAND DER app_state-SCHLÜSSEL, NUR LESEND. Name (Familie), Zahl, Größe,
// Version, letzte Schreibung, Spiegel, Lesequelle, Lese-Schalter.
// =============================================================================
//   node scripts/domaenen/bestand.mjs --ref <staging|prod>            (Tabelle)
//   node scripts/domaenen/bestand.mjs --ref <staging|prod> --json     (JSON)
//
// · Jede Abfrage läuft in `begin transaction read only; … ; rollback;` mit
//   `read_only: true` (Management-API): die Datenbank verweigert jede Schreibung.
// · Ausgabe: nur Schlüsselnamen bzw. Familien (`plan:praesenz:*`, `file:*` …),
//   Zähler, Bytes, Versionen, Tage. KEIN Wert, keine E-Mail, kein Name. Schlüssel,
//   deren Name eine Kennung trägt, erscheinen nur als Familie (`familieSql`).
// · Erlaubnisliste: Staging und Prod, nur lesend. Jede andere Ref: EXIT 2.
// · Das Token (SUPABASE_ACCESS_TOKEN) kommt aus der Umgebung und wird nie ausgegeben.
// =============================================================================
import process from "node:process";
import { pathToFileURL } from "node:url";

export const PRODUKTION = "uvtruhrykxkvjutbzkup";
export const STAGING = "sbiwnyrmfroabvnbjslj";
export const ERLAUBTE_REFS = Object.freeze([STAGING, PRODUKTION]);
export const refErlaubt = (ref) => ERLAUBTE_REFS.includes(ref);

/** Name → Familie. Ein fester Name (`state:dossiers`, `app:ui`, `state:unterkunft:elmarke`)
 *  bleibt; alles mit einer Kennung im Namen wird zur Familie `<präfix>*`. */
export const familieSql = `case
    when key ~ '^state:eventlog(_archiv)?_tag_' then substring(key from '^(state:eventlog(_archiv)?_tag_)') || '*'
    when key ~ '^state:eventlog_archiv_[0-9]' then 'state:eventlog_archiv_*'
    when key ~ '^(state|app):[A-Za-z][A-Za-z_-]*$' then key
    when key = 'state:unterkunft:elmarke' then key
    when key ~ '^(state|app):' then substring(key from '^((state|app):[A-Za-z_]*)') || '*'
    when key ~ '^(demo:)?(file|foto):d:' then substring(key from '^((demo:)?(file|foto):d:)') || '*'
    when key ~ '^(demo:)?(file|foto):' then substring(key from '^((demo:)?(file|foto):)') || '*'
    when key ~ '^(plan:[a-z]+|chat:konv|ln:sakra|backup:[a-z-]+):' then substring(key from '^((plan:[a-z]+|chat:konv|ln:sakra|backup:[a-z-]+):)') || '*'
    when key ~ '^[a-z][a-z0-9_-]*:' then substring(key from '^([a-z][a-z0-9_-]*:)') || '*'
    else '(sonstige)' end`;

export const ABFRAGEN = {
  schluessel: `select ${familieSql} as name, count(*)::int n,
      coalesce(sum(octet_length(value)), 0)::bigint bytes, coalesce(max(octet_length(value)), 0)::int max_bytes,
      max(version)::bigint max_version, sum(version)::bigint summe_versionen,
      count(*) filter (where value is null or value = 'null')::int leer,
      to_char(max(updated_at), 'YYYY-MM-DD') zuletzt
    from public.app_state group by 1 order by 3 desc`,
  spiegel: `select domaene, schluessel, praefix, public.kv_spiegel_an(domaene) an from public.kv_spiegel_quellen order by 1`,
  lese: `select q.domaene, q.schluessel, q.praefix, q.zeilen, q.tabelle,
      coalesce((select c.value ->> ('kvs:' || q.domaene) from public.app_config c where c.key = 'read_from'), 'kv') modus
    from public.kv_lese_quellen q order by 1`,
  read_from: `select coalesce((select value from public.app_config where key = 'read_from'), '{}'::jsonb) r`,
};

async function lesen(ref, sql) {
  const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: `begin transaction read only; ${sql}; rollback;`, read_only: true }),
    signal: AbortSignal.timeout(300_000),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`${r.status} ${t.slice(0, 300)}`);
  return JSON.parse(t);
}

/** Alle Abfragen über `lesenFn(sql)` (Management-API oder PGlite im Banc). */
export async function bestand(lesenFn) {
  const aus = {};
  for (const [name, sql] of Object.entries(ABFRAGEN)) {
    try { aus[name] = await lesenFn(sql); } catch (e) { aus[name] = { fehler: String((e && e.message) || e).slice(0, 300) }; }
  }
  return aus;
}

export function tabelle(aus) {
  const z = [];
  const kb = (b) => (b >= 1048576 ? (b / 1048576).toFixed(2) + " MB" : (b / 1024).toFixed(1) + " KB");
  if (Array.isArray(aus.schluessel)) {
    z.push("name | n | bytes | max | max_version | Σ versionen | leer | zuletzt");
    for (const r of aus.schluessel) z.push([r.name, r.n, kb(Number(r.bytes)), kb(Number(r.max_bytes)), r.max_version, r.summe_versionen, r.leer, r.zuletzt].join(" | "));
  }
  return z.join("\n");
}

async function main() {
  const argv = process.argv.slice(2);
  const i = argv.indexOf("--ref");
  const ref = i >= 0 ? argv[i + 1] : null;
  if (!refErlaubt(ref)) { console.error("bestand : --ref <staging|prod> (Erlaubnisliste, nur lesend)"); process.exit(2); }
  if (!process.env.SUPABASE_ACCESS_TOKEN) { console.error("SUPABASE_ACCESS_TOKEN fehlt"); process.exit(2); }
  const aus = { ref, am: new Date().toISOString(), ...(await bestand((sql) => lesen(ref, sql))) };
  console.log(argv.includes("--json") ? JSON.stringify(aus, null, 2) : tabelle(aus));
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  main().catch((e) => { console.error(String((e && e.message) || e)); process.exit(1); });
}
