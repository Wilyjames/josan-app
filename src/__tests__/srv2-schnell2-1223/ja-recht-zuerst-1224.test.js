// SRV2-SCHNELL (24.12.2026) — 20261224001700 : « Ja » à un ordre, le droit se vérifie d'abord. Texte de la production posé depuis docs/, comme là-bas. DONNÉES INVENTÉES.
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import { it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const lies = (p) => __anwenden(() => fs.readFileSync(p, "utf8")), N = "20261224001700_ja_recht_zuerst_1224", MIG = `supabase/migrations/${N}.sql`, INV = `supabase/rollback/${N}_inverse.sql`;
const JA = "select public.zwilling_auftrag_ja($1) r", FREMD = "00000000-0000-4000-8000-0000000000ff", NEIN = ["42501", "42501"];
let db, id;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (k, w) => q("insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text)) on conflict (key) do update set value = public.app_config.value || jsonb_build_object($1::text, $2::text)", [k, w]);
const als = async (k, sql, p) => {
  await db.exec("begin");
  try { const rolle = k === "anon" ? "anon" : "authenticated"; await q("select set_config('request.jwt.claims', $1, true)", [JSON.stringify(k === "anon" ? { role: rolle } : { sub: KONTEN[k].sub, role: rolle })]); await db.exec(`set local role ${rolle}`); const r = (await q(sql, p))[0].r; await db.exec("commit"); return r; } catch (e) { await db.exec("rollback"); return e.code; }
};
const def = async () => (await q("select md5(replace(pg_get_functiondef(oid), chr(13), '')) d, proacl::text a from pg_proc where proname = 'zwilling_auftrag_ja'"))[0];
const runde = async () => { const o = {}; for (const wer of ["chefin", "ma", "ma2", "anon"]) o[wer] = [await als(wer, JA, [id]), await als(wer, JA, [FREMD])]; return o; };

beforeAll(async () => {
  db = await weltAufbauen();
  for (const k of ["zwilling:regler_1213", "concept:v2_dossier_1218", "concept:vernetzung_1217", "vernetzung:ausfuehrer_1217", "zwilling:verteilung_1213"]) await schalter(k, "an");
  await q("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('ablauf', 'D9.i172.zeuge', 'alle', 2)");
  id = (await als("chefin", "select public.zwilling_auftrag_anlegen('zeuge.erinnern', 'D9.i172.zeuge', null, '{}'::jsonb, 3, 'zz-ja-1224') r")).id;
}, 1_800_000);
afterAll(async () => { await db?.close(); });

it("base neuve, sans la vérification du Ja : rien à corriger, rien ne change", async () => {
  if ((await q("select to_regprocedure('public.v2_ja_veraltet_an()')::text r"))[0].r) return;   // l'arbre porte déjà 20261220700600
  const vor = await def(); await db.exec(lies(MIG)); expect(await def()).toEqual(vor);
  await db.exec(lies("docs/plan-1217/compte3/besoins/fix-v2-ja-veraltet-1220.sql"));
});
it("texte de la production : ROUGE avant (PT409 sans droit), 42501 après ; le bureau reçoit la même réponse ; rejouable ; retour exact", async () => {
  await db.exec(lies(INV)); const alt = await def(); expect(alt.d).toBe("3808ff47dd60eac9e4b0140862971af0");
  await schalter("fix:v2_ja_veraltet_1220", "an"); await q("update public.zwilling_auftraege set ja_ungueltig_am = now() where id = $1", [id]);
  expect(await runde()).toEqual({ chefin: ["PT409", "22023"], ma: ["PT409", "42501"], ma2: ["PT409", "42501"], anon: NEIN });
  await db.exec(lies(MIG)); const neu = await def(); expect(neu.d).not.toBe(alt.d); expect(neu.a).toBe(alt.a);
  expect(await runde()).toEqual({ chefin: ["PT409", "22023"], ma: NEIN, ma2: NEIN, anon: NEIN });
  await db.exec(lies(MIG)); expect(await def()).toEqual(neu); await db.exec(lies(INV)); expect(await def()).toEqual(alt); await db.exec(lies(MIG));
  // clé éteinte, puis Ja valable : le chemin d'avant, jusqu'au bout
  await schalter("fix:v2_ja_veraltet_1220", "aus"); expect(await als("ma", JA, [id])).toBe("42501"); await schalter("fix:v2_ja_veraltet_1220", "an");
  await q("update public.zwilling_auftraege set ja_ungueltig_am = null where id = $1", [id]); expect((await als("ma", JA, [id]))).toBe("42501"); expect((await als("chefin", JA, [id])).status).toBe("faellig");
});
