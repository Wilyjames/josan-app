// ============================================================
//  LAUF 4 · ma-erreichbarkeit · LOT SUIVANT (accepté par la coordination) —
//  migration 20261106150200.
//  (1) D4 en SQL connaît l'absence ACCORDÉE, règle de deckung.js : freigaben[id]
//      null couvre, bis en texte (bis || von), deletedAt falsy, demi-journée =
//      journée ; une date invalide ignore l'antrag et le note, sans exception ;
//      lecture tombée → doctrine du client ; coût borné (350 × 3000 < 300 ms).
//  (2) bestaetigung_erinnerungen_woche : {ma_id, stufe, am}, Dispo seulement.
//  DONNÉES INVENTÉES.
// ============================================================
/* global process */
process.env.TZ = "Europe/Berlin";
import { describe, it, expect, beforeAll, afterAll, beforeEach } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { deckendeAbwesenheit } from "../../modules/abwesenheit/deckung.js";

let db; let ver = 9900;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function kv(key, wert) {
  ver += 1;
  await db.query(`insert into public.app_state (key, value, version) values ($1,$2,$3)
    on conflict (key) do update set value = excluded.value, version = excluded.version`,
  [key, typeof wert === "string" ? wert : JSON.stringify(wert), ver]);
}
const ID = (n) => `00000000-0000-4000-8000-0000000e5b0${n}`;
const TAG = "09.11-15.11.26";
const tagRoh = () => ["07:00-15:00", "Kunde", "A-1", "", "", "", ""];
const zelle = (gm, maId = "") => ["SAKRA", gm, "", "", ...(maId ? [maId, ""] : [])];
const lauf = async (j = "2026-11-05T08:00:00Z") => (await eins(`select public.bestaetigung_erinnern($1::timestamptz) r`, [j])).r;
const lebend = async () => (await q(`select quelle_id from public.notifications
  where quelle_id like 'bestaetigung-erinnerung:${TAG}:%' and zurueckgezogen_am is null order by 1`)).map((x) => x.quelle_id);
const Q = (ma, stufe) => `bestaetigung-erinnerung:${TAG}:${ma}:${stufe}`;
const als = async (sub, fn) => {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
};

async function woche(tag, montag, kasten) {
  const bs = (await eins(`insert into public.baustellen (name) values ($1) returning id`, [`S ${tag}`])).id;
  const w = (await eins(`insert into public.plan_wochen (tag, monday, kopf) values ($1,$2,$3) returning id`, [tag, montag, JSON.stringify({ tag })])).id;
  const b = (await eins(`insert into public.plan_bloecke (woche_id, block_index, zeilen_anzahl) values ($1,0,60) returning id`, [w])).id;
  for (const [d, roh, zeilen] of kasten) {
    const s = (await eins(`insert into public.schichten (baustelle_id, datum, woche_id, block_id, block_index, wochentag, roh, belegt)
      values ($1, ($2::date + $3::int), $4, $5, 0, $3, $6, true) returning id`, [bs, montag, d, w, b, JSON.stringify(roh)])).id;
    for (const [pi, z] of zeilen) await db.query(`insert into public.schicht_zeilen (schicht_id, zeilen_index, roh) values ($1,$2,$3)`, [s, pi, JSON.stringify(z)]);
  }
}

export const _WA = 0; const WA = { [`${TAG}_max muster`]: "2026-11-03T09:00:00.000Z", [`${TAG}_jon doe`]: "2026-11-03T09:00:00.000Z", [`${TAG}_john doe`]: "2026-11-03T09:00:00.000Z" };
const krank = (extra = {}) => ({ id: "k1", typ: "krank", status: "genehmigt", mitarbeiterId: "m7", name: "John Doe", von: "2026-11-09", bis: "2026-11-10", ...extra });
const urlaub = (extra = {}) => ({ id: "u1", typ: "urlaub", status: "genehmigt", mitarbeiterId: "m7", name: "John Doe", von: "2026-11-09", bis: "2026-11-10", ...extra });
const m7 = async () => (await lebend()).filter((x) => x.includes(":m7:"));

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const leute = [["Max Muster", "h1"], ["John Doe", "m7"]];
  for (const [i, [name, m]] of leute.entries())
    await db.exec(`insert into auth.users (id, email) values ('${ID(i + 1)}', '${m}@s.test');
      insert into public.profiles (id, email, role, drole, droles, aktiv, mitarbeiter_id) values ('${ID(i + 1)}', '${m}@s.test', 'mitarbeiter', null, '{}', true, '${m}');
      insert into public.mitarbeiter (name, source_key) values ('${name}', '${m}');`);
  await db.exec(`insert into auth.users (id, email) values ('${ID(9)}', 'dispo@s.test');
    insert into public.profiles (id, email, role, drole, aktiv) values ('${ID(9)}', 'dispo@s.test', 'disposition', 'chefin', true);`);
  await db.exec(`insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing;`);
  await woche(TAG, "2026-11-09", [
    [0, tagRoh(), [[0, zelle("Max Muster", "h1")], [2, zelle("Jon Doe", "m7")]]],
    [1, tagRoh(), [[2, zelle("John Doe", "m7")]]],
  ]);
  await kv("state:conf2", {});
  await kv("state:wa", WA);
}, 600000);
afterAll(async () => { if (db) await db.close(); });
const out = (k, v) => console.log(`PROBE9SQL ${k} ${JSON.stringify(v)}`);
const offen = async (wa) => (await q(`select o.tag, o.name, o.ma_id from public.bestaetigung_offen_anwesend('2026-11-05T08:00:00Z',
    $1::jsonb, '{}'::jsonb, '{}'::jsonb, '[]'::jsonb, '{}'::jsonb) o order by 1, 2, 3`, [JSON.stringify(wa)]));
describe("sondes T9", () => {
  it("D · ligne insérée : le JS retrouve l'orpheline (p1→p2), le SQL déclare la liste périmée", async () => {
    const T5 = "30.11-06.12.26"; const AM = "2026-11-03T09:00:00.000Z";
    await woche(T5, "2026-11-30", [[0, tagRoh(), [[0, zelle("Max Muster", "h1")], [1, zelle("Jon Doe", "m7")]]],
      [1, tagRoh(), [[1, zelle("John Doe", "m7")]]], [2, tagRoh(), [[2, zelle("Jon Doe")]]]]);
    const base = { [`${T5}_jon doe`]: AM, [`${T5}_john doe`]: AM, [`${T5}_max muster`]: AM };
    const r = {};
    for (const [n, l] of [["listeEnvoi_p1", "b0:t2:p1@"], ["listeJuste_p2", "b0:t2:p2@"], ["vide", ""]])
      r[n] = (await offen({ ...base, [`ohne:${T5}_jon doe`]: l })).filter((x) => x.tag === T5).map((x) => `${x.name}/${x.ma_id}`);
    out("D", r);
    // et par bestaetigung_erinnern (state:wa_ohne lue par la fonction)
    await kv("state:wa", base); await kv("state:wa_ohne", { [`${T5}_jon doe`]: "b0:t2:p1@" }); await kv("state:antraege", []);
    await db.exec(`delete from public.notifications where quelle_id like 'bestaetigung-erinnerung:%'`);
    const l = await lauf();
    const n5 = (await q(`select quelle_id from public.notifications where quelle_id like 'bestaetigung-erinnerung:${T5}:%' and zurueckgezogen_am is null`)).map((x) => x.quelle_id);
    await kv("state:wa_ohne", { [`${T5}_jon doe`]: "b0:t2:p2@" });
    await db.exec(`delete from public.notifications where quelle_id like 'bestaetigung-erinnerung:%'`);
    await lauf();
    const n5b = (await q(`select quelle_id from public.notifications where quelle_id like 'bestaetigung-erinnerung:${T5}:%' and zurueckgezogen_am is null`)).map((x) => x.quelle_id);
    out("D-lauf", { lauf: l, listeEnvoi: n5, listeJuste: n5b });
  });
  it("Z · rejeu ×2 150200 → 150500, puis 150500 → 150200", async () => {
    const fx = async () => (await q(`select p.proname, md5(pg_get_functiondef(p.oid)) h from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname like 'bestaetigung%' order by 1, 2`)).map((x) => `${x.proname}:${x.h.slice(0, 8)}`);
    const zeile = async () => (await q(`select muster, recht, md5(notiz) n from public.app_state_schreibmatrix_ergaenzung where muster in ('state:wa','state:wa_ohne') order by 1`));
    const a = { f: await fx(), z: await zeile() };
    const fehler = [];
    for (const f of ["20261106150200_lauf4_d4_abwesenheit_letzte_erinnerung.sql", "20261106150500_lauf4_wa_ohne_schluessel.sql",
      "20261106150200_lauf4_d4_abwesenheit_letzte_erinnerung.sql", "20261106150500_lauf4_wa_ohne_schluessel.sql",
      "20261106150500_lauf4_wa_ohne_schluessel.sql", "20261106150200_lauf4_d4_abwesenheit_letzte_erinnerung.sql"]) {
      try { await spielen(db, f); } catch (e) { fehler.push(`${f}: ${e.message}`); }
    }
    const b = { f: await fx(), z: await zeile() };
    out("Z", { n: a.f.length, gleichF: JSON.stringify(a.f) === JSON.stringify(b.f), gleichZ: JSON.stringify(a.z) === JSON.stringify(b.z), z: b.z, fehler });
  });
  it("L · qui lit state:wa_ohne (S1 lesen_scharf ein/aus), lesematrix", async () => {
    await kv("state:wa_ohne", { x: "b0:t0:p0@" }); await kv("state:wa", { y: "t" });
    const lm = await q(`select grundschluessel, permission, scharf from public.app_state_lesematrix where grundschluessel in ('state:wa','state:wa_ohne') or grundschluessel like 'state:wa%'`);
    const res = {};
    for (const scharf of [true, false]) {
      await db.query(`update public.app_state_ma_schalter set lesen_scharf = $1`, [scharf]);
      for (const [wer, sub] of [["m7", ID(2)], ["dispo", ID(9)]])
        res[`${wer}/scharf=${scharf}`] = await als(sub, async () => (await q(`select key from public.app_state where key in ('state:wa','state:wa_ohne') order by 1`)).map((x) => x.key));
    }
    await db.query(`update public.app_state_ma_schalter set lesen_scharf = true`);
    out("L", { lm, res });
  });
});
