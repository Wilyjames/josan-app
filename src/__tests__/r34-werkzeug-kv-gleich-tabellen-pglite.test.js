// ============================================================
//  R3.4 · 27.10.2026 — DIE WERKZEUGE, DIE plan:week:<tag> SCHREIBEN, LASSEN
//  KV UND TABELLEN GLEICH.
//
//  Der Read-Repair beim Lesen ist aus (quellenRegister planung). Die beiden
//  Werkzeuge, die nur den KV schrieben (scripts/dispo/woche-ersetzen.mjs,
//  scripts/v10/balayage/excel-import-zuruecknehmen.mjs), ziehen die Tabellen
//  über scripts/dispo/plan-tabellen.mjs nach — dieselben SQL-Sätze, hier auf
//  PGlite mit allen Migrationen gespielt:
//   ① neue Woche → plan_woche_lesen rendet dieselbe Woche wie der KV ;
//   ② ersetzte Woche (schon in den Tabellen: Abdrücke nötig) → gleich ;
//   ③ geleerte Woche (excel-zurücknehmen) → keine Blöcke mehr ;
//   ④ ohne Profil mit plan.write → nichts geschrieben, gesagt.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "./bugs947/l15/_pglite-dekor.js";
import { packWeek, unpackWeek, emptyBlock } from "../lib/woche.js";
import { gleichwertig } from "../lib/planMerge.js";
import { ohneStand } from "../lib/planStand.js";
import { planTabellenSchreiben } from "../../scripts/dispo/plan-tabellen.mjs";
import { wochenUrteil } from "../../scripts/r34/plan-divergenz.mjs";

const MASTER = "00000000-0000-4000-8000-0000034a0001";
const TAG = "12.10-18.10.26";
let db;
const sql = async (_welt, q) => (await db.query(q)).rows;
function woche(titel) {
  return packWeek({ tag: TAG, monday: new Date(2026, 9, 12).toISOString(), blocks: titel.map((t, i) => {
    const b = emptyBlock(); b.titles[0] = t; b.days[0] = { ...b.days[0], uhrzeit: "07:00 - 15:00", kunde: "Kunde " + i }; return b; }) });
}
async function ausTabellen() {
  const r = (await sql(null, `with c as materialized (select set_config('request.jwt.claims', '{"sub":"${MASTER}","role":"authenticated"}', true) x) select public.plan_woche_lesen('${TAG}') as r from c`))[0].r;
  return r && r.woche ? unpackWeek(r.woche) : null;
}

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
}, 240000);
afterAll(async () => { await db?.close(); });

describe("R3.4 · Werkzeug-Schreibungen: KV = Tabellen", () => {
  it("④ ohne GENANNTES Profil: nichts, und es wird gesagt (06.11 : kein « erster Master » mehr) ; ein Profil ohne Planrecht: nichts", async () => {
    expect(await planTabellenSchreiben(sql, null, TAG, woche(["A"]))).toEqual({ ok: false, code: "akteur_fehlt" });
    expect(await planTabellenSchreiben(sql, null, TAG, woche(["A"]), "-")).toEqual({ ok: false, code: "akteur_fehlt" });
    await expect(planTabellenSchreiben(sql, null, TAG, woche(["A"]), MASTER)).rejects.toThrow(/Keine Berechtigung/);
  });

  it("① neue Woche, ② ersetzte Woche, ③ geleerte Woche", async () => {
    await db.query("insert into auth.users (id, email) values ($1, 'm@r34.test')", [MASTER]);
    await db.query("insert into public.profiles (id, email, role, drole) values ($1, 'm@r34.test', 'disposition', 'master')", [MASTER]);
    const eins = woche(["( FSG ) Karlsruhe", "Mannheim Rbf"]);
    expect((await planTabellenSchreiben(sql, null, TAG, eins, MASTER)).ok).toBe(true);
    expect(gleichwertig(ohneStand(await ausTabellen()), ohneStand(unpackWeek(eins)))).toBe(true);
    const zwei = woche(["Mannheim Rbf", "Bruchsal"]);
    expect((await planTabellenSchreiben(sql, null, TAG, zwei, MASTER)).ok).toBe(true);
    expect(gleichwertig(ohneStand(await ausTabellen()), ohneStand(unpackWeek(zwei)))).toBe(true);
    // die lesende Divergenz-Prüfung (scripts/r34/plan-divergenz.mjs) sieht nichts — und sieht Karlsruhe, wenn es nur im KV steht
    expect(wochenUrteil(zwei, packWeek(await ausTabellen()))).toBe(null);
    expect(wochenUrteil(eins, packWeek(await ausTabellen()))).toMatchObject({ grund: "inhalt", nurKv: ["( FSG ) Karlsruhe"], nurTab: ["Bruchsal"] });
    const leer = { tag: TAG, monday: unpackWeek(zwei).monday, blocks: [] };
    expect((await planTabellenSchreiben(sql, null, TAG, leer, MASTER)).ok).toBe(true);
    const w = await ausTabellen();
    expect(w ? w.blocks.length : 0).toBe(0);
  });
});
