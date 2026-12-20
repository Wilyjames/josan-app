// ============================================================
//  NUIT 21.11.2026 (M8.planung, ordre M6 n°63) — « ZURÜCKNEHMEN » REPOSE LA CLOCHE « BITTE BESTÄTIGEN »,
//  SUR LE CHEMIN TABLES (celui de la prod). Le banc voisin (zuruecknehmen-glocke.test.js) joue le backend KV.
//
//  Ici TOUTES les migrations (PGlite), le client réel, deux comptes et la carte de prod des cloches :
//  l'Einsatzleitung (son compte) pose la cloche du plan, inscrit puis reprend une réponse
//  (rueckRepository) ou reprend la semaine (bestaetigungRepository) ; le Mitarbeiter (son compte)
//  lit sa cloche par sa porte et répond par la sienne. La cloche retirée à la réponse est une ligne
//  marquée (zurueckgezogen_am) : la reprise doit la RELEVER — même quelle_id, UNE ligne, NON LUE.
//  Chaque acte dans une session NEUVE (aucun mémo d'envoi du client) : le serveur seul juge.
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
    const F = await import("../../modules/bestaetigung/repository.js"); const E = await import("../../modules/notifications/ereignisse.js");
    const P = await import("../../data/repositories/planung.js"); const W = await import("../../lib/woche.js"); const Q = await import("../../modules/bestaetigung/rueck.js"); const V = await import("../../lib/verlauf.js");
    for (let i = 0; i < 100 && BF.backendFuer("notifications") !== "tables"; i++) await schlaf(20);
    return { name, S, BF, R: N.notificationsRepository, F, V, E, P, W, Q };
  });
}
const im = (D, fn) => ALS.run(D.name, fn);

// Les clés de la carte de PROD qui routent ou gardent une cloche (carte lue le 21.11.2026 00:03Z ; liste du banc PGlite verlust-glocke).
const PROD_GLOCKE = { notifications: "tables", "notifications:kv": "aus", "notify:id_stabil": "ein", glocke_fremde_fest: "ein",
  "lies_zeile.notifv2": "ein", "schreib_zeile.notifv2": "ein", "kvs:notifstatus": "tables", "lies_zeile.notifstatus": "ein", "schreib_zeile.notifstatus": "ein",
  "waechter:glocken_recht": "an", "waechter:glocke_nur_mit_recht": "an", "glocke:empfaenger_schutz": "an", "notify.ohne_recht_nur_eigene": "ein" };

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
    on conflict (key) do update set value = excluded.value`, [JSON.stringify(PROD_GLOCKE)]);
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


const NAME = "Max Probe";
const MAID = KONTEN.A.maKv;
const WER_A = { art: "ma", id: MAID, kontoId: KONTEN.A.id };
let lauf = 0; let BLOCK = 0;   // un Kasten par essai : chaque essai a SA cloche (id par semaine·Kasten·jour)
const idMi = () => `schicht-zuweisung:${MAID}:${TAG}:${BLOCK}:2`;
const woche = (W) => { const blocks = [];
  for (let i = 0; i <= BLOCK; i++) { const b = W.emptyBlock();
    if (i === BLOCK) { b.titles[2] = "BST-BANK-NORD"; b.days[2] = { ...b.days[2], uhrzeit: "07:00-15:00", kunde: "Kunde" };
      const row = { perDay: Array(7).fill(null).map(() => ({ funktion: "", gemeldet: "", abgerechnet: "", auto: "" })) };
      row.perDay[2] = { funktion: "200 HELFER", gemeldet: NAME, maId: MAID, abgerechnet: "", auto: "" }; b.pers.push(row); }
    blocks.push(b); }
  return { tag: TAG, monday: WOCHE_MO.toISOString(), blocks }; };
const leitung = async (fn) => { const B = await sitzung("B"); return im(B, async () => {
  B.V.setVerlaufAkteur({ art: "dispo", name: "Bank-Leitung", rolle: "disposition", drole: "einsatzleiter" });
  const r = await fn(B); await schlaf(400); return r; }); };
const beimMa = async () => { const A = await sitzung("A"); return (await im(A, () => A.R.list(WER_A))).filter((n) => String(n.id) === idMi()); };
const maLiest = async () => { const A = await sitzung("A"); await im(A, async () => { for (const n of await A.R.list(WER_A)) if (String(n.id) === idMi() && !n.gelesen_am) await A.R.markGelesen(WER_A, n.id); }); };
const zeilen = async () => (await G.reihe(() => G.db.query("select quelle_id, gelesen_am, zurueckgezogen_am from public.notifications where quelle_id like $1 order by quelle_id", [`schicht-zuweisung:${MAID}:${TAG}:${BLOCK}:%`]))).rows;
/** Le décor d'un essai : plan écrit et ENVOYÉ, cloche du plan posée, lue par le Mitarbeiter. */
async function decor() {
  BLOCK = lauf++;
  await leitung(async (B) => {
    await B.P.planungRepository.readWeek(TAG);   // la porte du plan exige une lecture avant d'écrire
    await B.P.planungRepository.writeWeek(TAG, woche(B.W));
    await B.S.sSet("state:wa", { [`${TAG}_${NAME.toLowerCase()}`]: "2026-11-20T10:00:00.000Z", ...((await B.S.sGet("state:wa", {})) || {}) });
    await B.R.sende(B.E.schichtZuweisungNotif(MAID, "BST-BANK-NORD", { wi: 3, weekTag: TAG, block: BLOCK, tag: 2 }));
  });
  expect(await beimMa()).toHaveLength(1);
  await maLiest();
}

describe("NUIT 21.11 · zurücknehmen, chemin TABLES — la cloche « bitte bestätigen » revient chez le Mitarbeiter", () => {
  it("le décor est celui de la prod : la table fait foi, sans copie au magasin ; la clé de l'envoi du plan est celle de la maison", async () => {
    const B = await sitzung("B");
    expect(await im(B, () => B.BF.backendFuer("notifications"))).toBe("tables");
    expect(await im(B, () => B.BF.kvAus("notifications"))).toBe(true);
    const L = await im(B, () => import("../../modules/bestaetigung/logic.js"));
    expect(L.wKey(TAG, NAME)).toBe(`${TAG}_${NAME.toLowerCase()}`);
  }, 120000);

  it("« Entscheidung zurücknehmen » : réponse inscrite (cloche retirée), puis reprise → même quelle_id, UNE ligne, NON LUE", async () => {
    await decor();
    const id = await leitung(async (B) => {
      const r = B.Q.neueRueckmeldung({ tag: TAG, name: NAME, umfang: "schicht", schichtKey: `b${BLOCK}:t2:p0`, antwort: "bestaetigt",
        grund: "telefonisch", quelle: "telefon", erfasstVon: "Bank-Leitung" });
      const w = woche(B.W);
      const e = await B.F.rueckRepository.erfassen(r, { week: w });
      await B.F.rueckRepository.validieren({ id: e.id, week: w, entschiedenVon: "Bank-Leitung", maId: MAID });
      return e.id; });
    expect(await beimMa()).toHaveLength(0);                                   // témoin : la validation a retiré la cloche
    const vorher = await zeilen();
    expect(vorher).toHaveLength(1); expect(vorher[0].zurueckgezogen_am).not.toBeNull();
    const res = await leitung((B) => B.F.rueckRepository.zuruecknehmen({ id, week: woche(B.W), entschiedenVon: "Bank-Leitung", grund: "Irrtum" }));
    expect(res.wiederhergestellt).toEqual([`b${BLOCK}:t2:p0`]);
    // 30.11 (triage) : la cloche se repose APRÈS la réponse de zuruecknehmen (repository.js:803, `void import(…).then(…)`,
    // sans attente) ; sous charge, la lire aussitôt mesurait la course, pas la cloche. On attend qu'elle paraisse (5 s au plus).
    let g = await beimMa();
    for (let i = 0; i < 100 && !g.length; i++) { await schlaf(50); g = await beimMa(); }
    expect(g).toHaveLength(1);
    expect(g[0].gelesen_am || null).toBeNull();
    expect(g[0].text).toBe("BST-BANK-NORD — bitte bestätigen.");
    const z = await zeilen();
    expect(z).toHaveLength(1);                                                // jamais de jumeau
    expect(z[0].quelle_id).toBe(idMi()); expect(z[0].zurueckgezogen_am).toBeNull(); expect(z[0].gelesen_am).toBeNull();
  }, 180000);

  it("« Bestätigung zurücknehmen » (semaine) : le Mitarbeiter a confirmé par SON compte, la Disposition reprend → même quelle_id, UNE ligne, NON LUE", async () => {
    await decor();
    const A = await sitzung("A");
    await im(A, async () => { A.V.setVerlaufAkteur({ name: NAME, rolle: "mitarbeiter", drole: "mitarbeiter", maId: MAID });
      await A.F.bestaetigungRepository.antwort({ tag: TAG, name: NAME, maId: MAID, schichtKey: `b${BLOCK}:t2:p0`, status: "bestaetigt",
        snap: SNAP, quelle: "app", baustelle: "BST-BANK-NORD", ziel: { weekTag: TAG, bi: BLOCK, tag: 2 } }); await schlaf(400); });
    expect(await beimMa()).toHaveLength(0);                                   // témoin : sa réponse a retiré sa cloche
    await leitung((B) => B.F.bestaetigungRepository.zuruecknehmen(TAG, NAME, "falsche Woche"));
    const g = await beimMa();
    expect(g).toHaveLength(1);
    expect(g[0].gelesen_am || null).toBeNull();
    const z = await zeilen();
    expect(z).toHaveLength(1);
    expect(z[0].quelle_id).toBe(idMi()); expect(z[0].zurueckgezogen_am).toBeNull(); expect(z[0].gelesen_am).toBeNull();
  }, 180000);
});
