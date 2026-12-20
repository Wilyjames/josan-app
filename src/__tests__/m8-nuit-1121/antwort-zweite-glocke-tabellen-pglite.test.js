// ============================================================
//  NUIT 21.11.2026 (M8.planung) — LA RÉPONSE REDONNÉE DU MITARBEITER, SUR LE CHEMIN TABLES
//  (celui de la prod : read_from.notifications = "tables", "notifications:kv" = "aus").
//
//  Le banc voisin (antwort-zweite-glocke.test.js) joue le backend KV. Ici TOUTES les migrations
//  (PGlite) et le client réel : le Mitarbeiter (son compte) répond par bestaetigungRepository.antwort
//  → melde → notificationsRepository.sende → rpc glocke_senden ; l'Einsatzleitung (son compte) lit
//  sa cloche et la marque lue. Au serveur, le « on conflict … where … is distinct from » de
//  glocke_senden garde LUE une réémission au même id, même texte, mêmes `daten`. Chaque acte est
//  joué dans une session NEUVE (aucun mémo d'envoi du client) : le serveur seul juge.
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
  B: { id: "00000000-0000-4000-8000-0000f2b00001", email: "leitung@m8p.test", role: "disposition", drole: "einsatzleiter" },
  A: { id: "00000000-0000-4000-8000-0000f2b00003", email: "ma@m8p.test", role: "mitarbeiter", drole: null, maKv: "m8p-ma-1", maUuid: "00000000-0000-4000-8000-0000f2b0f001" },
};
const WER_B = { art: "dispo", drole: "einsatzleiter", kontoId: KONTEN.B.id };
// 30.11.2026 (triage) — LA SEMAINE NE S'ÉCRIT PLUS EN DUR. Elle était « 23.11-29.11.26 » (Schicht du 25.11) :
// passé le 25.11, le client (selbstAntwortErlaubt) et la garde serveur (conf2_vorbei_garde, now() de la base)
// refusent la réponse du Mitarbeiter — « Die Schicht ist vorbei » —, et le banc mesurait l'horloge, pas la cloche.
// now() du serveur ne se fixe pas dans PGlite : la semaine du banc est donc TOUJOURS À VENIR, celle qui commence
// entre 8 et 14 jours après aujourd'hui (Schicht le mercredi), quel que soit le jour où l'on rejoue.
const WOCHE_MO = (() => { const h = new Date(); const t = new Date(h.getFullYear(), h.getMonth(), h.getDate()); const wt = (t.getDay() + 6) % 7; return new Date(t.getFullYear(), t.getMonth(), t.getDate() + 14 - wt); })();
const TAG_PLUS = (n) => new Date(WOCHE_MO.getFullYear(), WOCHE_MO.getMonth(), WOCHE_MO.getDate() + n);
const zwei = (n) => String(n).padStart(2, "0");
const TAG = `${zwei(WOCHE_MO.getDate())}.${zwei(WOCHE_MO.getMonth() + 1)}-${zwei(TAG_PLUS(6).getDate())}.${zwei(TAG_PLUS(6).getMonth() + 1)}.${String(TAG_PLUS(6).getFullYear()).slice(2)}`;
const SNAP = { d: `${TAG_PLUS(2).getFullYear()}-${zwei(TAG_PLUS(2).getMonth() + 1)}-${zwei(TAG_PLUS(2).getDate())}`, u: "07:00-15:00", b: "BST-BANK-NORD", t: "", f: "200 HELFER" };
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
    const F = await import("../../modules/bestaetigung/repository.js"); const V = await import("../../lib/verlauf.js");
    for (let i = 0; i < 100 && BF.backendFuer("notifications") !== "tables"; i++) await schlaf(20);
    return { name, S, BF, R: N.notificationsRepository, F, V };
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
  // la carte de la prod pour la cloche (cartes 1121T0003Z) : la table fait foi, sans copie au magasin
  await G.db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = excluded.value`, [JSON.stringify({ notifications: "tables", "notifications:kv": "aus" })]);
}

beforeAll(async () => {
  G = (globalThis.__k4Rest = globalThis.__k4Rest || await import("../w4/_pglite-rest.js")).G;
  await weltAufbauen();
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

/** Un monde propre : aucune cloche de réponse, aucune réponse. */
async function neu() {
  await G.reihe(() => G.db.query("delete from public.notifications where quelle_id like 'zuweisung-status%'"));
  await G.reihe(() => G.db.query("delete from public.app_state where key in ('state:conf2', 'state:conf')"));
}
// chaque réponse du Mitarbeiter dans une session NEUVE : le mémo d'envoi du client est hors jeu
const antwort = async (status, grund) => { const A = await sitzung("A"); return im(A, async () => {
  A.V.setVerlaufAkteur({ name: "Max Probe", rolle: "mitarbeiter", drole: "mitarbeiter", maId: KONTEN.A.maKv });
  const r = await A.F.bestaetigungRepository.antwort({ tag: TAG, name: "Max Probe", maId: KONTEN.A.maKv, schichtKey: "b0:t2:p0", status, grund,
    snap: SNAP, quelle: "app", baustelle: "BST-BANK-NORD", ziel: { weekTag: TAG, bi: 0, tag: 2 } });
  await schlaf(150); return r; }); };
// l'Einsatzleitung, dans SA session : sa cloche comme l'écran la lit, et « gelesen » par sa porte
const glocken = async () => { const B = await sitzung("B"); return (await im(B, () => B.R.list(WER_B))).filter((n) => /^zuweisung-status:/.test(String(n.id))); };
const ungelesen = async (status) => (await glocken()).filter((n) => String(n.id).endsWith(":" + status) && !n.gelesen_am);
const allesLesen = async () => { const B = await sitzung("B"); await im(B, async () => { for (const n of await B.R.list(WER_B)) if (/^zuweisung-status:/.test(String(n.id)) && !n.gelesen_am) await B.R.markGelesen(WER_B, n.id); }); };
const zeilen = async () => (await G.reihe(() => G.db.query("select quelle_id from public.notifications where quelle_id like 'zuweisung-status%' order by quelle_id"))).rows.map((z) => z.quelle_id);

describe("NUIT 21.11 · Bestätigung, chemin TABLES (glocke_senden) — une réponse redonnée sonne de nouveau", () => {
  it("le décor est celui de la prod : la table fait foi, sans copie au magasin", async () => {
    const B = await sitzung("B");
    expect(await im(B, () => B.BF.backendFuer("notifications"))).toBe("tables");
    expect(await im(B, () => B.BF.kvAus("notifications"))).toBe(true);
  }, 120000);

  it("témoin : le premier refus sonne chez l'Einsatzleitung, par la table, et se lit", async () => {
    await neu();
    await antwort("abgelehnt", "krank");
    expect(await ungelesen("abgelehnt")).toHaveLength(1);
    await allesLesen();
    expect(await ungelesen("abgelehnt")).toHaveLength(0);
  }, 120000);

  it("refus lu, refus corrigé, puis le MÊME refus de nouveau : la cloche est NON LUE, une seule ligne", async () => {
    await neu();
    await antwort("abgelehnt", "krank"); await allesLesen();
    await antwort("bestaetigt"); await allesLesen(); await schlaf(5);
    await antwort("abgelehnt", "krank");
    expect(await ungelesen("abgelehnt")).toHaveLength(1);
    expect((await zeilen()).filter((q) => q.endsWith(":abgelehnt"))).toHaveLength(1);   // la cloche repart, elle ne se double pas
  }, 120000);
});
