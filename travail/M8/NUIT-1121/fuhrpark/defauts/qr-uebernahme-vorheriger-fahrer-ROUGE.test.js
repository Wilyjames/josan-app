// ============================================================
//  NUIT 21.11.2026 (M8.fuhrpark) — DÉFAUT NON CORRIGÉ, BANC ROUGE VOULU.
//  LA REPRISE D'UN VÉHICULE PAR QR (sans Manager) NE PRÉVIENT PAS LE CONDUCTEUR PRÉCÉDENT.
//
//  Un Mitarbeiter signe au QR l'Übernahme d'une voiture attribuée à un collègue (permis : « la remise des clés ne
//  bloque jamais », R33). Les cloches partent alors de SON compte : `fz-protokoll-ma-vorher:<pv>` (« Fahrzeug
//  weitergegeben », fahrzeugAkte.js#protokollMaMeldungen) et `fz-entzug:<fz>:<collègue>` (« Fahrzeug nicht mehr
//  zugeordnet », repository.js#meldeZuordnung). Depuis E1 (20261031123600) et glocke-droits (20261107170000),
//  glocke_senden refuse (42501) la cloche d'un Mitarbeiter vers ma:<un autre> sans un fait que le serveur lit
//  (glocke_kollegen_sachverhalt : tausch_*, fahrgemeinschaft_*, ma_notfall, chat_nachricht — rien du Fuhrpark).
//  `fpMelden` et `meldeZuordnung` avalent le refus (console.warn) : le collègue n'apprend rien, il reste comptable
//  d'un véhicule qu'il n'a plus. Chemin TABLES (prod), toutes les migrations, client réel. DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { AsyncLocalStorage } from "node:async_hooks";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "./bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__k4Rest || (globalThis.__k4Rest = await import("./w4/_pglite-rest.js"));
  const { glockeKlient } = await import("./k4/_glocke-rest.js");
  const modul = m.supabaseModul();
  return { ...modul, createClient: (...a) => glockeKlient(modul.createClient(...a), m.G) };
});

const ALS = new AsyncLocalStorage();
const KONTEN = {
  A: { id: "00000000-0000-4000-8000-0000f4a00001", email: "neu@m8n.test", role: "mitarbeiter", drole: null, maKv: "m8n-ma-neu", maUuid: "00000000-0000-4000-8000-0000f4a0f001" },
  C: { id: "00000000-0000-4000-8000-0000f4a00003", email: "vorher@m8n.test", role: "mitarbeiter", drole: null, maKv: "m8n-ma-vorher", maUuid: "00000000-0000-4000-8000-0000f4a0f003" },
};
const WER_C = { art: "ma", id: KONTEN.C.maKv, kontoId: KONTEN.C.id };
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
    await import("../supabase.js");
    adapter[name] = win.__speicher;
    const S = await import("../lib/storage.js"); S.setDemo(false);
    const BF = await import("../data/backendFlag.js");
    const N = await import("../modules/notifications/repository.js");
    for (let i = 0; i < 100 && BF.backendFuer("notifications") !== "tables"; i++) await schlaf(20);
    return { name, S, BF, R: N.notificationsRepository };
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
    if (k.maUuid) await G.db.query(`insert into public.mitarbeiter (id, source_key, name) values ($1, $2, 'Probe ' || $2)`, [k.maUuid, k.maKv]);
    await G.db.query(`insert into public.profiles (id, email, role, drole, mitarbeiter_id, mitarbeiter_uuid) values ($1, $2, $3, $4, $5, $6)`,
      [k.id, k.email, k.role, k.drole, k.maKv || null, k.maUuid || null]);
  }
  // la carte de la prod pour la cloche (cartes 1121T0003Z) : la table fait foi, sans copie au magasin
  await G.db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = excluded.value`, [JSON.stringify({ notifications: "tables", "notifications:kv": "aus" })]);
}

beforeAll(async () => {
  G = (globalThis.__k4Rest = globalThis.__k4Rest || await import("./w4/_pglite-rest.js")).G;
  await weltAufbauen();
  Object.defineProperty(G, "sub", { configurable: true, get: () => { const s = ALS.getStore() || ""; return KONTEN[s.slice(-1)] ? KONTEN[s.slice(-1)].id : KONTEN.A.id; }, set: () => {} });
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

const vomNeuen = async (n) => { const A = await sitzung("A"); return im(A, () => A.R.sende(n).then(() => "ok", (e) => String((e && e.message) || e))); };
const beimVorherigen = async (id) => { const C = await sitzung("C"); return (await im(C, () => C.R.list(WER_C))).filter((n) => n.id === id); };

describe("NUIT 21.11 · Fuhrpark — reprise par QR : le conducteur précédent doit l'apprendre (ROUGE VOULU)", () => {
  it("témoin : le Mitarbeiter qui reprend reçoit SA cloche (à lui-même, permis)", async () => {
    expect(await vomNeuen({ an: "ma:" + KONTEN.A.maKv, typ: "fz_protokoll", prioritaet: "normal", titel: "Fahrzeug übernommen", text: "Übernahme B-PL 1", id: "fz-protokoll-ma:pv1", ziel: { tab: "profil" } })).toBe("ok");
  }, 120000);
  it("« Fahrzeug weitergegeben » (fz-protokoll-ma-vorher) arrive chez le conducteur précédent", async () => {
    const id = "fz-protokoll-ma-vorher:pv1";
    const r = await vomNeuen({ an: "ma:" + KONTEN.C.maKv, typ: "fz_protokoll", prioritaet: "normal", titel: "Fahrzeug weitergegeben", text: "Übernahme B-PL 1 · übernommen von Probe", id, ziel: { tab: "profil", fzProtokoll: "pv1" } });
    expect(r).toBe("ok");
    expect(await beimVorherigen(id)).toHaveLength(1);
  }, 120000);
  it("« Fahrzeug nicht mehr zugeordnet » (fz-entzug) arrive chez le conducteur précédent", async () => {
    const id = "fz-entzug:F-POOL:" + KONTEN.C.maKv;
    const r = await vomNeuen({ an: "ma:" + KONTEN.C.maKv, typ: "fahrzeug_entzogen", prioritaet: "info", titel: "Fahrzeug nicht mehr zugeordnet", text: "B-PL 1 ist dir nicht mehr zugeordnet.", id, ziel: { tab: "profil" } });
    expect(r).toBe("ok");
    expect(await beimVorherigen(id)).toHaveLength(1);
  }, 120000);
});
