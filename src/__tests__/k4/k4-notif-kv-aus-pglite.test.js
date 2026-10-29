// ============================================================
//  29.10.2026 · K4-NOTIF-KV-AUS (Leitstand K4 ; Koordinator #43 6494482651) —
//  VORPRÜFUNG DES SCHALTERS read_from["notifications:kv"] = "aus".
//
//  FRAGE : Liest oder schreibt mit dem Schalter « aus » noch irgendeine Stelle
//  der Glocke `state:notifv2` (die KV-Kopie) ? Läuft alles über die Tabelle
//  `notifications` (glocke_senden, glocke_lesestand, glocke_meldungen,
//  glocke_zurueckziehen) ?
//
//  AUFBAU : eine PGlite mit allen Migrationen ; drei Rollen als drei
//  Modulgraphen (AsyncLocalStorage) : master (Administrator), lohn (ein
//  Büro-Profil), mitarbeiter (Konto an seiner Fiche). read_from.notifications
//  = tables ; ① mit « notifications:kv » = « aus », ② ohne (Gegenprobe, das
//  heutige Verhalten). Jeder Zugriff auf das KV-Magazin geht durch den
//  Adapter `window.storage` (supabase.js) — die Bank schreibt jeden Schlüssel
//  mit, den eine Glocken-Geste dort liest oder schreibt.
//
//  Die Gesten : master sendet (sende, sendeAlle) an die drei Rollen ; jede
//  Rolle liest ihre Glocke (list), markiert gelesen, bestätigt bzw. lehnt ab,
//  « alle gelesen » ; master liest seine Meldungen (meldungenVomTyp), zieht
//  zurück (einzeln, im Lot), liest den Postfach-Überblick (postfachUnionRoh).
//
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { AsyncLocalStorage } from "node:async_hooks";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__k4Rest || (globalThis.__k4Rest = await import("../w4/_pglite-rest.js"));
  const { glockeKlient } = await import("./_glocke-rest.js");
  const modul = m.supabaseModul();
  return { ...modul, createClient: (...a) => glockeKlient(modul.createClient(...a), m.G) };
});

const ALS = new AsyncLocalStorage();
const KONTEN = {
  M: { id: "00000000-0000-4000-8000-0000e4a00001", email: "master@k4n.test", role: "disposition", drole: "master" },
  L: { id: "00000000-0000-4000-8000-0000e4a00002", email: "lohn@k4n.test", role: "disposition", drole: "lohn" },
  A: { id: "00000000-0000-4000-8000-0000e4a00003", email: "ma@k4n.test", role: "mitarbeiter", drole: null, maKv: "k4n-ma-1", maUuid: "00000000-0000-4000-8000-0000e4a0f001" },
};
const WHO = {
  M: { art: "dispo", drole: "master", kontoId: KONTEN.M.id },
  L: { art: "dispo", drole: "lohn", kontoId: KONTEN.L.id },
  A: { art: "ma", id: KONTEN.A.maKv, kontoId: KONTEN.A.id },
};
let G;
const adapter = {};
const lsMaps = {};
const ls = () => (lsMaps[ALS.getStore() || "_"] = lsMaps[ALS.getStore() || "_"] || new Map());
const zugriffe = [];   // [graph, rolle, methode, schlüssel]
const schlaf = (ms) => new Promise((r) => setTimeout(r, ms));

function mitschreiben(name, rolle, a) {
  for (const m of Object.keys(a)) {
    const f = a[m];
    if (typeof f !== "function" || m === "kontoId") continue;
    a[m] = function (...args) {
      const k = args[0];
      const keys = Array.isArray(k) ? k : typeof k === "string" ? [k] : [];
      for (const key of keys) zugriffe.push([name, rolle, m, key]);
      return f.apply(this, args);
    };
  }
}

async function graphLaden(name, rolle) {
  vi.resetModules();
  return ALS.run(name, async () => {
    const win = globalThis.window; delete win.__speicher;
    await import("../../supabase.js");
    adapter[name] = win.__speicher;
    mitschreiben(name, rolle, adapter[name]);
    const S = await import("../../lib/storage.js"); S.setDemo(false);
    const BF = await import("../../data/backendFlag.js");
    const R = await import("../../modules/notifications/repository.js");
    const PF = await import("../../modules/notifications/postfach.js");
    // Die Team-Karte (read_from) lädt beim ersten Aufruf ; warten, bis sie da ist.
    for (let i = 0; i < 100 && BF.backendFuer("notifications") !== "tables"; i++) await schlaf(20);
    return { name, rolle, S, BF, R: R.notificationsRepository, PF, kvAus: () => BF.kvAus("notifications") };
  });
}
const im = (D, fn) => ALS.run(D.name, fn);

beforeAll(async () => {
  G = (globalThis.__k4Rest = globalThis.__k4Rest || await import("../w4/_pglite-rest.js")).G;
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
  Object.defineProperty(G, "sub", { configurable: true, get: () => { const s = ALS.getStore() || ""; return KONTEN[s.slice(-1)] ? KONTEN[s.slice(-1)].id : KONTEN.M.id; }, set: () => {} });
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
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G && G.db) await G.db.close(); });

async function schalter(wert) {
  const rf = { notifications: "tables", ...(wert ? { "notifications:kv": wert } : {}) };
  await G.db.query(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
    on conflict (key) do update set value = excluded.value`, [JSON.stringify(rf)]);
}

/** Der Ablauf, je Rolle ein Graph ; rend die KV-Zugriffe der Glocke je Geste. */
async function ablauf(suffix) {
  const D = {};
  for (const r of ["M", "L", "A"]) D[r] = await graphLaden(suffix + r, r);
  const vorher = zugriffe.length;
  const geste = async (rolle, was, fn) => { const i = zugriffe.length; let fehler = null; let erg;
    try { erg = await im(D[rolle], fn); } catch (e) { fehler = String((e && e.message) || e); }
    return { rolle, was, fehler, erg, kv: zugriffe.slice(i).filter(([g]) => g === D[rolle].name).map(([, , m, k]) => m + ":" + k) }; };
  const protokoll = [];
  const tag = suffix + "-" + Date.now().toString(36);
  const avis = (an, n) => ({ id: `k4n-${tag}-${n}`, typ: "info", an, prioritaet: "normal", titel: "Probe " + n, text: "Probe-Meldung " + n, ziel: { view: "start" } });
  protokoll.push(await geste("M", "sendeAlle", () => D.M.R.sendeAlle([avis("dispo:master", 1), avis("dispo:lohn", 2), avis("ma:" + KONTEN.A.maKv, 3)])));
  protokoll.push(await geste("M", "sende", () => D.M.R.sende(avis("dispo:lohn", 4))));
  const listen = {};
  for (const r of ["M", "L", "A"]) {
    const g = await geste(r, "list", () => D[r].R.list(WHO[r])); protokoll.push(g);
    listen[r] = (g.erg || []).filter((n) => n && String(n.id || "").includes(tag)).map((n) => n.id);
  }
  if (listen.L[0]) protokoll.push(await geste("L", "markGelesen", () => D.L.R.markGelesen(WHO.L, listen.L[0])));
  if (listen.L[0]) protokoll.push(await geste("L", "bestaetigen", () => D.L.R.bestaetigen(WHO.L, listen.L[0])));
  if (listen.A[0]) protokoll.push(await geste("A", "markGelesen", () => D.A.R.markGelesen(WHO.A, listen.A[0])));
  if (listen.A[0]) protokoll.push(await geste("A", "ablehnen", () => D.A.R.ablehnen(WHO.A, listen.A[0], "Probe-Grund")));
  protokoll.push(await geste("L", "markAlleGelesen", () => D.L.R.markAlleGelesen(WHO.L)));
  protokoll.push(await geste("A", "markAlleGelesen", () => D.A.R.markAlleGelesen(WHO.A)));
  protokoll.push(await geste("M", "markAlleGelesen", () => D.M.R.markAlleGelesen(WHO.M)));
  protokoll.push(await geste("M", "meldungenVomTyp", () => D.M.R.meldungenVomTyp()));
  protokoll.push(await geste("M", "zurueckziehen", () => D.M.R.zurueckziehen(`k4n-${tag}-4`)));
  protokoll.push(await geste("M", "zurueckziehenAlle", () => D.M.R.zurueckziehenAlle([`k4n-${tag}-1`, `k4n-${tag}-2`])));
  protokoll.push(await geste("M", "postfachUnionRoh", () => D.M.PF.postfachUnionRoh()));
  const zeilen = (await G.db.query(`select quelle_id, an, zurueckgezogen_am is not null as weg from public.notifications where quelle_id like $1 order by quelle_id, an`, [`k4n-${tag}-%`])).rows;
  return { D, protokoll, listen, zeilen, kvAus: im(D.M, () => D.M.kvAus()), alle: zugriffe.slice(vorher) };
}
const bericht = (titel, a) => {
  const s = a.protokoll.map((p) => `  ${p.rolle} ${p.was}${p.fehler ? " FEHLER " + p.fehler.slice(0, 80) : ""} · KV ${JSON.stringify([...new Set(p.kv.filter((k) => /state:(notif|hinweise)/.test(k)))])}`).join("\n");
  globalThis.process.stdout.write(`[K4-NOTIF ${titel}] kvAus=${a.kvAus} · Glocken je Rolle ${JSON.stringify(Object.fromEntries(Object.entries(a.listen).map(([k, v]) => [k, v.length])))} · Tabellenzeilen ${a.zeilen.length}\n${s}\n`);
};
const NOTIFV2 = (a) => a.protokoll.flatMap((p) => p.kv.filter((k) => /:state:notifv2$/.test(k)).map((k) => `${p.rolle} ${p.was} ${k}`));

describe("K4-NOTIF-KV-AUS · die Glocke mit read_from[notifications:kv]", () => {
  it("① « aus » : alle Gesten laufen über die Tabelle ; KEINE Geste liest oder schreibt state:notifv2", async () => {
    await schalter("aus");
    const a = await ablauf("aus");
    bericht("aus", a);
    expect(await a.kvAus).toBe(true);
    expect(a.protokoll.filter((p) => p.fehler).map((p) => `${p.rolle} ${p.was}: ${p.fehler}`)).toEqual([]);
    expect(a.listen.M.length + a.listen.L.length + a.listen.A.length, "die Glocken kommen aus der Tabelle").toBeGreaterThanOrEqual(3);
    expect(a.zeilen.length).toBeGreaterThanOrEqual(4);
    expect(NOTIFV2(a), "kein Zugriff auf die KV-Kopie").toEqual([]);
  }, 180000);

  it("② Gegenprobe ohne Schalter (heute) : sende/sendeAlle schreiben die KV-Kopie state:notifv2 weiter", async () => {
    await schalter(null);
    const a = await ablauf("an");
    bericht("an", a);
    expect(await a.kvAus).toBe(false);
    const schreiben = NOTIFV2(a).filter((x) => /^M sende/.test(x) && / set:/.test(x));
    expect(schreiben.length, "die Kopie wird heute geschrieben").toBeGreaterThan(0);
  }, 180000);
});
