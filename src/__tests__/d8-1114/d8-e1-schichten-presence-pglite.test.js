// ============================================================
//  D8 étape 3 ① (14.11.2026, A.mig) — migration 20261113433070 : schicht_version_sync,
//  schicht_storno_benachrichtigen et presence_genehmigt_pruefen cessent de lire zuweisungen
//  SOUS read_from["d8:ohne_zuweisungen"] = "an" (AUS = aujourd'hui).
//  ① AUS : même résultat que SANS la migration, avec une zuweisung présente (corps prod ligne pour ligne) ;
//  ② AN : zuweisungen n'est ni lue ni écrite (version, relance, pendeln, planungs_fall : rien) ;
//     l'événement schicht.version_erhoeht part toujours ;
//  ③ zuweisungen VIDE (la prod, étape 0) : AN = AUS = sans la migration ;
//  ④ d8_ohne_zuweisungen() : anon et authenticated → 42501 ; rejouée : identique.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261113433070_d8_e1_schichten_presence_ohne_zuweisungen.sql";
/** 433080, 433100 et 433110 exigent 433070 (garde d'ordre) : un monde SANS 433070 les saute aussi. */
const SUITE = ["20261113433080_d8_e3_push_nicht_stoeren_ohne_zuweisungen.sql", "20261113433100_d8_buero_tag_schicht_zeilen.sql", "20261113433110_d8_arbzg_schicht_zeilen.sql"].filter((f) => fs.existsSync(path.join(process.cwd(), "supabase/migrations", f)));
const MA = "00000000-0000-4000-8000-0000000d8001";
const BAU = "00000000-0000-4000-8000-0000000d8b01";
const SCH = "00000000-0000-4000-8000-0000000d8501";
const ZW = "00000000-0000-4000-8000-0000000d8201";
const FREMD = "00000000-0000-4000-8000-0000000d8299";

async function welt(ohne) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (!ohne.includes(f)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  return db;
}
const schalter = (db, an) => (an
  ? db.query("insert into public.app_config (key, value) values ('read_from', '{\"d8:ohne_zuweisungen\":\"an\"}'::jsonb) on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value")
  : db.query("update public.app_config set value = value - 'd8:ohne_zuweisungen' where key = 'read_from'"));

/** Décor d'un essai : un MA, une Schicht, (une zuweisung confirmée si mitZw), une relance « bestaetigung ». */
async function decor(db, mitZw) {
  await db.exec("begin");
  await db.exec("set local session_replication_role = replica");
  await db.exec(`delete from public.planungs_faelle where presence_id in (select id from public.presence where mitarbeiter_id = '${MA}');
    delete from public.presence where mitarbeiter_id = '${MA}';
    delete from public.erinnerungen where ref_id in ('${ZW}', '${FREMD}');
    delete from public.zuweisungen where schicht_id = '${SCH}';
    delete from public.event_log where ref_id = '${SCH}';
    delete from public.schichten where id = '${SCH}';`);
  await db.query("insert into public.mitarbeiter (id, name) values ($1, 'D8 Anna') on conflict (id) do nothing", [MA]);
  await db.query("insert into public.baustellen (id, name) values ($1, 'D8 Bau') on conflict (id) do nothing", [BAU]);
  await db.query("insert into public.schichten (id, baustelle_id, datum, status, version) values ($1, $2, '2026-12-01', 'geplant', 1)", [SCH, BAU]);
  if (mitZw) await db.query("insert into public.zuweisungen (id, schicht_id, mitarbeiter_id, status, bestaetigte_version, aktuelle_schicht_version) values ($1, $2, $3, 'bestaetigt', 2, 1)", [ZW, SCH, MA]);
  await db.query("insert into public.erinnerungen (typ, ref_tabelle, ref_id, naechste_am, aktiv) values ('bestaetigung', 'zuweisungen', $1, now(), true)", [mitZw ? ZW : FREMD]);
  await db.exec("commit");
}
/** Le geste : version +1, storno, retour, absence genehmigt le même jour. */
async function geste(db) {
  await db.query("update public.schichten set version = 2 where id = $1", [SCH]);
  await db.query("update public.schichten set status = 'storniert' where id = $1", [SCH]);
  await db.query("update public.schichten set status = 'geplant' where id = $1", [SCH]);
  await db.query("insert into public.presence (mitarbeiter_id, typ, von, bis, status) values ($1, (enum_range(null::public.presence_typ))[1], '2026-12-01', '2026-12-01', 'genehmigt')", [MA]);
  return (await db.query(`select
      (select aktuelle_schicht_version from public.zuweisungen where id = $1) as zw_version,
      (select status::text from public.zuweisungen where id = $1) as zw_status,
      (select bool_and(aktiv) from public.erinnerungen where ref_id in ($1, $3)) as relance_aktiv,
      (select count(*)::int from public.planungs_faelle where zuweisung_id = $1) as faelle,
      (select count(*)::int from public.event_log where typ = 'schicht.version_erhoeht' and ref_id = $2) as ev_version`, [ZW, SCH, FREMD])).rows[0];
}
const lauf = async (db, mitZw) => { await decor(db, mitZw); return geste(db); };

describe("D8 433070 · trois déclencheurs sans zuweisungen, sous AUS", () => {
  let ohne, mit;
  beforeAll(async () => {
    expect(fs.existsSync(path.join(process.cwd(), "supabase/migrations", MIG)), "433070 est dans l'arbre").toBe(true);
    ohne = await welt([MIG, ...SUITE]); mit = await welt([]);
  }, 600000);
  afterAll(async () => { await ohne?.close(); await mit?.close(); });

  it("① AUS, zuweisung présente : même résultat que SANS la migration (version suivie, relance éteinte, pendeln, 1 cas)", async () => {
    await schalter(mit, false);
    const alt = await lauf(ohne, true);
    const aus = await lauf(mit, true);
    expect(alt).toEqual({ zw_version: 2, zw_status: "pendeln", relance_aktiv: false, faelle: 1, ev_version: 1 });
    expect(aus).toEqual(alt);
  }, 120000);

  it("② AN, zuweisung présente : zuweisungen n'est ni lue ni écrite ; l'événement de version part", async () => {
    await schalter(mit, true);
    expect(await lauf(mit, true)).toEqual({ zw_version: 1, zw_status: "bestaetigt", relance_aktiv: true, faelle: 0, ev_version: 1 });
    await schalter(mit, false);
  }, 120000);

  it("③ zuweisungen VIDE (la prod) : AN = AUS = sans la migration", async () => {
    const alt = await lauf(ohne, false);
    await schalter(mit, false);
    const aus = await lauf(mit, false);
    await schalter(mit, true);
    const an = await lauf(mit, false);
    await schalter(mit, false);
    expect(alt).toEqual({ zw_version: null, zw_status: null, relance_aktiv: true, faelle: 0, ev_version: 1 });
    expect(aus).toEqual(alt);
    expect(an).toEqual(alt);
  }, 120000);

  it("④ d8_ohne_zuweisungen() : anon et authenticated → 42501 ; la migration rejouée ne change rien", async () => {
    for (const rolle of ["anon", "authenticated"]) {
      await mit.exec(`set role ${rolle}`);
      const e = await mit.query("select public.d8_ohne_zuweisungen()").then(() => "ok", (x) => x.code);
      await mit.exec("reset role");
      expect(e, rolle).toBe("42501");
    }
    const vor = (await mit.query("select string_agg(md5(prosrc), ',' order by proname) m from pg_proc where proname in ('d8_ohne_zuweisungen','schicht_version_sync','schicht_storno_benachrichtigen','presence_genehmigt_pruefen')")).rows[0].m;
    await spielen(mit, MIG);
    const nach = (await mit.query("select string_agg(md5(prosrc), ',' order by proname) m from pg_proc where proname in ('d8_ohne_zuweisungen','schicht_version_sync','schicht_storno_benachrichtigen','presence_genehmigt_pruefen')")).rows[0].m;
    expect(nach).toBe(vor);
  }, 120000);
});
