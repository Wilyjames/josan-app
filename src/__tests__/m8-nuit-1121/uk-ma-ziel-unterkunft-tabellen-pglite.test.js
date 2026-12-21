// ============================================================
//  NUIT 21.11.2026 (M8.material, pour le lot n°44, clé G1b) — LA CLOCHE « UNTERKUNFT » DU MITARBEITER OUVRE SON
//  LOGEMENT (le Profil), SUR LE CHEMIN TABLES (celui de la prod), EN QUATRE PARTIES.
//
//  La clé `notifications:ma_ziel_unterkunft_1121` ne retire aucune cloche : elle change l'onglet qu'ouvre le clic du
//  Mitarbeiter (`maZielTab`, notifications/maZiel.js) pour une cloche à la forme de la Disposition
//  (`ziel: { view: "unterkunft" }`) — « profil » au lieu de « heute ». Le banc du lot (unterkunft/__tests__/
//  nuit1121-glocke-ziel-ma.test.js) joue le backend KV. Ici, la forme demandée par CTRL (modèle fffd933392), adaptée :
//   (a) le geste part de la VRAIE session du rôle qui le fait (Disposition, profil Unterkunft : `belegen`, vrai
//       repository) ; la cloche tombe dans la TABLE chez le compte du Mitarbeiter ; relue par la VRAIE session de ce
//       Mitarbeiter (RLS), son `ziel` a survécu à la table et `maZielTab` ouvre « profil » ;
//   (b) contre-cas : l'autre Mitarbeiter ne voit pas cette cloche ; sa propre cloche Unterkunft mène aussi au Profil ;
//       une cloche qui vise une Schicht, ou porte un `tab` explicite, garde sa destination ;
//   (c) témoins, clé éteinte (absente, "", "aus", "ein", true, "AN") : la même cloche, relue de la table, ouvre
//       « heute » — l'app d'hier, et la cloche elle-même ne change pas ;
//   (d) la morsure : le cas (a) avec la carte à « aus » rend un rouge (joué hors commit, dit dans le RENDU).
//  Harnais repris tel quel de fffd933392. PGlite, TOUTES les migrations, RLS par compte, client réel.
//  BANC SEUL, aucune ligne d'app. DONNÉES INVENTÉES.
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
  V: { id: "00000000-0000-4000-8000-0000d0b00001", email: "uk@m8n.test", role: "disposition", drole: "unterkunft" },
  A: { id: "00000000-0000-4000-8000-0000d0b00002", email: "ma1@m8n.test", role: "mitarbeiter", drole: null, maKv: "m8n-uk-ma1", maUuid: "00000000-0000-4000-8000-0000d0b0f002", name: "Probe Eins" },
  B: { id: "00000000-0000-4000-8000-0000d0b00003", email: "ma2@m8n.test", role: "mitarbeiter", drole: null, maKv: "m8n-uk-ma2", maUuid: "00000000-0000-4000-8000-0000d0b0f003", name: "Probe Zwei" },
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
    const U = await import("../../modules/unterkunft/repository.js");
    const Z = await import("../../modules/notifications/maZiel.js");
    for (let i = 0; i < 100 && BF.backendFuer("notifications") !== "tables"; i++) await schlaf(20);
    return { name, S, BF, R: N.notificationsRepository, U: U.unterkunftRepository, Z };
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

const SCHALTER = "notifications:ma_ziel_unterkunft_1121";
const karte = (mehr) => alsDienst(`update public.app_config set value = $1::jsonb where key = 'read_from'`, [JSON.stringify({ notifications: "tables", "notifications:kv": "aus", ...mehr })]);
const MA1 = KONTEN.A.maKv, MA2 = KONTEN.B.maKv;
/** Les lignes « Unterkunft zugewiesen » de la table (service). */
const zeilen = async () => (await alsDienst(`select empfaenger_id, quelle_id, titel, ziel, zurueckgezogen_am from public.notifications where typ = 'unterkunft_zugewiesen' order by quelle_id`)).rows;
let hLfd = 0;
/** La Disposition (session `D`) pose une maison et y loge `ma` : la cloche « Unterkunft zugewiesen » part chez lui. */
async function logieren(D, ...mas) {
  const h = await D.U.anlegen({ name: `Haus Bank n44 ${++hLfd}`, ort: "Speyer", plaetze: 4 }, "Dispo-Bank");
  for (const [i, ma] of mas.entries())
    await D.U.belegen(h.id, { maId: ma, name: ma === MA1 ? KONTEN.A.name : KONTEN.B.name, bett: "A" + (i + 1), von: "2099-11-23", bis: "2099-11-27" }, "Dispo-Bank");
  await schlaf(400);
  return h.id;
}
/** Ce que la VRAIE session du Mitarbeiter lit de sa cloche (RLS), et où son clic mène. */
async function liestMa(rolle, ma) {
  const M = await sitzung(rolle);
  return im(M, async () => {
    const liste = await M.R.list({ art: "ma", id: ma });
    const g = (liste || []).filter((n) => n && n.typ === "unterkunft_zugewiesen");
    return { an: M.BF.schalterAn(SCHALTER) === true, ziele: g.map((n) => n.ziel), tabs: g.map((n) => M.Z.maZielTab(n.ziel)),
      nebenan: [M.Z.maZielTab({ view: "unterkunft", weekTag: "23.11-29.11.99" }), M.Z.maZielTab({ view: "unterkunft", tab: "plan" }), M.Z.maZielTab({ view: "postfach" })] };
  });
}

describe("NUIT 21.11 · lot n°44, chemin TABLES — la cloche Unterkunft du Mitarbeiter ouvre son logement", () => {
  it("clé « an » : (a) belegen par la Disposition → la cloche, relue de la table par la session du Mitarbeiter, ouvre « profil » ; (b) l'autre Mitarbeiter ne la voit pas, ses voisines gardent leur destination", async () => {
    await alsDienst("delete from public.notifications where typ = 'unterkunft_zugewiesen'");
    await karte({ [SCHALTER]: "an" });
    const D = await sitzung("V");
    await im(D, () => logieren(D, MA1));
    const tab = await zeilen();
    const a = await liestMa("A", MA1);
    // (a)
    expect(a.an, "la clé est lue allumée chez le Mitarbeiter").toBe(true);
    expect(tab, "une ligne, chez le compte de MA-1").toHaveLength(1);
    expect(tab[0].empfaenger_id).toBe(KONTEN.A.id);
    expect(tab[0].titel).toBe("Unterkunft zugewiesen");
    expect(a.ziele, "le ziel a survécu à la table").toEqual([{ view: "unterkunft" }]);
    expect(a.tabs, "le clic ouvre le Profil (son logement)").toEqual(["profil"]);
    // (b)
    const b = await liestMa("B", MA2);
    expect(b.ziele, "MA-2 ne voit pas la cloche de MA-1 (RLS)").toEqual([]);
    expect(a.nebenan, "une Schicht visée garde le Plan, un tab explicite gagne, une vue de la Disposition reste « heute »").toEqual(["plan", "plan", "heute"]);
    const D2 = await sitzung("V");
    await im(D2, () => logieren(D2, MA2));
    const b2 = await liestMa("B", MA2);
    expect(b2.tabs, "la cloche de MA-2, la sienne, mène aussi à son Profil").toEqual(["profil"]);
    expect((await liestMa("A", MA1)).tabs, "celle de MA-1 n'a pas bougé").toEqual(["profil"]);
  }, 240000);

  for (const [name, wert] of [["absente", undefined], ['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ["true", true], ['"AN"', "AN"]])
    it(`TÉMOIN — clé ÉTEINTE (${name}) : la même cloche, relue de la table, ouvre « heute » — l'app d'hier, la cloche inchangée`, async () => {
      await alsDienst("delete from public.notifications where typ = 'unterkunft_zugewiesen'");
      await karte(wert === undefined ? {} : { [SCHALTER]: wert });
      const D = await sitzung("V");
      await im(D, () => logieren(D, MA1));
      const a = await liestMa("A", MA1);
      expect(a.an).toBe(false);
      expect(a.ziele).toEqual([{ view: "unterkunft" }]);
      expect(a.tabs).toEqual(["heute"]);
    }, 240000);
});
