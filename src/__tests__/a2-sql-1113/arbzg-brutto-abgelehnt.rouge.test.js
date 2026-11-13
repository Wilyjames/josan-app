// ============================================================
//  M2.a2-sql (13.11.2026) — AUDIT MÉTIER SQL, BANC ROUGE (aucune correction).
//  FAUTE-A2-sql-01 : arbzg_tag_befund compte la durée BRUTE d'une Schicht
//    (pause comprise) contre le plafond de 600 min. Le client (src/lib/arbzg.js,
//    jeTag = somme des minutes NETTES `net`) et le serveur lui-même
//    (netto_minuten, pausenregeln) comptent le NET. Une journée légale
//    06:00-16:30 (630 brut, 570 net) est refusée quand la porte est AN.
//  FAUTE-A2-sql-02 : arbzg_tag_befund ne filtre pas le statut de la
//    Zuweisung : une Zuweisung REFUSÉE (abgelehnt) pèse encore sur la journée
//    et sur le repos, et bloque l'autre service du même jour.
//  Attendu (le juste) : les deux écritures passent. Rouge aujourd'hui.
//  DONNÉES INVENTÉES. PGlite locale seulement.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const MA = "00000000-0000-4000-8000-0000a2501301";
const BAU = "00000000-0000-4000-8000-0000a2501311";
let db;
const fehler = async (p) => { try { await p; return null; } catch (e) { return String(e.message || e); } };
async function schicht(datum, von, bis, key) {
  const s = await db.query("insert into public.schichten (baustelle_id, datum, von, bis, source_key) values ($1, $2, $3, $4, $5) returning id", [BAU, datum, von, bis, key]);
  return s.rows[0].id;
}
const zuweisen = (sid) => db.query("insert into public.zuweisungen (schicht_id, mitarbeiter_id) values ($1, $2) returning id", [sid, MA]);

describe("A2-sql ArbZG (porte AN)", () => {
  beforeAll(async () => {
    db = new PGlite({ extensions: { pgcrypto } });
    await db.exec(DECOR);
    for (const f of migrationsListe()) await spielen(db, f);
    await db.exec(fs.readFileSync(SEED, "utf8"));
    await supabaseTischrechte(db);
    await db.query("insert into public.mitarbeiter (id, name) values ($1, 'A2-MA Erfunden')", [MA]);
    await db.query("insert into public.baustellen (id, name) values ($1, 'A2-Baustelle Erfunden')", [BAU]);
    await db.query(`update public.app_config set value = value || '{"planung:arbzg_streng":"an"}'::jsonb where key = 'read_from'`);
  }, 240000);
  afterAll(async () => { if (db) await db.close(); });

  it("témoin (vert) : le serveur sait que 06:00-16:30 vaut 570 min nettes (pausenregeln : ≥ 10 h brut → 60 min)", async () => {
    expect((await db.query("select public.netto_minuten('06:00', '16:30') n")).rows[0].n).toBe(570);
  });

  it("FAUTE-A2-sql-01 : une journée de 570 min nettes (630 brutes) n'est pas refusée", async () => {
    const sid = await schicht("2026-12-14", "06:00", "16:30", "a2:arbzg:brutto");
    expect(await fehler(zuweisen(sid))).toBe(null);
    expect((await db.query("select public.arbzg_tag_befund($1, '2026-12-14') r", [MA])).rows[0].r).toEqual([]);
  });

  it("FAUTE-A2-sql-02 : une Zuweisung refusée (abgelehnt) ne bloque pas l'autre service du jour", async () => {
    const a = await schicht("2026-12-16", "06:00", "12:00", "a2:arbzg:abgelehnt-a");
    const za = await zuweisen(a);
    await db.query("update public.zuweisungen set status = 'abgelehnt', ablehnungsgrund = 'erfunden' where id = $1", [za.rows[0].id]);
    const b = await schicht("2026-12-16", "13:00", "19:00", "a2:arbzg:abgelehnt-b");
    expect(await fehler(zuweisen(b))).toBe(null);
  });
});
