// ============================================================
//  VAGUE 3 · F3 (C22-TAUSCH, 30.11.2026) — LA VOIE team_tausch_* ARCHIVÉE, SANS DELETE, SOUS UN VRAI POSTGRES.
//  ① avant : authenticated exécute les six RPC client (l'état de prod mesuré) ;
//  ② la migration : les Tausch OUVERTS → « archiviert » + une ligne de Verlauf chacun ; les états tranchés restent ;
//     aucune ligne en moins (pas de DELETE) ; authenticated n'exécute plus rien (42501), service_role si ;
//  ③ rejouer = rien de neuf ; ④ l'inverse rend les états ouverts et les droits ; ⑤ re-aller.
//  Le texte de la migration : aucun DELETE, aucun create or replace. DONNÉES INVENTÉES.
//  Rouge sur la base (264be35ca3) : la migration n'existe pas.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, code, eins, KONTEN } from "../team-t2k/_welt.js";
import { migrationsListe, spielen, ohneSupabaseExtension } from "../bugs947/l15/_pglite-dekor.js";

const MIG = "20261130230300_team_tausch_archiviert.sql";
const INVERSE = path.join(process.cwd(), "supabase", "rollback", "20261130230300_team_tausch_archiviert_inverse.sql");
const RPC = ["team_tausch_vorschlagen(text,text,integer,integer,integer,text,text)", "team_tausch_antworten(text,boolean,text)",
  "team_tausch_zurueckziehen(text)", "team_tausch_entscheiden(text,boolean,text)", "team_tausch_lesen()",
  "team_tausch_lesen_seite(timestamp with time zone,text,integer)"];
const ZEILEN = [["t-1", "vorgeschlagen"], ["t-2", "angenommen"], ["t-3", "abgelehnt"], ["t-4", "genehmigt"], ["t-5", "hinfaellig"]];

let db;
let pruefVorher;   // les deux CHECK de statut d'avant la migration (l'état de prod)
const pruefungen = async () => Object.fromEntries((await db.query(`select conname, pg_get_constraintdef(oid) d from pg_constraint
  where conname in ('team_tausch_status_check', 'team_tausch_verlauf_aktion_check') order by conname`)).rows.map((r) => [r.conname, r.d]));
const darf = async (rolle, fn) => (await eins(db, "select has_function_privilege($1, $2, 'execute') as r", [rolle, "public." + fn])).r;
const stand = async () => Object.fromEntries((await db.query("select id, status from public.team_tausch order by id")).rows.map((r) => [r.id, r.status]));
const verlauf = async () => (await db.query("select tausch_id, aktion, profil from public.team_tausch_verlauf order by id")).rows;

beforeAll(async () => {
  expect(migrationsListe(), "la migration C22 existe").toContain(MIG);
  db = await weltAufbauen({ ohne: [MIG] });
  for (const [id, status] of ZEILEN) {
    await db.query(`insert into public.team_tausch (id, von, von_ma, an, an_ma, woche, bi, d, pi, status)
      values ($1, $2, 'anna-a', $3, 'ben-b', 'KW' || substr($1, 3), 0, 0, 0, $4)`, [id, KONTEN.anna.sub, KONTEN.ben.sub, status]);
    await db.query("insert into public.team_tausch_verlauf (tausch_id, profil, aktion) values ($1, $2, 'vorgeschlagen')", [id, KONTEN.anna.sub]);
  }
  await db.query("insert into public.team_tausch_verlauf (tausch_id, profil, aktion) values ('t-2', $1, 'angenommen')", [KONTEN.ben.sub]);
  pruefVorher = await pruefungen();
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("C22 · la voie team_tausch_* archivée", () => {
  it("① avant : authenticated exécute les six RPC client (comme en prod)", async () => {
    for (const f of RPC) expect(await darf("authenticated", f), f).toBe(true);
    expect(await als(db, "anna", () => code(db.query("select public.team_tausch_lesen()")))).toBe("ok");
  });

  it("② la migration : ouverts → archiviert (+ Verlauf), tranchés gardés, aucune ligne en moins, plus d'EXECUTE client", async () => {
    const vorher = (await eins(db, "select count(*)::int n from public.team_tausch")).n;
    const vVorher = (await verlauf()).length;
    await spielen(db, MIG);
    expect(await stand()).toEqual({ "t-1": "archiviert", "t-2": "archiviert", "t-3": "abgelehnt", "t-4": "genehmigt", "t-5": "hinfaellig" });
    expect((await eins(db, "select count(*)::int n from public.team_tausch")).n).toBe(vorher);
    const v = await verlauf();
    expect(v.length).toBe(vVorher + 2);
    expect(v.slice(-2)).toEqual([{ tausch_id: "t-1", aktion: "archiviert", profil: null }, { tausch_id: "t-2", aktion: "archiviert", profil: null }]);
    for (const f of RPC) {
      expect(await darf("authenticated", f), f).toBe(false);
      expect(await darf("anon", f), f).toBe(false);
      expect(await darf("service_role", f), f).toBe(true);
    }
    expect(await als(db, "anna", () => code(db.query("select public.team_tausch_lesen()")))).toBe("42501");
    expect(await als(db, "tom", () => code(db.query("select public.team_tausch_entscheiden('t-2', true, null)")))).toBe("42501");
    // le statut neuf est admis ; un statut inconnu reste refusé
    expect(await code(db.query("update public.team_tausch set status = 'quatsch' where id = 't-3'"))).toBe("23514");
  });

  it("③ rejouer : rien de neuf", async () => {
    const v = (await verlauf()).length;
    await spielen(db, MIG);
    expect((await verlauf()).length).toBe(v);
    expect((await stand())["t-1"]).toBe("archiviert");
  });

  it("④ l'inverse rend les états ouverts et les droits ; ⑤ re-aller", async () => {
    await db.exec(ohneSupabaseExtension(fs.readFileSync(INVERSE, "utf8")));
    expect(await stand()).toEqual({ "t-1": "vorgeschlagen", "t-2": "angenommen", "t-3": "abgelehnt", "t-4": "genehmigt", "t-5": "hinfaellig" });
    for (const f of RPC) expect(await darf("authenticated", f), f).toBe(true);
    expect(await code(db.query("update public.team_tausch set status = 'archiviert' where id = 't-3'"))).toBe("23514");
    await spielen(db, MIG);
    expect((await stand())["t-2"]).toBe("archiviert");
    for (const f of RPC) expect(await darf("authenticated", f), f).toBe(false);
  });

  it("⑥ sans ligne « archiviert » au Verlauf (la prod : 0 ligne) : l'inverse rend les deux CHECK d'origine, exactement", async () => {
    // Données inventées, dans une transaction rendue : on retire ici les lignes du banc pour reproduire la prod (0 ligne).
    await db.exec("begin");
    try {
      await db.query("delete from public.team_tausch_verlauf where aktion = 'archiviert'");
      await db.exec(ohneSupabaseExtension(fs.readFileSync(INVERSE, "utf8")));
      expect(await pruefungen()).toEqual(pruefVorher);
      for (const f of RPC) expect(await darf("authenticated", f), f).toBe(true);
    } finally { await db.exec("rollback"); }
    // avec des lignes « archiviert » : la liste du Verlauf les garde (aucune ligne refusée, aucun DELETE)
    await db.exec(ohneSupabaseExtension(fs.readFileSync(INVERSE, "utf8")));
    expect((await pruefungen()).team_tausch_verlauf_aktion_check).toMatch(/archiviert/);
    expect((await pruefungen()).team_tausch_status_check).toBe(pruefVorher.team_tausch_status_check);
    await spielen(db, MIG);
  });

  it("le texte : aucun DELETE, aucune fonction redéfinie, aucune classe de table changée", () => {
    const sql = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8").replace(/--[^\n]*/g, "");
    expect(sql).not.toMatch(/\bdelete\b|\btruncate\b|\bdrop\s+(table|function)\b/i);
    expect(sql).not.toMatch(/create\s+or\s+replace\s+function/i);
    expect(sql).not.toMatch(/tabellen_klassen/i);
  });
});
