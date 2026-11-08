// ============================================================
//  04.11.2026 · BUSINESS-AUDIT, LOT entscheid-daten — Q7 (AUD-D12-008) et
//  Q14d (AUD-D08-417), décisions du propriétaire 04.11 ~06:10, banc PGlite
//  sur le schéma COMPLET (toutes les migrations).
//   ① après 20261104100000 / 100100 : anon et authenticated ne lisent ni
//     n'écrivent plus les 11 copies mortes (Q7) ni les 4 tables LN/Kraftstoff
//     non alimentées (Q14d) ; les lignes restent ; COMMENT « OBSOLET » ;
//   ② les tables à chemin vivant (leistungsnachweise, kraftstoff_anfragen,
//     kraftstoff_transaktionen, akten) restent ouvertes ;
//   ③ la preuve du « personne ne lit » : aucune fonction SECURITY INVOKER
//     exécutable par le client, aucune policy d'une autre table, aucune vue
//     security_invoker ne nomme ces tables ; une RPC SECURITY DEFINER qui les
//     lit (ist_eigene_fahrgemeinschaft) passe toujours pour authenticated.
//  Le décor PGlite pose les droits Supabase APRÈS les migrations
//  (supabaseTischrechte) : on rejoue donc les deux migrations par-dessus,
//  comme sur la vraie base (droits par défaut à la création, REVOKE ensuite).
//  ROUGE SANS LES MIGRATIONS : AUD_Q7_OHNE=1. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { r32Base } from "../w4/_r32.js";
import { U } from "../w4/_ma-schreiben.js";

const Q7 = "20261104100000_audit_q7_tote_kopien_revoke.sql";
const Q14D = "20261104100100_audit_q14d_ln_kraftstoff_kopien_obsolet.sql";
const OHNE = process.env.AUD_Q7_OHNE === "1";
const sql = (f) => fs.readFileSync(path.resolve(process.cwd(), "supabase", "migrations", f), "utf8");

const TOT_Q7 = ["unterkuenfte", "unterkunft_vertraege", "unterkunft_zahlungen", "unterkunft_zuordnungen",
  "fahrgemeinschaften", "projekte", "statistik_eigene_kosten", "kosten_zuordnungen",
  "agg_kosten_baustelle", "stats_rentabilitaet_baustelle", "rechnung_register_zeilen"];
const TOT_Q14D = ["ln_entscheidungen", "ln_baustellen", "ln_schichten", "kraftstoff_lohnabzuege"];
const TOT = [...TOT_Q7, ...TOT_Q14D];
const LEBEND = ["leistungsnachweise", "kraftstoff_anfragen", "kraftstoff_transaktionen", "akten"];

let db;
const q = async (s, p) => (await db.query(s, p)).rows;
const darf = async (rolle, t, recht) => (await q("select has_table_privilege($1, $2, $3) ok", [rolle, "public." + t, recht]))[0].ok;
const vorhanden = async (t) => (await q("select to_regclass($1) is not null x", ["public." + t]))[0].x;

beforeAll(async () => {
  db = await r32Base(OHNE ? { ohne: [Q7, Q14D] } : undefined);
  if (!OHNE) for (const f of [Q7, Q14D, Q7, Q14D]) await db.exec(sql(f));   // deux fois : rejouable
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Q7 / Q14d · les tables mortes sont fermées à l'app", () => {
  it("le texte : additif — aucun drop, delete, truncate ; ROLLBACK écrit", () => {
    for (const f of [Q7, Q14D]) {
      const s = sql(f);
      expect(s, f).not.toMatch(/\bdrop\s+(table|view|column|function|trigger|policy)\b/i);
      expect(s, f).not.toMatch(/\bdelete\s+from\b/i);
      expect(s, f).not.toMatch(/\btruncate\b(?!.*revoke)/i);
      expect(s, f).toMatch(/ROLLBACK/);
    }
  });

  it("① anon et authenticated : ni select, ni insert, ni update, ni delete", async () => {
    for (const t of TOT) {
      if (!(await vorhanden(t))) continue;
      for (const rolle of ["anon", "authenticated"])
        for (const recht of ["select", "insert", "update", "delete"])
          expect(await darf(rolle, t, recht), `${rolle} · ${recht} · ${t}`).toBe(false);
    }
  });

  it("① les lignes restent ; un client reçoit 42501 ; chaque table se dit OBSOLET", async () => {
    await q("insert into public.kraftstoff_lohnabzuege (ma_name, betrag, monat, grund, source_key) values ('AUDIT-MA', 12.5, '2026-11', 'AUDIT', 'AUDIT-q14d')");
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U.chefin, role: "authenticated" })]);
    await db.exec("set role authenticated");
    let fehler = null;
    try { await q("select count(*) from public.kraftstoff_lohnabzuege"); } catch (e) { fehler = e.code; }
    await db.exec("reset role");
    expect(fehler).toBe("42501");
    expect((await q("select count(*)::int n from public.kraftstoff_lohnabzuege where source_key = 'AUDIT-q14d'"))[0].n).toBe(1);
    for (const t of TOT) {
      if (!(await vorhanden(t))) continue;
      const c = (await q("select obj_description($1::regclass, 'pg_class') c", ["public." + t]))[0].c;
      expect(c, t).toMatch(/^OBSOLET \(AUD-D(12-008|08-417), 04\.11\.2026\).*Wahrheit: /);
    }
  });

  it("② les tables à chemin vivant restent lisibles par authenticated", async () => {
    for (const t of LEBEND) expect(await darf("authenticated", t, "select"), t).toBe(true);
  });

  it("③ aucune fonction INVOKER exécutable par le client, aucune policy, aucune vue invoker ne les nomme", async () => {
    const muster = `(from|into|update|join|table)\\s+(public\\.)?(${TOT.join("|")})\\M`;   // \\M : fin de mot (en ARE, \\b est un retour arrière)
    const fn = await q(`select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and not p.prosecdef and p.prosrc ~* $1
        and (has_function_privilege('authenticated', p.oid, 'execute') or has_function_privilege('anon', p.oid, 'execute'))`, [muster]);
    expect(fn.map((r) => r.proname), "fonctions invoker du client").toEqual([]);
    // Le motif mord : les RPC DEFINER connues sont bien trouvées par lui.
    const definer = (await q(`select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.prosecdef and p.prosrc ~* $1`, [muster])).map((r) => r.proname);
    for (const f of ["kosten_zuordnung_bestaetigen", "kosten_zuordnung_manuell", "ln_schichten_neu_berechnen"])
      expect(definer, f).toContain(f);
    const pol = await q(`select tablename, policyname from pg_policies where schemaname = 'public'
      and tablename <> all($2::text[]) and (coalesce(qual, '') ~* $1 or coalesce(with_check, '') ~* $1)`,
    [`(from|join)\\s+(public\\.)?(${TOT.join("|")})\\M`, TOT]);   // relation lue — pas le nom d'un droit (« projekte.select »)
    expect(pol, "policies d'autres tables").toEqual([]);
    const vw = await q(`select c.relname from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = 'public' and c.relkind = 'v' and coalesce(c.reloptions::text, '') ~ 'security_invoker=(true|on)'
        and pg_get_viewdef(c.oid) ~* $1`, [`(from|join)\\s+(public\\.)?(${TOT.join("|")})\\M`]);
    expect(vw, "vues security_invoker").toEqual([]);
  });

  it("③ une fonction SECURITY DEFINER (comme kosten_zuordnung_*) lit toujours une table fermée", async () => {
    await q(`create or replace function public.aud_q7_definer_probe() returns integer language sql stable
      security definer set search_path = public, pg_temp as $$ select count(*)::int from public.kosten_zuordnungen $$`);
    await q("grant execute on function public.aud_q7_definer_probe() to authenticated");
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: U.chefin, role: "authenticated" })]);
    await db.exec("set role authenticated");
    let direkt = null;
    try {
      expect((await q("select public.aud_q7_definer_probe() n"))[0].n).toBeGreaterThanOrEqual(0);
      try { await q("select count(*) from public.kosten_zuordnungen"); } catch (e) { direkt = e.code; }
    } finally { await db.exec("reset role"); await q("drop function public.aud_q7_definer_probe()"); }
    expect(direkt, "en direct : refusé").toBe("42501");
  });
});
