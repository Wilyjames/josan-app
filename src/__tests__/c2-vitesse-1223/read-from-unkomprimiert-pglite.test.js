// C2-VITESSE-SERVEUR (23.12.2026) — 20261223131000 : app_config.value sans compression. Mêmes réponses pour quatre profils, lecture
// d'une clé plus courte, effet dès la prochaine écriture de clé. DONNÉES INVENTÉES (2 300 clés inventées).
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const M = "20261223131000_read_from_unkomprimiert_1223";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const NEU = lies(`supabase/migrations/${M}.sql`), INV = lies(`supabase/rollback/${M}_inverse.sql`);
const KEYS = ["state:conf2", "app:stammdaten", "state:material", "plan:index", "state:unterkunft", "state:antraege"];
const LESEN = [["kv_zeilen_lesen", "($1::text[])", [KEYS]], ["kv_tabellen_lesen", "($1::text[])", [KEYS]], ["kv_tabellen_lesen_versioniert", "($1::text[], $2::bigint[])", [KEYS, KEYS.map(() => 0)]],
  ["app_state_eigen_viele_lesen", "($1::text[])", [KEYS]], ["app_state_eigen_lesen", "($1)", ["app:stammdaten"]], ["plan_wochen_lesen", "($1::text[])", [["W1-26"]]]];
let W, q;
const stand = async () => (await q(`select a.attstorage::text s, pg_column_compression(c.value) k, md5(c.value::text) m, (select count(*)::int from jsonb_object_keys(c.value)) n
  from public.app_config c, pg_attribute a where c.key = 'read_from' and a.attrelid = 'public.app_config'::regclass and a.attname = 'value'`))[0];
const schreiben = (o) => q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(o)]);
const antworten = async () => {
  const out = {};
  for (const k of ["chefin", "einsatzleiter", "teamleiter", "ma"]) for (const [f, a, p] of LESEN) {
    await W.exec("begin");
    await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" })]); await W.exec("set local role authenticated");
    try { out[`${k} ${f}`] = (await q(`select coalesce(jsonb_agg(to_jsonb(x)), '[]') r from public.${f}${a} x`, p))[0].r; } catch (e) { out[`${k} ${f}`] = `! ${e.message}`; }
    await W.exec("rollback");
  }
  return out;
};
const lesezeit = async () => {
  const ms = [];
  for (let i = 0; i < 7; i++) { const t = performance.now(); await W.exec("do $$ declare x text; begin for i in 1..1000 loop select c.value ->> 'uebung:schluessel_7' into x from public.app_config c where c.key = 'read_from'; end loop; end $$"); ms.push(performance.now() - t); }
  return Math.min(...ms);
};

beforeAll(async () => {
  W = await weltAufbauen(); q = async (s, p) => (await W.query(s, p)).rows;
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  await W.exec("set session_replication_role = replica");
  for (const [k, v] of [["app:stammdaten", { mitarbeiter: [{ id: "anna-a", name: "Probe Anna" }], baustellenAdr: { "Musterstadt Gbf": "Weg 1" } }], ["plan:index", ["W1-26"]], ["state:unterkunft", { unterkuenfte: [] }], ["state:conf2", {}], ["state:antraege", { antraege: [] }]])
    await q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(v)]);
  await W.exec("set session_replication_role = origin");
}, 600000);
afterAll(async () => { if (W) await W.close(); });

describe("20261223131000 · read_from sans compression", () => {
  it("le fichier ne touche que le rangement de la colonne", () => {
    for (const s of [NEU, INV]) {
      const code = s.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
      expect(code.replace(/\s+/g, " ").trim()).toMatch(/^do \$\$ begin perform set_config\('lock_timeout', '2s', true\); alter table public\.app_config alter column value set storage (external|extended); end \$\$;$/);
    }
  });
  it("mêmes réponses pour quatre profils ; la lecture d'une clé est plus courte ; l'inverse rend l'ancien mode", async () => {
    await W.exec(INV);
    await schreiben(Object.fromEntries(Array.from({ length: 2300 }, (_, i) => [`uebung:schluessel_${i}${i === 7 ? "" : `_${createHash("md5").update(String(i)).digest("hex").slice(0, 14)}`}`, i % 9 ? "an" : "aus"])));
    const s0 = await stand(), a0 = await antworten(), t0 = await lesezeit();
    expect(s0.s).toBe("x"); expect(s0.k).toBe("pglz"); expect(s0.n).toBeGreaterThan(2300);
    expect(Object.values(a0).filter((x) => Array.isArray(x)).length).toBeGreaterThan(12);
    await W.exec(NEU);
    const s1 = await stand();
    expect(s1).toEqual({ ...s0, s: "e" });   // la valeur rangée ne bouge pas : ni contenu, ni compression
    await schreiben({ "uebung:schluessel_7": "an" });   // la prochaine écriture de clé, ici sans changement
    const s2 = await stand(), a2 = await antworten(), t2 = await lesezeit();
    expect(s2).toEqual({ ...s0, s: "e", k: null }); expect(a2).toEqual(a0);
    expect(t2).toBeLessThan(t0);
    await W.exec(INV); await schreiben({ "uebung:schluessel_7": "an" });
    expect(await stand()).toEqual(s0);
  });
});
