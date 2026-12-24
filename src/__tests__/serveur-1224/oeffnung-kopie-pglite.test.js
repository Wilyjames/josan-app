// ============================================================
//  Z1, audit du serveur (24.12.2026) · 20261224010900 : dans l'ouverture, une copie de semaine égale au plan ne voyage plus (PGlite, monde de banc).
//   ① une app plus ancienne : même réponse au caractère ; ② l'app neuve, chaque compte : ce que l'app reconstruit dit la même chose qu'hier, copie par copie ;
//   ③ tirage : une copie différente voyage entière et s'écrit dans kv_lese_abweichungen, une fois par version ; le verdict gardé ne sert jamais pour un autre texte ;
//   ④ table fermée, droits, rejeu, retour exact, autre texte laissé.   DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";
import { buendelRufe } from "../../lib/oeffnungVorab.js";
import { kopienVoll } from "../../modules/zwillingNeu/kern/oeffnungsFenster.js";

const N = "20261224010900_oeffnung_wochen_kopie_1224", lies = (f) => __anwenden(() => fs.readFileSync(f, "utf8")), MIG = lies(`supabase/migrations/${N}.sql`), INV = lies(`supabase/rollback/${N}_inverse.sql`);
const ALT = { f: "wochen", von: "2020-01-01", bis: "2030-01-01" }, NEU = { ...ALT, gleich_ohne: true }, K = "plan:week:";
let db, tags, plan; const q = async (s, p) => (await db.query(s, p)).rows, chefin = KONTEN.find((k) => k.drole === "chefin");
const als = async (k, fn, ende = "rollback") => { await db.exec("begin"); try { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: k.id, role: "authenticated" })]); await db.exec("set local role authenticated"); const r = await fn(); await db.exec(ende); return r; } catch (e) { await db.exec("rollback"); throw e; } };
const roh = async (r) => (await q("select public.oeffnung_buendel_lesen($1::jsonb)::text t", [JSON.stringify([r])]))[0].t, teil = (t) => { const [x] = JSON.parse(t); expect(x.ok, JSON.stringify(x).slice(0, 300)).toBe(true); return x.d; };
const still = async (fn) => { await db.exec("set session_replication_role = replica"); try { await fn(); } finally { await db.exec("set session_replication_role = origin"); } };
const setz = (t, w, v) => still(() => q("insert into public.app_state (key, value, version) values ($1, $2, $3) on conflict (key) do update set value = excluded.value, version = excluded.version", [K + t, w, v]));
const stand = async () => JSON.stringify(await q("select oid::regprocedure::text f, md5(pg_get_functiondef(oid)) d, proacl::text a from pg_proc where pronamespace = 'public'::regnamespace and prokind = 'f' order by 1"));
const jeKey = (l) => Object.fromEntries((l || []).map((z) => [z.key, { ...z, value: z.value == null ? null : (() => { try { return JSON.parse(z.value); } catch { return z.value; } })() }]));
const vermerke = async () => (await q("select schluessel, kv_version::int v from public.kv_lese_abweichungen where domaene = 'plan' and art = 'spiegel' order by 1, 2")).map((x) => `${x.schluessel} ${x.v}`).sort();

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db; tags = (await q("select tag from public.plan_wochen where kopf is not null and deleted_at is null order by monday")).map((x) => x.tag); expect(tags.length).toBeGreaterThan(4);
  plan = await als(chefin, async () => (await q("select public.plan_wochen_lesen($1) p", [tags]))[0].p);
  // die erste in der Schreibweise des Geräts, die zweite in der des Servers, die dritte verschieden, die vierte ohne Kopie, der Rest gleich
  for (const [i, t] of tags.entries()) if (i === 1) await still(() => q("insert into public.app_state (key, value, version) select $1, ($2::jsonb)::text, 2 on conflict (key) do update set value = excluded.value, version = 2", [K + t, JSON.stringify(plan[t].woche)])); else if (i === 3) await still(() => q("delete from public.app_state where key = $1", [K + t])); else await setz(t, JSON.stringify(i === 2 ? { ...plan[t].woche, probe: 1 } : plan[t].woche), i + 1);
}, 300000);
afterAll(async () => { await db?.close(); });

describe("die alte Kopie einer Woche reist nur, wenn sie anders ist", () => {
  it("①② jedes Konto", async () => {
    expect(buendelRufe().at(-1).gleich_ohne).toBe(true); await db.exec(INV); const vor = {}; for (const k of KONTEN) { vor[k.drole] = await als(k, () => roh(ALT)); expect(await als(k, () => roh(NEU)), "der alte Server übersieht es").toBe(vor[k.drole]); }
    await db.exec(MIG); let ohne = 0, mit = 0;
    for (const k of KONTEN) {
      expect(await als(k, () => roh(ALT)), k.drole).toBe(vor[k.drole]);
      const a = teil(vor[k.drole]), n = teil(await als(k, () => roh(NEU))); expect(n.tags).toEqual(a.tags); expect(JSON.stringify(n.plan)).toBe(JSON.stringify(a.plan));
      expect(jeKey(kopienVoll(n.plan, n.kv)), k.drole).toEqual(jeKey(a.kv)); for (const z of n.kv) if (z.gleich) { ohne++; expect("value" in z).toBe(false); } else mit++;
      if (k.drole === "chefin") expect(n.kv.filter((z) => !z.gleich).map((z) => z.key)).toEqual([K + tags[2]]);
    }
    expect(ohne).toBeGreaterThan(3); expect(mit).toBeGreaterThan(0);
  }, 300000);
  it("③ Ziehung : jede Abweichung kommt ganz und ist vermerkt", async () => {
    let s = 7; const z = (n) => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s % n; }, tief = (w, f) => { const x = JSON.parse(JSON.stringify(w)); f(x); return x; }; const soll = new Set(await vermerke()), arten = new Set(); let anders = 0;
    for (let i = 0; i < 60; i++) {
      const t = tags[z(tags.length)], w = plan[t].woche, art = z(9), v = 100 + i; arten.add(art);
      const wert = [JSON.stringify(w), JSON.stringify(w, null, 1), JSON.stringify(Object.fromEntries(Object.entries(w).reverse())), JSON.stringify(tief(w, (x) => { x.blocks = [...(x.blocks || []), {}]; })), JSON.stringify(tief(w, (x) => { x.monday = "x"; })), JSON.stringify(tief(w, (x) => { delete x.tag; x.n = i; })), "{kaputt", null, "null"][art];
      await setz(t, wert, v); if (art >= 3 && art <= 6) { soll.add(`${K + t} ${v}`); }
      const a = teil(await als(chefin, () => roh(ALT), "commit")), n = teil(await als(chefin, () => roh(NEU), "commit")), m = jeKey(n.kv);
      expect(jeKey(kopienVoll(n.plan, n.kv))).toEqual(jeKey(a.kv)); expect(m[K + t].gleich === true, `Art ${art}`).toBe(art <= 2); if (art > 2) { anders++; expect(n.kv.find((x) => x.key === K + t).value).toBe(wert); }
      const da = await vermerke(); if (i === 0) for (const x of da) soll.add(x); expect(da).toEqual([...soll].sort()); expect(teil(await als(chefin, () => roh(NEU), "commit"))).toEqual(n); expect(await vermerke()).toEqual(da);
    }
    expect(arten.size).toBe(9); expect(anders).toBeGreaterThan(15);
    // der Plan ändert sich, die Kopie bleibt : sofort verschieden
    const t = tags[0]; await setz(t, JSON.stringify(plan[t].woche), 999); expect(jeKey(teil(await als(chefin, () => roh(NEU), "commit")).kv)[K + t].gleich).toBe(true);
    await still(() => q("update public.plan_wochen set kopf = kopf || '{\"probe\": 5}' where tag = $1", [t])); const n = teil(await als(chefin, () => roh(NEU), "commit")); expect(jeKey(n.kv)[K + t].gleich).toBeUndefined(); expect(n.kv.find((x) => x.key === K + t).value).toBe(JSON.stringify(plan[t].woche)); expect(await vermerke()).toContain(`${K + t} 999`);
    await still(() => q("update public.plan_wochen set kopf = kopf - 'probe' where tag = $1", [t]));
    expect(kopienVoll({}, [{ key: K + t, gleich: true }])).toBe(null);
  }, 300000);
  it("④ zu für Konten ; noch einmal gesetzt ; zurück ; ein fremder Text bleibt", async () => {
    await expect(als(chefin, () => q("select * from public.oeffnung_woche_gleich_1224"))).rejects.toThrow(/permission denied/);
    expect((await q("select has_function_privilege('anon', 'public.oeffnung_wochen_kopie_1224(text[])', 'execute') a, has_function_privilege('authenticated', 'public.oeffnung_wochen_kopie_1224(text[])', 'execute') b"))[0]).toEqual({ a: false, b: true });
    const nach = await stand(); await db.exec(MIG); expect(await stand()).toBe(nach); await db.exec(INV); const vor = await stand(), namen = new Map(JSON.parse(vor).map((x) => [x.f, x.d]));
    expect(JSON.parse(nach).filter((x) => namen.get(x.f) !== x.d).map((x) => x.f)).toEqual(["oeffnung_buendel_lesen(jsonb)", "oeffnung_wochen_kopie_1224(text[])"]); await db.exec(INV); expect(await stand()).toBe(vor);
    await db.exec("do $$ begin execute replace(pg_get_functiondef('public.oeffnung_buendel_lesen(jsonb)'::regprocedure), 'select json_build_object(''tags'', to_json(k)', 'select json_build_object(''tags'',  to_json(k)'); end $$"); const x = JSON.parse(await stand()).find((y) => y.f === "oeffnung_buendel_lesen(jsonb)").d; expect(x).not.toBe(namen.get("oeffnung_buendel_lesen(jsonb)")); await db.exec(MIG); expect(JSON.parse(await stand()).find((y) => y.f === "oeffnung_buendel_lesen(jsonb)").d).toBe(x);
  }, 300000);
});
