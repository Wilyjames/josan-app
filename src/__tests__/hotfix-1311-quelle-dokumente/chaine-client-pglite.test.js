// ============================================================
//  HOTFIX 13.11.2026 · « Quelle fehlt — Dokumente » (app MA) — LA CHAÎNE RÉELLE.
//  Le client réel (supabase.js + storage.js) d'un MA contre PGlite, toutes les
//  migrations (jusqu'au train 37 et ses hotfix), e16_01 EIN : les portes du MA
//  répondent (wahlkoepfe NULL, ma_koepfe liste), la ligne lui est fermée.
//  ① UNE lecture sGet("state:dokumente") qui tombe → leseFehler + quelleFehlt =
//    ["state:dokumente"] : c'est la source du bandeau ;
//  ② la relecture suivante l'efface, et le MA lit ses documents par ses portes.
//  Le jugement du bandeau (MA : ce n'est pas un Lesefehler) est dans
//  ma-dokumente-kein-lesefehler.test.jsx. DONNÉES INVENTÉES.
// ============================================================
import { it, vi, expect } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "../w4/_pglite-rest.js";
vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());
const MA = "00000000-0000-4000-8000-0000000f1101";
const roh = async (t, p) => { await G.reihe(() => {}); await G.db.exec("reset role"); return (await G.db.query(t, p)).rows; };
const dok = (id, extra) => ({ id, vorlage: "ln", version: 1, zustand: "verteilt", umlauf: [], unterschriften: [], felder: { notiz: "x" }, ...extra });
it("chaîne réelle MA : une chute de state:dokumente fait le bandeau, la relecture l’efface", async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await roh("insert into auth.users (id, email) values ($1, 'ma@x.test')", [MA]);
  await roh("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma@x.test', 'mitarbeiter', 'm-1', 'Anna Muster')", [MA]);
  await roh(`insert into public.app_config (key, value) values ('kv_spiegel', '{"dokumente":"an"}'::jsonb) on conflict (key) do update set value = excluded.value`);
  await roh(`insert into public.app_config (key, value) values ('read_from', '{"schreib_zeile.dokumente":"ein","lies_zeile.dokumente":"ein","dokumente:cas":"fiche"}'::jsonb) on conflict (key) do update set value = excluded.value`);
  const setzen = (k, v) => roh(`insert into public.app_state (key, value, version, updated_at) values ($1, $2, 1, clock_timestamp()) on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, [k, JSON.stringify(v)]);
  await setzen("app:stammdaten", { mitarbeiter: [{ id: "m-1", name: "Anna Muster" }] });
  await setzen("plan:week:KW46", { tag: "KW46", monday: "2026-11-09T00:00:00.000Z", gruppen: [] });
  await setzen("state:dokumente", [dok("d-1", { baustelle: "KW46|0", zeitraum: { tage: [0] } }), dok("d-2", { baustelle: "KW46|3", zeitraum: { tage: [0] } })]);
  await roh("select public.kv_spiegel_angleichen('dokumente', true)");
  await roh("select public.kv_zeilen_rueckfuellen('dokumente', true)");
  await roh("select public.kv_zeilen_form_rueckfuellen('dokumente')").catch((e) => console.info('form', e.message));
  await roh("update public.app_state_c15_schalter set scharf = true where tuer = 'e16_01'");
  const ls = new Map([["josan:letzteRolle", "mitarbeiter"]]);
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)), removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true, location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  const logs = [];
  for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation((...a) => logs.push(m + " " + a.map(String).join(" ").slice(0, 300)));
  G.anmelden(MA);
  await new Promise((r) => setTimeout(r, 50));
  await import("../../supabase.js");
  const S = await import("../../lib/storage.js");
  const LF = await import("../../lib/leseFehler.js");
  const KE = await import("../../lib/kvEigen.js");
  S.setDemo(false);
  const BF = await import("../../data/backendFlag.js");
  BF._readFromFuerBank({ "schreib_zeile.dokumente": "ein", "lies_zeile.dokumente": "ein", "dokumente:cas": "fiche" });
  const aus = [];
  const q0 = G.db.query.bind(G.db); let fallen = 0;
  G.db.query = (t, p) => (fallen > 0 && /app_state|kv_zeilen|eigen/.test(t) && !/set_config/.test(t) ? (fallen--, Promise.reject(Object.assign(new Error("simulierter Ausfall"), { code: "57014" }))) : q0(t, p));
  fallen = 1;
  { const st = await S.sGetStand("state:dokumente", []); expect(st.gefallen).toBe("netz"); expect(LF.leseFehlerListe().map((x) => x.key)).toEqual(["state:dokumente"]); expect(KE.quelleFehltListe()).toEqual(["state:dokumente"]); aus.push(`FALL → ${JSON.stringify(st)} ; leseFehler=${JSON.stringify(LF.leseFehlerListe().map((x) => [x.key, x.status, x.roh.slice(0, 80)]))} ; quelleFehlt=${JSON.stringify(KE.quelleFehltListe())}`); }
  for (let i = 0; i < 3; i++) {
    const st = await S.sGetStand("state:dokumente", []);
    expect(st.gefallen).toBe(null); expect(LF.leseFehlerListe()).toEqual([]); expect(KE.quelleFehltListe()).toEqual([]);
    aus.push(`sGet #${i} → ${JSON.stringify(st).slice(0, 200)} ; leseFehler=${JSON.stringify(LF.leseFehlerListe().map((x) => [x.key, x.status, String(x.roh && (x.roh.message || x.roh)).slice(0, 200)]))} ; quelleFehlt=${JSON.stringify(KE.quelleFehltListe())}`);
  }
  const MK = await import("../../lib/dokument/maKatalog.js");
  for (let i = 0; i < 2; i++) {
    let r; try { r = await MK.maDokumenteLesen({ data: { stammdaten: { mitarbeiter: [{ id: "m-1", name: "Anna Muster" }] }, weeks: [] }, person: { name: "Anna Muster", maId: "m-1" } }); } catch (e) { r = "WURF " + e.message; }
    expect(Array.isArray(r)).toBe(true); expect(KE.quelleFehltListe()).toEqual([]);
    aus.push(`maDok #${i} → ${JSON.stringify(r).slice(0, 200)} ; leseFehler=${JSON.stringify(LF.leseFehlerListe().map((x) => x.key))} ; quelleFehlt=${JSON.stringify(KE.quelleFehltListe())}`);
  }
  expect(G.protokoll.filter((p) => p.rpc && p.status >= 400)).toEqual([]);
  aus.push("protokoll : " + JSON.stringify(G.protokoll.map((p) => [p.rpc || p.tabelle, p.key, p.status, p.fehler && p.fehler.slice(0, 120)])));
  aus.push("logs : " + logs.slice(0, 20).join("\n  "));
  if (process.env.SONDE_AUS) fs.writeFileSync(process.env.SONDE_AUS, aus.join("\n") + "\n");
  vi.unstubAllGlobals(); await G.schliessen();
}, 600000);
