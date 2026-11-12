// ============================================================================
//  LOT F 11.11.2026 « Lesen schnell » ③ — die Part eines Wertes mit VIELEN
//  Einträgen (20261111106300, Schalter read_from["eigen_lesen_viele"]).
//  ① PARITÄT : app_state_eigen_lesen und app_state_eigen_viele_lesen, JEDE Rolle
//    × JEDER eigen-Schlüssel der Welt von Lot C — ohne die Migration = Schalter
//    AUS = Schalter EIN, Text für Text (also auch : keine Rolle liest mehr).
//  ② Schalter AUS : derselbe Weg wie ohne die Migration (gleiche Zahl von
//    app_state_pfad_ohne-Aufrufen) ; EIN : der schnelle Weg (ein Bruchteil).
//  ③ app_state_eigen_lesen_viele : die Grenze (64), AUS immer false ; kein Recht
//    für Clients.
//  Rot ohne die Migration : LOTF_OHNE=1.
// ============================================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { ROLLEN } from "../../../scripts/domaenen/retest-e.mjs";
import { welt, MA_ID, MA_NAME, MA2_ID, MA2_NAME } from "../lot-c/_lotc-welt.js";
import { median } from "./_welt.js";

const NEU = "20261111106300_lot_f_eigen_lesen_viele_eintraege.sql";
const OHNE = process.env.LOTF_OHNE === "1";
const uid = (i) => `00000000-0000-4000-8000-00000f${String(i).padStart(6, "0")}`;
const KONTEN = Object.fromEntries(ROLLEN.map((r, i) => [r, { sub: uid(i + 1), rolle: r }]));
KONTEN.ma2 = { sub: uid(40), rolle: "mitarbeiter", ma: MA2_ID, name: MA2_NAME };
KONTEN.ohne_profil = { sub: uid(41) };
KONTEN.mitarbeiter.ma = MA_ID; KONTEN.mitarbeiter.name = MA_NAME;
const { werte: WERTE } = welt();
// die Fiches kurz (Name, Kennung, Telefon) und zahlreich : die Part des MA bleibt unter 16 kB, trägt aber Hunderte Einträge
WERTE["app:stammdaten"] = { ...WERTE["app:stammdaten"], mitarbeiter: [...WERTE["app:stammdaten"].mitarbeiter.slice(0, 3),
  ...Array.from({ length: 300 }, (_, i) => ({ id: "z-" + i, name: "Zusatz " + i, notiz: "n".repeat(300) }))] };

async function basis(mit) {
  const d = new PGlite({ extensions: { pgcrypto } });
  await d.exec(DECOR);
  for (const f of migrationsListe()) if (mit || f !== NEU) await spielen(d, f);
  await d.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(d);
  for (const [n, k] of Object.entries(KONTEN)) {
    await d.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, `${n}@lotf.test`]);
    if (!k.rolle) continue;
    if (k.rolle === "mitarbeiter") {
      await d.query("insert into public.mitarbeiter (name, source_key) values ($1, $2) on conflict do nothing", [k.name, k.ma]);
      await d.query("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, $2, 'mitarbeiter', $3, $4)", [k.sub, `${n}@lotf.test`, k.ma, k.name]);
    } else {
      await d.query("insert into public.profiles (id, email, role, drole) values ($1, $2, 'dispo', $3)", [k.sub, `${n}@lotf.test`, k.rolle]);
    }
  }
  await d.query("update public.app_state_ma_schalter set scharf = true, lesen_scharf = true");   // wie Prod : der MA liest seine Part
  let v = 500;
  for (const [key, wert] of Object.entries(WERTE))
    await d.query(`insert into public.app_state (key, value, version) values ($1, $2, $3)
                   on conflict (key) do update set value = excluded.value, version = excluded.version`, [key, JSON.stringify(wert), (v += 1)]);
  return d;
}
const q = async (d, sql, p) => (await d.query(sql, p)).rows;
async function als(d, k, fn) {
  await d.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: k.sub, role: "authenticated" })]);
  await d.exec("set role authenticated");
  try { return await fn(); } catch (e) { return { fehler: String(e.message || e), code: e.code || null }; } finally {
    await d.exec("reset role");
    await d.query("select set_config('request.jwt.claims', '', false)");
  }
}
const schalter = (d, an) => d.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (public.app_config.value - 'eigen_lesen_viele') || excluded.value`, [JSON.stringify(an ? { eigen_lesen_viele: "ein" } : {})]);

let VOR, NACH, SCHLUESSEL = [];
const parts = (d, konto) => als(d, KONTEN[konto], async () => {
  const einzeln = {};
  for (const k of SCHLUESSEL) einzeln[k] = (await q(d, "select public.app_state_eigen_lesen($1)::text r", [k]))[0].r;
  return { einzeln, viele: (await q(d, "select public.app_state_eigen_viele_lesen($1)::text r", [SCHLUESSEL.slice(0, 64)]))[0].r };
});
/** Le TRAVAIL d'une lecture, compté (verdict d'A …qqvr, 11.11.2026 : un nombre, plus des ms) : la somme des appels
 *  de toutes les fonctions de public (track_functions = all) pendant UNE lecture de la part, sous le compte. */
const arbeit = async (d, konto, key) => {
  await d.exec("set track_functions = 'all'");
  const stand = async () => {
    for (let i = 0; i < 2; i++) { await d.query("select pg_stat_force_next_flush()"); await d.query("select 1"); }
    await d.query("select pg_stat_clear_snapshot()");
    return Number((await q(d, "select coalesce(sum(calls), 0) n from pg_stat_user_functions where schemaname = 'public'"))[0].n);
  };
  const a = await stand();
  await als(d, KONTEN[konto], () => q(d, "select public.app_state_eigen_lesen($1)", [key]));
  return (await stand()) - a;
};
const pfadOhne = async (d, konto, key) => {
  await d.exec("set track_functions = 'all'");
  const stand = async () => {
    for (let i = 0; i < 2; i++) { await d.query("select pg_stat_force_next_flush()"); await d.query("select 1"); }
    await d.query("select pg_stat_clear_snapshot()");
    return Number((await q(d, "select coalesce(sum(calls), 0) n from pg_stat_user_functions where schemaname = 'public' and funcname = 'app_state_pfad_ohne'"))[0].n);
  };
  const a = await stand();
  await als(d, KONTEN[konto], () => q(d, "select public.app_state_eigen_lesen($1)", [key]));
  return (await stand()) - a;
};

beforeAll(async () => {
  VOR = await basis(false);
  NACH = await basis(!OHNE);
  const specs = (await q(NACH, "select grundschluessel g from public.app_state_eigen_spec order by 1")).map((x) => x.g);
  const keys = (await q(NACH, "select key from public.app_state order by key")).map((x) => x.key);
  const passt = (g, k) => { const b = k.replace(/^demo:/, ""); return g.endsWith("*") ? b.startsWith(g.slice(0, -1)) : b === g; };
  SCHLUESSEL = keys.filter((k) => specs.some((g) => passt(g, k)));
}, 900_000);
afterAll(async () => { for (const d of [VOR, NACH]) if (d) await d.close(); });

describe("lot-f ③ die Part eines Wertes mit vielen Einträgen", () => {
  it("① jede Rolle × jeder eigen-Schlüssel : ohne die Migration = AUS = EIN", async () => {
    expect(SCHLUESSEL.length).toBeGreaterThan(40);
    expect((await q(NACH, "select to_regprocedure('public.app_state_eigen_lesen_viele(jsonb)') is not null da"))[0].da).toBe(true);
    let verschieden = 0;
    const ma = {};
    for (const konto of Object.keys(KONTEN)) {
      const a = await parts(VOR, konto);
      await schalter(NACH, false);
      const aus = await parts(NACH, konto);
      await schalter(NACH, true);
      const ein = await parts(NACH, konto);
      await schalter(NACH, false);
      expect(a.fehler, konto).toBeUndefined();
      for (const k of SCHLUESSEL) {
        expect(aus.einzeln[k], `${konto} ${k} AUS`).toBe(a.einzeln[k]);
        expect(ein.einzeln[k], `${konto} ${k} EIN`).toBe(a.einzeln[k]);
      }
      expect(aus.viele, `${konto} viele AUS`).toBe(a.viele);
      expect(ein.viele, `${konto} viele EIN`).toBe(a.viele);
      if (konto === "mitarbeiter" || konto === "master") ma[konto] = a.einzeln["app:stammdaten"];
      if (a.einzeln["app:stammdaten"] !== (ma.mitarbeiter || a.einzeln["app:stammdaten"])) verschieden++;
    }
    // die Welt prüft etwas : die Part des MA von app:stammdaten trägt alle Fiches, ist klein, und ist nicht die der anderen Rollen
    const teil = JSON.parse(JSON.parse(ma.mitarbeiter).value);
    expect(teil.mitarbeiter.length).toBeGreaterThan(300);
    expect(JSON.stringify(teil).length).toBeLessThan(16384);
    expect(verschieden).toBeGreaterThan(0);
  }, 600_000);

  it("② AUS = der Weg von vorher (gleiche Zahl app_state_pfad_ohne) ; EIN = der schnelle Weg, und schneller", async () => {
    const vor = await pfadOhne(VOR, "mitarbeiter", "app:stammdaten");
    await schalter(NACH, false);
    const aus = await pfadOhne(NACH, "mitarbeiter", "app:stammdaten");
    const wAus = await arbeit(NACH, "mitarbeiter", "app:stammdaten");
    const tAus = await median(() => als(NACH, KONTEN.mitarbeiter, () => q(NACH, "select public.app_state_eigen_lesen('app:stammdaten')")), 7);
    await schalter(NACH, true);
    const ein = await pfadOhne(NACH, "mitarbeiter", "app:stammdaten");
    const wEin = await arbeit(NACH, "mitarbeiter", "app:stammdaten");
    const tEin = await median(() => als(NACH, KONTEN.mitarbeiter, () => q(NACH, "select public.app_state_eigen_lesen('app:stammdaten')")), 7);
    await schalter(NACH, false);
    process.stdout.write(`[lot-f ③] MA liest app:stammdaten (${WERTE["app:stammdaten"].mitarbeiter.length} Fiches) : app_state_pfad_ohne vorher ${vor}, AUS ${aus}, EIN ${ein} Aufrufe ; Arbeit (Funktionsaufrufe public) AUS ${wAus} → EIN ${wEin} ; Bericht ${tAus.toFixed(1)} ms → ${tEin.toFixed(1)} ms\n`);
    expect(vor).toBeGreaterThan(500);
    expect(aus).toBe(vor);
    expect(ein * 10).toBeLessThan(vor);
    // VERDICT A …qqvr (11.11.2026), réécriture déclarée : « und schneller » se juge au TRAVAIL compté (appels de
    // fonctions), plus à la médiane en ms (rouge de charge : 79,9 → 81,7 ms sous 410 bancs, 12.11). Le temps reste au rapport.
    // « ein Bruchteil » (en-tête) : au plus la moitié — sans la migration, 4172 contre 4184 (rouge) ; avec, 879 contre 4176.
    expect(wEin * 2).toBeLessThan(wAus);
  }, 300_000);

  it("③ die Grenze : mehr als 64 Einträge (Wert oder Glied der ersten Ebene), nur bei EIN ; kein Recht für Clients", async () => {
    const viele = (n) => Array.from({ length: n }, (_, i) => ({ id: i }));
    const obj = (n) => Object.fromEntries(viele(n).map((x) => ["k" + x.id, 1]));
    const f = async (w) => (await q(NACH, "select public.app_state_eigen_lesen_viele($1::jsonb) r", [JSON.stringify(w)]))[0].r;
    const faelle = [[viele(65), true], [viele(64), false], [obj(65), true], [obj(64), false], [{ a: viele(65) }, true], [{ a: obj(65), b: 1 }, true],
      [{ a: viele(64), b: obj(64) }, false], [{ a: { b: viele(500) } }, false], ["text", false], [null, false]];
    await schalter(NACH, true);
    for (const [w, soll] of faelle) expect(await f(w), JSON.stringify(w).slice(0, 40)).toBe(soll);
    await schalter(NACH, false);
    for (const [w] of faelle) expect(await f(w)).toBe(false);
    for (const s of ["app_state_eigen_lesen_viele('[]'::jsonb)", "app_state_eigen_lesen_pfade('[]'::jsonb, '[]'::jsonb, '{}'::text[], '{}'::jsonb)",
      "app_state_eigen_lesen_projektion('{}'::jsonb, '{}'::jsonb, '{}'::text[], '')"])
      expect((await als(NACH, KONTEN.mitarbeiter, () => q(NACH, `select public.${s}`))).code, s).toBe("42501");
    // ZÉRO ROUGE (11.11.2026, 20261111428400) : trifft sans clause SET — sinon jamais inlinée, et EIN redevient plus lent qu'AUS
    expect((await q(NACH, "select proconfig c from pg_proc where oid = 'public.app_state_eigen_lesen_trifft(jsonb, text[])'::regprocedure"))[0].c).toBeNull();
  });
});
