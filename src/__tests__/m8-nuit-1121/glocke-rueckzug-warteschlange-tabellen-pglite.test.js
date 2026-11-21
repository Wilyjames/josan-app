// ============================================================
//  NUIT 21.11.2026 (M8.css-mobile, lot n°188 E « glocke-retrait-file », clé notifications:rueckzug_warteschlange_1121)
//  — LE RETRAIT D'UNE CLOCHE HORS RÉSEAU NE SE PERD PLUS. BANC ROUGE PUIS VERT, chemin TABLES (celui de la prod).
//  Constat : `tabelleZurueckziehen` (notifications/repository.js:1621) lève sur l'échec réseau de glocke_zurueckziehen ;
//  l'appelant (tâche de fond, erreurs avalées) perd le retrait : la cloche reste allumée chez le destinataire. L'ENVOI
//  hors réseau, lui, est gardé et rejoué (warteschlange.js, A5).
//   (a) clé « an » : le compte Verwaltung pose une cloche chez MA-1, son retrait tombe sur une panne réseau
//       (« Failed to fetch ») → la ligne reste vivante, le retrait est GARDÉ ; au retour, glockenNachholen le rejoue
//       → zurueckgezogen_am posé, RLS depuis le compte Verwaltung ;
//   (b) contre-cas : un REFUS du serveur (code SQL) n'est jamais gardé ; une cloche RENVOYÉE avec le même id après le
//       retrait gardé (le fait revient) n'est pas retirée par le rejeu ; un autre compte du même appareil ne rejoue rien ;
//   (c) témoins éteints (absente, "", "aus", "ein", true, "AN") : rien n'est gardé, la ligne reste vivante (aujourd'hui) ;
//   (d) morsure : BANC_MORSURE=1 (carte « aus » dans les cas « an ») → rouge.
//  PGlite, TOUTES les migrations, RLS par compte, client réel. DONNÉES INVENTÉES.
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
  // n°188 E : une panne réseau, UNE fois, sur glocke_zurueckziehen quand le banc lève globalThis.__m8nNetzWeg
  const netz = (k) => new Proxy(k, { get(z, key) {
    if (key === "rpc") return (n, args) => { if (globalThis.__m8nNetzWeg && n === "glocke_zurueckziehen") { const e = globalThis.__m8nNetzWeg; globalThis.__m8nNetzWeg = null; return Promise.resolve({ data: null, error: e }); } return z.rpc(n, args); };
    return z[key];
  } });
  return { ...modul, createClient: (...a) => netz(glockeKlient(modul.createClient(...a), m.G)) };
});

const ALS = new AsyncLocalStorage();
const KONTEN = {
  V: { id: "00000000-0000-4000-8000-0000d0a00031", email: "verw-e@m8n.test", role: "disposition", drole: "verwaltung" },
  A: { id: "00000000-0000-4000-8000-0000d0a00032", email: "ma1-e@m8n.test", role: "mitarbeiter", drole: null, maKv: "m8n-e-ma1", maUuid: "00000000-0000-4000-8000-0000d0a0f032", name: "Probe Eins" },
  B: { id: "00000000-0000-4000-8000-0000d0a00033", email: "ma2-e@m8n.test", role: "mitarbeiter", drole: null, maKv: "m8n-e-ma2", maUuid: "00000000-0000-4000-8000-0000d0a0f033", name: "Probe Zwei" },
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
    const SB = await import("../../supabase.js");
    for (let i = 0; i < 100 && BF.backendFuer("notifications") !== "tables"; i++) await schlaf(20);
    return { name, S, BF, R: N.notificationsRepository, nachholen: N.glockenNachholen, SB: SB.supabase };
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
    if (k.maUuid) await G.db.query(`insert into public.mitarbeiter (id, source_key, name) values ($1, $2, $3)`, [k.maUuid, k.maKv, k.name]);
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
  Object.defineProperty(G, "sub", { configurable: true, get: () => { const s = ALS.getStore() || ""; return KONTEN[s.slice(-1)] ? KONTEN[s.slice(-1)].id : KONTEN.V.id; }, set: () => {} });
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

// le décor s'écrit en SERVICE (sans session)
const alsDienst = (text, params) => G.reihe(async () => { await G.db.query("select set_config('request.jwt.claims', '', false)"); return G.db.query(text, params); });

const SCHALTER = "notifications:rueckzug_warteschlange_1121";
const AN = process.env.BANC_MORSURE === "1" ? "aus" : "an";
const karte = (mehr) => alsDienst(`update public.app_config set value = $1::jsonb where key = 'read_from'`, [JSON.stringify({ notifications: "tables", "notifications:kv": "aus", ...mehr })]);
const MA1 = KONTEN.A.maKv;
let n = 0;
const neueId = () => `m8n-e:${++n}:${Date.now()}`;
const zeile = async (id) => (await alsDienst(`select empfaenger_id, zurueckgezogen_am, text from public.notifications where quelle_id = $1`, [id])).rows;
const lebt = async (id) => (await zeile(id)).some((z) => z.empfaenger_id === KONTEN.A.id && z.zurueckgezogen_am == null);
const NETZ = { message: "TypeError: Failed to fetch", details: "", hint: "", code: "" };
const glocke = (id, text = "Probe") => ({ id, an: "ma:" + MA1, typ: "m8n_probe", prioritaet: "info", titel: "Probe-Glocke", text });
/** Panne réseau (ou refus) sur glocke_zurueckziehen, pour le prochain appel seulement (la porte réelle sinon). */
function netzWegFuerRueckzug(D, fehler = NETZ) { globalThis.__m8nNetzWeg = fehler; return { mockRestore() { globalThis.__m8nNetzWeg = null; } }; }
const gemerkt = () => { try { const r = globalThis.localStorage.getItem("josan.glocke.rueckzug"); return r ? JSON.parse(r) : []; } catch { return []; } };
const zurueck = (D, ids) => D.R.zurueckziehenAlle(ids).catch(() => null);

describe("NUIT 21.11 · n°188 E, chemin TABLES — le retrait hors réseau est gardé et rejoué", () => {
  it("(a) clé « an » : panne réseau au retrait → la ligne vit, le retrait est gardé ; au retour, glockenNachholen la retire chez MA-1", async () => {
    await karte({ [SCHALTER]: AN });
    const D = await sitzung("V");
    const r = await im(D, async () => {
      const id = neueId();
      await D.R.sende(glocke(id));
      const vorher = await lebt(id);
      const spy = netzWegFuerRueckzug(D);
      await zurueck(D, [id]);
      spy.mockRestore();
      const nachPanne = await lebt(id);
      const merk = gemerkt();
      await D.nachholen();
      const ende = await zeile(id);
      return { id, vorher, nachPanne, merk, ende, nachher: gemerkt() };
    });
    expect(r.vorher, "la cloche est posée chez MA-1").toBe(true);
    expect(r.nachPanne, "panne : la ligne vit encore").toBe(true);
    expect(r.ende.find((z) => z.empfaenger_id === KONTEN.A.id).zurueckgezogen_am, "rejoué au retour : zurueckgezogen_am posé (RLS, compte Verwaltung)").toBeTruthy();
    expect(r.merk.map((e) => e.ids).flat(), "le retrait était gardé").toContain(r.id);
    expect(r.nachher, "la file est vide après le rejeu").toEqual([]);
  }, 240000);

  it("(b) clé « an » : un REFUS du serveur n'est pas gardé ; une cloche renvoyée après le retrait gardé n'est pas retirée par le rejeu ; un autre compte ne rejoue rien", async () => {
    await karte({ [SCHALTER]: AN });
    const D = await sitzung("V");
    const r = await im(D, async () => {
      const a = neueId(), b = neueId();
      await D.R.sende(glocke(a)); await D.R.sende(glocke(b));
      // refus : la porte rend un code SQL
      const spy = netzWegFuerRueckzug(D, { message: "Keine Berechtigung", code: "42501" });
      await zurueck(D, [a]); spy.mockRestore();
      const nachRefus = gemerkt();
      // panne, puis le fait revient : la cloche b est renvoyée (texte neuf) avant le retour du réseau
      const spy2 = netzWegFuerRueckzug(D); await zurueck(D, [b]); spy2.mockRestore();
      const gemerktB = gemerkt();
      await D.R.sende(glocke(b, "Probe — wieder da"));
      const nachNeu = gemerkt();
      await D.nachholen();
      return { a, b, nachRefus, gemerktB, nachNeu, bLebt: await lebt(b), aLebt: await lebt(a) };
    });
    expect(r.nachRefus, "refus : rien n'est gardé").toEqual([]);
    expect(r.aLebt, "refus : la ligne reste (comme aujourd'hui)").toBe(true);
    expect(r.gemerktB.map((e) => e.ids).flat()).toContain(r.b);
    expect(r.nachNeu, "renvoyée : son retrait gardé sort de la file").toEqual([]);
    expect(r.bLebt, "le rejeu ne retire pas la cloche plus neuve").toBe(true);
    // un autre compte sur le même appareil : la file du premier ne part pas avec lui
    const E = await sitzung("V");
    const s = await im(E, async () => {
      const c = neueId(); await E.R.sende(glocke(c));
      const sp = netzWegFuerRueckzug(E); await zurueck(E, [c]); sp.mockRestore();
      const fremd = gemerkt().map((e) => ({ ...e, uid: "00000000-0000-4000-8000-00000000ffff" }));
      globalThis.localStorage.setItem("josan.glocke.rueckzug", JSON.stringify(fremd));
      await E.nachholen();
      return { c, lebt: await lebt(c), bleibt: gemerkt().length };
    });
    expect(s.lebt, "un retrait d'un AUTRE compte n'est pas rejoué").toBe(true);
    expect(s.bleibt).toBe(1);
    globalThis.localStorage.removeItem("josan.glocke.rueckzug");
  }, 240000);

  for (const [name, wert] of [["absente", undefined], ['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ["true", true], ['"AN"', "AN"]])
    it(`(c) TÉMOIN — clé ÉTEINTE (${name}) : la panne perd le retrait comme aujourd'hui — rien n'est gardé, la ligne vit après glockenNachholen`, async () => {
      await karte(wert === undefined ? {} : { [SCHALTER]: wert });
      const D = await sitzung("V");
      const r = await im(D, async () => {
        const id = neueId(); await D.R.sende(glocke(id));
        const spy = netzWegFuerRueckzug(D); await zurueck(D, [id]); spy.mockRestore();
        const merk = gemerkt();
        await D.nachholen();
        return { merk, lebt: await lebt(id) };
      });
      expect(r.merk).toEqual([]);
      expect(r.lebt).toBe(true);
    }, 240000);
});
