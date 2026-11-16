// ============================================================
//  K4-KV4-LEER (29.10.2026, Koordinator #43 6504034648 / 6504072097) — EIN
//  LEERER BEHÄLTER IST LEER, NICHT UNLESBAR. Migration 20261031099300.
//
//  Befund Prod : state:nichtkonformitaeten = `{}` ; die kv4-Spezifikation
//  sagt Liste an der Wurzel → kv4_teile wirft → kv4_paritaet `unlesbar 1`,
//  ebenso die Lese-Parität. Diese Bank spielt ALLE Migrationen außer
//  20261031099300, misst (vorher), spielt 20261031099300, misst (nachher) :
//   (a) `{}` bei Form liste (nichtkonformitaeten) : vorher unlesbar 1,
//       nachher leer, Parität 0 (Spiegel- und Lese-Parität), kein
//       Spiegelfehler ;
//   (b) `[]` und JSON null : leer ; `[]` an der Wurzel einer Pfad-
//       Spezifikation (statistik_befunde) und `[]` bei Form objekt
//       (qm_freigaben) : vorher unlesbar, nachher leer ;
//   (c) Zahl, String, Objekt mit Inhalt bei liste, Tableau mit Inhalt bei
//       objekt, kaputtes JSON : bleiben unlesbar ;
//   (d) echte Liste mit Einträgen : gleich gezählt (kv, ohne_id, Tabelle) ;
//   (e) Form objekt mit Inhalt und Form wert : unverändert.
//  Ohne die Migration : (a) und (b) rot.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, MIG, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MIGRATION = "20261031099300_kv4_leeres_objekt.sql";
const ROH = Symbol("roh");   // Wert als Text, nicht als JSON kodiert

// Fall : Domäne, Schlüssel, Wert ; erwartet vorher / nachher (unlesbar, kv).
const FAELLE = [
  // (a)
  { name: "a · nichtkonformitaeten {}", d: "nichtkonformitaeten", wert: {}, vorher: { unlesbar: 1, kv: 0 }, nachher: { unlesbar: 0, kv: 0 } },
  // (b)
  { name: "b · nichtkonformitaeten []", d: "nichtkonformitaeten", wert: [], vorher: { unlesbar: 0, kv: 0 }, nachher: { unlesbar: 0, kv: 0 } },
  { name: "b · nichtkonformitaeten null", d: "nichtkonformitaeten", wert: null, vorher: { unlesbar: 0, kv: 0 }, nachher: { unlesbar: 0, kv: 0 } },
  { name: "b · statistik_befunde [] (Wurzel, Pfad-Spezifikation)", d: "statistik_befunde", wert: [], vorher: { unlesbar: 1, kv: 0 }, nachher: { unlesbar: 0, kv: 0 } },
  { name: "b · statistik_befunde { befunde: {} }", d: "statistik_befunde", wert: { befunde: {} }, vorher: { unlesbar: 1, kv: 0 }, nachher: { unlesbar: 0, kv: 0 } },
  { name: "b · qm_freigaben [] (Form objekt)", d: "qm_freigaben", wert: [], vorher: { unlesbar: 1, kv: 0 }, nachher: { unlesbar: 0, kv: 0 } },
  { name: "b · auditmappen {}", d: "auditmappen", wert: {}, vorher: { unlesbar: 1, kv: 0 }, nachher: { unlesbar: 0, kv: 0 } },
  // (c)
  { name: "c · nichtkonformitaeten Zahl", d: "nichtkonformitaeten", wert: 5, vorher: { unlesbar: 1, kv: 0 }, nachher: { unlesbar: 1, kv: 0 } },
  { name: "c · nichtkonformitaeten String", d: "nichtkonformitaeten", wert: "abc", vorher: { unlesbar: 1, kv: 0 }, nachher: { unlesbar: 1, kv: 0 } },
  { name: "c · nichtkonformitaeten Objekt mit Inhalt", d: "nichtkonformitaeten", wert: { "nk-1": { id: "nk-1" } }, vorher: { unlesbar: 1, kv: 0 }, nachher: { unlesbar: 1, kv: 0 } },
  { name: "c · nichtkonformitaeten kaputtes JSON", d: "nichtkonformitaeten", wert: { [ROH]: "[{\"id\": \"nk-1\"" }, vorher: { unlesbar: 1, kv: 0 }, nachher: { unlesbar: 1, kv: 0 } },
  { name: "c · statistik_befunde Tableau mit Inhalt an der Wurzel", d: "statistik_befunde", wert: [{ id: "b-1" }], vorher: { unlesbar: 1, kv: 0 }, nachher: { unlesbar: 1, kv: 0 } },
  { name: "c · qm_freigaben Tableau mit Inhalt", d: "qm_freigaben", wert: [{ id: "f-1" }], vorher: { unlesbar: 1, kv: 0 }, nachher: { unlesbar: 1, kv: 0 } },
  // (d)
  { name: "d · nichtkonformitaeten echte Liste", d: "nichtkonformitaeten", wert: [{ id: "nk-1", titel: "A" }, { id: "nk-2", titel: "B" }, { titel: "ohne id" }],
    vorher: { unlesbar: 0, kv: 2, ohne_id: 1 }, nachher: { unlesbar: 0, kv: 2, ohne_id: 1 } },
  // (e)
  { name: "e · qm_freigaben Objekt mit Inhalt", d: "qm_freigaben", wert: { "f-1": { ok: true }, "f-2": { ok: false } }, vorher: { unlesbar: 0, kv: 2 }, nachher: { unlesbar: 0, kv: 2 } },
  { name: "e · qm_freigaben {}", d: "qm_freigaben", wert: {}, vorher: { unlesbar: 0, kv: 0 }, nachher: { unlesbar: 0, kv: 0 } },
  { name: "e · statistik_wirtschaftregeln {} (Form wert)", d: "statistik_wirtschaftregeln", wert: {}, vorher: { unlesbar: 0, kv: 1 }, nachher: { unlesbar: 0, kv: 1 } },
];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
let v = 99300;
const text = (wert) => (wert && typeof wert === "object" && ROH in wert ? wert[ROH] : JSON.stringify(wert));
const kv = (key, wert) => { v += 1; return q(`insert into public.app_state (key, value, version) values ($1, $2, $3)
  on conflict (key) do update set value = excluded.value, version = excluded.version`, [key, text(wert), v]); };
const setze = (key, wert) => q(`insert into public.app_config (key, value) values ($1, $2::jsonb)
  on conflict (key) do update set value = excluded.value`, [key, JSON.stringify(wert)]);
const schluessel = async (d) => (await eins("select schluessel from public.kv_spiegel_quellen where domaene = $1", [d])).schluessel;
const paritaet = async (d) => (await eins(`select public.kvs_${d}_paritaet() r`)).r;
const spiegelFehler = async (d) => (await eins("select count(*)::int n from public.kv_spiegel_fehler where domaene = $1", [d])).n;

async function messen() {
  const aus = {};
  for (const f of FAELLE) {
    await kv(await schluessel(f.d), f.wert);
    aus[f.name] = await paritaet(f.d);
  }
  return aus;
}

let vorher, nachher, leseVorher, leseNachher;
beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (f !== MIGRATION) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await setze("kv_spiegel", {});   // Spiegel aus : nur die Parität misst
  vorher = await messen();
  await kv("state:nichtkonformitaeten", {});
  leseVorher = (await eins("select public.kv_lese_paritaet('nichtkonformitaeten', true) r")).r;
  if (fs.existsSync(path.join(MIG, MIGRATION))) await spielen(db, MIGRATION);
  nachher = await messen();
  await kv("state:nichtkonformitaeten", {});
  leseNachher = (await eins("select public.kv_lese_paritaet('nichtkonformitaeten', true) r")).r;
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("K4-KV4-LEER · die Migration", () => {
  it("liegt vor und steht in der Reihe nach 20261031098000", () => {
    const liste = migrationsListe();
    expect(liste, MIGRATION).toContain(MIGRATION);
    expect(liste.indexOf(MIGRATION)).toBeGreaterThan(liste.indexOf("20261031098000_ext_f2_lohn_buero_form.sql"));
  });
  it("definiert nur kv4_teile neu, gleiche Signatur, und wiederholt nur das revoke der Original-Migration", () => {
    const sql = fs.readFileSync(path.join(MIG, MIGRATION), "utf8").replace(/--[^\n]*/g, "");
    expect([...sql.matchAll(/create or replace function public\.(\w+)\(([^)]*)\)/gi)].map((m) => `${m[1]}(${m[2]})`))
      .toEqual(["kv4_teile(p_text text, p_spec jsonb)"]);
    expect([...sql.matchAll(/^\s*(grant|revoke)[^;]*;/gim)].map((m) => m[0].trim()))
      .toEqual(["revoke all on function public.kv4_teile(text, jsonb) from public, anon, authenticated;"]);
    expect(sql).not.toMatch(/\b(insert|update|delete)\b\s+(into|from|public\.)/i);
  });
});

describe("K4-KV4-LEER · kv4_paritaet vorher / nachher", () => {
  for (const f of FAELLE) {
    it(f.name, () => {
      expect(vorher[f.name], `${f.name} vorher`).toMatchObject(f.vorher);
      expect(nachher[f.name], `${f.name} nachher`).toMatchObject({ ...f.nachher, tabelle: 0, ueberzaehlig: 0, abweichend: 0 });
    });
  }
  it("(a) Prod-Befund : nichtkonformitaeten {} — vorher unlesbar 1, nachher leer, Parität 0", () => {
    expect(vorher["a · nichtkonformitaeten {}"]).toMatchObject({ schluessel: 1, unlesbar: 1 });
    expect(nachher["a · nichtkonformitaeten {}"]).toEqual(expect.objectContaining({
      schluessel: 1, unlesbar: 0, ohne_id: 0, kv: 0, tabelle: 0, fehlt: 0, ueberzaehlig: 0, abweichend: 0 }));
  });
});

describe("K4-KV4-LEER · Lese-Parität (kv_lese_paritaet)", () => {
  it("nichtkonformitaeten {} : vorher unlesbar 1, nachher gleich 1 (die Form trägt den Wert)", () => {
    expect(leseVorher).toMatchObject({ schluessel: 1, unlesbar: 1, gleich: 0 });
    expect(leseNachher).toMatchObject({ schluessel: 1, unlesbar: 0, gleich: 1, abweichend: 0, form_fehlt: 0 });
  });
  it("tables liefert für {} genau den KV-Wert", async () => {
    await setze("read_from", { "kvs:nichtkonformitaeten": "tables" });
    try {
      const r = await eins("select value, quelle from public.kv_tabellen_lesen(array['state:nichtkonformitaeten'])");
      expect(JSON.parse(r.value)).toEqual({});
    } finally { await setze("read_from", {}); }
  });
});

describe("K4-KV4-LEER · Spiegel an", () => {
  it("echte Liste → 2 Zeilen ; dann {} → 0 Zeilen, kein Spiegelfehler, Parität 0", async () => {
    await setze("kv_spiegel", { nichtkonformitaeten: "an" });
    const f0 = await spiegelFehler("nichtkonformitaeten");
    await kv("state:nichtkonformitaeten", [{ id: "nk-1" }, { id: "nk-2" }]);
    expect((await eins("select count(*)::int n from public.qm_kv_eintraege where quelle = 'state:nichtkonformitaeten'")).n).toBe(2);
    await kv("state:nichtkonformitaeten", {});
    expect((await eins("select count(*)::int n from public.qm_kv_eintraege where quelle = 'state:nichtkonformitaeten'")).n).toBe(0);
    expect(await spiegelFehler("nichtkonformitaeten")).toBe(f0);
    expect(await paritaet("nichtkonformitaeten")).toMatchObject({ unlesbar: 0, kv: 0, tabelle: 0, fehlt: 0, ueberzaehlig: 0 });
    await setze("kv_spiegel", {});
  });
});
