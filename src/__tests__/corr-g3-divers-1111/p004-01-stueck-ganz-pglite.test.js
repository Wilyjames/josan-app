// CORR-G3 · P004-01 côté SERVEUR (migration 20261111307000) — une pièce se rend entière, derrière l'interrupteur
// app_config.read_from["material_stueck_ganz"] = "an" (AUS par défaut). Montage du banc de la maison
// (k1/material-rueckgabe-grenzen-pglite.test.js) : PGlite avec TOUTES les migrations, RPC sous RLS. Données inventées.
//  ① AUS (défaut)   : 5,5 Stück passent comme avant la migration — le comportement n'a pas bougé ;
//  ② AN             : 5,5 Stück → 22023 « Stückzahl muss eine ganze Zahl sein », rien n'est écrit ;
//  ③ AN             : 5 Stück passent ; 5,5 Meter passent (une longueur garde ses décimales) ; unité absente = Stück ;
//  ④ une autre valeur que « an » (« ein ») = AUS ; les gardes d'avant tiennent toujours (menge 0, session, grants).
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__corrG3StueckRest || (globalThis.__corrG3StueckRest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
const { G } = globalThis.__corrG3StueckRest || (globalThis.__corrG3StueckRest = await import("../w4/_pglite-rest.js"));

const BERTA_U = "00000000-0000-4000-8000-0000c0a30101";
const KEY = "state:material", BS = "Musterstadt";
const admin = async (text, p) => {
  await G.db.exec("reset role");
  await G.db.query("select set_config('request.jwt.claims', '', false)");
  return (await G.db.query(text, p)).rows;
};
const stand = async () => (await admin("select value, version from public.app_state where key = $1", [KEY]))[0];
const schalter = async (wert) => {
  await admin("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  if (wert == null) await admin("update public.app_config set value = value - 'material_stueck_ganz' where key = 'read_from'");
  else await admin("update public.app_config set value = coalesce(value, '{}'::jsonb) || jsonb_build_object('material_stueck_ganz', $1::text) where key = 'read_from'", [wert]);
};
const aus = (id, artikelId, menge) => ({ id, artikelId, typ: "ausgabe", menge, baustelle: BS, wer: "Mona Lager", empfaenger: "Berta Muster", empfaengerId: "ma-berta", ts: "2026-11-01T08:00:00.000Z" });
const START = () => ({
  inventar: [
    { id: "art-gitter", name: "Absperrgitter", kategorie: "Absperrung", einheit: "Stk", bestand: 500, mindest: 1 },
    { id: "art-kabel", name: "Erdungskabel", kategorie: "Sonstiges", einheit: "Meter", bestand: 500, mindest: 0 },
    { id: "art-ohne", name: "Signalhorn", kategorie: "Signale", bestand: 500, mindest: 0 },
  ],
  bewegungen: [aus("b1", "art-gitter", 100), aus("b2", "art-kabel", 100), aus("b3", "art-ohne", 100)],
  rueckgaben: [], verbrauch: [], nichtErhalten: [], vorschlagEntscheidungen: {}, qrEinzelKategorien: {}, audit: [],
});

let SB, n = 0;
async function einreichen(artikelId, menge) {
  G.sub = BERTA_U;
  if (!SB) {
    vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {}, key: () => null, length: 0 });
    vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, location: { search: "", hostname: "localhost" } });
    SB = (await import("../../supabase.js")).supabase;
  }
  const r = { id: `r-stk-${++n}`, artikelId, baustelle: BS, menge, maId: "ma-berta", maName: "Berta Muster", fotoId: "file:g", fotoName: "r.jpg", zustand: "einsatzbereit" };
  const vorher = await stand();
  const a = await SB.rpc("material_rueckgabe_einreichen", { p_rueckgabe: r, p_audit: null });
  const nachher = await stand();
  const ab = JSON.parse(nachher.value).rueckgaben.find((x) => x.id === r.id) || null;
  return { code: a.error ? a.error.code : null, text: a.error ? a.error.message : "", menge: ab ? ab.menge : null,
    unveraendert: String(nachher.version) === String(vorher.version) && nachher.value === vorher.value };
}

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await admin("insert into auth.users (id, email) values ($1, 'berta@stk.test')", [BERTA_U]);
  await admin("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, 'berta@stk.test', 'mitarbeiter', 'mitarbeiter', 'ma-berta')", [BERTA_U]);
  await admin("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
    [JSON.stringify({ mitarbeiter: [{ id: "ma-berta", name: "Berta Muster", email: "berta@stk.test" }] })]);
  await admin("insert into public.app_state (key, value, version) values ($1, $2, 7) on conflict (key) do update set value = excluded.value, version = 7", [KEY, JSON.stringify(START())]);
  for (const m of ["warn", "log", "info"]) vi.spyOn(console, m).mockImplementation(() => {});
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

describe("P004-01 · Server-Tür : eine Stückzahl ist ganz (hinter dem Schalter)", () => {
  it("die Migration 20261111307000 ist gespielt, Signatur, SECURITY DEFINER und Grants sind die alten", async () => {
    expect(migrationsListe().some((f) => String(f).includes("20261111307000"))).toBe(true);
    const [p] = await admin("select prosecdef, proconfig::text as cfg, prosrc like '%material_stueck_ganz%' as wache from pg_proc where proname = 'material_rueckgabe_einreichen'");
    expect({ definer: p.prosecdef, wache: p.wache }).toEqual({ definer: true, wache: true });
    expect(p.cfg).toMatch(/search_path=/);
    const [g] = await admin("select has_function_privilege('authenticated', 'public.material_rueckgabe_einreichen(jsonb, jsonb)', 'execute') as auth, has_function_privilege('anon', 'public.material_rueckgabe_einreichen(jsonb, jsonb)', 'execute') as anon");
    expect(g).toEqual({ auth: true, anon: false });
  }, 120000);
  it("① Schalter AUS (Standard) : 5,5 Stück gehen durch wie vor der Migration", async () => {
    await schalter(null);
    const x = await einreichen("art-gitter", 5.5);
    expect({ code: x.code, menge: x.menge }).toEqual({ code: null, menge: 5.5 });
  }, 120000);
  it("④ ein anderer Wert als « an » (« ein ») ist AUS", async () => {
    await schalter("ein");
    expect((await einreichen("art-gitter", 1.5)).code).toBeNull();
  }, 120000);
  it("② Schalter AN : 5,5 Stück → 22023, nichts geschrieben", async () => {
    await schalter("an");
    const x = await einreichen("art-gitter", 5.5);
    expect({ code: x.code, unveraendert: x.unveraendert }).toEqual({ code: "22023", unveraendert: true });
    expect(x.text).toContain("Stückzahl muss eine ganze Zahl sein");
  }, 120000);
  it("③ Schalter AN : 5 Stück gehen ; 5,5 Meter gehen ; ohne Einheit gilt Stück", async () => {
    await schalter("an");
    expect((await einreichen("art-gitter", 5)).menge).toBe(5);
    expect((await einreichen("art-kabel", 5.5)).menge).toBe(5.5);
    expect((await einreichen("art-ohne", 2.5)).code).toBe("22023");
    expect((await einreichen("art-ohne", 2)).menge).toBe(2);
  }, 120000);
  it("④ die alten Wachen stehen : menge 0 → 22023 ; mehr als draußen → abgelehnt", async () => {
    await schalter("an");
    expect((await einreichen("art-gitter", 0)).code).toBe("22023");
    const zuViel = await einreichen("art-kabel", 9999);
    expect(zuViel.code).not.toBeNull(); expect(zuViel.unveraendert).toBe(true);
  }, 120000);
});
