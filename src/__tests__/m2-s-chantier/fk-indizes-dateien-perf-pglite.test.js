// ============================================================
//  M2.s-chantier (11.11.2026) — S-CHANTIER-07 (dat-07) : six clés étrangères
//  sans index (migration 20261111421400). Deux mondes : SANS (Seq Scan) et AVEC
//  (Index Scan). Plans seulement, aucune borne en ms. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { basisAufbauen } from "../droits-fuites/_basis.js";

const MIG = "20261111421400_s_chantier_fk_indizes_dateien.sql";
const PAARE = [["baustellen_fotos", "datei_id"], ["baustellen_fotos", "baustelle_id"], ["datei_bearbeitung", "datei_id"],
  ["dokument_archiv", "datei_id"], ["profilbilder", "datei_id"], ["ln_dateien", "datei_id"]];
let alt, neu;

async function fuellen(db) {
  await db.exec("set session_replication_role = replica");   // pas de clés étrangères à satisfaire : seul le plan compte
  for (const t of [...new Set(PAARE.map((p) => p[0]))]) {
    for (const c of (await db.query(`select conname from pg_constraint where conrelid = $1::regclass and contype = 'c'`, ["public." + t])).rows)
      await db.exec(`alter table public.${t} drop constraint ${c.conname}`);
    const cols = (await db.query(`select column_name c, data_type y from information_schema.columns
      where table_schema = 'public' and table_name = $1 and is_nullable = 'NO' and column_default is null`, [t])).rows;
    const fk = PAARE.filter((p) => p[0] === t).map((p) => p[1]);
    const alle = [...new Set([...cols.map((c) => c.c), ...fk])];
    const typ = Object.fromEntries((await db.query(`select column_name c, data_type y, udt_name u from information_schema.columns where table_schema = 'public' and table_name = $1`, [t])).rows.map((r) => [r.c, r.y === "USER-DEFINED" ? "enum:" + r.u : r.y]));
    const wert = (c) => { const y = typ[c];
      if (y.startsWith("enum:")) return `(enum_range(null::public.${y.slice(5)}))[1]`;
      return /uuid/.test(y) ? "gen_random_uuid()" : /int|numeric/.test(y) ? "g" : /bool/.test(y) ? "false" : /json/.test(y) ? "'{}'::jsonb"
        : /time|date/.test(y) ? "now()" : /ARRAY/.test(y) ? "'{}'" : `'erfunden-' || g`; };
    await db.exec(`insert into public.${t} (${alle.join(", ")}) select ${alle.map(wert).join(", ")} from generate_series(1, 20000) g`);
    await db.exec(`analyze public.${t}`);
  }
  await db.exec("set session_replication_role = origin");
}
const plan = async (db, t, c) => (await db.query(`explain (costs off) select 1 from public.${t} where ${c} = (select ${c} from public.${t} limit 1)`)).rows.map((r) => r["QUERY PLAN"]).join("\n");

beforeAll(async () => {
  alt = await basisAufbauen({ ohne: [MIG] });
  neu = await basisAufbauen();
  await fuellen(alt); await fuellen(neu);
}, 300000);
afterAll(async () => { await alt?.close(); await neu?.close(); });

describe("S-CHANTIER-07 · clés étrangères du domaine dateien : un index chacune", () => {
  for (const [t, c] of PAARE) {
    it(`${t}.${c} : avant Seq Scan, après Index`, async () => {
      const a = await plan(alt, t, c), b = await plan(neu, t, c);
      expect(a, "avant").toMatch(new RegExp(`Seq Scan on ${t}`));
      expect(b, "après").toMatch(new RegExp(`Index (Only )?Scan using ${t}_${c}_idx`));
    }, 60000);
  }
});
