// ============================================================
//  TRAIN 41 · VW-05 part 3 — LE CHECK kaskaden_art_liste S'ÉLARGIT À
//  'mitarbeiter_entfernt' (20261113433312_vw05_kaskaden_art_mitarbeiter_entfernt.sql).
//
//  LE DÉFAUT MESURÉ ICI, PAS DÉDUIT : avant la migration, le serveur REFUSE
//  (23514) la ligne que le retrait d'un Mitarbeiter écrit dans le journal des
//  cascades. Le banc joue les deux états sur le MÊME schéma reconstruit :
//   ① AVANT : la contrainte n'admet que 'baustelle_geloescht' ; l'art du
//     retrait est refusé. C'est le trou que VW-05 part 3 a nommé.
//   ② APRÈS : 'mitarbeiter_entfernt' passe ; 'baustelle_geloescht' et NULL
//     passent toujours ; un art inconnu est toujours refusé (23514).
//   ③ Les lignes POSÉES AVANT la migration survivent et la contrainte est
//     VALIDÉE : le VALIDATE parcourt une table déjà remplie et passe, parce
//     que la nouvelle liste CONTIENT l'ancienne.
//   ④ La migration est REJOUABLE, et elle ne touche aucune donnée : pas de
//     delete, pas d'update, pas de drop table ni de drop column — le seul
//     drop porte sur la contrainte qu'elle remplace aussitôt.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261113433312_vw05_kaskaden_art_mitarbeiter_entfernt.sql";
const CONTRAINTE = "kaskaden_art_liste";
const ROOT = process.cwd();
const sqlDatei = () => fs.readFileSync(path.join(ROOT, "supabase/migrations", MIG), "utf8");

let db;
let avant = {};          // ce qui a été mesuré AVANT la migration
let nr = 0;
const id = () => `vw05-${++nr}`;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const fehler = (p) => p.then(() => null, (e) => ({ code: e.code, message: String(e.message || e) }));
const kaskade = (art) =>
  db.query(`insert into public.kaskaden (kaskade_id, art, source_key, offen) values ($1, $2, $3, false)`, [id(), art, id()]);
const contrainte = async () => (await q(
  `select pg_get_constraintdef(oid) as def, convalidated from pg_constraint
     where conname = $1 and conrelid = 'public.kaskaden'::regclass`, [CONTRAINTE]))[0];

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const alle = migrationsListe();
  const i = alle.indexOf(MIG);
  expect(i, `${MIG} dans supabase/migrations`).toBeGreaterThan(-1);
  for (const f of alle.slice(0, i)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));

  // ① l'état AVANT, mesuré sur ce même schéma
  avant.def = (await contrainte());
  avant.alterArt = await fehler(kaskade("baustelle_geloescht"));
  avant.neuerArt = await fehler(kaskade("mitarbeiter_entfernt"));
  avant.zeilen = (await q(`select count(*)::int n from public.kaskaden`))[0].n;

  // ③ deux lignes de l'ancienne liste restent dans la table pendant le VALIDATE
  await kaskade("baustelle_geloescht");
  await kaskade(null);

  await spielen(db, MIG);
  await spielen(db, MIG);          // ④ rejouable
}, 600000);
afterAll(async () => { if (db) await db.close(); });

describe("① AVANT la migration : le trou est réel", () => {
  it("la contrainte existe, validée, et n'admet que 'baustelle_geloescht'", () => {
    expect(avant.def, "kaskaden_art_liste posée par 20261105090000").toBeTruthy();
    expect(avant.def.convalidated, "validée par 20261105090200").toBe(true);
    expect(avant.def.def).toMatch(/baustelle_geloescht/);
    expect(avant.def.def, "l'art du retrait n'y est pas encore").not.toMatch(/mitarbeiter_entfernt/);
  });
  it("'baustelle_geloescht' passe déjà, 'mitarbeiter_entfernt' est REFUSÉ (23514)", () => {
    expect(avant.alterArt, "l'art de la cascade de Baustelle").toBe(null);
    expect(avant.neuerArt && avant.neuerArt.code, "l'art du retrait d'un Mitarbeiter").toBe("23514");
    expect(avant.neuerArt.message).toMatch(new RegExp(CONTRAINTE));
  });
});

describe("② APRÈS la migration : la liste est élargie, et seulement élargie", () => {
  it("la définition nomme les DEUX arts et garde « art is null »", async () => {
    const c = await contrainte();
    expect(c.def).toMatch(/baustelle_geloescht/);
    expect(c.def).toMatch(/mitarbeiter_entfernt/);
    expect(c.def).toMatch(/art IS NULL/i);
  });
  it("'mitarbeiter_entfernt' est accepté", async () => {
    expect(await fehler(kaskade("mitarbeiter_entfernt"))).toBe(null);
  });
  it("'baustelle_geloescht' et NULL sont toujours acceptés", async () => {
    expect(await fehler(kaskade("baustelle_geloescht"))).toBe(null);
    expect(await fehler(kaskade(null))).toBe(null);
  });
  it("un art inconnu est toujours refusé (23514)", async () => {
    const e = await fehler(kaskade("vw05-art-inconnu"));
    expect(e && e.code).toBe("23514");
    expect(e.message).toMatch(new RegExp(CONTRAINTE));
  });
  it("une seule contrainte de ce nom sur la table : la règle est REMPLACÉE, pas doublée", async () => {
    const r = await q(`select conname from pg_constraint where conrelid = 'public.kaskaden'::regclass and contype = 'c'`);
    expect(r.filter((x) => x.conname === CONTRAINTE)).toHaveLength(1);
  });
});

describe("③ les lignes d'avant survivent, et la contrainte est VALIDÉE", () => {
  it("convalidated = true : le VALIDATE a parcouru une table déjà remplie", async () => {
    expect((await contrainte()).convalidated).toBe(true);
  });
  it("aucune ligne n'a disparu : le compte d'avant est toujours là", async () => {
    const n = (await q(`select count(*)::int n from public.kaskaden where art = 'baustelle_geloescht'`))[0].n;
    expect(n, "les 'baustelle_geloescht' d'avant ET ceux d'après").toBeGreaterThanOrEqual(2);
  });
});

describe("④ la migration elle-même", () => {
  it("ne porte ni delete, ni update, ni drop de table ou de colonne", () => {
    const corps = sqlDatei().split("\n").filter((l) => !/^\s*--/.test(l)).join("\n");
    expect(corps).not.toMatch(/\bdelete\b/i);
    expect(corps).not.toMatch(/\bupdate\b/i);
    expect(corps).not.toMatch(/\btruncate\b/i);
    expect(corps).not.toMatch(/drop\s+(table|column|schema|index|function|policy|trigger)/i);
    expect(corps, "le seul drop porte sur la contrainte, et elle est reposée aussitôt")
      .toMatch(/drop constraint if exists kaskaden_art_liste/i);
  });
  it("garde la forme NOT VALID puis VALIDATE, dans UNE transaction", () => {
    const corps = sqlDatei().split("\n").filter((l) => !/^\s*--/.test(l)).join("\n");
    const iBegin = corps.search(/\bbegin\b/i);
    const iDrop = corps.search(/drop constraint/i);
    const iAdd = corps.search(/add constraint/i);
    const iNotValid = corps.search(/not valid/i);
    const iValidate = corps.search(/validate constraint/i);
    const iCommit = corps.search(/\bcommit\b/i);
    for (const [nom, v] of Object.entries({ iBegin, iDrop, iAdd, iNotValid, iValidate, iCommit })) expect(v, nom).toBeGreaterThan(-1);
    expect(iBegin).toBeLessThan(iDrop);
    expect(iDrop).toBeLessThan(iAdd);
    expect(iAdd).toBeLessThan(iValidate);
    expect(iNotValid).toBeGreaterThan(iAdd);
    expect(iNotValid).toBeLessThan(iValidate);
    expect(iValidate).toBeLessThan(iCommit);
    // UNE seule transaction : un seul begin, un seul commit, rien après.
    expect(corps.match(/\bbegin\b/gi) || [], "un seul begin").toHaveLength(1);
    expect(corps.match(/\bcommit\b/gi) || [], "un seul commit").toHaveLength(1);
    expect(corps.match(/\brollback\b/gi) || [], "aucun rollback").toHaveLength(0);
    // la table n'est donc JAMAIS sans CHECK pour une autre session : le drop et
    // l'add sont dans la même transaction, qui ne publie que son état final.
    expect(corps.slice(iDrop, iAdd), "rien entre le drop et l'add").not.toMatch(/\bcommit\b/i);
  });
  it("son numéro suit la dernière du 41 et précède la première du 42", () => {
    const alle = migrationsListe();
    expect(alle.indexOf(MIG)).toBeGreaterThan(alle.indexOf("20261113433310_b5_urlaubkuerzung_entscheidung.sql"));
    expect(alle.filter((f) => f.startsWith("20261113433312"))).toHaveLength(1);
  });
  it("le commentaire de la contrainte dit la nouvelle règle", async () => {
    const r = await q(`select obj_description(oid, 'pg_constraint') as t from pg_constraint
                         where conname = $1 and conrelid = 'public.kaskaden'::regclass`, [CONTRAINTE]);
    expect(r[0].t).toMatch(/15\.11\.2026/);
    expect(r[0].t).toMatch(/KASKADE_ART_AUSTRITT/);
    expect(r[0].t).toMatch(/repository\.js:4013/);
    expect(r[0].t, "le COMMENT ne dit plus « seul appelant »").not.toMatch(/seul appelant d/);
  });
});
