// ============================================================
//  NUIT 21.11.2026 (M8.lohn) — LA CLOCHE DU CHECK-IN CORRIGÉ, SUR LE CHEMIN TABLES (celui de la prod).
//
//  Le banc voisin (checkin-korrektur-glocke.test.js) joue le geste de l'écran contre un serveur simulé.
//  Ici : PGlite, TOUTES les migrations, RLS, le client réel (notificationsRepository NON simulé) —
//    – le bureau (compte Disposition) : checkinKorrekturGlocke → sende → rpc glocke_senden vers ma:<lui> ;
//    – le Mitarbeiter (SON compte) : il la lit dans sa liste, non lue, « wichtig », cible « Heute ».
//  La décision à quatre yeux elle-même (team_checkin_pruefung_entscheiden) n'est pas rejouée ici : le lot
//  ne la change pas ; sa réponse est donnée telle que le serveur la rend ({ ergebnis, neu }).
//  DONNÉES INVENTÉES.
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
  B: { id: "00000000-0000-4000-8000-0000f2a00001", email: "buero@m8n.test", role: "disposition", drole: "master" },
  A: { id: "00000000-0000-4000-8000-0000f2a00003", email: "ma@m8n.test", role: "mitarbeiter", drole: null, maKv: "m8n-ma-1", maUuid: "00000000-0000-4000-8000-0000f2a0f001" },
};
const WER_A = { art: "ma", id: KONTEN.A.maKv, kontoId: KONTEN.A.id };
const KLE = "zeit:checkin_korrektur_glocke_1121";
let G;
const adapter = {};
const lsMaps = {};
const ls = () => (lsMaps[ALS.getStore() || "_"] = lsMaps[ALS.getStore() || "_"] || new Map());
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
let lfd = 0;

/** Une SESSION neuve (graphe de modules rechargé : aucun mémo d'envoi) du compte `rolle`. */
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
    const C = await import("../../modules/dispoteam/komm/checkinKorrekturGlocke.js");
    for (let i = 0; i < 100 && BF.backendFuer("notifications") !== "tables"; i++) await schlaf(20);
    return { name, S, BF, R: N.notificationsRepository, C };
  });
}
const im = (D, fn) => ALS.run(D.name, fn);

async function weltAufbauen() {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  for (const k of Object.values(KONTEN)) {
    await G.db.query(`insert into auth.users (id, email) values ($1, $2)`, [k.id, k.email]);
    if (k.maUuid) await G.db.query(`insert into public.mitarbeiter (id, source_key, name) values ($1, $2, 'Max Probe')`, [k.maUuid, k.maKv]);
    await G.db.query(`insert into public.profiles (id, email, role, drole, mitarbeiter_id, mitarbeiter_uuid) values ($1, $2, $3, $4, $5, $6)`,
      [k.id, k.email, k.role, k.drole, k.maKv || null, k.maUuid || null]);
  }
}
// la carte de la prod pour la cloche (cartes 1121T0003Z) : la table fait foi, sans copie au magasin ; la clé du lot en plus, ou non
const karte = (an) => G.reihe(() => G.db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = excluded.value`, [JSON.stringify({ notifications: "tables", "notifications:kv": "aus", ...(an ? { [KLE]: "an" } : {}) })]));

beforeAll(async () => {
  G = (globalThis.__k4Rest = globalThis.__k4Rest || await import("../w4/_pglite-rest.js")).G;
  await weltAufbauen();
  await G.db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = excluded.value`, [JSON.stringify({ notifications: "tables", "notifications:kv": "aus" })]);
  Object.defineProperty(G, "sub", { configurable: true, get: () => { const s = ALS.getStore() || ""; return KONTEN[s.slice(-1)] ? KONTEN[s.slice(-1)].id : KONTEN.B.id; }, set: () => {} });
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

const P = { korrektur: "korr-pg-1", ref: "zw-1", feld: "vor_ort", alt: "2026-11-10T06:24:00.000Z", neu: "2026-11-10T06:02:00.000Z", grund: "erfunden", wer: "Prüferin (erfunden)" };
const JA = { korrektur: P.korrektur, ergebnis: "uebernommen", am: "2026-11-10T09:00:00.000Z", neu: true };
const laeuten = async (p = P, antwort = JA) => { const B = await sitzung("B"); await im(B, async () => { B.C.checkinKorrekturGlocke(KONTEN.A.maKv, p, antwort, B.R); await schlaf(500); }); };
const glocken = async () => { const A = await sitzung("A"); return (await im(A, () => A.R.list(WER_A))).filter((n) => /^checkin-korrektur:/.test(String(n.id))); };
const zeilen = async () => (await G.reihe(() => G.db.query("select n.quelle_id, n.an, n.typ, n.prioritaet, p.role as absender from public.notifications n left join public.profiles p on p.id = n.absender_id where n.quelle_id like 'checkin-korrektur:%' order by n.quelle_id"))).rows;

describe("NUIT 21.11 · Check-in corrigé, chemin TABLES (glocke_senden) — le Mitarbeiter reçoit la cloche du bureau", () => {
  it("le décor est celui de la prod : la table fait foi, sans copie au magasin", async () => {
    await karte(true);
    const B = await sitzung("B");
    expect(await im(B, () => B.BF.backendFuer("notifications"))).toBe("tables");
    expect(await im(B, () => B.BF.kvAus("notifications"))).toBe(true);
  }, 120000);

  it("clé AN : la cloche est à la table, émise par le bureau ; le Mitarbeiter la lit non lue, wichtig, vers « Heute »", async () => {
    await karte(true);
    await laeuten();
    expect(await zeilen()).toEqual([{ quelle_id: "checkin-korrektur:korr-pg-1", an: "ma:" + KONTEN.A.maKv, typ: "checkin_korrigiert", prioritaet: "wichtig", absender: "disposition" }]);
    const g = await glocken();
    expect(g).toHaveLength(1);
    expect(g[0]).toMatchObject({ typ: "checkin_korrigiert", prioritaet: "wichtig", titel: "Dein Check-in wurde korrigiert",
      text: "Vor Ort am 10.11.2026 — die Disposition hat die Uhrzeit berichtigt. Fragen? Melde dich bei deiner Einsatzleitung." });
    expect(g[0].gelesen_am || null).toBeNull();
    expect(g[0].ziel).toMatchObject({ tab: "heute" });
  }, 300000);

  it("clé AN : une SECONDE correction du même check-in est une seconde cloche (un id par correction)", async () => {
    await karte(true);
    await laeuten({ ...P, korrektur: "korr-pg-2", feld: "feierabend", neu: "2026-11-10T15:10:00.000Z" }, { ...JA, korrektur: "korr-pg-2" });
    expect((await glocken()).map((n) => n.id).sort()).toEqual(["checkin-korrektur:korr-pg-1", "checkin-korrektur:korr-pg-2"]);
  }, 300000);

  it("clé AUS : rien n'est écrit à la table", async () => {
    await karte(false);
    await G.reihe(() => G.db.query("delete from public.notifications where quelle_id like 'checkin-korrektur:%'"));
    await laeuten({ ...P, korrektur: "korr-pg-3" }, { ...JA, korrektur: "korr-pg-3" });
    expect(await zeilen()).toEqual([]);
  }, 300000);
});
