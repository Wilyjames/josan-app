// ============================================================
//  AUDIT §19 G3 (18.12.2026) — 20261218540100_v2_dossier_messung.sql dans le monde PGlite (toutes les migrations) :
//   ① clé v2audit:g3_messung_1218 AUS (ou dossier AUS) : 55000, rien écrit
//   ② mesurer : dossier non décidé / ordre non exécuté → 22023 ; ordre « ausgefuehrt » → la mesure, qui / quand serveur ;
//      décision sans ordre (niveau 1) mesurable ; 4 champs exigés ; ajoutée, jamais réécrite (deux observations restent)
//   ③ droits (Mitarbeiter et anon refusés, aucune lecture directe de la table) ; classe betrieb ; inverse (table gardée)
//  Données inventées (comptes de banc _welt.js).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../../__tests__/m2-s-droits/_welt.js";

const INV = "supabase/rollback/20261218540100_v2_dossier_messung_inverse.sql";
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
const A = "ent-00000000000000a1"; const B = "ent-00000000000000b2"; const C = "ent-00000000000000c3";
const OPT = J([{ id: "var-a", geste: "zeuge.erinnern", ablauf: "D9.g3.zeuge" }]);
const messen = (id, felder = ["Team B", "KW 52", "voll besetzt", "Wochenplan"], wer = "chefin") => als(wer, "select public.zwilling_entscheidung_messen($1, $2, $3, $4, $5) r", [id, ...felder]);
const lesen = (ids, wer = "chefin") => als(wer, "select public.zwilling_entscheidung_messungen_lesen($1::text[]) r", [ids]);

beforeAll(async () => {
  db = await weltAufbauen();
  await q("insert into public.netz_motor_stufen (art, element, aktion, stufe) values ('ablauf', 'D9.g3.zeuge', 'alle', 2)");
  for (const k of ["zwilling:regler_1213", "concept:v2_dossier_1218", "concept:vernetzung_1217", "vernetzung:ausfuehrer_1217"]) await schalter(k, "an");
  for (const id of [A, B, C]) await als("chefin", "select public.zwilling_entscheidung_speichern($1, 'B', '{}'::jsonb, '{}'::jsonb, $2::jsonb) r", [id, OPT]);
  const auf = await als("chefin", "select public.zwilling_auftrag_anlegen('zeuge.erinnern', 'D9.g3.zeuge', null, '{}'::jsonb, 3, $1) r", [`v2dossier:${A}:var-a`]);
  await als("chefin", "select public.zwilling_entscheidung_entscheiden($1, 'var-a', 'wartet_ja', $2::uuid) r", [A, auf.id]);
  await als("chefin", "select public.zwilling_entscheidung_entscheiden($1, 'var-a', 'signal', null) r", [B]);
  globalThis.AUF = auf.id;
}, 1_800_000);
afterAll(async () => { if (db) await db.close(); });

describe("AUDIT 19 · G3 · 20261218540100", () => {
  it("① clé AUS : 55000, rien écrit ; sans le dossier stocké : 55000", async () => {
    expect(await messen(A)).toBe("55000");
    expect(await lesen([A])).toBe("55000");
    await schalter("v2audit:g3_messung_1218", "an"); await schalter("concept:v2_dossier_1218", "aus");
    expect(await messen(A)).toBe("55000");
    await schalter("concept:v2_dossier_1218", "an");
    expect((await q("select count(*)::int n from public.zwilling_entscheidung_messungen"))[0].n).toBe(0);
  });
  it("② seulement une décision exécutée ; 4 champs ; ajoutée, jamais réécrite ; qui / quand serveur", async () => {
    expect(await messen(A)).toBe("22023");                     // ordre « wartet_ja » : pas encore exécuté
    expect(await messen(C)).toBe("22023");                     // non décidé
    expect(await messen("ent-ffffffffffffffff")).toBe("22023");
    await als("chefin", "select public.zwilling_auftrag_ja($1) r", [globalThis.AUF]);
    await als("chefin", "select public.zwilling_auftrag_erledigt($1, true) r", [globalThis.AUF]);
    expect(await messen(A, ["Team B", "", "x", "y"])).toBe("22023");
    const m = await messen(A);
    expect(m).toMatchObject({ entscheidung_id: A, population: "Team B", referenzzeit: "KW 52", ergebnis: "voll besetzt", quelle: "Wochenplan", erfasst_von: KONTEN.chefin.sub });
    expect(m.erfasst_am).toBeTruthy();
    await messen(A, ["Team B", "KW 53", "eine Lücke", "Wochenplan"]);
    expect(await messen(B)).toMatchObject({ entscheidung_id: B });   // niveau 1, sans ordre : mesurable
    const l = await lesen([A, B]);
    expect(l.map((x) => [x.entscheidung_id, x.ergebnis])).toEqual([[A, "voll besetzt"], [A, "eine Lücke"], [B, "voll besetzt"]]);
  });
  it("③ droits, classe, inverse", async () => {
    expect(await messen(A, undefined, "ma")).toBe("42501");
    expect(await lesen([A], "ma")).toBe("42501");
    expect(await lesen([A], "anon")).toBe("42501");
    expect(await als("chefin", "select count(*)::int r from public.zwilling_entscheidung_messungen")).toBe("42501");
    expect((await q("select klasse from public.tabellen_klassen where tabelle = 'zwilling_entscheidung_messungen'"))[0].klasse).toBe("betrieb");
    await db.exec(fs.readFileSync(path.join(process.cwd(), INV), "utf8"));
    expect((await q("select count(*)::int n from public.zwilling_entscheidung_messungen"))[0].n).toBe(3);
    expect((await q("select count(*)::int n from pg_proc where proname like 'zwilling_entscheidung_mess%' or proname like 'v2_dossier_messung%'"))[0].n).toBe(0);
  });
});
