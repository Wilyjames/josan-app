// ============================================================
//  T44 · P1 P56 (ZF-06, risques résiduels) — UNE CASE SANS LIGNE MIROIR.
//
//  Verdict M6 du 16.11.2026 (20261116T154330Z-M6-M3_ma-b-yftv), part 1 :
//  « après une écriture Ist, chaque case de state:ist a sa ligne dans
//  ist_zeiten (miroir kv_spiegel.ist). Une case sans ligne est un ROUGE nommé
//  (semaine, jour, case). […] Sous AUS : on DÉTECTE et on journalise, rien
//  n'est refusé. » La part 2 (« plan non écrit en 10 s ») est FERMÉE au 44 :
//  rien n'est codé pour elle, ici ni ailleurs.
//
//  Harnais repris de r1-zf06-garde-server-pglite (B.r1, 06.11) : PGlite, les
//  migrations, le REST simulé, kv_spiegel.ist allumé. DONNÉES INVENTÉES.
//
//   ① TÉMOIN : le miroir pose bien la ligne d'une case écrite — l'invariant
//     tient quand tout va bien (sinon le banc ne mesurerait rien) ;
//   ② la ligne retirée à la main, l'invariant est VIOLÉ, et le guetteur le
//     NOMME : semaine, jour, case — et rien d'autre (ni nom, ni heure) ;
//   ③ il ne REFUSE rien : l'écriture Ist passe comme avant, trou ou pas ;
//   ④ AUS : le miroir n'est pas même lu, et rien n'est journalisé ;
//   ⑤ le miroir illisible n'est pas un trou prouvé (on ne crie pas au rouge
//     sur une question qu'on n'a pas pu poser).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import fs from "node:fs";
import { G } from "../w4/_pglite-rest.js";
import { ruhe as stilleRuhe } from "../_stille.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const ruhe = stilleRuhe;
const EL = "00000000-0000-4000-8000-0000035bf0e1";
const KEY = "state:ist";
const WT = "2026-11-02";
const K1 = `${WT}_0_1_0`;
const WOCHE = { blocks: [{ p: [[null, ["100", "Anna Muster", "", "", "m-1"]]] }] };
const roh = async (t, p) => (await G.db.query(t, p)).rows;
const ls = new Map();

async function tab() {
  vi.resetModules();
  Object.assign((await import("../w4/_pglite-rest.js")).G, { db: G.db, sub: G.sub, protokoll: G.protokoll });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {},
    dispatchEvent: () => true, location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  vi.stubGlobal("navigator", { onLine: true });
  await import("../../supabase.js");
  const S = await import("../../lib/storage.js");
  S.setDemo(false);
  await ruhe();
  return S;
}
const spiegelZeilen = async () => (await roh("select source_key from public.ist_zeiten where woche_tag = $1", [WT])).map((r) => r.source_key).filter(Boolean);

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await roh("insert into auth.users (id, email) values ($1, 'el@zf06p56.test')", [EL]);
  await roh("insert into public.profiles (id, email, role, drole, name) values ($1, 'el@zf06p56.test', 'dispo', 'einsatzleiter', 'Erika Leitung')", [EL]);
  await roh("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1)",
    [JSON.stringify({ mitarbeiter: [{ id: "m-1", name: "Anna Muster" }] })]);
  await roh("insert into public.app_state (key, value, version) values ($1, $2, 1)", ["plan:week:" + WT, JSON.stringify(WOCHE)]);
  await roh("insert into public.app_state (key, value, version) values ($1, '{}', 1)", [KEY]);
  await roh(`insert into public.app_config (key, value) values ('kv_spiegel', '{"ist":"an"}'::jsonb)
     on conflict (key) do update set value = excluded.value`);
  G.sub = EL;
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } });
  for (const f of ["warn", "log", "info"]) vi.spyOn(console, f).mockImplementation(() => {});
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

describe("T44 · P56 · ZF-06 · une case de state:ist sans sa ligne miroir", () => {
  it("① TÉMOIN : une case écrite reçoit sa ligne dans ist_zeiten", async () => {
    const S = await tab();
    await S.sSet(KEY, { [K1]: { von: "07:00", bis: "15:00", ts: "t" } });
    await ruhe();
    const zeilen = await spiegelZeilen();
    expect(zeilen, "le miroir pose la ligne de la case").toContain("state:ist|" + K1);
  }, 180000);

  it("② la ligne retirée : le guetteur NOMME le trou — semaine, jour, case, rien d'autre", async () => {
    const { spiegelLuecken, zf06Nachpruefen, zf06Setzen } = await import("../../modules/zeitbefund/zf06Spiegel.js");
    await roh("delete from public.ist_zeiten where source_key = $1", ["state:ist|" + K1]);
    const zeilen = await spiegelZeilen();
    expect(zeilen).not.toContain("state:ist|" + K1);

    const pur = spiegelLuecken({ [K1]: { von: "07:00" } }, zeilen);
    expect(pur).toHaveLength(1);
    expect(pur[0]).toMatchObject({ key: K1, woche: WT, block: 0, tag: 1, pos: 0 });
    expect(pur[0].text).toContain(WT);
    expect(pur[0].text).toContain("Tag 1");
    expect(pur[0].text).toContain("Kasten 0/0");
    //  Nommé, mais muet sur les personnes et les heures.
    expect(pur[0].text).not.toContain("Anna");
    expect(pur[0].text).not.toContain("07:00");

    zf06Setzen(true);
    const journal = [];
    const r = await zf06Nachpruefen({ woche: WT, istWert: { [K1]: { von: "07:00" } },
      leser: spiegelZeilen, journal: async (e) => journal.push(e) });
    zf06Setzen(null);
    expect(r.aus).toBe(false);
    expect(r.geprueft).toBe(true);
    expect(r.luecken).toHaveLength(1);
    expect(journal).toHaveLength(1);
    expect(journal[0].aktion).toBe("zf06_spiegel_luecke");
    expect(journal[0].ref_text).toBe(K1);
    expect(journal[0].woche).toBe(WT);
  }, 180000);

  it("③ il ne refuse RIEN : l'écriture Ist passe, trou ou pas", async () => {
    const { zf06Setzen } = await import("../../modules/zeitbefund/zf06Spiegel.js");
    zf06Setzen(true);
    const S = await tab();
    const K2 = `${WT}_0_2_0`;
    let fehler = null;
    const alt = (await S.sGet(KEY, {})) || {};
    await S.sSet(KEY, { ...alt, [K2]: { von: "08:00", bis: "16:00", ts: "t" } }).catch((e) => { fehler = String((e && e.message) || e); });
    await ruhe();
    zf06Setzen(null);
    expect(fehler, "aucun refus : un miroir en retard ne coûte pas ses heures à un homme").toBe(null);
    const wert = JSON.parse((await roh("select value from public.app_state where key = $1", [KEY]))[0].value);
    expect(wert[K2], "la case est bien écrite").toBeTruthy();
  }, 180000);

  it("④ AUS : le miroir n'est pas même lu, et rien n'est journalisé", async () => {
    const { zf06Nachpruefen, zf06An, zf06Setzen } = await import("../../modules/zeitbefund/zf06Spiegel.js");
    zf06Setzen(null);
    expect(zf06An(), "sans clé posée, la garde est fermée").toBe(false);
    const leser = vi.fn(async () => []);
    const journal = vi.fn(async () => {});
    const r = await zf06Nachpruefen({ woche: WT, istWert: { [K1]: {} }, leser, journal });
    expect(r.aus).toBe(true);
    expect(r.luecken).toEqual([]);
    expect(leser, "AUS : aucune lecture d'ist_zeiten").not.toHaveBeenCalled();
    expect(journal, "AUS : aucune entrée au Verlauf").not.toHaveBeenCalled();
  }, 180000);

  it("⑤ miroir illisible : ce n'est pas un trou prouvé — rien n'est nommé", async () => {
    const { zf06Nachpruefen, zf06Setzen } = await import("../../modules/zeitbefund/zf06Spiegel.js");
    zf06Setzen(true);
    const journal = vi.fn(async () => {});
    const r = await zf06Nachpruefen({ woche: WT, istWert: { [K1]: {} },
      leser: async () => { throw new Error("ist_zeiten unlesbar"); }, journal });
    zf06Setzen(null);
    expect(r.geprueft, "on ne répond pas à une question qu'on n'a pas pu poser").toBe(false);
    expect(r.luecken).toEqual([]);
    expect(journal).not.toHaveBeenCalled();
  }, 180000);
});
