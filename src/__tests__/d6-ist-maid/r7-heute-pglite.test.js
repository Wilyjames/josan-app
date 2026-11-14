// ============================================================
//  D6 · R7 ist-maid « monde d'aujourd'hui » (M2.a2-droits, 13.11.2026).
//  DONNÉES INVENTÉES. Toutes les migrations de l'arbre, sur PGlite.
//  N'importe PAS l'outil (scripts/reparatur/r7-ist-maid.mjs : banc à part,
//  joué par nav37). Ici : la règle pure de R7, puis l'ÉCRITURE EXACTE de
//  l'outil (appStateCas : update … version+1 where key and version), jugée par
//  les gardes de state:ist d'aujourd'hui, et le miroir ist_zeiten.
//   ① la règle sur ce monde : 2 sûres, 1 sans maId de cellule, 1 déjà posée ;
//   ② AVANT R7, le miroir donne DÉJÀ aux cases sûres la personne de la cellule ;
//   ③ l'écriture de R7, interrupteurs AUS : acceptée, seul maId bouge,
//     la personne du miroir ne change pour AUCUNE case ;
//   ④ même chose interrupteurs EIN (stunden_ohne_plan_write, paie_spiegel_nur_server) ;
//   ⑤ ce que R7 change : la cellule est réaffectée, puis la case réécrite —
//     avec R7 la case garde sa personne ; sans R7 elle suit la cellule.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { emptyBlock, packWeek } from "../../lib/woche.js";
import { r7Plan, r7Anwenden } from "../../lib/reparatur/r7IstMaId.js";

const TAG = "02.11-08.11.26";
const ID_A = "ma-d6-a", ID_B = "ma-d6-b", ID_C = "ma-d6-c", ID_E = "ma-d6-e", ID_X = "ma-d6-x";
let db;
const roh = async (q, p) => (await db.query(q, p)).rows;

function woche(erste = { gemeldet: "Anna Dsechs", maId: ID_A }) {
  const b = emptyBlock();
  b.titles[0] = "D6-PRÜFSTAND";
  b.days[0] = { ...b.days[0], uhrzeit: "07:00-15:00", kunde: "Prüfkunde", anr: "A-D6" };
  const z = (x) => Array(7).fill(null).map((_, d) => (d === 0
    ? { funktion: "100 SI", auto: "", gemeldet: "", abgerechnet: "", ...x }
    : { funktion: "", gemeldet: "", abgerechnet: "", auto: "" }));
  b.pers = [{ perDay: z(erste) },
    { perDay: z({ gemeldet: "Bert Dsechs", maId: ID_B, abgerechnet: "Carl Dsechs", abMaId: ID_C }) },
    { perDay: z({ gemeldet: "Dora Ohneid" }) },
    { perDay: z({ gemeldet: "Emil Dsechs", maId: ID_E }) }];
  return { tag: TAG, monday: "2026-11-02T00:00:00.000Z", blocks: [b] };
}
//  Les champs que l'écrivain d'aujourd'hui pose (st, plan, ts) ; aucune case n'a de maId sauf la 4e.
const IST = {
  [`${TAG}_0_0_0`]: { von: "07:00", bis: "15:10", ts: "2026-11-02T15:20:00.000Z", plan: 450 },
  [`${TAG}_0_0_1`]: { von: "07:00", bis: "15:00", ts: "2026-11-02T15:20:00.000Z", st: "ok" },
  [`${TAG}_0_0_2`]: { von: "07:30", bis: "15:00", ts: "2026-11-02T15:20:00.000Z" },
  [`${TAG}_0_0_3`]: { von: "07:00", bis: "15:00", ts: "2026-11-02T15:20:00.000Z", maId: ID_E },
};
const STAMM = { mitarbeiter: [{ id: ID_A, name: "Anna Dsechs" }, { id: ID_B, name: "Bert Dsechs" },
  { id: ID_C, name: "Carl Dsechs" }, { id: ID_E, name: "Emil Dsechs" }, { id: ID_X, name: "Xaver Dsechs" }] };
const UUID = {};

const lesen = async (k) => (await roh("select value, version from public.app_state where key = $1", [k]))[0];
const setzen = async (k, v) => {
  const a = await lesen(k);
  if (!a) return roh("insert into public.app_state (key, value, version) values ($1, $2, 1)", [k, JSON.stringify(v)]);
  return roh("update public.app_state set value = $2, version = version + 1, updated_at = now() where key = $1", [k, JSON.stringify(v)]);
};
//  L'écriture de R7, mot pour mot (scripts/dispo/woche-ersetzen.mjs appStateCas) : compare-and-swap sur la version lue.
async function r7Schreiben() {
  const i = await lesen("state:ist");
  const wochen = { [TAG]: woche() };
  const plan = r7Plan({ ist: JSON.parse(i.value), wochen, stammdaten: STAMM });
  const { ist: neu, gesetzt } = r7Anwenden(JSON.parse(i.value), plan.sicher);
  const l = await roh(`update public.app_state set value = $1, version = $2, updated_at = now() where key = 'state:ist' and version = $3 returning key`,
    [JSON.stringify(neu), Number(i.version) + 1, Number(i.version)]);
  return { plan, gesetzt, zeilen: l.length, vorher: JSON.parse(i.value), nachher: neu };
}
const spiegel = async () => Object.fromEntries((await roh(
  "select source_key, mitarbeiter_id from public.ist_zeiten where source_key like 'state:ist|%' order by source_key")).map((r) => [r.source_key, r.mitarbeiter_id]));
const schalter = async (wert) => {
  const rf = (await roh("select value from public.app_config where key = 'read_from'"))[0];
  const alt = rf ? (typeof rf.value === "string" ? JSON.parse(rf.value) : rf.value) : {};
  const neu = { ...alt };
  for (const k of ["stunden_ohne_plan_write", "paie_spiegel_nur_server"]) { if (wert) neu[k] = wert; else delete neu[k]; }
  if (rf) await roh("update public.app_config set value = $1 where key = 'read_from'", [JSON.stringify(neu)]);
  else await roh("insert into public.app_config (key, value) values ('read_from', $1)", [JSON.stringify(neu)]);
};
async function inTx(fn) { await db.exec("begin"); try { return await fn(); } finally { await db.exec("rollback"); } }

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const m of STAMM.mitarbeiter) UUID[m.id] = (await roh("insert into public.mitarbeiter (source_key, name) values ($1, $2) returning id", [m.id, m.name]))[0].id;
  //  Le miroir de state:ist allumé, comme en prod (kv_spiegel.ist = an ; même geste que r1-ist-spiegel-folgt).
  await roh(`insert into public.app_config (key, value) values ('kv_spiegel', '{"ist":"an"}'::jsonb)
    on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || '{"ist":"an"}'::jsonb`);
  await setzen("app:stammdaten", STAMM);
  await setzen(`plan:week:${TAG}`, packWeek(woche()));
  await setzen("state:ist", IST);
}, 600000);
afterAll(async () => { await db?.close(); });

describe("D6 · R7 sur le monde d'aujourd'hui : l'écriture de l'outil et le miroir de la paie", { timeout: 600000 }, () => {
  it("① la règle : 2 sûres (gemeldet → A, abgerechnet → C), 1 sans maId de cellule, 1 déjà posée", async () => {
    const plan = r7Plan({ ist: IST, wochen: { [TAG]: woche() }, stammdaten: STAMM });
    expect(plan.gesamt).toBe(4);
    expect(plan.zaehler.sicher).toBe(2);
    expect(plan.zaehler.zelle_ohne_maid).toBe(1);
    expect(plan.zaehler.schon_maid).toBe(1);
    expect(plan.sicher).toEqual([{ key: `${TAG}_0_0_0`, maId: ID_A }, { key: `${TAG}_0_0_1`, maId: ID_C }]);
  });

  it("② AVANT R7 : le miroir donne déjà aux cases sûres la personne de la cellule (A, C)", async () => {
    const s = await spiegel();
    expect(Object.keys(s).length, JSON.stringify(s)).toBe(4);
    expect(s[`state:ist|${TAG}_0_0_0`]).toBe(UUID[ID_A]);
    expect(s[`state:ist|${TAG}_0_0_1`]).toBe(UUID[ID_C]);
    expect(s[`state:ist|${TAG}_0_0_2`]).toBeNull();
    expect(s[`state:ist|${TAG}_0_0_3`]).toBe(UUID[ID_E]);
  });

  for (const [n, wert] of [["③", null], ["④", "ein"]]) {
    it(`${n} l'écriture exacte de R7, interrupteurs ${wert ? "EIN" : "AUS"} : acceptée ; seul maId bouge ; la personne du miroir ne change pour aucune case`, async () => {
      await inTx(async () => {
        await schalter(wert);
        const vor = await spiegel();
        const r = await r7Schreiben();
        expect(r.zeilen).toBe(1);
        expect(r.gesetzt).toBe(2);
        const gelesen = JSON.parse((await lesen("state:ist")).value);
        expect(gelesen).toEqual(r.nachher);
        for (const k of Object.keys(r.vorher)) {
          const ohneNeu = { ...gelesen[k] }; delete ohneNeu.maId; const ohneAlt = { ...r.vorher[k] }; delete ohneAlt.maId;   // eslint no-unused-vars (T41 P18)
          expect(ohneNeu, k).toEqual(ohneAlt);
        }
        expect(gelesen[`${TAG}_0_0_0`].maId).toBe(ID_A);
        expect(gelesen[`${TAG}_0_0_1`].maId).toBe(ID_C);
        expect(gelesen[`${TAG}_0_0_2`].maId).toBeUndefined();
        expect(await spiegel()).toEqual(vor);
      });
    });
  }

  it("⑤ ce que R7 change : cellule réaffectée à X puis case réécrite — avec R7 la case garde A ; sans R7 elle suit X", async () => {
    const k = `${TAG}_0_0_0`, sk = `state:ist|${k}`;
    const nachUmplanung = async (mitR7) => inTx(async () => {
      if (mitR7) expect((await r7Schreiben()).zeilen).toBe(1);
      await setzen(`plan:week:${TAG}`, packWeek(woche({ gemeldet: "Xaver Dsechs", maId: ID_X })));
      const ist = JSON.parse((await lesen("state:ist")).value);
      await setzen("state:ist", { ...ist, [k]: { ...ist[k], bis: "15:20", ts: "2026-11-03T09:00:00.000Z" } });
      return (await spiegel())[sk];
    });
    const mit = await nachUmplanung(true);
    const ohne = await nachUmplanung(false);
    expect(mit).toBe(UUID[ID_A]);
    expect(ohne).toBe(UUID[ID_X]);
  });
});
