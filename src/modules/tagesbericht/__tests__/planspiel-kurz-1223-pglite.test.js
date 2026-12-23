// C2-ANSCHLUSS-PLAN lot 3 (23.12.2026) — 20261223154000 : fait et prévu des Tagesberichte pour la ville (toutes les migrations sous PGlite). Comptes et textes INVENTÉS.
//  ① la Leitung lit ; ② Büro et Mitarbeiter : 42501 ; ③ un jour krank ou Urlaub n'est pas rendu, aucun statut ne sort ; ④ bornes ; ⑤ STABLE, droits ; ⑥ inverse, puis de nouveau.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, KONTEN } from "../../../__tests__/team-t2k/_welt.js";
const MIG = "20261223154000_planspiel_tagesberichte_kurz_1223.sql", HIN = fs.readFileSync(`supabase/migrations/${MIG}`, "utf8"), HER = fs.readFileSync(`supabase/rollback/${MIG.replace(".sql", "_inverse.sql")}`, "utf8");
const F = "public.planspiel_tagesberichte_kurz_1223(integer)", LEITUNG = "00000000-0000-4000-8000-000012231540";
let db; const chef = null;
const alsLeitung = async (fn) => { await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: LEITUNG, role: "authenticated" })]); await db.exec("set role authenticated"); try { return await fn(); } finally { await db.exec("reset role"); } };
const lesen = (wer, n = 7) => (wer ? (f) => als(db, wer, f) : alsLeitung)(async () => { try { return (await db.query("select public.planspiel_tagesberichte_kurz_1223($1::int) r", [n])).rows[0].r; } catch (e) { return e.code; } });
beforeAll(async () => {
  db = await weltAufbauen({});
  await db.exec(`insert into public.app_config (key, value) values ('read_from', '{"tagesbericht:modul":"an"}'::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`);
  // eine Leitung, erfunden: die Welt hat keine
  await db.query("insert into auth.users (id, email) values ($1, 'leitung@uebung.test')", [LEITUNG]); await db.query("insert into public.profiles (id, email, role, drole, name, aktiv) values ($1, 'leitung@uebung.test', 'disposition', 'chefin', 'Leitung Übung', true)", [LEITUNG]);
  const th = "11111111-1111-4111-8111-111111111111";
  await db.exec(`insert into public.tagesbericht_funktionen (id, name) values ('uebung_1223', 'Übung') on conflict do nothing;
    insert into public.tagesbericht_themen (id, funktion_id, titel, gueltig_ab) values ('${th}', 'uebung_1223', 'Planung', '2020-01-01')`);
  const tag = async (n, status, erledigt, geplant) => { const id = (await db.query("insert into public.tagesbericht_tage (profil_id, datum, status) values ($1, public.tagesbericht_heute() + $2::int, $3) returning id", [KONTEN.tom.sub, n, status])).rows[0].id; await db.query("insert into public.tagesbericht_eintraege (tag_id, thema_id, erledigt, geplant) values ($1, $2, $3, $4)", [id, th, erledigt, geplant]); };
  await tag(-1, "buero", "Material gezählt", "Tor prüfen"); await tag(-2, "krank", "geheim eins", null); await tag(-3, "urlaub", null, "geheim zwei"); await tag(-20, "buero", "zu alt", null); await tag(0, "buero", null, "x".repeat(900));
}, 120000);
afterAll(async () => { if (db) await db.close(); });
describe("20261223154000", () => {
  it("① die Leitung liest Erledigt und Geplant, gekürzt, ohne Abwesenheit und ohne Status", async () => {
    const r = await lesen(chef), p = r.personen.find((x) => x.profil_id === KONTEN.tom.sub);
    expect(p.tage).toHaveLength(2); expect(p.tage[0].erledigt).toEqual([{ thema: "Planung", text: "Material gezählt" }]); expect(p.tage[0].geplant).toEqual([{ thema: "Planung", text: "Tor prüfen" }]); expect(p.tage[1].geplant[0].text).toHaveLength(400);
    expect(JSON.stringify(r)).not.toMatch(/geheim|zu alt|krank|urlaub|status/);
  });
  it("② Büro und Mitarbeiter: 42501", async () => { expect(await lesen("tom")).toBe("42501"); expect(await lesen("anna")).toBe("42501"); });
  it("③ Grenzen: 22023", async () => { for (const n of [0, 32, null]) expect(await lesen(chef, n)).toBe("22023"); });
  it("④ STABLE, nur für angemeldete Konten ; Rückweg, dann wieder hin", async () => {
    const a = async () => (await db.query(`select provolatile::text v, prosecdef s, proacl::text acl from pg_proc where oid = to_regprocedure('${F}')`)).rows[0], vor = await a();
    expect(vor.v).toBe("s"); expect(vor.s).toBe(true); expect(vor.acl).not.toMatch(/anon=|(^|[{,])=X/);
    await db.exec(HER); await db.exec(HER); expect(await a()).toBeUndefined(); await db.exec(HIN); await db.exec(HIN); expect(await a()).toEqual(vor);
  });
});
