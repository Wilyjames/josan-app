// ============================================================
//  FIX Spiegel kaskaden · NACH DER MIGRATION (29.10.2026, K3-STORAGE,
//  #36 6492194091). Staging nach 20261031020000 : kvs_kaskaden_paritaet
//  kv 21 / tab 19 / fehlt 8 / abweichend 1 / offen_ohne_kv 0 / hist 6.
//  Das Journal wurde seit der Migration NICHT geschrieben (letzte Schreibung
//  03:23Z, Migration danach). Die Migration ersetzt nur Funktionen ; die Tabelle
//  steht, wie der alte Spiegel sie liess, und die neue Paritaet zaehlt jetzt
//  JEDES Vorkommen. fehlt = die geschlossenen Zweit- und Folgevorkommen, die der
//  alte Spiegel nie sah ; abweichend = die haengende offene Zeile.
//   ① alter Stand, dann Migration ohne Schreibung : fehlt > 0, abweichend 1 —
//     genau das Staging-Bild (im Kleinen) ;
//   ② `historie kaskaden` (nur kvs_kaskaden, alt NULL) : fehlt 0, abweichend 0,
//     offen_ohne_kv 0 ; NUR die Tabelle kaskaden aendert sich (KV, kv4, sentinelle
//     bytegleich) ; idempotent ; nichts geloescht (hist bleibt) ;
//   ③ ohne Geste : die naechste Schreibung des Journals heilt ebenso ;
//   ④ historie-vorschau ist nur lesend ; die Geste nur fuer kaskaden, nur mit --ref/--ja.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import fs from "node:fs";
import process from "node:process";
import { execFileSync } from "node:child_process";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import { sqlFuer } from "../../../scripts/w2-kv/kv-spiegel.mjs";

const FIX = "20261031020000_fix_kvs_kaskaden_alle_eintraege.sql";
const T = (min) => `2026-10-29T02:${String(min).padStart(2, "0")}:00.000Z`;
const absicht = (id, beg, ende = null) => ({ id, art: "baustelle_geloescht", wer: "Probe", drole: null, grund: null,
  ziele: [id.split(":")[1]], zweige: ["a"], erledigt: ende ? { a: { am: ende } } : {}, fehler: {},
  offen: !ende, versuche: 1, begonnenAm: beg, letzterVersuchAm: beg, ...(ende ? { beendetAm: ende } : {}),
  wiederaufnahmen: 0, letzteWiederaufnahmeAm: null, details: null });
const ordnen = (l) => [...l.filter((e) => e.offen), ...l.filter((e) => !e.offen).sort((a, b) => Date.parse(a.beendetAm) - Date.parse(b.beendetAm))];
const X = "baustelle_geloescht:x";
const z = [absicht(X, T(0), T(1)), absicht(X, T(2), T(3)), absicht(X, T(4), T(5))];
const ANDERE = absicht("baustelle_geloescht:y", T(10), T(11));

/** Eine Welt im Stand von Staging vor der Migration : der alte Spiegel, dieselbe Geste dreimal. */
async function welt() {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (f !== FIX) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', '{"kaskaden":"an","sentinelle":"an"}'::jsonb)
    on conflict (key) do update set value = excluded.value`);
  let v = 6300;
  const journal = async (l) => { v += 1; await db.query(`insert into public.app_state (key, value, version) values ('state:kaskade_journal', $1, $2)
    on conflict (key) do update set value = excluded.value, version = excluded.version`, [JSON.stringify(l), v]); };
  await journal(ordnen([absicht(X, T(0)), ANDERE]));
  await journal(ordnen([z[0], ANDERE]));
  await journal(ordnen([absicht(X, T(2)), z[0], ANDERE]));
  await journal(ordnen([z[0], z[1], ANDERE]));                     // das Schliessen von T(2) kommt nie an
  await journal(ordnen([absicht(X, T(4)), z[0], z[1], ANDERE]));   // 23505
  await journal(ordnen([z[0], z[1], z[2], ANDERE]));               // letzte Schreibung VOR der Migration
  await db.query(`insert into public.app_state (key, value, version) values ('state:sentinelle', '{"konstate":[]}', 1)
    on conflict (key) do nothing`);
  return { db, journal };
}
const abdruck = async (db, sql) => (await db.query(`select count(*)::int n, coalesce(md5(string_agg(t::text, '|' order by t::text)), '') h from (${sql}) t`)).rows[0];
const par = async (db) => (await db.query(sqlFuer("historie-vorschau", "kaskaden"))).rows[0].r;
const offen = async (db) => (await db.query("select source_key from public.kaskaden where offen order by 1")).rows.map((r) => r.source_key);

const dbs = [];
afterAll(async () => { for (const d of dbs) await d.close(); });

describe("kaskaden-Historie nach 20261031020000 : Abgleich ohne Schreibung", () => {
  it("①–② Migration ohne Schreibung zeigt fehlt/abweichend ; `historie` heilt nur die Tabelle kaskaden, idempotent", async () => {
    const { db } = await welt(); dbs.push(db);
    expect((await db.query("select count(*)::int n from public.kv_spiegel_fehler where domaene = 'kaskaden' and sqlstate = '23505'")).rows[0].n).toBeGreaterThan(0);
    expect(await offen(db)).toEqual([`kv:${X}|${T(2)}`]);                      // die haengende Zeile
    await spielen(db, FIX);
    // ① das Staging-Bild : kv zaehlt jedes Vorkommen, die Tabelle steht wie vorher
    expect(await par(db)).toMatchObject({ kv: 4, tabelle: 3, fehlt: 1, abweichend: 1, offen_ohne_kv: 0, ueberzaehlig_historie: 0 });
    const kv = await abdruck(db, "select key, value, version from public.app_state");
    const kv4 = await abdruck(db, "select * from public.kaskade_kv_eintraege");
    const sent = await abdruck(db, "select * from public.sentinelle_konstate");
    const fehlerVor = (await db.query("select count(*)::int n from public.kv_spiegel_fehler")).rows[0].n;
    // ② die Geste
    const r = (await db.query(sqlFuer("historie", "kaskaden"))).rows;
    expect(r).toHaveLength(1);
    expect(r[0].r).toMatchObject({ fehler: 0, entfernt: 0 });
    expect(await par(db)).toMatchObject({ kv: 4, tabelle: 4, fehlt: 0, abweichend: 0, offen_ohne_kv: 0 });
    expect(await offen(db)).toEqual([]);
    expect(new Date((await db.query("select beendet_am from public.kaskaden where source_key = $1", [`kv:${X}|${T(2)}`])).rows[0].beendet_am).toISOString()).toBe(T(3));
    expect(await abdruck(db, "select key, value, version from public.app_state")).toEqual(kv);
    expect(await abdruck(db, "select * from public.kaskade_kv_eintraege")).toEqual(kv4);
    expect(await abdruck(db, "select * from public.sentinelle_konstate")).toEqual(sent);
    expect((await db.query("select count(*)::int n from public.kv_spiegel_fehler")).rows[0].n).toBe(fehlerVor);
    // idempotent
    const tab = await abdruck(db, "select * from public.kaskaden");
    await db.query(sqlFuer("historie", "kaskaden"));
    expect(await abdruck(db, "select * from public.kaskaden")).toEqual(tab);
    // Spiegel aus : nichts
    await db.query(`update public.app_config set value = value - 'kaskaden' where key = 'kv_spiegel'`);
    expect((await db.query(sqlFuer("historie", "kaskaden"))).rows).toEqual([]);
  }, 300000);

  it("③ ohne Geste : die naechste Schreibung des Journals heilt ebenso", async () => {
    const { db, journal } = await welt(); dbs.push(db);
    await spielen(db, FIX);
    expect(await par(db)).toMatchObject({ fehlt: 1, abweichend: 1 });
    await journal(ordnen([z[0], z[1], z[2], { ...ANDERE, versuche: 2 }]));
    expect(await par(db)).toMatchObject({ kv: 4, tabelle: 4, fehlt: 0, abweichend: 0, offen_ohne_kv: 0 });
    expect(await offen(db)).toEqual([]);
  }, 300000);

  it("④ CLI : historie-vorschau nur lesend ; historie nur kaskaden, nur mit --ref und --ja", () => {
    expect(sqlFuer("historie-vorschau", "kaskaden")).toBe("select public.kvs_kaskaden_paritaet() as r");
    expect(sqlFuer("historie", "kaskaden")).toMatch(/public\.kvs_kaskaden\(null, a\.value, a\.version, a\.key\)/);
    expect(sqlFuer("historie", "kaskaden")).not.toMatch(/kv4_spiegeln|kvs_kaskaden_voll|kv_spiegel_angleichen/);
    expect(() => sqlFuer("historie", "material")).toThrow(/nur kaskaden/);
    for (const args of [["historie", "kaskaden"], ["historie", "kaskaden", "--ref", "uvtruhrykxkvjutbzkup"], ["historie", "kaskaden", "--ja"]]) {
      let code = 0;
      try { execFileSync("node", ["scripts/w2-kv/kv-spiegel.mjs", ...args], { stdio: "pipe", env: { ...process.env, SUPABASE_ACCESS_TOKEN: "" } }); }
      catch (e) { code = e.status; }
      expect(code, args.join(" ")).toBe(2);
    }
    expect(fs.readFileSync("scripts/w2-kv/kv-spiegel.mjs", "utf8")).toMatch(/begin transaction read only;\\n\$\{sqlFuer\("historie-vorschau", ziel\)\};\\nrollback;/);
  });
});
