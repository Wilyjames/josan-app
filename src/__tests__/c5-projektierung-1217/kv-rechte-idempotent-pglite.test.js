// C5 (17.12.2026) — 20261116100000_projektierung_kv_rechte : absente du registre de la Production, mais son contenu y est
// (relevé en lecture seule le 25.11, consigné dans supabase/baseline/manifest-abweichungen.json). Ce banc prouve qu'on peut la
// REJOUER sans rien changer, donc l'inscrire au registre sans risque :
//  ① après l'arbre entier : les 6 lignes de matrice (2 schreibmatrix, 1 ergaenzung, 3 lesematrix), droit schreiben.plan ;
//  ② rejouée deux fois : exactement les mêmes lignes (contenu à l'octet), aucune exception (ses propres contrôles passent) ;
//  ③ aucune migration postérieure ne touche ces lignes (la rejouer n'efface aucun réglage plus récent) ;
//  ④ elle n'écrit dans aucune autre table que ses trois matrices (pas de delete, pas de truncate, pas de drop) ;
//  ⑤ l'inverse (écrit par C5) retire ces 6 lignes et elles seules ; la migration rejouée les rend à l'identique.
import __fsRoh from "node:fs"; import { gardeFsStreng } from "../../../scripts/paie-garde.mjs"; const __paieFs = gardeFsStreng(__fsRoh, { migrationen: true }); const fs = __paieFs;   // PAIE (C 1219d) : PAIE_NAME /i || /(^|\/)lohn/i écartés par NOM avant toute lecture
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen } from "../m2-s-droits/_welt.js";

const MIG = "supabase/migrations/20261116100000_projektierung_kv_rechte.sql";
const SQL = fs.readFileSync(MIG, "utf8");
const INV = fs.readFileSync("supabase/rollback/20261116100000_projektierung_kv_rechte_inverse.sql", "utf8");
let W;
const zeilen = async () => ({
  schreib: (await W.query(`select grundschluessel, bereich from public.app_state_schreibmatrix where grundschluessel like 'state:projektierung%' order by 1`)).rows,
  ergaenzung: (await W.query(`select muster, recht, notiz from public.app_state_schreibmatrix_ergaenzung where muster like 'projektierung:%' order by 1`)).rows,
  lese: (await W.query(`select grundschluessel, permission, scharf, notiz from public.app_state_lesematrix where grundschluessel like '%projektierung%' order by 1`)).rows,
});

beforeAll(async () => { W = await weltAufbauen(); }, 900000);
afterAll(async () => { if (W) await W.close(); });

describe("20261116100000 projektierung_kv_rechte — rejouable sans effet", () => {
  it("① les 6 lignes, droit schreiben.plan", async () => {
    const z = await zeilen();
    expect(z.schreib).toEqual([{ grundschluessel: "state:projektierung_index", bereich: "plan" }, { grundschluessel: "state:projektierung_regelwerk", bereich: "plan" }]);
    expect(z.ergaenzung.map((r) => [r.muster, r.recht])).toEqual([["projektierung:dossier:*", "schreiben.plan"]]);
    expect(z.lese.map((r) => [r.grundschluessel, r.permission, r.scharf])).toEqual([
      ["projektierung:dossier:*", "schreiben.plan", true], ["state:projektierung_index", "schreiben.plan", true], ["state:projektierung_regelwerk", "schreiben.plan", true]]);
  });
  it("② rejouée deux fois : les mêmes lignes, à l'octet", async () => {
    const vorher = JSON.stringify(await zeilen());
    await W.exec(SQL); await W.exec(SQL);
    expect(JSON.stringify(await zeilen())).toBe(vorher);
  });
  it("③ aucune migration postérieure ne touche ces lignes", () => {
    const dir = "supabase/migrations";
    const spaeter = fs.readdirSync(dir).filter((f) => f > path.basename(MIG) && f.endsWith(".sql"));
    const treffer = spaeter.filter((f) => {
      const t = fs.readFileSync(path.join(dir, f), "utf8").split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
      return /app_state_(schreibmatrix|lesematrix)[\s\S]{0,400}projektierung/.test(t);
    });
    expect(treffer).toEqual([]);
  });
  it("④ elle n'écrit que dans ses trois matrices", () => {
    const code = SQL.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\b(delete|truncate|drop)\b/i);
    const ziele = [...code.matchAll(/insert\s+into\s+public\.(\w+)/gi)].map((m) => m[1]);
    expect([...new Set(ziele)].sort()).toEqual(["app_state_lesematrix", "app_state_schreibmatrix", "app_state_schreibmatrix_ergaenzung"]);
  });
  it("⑤ l'inverse retire les 6 lignes, elles seules ; la migration les rend", async () => {
    const vorher = JSON.stringify(await zeilen());
    const zahl = async () => Number((await W.query(`select (select count(*) from public.app_state_schreibmatrix) + (select count(*) from public.app_state_schreibmatrix_ergaenzung) + (select count(*) from public.app_state_lesematrix) n`)).rows[0].n);
    const n0 = await zahl();
    await W.exec(INV);
    expect(await zeilen()).toEqual({ schreib: [], ergaenzung: [], lese: [] });
    expect(await zahl()).toBe(n0 - 6);
    await W.exec(SQL);
    expect(JSON.stringify(await zeilen())).toBe(vorher);
    expect(await zahl()).toBe(n0);
  });
});
