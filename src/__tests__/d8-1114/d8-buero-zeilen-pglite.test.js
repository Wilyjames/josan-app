// ============================================================
//  D8 (14.11.2026, A.mig) — migration 20261113433100 : buero_tag_nicht_doppelt relue sur
//  schicht_zeilen.gemeldet_mitarbeiter_id SOUS read_from["d8:buero_zeilen"] = "an" (AUS = aujourd'hui).
//  ① AUS : même réponse que SANS la migration (zuweisung → 23514 ; ligne de plan seule → ok) ;
//  ② AN : ligne de plan (gemeldet) le même jour → 23514 ; Schicht storniert ou autre jour → ok ; « arbeit » → ok ;
//  ③ d8:ohne_zuweisungen = an : la zuweisung ne compte plus (cohérent avec 433070) ;
//  ④ d8_buero_zeilen() : anon et authenticated → 42501 ; rejouée : identique.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261113433100_d8_buero_tag_schicht_zeilen.sql";
const MA = "00000000-0000-4000-8000-0000000d8001";
const BAU = "00000000-0000-4000-8000-0000000d8b01";
const SCH = "00000000-0000-4000-8000-0000000d8501";
const ZW = "00000000-0000-4000-8000-0000000d8201";
const TAG = "2026-12-03";

async function welt(ohne) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (!ohne.includes(f)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await db.exec("begin");
  await db.exec("set local session_replication_role = replica");
  await db.query("insert into public.mitarbeiter (id, name) values ($1, 'D8 Anna') on conflict do nothing", [MA]);
  await db.query("insert into public.baustellen (id, name) values ($1, 'D8 Bau') on conflict do nothing", [BAU]);
  await db.exec("commit");
  return db;
}
const schalter = (db, cle, an) => (an
  ? db.query("insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, 'an')) on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value", [cle])
  : db.query("update public.app_config set value = value - $1::text where key = 'read_from'", [cle]));

/** Décor : une Schicht le TAG (status), avec « zw » = une zuweisung, « zeile » = une ligne de plan gemeldet. */
async function decor(db, art, status = "geplant") {
  await db.exec("begin");
  await db.exec("set local session_replication_role = replica");
  await db.query("delete from public.zuweisungen where schicht_id = $1", [SCH]);
  await db.query("delete from public.schicht_zeilen where schicht_id = $1", [SCH]);
  await db.query("delete from public.buero_zeiten where mitarbeiter_id = $1", [MA]);
  await db.query("insert into public.schichten (id, baustelle_id, datum, status) values ($1, $2, $3, $4) on conflict (id) do update set status = excluded.status, datum = excluded.datum", [SCH, BAU, TAG, status]);
  if (art === "zw") await db.query("insert into public.zuweisungen (id, schicht_id, mitarbeiter_id, status) values ($1, $2, $3, 'offen')", [ZW, SCH, MA]);
  if (art === "zeile") await db.query("insert into public.schicht_zeilen (schicht_id, zeilen_index, gemeldet_mitarbeiter_id) values ($1, 0, $2)", [SCH, MA]);
  await db.exec("commit");
}
/** Le geste : un jour Büro (kategorie) pour le MA ; rend "ok" ou le sqlstate. */
async function buero(db, kategorie = "urlaub", datum = TAG) {
  await db.exec("begin");
  try {
    await db.query("insert into public.buero_zeiten (mitarbeiter_ref, mitarbeiter_id, datum, stunden, kategorie) values ('D8 Anna', $1, $2, 8, $3)", [MA, datum, kategorie]);
    await db.exec("rollback");
    return "ok";
  } catch (e) { await db.exec("rollback"); return e.code; }
}
const lauf = async (db, art, status, kategorie, datum) => { await decor(db, art, status); return buero(db, kategorie, datum); };

describe("D8 433100 · buero_tag_nicht_doppelt sur schicht_zeilen, sous AUS", () => {
  let ohne, mit;
  beforeAll(async () => {
    expect(fs.existsSync(path.join(process.cwd(), "supabase/migrations", MIG)), "433100 est dans l'arbre").toBe(true);
    ohne = await welt([MIG]); mit = await welt([]);
  }, 600000);
  afterAll(async () => { await ohne?.close(); await mit?.close(); });

  it("① AUS : même réponse que SANS la migration", async () => {
    for (const db of [ohne, mit]) {
      expect(await lauf(db, "zw"), "zuweisung").toBe("23514");
      expect(await lauf(db, "zeile"), "ligne de plan").toBe("ok");
      expect(await lauf(db, "rien"), "rien").toBe("ok");
    }
  }, 120000);

  it("② AN : la ligne de plan (gemeldet) compte ; storniert, autre jour et « arbeit » passent", async () => {
    await schalter(mit, "d8:buero_zeilen", true);
    expect(await lauf(mit, "zeile")).toBe("23514");
    expect(await lauf(mit, "zeile", "storniert")).toBe("ok");
    expect(await lauf(mit, "zeile", "geplant", "urlaub", "2026-12-04")).toBe("ok");
    expect(await lauf(mit, "zeile", "geplant", "arbeit")).toBe("ok");
    expect(await lauf(mit, "zw")).toBe("23514");
    await schalter(mit, "d8:buero_zeilen", false);
    expect(await lauf(mit, "zeile")).toBe("ok");
  }, 120000);

  it("③ d8:ohne_zuweisungen = an : la zuweisung ne compte plus ; la ligne de plan seulement sous d8:buero_zeilen", async () => {
    await schalter(mit, "d8:ohne_zuweisungen", true);
    expect(await lauf(mit, "zw")).toBe("ok");
    await schalter(mit, "d8:buero_zeilen", true);
    expect(await lauf(mit, "zeile")).toBe("23514");
    await schalter(mit, "d8:buero_zeilen", false);
    await schalter(mit, "d8:ohne_zuweisungen", false);
  }, 120000);

  it("④ d8_buero_zeilen() : anon et authenticated → 42501 ; la migration rejouée ne change rien", async () => {
    for (const rolle of ["anon", "authenticated"]) {
      await mit.exec(`set role ${rolle}`);
      const e = await mit.query("select public.d8_buero_zeilen()").then(() => "ok", (x) => x.code);
      await mit.exec("reset role");
      expect(e, rolle).toBe("42501");
    }
    const md5 = async () => (await mit.query("select string_agg(md5(prosrc), ',' order by proname) m from pg_proc where proname in ('d8_buero_zeilen','buero_tag_nicht_doppelt')")).rows[0].m;
    const vor = await md5();
    await spielen(mit, MIG);
    expect(await md5()).toBe(vor);
  }, 120000);
});
