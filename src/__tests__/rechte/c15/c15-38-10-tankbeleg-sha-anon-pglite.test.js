// ============================================================================
//  B-07 · K1E-03 · C15 direkt · E22/38-10 — `tankbeleg_doppel_sha` ist für
//  `anon` zu, mit ALLEN Migrationen gemessen.
// ============================================================================
//  Befund 38-10 (docs/AUDIT-BUSINESS-2026-10-30/38-sicherheit-rls.md @ bb3da088c,
//  Nr. 10): `tankbeleg_doppel_sha(p_datei)` ist `security definer` und war als
//  einzige Funktion für `anon` ausführbar; das `revoke` in
//  20261027120000_kraftstoff_doppelbeleg_sperre.sql nennt nur
//  `tankbeleg_doppel_pruefen`. K1E-03 (docs/INHABER-ENTSCHEIDE/
//  K1-ENTSCHEIDE-2026-10-31.md) verlangt eine Bank, dass das seit R3
//  (20261031123720_c15_anon_tuer_zu.sql) gilt.
//
//  Die Bank misst den WIRKLICHEN Aufruf als `anon` (set role), nicht nur die
//  Grant-Zeilen: ein Recht über PUBLIC steht nicht in role_routine_grants.
//  Nichts wird entzogen: `authenticated` und der Trigger (Eigentümer) bleiben.
// ============================================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";
import process from "node:process";

const FN = "public.tankbeleg_doppel_sha(text)";
const BILD = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";

// Mutation für die Rot-Probe: C15_OHNE=<datei>[,<datei>] lässt Migrationen weg.
const OHNE = (process.env.C15_OHNE || "").split(",").filter(Boolean);

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const alsRolle = async (rolle, sql, p) => {
  await db.exec(`set role ${rolle}`);
  try { return { rows: (await db.query(sql, p)).rows, err: null }; }
  catch (e) { return { rows: null, err: String(e.message || e) }; }
  finally { await db.exec("reset role"); }
};

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  const alle = migrationsListe();
  // Supabase-Standard: anon/authenticated haben Schema-Usage, bevor die
  // Migrationen sie verengen (sonst wäre die Probe trivial grün).
  for (const f of alle.filter((x) => x < "20260827120000")) if (!OHNE.includes(f)) await spielen(db, f);
  await supabaseTischrechte(db);
  for (const f of alle.filter((x) => x >= "20260827120000")) if (!OHNE.includes(f)) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await q(`insert into public.app_state (key, value) values ('file:c15-probe', $1)
           on conflict (key) do update set value = excluded.value`, [JSON.stringify({ data: BILD })]);
}, 600_000);
afterAll(async () => { if (db) await db.close(); });

describe("C15 · 38-10 · tankbeleg_doppel_sha und anon", () => {
  it("① die Funktion existiert (sonst wäre jede weitere Zeile wertlos)", async () => {
    const r = await q("select to_regprocedure($1)::text as f", [FN]);
    expect(r[0].f).toBe("tankbeleg_doppel_sha(text)");
  });

  it("② has_function_privilege: anon darf sie NICHT ausführen (auch nicht über PUBLIC)", async () => {
    const r = await q("select has_function_privilege('anon', $1, 'execute') as d", [FN]);
    expect(r[0].d, "anon kann tankbeleg_doppel_sha ausführen").toBe(false);
  });

  it("③ der echte Aufruf als anon scheitert mit permission denied und liefert keine Prüfsumme", async () => {
    const r = await alsRolle("anon", "select public.tankbeleg_doppel_sha('c15-probe') as s");
    expect(r.rows, "anon hat eine Antwort bekommen: " + JSON.stringify(r.rows)).toBe(null);
    expect(r.err).toMatch(/permission denied/i);
  });

  // AUSNAHMEN (A.mig, 12.11.2026, train 33 ; Entscheid A 12.11 01:25Z) — EINE Zeile, nichts sonst kommt hinein.
  //  public.konto_vor_anfrage() : « pre_request PostgREST, void, retour immédiat si anon, 424110 ».
  //  konto_vor_anfrage() : PostgREST ruft pgrst.db_pre_request VOR JEDER REST-Anfrage
  //  unter der Rolle der Anfrage auf, anon eingeschlossen. Ohne EXECUTE für anon
  //  scheitert JEDE anonyme REST-Anfrage an der Funktion (Fehler von 20261111424100,
  //  am Staging gemessen ; behoben durch 20261111424110). Die Funktion liefert void,
  //  kehrt ohne Konto (auth.uid() null) sofort zurück und liest nichts : ⑥ misst das.
  const AUSNAHMEN = ["konto_vor_anfrage()"];

  it("④ keine Funktion in public ist für anon ausführbar (38-10 sagte: nur diese eine) — außer der benannten Ausnahme", async () => {
    const r = await q(`select p.oid::regprocedure::text as f from pg_proc p join pg_namespace n on n.oid = p.pronamespace
                        where n.nspname = 'public' and has_function_privilege('anon', p.oid, 'execute')`);
    expect(r.map((x) => x.f).filter((f) => !AUSNAHMEN.includes(f))).toEqual([]);
  });

  it("⑥ die Ausnahme konto_vor_anfrage() : void, als anon ohne Antwort und ohne Fehler", async () => {
    const t = await q(`select p.prorettype::regtype::text as t from pg_proc p
                        where p.oid = to_regprocedure('public.konto_vor_anfrage()')`);
    if (!t.length) return;   // ohne 424100/424110 gibt es die Ausnahme nicht
    expect(t[0].t).toBe("void");
    const r = await alsRolle("anon", "select public.konto_vor_anfrage()::text as x");
    expect(r.err ?? null, "anon : " + r.err).toBe(null);
    expect(r.rows.map((x) => x.x)).toEqual([""]);
  });

  it("⑤ nichts entzogen: der Trigger (Eigentümer) rechnet weiter, die Funktion liefert dem Eigentümer die Prüfsumme", async () => {
    const r = await q("select public.tankbeleg_doppel_sha('c15-probe') as s");
    expect(r[0].s).toMatch(/^[0-9a-f]{64}$/);
  });
});
