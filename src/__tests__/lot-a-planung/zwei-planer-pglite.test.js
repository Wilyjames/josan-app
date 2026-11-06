// ============================================================
//  LOT A « Planung tout en lignes » (03.11.2026) — DEUX PLANEURS, ZÉRO BLOB.
//  Migrations 20261103170000 (schreib_zeile.plan_week + Wache der Kopie),
//  20261103170100 (plan:index : Spiegel nachgezogen, Tür), 20261103170200
//  (plan_wochen_lesen : un droit, une requête, json).
//  Harness = umzug/d9-plan-week-pglite : deux appareils = deux graphes de
//  modules (vrais supabase.js, storage.js, planung.js, d6Anmelden.js), UNE
//  PGlite avec toutes les migrations, PostgREST simulé.
//   ① deux comptes, deux Kästen de la même semaine, en même temps →
//      0 collision, 0 perte, AUCUNE écriture plan:week par le client,
//      parité kvs_plan_paritaet = 0 ;
//   ② ancien client (carte sans schreib_zeile) à côté d'un nouveau → tables
//      justes, copie KV = tables ; une copie PÉRIMÉE d'un ancien client est
//      recomposée par le serveur, la valeur évincée est gardée ; une copie
//      juste passe octet pour octet ;
//   ③ plan:index : rattrapage du miroir (rejouable, rien supprimé), parité 0,
//      deux appareils ajoutent deux semaines par la porte, aucun blob ;
//   ④ plan_wochen_lesen = plan_woche_lesen semaine par semaine ; temps.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { AsyncLocalStorage } from "node:async_hooks";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__k4Rest || (globalThis.__k4Rest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});

const ALS = new AsyncLocalStorage();
const PLANER_A = "00000000-0000-4000-8000-00000a1a0001";
const PLANER_B = "00000000-0000-4000-8000-00000a1a0002";
let G, A, B;
const adapter = {};
const lsMaps = { A: new Map(), B: new Map(), _: new Map() };
const ls = () => lsMaps[ALS.getStore() || "_"];
const klon = (x) => JSON.parse(JSON.stringify(x));
const EIN = { planung: "tables", "schreib_zeile.plan_week": "ein", "schreib_zeile.plan_index": "ein" };
const ALT = { planung: "tables" };   // la carte d'un ancien client (ou d'un bundle sans D9)

async function geraetLaden(name) {
  vi.resetModules();
  return ALS.run(name, async () => {
    const win = globalThis.window; delete win.__speicher;
    await import("../../supabase.js");
    adapter[name] = win.__speicher;
    const S = await import("../../lib/storage.js"); S.setDemo(false);
    const BF = await import("../../data/backendFlag.js");
    const P = await import("../../data/repositories/planung.js");
    await import("../../lib/umzug/d6Anmelden.js");
    const W = await import("../../lib/woche.js");
    const M = await import("../../lib/planMerge.js");
    const ST = await import("../../lib/planStand.js");
    return { name, S, BF, P, W, M, ST };
  });
}
const im = (D, fn) => ALS.run(D.name, fn);
const roh = async (sql, p) => (await G.db.query(sql, p)).rows;
async function serverKarte(k) {
  await G.db.query(`update public.app_config set value = $1::jsonb where key = 'read_from'`, [JSON.stringify(k)]);
}
function geraetKarte(D, k) { D.BF._readFromFuerBank(k); D.P._d9PlanFuerBank(); }
const alsKonto = async (sub, sql, p) => {
  await G.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await G.db.exec("set role authenticated");
  try { return (await G.db.query(sql, p)).rows; } finally { await G.db.exec("reset role"); await G.db.query("select set_config('request.jwt.claims', '', false)"); }
};

beforeAll(async () => {
  G = (globalThis.__k4Rest = globalThis.__k4Rest || await import("../w4/_pglite-rest.js")).G;
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  for (const [id, n] of [[PLANER_A, "a"], [PLANER_B, "b"]]) {
    await G.db.query(`insert into auth.users (id, email) values ($1, $2)`, [id, `planer-${n}@lota.test`]);
    await G.db.query(`insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', 'master')`, [id, `planer-${n}@lota.test`]);
  }
  const SUBS = { A: PLANER_A, B: PLANER_B };
  Object.defineProperty(G, "sub", { configurable: true, get: () => SUBS[ALS.getStore()] || PLANER_A, set: () => {} });
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls().has(k) ? ls().get(k) : null), setItem: (k, v) => ls().set(k, String(v)),
    removeItem: (k) => ls().delete(k), key: (i) => [...ls().keys()][i] ?? null, get length() { return ls().size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  const win = { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage };
  Object.defineProperty(win, "storage", { configurable: true,
    get: () => (ALS.getStore() && adapter[ALS.getStore()]) || win.__speicher,
    set: (v) => { win.__speicher = v; } });
  vi.stubGlobal("window", win);
  for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {});
  await G.db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value`, [JSON.stringify(EIN)]);
  A = await geraetLaden("A");
  B = await geraetLaden("B");
  G.latenz = 30;
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G && G.db) await G.db.close(); });

const TITEL = ["Nord", "Sued", "Ost", "West"];
async function wocheAnlegen(tag) {
  const blocks = TITEL.map((t, n) => ({ ...A.W.emptyBlock(), titles: Array(7).fill(t),
    days: Array.from({ length: 7 }, (_, i) => ({ ...A.W.emptyBlock().days[i], uhrzeit: i < 5 ? "07:00 - 16:00" : "", sid: `la-${tag}-${n}-${i}` })) }));
  await im(A, () => A.P.planungRepository.writeWeek(tag, { tag, monday: tag + "T00:00:00.000Z", blocks }));
}
const kvSchreibungen = (key) => G.protokoll.filter((p) => p.tabelle === "app_state" && p.op !== "select" && p.key === key);
const kvRoh = async (tag) => (await roh("select value, version from public.app_state where key = $1", ["plan:week:" + tag]))[0];
const kvWoche = async (tag) => { const r = await kvRoh(tag); return r ? A.W.unpackWeek(JSON.parse(r.value)) : null; };
const uhr = (w, bi) => w.blocks[bi].days[0].uhrzeit;
async function geste(D, tag, bi, wert) {
  return im(D, async () => {
    const w = klon(D.schirm);
    w.blocks[bi].days[0].uhrzeit = wert;
    try {
      const r = await D.P.planungRepository.writeWeekZusammengefuehrt(tag, w);
      if (r && r.woche) D.schirm = r.woche;
      return r && r.konflikte && r.konflikte.length ? { konflikte: r.konflikte } : "ok";
    } catch (e) { return { code: e.code || e.message, kaesten: e.kaesten || null }; }
  });
}
async function beideOeffnen(tag) { for (const D of [A, B]) D.schirm = await im(D, () => D.P.planungRepository.readWeek(tag)); }
const paritaet = async () => (await roh("select public.kvs_plan_paritaet() p"))[0].p;
const ersetzt = async (tag) => (await roh("select tag, kv_version, abgefangen, wer from public.plan_week_kopie_ersetzt where tag = $1 order by id", [tag]));

describe("LOT A · Planung tout en lignes — deux planeurs, aucune écriture plan:week entière par le client", { timeout: 300000 }, () => {
  it("la migration a posé les interrupteurs au format des autres schreib_zeile.* (et le seed les garde)", async () => {
    const src = fs.readFileSync("supabase/migrations/20261103170000_lot_a_plan_week_server_kopie.sql", "utf8");
    expect(src).toContain(`update public.app_config set value = value || '{"schreib_zeile.plan_week": "ein"}' where key = 'read_from';`);
    const src2 = fs.readFileSync("supabase/migrations/20261103170100_lot_a_plan_index_spiegel_tuer.sql", "utf8");
    expect(src2).toContain(`update public.app_config set value = value || '{"schreib_zeile.plan_index": "ein"}' where key = 'read_from';`);
    expect(src2).toContain(`update public.app_config set value = value || '{"plan_index": "an"}' where key = 'kv_spiegel';`);
    for (const s of [src, src2]) expect(s.replace(/^--.*$/gm, ""), "aucune suppression de données").not.toMatch(/\bdelete\s+from\b|\btruncate\b/i);
  });

  it("① EIN : deux comptes, deux Kästen, en même temps → 0 collision, 0 perte, 0 écriture plan:week du client, parité 0", async () => {
    await serverKarte(EIN); for (const D of [A, B]) geraetKarte(D, EIN);
    const tag = "2026-11-02";
    await wocheAnlegen(tag);
    await beideOeffnen(tag);
    G.protokoll.length = 0;
    const t0 = performance.now();
    const erg = await Promise.all([geste(A, tag, 0, "06:00 - 15:00"), geste(B, tag, 1, "08:00 - 17:00")]);
    const ms = Math.round(performance.now() - t0);
    expect(erg).toEqual(["ok", "ok"]);
    expect(kvSchreibungen("plan:week:" + tag), "aucun navigateur n'écrit la semaine entière").toEqual([]);
    expect(G.protokoll.filter((p) => p.rpc === "plan_woche_schreiben_zeile").map((p) => p.status)).toEqual([200, 200]);
    const kv = await kvWoche(tag);
    expect([uhr(kv, 0), uhr(kv, 1), uhr(kv, 2)]).toEqual(["06:00 - 15:00", "08:00 - 17:00", "07:00 - 16:00"]);
    const tab = await im(A, () => A.P.planungRepository.readWeek(tag, { basis: false }));
    expect(A.M.gleichwertig(A.ST.ohneStand(tab), A.ST.ohneStand(kv)), "copie = tables").toBe(true);
    expect(await paritaet()).toMatchObject({ fehlt: 0, abweichend: 0, ueberzaehlig: 0, struktur_abweichend: 0 });
    expect(await ersetzt(tag), "la garde n'a rien eu à recomposer").toEqual([]);
    // deuxième tour : chacun continue
    await beideOeffnen(tag);
    G.protokoll.length = 0;
    expect(await Promise.all([geste(A, tag, 2, "05:00 - 14:00"), geste(B, tag, 3, "09:00 - 18:00")])).toEqual(["ok", "ok"]);
    expect(kvSchreibungen("plan:week:" + tag)).toEqual([]);
    const kv2 = await kvWoche(tag);
    expect([0, 1, 2, 3].map((bi) => uhr(kv2, bi))).toEqual(["06:00 - 15:00", "08:00 - 17:00", "05:00 - 14:00", "09:00 - 18:00"]);
    process.stdout.write("\n[LOT-A] ① EIN deux planeurs " + JSON.stringify({ erg, ms, rpc: G.protokoll.filter((p) => p.rpc).map((p) => p.rpc + ":" + p.status) }) + "\n");
  });

  it("① témoin (carte sans schreib_zeile : le chemin d'avant) — combien d'écritures plan:week entières", async () => {
    await serverKarte(ALT); for (const D of [A, B]) geraetKarte(D, ALT);
    const tag = "2026-11-09";
    await wocheAnlegen(tag);
    await beideOeffnen(tag);
    G.protokoll.length = 0;
    const erg = await Promise.all([geste(A, tag, 0, "06:00 - 15:00"), geste(B, tag, 1, "08:00 - 17:00")]);
    const blobs = kvSchreibungen("plan:week:" + tag).length;
    process.stdout.write("\n[LOT-A] ① AVANT (sans interrupteur) " + JSON.stringify({ erg, plan_week_blobs: blobs }) + "\n");
    expect(blobs, "avant : le navigateur écrit la semaine entière").toBeGreaterThanOrEqual(2);
    await serverKarte(EIN); for (const D of [A, B]) geraetKarte(D, EIN);
  });

  it("② ancien client à côté d'un nouveau : tables justes, copie KV = tables", async () => {
    await serverKarte(EIN);
    geraetKarte(A, EIN); geraetKarte(B, ALT);   // B : ancien bundle / carte pas encore relue
    const tag = "2026-11-16";
    await wocheAnlegen(tag);
    await beideOeffnen(tag);
    G.protokoll.length = 0;
    const erg = await Promise.all([geste(A, tag, 0, "06:00 - 15:00"), geste(B, tag, 1, "08:00 - 17:00")]);
    expect(erg).toEqual(["ok", "ok"]);
    expect(G.protokoll.filter((p) => p.rpc === "plan_woche_schreiben").length, "B prend l'ancien chemin").toBe(1);
    const tab = await im(A, () => A.P.planungRepository.readWeek(tag, { basis: false }));
    const kv = await kvWoche(tag);
    expect([uhr(tab, 0), uhr(tab, 1)]).toEqual(["06:00 - 15:00", "08:00 - 17:00"]);
    expect(A.M.gleichwertig(A.ST.ohneStand(tab), A.ST.ohneStand(kv)), "copie = tables").toBe(true);
    expect(await paritaet()).toMatchObject({ fehlt: 0, abweichend: 0, ueberzaehlig: 0 });
    geraetKarte(B, EIN);
  });

  it("② la copie PÉRIMÉE d'un ancien client est recomposée par le serveur ; la valeur évincée est gardée ; une copie juste passe octet pour octet", async () => {
    await serverKarte(EIN); for (const D of [A, B]) geraetKarte(D, EIN);
    const tag = "2026-11-23";
    await wocheAnlegen(tag);
    await beideOeffnen(tag);
    const alt = await kvRoh(tag);                      // ce que l'ancien client tient (avant le geste de A)
    expect(await geste(A, tag, 2, "05:30 - 14:30")).toBe("ok");
    // l'ancien client réécrit SA copie (kvKopie après une collision), sous la RLS du navigateur
    await alsKonto(PLANER_B, "update public.app_state set value = $2, version = version + 1 where key = $1", ["plan:week:" + tag, alt.value]);
    const kv = await kvWoche(tag);
    expect(uhr(kv, 2), "le geste de A n'est pas défait dans la copie").toBe("05:30 - 14:30");
    const tab = await im(A, () => A.P.planungRepository.readWeek(tag, { basis: false }));
    expect(A.M.gleichwertig(A.ST.ohneStand(tab), A.ST.ohneStand(kv))).toBe(true);
    const spur = await ersetzt(tag);
    expect(spur.length, "la valeur évincée est gardée").toBe(1);
    expect(spur[0].abgefangen).toBe(alt.value);
    expect(spur[0].wer).toBe(PLANER_B);
    // une copie JUSTE (autre sérialisation, même contenu) passe telle quelle
    const jetzt = await kvRoh(tag);
    const anders = JSON.stringify(A.W.packWeek(A.W.unpackWeek(JSON.parse(jetzt.value))));
    await alsKonto(PLANER_B, "update public.app_state set value = $2, version = version + 1 where key = $1", ["plan:week:" + tag, anders]);
    expect((await kvRoh(tag)).value, "octet pour octet").toBe(anders);
    expect((await ersetzt(tag)).length, "rien évincé").toBe(1);
    // les outils (rôle postgres / service) ne sont pas touchés
    await roh("update public.app_state set value = $2, version = version + 1 where key = $1", ["plan:week:" + tag, alt.value]);
    expect((await kvRoh(tag)).value, "outil : comme aujourd'hui").toBe(alt.value);
    await roh("update public.app_state set value = $2, version = version + 1 where key = $1", ["plan:week:" + tag, jetzt.value]);
  });

  it("② interrupteur coupé (rollback) : la garde ne fait rien, l'ancien chemin reste exact", async () => {
    await serverKarte(ALT);
    const tag = "2026-11-23";
    const alt = (await ersetzt(tag))[0].abgefangen;
    const vorher = await kvRoh(tag);
    await alsKonto(PLANER_B, "update public.app_state set value = $2, version = version + 1 where key = $1", ["plan:week:" + tag, alt]);
    expect((await kvRoh(tag)).value).toBe(alt);
    await roh("update public.app_state set value = $2, version = version + 1 where key = $1", ["plan:week:" + tag, vorher.value]);
    await serverKarte(EIN);
  });

  it("③ plan:index : rattrapage du miroir (rejouable, rien supprimé), parité 0", async () => {
    await roh(`insert into public.app_config (key, value) values ('kv_spiegel', '{}'::jsonb) on conflict (key) do nothing`);   // prod/staging : la ligne existe (126 domaines « an »), plan_index absent
    await roh("update public.app_config set value = value - 'plan_index' where key = 'kv_spiegel'");
    await roh("delete from public.plan_kv_index");   // banc : l'état de la prod (miroir éteint, 0 ligne) — jamais dans une migration
    const tags = ["02.11-08.11.26", "09.11-15.11.26", "16.11-22.11.26"];
    await roh("insert into public.app_state (key, value, version) values ('plan:index', $1, 7) on conflict (key) do update set value = excluded.value, version = 7", [JSON.stringify(tags)]);
    expect((await roh("select public.kvs_plan_index_paritaet() p"))[0].p).toMatchObject({ kv: 3, tabelle: 0, fehlt: 3 });
    await roh("insert into public.plan_kv_index (quelle, teil, eintrag_id, daten, kv_version) values ('plan:index', '', 'zeile-ohne-kv', '\"zeile-ohne-kv\"', 1)");
    const mig = fs.readFileSync("supabase/migrations/20261103170100_lot_a_plan_index_spiegel_tuer.sql", "utf8");
    await G.db.exec(mig);
    await G.db.exec(mig);   // rejouable
    expect((await roh("select public.kvs_plan_index_paritaet() p"))[0].p).toMatchObject({ kv: 3, tabelle: 4, fehlt: 0, ueberzaehlig: 1 });
    expect((await roh("select eintrag_id from public.plan_kv_index where quelle = 'plan:index' order by 1")).map((r) => r.eintrag_id),
      "rien supprimé (la ligne en trop reste)").toEqual(["02.11-08.11.26", "09.11-15.11.26", "16.11-22.11.26", "zeile-ohne-kv"]);
    expect((await roh("select value from public.app_state where key = 'plan:index'"))[0].value, "le KV octet pour octet").toBe(JSON.stringify(tags));
    expect((await roh("select public.kv_spiegel_an('plan_index') a"))[0].a).toBe(true);
    expect((await roh("select value->>'schreib_zeile.plan_index' v from public.app_config where key = 'read_from'"))[0].v).toBe("ein");
    await roh("delete from public.plan_kv_index where eintrag_id = 'zeile-ohne-kv'");   // banc : on retire SA ligne de test
    expect((await roh("select public.kvs_plan_index_paritaet() p"))[0].p).toMatchObject({ fehlt: 0, ueberzaehlig: 0 });
  });

  it("③ plan:index : deux appareils ajoutent deux semaines en même temps → par la porte, les deux restent, aucun blob, parité 0", async () => {
    await serverKarte(EIN); for (const D of [A, B]) geraetKarte(D, EIN);
    const basisA = await im(A, () => A.S.sGet("plan:index", null));
    const basisB = await im(B, () => B.S.sGet("plan:index", null));
    G.protokoll.length = 0;
    const r = await Promise.all([
      im(A, () => A.P.planungRepository.writeIndex([...basisA, "23.11-29.11.26"]).then(() => "ok", (e) => e.message)),
      im(B, () => B.P.planungRepository.writeIndex([...basisB, "30.11-06.12.26"]).then(() => "ok", (e) => e.message)),
    ]);
    expect(r).toEqual(["ok", "ok"]);
    expect(kvSchreibungen("plan:index"), "aucune liste entière par le client").toEqual([]);
    expect(G.protokoll.filter((p) => p.rpc === "plan_index_setzen").map((p) => p.status)).toEqual([200, 200]);
    const wert = JSON.parse((await roh("select value from public.app_state where key = 'plan:index'"))[0].value);
    expect(wert).toEqual(["02.11-08.11.26", "09.11-15.11.26", "16.11-22.11.26", "23.11-29.11.26", "30.11-06.12.26"]);
    expect((await roh("select public.kvs_plan_index_paritaet() p"))[0].p).toMatchObject({ kv: 5, tabelle: 5, fehlt: 0, ueberzaehlig: 0 });
  });

  it("④ plan_wochen_lesen = plan_woche_lesen semaine par semaine (droit, inconnue, doublons) ; temps avant/après", async () => {
    const tags = (await roh("select tag from public.plan_wochen where deleted_at is null and kopf is not null order by monday")).map((r) => r.tag);
    expect(tags.length).toBeGreaterThanOrEqual(4);
    const liste = [...tags, tags[0], "gibt-es-nicht"];
    const neu = (await alsKonto(PLANER_A, "select public.plan_wochen_lesen($1::text[])::jsonb r", [liste]))[0].r;
    const alt = (await alsKonto(PLANER_A, "select jsonb_object_agg(x, public.plan_woche_lesen(x)) r from (select distinct x from unnest($1::text[]) x) d", [liste]))[0].r;
    expect(neu).toEqual(alt);
    const MA = "00000000-0000-4000-8000-00000a1a00ff";
    await roh("insert into auth.users (id, email) values ($1, 'ma@lota.test') on conflict do nothing", [MA]);
    await roh("insert into public.profiles (id, email, role, name) values ($1, 'ma@lota.test', 'mitarbeiter', 'MA') on conflict (id) do nothing", [MA]);
    const neuMa = (await alsKonto(MA, "select public.plan_wochen_lesen($1::text[])::jsonb r", [liste]))[0].r;
    const altMa = (await alsKonto(MA, "select jsonb_object_agg(x, public.plan_woche_lesen(x)) r from (select distinct x from unnest($1::text[]) x) d", [liste]))[0].r;
    expect(neuMa, "sans droit : kein_recht, comme semaine par semaine").toEqual(altMa);
    const mess = async (sql) => { const z = []; for (let i = 0; i < 5; i++) { const t = performance.now(); await alsKonto(PLANER_A, sql, [tags]); z.push(performance.now() - t); } z.sort((a, b) => a - b); return Math.round(z[2] * 10) / 10; };
    const vorher = await mess("select jsonb_object_agg(x, public.plan_woche_lesen(x)) r from unnest($1::text[]) x");
    const nachher = await mess("select public.plan_wochen_lesen($1::text[]) r");
    process.stdout.write("\n[LOT-A] ④ PGlite " + tags.length + " semaines : boucle plan_woche_lesen " + vorher + " ms → plan_wochen_lesen " + nachher + " ms\n");
  });

  it("Quelltext : planung.js ne copie la semaine que sans copie serveur ; lignes citées en place", () => {
    const src = fs.readFileSync("src/data/repositories/planung.js", "utf8").split("\n");
    expect(src[535]).toContain("_d9PlanRpc(supabase, {");
    expect(src[863]).toContain("if (!kvVomServerNehmen(tag)) await kvKopie(tag, gespeichert);");
  });
});
