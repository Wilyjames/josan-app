// ============================================================
//  AUDIT-SERVEUR V6 (24.12.2026, compte 4, SRV2) · 20261224006100_realtime_politik_einmal_1224 (PGlite, arbre entier ; le banc n'a pas realtime.messages :
//   une table et un realtime.topic() de même forme sont posés ici, puis les règles des quatre migrations d'origine).
//   ① chaque compte (tous les profils, inconnu, sans compte), sur chaque canal : mêmes lignes lues et mêmes envois acceptés, avant et après ;
//   ② la fonction du canal n'est appelée qu'une fois ; ③ pose, rejeu, inverse au caractère ; règle inattendue : arrêt.   DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), f), "utf8"));
const MIG = lies("supabase/migrations/20261224006100_realtime_politik_einmal_1224.sql");
const INV = lies("supabase/rollback/20261224006100_realtime_politik_einmal_1224_inverse.sql");
const ALT = ["20261103140000_dispo_praesenz_kanal", "20261106150100_dispoteam_gruppe", "20261213730500_zwilling_echtzeit", "20261030040000_ext04_realtime_kanaele"]
  .flatMap((f) => [...lies(`supabase/migrations/${f}.sql`).matchAll(/execute \$p\$(create policy [\s\S]*?)\$p\$/g)].map((m) => m[1]).filter((x) => /on realtime\.messages/.test(x)));
const KONV = "11111111-1111-4111-8111-1111111111aa";
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const als = async (id, topic) => { await q("select set_config('request.jwt.claims', $1, true), set_config('realtime.topic', $2, true)", [id ? JSON.stringify({ sub: id, role: "authenticated" }) : "", topic]); await db.exec("set local role authenticated"); };
const KANAELE = ["dispo-praesenz", "zwilling", `chat:${KONV}`, "chat:probe-1", `user:${KONTEN[0].id}`, "anschlaege", "sakra_kanal", "plan:2026-12", "fremd", ""];
const sehen = async () => {
  const out = {};
  for (const k of [...KONTEN.map((x) => x.id), "00000000-0000-4000-8000-0000000fffff", ""]) for (const c of KANAELE) {
    const o = [];
    for (const sql of ["select coalesce(string_agg(id::text, ',' order by id), '') a from realtime.messages",
      ...["presence", "broadcast"].map((e) => `insert into realtime.messages (id, topic, extension) values (99, 'x', '${e}')`)]) {
      await db.exec("begin"); await als(k, c); try { o.push((await q(sql))[0]?.a ?? "ok"); } catch (e) { o.push(e.code); } await db.exec("rollback");
    }
    out[`${k}|${c}`] = o.join(" / ");
  }
  return out;
};
const pol = () => q("select polname n, polcmd c, polpermissive p, polroles::text r, pg_get_expr(polqual, polrelid) q, pg_get_expr(polwithcheck, polrelid) w from pg_policy where polrelid = 'realtime.messages'::regclass order by 1");

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db;
  await db.exec(MIG);   // sans la table : rien à faire, rien ne casse
  await db.exec(`create schema if not exists realtime; create table realtime.messages (id int, topic text, extension text); alter table realtime.messages enable row level security;
    create function realtime.topic() returns text language sql stable as $$ select nullif(current_setting('realtime.topic', true), '')::text $$;
    grant usage on schema realtime to authenticated; grant select, insert on realtime.messages to authenticated;
    insert into realtime.messages select i, 'x', case when i % 2 = 0 then 'broadcast' else 'presence' end from generate_series(1, 40) i;`);
  for (const p of ALT) await db.exec(p);
  // un compte du bureau désactivé (fermé) et un participant de la discussion (ouvert) : les deux cas que le monde de banc n'a pas
  await db.exec(`set session_replication_role = replica; update public.profiles set aktiv = false where id = '${KONTEN[4].id}';
    insert into public.konversation_teilnehmer (konversation_id, profil_id) values ('${KONV}', '${KONTEN[2].id}'); set session_replication_role = origin;`);
}, 300000);
afterAll(async () => { await db?.close(); });

describe("20261224006100 : le direct demande le compte une fois", () => {
  it("① mêmes lignes et mêmes envois, pour chaque compte et chaque canal", async () => {
    expect(ALT.length).toBe(6);
    const vor = await sehen(); await db.exec(MIG); const nach = await sehen(); await db.exec(INV);
    expect(nach).toEqual(vor); expect(new Set(Object.values(vor)).size).toBe(3);   // tout, lire les messages seuls, rien
    expect(vor[`${KONTEN[1].id}|dispo-praesenz`]).toMatch(/ok \/ ok$/); expect(vor[`${KONTEN[4].id}|dispo-praesenz`]).toMatch(/^ \/ 42501 \/ 42501$/); expect(vor[`${KONTEN[2].id}|chat:${KONV}`]).toMatch(/^2,4/); expect(vor[`${KONTEN[3].id}|chat:${KONV}`]).toMatch(/^ \//);
  }, 300000);
  it("② la fonction du canal n'est appelée qu'une fois", async () => {
    const chef = KONTEN.find((k) => k.drole === "chefin").id;
    const zaehlen = async (c, f) => {
      await db.exec("begin"); const rufe = async () => (await q("select coalesce(sum(calls), 0)::int c from pg_stat_xact_user_functions where funcname = $1", [f]))[0].c;
      await db.exec("set local track_functions = 'all'"); const d = await rufe(); await als(chef, c); await q("select count(*) from realtime.messages"); await db.exec("reset role"); const n = (await rufe()) - d; await db.exec("rollback"); return n;
    };
    const F = [["dispo-praesenz", "dispo_praesenz_kanal_darf"], ["dispo-praesenz", "dispo_praesenz_broadcast_darf"], ["anschlaege", "realtime_thema_lesbar"]];
    const vor = []; for (const x of F) vor.push(await zaehlen(...x)); await db.exec(MIG); const nach = []; for (const x of F) nach.push(await zaehlen(...x)); await db.exec(INV);
    expect(vor).toEqual([20, 20, 20]); expect(nach).toEqual([1, 1, 1]);
  }, 120000);
  it("③ pose, rejeu, inverse ; une règle inattendue arrête tout", async () => {
    const alt = await pol(); await db.exec(MIG); const neu = await pol(); for (const [i, x] of neu.entries()) expect(x).not.toEqual(alt[i]);
    await db.exec(MIG); expect(await pol()).toEqual(neu); await db.exec(INV); await db.exec(INV); expect(await pol()).toEqual(alt);
    await db.exec("begin; alter policy ext04_kanal_lesen on realtime.messages using (false)"); await expect(db.exec(MIG)).rejects.toThrow(/nicht die erwartete/); await db.exec("rollback");
  }, 120000);
});
