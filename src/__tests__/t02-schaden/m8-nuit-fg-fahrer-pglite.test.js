// ============================================================
//  NUIT 21.11.2026 (M8.fuhrpark) — la porte serveur fuhrpark_schaden_melden et
//  la garde fuhrpark_schaden_genutzt lisaient `fahrerId` sur une Fahrgemeinschaft
//  confirmée, qui porte `fahrer: { maId, name }`. Le conducteur était refusé
//  (42501 « nicht genutzt »), le passager accepté. Harnais de t02-schaden-pglite
//  (PGlite, toutes les migrations, sous RLS). DONNÉES INVENTÉES.
//  ① conducteur d'une FG confirmée (forme réelle) : accepté par la porte ;
//  ② passager de la même FG : accepté, comme avant ;
//  ③ ni conducteur ni passager : 42501, rien écrit ;
//  ④ garde de l'écriture directe (interrupteur séparé EIN) : le conducteur et le passager écrivent, le tiers non ;
//  ⑤ la règle fuhrpark_schaden_genutzt appelée seule : conducteur, passager, tiers, autre véhicule.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__m8FgRest || (globalThis.__m8FgRest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
const { G } = globalThis.__m8FgRest || (globalThis.__m8FgRest = await import("../w4/_pglite-rest.js"));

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
const FG = () => ({ fahrgemeinschaften: [{ id: "fg-1", status: "Bestätigt", datum: "2026-11-20", fahrzeugId: "fz-fg", fahrzeugArt: "dienst",
  fahrer: { maId: "ma-fahrer", name: "Fahrer Muster" }, mitfahrer: [{ maId: "ma-mit", name: "Mit Muster" }] }] });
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
  await admin("insert into public.app_state (key, value, version) values ('state:fahrgemeinschaften', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(FG())]);
  await an("fuhrpark:schaden_jedes_fahrzeug", true);
  for (const m of ["warn", "log", "info"]) vi.spyOn(console, m).mockImplementation(() => {});
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

describe("NUIT 21.11 · fuhrpark_schaden_melden — le conducteur d'une Fahrgemeinschaft confirmée", () => {
  it("③ ni conducteur ni passager : 42501, rien écrit", async () => {
    const x = await melden(DRITTER_U, ereignis());
    expect(x.error && x.error.code, JSON.stringify(x.error)).toBe("42501");
    expect(String(x.error.message)).toMatch(/nicht genutzt/);
    expect(x.unveraendert).toBe(true);
  }, 120000);
  it("② passager : accepté, comme avant", async () => {
    const x = await melden(MIT_U, ereignis({ schadenArt: "schaden", beschreibung: "Sitz gerissen" }));
    expect(x.error, JSON.stringify(x.error)).toBeNull();
    expect(x.s.ereignisse.at(-1)).toMatchObject({ fahrzeugId: "fz-fg", meldungMaId: "ma-mit" });
  }, 120000);
  it("① conducteur (fahrer.maId) : accepté, meldungMaId = la session", async () => {
    const x = await melden(FAHRER_U, ereignis());
    expect(x.error, JSON.stringify(x.error)).toBeNull();
    expect(x.s.ereignisse.at(-1)).toMatchObject({ fahrzeugId: "fz-fg", typ: "panne", schadenArt: "unfall", panneStatus: "gemeldet", meldungMaId: "ma-fahrer" });
  }, 120000);
  it("④ écriture directe sous la garde séparée : le conducteur ET le passager écrivent, le tiers est refusé", async () => {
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
  it("⑤ la règle fuhrpark_schaden_genutzt, appelée seule : conducteur vrai, passager vrai, tiers faux, autre véhicule faux", async () => {
    const r = async (fz, id) => (await admin("select public.fuhrpark_schaden_genutzt($1::jsonb, $2, array[$3]::text[]) as g", [JSON.stringify(FP()), fz, id]))[0].g;
    expect(await r("fz-fg", "ma-fahrer")).toBe(true);
    expect(await r("fz-fg", "ma-mit")).toBe(true);
    expect(await r("fz-fg", "ma-dritter")).toBe(false);
    expect(await r("fz-anderes", "ma-fahrer")).toBe(false);
  }, 120000);
});
