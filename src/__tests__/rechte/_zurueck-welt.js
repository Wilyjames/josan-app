// Gemeinsame PGlite-Welt der Bänke zurueck-auf-27-10 (K4-RECHTE-ZURUECK). Fixture : nur die Migrationsliste des Stichtags.
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { pgliteBauen, SQL_IST_STD, STANDARD_RECHTE, SCHALTER } from "../../../scripts/rechte/zurueck-auf-27-10.mjs";

const MIG = path.join(process.cwd(), "supabase", "migrations");
const SEED = path.join(process.cwd(), "supabase", "seed.sql");
export const LISTE = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/__tests__/rechte/zurueck-auf-27-10.migrationen.json"), "utf8"));
// K1-RECHTE-27 : die Tabellen der SCHALTER prüft w.schalter() einzeln (C1.b, C1.c, C1.d.2, C1.d.5)
const AUSSER = new Set(["role_permissions", "plan_spalten_rechte", "sicherungen", "event_log", "event_idempotenz", "rechte_katalog", ...SCHALTER.map((s) => s.tabelle)]);
const SCHIRM = "00000000-0000-4000-8000-00000000c0de";
export const still = () => {};
// K1-RECHTE-27 (6529470853) : « heute in der App gesetzt, bleibt » ab behaltenAb — NIE = keine Schirm-Änderung bleibt (alte Bänke)
export const NIE = "2099-01-01T00:00:00Z";
export const fehlerVon = async (p) => { try { await p; return null; } catch (e) { return e; } };

export function welt() {
  const w = {};
  w.q = async (sql) => (await w.db.query(sql)).rows;
  w.exec = { lesen: (sql) => w.q(sql), schreiben: (sql) => w.db.exec(sql) };
  w.rp = async () => (await w.q("select rolle::text as rolle, permission from public.role_permissions")).map((r) => `${r.rolle}|${r.permission}`).sort();
  w.psr = async () => (await w.q("select rolle::text as rolle, spalte, darf_schreiben from public.plan_spalten_rechte")).map((r) => `${r.rolle}|${r.spalte}|${r.darf_schreiben}`).sort();
  w.std = async () => Object.fromEntries((await w.q(SQL_IST_STD)).map((r) => [r.recht, r.standard]));
  // K1-RECHTE-27 : die Zeilen jedes Schalters, { id: { k: v } }
  w.schalter = async () => { const o = {};
    for (const s of SCHALTER) o[s.id] = Object.fromEntries((await w.q(s.lesen)).map((r) => [r.k, r.v]));
    return o; };
  w.katalogRest = async () => (await w.q(`select md5(string_agg(to_jsonb(k)::text, ',' order by recht)) as h from public.rechte_katalog k
    where recht <> all(array[${STANDARD_RECHTE.map((r) => `'${r}'`).join(",")}])`))[0].h;
  w.fingerabdruck = async () => {
    const tabs = (await w.q(`select c.relname as t from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relkind in ('r', 'p') and not c.relispartition order by 1`)).map((r) => r.t).filter((t) => !AUSSER.has(t) && !t.startsWith("event_log"));
    const fa = { katalog: await w.katalogRest() };
    for (const t of tabs) fa[t] = (await w.q(`select md5(coalesce(string_agg(x::text, ',' order by x::text), '')) as h from public."${t}" x`))[0].h;
    return fa;
  };
  w.bauen = (nur, { amStichtag = null } = {}) => pgliteBauen(MIG, SEED, { nur, nachher: async (d) => {
    w.db = d;
    if (amStichtag) await d.exec(amStichtag);   // K1-RECHTE-27 : ein Stand, den es am Stichtag schon gab (vor dem Journal)
    w.S27 = { rp: await w.rp(), psr: await w.psr(), schalter: {} };
    for (const s of SCHALTER) {   // C1.c : folgt_menue gibt es am Stichtag noch nicht (20261029180500)
      try { w.S27.schalter[s.id] = Object.fromEntries((await w.q(s.lesen)).map((r) => [r.k, r.v])); } catch { w.S27.schalter[s.id] = null; }
    }
    w.stichtag = (await w.q("select clock_timestamp() as t"))[0].t.toISOString();
  } });
  w.alsSchirm = async (sql) => {   // ein Haken am Rechte-Schirm : akteur gesetzt
    await w.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: SCHIRM, role: "authenticated" })]);
    try { await w.db.exec(sql); } finally { await w.db.query("select set_config('request.jwt.claims', '', false)"); }
  };
  return w;
}
