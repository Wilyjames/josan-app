// ============================================================
//  NUIT 21.11.2026 (M8.fuhrpark, n°91, OUI de M3) — FUHRPARK → LOHNABZUG, SUR LE CHEMIN TABLES (celui de la prod) :
//  la proposition retirée par le Fuhrpark emporte la cloche « Lohnabzug prüfen » du compte Lohn.
//
//  Le banc voisin (fz-abzug-glocke.test.js) joue le backend KV. Ici la cloche vit dans la table (une ligne par
//  compte destinataire) et le retrait part du compte FUHRPARK vers la ligne du compte LOHN : `glocke_zurueckziehen`
//  doit le laisser passer (le Fuhrpark est l'émetteur). Clé éteinte : rien ne bouge (l'app d'hier).
//  PGlite, TOUTES les migrations, RLS par compte, client réel. DONNÉES INVENTÉES. Aucun chiffre de paie n'est lu.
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
  P: { id: "00000000-0000-4000-8000-0000f5a00002", email: "fp@m8n.test", role: "disposition", drole: "fuhrpark" },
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
    const F = await import("../../modules/fuhrpark/abzugTuer.js"); const FP = await import("../../modules/fuhrpark/repository.js");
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
const alsDienst = (text, params) => G.reihe(async () => { await G.db.query("select set_config('request.jwt.claims', '', false)"); return G.db.query(text, params); });
const SCHALTER = "fuhrpark:abzug_glocke_zurueck_1121";
const karte = (mehr) => alsDienst(`update public.app_config set value = $1::jsonb where key = 'read_from'`, [JSON.stringify({ notifications: "tables", "notifications:kv": "aus", "fuhrpark:bussgeld_abzug": "an", ...mehr })]);
const FZ = { id: "fz-1", kennzeichen: "SP-JO 1", typ: "auto", status: "aktiv" };
const zeilen = async () => (await alsDienst(`select empfaenger_id, quelle_id, titel from public.notifications where quelle_id like 'fp-lohnabzug%' and zurueckgezogen_am is null order by quelle_id`)).rows;
const ereignis = async () => JSON.parse((await alsDienst(`select value from public.app_state where key = 'state:fuhrpark'`)).rows[0].value).ereignisse[0];
/** Le Fuhrpark propose, puis (session NEUVE) retire sa proposition. */
async function lauf() {
  await alsDienst("delete from public.notifications where quelle_id like 'fp-lohnabzug%'");
  await alsDienst(`insert into public.app_state (key, value) values ('state:fuhrpark', $1) on conflict (key) do update set value = excluded.value`,
    [JSON.stringify({ fahrzeuge: [FZ], zuordnungen: [], protokolle: [], ereignisse: [], kfzKosten: [], versicherungen: [], einstellungen: {} })]);
  let D = await sitzung("P");
  const vor = await im(D, async () => {
    const e = await D.FP.fuhrparkRepository.ereignisSpeichern({ fahrzeugId: FZ.id, typ: "bussgeld", datum: "2026-11-03", uhrzeit: "10:00", beschreibung: "Probe", kosten: 7,
      dateiId: "file-bescheid", fname: "bescheid.pdf", fahrerMaId: KONTEN.A.maKv, fahrerName: KONTEN.A.name, fahrerQuelle: "protokoll", wer: "Büro" });
    await D.F.fuhrparkAbzugTuer.abzugVorschlagen({ ereignisId: e.id, betrag: 7, monat: "2026-11", bearbeiter: "Büro", rolle: "fuhrpark" }); await D.F._fpAbzugGlockenRuhe();
    return e;
  }).then((e) => e.id, (e) => "levé: " + String((e && e.message) || e));
  const vorher = await zeilen();
  D = await sitzung("P");
  const aus = await im(D, () => D.F.fuhrparkAbzugTuer.abzugZurueckziehen({ ereignisId: vor, grund: "Halter ermittelt", bearbeiter: "Büro", rolle: "fuhrpark" }).then(() => D.F._fpAbzugGlockenRuhe()).then(() => "ok", (e) => String((e && e.message) || e)));
  return { vor, vorher, aus, status: ((await ereignis()).abzug || {}).status, nachher: await zeilen() };
}

describe("NUIT 21.11 · Fuhrpark → Lohnabzug, chemin TABLES — la proposition retirée emporte la cloche du Lohn", () => {
  it("clé ÉTEINTE : la proposition est retirée, la cloche « Lohnabzug prüfen » RESTE chez le compte Lohn — l'app d'hier", async () => {
    await karte({});
    const r = await lauf();
    expect(r.vor).not.toMatch(/^levé/);
    expect(r.vorher.filter((z) => z.empfaenger_id === KONTEN.L.id && /^fp-lohnabzug:fpa-/.test(z.quelle_id))).toHaveLength(1);
    expect(r.aus).toBe("ok"); expect(r.status).toBe("zurueckgezogen");
    expect(r.nachher.filter((z) => z.empfaenger_id === KONTEN.L.id)).toHaveLength(1);
  }, 180000);
  it("clé ALLUMÉE : la cloche du compte Lohn est retirée (zurueckgezogen_am posé) ; celle du salarié dit « Lohnabzug zurückgezogen »", async () => {
    await karte({ [SCHALTER]: "an" });
    const r = await lauf();
    expect(r.vor).not.toMatch(/^levé/);
    expect(r.vorher.filter((z) => z.empfaenger_id === KONTEN.L.id)).toHaveLength(1);
    expect(r.aus).toBe("ok"); expect(r.status).toBe("zurueckgezogen");
    expect(r.nachher.filter((z) => z.empfaenger_id === KONTEN.L.id)).toEqual([]);
    expect(r.nachher.filter((z) => z.empfaenger_id === KONTEN.A.id).map((z) => z.titel)).toEqual(["Lohnabzug zurückgezogen"]);
  }, 180000);
});
