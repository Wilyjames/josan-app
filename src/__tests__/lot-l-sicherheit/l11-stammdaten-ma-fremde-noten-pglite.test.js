// ============================================================
//  LOT L · 12 (11.11.2026) — P009-03 / P010-2 : la part app:stammdaten d'un
//  Mitarbeiter portait « noten » (la ★ de chaque collègue) et « loehne » (leurs
//  taux) en entier. 20261111111920 : seule SON entrée reste — derrière
//  l'interrupteur read_from.stammdaten_ma_fremd_ohne (AUS par défaut).
//  Reprend les bancs rouges des parcours 009 (ma-stammdaten-noten-pglite) et
//  010 (stammdaten-noten-fremd-pglite), mêmes mondes, mêmes trois portes.
//  `LOTL_OHNE=1` : sans la migration, ② ③ sont rouges.
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MIGRATION = "20261111111920_lot_l_stammdaten_ma_ohne_fremde_noten.sql";
const OHNE = process.env.LOTL_OHNE === "1";
const KEY = "app:stammdaten";
const MA1 = "00000000-0000-4000-8000-000000090001";
const GF = "00000000-0000-4000-8000-000000090002";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const WERT = {
  mitarbeiter: [{ id: "m-1", name: "Anna Muster", tel: "+491", geburtstag: "1990-01-01" }, { id: "m-2", name: "Bert Beispiel", tel: "+492", geburtstag: "1985-05-05" }, { id: "m-3", name: "Cora Probe" }],
  noten: { "m-1": 4.6, "m-2": 2.8, "m-3": 4.9 },
  loehne: { "m-1": { std: 18 }, "m-2": { std: 16.5 }, "m-3": { std: 17 } },
  social: { facebook: "fb.example/x" },
};
async function als(sub, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}
/** Ce que le compte lit de la clé : la ligne (RLS), sinon sa part — comme supabase.js#get. */
const liest = (sub) => als(sub, async () => {
  const z = await q("select value from public.app_state where key = $1", [KEY]);
  if (z.length) return { quelle: "zeile", wert: JSON.parse(z[0].value) };
  const [{ r }] = await q("select public.app_state_eigen_lesen($1) r", [KEY]);
  return { quelle: "teil", wert: r && r.value != null ? JSON.parse(r.value) : null };
});
/** La porte des tables (celle que le client lit en Production). */
const tuer = (sub) => als(sub, async () => {
  const z = await q("select value, quelle from public.kv_tabellen_lesen(array[$1]::text[])", [KEY]);
  return z.length && z[0].value != null ? { quelle: z[0].quelle, wert: JSON.parse(z[0].value) } : { quelle: z[0] && z[0].quelle, wert: null };
});
/** La porte groupée que l'app appelle au démarrage du Mitarbeiter. */
const viele = (sub) => als(sub, async () => {
  const [{ r }] = await q("select public.app_state_eigen_viele_lesen(array[$1]::text[]) r", [KEY]);
  const e = r && r[KEY];
  return { quelle: "viele", wert: e && e.value != null ? JSON.parse(e.value) : null };
});
const schalter = (an) => db.query(an
  ? `insert into public.app_config (key, value) values ('read_from', '{"stammdaten_ma_fremd_ohne": "ein"}') on conflict (key) do update set value = public.app_config.value || excluded.value`
  : "update public.app_config set value = value - 'stammdaten_ma_fremd_ohne' where key = 'read_from'");
const fremd = (o) => Object.keys(o || {}).filter((k) => k !== "m-1");
const roh = async () => JSON.parse((await q("select value from public.app_state where key = $1", [KEY]))[0].value);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (!(OHNE && f === MIGRATION)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'anna@p009.test'), ($2, 'gf@p009.test')", [MA1, GF]);
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'anna@p009.test', 'mitarbeiter', 'm-1', 'Anna Muster')", [MA1]);
  await q("insert into public.profiles (id, email, role, drole, name) values ($1, 'gf@p009.test', 'disposition', 'chefin', 'Gina Führung')", [GF]);
  await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [KEY, JSON.stringify(WERT)]);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("lot L 12 · app:stammdaten — ni la note ni le taux d'un autre dans la part du Mitarbeiter", () => {
  it("① interrupteur AUS (défaut) : rien ne change — la part d'avant, à l'identique", async () => {
    const { quelle, wert } = await liest(MA1);
    expect(quelle).toBe("teil");
    expect(wert.noten).toEqual(WERT.noten);
    expect(wert.loehne).toEqual(WERT.loehne);
  });

  it("② EIN · P009-03 : le Mitarbeiter lit sa part — aucune note ★ ni aucun taux d'un collègue", async () => {
    await schalter(true);
    const { quelle, wert } = await liest(MA1);
    expect(quelle, "le MA lit sa part, pas la ligne").toBe("teil");
    expect(wert && wert.mitarbeiter, "la part arrive (sa fiche)").toBeTruthy();
    expect(fremd(wert.noten), "noten des autres").toEqual([]);
    expect(fremd(wert.loehne), "loehne des autres").toEqual([]);
    expect(JSON.stringify(wert)).not.toContain("16.5");
    expect(wert.noten["m-1"], "il garde SA ★").toBe(4.6);
    expect(wert.social).toEqual(WERT.social);
  });

  it("③ EIN · P010-2 : par chaque porte du client, la note d'un AUTRE n'arrive pas", async () => {
    for (const lesen of [liest, tuer, viele]) {
      const { quelle, wert } = await lesen(MA1);
      expect(wert, quelle).toBeTruthy();
      expect(wert.noten && wert.noten["m-2"], `${quelle} · note de m-2`).toBeUndefined();
      expect(wert.loehne && wert.loehne["m-2"], `${quelle} · taux de m-2`).toBeUndefined();
    }
  });

  it("④ EIN : le Mitarbeiter enregistre son Telefon avec ce qu'il a lu — les notes et les taux des autres restent intacts", async () => {
    const { wert } = await liest(MA1);
    const neu = { ...wert, mitarbeiter: wert.mitarbeiter.map((m) => (m.id === "m-1" ? { ...m, tel: "+49 151 000" } : m)) };
    await als(MA1, () => q("select public.app_state_eigen_schreiben($1, $2, 1)", [KEY, JSON.stringify(neu)]));
    const nach = await roh();
    expect(nach.noten).toEqual(WERT.noten);
    expect(nach.loehne).toEqual(WERT.loehne);
    expect(nach.mitarbeiter.find((m) => m.id === "m-1").tel).toBe("+49 151 000");
    expect(nach.mitarbeiter.find((m) => m.id === "m-2")).toEqual(WERT.mitarbeiter[1]);
  });

  it("⑤ témoins : la Geschäftsführung lit toujours la clé entière ; « *fremd » des fiches joue comme avant", async () => {
    const { wert } = await liest(GF);
    expect(wert.noten).toEqual(WERT.noten);
    const ma = (await liest(MA1)).wert;
    expect(ma.mitarbeiter.find((m) => m.id === "m-2").geburtstag).toBeUndefined();
    expect(ma.mitarbeiter.find((m) => m.id === "m-1").geburtstag).toBe("1990-01-01");
  });

  it("⑥ bascule arrière : AUS rend la part d'avant", async () => {
    await schalter(false);
    expect((await liest(MA1)).wert.noten).toEqual(WERT.noten);
  });
});
