// ============================================================
//  Q7w · 20261213750000 — les onze fonctions SECURITY DEFINER du 13.12 restées en « public, pg_temp » passent au
//  search_path vide. ① chacune présente tourne avec search_path vide, corps et droits inchangés ; ② aucune fonction
//  SECURITY DEFINER touchée par une migration du 13.12 ne garde un search_path non vide (balayage de TOUTES les
//  migrations du jour, plus seulement des branches) ; ③ l'inverse rend « public, pg_temp », puis la migration réappliquée.
//  Les bancs propres de ces fonctions (sicherung, arbzg, tankbeleg, kv_zeilen, waisen…) tournent sous le réglage vide.
//  ERFUNDENE DATEN.
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { q7Welt } from "./_q7.js";
import { MIG, objekteDerMigration, funktionUrteil } from "./_q7-migaudit.js";

const NEU = "20261213750000_q7w_search_path_rest.sql";
const SIGS = ["arbzg_regelung_setzen(boolean)", "tankbeleg_einreichen(uuid,uuid,numeric,numeric,text)", "konto_gueltig_sperre_nachziehen()",
  "sicherung_tabellen_schreiben_schlank(uuid)", "sicherung_schlank_rotieren(date,integer,integer)", "sicherung_taeglich(date)",
  "wiederherstellung_tabellen(uuid,boolean)", "dokument_sperrregel()", "app_state_datei_waisen_berechnen()", "kv_zeilen_lesen(text[])",
  "kraftstoff_beleg_doppel_vorpruefen(jsonb)"];
let db;
const stand = async () => (await db.query(`select p.oid::regprocedure::text sig, coalesce(array_to_string(p.proconfig, ';'), '') cfg,
    md5(prosrc) k, has_function_privilege('authenticated', p.oid, 'execute') a, has_function_privilege('anon', p.oid, 'execute') n
  from pg_proc p where p.oid = any (array(select to_regprocedure('public.' || s) from unnest($1::text[]) s))`, [SIGS])).rows;
beforeAll(async () => { db = await q7Welt(); }, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("Q7w — search_path vide pour le reste du 13.12", () => {
  it("① chaque fonction présente : search_path vide (absente : rien n'est créé)", async () => {
    const r = await stand();
    expect(r.length).toBeGreaterThan(8);   // sur cette branche, tankbeleg_einreichen (N3 200500) peut manquer
    for (const x of r) expect(x.cfg, x.sig).toBe('search_path=""');
  });
  it("② aucune fonction SECURITY DEFINER touchée par une migration du 13.12 ne garde un search_path non vide", async () => {
    const fehler = [];
    const seen = new Set();
    for (const m of fs.readdirSync(MIG).filter((f) => f.startsWith("20261213")).sort()) {
      for (const f of objekteDerMigration(m).funktionen) {
        if (seen.has(f)) continue;
        seen.add(f);
        for (const u of await funktionUrteil(db, f)) if (u.sd && u.searchPath !== '""') fehler.push(`${m} · ${u.sig} : ${u.searchPath}`);
      }
    }
    expect(fehler).toEqual([]);
  });
  it("③ l'inverse rend « public, pg_temp » aux mêmes, corps et droits identiques ; puis la migration réappliquée", async () => {
    const vor = await stand();
    await db.exec(__anwenden(() => fs.readFileSync(`supabase/rollback/${NEU.replace(".sql", "_inverse.sql")}`, "utf8")));
    const zurueck = await stand();
    for (const x of zurueck) expect(x.cfg, x.sig).toBe("search_path=public, pg_temp");
    expect(zurueck.map(({ sig, k, a, n }) => ({ sig, k, a, n }))).toEqual(vor.map(({ sig, k, a, n }) => ({ sig, k, a, n })));
    await db.exec(__anwenden(() => fs.readFileSync(`${MIG}/${NEU}`, "utf8")));
    expect((await stand()).map((x) => x.cfg)).toEqual(vor.map((x) => x.cfg));
  });
});
