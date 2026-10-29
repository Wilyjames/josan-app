// =============================================================================
// scripts/kollision/messung.mjs — KOLLISIONEN JE SCHLUESSEL UND DOMAENE
// (29.10.2026, K3-STORAGE, #36 6491071848 / 6491124274 / 6491162806 Punkt 3).
// NUR LESEN. Fuer die Reihenfolge des Tabellen-Umzugs.
// =============================================================================
//   node scripts/kollision/messung.mjs --ref <staging|prod-ref> [--tage 7] [--vorher alt.json]
//   → JSON auf stdout. SUPABASE_ACCESS_TOKEN (API de gestion) ; er wird nie ausgegeben.
//
// SCHREIBSCHUTZ, dreifach :
//   · jede Abfrage geht durch `nurLesend` (eine Anweisung, SELECT/WITH, kein
//     Schreibwort ausserhalb von Texten) — sonst wird sie gar nicht gesendet ;
//   · sie laeuft in `begin transaction read only; … ; rollback;` ;
//   · mit `read_only: true` (Lese-Benutzer der API de gestion).
// ERLAUBNISLISTE : Staging und Prod, sonst Exit 2.
// AUSGABE : Schluesselnamen (Praefix-Familien gefaltet, z. B. plan:praesenz:<Woche>),
// Zaehler, Groessen, Versionen. KEINE Werte, keine E-Mails, keine Namen, keine uids
// (Schreiber nur als Anzahl).
//
// WAS GEMESSEN WIRD
//   spuren        : wo eine Kollision eine Spur am Server hinterlaesst (event_log
//                   system.ausstand_*, schreib_quittungen + Schalter, kv_spiegel_fehler).
//   ereignisse    : event_log ref_text × grund × aktion × Tag (gefaltet).
//   beiseite      : `ausstand_automatisch_beiseitegelegt` je Schluessel und Grund ;
//                   aufgeloest (spaeter wiederhergestellt / zusammengefuehrt), verworfen
//                   (bewusst, mit Grund), offen = ECHTE KANDIDATEN fuer verlorene Eingaben.
//                   Gleiches Geraet = gleicher Schluessel und gleicher akteur.
//   abbruch       : wohin ein `ausstand_nachsenden_abgebrochen` fuehrt (naechste Spur
//                   desselben Schluessels und akteurs) ; ohne Spur = normal nachgesendet
//                   oder noch in der Warteschlange.
//   kv            : app_state je gefaltetem Schluessel : Groesse, Version (kumuliert),
//                   letzte Schreibung ; mit --vorher : Schreibrate (Δversion / Stunde).
//   tabellen      : Tabellen mit eigenem Weg : Zeilen, Groesse, geaenderte Zeilen im Fenster.
//   zaehler       : kv_kollision_zaehler (Kollisions-Spur, 29.10) : Kollisionen im laufenden
//                   Schreiben je gefaltetem Schluessel und Tag ; Schalter app_config.kollision_spur.
//   rangliste     : je Domaene Kollisionen (7 Tage), Schreiber, Groesse, Rate → Risiko.
// =============================================================================
import process from "node:process";
import fs from "node:fs";
import { pathToFileURL } from "node:url";

export const PRODUKTION = "uvtruhrykxkvjutbzkup";
export const STAGING = "sbiwnyrmfroabvnbjslj";
export const ERLAUBTE_REFS = Object.freeze([STAGING, PRODUKTION]);

/** Garde-fou : une seule instruction, SELECT ou WITH, aucun mot d'écriture hors des textes. */
export function nurLesend(sql) {
  const s = String(sql).replace(/--[^\n]*/g, " ").trim().replace(/;\s*$/, "");
  const ohneTexte = s.replace(/'(?:[^']|'')*'/g, "''");
  if (ohneTexte.includes(";")) throw new Error("nurLesend : une seule instruction");
  if (!/^(select|with)\b/i.test(s)) throw new Error("nurLesend : SELECT ou WITH seulement");
  if (/\b(insert|update|delete|merge|truncate|create|alter|drop|grant|revoke|vacuum|analyze|refresh|copy|call|do|lock|set|reset|notify|listen|comment|security|execute|prepare)\b/i.test(ohneTexte))
    throw new Error("nurLesend : mot d'écriture refusé");
  if (/\b(pg_sleep|pg_terminate_backend|pg_cancel_backend|set_config|lo_import|lo_export|dblink|nextval|setval)\b/i.test(ohneTexte))
    throw new Error("nurLesend : fonction refusée");
  return s;
}

/** Les familles de clés à préfixe (un id, une semaine, un mois derrière) : une seule ligne chacune. */
export const PRAEFIXE = Object.freeze([
  ["plan:praesenz:", "plan:praesenz:<Woche>"], ["chat:konv:", "chat:konv:<id>"], ["file:", "file:<id>"], ["foto:", "foto:<id>"],
  ["geo:", "geo:<id>"], ["geoadr:", "geoadr:<id>"], ["route:", "route:<id>"], ["state:eventlog_", "state:eventlog_<…>"],
]);
const falten = (spalte) => {
  const ohneDemo = `regexp_replace(${spalte}, '^demo:', '')`;
  const faelle = PRAEFIXE.filter(([p]) => p !== "state:eventlog_")
    .map(([p, n]) => `when ${ohneDemo} like '${p}%' then '${n}'`).join(" ");
  // state:eventlog_stand / _archiv_stand bleiben eigene Schluessel ; nur die Tages-/Archivtranchen falten.
  const tranche = `when ${ohneDemo} ~ '^state:eventlog_(live|archiv)_' then 'state:eventlog_<Tranche>'`;
  return `(case when ${spalte} like 'demo:%' then 'demo:' else '' end) || case ${faelle} ${tranche} else ${ohneDemo} end`;
};
export const FALTEN_SQL = falten("x");

/** Die Domaene der Tabellen-Umzuege (Schluessel → Domaene) ; was fehlt, ist seine eigene Domaene. */
export const DOMAENEN = Object.freeze({
  "state:dokumente": "dokumente", "state:dossiers": "dossiers", "state:lohnsaetze": "lohnsaetze",
  "plan:praesenz:<Woche>": "praesenz", "state:eventlog": "verlauf", "state:eventlog_<Tranche>": "verlauf",
  "state:eventlog_stand": "verlauf (Zaehler)", "state:eventlog_archiv_stand": "verlauf (Zaehler)",
  "state:notifv2": "notifications", "app:stammdaten": "stammdaten",
});

/** Tabellen mit eigenem Weg : Zeitspalte der Aenderung. */
export const EIGENE_TABELLEN = Object.freeze([
  ["ausgangsdokumente", "updated_at"], ["dossiers", "updated_at"], ["plan_praesenz", "updated_at"],
  ["lohn_stundensaetze", "geaendert_am"], ["lohn_funktionszusaetze", "geaendert_am"],
  ["mitarbeiter", "updated_at"], ["event_log", "am"],
]);

const tage = (n) => { const t = Number(n); if (!Number.isInteger(t) || t < 1 || t > 90) throw new Error("--tage : 1..90"); return t; };
const AUSSTAND = "l.domaene = 'system' and l.aktion like 'ausstand%'";

export function abfragen(n = 7) {
  const T = tage(n);
  const fenster = `l.am > now() - interval '${T} days'`;
  const ref = falten("l.ref_text");
  return {
    spuren: `select
        (select count(*) from public.event_log l where ${AUSSTAND} and ${fenster})::int ausstand_ereignisse,
        (select count(*) from public.event_log l where ${AUSSTAND} and ${fenster} and l.grund = 'kollision')::int ausstand_kollision,
        (select count(*) from public.event_log l where ${AUSSTAND} and ${fenster} and l.ref_text is null)::int ausstand_ohne_ref,
        to_regclass('public.schreib_quittungen') is not null quittungen_tabelle,
        (select value::text from public.app_config where key = 'schreib_quittung') quittungen_schalter,
        (select (xpath('/row/n/text()', query_to_xml('select count(*) n from public.schreib_quittungen', false, true, '')))[1]::text::int
           where to_regclass('public.schreib_quittungen') is not null) quittungen_zeilen,
        (select (xpath('/row/n/text()', query_to_xml(format('select count(*) n from public.kv_spiegel_fehler where am > now() - interval %L', '${T} days'), false, true, '')))[1]::text::int
           where to_regclass('public.kv_spiegel_fehler') is not null) spiegel_fehler,
        (select value ->> 'verlauf' from public.app_config where key = 'read_from') verlauf_modus,
        to_regclass('public.kv_kollision_zaehler') is not null zaehler_tabelle,
        (select value #>> '{}' from public.app_config where key = 'kollision_spur') zaehler_schalter`,
    ereignisse: `select ${ref} schluessel, coalesce(l.grund, '-') grund, l.aktion, (l.am at time zone 'Europe/Berlin')::date tag, count(*)::int n
      from public.event_log l where ${AUSSTAND} and ${fenster}
      group by 1, 2, 3, 4 order by 4, 5 desc`,
    beiseite: `with b as (
        select l.id, l.am, l.ref_text, l.akteur, coalesce(l.grund, '-') grund,
          (select l2.aktion from public.event_log l2
            where l2.domaene = 'system' and l2.ref_text = l.ref_text and l2.akteur is not distinct from l.akteur and l2.am > l.am
              and l2.aktion in ('ausstand_wiederhergestellt', 'ausstand_automatisch_zusammengefuehrt', 'ausstand_verworfen',
                                'ausstand_automatisch_beiseitegelegt')
            order by l2.am limit 1) danach
          from public.event_log l
         where l.domaene = 'system' and l.aktion = 'ausstand_automatisch_beiseitegelegt' and ${fenster})
      select ${falten("b.ref_text")} schluessel, b.grund, count(*)::int beiseitegelegt,
        count(*) filter (where b.danach in ('ausstand_wiederhergestellt', 'ausstand_automatisch_zusammengefuehrt'))::int aufgeloest,
        count(*) filter (where b.danach = 'ausstand_verworfen')::int verworfen,
        count(*) filter (where b.danach = 'ausstand_automatisch_beiseitegelegt')::int erneut_beiseite,
        count(*) filter (where b.danach is null)::int echte_kandidaten,
        count(distinct b.akteur)::int geraete_konten, min(b.am) erstes, max(b.am) letztes
        from b group by 1, 2 order by echte_kandidaten desc, beiseitegelegt desc`,
    abbruch: `with a as (
        select l.ref_text, coalesce(l.grund, '-') grund,
          (select l2.aktion from public.event_log l2
            where l2.domaene = 'system' and l2.ref_text = l.ref_text and l2.akteur is not distinct from l.akteur and l2.am > l.am
              and l2.aktion like 'ausstand%' and l2.aktion <> 'ausstand_nachsenden_abgebrochen'
            order by l2.am limit 1) danach
          from public.event_log l
         where l.domaene = 'system' and l.aktion = 'ausstand_nachsenden_abgebrochen' and ${fenster})
      select ${falten("a.ref_text")} schluessel, a.grund, coalesce(a.danach, '(ohne Spur)') danach, count(*)::int n
        from a group by 1, 2, 3 order by 4 desc`,
    kv: `select ${falten("a.key")} schluessel, count(*)::int schluessel_n, sum(octet_length(a.value))::bigint bytes,
        max(octet_length(a.value))::int max_bytes, sum(a.version)::bigint version_summe, max(a.version)::bigint version_max,
        max(a.updated_at) zuletzt, count(*) filter (where a.updated_at > now() - interval '${T} days')::int geschrieben_im_fenster
      from public.app_state a group by 1 order by bytes desc nulls last`,
    tabellen: `select t.tabelle, t.spalte,
        (xpath('/row/n/text()', query_to_xml(format('select count(*) n from public.%I', t.tabelle), false, true, '')))[1]::text::bigint zeilen,
        (xpath('/row/n/text()', query_to_xml(format('select count(*) n from public.%I where %I > now() - interval %L', t.tabelle, t.spalte, '${T} days'), false, true, '')))[1]::text::bigint geaendert,
        pg_total_relation_size(format('public.%I', t.tabelle)::regclass) bytes
      from (values ${EIGENE_TABELLEN.map(([t, s]) => `('${t}', '${s}')`).join(", ")}) t(tabelle, spalte)
      join information_schema.columns c on c.table_schema = 'public' and c.table_name = t.tabelle and c.column_name = t.spalte
      order by geaendert desc`,
    // Kollisions-Spur (29.10, Migration 20261031090000) : der Zaehler der Kollisionen im laufenden Schreiben,
    // schon im Server gefaltet. Vor der Migration : Fehler dieser einen Abfrage (spuren.zaehler_tabelle = false).
    zaehler: `select z.schluessel_gefaltet schluessel, z.tag, z.n::int n from public.kv_kollision_zaehler z
      where z.tag > (now() at time zone 'Europe/Berlin')::date - ${T} order by z.tag, z.n desc, z.schluessel_gefaltet`,
    schreiber: `select ${ref} schluessel, count(distinct l.akteur)::int schreiber, count(*)::int ereignisse
      from public.event_log l where ${AUSSTAND} and ${fenster} and l.ref_text is not null group by 1 order by 2 desc`,
  };
}
export const ABFRAGEN = abfragen(7);

/** Die Domaene eines gefalteten Schluessels. */
export const domaeneVon = (s) => { const t = String(s || ""), demo = t.startsWith("demo:"), k = t.replace(/^demo:/, ""); return (demo ? "demo:" : "") + (DOMAENEN[k] || k); };   // die Demo-Welt bleibt getrennt

/** Rangliste : Kollisionen (event_log, grund kollision) × Schreiber × Groesse (MB) × Rate ; ohne Rate zaehlt 1. */
export function rangliste({ ereignisse = [], schreiber = [], kv = [] }, raten = {}) {
  const d = new Map();
  const zeile = (k) => { if (!d.has(k)) d.set(k, { domaene: k, kollisionen: 0, abgebrochen: 0, zusammengefuehrt: 0, schreiber: 0, bytes: 0, version_max: 0, rate_h: null }); return d.get(k); };
  for (const e of ereignisse) {
    if (e.grund !== "kollision") continue;
    const z = zeile(domaeneVon(e.schluessel));
    z.kollisionen += Number(e.n) || 0;
    if (e.aktion === "ausstand_nachsenden_abgebrochen") z.abgebrochen += Number(e.n) || 0;
    if (e.aktion === "ausstand_automatisch_zusammengefuehrt") z.zusammengefuehrt += Number(e.n) || 0;
  }
  for (const s of schreiber) { const z = d.get(domaeneVon(s.schluessel)); if (z) z.schreiber = Math.max(z.schreiber, Number(s.schreiber) || 0); }
  for (const k of kv) {
    const z = d.get(domaeneVon(k.schluessel));
    if (!z) continue;
    z.bytes += Number(k.bytes) || 0; z.version_max = Math.max(z.version_max, Number(k.version_max) || 0);
    if (raten[k.schluessel] != null) z.rate_h = (z.rate_h || 0) + raten[k.schluessel];
  }
  return [...d.values()].map((z) => ({ ...z, mb: Math.round(z.bytes / 1e4) / 100,
    risiko: Math.round(z.kollisionen * Math.max(1, z.schreiber) * Math.max(0.01, z.bytes / 1e6) * (z.rate_h == null ? 1 : Math.max(1, z.rate_h)) * 100) / 100 }))
    .sort((a, b) => b.risiko - a.risiko || b.kollisionen - a.kollisionen);
}

/** Schreibrate je Schluessel aus zwei Laeufen (Δ version_summe / Stunde). */
export function raten(vorher, jetzt) {
  if (!vorher || !Array.isArray(vorher.kv) || !vorher.am) return {};
  const h = (Date.parse(jetzt.am) - Date.parse(vorher.am)) / 3.6e6;
  if (!(h > 0)) return {};
  const alt = new Map(vorher.kv.map((z) => [z.schluessel, Number(z.version_summe) || 0]));
  const aus = {};
  for (const z of jetzt.kv || []) if (alt.has(z.schluessel)) aus[z.schluessel] = Math.round(((Number(z.version_summe) || 0) - alt.get(z.schluessel)) / h * 10) / 10;
  return aus;
}

/** Une lecture par l'API de gestion, toujours read only. `fetchFn` pour le banc. */
export async function lesen(ref, sql, { token = process.env.SUPABASE_ACCESS_TOKEN, fetchFn = fetch } = {}) {
  if (!ERLAUBTE_REFS.includes(ref)) throw new Error("ref nicht erlaubt");
  const s = nurLesend(sql);
  const r = await fetchFn(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: `begin transaction read only; ${s}; rollback;`, read_only: true }),
    signal: AbortSignal.timeout(300_000),
  });
  const t = await r.text();
  if (!r.ok) throw new Error(`${r.status} ${t.slice(0, 300).replace(/Bearer\s+\S+/g, "Bearer …")}`);
  return JSON.parse(t);
}

export async function messen(ref, { tage: n = 7, vorher = null, lesenFn = lesen } = {}) {
  const aus = { ref: ref === PRODUKTION ? "prod" : "staging", am: new Date().toISOString(), tage: tage(n) };
  for (const [name, sql] of Object.entries(abfragen(n))) {
    try { aus[name] = await lesenFn(ref, sql); } catch (e) { aus[name] = { fehler: String(e.message || e).slice(0, 300) }; }
  }
  const ok = (x) => (Array.isArray(x) ? x : []);
  const r = raten(vorher, aus);
  aus.raten_h = r;
  aus.rangliste = rangliste({ ereignisse: ok(aus.ereignisse), schreiber: ok(aus.schreiber), kv: ok(aus.kv) }, r);
  return aus;
}

async function main() {
  const argv = process.argv.slice(2);
  const opt = (k, d = null) => { const i = argv.indexOf(k); return i >= 0 && argv[i + 1] ? argv[i + 1] : d; };
  const ref = opt("--ref");
  if (!ERLAUBTE_REFS.includes(ref)) { console.error("--ref <staging|prod> obligatoire (Erlaubnisliste)"); process.exit(2); }
  if (!process.env.SUPABASE_ACCESS_TOKEN) { console.error("SUPABASE_ACCESS_TOKEN fehlt"); process.exit(2); }
  const v = opt("--vorher");
  const vorher = v ? JSON.parse(fs.readFileSync(v, "utf8")) : null;
  console.log(JSON.stringify(await messen(ref, { tage: Number(opt("--tage", "7")), vorher }), null, 1));
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  main().catch((e) => { console.error("kollision/messung :", String((e && e.message) || e).slice(0, 300)); process.exit(1); });
}
