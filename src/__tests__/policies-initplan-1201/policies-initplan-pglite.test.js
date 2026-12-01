// ============================================================
//  M9 · POLICIES INITPLAN (01.12.2026, décision M3, train64) — les trois
//  policies posées après 20261111425100 qui appelaient une fonction STABLE
//  sans argument de ligne À NU : client_fehler_zaehler_buero_lesen, kbs_select,
//  kba_select. Migration 20261201003800 : même prédicat, appels en sous-select.
//   TÉMOIN ROUGE AVANT : les trois policies sont nues ; une lecture de
//                        kraftstoff_beleg_stellvertretend = un appel
//                        d'authorize() PAR ligne.
//   VERT APRÈS         : aucune nue ; au plus 2 appels par fonction et par lecture.
//   PARITÉ             : chaque compte voit EXACTEMENT les mêmes lignes avant et
//                        après (empreinte des ctid), sur les trois tables ; le
//                        jeu discrimine (des comptes voient une partie, d'autres
//                        tout, d'autres rien).
//   RETOUR             : l'inverse rend le texte d'avant à l'identique ; il refuse
//                        (55000) si une policy a changé depuis — même en gardant la
//                        forme sous-select (comparaison au texte exact, réserve M3).
//  Monde fictif : comptes « s-index », aucune donnée réelle.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { als, masse, sichtbar, appelsPendant, KONTEN } from "../m2-s-index/_welt.js";

const MIG = "20261201003800_policies_initplan_1201.sql";
const INVERSE = path.join(process.cwd(), "supabase/rollback/20261201003800_policies_initplan_1201_inverse.sql");
const POL = [
  ["client_fehler_zaehler", "client_fehler_zaehler_buero_lesen"],
  ["kraftstoff_beleg_ablehnung", "kba_select"],
  ["kraftstoff_beleg_stellvertretend", "kbs_select"],
];
const TABLES = POL.map(([t]) => t);
// un appel nu : la fonction sans sous-select devant elle (forme de s-index-03, plus les deux fonctions d'ids)
const NU = /(?<!SELECT )(?<![a-z_.])((?:public\.authorize|public\.kraftstoff_beleg_(?:stv|abl)_eigene_ids)\((?:'[^']*'(?:::text)?)?\))/;
const N = 3000;
let db; const avant = {}, apres = {};

// lues sous search_path '' (noms qualifiés « public.f() », comme s-index-03)
const policies = async () => { await db.exec("begin; set local search_path = ''"); try { return await policiesRoh(); } finally { await db.exec("rollback"); } };
const policiesRoh = async () => (await db.query(
  "select tablename, policyname, cmd, roles::text roles, qual, with_check from pg_policies where schemaname = 'public' and (tablename, policyname) in (('client_fehler_zaehler','client_fehler_zaehler_buero_lesen'),('kraftstoff_beleg_ablehnung','kba_select'),('kraftstoff_beleg_stellvertretend','kbs_select')) order by 1, 2")).rows;
const nues = (l) => l.filter((p) => NU.test(`${p.qual || ""} ## ${p.with_check || ""}`)).map((p) => `${p.tablename}.${p.policyname}`);
const empreintes = async () => {
  const o = {};
  for (const t of TABLES) for (const [n, k] of Object.entries(KONTEN)) o[`${t}/${n}`] = await sichtbar(db, k, t);
  return o;
};
const lecture = (k) => als(db, k, () => db.query("select id from public.kraftstoff_beleg_stellvertretend"));
const mesurer = async (o) => {
  o.pol = await policies();
  o.vus = await empreintes();
  o.authorize = await appelsPendant(db, "authorize", () => lecture(KONTEN.ma));
  o.eigene = await appelsPendant(db, "kraftstoff_beleg_stv_eigene_ids", () => lecture(KONTEN.ma));
};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (f !== MIG) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await db.query("insert into public.mitarbeiter (name, source_key) values ($1, $2)", [KONTEN.ma.name, KONTEN.ma.maId]);
  for (const k of Object.values(KONTEN)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.id, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name) values ($1, $2, $3, $4, $5, $6)",
      [k.id, k.email, k.role, k.drole === "mitarbeiter" ? null : k.drole, k.maId || null, k.name || null]);
  }
  // le Mitarbeiter a une partie des lignes (sous ses trois formes d'id), les autres sont à d'autres
  const wem = `(array['${KONTEN.ma.maId}','ma:${KONTEN.ma.maId}','fikt-autre','ma:fikt-autre','fikt-x'])[1 + (i % 5)]`;
  await masse(db, `
    insert into public.kraftstoff_beleg_stellvertretend (aktion, akteur, mitarbeiter_id, transaktion_id, eingang, begruendung)
      select 'entfernen', md5('akt.' || (i % 7))::uuid, ${wem}, 'tx-' || i, 'papier', 'Begründung fiktiv Nummer ' || i from generate_series(1, ${N}) i;
    insert into public.kraftstoff_beleg_ablehnung (akteur, mitarbeiter_id, transaktion_id, beleg_id, grund, kommentar)
      select md5('akt.' || (i % 7))::uuid, ${wem}, 'tx-' || i, 'bl-' || i, 'doppelt', 'Kommentar fiktiv Nummer ' || i from generate_series(1, ${N}) i;
    insert into public.client_fehler_zaehler (tag, ziel, sqlstate, n)
      select date '2026-11-01' + (i % 30), 'ziel_' || i, '42501', i from generate_series(1, 400) i;`, TABLES);
  await mesurer(avant);
  await spielen(db, MIG);
  await mesurer(apres);
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("POLICIES INITPLAN · 003800 : la fonction stable jugée une fois par requête, mêmes lignes", () => {
  it("TÉMOIN ROUGE AVANT : les trois policies appellent la fonction à nu", () => {
    expect(nues(avant.pol)).toEqual(POL.map(([t, p]) => `${t}.${p}`));
  });
  it("TÉMOIN ROUGE AVANT : une lecture de kraftstoff_beleg_stellvertretend par le Mitarbeiter = un appel par ligne", () => {
    expect(avant.authorize).toBeGreaterThanOrEqual(N);
    expect(avant.eigene).toBeGreaterThanOrEqual(N);
  });
  it("APRÈS : plus aucune policy nue ; rôles, commande et nom inchangés ; la migration se rejoue à l'identique", async () => {
    expect(nues(apres.pol)).toEqual([]);
    expect(apres.pol.map((p) => [p.tablename, p.policyname, p.cmd, p.roles, p.with_check]))
      .toEqual(avant.pol.map((p) => [p.tablename, p.policyname, p.cmd, p.roles, p.with_check]));
    await spielen(db, MIG);
    expect(await policies()).toEqual(apres.pol);
  });
  it("APRÈS : la même lecture = au plus 2 appels de chaque fonction, quel que soit le nombre de lignes", () => {
    expect(apres.authorize).toBeLessThanOrEqual(2 * 2);   // deux authorize(…) distincts dans kbs_select, un InitPlan chacun
    expect(apres.eigene).toBeLessThanOrEqual(2);
  });
  it("PARITÉ : sous-selects retirés, le prédicat est mot pour mot celui d'avant", () => {
    const sans = (t) => t.replace(/\( SELECT ([^()]+\((?:'[^']*'(?:::text)?)?\)) AS \w+\)/g, "$1");
    apres.pol.forEach((p, i) => expect(sans(p.qual), p.policyname).toBe(avant.pol[i].qual));
  });
  it("PARITÉ : chaque compte voit EXACTEMENT les mêmes lignes avant et après, sur les trois tables", () => {
    expect(apres.vus).toEqual(avant.vus);
  });
  it("PARITÉ n'est pas vide de sens : le jeu discrimine (une partie, tout, rien)", () => {
    const n = (t, k) => Number(avant.vus[`${t}/${k}`].split(":")[0]);
    expect(n("kraftstoff_beleg_stellvertretend", "ma")).toBe((N / 5) * 2);   // ses deux formes d'id sur cinq
    expect(n("kraftstoff_beleg_ablehnung", "ma")).toBe((N / 5) * 2);
    expect(n("client_fehler_zaehler", "ma")).toBe(0);
    const tout = Object.keys(KONTEN).filter((k) => n("client_fehler_zaehler", k) === 400 && n("kraftstoff_beleg_stellvertretend", k) === N);
    expect(tout.length, "un compte du bureau voit tout").toBeGreaterThanOrEqual(1);
  });
  it("RETOUR (réserve M3) : une policy CHANGÉE depuis en gardant la forme sous-select — l'inverse refuse (55000), rien n'est ré-élargi, aucune sonde ne reste", async () => {
    // restreinte après 003800 : plus que le Kraftstoff-Manager, toujours « (select …) »
    await db.exec("alter policy kbs_select on public.kraftstoff_beleg_stellvertretend using ((select public.authorize('kraftstoff.bearbeiten')))");
    const restreinte = await policies();
    expect(restreinte.find((p) => p.policyname === "kbs_select").qual).toMatch(/SELECT public\.authorize/);
    const err = await db.exec(fs.readFileSync(INVERSE, "utf8")).then(() => null, (e) => e);
    expect(err && err.code).toBe("55000");
    expect(String(err.message)).toMatch(/kbs_select/);
    expect(String(err.message)).not.toMatch(/kba_select|client_fehler/);
    expect(await policies()).toEqual(restreinte);
    const sonde = (await db.query("select count(*)::int n from pg_policies where policyname = 'm9_inverse_003800_sonde'")).rows[0].n;
    expect(sonde).toBe(0);
    await spielen(db, MIG);   // remise en état 003800
    expect(await policies()).toEqual(apres.pol);
  });
  it("RETOUR : l'inverse rend le texte d'avant ; rejoué une seconde fois, il refuse (55000) sans rien écraser", async () => {
    await db.exec(fs.readFileSync(INVERSE, "utf8"));
    expect(await policies()).toEqual(avant.pol);
    await expect(db.exec(fs.readFileSync(INVERSE, "utf8"))).rejects.toMatchObject({ code: "55000" });
    expect(await policies()).toEqual(avant.pol);
    await spielen(db, MIG);
    expect(await policies()).toEqual(apres.pol);
  });
});
