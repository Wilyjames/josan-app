// P3 (23.12.2026) — 20261223421000 et 422000 sur PGlite : les niveaux du serveur pour l'automatisation des projets. Données inventées.
// La réservation d'un ordre (un seul poste l'exécute) est celle de Z5-SERVER, 20261223205000 : son banc est zwilling-einmal-1223-pglite.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
const lies = (f) => fs.readFileSync(f, "utf8");
let db; const q = async (s, p) => (await db.query(s, p)).rows;
beforeAll(async () => {
  db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role; create table public.app_config (key text primary key, value jsonb); insert into public.app_config values ('read_from', '{}');`);
}, 60000);
afterAll(async () => { if (db) await db.close(); });

describe("P3 · 20261223421000 : niveaux du serveur", () => {
  const M2 = "supabase/migrations/20261223421000_projekte_auto_stufen.sql"; const I2 = "supabase/rollback/20261223421000_projekte_auto_stufen_inverse.sql";
  const N = "projekte.ablauf.nachtragKreislauf"; const P = "D2.projektierung.pruefung";
  const stand = async () => ({ d: await q("select * from public.zwilling_ablauf_deckel order by 1"), s: await q("select * from public.zwilling_ablauf_stufe order by 1") });
  const stufen = async () => Object.fromEntries((await q("select ablauf_id, stufe from public.zwilling_ablauf_stufe")).map((r) => [r.ablauf_id, r.stufe]));
  it("clé AUS : rien ; AN : 3 → 4 et 4 → 3 ; un réglage humain n'est pas relevé ; l'inverse rend tout", async () => {
    await db.exec(`create table public.zwilling_ablauf_kette (ablauf_id text primary key, paie boolean not null default false);
      create table public.zwilling_ablauf_deckel (ablauf_id text primary key, deckel int not null, domaene text);
      create table public.zwilling_ablauf_stufe (ablauf_id text primary key, stufe int not null, quelle text not null, gesetzt_von uuid, gesetzt_am timestamptz not null default now(), grund text);
      create function public.vernetzung_auto_max_an() returns boolean language sql as $$ select coalesce((select value ->> 'vernetzung:auto_max_1217' = 'an' from public.app_config where key = 'read_from'), false) $$;
      insert into public.zwilling_ablauf_kette values ('${N}'), ('${P}'), ('x');
      insert into public.zwilling_ablauf_deckel values ('${N}', 3, 'projekte'), ('${P}', 4, 'projekte'), ('x', 2, 'plan');
      insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle) values ('${N}', 3, 'eigen'), ('${P}', 4, 'eigen'), ('x', 2, 'eigen');`);
    const vor = await stand();
    await db.exec(lies(M2)); expect(await stand()).toEqual(vor);
    await q(`update public.app_config set value = value || '{"vernetzung:auto_max_1217":"an"}'`);
    await db.exec(lies(M2)); await db.exec(lies(M2)); expect(await stufen()).toEqual({ [N]: 4, [P]: 3, x: 2 });
    const mit = await stand(); const M3 = "supabase/migrations/20261223422000_projekte_auto_los_stufe.sql"; const L = "projekte.ablauf.nachtragBeantragen";   // lot 2
    await q("insert into public.zwilling_ablauf_kette values ($1)", [L]); await db.exec(lies(M3)); await db.exec(lies(M3)); expect((await stufen())[L]).toBe(3);
    await db.exec(lies(M3.replace("migrations", "rollback").replace(".sql", "_inverse.sql"))); expect(await stand()).toEqual(mit);
    const M4 = "supabase/migrations/20261223423000_projekte_auto_aushang_stufe.sql"; const E = "D2.anschlaege.erinnern";   // lot 4 : 1 → 2
    await q("insert into public.zwilling_ablauf_kette values ($1)", [E]); await q("insert into public.zwilling_ablauf_deckel values ($1, 1, 'projekte')", [E]); await q("insert into public.zwilling_ablauf_stufe (ablauf_id, stufe, quelle) values ($1, 1, 'eigen')", [E]);
    const vor4 = await stand(); await db.exec(lies(M4)); await db.exec(lies(M4)); expect((await stufen())[E]).toBe(2);
    await db.exec(lies(M4.replace("migrations", "rollback").replace(".sql", "_inverse.sql"))); expect(await stand()).toEqual(vor4);
    await q("delete from public.zwilling_ablauf_deckel where ablauf_id = $1", [E]); await q("delete from public.zwilling_ablauf_stufe where ablauf_id = $1", [E]); await q("delete from public.zwilling_ablauf_kette where ablauf_id = $1", [E]);
    await db.exec(lies(I2)); expect(await stand()).toEqual(vor);
    await q("update public.zwilling_ablauf_stufe set stufe = 2, gesetzt_von = gen_random_uuid() where ablauf_id = $1", [N]);
    await db.exec(lies(M2)); expect(await stufen()).toEqual({ [N]: 2, [P]: 3, x: 2 });
  });
});
