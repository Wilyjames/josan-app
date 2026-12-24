// ============================================================
//  AUDIT-SERVEUR V6 (24.12.2026, compte 4, SRV2) · 20261224006400_kv_politik_einmal_1224 (PGlite, arbre entier, monde de banc).
//   ① LE DROIT NE CHANGE PAS : dans chaque table touchée, des lignes inventées pour chaque clé connue, une clé démo, un fil de discussion et une
//      clé inconnue ; chaque compte du monde (tous les profils, inconnu, sans compte) voit exactement les mêmes lignes avant et après, et peut en
//      effacer exactement autant ; ② la question du droit n'est posée qu'une fois par clé, plus une fois par ligne ;
//   ③ pose, rejeu, inverse au caractère ; une règle inattendue arrête la pose et rien ne change.
//  DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), f), "utf8"));
const MIG = lies("supabase/migrations/20261224006400_kv_politik_einmal_1224.sql");
const INV = lies("supabase/rollback/20261224006400_kv_politik_einmal_1224_inverse.sql");
const KV = Object.fromEntries([...MIG.matchAll(/\('(\w+)', '\{([^}]*)\}'\)/g)].map((m) => [m[1], m[2].split(",")]));
const REST = [...new Set([...MIG.matchAll(/\('(\w+)', '\w+', \$q\$/g)].map((m) => m[1]))];
let db; const ICH = KONTEN.map((k) => k.id);
const q = async (s, p) => (await db.query(s, p)).rows;
const wert = (c, i, extra) => {
  if (extra[c.n] !== undefined) return extra[c.n];
  if (c.t === "uuid") return /user|konto|profil/.test(c.n) ? `'${ICH[i % ICH.length]}'` : "gen_random_uuid()";
  if (c.t.endsWith("[]") || c.t === "jsonb" || c.t === "json") return "'{}'";
  if (c.t === "boolean") return "false"; if (c.t === "date") return "date '2026-12-24' + " + i; if (c.t.startsWith("timestamp")) return "now()";
  if (/int|numeric|double|real/.test(c.t)) return String(i + 1); if (c.t.startsWith("text") || c.t.startsWith("char")) return `'x-${i}'`; return "null";
};
// des lignes dans la table, sans déclencheur ni contrôle de forme (toujours dans une transaction annulée)
const fuellen = async (t, reihen) => {
  const cols = await q("select a.attname n, format_type(a.atttypid, null) t, a.attnotnull nn, exists (select 1 from pg_index i where i.indrelid = a.attrelid and i.indisunique and a.attnum = any (i.indkey)) u, exists (select 1 from pg_index i where i.indrelid = a.attrelid and i.indisprimary and a.attnum = any (i.indkey)) pk from pg_attribute a where attrelid = $1::regclass and attnum > 0 and not attisdropped and attgenerated = '' and attidentity = ''", ["public." + t]);
  for (const c of await q("select conname from pg_constraint where conrelid = $1::regclass and contype in ('c', 'f')", ["public." + t])) await db.exec(`alter table public.${t} drop constraint if exists "${c.conname}"`);
  for (const c of cols) if (c.nn && !c.pk) await db.exec(`alter table public.${t} alter column "${c.n}" drop not null`);
  const sinn = cols.filter((c) => c.nn || c.u || ["quelle", "user_id", "profil"].includes(c.n));
  for (const [i, x] of reihen.entries()) await db.exec(`insert into public.${t} (${sinn.map((c) => `"${c.n}"`)}) values (${sinn.map((c) => wert(c, i, x))})`);
};
const sehen = async (t) => {
  const out = {};
  for (const k of [...ICH, "00000000-0000-4000-8000-0000000fffff", ""]) {
    const o = [];
    for (const sql of [`select md5(string_agg(x::text, '|' order by x::text)) m, count(*)::int n from public.${t} x`, `with w as (delete from public.${t} returning 1) select count(*)::int n from w`]) {
      await db.exec("savepoint s"); await q("select set_config('request.jwt.claims', $1, true)", [k ? JSON.stringify({ sub: k, role: "authenticated" }) : ""]); await db.exec("set local role authenticated");
      try { o.push((await q(sql))[0]); } catch (e) { o.push(`fehler ${e.code}`); } await db.exec("rollback to savepoint s");
    }
    out[k] = o;
  }
  return out;
};
const alle = async (faelle) => {
  const vorher = {}, nachher = {};
  await db.exec("begin; set local session_replication_role = replica");
  try {
    for (const [t, r] of faelle) await fuellen(t, r);
    await db.exec("set local session_replication_role = origin");
    for (const [t] of faelle) vorher[t] = await sehen(t);
    await db.exec(MIG); for (const [t] of faelle) nachher[t] = await sehen(t);
  } finally { await db.exec("rollback"); }
  return [vorher, nachher];
};
const pol = async () => q("select polrelid::regclass::text t, polname n, polcmd c, polpermissive p, polroles::text r, pg_get_expr(polqual, polrelid) q, pg_get_expr(polwithcheck, polrelid) w from pg_policy order by 1, 2");

beforeAll(async () => { db = (await weltBauen({ log: () => {} })).db; await db.exec(INV); }, 300000);
afterAll(async () => { await db?.close(); });

describe("20261224006400 : le droit demandé une fois par lecture", () => {
  it("① chaque compte voit, et peut effacer, exactement les mêmes lignes", async () => {
    expect(Object.keys(KV).length).toBe(25); expect(REST.length).toBe(9);
    const reihen = (k) => [...k, ...k, `demo:${k[0]}`, "chat:konv:probe-1", "state:gibt_es_nicht"].map((x) => ({ quelle: `'${x}'` }));
    const [vor, nach] = await alle([...Object.entries(KV).map(([t, k]) => [t, reihen(k)]), ...REST.map((t) => [t, KONTEN.map((k) => ({ user_id: `'${k.id}'`, profil: `'${k.drole || "master"}'` }))])]);
    expect(nach).toEqual(vor);
    const verschieden = Object.values(vor).filter((x) => new Set(Object.values(x).map((o) => o[0].n)).size > 1).length;
    expect(verschieden).toBeGreaterThan(20);   // les comptes ne voient pas tous la même chose : la comparaison juge vraiment
  }, 300000);
  it("② la question n'est posée qu'une fois par clé", async () => {
    const zaehlen = async () => {
      await db.exec("begin; set local session_replication_role = replica");
      try {
        await fuellen("chat_kv_nachrichten", Array.from({ length: 300 }, () => ({ quelle: "'state:msgs'" })));
        const rufe = async () => (await q("select coalesce(sum(calls), 0)::int c from pg_stat_xact_user_functions where funcname = 'app_state_lesbar'"))[0].c, davor = await rufe();
        await q("select set_config('request.jwt.claims', $1, true), set_config('track_functions', 'all', true)", [JSON.stringify({ sub: KONTEN.find((k) => k.drole === "chefin").id, role: "authenticated" })]);
        await db.exec("set local role authenticated"); const n = (await q("select count(*)::int n from public.chat_kv_nachrichten where quelle = 'state:msgs'"))[0].n; await db.exec("reset role");
        return [n >= 300, (await rufe()) - davor];
      } finally { await db.exec("rollback"); }
    };
    const vor = await zaehlen(); await db.exec(MIG); const nach = await zaehlen(); await db.exec(INV);
    expect(vor[0] && nach[0]).toBe(true); expect(vor[1]).toBeGreaterThanOrEqual(300); expect(nach[1]).toBe(1);
  }, 300000);
  it("③ pose, rejeu, inverse ; une règle inattendue arrête tout", async () => {
    const alt = await pol(); await db.exec(MIG); const neu = await pol(); expect(neu).not.toEqual(alt); expect(neu.map((z) => ({ ...z, q: 0 }))).toEqual(alt.map((z) => ({ ...z, q: 0 })));
    await db.exec(MIG); expect(await pol()).toEqual(neu); await db.exec(INV); await db.exec(INV); expect(await pol()).toEqual(alt);
    for (const [t, n] of [["chat_kv_nachrichten", "chat_kv_nachrichten_lesen"], ["v2_lektion", "v2_lektion_lesen"]]) {
      await db.exec(`begin; alter policy ${n} on public.${t} using (false)`); await expect(db.exec(MIG)).rejects.toThrow(/nicht die erwartete/); await db.exec("rollback");
    }
  }, 300000);
});
