// P3 (23.12.2026) — 20261223420000 sur PGlite, avec la vraie table et les vraies portes des ordres (20261217120400) ; seules la
// garde du bureau et la lecture du niveau sont des bouchons. Données inventées.
import fs from "node:fs";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
const lies = (f) => fs.readFileSync(f, "utf8");
const MIG = "supabase/migrations/20261223420000_vernetzung_auftrag_reservieren.sql";
const INV = "supabase/rollback/20261223420000_vernetzung_auftrag_reservieren_inverse.sql";
let db; const q = async (s, p) => (await db.query(s, p)).rows;
const ruf = async (s, p) => { try { return (await q(s, p))[0].r; } catch (e) { return e.code; } };
const reservieren = (id) => ruf("select public.zwilling_auftrag_reservieren($1) r", [id]);
beforeAll(async () => {
  db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role;
    create table public.app_config (key text primary key, value jsonb);
    insert into public.app_config values ('read_from', '{"concept:vernetzung_1217":"an","vernetzung:ausfuehrer_1217":"an"}');
    create table public.buero (an boolean); insert into public.buero values (true);
    create function public.zwilling_regler_garde() returns uuid language plpgsql stable as $$ begin
      if not (select an from public.buero) then raise exception 'Nur für das Büro' using errcode = '42501'; end if; return '00000000-0000-0000-0000-000000000001'::uuid; end $$;
    create function public.vernetzung_stufe(text, text, text, text, text, int) returns jsonb language sql as $$ select '{"wirksam":4}'::jsonb $$;`);
  await db.exec(lies("supabase/migrations/20261217120400_vernetzung_auftraege.sql"));
  await db.exec(lies(MIG)); await db.exec(lies(MIG));   // rejouable
}, 60000);
afterAll(async () => { if (db) await db.close(); });
const neu = async (k) => (await ruf("select public.zwilling_auftrag_anlegen('g', 'a', null, '{}'::jsonb, 4, $1) r", [k])).id;

describe("P3 · zwilling_auftrag_reservieren", () => {
  it("avant l'échéance : refus ; après : UN poste ; libre à nouveau après 5 min ; exécuté : refus", async () => {
    const id = await neu("k1"); expect(await reservieren(id)).toBe("22023");
    await q("update public.zwilling_auftraege set einspruch_bis = now() - interval '1 minute'"); await q("select public.vernetzung_tick()");
    expect(await reservieren(id)).toMatchObject({ id, status: "faellig" }); expect(await reservieren(id)).toBe("22023");
    await q("update public.zwilling_auftraege set reserviert_bis = now() - interval '1 second'"); expect(await reservieren(id)).toMatchObject({ id });
    expect(await ruf("select public.zwilling_auftrag_erledigt($1, true, '{}'::jsonb) r", [id])).toMatchObject({ status: "ausgefuehrt" });
    expect(await reservieren(id)).toBe("22023"); expect(await reservieren("00000000-0000-0000-0000-0000000000ff")).toBe("22023");
  });
  it("hors bureau 42501, exécuteurs AUS 55000 ; anon n'a pas la porte", async () => {
    await q("update public.buero set an = false"); expect(await reservieren(await q("select id from public.zwilling_auftraege").then((r) => r[0].id))).toBe("42501"); await q("update public.buero set an = true");
    await q("update public.app_config set value = value - 'vernetzung:ausfuehrer_1217'"); expect(await reservieren("00000000-0000-0000-0000-0000000000ff")).toBe("55000");
    expect(await q("select has_function_privilege('anon', 'public.zwilling_auftrag_reservieren(uuid)', 'execute') a, has_function_privilege('authenticated', 'public.zwilling_auftrag_reservieren(uuid)', 'execute') b")).toEqual([{ a: false, b: true }]);
  });
  it("inverse : la porte et les colonnes partent, les ordres restent", async () => {
    await db.exec(lies(INV)); await db.exec(lies(INV));
    expect((await q("select to_regprocedure('public.zwilling_auftrag_reservieren(uuid)') p"))[0].p).toBe(null);
    expect((await q("select count(*)::int n from public.zwilling_auftraege"))[0].n).toBe(1);
  });
});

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
    await db.exec(lies(I2)); expect(await stand()).toEqual(vor);
    await q("update public.zwilling_ablauf_stufe set stufe = 2, gesetzt_von = gen_random_uuid() where ablauf_id = $1", [N]);
    await db.exec(lies(M2)); expect(await stufen()).toEqual({ [N]: 2, [P]: 3, x: 2 });
  });
});
