// ============================================================
//  AUDIT 05.11.2026 · LOT E4 · NEU-SRV-01 — event_log.am jamais au-delà de
//  now() + 5 min (migration 20261105030100_audit_e4_verlauf_am_begrenzt.sql),
//  et le script d'opération docs/BUSINESS-AUDIT-20261104-E4/1-verlauf-zukunft-*.
//   ① verlauf_anhaengen : ts + 3 min gardé ; ts + 7 min et + 25 jours → am =
//     heure serveur ; ts_client garde l'original ;
//   ② la reprise du KV (verlauf_uebernahme_aus_kv) : AVANT (version
//     20261026200700 rejouée sous un autre nom) am = + 25 jours — le défaut
//     mesuré sur Staging (302 lignes) ; APRÈS am ≤ now() + 5 min, ts_client
//     dans le payload ;
//   ③ la copie KV (eventlog_kv_eintrag) : ts + 7 min → l'heure de la ligne ;
//   ④ le script : trocken → ausfuehren (archive, ne supprime rien) →
//     rollback ; la garde refuse si une ligne future n'est pas de la campagne.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const UID = "00000000-0000-4000-8000-0000000e4101";
const KAMPAGNE = "00000000-0000-4000-8000-0000000e4102";
const DOCS = path.join(process.cwd(), "docs", "BUSINESS-AUDIT-20261104-E4");
const skript = (f) => fs.readFileSync(path.join(DOCS, f), "utf8");
const inMin = (m) => new Date(Date.now() + m * 60000).toISOString();

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'e4@firma.test'), ($2, 'p-rolle-master@josan-test.invalid')", [UID, KAMPAGNE]);
  await q("insert into public.profiles (id, email, role, drole, name) values ($1, 'e4@firma.test', 'dispo', 'einsatzleiter', 'E4 Prüferin'), ($2, 'p-rolle-master@josan-test.invalid', 'dispo', 'master', null)", [UID, KAMPAGNE]);
  // la reprise d'avant, telle quelle (20261026200700 ⑤), sous un autre nom : la référence du défaut
  const alt = fs.readFileSync(path.join(MIG, "20261026200700_p15_verlauf_append_only.sql"), "utf8");
  const a = alt.indexOf("create or replace function public.verlauf_uebernahme_aus_kv(");
  const b = alt.indexOf("revoke all on function public.verlauf_uebernahme_aus_kv", a);
  await db.exec(alt.slice(a, b).replace("public.verlauf_uebernahme_aus_kv(", "public.e4_alt_uebernahme_aus_kv("));
}, 600000);
afterAll(async () => { if (db) await db.close(); });

const anhaengen = async (sub, liste) => {
  await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  try { return (await q("select public.verlauf_anhaengen($1::jsonb) r", [JSON.stringify(liste)]))[0].r; }
  finally { await q("select set_config('request.jwt.claims', '', false)"); }
};
const zeile = async (id) => (await q("select am, payload, quelle_key, (am <= now() + interval '5 minutes') begrenzt, extract(epoch from (am - now())) / 60 as min_vor from public.event_log where payload ->> 'id' = $1", [id]))[0];

describe("NEU-SRV-01 · LOT E4 · am ≤ now() + 5 min", () => {
  it("① verlauf_anhaengen : + 3 min gardé, + 7 min et + 25 jours → heure serveur, ts_client gardé", async () => {
    const r = await anhaengen(UID, [
      { id: "e4-plus3", ts: inMin(3), domaene: "plan", aktion: "e4_probe" },
      { id: "e4-plus7", ts: inMin(7), domaene: "plan", aktion: "e4_probe" },
      { id: "e4-plus25t", ts: inMin(25 * 24 * 60), domaene: "plan", aktion: "e4_probe" },
    ]);
    expect(r.neu).toBe(3);
    const z3 = await zeile("e4-plus3");
    expect(Number(z3.min_vor)).toBeGreaterThan(2);
    for (const id of ["e4-plus7", "e4-plus25t"]) {
      const z = await zeile(id);
      expect(z.begrenzt, id).toBe(true);
      expect(Math.abs(Number(z.min_vor)), id).toBeLessThan(1);
      expect(z.payload.ts_client, id).toMatch(/^20\d\d-/);
    }
  });

  it("② la reprise du KV : avant am = + 25 jours (le défaut), après ≤ now() + 5 min, ts_client dans le payload", async () => {
    const kv = [{ id: "e4-kv-zukunft", ts: inMin(25 * 24 * 60), domaene: "plan", aktion: "e4_kv", akteur: "p-rolle-master@josan-test.invalid", rolle: "master" },
      { id: "e4-kv-normal", ts: inMin(-60), domaene: "plan", aktion: "e4_kv", akteur: "p-rolle-master@josan-test.invalid", rolle: "master" }];
    await q("insert into public.app_state (key, value) values ('state:eventlog_tag_2099-01-01', $1)", [JSON.stringify(kv)]);
    // AVANT : dans une transaction annulée
    await db.exec("begin");
    await q("select public.e4_alt_uebernahme_aus_kv(true)");
    const vorher = await zeile("e4-kv-zukunft");
    await db.exec("rollback");
    expect(vorher.begrenzt).toBe(false);
    expect(Number(vorher.min_vor)).toBeGreaterThan(24 * 24 * 60);
    // APRÈS
    const r = (await q("select public.verlauf_uebernahme_aus_kv(true) r"))[0].r;
    expect(r.neu).toBeGreaterThanOrEqual(2);
    const z = await zeile("e4-kv-zukunft");
    expect(z.begrenzt).toBe(true);
    expect(z.payload.ts_client).toBe(kv[0].ts);
    expect(z.payload.uebernommen_aus).toBe("state:eventlog_tag_2099-01-01");
    const n = await zeile("e4-kv-normal");
    expect(new Date(n.am).toISOString()).toBe(kv[1].ts);
  });

  it("③ eventlog_kv_eintrag : un ts_client à + 7 min n'est plus recopié", async () => {
    const r = (await q(`select public.eventlog_kv_eintrag(l) ->> 'ts' ts, to_char(l.am at time zone 'utc', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') am
      from public.event_log l where l.payload ->> 'id' = 'e4-plus7'`))[0];
    expect(r.ts).toBe(r.am);
    const r3 = (await q(`select public.eventlog_kv_eintrag(l) ->> 'ts' ts, l.payload ->> 'ts_client' c from public.event_log l where l.payload ->> 'id' = 'e4-plus3'`))[0];
    expect(r3.ts).toBe(r3.c);
  });

  it("④ le script : trocken, ausfuehren (archive), rollback ; la garde refuse hors campagne", async () => {
    // des lignes futures « de la campagne », comme sur Staging (écrites hors fonction : l'état d'avant la migration)
    for (let i = 0; i < 5; i++) {
      await q(`insert into public.event_log (am, typ, domaene, aktion, akteur_name, rolle, payload, quelle_key, idempotenz_key)
        values (now() + interval '21 days' + make_interval(mins => $1), 'plan.e4', 'plan', 'e4', 'p-rolle-master@josan-test.invalid', 'master',
                jsonb_build_object('id', 'e4-z' || $1, 'uebernommen_aus', 'state:eventlog_tag_2026-11-26'), 'verlauf', 'verlauf:e4-z' || $1)`, [i]);
    }
    const zaehlen = async () => (await q(`select count(*) filter (where quelle_key = 'verlauf' and am > now() + interval '5 minutes')::int zukunft,
      count(*) filter (where quelle_key = 'verlauf_zukunft_archiv')::int archiv, count(*)::int alle from public.event_log`))[0];
    const vor = await zaehlen();
    expect(vor.zukunft).toBe(5);
    const tr = async () => { await db.exec("begin transaction read only"); try { return (await db.query(skript("1-verlauf-zukunft-trocken.sql"))).rows[0].jsonb_build_object; } finally { await db.exec("rollback"); } };
    const t1 = await tr();
    expect([t1.zukunft, t1.nicht_kampagne, t1.garde]).toEqual([5, 0, "ok"]);
    await db.exec(skript("1-verlauf-zukunft-ausfuehren.sql"));
    const nach = await zaehlen();
    expect(nach.zukunft).toBe(0);
    expect(nach.archiv).toBe(5);
    expect(nach.alle).toBeGreaterThanOrEqual(vor.alle);   // rien supprimé (+ la trace)
    expect((await q("select count(*)::int n from public.audit_e4_verlauf_zukunft"))[0].n).toBe(5);
    // un second passage : rien à faire
    await db.exec(skript("1-verlauf-zukunft-ausfuehren.sql"));
    expect((await zaehlen()).archiv).toBe(5);
    // rollback : les lignes reviennent
    await db.exec(skript("1-verlauf-zukunft-rollback.sql"));
    const zurueck = await zaehlen();
    expect([zurueck.zukunft, zurueck.archiv]).toEqual([5, 0]);
    // la garde : une ligne future d'un compte réel → refus, rien écrit
    await q(`insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, rolle, payload, quelle_key, idempotenz_key)
      values (now() + interval '3 days', 'plan.e4', 'plan', 'e4', $1, 'E4 Prüferin', 'einsatzleiter', '{"id":"e4-echt"}', 'verlauf', 'verlauf:e4-echt')`, [UID]);
    const t2 = await tr();
    expect([t2.zukunft, t2.nicht_kampagne]).toEqual([6, 1]);
    expect(t2.garde).toMatch(/^REFUS/);
    let fehler = null;
    try { await db.exec(skript("1-verlauf-zukunft-ausfuehren.sql")); } catch (e) { fehler = String(e.message || e); }
    try { await db.exec("rollback"); } catch { /* la transaction du script est déjà close */ }
    expect(fehler).toMatch(/NICHT von Kampagnen-Konten/);
    expect((await zaehlen()).archiv).toBe(0);
  });
});
