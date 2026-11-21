// ============================================================
//  M8.conf2 · nuit 21.11.2026 · n°19b — MESURE (OUI de M3, m3kb / iytt) : LE SAKRA LIT-IL LA CASE
//  DE PRÉSENCE DU COLLÈGUE QU'IL SIGNALE ?
//
//  `zeitbefundRepository.melden` (repository.js l.373–377) relit `state:anwesen[k]` pour deux règles :
//   · le motif reconduit (`vorherGrund`) : un « abwesend » signalé de nouveau garde le motif qualifié ;
//   · la garde n°27 « Sakra hebt Qualifizierung nicht auf » : un « offen » ne défait pas une absence
//     qualifiée par l'Einsatzleitung.
//  Constat de M8.lohn (PGlite) : le serveur ne rend au compte du Sakra que SES lignes de state:anwesen.
//  Ce banc le MESURE sur la carte de prod (lies_zeile / schreib_zeile / eigen_zeile de state:anwesen = ein),
//  toutes les migrations, RLS, client réel (storage.js, zeitbefundRepository NON simulés), deux comptes :
//    – E : l'Einsatzleitung, qui qualifie l'absence du collègue (« krank ») ;
//    – S : le Sakra, compte MITARBEITER, même Block-Tag que le collègue.
//  BANC DE MESURE, VERT : il décrit l'app d'aujourd'hui. Rien n'est corrigé ici. DONNÉES INVENTÉES.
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
const WT = "09.11-15.11.26";
// Un cas par essai (mardi, mercredi, jeudi) : la Listen-Wache du serveur interdit de vider state:zeitbefunde entre deux essais.
const fall = (d) => ({ sid: "S-SKA-" + d, tag: "2026-11-1" + (d - 1), person: { name: "Testperson Fiktiv" }, ort: { weekTag: WT, bi: 0, d, pi: 1 } });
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

// La carte de PROD pour state:anwesen (bus, cartes/read_from-prod-1121T0003Z.json, trois entrées recopiées telles
// quelles) + le chemin TABLES des cloches. Aucune autre clé n'est posée : ce banc ne mesure que la case de présence.
async function karte() {
  const K = { "lies_zeile.anwesen": "ein", "schreib_zeile.anwesen": "ein", "eigen_zeile.state:anwesen": "ein", notifications: "tables", "notifications:kv": "aus" };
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

async function neu() {
  await karte();
  const E = await sitzung("E");
  await im(E, async () => { await E.S.sSet("plan:week:" + WT, WOCHE); });
}
const k = (d) => `${WT}_0_${d}_1`;   // eKey de la case du collègue (bloc 0, jour d, rangée 1)
const kSakra = (d) => `${WT}_0_${d}_0`;
const melden = async (d, status) => { const S = await sitzung("S"); return im(S, () => S.Z.melden({ ...fall(d), ...SAKRA, heute: fall(d).tag, status })); };
const qualifizieren = async (d) => { const E = await sitzung("E"); return im(E, () => E.Z.qualifizieren({ ...fall(d), status: "abwesend", grund: "krank", akteur: "Einsatzleitung (erfunden)", rolle: "einsatzleiter" })); };
const anwesenAls = async (wer) => { const D = await sitzung(wer); return im(D, async () => (await D.S.sGet("state:anwesen", {})) || {}); };

describe("n°19b · MESURE — ce que le Sakra lit de la case du collègue (carte de prod, chemin des lignes)", () => {
  it("la case qualifiée « abwesend · krank » existe pour l'Einsatzleitung, et le compte du Sakra ne la reçoit PAS", async () => {
    await neu();
    await qualifizieren(1);
    const e = await anwesenAls("E");
    expect(e[k(1)]).toMatchObject({ st: "abwesend", grund: "krank" });
    const s = await anwesenAls("S");
    expect(s[k(1)], "MESURE : la case du collègue revient VIDE au compte du Sakra").toBeUndefined();
  }, 300000);

  it("motif reconduit : le Sakra signale de nouveau « abwesend » — le motif qualifié « krank » N'EST PAS reconduit (la case est réécrite sans motif)", async () => {
    await neu();
    await qualifizieren(2);
    await melden(2, "abwesend");
    const e = await anwesenAls("E");
    expect(e[k(2)].st).toBe("abwesend");
    expect(e[k(2)].grund, "MESURE : le motif « krank » est perdu").toBeUndefined();
  }, 300000);

  it("garde n°27 : le Sakra pointe « offen » sur une absence QUALIFIÉE — la garde ne juge pas (case vide pour lui) : aucun refus à l'écran, et le serveur laisse tomber l'effacement SANS LE DIRE (la case reste)", async () => {
    await neu();
    await qualifizieren(3);
    let fehler = null;
    await melden(3, "offen").catch((x) => { fehler = String((x && x.message) || x); });
    expect(fehler, "MESURE : aucun refus « Sakra hebt Qualifizierung nicht auf »").toBeNull();
    const e = await anwesenAls("E");
    expect(e[k(3)], "MESURE : l'effacement est tombé en silence, la qualification tient").toMatchObject({ st: "abwesend", grund: "krank" });
  }, 300000);

  it("témoin : SA propre case, le Sakra la lit", async () => {
    await neu();
    const E = await sitzung("E");
    await im(E, () => E.Z.qualifizieren({ ...fall(1), person: { name: "Sakra Probe" }, ort: { weekTag: WT, bi: 0, d: 1, pi: 0 }, sid: "S-SKA-eigen", status: "abwesend", grund: "krank", akteur: "Einsatzleitung (erfunden)", rolle: "einsatzleiter" }));
    const s = await anwesenAls("S");
    expect(s[kSakra(1)]).toMatchObject({ st: "abwesend", grund: "krank" });
  }, 300000);
});
