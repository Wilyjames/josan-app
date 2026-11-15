// ============================================================
//  M2.t-urgent · T14 (20261112431130) × GARDE T21 (20261112431170) — la garde
//  « semaine archivée » SURVIT dans tous les ordres (demande d'A.chef-train,
//  train 35, 12.11.2026).
//   N) ordre des numéros : 402100, 431130, 431170 ;
//   I) ordre inverse     : 402100, 431170, 431130 ;
//   R) rejeu de 431130 APRÈS 431170 (N puis 431130 encore une fois), sans
//      rejouer 431170 ensuite ; R2) le même, puis 431170 rejouée ;
//   I est aussi suivi d'un rejeu de 431170.
//  Pour chaque monde : une semaine archivée, réécrite par un client resté
//  ouvert (empreintes d'avant l'archivage), T14 AUS puis EIN → refus
//  woche_archiviert, rien n'est écrit, elle reste archivée ; et la greffe
//  « /* 20261112431170 » existe UNE fois (enveloppe + _monat_vorher).
//  Rouge avec l'ancienne 431130 (md5 c03790d0…) : T14_ALT=<chemin du fichier>
//  remplace 431130 par ce fichier → le monde R perd la garde (I tenait déjà :
//  la garde y vit dans _monat_vorher, que l'enveloppe appelle).
//  DONNÉES INVENTÉES. Aucun réseau, aucun navigateur.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { r32Base } from "../w4/_r32.js";
import { spielen, ohneSupabaseExtension } from "../bugs947/l15/_pglite-dekor.js";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

const T14 = "20261112431130_m2_t14_plan_monat_zu_server.sql";
const G21 = "20261112431170_m2_t21_archivierte_woche_schreibschutz.sql";
// ACTE A.mig 15.11.2026 (hotfix 20261113433840, ordre du propriétaire : archivage des semaines retiré) : ce banc
// prouve l'ANCIENNE garde / l'ancien geste T21 ; son monde écarte donc 433840 (le retrait est prouvé par
// src/__tests__/a-mig-1115/archiv-weg-pglite.test.js). Aucune assertion changée.
const ARCHIV_WEG = "20261113433840_archiv_weg_plan_woche.sql";
const ALT = process.env.T14_ALT || "";
const t14Spielen = (db) => (ALT ? db.exec(ohneSupabaseExtension(fs.readFileSync(ALT, "utf8"))) : spielen(db, T14));

const ADMIN = "00000000-0000-4000-8000-0000000f2170";
const tag = (p, d) => ["07:00-16:00", `Kunde ${p}`, `A-${p}${d}`, "", "", "", "", "", "", "", "", "", "", `sid-${p}-${d}`];
const kasten = (p) => ({ t: Array.from({ length: 7 }, () => `Baustelle ${p}`), a: `Teststraße ${p}`,
  d: Array.from({ length: 7 }, (_, d) => tag(p, d)), p: [Array.from({ length: 7 }, () => ["Helfer", `Person ${p}`, ""])], m: [] });

async function welt(db) {
  await db.query("insert into auth.users (id, email) values ($1, 'admin@g21.test') on conflict do nothing", [ADMIN]);
  await db.query("insert into public.profiles (id, email, role, drole) values ($1, 'admin@g21.test', 'disposition', $2) on conflict (id) do nothing", [ADMIN, ROLLE_ZU_DROLE.administrator]);
  await db.query(`insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing`);
  await db.query(`update public.app_config set value = value || '{"planung:woche_archivieren":"an"}'::jsonb where key = 'read_from'`);
  await db.query(`insert into public.app_state (key, value, version) values ('state:monatsabschluss', $1, 1)
    on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [JSON.stringify({ "2026-11": { status: "offen" } })]);
}
const t14 = (db, an) => db.query(`update public.app_config set value = (value - 'planung:monat_zu_server') || $1::jsonb where key = 'read_from'`,
  [JSON.stringify(an ? { "planung:monat_zu_server": "ein" } : {})]);
async function als(db, sql, p) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: ADMIN, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return (await db.query(sql, p)).rows[0]; }
  finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const schreiben = (db, t, w, g) => als(db, "select public.plan_woche_schreiben($1, $2, $3) r", [t, JSON.stringify(w), g ? JSON.stringify(g) : null]).then((x) => x.r);
const zustand = async (db, t) => (await db.query(`select w.deleted_at is not null archiviert,
    (select coalesce(string_agg(s.roh ->> 0, ',' order by b.block_index, s.wochentag), '') from public.schichten s
       join public.plan_bloecke b on b.id = s.block_id where b.woche_id = w.id) uhrzeiten
  from public.plan_wochen w where w.tag = $1`, [t])).rows[0];
const greffen = async (db) => (await db.query(`select coalesce(string_agg(pg_get_functiondef(p::regprocedure), E'\n'), '') d
  from unnest(array[to_regprocedure('public.plan_woche_schreiben(text,jsonb,jsonb)'),
                    to_regprocedure('public.plan_woche_schreiben_monat_vorher(text,jsonb,jsonb)')]) p where p is not null`))
  .rows[0].d.split("/* 20261112431170").length - 1;

const WELTEN = [
  ["N) 402100, 431130, 431170 (ordre des numéros)", async () => { const db = await r32Base({ ohne: [T14, G21, ARCHIV_WEG] }); await t14Spielen(db); await spielen(db, G21); return db; }],
  ["I) 402100, 431170, 431130 (ordre inverse), puis 431170 rejouée", async () => { const db = await r32Base({ ohne: [T14, G21, ARCHIV_WEG] }); await spielen(db, G21); await t14Spielen(db); await spielen(db, G21); return db; }],
  ["R) ordre des numéros, puis 431130 rejouée (sans rejouer 431170 après)", async () => { const db = await r32Base({ ohne: [T14, G21, ARCHIV_WEG] }); await t14Spielen(db); await spielen(db, G21); await t14Spielen(db); return db; }],
  ["R2) ordre des numéros, puis 431130 rejouée, puis 431170 rejouée", async () => { const db = await r32Base({ ohne: [T14, G21, ARCHIV_WEG] }); await t14Spielen(db); await spielen(db, G21); await t14Spielen(db); await spielen(db, G21); return db; }],
];

for (const [name, aufbau] of WELTEN) {
  describe(name, () => {
    let db;
    beforeAll(async () => { db = await aufbau(); await welt(db); }, 300000);
    afterAll(async () => { if (db) await db.close(); });

    it("la greffe « /* 20261112431170 » existe une fois (enveloppe + _monat_vorher)", async () => {
      expect(await greffen(db)).toBe(1);
    });

    for (const an of [false, true]) {
      it(`semaine archivée, client resté ouvert, T14 ${an ? "EIN" : "AUS"} : woche_archiviert, rien n'est écrit, elle reste archivée`, async () => {
        const T = `g21-${an ? "ein" : "aus"}`;
        await t14(db, false);
        expect(await schreiben(db, T, { monday: "2026-11-02", blocks: [kasten("A")] }, null)).toMatchObject({ ok: true });
        const l = await als(db, "select public.plan_woche_lesen($1) r", [T]).then((x) => x.r);
        expect(await als(db, "select public.plan_woche_archivieren($1, 'Test') r", [T]).then((x) => x.r)).toMatchObject({ ok: true });
        const vor = await zustand(db, T);
        await t14(db, an);
        const w = { ...l.woche, blocks: [kasten("NEU")] };
        const r = await schreiben(db, T, w, l.gelesen);
        expect(r, JSON.stringify(r)).toMatchObject({ ok: false, code: "woche_archiviert" });
        expect(await zustand(db, T)).toEqual(vor);
        expect(vor.archiviert).toBe(true);
      });
    }
  });
}
