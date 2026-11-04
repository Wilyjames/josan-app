// ============================================================
//  AUDIT 04.11.2026 · AUD-BACK-G6-005 — le serveur lit l'heure comme l'écran
//  (migration 20261104030900, règle de splitUhrzeit, src/lib/format.js:223).
//   ① plan_uhrzeit_teile : « 07.00-15.30 », « 7:00 – 15:30 Uhr », « ab 07:00 »,
//     « 22:00-06:00 », « 25:00-26:00 » (invalide → rien), vide ;
//   ② la RPC du plan écrit von/bis pour « 07.00-15.30 » et NE TOMBE PLUS sur
//     « 25:00-26:00 » (avant : 22007, la semaine entière refusée) ;
//   ③ la même règle que le client, cas par cas (splitUhrzeit importée).
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen } from "../bugs947/l15/_pglite-dekor.js";
import { splitUhrzeit } from "../../lib/format.js";

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const ADMIN = "00000000-0000-4000-8000-00000000a605";
const leer = () => ["", "", "", "", "", "", "", "", "", "", "", "", "", ""];
const tag = (uhr) => [uhr, "Kunde", "", "", "", "", "", "", "", "", "", "", "", ""];

async function schreiben(t, uhrzeiten) {
  const woche = { monday: "2026-11-02", blocks: [{ t: ["G6 Zeit", "", "", "", "", "", ""], a: "", rn: "",
    d: [...uhrzeiten.map(tag), ...Array(7 - uhrzeiten.length).fill(0).map(leer)], p: [], m: [] }] };
  await q("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: ADMIN, role: "authenticated", user_role: "administrator" })]);
  try { return (await q("select public.plan_woche_schreiben_kern($1, $2::jsonb, null) r", [t, JSON.stringify(woche)]))[0].r; }
  finally { await q("select set_config('request.jwt.claims', '', false)"); }
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await q("insert into auth.users (id, email) values ($1, 'z@g6.test')", [ADMIN]);
  await q(`insert into public.profiles (id, email, role, rolle, aktiv) values ($1, 'z@g6.test', 'disposition', 'administrator', true)`, [ADMIN]);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

const FAELLE = [
  ["07.00-15.30", ["07:00", "15:30"]],
  ["7:00 – 15:30 Uhr", ["07:00", "15:30"]],
  ["ab 07:00", ["07:00"]],
  ["22:00-06:00", ["22:00", "06:00"]],
  ["25:00-26:00", []],
  ["", []],
];

describe("AUD-BACK-G6-005 · plan_uhrzeit_teile", () => {
  it("① les formes", async () => {
    for (const [ein, aus] of FAELLE) {
      expect((await q("select public.plan_uhrzeit_teile($1) r", [ein]))[0].r, ein).toEqual(aus);
    }
  });
  it("③ quand le client lit deux heures, le serveur lit les mêmes", async () => {
    for (const ein of ["07.00-15.30", "7:00 – 15:30 Uhr", "22:00-06:00", "06:30 - 14:45", "7.15-16.00"]) {
      const c = splitUhrzeit(ein).map((x) => (x ? x.padStart(5, "0") : x));
      expect((await q("select public.plan_uhrzeit_teile($1) r", [ein]))[0].r, ein).toEqual(c);
    }
  });
  it("② la RPC du plan : von/bis pour « 07.00-15.30 », et « 25:00-26:00 » ne fait plus tomber la semaine", async () => {
    const r = await schreiben("g6zeit", ["07.00-15.30", "25:00-26:00", "ab 07:00"]);
    expect(r.ok, JSON.stringify(r).slice(0, 200)).toBe(true);
    const s = await q(`select wochentag, von::text, bis::text, uhrzeit_text from public.schichten
                        where source_key like 'plan:g6zeit:b0:t%' and wochentag < 3 order by wochentag`);
    expect(s).toEqual([
      { wochentag: 0, von: "07:00:00", bis: "15:30:00", uhrzeit_text: "07.00-15.30" },
      { wochentag: 1, von: null, bis: null, uhrzeit_text: "25:00-26:00" },
      { wochentag: 2, von: "07:00:00", bis: null, uhrzeit_text: "ab 07:00" },
    ]);
  });
});
