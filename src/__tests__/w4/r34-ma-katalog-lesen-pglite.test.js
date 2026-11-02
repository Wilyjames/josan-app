// ============================================================
//  R3.4 · 28.10.2026 (perf boot) — 20261029160620 : les têtes de choix et les
//  chaînes rendues par le serveur sont CELLES du client (maKatalog.js).
//   ① têtes de choix = `dokumentWahlkopf` de chaque fiche, dans l'ordre ;
//   ② chaînes : les fiches ENTIÈRES dont coalesce(wurzel, id) est nommée,
//     dans l'ordre ; liste vide / NULL → [] ;
//   ③ ligne absente → NULL ; SECURITY INVOKER (la RLS de app_state, comme `sGet`).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { dokumentWahlkopf } from "../../lib/dokument/maKatalog.js";

const MASTER = "00000000-0000-4000-8000-000003500001";
let db;
const admin = async (sql, p = []) => (await db.query(sql, p)).rows;
const lesen = async (sql = "select public.dokumente_wahlkoepfe_lesen()", p = []) => {
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: MASTER, role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return (await db.query(sql + " r", p)).rows[0].r; }
  finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
};
const legen = (w) => admin("insert into public.app_state (key, value, version) values ('state:dokumente', $1, 1) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1", [JSON.stringify(w)]);

const KATALOG = [
  { id: "a", wurzel: "w1", version: 1, zustand: "Entwurf", vorlage: "LN", baustelle: "01.01-07.01.26|0", anr: "A-1", zeitraum: { von: "2026-01-01", bis: "2026-01-07" }, tabellen: { blatt1: [{ menge: 3 }] }, felder: { kunde: 1 }, verlauf: [{ von: "x" }], unterschriften: [{ maId: "m" }] },
  { id: "b", wurzel: "w1", version: 2, vorgaenger: "a", zustand: "archiviert", tabellen: [] },
  { id: "c", wurzel: "", version: 1, zeitraum: null },
  { id: "d", wurzel: "w1", version: 3, zustand: "unterschrieben", anr: null },
  { id: "e", sids: ["s1"] },
  null, "fiche", 7, [1, 2],
];

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  await admin("insert into auth.users (id, email) values ($1, 'master@r34m.test')", [MASTER]);
  await admin("insert into public.profiles (id, email, role, drole) values ($1, 'master@r34m.test', 'disposition', 'master')", [MASTER]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("20261029160620 · dokumente_wahlkoepfe_lesen, dokumente_ketten_lesen", () => {
  it("③ ligne absente → NULL", async () => {
    await admin("delete from public.app_state where key = 'state:dokumente'");
    expect(await lesen()).toBeNull();
    expect(await lesen("select public.dokumente_ketten_lesen($1)", [["a"]])).toBeNull();
  });

  it("① têtes de choix = celles du client, dans l'ordre", async () => {
    await legen(KATALOG);
    const r = await lesen();
    expect(r.liste).toEqual(JSON.parse(JSON.stringify(KATALOG.map(dokumentWahlkopf))));
    expect(r.version).toBeGreaterThan(0);
  });

  it("② chaînes : les fiches entières des racines nommées", async () => {
    await legen(KATALOG);
    const k = async (w) => (await lesen("select public.dokumente_ketten_lesen($1)", [w])).liste;
    expect(await k(["w1"])).toEqual([KATALOG[0], KATALOG[1], KATALOG[3]]);
    expect(await k(["c", "w1"])).toEqual([KATALOG[0], KATALOG[1], KATALOG[2], KATALOG[3]]);
    expect(await k(["e"])).toEqual([KATALOG[4]]);
    expect(await k([])).toEqual([]);
    expect(await k(null)).toEqual([]);
    await legen({ keine: "Liste" });
    expect(await k(["w1"])).toEqual([]);
  });

  it("③ SECURITY INVOKER", async () => {
    for (const n of ["dokumente_wahlkoepfe_lesen", "dokumente_ketten_lesen"]) {
      expect((await admin("select prosecdef from pg_proc where proname = $1", [n]))[0].prosecdef, n).toBe(false);
    }
  });
});
