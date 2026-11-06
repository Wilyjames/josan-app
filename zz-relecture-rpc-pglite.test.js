import { describe, it, expect, beforeAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";
import { schichtFreigegeben, zelleSichtbar } from "../planSenden.js";
import { wKey } from "../../bestaetigung/logic.js";
import { packWeek, unpackWeek } from "../../../lib/woche.js";

const MA = "00000000-0000-4000-8000-00000000a001", KONTO = "00000000-0000-4000-8000-00000000a0a1";
const BAU = "00000000-0000-4000-8000-00000000b001";
let db;
const week = (tag, monday, zell, stand = {}, bloecke = 1) => ({ tag, monday, blocks: Array(bloecke).fill(0).map(() => ({
  titles: Array(7).fill("B"), addr: "", rechnr: "", mat: [],
  days: Array(7).fill(null).map((_, d) => ({ uhrzeit: "07:00-15:00", sid: `s${d}`, ...(stand[d] ? { stand: { am: stand[d], von: "dispo" } } : {}) })),
  pers: [{ perDay: Array(7).fill(null).map(() => ({ funktion: "SAS", gemeldet: zell, abgerechnet: "", auto: "" })) }] })) });
async function basis() {
  const d = new PGlite({ extensions: { pgcrypto } });
  await d.exec(DECOR);
  for (const f of migrationsListe()) await spielen(d, f);
  await d.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(d);
  await d.query("insert into public.baustellen (id, name) values ($1, 'B')", [BAU]);
  return d;
}
const setze = (k, v) => db.query(`insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value`, [k, JSON.stringify(v)]);
async function fall({ fiche, zell, ws, w, heute, tab = null }) {
  await db.query("delete from public.wochenplan_versand");
  await db.query("delete from public.mitarbeiter where id = $1", [MA]);
  await db.query("insert into public.mitarbeiter (id, name) values ($1, $2)", [MA, fiche]);
  await setze("state:wa", ws); await setze("plan:week:" + w.tag, packWeek(w));
  if (tab) await db.query("insert into public.wochenplan_versand (woche_tag, mitarbeiter_id, name_schluessel, gesendet_am) values ($1,$2,$3,$4)", [w.tag, MA, "x", tab]);
  const W = unpackWeek(packWeek(w)); const sql = [], js = [];
  for (let d = 0; d < 7; d++) {
    sql.push((await db.query("select public.schicht_bestaetigbar_fuer_ma($1,$2,$3::date) ok", [`plan:${w.tag}:b0:t${d}`, MA, heute])).rows[0].ok);
    js.push(schichtFreigegeben({ tag: W.tag, monday: W.monday, name: fiche, waState: ws, heute })
      && zelleSichtbar({ week: W, block: W.blocks[0], d, zellName: zell, waState: ws, heute }));
  }
  return { sql, js };
}
const TAG = "09.11-15.11.26", MON = "2026-11-08T23:00:00.000Z", ENVOI = "2026-11-06T18:00:00.000Z";
const ST = { 1: "2026-11-07T09:00:00.000Z" };
describe("relecture RPC", () => {
  beforeAll(async () => { db = await basis(); }, 180000);
  it("Q1 nom de case ≠ fiche (clé state:wa au nom de la case)", async () => {
    const r = await fall({ fiche: "Ana Muster", zell: "Anna Muster", ws: { [wKey(TAG, "Anna Muster")]: ENVOI }, w: week(TAG, MON, "Anna Muster", ST), heute: "2026-11-06" });
    console.log("Q1", JSON.stringify(r)); expect(r.sql).toEqual(r.js);
  });
  it("Q2 NBSP dans le nom de la fiche", async () => {
    const r = await fall({ fiche: "Anna Muster", zell: "Anna Muster", ws: { [wKey(TAG, "Anna Muster")]: ENVOI }, w: week(TAG, MON, "Anna Muster", ST), heute: "2026-11-06" });
    console.log("Q2", JSON.stringify(r));
  });
  it("Q3 majuscules non ASCII (Özgür Şahin)", async () => {
    const n = "Özgür Şahin";
    const r = await fall({ fiche: n, zell: n, ws: { [wKey(TAG, n)]: ENVOI }, w: week(TAG, MON, n, ST), heute: "2026-11-06" });
    console.log("Q3", JSON.stringify(r), (await db.query("select lower('ÖŞ') l, (select datctype from pg_database where datname = current_database()) c")).rows[0]);
  });
  it("Q4 valeur state:wa non ISO (« ts|canal », true, objet)", async () => {
    for (const v of [ENVOI + "|app", true, { am: ENVOI }]) {
      const r = await fall({ fiche: "Anna Muster", zell: "Anna Muster", ws: { [wKey(TAG, "Anna Muster")]: v }, w: week(TAG, MON, "Anna Muster", ST), heute: "2026-11-06" });
      console.log("Q4", JSON.stringify(v), JSON.stringify(r));
    }
  });
  it("Q5 changement d'heure (KW 43, 25.10 = dimanche) : parité", async () => {
    const tag = "19.10-25.10.26", mon = "2026-10-18T22:00:00.000Z";
    const st = { 4: "2026-10-23T10:00:00.000Z", 5: "2026-10-24T22:30:00.000Z", 6: "2026-10-25T01:30:00.000Z" };
    for (const heute of ["2026-10-24", "2026-10-25", "2026-10-26"]) {
      const r = await fall({ fiche: "Anna Muster", zell: "Anna Muster", ws: { [wKey(tag, "Anna Muster")]: "2026-10-20T10:00:00.000Z" }, w: week(tag, mon, "Anna Muster", st), heute });
      expect(r.sql, heute).toEqual(r.js);
    }
  });
  it("Q6 table wochenplan_versand plus récente que le KV : le serveur confirme ce que le client cache", async () => {
    const r = await fall({ fiche: "Anna Muster", zell: "Anna Muster", ws: { [wKey(TAG, "Anna Muster")]: ENVOI }, w: week(TAG, MON, "Anna Muster", ST), heute: "2026-11-06", tab: "2026-11-07T12:00:00.000Z" });
    console.log("Q6", JSON.stringify(r)); expect(r.sql[1]).toBe(true); expect(r.js[1]).toBe(false);
  });
  it("Q7 clé ohne: + ligne table « ohne:<tag> » (miroir tour 8) : jamais confirmable", async () => {
    await db.query("delete from public.wochenplan_versand");
    const r = await fall({ fiche: "Anna Muster", zell: "Anna Muster", ws: { ["ohne:" + wKey(TAG, "Anna Muster")]: "b0:t1:p0" }, w: week(TAG, MON, "Anna Muster", ST), heute: "2026-11-06" });
    await db.query("insert into public.wochenplan_versand (woche_tag, mitarbeiter_id, name_schluessel, gesendet_am) values ($1,null,'anna muster',$2)", ["ohne:" + TAG, ENVOI]);
    const s = (await db.query("select public.schicht_bestaetigbar_fuer_ma($1,$2,'2026-11-06') ok", [`plan:${TAG}:b0:t0`, MA])).rows[0].ok;
    expect(r.sql.every((x) => !x)).toBe(true); expect(s).toBe(false);
  });
  it("Q8 coût : 105 Schichten (15 blocs × 7), state:wa de 2000 clés", async () => {
    const ws = {}; for (let i = 0; i < 2000; i++) ws[`${TAG}_mann ${i}`] = ENVOI;
    ws[wKey(TAG, "Anna Muster")] = ENVOI;
    await db.query("delete from public.mitarbeiter where id = $1", [MA]);
    await db.query("insert into public.mitarbeiter (id, name) values ($1, 'Anna Muster')", [MA]);
    await setze("state:wa", ws); const w = week(TAG, MON, "Anna Muster", ST, 15); await setze("plan:week:" + TAG, packWeek(w));
    const groesse = (await db.query("select length(value::text) w from public.app_state where key = $1", ["plan:week:" + TAG])).rows[0].w;
    const t0 = performance.now();
    for (let b = 0; b < 15; b++) for (let d = 0; d < 7; d++)
      await db.query("select public.schicht_bestaetigbar_fuer_ma($1,$2) ok", [`plan:${TAG}:b${b}:t${d}`, MA]);
    const einzeln = performance.now() - t0;
    const t1 = performance.now();
    await db.query(`select count(*) from generate_series(0,14) b, generate_series(0,6) d where public.schicht_bestaetigbar_fuer_ma('plan:${TAG}:b'||b||':t'||d, '${MA}')`);
    const satz = performance.now() - t1;
    console.log("Q8", JSON.stringify({ planWeekOctets: groesse, waKeys: 2001, ms105Einzeln: Math.round(einzeln), ms105EineAbfrage: Math.round(satz) }));
  });
});
