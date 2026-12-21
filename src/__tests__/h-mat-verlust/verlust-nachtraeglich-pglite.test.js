// ============================================================
//  H-MAT-VERLUST (12.11.2026) — la porte serveur material_verlust_nachtraeglich
//  (migration 20261112418401), jouée sous RLS. Harnais de p004-02 (PGlite, toutes
//  les migrations, _pglite-rest.js, `set role authenticated`). DONNÉES INVENTÉES.
//  ① interrupteur éteint : 42501, rien écrit ;
//  ② allumé, profil Material, Baustelle passée sans sortie : Bestand baisse, tiroir verlusteNachtraeglich, bewegungen intacts ;
//  ③ Menge > Lager (Bestand moins ce qui est dehors) : 22023, rien écrit ;
//  ④ motif vide : 22023, rien écrit ;
//  ⑤ profil SANS droit d'écrire le matériel (Fuhrpark) : 42501, rien écrit ;
//  ⑥ sortie encore ouverte sur la Baustelle : 22023 (elle se perd par verlustBuchen), rien écrit ;
//  ⑦ les champs du serveur gagnent (id, ts, Bestand, typ), la liste blanche tient.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__hVerlustRest || (globalThis.__hVerlustRest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
const { G } = globalThis.__hVerlustRest || (globalThis.__hVerlustRest = await import("../w4/_pglite-rest.js"));

const MONA_U = "00000000-0000-4000-8000-000000418401";
const FRED_U = "00000000-0000-4000-8000-000000418402";
const KEY = "state:material";
const ALT = "Altstadt (beendet)", OFFEN = "Neustadt";
const admin = async (text, p) => {
  await G.db.exec("reset role");
  await G.db.query("select set_config('request.jwt.claims', '', false)");
  return (await G.db.query(text, p)).rows;
};
const stand = async () => (await admin("select value, version from public.app_state where key = $1", [KEY]))[0];
const START = () => ({
  inventar: [{ id: "art-gitter", name: "Absperrgitter", kategorie: "Sicherung", einheit: "Stück", bestand: 10, mindest: 2 }],
  bewegungen: [
    { id: "b-1", artikelId: "art-gitter", typ: "ausgabe", menge: 4, baustelle: ALT, wer: "Mona Lager", ts: "2026-09-01T08:00:00.000Z" },
    { id: "b-2", artikelId: "art-gitter", typ: "rueckgabe", menge: 4, baustelle: ALT, wer: "Mona Lager", ts: "2026-09-20T08:00:00.000Z" },
    { id: "b-3", artikelId: "art-gitter", typ: "ausgabe", menge: 3, baustelle: OFFEN, wer: "Mona Lager", ts: "2026-11-10T08:00:00.000Z" }],
  rueckgaben: [], verbrauch: [], nichtErhalten: [], vorschlagEntscheidungen: {}, qrEinzelKategorien: {}, audit: [],
});
const schalter = (an) => admin(an
  ? `update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"material:verlust_nachtraeglich":"an"}'::jsonb where key = 'read_from'`
  : `update public.app_config set value = value - 'material:verlust_nachtraeglich' where key = 'read_from'`);
const eintrag = (x = {}) => ({ artikelId: "art-gitter", baustelle: ALT, menge: 2, grund: "beim Inventar nicht gefunden", wer: "Mona Lager",
  feststellungsDatum: "2026-11-12", vermutetesDatum: "2026-09-15", ...x });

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
async function melden(sub, e, audit = null) {
  const sb = await als(sub);
  const vorher = await stand();
  const a = await sb.rpc("material_verlust_nachtraeglich", { p_eintrag: e, p_audit: audit });
  const nachher = await stand();
  return { error: a.error, data: a.data, unveraendert: String(nachher.version) === String(vorher.version) && nachher.value === vorher.value,
    s: JSON.parse(nachher.value), vorherS: JSON.parse(vorher.value) };
}

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await admin("insert into auth.users (id, email) values ($1, 'mona@h-verlust.test'), ($2, 'fred@h-verlust.test')", [MONA_U, FRED_U]);
  await admin("insert into public.profiles (id, email, role, drole, name) values ($1, 'mona@h-verlust.test', 'material', 'material', 'Mona Lager')", [MONA_U]);
  await admin("insert into public.profiles (id, email, role, drole, name) values ($1, 'fred@h-verlust.test', 'fuhrpark', 'fuhrpark', 'Fred Fuhrpark')", [FRED_U]);
  await admin("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  await admin("insert into public.app_state (key, value, version) values ($1, $2, 7) on conflict (key) do update set value = excluded.value, version = 7", [KEY, JSON.stringify(START())]);
  for (const m of ["warn", "log", "info"]) vi.spyOn(console, m).mockImplementation(() => {});
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

describe("H-MAT-VERLUST · material_verlust_nachtraeglich (sous RLS)", () => {
  it("① interrupteur éteint : 42501, rien écrit", async () => {
    await schalter(false);
    const x = await melden(MONA_U, eintrag());
    expect(x.error && x.error.code, JSON.stringify(x.error)).toBe("42501");
    expect(x.unveraendert).toBe(true);
  }, 120000);

  it("⑤ profil SANS droit d'écrire le matériel : 42501, rien écrit", async () => {
    await schalter(true);
    const x = await melden(FRED_U, eintrag());
    expect(x.error && x.error.code, JSON.stringify(x.error)).toBe("42501");
    expect(String(x.error && x.error.message)).toMatch(/Nur die Materialverwaltung/);
    expect(x.unveraendert).toBe(true);
  }, 120000);

  it("④ motif vide : 22023, rien écrit", async () => {
    const x = await melden(MONA_U, eintrag({ grund: "   " }));
    expect(x.error && x.error.code).toBe("22023");
    expect(String(x.error.message)).toMatch(/Grund des Verlusts ist Pflicht/);
    expect(x.unveraendert).toBe(true);
  }, 120000);

  it("③ Menge > Lager (10 − 3 dehors = 7) : 22023, rien écrit", async () => {
    const x = await melden(MONA_U, eintrag({ menge: 8 }));
    expect(x.error && x.error.code).toBe("22023");
    expect(String(x.error.message)).toMatch(/So viel ist nicht im Lager — höchstens 7/);
    expect(x.unveraendert).toBe(true);
  }, 120000);

  it("⑥ sortie encore ouverte sur la Baustelle : 22023, rien écrit", async () => {
    const x = await melden(MONA_U, eintrag({ baustelle: OFFEN, menge: 1 }));
    expect(x.error && x.error.code).toBe("22023");
    expect(String(x.error.message)).toMatch(/noch 3 draußen/);
    expect(x.unveraendert).toBe(true);
  }, 120000);

  it("② ⑦ Baustelle passée sans sortie : Bestand 10 → 8, le tiroir, bewegungen intacts, champs du serveur", async () => {
    const x = await melden(MONA_U, eintrag({ id: "vom-client", ts: "2020-01-01T00:00:00Z", typ: "ausgabe", bestandNachher: 999 }),
      { id: "a-v", aktion: "material_verlust_nachtraeglich", wer: "Mona Lager" });
    expect(x.error, JSON.stringify(x.error)).toBeNull();
    expect(x.s.inventar[0].bestand).toBe(8);
    expect(x.s.bewegungen).toEqual(x.vorherS.bewegungen);
    expect(x.s.verlusteNachtraeglich).toHaveLength(1);
    const v = x.s.verlusteNachtraeglich[0];
    expect(v).toMatchObject({ typ: "verlust_nachtraeglich", menge: 2, baustelle: ALT, bestandVorher: 10, bestandNachher: 8, vermutetesDatum: "2026-09-15" });
    expect(v.id).not.toBe("vom-client");
    expect(v.ts).not.toBe("2020-01-01T00:00:00Z");
    expect(x.s.audit.at(-1)).toMatchObject({ aktion: "material_verlust_nachtraeglich", zielId: v.id });
    expect(x.data).toMatchObject({ ok: true, bestand: 8 });
  }, 120000);
});
