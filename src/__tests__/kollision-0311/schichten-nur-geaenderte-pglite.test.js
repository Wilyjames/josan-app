// ============================================================
//  KOLLISION 03.11.2026 — Audit prod du 01.11. : 867 updates « schichten »
//  sur 77 lignes, 380 « schicht.version_erhoeht ». Mesuré : un Kasten par
//  transaction (les Kästen non touchés ne bougent pas), mais taper le titre
//  d'un Kasten re-pointait TOUS ses jours vers une Baustelle neuve à chaque
//  sauvegarde (version + 1 ×7, Baustelle orpheline).
//  Migration : 20261103120600_kollision_plan_baustelle_mitnehmen.sql.
//
//  ① semaine relue et réécrite sans changement → 0 update, 0 saut de version ;
//  ② une case changée → 1 update (une seule Schicht), aucune version ;
//  ③ titre tapé lettre par lettre → seul le jour tapé change, aucune version,
//    aucune Baustelle neuve après la première ;   ROUGE SANS LE FIX
//  ④ Baustelle établie (ancienne) renommée → comme avant : Baustelle neuve,
//    jours re-pointés, version + 1 (un vrai changement de chantier) ;
//  ⑤ Baustelle neuve portée aussi par un autre Kasten → jamais renommée.
//  ROUGE SANS LE FIX : KOLLISION_0311_OHNE=1 (la base sans 120600) → ③ rouge.
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import process from "node:process";
import { r32Base } from "../w4/_r32.js";

const MIGRATION = "20261103120600_kollision_plan_baustelle_mitnehmen.sql";
const OHNE = process.env.KOLLISION_0311_OHNE === "1";
const ADMIN = "00000000-0000-4000-8000-0000000e0311";
const MONDAY = "2026-11-16";

const zelle = (p, d) => ["07:00-16:00", `Kunde ${p}`, `A-${p}${d}`, "", "", "", "", "", "", "", "", "", "", `sid-${p}-${d}`];
const kasten = (p, titel = `Baustelle ${p}`) => ({ t: Array.from({ length: 7 }, (_, d) => (d === 0 ? titel : "")), a: "",
  d: Array.from({ length: 7 }, (_, d) => zelle(p, d)),
  p: [Array.from({ length: 7 }, () => ["Helfer", `Person ${p}`, ""])], m: [] });

let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
async function alsAdmin(fn) {
  await db.query("select set_config('request.jwt.claims', $1, false)",
    [JSON.stringify({ sub: ADMIN, user_role: "administrator", role: "authenticated" })]);
  await db.exec("set role authenticated");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const lesen = (t) => alsAdmin(async () => (await q("select public.plan_woche_lesen($1) r", [t]))[0].r);
const schreiben = (t, woche, gelesen) => alsAdmin(async () =>
  (await q("select public.plan_woche_schreiben($1, $2, $3) r", [t, JSON.stringify(woche), gelesen ? JSON.stringify(gelesen) : null]))[0].r);
async function nochmal(t, fn = (w) => w) {
  const l = await lesen(t);
  const r = await schreiben(t, fn(structuredClone(l.woche)), l.gelesen);
  expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
  return r;
}
/** Les mises à jour de schichten comptées par un témoin posé par le banc. */
async function zaehlen(fn) {
  await q("truncate _k0311_updates");
  await fn();
  return (await q("select count(*)::int n, count(*) filter (where version_neu <> version_alt)::int versionen, count(distinct schicht)::int zeilen from _k0311_updates"))[0];
}
const schichtenVon = (t) => q(`select s.wochentag, s.baustelle_id, s.version from public.schichten s
  join public.plan_wochen w on w.id = s.woche_id where w.tag = $1 order by s.block_index, s.wochentag`, [t]);
const baustellenAnzahl = async () => (await q("select count(*)::int n from public.baustellen"))[0].n;

beforeAll(async () => {
  db = await r32Base(OHNE ? { ohne: [MIGRATION] } : undefined);
  await db.query("insert into auth.users (id, email) values ($1, $2) on conflict do nothing", [ADMIN, "admin.k0311@test"]);
  await db.query("insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', 'master') on conflict (id) do nothing",
    [ADMIN, "admin.k0311@test"]);
  await db.exec(`
    create table public._k0311_updates (schicht uuid, version_alt int, version_neu int);
    grant all on public._k0311_updates to authenticated;
    create or replace function public._k0311_zaehler() returns trigger language plpgsql security definer set search_path = public as $$
    begin insert into public._k0311_updates values (new.id, old.version, new.version); return new; end $$;
    create trigger trg_zz_k0311 after update on public.schichten for each row execute function public._k0311_zaehler();`);
}, 300000);
afterAll(async () => { if (db) await db.close(); });

describe("kollision 0311 · plan_woche_schreiben n'écrit que les cases changées", () => {
  it("① sans changement : 0 update, 0 version", async () => {
    const T = "2026-W47a";
    expect((await schreiben(T, { monday: MONDAY, blocks: [kasten("A"), kasten("B")] }, null)).ok).toBe(true);
    const z = await zaehlen(async () => { for (let i = 0; i < 3; i++) await nochmal(T); });
    expect(z).toEqual({ n: 0, versionen: 0, zeilen: 0 });
  }, 120000);

  it("② une case changée : 1 update, sur une seule Schicht", async () => {
    const T = "2026-W47b";
    expect((await schreiben(T, { monday: MONDAY, blocks: [kasten("A"), kasten("B")] }, null)).ok).toBe(true);
    const z = await zaehlen(() => nochmal(T, (w) => { w.blocks[1].d[3][1] = "Kunde neu"; return w; }));
    expect(z).toEqual({ n: 1, versionen: 0, zeilen: 1 });
  }, 120000);

  it("③ titre tapé lettre par lettre : seul le jour tapé change, aucune version, aucune Baustelle neuve", async () => {
    const T = "2026-W47c";
    expect((await schreiben(T, { monday: MONDAY, blocks: [kasten("A", "B"), kasten("Z")] }, null)).ok).toBe(true);
    const vorher = await schichtenVon(T);
    const nB = await baustellenAnzahl();
    let gesamt = { n: 0, versionen: 0 };
    for (const titel of ["Ba", "Bah", "Bahn", "Bahnh", "Bahnhof"]) {
      const z = await zaehlen(() => nochmal(T, (w) => { w.blocks[0].t[0] = titel; return w; }));
      gesamt = { n: gesamt.n + z.n, versionen: gesamt.versionen + z.versionen };
    }
    expect(gesamt, "un update par lettre (le jour tapé), aucun saut de version").toEqual({ n: 5, versionen: 0 });
    expect(await baustellenAnzahl(), "aucune Baustelle de préfixe").toBe(nB);
    const nach = await schichtenVon(T);
    expect(nach.map((s) => s.baustelle_id)).toEqual(vorher.map((s) => s.baustelle_id));
    const b = (await q(`select b.name, b.source_key from public.plan_bloecke pb join public.plan_wochen w on w.id = pb.woche_id
      join public.baustellen b on b.id = pb.baustelle_id where w.tag = $1 and pb.block_index = 0`, [T]))[0];
    expect(b).toEqual({ name: "Bahnhof", source_key: (await q("select public.baustelle_schluessel('Bahnhof', null) k"))[0].k });
  }, 120000);

  it("④ Baustelle établie renommée : Baustelle neuve, jours re-pointés (comme avant)", async () => {
    const T = "2026-W47d";
    expect((await schreiben(T, { monday: MONDAY, blocks: [kasten("A", "Rathaus Alt")] }, null)).ok).toBe(true);
    await q(`update public.baustellen set created_at = now() - interval '2 hours' where source_key = public.baustelle_schluessel('Rathaus Alt', null)`);
    const nB = await baustellenAnzahl();
    const z = await zaehlen(() => nochmal(T, (w) => { w.blocks[0].t[0] = "Rathaus Neu"; return w; }));
    expect(z.n).toBe(7);
    expect(z.versionen).toBe(7);
    expect(await baustellenAnzahl()).toBe(nB + 1);
    expect((await q(`select count(*)::int n from public.baustellen where source_key = public.baustelle_schluessel('Rathaus Alt', null)`))[0].n).toBe(1);
  }, 120000);

  it("⑤ Baustelle neuve portée par un autre Kasten : jamais renommée", async () => {
    const T = "2026-W47e";
    expect((await schreiben(T, { monday: MONDAY, blocks: [kasten("A", "Gemeinsam"), kasten("B", "Gemeinsam")] }, null)).ok).toBe(true);
    const nB = await baustellenAnzahl();
    const z = await zaehlen(() => nochmal(T, (w) => { w.blocks[0].t[0] = "Gemeinsam 2"; return w; }));
    expect(z.versionen).toBe(7);
    expect(await baustellenAnzahl()).toBe(nB + 1);
    expect((await q(`select count(*)::int n from public.baustellen where source_key = public.baustelle_schluessel('Gemeinsam', null)`))[0].n).toBe(1);
  }, 120000);
});
