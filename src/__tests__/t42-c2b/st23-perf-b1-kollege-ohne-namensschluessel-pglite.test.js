// ============================================================
//  ST-23 (train 42, C2b Statistik ; preuves-perf-b1-kosten/VERDICT.md:11 : « M1 survit », jamais écrit).
//  Le banc d'identité PERF-B1 (droits-fuites/perf-b1-identite-pglite) n'a aucun collègue dont la CLÉ DE NOM
//  est NULL (nom vide ou blanc : app_state_ma_namensschluessel → NULL) dans une Schicht de Sakra PARTAGÉE avec
//  la MA. Le mutant M1 (retirer « where x.nk is not null » du CTE tm de app_state_ma_wochen_kurz) survivait.
//  Ce banc pose ce collègue et juge, sur B1 (20261106120000) et sur PERF-B1 (20261108251000) :
//   · la MA reçoit ses cellules, sa Schicht de Sakra, et ses collègues NOMMÉS ; jamais de clé nulle ou vide ;
//   · B1 et PERF-B1 rendent la même chose, octet pour octet ;
//   · le mutant M1, rejoué sur PERF-B1, est TUÉ.
//  DONNÉES INVENTÉES. Le banc d'origine n'est pas touché.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { baseAufbauen, setzen } from "../w4/_ma-schreiben.js";

const B1 = path.resolve("supabase/migrations/20261106120000_droits_fuites_b1_ma_eigene_zeilen.sql");
const NEU = path.resolve("supabase/migrations/20261108251000_perf_b1_eigen_viele_namensschluessel.sql");
const FN = "app_state_ma_wochen_kurz";
const FILTER = "\n                 where x.nk is not null group by x.tag)";

const z2 = (n) => String(n).padStart(2, "0");
const montag = () => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7) + 7); return d; };
const tagVon = (mon) => { const e = new Date(mon); e.setDate(e.getDate() + 6);
  return `${z2(mon.getDate())}.${z2(mon.getMonth() + 1)}-${z2(e.getDate())}.${z2(e.getMonth() + 1)}.${String(e.getFullYear()).slice(2)}`; };
const leer = () => ["", "", "", "", ""];
function definition(datei, fn) {
  const s = fs.readFileSync(datei, "utf8");
  const a = s.indexOf(`create or replace function public.${fn}(`);
  const r = s.indexOf(`revoke all on function public.${fn}(`, a);
  if (a < 0 || r < 0) throw new Error(`${fn} absente de ${datei}`);
  return s.slice(a, s.indexOf("\n", r) + 1);
}

let db, TAG;
const kurz = async () => (await db.query(`select public.${FN}('', $1::text[], 'bert-b', 'bert brandt')::text v`, [[TAG]])).rows[0].v;

beforeAll(async () => {
  db = await baseAufbauen();
  await setzen(db, "app:stammdaten", { firma: "Josan", schreibrechte: {}, mitarbeiter: [{ id: "bert-b", name: "Bert Brandt" }] });
  const mon = montag(); TAG = tagVon(mon);
  // Block 0, cinq jours : Bert (par maId) en SAKRA ; dans la MÊME Schicht, un collègue nommé, un collègue dont le
  // nom est une TABULATION (app_state_ma_woche_zellen le garde — son btrim n'ôte que les espaces — mais la clé de
  // nom, par « \s+ », le ramène à NULL : c'est LE cas de M1), un au nom d'espaces (écarté par woche_zellen) et un vide. Block 1 : une autre équipe, sans Sakra commun.
  const zeile = (fn, name, id) => Array.from({ length: 7 }, (_, d) => (d > 4 ? leer() : [fn, name, "", "", id, "", ""]));
  const blocks = [
    { a: "S", rn: "", t: Array(7).fill("S"), d: [], m: [],
      p: [zeile("SAKRA", "Bert Brandt", "bert-b"), zeile("100", "Carl Collega", "p-c"), zeile("100", "\t", "p-tab"), zeile("100", "   ", "p-leer"), zeile("100", "", "")] },
    { a: "X", rn: "", t: Array(7).fill("X"), d: [], m: [], p: [zeile("200", "Dora Dritt", "p-d")] },
  ];
  await setzen(db, `plan:week:${TAG}`, { tag: TAG, monday: `${mon.toISOString().slice(0, 10)}T00:00:00.000Z`, blocks });
  await setzen(db, "plan:index", [TAG]);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("ST-23 · PERF-B1 : un collègue à clé de nom NULL dans une Schicht de Sakra partagée", () => {
  it("la clé de nom d'un nom blanc ou vide est NULL (la prémisse du banc)", async () => {
    const r = (await db.query("select public.app_state_ma_namensschluessel(E'\\t') t, public.app_state_ma_namensschluessel('   ') a, public.app_state_ma_namensschluessel('') b, public.app_state_ma_namensschluessel(null) c")).rows[0];
    expect(r).toEqual({ t: null, a: null, b: null, c: null });
    // et la cellule à tabulation ATTEINT la jointure (woche_zellen ne l'écarte pas) : sans elle, M1 n'a rien à casser
    const n = (await db.query("select count(*)::int n from public.app_state a cross join lateral public.app_state_ma_woche_zellen(a.value::jsonb) c where a.key = $1 and c.name = E'\\t'", [`plan:week:${TAG}`])).rows[0].n;
    expect(n).toBe(5);
  });

  it("PERF-B1 (le répertoire) : ses cellules, sa Schicht de Sakra, ses collègues NOMMÉS — jamais une clé nulle ou vide", async () => {
    expect((await db.query("select pg_get_functiondef(oid) d from pg_proc where proname = $1", [FN])).rows[0].d).toContain("PERF-B1");
    const v = JSON.parse(await kurz())[TAG];
    expect(Object.keys(v.e).sort()).toEqual([0, 1, 2, 3, 4].map((d) => `0_${d}_0`).sort());
    expect(Object.keys(v.s).sort()).toEqual([0, 1, 2, 3, 4].map((d) => `0_${d}`).sort());
    expect(Object.keys(v.t)).toEqual(["carl collega"]);
    for (const k of Object.keys(v.t)) expect(k.trim()).not.toBe("");
  }, 600000);

  it("B1 et PERF-B1 rendent la même chose, octet pour octet", async () => {
    const nachher = await kurz();
    await db.exec(definition(B1, FN));
    try {
      expect((await db.query("select pg_get_functiondef(oid) d from pg_proc where proname = $1", [FN])).rows[0].d).not.toContain("PERF-B1");
      expect(await kurz()).toBe(nachher);
    } finally { await db.exec(definition(NEU, FN)); }
  }, 600000);

  it("le mutant M1 (« where x.nk is not null » retiré du CTE tm) est TUÉ", async () => {
    const neu = definition(NEU, FN);
    expect(neu.split(FILTER).length, "le filtre est à sa place dans PERF-B1").toBe(2);
    const mutant = neu.replace(FILTER, "\n                 group by x.tag)");
    await db.exec(mutant);
    let tot = false;
    try {
      const v = JSON.parse(await kurz())[TAG];
      tot = Object.keys(v.t).length !== 1 || !("carl collega" in v.t);
    } catch { tot = true; }   // jsonb_object_agg refuse une clé NULL : le mutant fait tomber la lecture de la MA
    finally { await db.exec(neu); }
    expect(tot, "le mutant M1 doit être tué").toBe(true);
  }, 600000);
});
