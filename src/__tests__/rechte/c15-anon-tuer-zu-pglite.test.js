// ============================================================================
//  K3-LOS-R3 · C15 — die anonyme Tür ist in den Migrationen zu, nicht nur im
//  Dashboard. Und eine Tabelle von morgen gibt `anon` auch nichts.
// ============================================================================
//  CE QUI L'A FAIT ÉCRIRE. docs/CONTROLE-AUTORISATION.md annonce depuis le
//  07.08 que la porte anonyme est fermée, et l'Inhaber avait dit « oui,
//  faisons ça » — mais à la main, dans le dashboard. Aucune migration ne le
//  porte. Mesuré sur r363 : `anon` n'a aucun droit de table et aucune fonction,
//  MAIS `pg_namespace.nspacl` de public contient encore `anon=U`. Un projet
//  reconstruit rouvrirait la porte sans que personne le voie.
//  Réponse de l'Inhaber C15 (a) : tout fermer en un lot, EN COMMENÇANT PAR
//  L'ACCÈS ANONYME. Ce banc tient ce premier point.
// ============================================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const NEU = "20261031123720_c15_anon_tuer_zu.sql";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const schemaAcl = async () =>
  (await q("select coalesce(nspacl::text, '') as acl from pg_namespace where nspname = 'public'"))[0].acl;
const hatSchemaUsage = async (rolle) => (await schemaAcl()).includes(`${rolle}=U`);
const tabellenRechte = async (rolle) =>
  (await q(`select count(*)::int n from information_schema.role_table_grants
              where grantee = $1 and table_schema = 'public'`, [rolle]))[0].n;
const funktionsRechte = async (rolle) =>
  (await q(`select count(*)::int n from information_schema.role_routine_grants
              where grantee = $1 and routine_schema = 'public'`, [rolle]))[0].n;

const vorher = {};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe().filter((x) => x < NEU)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);

  // LES DROITS PAR DÉFAUT DE SUPABASE, que `supabaseTischrechte` ne pose pas et
  // qu'aucune migration ne porte : en vrai, Supabase les règle pour `anon` et
  // `authenticated`, et c'est POUR ÇA qu'une table créée après coup leur donne
  // quelque chose. PGlite part avec `pg_default_acl` vide, donc sans cette
  // ligne le banc ne pourrait pas voir la part durable du verrou (mesuré : la
  // mutation « alter default privileges retiré » survivait). On simule donc la
  // condition de production, puis on vérifie que le verrou la referme.
  await db.exec("alter default privileges in schema public grant select, insert, update, delete on tables to anon;");

  vorher.anonUsage = await hatSchemaUsage("anon");
  vorher.anonTabellen = await tabellenRechte("anon");
  vorher.anonFunktionen = await funktionsRechte("anon");
  vorher.authUsage = await hatSchemaUsage("authenticated");
  vorher.authTabellen = await tabellenRechte("authenticated");
  vorher.serviceUsage = await hatSchemaUsage("service_role");

  // AVANT : une table créée maintenant donne déjà quelque chose à anon.
  await db.exec("create table public.c15_probe_vorher (id int primary key);");
  vorher.neueTabelleAnon = (await q(`select count(*)::int n from information_schema.role_table_grants
      where grantee = 'anon' and table_schema = 'public' and table_name = 'c15_probe_vorher'`))[0].n;

  await spielen(db, NEU);
});
afterAll(async () => { if (db) await db.close(); });

describe("C15 · die anonyme Tür", () => {
  it("① AVANT : l'usage du schéma public était encore ouvert à anon", () => {
    expect(vorher.anonUsage, "nspacl portait anon=U — le trou que ce lot ferme").toBe(true);
  });

  it("② APRÈS : anon n'a plus l'usage du schéma public", async () => {
    expect(await hatSchemaUsage("anon")).toBe(false);
  });

  it("③ APRÈS : anon n'a aucun droit de table et aucune fonction (et ne l'avait déjà pas)", async () => {
    // Offen gelegt: diese zwei Zahlen waren schon vorher 0. Der Riegel schreibt
    // es fest, damit eine künftige Migration es nicht aus Versehen aufgibt.
    expect(vorher.anonTabellen).toBe(0);
    expect(vorher.anonFunktionen).toBe(0);
    expect(await tabellenRechte("anon")).toBe(0);
    expect(await funktionsRechte("anon")).toBe(0);
  });

  it("④ AVANT une table neuve donnait des droits à anon, APRÈS plus rien", async () => {
    // Le trou durable, mesuré : avec les droits par défaut de Supabase, une
    // table créée après coup donnait 4 droits à anon.
    expect(vorher.neueTabelleAnon, "avant le verrou, une table neuve donnait quelque chose")
      .toBeGreaterThan(0);
    await db.exec("create table public.c15_probe_morgen (id int primary key);");
    const g = await q(`select count(*)::int n from information_schema.role_table_grants
                         where grantee = 'anon' and table_schema = 'public' and table_name = 'c15_probe_morgen'`);
    expect(g[0].n, "les droits par défaut ne doivent plus rien lui donner").toBe(0);
    expect(await tabellenRechte("anon"), "et le compte global reste à zéro").toBe(0);
  });

  it("⑤ APRÈS : authenticated et service_role sont intacts — l'app continue", async () => {
    expect(vorher.authUsage, "authenticated avait l'usage").toBe(true);
    expect(await hatSchemaUsage("authenticated"), "et le garde").toBe(true);
    expect(await hatSchemaUsage("service_role"), "service_role le garde aussi").toBe(vorher.serviceUsage);
    expect(await tabellenRechte("authenticated"), "ses droits de table ne bougent pas")
      .toBe(vorher.authTabellen);
  });

  it("⑥ rejouable : un second passage ne change rien", async () => {
    await spielen(db, NEU);
    expect(await hatSchemaUsage("anon")).toBe(false);
    expect(await hatSchemaUsage("authenticated")).toBe(true);
    expect(await tabellenRechte("authenticated")).toBe(vorher.authTabellen);
  });
});
