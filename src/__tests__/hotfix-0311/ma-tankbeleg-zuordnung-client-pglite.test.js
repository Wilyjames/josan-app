// ============================================================
//  HOTFIX 03.11.2026 (20261103160000) — LE GESTE RÉEL DU MITARBEITER APRÈS
//  LA FERMETURE DE state:tankbelegzuordnung.
//
//  Le MA dépose son Tankbeleg avec ses Baustellen (kraftstoff/repository.js
//  belegEinreichen → zuordnungAendern : lit la carte, pose SON Beleg, écrit
//  la carte). La ligne lui est désormais cachée : la porte du magasin
//  (supabase.js, kvEigen.js) lit SA part et écrit par app_state_eigen_schreiben.
//  Joué de bout en bout (vrais repositories, RLS et triggers de PGlite) :
//  0 réponse >= 400, son Beleg rangé, l'attribution étrangère intacte, et il
//  n'a jamais reçu l'entrée étrangère.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "../w4/_pglite-rest.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const MA1 = "00000000-0000-4000-8000-00000311c001";
const TB = "state:tankbelegzuordnung";
const FREMD = { b9: { baustelleKey: "02.11-08.11.26|1", baustelle: "SUED", note: "Bert", von: "LN-Management", ts: "2026-11-02T07:00:00.000Z" } };
const roh = async (text, p) => (await G.db.query(text, p)).rows;
const voll = async (k) => {
  const r = await roh("select value from public.app_state where key = $1", [k]);
  return r.length ? JSON.parse(r[0].value) : null;
};

let S, KS, V;
beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await roh("insert into public.mitarbeiter (name, source_key) values ('Anna Muster', 'ma-1'), ('Bert Beispiel', 'ma-2')");
  await roh("insert into auth.users (id, email) values ($1, 'ma1@h0311c.test')", [MA1]);
  await roh("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma1@h0311c.test', 'mitarbeiter', 'ma-1', 'Anna Muster')", [MA1]);
  const fuelreq = {
    anfragen: [{ id: "a1", maId: "ma-1", name: "Anna Muster", status: "angenommen", betragFreigegeben: 40, createdAt: "2026-11-01T08:00:00Z",
      schichtId: "02.11-08.11.26_0_1", schichtInfo: { baustelle: "NORD" } },
      { id: "a2", maId: "ma-2", name: "Bert Beispiel", status: "angenommen", createdAt: "2026-11-01T08:00:00Z" }],
    transaktionen: [{ id: "t1", anfrageId: "a1", betrag: 40, createdAt: "2026-11-01T09:00:00Z" }, { id: "t2", anfrageId: "a2", betrag: 30 }],
    belege: [{ id: "b1", transaktionId: "t1", status: "fehlt" }, { id: "b9", transaktionId: "t2", status: "eingereicht" }],
    chats: [], bewegungen: [], konten: {}, rueckzahlungen: [], lohnabzuege: [], belegverluste: [], verbrauchRegeln: { wegToleranzProzent: 5 },
  };
  for (const [k, v] of [["state:fuelreq", fuelreq], [TB, FREMD], ["state:dokumentregister", []], ["state:dokumentregister_zeiger", []]])
    await roh("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(v)]);

  const ls = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {},
    dispatchEvent: () => true, location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  vi.stubGlobal("fetch", async () => ({ ok: true, status: 200, json: async () => ({ routes: [{ distance: 12300 }] }) }));
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
  await import("../../supabase.js");
  S = await import("../../lib/storage.js");
  S.setDemo(false);
  V = await import("../../lib/verlauf.js");
  ({ kraftstoffRepository: KS } = await import("../../modules/kraftstoff/repository.js"));
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

describe("Hotfix 03.11 · le MA range son Tankbeleg par sa part", () => {
  it("Beleg avec Baustelle : 0 réponse >= 400, SON Beleg rangé, l'attribution étrangère intacte", async () => {
    G.sub = MA1;
    V.setVerlaufAkteur({ name: "Anna Muster", rolle: "mitarbeiter", drole: "mitarbeiter" });
    G.protokoll.length = 0;
    await S.sSet("file:h0311-beleg", { name: "beleg.jpg", data: "data:image/jpeg;base64,AA==" });
    await KS.belegEinreichen({ maId: "ma-1", transaktionId: "t1", dateiId: "file:h0311-beleg", belegBetrag: 38,
      baustellen: [{ schichtId: "02.11-08.11.26_0_1", baustelle: "NORD" }] });
    for (let i = 0; i < 40; i++) await new Promise((r) => setTimeout(r, 25));
    const fehler = G.protokoll.filter((p) => p.status >= 400);
    expect(fehler, JSON.stringify(fehler)).toEqual([]);
    const z = await voll(TB);
    expect(z.b9, "l'attribution de Bert").toEqual(FREMD.b9);
    const meine = Object.entries(z).filter(([k]) => k !== "b9");
    expect(meine.length, JSON.stringify(z)).toBe(1);
    expect(meine[0][1]).toMatchObject({ ziele: [{ baustelleKey: "02.11-08.11.26|0", baustelle: "NORD" }], von: "Anna Muster" });
    // ce que la porte lui rend : sa part seule
    S.schreibMarkeVergessen && S.schreibMarkeVergessen(TB);
    const gelesen = await S.sGet(TB, {});
    expect(Object.keys(gelesen)).not.toContain("b9");
  });
});
