// ============================================================
//  M2.fautes-serveur · 12.11.2026 — POST rpc/dokumente_ketten_der_ids a rendu UN 500 en prod
//  (15:51:04Z, avant le 34, iPhone, 2 s après la connexion ; les appels suivants 200).
//  Définition en prod : 20261103171000 (identique sur ed7fbec01e et c502a3e5b3).
//  PostgREST rend 400 pour une erreur de la fonction elle-même (raise P0001, cast 22xxx) ;
//  500 seulement pour les classes 25, 40, 55, 57 (statement_timeout 57014, lock 55P03), XX, P0002-4.
//  ① Les entrées limites (ids null/vides/inconnus, valeur non-tableau, JSON cassé, dates folles
//    dans plan:week et zeitraum, MA sans profil, sans claims) : AUCUNE ne donne une classe « 500 ».
//  ③ LE COÛT selon la taille de state:dokumente et le chemin pris (têtes ou blob entier) — mesuré.
//  ② LE COÛT pour une session MA : chaque appel relit et parse TOUTES les semaines plan:week:*
//    (dokumente_ma_wurzeln → dokumente_ma_kaesten), quel que soit p_ids — mesuré, pas épinglé.
//  DONNÉES INVENTÉES. Banc de lecture : ne corrige rien.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen, als } from "../droits-fuites/_basis.js";
import fs from "node:fs";
const notiz = (t) => { if (process.env.M2_NOTIZ) fs.appendFileSync(process.env.M2_NOTIZ, t + "\n"); };

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const K = "state:dokumente";
const DOKS = [
  { id: "a1", wurzel: "a1", version: 1, vorlage: "uw", zustand: "gesendet", unterschriften: [{ maId: "anna-a", name: "Anna Arndt" }] },
  { id: "z1", wurzel: "z1", version: 1, vorlage: "ln", zeitraum: { von: "2026-02-30", bis: "2026-13-01" } },   // dates folles
  { id: "b1", wurzel: "b1", version: 1, vorlage: "ln", baustelle: "Mo|x" },
];
const KLASSE_500 = /^(25|40|55|57|XX|P000[234])/;
async function ruf(wer, ids) {
  return als(db, wer, async () => {
    try { await q("select public.dokumente_ketten_der_ids($1) r", [ids]); return "OK"; } catch (e) { return String(e.code); }
  });
}

beforeAll(async () => {
  db = await basisAufbauen();
  await q("insert into public.app_state (key, value) values ($1, $2) on conflict (key) do update set value = excluded.value", [K, JSON.stringify(DOKS)]);
  await q("update public.app_state_c15_schalter set scharf = true where tuer = 'e16_01'");
}, 240000);
afterAll(async () => { if (db) await db.close(); });

describe("dokumente_ketten_der_ids · le 500 isolé du 12.11 15:51:04Z", () => {
  it("① aucune entrée limite ne donne une classe que PostgREST rend en 500", async () => {
    const codes = {};
    for (const [titel, ids] of Object.entries({ null: null, vide: [], inconnus: ["x", "y"], connus: ["a1", "z1", "b1"] }))
      for (const wer of ["ma", "master"]) codes[`${wer}/${titel}`] = await ruf(wer, ids);
    // une semaine avec un lundi impossible, et une valeur non-JSON sur une autre semaine
    await q("insert into public.app_state (key, value) values ('plan:week:2026-W07', $1), ('plan:week:2026-W08', 'pas du json')",
      [JSON.stringify({ monday: "2026-02-30", rows: [] })]);
    codes["ma/semaines-folles"] = await ruf("ma", ["a1", "z1"]);
    // la valeur de state:dokumente cassée (non-tableau, puis non-JSON)
    await q("update public.app_state set value = '{}' where key = $1", [K]);
    codes["ma/valeur-objet"] = await ruf("ma", ["a1"]);
    await q("update public.app_state set value = 'pas du json' where key = $1", [K]);
    codes["ma/valeur-non-json"] = await ruf("ma", ["a1"]);
    await q("update public.app_state set value = $1 where key = $2", [JSON.stringify(DOKS), K]);
    await q("delete from public.app_state where key in ('plan:week:2026-W07', 'plan:week:2026-W08')");
    notiz("CODES " + JSON.stringify(codes));
    for (const [k, c] of Object.entries(codes)) expect(c, k).not.toMatch(KLASSE_500);
  });

  it("② le coût d'une session MA suit le nombre de semaines plan:week:*, pas p_ids (mesuré)", async () => {
    const semaine = (i) => JSON.stringify({ monday: `2026-01-${String((i % 28) + 1).padStart(2, "0")}`,
      rows: Array.from({ length: 40 }, (_, r) => ({ cells: Array.from({ length: 7 }, () => [{ maId: "m-" + r, name: "Person " + r }]) })) });
    const mesure = async () => { const t = performance.now(); for (let i = 0; i < 5; i++) await ruf("ma", ["a1"]); return (performance.now() - t) / 5; };
    const zeiten = {};
    for (const n of [0, 50, 200]) {
      await q("delete from public.app_state where key like 'plan:week:m2k-%'");
      for (let i = 0; i < n; i++) await q("insert into public.app_state (key, value) values ($1, $2)", [`plan:week:m2k-${i}`, semaine(i)]);
      zeiten[n] = Math.round(await mesure());
    }
    notiz("MS PAR APPEL (MA) selon le nombre de semaines " + JSON.stringify(zeiten));
    expect(zeiten[200]).toBeGreaterThan(zeiten[0]);   // le coût croît avec les semaines (le chemin MA les lit toutes)
  }, 240000);
  it("③ le coût d'une session MA suit la taille de state:dokumente, et le chemin pris (têtes ou blob entier) — mesuré", async () => {
    const dok = (i) => ({ id: "d" + i, wurzel: "d" + i, version: 1, vorlage: "ln", zustand: "gesendet", baustelle: "Mo|" + (i % 9),
      unterschriften: [{ maId: "m-" + (i % 30), name: "Person " + (i % 30), bild: "x".repeat(2000) }], felder: { text: "y".repeat(1000) } });
    const mesure = async () => { const t = performance.now(); for (let i = 0; i < 3; i++) await ruf("ma", ["d1"]); return Math.round((performance.now() - t) / 3); };
    const out = {};
    for (const n of [10, 500, 2000]) {
      const liste = [...DOKS, ...Array.from({ length: n }, (_, i) => dok(i))];
      await q("update public.app_state set value = $1 where key = $2", [JSON.stringify(liste), K]);
      const [st] = await q(`select a.version, octet_length(a.value) l,
          public.dokumente_kopf_je_fiche($1, a.version, a.updated_at, octet_length(a.value)) kopf,
          exists (select 1 from public.dokumente_zeilen_stand z where z.key = $1 and z.version = a.version) zeilen
        from public.app_state a where a.key = $1`, [K]);
      out[n] = { ko: Math.round(st.l / 1024), kopf: st.kopf, zeilen: st.zeilen, ms: await mesure() };
    }
    notiz("COUT MA selon state:dokumente " + JSON.stringify(out));
    expect(out[2000].ms).toBeGreaterThan(out[10].ms);
  }, 600000);
});
