// ============================================================
//  A.mig 11.11.2026 — 20261111430000 : une Schicht ajoutée APRÈS l'envoi ne se
//  confirme pas, même son jour passé (interrupteur schicht:nach_versand_streng).
//  Fixture : celle du banc hotfix-0611-rpc-woche (KW 46, envoi 06.11 18:00Z ;
//  mardi et jeudi datés après l'envoi). Le banc ne dépend PAS du jour joué :
//  l'attendu se lit sur le juge sans l'exception (p_heute 1900-01-01).
//   ① AUS : exactement le comportement d'avant (accepté ssi le juge du jour dit ok) ;
//   ② AN : schicht_bestaetigen(mardi) refusé 42501, lundi accepté ; semaine non
//      envoyée refusée ; woche_bestaetigen ne confirme que lundi, mercredi, vendredi–dimanche ;
//   ③ AN : refus et pendeln inchangés ; ④ rejouable ×2, aucun DELETE, grants service_role.
// ============================================================
import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { wKey } from "../../modules/bestaetigung/logic.js";
import { packWeek } from "../../lib/woche.js";
const DATEI = "20261111430000_schicht_nach_versand_auch_vergangen.sql";
const SQL = fs.readFileSync(path.join(MIG, DATEI), "utf8");
const MA = "00000000-0000-4000-8000-00000000a001";
const KONTO = "00000000-0000-4000-8000-00000000a0a1";
const NAME = "Anna  Muster";   //  double espace : la clé passe par namensSchluessel
const BAU = "00000000-0000-4000-8000-00000000b001";

//  KW 46 (09.11–15.11.2026), monday tel que la base le porte (UTC).
const TAG = "09.11-15.11.26";
const MONTAG = "2026-11-08T23:00:00.000Z";
const DATUM = (d) => `2026-11-${String(9 + d).padStart(2, "0")}`;
const ENVOI = "2026-11-06T18:00:00.000Z";

//  La semaine : Anna lundi→dimanche ; stand.am : mardi APRÈS l'envoi (ajoutée),
//  mercredi AVANT, jeudi APRÈS (et sera « passé » selon le jour joué).
const STAND = { 1: "2026-11-07T09:00:00.000Z", 2: "2026-11-05T09:00:00.000Z", 3: "2026-11-07T10:00:00.000Z" };
function woche() {
  const b = { titles: Array(7).fill("Baustelle Muster"), addr: "", rechnr: "",
    days: Array(7).fill(null).map((_, d) => ({ uhrzeit: "07:00-15:00", sid: `s${d}`,
      ...(STAND[d] ? { stand: { am: STAND[d], von: "dispo" } } : {}) })),
    pers: [{ perDay: Array(7).fill(null).map(() => ({ funktion: "SAS", gemeldet: NAME, abgerechnet: "", auto: "" })) }],
    mat: [] };
  return { tag: TAG, monday: MONTAG, blocks: [b] };
}

async function welt({ mitFix = true, zweimal = false } = {}) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (mitFix || f !== DATEI) await spielen(db, f);
  if (mitFix && zweimal) await spielen(db, DATEI);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.query("insert into public.mitarbeiter (id, name) values ($1, $2)", [MA, NAME]);
  await db.query("insert into auth.users (id, email) values ($1, 'anna@hotfix.test')", [KONTO]);
  await db.query("insert into public.profiles (id, email, role) values ($1, 'anna@hotfix.test', 'mitarbeiter')", [KONTO]);
  await db.query("update public.profiles set mitarbeiter_uuid = $2 where id = $1", [KONTO, MA]);
  await db.query("insert into public.baustellen (id, name) values ($1, 'Baustelle Muster')", [BAU]);
  await db.query("insert into public.app_state (key, value) values ($1, $2)", ["plan:week:" + TAG, JSON.stringify(packWeek(woche()))]);
  for (let d = 0; d < 7; d++) {
    const s = await db.query(`insert into public.schichten (baustelle_id, datum, von, bis, source_key)
      values ($1, $2, '07:00', '15:00', $3) returning id`, [BAU, DATUM(d), `plan:${TAG}:b0:t${d}`]);
    await db.query("insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2)", [s.rows[0].id, MA]);
  }
  return db;
}
const setzeWa = (db, ws) => db.query(`insert into public.app_state (key, value) values ('state:wa', $1)
  on conflict (key) do update set value = excluded.value`, [JSON.stringify(ws)]);
async function alsMa(db, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTO, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
const bestaetigtTage = async (db) => (await db.query(`select extract(isodow from s.datum)::int - 1 as d
  from public.zuweisungen z join public.schichten s on s.id = z.schicht_id
  where z.status = 'bestaetigt' order by 1`)).rows.map((r) => r.d);

//  Le client, pour une case : confirmable ssi envoyée ET visible.
const jsBestaetigbar = (w, d, ws, heute) =>
  schichtFreigegeben({ tag: w.tag, monday: w.monday, name: NAME, waState: ws, heute })
  && zelleBestaetigbar({ week: w, block: w.blocks[0], d, zellName: NAME, waState: ws, heute });


const schalter = (db, an) => db.query(`insert into public.app_config (key, value) values ('read_from', $1)
  on conflict (key) do update set value = (case when jsonb_typeof(public.app_config.value) = 'object' then public.app_config.value else '{}'::jsonb end - 'schicht:nach_versand_streng') || $1::jsonb`,
  [JSON.stringify(an ? { "schicht:nach_versand_streng": "an" } : {})]);
const ws = { [wKey(TAG, "Anna Muster")]: ENVOI };
const zuweisung = async (db, d) => (await db.query(`select z.id from public.zuweisungen z join public.schichten s on s.id = z.schicht_id
  where s.source_key = $1`, [`plan:${TAG}:b0:t${d}`])).rows[0].id;
const direkt = (db, d) => alsMa(db, async () => db.query("select public.schicht_bestaetigen($1) as r", [await zuweisung(db, d)]));
const sicht = async (db, d, h) => (await db.query("select public.schicht_sicht_fuer_ma($1, $2, $3::date) v", [`plan:${TAG}:b0:t${d}`, MA, h])).rows[0].v;

describe("20261111430000 · interrupteur schicht:nach_versand_streng", () => {
  it("le décor : sans l'exception du jour passé, mardi et jeudi sont « nach_versand », les 5 autres « ok »", async () => {
    const db = await welt();
    await setzeWa(db, ws);
    const r = []; for (let d = 0; d < 7; d++) r.push(await sicht(db, d, "1900-01-01"));
    expect(r).toEqual(["ok", "nach_versand", "ok", "nach_versand", "ok", "ok", "ok"]);
  }, 120000);
  it("① AUS (défaut) : comme avant — mardi accepté SSI le juge du jour dit ok (jour passé)", async () => {
    const db = await welt();
    await setzeWa(db, ws);
    const heuteOk = (await sicht(db, 1, null)) === "ok";
    if (heuteOk) { await direkt(db, 1); expect(await bestaetigtTage(db)).toEqual([1]); }
    else await expect(direkt(db, 1)).rejects.toThrow(/noch nicht gesendet/);
  }, 120000);
  it("② AN : schicht_bestaetigen(mardi) refusé 42501, quel que soit le jour ; lundi accepté", async () => {
    const db = await welt();
    await setzeWa(db, ws);
    await schalter(db, true);
    await expect(direkt(db, 1)).rejects.toMatchObject({ code: "42501" });
    await expect(direkt(db, 3)).rejects.toMatchObject({ code: "42501" });
    await direkt(db, 0);
    expect(await bestaetigtTage(db)).toEqual([0]);
    await setzeWa(db, {});
    await expect(direkt(db, 2)).rejects.toThrow(/noch nicht gesendet/);
  }, 120000);
  it("② AN : woche_bestaetigen ne confirme que les cases envoyées (lundi, mercredi, vendredi–dimanche)", async () => {
    const db = await welt();
    await setzeWa(db, ws);
    await schalter(db, true);
    await alsMa(db, () => db.query("select public.woche_bestaetigen(2026, 46)"));
    expect(await bestaetigtTage(db)).toEqual([0, 2, 4, 5, 6]);
  }, 120000);
  it("② AN, UPDATE direct de zuweisungen par le MA (PostgREST, trg_05) : mardi refusé", async () => {
    const db = await welt();
    await setzeWa(db, ws);
    await schalter(db, true);
    const id = await zuweisung(db, 1);
    await expect(alsMa(db, () => db.query("update public.zuweisungen set status = 'bestaetigt' where id = $1", [id]))).rejects.toMatchObject({ code: "42501" });
    expect(await bestaetigtTage(db)).toEqual([]);
  }, 120000);
  it("③ AN : le refus (abgelehnt) d'une case envoyée reste possible", async () => {
    const db = await welt();
    await setzeWa(db, ws);
    await schalter(db, true);
    await alsMa(db, async () => db.query("select public.schicht_ablehnen($1, 'krank')", [await zuweisung(db, 0)]));
    expect((await db.query("select count(*)::int n from public.zuweisungen where status = 'abgelehnt'")).rows[0].n).toBe(1);
  }, 120000);
  it("④ rejouable ×2 (mêmes corps) ; aucun DELETE ; les trois fonctions sans EXECUTE client", async () => {
    const db = await welt({ zweimal: true });
    const SQL = fs.readFileSync(path.join(MIG, DATEI), "utf8");
    expect(SQL).not.toMatch(/^\s*delete\s/im);
    for (const f of ["schicht_nach_versand_streng_an()", "schicht_antwort_richter(text, uuid, public.zuweisung_status)", "schicht_bestaetigbar_fuer_ma(text, uuid, date)"])
      expect(SQL, f).toContain(`revoke all on function public.${f} from public, anon, authenticated;`);
    for (const f of ["schicht_nach_versand_streng_an", "schicht_antwort_richter", "schicht_bestaetigbar_fuer_ma"]) {
      const acl = (await db.query("select proacl::text a from pg_proc where proname = $1", [f])).rows[0].a;
      expect(acl, f).not.toMatch(/authenticated=|anon=/);
    }
  }, 120000);
});
