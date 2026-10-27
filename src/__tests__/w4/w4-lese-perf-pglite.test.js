// ============================================================
//  W4 « Lese-Umstellung » (27.10.2026) — les gardes de coût (migration
//  20261027110500). Staging, Rundgang H : 57014 ; cause mesurée : la forme
//  d'une clé de 8,7 Mo recalculée à CHAQUE écriture (≈ 8 s), même pour un
//  domaine lu au KV.
//   ① domaine lu au KV : une écriture ne calcule aucune forme ;
//   ② domaine en dual/tables : la forme suit chaque écriture (comme avant) ;
//   ③ valeur > 1 Mo : ni forme ni recomposition — la porte rend le KV,
//     motif « gross » ; en dual l'écart se note (art « form ») ;
//   ④ la bascule en dual (lese-schalter) pose la forme dans la même requête ;
//   ⑤ la porte rend ce qu'elle rendait (valeur, version, source).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MASTER = "00000000-0000-4000-8000-0000000b1001";
let db, sqlFuer;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
let v = 500;
const kv = (key, wert) => { v += 1; return q(`insert into public.app_state (key, value, version) values ($1, $2, $3)
  on conflict (key) do update set value = excluded.value, version = excluded.version`, [key, JSON.stringify(wert), v]); };
const modus = (karte) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = excluded.value`, [JSON.stringify(karte)]);
const form = async (key) => eins("select kv_version from public.kv_lese_form where schluessel = $1", [key]);
async function tuer(key) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: MASTER, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return (await q("select value, version, quelle, abweichung from public.kv_tabellen_lesen(array[$1])", [key]))[0]; }
  finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ($1, 'master@w4p.test')", [MASTER]);
  await q("insert into public.profiles (id, email, role, drole) values ($1, 'master@w4p.test', 'dispo', 'master')", [MASTER]);
  await q(`insert into public.app_config (key, value) values ('kv_spiegel', '{"qualis": "an", "wa": "an"}'::jsonb)
           on conflict (key) do update set value = excluded.value`);
  ({ sqlFuer } = await import("../../../scripts/w4/lese-schalter.mjs"));
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("W4 · le coût de la forme et de la porte", () => {
  it("① lu au KV : l'écriture ne calcule pas de forme", async () => {
    await modus({});
    await kv("state:qualis", [{ id: "q1", maId: "ma1", name: "SAKRA" }]);
    expect(await form("state:qualis")).toBeUndefined();
    expect(await tuer("state:qualis")).toMatchObject({ quelle: "kv", abweichung: null });
  });

  it("④ la bascule en dual pose la forme dans la même requête ; ② ensuite elle suit chaque écriture", async () => {
    const r = await eins(sqlFuer("schalten", "qualis", "dual"));
    expect(r.r).toBe("dual");
    expect(r.form).toMatchObject({ schluessel: 1, gleich: 1, form_fehlt: 0 });
    expect(await tuer("state:qualis")).toMatchObject({ quelle: "kv", abweichung: "keine" });
    await kv("state:qualis", [{ id: "q2", maId: "ma2", name: "Sipo" }, { id: "q1", maId: "ma1", name: "SAKRA" }]);
    expect(Number((await form("state:qualis")).kv_version)).toBe(v);
    await modus({ "kvs:qualis": "tables" });
    const z = await tuer("state:qualis");
    expect(z.quelle).toBe("tabellen");
    expect(JSON.parse(z.value)).toEqual([{ id: "q2", maId: "ma2", name: "Sipo" }, { id: "q1", maId: "ma1", name: "SAKRA" }]);
    expect(Number(z.version)).toBe(v);
  });

  it("③ au-delà de 1 Mo : pas de forme, la porte rend le KV (gross) ; en dual l'écart se note", async () => {
    const gross = [{ id: "q1", maId: "ma1", name: "x".repeat(1100 * 1024) }];
    await kv("state:qualis", gross);
    expect(Number((await form("state:qualis")).kv_version)).not.toBe(v);   // la forme n'a pas suivi
    const z = await tuer("state:qualis");
    expect(z).toMatchObject({ quelle: "kv", abweichung: "gross" });
    expect(JSON.parse(z.value)).toEqual(gross);
    await modus({ "kvs:qualis": "dual" });
    expect(await tuer("state:qualis")).toMatchObject({ quelle: "kv", abweichung: "gross" });
    expect((await eins("select count(*)::int n from public.kv_lese_abweichungen where schluessel = 'state:qualis' and kv_version = $1 and art = 'form'", [v])).n).toBe(1);
  });

  it("⑤ clé absente, clé hors registre : comme avant", async () => {
    await modus({ "kvs:geo": "tables" });
    expect(await tuer("geo:gibtsnicht")).toMatchObject({ value: null, quelle: "kv" });
    await kv("state:w4p_frei", { a: 1 });
    expect(await tuer("state:w4p_frei")).toMatchObject({ value: '{"a":1}', quelle: "kv", abweichung: null });
  });
});
