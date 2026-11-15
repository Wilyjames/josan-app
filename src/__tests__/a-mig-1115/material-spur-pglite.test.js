// ============================================================
//  HOTFIX lies-zeile 15.11.2026 — state:material : les lignes « Spur » des 6 parts
//  retirées de la spec par 20261031560200 sont marquées effacées (daten = NULL),
//  après copie dans kv_zeilen_spur. Migration 20261115100200_lies_zeile_material_spur.sql.
//
//  MONDE COMME EN PROD : migrations jusqu'à 560200 (exclue), schreib_zeile.material EIN,
//  rückfüllen (lignes des 10 parts), puis 560200 et toutes les suivantes SAUF 100200,
//  une écriture du blob, la forme remplie (kv_zeilen_form_rueckfuellen, comme M4).
//  DONNÉES INVENTÉES.
//
//  (0) avant : parité de lecture abweichend 1, mais la recomposition = le blob.
//  (1) kv_zeilen_form_rueckfuellen seul ne répare PAS (abweichend reste 1).
//  (2) 100200 : parité 0 écart, gleich 1, lecture par la porte = le blob.
//  (3) seules les lignes Spur changent : app_state, kv_zeilen_form et les lignes des
//      4 parts de la spec sont à l'octet ; les Spur sont NULL, copiées telles quelles.
//  (4) rejouable : un 2e passage ne copie ni ne marque rien, parité 0.
//  (5) le RÜCKWEG de l'en-tête rend les lignes à l'octet (et l'écart revient) ; rejouer répare.
//  (6) une écriture du blob après : parité 0 ; une écriture par la porte (part audit) : parité 0.
//  (7) 0 DELETE dans le fichier ; kv_zeilen_spur sans droit pour anon/authenticated.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const U4E = "20261031560200_r3637_u4_material_anmeldung_eng.sql";
const HF = "20261115100200_lies_zeile_material_spur.sql";
const KEY = "state:material";
const MONA_U = "00000000-0000-4000-8000-0000a1150001";
const SPEC4 = ["audit", "vorschlagEntscheidungen", "qrEinzelKategorien", "geloeschteStammdaten"];
const t = (x) => JSON.stringify(x);
let db;
const admin = async (s, p) => {
  await db.exec("reset role");
  await db.query("select set_config('request.jwt.claims', '', false)");
  return (await db.query(s, p)).rows;
};
const als = async (sub, s, p) => {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return { rows: (await db.query(s, p)).rows, fehler: null }; }
  catch (e) { return { rows: null, fehler: { code: e.code, message: String(e.message || e) } }; }
  finally { await db.exec("reset role"); }
};
const par = async () => (await admin("select public.kv_zeilen_lese_paritaet('material') p"))[0].p;
const zeilen = async () => admin("select teil, eintrag_id, daten::text as daten, version from public.kv_zeilen where schluessel = $1 order by teil, eintrag_id", [KEY]);
const blob = async () => (await admin("select md5(value) m, version from public.app_state where key = $1", [KEY]))[0];
const form = async () => (await admin("select md5(form::text) m, kv_version from public.kv_zeilen_form where schluessel = $1", [KEY]))[0];
const START = () => ({
  inventar: [{ id: "art-1", name: "Scheibe", bestand: 10 }, { id: "art-2", name: "Leuchte", bestand: 1 }],
  bewegungen: [{ id: "b-1", artikelId: "art-1", menge: 2 }],
  rueckgaben: [{ id: "r-1", artikelId: "art-1", menge: 1 }], verbrauch: [], nichtErhalten: [],
  vorschlagEntscheidungen: { "art-1|nach": { status: "abgelehnt" } },
  qrEinzelKategorien: { Signale: true }, geloeschteStammdaten: ["art-9"],
  baustellenQr: { bs: { token: "t1" } }, audit: [{ id: "a-1", aktion: "x" }],
});
let vor0, vorHF, hfDa;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  hfDa = fs.existsSync(path.join(MIG, HF));
  const liste = migrationsListe();
  const i = liste.indexOf(U4E);
  if (i < 0) throw new Error(`${U4E} fehlt`);
  for (const f of liste.slice(0, i)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await admin("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  await admin("insert into public.app_state (key, value, version) values ($1, $2, 7) on conflict (key) do update set value = excluded.value, version = 7", [KEY, t(START())]);
  await admin("update public.app_config set value = coalesce(value, '{}'::jsonb) || '{\"schreib_zeile.material\":\"ein\"}'::jsonb where key = 'read_from'");
  await admin("select public.kv_zeilen_rueckfuellen('material', true)");
  for (const f of liste.slice(i)) if (f !== HF) await spielen(db, f);
  await admin("insert into auth.users (id, email) values ($1, 'mona@a1115.test') on conflict do nothing", [MONA_U]);
  await admin("insert into public.profiles (id, email, role, drole) values ($1, 'mona@a1115.test', 'material', 'material') on conflict (id) do nothing", [MONA_U]);
  // une écriture du blob après 560200 (comme en prod : v452)
  const w = START(); w.inventar[0].bestand = 9; w.audit.push({ id: "a-2", aktion: "y" });
  await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [t(w), KEY]);
  vor0 = await par();
}, 900000);
afterAll(async () => { if (db) await db.close(); });

describe("HOTFIX lies-zeile · material : lignes Spur des parts retirées", () => {
  it("(0) avant : abweichend 1 parce que des lignes vivantes hors spec existent", async () => {
    const teile = new Set((await zeilen()).filter((z) => z.daten !== null).map((z) => z.teil));
    expect([...teile].filter((x) => !SPEC4.includes(x)).sort()).toEqual(["baustellenQr", "bewegungen", "inventar", "rueckgaben"]);
    const spec = (await admin("select spec from public.kv_zeilen_domaenen where domaene = 'material'"))[0].spec;
    expect(spec.map((s) => s.teil)).toEqual(SPEC4);
  });

  it("(1) kv_zeilen_form_rueckfuellen seul ne répare pas ; la recomposition est pourtant = blob", async () => {
    const r = (await admin("select public.kv_zeilen_form_rueckfuellen('material') r"))[0].r;
    expect(r.form).toBe(1);
    const p = await par();
    expect(p.schluessel).toBe(1);
    expect(p.abweichend).toBe(1);
    expect(p.form_fehlt).toBe(0);
    const g = (await admin(`select public.kvl_zusammensetzen(d.spec,
        coalesce((select jsonb_agg(jsonb_build_object('t', k.teil, 'i', k.eintrag_id, 'd', k.daten)) from public.kv_zeilen k where k.schluessel = $1 and k.daten is not null), '[]'::jsonb),
        true, f.form) = a.value::jsonb as gleich
      from public.kv_zeilen_domaenen d, public.kv_zeilen_form f, public.app_state a
     where d.domaene = 'material' and f.schluessel = $1 and a.key = $1`, [KEY]))[0].gleich;
    expect(g).toBe(true);
    vorHF = { zeilen: await zeilen(), blob: await blob(), form: await form() };
  });

  it("(2) 100200 : parité 0 écart, gleich 1 ; la porte lit en lignes = le blob", async () => {
    expect(hfDa, `Migration ${HF} fehlt`).toBe(true);
    await spielen(db, HF);
    const p = await par();
    expect(p.abweichend).toBe(0);
    expect(p.unlesbar).toBe(0);
    expect(p.form_fehlt).toBe(0);
    expect(p.gleich).toBe(1);
    await admin("update public.app_config set value = value || '{\"lies_zeile.material\":\"ein\"}'::jsonb where key = 'read_from'");
    const r = await als(MONA_U, "select * from public.kv_zeilen_lesen(array[$1])", [KEY]);
    expect(r.fehler).toBeNull();
    const row = r.rows[0];
    expect(row.quelle, t(row)).toBe("zeilen");
    const b = (await admin("select value from public.app_state where key = $1", [KEY]))[0].value;
    expect(JSON.parse(row.value)).toEqual(JSON.parse(b));
    await admin("update public.app_config set value = value - 'lies_zeile.material' where key = 'read_from'");
  });

  it("(3) seules les lignes Spur changent ; copie à l'octet dans kv_zeilen_spur", async () => {
    expect(await blob()).toEqual(vorHF.blob);
    expect(await form()).toEqual(vorHF.form);
    const nach = await zeilen();
    expect(nach.length).toBe(vorHF.zeilen.length);   // 0 ligne de moins
    const spur = vorHF.zeilen.filter((z) => !SPEC4.includes(z.teil) && z.daten !== null);
    expect(spur.length).toBeGreaterThan(0);
    for (const z of vorHF.zeilen) {
      const n = nach.find((x) => x.teil === z.teil && x.eintrag_id === z.eintrag_id);
      if (SPEC4.includes(z.teil) || z.daten === null) expect(n).toEqual(z);
      else { expect(n.daten).toBeNull(); expect(Number(n.version)).toBe(Number(z.version) + 1); }
    }
    const kopie = await admin("select teil, eintrag_id, daten::text as daten, version from public.kv_zeilen_spur where los = '20261115100200' and aufgehoben_am is null order by teil, eintrag_id");
    expect(kopie).toEqual(spur);
  });

  it("(4) rejouable : 2e passage, rien copié ni marqué, parité 0", async () => {
    const z1 = await zeilen();
    await spielen(db, HF);
    expect(await zeilen()).toEqual(z1);
    expect((await par()).abweichend).toBe(0);
    expect(Number((await admin("select count(*) n from public.kv_zeilen_spur"))[0].n)).toBe(vorHF.zeilen.filter((z) => !SPEC4.includes(z.teil) && z.daten !== null).length);
  });

  it("(5) RÜCKWEG de l'en-tête : lignes rendues à l'octet (hors version), puis rejouer répare", async () => {
    const src = fs.readFileSync(path.join(MIG, HF), "utf8");
    const rw = src.split("-- RÜCKWEG (ohne Verlust) :")[1].split("--   (vorher")[0]
      .split("\n").map((l) => l.replace(/^--\s?/, "")).join("\n");
    await db.exec("reset role");
    await db.exec(rw);
    const nach = await zeilen();
    for (const z of vorHF.zeilen) {
      const n = nach.find((x) => x.teil === z.teil && x.eintrag_id === z.eintrag_id);
      expect(n.daten).toBe(z.daten);
    }
    expect((await par()).abweichend).toBe(1);
    expect(Number((await admin("select count(*) n from public.kv_zeilen_spur where aufgehoben_am is null"))[0].n)).toBe(0);
    await spielen(db, HF);   // nouveau passage : la copie aufgehoben ne bloque pas
    expect((await par()).abweichend).toBe(0);
  });

  it("(6) écritures après : blob puis porte (audit) → parité 0", async () => {
    const w = JSON.parse((await admin("select value from public.app_state where key = $1", [KEY]))[0].value);
    w.inventar.push({ id: "art-3", name: "Kegel", bestand: 5 });
    w.bewegungen = [];
    await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [t(w), KEY]);
    await admin("select public.kv_zeilen_form_rueckfuellen('material')");
    expect((await par()).abweichend).toBe(0);
    const r = await als(MONA_U, "select public.kv_zeilen_setzen($1, $2::jsonb) a", [KEY, t([{ teil: "audit", id: "a-3", alt: null, neu: t({ id: "a-3", aktion: "z" }) }])]);
    expect(r.fehler, t(r.fehler)).toBeNull();
    expect(r.rows[0].a && r.rows[0].a.ok, t(r.rows[0].a)).toBe(true);
    await admin("select public.kv_zeilen_form_rueckfuellen('material')");
    const p = await par();
    expect(p.abweichend).toBe(0);
    expect(p.gleich).toBe(1);
  });

  it("(7) 0 DELETE dans le fichier ; kv_zeilen_spur fermée aux clients", async () => {
    const code = fs.readFileSync(path.join(MIG, HF), "utf8").split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(/\bdelete\s+from\b/i.test(code)).toBe(false);
    expect(/\btruncate\b/i.test(code)).toBe(false);
    const g = await admin("select grantee, privilege_type from information_schema.role_table_grants where table_schema = 'public' and table_name = 'kv_zeilen_spur' and grantee in ('anon', 'authenticated')");
    expect(g).toEqual([]);
    const rls = (await admin("select relrowsecurity from pg_class where oid = 'public.kv_zeilen_spur'::regclass"))[0].relrowsecurity;
    expect(rls).toBe(true);
    expect(vor0.schluessel).toBe(1);
  });
});
