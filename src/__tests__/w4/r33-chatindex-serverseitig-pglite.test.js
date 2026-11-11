// ============================================================
//  R3.3 · PERF P2 (27.10.2026) — 20261029160100 : L'INDEX DES FILS SE TIENT
//  AU SERVEUR, ET L'OUVERTURE DU POSTEINGANG N'ÉCRIT PLUS RIEN.
//   ① un MA écrit son fil → le fil entre à state:chatindex dans la même
//     transaction ; réécrire le fil ne touche plus l'index (version stable) ;
//     un fil sans message n'y entre pas ; le monde démo a son propre index ;
//   ② la Disposition (lohn) ouvre son Posteingang → 0 écriture, le fil est là ;
//   ③ ROUGE SANS LE CORRECTIF : déclencheur coupé, le même geste répare
//     l'index en ouvrant (la réparation du client reste le filet) ;
//   ④ le remplissage de la migration inscrit les fils déjà écrits (rejouable).
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "./_pglite-rest.js";

vi.mock("@supabase/supabase-js", async () => (await import("./_pglite-rest.js")).supabaseModul());

const MA1 = "00000000-0000-4000-8000-0000033c0001";
const LOHN = "00000000-0000-4000-8000-0000033c0002";
const MIGRATION = "20261029160100_r33_chatindex_serverseitig.sql";
const roh = async (text, p) => (await G.db.query(text, p)).rows;
// le harnais REST joue sous `authenticated` sur la même connexion : les gestes
// d'administration attendent que ses lectures de fond se taisent.
import { ruhe as stilleRuhe } from "../_stille.js"; const ruhe = stilleRuhe;   // LOT H : le silence réel de l'app, au plus la seconde d'avant (40 × 25 ms)
const admin = async (text) => { await ruhe(); await G.db.exec("reset role; " + text); };
const index = async (k = "state:chatindex") => { const r = await roh("select value, version from public.app_state where key = $1", [k]); return r.length ? { ids: JSON.parse(r[0].value), v: Number(r[0].version) } : null; };
const fadenAlsMa = async (konvId, messages) => {
  await G.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: MA1, role: "authenticated" })]);
  await G.db.exec("set role authenticated");
  try {
    await G.db.query(`insert into public.app_state (key, value, version) values ($1, $2, 1)
      on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1`, ["chat:konv:" + konvId, JSON.stringify({ messages })]);
  } finally { await G.db.exec("reset role"); }
};
const nachricht = (id) => ({ id, vonId: "ma-1", vonName: "Anna Muster", text: "Frage zum Lohn", ts: "2026-10-27T08:00:00Z" });
const schreibend = () => G.protokoll.filter((p) => (p.op && p.op !== "select") || (p.rpc && !/lesen|lesbar|meldungen|praefix/.test(p.rpc)));

let S, V, CHAT, LOGIC;
beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await roh("insert into auth.users (id, email) values ($1, 'ma1@r33.test'), ($2, 'lohn@r33.test')", [MA1, LOHN]);
  await roh("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma1@r33.test', 'mitarbeiter', 'ma-1', 'Anna Muster')", [MA1]);
  await roh("insert into public.profiles (id, email, role, drole) values ($1, 'lohn@r33.test', 'disposition', 'lohn')", [LOHN]);
  await roh("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1), ('state:chatindex', '[]', 1)",
    [JSON.stringify({ mitarbeiter: [{ id: "ma-1", name: "Anna Muster" }, { id: "ma-2", name: "Bert Beispiel" }] })]);
  const ls = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {},
    dispatchEvent: () => true, location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
  await import("../../supabase.js");
  S = await import("../../lib/storage.js");
  S.setDemo(false);
  V = await import("../../lib/verlauf.js");
  ({ chatRepository: CHAT } = await import("../../modules/chat/repository.js"));
  LOGIC = await import("../../modules/chat/logic.js");
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

const posteingangAlsLohn = async () => {
  G.sub = LOHN;
  V.setVerlaufAkteur({ name: "Lea Lohn", rolle: "dispo", drole: "lohn" });
  G.protokoll.length = 0;
  return CHAT.abteilungPosteingang({ drole: "lohn", michId: null });
};

describe("20261029160100 · state:chatindex au serveur", () => {
  it("① le fil du MA entre à l'index dans sa transaction ; réécrire ne touche pas l'index ; vide : rien", async () => {
    const k = LOGIC.abteilungKonvId("lohn", "Anna Muster");
    const v0 = (await index()).v;
    await fadenAlsMa(k, [nachricht("n1")]);
    let i = await index();
    expect(i.ids).toEqual([k]);
    expect(i.v).toBe(v0 + 1);
    await fadenAlsMa(k, [nachricht("n1"), nachricht("n2")]);
    i = await index();
    expect(i.v, "réécrire le fil ne réécrit pas l'index").toBe(v0 + 1);
    const leer = LOGIC.abteilungKonvId("lohn", "Bert Beispiel");
    await fadenAlsMa(leer, []);
    expect((await index()).ids).toEqual([k]);
    await roh("insert into public.app_state (key, value, version) values ('demo:chat:konv:demo-x', $1, 1)", [JSON.stringify({ messages: [nachricht("d1")] })]);
    expect((await index("demo:state:chatindex")).ids).toEqual(["demo-x"]);
    expect((await index()).ids, "le monde réel ne voit pas le fil démo").toEqual([k]);
  });

  it("② le Posteingang s'ouvre sans écrire, et montre le fil", async () => {
    const liste = await posteingangAlsLohn();
    expect(liste.map((x) => x.konvId)).toContain(LOGIC.abteilungKonvId("lohn", "Anna Muster"));
    expect(schreibend(), JSON.stringify(G.protokoll.filter((p) => p.op !== "select"))).toEqual([]);
  });

  it("③ rouge sans le correctif : déclencheur coupé, l'ouverture répare (filet du client intact)", async () => {
    await admin("alter table public.app_state disable trigger trg_97_chatindex_folgen");
    try {
      // r35 (20261029180600) : le fil vide de Bert posé en ① est caché à Anna (elle
      // n'y est pas) ; on le retire pour que son geste soit une création, comme en ①.
      const k = LOGIC.abteilungKonvId("lohn", "Bert Beispiel");
      await admin(`delete from public.app_state where key = 'chat:konv:${k}'`);
      await fadenAlsMa(k, [nachricht("b1")]);
      expect((await index()).ids).not.toContain(k);
      const vor = (await index()).v;
      await posteingangAlsLohn();
      await ruhe();
      expect(schreibend().length, "sans déclencheur, l'ouverture écrit : " + JSON.stringify(G.protokoll.filter((p) => p.op !== "select"))).toBeGreaterThan(0);
      const nach = await index();
      expect(nach.ids, "la réparation du client a inscrit le fil").toContain(k);
      expect(nach.v).toBeGreaterThan(vor);
    } finally { await admin("alter table public.app_state enable trigger trg_97_chatindex_folgen"); }
  });

  it("④ le remplissage inscrit les fils déjà écrits, une fois (migration rejouée)", async () => {
    await admin("alter table public.app_state disable trigger trg_97_chatindex_folgen");
    await roh("insert into public.app_state (key, value, version) values ('chat:konv:alt-1', $1, 1), ('chat:konv:alt-leer', '{\"messages\":[]}', 1)", [JSON.stringify({ messages: [nachricht("a1")] })]);
    await admin("alter table public.app_state enable trigger trg_97_chatindex_folgen");
    await admin(fs.readFileSync(path.join(MIG, MIGRATION), "utf8"));
    const i = await index();
    expect(i.ids).toContain("alt-1");
    expect(i.ids).not.toContain("alt-leer");
    await admin(fs.readFileSync(path.join(MIG, MIGRATION), "utf8"));
    expect((await index()).v, "rejouée : rien de plus").toBe(i.v);
    expect(new Set((await index()).ids).size).toBe((await index()).ids.length);
  });
});
