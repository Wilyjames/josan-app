// ============================================================
//  T02 (12.11.2026) — la porte serveur fuhrpark_schaden_melden (migration
//  20261113432330), jouée sous RLS. Harnais de h-mat-verlust (PGlite, toutes les
//  migrations, _pglite-rest.js, `set role authenticated`). DONNÉES INVENTÉES.
//  ① interrupteur éteint : 42501, rien écrit ;
//  ② véhicule du pool JAMAIS utilisé par ce MA : 42501, rien écrit ;
//  ③ véhicule du pool pris par un PV : accepté, meldungMaId = la session, champs du serveur ;
//  ④ véhicule d'une Fahrgemeinschaft (passager) : accepté, Unfall daté hier ;
//  ⑤ moment dans le futur : 22023 ; plus de 7 jours sans motif : 22023 ; avec motif : accepté ;
//  ⑥ profil bureau (Fuhrpark) : 42501 (la porte est celle du Mitarbeiter) ;
//  ⑦ même clientRequestId deux fois : une seule panne ;
//  ⑧ ÉCRITURE DIRECTE du blob (règle propre ereignisse nur_neu) sur un véhicule jamais utilisé :
//     interrupteur séparé fuhrpark:schaden_nur_eigenes_fahrzeug AUS = acceptée comme aujourd'hui,
//     EIN = refusée (42501), rien écrit ; EIN, sur un véhicule utilisé = acceptée (décision M1 08:07Z).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__t02Rest || (globalThis.__t02Rest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
const { G } = globalThis.__t02Rest || (globalThis.__t02Rest = await import("../w4/_pglite-rest.js"));

const BERTA_U = "00000000-0000-4000-8000-000000418402";
const FRED_U = "00000000-0000-4000-8000-000000418403";
const KEY = "state:fuhrpark";
const TAG = 86400000;
const admin = async (text, p) => {
  await G.db.exec("reset role");
  await G.db.query("select set_config('request.jwt.claims', '', false)");
  return (await G.db.query(text, p)).rows;
};
const stand = async () => (await admin("select value, version from public.app_state where key = $1", [KEY]))[0];
const FP = () => ({
  fahrzeuge: [
    { id: "fz-eigen", kennzeichen: "T-02 1", name: "Eigener Bus", mitarbeiterId: "ma-anna" },
    { id: "fz-pool-pv", kennzeichen: "T-02 2", name: "Pool Caddy" },
    { id: "fz-pool-nie", kennzeichen: "T-02 3", name: "Pool Kangoo" },
    { id: "fz-fg", kennzeichen: "T-02 4", name: "FG Sprinter" }],
  zuordnungen: [], ereignisse: [],
  protokolle: [
    { id: "pv-1", fahrzeugId: "fz-pool-pv", maId: "ma-berta", art: "uebernahme" },
    { id: "pv-2", fahrzeugId: "fz-pool-nie", maId: "ma-berta", art: "uebernahme", widerrufen: true }],
});
const FG = () => ({ fahrgemeinschaften: [{ id: "fg-1", fahrzeugId: "fz-fg", fahrerId: "ma-anna", mitfahrer: [{ maId: "ma-berta" }] }] });
const schalter = (an) => admin(an
  ? `update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"fuhrpark:schaden_jedes_fahrzeug":"an"}'::jsonb where key = 'read_from'`
  : `update public.app_config set value = value - 'fuhrpark:schaden_jedes_fahrzeug' where key = 'read_from'`);
const ereignis = (x = {}) => ({ fahrzeugId: "fz-pool-pv", schadenArt: "schaden", beschreibung: "Spiegel beim Rangieren abgefahren",
  zeitpunkt: new Date(Date.now() - 3 * 3600000).toISOString(), ort: "Hof", ...x });

const garde = (an) => admin(an
  ? `update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"fuhrpark:schaden_nur_eigenes_fahrzeug":"an"}'::jsonb where key = 'read_from'`
  : `update public.app_config set value = value - 'fuhrpark:schaden_nur_eigenes_fahrzeug' where key = 'read_from'`);
/** Le Mitarbeiter écrit le blob lui-même (le chemin de la règle propre), sous RLS. */
async function direkt(sub, e) {
  const sb = await als(sub);
  const vorher = await stand();
  const l = await sb.rpc("app_state_eigen_lesen", { p_key: KEY });
  if (l.error) throw new Error("eigen_lesen : " + JSON.stringify(l.error));
  const roh = l.data && typeof l.data === "object" && "value" in l.data ? l.data : { value: l.data, version: vorher.version };
  const teil = typeof roh.value === "string" ? JSON.parse(roh.value) : roh.value;
  teil.ereignisse = [...(teil.ereignisse || []), { typ: "panne", beschreibung: "direkt geschrieben", kosten: null, panneStatus: "gemeldet",
    meldungMaId: "ma-berta", meldungVon: "Berta Muster", datum: "2026-11-12", ...e }];
  const w = await sb.rpc("app_state_eigen_schreiben", { p_key: KEY, p_wert: JSON.stringify(teil), p_version: Number(roh.version ?? vorher.version) });
  const nachher = await stand();
  return { fehler: w.error || null, unveraendert: String(nachher.version) === String(vorher.version) && nachher.value === vorher.value,
    s: JSON.parse(nachher.value) };
}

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

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await admin("insert into auth.users (id, email) values ($1, 'berta@t02.test'), ($2, 'fred@t02.test')", [BERTA_U, FRED_U]);
  await admin("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, 'berta@t02.test', 'mitarbeiter', 'mitarbeiter', 'ma-berta')", [BERTA_U]);
  await admin("insert into public.profiles (id, email, role, drole, name) values ($1, 'fred@t02.test', 'fuhrpark', 'fuhrpark', 'Fred Fuhrpark')", [FRED_U]);
  await admin("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ mitarbeiter: [{ id: "ma-berta", name: "Berta Muster", email: "berta@t02.test" }, { id: "ma-anna", name: "Anna Muster", email: "" }] })]);
  await admin("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  await admin("insert into public.app_state (key, value, version) values ($1, $2, 4) on conflict (key) do update set value = excluded.value, version = 4", [KEY, JSON.stringify(FP())]);
  await admin("insert into public.app_state (key, value, version) values ('state:fahrgemeinschaften', $1, 1) on conflict (key) do update set value = excluded.value", [JSON.stringify(FG())]);
  for (const m of ["warn", "log", "info"]) vi.spyOn(console, m).mockImplementation(() => {});
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

describe("T02 · fuhrpark_schaden_melden (sous RLS)", () => {
  it("① interrupteur éteint : 42501, rien écrit", async () => {
    await schalter(false);
    const x = await melden(BERTA_U, ereignis());
    expect(x.error && x.error.code, JSON.stringify(x.error)).toBe("42501");
    expect(x.unveraendert).toBe(true);
  }, 120000);

  it("② véhicule du pool jamais utilisé (PV révoqué) : 42501, rien écrit", async () => {
    await schalter(true);
    const x = await melden(BERTA_U, ereignis({ fahrzeugId: "fz-pool-nie" }));
    expect(x.error && x.error.code, JSON.stringify(x.error)).toBe("42501");
    expect(String(x.error.message)).toMatch(/nicht genutzt/);
    expect(x.unveraendert).toBe(true);
  }, 120000);

  it("⑥ profil bureau : 42501, rien écrit", async () => {
    const x = await melden(FRED_U, ereignis());
    expect(x.error && x.error.code, JSON.stringify(x.error)).toBe("42501");
    expect(x.unveraendert).toBe(true);
  }, 120000);

  it("③ véhicule du pool pris par PV : accepté, champs du serveur", async () => {
    const x = await melden(BERTA_U, ereignis({ id: "vom-client", meldungMaId: "ma-anna", panneStatus: "erledigt", kosten: 999, clientRequestId: "r-1" }));
    expect(x.error, JSON.stringify(x.error)).toBeNull();
    const e = x.s.ereignisse.at(-1);
    expect(e).toMatchObject({ fahrzeugId: "fz-pool-pv", typ: "panne", schadenArt: "schaden", panneStatus: "gemeldet", meldungMaId: "ma-berta", kosten: null, ort: "Hof" });
    expect(e.id).not.toBe("vom-client");
    expect(x.s.fahrzeuge).toEqual(FP().fahrzeuge);
  }, 120000);

  it("⑦ même clientRequestId : une seule panne", async () => {
    const x = await melden(BERTA_U, ereignis({ clientRequestId: "r-1" }));
    expect(x.error).toBeNull();
    expect(x.data).toMatchObject({ wiederholt: true });
    expect(x.unveraendert).toBe(true);
    expect(x.s.ereignisse.filter((e) => e.clientRequestId === "r-1")).toHaveLength(1);
  }, 120000);

  it("④ Fahrgemeinschaft (passager) : Unfall d'hier accepté, datum = hier", async () => {
    const hier = new Date(Date.now() - TAG);
    const x = await melden(BERTA_U, ereignis({ fahrzeugId: "fz-fg", schadenArt: "unfall", zeitpunkt: hier.toISOString() }));
    expect(x.error, JSON.stringify(x.error)).toBeNull();
    const e = x.s.ereignisse.at(-1);
    expect(e).toMatchObject({ fahrzeugId: "fz-fg", schadenArt: "unfall", meldungMaId: "ma-berta" });
    expect(e.datum).toBe(new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Berlin" }).format(hier));
  }, 120000);

  it("⑤ futur refusé, > 7 jours sans motif refusé, avec motif accepté", async () => {
    const f = await melden(BERTA_U, ereignis({ zeitpunkt: new Date(Date.now() + TAG).toISOString() }));
    expect(f.error && f.error.code).toBe("22023");
    expect(f.unveraendert).toBe(true);
    const alt = new Date(Date.now() - 10 * TAG).toISOString();
    const o = await melden(BERTA_U, ereignis({ zeitpunkt: alt }));
    expect(o.error && o.error.code).toBe("22023");
    expect(String(o.error.message)).toMatch(/Mehr als 7 Tage/);
    expect(o.unveraendert).toBe(true);
    const m = await melden(BERTA_U, ereignis({ zeitpunkt: alt, spaetGrund: "war im Urlaub" }));
    expect(m.error, JSON.stringify(m.error)).toBeNull();
    expect(m.s.ereignisse.at(-1)).toMatchObject({ spaetGrund: "war im Urlaub" });
  }, 120000);

  it("⑧ écriture directe, véhicule jamais utilisé : AUS acceptée comme aujourd'hui, EIN refusée", async () => {
    await garde(false);
    const aus = await direkt(BERTA_U, { id: "fz-ev-direkt-aus", fahrzeugId: "fz-pool-nie" });
    expect(aus.fehler, String(aus.fehler && aus.fehler.message)).toBeNull();
    expect(aus.unveraendert).toBe(false);
    await garde(true);
    const ein = await direkt(BERTA_U, { id: "fz-ev-direkt-ein", fahrzeugId: "fz-pool-nie" });
    expect(ein.fehler && ein.fehler.code).toBe("42501");
    expect(String(ein.fehler.message)).toMatch(/nicht genutzt/);
    expect(ein.unveraendert).toBe(true);
    const genutzt = await direkt(BERTA_U, { id: "fz-ev-direkt-pv", fahrzeugId: "fz-pool-pv" });
    expect(genutzt.fehler, String(genutzt.fehler && genutzt.fehler.message)).toBeNull();
    expect(genutzt.unveraendert).toBe(false);
    const porte = await melden(BERTA_U, ereignis({ fahrzeugId: "fz-fg", clientRequestId: "r-garde" }));
    expect(porte.error, JSON.stringify(porte.error)).toBeNull();
    await garde(false);
  }, 120000);
});
