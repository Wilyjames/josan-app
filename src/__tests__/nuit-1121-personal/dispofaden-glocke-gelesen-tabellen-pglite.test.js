// ============================================================
//  NUIT 21.11.2026 (M8.personal, pour le lot n°36) — LIRE LE FIL DISPOSITION SOLDE LA CLOCHE « NEUE MITTEILUNG »,
//  SUR LE CHEMIN TABLES (celui de la prod : read_from.notifications = "tables", "notifications:kv" = "aus").
//
//  Le banc voisin (nuit-1121-ma/dispofaden-glocke-gelesen.test.jsx) joue l'écran avec une liste inventée. Ici :
//  PGlite, TOUTES les migrations, RLS par compte, client réel. La Disposition écrit au Mitarbeiter : la cloche
//  `mitteilung:<msgId>:ma:<maId>` est une ligne chez SON compte (sendeAlle, comme dispoteam/komm/MaFaden.jsx). Le
//  Mitarbeiter ouvre le fil depuis SA session : le corps de l'effet de DispoFaden.jsx (l.44-47) tourne avec le vrai
//  repository — `list({art:"ma"})` → `fadenGlockenOffen` (clé lue par `dispoGlockeAn`) → `glockenLesen` →
//  `markGelesen`. Attendu : `gelesen_am` sur la ligne de CE message chez CE compte, et rien d'autre.
//  (a) lecture depuis la vraie session · (b) contre-cas · (c) témoins éteints · (d) morsure :
//  `N36_MORSURE=1` pose la carte « aus » dans le cas « an » et DOIT rendre ce banc rouge.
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
  D: { id: "00000000-0000-4000-8000-000036a00001", email: "dispo@m8n36.test", role: "disposition", drole: "einsatzleiter" },
  E: { id: "00000000-0000-4000-8000-000036a00004", email: "dispo2@m8n36.test", role: "disposition", drole: "disponent" },
  A: { id: "00000000-0000-4000-8000-000036a00002", email: "ma1@m8n36.test", role: "mitarbeiter", drole: null, maKv: "m8n36-ma1", maUuid: "00000000-0000-4000-8000-000036a0f002", name: "Probe Eins" },
  B: { id: "00000000-0000-4000-8000-000036a00003", email: "ma2@m8n36.test", role: "mitarbeiter", drole: null, maKv: "m8n36-ma2", maUuid: "00000000-0000-4000-8000-000036a0f003", name: "Probe Zwei" },
};
let G;
const adapter = {};
const lsMaps = {};
const ls = () => (lsMaps[ALS.getStore() || "_"] = lsMaps[ALS.getStore() || "_"] || new Map());
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
let lfd = 0;

/** Une SESSION neuve (graphe de modules rechargé) du compte `rolle`. */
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
    const F = await import("../../modules/maTeamB1/dispoFaden.js");
    const E = await import("../../modules/notifications/ereignisse.js");
    const V = await import("../../lib/verlauf.js");
    for (let i = 0; i < 100 && BF.backendFuer("notifications") !== "tables"; i++) await schlaf(20);
    const k = KONTEN[rolle];
    V.setVerlaufAkteur({ name: k.name || "Bank Dispo", rolle: k.role === "mitarbeiter" ? "Mitarbeiter" : "Disposition" });
    return { name, S, BF, R: N.notificationsRepository, F, E, k };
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
  await G.db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = excluded.value`, [JSON.stringify({ notifications: "tables", "notifications:kv": "aus" })]);
}

beforeAll(async () => {
  G = (globalThis.__k4Rest = globalThis.__k4Rest || await import("../w4/_pglite-rest.js")).G;
  await weltAufbauen();
  Object.defineProperty(G, "sub", { configurable: true, get: () => { const s = ALS.getStore() || ""; return KONTEN[s.slice(-1)] ? KONTEN[s.slice(-1)].id : KONTEN.D.id; }, set: () => {} });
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

const alsDienst = (text, params) => G.reihe(async () => { await G.db.query("select set_config('request.jwt.claims', '', false)"); return G.db.query(text, params); });

const SCHALTER = "team:dispofaden_glocke_gelesen_1121";
const MORSURE = process.env.N36_MORSURE === "1";
const karte = (mehr) => alsDienst(`update public.app_config set value = $1::jsonb where key = 'read_from'`, [JSON.stringify({ notifications: "tables", "notifications:kv": "aus", ...mehr })]);
const MA1 = KONTEN.A.maKv, MA2 = KONTEN.B.maKv;
let mLfd = 0;
const mid = () => `n36-m${++mLfd}`;
const gid = (msgId, ma) => `mitteilung:${msgId}:ma:${ma}`;
const zeilen = async () => (await alsDienst(`select quelle_id, empfaenger_id, gelesen_am, zurueckgezogen_am from public.notifications where quelle_id like 'mitteilung:n36-%' order by quelle_id, empfaenger_id`)).rows;
const gelesen = async () => Object.fromEntries((await zeilen()).map((z) => [`${z.quelle_id}@${z.empfaenger_id}`, z.gelesen_am]));
const bis = async (fn, ms = 8000) => { const ende = Date.now() + ms; for (;;) { if (await fn()) return true; if (Date.now() > ende) return false; await schlaf(50); } };
const nachricht = (id, maId, mehr = {}) => ({ id, maId, from: "dispo", name: "Disposition", topic: "allgemein", text: "Bitte Verfügbarkeit melden", ts: "2026-11-21T06:00:00Z", rm: false, ...mehr });

/** La Disposition écrit : une cloche par message, par le vrai repository (sendeAlle, comme MaFaden.jsx). */
async function dispoSchreibt(paare) {
  const D = await sitzung("D");
  await im(D, async () => { await D.R.sendeAlle(paare.map(([msgId, ma]) => D.E.mitteilungNotif(ma, { msgId, text: "Bitte Verfügbarkeit melden", von: "Disposition", thema: "Allgemein" }))); });
  const vorher = (await zeilen()).length;
  await bis(async () => (await zeilen()).length >= vorher);
}
/** Le Mitarbeiter ouvre le fil : le corps de l'effet de DispoFaden.jsx, par le vrai repository de SA session. */
async function maOeffnet(rolle, msgs, { quittiert = true, nurLesen = false, tuer = null } = {}) {
  const M = await sitzung(rolle);
  return im(M, async () => {
    const who = { art: "ma", id: M.k.maKv };
    const liste = await M.R.list(who);
    const an = M.F.dispoGlockeAn();
    const ids = M.F.fadenGlockenOffen({ quittiert, nurLesen, maId: M.k.maKv, msgs, liste });
    const rufe = [];
    const lesen = tuer || ((id) => M.R.markGelesen(who, id));
    const n = M.F.glockenLesen(ids, (id) => { rufe.push(id); return lesen(id); }, new Set());
    return { an, ids, n, rufe, gesehen: liste.map((x) => x.id).filter((x) => x.startsWith("mitteilung:n36-")).sort() };
  });
}
const ihre = (stand, ...ks) => Object.fromEntries(Object.entries(stand).filter(([k]) => ks.some((x) => k.includes(`:${x}:`))));

describe("NUIT 21.11 · lot n°36, chemin TABLES — lire le fil Disposition solde la cloche « Neue Mitteilung »", () => {
  it("(a)+(b) clé « an » : MA-1 ouvre son fil depuis SA session → gelesen_am sur la ligne du message affiché ; message absent du fil, cloche de MA-2 → rien", async () => {
    await karte({ [SCHALTER]: MORSURE ? "aus" : "an" });
    const m1 = mid(), mWeg = mid(), m2 = mid();
    await dispoSchreibt([[m1, MA1], [mWeg, MA1], [m2, MA2]]);
    await bis(async () => Object.keys(ihre(await gelesen(), m1, mWeg, m2)).length === 3);
    const vorher = ihre(await gelesen(), m1, mWeg, m2);
    const r = await maOeffnet("A", [nachricht(m1, MA1), nachricht(m2, MA2)]);
    const weg = await bis(async () => (await gelesen())[`${gid(m1, MA1)}@${KONTEN.A.id}`] != null);
    await schlaf(300);
    const nach = ihre(await gelesen(), m1, mWeg, m2);
    // ① les trois cloches existent, chacune chez SON compte, non lues
    expect(Object.keys(vorher).sort()).toEqual([`${gid(m1, MA1)}@${KONTEN.A.id}`, `${gid(m2, MA2)}@${KONTEN.B.id}`, `${gid(mWeg, MA1)}@${KONTEN.A.id}`].sort());
    expect(Object.values(vorher).every((v) => v == null)).toBe(true);
    // MA-1 ne voit que les siennes (RLS)
    expect(r.gesehen.filter((x) => [m1, mWeg, m2].some((m) => x.includes(`:${m}:`)))).toEqual([gid(m1, MA1), gid(mWeg, MA1)].sort());
    // ② la ligne du message affiché est lue, depuis la session du Mitarbeiter
    expect(weg, "gelesen_am posé sur mitteilung:<m1>:ma:<MA-1>").toBe(true);
    // (b) rien d'autre
    expect(nach[`${gid(mWeg, MA1)}@${KONTEN.A.id}`], "message absent du fil : reste non lu").toBeNull();
    expect(nach[`${gid(m2, MA2)}@${KONTEN.B.id}`], "la cloche de MA-2 : reste non lue").toBeNull();
    expect(Object.keys(nach)).toHaveLength(3);
    expect(r.rufe, "une seule cloche lue").toEqual([gid(m1, MA1)]);
    expect(r.an, "la clé est lue allumée (en dernier : la morsure doit mordre sur la TABLE)").toBe(true);
  }, 240000);

  it("(b) clé « an » : vue empruntée (quittiert faux) ou Nur-Ansicht → aucune cloche lue ; une cloche déjà lue n'est pas relue", async () => {
    await karte({ [SCHALTER]: "an" });
    const m1 = mid(), m2 = mid();
    await dispoSchreibt([[m1, MA1], [m2, MA1]]);
    await bis(async () => Object.keys(ihre(await gelesen(), m1, m2)).length === 2);
    const msgs = [nachricht(m1, MA1), nachricht(m2, MA1)];
    const geliehen = await maOeffnet("A", msgs, { quittiert: false });
    const nurAnsicht = await maOeffnet("A", msgs, { nurLesen: true });
    await schlaf(500);
    const mitte = ihre(await gelesen(), m1, m2);
    expect(geliehen.rufe).toEqual([]); expect(nurAnsicht.rufe).toEqual([]);
    expect(Object.values(mitte).every((v) => v == null), "rien n'est lu").toBe(true);
    const erst = await maOeffnet("A", msgs);
    await bis(async () => Object.values(ihre(await gelesen(), m1, m2)).every((v) => v != null));
    const stand = ihre(await gelesen(), m1, m2);
    const zweit = await maOeffnet("A", msgs);
    await schlaf(400);
    expect(erst.rufe.sort()).toEqual([gid(m1, MA1), gid(m2, MA1)].sort());
    expect(Object.values(stand).every((v) => v != null)).toBe(true);
    expect(zweit.rufe, "déjà lues : rien ne repart").toEqual([]);
    expect(ihre(await gelesen(), m1, m2), "la date de lecture ne bouge pas").toEqual(stand);
  }, 240000);

  it("(a) clé « an » : le fil N'ATTEND PAS la cloche (porte muette → la main est rendue tout de suite)", async () => {
    await karte({ [SCHALTER]: "an" });
    const m1 = mid();
    await dispoSchreibt([[m1, MA1]]);
    await bis(async () => Object.keys(ihre(await gelesen(), m1)).length === 1);
    const r = await Promise.race([
      maOeffnet("A", [nachricht(m1, MA1)], { tuer: () => new Promise(() => {}) }),
      new Promise((ok) => setTimeout(() => ok("HAENGT"), 5000)),
    ]);
    expect(r).not.toBe("HAENGT");
    expect(r.rufe).toEqual([gid(m1, MA1)]);
  }, 240000);

  for (const [name, wert] of [["absente", undefined], ['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ["true", true], ['"AN"', "AN"]])
    it(`(c) TÉMOIN — clé ÉTEINTE (${name}) : ouvrir le fil laisse la cloche NON LUE, markGelesen n'est pas appelé — l'app d'hier`, async () => {
      await karte(wert === undefined ? {} : { [SCHALTER]: wert });
      const m1 = mid();
      await dispoSchreibt([[m1, MA1]]);
      await bis(async () => Object.keys(ihre(await gelesen(), m1)).length === 1);
      const r = await maOeffnet("A", [nachricht(m1, MA1)]);
      await schlaf(500);
      expect(r.an).toBe(false);
      expect(r.gesehen, "la cloche est bien là, chez MA-1").toContain(gid(m1, MA1));
      expect(r.rufe).toEqual([]);
      expect((await gelesen())[`${gid(m1, MA1)}@${KONTEN.A.id}`]).toBeNull();
    }, 240000);
});
