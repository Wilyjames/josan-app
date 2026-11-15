// ============================================================
//  M2.t-urgent · PREUVE D'UNION T14 (20261112431130) × T21 (20261112402100,
//  archivage d'une semaine, read_from["planung:woche_archivieren"] = "an").
//  Branche m2/t14-union-t21-1112 (merges seulement).
//  T21 ne touche pas plan_woche_schreiben : la question est donc « l'enveloppe
//  T14 change-t-elle le sort d'une semaine archivée ? ». Réponse attendue : non.
//   a) 402100 puis 431130 (l'ordre des numéros) et b) 431130 puis 402100 :
//     · une semaine archivée par plan_woche_archivieren, réécrite par
//       plan_woche_schreiben : la réponse et l'état (deleted_at, Kästen) sont
//       les MÊMES avec T14 EIN qu'avec T14 AUS (= la fonction d'avant) — T14
//       ne rend écrivable rien de ce que la prod refuse, et la semaine RESTE
//       archivée si la prod la laisse archivée ;
//     · un mois clos sur une semaine archivée : T14 EIN refuse
//       (monat_geschlossen), rien n'est écrit, la semaine reste archivée ;
//     · le retour arrière de T14 (drop + rename) ne casse pas l'archivage.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { r32Base } from "../w4/_r32.js";
import { spielen } from "../bugs947/l15/_pglite-dekor.js";
import { ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";

const T14 = "20261112431130_m2_t14_plan_monat_zu_server.sql";
const T21 = "20261112402100_t21_plan_woche_archivieren.sql";
// ACTE A.mig 15.11.2026 (hotfix 20261113433840, ordre du propriétaire : archivage des semaines retiré) : ce banc
// prouve l'ANCIENNE garde / l'ancien geste T21 ; son monde écarte donc 433840 (le retrait est prouvé par
// src/__tests__/a-mig-1115/archiv-weg-pglite.test.js). Aucune assertion changée.
const ARCHIV_WEG = "20261113433840_archiv_weg_plan_woche.sql";
const ADMIN = "00000000-0000-4000-8000-0000000f2100";
const tag = (p, d) => ["07:00-16:00", `Kunde ${p}`, `A-${p}${d}`, "", "", "", "", "", "", "", "", "", "", `sid-${p}-${d}`];
const kasten = (p) => ({ t: Array.from({ length: 7 }, () => `Baustelle ${p}`), a: `Teststraße ${p}`,
  d: Array.from({ length: 7 }, (_, d) => tag(p, d)), p: [Array.from({ length: 7 }, () => ["Helfer", `Person ${p}`, ""])], m: [] });

async function welt(db) {
  await db.query("insert into auth.users (id, email) values ($1, 'admin@t21u.test') on conflict do nothing", [ADMIN]);
  await db.query("insert into public.profiles (id, email, role, drole) values ($1, 'admin@t21u.test', 'disposition', $2) on conflict (id) do nothing", [ADMIN, ROLLE_ZU_DROLE.administrator]);
  await db.query(`insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing`);
  await db.query(`update public.app_config set value = value || '{"planung:woche_archivieren":"an"}'::jsonb where key = 'read_from'`);
}
const t14 = (db, an) => db.query(`update public.app_config set value = (value - 'planung:monat_zu_server') || $1::jsonb where key = 'read_from'`,
  [JSON.stringify(an ? { "planung:monat_zu_server": "ein" } : {})]);
const monat = (db, status) => db.query(`insert into public.app_state (key, value, version) values ('state:monatsabschluss', $1, 1)
  on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [JSON.stringify({ "2026-10": { status } })]);
async function als(db, sql, p) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: ADMIN, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return (await db.query(sql, p)).rows[0]; }
  finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const schreiben = (db, t, w, g) => als(db, "select public.plan_woche_schreiben($1, $2, $3) r", [t, JSON.stringify(w), g ? JSON.stringify(g) : null]).then((x) => x.r);
const archivieren = (db, t) => als(db, "select public.plan_woche_archivieren($1, 'Test') r", [t]).then((x) => x.r);
const zustand = async (db, t) => (await db.query(`select w.deleted_at is not null archiviert,
    (select count(*)::int from public.plan_bloecke b where b.woche_id = w.id) bloecke,
    (select coalesce(string_agg(s.roh ->> 0, ',' order by b.block_index, s.wochentag), '') from public.schichten s
       join public.plan_bloecke b on b.id = s.block_id where b.woche_id = w.id) uhrzeiten
  from public.plan_wochen w where w.tag = $1`, [t])).rows[0];
/** Ce que la réponse dit, sans ce qui dépend de l'identité de la semaine (tag, empreintes). */
const kern = (r) => ({ ok: r && r.ok, code: r && (r.code || null) });

async function archivierteWoche(db, t, monday) {
  await monat(db, "offen");
  expect(await schreiben(db, t, { monday, blocks: [kasten("A")] }, null)).toMatchObject({ ok: true });
  const l = await als(db, "select public.plan_woche_lesen($1) r", [t]).then((x) => x.r);
  const a = await archivieren(db, t);
  expect(a, JSON.stringify(a)).toMatchObject({ ok: true });
  expect((await zustand(db, t)).archiviert).toBe(true);
  return l;   // la semaine et ses empreintes lues AVANT l'archivage (un client resté ouvert)
}

function faelle(name, aufbau) {
  describe(name, () => {
    let db;
    beforeAll(async () => { db = await aufbau(); await welt(db); }, 300000);
    afterAll(async () => { if (db) await db.close(); });

    for (const [art, mitGelesen] of [["sans empreintes", false], ["avec les empreintes d'avant l'archivage", true]]) {
      it(`semaine archivée (mois ouvert), ${art} : T14 EIN = T14 AUS, réponse et état`, async () => {
        const T = mitGelesen ? "g" : "n";
        const la = await archivierteWoche(db, `u21-aus-${T}`, "2026-11-02");
        const le = await archivierteWoche(db, `u21-ein-${T}`, "2026-11-02");
        const neu = (l) => ({ ...l.woche, blocks: [kasten("NEU")] });
        await t14(db, false); const rAus = await schreiben(db, `u21-aus-${T}`, neu(la), mitGelesen ? la.gelesen : null);
        await t14(db, true); const rEin = await schreiben(db, `u21-ein-${T}`, neu(le), mitGelesen ? le.gelesen : null);
        expect(kern(rEin), `AUS ${JSON.stringify(kern(rAus))}`).toEqual(kern(rAus));
        expect(await zustand(db, `u21-ein-${T}`)).toEqual(await zustand(db, `u21-aus-${T}`));
        process.stdout.write(`\n[UNION-T21 ${name}] ${art} : ${JSON.stringify({ reponse: kern(rEin), etat: await zustand(db, `u21-ein-${T}`) })}\n`);
      });
    }

    for (const [art, mitGelesen] of [["sans empreintes", false], ["avec les empreintes d'avant l'archivage", true]]) {
      it(`mois clos sur une semaine archivée, ${art} : T14 EIN refuse, rien n'est écrit, elle reste archivée`, async () => {
        const T = `u21-zu-${mitGelesen ? "g" : "n"}`;
        const l = await archivierteWoche(db, T, "2026-10-26");
        await monat(db, "geschlossen");
        await t14(db, true);
        const vor = await zustand(db, T);
        const w = structuredClone(l.woche); w.blocks[0].d[0][0] = "05:00-23:00";
        const r = await schreiben(db, T, w, mitGelesen ? l.gelesen : null);
        expect(r.ok, JSON.stringify(r)).toBe(false);
        // 431170 (chef-serveur-2) refuse toute écriture sur une semaine archivée : woche_archiviert est aussi un refus juste.
        expect(["erst_lesen", "monat_geschlossen", "woche_archiviert"]).toContain(r.code);
        expect(await zustand(db, T)).toEqual(vor);
        expect(vor.archiviert).toBe(true);
        process.stdout.write(`\n[UNION-T21 ${name}] mois clos, ${art} : ${r.code}\n`);
      });
    }

    it("retour arrière de T14 (drop + rename) : l'archivage marche encore", async () => {
      await db.exec(`drop trigger if exists trg_14_plan_week_monat_zu on public.app_state;
        drop trigger if exists trg_14_plan_week_monat_zu_weg on public.app_state;
        drop function public.plan_woche_schreiben(text, jsonb, jsonb);
        alter function public.plan_woche_schreiben_monat_vorher(text, jsonb, jsonb) rename to plan_woche_schreiben;
        grant execute on function public.plan_woche_schreiben(text, jsonb, jsonb) to authenticated, service_role;`);
      await archivierteWoche(db, "u21-rb", "2026-11-02");
    });
  });
}

faelle("a) 402100 puis 431130", () => r32Base({ ohne: [ARCHIV_WEG] }));
faelle("b) 431130 puis 402100", async () => { const db = await r32Base({ ohne: [T21, T14, ARCHIV_WEG] }); await spielen(db, T14); await spielen(db, T21); return db; });
