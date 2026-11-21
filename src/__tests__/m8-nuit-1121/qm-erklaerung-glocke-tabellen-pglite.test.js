// ============================================================
//  NUIT 21.11.2026 (M8.material, pour le lot n°89, carte CTRL) — QM, « DEINE ERKLÄRUNG IST GEFRAGT » TOMBE
//  AVEC LA RÉPONSE, SUR LE CHEMIN TABLES (celui de la prod), DEPUIS LA VRAIE SESSION.
//
//  Le banc voisin (qm-erklaerung-glocke-rueckzug-pglite.test.js) jouait l'appel du retrait à la main. Celui-ci
//  joue les GESTES : un compte QM saisit une Nichtkonformität et demande une explication à un Mitarbeiter
//  (`erklaerungAnfordern` → ligne de cloche chez le compte de CE Mitarbeiter) ; le Mitarbeiter, dans SA
//  session, répond (`erklaerungAbgeben`). La clé est lue dans public.app_config (read_from), à côté des clés
//  de la carte de prod 0951Z qui touchent les cloches et le registre (NK_PROD ci-dessous).
//   · clé « an » : la ligne de CE Mitarbeiter reçoit zurueckgezogen_am (retrait parti de son compte, RLS) ;
//     la demande d'un AUTRE Mitarbeiter reste vivante ;
//   · MORSURE : la clé posée sous un nom voisin (renommée) → la ligne reste vivante — le banc mord sur le
//     nom exact `qm:erklaerung_glocke_faellt_1121` ;
//   · TÉMOINS clé éteinte (absente, "", "aus", "ein", true, "AN") : la réponse est écrite, la ligne reste vivante.
//  PGlite, TOUTES les migrations, RLS par compte, client réel. BANC SEUL, aucune ligne d'app. DONNÉES INVENTÉES.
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
  Q: { id: "00000000-0000-4000-8000-0000e0890001", email: "qm@m8n89.test", role: "disposition", drole: "qm", name: "QM Probe" },
  A: { id: "00000000-0000-4000-8000-0000e0890002", email: "ma1@m8n89.test", role: "mitarbeiter", drole: null, maKv: "m8n89-ma1", maUuid: "00000000-0000-4000-8000-0000e089f002", name: "Probe Eins" },
  B: { id: "00000000-0000-4000-8000-0000e0890003", email: "ma2@m8n89.test", role: "mitarbeiter", drole: null, maKv: "m8n89-ma2", maUuid: "00000000-0000-4000-8000-0000e089f003", name: "Probe Zwei" },
};
/** Les clés de la carte de prod 0951Z qui touchent les cloches et le registre NK (valeurs de la prod). */
const NK_PROD = { notifications: "tables", "notifications:kv": "aus", "notify:id_stabil": "ein", "notify.ohne_recht_nur_eigene": "ein",
  glocke_fremde_fest: "ein", "glocke:empfaenger_schutz": "an", "waechter:glocke_nur_mit_recht": "an", "waechter:glocken_recht": "an",
  "kvs:notifstatus": "tables", "lies_zeile.notifstatus": "ein", "schreib_zeile.notifstatus": "ein", "lies_zeile.notifv2": "ein", "schreib_zeile.notifv2": "ein",
  "lies_zeile.nichtkonformitaeten": "ein", "schreib_zeile.nichtkonformitaeten": "ein",
  "nk:keine_doppel_massnahme": "an", "nk:zweite_meldung": "an", "qm:nk_bewertung_offen": "an", "qm:nk_eigene_glocke": "an", "qm:kontrolle_je_besuch": "an" };
const SCHALTER = "qm:erklaerung_glocke_faellt_1121";

let G;
const adapter = {};
const lsMaps = {};
const ls = () => (lsMaps[ALS.getStore() || "_"] = lsMaps[ALS.getStore() || "_"] || new Map());
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));
let lfd = 0;

/** Une SESSION neuve (graphe de modules rechargé) du compte `rolle`, son acteur posé comme l'app le pose. */
async function sitzung(rolle) {
  const name = `s${++lfd}${rolle}`;
  const k = KONTEN[rolle];
  vi.resetModules();
  return ALS.run(name, async () => {
    const win = globalThis.window; delete win.__speicher;
    await import("../../supabase.js");
    adapter[name] = win.__speicher;
    const S = await import("../../lib/storage.js"); S.setDemo(false);
    const BF = await import("../../data/backendFlag.js");
    const V = await import("../../lib/verlauf.js");
    V.setVerlaufAkteur(k.maKv ? { name: k.name, drole: "mitarbeiter", maId: k.maKv } : { name: k.name, drole: k.drole });
    const N = await import("../../modules/notifications/repository.js");
    const NK = await import("../../lib/audit/nichtkonformitaeten.js");
    for (let i = 0; i < 100 && BF.backendFuer("notifications") !== "tables"; i++) await schlaf(20);
    return { name, S, BF, R: N.notificationsRepository, NK: NK.nichtkonformitaetenRepository };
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
  await G.db.query(`insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value`,
    [JSON.stringify({ mitarbeiter: [{ id: KONTEN.A.maKv, name: KONTEN.A.name, email: KONTEN.A.email }, { id: KONTEN.B.maKv, name: KONTEN.B.name, email: KONTEN.B.email }] })]);
  await G.db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = excluded.value`, [JSON.stringify(NK_PROD)]);
}

beforeAll(async () => {
  G = (globalThis.__k4Rest = globalThis.__k4Rest || await import("../w4/_pglite-rest.js")).G;
  await weltAufbauen();
  Object.defineProperty(G, "sub", { configurable: true, get: () => { const s = ALS.getStore() || ""; return KONTEN[s.slice(-1)] ? KONTEN[s.slice(-1)].id : KONTEN.Q.id; }, set: () => {} });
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
const karte = (mehr) => alsDienst(`update public.app_config set value = $1::jsonb where key = 'read_from'`, [JSON.stringify({ ...NK_PROD, ...mehr })]);
/** Toutes les lignes « Erklärung » de la table, vivantes ou retirées. */
const zeilen = async () => (await alsDienst(`select empfaenger_id, quelle_id, titel, zurueckgezogen_am from public.notifications where quelle_id like 'nk-erklaerung:%' order by quelle_id, empfaenger_id`)).rows;
const lebend = async () => (await zeilen()).filter((z) => z.zurueckgezogen_am == null).map((z) => `${z.quelle_id}@${z.empfaenger_id}`).sort();
const bis = async (fn, ms = 8000) => { const ende = Date.now() + ms; for (;;) { if (await fn()) return true; if (Date.now() > ende) return false; await schlaf(50); } };
let nLfd = 0;

/** Le QM saisit un dossier et demande une explication à A et à B. Rend { id, eA, eB }. */
async function gefragt() {
  const Q = await sitzung("Q");
  return im(Q, async () => {
    const e = await Q.NK.erfassen({ herkunft: "kontrolle", herkunftRef: `KB-89-${++nLfd}`, titel: `Helm fehlte ${nLfd} (erfunden)`,
      ziel: { art: "baustelle", id: "Baustelle 89", bezeichnung: "Baustelle 89" } });
    if (!e || e.refus || !e.nichtkonformitaet) throw new Error("erfassen : " + JSON.stringify(e && e.refus));
    const id = e.nichtkonformitaet.id;
    const a = await Q.NK.erklaerungAnfordern({ id, maId: KONTEN.A.maKv, name: KONTEN.A.name, frage: "Warum fehlte der Helm?" });
    const b = await Q.NK.erklaerungAnfordern({ id, maId: KONTEN.B.maKv, name: KONTEN.B.name, frage: "Hast du es gesehen?" });
    if (a.refus || b.refus) throw new Error("erklaerungAnfordern : " + JSON.stringify(a.refus || b.refus));
    await schlaf(300);
    return { id, eA: a.erklaerung.id, eB: b.erklaerung.id };
  });
}
/** A répond, dans SA session. Rend le résultat de la porte. */
async function antwortet(id, eid) {
  const A = await sitzung("A");
  return im(A, async () => A.NK.erklaerungAbgeben({ id, erklaerungId: eid, antwort: "Lag im Auto (erfunden)" }));
}
const zeileA = (eid) => `nk-erklaerung:${eid}@${KONTEN.A.id}`;
const zeileB = (eid) => `nk-erklaerung:${eid}@${KONTEN.B.id}`;

describe("NUIT 21.11 · lot n°89, chemin TABLES — « Deine Erklärung ist gefragt » tombe avec la réponse (vraie session)", () => {
  it("clé « an » : la demande sonne chez A et chez B ; A répond dans sa session → zurueckgezogen_am sur la ligne de A ; celle de B reste", async () => {
    await karte({ [SCHALTER]: "an" });
    const { id, eA, eB } = await gefragt();
    const vor = await lebend();
    expect(vor, "deux cloches, chacune chez le compte de SON Mitarbeiter").toEqual([zeileA(eA), zeileB(eB)].sort());
    expect((await zeilen()).every((z) => z.titel === "Deine Erklärung ist gefragt")).toBe(true);
    const r = await antwortet(id, eA);
    expect(r.refus, "la réponse est acceptée").toBeUndefined();
    expect(await bis(async () => !(await lebend()).includes(zeileA(eA))), "la ligne de A est retirée (depuis le compte de A, RLS)").toBe(true);
    const nach = Object.fromEntries((await zeilen()).map((z) => [`${z.quelle_id}@${z.empfaenger_id}`, z.zurueckgezogen_am]));
    expect(nach[zeileA(eA)]).toBeTruthy();
    expect(nach[zeileB(eB)], "B n'a pas répondu : sa cloche reste").toBeNull();
  }, 240000);

  it("MORSURE : la clé posée sous un nom voisin (renommée) → la réponse est écrite, la ligne de A reste VIVANTE", async () => {
    await karte({ [SCHALTER + "_x"]: "an", "qm:erklaerung_glocke_faellt": "an" });
    const { id, eA } = await gefragt();
    const r = await antwortet(id, eA);
    expect(r.refus).toBeUndefined();
    await schlaf(800);
    expect(await lebend()).toContain(zeileA(eA));
  }, 240000);

  for (const [name, wert] of [["absente", undefined], ['""', ""], ['"aus"', "aus"], ['"ein"', "ein"], ["true", true], ['"AN"', "AN"]])
    it(`TÉMOIN — clé ÉTEINTE (${name}) : la réponse est écrite, la ligne de A reste VIVANTE — l'app d'hier`, async () => {
      await karte(wert === undefined ? {} : { [SCHALTER]: wert });
      const { id, eA } = await gefragt();
      const r = await antwortet(id, eA);
      expect(r.refus).toBeUndefined();
      expect(r.nichtkonformitaet.erklaerungen.find((e) => e.id === eA).antwort).toBe("Lag im Auto (erfunden)");
      await schlaf(800);
      expect(await lebend()).toContain(zeileA(eA));
    }, 240000);
});
