import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
let db; let ver = 9900;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function kv(key, wert) { ver += 1; await db.query(`insert into public.app_state (key, value, version) values ($1,$2,$3) on conflict (key) do update set value = excluded.value, version = excluded.version`, [key, typeof wert === "string" ? wert : JSON.stringify(wert), ver]); }
const ID = (n) => `00000000-0000-4000-8000-0000000e5a0${n}`;
const TAG = "30.11-06.12.26";
const zelle = (gm, maId = "") => ["SAKRA", gm, "", "", ...(maId ? [maId, ""] : [])];
async function woche(tag, montag, kasten) {
  const bs = (await eins(`insert into public.baustellen (name) values ($1) returning id`, [`S ${tag}`])).id;
  const w = (await eins(`insert into public.plan_wochen (tag, monday, kopf) values ($1,$2,$3) returning id`, [tag, montag, JSON.stringify({ tag })])).id;
  const b = (await eins(`insert into public.plan_bloecke (woche_id, block_index, zeilen_anzahl) values ($1,0,6) returning id`, [w])).id;
  for (const [d, roh, zeilen] of kasten) {
    const s = (await eins(`insert into public.schichten (baustelle_id, datum, woche_id, block_id, block_index, wochentag, roh, belegt) values ($1, ($2::date + $3::int), $4, $5, 0, $3, $6, true) returning id`, [bs, montag, d, w, b, JSON.stringify(roh)])).id;
    for (const [pi, z] of zeilen) await db.query(`insert into public.schicht_zeilen (schicht_id, zeilen_index, roh) values ($1,$2,$3)`, [s, pi, JSON.stringify(z)]);
  }
}
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await db.exec(`insert into auth.users (id, email) values ('${ID(1)}', 'h1@s.test');
    insert into public.profiles (id, email, role, drole, droles, aktiv, mitarbeiter_id) values ('${ID(1)}', 'h1@s.test', 'mitarbeiter', null, '{}', true, 'h1');
    insert into public.mitarbeiter (name, source_key) values ('Max Muster', 'h1');
    insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing;`);
  const tr = ["07:00-15:00", "Kunde", "A-1", "", "", "", ""];
  // Mo 30.11 et Di 01.12 (semaine à cheval sur deux mois)
  await woche(TAG, "2026-11-30", [[0, tr, [[0, zelle("Max Muster", "h1")]]], [1, tr, [[0, zelle("Max Muster", "h1")]]]]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });
const WA = { [`${TAG}_max muster`]: "2026-11-25T09:00:00.000Z" };
const offen = async (antraege, frei = {}) => (await q(`select beginn::date::text d from public.bestaetigung_offen('2026-11-27T08:00:00Z'::timestamptz, $1::jsonb, '{}'::jsonb, '{}'::jsonb, $2::jsonb, $3::jsonb) order by 1`,
  [JSON.stringify(WA), JSON.stringify(antraege), JSON.stringify(frei)])).map((r) => r.d);
const base = { id: "u1", typ: "urlaub", mitarbeiterId: "h1", name: "Max Muster", von: "2026-11-30", bis: "2026-11-30", status: "genehmigt" };
describe("PROBE SQL", () => {
  it("signatures, droits, defaults", async () => {
    const r = await q(`select p.oid::regprocedure::text sig, p.prosecdef, p.proconfig, p.pronargdefaults from pg_proc p where proname='bestaetigung_offen'`);
    console.log("PROBE-SIG", JSON.stringify(r));
    for (const rolle of ["anon", "authenticated"]) console.log("PROBE-GRANT", rolle, (await eins(`select has_function_privilege($1,'public.bestaetigung_offen(timestamptz,jsonb,jsonb,jsonb,jsonb,jsonb)','execute') ok`, [rolle])).ok);
    const x = await q(`select count(*)::int n from public.bestaetigung_offen('2026-11-27T08:00:00Z'::timestamptz, $1::jsonb, '{}'::jsonb, '{}'::jsonb)`, [JSON.stringify(WA)]);
    console.log("PROBE-4ARGS", JSON.stringify(x));
    const callers = await q(`select proname from pg_proc where prosrc ilike '%bestaetigung_offen(%' and proname <> 'bestaetigung_offen'`);
    console.log("PROBE-CALLERS", JSON.stringify(callers.map((c) => c.proname)));
  });
  it("cas limites (comparés à deckung.js)", async () => {
    const t = {
      sans_antrag: await offen([]),
      halbtag_meme_jour: await offen([{ ...base, von: "2026-11-30T12:00", bis: "2026-11-30T18:00" }]),
      abgelehnt: await offen([{ ...base, status: "abgelehnt" }]),
      offen: await offen([{ ...base, status: "offen" }]),
      chevauche_mois: await offen([{ ...base, von: "2026-11-28", bis: "2026-12-01" }]),
      sans_maid_par_nom: await offen([{ ...base, mitarbeiterId: "", name: "max  muster" }]),
      freigabe_null: await offen([base], { u1: null }),
      bis_texte: await offen([{ ...base, bis: "offen" }]),
      deletedAt_false: await offen([{ ...base, deletedAt: false }]),
    };
    console.log("PROBE-SQL", JSON.stringify(t));
  });
  it("date impossible (2026-02-30) dans UN antrag quelconque", async () => {
    let err = null;
    try { await offen([{ ...base, mitarbeiterId: "zz", von: "2026-02-30", bis: "2026-02-30" }]); } catch (e) { err = e.message; }
    console.log("PROBE-DATE-OFFEN", err);
    await kv("state:wa", WA); await kv("state:conf2", {}); await kv("state:verwaltung", {});
    await kv("state:antraege", [{ ...base, mitarbeiterId: "zz", von: "2026-02-30", bis: "2026-02-30" }]);
    let r = null, e2 = null;
    try { r = (await eins(`select public.bestaetigung_erinnern('2026-11-27T08:00:00Z'::timestamptz) r`)).r; } catch (e) { e2 = e.message; }
    console.log("PROBE-DATE-LAUF", JSON.stringify(r), e2);
    const g = (await eins(`select public.ma_fristen_glocken('2026-11-27'::date) r`)).r;
    console.log("PROBE-DATE-TAKT", JSON.stringify(g.bestaetigung));
  });
  it("state:verwaltung illisible → un Urlaub couvre (le doute couvre)", async () => {
    await kv("state:antraege", [base]);
    await kv("state:verwaltung", "kaputt{");
    await db.exec(`delete from public.notifications`);
    const r = (await eins(`select public.bestaetigung_erinnern('2026-11-27T08:00:00Z'::timestamptz) r`)).r;
    const n = (await q(`select quelle_id from public.notifications where quelle_id like 'bestaetigung-erinnerung:%' and zurueckgezogen_am is null`)).length;
    // freigabe « abgelehnt » réelle (illisible) : la cellule lundi reste-t-elle comptée ?
    const avecFrei = await offen([base], { u1: { status: "abgelehnt" } });
    const sansFrei = await offen([base], {});
    console.log("PROBE-VERW", JSON.stringify(r), "glocken=", n, "lisible(abgelehnt)=", JSON.stringify(avecFrei), "illisible({})=", JSON.stringify(sansFrei));
  });
  it("coût : 3000 antraege", async () => {
    const viele = Array.from({ length: 3000 }, (_, i) => ({ id: "a" + i, typ: i % 2 ? "urlaub" : "krank", mitarbeiterId: "x" + i, name: "N " + i, von: "2026-0" + (1 + (i % 9)) + "-10", bis: "2026-0" + (1 + (i % 9)) + "-20", status: "genehmigt", grund: "x".repeat(200) }));
    const t0 = Date.now(); await offen(viele); const t1 = Date.now(); await offen([]); const t2 = Date.now();
    console.log("PROBE-COST ms 3000=", t1 - t0, " 0=", t2 - t1, " taille=", JSON.stringify(viele).length);
  });
});
