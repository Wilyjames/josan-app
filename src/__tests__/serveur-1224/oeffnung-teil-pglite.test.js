// ============================================================
//  Z1, audit du serveur (24.12.2026) · 20261224010100 : dans l'ouverture, la part propre seulement là où la ligne entière est refusée (PGlite, monde de banc).
//   ① une app plus ancienne : même réponse au caractère ; ② l'app neuve, chaque compte : pour chaque magasin, ce que l'app prend (la ligne, sinon la part) est
//      exactement ce qu'elle prenait hier ; la direction ne reçoit plus la part ; qui est refusé la reçoit ; ③ une ligne vide n'est pas « livrée » ;
//   ④ rejeu, retour exact, autre texte laissé.   DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";
import { buendelRufe } from "../../lib/oeffnungVorab.js";

const N = "20261224010100_oeffnung_teil_nur_wo_noetig_1224", lies = (f) => __anwenden(() => fs.readFileSync(f, "utf8")), MIG = lies(`supabase/migrations/${N}.sql`), INV = lies(`supabase/rollback/${N}_inverse.sql`);
const NEU = buendelRufe(Date.parse("2026-12-24T12:00:00Z")), GESTERN = NEU.map(({ ganz: _, ...r }) => r), EIG = NEU.flatMap((r, i) => (r.f === "app_state_eigen_viele_lesen" ? [i] : [])), KEYS = EIG.flatMap((i) => NEU[i].k), teil = (l) => Object.assign({}, ...EIG.map((i) => l[i].d));   // Z1 24.12 : zwei Teile, je Weg einer
let db; const q = async (s, p) => (await db.query(s, p)).rows;
const als = async (k, fn) => { await db.exec("begin"); try { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: k.id, role: "authenticated" })]); await db.exec("set local role authenticated"); return await fn(); } finally { await db.exec("rollback"); } };
const buendel = async (r) => (await q("select public.oeffnung_buendel_lesen($1::jsonb)::text t", [JSON.stringify(r)]))[0].t;
const stand = async () => JSON.stringify(await q("select oid::regprocedure::text f, md5(pg_get_functiondef(oid)) d, proacl::text a from pg_proc where pronamespace = 'public'::regnamespace and prokind = 'f' order by 1"));
/** Was die App je Schlüssel nimmt : die ganze Zeile, sonst den Teil (supabase.js#getViele). */
const nimmt = (l) => { const zeile = {}; NEU.forEach((r, i) => { if (r.f === "app_state" && l[i].ok) for (const z of l[i].d) zeile[z.key] = z; }); return Object.fromEntries(KEYS.map((k) => [k, zeile[k] ? { ganz: zeile[k] } : { teil: teil(l)[k] ?? null }])); };

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db; await db.exec("set session_replication_role = replica");
  for (const k of KEYS) await q("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do nothing", [k, JSON.stringify(k === "state:chatindex" ? {} : { probe: [{ id: "x", maId: "m" }] })]);
  await db.exec("set session_replication_role = origin");
}, 300000);
afterAll(async () => { await db?.close(); });

describe("der eigene Teil, nur wo er gebraucht wird", () => {
  it("①② jedes Konto", async () => {
    for (const i of EIG) expect(NEU[i].ganz).toBe(true); await db.exec(INV); const vor = {}, vorNeu = {}; for (const k of KONTEN) { vor[k.drole] = await als(k, () => buendel(GESTERN)); vorNeu[k.drole] = await als(k, () => buendel(NEU)); }
    for (const k of KONTEN) expect(vorNeu[k.drole], "der alte Server übersieht « ganz »").toBe(vor[k.drole]);
    await db.exec(MIG); let gespart = 0, teile = 0;
    for (const k of KONTEN) {
      expect(await als(k, () => buendel(GESTERN)), k.drole).toBe(vor[k.drole]);
      const a = JSON.parse(vor[k.drole]), n = JSON.parse(await als(k, () => buendel(NEU))); n.forEach((x, i) => { if (!EIG.includes(i)) expect(JSON.stringify(x), `${k.drole} ${NEU[i].f}`).toBe(JSON.stringify(a[i])); });
      for (const i of EIG) { expect(n[i].ok).toBe(true); expect(n[i].ohne).toEqual(a[i].ohne); } expect(nimmt(n), k.drole).toEqual(nimmt(a));
      gespart += Object.values(teil(a)).filter(Boolean).length - Object.values(teil(n)).filter(Boolean).length; teile += Object.values(teil(n)).filter(Boolean).length;
      if (k.drole === "chefin") expect(Object.keys(teil(n))).toEqual([]);
    }
    expect(gespart).toBeGreaterThan(20); expect(teile).toBeGreaterThan(3);
  }, 300000);
  it("③ eine Zeile ohne Wert zählt nicht als geliefert", async () => {
    await db.exec("set session_replication_role = replica"); const [{ value }] = await q("select value from public.app_state where key = 'state:fuhrpark'"); await q("update public.app_state set value = null where key = 'state:fuhrpark'").catch(() => null); await db.exec("set session_replication_role = origin");
    const [{ leer }] = await q("select value is null leer from public.app_state where key = 'state:fuhrpark'"); if (leer) expect(Object.keys(teil(JSON.parse(await als(KONTEN.find((k) => k.drole === "chefin"), () => buendel(NEU)))))).toEqual(["state:fuhrpark"]);
    await db.exec("set session_replication_role = replica"); await q("update public.app_state set value = $1 where key = 'state:fuhrpark'", [value]); await db.exec("set session_replication_role = origin");
  }, 60000);
  it("④ noch einmal gesetzt ; zurück ; ein fremder Text bleibt", async () => {
    const nach = await stand(); await db.exec(MIG); expect(await stand()).toBe(nach); await db.exec(INV); const vor = await stand(); expect(JSON.parse(vor).filter((x, i) => JSON.stringify(x) !== JSON.stringify(JSON.parse(nach)[i])).map((x) => x.f)).toEqual(["oeffnung_buendel_lesen(jsonb)"]); await db.exec(INV); expect(await stand()).toBe(vor);
    await db.exec("do $$ begin execute replace(pg_get_functiondef('public.oeffnung_buendel_lesen(jsonb)'::regprocedure), 'then erg := to_json(public.app_state_eigen_viele_lesen(k))', 'then erg :=  to_json(public.app_state_eigen_viele_lesen(k))'); end $$"); const x = await stand(); expect(x).not.toBe(vor); await db.exec(MIG); expect(await stand()).toBe(x);
  }, 300000);
});
