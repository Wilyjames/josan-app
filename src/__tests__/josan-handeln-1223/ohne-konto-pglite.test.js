// S2-HANDELN 23.12.2026 : wer kein Konto hat, steht vor dem Ja da, nach derselben Regel wie beim Senden. Alles ERFUNDEN, Welt von T2-k.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, als, eins, KONTEN } from "../team-t2k/_welt.js";

const M = "supabase/migrations/20261223306000_josan_ohne_konto_1223.sql", I = "supabase/rollback/20261223306000_josan_ohne_konto_1223_inverse.sql";
let db;
const AN = () => [KONTEN.ben.sub, KONTEN.anna.sub, KONTEN.eva.sub, "ma:gibt-es-nicht", "00000000-0000-4000-8000-00000000dead", "quatsch", " "];
const ohne = (wer, an) => als(db, wer, () => eins(db, "select public.team_anforderung_ohne_konto($1::text[]) as r", [an])).then((x) => x.r);
const da = () => eins(db, "select count(*)::int as n from pg_proc where proname = 'team_anforderung_ohne_konto'").then((x) => x.n);
beforeAll(async () => { db = await weltAufbauen(); await db.exec(fs.readFileSync(M, "utf8")); }, 600_000);
afterAll(async () => { await db?.close(); });

describe("team_anforderung_ohne_konto", () => {
  it("dieselbe Liste wie « ohne_konto » beim Senden, für jeden Empfänger, auch über den Schlüssel « ma: »", async () => {
    const ma = (await db.query("select mitarbeiter_id as k from public.profiles where nullif(mitarbeiter_id, '') is not null")).rows.map((x) => `ma:${x.k}`), an = [...AN(), ...ma]; expect(ma.length).toBeGreaterThan(0);
    const vor = await ohne("tom", an), r = (await als(db, "tom", () => eins(db, "select public.team_anforderung_stellen('ok1', 'ln_anfordern', now() + interval '5 hours', $1::text[]) as r", [an]))).r;
    expect(vor).toEqual(r.ohne_konto); expect(vor).toContain("ma:gibt-es-nicht"); expect(vor).not.toContain(KONTEN.ben.sub);
  });
  it("wer nicht senden darf, liest auch nicht ; es wird nichts geschrieben", async () => {
    const n = () => eins(db, "select (select count(*) from public.notifications)::int + (select count(*) from public.team_anforderung)::int as n").then((x) => x.n), n0 = await n();
    await expect(ohne("ben", AN())).rejects.toMatchObject({ code: "42501" }); await ohne("tom", AN()); expect(await n()).toBe(n0);
    await expect(ohne("tom", Array.from({ length: 201 }, (_, i) => `ma:x${i}`))).rejects.toMatchObject({ code: "22023" });
    expect((await eins(db, "select has_function_privilege('anon', 'public.team_anforderung_ohne_konto(text[])', 'execute') as r")).r).toBe(false);
  });
  it("hin, zurück, wieder hin", async () => { await db.exec(fs.readFileSync(I, "utf8")); expect(await da()).toBe(0); await db.exec(fs.readFileSync(M, "utf8")); await db.exec(fs.readFileSync(M, "utf8")); expect(await da()).toBe(1); });
});
