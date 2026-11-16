// ============================================================
//  K4-MA-BESTAETIGUNG-SCHLEIFE · 30.10.2026 (Koordinator #43 6516087917,
//  Punkt 2) — EINE Antwort eines Mitarbeiters schrieb JEDE Bestätigung neu.
//
//  Prod (Deploy-Agent, nur lesend) : 30.10, 03:00:39–03:01:58Z, ein
//  Mitarbeiter, 2 inserts + 1149 updates auf schicht_bestaetigungen.
//  URSACHE (Server, kein Client-Loop) : jede Schreibung von `state:conf2`
//  (bestaetigungRepository.antwort → sSet) löst trg_95_kv_spiegel aus ;
//  kvs_bestaetigungen ruft uebernahme_bestaetigungen(), und die übernimmt
//  ALLE Einträge von conf + conf2 (alle Wochen, alle Männer) mit einem
//  bedingungslosen « on conflict do update … updated_at = now() ». Jede
//  Zeile → ein update, ein event_log (alt/neu), ein neues updated_at —
//  auch wenn sich nichts geändert hat. Je Klick O(alle Antworten).
//  Fix : die Übernahme schreibt nur, was sich unterscheidet.
//
//  Gegenprobe (Frage 3) : die Bestätigung berührt `schichten` nicht —
//  weder roh (dort trägt der Sidecar `st` den Plan-Stand) noch updated_at.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const WOCHEN = ["2026-09-28", "2026-10-05", "2026-10-12", "2026-10-19", "2026-10-26"];
const MAENNER = ["Hans Probe", "Piotr Probe", "Ali Probe", "Jan Probe", "Udo Probe", "Tim Probe"];
const SCHICHTEN_JE = 8;   // 5 Wochen × 6 Männer × 8 = 240 Antworten

const eintrag = (i) => ({ st: "bestaetigt", ts: `2026-10-0${1 + (i % 9)}T06:00:00.000Z`, quelle: "app",
  v: `fp${i}`, snap: { d: "Mo", u: "07:00-15:00", b: `Baustelle ${i}`, t: "", f: "" } });
function conf2Bauen() {
  const o = {};
  let i = 0;
  for (const w of WOCHEN) for (const m of MAENNER) {
    const schichten = {};
    for (let s = 0; s < SCHICHTEN_JE; s++) schichten[`b${s}:t${s % 7}:p0`] = eintrag(i++);
    o[`${w}_${m}`] = { ts: "2026-10-10T06:00:00.000Z", schichten,
      gedeckt: { am: "2026-10-10T06:00:00.000Z", schluessel: Object.keys(schichten) } };
  }
  return o;
}
const conf1 = Object.fromEntries(MAENNER.map((m) => [`2026-09-21_${m}`, "2026-09-20T07:00:00.000Z"]));

const setzen = (key, wert) => db.query(`insert into public.app_state (key, value, version) values ($1, $2, 1)
  on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [key, JSON.stringify(wert)]);
const ereignisse = async () => Object.fromEntries((await q(`select typ, count(*)::int n from public.event_log
  where tabelle in ('schicht_bestaetigungen', 'wochen_bestaetigungen') group by typ`)).map((z) => [z.typ, z.n]));
const delta = (a, b) => Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])]
  .map((k) => [k, (b[k] || 0) - (a[k] || 0)]).filter(([, n]) => n));

let conf2;
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', '{"bestaetigungen":"an"}'::jsonb)
    on conflict (key) do update set value = excluded.value`);
  // Eine Schicht im Plan (Kasten 2, Tag 2 der Woche 2026-10-12), Plan-Stand im
  // Sidecar `st` von roh — die Gegenprobe für Frage 3 ; der Spiegel verknüpft sie.
  await db.exec(`insert into public.baustellen (id, name) values ('00000000-0000-4000-8000-0000000b0001', 'Probe-Baustelle');
    insert into public.schichten (id, baustelle_id, datum, source_key, roh) values ('00000000-0000-4000-8000-0000000c0001',
      '00000000-0000-4000-8000-0000000b0001', '2026-10-14', 'plan:2026-10-12:b2:t2',
      '{"st": {"am": "2026-10-11T08:00:00.000Z", "von": "Dispo"}}'::jsonb);`);
  conf2 = conf2Bauen();
  await setzen("state:conf", conf1);
  await setzen("state:conf2", conf2);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("K4 · eine MA-Antwort schreibt nur ihre eigene Zeile", () => {
  it("① Ausgangslage : der Spiegel hat alle Antworten übernommen", async () => {
    const [{ n }] = await q("select count(*)::int n from public.schicht_bestaetigungen");
    expect(n).toBe(WOCHEN.length * MAENNER.length * SCHICHTEN_JE);
  });

  it("② eine Antwort (1 neue Schicht, 1 geänderte) : 1 insert, 1 update — nicht alle", async () => {
    const vorher = await ereignisse();
    const stempel = await q("select id, xmin::text x from public.schicht_bestaetigungen order by id");   // xmin : neu geschrieben, unabhängig von der Uhr
    const k = `${WOCHEN[4]}_${MAENNER[0]}`;
    const neu = structuredClone(conf2);
    neu[k].ts = "2026-10-30T03:00:39.000Z";
    neu[k].schichten["b0:t0:p0"] = { st: "abgelehnt", ts: "2026-10-30T03:00:39.000Z", quelle: "app", grund: "krank" };
    neu[k].schichten["b9:t2:p0"] = eintrag(999);
    neu[k].gedeckt = { ...neu[k].gedeckt, schluessel: [...neu[k].gedeckt.schluessel, "b9:t2:p0"] };
    await setzen("state:conf2", neu);
    conf2 = neu;
    const d = delta(vorher, await ereignisse());
    expect(d).toEqual({ "schicht_bestaetigungen.insert": 1, "schicht_bestaetigungen.update": 1, "wochen_bestaetigungen.update": 1 });
    const nachher = new Map((await q("select id, xmin::text x from public.schicht_bestaetigungen")).map((z) => [z.id, z.x]));
    const neuGestempelt = stempel.filter((z) => nachher.get(z.id) !== z.x).length;
    expect(neuGestempelt).toBe(1);
    const [z] = await q(`select status::text, grund from public.schicht_bestaetigungen
      where woche_tag = $1 and schicht_key = 'b0:t0:p0' and name = $2`, [WOCHEN[4], MAENNER[0]]);
    expect(z).toEqual({ status: "abgelehnt", grund: "krank" });
  });

  it("③ dieselbe Antwort noch einmal (nur ts der Woche neu) : keine Zeile, kein Ereignis", async () => {
    const vorher = await ereignisse();
    const neu = structuredClone(conf2);
    neu[`${WOCHEN[4]}_${MAENNER[0]}`].ts = "2026-10-30T03:01:58.000Z";
    await setzen("state:conf2", neu);
    expect(delta(vorher, await ereignisse())).toEqual({});
  });

  it("④ drei Antworten hintereinander : Ereignisse wachsen mit den Antworten, nicht mit dem Bestand", async () => {
    const vorher = await ereignisse();
    let neu = conf2;
    for (let i = 0; i < 3; i++) {
      neu = structuredClone(neu);
      const k = `${WOCHEN[i]}_${MAENNER[i + 1]}`;
      neu[k].schichten["b1:t1:p0"] = { st: "pendeln", ts: `2026-10-30T03:0${i}:00.000Z`, quelle: "app" };
      await setzen("state:conf2", neu);
    }
    conf2 = neu;
    expect(delta(vorher, await ereignisse())).toEqual({ "schicht_bestaetigungen.update": 3 });
  });

  it("⑤ die volle Übernahme bleibt idempotent und vollständig (Backfill-Pfad)", async () => {
    const vorher = await ereignisse();
    await q("select public.uebernahme_bestaetigungen()");
    expect(delta(vorher, await ereignisse())).toEqual({});
    const [{ n }] = await q("select count(*)::int n from public.schicht_bestaetigungen");
    expect(n).toBe(WOCHEN.length * MAENNER.length * SCHICHTEN_JE + 1);
  });

  it("⑤b eine Antwort ohne `ts` (Altbestand) : einmal eingefügt, danach nicht bei jedem Lauf neu", async () => {
    const vorher = await ereignisse();
    const neu = structuredClone(conf2);
    neu[`${WOCHEN[1]}_${MAENNER[2]}`].schichten["b8:t4:p0"] = { st: "bestaetigt", quelle: "app" };
    await setzen("state:conf2", neu);
    const nochmal = structuredClone(neu);
    nochmal[`${WOCHEN[1]}_${MAENNER[2]}`].ts = "2026-10-30T03:01:30.000Z";
    await setzen("state:conf2", nochmal);
    conf2 = nochmal;
    expect(delta(vorher, await ereignisse())).toEqual({ "schicht_bestaetigungen.insert": 1 });
  });

  it("⑥ Gegenprobe Plan-Stand : eine Bestätigung schreibt nie in schichten", async () => {
    const [{ verknuepft }] = await q(`select count(*)::int verknuepft from public.schicht_bestaetigungen
      where schicht_id = '00000000-0000-4000-8000-0000000c0001'`);
    expect(verknuepft).toBeGreaterThan(0);
    const [vor] = await q("select count(*)::int n, coalesce(max(updated_at)::text, '') u, coalesce(md5(string_agg(roh::text, '|' order by id)), '') h from public.schichten");
    const neu = structuredClone(conf2);
    neu[`${WOCHEN[2]}_${MAENNER[5]}`].schichten["b2:t2:p0"] = { st: "abgelehnt", ts: "2026-10-30T03:01:00.000Z", quelle: "app", grund: "Urlaub" };
    await setzen("state:conf2", neu);
    conf2 = neu;
    const [nach] = await q("select count(*)::int n, coalesce(max(updated_at)::text, '') u, coalesce(md5(string_agg(roh::text, '|' order by id)), '') h from public.schichten");
    expect(nach).toEqual(vor);
  });
});
