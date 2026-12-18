// ============================================================
//  AUDIT §17 K1 (18.12.2026) — 20261218550000_v2_dossier_zweiter.sql dans le monde PGlite (toutes les migrations) :
//   ① clé v2audit:k1_zweiter_1218 AUS (ou dossier AUS) : 55000, rien écrit
//   ② nommer : seulement le premier responsable ou la Leitung ; un compte du Büro, autre que le premier ; verworfen refusé ;
//      même second → neu=false ; changement AJOUTÉ au verlauf ; qui / quand posés par le serveur
//   ③ le second RETROUVE le dossier (zwilling_entscheidungen_meine, rolle « zweiter ») ; un tiers ne le voit pas dans « meine »
//   ④ droits (Mitarbeiter, anon, table), classe betrieb, R6 intacte (lesen sans champ nouveau), inverse (table gardée)
//  Données inventées (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";

const INV = "supabase/rollback/20261218550000_v2_dossier_zweiter_inverse.sql";
const J = (x) => JSON.stringify(x);
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (k, w) => q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text)) on conflict (key) do update set value = public.app_config.value || jsonb_build_object($1::text, $2::text)`, [k, w]);
const als = async (k, sql, p) => {
  await db.exec("begin");
  try {
    if (k === "anon") { await q("select set_config('request.jwt.claims', $1, true)", [J({ role: "anon" })]); await db.exec("set local role anon"); }
    else { await q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]); await db.exec("set local role authenticated"); }
    const r = (await q(sql, p))[0].r; await db.exec("commit"); return r;
  } catch (e) { await db.exec("rollback"); return `${e.code}`; }
};
const A = "ent-00000000000000a1"; const B = "ent-00000000000000b2"; const V = "ent-00000000000000c3";
const OPT = J([{ id: "var-a", geste: "zeuge.erinnern", ablauf: "D9.k1.zeuge" }]);
const setzen = (id, zweiter, wer = "teamleiter") => als(wer, "select public.zwilling_entscheidung_zweiter_setzen($1, $2::uuid) r", [id, zweiter]);
const meine = (wer) => als(wer, "select public.zwilling_entscheidungen_meine() r");
const zweite = (ids, wer = "teamleiter") => als(wer, "select public.zwilling_entscheidung_zweite_lesen($1::text[]) r", [ids]);
const S = (k) => KONTEN[k].sub;

beforeAll(async () => {
  db = await weltAufbauen();
  for (const k of ["zwilling:regler_1213", "concept:v2_dossier_1218"]) await schalter(k, "an");
  for (const id of [A, B, V]) await als("teamleiter", "select public.zwilling_entscheidung_speichern($1, 'Baustelle B', '{}'::jsonb, '{}'::jsonb, $2::jsonb) r", [id, OPT]);
  await als("teamleiter", "select public.zwilling_entscheidung_verwerfen($1, 'doppelt') r", [V]);
}, 1_800_000);
afterAll(async () => { if (db) await db.close(); });

describe("AUDIT 17 · K1 · 20261218550000", () => {
  it("① clé AUS : 55000, rien écrit ; sans le dossier stocké : 55000", async () => {
    expect(await setzen(A, S("einsatzleiter"))).toBe("55000");
    expect(await meine("einsatzleiter")).toBe("55000");
    expect(await zweite([A])).toBe("55000");
    await schalter("v2audit:k1_zweiter_1218", "an"); await schalter("concept:v2_dossier_1218", "aus");
    expect(await setzen(A, S("einsatzleiter"))).toBe("55000");
    await schalter("concept:v2_dossier_1218", "an");
    expect((await q("select count(*)::int n from public.zwilling_entscheidung_zweite"))[0].n).toBe(0);
  });
  it("② qui peut nommer, qui peut être nommé ; neu ; verlauf ajouté", async () => {
    expect(await setzen(A, S("einsatzleiter"), "unterkunft")).toBe("42501");            // ni premier responsable ni Leitung
    expect(await setzen(A, S("ma"))).toBe("22023");                                      // pas un compte du Büro
    expect(await setzen(A, S("teamleiter"))).toBe("22023");                              // soi-même
    expect(await setzen(V, S("einsatzleiter"))).toBe("22023");                           // verworfen
    expect(await setzen("ent-ffffffffffffffff", S("einsatzleiter"))).toBe("22023");
    const z = await setzen(A, S("einsatzleiter"));
    expect(z).toMatchObject({ entscheidung_id: A, zweiter: S("einsatzleiter"), gesetzt_von: S("teamleiter"), neu: true });
    expect(z.gesetzt_am).toBeTruthy();
    expect(await setzen(A, S("einsatzleiter"))).toMatchObject({ neu: false });
    const z2 = await setzen(A, S("fuhrpark"), "chefin");                                 // la Leitung change le second
    expect(z2).toMatchObject({ zweiter: S("fuhrpark"), gesetzt_von: S("chefin"), neu: true });
    expect(z2.verlauf.map((x) => [x.vorher, x.nachher, x.wer])).toEqual([[null, S("einsatzleiter"), S("teamleiter")], [S("einsatzleiter"), S("fuhrpark"), S("chefin")]]);
  });
  it("③ le second retrouve le dossier ; un tiers ne le voit pas dans « meine »", async () => {
    const m = await meine("fuhrpark");
    expect(m.map((d) => [d.id, d.rolle, d.objekt])).toEqual([[A, "zweiter", "Baustelle B"]]);
    expect((await meine("teamleiter")).map((d) => [d.id, d.rolle]).sort()).toEqual([[A, "erster"], [B, "erster"], [V, "erster"]]);
    expect(await meine("einsatzleiter")).toEqual([]);                                     // ancien second : plus dans « meine »
    expect((await zweite([A, B])).map((x) => [x.entscheidung_id, x.zweiter])).toEqual([[A, S("fuhrpark")]]);
  });
  it("④ droits, classe, R6 intacte, inverse", async () => {
    expect(await setzen(A, S("einsatzleiter"), "ma")).toBe("42501");
    expect(await meine("ma")).toBe("42501");
    expect(await meine("anon")).toBe("42501");
    expect(await als("teamleiter", "select count(*)::int r from public.zwilling_entscheidung_zweite")).toBe("42501");
    expect((await q("select klasse from public.tabellen_klassen where tabelle = 'zwilling_entscheidung_zweite'"))[0].klasse).toBe("betrieb");
    const r6 = await als("teamleiter", "select public.zwilling_entscheidungen_lesen($1) r", [A]);
    expect(Object.keys(r6[0])).not.toContain("zweiter");                                  // R6 rend exactement ses champs d'hier
    await db.exec(fs.readFileSync(path.join(process.cwd(), INV), "utf8"));
    expect((await q("select count(*)::int n from public.zwilling_entscheidung_zweite"))[0].n).toBe(1);
    expect((await q("select count(*)::int n from pg_proc where proname in ('zwilling_entscheidung_zweiter_setzen','zwilling_entscheidungen_meine','zwilling_entscheidung_zweite_lesen','v2_dossier_zweite_zeile','v2_dossier_zweiter_an')"))[0].n).toBe(0);
    expect((await als("teamleiter", "select public.zwilling_entscheidungen_lesen($1) r", [A]))[0].id).toBe(A);   // R6 marche toujours
  });
});
