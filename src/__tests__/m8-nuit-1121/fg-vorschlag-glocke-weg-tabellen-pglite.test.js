// ============================================================
//  NUIT 21.11.2026 (M8.fuhrpark, n°188) — FAHRGEMEINSCHAFT : LA CLOCHE « Fahrgemeinschaft möglich » PART AVEC LA
//  DERNIÈRE PROPOSITION DU JOUR, SUR LE CHEMIN TABLES (celui de la prod).
//
//  Le banc voisin (fg-vorschlag-glocke-bleibt.test.js) joue le backend KV. La production tient la cloche dans la
//  table (read_from.notifications = "tables", "notifications:kv" = "aus") : une ligne PAR compte destinataire.
//  Ce banc prouve que le retrait (`zurueckziehenAlle`, parti du compte de l'Einsatzleitung) emporte bien les lignes
//  des DEUX profils (einsatzleiter, fahrgemeinschaft) — et qu'avec la clé éteinte rien ne bouge (l'app d'hier).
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
  F: { id: "00000000-0000-4000-8000-0000f5a00002", email: "fg@m8n.test", role: "disposition", drole: "fahrgemeinschaft" },
  A: { id: "00000000-0000-4000-8000-0000f5a00003", email: "mit@m8n.test", role: "mitarbeiter", drole: null, maKv: "m8n-fg-mit", maUuid: "00000000-0000-4000-8000-0000f5a0f003", name: "Probe Mit" },
  C: { id: "00000000-0000-4000-8000-0000f5a00004", email: "fahrer@m8n.test", role: "mitarbeiter", drole: null, maKv: "m8n-fg-fahrer", maUuid: "00000000-0000-4000-8000-0000f5a0f004", name: "Probe Fahrer" },
};
const BS = "BS-Nord";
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
    const F = await import("../../modules/fahrgemeinschaft/repository.js");
    for (let i = 0; i < 100 && BF.backendFuer("notifications") !== "tables"; i++) await schlaf(20);
    return { name, S, BF, R: N.notificationsRepository, F };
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

const SCHALTER = "fahrgemeinschaft:vorschlag_glocke_weg_1121";
const karte = (mehr) => alsDienst(`update public.app_config set value = $1::jsonb where key = 'read_from'`, [JSON.stringify({ notifications: "tables", "notifications:kv": "aus", ...mehr })]);
const VTAG = "2026-12-10";
const VORSCHLAG = () => ({ datum: VTAG, baustelle: BS, fahrzeugId: "privat", kmErsparnis: 40,
  fahrer: { maId: KONTEN.C.maKv, name: KONTEN.C.name, start: "x", startQuelle: "wohnort" }, mitfahrer: [{ maId: KONTEN.A.maKv, name: KONTEN.A.name, umweg: 2 }] });
const zeilen = async () => (await alsDienst(`select empfaenger_id, quelle_id, titel from public.notifications where quelle_id like 'fg-vorschlag:%' and zurueckgezogen_am is null order by quelle_id`)).rows;
/** Une session de l'Einsatzleitung : calcule la proposition, puis (session NEUVE) la tranche. */
async function lauf(geste) {
  await alsDienst("delete from public.notifications where quelle_id like 'fg-%'");
  await alsDienst("delete from public.app_state where key in ('state:fahrgemeinschaft_vorschlaege', 'state:fahrgemeinschaften')");
  let D = await sitzung("K");
  const [v] = await im(D, async () => { const r = await D.F.fgVorschlagRepository.speichern({ datum: VTAG, baustelle: BS, vorschlaege: [VORSCHLAG()] }, "EL"); await D.F._fgGlockenRuhe(); return r; });
  const vorher = await zeilen();
  D = await sitzung("K");
  const aus = await im(D, () => geste(D.F.fahrgemeinschaftenRepository, v).then(() => D.F._fgGlockenRuhe()).then(() => "ok", (e) => String((e && e.message) || e)));
  const offen = await im(D, () => D.F.fgVorschlagRepository.liste());
  return { vorher, aus, offen, nachher: await zeilen() };
}
const BEIDE = [`fg-vorschlag:einsatzleiter:${VTAG}:bs-nord`, `fg-vorschlag:fahrgemeinschaft:${VTAG}:bs-nord`];

describe("NUIT 21.11 · Fahrgemeinschaft, chemin TABLES — « Fahrgemeinschaft möglich » part avec la dernière proposition", () => {
  it("clé ÉTEINTE (absente de la carte) : la proposition bestätigt, les deux cloches RESTENT — l'app d'hier", async () => {
    await karte({});
    const r = await lauf((R, v) => R.bestaetigen(v, "EL"));
    expect(r.vorher.map((z) => z.quelle_id)).toEqual(BEIDE);
    expect(new Set(r.vorher.map((z) => z.empfaenger_id))).toEqual(new Set([KONTEN.K.id, KONTEN.F.id]));
    expect(r.vorher[0].titel).toBe("Fahrgemeinschaft möglich: " + BS);
    expect(r.aus).toBe("ok"); expect(r.offen).toEqual([]);
    expect(r.nachher.map((z) => z.quelle_id)).toEqual(BEIDE);
  }, 180000);
  for (const [name, geste] of [["bestätigt", (R, v) => R.bestaetigen(v, "EL")], ["abgelehnt", (R, v) => R.ablehnen(v, "Fahrer übernimmt Material", "EL")]])
    it(`clé ALLUMÉE : la seule proposition du jour est ${name} → plus aucune cloche vivante chez les deux comptes (zurueckgezogen_am posé)`, async () => {
      await karte({ [SCHALTER]: "an" });
      const r = await lauf(geste);
      expect(r.vorher.map((z) => z.quelle_id)).toEqual(BEIDE);
      expect(r.aus).toBe("ok"); expect(r.offen).toEqual([]);
      expect(r.nachher).toEqual([]);
    }, 180000);
});
