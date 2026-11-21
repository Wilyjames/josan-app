// ============================================================
//  NUIT 21.11.2026 (M8.fuhrpark, n°188 c) — KRAFTSTOFF, CHEMIN TABLES (celui de la prod) : la cloche « Neue
//  Kraftstoff-Anfrage » émise par le compte du MITARBEITER (einreichen) est retirée par le compte du MANAGER quand il
//  tranche (annehmen / ablehnen), sous la clé neuve kraftstoff:anfrage_glocke_weg_1121 ; clé éteinte : elle reste.
//  `glocke_zurueckziehen` doit laisser passer un compte Dispo qui n'est pas l'émetteur mais le destinataire.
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
  return { ...modul, createClient: (...a) => glockeKlient(modul.createClient(...a), m.G) };
});

const ALS = new AsyncLocalStorage();
const KONTEN = {
  K: { id: "00000000-0000-4000-8000-0000f5a00001", email: "el@m8n.test", role: "disposition", drole: "einsatzleiter" },
  P: { id: "00000000-0000-4000-8000-0000f5a00002", email: "ks@m8n.test", role: "disposition", drole: "kraftstoff" },
  L: { id: "00000000-0000-4000-8000-0000f5a00005", email: "lohn@m8n.test", role: "disposition", drole: "lohn" },
  A: { id: "00000000-0000-4000-8000-0000f5a00003", email: "mit@m8n.test", role: "mitarbeiter", drole: null, maKv: "m8n-fg-mit", maUuid: "00000000-0000-4000-8000-0000f5a0f003", name: "Probe Mit" },
  C: { id: "00000000-0000-4000-8000-0000f5a00004", email: "fahrer@m8n.test", role: "mitarbeiter", drole: null, maKv: "m8n-fg-fahrer", maUuid: "00000000-0000-4000-8000-0000f5a0f004", name: "Probe Fahrer" },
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
    const F = await import("../../modules/kraftstoff/repository.js"); const FP = F;
    for (let i = 0; i < 100 && BF.backendFuer("notifications") !== "tables"; i++) await schlaf(20);
    return { name, S, BF, R: N.notificationsRepository, F, FP };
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
  Object.defineProperty(G, "sub", { configurable: true, get: () => { const s = ALS.getStore() || ""; return KONTEN[s.slice(-1)] ? KONTEN[s.slice(-1)].id : KONTEN.K.id; }, set: () => {} });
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
const alsDienst = (text, params) => G.reihe(async () => { await G.db.query("select set_config('request.jwt.claims', '', false)"); return G.db.query(text, params); });const SCHALTER = "kraftstoff:anfrage_glocke_weg_1121";
const karte = (mehr) => alsDienst(`update public.app_config set value = $1::jsonb where key = 'read_from'`, [JSON.stringify({ notifications: "tables", "notifications:kv": "aus", ...mehr })]);
const vivantes = async () => (await alsDienst(`select empfaenger_id, quelle_id from public.notifications where quelle_id like 'ks-anfrage:%' and zurueckgezogen_am is null`)).rows;
const LEER = { anfragen: [], transaktionen: [], belege: [], bewegungen: [], chats: [], rueckzahlungen: [], lohnabzuege: [], belegverluste: [], konten: {}, verbrauchRegeln: {} };
async function lauf(geste) {
  await alsDienst("delete from public.notifications where quelle_id like 'ks-%'");
  await alsDienst(`insert into public.app_state (key, value) values ('state:fuelreq', $1) on conflict (key) do update set value = excluded.value`, [JSON.stringify(LEER)]);
  let D = await sitzung("A");
  const a = await im(D, () => D.F.kraftstoffRepository.einreichen({ maId: KONTEN.A.maKv, name: KONTEN.A.name, betragVorschlag: 30, datum: "2026-11-25", schichtId: "s1", baustelle: "BS" }))
    .then((x) => x, (e) => ({ fehler: String((e && e.message) || e) }));
  await schlaf(100);
  const vorher = (await vivantes()).filter((z) => z.empfaenger_id === KONTEN.P.id);
  D = await sitzung("P");
  const aus = a.fehler ? "einreichen: " + a.fehler : await im(D, () => geste(D.F.kraftstoffRepository, a.id).then(() => "ok", (e) => String((e && e.message) || e)));
  await schlaf(400);
  return { vorher, aus, nachher: (await vivantes()).filter((z) => z.empfaenger_id === KONTEN.P.id) };
}
const GESTEN = [["annehmen", (R, id) => R.annehmen({ anfrageId: id, betragFreigegeben: 30, notiz: "ok", bearbeiter: "KS", rolle: "kraftstoff" })],
  ["ablehnen", (R, id) => R.ablehnen({ anfrageId: id, grund: "keine Fahrt geplant", bearbeiter: "KS", rolle: "kraftstoff" })]];

describe("NUIT 21.11 · Kraftstoff, chemin TABLES — la demande tranchée quitte la cloche du Manager", () => {
  for (const [name, geste] of GESTEN) {
    it(`clé ÉTEINTE — ${name} : la cloche du Manager RESTE (l'app d'hier)`, async () => {
      await karte({});
      const r = await lauf(geste);
      expect(r.vorher, "la demande a sonné chez le Manager").toHaveLength(1);
      expect(r.aus).toBe("ok"); expect(r.nachher).toHaveLength(1);
    }, 180000);
    it(`clé ALLUMÉE — ${name} : zurueckgezogen_am posé sur la ligne du Manager`, async () => {
      await karte({ [SCHALTER]: "an" });
      const r = await lauf(geste);
      expect(r.vorher).toHaveLength(1);
      expect(r.aus).toBe("ok"); expect(r.nachher).toEqual([]);
    }, 180000);
  }
});
