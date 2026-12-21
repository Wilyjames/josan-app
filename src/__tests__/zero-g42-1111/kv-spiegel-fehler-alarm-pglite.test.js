// ============================================================
//  K4 G42 (AUDIT-1111, docs/AUDIT-1111/serveur.md:85) — kv_spiegel_fehler SANS ALARME.
//  Migration 20261113433230_g42_kv_spiegel_fehler_alarm.sql, PGlite, TOUTES les migrations.
//  DONNÉES INVENTÉES.
//   ① AUS (défaut) : une vraie erreur de miroir naît (state:lnanfragen, statut hors
//     liste → 23514) ; l'alarme rend « aus », aucune cloche, la mémoire ne bouge pas —
//     le rouge de l'audit tel quel (personne n'est prévenu)
//   ② EIN : deux erreurs miroir provoquées → UNE alarme agrégée (même quelle_id),
//     chez chefin et l'Administrator (glocke_empfaenger), pas chez Verwaltung ; texte
//     sans valeur ni message Postgres ; rien n'est supprimé de kv_spiegel_fehler
//   ③ 2e passage sans nouvelle erreur → pas de 2e alarme ; nouvelle erreur → nouvelle
//     alarme (une seule, comptant la nouvelle seule)
//   ④ table vidée (sortie d'usine) → la mémoire repart de 0, la nouvelle erreur sonne
//   ⑤ droits : authenticated / anon ne peuvent ni appeler ni lire la mémoire
//   ⑥ rejeu de la migration : rien ne change (mémoire, cloches)
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";

const MIGRATION = "20261113433230_g42_kv_spiegel_fehler_alarm.sql";
const CHEFIN = "00000000-0000-4000-8000-000000042001";
const ADMIN = "00000000-0000-4000-8000-000000042002";
const VERW = "00000000-0000-4000-8000-000000042003";

let db;
const q = async (sql, p = []) => (await db.query(sql, p)).rows;
const eins = async (sql, p = []) => (await q(sql, p))[0];
let version = 90000;
const fehlerMiroir = async (id) => {
  version += 1;
  await db.query(`insert into public.app_state (key, value, version) values ('state:lnanfragen', $1, $2)
    on conflict (key) do update set value = excluded.value, version = excluded.version`,
  [JSON.stringify([{ id, key: "G42|" + id, status: "ouvert" }]), version]);
};
const fehlerZahl = async () => (await eins("select count(*)::int n from public.kv_spiegel_fehler")).n;
const alarm = async () => (await eins("select public.kv_spiegel_fehler_alarm() r")).r;
const glocken = () => q(`select empfaenger_id, quelle_id, titel, text, an, typ, prioritaet::text p
  from public.notifications where typ = 'kv_spiegel_fehler' order by created_at, empfaenger_id`);
const stand = () => eins("select letzte_id::int, letzte_anzahl from public.kv_spiegel_fehler_alarm_stand where id = 1");
const schalter = (wert) => db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || $1::jsonb`,
[JSON.stringify({ "kv.spiegel_fehler_alarm": wert })]);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'c@g42.test'), ($2, 'a@g42.test'), ($3, 'v@g42.test')", [CHEFIN, ADMIN, VERW]);
  await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, 'c@g42.test', 'disposition', 'chefin', 'Clara Probe', true)", [CHEFIN]);
  await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, 'a@g42.test', 'disposition', 'master', 'Adam Probe', true)", [ADMIN]);
  await q("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, 'v@g42.test', 'disposition', 'verwaltung', 'Vera Probe', true)", [VERW]);
  // le miroir LN-Anfragen allumé : une fiche hors liste y échoue (23514), comme au banc e8
  await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', '{"lnanfragen":"an"}'::jsonb)
    on conflict (key) do update set value = public.app_config.value || '{"lnanfragen":"an"}'::jsonb`);
}, 600000);
afterAll(async () => { await db?.close(); });

describe("G42 — alarme agrégée de kv_spiegel_fehler", () => {
  it("① AUS : l'erreur miroir naît, l'alarme rend « aus », aucune cloche, la mémoire ne bouge pas", async () => {
    const vor = await fehlerZahl();
    const s0 = await stand();
    await fehlerMiroir("g42-a");
    expect(await fehlerZahl()).toBe(vor + 1);
    expect((await eins("select sqlstate from public.kv_spiegel_fehler order by id desc limit 1")).sqlstate).toBe("23514");
    expect(await alarm()).toEqual({ ergebnis: "aus" });
    await schalter("aus");
    expect(await alarm()).toEqual({ ergebnis: "aus" });
    expect(await glocken()).toEqual([]);
    expect(await stand()).toEqual(s0);
  });

  it("② EIN : deux erreurs miroir → UNE alarme agrégée chez chefin et Administrator, sans valeur ; rien supprimé", async () => {
    await schalter("ein");
    await fehlerMiroir("g42-b");
    const n = await fehlerZahl();
    const r = await alarm();
    expect(r.ergebnis).toBe("alarm");
    expect(r.neu).toBe(2);                         // g42-a (posée sous AUS) et g42-b
    expect(r.glocken).toBe(2);
    const g = await glocken();
    expect(g.map((x) => x.empfaenger_id).sort()).toEqual([CHEFIN, ADMIN].sort());
    expect(new Set(g.map((x) => x.quelle_id)).size).toBe(1);
    expect(g[0].quelle_id).toMatch(/^kv-spiegel-fehler:\d+$/);
    expect(g[0]).toMatchObject({ an: "dispo:chefin", typ: "kv_spiegel_fehler", p: "wichtig", titel: "KV-Spiegel: 2 Fehler" });
    expect(g[0].text).toMatch(/^2 Fehler zwischen \d\d\.\d\d\.\d{4} \d\d:\d\d und \d\d\.\d\d\.\d{4} \d\d:\d\d\. Bereiche: lnanfragen ×2\. Codes: 23514 ×2\.$/);
    expect(g[0].text).not.toMatch(/g42-|ouvert|G42\|/);
    expect(await fehlerZahl()).toBe(n);           // ne supprime rien
    expect((await stand()).letzte_anzahl).toBe(2);
  });

  it("③ 2e passage sans nouvelle erreur → pas de 2e alarme ; nouvelle erreur → nouvelle alarme", async () => {
    const s = await stand();
    expect(await alarm()).toEqual({ ergebnis: "still", neu: 0 });
    expect((await glocken()).length).toBe(2);
    expect((await stand()).letzte_id).toBe(s.letzte_id);
    await fehlerMiroir("g42-c");
    const r = await alarm();
    expect(r).toMatchObject({ ergebnis: "alarm", neu: 1, glocken: 2 });
    const g = await glocken();
    expect(g.length).toBe(4);
    expect(new Set(g.map((x) => x.quelle_id)).size).toBe(2);
    expect(g.filter((x) => x.quelle_id === r.quelle).every((x) => x.titel === "KV-Spiegel: 1 Fehler")).toBe(true);
    expect(await alarm()).toEqual({ ergebnis: "still", neu: 0 });
  });

  it("④ table vidée (sortie d'usine) : la mémoire repart de 0, la nouvelle erreur sonne", async () => {
    await db.exec("truncate public.kv_spiegel_fehler restart identity");
    await fehlerMiroir("g42-d");
    const r = await alarm();
    expect(r).toMatchObject({ ergebnis: "alarm", neu: 1 });
    expect((await stand()).letzte_id).toBe(1);
  });

  it("⑤ droits : authenticated et anon ne peuvent ni appeler ni lire la mémoire ; aucun droit d'exécution public", async () => {
    for (const rolle of ["authenticated", "anon"]) {
      await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: CHEFIN, role: rolle })]);
      await db.exec(`set role ${rolle}`);
      try {
        let code = null;
        try { await db.query("select public.kv_spiegel_fehler_alarm()"); } catch (e) { code = e.code; }
        expect(code).toBe("42501");
        let n = null;
        try { n = (await db.query("select count(*)::int n from public.kv_spiegel_fehler_alarm_stand")).rows[0].n; } catch (e) { n = e.code; }
        expect([0, "42501"]).toContain(n);
      } finally {
        await db.exec("reset role");
        await db.query("select set_config('request.jwt.claims', '', false)");
      }
    }
    const p = await eins(`select p.prosecdef d, p.proconfig c,
        has_function_privilege('authenticated', p.oid, 'execute') a,
        has_function_privilege('anon', p.oid, 'execute') n,
        has_function_privilege('service_role', p.oid, 'execute') s
      from pg_proc p where p.oid = 'public.kv_spiegel_fehler_alarm()'::regprocedure`);
    expect(p).toEqual({ d: true, c: ["search_path=\"\""], a: false, n: false, s: false });
    expect((await eins("select relrowsecurity r from pg_class where oid = 'public.kv_spiegel_fehler_alarm_stand'::regclass")).r).toBe(true);
    expect((await eins("select klasse from public.tabellen_klassen where tabelle = 'kv_spiegel_fehler_alarm_stand'")).klasse).toBe("system");
  });

  it("⑥ rejeu de la migration : mémoire et cloches inchangées, l'alarme reste muette", async () => {
    const s = await stand();
    const g = (await glocken()).length;
    await spielen(db, MIGRATION);
    expect(await stand()).toEqual(s);
    expect(await alarm()).toEqual({ ergebnis: "still", neu: 0 });
    expect((await glocken()).length).toBe(g);
  });
});
