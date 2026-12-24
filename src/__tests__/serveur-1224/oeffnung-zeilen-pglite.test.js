// ============================================================
//  Z1, audit du serveur (24.12.2026) · 20261224006900 : oeffnung_buendel_lesen livre les lignes, chaque clé une fois (PGlite, monde de banc).
//   ① une app plus ancienne reçoit la même réponse au caractère ; ② la partie « lignes » = kv_zeilen_neu_lesen seule ; avec « ohne », les autres parties
//      perdent exactement les clés déjà livrées, les nomment, et gardent le reste au caractère, pour chaque droit ; ③ inverse au caractère, corps inattendu laissé.
//      DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";
import { buendelRufe } from "../../lib/oeffnungVorab.js";

const NAME = "20261224006900_oeffnung_buendel_zeilen_1224", lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase", f), "utf8"));
const MIG = lies(`migrations/${NAME}.sql`), INV = lies(`rollback/${NAME}_inverse.sql`), NEU = buendelRufe(Date.parse("2026-12-24T12:00:00Z")), ALT = NEU.filter((r) => r.f !== "kv_zeilen_neu_lesen").map(({ ohne: _, ...r }) => r);
let db; const q = async (s, p) => (await db.query(s, p)).rows;
/** Jede Antwort eines Kontos aus derselben Transaktion : dieselbe Uhr. */
const als = async (k, fn) => { await db.exec("begin"); try { await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: k.id, role: "authenticated" })]); await db.exec("set local role authenticated"); return await fn(); } finally { await db.exec("rollback"); } };
const buendel = async (r) => (await q("select public.oeffnung_buendel_lesen($1::jsonb)::text t", [JSON.stringify(r)]))[0].t;
const stand = async () => JSON.stringify(await q("select oid::regprocedure::text f, md5(pg_get_functiondef(oid)) d, proacl::text a from pg_proc where pronamespace = 'public'::regnamespace and prokind = 'f' order by 1"));

beforeAll(async () => {
  db = (await weltBauen({ log: () => {} })).db; for (const n of ["20261224011200_oeffnung_telefon_1224", "20261224010900_oeffnung_wochen_kopie_1224", "20261224010100_oeffnung_teil_nur_wo_noetig_1224", "20261224010000_oeffnung_wochen_index_1224"]) await db.exec(lies(`rollback/${n}_inverse.sql`)); await db.exec(INV);   // posées après : leur retour d'abord
  const d = (await q("select domaene d from public.kv_zeilen_domaenen")).flatMap((r) => [["lies_zeile." + r.d, "ein"], ["schreib_zeile." + r.d, "ein"]]);
  await q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(Object.fromEntries(d))]);
  await db.exec("begin; select set_config('request.jwt.claims', '{\"role\":\"service_role\"}', true); update public.app_state set value = value || ' ', version = version + 1 where key in ('state:ln','state:msgs','state:antraege','state:conf','state:conf2','state:fuelreq','app:stammdaten') and value is not null; commit");
}, 300000);
afterAll(async () => { await db?.close(); });

describe("das Bündel mit den Zeilen", () => {
  it("① wie gestern für die alte App ; ② die Zeilen und « ohne »", async () => {
    const vor = {}; for (const k of KONTEN) vor[k.drole] = await als(k, () => buendel(ALT)); await db.exec(MIG); let mit = 0;
    for (const k of KONTEN) await als(k, async () => {
      expect(await buendel(ALT), k.drole).toBe(vor[k.drole]); const alt = JSON.parse(vor[k.drole]), neu = JSON.parse(await buendel(NEU)), da = new Set(); expect(neu.length).toBe(NEU.length);
      for (const [i, r] of NEU.entries()) {
        if (r.f !== "kv_zeilen_neu_lesen") continue; expect(neu[i].ok, k.drole).toBe(true); expect(neu[i].ohne).toBe(undefined);
        expect(JSON.stringify(neu[i].d)).toBe((await q("select coalesce(json_agg(t), '[]')::text t from public.kv_zeilen_neu_lesen($1, null) t", [r.k])).map((x) => JSON.stringify(JSON.parse(x.t)))[0]); for (const z of neu[i].d) if (z.da) da.add(z.key);
      }
      mit += da.size; const teile = NEU.map((r, i) => [r, neu[i]]).filter(([r]) => r.f !== "kv_zeilen_neu_lesen");
      teile.forEach(([r, n], i) => {
        const a = alt[i]; expect(n.ok).toBe(a.ok); if (!r.k) { expect(JSON.stringify(n)).toBe(JSON.stringify(a)); return; }
        const weg = r.k.filter((x) => da.has(x)); expect(n.ohne).toEqual(weg);
        const erwartet = Array.isArray(a.d) ? a.d.filter((z) => !weg.includes(z.key)) : Object.fromEntries(Object.entries(a.d).filter(([x]) => !weg.includes(x))); const nach = (d) => (Array.isArray(d) ? [...d].sort((x, y) => (x.key < y.key ? -1 : 1)) : d); expect(nach(n.d), `${k.drole} ${r.f}`).toEqual(nach(erwartet));
      });
    });
    expect(mit).toBeGreaterThan(12);
  }, 300000);
  it("③ rejouable, l'inverse, un corps inattendu", async () => {
    const nach = await stand(); await db.exec(MIG); expect(await stand()).toBe(nach); await db.exec(INV); const vor = await stand(); expect(JSON.parse(vor).filter((x, i) => x.d !== JSON.parse(nach)[i].d).map((x) => x.f)).toEqual(["oeffnung_buendel_lesen(jsonb)"]);
    await db.exec("do $$ begin execute replace(pg_get_functiondef('public.oeffnung_buendel_lesen(jsonb)'::regprocedure), 'höchstens 40', 'höchstens  40'); end $$"); const x = await stand(); await db.exec(MIG); expect(await stand()).toBe(x);
  }, 300000);
});
