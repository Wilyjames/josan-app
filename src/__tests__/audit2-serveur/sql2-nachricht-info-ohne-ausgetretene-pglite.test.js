// ============================================================
//  AUDIT2 SERVEUR · SQL-2 (10.11.2026) — « Nachrichteninfo » d'un groupe Team :
//  un membre SORTI du groupe restait « offen » (pas encore lu) pour toujours.
//
//  team_gruppe_nachricht_info (20261109112100) ne regardait pas ausgetreten_am
//  (20261108260200). 20261110110300 : « offen » = membres actuels ; « gelesen »
//  garde celui qui a lu avant de sortir ; sorti avant le message = jamais compté.
//  Monde team-t2k (PGlite), tout est inventé. `AUDIT2_OHNE=1` : sans la
//  migration, ① et ③ sont rouges.
// ============================================================
import process from "node:process";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN } from "../team-t2k/_welt.js";

const MIGRATION = "20261110110300_audit2_gruppe_nachricht_info_ohne_ausgetretene.sql";
const OHNE = process.env.AUDIT2_OHNE === "1";
const id = (n) => KONTEN[n].sub;
let db, g;
const r1 = (wer, sql, p = []) => als(db, wer, () => db.query(sql, p)).then((x) => x.rows[0].r, (e) => e.code);
const info = (wer, mid) => r1(wer, "select public.team_gruppe_nachricht_info($1) r", [mid]);
const senden = (wer, mid, text) => r1(wer, "select public.team_gruppe_senden($1, $2, $3, false) r", [g, mid, text]);
const gelesen = (wer) => r1(wer, "select public.team_gruppe_gelesen_setzen($1) r", [g]);
const namen = (l) => (l || []).map((x) => x.name).sort();
const kurz = () => new Promise((f) => setTimeout(f, 15));

beforeAll(async () => {
  db = await weltAufbauen({ ohne: OHNE ? [MIGRATION] : [] });
  g = (await als(db, "tom", () => db.query("select public.team_gruppe_anlegen('Audit2 Nord', 'allgemein', $1) r", [[id("anna"), id("eva")]]))).rows[0].r;
}, 600000);
afterAll(async () => { await db?.close(); });

describe("audit2 SQL-2 · qui a quitté le groupe n'est plus attendu", () => {
  it("① Eva quitte le groupe sans avoir lu : elle n'est plus « offen »", async () => {
    await senden("tom", "a2i_001", "Abfahrt Freitag 6 Uhr");
    expect(namen((await info("tom", "a2i_001")).offen)).toEqual(["Anna Arndt", "Eva Einsatz"]);
    await kurz();
    expect(await r1("eva", "select public.team_gruppe_verlassen($1) r", [g])).toBe(true);
    const r = await info("tom", "a2i_001");
    expect(namen(r.offen), "Eva n'a plus accès au groupe : elle ne lira jamais").toEqual(["Anna Arndt"]);
    expect(namen(r.gelesen)).toEqual([]);
  });

  it("② Anna lit puis quitte : elle reste « gelesen » (elle a lu)", async () => {
    await gelesen("anna");
    await kurz();
    expect(await r1("anna", "select public.team_gruppe_verlassen($1) r", [g])).toBe(true);
    const r = await info("tom", "a2i_001");
    expect(namen(r.gelesen)).toEqual(["Anna Arndt"]);
    expect(namen(r.offen)).toEqual([]);
  });

  it("③ un message envoyé APRÈS les départs : personne n'est attendu, personne n'a lu", async () => {
    await kurz();
    await senden("tom", "a2i_002", "Nachtrag: Treffpunkt Tor 3");
    const r = await info("tom", "a2i_002");
    expect(namen(r.offen), "les anciens membres ne sont pas destinataires").toEqual([]);
    expect(namen(r.gelesen)).toEqual([]);
  });

  it("④ les gardes n'ont pas bougé : un ancien membre n'a plus la lecture, anon jamais", async () => {
    expect(await info("eva", "a2i_001")).toBe("42501");
    const p = (await db.query(`select has_function_privilege('anon', p.oid, 'EXECUTE') n, has_function_privilege('authenticated', p.oid, 'EXECUTE') a
                                 from pg_proc p where p.proname = 'team_gruppe_nachricht_info'`)).rows;
    expect(p).toEqual([{ n: false, a: true }]);
  });
});
