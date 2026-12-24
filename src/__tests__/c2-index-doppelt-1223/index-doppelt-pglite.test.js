// C2-VITESSE-SERVEUR (23.12.2026) — 20261223644000 : douze index en double retirés. Seuls ceux-là partent, chacun a son remplaçant, le retour les rend tous.
import { anwendenOhneLesen as __anwenden } from "../../../scripts/paie-garde.mjs";
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltBauen } from "../../../scripts/r33/boot-bank/welt.mjs";

const N = "20261223644000_index_doppelt_weg_1223";
const lies = (f) => __anwenden(() => fs.readFileSync(path.join(process.cwd(), f), "utf8"));
const WEG = ["baustellen_hinweise_woche_idx", "bestaetigung_erinnerungen_woche_idx", "konversationen_baustelle_idx", "lohn_stundensaetze_ma_idx", "nachtraege_projekt_idx", "plan_bloecke_woche_idx", "sakra_kanal_lesungen_nachricht_idx", "schicht_bestaetigungen_woche_idx", "schicht_zeilen_schicht_idx", "schichten_woche_idx", "wochenplan_versand_woche_idx", "zuweisungen_schicht_idx"];
let db;
const index = async () => new Map((await db.query("select indexname n, indexdef d from pg_indexes where schemaname = 'public'")).rows.map((r) => [r.n, r.d]));
beforeAll(async () => { db = (await weltBauen({ log: () => {} })).db; await db.exec(lies(`supabase/rollback/${N}_inverse.sql`)); }, 600000);
afterAll(async () => { await db?.close(); });

describe("644000 : les index en double", () => {
  it("douze partent, rien d'autre ; une recherche passe par le remplaçant ; un remplaçant absent garde l'index ; retour exact", async () => {
    const vor = await index(); for (const n of WEG) expect(vor.has(n), n).toBe(true);
    await db.exec(`begin; ${lies(`supabase/migrations/${N}.sql`)} commit;`); const nach = await index();
    expect([...vor.keys()].filter((n) => !nach.has(n)).sort()).toEqual(WEG); expect([...nach.keys()].filter((n) => !vor.has(n))).toEqual([]);
    await db.exec("set enable_seqscan = off");
    const plan = JSON.stringify((await db.query("explain select 1 from public.zuweisungen where schicht_id = gen_random_uuid()")).rows); expect(plan).toContain("zuweisungen_schicht_id_mitarbeiter_id_key");
    await db.exec("reset enable_seqscan"); await db.exec(lies(`supabase/migrations/${N}.sql`));   // rejouable
    await db.exec(lies(`supabase/rollback/${N}_inverse.sql`)); const r = await index(); expect([...r].sort()).toEqual([...vor].sort());
    await db.exec("begin; drop index public.konversationen_tag_idx"); await db.exec(lies(`supabase/migrations/${N}.sql`)); const g = await index(); expect(g.has("konversationen_baustelle_idx")).toBe(true); expect(g.has("zuweisungen_schicht_idx")).toBe(false); await db.exec("rollback");
  }, 300000);
});
