// ============================================================
//  C · AUDIT-CLÉS (19.12.2026, §4 du relevé DOSSIER, ordre COORD) — LES CLÉS DE DOMAINE DE LA VERNETZUNG, UNE PAR UNE.
//  Les bancs V6/V8 (wirkung-v6-pglite, luecken-v8-pglite) nomment ces clés par un gabarit (`…_${d}_1217`) et n'éprouvent
//  qu'un domaine : aucun relevé ne les voit, et l'AUS des neuf autres n'est pas prouvé. Ici, chaque clé est écrite EN TOUTES
//  LETTRES et sa porte serveur est éprouvée seule, dans le monde PGlite (toutes les migrations, comptes de banc _welt.js) :
//   ① maîtresses AN, clé du domaine absente, « aus », « AN », « true », vide → porte FERMÉE (= absente) ; « an » → ouverte ;
//      la clé d'un AUTRE domaine à « an » n'ouvre pas celle-ci ;
//   ② clé du domaine à « an » mais maîtresse absente → porte fermée ;
//   ③ chaque clé est lue en toutes lettres par la migration qui pose la porte.
//  Rien n'est écrit hors de read_from (une ligne de app_config), rien n'est lu de la paie. DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../../../__tests__/m2-s-droits/_welt.js";

const LUECKEN = {
  verw: "vernetzung:luecken_verw_1217", plan: "vernetzung:luecken_plan_1217", terrain: "vernetzung:luecken_terrain_1217",
  ln: "vernetzung:luecken_ln_1217", projekte: "vernetzung:luecken_projekte_1217", res: "vernetzung:luecken_res_1217",
  komm: "vernetzung:luecken_komm_1217", netz: "vernetzung:luecken_netz_1217", geld: "vernetzung:luecken_geld_1217",
  notation: "vernetzung:luecken_notation_1217",
};
const WIRKUNG = {
  verw: "vernetzung:wirkung_verw_1217", plan: "vernetzung:wirkung_plan_1217", terrain: "vernetzung:wirkung_terrain_1217",
  ln: "vernetzung:wirkung_ln_1217", projekte: "vernetzung:wirkung_projekte_1217", res: "vernetzung:wirkung_res_1217",
  komm: "vernetzung:wirkung_komm_1217", netz: "vernetzung:wirkung_netz_1217", geld: "vernetzung:wirkung_geld_1217",
  notation: "vernetzung:wirkung_notation_1217",
};
const PORTEN = [
  { name: "vernetzung_luecken_an", schluessel: LUECKEN, meister: "vernetzung:ereignis_1217", mig: "supabase/migrations/20261217120700_vernetzung_luecken.sql" },
  { name: "vernetzung_wirkung_an", schluessel: WIRKUNG, meister: "vernetzung:ausfuehrer_1217", mig: "supabase/migrations/20261217120500_vernetzung_wirkung.sql" },
];
const MEISTER = ["zwilling:regler_1213", "concept:vernetzung_1217", "vernetzung:ausfuehrer_1217", "vernetzung:ereignis_1217", "vernetzung:kette_1217"];
const NICHT_AN = [null, "aus", "AN", "true", ""];

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const setzen = (k, wert) => (wert == null
  ? q("update public.app_config set value = value - $1::text where key = 'read_from'", [k])
  : q(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object($1::text, $2::text)) on conflict (key) do update set value = public.app_config.value || jsonb_build_object($1::text, $2::text)`, [k, wert]));
const offen = async (porte, d) => (await q(`select public.${porte}($1) r`, [d]))[0].r;
const alleAus = async () => { for (const p of PORTEN) for (const k of Object.values(p.schluessel)) await setzen(k, null); };

beforeAll(async () => {
  db = await weltAufbauen();
  for (const k of MEISTER) await setzen(k, "an");
}, 1_800_000);
afterAll(async () => { if (db) await db.close(); });

describe("C · AUDIT-CLÉS §4 · portes de domaine de la Vernetzung, clé par clé", () => {
  for (const p of PORTEN) {
    it(`① ${p.name} : chaque clé, seule — AUS (absente, « aus », « AN », « true », vide) = fermée ; « an » = ouverte ; un autre domaine n'ouvre pas`, async () => {
      for (const [d, k] of Object.entries(p.schluessel)) {
        await alleAus();
        for (const w of NICHT_AN) { await setzen(k, w); expect(await offen(p.name, d), `${k} = ${JSON.stringify(w)}`).toBe(false); }
        const anderer = Object.entries(p.schluessel).find(([x]) => x !== d)[1];
        await setzen(k, null); await setzen(anderer, "an");
        expect(await offen(p.name, d), `${anderer} = an n'ouvre pas ${k}`).toBe(false);
        await setzen(anderer, null); await setzen(k, "an");
        expect(await offen(p.name, d), `${k} = an`).toBe(true);
      }
      await alleAus();
    }, 120_000);
    it(`② ${p.name} : clé du domaine « an », maîtresse ${p.meister} absente → fermée`, async () => {
      await alleAus();
      await setzen(p.meister, null);
      try {
        for (const [d, k] of Object.entries(p.schluessel)) { await setzen(k, "an"); expect(await offen(p.name, d), k).toBe(false); await setzen(k, null); }
      } finally { await setzen(p.meister, "an"); }
    }, 120_000);
    it(`③ ${p.name} : les 10 clés en toutes lettres dans ${path.basename(p.mig)}`, () => {
      const t = fs.readFileSync(path.join(process.cwd(), p.mig), "utf8");
      for (const k of Object.values(p.schluessel)) expect(t.includes(`'${k}'`), k).toBe(true);
    });
  }
});
