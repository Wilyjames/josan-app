// ============================================================
//  Z1 · F5b (13.12.2026) — TABLEAU C l. 104 : LES UNTERWEISUNGEN DU TEAM-CHAT MESURÉES POUR LE BUREAU (20261213730800).
//  Le banc joue TOUTES les migrations dans PGlite (en procès : aucune base n'est touchée), quinze profils Dispo et
//  deux Mitarbeiter (décor W4 / R3.2 : anna → anna-a, bert → bert-b par profiles.mitarbeiter_id), puis mesure
//  public.team_unterweisung_offen_buero() :
//  ① le fichier : une fonction, SECURITY DEFINER, search_path vide, aucune table ni DELETE ; l'inverse n'efface rien ;
//  ② la garde : qui tient schreiben.plan lit ; les autres profils et le Mitarbeiter → 42501 ; anon n'exécute pas ;
//  ③ les comptes : confirmé, retiré, groupe non-Unterweisung, message sans Lesebestätigung, son propre message,
//     membre sorti → non comptés ; membre sans Mitarbeiter-ID → absent ;
//  ④ rien d'autre ne sort : exactement { mitarbeiter_id, offen } (ni texte, ni nom de groupe, ni qui a confirmé) ;
//  ⑤ l'inverse : fonction retirée, données intactes ; rejouable.
//  DONNÉES INVENTÉES.
// ============================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { U } from "../../../__tests__/w4/_ma-schreiben.js";
import { r32Base, PROFILE } from "../../../__tests__/w4/_r32.js";

const MIGRATION = "20261213730800_team_unterweisung_offen_buero.sql";
const lies = (f) => fs.readFileSync(path.join(process.cwd(), f), "utf8");
const MIG = lies(`supabase/migrations/${MIGRATION}`);
const INV = lies(`supabase/rollback/${MIGRATION.replace(".sql", "_inverse.sql")}`);
const GEHEIM_TEXT = "Unterweisung Leiterarbeiten Abschnitt Sieben";
const GEHEIM_NAME = "Gruppe Kranhaken Nordfeld";
const ohneKommentar = (s) => s.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function als(wer, fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U[wer], role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const lesen = (wer) => als(wer, async () => {
  try { return { ok: true, rows: await q("select * from public.team_unterweisung_offen_buero()") }; }
  catch (e) { return { ok: false, code: e.code, message: String(e.message || e) }; }
});
let PLANER = [];

beforeAll(async () => {
  db = await r32Base();
  const G1 = "00000000-0000-4000-8000-00000000e001", G2 = "00000000-0000-4000-8000-00000000e002", G3 = "00000000-0000-4000-8000-00000000e003";
  await q("insert into public.team_gruppen (id, name, typ, erstellt_von) values ($1, $4, 'unterweisung', $5), ($2, 'Allgemein Test', 'allgemein', $5), ($3, 'Zweite Unterweisung', 'unterweisung', $5)",
    [G1, G2, G3, GEHEIM_NAME, U.einsatzleiter]);
  await q(`insert into public.team_gruppen_mitglieder (gruppe, profil, verwalter) values
    ($1, $4, true), ($1, $5, false), ($1, $6, false),
    ($2, $4, true), ($2, $5, false), ($2, $6, false),
    ($3, $4, true), ($3, $5, false), ($3, $6, false)`, [G1, G2, G3, U.einsatzleiter, U.anna, U.bert]);
  await q("update public.team_gruppen_mitglieder set ausgetreten_am = now() where gruppe = $1 and profil = $2", [G3, U.bert]);   // bert est sorti de G3
  const n = (id, g, von, best, zurueck = false) => q(
    "insert into public.team_gruppen_nachrichten (id, gruppe, von, text, bestaetigung, zurueckgezogen) values ($1, $2, $3, $4, $5, $6)",
    [id, g, von, `${GEHEIM_TEXT} ${id}`, best, zurueck ? new Date().toISOString() : null]);
  await n("uw_n1_000", G1, U.einsatzleiter, true);          // anna a confirmé, bert non
  await n("uw_n2_000", G1, U.einsatzleiter, true);          // personne n'a confirmé
  await n("uw_n3_000", G1, U.einsatzleiter, true, true);    // retiré : jamais compté
  await n("uw_n4_000", G1, U.einsatzleiter, false);         // sans Lesebestätigung
  await n("uw_n5_000", G2, U.einsatzleiter, true);          // groupe allgemein : jamais compté
  await n("uw_n6_000", G3, U.anna, true);                   // son propre message (anna) ; bert sorti ; Dispo sans fiche
  await q("insert into public.team_gruppen_bestaetigungen (nachricht, profil) values ('uw_n1_000', $1)", [U.anna]);
  for (const wer of PROFILE) if (await als(wer, async () => (await q("select public.hat_recht('schreiben.plan') r"))[0].r)) PLANER.push(wer);
}, 900000);
afterAll(async () => { if (db) await db.close(); });

describe("Z1 · Unterweisungen du Team-Chat mesurées pour le bureau (20261213730800)", () => {
  it("① le fichier : une fonction SECURITY DEFINER, search_path vide, garde hat_recht('schreiben.plan') ; aucune table, aucun DELETE ; l'inverse ne retire que la fonction", async () => {
    const code = ohneKommentar(MIG);
    expect(code).not.toMatch(/\bdelete\s+from\b|\btruncate\b|\b(create|alter|drop)\s+table\b|\binsert\s+into\b|\bupdate\s+public\./i);
    expect(code).not.toMatch(/role_permissions|rechte_katalog|lohn/i);
    expect(code).toMatch(/security definer/);
    expect(code).toMatch(/set search_path = ''/);
    expect(code).toMatch(/public\.hat_recht\('schreiben\.plan'\)/);
    expect(code).toMatch(/errcode = '42501'/);
    expect(code).toMatch(/revoke execute on function public\.team_unterweisung_offen_buero\(\) from public, anon;/);
    const inv = ohneKommentar(INV).trim();
    expect(inv).toBe("drop function if exists public.team_unterweisung_offen_buero();");
    const [f] = await q("select p.prosecdef d, p.proconfig c from pg_proc p where p.oid = 'public.team_unterweisung_offen_buero()'::regprocedure");
    expect(f.d).toBe(true);
    expect(String(f.c)).toMatch(/search_path=("")?$/);
    expect((await q("select has_function_privilege('anon', 'public.team_unterweisung_offen_buero()', 'execute') a"))[0].a).toBe(false);
    expect((await q("select has_function_privilege('authenticated', 'public.team_unterweisung_offen_buero()', 'execute') a"))[0].a).toBe(true);
  }, 120000);

  it("② la garde : qui tient schreiben.plan lit ; les autres profils et le Mitarbeiter → 42501", async () => {
    expect(PLANER).toContain("einsatzleiter");
    expect(PLANER.length).toBeLessThan(PROFILE.length);
    for (const wer of PLANER) expect(await lesen(wer), wer).toMatchObject({ ok: true });
    for (const wer of PROFILE.filter((p) => !PLANER.includes(p)).concat(["anna", "bert"])) {
      const r = await lesen(wer);
      expect(r.ok, `${wer} hätte abgelehnt werden müssen`).toBe(false);
      expect(r.code, `${wer} : ${r.message}`).toBe("42501");
    }
    // sans session (claims vides) : refusé aussi
    await expect(db.query("select * from public.team_unterweisung_offen_buero()")).rejects.toMatchObject({ code: "42501" });
  }, 300000);

  it("③ les comptes : confirmé, retiré, non-Unterweisung, sans Lesebestätigung, son propre message, membre sorti → non comptés ; Dispo sans fiche absent", async () => {
    const r = await lesen("einsatzleiter");
    expect(r.rows).toEqual([{ mitarbeiter_id: "anna-a", offen: 1 }, { mitarbeiter_id: "bert-b", offen: 2 }]);
    // la confirmation de bert retire son compte (la même règle que team_gruppen_meine)
    await q("insert into public.team_gruppen_bestaetigungen (nachricht, profil) values ('uw_n2_000', $1)", [U.bert]);
    expect((await lesen("einsatzleiter")).rows).toEqual([{ mitarbeiter_id: "anna-a", offen: 1 }, { mitarbeiter_id: "bert-b", offen: 1 }]);
    // la règle du compte côté MA (team_gruppen_meine) dit la même chose pour anna
    const meine = await als("anna", async () => (await q("select public.team_gruppen_meine() g"))[0].g);
    const liste = (typeof meine === "string" ? JSON.parse(meine) : meine).gruppen;
    expect(liste.filter((g) => g.typ === "unterweisung").reduce((s, g) => s + Number(g.offen), 0)).toBe(1);
  }, 300000);

  it("④ rien d'autre ne sort : exactement { mitarbeiter_id, offen }, ni texte ni nom de groupe ni qui a confirmé", async () => {
    const r = await lesen("einsatzleiter");
    expect(r.rows.length).toBeGreaterThan(0);
    for (const z of r.rows) expect(Object.keys(z).sort()).toEqual(["mitarbeiter_id", "offen"]);
    const json = JSON.stringify(r.rows);
    for (const s of [GEHEIM_TEXT, GEHEIM_NAME, "uw_n", U.anna, U.bert, U.einsatzleiter, "Allgemein Test", "Zweite Unterweisung"]) expect(json).not.toContain(s);
    // la forme, au catalogue : deux colonnes, rien d'autre
    expect((await q("select pg_get_function_result('public.team_unterweisung_offen_buero()'::regprocedure) r"))[0].r)
      .toBe("TABLE(mitarbeiter_id text, offen integer)");
  }, 120000);

  it("⑤ l'inverse : la fonction retirée, chaque donnée intacte ; rejouable", async () => {
    const zaehlen = async () => q(`select (select count(*)::int from public.team_gruppen) g, (select count(*)::int from public.team_gruppen_mitglieder) m,
      (select count(*)::int from public.team_gruppen_nachrichten) n, (select count(*)::int from public.team_gruppen_bestaetigungen) b`);
    const vorher = await zaehlen();
    const texte = await q("select id, text, bestaetigung, zurueckgezogen from public.team_gruppen_nachrichten order by id");
    await db.exec(INV);
    await db.exec(INV);   // rejouable
    expect(await zaehlen()).toEqual(vorher);
    expect(await q("select id, text, bestaetigung, zurueckgezogen from public.team_gruppen_nachrichten order by id")).toEqual(texte);
    expect((await q("select to_regprocedure('public.team_unterweisung_offen_buero()') f"))[0].f).toBeNull();
    // la migration rejouée par-dessus : la lecture revient, mêmes comptes
    await db.exec(MIG);
    expect((await lesen("einsatzleiter")).rows).toEqual([{ mitarbeiter_id: "anna-a", offen: 1 }, { mitarbeiter_id: "bert-b", offen: 1 }]);
    expect(await zaehlen()).toEqual(vorher);
  }, 300000);
});
