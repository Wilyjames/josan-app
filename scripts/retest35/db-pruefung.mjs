#!/usr/bin/env node
// ============================================================
//  RETEST 3.5 · Teil A — DB-Prüfung (28.10.2026), NUR PGlite, nichts verlässt die Maschine.
//
//  Basis 3.4 = die Migrationen von 2168e92e2 (integration/r34), mit
//  20261028030000_w4_rechte_einheit.sql IN SEINER 3.4-FASSUNG (git show) —
//  so wie Staging/Prod sie eingespielt haben. Dann seed.sql, dann die Welt
//  VT2609 (Bank-Schnappschuss) mit einem Konto je Rolle (16).
//  Dann die 22 neuen Migrationen, jede einzeln: Erfolg, Dauer, zweites
//  Einspielen (No-op = Manifest gleich, Zeilenzahlen gleich, Daten-Empfindung
//  gleich).
//  Vorher/Nachher je Rolle: KV-Lesen/Schreiben (Funktion + echter Versuch,
//  zurückgerollt), Tabellen-Sichtbarkeit; Spiegel-Parität; Prüfungen ②.
//  Zusätzlich: Pfad B (alles frisch, neue w4) gegen Pfad A (Deploy-Pfad), und
//  ein Lauf MIT realtime-Doublure für 20261030040000.
//
//    node scripts/retest35/db-pruefung.mjs [--wochen N]
//  Ausgabe: docs/AUTOPILOT/RETEST35/db-pruefung.json (nur Zahlen, Namen, Schlüssel; keine Werte).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { execSync } from "node:child_process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { SUPABASE_DEKOR, SUPABASE_STANDARDRECHTE, migrationsReihenfolge, ohneSupabaseExtension } from "../lib/migrations-bootstrap.mjs";
import { MANIFEST_SQL } from "../db-manifest.mjs";
import { KONTEN } from "../r33/boot-bank/welt.mjs";
import { SCHNAPPSCHUSS } from "../r34/lohn-bank/welt.mjs";

const ROOT = process.cwd();
const MIG = path.join(ROOT, "supabase", "migrations");
const AUS = path.join(ROOT, "docs", "AUTOPILOT", "RETEST35");
const BASIS_COMMIT = "2168e92e2";
const W4 = "20261028030000_w4_rechte_einheit.sql";
const argv = process.argv.slice(2);
const WOCHEN = Number(argv[argv.indexOf("--wochen") + 1]) || 8;

// Die Liste des EXT-14-RENDU (#19, issuecomment-6463761917), in Einspielreihenfolge.
const NEU = [
  "20261029170100_r35_akte_server_bindung.sql", "20261029170200_r35_akte_gruppe_waechst.sql",
  "20261029180200_r35_material_code_eindeutig.sql", "20261029180300_r35_qm_standard_alle_ansichten.sql",
  "20261029180400_r35_verlauf_je_domaene.sql", "20261029180500_r35_dispo_projektion.sql",
  "20261029180600_r35_ma_nur_eigene_zeilen.sql", "20261029180700_r35_ma_fahrgemeinschaft_nachzug.sql",
  "20261029180800_r35_ma_konto_ohne_dispo_marke.sql", "20261029180900_r35_stammdaten_import_recht.sql",
  "20261029181000_r35_email_nur_verwaltung.sql", "20261029190000_r35_kvs_monatsabschluss.sql",
  "20261030030100_ext03_auditmappen_in_der_schreibmatrix.sql", "20261030030200_ext03_dokumente_teilrecht_je_tuer.sql",
  "20261030030300_ext03_dokumente_wache_nur_geaenderte.sql", "20261030040000_ext04_realtime_kanaele.sql",
  "20261030050000_ext05_rechnung_rpcs_nur_server.sql", "20261030130000_ext13_kv_lesen_einmal_zusammensetzen.sql",
  "20261030130100_ext13_kv_lesen_merken.sql", "20261030130200_ext13_kv_lese_messen.sql",
  "20261030130300_ext13_ma_sitzung_rollen_einmal.sql", "20261030130400_ext13_ma_teil_merken.sql",
];
const RECHNUNG_RPC = ["rechnung_zeitraum_zuordnen", "rechnung_nr_zuordnen", "rechnung_zuordnen",
  "rechnung_zuordnung_bestaetigen", "rechnung_vorschlag_generieren"];

const t = () => performance.now();
const log = (...a) => console.log(...a);
const h = (s) => crypto.createHash("sha256").update(s).digest("hex").slice(0, 16);
const datei = (f) => ohneSupabaseExtension(fs.readFileSync(path.join(MIG, f), "utf8"));
const w4Alt = ohneSupabaseExtension(execSync(`git show ${BASIS_COMMIT}:supabase/migrations/${W4}`, { encoding: "utf8", maxBuffer: 64 << 20 }));

const REALTIME_DOUBLURE = `
  create schema if not exists realtime;
  create table if not exists realtime.messages (id bigserial primary key, topic text not null, extension text not null,
    payload jsonb, event text, private boolean default true, inserted_at timestamptz default now());
  alter table realtime.messages enable row level security;
  create or replace function realtime.topic() returns text language sql stable
    as $$ select nullif(current_setting('realtime.topic', true), '') $$;
  create or replace function realtime.send(payload jsonb, event text, topic text, private boolean default true)
    returns void language sql security definer
    as $$ insert into realtime.messages (topic, extension, payload, event, private) values (topic, 'broadcast', payload, event, private) $$;
  grant usage on schema realtime to authenticated, anon;
  grant select, insert on realtime.messages to authenticated;`;

async function basisDb({ realtime = false } = {}) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(SUPABASE_DEKOR);
  await db.exec(SUPABASE_STANDARDRECHTE);
  if (realtime) await db.exec(REALTIME_DOUBLURE);
  const alle = await migrationsReihenfolge(MIG);
  const basis = alle.filter((f) => !NEU.includes(f));
  const soll = execSync(`git ls-tree --name-only ${BASIS_COMMIT} supabase/migrations/`, { encoding: "utf8" })
    .split("\n").filter((x) => x.endsWith(".sql")).map((x) => path.basename(x)).sort();
  if (JSON.stringify([...basis].sort()) !== JSON.stringify(soll)) throw new Error("Basis ≠ Migrationen von " + BASIS_COMMIT);
  if (alle.filter((f) => NEU.includes(f)).join() !== NEU.join()) throw new Error("Einspielreihenfolge ≠ Liste EXT-14");
  for (const f of basis) {
    try { await db.exec(f === W4 ? w4Alt : datei(f)); } catch (e) { throw new Error(`Basis ${f}: ${String(e.message).split("\n")[0]}`); }
  }
  await db.exec(fs.readFileSync(path.join(ROOT, "supabase", "seed.sql"), "utf8"));
  return { db, basisZahl: basis.length };
}

// Die Welt VT2609 — wie scripts/r34/lohn-bank/welt.mjs, aber auf der 3.4-Basis.
const NEHMEN = (k) => !/^(demo:|file:|backup:)/.test(k);
async function weltLaden(db) {
  const mem = JSON.parse(fs.readFileSync(SCHNAPPSCHUSS, "utf8")).zustand.mem;
  const g = (k) => (typeof mem[k] === "string" ? JSON.parse(mem[k]) : mem[k]);
  const sd = g("app:stammdaten");
  for (const k of KONTEN) {
    await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [k.id, k.email]);
    await db.query(`insert into public.profiles (id, email, role, drole, mitarbeiter_id, aktiv) values ($1, $2, $3, $4, $5, true)
      on conflict (id) do update set role = excluded.role, drole = excluded.drole, mitarbeiter_id = excluded.mitarbeiter_id`,
    [k.id, k.email, k.role, k.drole === "mitarbeiter" ? null : k.drole, k.drole === "mitarbeiter" ? String(sd.mitarbeiter[0].id) : null]);
  }
  let v = 1;
  const kv = (key, wert) => db.query(`insert into public.app_state (key, value, version) values ($1, $2, $3)
    on conflict (key) do update set value = excluded.value, version = excluded.version`, [key, JSON.stringify(wert), v++]);
  const echt = g("plan:index") || [];
  const tags = echt.slice(-WOCHEN);
  for (const tag of tags) await kv("plan:week:" + tag, { ...g("plan:week:" + tag), tag });
  await kv("plan:index", tags);
  let n = 0;
  for (const k of Object.keys(mem)) {
    if (!NEHMEN(k) || k.startsWith("plan:week:") || k === "plan:index") continue;
    await kv(k, g(k)); n++;
  }
  // ein Chat-Faden, ein Teamleiter-Chat (für trg_98 / chat-Lesen)
  if (!Object.keys(mem).some((k) => k.startsWith("chat:konv:"))) await kv("chat:konv:retest35", { nachrichten: [] });
  await db.query(`insert into public.app_config (key, value) values ('read_from', '{"planung":"tables"}'::jsonb)
    on conflict (key) do update set value = public.app_config.value || excluded.value`);
  const master = KONTEN.find((k) => k.drole === "master");
  let tabOk = 0;
  await als(db, master.id, async () => {
    for (const tag of tags) {
      const p = JSON.parse((await db.query("select value from public.app_state where key = $1", ["plan:week:" + tag])).rows[0].value);
      const r = await db.query("select public.plan_woche_schreiben($1, $2::jsonb, null) as r", [tag, JSON.stringify(p)]);
      if (r.rows[0].r && r.rows[0].r.ok) tabOk++;
    }
  });
  return { ma: sd.mitarbeiter.length, ma0: String(sd.mitarbeiter[0].name), schluessel: n + tags.length + 1, wochen: tags.length, wochenTabellen: tabOk };
}

// ---------- Schnappschüsse ----------
async function manifest(db) {
  const m = {};
  for (const r of (await db.query(MANIFEST_SQL)).rows) m[r.s + "|" + r.k] = r.v;
  return m;
}
async function tabellen(db) {
  return (await db.query(`select c.relname n from pg_class c join pg_namespace s on s.oid = c.relnamespace
    where s.nspname = 'public' and c.relkind in ('r','p') and not c.relispartition order by 1`)).rows.map((r) => r.n);
}
async function daten(db) {
  const z = {};
  for (const n of await tabellen(db)) {
    if (n === "app_state") {
      z[n] = (await db.query(`select count(*)::int c, md5(coalesce(string_agg(key || ':' || version || ':' || md5(value), ',' order by key), '')) h from public.app_state`)).rows[0];
    } else if (/^event_log/.test(n)) {
      z[n] = { c: (await db.query(`select count(*)::int c from public."${n}"`)).rows[0].c, h: "-" };
    } else {
      const ts = (await db.query(`select coalesce(array_agg(attname::text), '{}') a from pg_attribute where attrelid = $1::regclass and attnum > 0
        and not attisdropped and atttypid in ('timestamptz'::regtype, 'timestamp'::regtype)`, ["public." + n])).rows[0].a;
      z[n] = (await db.query(`select count(*)::int c, md5(coalesce(string_agg(t::text, '|' order by t::text), '')) h,
        md5(coalesce(string_agg((to_jsonb(t) - $1::text[])::text, '|' order by (to_jsonb(t) - $1::text[])::text), '')) o from public."${n}" t`, [ts])).rows[0];
    }
  }
  return z;
}
const diff = (a, b) => {
  const out = [];
  for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = JSON.stringify(a[k]), y = JSON.stringify(b[k]);
    if (x !== y) out.push(k);
  }
  return out;
};

async function als(db, sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}

// Je Rolle: KV lesbar/schreibbar (Funktion), sichtbare Zeile, Teil (eigen), echter Schreibversuch (rollback);
// Tabellen: sichtbare Zeilen (count) oder Fehler.
async function matrix(db, keys, tabs) {
  const m = {};
  for (const k of KONTEN) {
    const r = (m[k.drole] = { kv: {}, tab: {} });
    await als(db, k.id, async () => {
      for (const key of keys) {
        const z = (await db.query(`select public.app_state_lesbar($1) l, public.app_state_schreibbar($1) s,
          (select count(*)::int from public.app_state where key = $1) sicht`, [key])).rows[0];
        let teil = null;
        try { teil = (await db.query("select coalesce(length(public.app_state_eigen_lesen($1)::text), 0) e", [key])).rows[0].e; } catch { teil = "ERR"; }
        let schreibt = false;
        try {
          await db.exec("begin");
          schreibt = (await db.query("update public.app_state set value = value, version = version + 1 where key = $1 returning key", [key])).rows.length === 1;
        } catch { schreibt = false; } finally { await db.exec("rollback"); }
        r.kv[key] = { L: z.l, S: z.s, sicht: z.sicht, teil, schreibt };
      }
      for (const n of tabs) {
        try { r.tab[n] = (await db.query(`select count(*)::int c from public."${n}"`)).rows[0].c; } catch { r.tab[n] = "ERR"; }
      }
    });
  }
  return m;
}
// neu offen = vorher zu, nachher auf
function neuOffen(vor, nach) {
  const out = [];
  for (const d of Object.keys(nach)) {
    for (const [key, n] of Object.entries(nach[d].kv)) {
      const v = vor[d].kv[key];
      if (!v) continue;
      for (const f of ["L", "S", "schreibt"]) if (!v[f] && n[f]) out.push({ rolle: d, art: "kv", key, feld: f });
      if (v.sicht === 0 && n.sicht > 0) out.push({ rolle: d, art: "kv", key, feld: "sicht" });
      if (typeof v.teil === "number" && typeof n.teil === "number" && n.teil > Math.max(v.teil, 2) && !v.L) out.push({ rolle: d, art: "kv", key, feld: `teil ${v.teil}→${n.teil} B` });
    }
    for (const [tab, c] of Object.entries(nach[d].tab)) {
      const v = vor[d].tab[tab];
      if (v === undefined) { if (c !== "ERR" && c > 0) out.push({ rolle: d, art: "tab-neu", key: tab, feld: "zeilen" }); continue; }
      if ((v === "ERR" || v === 0) && c !== "ERR" && c > 0) out.push({ rolle: d, art: "tab", key: tab, feld: `${v}→${c}` });
    }
  }
  return out;
}
function neuZu(vor, nach) {
  const out = [];
  for (const d of Object.keys(nach)) {
    for (const [key, n] of Object.entries(nach[d].kv)) {
      const v = vor[d].kv[key];
      for (const f of ["L", "S", "schreibt"]) if (v[f] && !n[f]) out.push(`${d} ${key} ${f}`);
    }
  }
  return out;
}

async function paritaet(db) {
  const doms = (await db.query("select domaene from public.kv_spiegel_quellen order by 1")).rows.map((r) => r.domaene);
  const schalter = (await db.query("select value from public.app_config where key = 'kv_spiegel'")).rows[0]?.value || {};
  const out = {};
  for (const d of doms) {
    try { out[d] = { an: schalter[d] === "an", r: (await db.query("select public.kv_spiegel_angleichen($1, false) r", [d])).rows[0].r }; }
    catch (e) { out[d] = { an: schalter[d] === "an", fehler: String(e.message).split("\n")[0] }; }
  }
  for (const f of ["glocke_kv_paritaet", "kvs_plan_paritaet"]) {
    try { out[f] = { r: (await db.query(`select public.${f}() r`)).rows[0].r }; } catch (e) { out[f] = { fehler: String(e.message).split("\n")[0] }; }
  }
  return out;
}
// Abweichungen = alle Zähler außer (gesamt|kv|tabelle|…) — wir zählen die Felder fehlt/abweichend/ueberzaehlig.
function abweichungen(p) {
  let n = 0; const wo = [];
  for (const [d, x] of Object.entries(p)) {
    if (x.fehler) { wo.push(`${d}: FEHLER ${x.fehler}`); n++; continue; }
    if (x.an === false) continue;
    const r = x.r || {};
    const s = ["fehlt", "abweichend", "ueberzaehlig", "zu_viel", "verwaist", "abweichungen"].reduce((a, k) => a + (Number(r[k]) || 0), 0);
    if (s) { n += s; wo.push(`${d}: ${JSON.stringify(r).slice(0, 160)}`); }
  }
  return { n, wo };
}

// ============================================================
const bericht = { basis: BASIS_COMMIT, kopf: execSync("git rev-parse --short=9 HEAD", { encoding: "utf8" }).trim(), datum: new Date().toISOString(), wochen: WOCHEN };
const T0 = t();

// ---- Pfad A: 3.4 + Welt ----
const { db, basisZahl } = await basisDb();
bericht.basisMigrationen = basisZahl;
const welt = await weltLaden(db);
bericht.welt = welt;
log(`Basis 3.4: ${basisZahl} Migrationen + seed + Welt (${welt.ma} MA, ${welt.schluessel} Schlüssel) in ${Math.round(t() - T0)} ms`);

// Spiegel wie auf Staging: jede Domäne des Registers AN und angeglichen (3.4-Stand).
const doms34 = (await db.query("select domaene from public.kv_spiegel_quellen order by 1")).rows.map((r) => r.domaene);
const schalterVor = (await db.query("select value from public.app_config where key = 'kv_spiegel'")).rows[0]?.value || null;
bericht.spiegelSchalterNachSeed = schalterVor;
for (const d of doms34) {
  await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', jsonb_build_object($1::text, 'an'))
    on conflict (key) do update set value = public.app_config.value || excluded.value`, [d]);
  try { await db.query("select public.kv_spiegel_angleichen($1, true)", [d]); } catch (e) { log(`  angleichen ${d}: ${String(e.message).split("\n")[0]}`); }
}
const parVor = await paritaet(db);
bericht.paritaetVor = abweichungen(parVor);
log(`Parität vor: ${bericht.paritaetVor.n} Abweichungen über ${Object.keys(parVor).length} Domänen`);

const keysVor = (await db.query("select key from public.app_state where key !~ '^plan:week:' order by 1")).rows.map((r) => r.key);
const einWoche = (await db.query("select key from public.app_state where key ~ '^plan:week:' order by 1 limit 1")).rows.map((r) => r.key);
const KEYS = [...new Set([...keysVor, ...einWoche, "state:monatsabschluss", "state:akten", "state:auditmappen", "state:anschlaege",
  "state:sakrakanal", "state:fahrgemeinschaften", "state:anwesen", "state:psaq", "state:fahrgemeinschaft_probleme"])].sort();
for (const k of KEYS) await db.query("insert into public.app_state (key, value, version) values ($1, '{}', 1) on conflict (key) do nothing", [k]);
const tabsVor = await tabellen(db);
let t1 = t();
const mVor = await matrix(db, KEYS, tabsVor);
log(`Matrix vor: 16 Rollen × ${KEYS.length} Schlüssel × ${tabsVor.length} Tabellen in ${Math.round(t() - t1)} ms`);
const manVor = await manifest(db);

const monatVor = (await db.query("select count(*)::int n from public.monatsabschluesse")).rows[0].n;
// ---- die 22 ----
bericht.migrationen = [];
let man = manVor, dat = await daten(db);
for (const f of NEU) {
  const z = { f, ok: false };
  let a = t();
  try { await db.exec(datei(f)); z.ok = true; } catch (e) { z.fehler = String(e.message).split("\n")[0]; }
  z.ms = Math.round(t() - a);
  const man1 = await manifest(db), dat1 = await daten(db);
  z.schema = diff(man, man1).length;
  if (z.ok) {
    a = t();
    try { await db.exec(datei(f)); z.zweitOk = true; } catch (e) { z.zweitOk = false; z.zweitFehler = String(e.message).split("\n")[0]; }
    z.zweitMs = Math.round(t() - a);
    const man2 = await manifest(db), dat2 = await daten(db);
    z.noopSchema = diff(man1, man2);
    const dd = diff(dat1, dat2);
    z.noopDaten = dd.filter((n) => dat1[n]?.c !== dat2[n]?.c || dat1[n]?.o !== dat2[n]?.o).map((n) => `${n} ${dat1[n]?.c}→${dat2[n]?.c}`);
    z.nurZeitstempel = dd.filter((n) => !z.noopDaten.some((x) => x.startsWith(n + " ")));
    z.noop = z.zweitOk && !z.noopSchema.length && !z.noopDaten.length;
    man = man2; dat = dat2;
  } else { man = man1; dat = dat1; }
  bericht.migrationen.push(z);
  log(`${z.ok ? "ok " : "ERR"} ${f} ${z.ms} ms · Schema ±${z.schema} · 2. ${z.zweitOk ? "ok" : "ERR"} ${z.zweitMs ?? "-"} ms · No-op ${z.noop ? "ja" + (z.nurZeitstempel?.length ? " (nur Zeitstempel: " + z.nurZeitstempel.join(",") + ")" : "") : "NEIN " + JSON.stringify([...(z.noopSchema || []), ...(z.noopDaten || [])]).slice(0, 300)}${z.fehler ? " · " + z.fehler : ""}`);
}
const manNach = man;

// ---- ② Prüfungen ----
const q1 = async (s, p) => (await db.query(s, p)).rows;
const tabsNach = await tabellen(db);
const neueTabs = tabsNach.filter((n) => !tabsVor.includes(n));
const pr = (bericht.pruefungen = {});
pr.neueTabellen = await q1(`select c.relname tabelle, c.relrowsecurity rls, c.relforcerowsecurity force,
  (select count(*)::int from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname) policies,
  has_table_privilege('authenticated', c.oid, 'select') auth_select, has_table_privilege('anon', c.oid, 'select') anon_select
  from pg_class c join pg_namespace s on s.oid = c.relnamespace where s.nspname = 'public' and c.relname = any($1) order by 1`, [neueTabs]);
pr.rlsAusAufNeuen = pr.neueTabellen.filter((r) => !r.rls).map((r) => r.tabelle);
pr.kvLeseTeil = pr.neueTabellen.find((r) => r.tabelle === "kv_lese_teil") || null;
pr.kvLeseTeilZugriff = (await q1(`select p.proname, p.prosecdef from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.prosrc ~ 'kv_lese_teil' order by 1`));
pr.trigger = await q1(`select tgname, (tgtype & 2) = 2 as before, (tgtype & 1) = 1 as je_zeile from pg_trigger
  where tgrelid = 'public.app_state'::regclass and not tgisinternal and tgname ~ '^trg_9' order by tgname`);
pr.trg98NachTrg95 = (() => { const n = pr.trigger.map((r) => r.tgname); const a = n.indexOf("trg_95_kv_spiegel"), b = n.indexOf("trg_98_realtime_kanal_melden");
  return a >= 0 && b > a && !pr.trigger[a].before && !pr.trigger[b].before; })();
pr.realtimeOhneSchema = {
  schemaDa: (await q1("select to_regnamespace('realtime') is not null d"))[0].d,
  policy: (await q1("select count(*)::int n from pg_policies where policyname = 'ext04_kanal_lesen'"))[0].n,
  funktion: (await q1("select to_regprocedure('public.realtime_thema_lesbar(text)') is not null d"))[0].d,
  trigger: pr.trigger.some((r) => r.tgname === "trg_98_realtime_kanal_melden"),
};
{ // Schreiben eines Chat-Fadens geht ohne realtime durch
  const k = (await q1("select key from public.app_state where key ~ '^chat:konv:.' limit 1"))[0]?.key;
  try { await db.exec("begin"); const r = await q1("update public.app_state set value = value, version = version + 1 where key = $1 returning key", [k]); pr.realtimeOhneSchema.schreibenChat = r.length === 1; }
  catch (e) { pr.realtimeOhneSchema.schreibenChat = "FEHLER " + String(e.message).split("\n")[0]; } finally { await db.exec("rollback"); }
}
pr.rechnungRpc = await q1(`select p.oid::regprocedure::text sig, has_function_privilege('authenticated', p.oid, 'execute') auth,
  has_function_privilege('anon', p.oid, 'execute') anon, has_function_privilege('service_role', p.oid, 'execute') service
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = any($1) order by 1`, [RECHNUNG_RPC]);
const sch = (await q1("select value from public.app_config where key = 'kv_spiegel'"))[0]?.value || {};
pr.monatsabschluss = {
  schalter: sch.monatsabschluss ?? "(nicht gesetzt = AUS)",
  registriert: (await q1("select count(*)::int n from public.kv_spiegel_quellen where domaene = 'monatsabschluss'"))[0].n,
};
pr.monatsabschluss.zeilen = (await q1("select count(*)::int n from public.monatsabschluesse"))[0].n;
pr.monatsabschluss.zeilenVor = monatVor;
pr.monatsabschluss.zeilenMitDaten = (await q1("select count(*)::int n from public.monatsabschluesse where daten is not null or kv_version is not null"))[0].n;
log("② " + JSON.stringify({ neueTabellen: neueTabs, rlsAus: pr.rlsAusAufNeuen, trg98NachTrg95: pr.trg98NachTrg95, realtime: pr.realtimeOhneSchema, monat: pr.monatsabschluss }));

// SECURITY-DEFINER-Helfer mit p_key, für authenticated ausführbar: was gibt er an wen, der den Schlüssel NICHT ganz lesen darf?
pr.medizinischHelfer = [];
for (const [fn, key] of [["app_state_verwaltung_medizinisch", "state:verwaltung"], ["app_state_akte_medizinisch", "state:personalakte"]]) {
  if (!(await q1("select to_regprocedure($1) is not null d", [`public.${fn}(text)`]))[0].d) continue;
  for (const k of KONTEN) {
    const r = await als(db, k.id, async () => {
      const l = (await q1("select public.app_state_lesbar($1) l", [key]))[0].l;
      try { const v = (await q1(`select public.${fn}($1) v`, [key]))[0].v; return { l, n: Array.isArray(v) ? v.length : (v ? Object.keys(v).length : 0) }; }
      catch (e) { return { l, n: "ERR " + String(e.message).split("\n")[0].slice(0, 60) }; }
    });
    if (!r.l && typeof r.n === "number" && r.n > 0) pr.medizinischHelfer.push({ fn, key, rolle: k.drole, ids: r.n });
  }
}
// Rufer von app_state_verwaltung_medizinisch: invoker oder definer?
pr.medizinischRufer = await q1(`select p.proname, p.prosecdef from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.prosrc ~ 'app_state_verwaltung_medizinisch' order by 1`);
log("medizinisch-Helfer ohne Leserecht: " + JSON.stringify(pr.medizinischHelfer.map((x) => `${x.fn}:${x.rolle}=${x.ids}`)) + " · Rufer " + JSON.stringify(pr.medizinischRufer));

// ---- ③ nachher ----
const parNach = await paritaet(db);
bericht.paritaetNach = abweichungen(parNach);
bericht.paritaetDomaenen = Object.keys(parNach).length;
bericht.paritaetMonatsabschluss = parNach.monatsabschluss || null;
log(`Parität nach: ${bericht.paritaetNach.n} Abweichungen über ${Object.keys(parNach).length} Domänen`);
t1 = t();
const mNach = await matrix(db, KEYS, tabsNach);
log(`Matrix nach in ${Math.round(t() - t1)} ms`);
bericht.neuOffen = neuOffen(mVor, mNach);
bericht.neuZu = neuZu(mVor, mNach);
{ const ich = welt.ma0.toLowerCase().replace(/\s+/g, "-");
  bericht.maEigeneChats = Object.entries(mNach.mitarbeiter.kv).filter(([k]) => k.startsWith("chat:konv:") && k.includes(ich))
    .map(([k, v]) => ({ k, vorL: mVor.mitarbeiter.kv[k]?.L, nachL: v.L, nachS: v.S })); }
bericht.matrixZellen = KONTEN.length * (KEYS.length * 5 + tabsNach.length);
bericht.schluessel = KEYS.length;
bericht.tabellen = tabsNach.length;
log(`neu offen: ${bericht.neuOffen.length} · neu zu: ${bericht.neuZu.length}`);
// EXECUTE-Rechte für authenticated/anon: neu gewährt (auch für neue Funktionen)?
const exe = (v) => ((v || "").match(/ exec=([^ ]*)/) || [])[1] || "";
bericht.manifestDiff = diff(manVor, manNach).length;
bericht.funktionenClientAusfuehrbar = [];
for (const [k, v] of Object.entries(manNach)) {
  if (!/ exec=/.test(v)) continue;
  const n = exe(v).split(",").filter((r) => r === "anon" || r === "authenticated");
  const a = exe(manVor[k]).split(",");
  const neu = n.filter((r) => !a.includes(r));
  if (neu.length) bericht.funktionenClientAusfuehrbar.push({ k, neu: neu.join(","), vorher: manVor[k] ? "da" : "neu" });
}
await db.close();

// ---- Pfad B: alles frisch (neue w4) — gleicher Endstand? ----
{
  const a = new PGlite({ extensions: { pgcrypto } });
  await a.exec(SUPABASE_DEKOR); await a.exec(SUPABASE_STANDARDRECHTE);
  const { db: dA } = await basisDb();
  for (const f of NEU) await dA.exec(datei(f));
  for (const f of await migrationsReihenfolge(MIG)) await a.exec(datei(f));
  await a.exec(fs.readFileSync(path.join(ROOT, "supabase", "seed.sql"), "utf8"));
  const mA = await manifest(dA), mB = await manifest(a);
  const rechte = async (d) => ({
    katalog: (await d.query("select recht || '|' || array_to_string(standard, ',') || '|' || coalesce(label,'') z from public.rechte_katalog order by 1")).rows.map((r) => r.z),
    rp: (await d.query("select rolle::text || '|' || permission z from public.role_permissions order by 1")).rows.map((r) => r.z),
  });
  const rA = await rechte(dA), rB = await rechte(a);
  bericht.pfadAvsB = {
    schemaDiff: diff(mA, mB),
    katalogNurB: rB.katalog.filter((x) => !rA.katalog.includes(x)), katalogNurA: rA.katalog.filter((x) => !rB.katalog.includes(x)),
    rpNurB: rB.rp.filter((x) => !rA.rp.includes(x)), rpNurA: rA.rp.filter((x) => !rB.rp.includes(x)),
  };
  // was die neue w4 gegenüber der alten bringt — und ob die 22 es nachtragen (Pfad A ohne die 22)
  const { db: d34 } = await basisDb();
  const r34 = await rechte(d34);
  bericht.w4 = { rpNeuDurchDie22: rA.rp.filter((x) => !r34.rp.includes(x)).length, katalogNeuDurchDie22: rA.katalog.filter((x) => !r34.katalog.includes(x)).length };
  await d34.close(); await dA.close(); await a.close();
  log(`Pfad A (3.4-alt-w4 + 22) vs B (frisch, neue w4): Schema ${bericht.pfadAvsB.schemaDiff.length}, rechte_katalog nurB ${bericht.pfadAvsB.katalogNurB.length}/nurA ${bericht.pfadAvsB.katalogNurA.length}, role_permissions nurB ${bericht.pfadAvsB.rpNurB.length}/nurA ${bericht.pfadAvsB.rpNurA.length}`);
}

// ---- 20261030040000 MIT realtime-Doublure ----
{
  const { db: r } = await basisDb({ realtime: true });
  const zeilen = [];
  for (const f of NEU) { const a = t(); await r.exec(datei(f)); if (f.startsWith("20261030040000")) zeilen.push(Math.round(t() - a)); }
  const m1 = await manifest(r);
  const pol1 = (await r.query("select count(*)::int n from pg_policies where schemaname = 'realtime' and tablename = 'messages'")).rows[0].n;
  await r.exec(datei("20261030040000_ext04_realtime_kanaele.sql"));
  const pol2 = (await r.query("select count(*)::int n from pg_policies where schemaname = 'realtime' and tablename = 'messages'")).rows[0].n;
  const m2 = await manifest(r);
  await r.query("insert into public.app_state (key, value, version) values ('chat:konv:rt35', '{}', 1)");
  const sig = (await r.query("select count(*)::int n from realtime.messages where topic = 'chat:rt35' and event = 'geaendert'")).rows[0].n;
  bericht.realtimeMitSchema = { ms: zeilen[0], policies: pol1, policiesNachZweitem: pol2, noopSchema: diff(m1, m2).length === 0, signalNachChatSchreiben: sig };
  await r.close();
  log("realtime mit Schema: " + JSON.stringify(bericht.realtimeMitSchema));
}

bericht.gesamtMs = Math.round(t() - T0);
fs.mkdirSync(AUS, { recursive: true });
fs.writeFileSync(path.join(AUS, "db-pruefung.json"), JSON.stringify(bericht, null, 1) + "\n");
const fehler = bericht.migrationen.filter((z) => !z.ok || !z.noop).length + bericht.neuOffen.length + bericht.paritaetNach.n
  + pr.rlsAusAufNeuen.length + (pr.trg98NachTrg95 ? 0 : 1) + pr.rechnungRpc.filter((r) => r.auth || r.anon).length;
log(`fertig in ${bericht.gesamtMs} ms · Befunde-Zähler ${fehler}`);
process.exit(fehler ? 1 : 0);
