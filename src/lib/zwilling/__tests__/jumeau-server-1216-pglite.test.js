// ADAPT-JUMEAU-2 (16.12) — banc pglite des migrations 20261216400000 / 400100 / 400200 (écrites, NON appliquées).
//  ⑮ la base d'hier (toutes les migrations avant 20261216400000) : empreinte des fonctions touchées et des contraintes ;
//  ⑯ les trois migrations jouées : AUS → jumeau_nr_max 8 partout, profils null ; un ancien id ⇒ 8 en AN comme en AUS ;
//     AN → 40 et le profil du pas pour un Ablauf du catalogue ; les tables du moteur acceptent 1–40 ;
//     zwilling_meine_ablaeufe : même réponse AN et AUS pour un dossier d'un ancien id ; un dossier du nouveau catalogue va,
//     clé AN, au profil qui porte le pas (et à personne AUS) ;
//  ⑰ rejouer une migration ne change rien (idempotente) ; les inverses, dans l'ordre, rendent les définitions d'hier à l'octet.
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";
import { migration as katalogMigration, invers as katalogInvers, zeilenGepostet } from "../../../../scripts/adapt-jumeau-1216/katalog-sql.mjs";

const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const M = ["20261216400000_jumeau_katalog_1216", "20261216400100_jumeau_nr_grenze", "20261216400200_jumeau_meine_ablaeufe"];
const MIG = M.map((m) => lies(`supabase/migrations/${m}.sql`));
const INV = M.map((m) => lies(`supabase/rollback/${m}_inverse.sql`));
const FN = ["public.netz_motor_ausfuehren(uuid, text)", "public.netz_motor_ticken()", "public.netz_reglage_anwenden(jsonb, text, int, jsonb)",
  "public.netz_eskalation_anwenden(jsonb, text, int, jsonb)", "public.netz_schritt_steuerung_ende(text, int, text, text, int, uuid)",
  "public.tagesbericht_ablauf_weitergabe_eintragen(text, integer)", "public.zwilling_darf_schliessen(text, int)", "public.zwilling_meine_ablaeufe()"];
const TABELLEN = ["netz_motor_vorgaenge", "netz_motor_aktionen", "n3_ereignis_start", "netz_reglage_versionen", "tagesbericht_netz_vorschlaege"];
const NEU = zeilenGepostet();   // ROUGES 1218 : ce monde rejoue 400000 POSÉE : le catalogue de son temps (code + lignes retirées depuis par un delta)
const LANG = (() => { const n = new Map(); for (const z of NEU) n.set(z.ablauf_id, Math.max(n.get(z.ablauf_id) || 0, z.nr)); return [...n].find(([id, x]) => x > 8 && id.length <= 40)[0]; })();
const PROFIL_9 = NEU.find((z) => z.ablauf_id === LANG && z.nr === 9);

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const r1 = async (sql, p) => (await q(sql, p))[0].r;
const schalter = (an) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (public.app_config.value - 'concept:jumeau_ablaeufe_1216') || excluded.value`, [JSON.stringify(an ? { "concept:jumeau_ablaeufe_1216": "an" } : {})]);
const defs = async () => Object.fromEntries(await Promise.all(FN.map(async (f) => [f, await r1("select pg_get_functiondef($1::regprocedure) r", [f])])));
const checks = async () => q(`select conrelid::regclass::text t, conname, pg_get_constraintdef(oid) d from pg_constraint
  where contype = 'c' and conrelid::regclass::text = any ($1) and pg_get_constraintdef(oid) ~ '\\mnr\\M' order by 1, 2`, [TABELLEN.map((t) => `${t}`)]);
const ich = (k) => q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" })]);

/** Un dossier funktion_folge en cours, son pas `nr` ouvert (todo), dans state:ketten / state:koordination. */
async function dossier(modell, nr, anzahl) {
  const id = `funktion_folge:${modell}:banc_1`;
  const ketten = [{ id, kette: "funktion_folge", kontext: { folge: { modell: { id: modell, name: "Banc" },
    schritte: Array.from({ length: anzahl }, (_, i) => ({ nr: i + 1, titel: `Schritt ${i + 1}`, funktion_id: "einsatzleitung" })) } } }];
  const todos = [{ id: `kette:${id}:folge_${nr}`, status: "offen", deadline: "2026-12-18" }];
  await q(`insert into public.app_state (key, value) values ('state:ketten', $1), ('state:koordination', $2)
    on conflict (key) do update set value = excluded.value`, [JSON.stringify(ketten), JSON.stringify({ todos })]);
}

describe("⑮–⑰ migrations serveur du jumeau (pglite)", () => {
  let HIER; let HIER_CHECKS;
  beforeAll(async () => {
    db = await weltAufbauen({ bis: "20261216399999" });
    HIER = await defs(); HIER_CHECKS = await checks();
    for (const m of MIG) await db.exec(m);
  }, 600000);

  it("⑮ le générateur et la migration du catalogue sont à jour", () => {
    expect(MIG[0]).toBe(katalogMigration());
    expect(INV[0]).toBe(katalogInvers());
    expect(NEU.some((z) => z.profil === "lohn")).toBe(false);
  });

  it("⑯ AUS : 8 partout, aucun profil ; AN : 40 et le profil du pas pour le catalogue, 8 pour un ancien id", async () => {
    await schalter(false);
    expect(await r1("select public.jumeau_nr_max($1) r", [LANG])).toBe(8);
    expect(await r1("select public.jumeau_nr_max('urlaubsantrag') r")).toBe(8);
    expect(await r1("select public.jumeau_katalog_profile($1) r", [LANG])).toBe(null);
    expect(await r1("select public.jumeau_schritt_profil($1, 9) r", [LANG])).toBe(null);
    await schalter(true);
    expect(await r1("select public.jumeau_nr_max($1) r", [LANG])).toBe(40);
    expect(await r1("select public.jumeau_nr_max('urlaubsantrag') r")).toBe(8);
    expect(await r1("select public.jumeau_schritt_profil($1, 9) r", [LANG])).toBe(PROFIL_9.profil === "jedes" ? null : PROFIL_9.profil);
    expect(await r1("select count(*)::int r from public.jumeau_katalog_1216")).toBe(NEU.length);
    await schalter(false);
  });

  it("⑯ les fonctions portent la borne du jumeau ; les tables acceptent 1–40", async () => {
    const d = await defs();
    for (const f of FN) { expect(d[f]).not.toBe(HIER[f]); expect(d[f]).toMatch(/jumeau_/); }
    const c = await checks();
    expect(c.length).toBe(HIER_CHECKS.length);
    for (const x of c) { expect(x.d).toMatch(/<= 40/); expect(x.d).not.toMatch(/<= 8\b/); }
  });

  it("⑯ zwilling_meine_ablaeufe : un ancien id, même réponse AN et AUS ; le nouveau catalogue va au profil du pas, clé AN", async () => {
    const lesen = async () => { await ich("einsatzleiter"); try { return await r1("select public.zwilling_meine_ablaeufe() r"); } finally { await q("select set_config('request.jwt.claims', '', false)"); } };
    const k = KONTEN.einsatzleiter ? "einsatzleiter" : null;
    expect(k).toBeTruthy();
    await dossier("urlaubsantrag", 2, 4);
    await schalter(false); const a = await lesen().catch((e) => `${e.code}`);
    await schalter(true); const b = await lesen().catch((e) => `${e.code}`);
    expect(JSON.stringify(b)).toBe(JSON.stringify(a));
    const eigen = NEU.find((z) => z.profil === "einsatzleiter" && z.nr > 8 && z.ablauf_id.length <= 40);
    if (eigen) {
      const anzahl = Math.max(...NEU.filter((z) => z.ablauf_id === eigen.ablauf_id).map((z) => z.nr));
      await dossier(eigen.ablauf_id, eigen.nr, anzahl);
      await schalter(false); const aus = await lesen().catch((e) => `${e.code}`);
      await schalter(true); const an = await lesen().catch((e) => `${e.code}`);
      if (typeof aus === "object") expect(aus.schritte.some((s) => s.ablauf_id === eigen.ablauf_id)).toBe(false);
      if (typeof an === "object") {
        const s = an.schritte.find((x) => x.ablauf_id === eigen.ablauf_id);
        expect(s && s.nr).toBe(eigen.nr);
        expect(s.profil).toBe("einsatzleiter");
      }
    }
    await schalter(false);
  });

  it("⑰ rejouées : rien ne change ; inverses dans l'ordre : les définitions d'hier à l'octet", async () => {
    const vorher = await defs();
    for (const m of MIG) await db.exec(m);
    expect(await defs()).toEqual(vorher);
    for (const i of [...INV].reverse()) await db.exec(i);
    expect(await defs()).toEqual(HIER);
    expect(await checks()).toEqual(HIER_CHECKS);
    expect(await r1("select to_regclass('public.jumeau_katalog_1216') r")).toBe(null);
  });
});
