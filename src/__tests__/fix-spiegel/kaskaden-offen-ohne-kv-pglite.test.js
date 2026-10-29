// ============================================================
//  FIX Spiegel kaskaden · OFFENE ZEILEN OHNE KV-GEGENSTUECK (29.10.2026,
//  K3-STORAGE, #36 6493029266). Prod nach 20261031020000 + `historie` :
//  fehlt 0, abweichend 0, aber offen_ohne_kv 2 ; `historie` schloss 0.
//  Woher : der alte Spiegel liess das Schliessen eines Zweitvorkommens fallen
//  (die Zeile blieb offen) ; spaeter schnitt der KV dieses Vorkommen weg
//  (Archivgrenze 20, `beschneiden` schneidet nur GESCHLOSSENE). Die Zeile ist
//  offen, ihr Eintrag steht nicht mehr im KV — der neue Spiegel kann sie nicht
//  sehen, und er schliesst andere offene Zeilen nur, wenn der KV dieselbe id
//  OFFEN fuehrt. Zwei Lagen, beide hier :
//    X : die id steht gar nicht mehr im KV ;
//    Y : die id steht noch im KV, nur geschlossen und unter einem anderen Beginn.
//   ① Lage wie Prod : fehlt 0, abweichend 0, offen_ohne_kv 2, `historie` schliesst 0 ;
//   ② historie-offen-vorschau (nur lesend) : genau diese 2, X id_im_kv=false, Y true,
//     keine offen im KV ; eine echte offene Absicht des KV ist KEIN Kandidat ;
//   ③ historie-offen-schliessen --erwartet 3 → nichts ; --erwartet 2 → genau 2 ;
//     beendet_am bleibt NULL (nicht erfunden), daten unveraendert, keine Zeile
//     geloescht, KV und kv4 bytegleich ; Paritaet offen_ohne_kv 0 ;
//   ④ idempotent : danach 0 Kandidaten, nichts geschlossen ; ⑤ CLI.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import fs from "node:fs";
import process from "node:process";
import { execFileSync } from "node:child_process";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import { sqlFuer } from "../../../scripts/w2-kv/kv-spiegel.mjs";

const FIX = "20261031020000_fix_kvs_kaskaden_alle_eintraege.sql";
const T = (min) => `2026-10-2${Math.floor(min / 60)}T08:${String(min % 60).padStart(2, "0")}:00.000Z`;
const absicht = (id, beg, ende = null) => ({ id, art: "baustelle_geloescht", wer: "Probe", drole: null, grund: null,
  ziele: [id.split(":")[1]], zweige: ["a"], erledigt: ende ? { a: { am: ende } } : {}, fehler: {},
  offen: !ende, versuche: 1, begonnenAm: beg, letzterVersuchAm: beg, ...(ende ? { beendetAm: ende } : {}),
  wiederaufnahmen: 0, letzteWiederaufnahmeAm: null, details: null });
const ordnen = (l) => [...l.filter((e) => e.offen), ...l.filter((e) => !e.offen).sort((a, b) => Date.parse(a.beendetAm) - Date.parse(b.beendetAm))];
const X = "baustelle_geloescht:x", Y = "baustelle_geloescht:y", W = "baustelle_geloescht:w";
const sk = (id, min) => `kv:${id}|${T(min)}`;

let db;
let v = 7000;
const journal = async (l) => { v += 1; await db.query(`insert into public.app_state (key, value, version) values ('state:kaskade_journal', $1, $2)
  on conflict (key) do update set value = excluded.value, version = excluded.version`, [JSON.stringify(l), v]); };
const q = async (sql) => (await db.query(sql)).rows;
const par = async () => (await q(sqlFuer("historie-vorschau", "kaskaden")))[0].r;
const abdruck = async (sql) => (await q(`select count(*)::int n, coalesce(md5(string_agg(t::text, '|' order by t::text)), '') h from (${sql}) t`))[0];
const offen = async () => (await q("select source_key from public.kaskaden where offen order by 1")).map((r) => r.source_key);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (f !== FIX) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', '{"kaskaden":"an"}'::jsonb)
    on conflict (key) do update set value = excluded.value`);
  // der alte Spiegel : X und Y je zweimal ; das Schliessen des Zweitvorkommens kommt nie an
  const x0 = absicht(X, T(0), T(1)), y0 = absicht(Y, T(10), T(11));
  await journal(ordnen([absicht(X, T(0)), absicht(Y, T(10))]));
  await journal(ordnen([x0, y0]));
  await journal(ordnen([absicht(X, T(2)), absicht(Y, T(12)), x0, y0]));
  await journal(ordnen([x0, y0, absicht(X, T(2), T(3)), absicht(Y, T(12), T(13))]));
  // spaeter : der KV schneidet die geschlossenen weg — X ganz, von Y bleibt nur das erste ; W ist offen (echt)
  await journal(ordnen([y0, absicht(W, T(30))]));
  await spielen(db, FIX);
  await db.query(sqlFuer("historie", "kaskaden"));
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("kaskaden : offene Zeilen ohne KV-Gegenstueck schliessen", () => {
  it("① die Prod-Lage : fehlt 0, abweichend 0, offen_ohne_kv 2 ; `historie` schliesst sie nicht", async () => {
    expect(await par()).toMatchObject({ fehlt: 0, abweichend: 0, offen_ohne_kv: 2 });
    expect(await offen()).toEqual([sk(X, 2), sk(Y, 12), sk(W, 30)].sort());
    const r = (await q(sqlFuer("historie", "kaskaden")))[0].r;
    expect(r).toMatchObject({ geschlossen: 0, fehler: 0 });
    expect((await par()).offen_ohne_kv).toBe(2);
  });

  it("② historie-offen-vorschau : genau diese 2, die echte offene Absicht nicht", async () => {
    const z = await q(sqlFuer("historie-offen-vorschau", "kaskaden"));
    expect(z).toHaveLength(2);
    const nachId = Object.fromEntries((await q(`select left(md5(kaskade_id), 12) m, kaskade_id from public.kaskaden`)).map((r) => [r.m, r.kaskade_id]));
    const lage = Object.fromEntries(z.map((r) => [nachId[r.id_md5], r]));
    expect(lage[X]).toMatchObject({ id_im_kv: false, id_offen_im_kv: false, beendet_am: null });
    expect(lage[Y]).toMatchObject({ id_im_kv: true, id_offen_im_kv: false, beendet_am: null });
    expect(lage[W]).toBeUndefined();
    expect(JSON.stringify(z)).not.toMatch(/baustelle_geloescht/);         // nur Empreinten, keine Ziele
  });

  it("③ schliessen : falsches N → nichts ; N = 2 → genau 2, nichts erfunden, nichts geloescht", async () => {
    const kv = await abdruck("select key, value, version from public.app_state");
    const kv4 = await abdruck("select * from public.kaskade_kv_eintraege");
    const daten = await abdruck("select source_key, daten, beendet_am from public.kaskaden");
    const zeilen = (await q("select count(*)::int n from public.kaskaden"))[0].n;
    expect((await q(sqlFuer("historie-offen-schliessen", "kaskaden", "3")))[0]).toMatchObject({ kandidaten: 2, geschlossen: 0, erwartet: 3 });
    expect(await offen()).toHaveLength(3);
    expect((await q(sqlFuer("historie-offen-schliessen", "kaskaden", "2")))[0]).toMatchObject({ kandidaten: 2, geschlossen: 2, erwartet: 2 });
    expect(await offen()).toEqual([sk(W, 30)]);
    expect((await q(`select beendet_am from public.kaskaden where source_key in ('${sk(X, 2)}', '${sk(Y, 12)}')`)).map((r) => r.beendet_am)).toEqual([null, null]);
    expect(await abdruck("select source_key, daten, beendet_am from public.kaskaden")).toEqual(daten);
    expect((await q("select count(*)::int n from public.kaskaden"))[0].n).toBe(zeilen);
    expect(await abdruck("select key, value, version from public.app_state")).toEqual(kv);
    expect(await abdruck("select * from public.kaskade_kv_eintraege")).toEqual(kv4);
    expect(await par()).toMatchObject({ fehlt: 0, abweichend: 0, offen_ohne_kv: 0 });
  });

  it("④ idempotent : danach 0 Kandidaten, nichts geschlossen ; die naechste Schreibung haelt den Stand", async () => {
    expect(await q(sqlFuer("historie-offen-vorschau", "kaskaden"))).toEqual([]);
    expect((await q(sqlFuer("historie-offen-schliessen", "kaskaden", "1")))[0]).toMatchObject({ kandidaten: 0, geschlossen: 0 });
    await journal(ordnen([absicht(Y, T(10), T(11)), { ...absicht(W, T(30)), versuche: 2 }]));
    expect(await par()).toMatchObject({ fehlt: 0, abweichend: 0, offen_ohne_kv: 0 });
    expect(await offen()).toEqual([sk(W, 30)]);
  });

  it("⑤ CLI : Vorschau nur lesend ; Schliessen nur kaskaden, nur mit N, --ref und --ja", () => {
    expect(sqlFuer("historie-offen-vorschau", "kaskaden")).toMatch(/^with kv as/);
    expect(sqlFuer("historie-offen-vorschau", "kaskaden")).not.toMatch(/\bupdate\b|\binsert\b|\bdelete\b/i);
    expect(sqlFuer("historie-offen-schliessen", "kaskaden", "2")).toMatch(/set offen = false, updated_at = now\(\)/);
    expect(sqlFuer("historie-offen-schliessen", "kaskaden", "2")).not.toMatch(/beendet_am\s*=|\bdelete\b|app_state\s+set|kaskade_kv_eintraege/i);
    expect(() => sqlFuer("historie-offen-schliessen", "kaskaden")).toThrow(/--erwartet/);
    expect(() => sqlFuer("historie-offen-schliessen", "kaskaden", "2; drop table x")).toThrow(/--erwartet/);
    expect(() => sqlFuer("historie-offen-schliessen", "material", "2")).toThrow(/nur kaskaden/);
    for (const args of [["historie-offen-schliessen", "kaskaden", "--erwartet", "2"], ["historie-offen-schliessen", "kaskaden", "--erwartet", "2", "--ref", "uvtruhrykxkvjutbzkup"]]) {
      let code = 0;
      try { execFileSync("node", ["scripts/w2-kv/kv-spiegel.mjs", ...args], { stdio: "pipe", env: { ...process.env, SUPABASE_ACCESS_TOKEN: "" } }); }
      catch (e) { code = e.status; }
      expect(code, args.join(" ")).toBe(2);
    }
  });
});
