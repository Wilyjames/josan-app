// ============================================================
//  NUIT 21.11.2026 (M8.ma, relève 3) — n°105 · « SCHULUNG ZUWEISEN » SUR LE CHEMIN TABLES.
//  Le banc voisin (schulung-zuweisung-glocke.test.js) joue le backend KV et un serveur simulé.
//
//  Ici TOUTES les migrations (PGlite), le client réel, trois comptes et la carte de prod des
//  cloches : l'Einsatzleitung (son compte) assigne par le geste même de l'écran
//  (postfachAktionen.schulungZuweisen → RPC team_schulung_zuweisen, la vraie) ; le Mitarbeiter
//  visé (son compte) lit SA cloche par sa porte ; l'autre Mitarbeiter ne voit rien.
//  Clé « an » : une ligne NON LUE dans public.notifications. Clé absente, « aus », « ein » :
//  la Schulung est écrite, aucune ligne de cloche. Chaque acte dans une session NEUVE.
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
  C: { id: "00000000-0000-4000-8000-0000f2b00004", email: "ma2@m8p.test", role: "mitarbeiter", drole: null, maKv: "m8p-ma-2", maUuid: "00000000-0000-4000-8000-0000f2b0f002" },
};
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
    const F = await import("../../modules/dispoteam/komm/postfachAktionen.js"); const V = await import("../../lib/verlauf.js");
    for (let i = 0; i < 100 && BF.backendFuer("notifications") !== "tables"; i++) await schlaf(20);
    return { name, S, BF, R: N.notificationsRepository, F, V };
  });
}
const im = (D, fn) => ALS.run(D.name, fn);

// Les clés de la carte de PROD qui routent ou gardent une cloche (carte lue le 21.11.2026 00:03Z ; même liste que le banc PGlite
// du lot verlust-glocke), plus — ou non — la clé du lot.
const PROD_GLOCKE = { notifications: "tables", "notifications:kv": "aus", "notify:id_stabil": "ein", glocke_fremde_fest: "ein",
  "lies_zeile.notifv2": "ein", "schreib_zeile.notifv2": "ein", "kvs:notifstatus": "tables", "lies_zeile.notifstatus": "ein", "schreib_zeile.notifstatus": "ein",
  "waechter:glocken_recht": "an", "waechter:glocke_nur_mit_recht": "an", "glocke:empfaenger_schutz": "an", "notify.ohne_recht_nur_eigene": "ein" };
const KLE = "schulung:zuweisung_glocke_1121";
const karte = (wert) => G.reihe(() => G.db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = excluded.value`, [JSON.stringify({ ...PROD_GLOCKE, ...(wert === false ? {} : { [KLE]: wert }) })]));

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
  await karte(false);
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



const NEU = { thema: "Unterweisung Arbeiten im Gleisbereich", datum: "2026-12-03", notiz: "nur intern" };
/** Le geste de l'écran (PostfachAktionen.schulSenden), dans la session de l'Einsatzleitung. */
const zuweisen = async (k = "A") => { const B = await sitzung("B"); return im(B, async () => {
  B.V.setVerlaufAkteur({ art: "dispo", name: "Bank-Leitung", rolle: "disposition", drole: "einsatzleiter" });
  const r = await B.F.postfachAktionen.schulungZuweisen(KONTEN[k].maKv, NEU, { nurLesen: false });
  await schlaf(400);
  return r; }); };
const WER = (k) => ({ art: "ma", id: KONTEN[k].maKv, kontoId: KONTEN[k].id });
const beim = async (k) => { const M = await sitzung(k);
  return (await im(M, () => M.R.list(WER(k)))).filter((n) => n.typ === "schulung_zugewiesen"); };
const lesen = async (k) => { const M = await sitzung(k); await im(M, async () => { for (const n of await M.R.list(WER(k))) if (n.typ === "schulung_zugewiesen" && !n.gelesen_am) await M.R.markGelesen(WER(k), n.id); }); };
const zeilen = async () => (await G.reihe(() => G.db.query("select quelle_id, an, gelesen_am from public.notifications where quelle_id like 'schulung-zugewiesen:%' order by quelle_id"))).rows;
const schulungen = async () => (await G.reihe(() => G.db.query("select id, thema from public.team_schulungen order by id"))).rows;
const leer = async () => { await G.reihe(() => G.db.query("delete from public.notifications where quelle_id like 'schulung-zugewiesen:%'")); await G.reihe(() => G.db.query("delete from public.team_schulungen")); };

describe("NUIT 21.11 · n°105 — Schulung zuweisen, chemin TABLES : la cloche chez le Mitarbeiter", () => {
  it("le décor est celui de la prod : la table fait foi, sans copie au magasin", async () => {
    const B = await sitzung("B");
    expect(await im(B, () => B.BF.backendFuer("notifications"))).toBe("tables");
    expect(await im(B, () => B.BF.kvAus("notifications"))).toBe(true);
  }, 120000);

  it.each([["absente", false], ["« aus »", "aus"], ["« ein »", "ein"]])("TÉMOIN clé %s : la Schulung est écrite au serveur, AUCUNE cloche", async (_n, wert) => {
    await leer(); await karte(wert);
    const r = await zuweisen();
    expect(r && r.neu).toBe(true);
    expect((await schulungen()).map((s) => s.id)).toEqual([r.id]);
    expect(await zeilen()).toHaveLength(0);
    expect(await beim("A")).toHaveLength(0);
  }, 120000);

  it("clé « an » : une cloche « Schulung zugewiesen » NON LUE dans public.notifications, lue par SON compte seul", async () => {
    await leer(); await karte("an");
    const r = await zuweisen();
    expect(r && r.neu).toBe(true);
    expect((await schulungen()).map((s) => s.id)).toEqual([r.id]);
    const z = await zeilen();
    expect(z.map((x) => x.quelle_id)).toEqual([`schulung-zugewiesen:${r.id}:ma:m8p-ma-1`]);
    expect(z[0].an).toBe("ma:m8p-ma-1");
    expect(z[0].gelesen_am).toBeNull();
    const a = await beim("A");
    expect(a).toHaveLength(1);
    expect(a[0].gelesen_am || null).toBeNull();
    expect(a[0].titel).toBe("Schulung zugewiesen");
    expect(a[0].text).toBe("Dir wurde eine Schulung zugewiesen: Unterweisung Arbeiten im Gleisbereich · Do., 03.12.2026. Fragen? Schreib der Disposition.");
    expect(a[0].ziel).toEqual({ tab: "chat" });
    expect(await beim("C")).toHaveLength(0);                                    // l'autre Mitarbeiter ne la voit pas
  }, 120000);

  it("clé « an » : lue, puis une DEUXIÈME Schulung au même thème — une deuxième cloche NON LUE", async () => {
    await leer(); await karte("an");
    await zuweisen(); await lesen("A");
    expect((await beim("A")).filter((n) => !n.gelesen_am)).toHaveLength(0);
    await zuweisen();
    const a = await beim("A");
    expect(a).toHaveLength(2);
    expect(a.filter((n) => !n.gelesen_am)).toHaveLength(1);
    expect(await schulungen()).toHaveLength(2);
  }, 120000);
});
