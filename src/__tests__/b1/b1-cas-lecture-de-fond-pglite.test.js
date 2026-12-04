// ============================================================
//  M10-B1 (04.12.2026) — circuit Plan, écriture en mode `tables`.
//  QUESTION : une lecture de FOND (`readWeek(tag, { basis: false })` — documents
//  Echtzeit, Kraftstoff, cascade Baustelle, relecture temps réel rejetée)
//  avance-t-elle les empreintes CAS (`_gelesen`) de la page, de sorte qu'une
//  écriture SIMPLE de la semaine encore à l'écran (persistAll : import Excel,
//  cascade) défasse sans refus la saisie d'un collègue ?
//  Témoin : sans lecture de fond, la même écriture laisse la saisie du collègue.
//  Harness : celui de k4/duplikat-zwei-geraete-pglite (PGlite, toutes les
//  migrations, PostgREST nachgebildet, deux graphes de modules). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { AsyncLocalStorage } from "node:async_hooks";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__k4Rest || (globalThis.__k4Rest = await import("../w4/_pglite-rest.js"));
  return m.supabaseModul();
});

const ALS = new AsyncLocalStorage();
const GERAET_A = "00000000-0000-4000-8000-0000b1a00001";
const GERAET_B = "00000000-0000-4000-8000-0000b1a00002";
let G, A, B;
const adapter = {};
const lsMaps = { A: new Map(), B: new Map(), _: new Map() };
const ls = () => lsMaps[ALS.getStore() || "_"];
const klon = (x) => JSON.parse(JSON.stringify(x));

async function geraetLaden(name) {
  vi.resetModules();
  return ALS.run(name, async () => {
    const win = globalThis.window; delete win.__speicher;
    await import("../../supabase.js");
    adapter[name] = win.__speicher;
    const S = await import("../../lib/storage.js"); S.setDemo(false);
    const P = await import("../../data/repositories/planung.js");
    const F = await import("../../data/repositories/planFondCas.js");
    return { name, S, P, F };
  });
}
const im = (D, fn) => ALS.run(D.name, fn);

beforeAll(async () => {
  G = (globalThis.__k4Rest = globalThis.__k4Rest || await import("../w4/_pglite-rest.js")).G;
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  for (const [id, n] of [[GERAET_A, "a"], [GERAET_B, "b"]]) {
    await G.db.query(`insert into auth.users (id, email) values ($1, $2)`, [id, `dispo-${n}@b1.test`]);
    await G.db.query(`insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', 'master')`, [id, `dispo-${n}@b1.test`]);
  }
  await G.db.query(`update public.app_config set value = jsonb_set(value, '{planung}', '"tables"') where key = 'read_from'`);
  Object.defineProperty(G, "sub", { configurable: true, get: () => (ALS.getStore() === "B" ? GERAET_B : GERAET_A), set: () => {} });
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls().has(k) ? ls().get(k) : null), setItem: (k, v) => ls().set(k, String(v)),
    removeItem: (k) => ls().delete(k), key: (i) => [...ls().keys()][i] ?? null, get length() { return ls().size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  const win = { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage };
  Object.defineProperty(win, "storage", { configurable: true,
    get: () => (ALS.getStore() && adapter[ALS.getStore()]) || win.__speicher,
    set: (v) => { win.__speicher = v; } });
  vi.stubGlobal("window", win);
  for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {});
  A = await geraetLaden("A");
  B = await geraetLaden("B");
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G && G.db) await G.db.close(); });

async function wocheAnlegen(tag, monday) {
  const { emptyBlock } = await import("../../lib/woche.js");
  const blocks = ["Nordstrecke", "Südtunnel"].map((t, n) => ({ ...emptyBlock(), addr: "", rechnr: "", titles: Array(7).fill(t),
    days: Array.from({ length: 7 }, (_, i) => ({ uhrzeit: i < 5 ? "07:00 - 16:00" : "", kunde: "", sid: `b1-${n}-${i}`, status: "", kritisch: "", ln: "", lo: "", re: "" })),
    pers: [] }));
  await im(A, () => A.P.planungRepository.writeWeek(tag, { tag, monday, blocks }));
}
const serverKunde = async (tag, bi, d) => {
  const w = await im(B, () => B.P.planungRepository.readWeek(tag, { basis: false }));
  return w && w.blocks[bi] && w.blocks[bi].days[d] && w.blocks[bi].days[d].kunde;
};

async function ablauf(tag, monday, { lesenDazwischen, uebernehmen = false }) {
  await wocheAnlegen(tag, monday);
  const schirmA = klon(await im(A, () => A.P.planungRepository.readWeek(tag)));     // l'écran de A
  const wB = klon(await im(B, () => B.P.planungRepository.readWeek(tag)));
  wB.blocks[1].days[2].kunde = "Kunde von B";                                       // B saisit sur le Kasten 1
  await im(B, () => B.P.planungRepository.writeWeek(tag, wB));
  let schirm = schirmA;
  if (lesenDazwischen) {
    const fond = await im(A, () => A.P.planungRepository.readWeek(tag, { basis: false }));   // lecture de fond chez A
    if (uebernehmen) { schirm = klon(fond); await im(A, () => A.P.planBasisUebernehmen(tag, fond)); }   // l'écran l'ADOPTE (temps réel)
  }
  schirm.blocks[0].days[2].kunde = "Kunde von A";                                   // A saisit sur le Kasten 0 …
  let refus = null;
  try { await im(A, () => A.P.planungRepository.writeWeek(tag, schirm)); }         // … et écrit la semaine de l'écran (persistAll)
  catch (e) { refus = e && e.code; }
  return { refus, k1: await serverKunde(tag, 1, 2), k0: await serverKunde(tag, 0, 2) };
}

describe("B1 · une lecture de fond n'arme pas une écriture périmée", () => {
  it("TÉMOIN · sans lecture de fond : la saisie de B tient", async () => {
    A.F.fondLesenOhneCasSetzen(null);
    const r = await ablauf("07.12-13.12.26", "2026-12-06T23:00:00.000Z", { lesenDazwischen: false });
    expect(r.k1, JSON.stringify(r)).toBe("Kunde von B");
  }, 120000);
  it("TÉMOIN AUS (l'app d'hier) · avec lecture de fond, la saisie de B est défaite sans refus", async () => {
    A.F.fondLesenOhneCasSetzen(null);
    const r = await ablauf("14.12-20.12.26", "2026-12-13T23:00:00.000Z", { lesenDazwischen: true });
    expect(r, "le défaut mesuré").toEqual({ refus: null, k1: "", k0: "Kunde von A" });
  }, 120000);
  it("AN · avec lecture de fond : la saisie de B tient, et celle de A aussi", async () => {
    A.F.fondLesenOhneCasSetzen(true);
    try {
      const r = await ablauf("21.12-27.12.26", "2026-12-20T23:00:00.000Z", { lesenDazwischen: true });
      expect(r.k1, "la saisie du collègue a été défaite sans refus : " + JSON.stringify(r)).toBe("Kunde von B");
      expect(r.k0, JSON.stringify(r)).toBe("Kunde von A");
    } finally { A.F.fondLesenOhneCasSetzen(null); }
  }, 120000);
  it("AN · l'écran qui ADOPTE la lecture de fond écrit sur ses empreintes : les deux saisies tiennent", async () => {
    A.F.fondLesenOhneCasSetzen(true);
    try {
      const r = await ablauf("28.12-03.01.27", "2026-12-27T23:00:00.000Z", { lesenDazwischen: true, uebernehmen: true });
      expect(r, JSON.stringify(r)).toEqual({ refus: null, k1: "Kunde von B", k0: "Kunde von A" });
    } finally { A.F.fondLesenOhneCasSetzen(null); }
  }, 120000);
});
