// ============================================================
//  12.11.2026 · M2 — LA SEMAINE S'ARCHIVE (option B du propriétaire, rendu 2vip).
//  Migration supabase/migrations/2026111142997?_plan_woche_archivieren.sql
//  (numéro provisoire : le banc la trouve par son nom, un renommage suffit),
//  client src/data/repositories/planung.js (l.643 et ses appels), interrupteur
//  read_from["plan.woche_archivieren"] = "ein". Fiche :
//  docs/schalter/plan-woche-archivieren.md.
//  Harness = lot-a-planung/zwei-planer-pglite : un appareil = un graphe de
//  modules (vrais supabase.js, storage.js, backendFlag.js, planung.js,
//  d6Anmelden.js), UNE PGlite avec TOUTES les migrations, PostgREST simulé
//  (w4/_pglite-rest.js). Aucun navigateur.
//   ⓪ ROUGE (la prod) : deleted_at posé à la main → la semaine revient
//      (listWeeks, readWeek par la copie KV, plan_woche_schreiben l'accepte) ;
//   ① AUS : la RPC refuse « Archivierung ist ausgeschaltet », rien ne change,
//      l'écrivain est inchangé ;
//   ② EIN : sans le droit plan.archivieren (GF) 42501, anon 42501 ; Admin
//      (droit semé par la migration, juge = authorize('plan.archivieren')) → deleted_at, plan:index et
//      son miroir sans le tag, clé KV gardée, journal ;
//   ③ EIN, le VRAI client : listWeeks, readWeek, wochenLesen ne la montrent
//      plus, persistAll (writeIndex) ne la remet pas, l'écriture est refusée
//      (woche_archiviert) ;
//   ④ refus nommés (schon_archiviert, woche_fehlt, woche_nicht_leer) ;
//   ⑤ la requête de contrôle de la fiche ; ⑥ rejeu ; ⑦ retour arrière.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__k4Rest || (globalThis.__k4Rest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});

const MIGRATION = fs.readdirSync(MIG).find((f) => /^\d{14}_plan_woche_archivieren\.sql$/.test(f));
const ADMIN = "00000000-0000-4000-8000-0000000a7c01";
const GF = "00000000-0000-4000-8000-0000000a7c02";
const TAG = "28.08-03.09.56";
const NACHBAR = "02.11-08.11.26";
const AUS = { planung: "tables", "schreib_zeile.plan_week": "ein", "schreib_zeile.plan_index": "ein" };
const EIN = { ...AUS, "plan.woche_archivieren": "ein" };

let G;
const lsMap = new Map();
const roh = async (sql, p) => (await G.db.query(sql, p)).rows;
const alsKonto = async (sub, sql, p, rolle = "authenticated") => {
  await G.db.query("select set_config('request.jwt.claims', $1, false)", [sub ? JSON.stringify({ sub, role: rolle }) : ""]);
  await G.db.exec(`set role ${rolle}`);
  try { return (await G.db.query(sql, p)).rows; } finally { await G.db.exec("reset role"); await G.db.query("select set_config('request.jwt.claims', '', false)"); }
};
const fehler = (p) => p.then(() => null, (e) => ({ code: e.code, message: String(e.message || e) }));
async function serverKarte(k) { await roh("update public.app_config set value = $1::jsonb where key = 'read_from'", [JSON.stringify(k)]); }

async function geraetLaden() {
  vi.resetModules();
  const win = globalThis.window; delete win.__speicher;
  await import("../../supabase.js");
  const S = await import("../../lib/storage.js"); S.setDemo(false);
  const BF = await import("../../data/backendFlag.js");
  const P = await import("../../data/repositories/planung.js");
  await import("../../lib/umzug/d6Anmelden.js");
  return { S, BF, P };
}
function karte(D, k) { D.BF._readFromFuerBank(k); D.P._d9PlanFuerBank(); D.P._wocheArchivFuerBank(); }

async function wocheAnlegen(tag, monday) {
  await roh("insert into public.plan_wochen (tag, monday, kopf, source_key) values ($1, $2, '{}'::jsonb, $3) on conflict (tag) do nothing", [tag, monday, "plan:week:" + tag]);
  await roh("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do nothing",
    ["plan:week:" + tag, JSON.stringify({ tag, monday: monday + "T00:00:00.000Z", blocks: [] })]);
}
const index = async () => JSON.parse((await roh("select value from public.app_state where key = 'plan:index'"))[0].value);
const zeile = async (tag) => (await roh("select tag, deleted_at, version from public.plan_wochen where tag = $1", [tag]))[0];
const spiegel = async () => (await roh("select eintrag_id from public.plan_kv_index where quelle = 'plan:index' order by 1")).map((r) => r.eintrag_id);
const schreiben = (sub, tag) => alsKonto(sub, "select public.plan_woche_schreiben($1, $2::jsonb, '{}'::jsonb) r",
  [tag, JSON.stringify({ tag, monday: "2056-08-28T00:00:00.000Z", blocks: [] })]).then((r) => r[0].r);
const archivieren = (sub, tag) => alsKonto(sub, "select public.plan_woche_archivieren($1) r", [tag]).then((r) => r[0].r);
// La requête de contrôle de la fiche (= rendu 2vip), TEXTE EXACT.
const KONTROLLE_1 = `select tag, monday, deleted_at, (kopf is not null) as hat_kopf, version,
    (select count(*) from public.plan_bloecke b where b.woche_id = w.id) as kaesten,
    (select count(*) from public.schichten s where s.woche_id = w.id) as schichten
  from public.plan_wochen w where w.tag = '28.08-03.09.56';`;
const KONTROLLE_2 = `select key, length(value) as laenge, (value::jsonb -> 'blocks') as blocks from public.app_state where key = 'plan:week:28.08-03.09.56'
  union all select 'plan:index enthält 28.08-03.09.56', null, to_jsonb((value::jsonb) ? '28.08-03.09.56') from public.app_state where key = 'plan:index';`;

let D;
beforeAll(async () => {
  expect(MIGRATION, "la migration plan_woche_archivieren existe").toBeTruthy();
  G = (globalThis.__k4Rest = globalThis.__k4Rest || await import("../w4/_pglite-rest.js")).G;
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await roh("insert into auth.users (id, email) values ($1, 'admin@archiv.test'), ($2, 'gf@archiv.test')", [ADMIN, GF]);
  await roh("insert into public.profiles (id, email, role, drole) values ($1, 'admin@archiv.test', 'disposition', 'master'), ($2, 'gf@archiv.test', 'disposition', 'chefin')", [ADMIN, GF]);
  // l'état de la prod : miroir plan_index « an » (20261103170100), plan:index porte la semaine 2056
  await roh(`insert into public.app_config (key, value) values ('kv_spiegel', '{}'::jsonb) on conflict (key) do nothing`);
  await roh(`update public.app_config set value = value || '{"plan_index": "an"}' where key = 'kv_spiegel'`);
  await wocheAnlegen(NACHBAR, "2026-11-02");
  await wocheAnlegen(TAG, "2056-08-28");
  await roh("insert into public.app_state (key, value, version) values ('plan:index', $1, 3) on conflict (key) do update set value = excluded.value, version = 3", [JSON.stringify([NACHBAR, TAG])]);
  await serverKarte(AUS);
  G.sub = ADMIN;
  vi.stubGlobal("localStorage", { getItem: (k) => (lsMap.has(k) ? lsMap.get(k) : null), setItem: (k, v) => lsMap.set(k, String(v)),
    removeItem: (k) => lsMap.delete(k), key: (i) => [...lsMap.keys()][i] ?? null, get length() { return lsMap.size; } });
  vi.stubGlobal("navigator", { onLine: true });
  const win = { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage };
  Object.defineProperty(win, "storage", { configurable: true, get: () => win.__speicher, set: (v) => { win.__speicher = v; } });
  vi.stubGlobal("window", win);
  for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {});
  D = await geraetLaden();
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G && G.schliessen) await G.schliessen(); else if (G && G.db) await G.db.close(); });

describe("M2 · plan_woche_archivieren — une semaine archivée ne revient plus", { timeout: 300000 }, () => {
  it("la migration : SECURITY DEFINER, search_path figé, ni public ni anon, aucun DELETE, aucun trigger, Schalter non posé", async () => {
    const src = fs.readFileSync(path.join(MIG, MIGRATION), "utf8");
    expect(src.replace(/^--.*$/gm, ""), "aucune suppression").not.toMatch(/\bdelete\s+from\b|\btruncate\b|\bdrop\s+(table|policy|trigger)\b/i);
    expect(src.replace(/^--.*$/gm, ""), "aucun trigger").not.toMatch(/create\s+(or\s+replace\s+)?trigger/i);
    expect(src.replace(/^--.*$/gm, ""), "la migration n'allume pas l'interrupteur").not.toMatch(/update\s+public\.app_config/i);
    const f = (await roh(`select p.prosecdef, p.proconfig, has_function_privilege('anon', p.oid, 'execute') anon,
      has_function_privilege('authenticated', p.oid, 'execute') auth from pg_proc p where p.oid = 'public.plan_woche_archivieren(text)'::regprocedure`))[0];
    expect(f).toMatchObject({ prosecdef: true, anon: false, auth: true });
    expect(f.proconfig.join(",")).toContain("search_path=public, pg_temp");
    const def = (await roh("select pg_get_functiondef('public.plan_woche_schreiben(text,jsonb,jsonb)'::regprocedure) d"))[0].d;
    expect(def.split("/* 20261111429970").length - 1, "greffe posée une fois").toBe(1);
  });

  it("⓪ ROUGE — la prod : deleted_at posé à la main, la semaine REVIENT (index, copie KV, écrivain)", async () => {
    karte(D, AUS);
    await roh("update public.plan_wochen set deleted_at = now() where tag = $1", [TAG]);   // le geste « à la main » du constat 2vip
    const liste = await D.P.planungRepository.listWeeks();
    const w = await D.P.planungRepository.readWeek(TAG, { basis: false });
    const r = await schreiben(ADMIN, TAG);
    process.stdout.write("\n[ARCHIV] ⓪ prod (AUS) " + JSON.stringify({ liste, readWeek: !!w, schreiben: r && (r.code || r.ok) }) + "\n");
    expect(liste, "listWeeks : la semaine revient par plan:index").toContain(TAG);
    expect(w && w.tag, "readWeek : la semaine revient par la copie KV").toBe(TAG);
    expect(r && r.code, "plan_woche_schreiben : pas de refus nommé").not.toBe("woche_archiviert");
    await roh("update public.plan_wochen set deleted_at = null where tag = $1", [TAG]);
  });

  it("① AUS : la RPC refuse « Archivierung ist ausgeschaltet », rien n'est écrit, l'écrivain reste celui d'aujourd'hui", async () => {
    await serverKarte(AUS); karte(D, AUS);
    const vorher = { z: await zeile(TAG), i: await index() };
    const r = await archivieren(ADMIN, TAG);
    expect(r).toMatchObject({ ok: false, grund: "aus", meldung: "Archivierung ist ausgeschaltet" });
    expect(await zeile(TAG)).toEqual(vorher.z);
    expect(await index()).toEqual(vorher.i);
    expect((await roh("select count(*)::int n from public.event_log where typ = 'plan_woche.archiviert'"))[0].n).toBe(0);
    expect((await schreiben(ADMIN, TAG)).code, "écrivain inchangé sous AUS").not.toBe("woche_archiviert");
    // même une semaine archivée par un outil : sous AUS l'écrivain ne la refuse pas (mot pour mot la prod)
    await roh("update public.plan_wochen set deleted_at = now() where tag = $1", [TAG]);
    expect((await schreiben(ADMIN, TAG)).code).not.toBe("woche_archiviert");
    await roh("update public.plan_wochen set deleted_at = null where tag = $1", [TAG]);
    expect(await D.P.planungRepository.listWeeks(), "client AUS : comme la prod").toEqual([NACHBAR, TAG]);
  });

  it("② EIN : sans le droit plan.archivieren (Geschäftsführung) 42501, anon 42501 — rien n'est écrit", async () => {
    await serverKarte(EIN);
    // le droit : semé pour administrator SEUL, au catalogue serveur ; le juge le lit (pas de nom de rôle)
    expect((await roh("select array_agg(rolle::text order by rolle::text) r from public.role_permissions where permission = 'plan.archivieren'"))[0].r).toEqual(["administrator"]);
    expect((await roh("select art, gruppe, standard, unentziehbar from public.rechte_katalog where recht = 'plan.archivieren'"))[0])
      .toMatchObject({ art: "sonder", gruppe: "Planung", standard: ["master"], unentziehbar: ["master"] });
    const juge = (await roh("select pg_get_functiondef('public.plan_woche_archivieren(text)'::regprocedure) d"))[0].d;
    expect(juge).toContain("authorize('plan.archivieren')");
    expect(juge, "aucun nom de rôle dans le juge").not.toMatch(/'administrator'/);
    const gf = await fehler(archivieren(GF, TAG));
    expect(gf && gf.code).toBe("42501");
    expect(gf.message).toContain("plan.archivieren");
    const anon = await fehler(alsKonto(null, "select public.plan_woche_archivieren($1)", [TAG], "anon"));
    expect(anon && anon.code).toBe("42501");
    const ohne = await fehler(alsKonto(null, "select public.plan_woche_archivieren($1)", [TAG]));
    expect(ohne && ohne.code, "authenticated sans compte : 42501").toBe("42501");
    expect((await zeile(TAG)).deleted_at).toBeNull();
    expect(await index()).toEqual([NACHBAR, TAG]);
  });

  it("② EIN : Admin archive — deleted_at, plan:index et son miroir sans le tag (CAS +1), clé KV gardée, journal sans nom", async () => {
    await serverKarte(EIN); karte(D, EIN);
    const listeVorher = await D.P.planungRepository.listWeeks();   // l'appareil a lu l'index AVANT le geste
    expect(listeVorher).toEqual([NACHBAR, TAG]);
    expect(await spiegel()).toEqual(expect.arrayContaining([NACHBAR, TAG]));
    const v0 = (await roh("select version from public.app_state where key = 'plan:index'"))[0].version;
    // la commande EXACTE de la fiche, sous une session Admin (claims du compte Admin)
    const r = await alsKonto(ADMIN, "select public.plan_woche_archivieren('28.08-03.09.56') r").then((x) => x[0].r);
    expect(r).toMatchObject({ ok: true, tag: TAG, index_entfernt: true, index_version: Number(v0) + 1 });
    expect(r.deleted_at).toBeTruthy();
    expect((await zeile(TAG)).deleted_at).not.toBeNull();
    expect((await zeile(NACHBAR)).deleted_at, "la voisine intacte").toBeNull();
    expect(await index()).toEqual([NACHBAR]);
    expect(await spiegel(), "miroir plan_kv_index suivi (trg_95)").not.toContain(TAG);
    expect(await spiegel()).toContain(NACHBAR);
    expect((await roh("select count(*)::int n from public.app_state where key = $1", ["plan:week:" + TAG]))[0].n, "clé KV gardée").toBe(1);
    const log = await roh("select akteur, payload, akteur_name from public.event_log where typ = 'plan_woche.archiviert'");
    expect(log.length).toBe(1);
    expect(log[0]).toMatchObject({ akteur: ADMIN, akteur_name: null });
    expect(log[0].payload).toMatchObject({ tag: TAG, index_entfernt: true, kv_bleibt: true });
    expect((await roh("select count(*)::int n from public.event_log where typ = 'plan_wochen.update' and ref_id = (select id from public.plan_wochen where tag = $1)", [TAG]))[0].n, "audit du dépôt (trg_99_audit)").toBeGreaterThanOrEqual(1);
    expect((await roh("select public.kvs_plan_paritaet() p"))[0].p).toMatchObject({ ueberzaehlig: 0 });
  });

  it("③ EIN, le vrai client : listWeeks / readWeek / wochenLesen ne la montrent plus — même sur l'appareil qui avait l'ancien index", async () => {
    karte(D, EIN);
    expect(await D.P.planungRepository.listWeeks()).toEqual([NACHBAR]);
    expect(await D.P.planungRepository.readWeek(TAG, { basis: false }), "readWeek ne retombe pas sur la copie KV").toBeNull();
    expect(await D.P.wochenLesen([TAG, NACHBAR], { basis: false }).then((l) => l.map((w) => !!w)), "wochenLesen : la voisine se lit, l'archivée non").toEqual([false, true]);
    // l'ancien index encore dans plan:index (un outil l'y a remis) : listWeeks la retire quand même
    await roh("update public.app_state set value = $1, version = version + 1 where key = 'plan:index'", [JSON.stringify([NACHBAR, TAG])]);
    D.P._wocheArchivFuerBank();
    expect(await D.P.planungRepository.listWeeks(), "plan:index la porte, plan_wochen.deleted_at décide").toEqual([NACHBAR]);
    await roh("update public.app_state set value = $1, version = version + 1 where key = 'plan:index'", [JSON.stringify([NACHBAR])]);
    // un appareil neuf (rechargement)
    D = await geraetLaden(); karte(D, EIN);
    expect(await D.P.planungRepository.listWeeks()).toEqual([NACHBAR]);
    expect(await D.P.planungRepository.readWeek(TAG)).toBeNull();
  });

  it("③ EIN : persistAll (writeIndex avec l'écran périmé qui porte la semaine) ne la remet pas dans plan:index", async () => {
    karte(D, EIN);
    await D.S.sGet("plan:index", null);   // la base de l'appareil = l'index du serveur
    await D.P.planungRepository.writeIndex([NACHBAR, TAG, "09.11-15.11.26"]);   // App.jsx persistAll : d.weeks.map(w => w.tag)
    expect(await index()).toEqual([NACHBAR, "09.11-15.11.26"]);
    expect(await spiegel()).not.toContain(TAG);
  });

  it("③ EIN : l'écriture de la semaine archivée est refusée (woche_archiviert), rien n'est écrit", async () => {
    const r = await schreiben(ADMIN, TAG);
    expect(r).toMatchObject({ ok: false, code: "woche_archiviert", tag: TAG });
    const zr = await alsKonto(ADMIN, "select public.plan_woche_schreiben_zeile($1, $2::jsonb, '{}'::jsonb) r",
      [TAG, JSON.stringify({ tag: TAG, monday: "2056-08-28T00:00:00.000Z", blocks: [] })]).then((x) => x[0].r);
    expect(zr, "la porte _zeile passe par la même garde, sans copie KV").toMatchObject({ ok: false, code: "woche_archiviert", kv: "client" });
    const gf = await schreiben(GF, TAG);
    expect(gf && gf.code, "un planeur (plan.write) aussi").toBe("woche_archiviert");
    expect((await roh("select count(*)::int n from public.plan_bloecke b join public.plan_wochen w on w.id = b.woche_id where w.tag = $1", [TAG]))[0].n).toBe(0);
    expect((await zeile(TAG)).deleted_at, "toujours archivée").not.toBeNull();
    // la voisine s'écrit comme avant
    expect((await schreiben(ADMIN, NACHBAR)).code).not.toBe("woche_archiviert");
  });

  it("④ refus nommés : schon_archiviert, woche_fehlt, woche_nicht_leer (rien écrit)", async () => {
    expect(await archivieren(ADMIN, TAG)).toMatchObject({ ok: false, grund: "schon_archiviert" });
    expect(await archivieren(ADMIN, "01.01-07.01.99")).toMatchObject({ ok: false, grund: "woche_fehlt" });
    const voll = "05.10-11.10.26";
    await roh("insert into public.plan_wochen (tag, monday, kopf, source_key) values ($1, '2026-10-05', '{}'::jsonb, $2)", [voll, "plan:week:" + voll]);
    await roh("insert into public.app_state (key, value, version) values ($1, $2, 1)", ["plan:week:" + voll, JSON.stringify({ tag: voll, blocks: [{ titles: ["Nord"] }] })]);
    expect(await archivieren(ADMIN, voll)).toMatchObject({ ok: false, grund: "woche_nicht_leer" });
    expect((await zeile(voll)).deleted_at).toBeNull();
  });

  it("⑤ la requête de contrôle de la fiche : deleted_at posé, « enthält » = false, clé KV présente", async () => {
    const k1 = await roh(KONTROLLE_1);
    expect(k1.length).toBe(1);
    expect(k1[0]).toMatchObject({ tag: TAG, hat_kopf: true });
    expect(k1[0].deleted_at).not.toBeNull();
    expect(Number(k1[0].kaesten) + Number(k1[0].schichten)).toBe(0);
    const k2 = await roh(KONTROLLE_2);
    expect(k2.map((z) => z.key)).toEqual(["plan:week:" + TAG, "plan:index enthält 28.08-03.09.56"]);
    expect(k2[1].blocks).toBe(false);
    process.stdout.write("\n[ARCHIV] ⑤ contrôle " + JSON.stringify({ k1: k1[0], k2 }) + "\n");
  });

  it("⑥ rejeu de la migration : sans erreur, la greffe n'est pas posée deux fois, l'archive reste", async () => {
    const sql = fs.readFileSync(path.join(MIG, MIGRATION), "utf8");
    await G.db.exec(sql);
    await G.db.exec(sql);
    const def = (await roh("select pg_get_functiondef('public.plan_woche_schreiben(text,jsonb,jsonb)'::regprocedure) d"))[0].d;
    expect(def.split("/* 20261111429970").length - 1).toBe(1);
    expect((await zeile(TAG)).deleted_at).not.toBeNull();
    expect((await schreiben(ADMIN, TAG)).code).toBe("woche_archiviert");
  });

  it("⑦ retour arrière de la fiche (sans DELETE) : deleted_at := null, le tag revient par plan_index_setzen ; puis AUS", async () => {
    await roh("update public.plan_wochen set deleted_at = null where tag = '28.08-03.09.56'");
    const r = await alsKonto(ADMIN, `select public.plan_index_setzen('["28.08-03.09.56"]'::jsonb, null) r`).then((x) => x[0].r);
    expect(r).toMatchObject({ ok: true });
    expect(await index()).toContain(TAG);
    D.P._wocheArchivFuerBank();
    expect(await D.P.planungRepository.listWeeks()).toContain(TAG);
    expect((await schreiben(ADMIN, TAG)).code).not.toBe("woche_archiviert");
    await serverKarte(AUS); karte(D, AUS);
    expect((await archivieren(ADMIN, TAG)).grund).toBe("aus");
  });
});
