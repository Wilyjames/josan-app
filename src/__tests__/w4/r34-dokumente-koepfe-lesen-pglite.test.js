// ============================================================
//  R3.4 · 28.10.2026 (perf boot) — 20261029160610 : les têtes des fiches
//  rendues par le serveur sont CELLES du client (`dokumentKopf`, koepfe.js).
//   ① catalogue varié (felder objet / texte / absent, clefs gardées ou non,
//     tabellen, fiches non-objets, nulls) : même liste, même ordre ;
//   ② ligne absente → NULL ; valeur qui n'est pas une liste : rendue telle quelle ;
//   ③ SECURITY INVOKER (la RLS de app_state, comme `sGet`).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { dokumentKopf } from "../../lib/dokument/koepfe.js";

const MASTER = "00000000-0000-4000-8000-000003500001";
let db;
const admin = async (sql, p = []) => (await db.query(sql, p)).rows;
const lesen = async () => {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: MASTER, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return (await db.query("select public.dokumente_koepfe_lesen() r")).rows[0].r; }
  finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
};
const legen = (w) => admin("insert into public.app_state (key, value, version) values ('state:dokumente', $1, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [JSON.stringify(w)]);

const KATALOG = [
  { id: "a", vorlage: "LN", tabellen: { blatt1: [{ name: "x", menge: 3 }] }, felder: { anr: { wert: "A-1" }, lnNr: "LN-1", baustelle: { wert: "BS" }, kunde: { wert: "K" } }, verlauf: [{ von: "x" }] },
  { id: "b", felder: { kunde: 1 } },
  { id: "c", felder: "frei", tabellen: [] },
  { id: "d" },
  { id: "e", felder: null, tabellen: null, zuErgaenzen: [{ feld: "x", pflicht: true }] },
  { id: "f", felder: [1, 2] },
  null, "fiche", 7, [1, 2],
];

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await admin("insert into auth.users (id, email) values ($1, 'master@r34k.test')", [MASTER]);
  await admin("insert into public.profiles (id, email, role, drole) values ($1, 'master@r34k.test', 'disposition', 'master')", [MASTER]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("20261029160610 · dokumente_koepfe_lesen", () => {
  it("② ligne absente → NULL", async () => {
    await admin("delete from public.app_state where key = 'state:dokumente'");
    expect(await lesen()).toBeNull();
  });

  it("① les têtes du serveur = celles du client, dans l'ordre", async () => {
    await legen(KATALOG);
    const r = await lesen();
    expect(r.liste).toEqual(JSON.parse(JSON.stringify(KATALOG.map(dokumentKopf))));
    expect(r.version).toBeGreaterThan(0);
    await legen([]);
    expect((await lesen()).liste).toEqual([]);
    await legen({ keine: "Liste" });
    expect((await lesen()).liste).toEqual({ keine: "Liste" });
  });

  it("③ SECURITY INVOKER", async () => {
    expect((await admin("select prosecdef from pg_proc where proname = 'dokumente_koepfe_lesen'"))[0].prosecdef).toBe(false);
  });
});
