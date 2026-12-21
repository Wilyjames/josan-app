// ============================================================
//  HOTFIX-FLOTTE 11.11 (A.l-revue-c) — PREUVE PGlite : l'Einsatzleitung coche « mit Auto ».
//  Base : toutes les migrations du dépôt SAUF 20261111400500, droits de PRODUCTION
//  (supabase/baseline/rollenrechte-produktion.json), puis 400500 jouée comme en prod.
//  ① côté client, AVEC la table lue (rechtOderStandard, comme App.jsx:7566) : AVANT caché pour l'Einsatzleitung
//     (la prod le donne déjà à administrator, GF, kraftstoff, teamleiter), APRÈS visible ; aucun autre rôle ne gagne.
//  ② côté serveur, la colonne : `plan_spalten_rechte` (seed_config) laisse DÉJÀ ces trois rôles écrire `mit_auto`
//     (spalte_erlaubt vrai avant ET après) ; un rôle hors plan (lohn) reste refusé. La migration ne change donc
//     que ce que l'écran lit — c'est ce qui cachait la case.
//  ③ rejouable ; le catalogue suit le code.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { setRechteZeilen, rechtOderStandard, ROLLE_ZU_DROLE } from "../../lib/rechteSpeicher.js";
import { rechteKatalog } from "../../lib/rechteKatalog.js";

const MIG = "20261111400500_a_plan_mit_auto_planer.sql";
const S1_EIN = "20261103180290_s1_schalter_ein.sql";
const R = "sonder.plan_mit_auto";
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function tabelleLesen() {
  const zeilen = await q("select rolle::text as rolle, permission from public.role_permissions");
  setRechteZeilen(zeilen);
}
const sieht = (drole) => rechtOderStandard(R, drole, ["kraftstoff"]);
const spalte = async (rolle) => (await q("select public.spalte_erlaubt($1, 'mit_auto') as ok", [rolle]))[0].ok;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (f !== S1_EIN && f !== MIG) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  const prod = JSON.parse(fs.readFileSync(path.join(process.cwd(), "supabase/baseline/rollenrechte-produktion.json"), "utf8"));
  await db.exec("set session_replication_role = replica");
  await db.exec("delete from public.role_permissions");
  await q("insert into public.role_permissions (rolle, permission) select (r ->> 0)::public.rolle, r ->> 1 from jsonb_array_elements($1::jsonb) r on conflict do nothing", [JSON.stringify(prod.zeilen)]);
  await db.exec("set session_replication_role = origin");
}, 900000);
afterAll(async () => { if (db) await db.close(); setRechteZeilen([]); });

describe("HOTFIX-FLOTTE · plan_mit_auto — preuve PGlite", () => {
  // Les droits de PRODUCTION (03.11, éditeur des droits ; au 22.11 400500 est posée, voir AVANT) portent déjà plan_mit_auto pour administrator, geschaeftsfuehrung,
  // kraftstoff et teamleiter : il ne manque que l'Einsatzleitung — le planificateur. 400500 n'ajoute qu'elle en prod.
  const VORHER = ["administrator", "geschaeftsfuehrung", "kraftstoff", "teamleiter"];
  it("AVANT 400500 : la case est cachée à l'Einsatzleitung (table de prod lue) ; le serveur accepte déjà la colonne", async () => {
    // n°1001 (22.11) : la baseline est l'export prod du 22.11 (+71/−4 vs 03.11) — 400500 y est déjà posée, la ligne
    // [einsatzleiter, sonder.plan_mit_auto] fait partie des +71. L'état d'AVANT 400500 = cette baseline moins cette seule ligne.
    expect((await q("select rolle::text r from public.role_permissions where permission = $1 order by 1", [R])).map((x) => x.r)).toEqual([...VORHER, "einsatzleiter"].sort());
    await db.exec("set session_replication_role = replica");
    await q("delete from public.role_permissions where rolle = 'einsatzleiter' and permission = $1", [R]);
    await db.exec("set session_replication_role = origin");
    expect((await q("select rolle::text r from public.role_permissions where permission = $1 order by 1", [R])).map((x) => x.r)).toEqual(VORHER);
    await tabelleLesen();
    expect(sieht("einsatzleiter")).toBe(false);
    for (const d of ["master", "chefin", "kraftstoff", "teamleiter"]) expect(sieht(d), d).toBe(true);
    for (const r of ["einsatzleiter", "administrator", "geschaeftsfuehrung", "kraftstoff"]) expect(await spalte(r), r).toBe(true);
    expect(await spalte("lohn")).toBe(false);
  }, 120000);

  it("APRÈS 400500 : l'Einsatzleitung coche Auto ; personne d'autre ne gagne", async () => {
    await spielen(db, MIG);
    await spielen(db, MIG);   // rejouable
    const rollen = (await q("select rolle::text r from public.role_permissions where permission = $1 order by 1", [R])).map((x) => x.r);
    expect(rollen).toEqual([...VORHER, "einsatzleiter"].sort());
    await tabelleLesen();
    const mit = ["einsatzleiter", "master", "chefin", "kraftstoff", "teamleiter"];
    for (const d of mit) expect(sieht(d), d).toBe(true);
    for (const d of Object.values(ROLLE_ZU_DROLE).filter((d) => !mit.includes(d))) expect(sieht(d), d).toBe(false);
    expect(await spalte("einsatzleiter")).toBe(true);
    expect(await spalte("lohn")).toBe(false);
  }, 120000);

  it("le catalogue serveur suit le code", async () => {
    const s = (await q("select standard from public.rechte_katalog where recht = $1", [R]))[0].standard;
    expect([...s].sort()).toEqual([...rechteKatalog().find((e) => e.recht === R).standard].sort());
  });
});
