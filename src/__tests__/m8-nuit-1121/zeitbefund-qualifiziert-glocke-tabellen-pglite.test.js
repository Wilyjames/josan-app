// ============================================================
//  NUIT 21.11.2026 (M8.lohn) — « bitte qualifizieren » TOMBE, SUR LE CHEMIN TABLES (celui de la prod).
//
//  Le banc voisin (zeitbefund-qualifiziert-glocke.test.js) joue le backend de démonstration. La
//  production écrit la cloche dans la table : read_from.notifications = "tables",
//  "notifications:kv" = "aus" → `glocke_senden` émet, `glocke_zurueckziehen` (20261107170100) retire.
//  Ce banc joue TOUTES les migrations (PGlite), sous RLS, le client réel (storage.js,
//  zeitbefundRepository, notificationsRepository NON simulés), DEUX comptes :
//    – S : le Sakra, un compte MITARBEITER — il signale l'absent (la cloche part de SON compte) ;
//    – E : une Einsatzleitung — elle qualifie : le retrait d'un AUTRE compte passe, pour tout le bureau ;
//    – le Sakra corrige lui-même en « anwesend » : il retire ce qu'il a émis.
//  Chaque acte dans une session NEUVE (graphe de modules rechargé). DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { AsyncLocalStorage } from "node:async_hooks";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__k4Rest || (globalThis.__k4Rest = await import("../w4/_pglite-rest.js"));
  const { glockeKlient } = await import("../k4/_glocke-rest.js");
  const modul = m.supabaseModul();
  return { ...modul, createClient: (...a) => glockeKlient(modul.createClient(...a), m.G) };
});

const ALS = new AsyncLocalStorage();
const KONTEN = {
  E: { id: "00000000-0000-4000-8000-0000c1a00001", email: "leitung@m8l.test", role: "disposition", drole: "einsatzleiter" },
  S: { id: "00000000-0000-4000-8000-0000c1a00003", email: "sakra@m8l.test", role: "mitarbeiter", drole: null, maKv: "m8l-ma-1", maUuid: "00000000-0000-4000-8000-0000c1a0f001" },
};
const KLE = "zeitbefund:qualifiziert_glocke_1121";
const WT = "09.11-15.11.26";
// Un cas par essai (mardi, mercredi, jeudi) : la Listen-Wache du serveur interdit de vider state:zeitbefunde entre deux essais.
const fall = (d) => ({ sid: "S-QGT-" + d, tag: "2026-11-1" + (d - 1), person: { name: "Testperson Fiktiv" }, ort: { weekTag: WT, bi: 0, d, pi: 1 } });
// La semaine (forme packWeek) : bloc 0, mardi à jeudi (d=1..3) = le Sakra (p0) et l'absent (p1). Le serveur ne laisse un
// compte Mitarbeiter écrire state:anwesen que dans SON Block-Tag (app_state_eigen_schreiben).
const zelle = (name, id) => ["Monteur", name, "", "", id, ""];
const leer = () => ["", "", "", ""];
const WOCHE = { tag: WT, monday: "2026-11-09T00:00:00.000Z", blocks: [{ a: "Baustelle OT", rn: "", t: ["", "OT", "OT", "OT", "", "", ""], d: [], m: [],
  p: [[leer(), zelle("Sakra Probe", "m8l-ma-1"), zelle("Sakra Probe", "m8l-ma-1"), zelle("Sakra Probe", "m8l-ma-1"), leer(), leer(), leer()],
      [leer(), zelle("Testperson Fiktiv", "m8l-ma-2"), zelle("Testperson Fiktiv", "m8l-ma-2"), zelle("Testperson Fiktiv", "m8l-ma-2"), leer(), leer(), leer()]] }] };
const SAKRA = { melderTeam: "OT", schichtTeam: "OT", melder: "Sakra (erfunden)", rolle: "mitarbeiter" };
let G;
const adapter = {};
const lsMaps = {};
const ls = () => (lsMaps[ALS.getStore() || "_"] = lsMaps[ALS.getStore() || "_"] || new Map());
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
let lfd = 0;

async function sitzung(rolle) {
  const name = `s${++lfd}${rolle}`;
  vi.resetModules();
  return ALS.run(name, async () => {
    const win = globalThis.window; delete win.__speicher;
    await import("../../supabase.js");
    adapter[name] = win.__speicher;
    const S = await import("../../lib/storage.js"); S.setDemo(false);
    const BF = await import("../../data/backendFlag.js");
    const N = await import("../../modules/notifications/repository.js");
    const Z = await import("../../modules/zeitbefund/repository.js");
    for (let i = 0; i < 100 && BF.backendFuer("notifications") !== "tables"; i++) await schlaf(20);
    return { name, S, BF, R: N.notificationsRepository, Z: Z.zeitbefundRepository };
  });
}
const im = (D, fn) => ALS.run(D.name, fn);
const admin = (text, p) => G.reihe(() => G.db.query(text, p));

async function karte(an) {
  const K = { notifications: "tables", "notifications:kv": "aus", ...(an ? { [KLE]: "an" } : {}) };
  await admin(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value`, [JSON.stringify(K)]);
}
async function weltAufbauen() {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  for (const k of Object.values(KONTEN)) {
    await G.db.query(`insert into auth.users (id, email) values ($1, $2)`, [k.id, k.email]);
    if (k.maUuid) await G.db.query(`insert into public.mitarbeiter (id, source_key, name) values ($1, $2, 'Sakra Probe')`, [k.maUuid, k.maKv]);
    await G.db.query(`insert into public.profiles (id, email, role, drole, mitarbeiter_id, mitarbeiter_uuid) values ($1, $2, $3, $4, $5, $6)`,
      [k.id, k.email, k.role, k.drole, k.maKv || null, k.maUuid || null]);
  }
}

beforeAll(async () => {
  G = (globalThis.__k4Rest = globalThis.__k4Rest || await import("../w4/_pglite-rest.js")).G;
  await weltAufbauen();
  Object.defineProperty(G, "sub", { configurable: true, get: () => { const s = ALS.getStore() || ""; return KONTEN[s.slice(-1)] ? KONTEN[s.slice(-1)].id : KONTEN.E.id; }, set: () => {} });
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls().has(k) ? ls().get(k) : null), setItem: (k, v) => ls().set(k, String(v)),
    removeItem: (k) => ls().delete(k), key: (i) => [...ls().keys()][i] ?? null, get length() { return ls().size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  const win = { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    location: { search: "", hostname: "localhost", origin: "http://bank" }, localStorage: globalThis.localStorage };
  Object.defineProperty(win, "storage", { configurable: true,
    get: () => (ALS.getStore() && adapter[ALS.getStore()]) || win.__speicher,
    set: (v) => { win.__speicher = v; } });
  vi.stubGlobal("window", win);
  for (const m of ["warn", "log", "info", "error"]) vi.spyOn(console, m).mockImplementation(() => {});
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G && G.db) await Promise.race([G.schliessen().catch(() => {}), schlaf(3000)]); }, 20000);

/** La carte posée, aucune cloche de Zeitbefund, la semaine au plan. */
async function neu(an) {
  await karte(an);
  await admin("delete from public.notifications where quelle_id like 'zeitbefund:%'");
  const E = await sitzung("E");
  await im(E, async () => { await E.S.sSet("plan:week:" + WT, WOCHE); });
}
const melden = async (d, status) => { const S = await sitzung("S"); return im(S, () => S.Z.melden({ ...fall(d), ...SAKRA, heute: fall(d).tag, status })); };
const qualifizieren = async (d) => { const E = await sitzung("E"); return im(E, () => E.Z.qualifizieren({ ...fall(d), status: "abwesend", grund: "krank", akteur: "Einsatzleitung (erfunden)", rolle: "einsatzleiter" })); };
const zeilen = async () => (await admin(`select n.quelle_id, n.an, n.titel, n.zurueckgezogen_am is not null as zurueck, p.role as absender
  from public.notifications n left join public.profiles p on p.id = n.absender_id where n.quelle_id like 'zeitbefund:%' order by n.created_at`)).rows;

describe("NUIT 21.11 · Zeitbefund, chemin TABLES — « bitte qualifizieren » tombe quand le fait est tranché", () => {
  it("le décor est celui de la prod : la table fait foi, sans copie au magasin", async () => {
    await karte(true);
    const E = await sitzung("E");
    expect(await im(E, () => E.BF.backendFuer("notifications"))).toBe("tables");
    expect(await im(E, () => E.BF.kvAus("notifications"))).toBe(true);
  }, 120000);

  it("clé AN : la cloche part du compte du Sakra ; la qualification de l'Einsatzleitung (autre compte) la retire", async () => {
    await neu(true);
    const m = await melden(1, "abwesend");
    await schlaf(400);
    const vor = await zeilen();
    expect(vor).toHaveLength(1);
    expect(vor[0]).toMatchObject({ quelle_id: "zeitbefund:" + m.id, an: "dispo:einsatzleiter", titel: "Anwesenheit gemeldet — bitte qualifizieren", absender: "mitarbeiter", zurueck: false });
    const q = await qualifizieren(1);
    expect(q.status).toBe("abwesend");
    await schlaf(400);
    const nach = await zeilen();
    expect(nach).toHaveLength(1);
    expect(nach[0].zurueck, "le retrait par un autre compte passe (session de bureau)").toBe(true);
  }, 300000);

  it("clé AN : le Sakra corrige en « anwesend » — il retire la cloche qu'il a émise", async () => {
    await neu(true);
    await melden(2, "abwesend");
    await schlaf(400);
    expect((await zeilen())[0].zurueck).toBe(false);
    const k = await melden(2, "anwesend");
    expect(k.status).toBe("anwesend");
    await schlaf(400);
    expect((await zeilen())[0].zurueck).toBe(true);
  }, 300000);

  it("clé AUS : comme aujourd'hui — la cloche reste après la qualification", async () => {
    await neu(false);
    await melden(3, "abwesend");
    await schlaf(400);
    await qualifizieren(3);
    await schlaf(400);
    const z = await zeilen();
    expect(z).toHaveLength(1);
    expect(z[0].zurueck).toBe(false);
  }, 300000);
});
