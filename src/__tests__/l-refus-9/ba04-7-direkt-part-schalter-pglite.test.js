// ============================================================
//  L-REFUS-9 · ba04-7 (12.11.2026 ; repris de L-REFUS-7, DERRIÈRE l'interrupteur
//  read_from["ecrire:direkt_part"], AUS par défaut) — 403 EN CONSOLE À LA PREMIÈRE ÉCRITURE
//  D'UNE CLÉ « À PART » NEUVE.
//  Relevé (banc terrain ba-04, profil projektmanager) : « Akte anlegen » →
//  POST app_state (state:dokumentationen, version 1) → 403 « new row violates
//  row-level security policy », puis rpc/app_state_eigen_schreiben → 200.
//  Le geste aboutit ; la console montre le 403.
//   D1  serveur (PGlite, toutes les migrations) : pour ce profil,
//       app_state_lesbar('state:dokumentationen') = false — c'est CONNU d'avance ;
//   D2  EIN — client (src/supabase.js par la porte PostgREST jouée en PGlite) :
//       la première écriture de la clé absente aboutit avec ZÉRO réponse >= 400,
//       et la ligne est en base ;
//   D2b AUS — l'écriture d'avant, mot pour mot : le 403 puis le rejeu K08.3b
//       (app_state_eigen_schreiben), AUCUN appel app_state_lesbar ; la ligne est en base ;
//   D3  EIN, contre-preuve : un profil qui lit la ligne (lesbar = true) garde le
//       chemin REST d'avant (pas de part ; insert ou upsert direct).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__lr9Rest || (globalThis.__lr9Rest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});
const { G } = globalThis.__lr9Rest || (globalThis.__lr9Rest = await import("../w4/_pglite-rest.js"));

const PM = "00000000-0000-4000-8000-00000l7ba047".replace("l", "0");
const GF = "00000000-0000-4000-8000-00000a7ba047";
const KEY = "state:dokumentationen";
const WERT = JSON.stringify({ eintraege: [], zaehler: { "akte|2026": 1 } });   // « Akte anlegen » : le compteur akte|* seul (20261029170100)
const admin = async (text, p) => { await G.db.exec("reset role"); await G.db.query("select set_config('request.jwt.claims', '', false)"); return (await G.db.query(text, p)).rows; };
const ls = new Map();
async function geraet(sub, ein = true) {
  vi.resetModules();
  G.sub = sub;
  vi.stubGlobal("localStorage", { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  const SB = await import("../../supabase.js");
  G.anmelden(sub);
  await new Promise((r) => setTimeout(r, 50));
  SB.supabaseSpeicher._schreibOhneLesenFuerBank(() => (ein ? { "ecrire:direkt_part": "ein" } : {}));   // la carte read_from de l'interrupteur
  return SB;
}

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await admin("insert into auth.users (id, email) values ($1, 'pm@lr7.test'), ($2, 'gf@lr7.test')", [PM, GF]);
  // Le témoin : le premier rôle de ce monde pour lequel le serveur dit app_state_lesbar(KEY) = true.
  await admin("insert into public.profiles (id, email, role, drole) values ($1, 'pm@lr7.test', 'dispo', 'projektmanager'), ($2, 'gf@lr7.test', 'dispo', 'projektmanager')", [PM, GF]);
  const rollen = (await admin("select distinct rolle from public.role_permissions order by rolle")).map((x) => x.rolle);
  let witness = null;
  for (const rolle of rollen) {
    await admin("update public.profiles set drole = $2 where id = $1", [GF, rolle]);
    await G.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: GF, role: "authenticated" })]);
    await G.db.exec("set role authenticated");
    let ja = false; try { ja = (await G.db.query("select public.app_state_lesbar($1) as l", [KEY])).rows[0].l === true; } finally { await G.db.exec("reset role"); }
    if (ja) { witness = rolle; break; }
  }
  if (!witness) throw new Error("aucun rôle de ce monde ne lit " + KEY);
  await admin("update public.profiles set drole = $2 where id = $1", [GF, witness]);
  await admin("delete from public.app_state where key = $1", [KEY]);
}, 600000);
afterAll(async () => { if (G.schliessen) await G.schliessen(); else if (G.db) await G.db.close(); });

describe("D1 · le serveur le sait d'avance", () => {
  it("projektmanager : app_state_lesbar(state:dokumentationen) = false", async () => {
    G.sub = PM;
    const SB = await geraet(PM);
    const { data, error } = await SB.supabase.rpc("app_state_lesbar", { p_key: KEY });
    expect(error).toBeNull();
    expect(data).toBe(false);
  });
});

describe("D2 · la première écriture part sans 403", () => {
  it("clé absente, lue absente : 0 réponse >= 400, la ligne est en base", async () => {
    const SB = await geraet(PM);
    G.protokoll.length = 0;
    const r = await SB.supabaseSpeicher.set(KEY, WERT, { da: false, v: null });
    const fehl = G.protokoll.filter((x) => x.status >= 400);
    expect(fehl, JSON.stringify(fehl)).toEqual([]);
    expect(r && r.version).toBe(1);
    const z = await admin("select value, version from public.app_state where key = $1", [KEY]);
    expect(z.length).toBe(1);
    expect(JSON.parse(z[0].value).zaehler["akte|2026"]).toBe(1);
  });
});

describe("D2b · AUS : l'écriture d'avant, mot pour mot", () => {
  it("403 puis rejeu par la part (K08.3b), aucun appel app_state_lesbar ; la ligne est en base", async () => {
    await admin("delete from public.app_state where key = $1", [KEY]);
    const SB = await geraet(PM, false);
    G.protokoll.length = 0;
    const r = await SB.supabaseSpeicher.set(KEY, WERT, { da: false, v: null });
    expect(G.protokoll.some((x) => x.rpc === "app_state_lesbar")).toBe(false);
    expect(G.protokoll.some((x) => x.tabelle === "app_state" && x.status === 403)).toBe(true);
    expect(G.protokoll.some((x) => x.rpc === "app_state_eigen_schreiben" && x.status === 200)).toBe(true);
    expect(r && r.version).toBe(1);
    expect((await admin("select 1 from public.app_state where key = $1", [KEY])).length).toBe(1);
  });
});

describe("D3 · un profil qui lit la ligne garde le chemin d'avant", () => {
  it("profil qui lit la clé (lohn.betraege_lesen) : lesbar = true, insert REST direct, pas de part", async () => {
    await admin("delete from public.app_state where key = $1", [KEY]);
    const SB = await geraet(GF);
    const { data } = await SB.supabase.rpc("app_state_lesbar", { p_key: KEY });
    expect(data).toBe(true);
    G.protokoll.length = 0;
    await SB.supabaseSpeicher.set(KEY, WERT, { da: false, v: null });
    expect(G.protokoll.filter((x) => x.status >= 400)).toEqual([]);
    expect(G.protokoll.some((x) => x.rpc === "app_state_eigen_schreiben")).toBe(false);
    expect(G.protokoll.some((x) => x.tabelle === "app_state" && ["insert", "upsert"].includes(x.op) && x.status === 200)).toBe(true);
  });
});
