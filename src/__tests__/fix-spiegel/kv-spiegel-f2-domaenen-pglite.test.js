// ============================================================
//  K3-SPIEGEL-F2 (29.10.2026, #36 6501398489) — kv-spiegel.mjs KENNT DIE F2-DOMÄNEN.
//  Der Deploy-Agent stand vor F2 Schritt 1 (docs/schalter/f2.md) : « domaine inconnu :
//  unterkunft » — DOMAENEN war eine Hand-Liste ohne die 61 F2-Domänen, obwohl die DB sie
//  in kv_spiegel_quellen und kv_lese_quellen trägt. Jetzt kommt die Liste aus dem
//  Spiegel-Register (KV_SPIEGEL). Die Bank beweist :
//   ① Register = Katalog : DOMAENEN gleich kv_spiegel_quellen nach allen Migrationen ;
//     die 61 F2-Domänen (Migrationen *_f2_*) stehen darin, jede mit Lesequelle kv4 ;
//   ② eine unbekannte Domäne bricht weiter ab ;
//   ③ vorschau ist read only (begin transaction read only … rollback), ändert nichts ;
//   ④ je F2-Domäne (alle 8 Gruppen) : schalter an → kv4 → paritaet 0 Abweichungen,
//     vorschau 0/0/0 ; anwenden läuft ; schalter aus nimmt die Domäne heraus ;
//   ⑤ CLI : Prod-Ref ohne --ja → Exit 2 ; unbekannte Domäne → Exit 1, ohne Netz.
//  DATEN ERFUNDEN (aus der Lese-Spezifikation gebaut).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import fs from "node:fs";
import process from "node:process";
import { spawnSync } from "node:child_process";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import { DOMAENEN, sqlFuer } from "../../../scripts/w2-kv/kv-spiegel.mjs";

const PRODUKTION = "uvtruhrykxkvjutbzkup";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
/** Wie das CLI : begin transaction read only ; … ; rollback. */
const nurLesen = async (sql) => {
  const r = await db.exec(`begin transaction read only;\n${sql};\nrollback;`);
  return r.find((x) => x.fields?.length)?.rows ?? [];
};
const domaenenIm = async () => (await q("select domaene from public.kv_spiegel_quellen order by 1")).map((z) => z.domaene);

/** F2-Domäne → Migration, die sie ins Spiegel-Register trägt. */
const F2 = new Map();
let quellen = {};

const eintrag = (i, id) => {
  const o = { id: `e${i}`, n: i, text: `Probe ${i}` };
  for (const f of [].concat(id || [])) o[f] = `${f}-${i}`;
  return o;
};
/** Ein KV-Wert, der jeden Teil der Lese-Spezifikation füllt (zwei Einträge je Liste/Objekt). */
function wertFuer(spec) {
  let wurzel = null;
  for (const t of spec) {
    const v = t.form === "liste" ? [eintrag(1, t.id), eintrag(2, t.id)]
      : t.form === "objekt" ? { k1: { n: 1 }, k2: { n: 2 } } : { w: 1, liste: [1, 2] };
    if (!t.pfad.length) { wurzel = v; continue; }
    wurzel = wurzel ?? {};
    let o = wurzel;
    for (const k of t.pfad.slice(0, -1)) o = o[k] ??= {};
    o[t.pfad.at(-1)] = v;
  }
  return wurzel;
}
const kvAbdruck = async () => (await q("select md5(string_agg(key || '=' || coalesce(value, '∅') || '@' || version, '|' order by key)) h from public.app_state"))[0].h;
const tabAbdruck = async (t) => (await q(`select count(*)::int n, coalesce(md5(string_agg(x::text, '|' order by x::text)), '') h from public.${t} x`))[0];

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) {
    const vorher = /_f2_/.test(f) ? new Set(await domaenenIm()) : null;
    await spielen(db, f);
    if (vorher) for (const d of await domaenenIm()) if (!vorher.has(d)) F2.set(d, f.split("/").pop());
  }
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await db.query("delete from public.app_config where key = 'kv_spiegel'");
  quellen = Object.fromEntries((await q("select * from public.kv_lese_quellen")).map((z) => [z.domaene, z]));
  // der Stand vor F2 Schritt 1 : die Schlüssel sind da, der Spiegel ist AUS → Tabellen leer
  let v = 500;
  for (const d of F2.keys()) {
    const z = quellen[d];
    const key = z.praefix ? `${z.schluessel}probe` : z.schluessel;
    await db.query(`insert into public.app_state (key, value, version) values ($1, $2, $3)
      on conflict (key) do update set value = excluded.value, version = excluded.version`, [key, JSON.stringify(wertFuer(z.spec)), ++v]);
  }
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("kv-spiegel.mjs · F2-Domänen aus dem Register", () => {
  it("① Register = Katalog ; 61 F2-Domänen, jede mit Lesequelle kv4", async () => {
    expect([...DOMAENEN].sort()).toEqual(await domaenenIm());
    expect(F2.size).toBe(61);
    for (const [d, f] of F2) {
      expect(DOMAENEN, `${d} (${f})`).toContain(d);
      expect(quellen[d], d).toMatchObject({ spiegel: d, zeilen: "kv4" });
    }
    // je Gruppe aus f2.md mindestens eine Domäne
    for (const d of ["unterkunft", "fahrgemeinschaft", "statistik", "ketten", "chatindex", "dateien_archiv", "anwesen", "lohn"]) expect(F2.has(d), d).toBe(true);
  });

  it("② unbekannte Domäne bricht ab", () => {
    for (const g of ["paritaet", "vorschau", "kv4", "anwenden"]) {
      expect(() => sqlFuer(g, "gibtsnicht")).toThrow(/domaine inconnu/);
      expect(() => sqlFuer(g, "unterkunft'; drop table x; --")).toThrow(/domaine inconnu/);
    }
    expect(() => sqlFuer("schalter", "gibtsnicht", "an")).toThrow(/domaine inconnu/);
  });

  it("③ vorschau : read only, sagt die Lücke voraus, ändert nichts", async () => {
    const kv = await kvAbdruck();
    const tabellen = [...new Set([...F2.keys()].map((d) => quellen[d].tabelle))];
    const vorher = await Promise.all(tabellen.map(tabAbdruck));
    for (const d of F2.keys()) {
      const [z] = await nurLesen(sqlFuer("vorschau", d));
      expect(z, d).toMatchObject({ domaene: d, spiegel_an: false });
      expect(z.p.fehlt, d).toBeGreaterThan(0);
      expect(z.p.tabelle, d).toBe(0);
    }
    expect(await kvAbdruck()).toBe(kv);
    expect(await Promise.all(tabellen.map(tabAbdruck))).toEqual(vorher);
    // read only greift : ein Schreiben in derselben Hülle scheitert
    await expect(db.exec(`begin transaction read only;\n${sqlFuer("schalter", "unterkunft", "an")};\nrollback;`)).rejects.toThrow(/read-only/);
    await db.exec("rollback").catch(() => {});
  });

  it("④ je F2-Domäne : schalter an → kv4 → paritaet 0 ; anwenden ; schalter aus", async () => {
    const kv = await kvAbdruck();
    for (const [d, f] of F2) {
      const [s] = await q(sqlFuer("schalter", d, "an"));
      expect(s.r[d], d).toBe("an");
      const z4 = await q(sqlFuer("kv4", d));
      expect(z4.length, `${d} kv4 (${f})`).toBe(1);
      const [v] = await nurLesen(sqlFuer("vorschau", d));
      expect(v.p, d).toMatchObject({ fehlt: 0, abweichend: 0, ueberzaehlig: 0 });
      expect(v.p.tabelle, d).toBe(v.p.kv);
      const [p] = await q(sqlFuer("paritaet", d));
      expect(p.r.paritaet, `${d} paritaet`).toMatchObject({ fehlt: 0, abweichend: 0, ueberzaehlig: 0 });
      // idempotent : ein zweiter kv4-Lauf ändert keine Zeile
      const t = await tabAbdruck(quellen[d].tabelle);
      await q(sqlFuer("kv4", d));
      expect(await tabAbdruck(quellen[d].tabelle), `${d} idempotent`).toEqual(t);
      const [a] = await q(sqlFuer("anwenden", d));
      expect(a.r.paritaet, `${d} anwenden`).toMatchObject({ fehlt: 0, abweichend: 0, ueberzaehlig: 0 });
    }
    expect(await kvAbdruck()).toBe(kv);   // der KV wird nur gelesen
    const [aus] = await q(sqlFuer("schalter", "unterkunft", "aus"));
    expect(aus.r.unterkunft).toBeUndefined();
    expect(await q(sqlFuer("kv4", "unterkunft"))).toEqual([]);   // Spiegel aus = nichts
  }, 300000);

  it("⑤ CLI : Prod ohne --ja → Exit 2 ; unbekannte Domäne → Exit 1 ohne Netz", () => {
    const env = { ...process.env, SUPABASE_ACCESS_TOKEN: "", HTTPS_PROXY: "http://127.0.0.1:9" };
    const lauf = (...a) => spawnSync(process.execPath, ["scripts/w2-kv/kv-spiegel.mjs", ...a], { encoding: "utf8", env });
    for (const g of [["schalter", "unterkunft", "an"], ["kv4", "unterkunft"], ["anwenden", "lohn"]]) {
      expect(lauf(...g, "--ref", PRODUKTION).status, g.join(" ")).toBe(2);
      expect(lauf(...g, "--ja").status, g.join(" ")).toBe(2);
    }
    const u = lauf("vorschau", "gibtsnicht");
    expect(u.status).toBe(1);
    expect(u.stderr).toMatch(/domaine inconnu : gibtsnicht/);
  });
});
