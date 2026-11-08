// ============================================================
//  LOT C · 03.11.2026 — DIE NEUEN BAUSTEINE GEGEN DIE ALTEN, IM ZUFALL.
//  Migrationen 20261103172000 / 20261103172100 : jede neue Lese-Funktion
//  rechnet, was die alte rechnete — auch für Formen, die die Specs von heute
//  nicht tragen (« k=wert », « !liste », « wenn », *fremd mit und ohne
//  « eigen », verschachtelte Pfade, Nicht-Objekte, Schlüssel mit Ziffern).
//   ① app_state_eigen_lesen_pfade(v, pfade, ids, regel) =
//     für pf in pfade : v := app_state_pfad_ohne(v, null, pf, ids, regel) ;
//   ② app_state_eigen_lesen_projektion = app_state_eigen_projektion ;
//   ③ app_state_ma_montag_sicht = der reguläre Ausdruck von nahe_wochen ;
//   ④ app_state_ma_karte_sicht = app_state_ma_schicht_karte (Schlüssel
//     « tag_bi_d_pi » in allen Formen).
//  josan.lotc_schwelle = 0 : der neue Weg auch für kleine Werte.
//  Saat fest (ZUFALL_SAAT=… für eine andere). DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
let s = Number(process.env.ZUFALL_SAAT || 20261103) >>> 0;
const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
const wahl = (l) => l[Math.floor(r() * l.length)];

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  // auch kleine Werte über den neuen Weg (sonst rechnen sie, unter 16 kB, den alten)
  await db.query("select set_config('josan.lotc_schwelle', '0', false)");
}, 300000);
afterAll(async () => { if (db) await db.close(); });

const SCHL = ["a", "b", "id", "email", "maId", "name", "typ", "x"];
const WERTE = ["m1", "m2", "krank", "urlaub", "a@b.de", "Anna  Muster", "anna muster", 3, true, null];
function baum(t) {
  const z = r();
  if (t <= 0 || z < 0.25) return wahl(WERTE);
  if (z < 0.6) return Array.from({ length: Math.floor(r() * 4) }, () => baum(t - 1));
  const o = {}; for (let i = Math.floor(r() * 5); i > 0; i--) o[wahl(SCHL)] = baum(t - 1); return o;
}
function eintrag() {
  const o = { id: wahl(["m1", "m2", "e3", ""]), name: wahl(["Anna Muster", "Bert", " anna  muster "]), typ: wahl(["krank", "urlaub"]) };
  if (r() < 0.6) o.maId = wahl(["m1", "m2", ""]);
  if (r() < 0.3) o.email = wahl(["A@B.de", "c@d.de"]);
  for (const k of ["a", "b", "x"]) if (r() < 0.5) o[k] = baum(2);
  return o;
}
function wert() {
  const o = {};
  o.liste = Array.from({ length: 1 + Math.floor(r() * 5) }, () => (r() < 0.85 ? eintrag() : baum(1)));
  o.obj = Object.fromEntries(Array.from({ length: 1 + Math.floor(r() * 4) }, () => [wahl(["m1", "m2", "a@b.de", "q", "7"]), r() < 0.8 ? eintrag() : baum(1)]));
  o.a = baum(2); o.b = baum(1);
  if (r() < 0.3) o.liste.push({ liste: o.liste.slice(0, 2) });
  return o;
}
const SEG = ["*", "*fremd", "liste", "obj", "a", "b", "x", "id"];
const BLATT = ["a", "b", "x", "typ", "typ=abwesend", "a=1", "!id,name,typ", "!a", "maId", "name"];
function pfad() {
  const n = Math.floor(r() * 4);
  return [...Array.from({ length: n }, () => wahl(SEG)), wahl(BLATT)];
}
function regel() {
  const g = { lesen: true };
  if (r() < 0.5) g.eigen = wahl([{ felder: ["maId"], namen: ["name"] }, { felder: ["maId"] }, { namen: ["name"] }]);
  if (r() < 0.3) g.wenn = { typ: "krank" };
  if (r() < 0.5) g.name = "anna muster";
  return g;
}

describe("LOT C · ① Pfade in einem Gang = Pfad für Pfad", () => {
  it("1500 zufällige (Wert, Pfade, Regel) : gleiches Ergebnis", async () => {
    let gleich = 0, gemerged = 0;
    for (let i = 0; i < 1500; i++) {
      const v = r() < 0.9 ? wert() : baum(3);
      // oft Pfade mit gemeinsamem Kopf (der zusammengelegte Weg), sonst frei
      const kopf = r() < 0.5 ? [wahl(SEG)] : [];
      const pfade = Array.from({ length: 1 + Math.floor(r() * 4) }, () => (r() < 0.7 ? [...kopf, ...pfad()] : pfad()));
      const g = regel();
      const ids = wahl([["m1"], ["m1", "email:a@b.de"], [], ["m2", "7"]]);
      const [x] = await q(`select public.app_state_eigen_lesen_pfade($1::jsonb, $2::jsonb, $3::text[], $4::jsonb)::text neu,
                                  public.app_state_eigen_lesen_mergebar($2::jsonb, $4::jsonb) m,
                                  (with recursive k(i, v) as (select 0, $1::jsonb
                                     union all select k.i + 1, public.app_state_pfad_ohne(k.v, null,
                                                array(select jsonb_array_elements_text($2::jsonb -> k.i)), $3::text[], $4::jsonb)
                                       from k where k.i < jsonb_array_length($2::jsonb))
                                   select v from k order by i desc limit 1)::text alt`,
        [JSON.stringify(v), JSON.stringify(pfade), ids, JSON.stringify(g)]);
      expect(x.neu, JSON.stringify({ v, pfade, g, ids })).toBe(x.alt);
      gleich += 1; if (x.m && pfade.length > 1) gemerged += 1;
    }
    expect(gleich).toBe(1500);
    expect(gemerged, "der zusammengelegte Weg wurde geprüft").toBeGreaterThan(150);
  }, 300000);
});

const EIGEN = [{ felder: ["maId"] }, { felder: ["maId"], namen: ["name"] }, { namen: ["name"] }, { enthaelt: ["a"] },
  { verweis: [{ feld: "x", teil: "liste" }] }, { schluessel: true }, {}];
function teil(feld, form) {
  const t = { feld, eigen: wahl(EIGEN) };
  if (form) t.form = form;
  if (r() < 0.4) t.fremd = wahl(["voll", "felder", "nein"]);
  if (r() < 0.3) t.fremd_felder = ["id", "typ"];
  if (r() < 0.2) t.fremd_ohne = ["a"];
  if (r() < 0.2) t.eigen_felder = ["id", "a", "b"];
  if (r() < 0.15) t.unter_eigen = ["a"];
  if (r() < 0.15) t.nur_eigene_in = ["b"];
  if (r() < 0.15) t.fremd_nur_ohne = ["maId"];
  if (r() < 0.3) t.id = wahl([[["id"]], [["maId", "typ"], ["id"]]]);
  if (r() < 0.2) t.teil = wahl(["liste", "obj"]);
  return t;
}
describe("LOT C · ② Projektion als Abfrage = Projektion in der Schleife", () => {
  it("800 zufällige (Spec, Wert) : gleiches Ergebnis", async () => {
    for (let i = 0; i < 800; i++) {
      const v = r() < 0.9 ? wert() : baum(3);
      const teile = [];
      for (let j = 1 + Math.floor(r() * 4); j > 0; j--)
        teile.push(wahl([() => teil("liste"), () => teil("obj", "objekt"), () => ({ feld: "a", form: "wert" }), () => teil("b"), () => teil("obj")])());
      const ids = wahl([["m1"], ["m1", "q"], [], ["m2", "7", "a@b.de"]]);
      const name = wahl(["anna muster", null]);
      const [x] = await q(`select public.app_state_eigen_lesen_projektion($1::jsonb, $2::jsonb, $3::text[], $4)::text neu,
                                  public.app_state_eigen_projektion($1::jsonb, $2::jsonb, $3::text[], $4)::text alt`,
        [JSON.stringify({ teile }), JSON.stringify(v), ids, name]);
      expect(x.neu, JSON.stringify({ teile, v, ids, name })).toBe(x.alt);
    }
  }, 300000);
});

describe("LOT C · ③ ④ Montag und Karten-Schlüssel", () => {
  it("der Montag : derselbe erste Treffer", async () => {
    const formen = ['{"monday":"2026-11-02T00:00:00.000Z"}', '{"tag":"x","monday": "2026-11-02"}', '{"monday" :\n\t "2026-11-02"}',
      '{"monday":null,"x":{"monday":"2026-01-05"}}', '{"a":"\\"monday\\":\\"2026-01-01\\"","monday":"2026-02-02"}', '{"x":1}', null, '',
      '{"monday":"' + " ".repeat(200) + '2026"}', '{"monday"' + " ".repeat(150) + ':"2026-03-03"}', '"monday":"2026-04-04" "monday":"2026-05-05"'];
    for (const f of formen) {
      const [x] = await q(`select public.app_state_ma_montag_sicht($1) neu, substring($1 from '"monday"\\s*:\\s*"(\\d{4}-\\d{2}-\\d{2})') alt`, [f]);
      expect(x.neu, String(f)).toBe(x.alt);
    }
  });
  it("die Karte : jede Schlüsselform wie app_state_ma_schicht_karte", async () => {
    const tag = "02.11-08.11.26";
    await q(`insert into public.app_state (key, value, version) values ($1, $2, 1)`, [`plan:week:${tag}`, JSON.stringify({ tag, monday: "2026-11-02T00:00:00.000Z",
      blocks: [{ p: [[["150 SA", "Anna Muster", "", "", "m1", ""], ["300", "Anna Muster"], null], [["300", "Bert", "", "", "m2", ""], ["300", "Bert"], null]] },
               { p: [[["300", "Bert", "Anna  Muster", "", "m2", "m1"]]] }] })]);
    const keys = [`${tag}_0_0_0`, `${tag}_0_0_1`, `${tag}_0_1_0`, `${tag}_00_0_0`, `${tag}_1_0_0`, `${tag}_0_0`, `x_${tag}_0_0_0`, `${tag}_a_0_0`,
      `_0_0_0`, `${tag}_0_0_0_0`, `${tag}__0_0_0`, `${tag}_0_0_0\n`, `${tag}_0_1_1`, `${tag}_1_0_00`];
    const wert = Object.fromEntries(keys.map((k, i) => [k, { st: "da", grund: "g" + i, wer: "w" }]));
    for (const [id, name] of [["m1", "anna muster"], ["m2", null], [null, "anna muster"], [null, null]])
      for (const felder of [["st", "grund"], null]) {
        const [x] = await q(`select public.app_state_ma_karte_sicht('', $1::jsonb, $2, $3, $4::text[])::text neu,
                                    public.app_state_ma_schicht_karte('', $1::jsonb, $2, $3, $4::text[])::text alt`, [JSON.stringify(wert), id, name, felder]);
        expect(x.neu, `${id}/${name}/${felder}`).toBe(x.alt);
      }
    const [y] = await q(`select public.app_state_ma_karte_sicht('', $1::jsonb, 'm1', 'anna muster', null)::text v`, [JSON.stringify(wert)]);
    expect(Object.keys(JSON.parse(y.v)).length, "die Prüfung trifft eigene Zellen").toBeGreaterThan(2);
  });
});
