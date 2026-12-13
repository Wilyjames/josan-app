// ============================================================
//  N1 (13.12.2026, lot réseau) — LE GARDE DE L'APPELANT, DE BOUT EN BOUT : le vrai supabase.js, le vrai storage.js
//  et le vrai kraftstoffRepository contre une base PGlite jouée en entier (porte PostgREST simulée du lot B,
//  w4/_pglite-rest.js). Bert est un vrai compte Mitarbeiter sous RLS ; il lit state:fuelreq EN PART. Carl a déjà
//  envoyé son Tankbeleg (km 120345, 61,20 €) — Bert ne le voit pas.
//   ① Bert envoie le même plein (même km, même montant) : refus AVANT l'écriture — l'erreur DOPPELBELEG, la phrase
//      des doublons (« … bereits eingereicht (gleicher Kilometerstand und gleicher Betrag). … Kraftstoff-Manager … »),
//      le pré-contrôle serveur appelé, AUCUN Beleg écrit (avant N1 : 23514, « Die Eingabe ist ungültig ») ;
//   ② un autre plein passe : le Beleg est écrit, l'Anfrage passe à « beleg_erhalten ».
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "../w4/_pglite-rest.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const BERT = "00000000-0000-4000-8000-00000005b201";
const F = "state:fuelreq";
const WERTE = {
  "app:stammdaten": { firma: "Josan", schreibrechte: {}, mitarbeiter: [{ id: "bert-b", name: "Bert Brandt" }, { id: "carl-c", name: "Carl Cohn" }] },
  [F]: {
    anfragen: [{ id: "an-c", maId: "carl-c", name: "Carl Cohn", status: "beleg_erhalten", betrag: 60, createdAt: "2026-12-07T07:00:00Z" },
      { id: "an-b", maId: "bert-b", name: "Bert Brandt", status: "ausgezahlt", betrag: 60, createdAt: "2026-12-07T07:05:00Z" },
      { id: "an-b2", maId: "bert-b", name: "Bert Brandt", status: "ausgezahlt", betrag: 50, createdAt: "2026-12-08T07:05:00Z" }],
    transaktionen: [{ id: "tx-c", anfrageId: "an-c", maId: "carl-c", betrag: 60, createdAt: "2026-12-07T07:10:00Z" },
      { id: "tx-b", anfrageId: "an-b", maId: "bert-b", betrag: 60, createdAt: "2026-12-07T07:15:00Z" },
      { id: "tx-b2", anfrageId: "an-b2", maId: "bert-b", betrag: 50, createdAt: "2026-12-08T07:15:00Z" }],
    belege: [{ id: "be-c", transaktionId: "tx-c", dateiId: "d-c", dateien: ["d-c"], dateienSha256: [], belegBetrag: 61.2, kmStand: 120345,
      status: "eingereicht", createdAt: "2026-12-07T08:00:00Z" }],
    bewegungen: [], konten: {}, chats: [],
  },
};
const roh = (text, p) => G.reihe(async () => { await G.db.query("select set_config('request.jwt.claims', '', false)"); return (await G.db.query(text, p)).rows; });
const ruhe = async () => { for (let i = 0; i < 12; i++) await new Promise((r) => setTimeout(r, 20)); };
const voll = async (k) => JSON.parse((await roh("select value from public.app_state where key = $1", [k]))[0].value);
let S, R;

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await roh("insert into auth.users (id, email) values ($1, 'bert@n1.test')", [BERT]);
  await roh("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'bert@n1.test', 'mitarbeiter', 'bert-b', 'Bert Brandt')", [BERT]);
  for (const [k, v] of Object.entries(WERTE)) await roh("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value", [k, JSON.stringify(v)]);
  await roh("insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value", [JSON.stringify({ eigen_eintrag: "ein", eigen_zeile: "ein" })]);
  G.sub = BERT;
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
  R = (await import("../../modules/kraftstoff/repository.js")).kraftstoffRepository;
  await ruhe(); await ruhe();
}, 900000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

describe("N1 · le Tankbeleg d'un collègue : l'écran du Mitarbeiter refuse avant d'écrire", { timeout: 120000 }, () => {
  it("① même plein que Carl : DOPPELBELEG, phrase claire, pré-contrôle appelé, rien d'écrit", async () => {
    const part = await S.sGet(F, null, { frisch: true });
    expect(window.storage.alsTeilGelesen(F)).toBe(true);
    expect((part.belege || []).map((b) => b.id)).toEqual([]);
    G.protokoll.length = 0;
    let fehler = null;
    try { await R.belegEinreichen({ maId: "bert-b", transaktionId: "tx-b", dateiId: "d-b", belegBetrag: 61.2, kmStand: 120345 }); } catch (e) { fehler = e; }
    expect(fehler, "refus attendu").toBeTruthy();
    expect(fehler.code, fehler && fehler.message).toBe("DOPPELBELEG");
    expect(fehler.message).toMatch(/^Dieser Tankbeleg wurde bereits eingereicht \(gleicher Kilometerstand und gleicher Betrag\)\. .*Kraftstoff-Manager/);
    expect(fehler.message).not.toMatch(/ungültig|23514/);
    expect(G.protokoll.some((p) => p.rpc === "kraftstoff_beleg_doppel_vorpruefen")).toBe(true);
    const w = await voll(F);
    expect(w.belege.filter((b) => b.transaktionId === "tx-b")).toEqual([]);
    expect(w.anfragen.find((a) => a.id === "an-b").status).toBe("ausgezahlt");
  });

  it("② un autre plein passe : le Beleg est écrit", async () => {
    await S.sGet(F, null, { frisch: true });
    const r = await R.belegEinreichen({ maId: "bert-b", transaktionId: "tx-b2", dateiId: "d-b2", belegBetrag: 49.9, kmStand: 120801 });
    expect(r && r.beleg && r.beleg.transaktionId).toBe("tx-b2");
    const w = await voll(F);
    expect(w.belege.some((b) => b.transaktionId === "tx-b2")).toBe(true);
    expect(w.anfragen.find((a) => a.id === "an-b2").status).toBe("beleg_erhalten");
  });
});
