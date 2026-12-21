// ============================================================
//  n°452 (M8, 22.11.2026) — RECALAGE de 20261119200000 en 20261122200000, et son INVERSE.
//  Monde : TOUTES les migrations de la branche (dont les dix postérieures au 19.11) SAUF 20261122200000,
//  matrice RLS de PRODUCTION (m2-s-droits/_welt.js). PGlite en mémoire, DONNÉES INVENTÉES.
//   ① md5(pg_get_functiondef) et ACL des fonctions : A (avant) → B (après 20261122200000) → C (après l'inverse,
//      supabase/rollback/20261122200000_hf_homonym_server_lesen_recale_inverse.sql) : C = A à l'octet ;
//      B ne change QUE les 7 fonctions redéfinies (+ la neuve, fermée) ;
//   ② clé ma:homonym_kein_namensrueckfall AUS (absente, puis « aus ») : bestaetigung_offen, _anwesend, la reprise
//      entière, _aenderungen, les groupes, la parité, la garde v1 et la garde « vorbei » rendent EXACTEMENT la
//      même chose en A, B et C — avec un HOMONYME (deux fiches « Anna Arndt », maId anna-a / anna-b) et un
//      RENOMMÉ (cellule à l'ancien nom « Erik Alt » portant la maId erik-e, fiche et compte « Erik Neu »).
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, KONTEN } from "../m2-s-droits/_welt.js";

const DATEI = "20261122200000_hf_homonym_server_lesen_recale.sql";
const PFAD = path.join(process.cwd(), "supabase/migrations", DATEI);
const INVERSE = path.join(process.cwd(), "supabase/rollback", "20261122200000_hf_homonym_server_lesen_recale_inverse.sql");
const ANNA2 = { sub: "00000000-0000-4000-8000-000011110042", maId: "anna-b", name: "Anna Arndt" };
const ERIK = { sub: "00000000-0000-4000-8000-000011110043", maId: "erik-e", name: "Erik Neu" };   // renommé : la cellule dit « Erik Alt »
const TAG = "23.11-29.11.26";
const MONTAG = "2026-11-23";
const VORBEI = "02.11-08.11.26";
const JETZT = "2026-11-19T08:00:00Z";
const anna = KONTEN.ma, bernd = KONTEN.ma2;
let db;
const MESS = {};   // A, B, C
const DEFS = {};

export const GEAENDERT = ["public.bestaetigung_offen(timestamptz,jsonb,jsonb,jsonb)", "public.conf2_vorbei_garde()", "public.conf_v1_ma_garde()",
  "public.uebernahme_bestaetigungen()", "public.bestaetigungen_abweichende_gruppen(jsonb,jsonb)", "public.uebernahme_bestaetigungen_aenderungen()",
  "public.kvs_bestaetigungen_paritaet()"];
const NEU = "public.a22_wochen_eintrag_schluessel(jsonb,text,text,text)";
const AUFRUFER = ["public.bestaetigung_offen_anwesend(timestamptz,jsonb,jsonb,jsonb,jsonb,jsonb)", "public.kvs_bestaetigungen_voll(text,text,bigint,text)"];   // non redéfinies : témoins
const ALLE = [...GEAENDERT, NEU, ...AUFRUFER];

const q = async (sql, p) => (await db.query(sql, p)).rows;
const schalter = (wert) => wert
  ? db.query(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object('ma:homonym_kein_namensrueckfall', $1::text))
      on conflict (key) do update set value = public.app_config.value || excluded.value`, [wert])
  : db.query("update public.app_config set value = value - 'ma:homonym_kein_namensrueckfall' where key = 'read_from'");
async function kvRoh(key, wert) {
  await db.exec("set session_replication_role = replica");
  try {
    await db.query(`insert into public.app_state (key, value, updated_at) values ($1, $2, now())
      on conflict (key) do update set value = excluded.value`, [key, JSON.stringify(wert)]);
  } finally { await db.exec("set session_replication_role = origin"); }
}
const defs = async () => Object.fromEntries((await q(`select x.f, case when p.oid is null then null else md5(pg_get_functiondef(p.oid)) end md5,
    p.proacl::text acl from unnest($1::text[]) x(f) left join pg_proc p on p.oid = to_regprocedure(x.f)`, [ALLE])).map((r) => [r.f, { md5: r.md5, acl: r.acl }]));

const zelle = (gm, maId = "") => ["SAKRA", gm, "", "", maId, ""];
const ZELLEN = [
  [0, 0, zelle("Bernd Baum", "bernd-b")], [0, 1, zelle("Anna Arndt", "anna-a")], [1, 0, zelle("Anna Arndt", "anna-b")],
  [2, 0, zelle("Carl Clever")], [3, 0, zelle("Anna Arndt")], [4, 0, zelle("Dora Dorn")],
  [5, 0, zelle("Erik Alt", "erik-e")],   // le RENOMMÉ : ancien nom dans la cellule, maId de la fiche « Erik Neu »
  [6, 0, zelle("Erik Alt")],             // l'ancien nom, sans maId
];
const g0 = "2026-11-17T09:00:00.000Z";
const WA = { [`${TAG}_bernd baum`]: g0, [`${TAG}_anna arndt`]: g0, [`${TAG}_carl clever`]: g0, [`${TAG}_dora dorn`]: g0, [`${TAG}_erik alt`]: g0 };
const gr = (ts = "2026-11-18T10:00:00.000Z") => ({ st: "bestaetigt", ts });
const OFFEN = {
  leer: [{}, {}],
  bernd_maid: [{ [`${TAG}_bernd-b`]: { name: "Bernd Baum", schichten: { "b0:t0:p0": gr() } } }, {}],
  bernd_name: [{ [`${TAG}_bernd baum`]: { schichten: { "b0:t0:p0": gr() } } }, {}],
  bernd_v1_maid: [{}, { [`${TAG}_bernd-b`]: "2026-11-18T10:00:00.000Z" }],
  bernd_v1_name: [{}, { [`${TAG}_bernd baum`]: "2026-11-18T10:00:00.000Z" }],
  homonym: [{ [`${TAG}_anna-a`]: { name: "Anna Arndt", schichten: { "b0:t0:p1": gr(), "b0:t1:p0": gr(), "b0:t3:p0": gr() } } }, {}],
  homonym_name: [{ [`${TAG}_anna arndt`]: { schichten: { "b0:t0:p1": gr(), "b0:t1:p0": gr(), "b0:t3:p0": gr() } } }, {}],
  homonym_beide: [{ [`${TAG}_anna-a`]: { name: "Anna Arndt", schichten: { "b0:t0:p1": gr() } },
    [`${TAG}_anna-b`]: { name: "Anna Arndt", schichten: { "b0:t1:p0": { st: "abgelehnt", grund: "x", ts: "2026-11-18T10:00:00.000Z" } } } }, {}],
  carl_maid: [{ [`${TAG}_carl-c`]: { name: "Carl Clever", schichten: { "b0:t2:p0": gr() } } }, {}],
  dora_name_inscrit: [{ [`${TAG}_dd-1`]: { name: "Dora  Dorn", schichten: { "b0:t4:p0": gr() } } }, {}],
  erik_altname: [{ [`${TAG}_erik alt`]: { schichten: { "b0:t5:p0": gr(), "b0:t6:p0": gr() } } }, {}],
  erik_neuname: [{ [`${TAG}_erik neu`]: { schichten: { "b0:t5:p0": gr(), "b0:t6:p0": gr() } } }, {}],
  erik_maid_neu: [{ [`${TAG}_erik-e`]: { name: "Erik Neu", schichten: { "b0:t5:p0": gr() } } }, {}],
  erik_maid_alt: [{ [`${TAG}_erik-e`]: { name: "Erik Alt", schichten: { "b0:t5:p0": gr(), "b0:t6:p0": gr() } } }, {}],
  erik_v1_alt: [{}, { [`${TAG}_erik alt`]: "2026-11-18T10:00:00.000Z" }],
};
const offen = async (c2, c1) => q(`select o.tag, o.wk, o.name, o.ma_id, o.beginn::text b, o.erst_gesendet::text eg, o.ma_zelle
    from public.bestaetigung_offen($1::timestamptz, $2::jsonb, $3::jsonb, $4::jsonb) o order by o.beginn, o.name, o.ma_zelle`,
  [JETZT, JSON.stringify(WA), JSON.stringify(c2), JSON.stringify(c1)]);
const anwesend = async (c2, c1) => q(`select o.wk, o.ma_id, o.beginn::text b, o.gesendet::text g
    from public.bestaetigung_offen_anwesend($1::timestamptz, $2::jsonb, $3::jsonb, $4::jsonb, '[]'::jsonb, '{}'::jsonb) o order by o.beginn, o.ma_id`,
  [JETZT, JSON.stringify(WA), JSON.stringify(c2), JSON.stringify(c1)]);

async function schreiben(sub, key, schluessel, eintrag, vorher = {}) {
  await db.exec("begin");
  try {
    await db.exec("set local session_replication_role = replica");
    for (const [k, v] of Object.entries(vorher)) {
      await db.query(`insert into public.app_state (key, value, updated_at) values ($1, $2, now())
        on conflict (key) do update set value = excluded.value`, [k, JSON.stringify(v)]);
    }
    await db.exec("set local session_replication_role = origin");
    await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub, role: "authenticated" })]);
    await db.exec("set local role authenticated");
    const t = (await db.query("select public.app_state_eigen_lesen($1) r", [key])).rows[0].r;
    const teil = t && t.value ? JSON.parse(t.value) : {};
    const r = (await db.query("select public.app_state_eigen_schreiben($1, $2, $3) r",
      [key, JSON.stringify({ ...teil, [schluessel]: eintrag }), t ? t.version : null])).rows[0].r;
    await db.exec("reset role");
    const nachher = (await db.query("select value from public.app_state where key = $1", [key])).rows[0]?.value || "{}";
    return { r: r && r.unveraendert ? "unverändert" : "ok", nachher };
  } catch (e) {
    return { r: `${e.code}: ${e.message}` };
  } finally { await db.exec("rollback"); }
}
const v1 = "2026-11-18T10:00:00.000Z", vts = "2026-11-03T10:00:00.000Z";
const GARDEN = () => ({
  v1_bernd_c2maid: [bernd.sub, "state:conf", `${TAG}_Bernd Baum`, v1, { "state:conf2": { [`${TAG}_bernd-b`]: { name: "Bernd Baum", schichten: { "b0:t0:p0": gr() } } }, "state:conf": {} }],
  v1_bernd_c2name: [bernd.sub, "state:conf", `${TAG}_Bernd Baum`, v1, { "state:conf2": { [`${TAG}_Bernd Baum`]: { schichten: { "b0:t0:p0": gr() } } }, "state:conf": {} }],
  v1_homonym_b_sur_a: [ANNA2.sub, "state:conf", `${TAG}_anna-b`, v1, { "state:conf2": { [`${TAG}_anna-a`]: { name: "Anna Arndt", schichten: { "b0:t0:p1": gr() } } }, "state:conf": {} }],
  v1_homonym_b_nom: [ANNA2.sub, "state:conf", `${TAG}_Anna Arndt`, v1, { "state:conf2": { [`${TAG}_anna arndt`]: { schichten: { "b0:t0:p1": gr() } } }, "state:conf": {} }],
  v1_homonym_a: [anna.sub, "state:conf", `${TAG}_anna-a`, v1, { "state:conf2": { [`${TAG}_anna-a`]: { name: "Anna Arndt", schichten: { "b0:t0:p1": gr() } } }, "state:conf": {} }],
  v1_renomme_alt_c2maid: [ERIK.sub, "state:conf", `${TAG}_Erik Alt`, v1, { "state:conf2": { [`${TAG}_erik-e`]: { name: "Erik Neu", schichten: { "b0:t5:p0": gr() } } }, "state:conf": {} }],
  v1_renomme_neu_c2alt: [ERIK.sub, "state:conf", `${TAG}_Erik Neu`, v1, { "state:conf2": { [`${TAG}_Erik Alt`]: { schichten: { "b0:t5:p0": gr() } } }, "state:conf": {} }],
  v1_renomme_neu_c2neu: [ERIK.sub, "state:conf", `${TAG}_Erik Neu`, v1, { "state:conf2": { [`${TAG}_Erik Neu`]: { schichten: { "b0:t5:p0": gr() } } }, "state:conf": {} }],
  vorbei_bernd_maid: [bernd.sub, "state:conf2", `${VORBEI}_bernd-b`, { name: "Bernd Baum", schichten: { "b0:t0:p0": { st: "bestaetigt", ts: vts } } }, { "state:conf": { [`${VORBEI}_Bernd Baum`]: vts }, "state:conf2": {} }],
  vorbei_bernd_name: [bernd.sub, "state:conf2", `${VORBEI}_Bernd Baum`, { schichten: { "b0:t0:p0": { st: "bestaetigt", ts: vts } } }, { "state:conf": { [`${VORBEI}_Bernd Baum`]: vts }, "state:conf2": {} }],
  vorbei_bernd_ohne_v1: [bernd.sub, "state:conf2", `${VORBEI}_bernd-b`, { name: "Bernd Baum", schichten: { "b0:t0:p0": { st: "bestaetigt", ts: vts } } }, { "state:conf": {}, "state:conf2": {} }],
  vorbei_homonym: [ANNA2.sub, "state:conf2", `${VORBEI}_anna-b`, { name: "Anna Arndt", schichten: { "b0:t0:p0": { st: "bestaetigt", ts: vts } } }, { "state:conf": { [`${VORBEI}_anna-a`]: vts }, "state:conf2": {} }],
  vorbei_renomme_maid: [ERIK.sub, "state:conf2", `${VORBEI}_erik-e`, { name: "Erik Neu", schichten: { "b0:t0:p0": { st: "bestaetigt", ts: vts } } }, { "state:conf": { [`${VORBEI}_Erik Alt`]: vts }, "state:conf2": {} }],
  vorbei_renomme_alt: [ERIK.sub, "state:conf2", `${VORBEI}_Erik Alt`, { schichten: { "b0:t0:p0": { st: "bestaetigt", ts: vts } } }, { "state:conf": { [`${VORBEI}_Erik Alt`]: vts }, "state:conf2": {} }],
});
const REPRISE = {
  maid: [{ [`${TAG}_anna-b`]: { name: "Anna Arndt", ts: 5, gedeckt: { am: "2026-11-18T10:00:00.000Z", schluessel: ["b0:t1:p0"] }, schichten: { "b0:t1:p0": gr() } },
    [`${TAG}_bernd-b`]: { name: "Bernd Baum", schichten: { "b0:t0:p0": { st: "abgelehnt", grund: "krank", ts: "2026-11-18T11:00:00.000Z" } } } },
  { [`${TAG}_bernd baum`]: "2026-11-18T12:00:00.000Z|whatsapp" }],
  name: [{ [`${TAG}_Bernd Baum`]: { schichten: { "b0:t0:p0": gr() } }, [`${TAG}_carl clever`]: { schichten: { "b0:t2:p0": gr() } } }, {}],
  homonym: [{ [`${TAG}_anna-a`]: { name: "Anna Arndt", schichten: { "b0:t0:p1": gr() } }, [`${TAG}_anna arndt`]: { schichten: { "b0:t1:p0": gr(), "b0:t3:p0": gr() } } }, {}],
  renomme: [{ [`${TAG}_erik alt`]: { schichten: { "b0:t5:p0": gr() } }, [`${TAG}_erik-e`]: { name: "Erik Neu", schichten: { "b0:t6:p0": gr() } } },
    { [`${TAG}_Erik Alt`]: "2026-11-18T12:00:00.000Z|whatsapp" }],
  renomme_maid_alt: [{ [`${TAG}_erik-e`]: { name: "Erik Alt", schichten: { "b0:t5:p0": gr(), "b0:t6:p0": gr() } } }, {}],
};
async function reprise(conf2, conf, { fn = "uebernahme_bestaetigungen", vorlauf = null } = {}) {
  await db.exec("begin");
  try {
    if (vorlauf) { await kvRoh("state:conf2", vorlauf[0]); await kvRoh("state:conf", vorlauf[1]); await db.query("select public.uebernahme_bestaetigungen()"); }
    await kvRoh("state:conf2", conf2); await kvRoh("state:conf", conf);
    const g = (await q("select public.bestaetigungen_abweichende_gruppen($1::jsonb, $2::jsonb) g", [JSON.stringify(conf), JSON.stringify(conf2)]))[0].g;
    const n = (await q(`select public.${fn}() n`))[0].n;
    const w = await q(`select woche_tag, namens_schluessel, name, mitarbeiter_id::text ma, bestaetigt_am::text ba, quelle::text, gedeckt_am::text ga,
      gedeckte_schluessel::text gs, source_key from public.wochen_bestaetigungen order by source_key`);
    const s = await q(`select woche_tag, namens_schluessel, name, mitarbeiter_id::text ma, schicht_key, status::text, grund, source_key,
      (schicht_id is not null) hat_schicht from public.schicht_bestaetigungen order by source_key`);
    const p = (await q("select public.kvs_bestaetigungen_paritaet() p"))[0].p;
    return { n, w, s, p, g };
  } finally { await db.exec("rollback"); }
}
async function messen() {
  const m = { offen: {}, anwesend: {}, reprise: {}, aenderungen: {}, garden: {} };
  for (const [k, [c2, c1]] of Object.entries(OFFEN)) { m.offen[k] = await offen(c2, c1); m.anwesend[k] = await anwesend(c2, c1); }
  for (const [k, [c2, c1]] of Object.entries(REPRISE)) {
    m.reprise[k] = await reprise(c2, c1);
    m.aenderungen[k] = await reprise(c2, c1, { fn: "uebernahme_bestaetigungen_aenderungen", vorlauf: REPRISE.name });
  }
  for (const [k, a] of Object.entries(GARDEN())) m.garden[k] = await schreiben(...a);
  return m;
}
async function phase(tag) {
  DEFS[tag] = await defs();
  await schalter(null); MESS[tag] = await messen();
  await schalter("aus"); MESS[tag + "_aus"] = await messen();
  await schalter("an"); MESS[tag + "_an"] = await messen();   // témoin : sous AN, le jeu atteint bien le delta
  await schalter(null);
}

beforeAll(async () => {
  db = await weltAufbauen({ ohne: [DATEI, "20261123110000_homonym_conf2_fusion.sql"], bis: DATEI.split("_")[0] });   // 1059-G : 110000 dépend de 200000 — 30.11 (triage) : 20261128230000 et 20261129950000 aussi, le monde s'arrête donc AVANT le fichier
  for (const k of [ANNA2, ERIK]) {
    const mail = `${k.maId}@m2droits.test`;
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, mail]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, 'mitarbeiter', null, $3, $4, true)",
      [k.sub, mail, k.maId, k.name]);
  }
  await kvRoh("app:stammdaten", { mitarbeiter: [{ id: "anna-a", name: "Anna Arndt" }, { id: "anna-b", name: "Anna Arndt" },
    { id: "bernd-b", name: "Bernd Baum" }, { id: "carl-c", name: "Carl Clever" }, { id: "erik-e", name: "Erik Neu" }] });
  for (const [name, sk] of [["Anna Arndt", "anna-a"], ["Anna Arndt", "anna-b"], ["Bernd Baum", "bernd-b"], ["Carl Clever", "carl-c"], ["Erik Neu", "erik-e"]]) {
    await q("insert into public.mitarbeiter (name, source_key) values ($1, $2)", [name, sk]);
  }
  const bs = (await q("insert into public.baustellen (name) values ('S recale') returning id"))[0].id;
  const w = (await q("insert into public.plan_wochen (tag, monday, kopf) values ($1, $2, $3) returning id", [TAG, MONTAG, JSON.stringify({ tag: TAG })]))[0].id;
  const b = (await q("insert into public.plan_bloecke (woche_id, block_index, zeilen_anzahl) values ($1, 0, 60) returning id", [w]))[0].id;
  for (const d of [...new Set(ZELLEN.map((z) => z[0]))]) {
    const s = (await q(`insert into public.schichten (baustelle_id, datum, woche_id, block_id, block_index, wochentag, roh, belegt, source_key)
      values ($1, ($2::date + $3::int), $4, $5, 0, $3, $6, true, $7) returning id`,
    [bs, MONTAG, d, w, b, JSON.stringify(["07:00-15:00", "Kunde", "A-1", "", "", "", ""]), `plan:${TAG}:b0:t${d}`]))[0].id;
    for (const [, pi, z] of ZELLEN.filter((x) => x[0] === d)) {
      await q("insert into public.schicht_zeilen (schicht_id, zeilen_index, roh, source_key) values ($1, $2, $3, $4)", [s, pi, JSON.stringify(z), `plan:${TAG}:b0:t${d}:p${pi}`]);
    }
  }
  await phase("A");
  await db.exec(fs.readFileSync(PFAD, "utf8"));
  await phase("B");
  await db.exec(fs.readFileSync(INVERSE, "utf8"));
  await phase("C");
  //  le tableau du rapport : md5(pg_get_functiondef) A → B → C
  console.log("[n452-md5]\n" + ALLE.map((f) => `${f} | ${DEFS.A[f].md5} | ${DEFS.B[f].md5} | ${DEFS.C[f].md5}`).join("\n"));
}, 900000);
afterAll(async () => { if (db) await db.close(); });

describe("① définitions : A → migration → B → inverse → C", () => {
  it("les fichiers existent ; la migration recalée est postérieure à toutes les autres", () => {
    expect(fs.existsSync(PFAD)).toBe(true);
    expect(fs.existsSync(INVERSE)).toBe(true);
    const liste = fs.readdirSync(path.join(process.cwd(), "supabase/migrations")).filter((f) => f.endsWith(".sql")).sort();
    expect(liste.filter((f) => f < "20261123").pop()).toBe(DATEI);   // 1059-G : la dernière AVANT les lots du 23.11 (20261123110000 dépend d'elle)
    expect(liste).not.toContain("20261119200000_hf_homonym_server_lesen.sql");
  });
  it("B change les 7 fonctions redéfinies, pose la neuve, et rien d'autre (ACL comprises)", () => {
    for (const f of GEAENDERT) { expect(DEFS.B[f].md5).not.toBe(DEFS.A[f].md5); expect(DEFS.B[f].acl).toBe(DEFS.A[f].acl); }
    expect(DEFS.A[NEU].md5).toBeNull();
    expect(DEFS.B[NEU].md5).toMatch(/^[0-9a-f]{32}$/);
    for (const f of AUFRUFER) expect(DEFS.B[f]).toEqual(DEFS.A[f]);
  });
  it("C = A à l'octet : md5(pg_get_functiondef) et ACL des 7 fonctions, la neuve retirée", () => {
    expect(DEFS.C).toEqual(DEFS.A);
  });
});

describe("② clé AUS : mêmes résultats en A, B et C (homonyme et renommé compris)", () => {
  it("clé absente : B = A et C = A", () => {
    expect(MESS.B).toEqual(MESS.A);
    expect(MESS.C).toEqual(MESS.A);
  });
  it("clé « aus » : B = A et C = A", () => {
    expect(MESS.B_aus).toEqual(MESS.A_aus);
    expect(MESS.C_aus).toEqual(MESS.A_aus);
  });
  it("témoin : sous AN, B diffère de A sur ces mêmes données (le jeu atteint le delta), et C revient à A", () => {
    for (const k of ["offen", "reprise", "garden"]) expect(MESS.B_an[k]).not.toEqual(MESS.A_an[k]);
    expect(MESS.C_an).toEqual(MESS.A_an);
  });
  it("le jeu couvre vraiment l'homonyme et le renommé (témoins non vides)", () => {
    expect(MESS.A.offen.leer.some((r) => r.ma_zelle === "anna-a")).toBe(true);
    expect(MESS.A.offen.leer.some((r) => r.ma_zelle === "anna-b")).toBe(true);
    expect(MESS.A.offen.leer.some((r) => r.ma_zelle === "erik-e")).toBe(true);
    expect(Object.keys(MESS.A.garden)).toHaveLength(14);
    expect(MESS.A.reprise.renomme.s.length).toBeGreaterThan(0);
  });
});
