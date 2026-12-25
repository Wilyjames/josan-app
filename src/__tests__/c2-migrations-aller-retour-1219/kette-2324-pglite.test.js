// 24.12.2026 (Z2) — alle Migrationen vom 23. und 24.12. in der Kette : hin, zurück, hin. PGlite, ganzer Baum, keine echte Datenbank.
//  ① jede einzeln : Schema davor (S0) → Datei (S1) → Rückweg = S0 auf das Zeichen → Datei = S1 auf das Zeichen ;
//  ② die ganze Kette : alle hin, alle in umgekehrter Reihe zurück = der Stand vom 22.12., alle wieder hin = der Endstand.
//  Was ein Rückweg MIT ABSICHT stehen lässt, steht unten in GEWOLLT, mit Grund.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, migrationsListe, spielen, ohneSupabaseExtension } from "../bugs947/l15/_pglite-dekor.js";

const ROLLBACK = path.join(process.cwd(), "supabase", "rollback");
const ALLE = migrationsListe(), NEU = ALLE.filter((f) => /^2026122[34]/.test(f));
const inverseVon = (f) => f.replace(/\.sql$/, "_inverse.sql");
const lesen = (f) => ohneSupabaseExtension(fs.readFileSync(path.join(ROLLBACK, inverseVon(f)), "utf8"));
const versuch = async (fn) => { try { await fn(); return "ok"; } catch (e) { return String(e.message || e).split("\n")[0]; } };

// ein Recht, genommen und wieder gegeben, steht in der Liste an anderer Stelle : die Reihe zählt nicht, nur wer was darf
const SNAP = {
  spalten: `select table_schema||'.'||table_name||'.'||column_name k, data_type||'|'||is_nullable||'|'||coalesce(column_default,'')||'|'||row_number() over (partition by table_schema, table_name order by ordinal_position) v
              from information_schema.columns where table_schema not in ('pg_catalog','information_schema') and table_schema not like 'pg_%'`,
  funktionen: `select n.nspname||'.'||p.proname||'('||pg_get_function_identity_arguments(p.oid)||')' k,
                      pg_get_functiondef(p.oid)||'|acl='||coalesce((select string_agg(x::text,',' order by x::text) from unnest(p.proacl) x),'') v
                 from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                where p.prokind in ('f','p') and n.nspname not in ('pg_catalog','information_schema') and n.nspname not like 'pg_%'`,
  policies: `select schemaname||'.'||tablename||'.'||policyname k,
                    permissive||'|'||array_to_string(roles,',')||'|'||cmd||'|'||coalesce(qual,'')||'|'||coalesce(with_check,'') v from pg_policies`,
  relationen: `select n.nspname||'.'||c.relname k, c.relkind::text||'|rls='||c.relrowsecurity||'/'||c.relforcerowsecurity||'|acl='||coalesce((select string_agg(x::text,',' order by x::text) from unnest(c.relacl) x),'') v
                 from pg_class c join pg_namespace n on n.oid = c.relnamespace
                where c.relkind in ('r','v','m','S','p','f') and n.nspname not in ('pg_catalog','information_schema') and n.nspname not like 'pg_%'`,
  spaltenrechte: `select n.nspname||'.'||c.relname||'.'||a.attname k, a.attacl::text v from pg_attribute a join pg_class c on c.oid = a.attrelid
                    join pg_namespace n on n.oid = c.relnamespace where a.attacl is not null and n.nspname not in ('pg_catalog','information_schema')`,
  schemata: `select nspname k, coalesce(nspacl::text,'') v from pg_namespace where nspname not like 'pg_%' and nspname <> 'information_schema'`,
  trigger: `select n.nspname||'.'||c.relname||'.'||t.tgname k, pg_get_triggerdef(t.oid)||'|'||t.tgenabled::text v from pg_trigger t
              join pg_class c on c.oid = t.tgrelid join pg_namespace n on n.oid = c.relnamespace where not t.tgisinternal`,
  indexe: `select schemaname||'.'||indexname k, indexdef v from pg_indexes where schemaname not in ('pg_catalog','information_schema')`,
  constraints: `select n.nspname||'.'||c.relname||'.'||k.conname k, pg_get_constraintdef(k.oid) v from pg_constraint k
                  join pg_class c on c.oid = k.conrelid join pg_namespace n on n.oid = c.relnamespace
                 where n.nspname not in ('pg_catalog','information_schema') and n.nspname not like 'pg_%'`,
  views: `select schemaname||'.'||viewname k, definition v from pg_views where schemaname not in ('pg_catalog','information_schema')`,
  typen: `select n.nspname||'.'||t.typname k, coalesce((select string_agg(e.enumlabel, ',' order by e.enumsortorder) from pg_enum e where e.enumtypid = t.oid), t.typtype::text) v
            from pg_type t join pg_namespace n on n.oid = t.typnamespace
           where t.typtype in ('e','d','c') and n.nspname not in ('pg_catalog','information_schema') and n.nspname not like 'pg_%'
             and not exists (select 1 from pg_class c where c.oid = t.typrelid and c.relkind <> 'c')`,
};
// les lignes qui portent des droits ou des clés : comparées aussi (une table absente = rien)
const ZEILEN = ["role_permissions", "rechte_katalog", "app_config"];

async function schnappschuss(db) {
  const s = {};
  for (const [teil, sql] of Object.entries(SNAP)) {
    const r = await db.query(sql);
    s[teil] = Object.fromEntries(r.rows.map((x) => [x.k, x.v]).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
  }
  s["zeilen:cron"] = (await db.query("select jobname||'|'||schedule||'|'||command j from cron.job")).rows.map((x) => x.j).sort();
  for (const t of ZEILEN) {
    const da = (await db.query("select to_regclass($1) is not null as da", [`public.${t}`])).rows[0].da;
    s[`zeilen:${t}`] = da ? (await db.query(`select row_to_json(x)::text j from public.${t} x`)).rows.map((x) => x.j).sort() : [];
  }
  return s;
}

/** Les écarts entre deux instantanés : « teil · clé : vorher → nachher ». */
export function unterschiede(a, b) {
  const out = [];
  for (const teil of Object.keys(a)) {
    if (Array.isArray(a[teil])) {
      const A = new Set(a[teil]), B = new Set(b[teil]);
      for (const x of A) if (!B.has(x)) out.push(`${teil} · weg : ${x.slice(0, 160)}`);
      for (const x of B) if (!A.has(x)) out.push(`${teil} · neu : ${x.slice(0, 160)}`);
      continue;
    }
    for (const k of new Set([...Object.keys(a[teil]), ...Object.keys(b[teil])])) {
      if (!(k in b[teil])) out.push(`${teil} · weg : ${k}`);
      else if (!(k in a[teil])) out.push(`${teil} · neu : ${k}`);
      else if (a[teil][k] !== b[teil][k]) out.push(`${teil} · geändert : ${k}`);
    }
  }
  return out;
}


/** Gewollte Reste : jeder Rückweg sagt es im eigenen Kopf. `tabellen` : Daten werden nie gelöscht, die Tabelle bleibt mit allem, was an ihr hängt ; `sonst` : der Anfang der Zeile, Wort für Wort. */
export const GEWOLLT = Object.freeze({
  20261223135000: { tabellen: ["waechter_gemerkt_1223"], sonst: ["funktionen · neu : public.waechter_ablauf_stempel_1223()"], grund: "die technische Tabelle und ihr Stempel bleiben, ohne Leser" },
  20261223140000: { tabellen: ["zwilling_auftrag_sicht"], sonst: [], grund: "keine Daten gelöscht" },
  20261223142000: { tabellen: ["zwilling_stau_tage"], sonst: [], grund: "keine Daten gelöscht" },
  20261223143000: { tabellen: ["zwilling_alte_dossiers_sicherung", "zwilling_auftrag_sicht"], sonst: [], grund: "die Sicherung und die Spalte frist_ab bleiben" },
  20261223144100: { tabellen: ["zuordnung_suche_1223"], sonst: [], grund: "keine Daten gelöscht" },
  20261223150400: { tabellen: ["standardwerte", "standardwerte_verlauf"], sonst: [], grund: "Werte und ihr Verlauf bleiben" },
  20261223150600: { tabellen: [], sonst: ["funktionen · neu : public.dokumente_ma_sitzung()"], grund: "gibt nichts her, niemand ruft sie" },
  20261223158200: { tabellen: ["zwilling_vertretung_lauf"], sonst: [], grund: "die Spur der Vertretungen bleibt" },
  20261223304000: { tabellen: ["josan_wachen"], sonst: [], grund: "die Bitten einer Person bleiben, drei Spalten und die weitere Regel mit ihnen" },
  20261223650000: { tabellen: ["sicherung_kv", "sicherung_kv_werte"], sonst: ["sicherung_einstellung_lesen", "sicherung_einstellungen_schreiben", "sicherung_kv_ausduennen", "sicherung_kv_schreiben", "wiederherstellung_kv"].map((n) => `funktionen · neu : public.${n}(`), grund: "die Sicherungen bleiben, ihre Funktionen zu" },
  20261224000200: { tabellen: [], sonst: ["constraints · geändert : public.zwilling_frist.zwilling_frist_portee_check"], grund: "« not valid » : Fristen eines Kunden bleiben, inaktiv" },
  20261224018400: { tabellen: ["geldwert_verlauf"], sonst: [], grund: "der Verlauf der Rechenwerte bleibt" },
  20261224003800: { tabellen: ["zwilling_schwelle_zahl"], sonst: ["zwilling_schwelle_setzen", "zwilling_schwelle_zahl", "zwilling_schwellen_admin_an", "zwilling_schwellen_lesen"].map((n) => `funktionen · neu : public.${n}(`), grund: "die Zahlen des Administrators bleiben, 10, 30 und 5 gelten wieder, die Türen sind zu" },
});
const gewollt = (g, z) => g.sonst.some((s) => z.replace(/^zurück · /, "").startsWith(s)) || (/^(zurück · )?(spalten|relationen|indexe|constraints) · (neu|geändert) : /.test(z) && g.tabellen.some((x) => new RegExp(`: public\\.${x}([._]|$)`).test(z)));
const offen = (f, zeilen) => zeilen.filter((z) => !(f ? [GEWOLLT[f.slice(0, 14)]].filter(Boolean) : Object.values(GEWOLLT)).some((g) => gewollt(g, z)));
/** pg_cron wie in Production : `cron.unschedule` (Name oder Nummer) nimmt den Lauf weg ; ohne sie blieben die Rückwege der Läufe ungeprüft. */
const CRON = `create or replace function cron.unschedule(job_name text) returns boolean language plpgsql as $c$ begin delete from cron.job where jobname = job_name; if not found then raise exception 'could not find valid entry for job %', job_name; end if; return true; end $c$;
  create or replace function cron.unschedule(job_id bigint) returns boolean language plpgsql as $c$ begin delete from cron.job where jobid = job_id; return found; end $c$;`;
const E = { einzeln: {}, kette: {} };
let db;
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } }); await db.exec(DECOR);
  const stand = [];
  for (const f of ALLE) {
    if (!NEU.includes(f)) { await spielen(db, f); continue; }
    if (!stand.length) await db.exec(CRON);
    const e = (E.einzeln[f] = {}), s0 = stand.length ? stand[stand.length - 1] : await schnappschuss(db);
    if (!stand.length) stand.push(s0);
    await spielen(db, f); const s1 = await schnappschuss(db);
    e.zurueck = await versuch(() => db.exec(lesen(f))); const sz = await schnappschuss(db); e.nachZurueck = unterschiede(s0, sz);
    e.text = Object.keys(s0.funktionen).filter((k) => k in sz.funktionen && sz.funktionen[k] !== s0.funktionen[k]).map((k) => [k, s0.funktionen[k], sz.funktionen[k]]);
    e.wieder = await versuch(() => spielen(db, f)); const s2 = await schnappschuss(db); e.nachWieder = unterschiede(s1, s2); stand.push(s2);
  }
  E.kette.zurueck = []; E.kette.schritte = {};
  for (let i = NEU.length - 1; i >= 0; i--) {
    const r = await versuch(() => db.exec(lesen(NEU[i]))); if (r !== "ok") { E.kette.zurueck.push(`${NEU[i]} : ${r}`); await versuch(() => db.exec("rollback")); }
    const u = unterschiede(stand[i], await schnappschuss(db)); if (u.length) E.kette.schritte[NEU[i]] = u;
  }
  E.kette.unten = unterschiede(stand[0], await schnappschuss(db));
  E.kette.hin = []; for (const f of NEU) { const r = await versuch(() => spielen(db, f)); if (r !== "ok") E.kette.hin.push(r); }
  E.kette.oben = unterschiede(stand[stand.length - 1], await schnappschuss(db));
  if (process.env.KETTE_BERICHT) fs.writeFileSync(process.env.KETTE_BERICHT, JSON.stringify(E, null, 1));
}, 3600000);
afterAll(async () => { if (db) await db.close(); });

describe(`Migrationen vom 23. und 24.12. (${NEU.length}) : hin, zurück, hin`, () => {
  it("jede hat ihren Rückweg", () => { expect(NEU.filter((f) => !fs.existsSync(path.join(ROLLBACK, inverseVon(f))))).toEqual([]); expect(NEU.length).toBeGreaterThan(100); });
  it("jede einzeln : zurück ist der Stand davor, wieder hin ist derselbe Stand", () => {
    const schlecht = {};
    for (const [f, e] of Object.entries(E.einzeln)) {
      const z = [...(e.zurueck === "ok" ? [] : [`Rückweg : ${e.zurueck}`]), ...e.nachZurueck.map((x) => `zurück · ${x}`), ...(e.wieder === "ok" ? [] : [`wieder : ${e.wieder}`]), ...e.nachWieder.map((x) => `wieder · ${x}`)], o = offen(f, z);
      if (o.length) schlecht[f] = o;
    }
    expect(schlecht).toEqual({});
  });
  it("die ganze Kette : zurück bis zum 22.12. und wieder hin", () => {
    expect(E.kette.zurueck).toEqual([]); expect(offen(null, E.kette.unten)).toEqual([]); expect(E.kette.hin).toEqual([]); expect(E.kette.oben).toEqual([]);
  });
});
