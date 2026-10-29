// ============================================================
//  PAKET D (29.10.2026, K3-STORAGE, #36 6491376466 / 6491661422) — DIE
//  kv4-LUECKE IN PROD UND IHR ABGLEICH.
//  Prod (Deploy-Agent, kv4_paritaet) : fehlt bestaetigungen 89, _v1 53,
//  kaskaden 9, material 26 ; kvs_*_paritaet (alte Tabellen) dagegen 0.
//  URSACHE : zwei Sichten, zwei Tabellen. Die kv4-Tabellen (bestaetigung_ /
//  kaskade_ / material_kv_eintraege) entstanden am 27.10 (20261027080000 /
//  080100) LEER ; der Spiegel schreibt danach nur den DIFF alt → neu. Was
//  seither nicht geaendert wurde, kommt nie an — bis zum vollen Abgleich
//  (alt NULL). Staging wurde so abgeglichen, Prod nicht.
//  Die Bank stellt genau das nach (Tabellen leer, eine einzige Aenderung) :
//   ① vorschau (nur lesend) sagt N voraus = fehlt je Clef ;
//   ② kv4 fuellt genau N, Paritaet 0 ; KV bytegleich ; alte Spiegel-Tabellen
//     (wochen_/schicht_bestaetigungen, material_inventar, kaskaden) bytegleich ;
//   ③ idempotent : ein zweiter Lauf aendert keine Zeile (auch updated_at nicht) ;
//   ④ Spiegel aus → nichts ; ⑤ das CLI schreibt nur mit --ref und --ja.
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

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const KV4 = ["bestaetigung_kv_eintraege", "kaskade_kv_eintraege", "material_kv_eintraege"];
const ALT = ["wochen_bestaetigungen", "schicht_bestaetigungen", "material_inventar", "kaskaden"];
const abdruck = async (tabelle) => (await q(`select count(*)::int n, coalesce(md5(string_agg(t::text, '|' order by t::text)), '') h from public.${tabelle} t`))[0];
const kvAbdruck = async () => (await q("select md5(string_agg(key || '=' || coalesce(value, '∅') || '@' || version || '@' || updated_at, '|' order by key)) h from public.app_state"))[0].h;
const vorschau = async (d) => q(sqlFuer("vorschau", d));
const kv4 = async (d) => q(sqlFuer("kv4", d));
const setzen = (key, wert, v) => db.query(`insert into public.app_state (key, value, version) values ($1, $2, $3)
  on conflict (key) do update set value = excluded.value, version = excluded.version`, [key, JSON.stringify(wert), v]);

const conf = (n, p) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`2026-10-${String(10 + (i % 18)).padStart(2, "0")}_${p}${i}`, { gedeckt: i % 2 === 0, schichten: {}, ts: 1761000000000 + i }]));
const kaskade = (i) => ({ id: `baustelle_geloescht:b${i}`, art: "baustelle_geloescht", wer: "Probe", ziele: [`b${i}`], zweige: ["a"], erledigt: { a: {} }, fehler: {},
  offen: false, versuche: 1, begonnenAm: `2026-10-2${i % 9}T08:00:00.000Z`, beendetAm: `2026-10-2${i % 9}T08:01:00.000Z`, details: null });
const material = { inventar: Array.from({ length: 23 }, (_, i) => ({ id: `m${i}`, name: `Artikel ${i}`, bestand: i })),
  audit: [], bewegungen: [], rueckgaben: [],   // wie Prod (27.10) : leer ; 23 Inventar + 3 Wert-Teile = 26
  verbrauch: [], nichtErhalten: [], vorschlagEntscheidungen: {}, qrEinzelKategorien: [], geloeschteStammdaten: [] };

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', '{"bestaetigungen":"an","kaskaden":"an","material":"an"}'::jsonb)
    on conflict (key) do update set value = excluded.value`);
  // der Stand vor dem 27.10 : die Schluessel sind da, die alten Spiegel gleichen sie ab
  await setzen("state:conf2", conf(90, "ma"), 375);
  await setzen("state:conf", conf(53, "alt"), 12);
  await setzen("state:kaskade_journal", Array.from({ length: 11 }, (_, i) => kaskade(i)), 1918);
  await setzen("state:material", material, 401);
  // die kv4-Tabellen sind am 27.10 LEER entstanden (in der Bank : leeren, wie Prod sie hatte) …
  for (const t of KV4) await db.exec(`delete from public.${t}`);
  // … und danach wurde nur wenig geaendert : der Diff bringt nur DIESE Eintraege
  const c2 = conf(90, "ma"); c2["2026-10-10_ma0"] = { ...c2["2026-10-10_ma0"], gedeckt: false };
  for (let i = 0; i < 4; i++) c2[`2026-10-29_neu${i}`] = { gedeckt: true, schichten: {}, ts: 1761900000000 + i };
  await setzen("state:conf2", c2, 376);
  const kj = Array.from({ length: 11 }, (_, i) => kaskade(i)); kj[0] = { ...kj[0], versuche: 2 }; kj[1] = { ...kj[1], versuche: 2 };
  await setzen("state:kaskade_journal", kj, 1919);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Paket D · kv4-Luecke : Vorschau, Abgleich, Idempotenz", () => {
  let vorher;
  it("① vorschau (nur lesend) : die Prod-Luecke, N je Clef", async () => {
    const v = Object.fromEntries([...await vorschau("bestaetigungen"), ...await vorschau("kaskaden"), ...await vorschau("material")]
      .map((z) => [z.domaene, z.p]));
    expect(v.bestaetigungen).toMatchObject({ kv: 94, tabelle: 5, fehlt: 89, abweichend: 0, ueberzaehlig: 0 });
    expect(v.bestaetigungen_v1).toMatchObject({ kv: 53, tabelle: 0, fehlt: 53 });
    expect(v.kaskaden).toMatchObject({ kv: 11, tabelle: 2, fehlt: 9 });
    expect(v.material).toMatchObject({ tabelle: 0, fehlt: 26 });
    vorher = { kv: await kvAbdruck(), alt: Object.fromEntries(await Promise.all(ALT.map(async (t) => [t, await abdruck(t)]))) };
  });

  it("② kv4 : genau N Zeilen, Paritaet 0 ; KV und alte Spiegel bytegleich", async () => {
    const vor = Object.fromEntries(await Promise.all(KV4.map(async (t) => [t, (await abdruck(t)).n])));
    for (const d of ["bestaetigungen", "kaskaden", "material"]) {
      const r = await kv4(d);
      expect(r.every((z) => z.r.fehler === 0), d).toBe(true);
    }
    const nach = Object.fromEntries(await Promise.all(KV4.map(async (t) => [t, (await abdruck(t)).n])));
    expect(nach.bestaetigung_kv_eintraege - vor.bestaetigung_kv_eintraege).toBe(89 + 53);
    expect(nach.kaskade_kv_eintraege - vor.kaskade_kv_eintraege).toBe(9);
    expect(nach.material_kv_eintraege - vor.material_kv_eintraege).toBe(26);
    for (const d of ["bestaetigungen", "kaskaden", "material"]) {
      for (const z of await vorschau(d)) expect(z.p, z.domaene).toMatchObject({ fehlt: 0, abweichend: 0, ueberzaehlig: 0, unlesbar: 0 });
    }
    expect(await kvAbdruck()).toBe(vorher.kv);
    for (const t of ALT) expect(await abdruck(t), t).toEqual(vorher.alt[t]);
    expect((await q("select count(*)::int n from public.kv_spiegel_fehler where meldung like 'kv4%'"))[0].n).toBe(0);
  });

  it("③ idempotent : ein zweiter Lauf aendert keine Zeile", async () => {
    const vor = await Promise.all(KV4.map(abdruck));
    for (const d of ["bestaetigungen", "kaskaden", "material"]) await kv4(d);
    expect(await Promise.all(KV4.map(abdruck))).toEqual(vor);
    expect(await kvAbdruck()).toBe(vorher.kv);
  });

  it("④ Spiegel aus : kv4 fasst nichts an", async () => {
    await db.query(`update public.app_config set value = value - 'material' where key = 'kv_spiegel'`);
    await db.exec("delete from public.material_kv_eintraege where teil = 'inventar' and eintrag_id = 'm0'");
    expect(await kv4("material")).toEqual([]);
    expect((await q("select count(*)::int n from public.material_kv_eintraege where teil = 'inventar'"))[0].n).toBe(22);
    await db.query(`update public.app_config set value = value || '{"material":"an"}'::jsonb where key = 'kv_spiegel'`);
    await kv4("material");
    expect((await q("select count(*)::int n from public.material_kv_eintraege where teil = 'inventar'"))[0].n).toBe(23);
  });

  it("⑤ CLI : vorschau nur lesend ; kv4 ohne --ref/--ja verweigert ; nur die geschlossene Domaenenliste", () => {
    expect(sqlFuer("vorschau", "material")).toMatch(/^select /);
    expect(sqlFuer("vorschau", "material")).not.toMatch(/kv4_spiegeln|insert|update|delete/i);
    expect(sqlFuer("kv4", "material")).toMatch(/kv4_spiegeln\(q\.spiegel, q\.tabelle, q\.spec, null, a\.value, a\.version, a\.key\)/);
    expect(sqlFuer("kv4", "material")).toMatch(/kv_spiegel_an\(spiegel\)/);
    expect(() => sqlFuer("kv4", "material'; drop table x; --")).toThrow(/inconnu/);
    let code = 0;
    try { execFileSync("node", ["scripts/w2-kv/kv-spiegel.mjs", "kv4", "material"], { encoding: "utf8", stdio: "pipe", env: { ...process.env, SUPABASE_ACCESS_TOKEN: "" } }); }
    catch (e) { code = e.status; expect(String(e.stderr)).toMatch(/--ref .* --ja/); }
    expect(code).toBe(2);
    const quelle = fs.readFileSync("scripts/w2-kv/kv-spiegel.mjs", "utf8");
    expect(quelle).toMatch(/begin transaction read only;\\n\$\{sqlFuer\("vorschau", ziel\)\};\\nrollback;/);
  });
});
