// ============================================================
//  A6 24.12.2026 — migration 20261223550001 : la même clef d'envoi (clientRequestId de la ligne d'audit) rend la même perte.
//  Harnais du banc voisin (PGlite, toutes les migrations, sous RLS). DONNÉES INVENTÉES.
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
  for (const f of migrationsListe().filter((f) => f.split("/").pop() < "20261224003500")) await spielen(G.db, f);   // rien d’après n’est nécessaire ici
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

const zeile = (ruf) => ({ id: "a-" + Math.random(), aktion: "material_verlust_nachtraeglich", wer: "Mona Lager", ...(ruf ? { clientRequestId: ruf } : {}) });
const zurueck = () => admin("update public.app_state set value = $2 where key = $1", [KEY, JSON.stringify(START())]);
const VOR = "supabase/migrations/20261223550001_material_verlust_einmal_1223.sql", RUECK = "supabase/rollback/20261223550001_material_verlust_einmal_1223_inverse.sql";

describe("Verlust · une clef par envoi", () => {
  it("la même clef deux fois : une perte, Bestand 8, rien réécrit au second envoi", async () => {
    await schalter(true); await zurueck();
    const a = await melden(MONA_U, eintrag(), zeile("vl-1")), b = await melden(MONA_U, eintrag(), zeile("vl-1"));
    expect(a.error).toBeNull(); expect(b.error).toBeNull();
    expect(b.data).toMatchObject({ ok: true, schon: true, id: a.data.id, bestand: 8 }); expect(b.unveraendert).toBe(true);
    expect(b.s.inventar[0].bestand).toBe(8); expect(b.s.verlusteNachtraeglich).toHaveLength(1);
  }, 120000);
  it("tout le stock perdu : le second envoi n'est pas refusé « nicht im Lager »", async () => {
    await zurueck();
    await melden(MONA_U, eintrag({ menge: 7 }), zeile("vl-2")); const b = await melden(MONA_U, eintrag({ menge: 7 }), zeile("vl-2"));
    expect(b.error).toBeNull(); expect(b.data.schon).toBe(true);
  }, 120000);
  it("une autre clef, ou aucune : chaque perte compte", async () => {
    await zurueck();
    for (const k of ["vl-3", "vl-4", null, null]) await melden(MONA_U, eintrag({ menge: 1 }), zeile(k));
    const s = JSON.parse((await stand()).value); expect(s.inventar[0].bestand).toBe(6); expect(s.verlusteNachtraeglich).toHaveLength(4);
  }, 120000);
  it("une perte stornée ne répond plus à sa clef", async () => {
    await zurueck(); await melden(MONA_U, eintrag({ menge: 1 }), zeile("vl-5"));
    const s = JSON.parse((await stand()).value); s.verlusteNachtraeglich[0].storniert = true;
    await admin("update public.app_state set value = $2 where key = $1", [KEY, JSON.stringify(s)]);
    expect((await melden(MONA_U, eintrag({ menge: 1 }), zeile("vl-5"))).data.schon).toBeUndefined();
  }, 120000);
  it("le droit passe avant la clef : Fuhrpark refusé même avec une clef connue", async () => {
    const x = await melden(FRED_U, eintrag({ menge: 1 }), zeile("vl-5")); expect(x.error.code).toBe("42501"); expect(x.unveraendert).toBe(true);
  }, 120000);
  it("retour puis repose : l'ancien corps revient, et la migration se rejoue", async () => {
    await admin("select 1"); await G.db.exec(fs.readFileSync(RUECK, "utf8")); await zurueck();
    await melden(MONA_U, eintrag({ menge: 1 }), zeile("vl-6")); await melden(MONA_U, eintrag({ menge: 1 }), zeile("vl-6"));
    expect(JSON.parse((await stand()).value).inventar[0].bestand).toBe(8);   // le défaut d'avant
    await admin("select 1"); await G.db.exec(fs.readFileSync(VOR, "utf8")); await G.db.exec(fs.readFileSync(VOR, "utf8")); await zurueck();
    await melden(MONA_U, eintrag({ menge: 1 }), zeile("vl-7")); await melden(MONA_U, eintrag({ menge: 1 }), zeile("vl-7"));
    expect(JSON.parse((await stand()).value).inventar[0].bestand).toBe(9);
  }, 120000);
});
