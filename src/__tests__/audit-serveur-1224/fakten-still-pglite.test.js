// ============================================================
//  AUDIT-SERVEUR V1 (24.12.2026, compte 4, SRV2) · 20261224004700_fakten_still_1224 (PGlite, arbre entier, monde de banc).
//   ① 60 annonces tirées au sort (deux témoins, faits redits, changés, oubliés, fermés, protégés, titulaires en plus), jouées avec le corps
//      d'hier puis avec le neuf : mêmes réponses, mêmes lignes ; seule « letzte_am » peut être plus vieille, de dix minutes au plus ;
//   ② un fait redit tel quel n'est pas réécrit ; il l'est si quelque chose change, après dix minutes, après un retrait plus récent, ou clé AUS ;
//   ③ pose, rejeu, inverse au caractère ; un corps inattendu arrête la pose.
//  DONNÉES INVENTÉES.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen, KONTEN } from "../../../scripts/r33/boot-bank/welt.mjs";

const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), f), "utf8"));
const MIG = lies("supabase/migrations/20261224004700_fakten_still_1224.sql");
const INV = lies("supabase/rollback/20261224004700_fakten_still_1224_inverse.sql");
const AN = { "zwilling:ein_zustand_1213": "an", "zwilling:echo_still_1216": "an", "concept:v2_ueberwachung_1218": "an", "fix:nur_hauptprofil_1213": "an" };
let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const karte = (o) => q("update public.app_config set value = value || $1::jsonb where key = 'read_from'", [JSON.stringify(o)]);
const melden = async (drole, her, fakten) => {
  await q("select set_config('request.jwt.claims', $1, false), set_config('josan.zwilling_echo', '', false)", [JSON.stringify({ sub: KONTEN.find((k) => k.drole === drole).id, role: "authenticated" })]);
  await db.exec("savepoint r; set local role authenticated");
  try { const r = (await q("select public.zwilling_fakten_melden('kompass', $1::text[], $2::jsonb) r", [her, JSON.stringify(fakten)]))[0].r; await db.exec("reset role; release savepoint r"); return r; } catch (e) { await db.exec("rollback to savepoint r; reset role"); return `fehler ${e.code} ${e.message}`; }
};
let saat; const zufall = (n) => { saat = (saat * 1103515245 + 12345) % 2147483648; return saat % n; };
const H = ["regel_0", "regel_1", "regel_2", "lohn_ist_abweichung"];
const F = (i, o = {}) => ({ id: `${H[i % 4]}:o-${i}`, herkunft: H[i % 4], regel: H[i % 4], titel: `Fakt ${i}`, daten: { text: `T${i}`, anzahl: i }, frist: "2026-12-30", schwere: "orange", inhaber: ["chefin", "einsatzleiter"], ...o });
const zeilen = async () => q("select to_jsonb(z) - 'letzte_am' - 'erste_am' - 'geschlossen_am' - 'nachweis_nr' r, z.geschlossen_am is null offen, (extract(epoch from now() - z.letzte_am))::float8 alter from public.zwilling_fakten z order by z.id");
const defs = async () => (await q("select md5(pg_get_functiondef(oid)) m, proacl::text a from pg_proc where oid = 'public.zwilling_fakten_melden(text,text[],jsonb)'::regprocedure"))[0];
const orte = async () => Object.fromEntries((await q("select id, xmin::text || '/' || ctid::text o from public.zwilling_fakten")).map((r) => [r.id, r.o]));
const zuege = async () => {
  saat = 4711; const out = []; await db.exec("begin");
  try {
    for (let i = 0; i < 60; i++) {
      const n = 5 + zufall(40), her = zufall(5) ? H : H.slice(0, 2);
      const fakten = Array.from({ length: n }, (_, j) => F(j, zufall(4) ? {} : [{ titel: `Neu ${zufall(3)}` }, { frist: "2027-01-0" + (1 + zufall(5)) }, { schwere: "rot" }, { daten: { text: "anders" } }, { inhaber: ["lohn"] }, { inhaber: [] }][zufall(6)])).filter((f) => her.includes(f.herkunft) && zufall(9));
      const wer = ["chefin", "einsatzleiter", "lohn"][zufall(3)];
      if (!zufall(4)) await q("update public.zwilling_fakten set letzte_am = letzte_am - interval '6 minutes'");
      out.push({ i, wer, ant: await melden(wer, her, fakten), z: await zeilen() });
    }
  } finally { await db.exec("rollback"); }
  return out;
};

beforeAll(async () => { db = (await weltBauen({ log: () => {} })).db; await db.exec(INV); await karte(AN); }, 300000);
afterAll(async () => { await db?.close(); });

describe("20261224004700 : un fait redit sans changement ne se réécrit pas", () => {
  it("① 60 annonces au sort : mêmes réponses, mêmes lignes ; l'heure retarde de dix minutes au plus", async () => {
    const vor = await zuege(); await db.exec(MIG); const nach = await zuege();
    let gleich = 0;
    for (const [i, a] of vor.entries()) {
      expect(nach[i].ant, `Zug ${i}`).toEqual(a.ant); expect(nach[i].z.map((z) => [z.r, z.offen]), `Zug ${i}`).toEqual(a.z.map((z) => [z.r, z.offen]));
      for (const [j, z] of a.z.entries()) if (z.offen) { expect(nach[i].z[j].alter - z.alter).toBeLessThanOrEqual(600.001); gleich += nach[i].z[j].alter === z.alter ? 0 : 1; }
      expect(typeof a.ant).toBe("object");
    }
    expect(gleich).toBeGreaterThan(20); expect(vor.reduce((s, a) => s + a.ant.geschlossen, 0)).toBeGreaterThan(10);
  }, 300000);

  it("② la ligne reste ; elle bouge pour un changement, après dix minutes, après un retrait, ou clé AUS", async () => {
    await db.exec("begin");
    try {
      const L = Array.from({ length: 20 }, (_, i) => F(i)).filter((f) => f.herkunft !== "lohn_ist_abweichung");
      expect((await melden("chefin", H, L)).neu).toBe(L.length); const o1 = await orte();
      expect(await melden("chefin", H, L)).toEqual({ neu: 0, bestaetigt: L.length, geschlossen: 0 }); expect(await orte()).toEqual(o1);
      const bewegt = async (fakten) => { const a = await orte(); await melden("chefin", H, fakten); const b = await orte(); return Object.keys(b).filter((k) => a[k] !== b[k]).sort(); };
      expect(await bewegt(L.map((f, i) => (i === 3 ? { ...f, titel: "anders" } : f)))).toEqual([`kompass:${L[3].id}`]);
      await bewegt(L);
      await q("update public.zwilling_fakten set letzte_am = now() - interval '11 minutes' where id = $1", [`kompass:${L[5].id}`]); expect(await bewegt(L)).toEqual([`kompass:${L[5].id}`]);
      await q("insert into public.zwilling_rueckzug (fakt_id, am) values ($1, now()) on conflict (fakt_id) do update set am = excluded.am", [`kompass:${L[6].id}`]); expect(await bewegt(L)).toEqual([`kompass:${L[6].id}`]);
      await q("delete from public.zwilling_rueckzug");
      await karte({ "zwilling:echo_still_1216": "aus" }); expect((await bewegt(L)).length).toBe(L.length);
    } finally { await db.exec("rollback"); }
  }, 300000);

  it("③ pose, rejeu, inverse ; un corps inattendu arrête la pose", async () => {
    await db.exec(INV); const alt = await defs(); await db.exec(MIG); const neu = await defs(); expect(neu.m).not.toBe(alt.m); expect(neu.a).toBe(alt.a);
    await db.exec(MIG); expect(await defs()).toEqual(neu); await db.exec(INV); await db.exec(INV); expect(await defs()).toEqual(alt);
    await db.exec("begin; create or replace function public.zwilling_fakten_melden(p_quelle text, p_herkunft text[], p_fakten jsonb) returns jsonb language sql security definer set search_path = '' as $$ select null::jsonb $$");
    await expect(db.exec(MIG)).rejects.toThrow(/Anker/); await db.exec("rollback");
  }, 300000);
});
