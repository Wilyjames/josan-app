// ============================================================
//  NUIT 21.11.2026 (M8.fuhrpark, n°178, décision 8A) — la porte serveur fuhrpark_schaden_melden et la garde
//  fuhrpark_schaden_genutzt ne lisaient pas les Fahrten saisies à la main (state:fahrgemeinschaft.fahrten).
//  Sous la clé neuve fuhrpark:schaden_handfahrt_zaehlt_1121 (lue dans app_config.read_from, « an » seul allume),
//  le conducteur (fahrerId) et le passager (mitfahrer[].maId) d'une Handfahrt ont « utilisé » le véhicule.
//  Harnais de t02-schaden-pglite (PGlite, toutes les migrations, sous RLS). DONNÉES INVENTÉES.
//  ① clé éteinte : conducteur et passager refusés 42501, rien écrit (l'app d'hier) ;
//  ② clé allumée : conducteur accepté, passager accepté, tiers refusé ;
//  ③ garde de l'écriture directe (interrupteur séparé EIN) : idem ;
//  ④ la règle appelée seule, clé éteinte puis allumée ; ⑤ témoin des cartes côté serveur.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__m8HfRest || (globalThis.__m8HfRest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
const { G } = globalThis.__m8HfRest || (globalThis.__m8HfRest = await import("../w4/_pglite-rest.js"));

const FAHRER_U = "00000000-0000-4000-8000-000000112101";
const MIT_U = "00000000-0000-4000-8000-000000112102";
const DRITTER_U = "00000000-0000-4000-8000-000000112103";
const KEY = "state:fuhrpark";
const admin = async (text, p) => {
  await G.db.exec("reset role");
  await G.db.query("select set_config('request.jwt.claims', '', false)");
  return (await G.db.query(text, p)).rows;
};
const stand = async () => (await admin("select value, version from public.app_state where key = $1", [KEY]))[0];
const FP = () => ({ fahrzeuge: [{ id: "fz-fg", kennzeichen: "N-21 1", name: "FG Sprinter" }], zuordnungen: [], ereignisse: [], protokolle: [] });
// La forme RÉELLE d'une Fahrgemeinschaft confirmée (fahrgemeinschaft/repository.js, bestaetigen).
// La forme RÉELLE d'une Fahrt saisie à la main (fahrgemeinschaft/repository.js, anlegen + einsteigen).
const FAHRTEN = () => ({ fahrten: [{ id: "f-1", datum: "2026-11-20", baustelle: "Bank-Baustelle", zielOrt: "Bank-Baustelle", fahrzeugId: "fz-fg",
  fahrerId: "ma-fahrer", fahrerName: "Fahrer Muster", plaetze: 4, mitfahrer: [{ maId: "ma-mit", name: "Mit Muster" }] }] });
const CLE = "fuhrpark:schaden_handfahrt_zaehlt_1121";
const wert = (v) => admin(`update public.app_config set value = coalesce(value, '{}'::jsonb) || jsonb_build_object($1::text, $2::jsonb) where key = 'read_from'`, [CLE, JSON.stringify(v)]);
const an = (cle, ein) => admin(ein
  ? `update public.app_config set value = coalesce(value, '{}'::jsonb) || jsonb_build_object($1::text, 'an') where key = 'read_from'`
  : `update public.app_config set value = value - $1::text where key = 'read_from'`, [cle]);
const ereignis = (x = {}) => ({ fahrzeugId: "fz-fg", schadenArt: "unfall", beschreibung: "Auffahrunfall an der Ampel",
  zeitpunkt: new Date(Date.now() - 3 * 3600000).toISOString(), ...x });

let SB;
async function als(sub) {
  G.sub = sub;
  if (!SB) {
    vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {}, key: () => null, length: 0 });
    vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, location: { search: "", hostname: "localhost" } });
    SB = (await import("../../supabase.js")).supabase;
  }
  return SB;
}
async function melden(sub, e) {
  const sb = await als(sub);
  const vorher = await stand();
  const a = await sb.rpc("fuhrpark_schaden_melden", { p_ereignis: e });
  const nachher = await stand();
  return { error: a.error, data: a.data, unveraendert: String(nachher.version) === String(vorher.version) && nachher.value === vorher.value,
    s: JSON.parse(nachher.value) };
}
/** Le Mitarbeiter écrit le blob lui-même (la règle propre ereignisse nur_neu), sous RLS. */
async function direkt(sub, maId, e) {
  const sb = await als(sub);
  const vorher = await stand();
  const l = await sb.rpc("app_state_eigen_lesen", { p_key: KEY });
  if (l.error) throw new Error("eigen_lesen : " + JSON.stringify(l.error));
  const roh = l.data && typeof l.data === "object" && "value" in l.data ? l.data : { value: l.data, version: vorher.version };
  const teil = typeof roh.value === "string" ? JSON.parse(roh.value) : roh.value;
  teil.ereignisse = [...(teil.ereignisse || []), { typ: "panne", beschreibung: "direkt geschrieben", kosten: null, panneStatus: "gemeldet",
    meldungMaId: maId, datum: "2026-11-20", fahrzeugId: "fz-fg", ...e }];
  const w = await sb.rpc("app_state_eigen_schreiben", { p_key: KEY, p_wert: JSON.stringify(teil), p_version: Number(roh.version ?? vorher.version) });
  const nachher = await stand();
  return { fehler: w.error || null, unveraendert: String(nachher.version) === String(vorher.version) && nachher.value === vorher.value };
}

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await admin("insert into auth.users (id, email) values ($1, 'fahrer@m8.test'), ($2, 'mit@m8.test'), ($3, 'dritter@m8.test')", [FAHRER_U, MIT_U, DRITTER_U]);
  for (const [u, mail, ma] of [[FAHRER_U, "fahrer@m8.test", "ma-fahrer"], [MIT_U, "mit@m8.test", "ma-mit"], [DRITTER_U, "dritter@m8.test", "ma-dritter"]])
    await admin("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, $2, 'mitarbeiter', 'mitarbeiter', $3)", [u, mail, ma]);
  await admin("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ mitarbeiter: [{ id: "ma-fahrer", name: "Fahrer Muster", email: "fahrer@m8.test" }, { id: "ma-mit", name: "Mit Muster", email: "mit@m8.test" },
      { id: "ma-dritter", name: "Dritter Muster", email: "dritter@m8.test" }] })]);
  await admin("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  await admin("insert into public.app_state (key, value, version) values ($1, $2, 4) on conflict (key) do update set value = excluded.value, version = 4", [KEY, JSON.stringify(FP())]);
  await admin("insert into public.app_state (key, value, version) values ('state:fahrgemeinschaft', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(FAHRTEN())]);
  await an("fuhrpark:schaden_jedes_fahrzeug", true);
  for (const m of ["warn", "log", "info"]) vi.spyOn(console, m).mockImplementation(() => {});
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });
const genutzt = async (fz, id) => (await admin("select public.fuhrpark_schaden_genutzt($1::jsonb, $2, array[$3]::text[]) as g", [JSON.stringify(FP()), fz, id]))[0].g;

describe("NUIT 21.11 · n°178 — fuhrpark_schaden_melden : la Fahrt saisie à la main compte (sous clé)", () => {
  it("① clé ÉTEINTE : le conducteur et le passager d'une Handfahrt sont refusés 42501, rien écrit — l'app d'hier", async () => {
    await an(CLE, false);
    for (const u of [FAHRER_U, MIT_U]) {
      const x = await melden(u, ereignis());
      expect(x.error && x.error.code, JSON.stringify(x.error)).toBe("42501");
      expect(String(x.error.message)).toMatch(/nicht genutzt/);
      expect(x.unveraendert).toBe(true);
    }
    expect(await genutzt("fz-fg", "ma-fahrer")).toBe(false);
  }, 120000);
  it("⑤ témoin des cartes côté serveur : \"\", \"aus\", \"ein\", true, \"AN\" → éteint", async () => {
    for (const v of ["", "aus", "ein", true, "AN"]) {
      await wert(v);
      const x = await melden(FAHRER_U, ereignis());
      expect(x.error && x.error.code, JSON.stringify(v)).toBe("42501");
      expect(await genutzt("fz-fg", "ma-fahrer"), JSON.stringify(v)).toBe(false);
    }
  }, 120000);
  it("② clé ALLUMÉE : conducteur (fahrerId) accepté, passager accepté, tiers refusé", async () => {
    await an(CLE, true);
    const f = await melden(FAHRER_U, ereignis());
    expect(f.error, JSON.stringify(f.error)).toBeNull();
    expect(f.s.ereignisse.at(-1)).toMatchObject({ fahrzeugId: "fz-fg", typ: "panne", schadenArt: "unfall", panneStatus: "gemeldet", meldungMaId: "ma-fahrer" });
    const m = await melden(MIT_U, ereignis({ schadenArt: "schaden", beschreibung: "Sitz gerissen" }));
    expect(m.error, JSON.stringify(m.error)).toBeNull();
    expect(m.s.ereignisse.at(-1)).toMatchObject({ fahrzeugId: "fz-fg", meldungMaId: "ma-mit" });
    const d = await melden(DRITTER_U, ereignis());
    expect(d.error && d.error.code, JSON.stringify(d.error)).toBe("42501");
    expect(d.unveraendert).toBe(true);
  }, 120000);
  it("④ la règle fuhrpark_schaden_genutzt, clé allumée : conducteur vrai, passager vrai, tiers faux, autre véhicule faux", async () => {
    await an(CLE, true);
    expect(await genutzt("fz-fg", "ma-fahrer")).toBe(true);
    expect(await genutzt("fz-fg", "ma-mit")).toBe(true);
    expect(await genutzt("fz-fg", "ma-dritter")).toBe(false);
    expect(await genutzt("fz-anderes", "ma-fahrer")).toBe(false);
  }, 120000);
  it("③ écriture directe sous la garde séparée, clé allumée : le conducteur et le passager écrivent, le tiers est refusé", async () => {
    await an(CLE, true);
    await an("fuhrpark:schaden_nur_eigenes_fahrzeug", true);
    const d = await direkt(DRITTER_U, "ma-dritter", { id: "direkt-dritter" });
    expect(d.fehler && d.fehler.code, JSON.stringify(d.fehler)).toBe("42501");
    expect(d.unveraendert).toBe(true);
    const f = await direkt(FAHRER_U, "ma-fahrer", { id: "direkt-fahrer" });
    expect(f.fehler, JSON.stringify(f.fehler)).toBeNull();
    expect(f.unveraendert).toBe(false);
    const m = await direkt(MIT_U, "ma-mit", { id: "direkt-mit" });
    expect(m.fehler, JSON.stringify(m.fehler)).toBeNull();
    expect(m.unveraendert).toBe(false);
  }, 120000);
  it("⑥ la garde md5 : rejouée, la migration se reconnaît ; devant un corps INCONNU elle s'arrête sans rien changer", async () => {
    const MIG = fs.readFileSync(new URL("../../../supabase/migrations/20261121051500_m8_schaden_handfahrt.sql", import.meta.url), "utf8");
    const N5 = fs.readFileSync(new URL("../../../supabase/migrations/20261121000100_m8_schaden_fg_fahrer.sql", import.meta.url), "utf8");
    const md5 = async () => (await admin("select p.proname, md5(p.prosrc) m from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname in ('fuhrpark_schaden_melden', 'fuhrpark_schaden_genutzt') order by 1")).map((r) => r.m);
    const eigen = await md5();
    expect(eigen).toEqual(["238c09754877b1fc89aff6ea9664787b", "97c731bf1a9da194feb8edd52d846574"]);
    await G.db.exec("reset role"); await G.db.exec(MIG);
    expect(await md5()).toEqual(eigen);
    await G.db.exec(`create or replace function public.fuhrpark_schaden_genutzt(p_fp jsonb, p_fz text, p_ids text[]) returns boolean language plpgsql stable security definer set search_path to 'public', 'pg_temp' as $x$ begin return false; end $x$`);
    const fremd = await md5();
    await expect(G.db.exec(MIG)).rejects.toThrow(/fuhrpark_schaden_genutzt hat einen unbekannten Stand/);
    expect(await md5()).toEqual(fremd);
    await G.db.exec(N5); await G.db.exec(MIG);
    expect(await md5()).toEqual(eigen);
  }, 120000);
});
