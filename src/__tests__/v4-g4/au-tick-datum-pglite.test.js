// ============================================================
//  M3 vague 4 · G4 point 3 (30.11.2026, L5-v2) — réserve « une date non ISO fait sortir le tick AU » : NON REPRODUITE.
//  Banc de non-régression (vert sur la base comme sur la tête, aucune migration) : une ligne Krank dont « von »/« bis »
//  n'est pas une date ISO lisible n'arrête ni le tick serveur (au_fehlt_server_ticken → lauf « gelaufen », la bonne
//  ligne voisine reste jugée), ni _au_fehlt_soll / _au_fehlt_ungeurteilt (comptée « ungeurteilt »), ni le navigateur
//  (abwesenheit/logic.js auMahnungen ne lève jamais). Structure seulement : comptes, noms, absences INVENTÉS.
// ============================================================
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { auMahnungen } from "../../modules/abwesenheit/logic.js";

const JETZT = "2026-11-30T05:00:00Z";
const MA = [{ id: "m-1", name: "T M" }];
const GUT = { id: "k2", typ: "krank", status: "genehmigt", name: "T M", von: "2026-11-20" };
const krank = (von, extra = {}) => [{ id: "k1", typ: "krank", status: "genehmigt", name: "T M", von, ...extra }, GUT];
const KAPUTT = ["30.11.2026", "2026-02-30", "2026-11-3", "٢٠٢٦-١١-٢٠", "0000-01-01", "20261120", "2026/11/20", "x", "+2026-11-2", "1e3", "99999-01-01", 5, 1700000000000, null, true, { a: 1 }, ["2026-11-20"]];
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await q("insert into auth.users (id, email) values ('00000000-0000-4000-8000-0000001198a1', 'm1@g4.test')");
  await q("insert into public.profiles (id, email, role, mitarbeiter_id, name, aktiv) values ('00000000-0000-4000-8000-0000001198a1', 'm1@g4.test', 'mitarbeiter', 'm-1', 'T M', true)");
  await q("update public.waechter_uhr set aktiv = true where id = 1");
  await q("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  await q(`update public.app_config set value = value || '{"abwesenheit:au_fehlt_server_1130": "an"}'::jsonb where key = 'read_from'`);
  await q("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1)", [JSON.stringify({ mitarbeiter: MA })]);
}, 600_000);
afterAll(async () => { if (db) await db.close(); });

describe("G4 · 3 (L5-v2) — une date non ISO ne fait pas sortir le tick AU (non reproduit)", () => {
  it("serveur : le tick tourne et juge la bonne ligne voisine, quelle que soit la forme de « von »", async () => {
    for (const von of KAPUTT) {
      await q("insert into public.app_state (key, value, version) values ('state:antraege', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(krank(von))]);
      const r = (await q("select public.au_fehlt_server_ticken($1::timestamptz, false) r", [JETZT]))[0].r;
      expect([JSON.stringify(von), r.lauf], JSON.stringify(r)).toEqual([JSON.stringify(von), "gelaufen"]);
      expect(r.soll, JSON.stringify(von)).toBeGreaterThanOrEqual(1);   // k2 reste jugée
    }
  });
  it("serveur : _au_fehlt_soll et _au_fehlt_ungeurteilt ne lèvent pas ; la ligne illisible est « ungeurteilt »", async () => {
    for (const von of KAPUTT.filter((v) => typeof v === "string")) for (const extra of [{}, { bis: "31.12.2026" }, { bis: "2026-02-30" }]) {
      const A = JSON.stringify(krank(von, extra));
      const s = (await q("select count(*)::int n from public._au_fehlt_soll($1::jsonb, $2::jsonb, $3::timestamptz)", [A, JSON.stringify(MA), JETZT]))[0].n;
      const u = (await q("select count(*)::int n from public._au_fehlt_ungeurteilt($1::jsonb)", [A]))[0].n;
      expect([von, extra, s, u]).toEqual([von, extra, 1, 1]);
    }
  });
  it("navigateur : auMahnungen ne lève jamais et garde la bonne ligne voisine", () => {
    for (const von of KAPUTT) for (const bis of [undefined, "31.12.2026", "2026-02-30", "x", 5]) {
      const r = auMahnungen(krank(von, { bis }), MA, new Date(JETZT));
      expect(r.soll, JSON.stringify([von, bis])).toContain("au-fehlt:k2:7");
    }
  });
});
