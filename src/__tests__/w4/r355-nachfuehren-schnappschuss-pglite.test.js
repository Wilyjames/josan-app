// ============================================================
//  R3.5.5 · EXT-27 (28.10.2026, Koordinator #20 6480827831 : « nachfuehren ohne
//  lies() je Geburt : JA ») — IM planFolger-DURCHGANG SCHREIBT nachfuehren MIT
//  DEM SCHNAPPSCHUSS DES TABS (dokument_setzen, CAS je Dokument) ; NEU GELESEN
//  WIRD NUR NACH EINER KOLLISION, DANN EIN WIEDERHOLVERSUCH.
//  supabase.js + storage.js + ablage.js echt, gegen die PostgREST-Tür in
//  PGlite mit allen Migrationen (Harnisch wie r33-dokument-setzen-client).
//   ① ohne Kollision : das Ergebnis ist BYTEGLEICH zu heute (gleiche Folge
//     ohne Durchgang) ; Lesungen von state:dokumente je Durchgang : 1 statt n ;
//   ② ein zweites Gerät schreibt mitten im Durchgang : Kollision, EINE
//     Neulesung, ein Wiederholversuch, dann grün — beide Änderungen im
//     Ergebnis, kein verlorenes Update ;
//   ③ ohne Durchgang (gebuendelt fehlt) : jede Geburt liest wie bisher.
//  DONNÉES INVENTÉES.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "./_pglite-rest.js";

vi.mock("@supabase/supabase-js", async () => (await import("./_pglite-rest.js")).supabaseModul());

const MASTER = "00000000-0000-4000-8000-0000355e0001";
const KEY = "state:dokumente";
const roh = async (text, p) => (await G.db.query(text, p)).rows;
import { ruhe as stilleRuhe } from "../_stille.js"; const ruhe = stilleRuhe;   // LOT H : le silence réel de l'app, au plus la seconde d'avant (40 × 25 ms)
// 28.10.2026 · EXT-19 (3.5.2) — l'administrateur du banc est le SERVICE : sans claims. La porte REST jouée
// laisse les claims du dernier appel du client ; la Notbremse (trg_19) jugeait alors la remise à 3 fiches
// de `frisch()` comme une écriture du client qui retire dok-9. Même geste qu'avant, sous sa vraie identité.
const admin = async (text, p) => { await ruhe(); await G.db.exec("reset role"); await G.db.query("select set_config('request.jwt.claims', '', false)"); return p ? (await G.db.query(text, p)).rows : G.db.exec(text); };
const dok = (i, extra = {}) => ({ id: "dok-" + i, wurzel: "dok-" + i, version: 1, modellVersion: 1, vorlage: "JOS-QM-CL-BAU-001",
  vorlageVersion: "3", zustand: "Entwurf", felder: { a: { wert: "w" + i } }, verlauf: [], ...extra });
const tuer = () => G.protokoll.filter((p) => p.rpc === "dokument_setzen");
// la porte REST ne note la clé que pour un insert/upsert : toute écriture de app_state compte ici
const ganz = () => G.protokoll.filter((p) => p.tabelle === "app_state" && p.op !== "select");

let S;
const frisch = async () => {
  await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify([dok(1), dok(2), dok(3)]), KEY]);
  S._resetFuerTests && S._resetFuerTests();
  return S.sGet(KEY, [], { frisch: true });
};

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await roh("insert into auth.users (id, email) values ($1, 'master@r355n.test')", [MASTER]);
  await roh("insert into public.profiles (id, email, role, drole) values ($1, 'master@r355n.test', 'disposition', 'master')", [MASTER]);
  await roh("insert into public.app_state (key, value, version) values ($1, $2, 1), ('state:anderes', '[]', 1)", [KEY, JSON.stringify([dok(1), dok(2), dok(3)])]);
  G.sub = MASTER;
  const ls = new Map();
  vi.stubGlobal("localStorage", {
    getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; },
  });
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", { addEventListener: () => {}, removeEventListener: () => {},
    dispatchEvent: () => true, location: { search: "", hostname: "localhost" }, localStorage: globalThis.localStorage });
  vi.spyOn(console, "warn").mockImplementation(() => {});
  vi.spyOn(console, "log").mockImplementation(() => {});
  vi.spyOn(console, "info").mockImplementation(() => {});
  await import("../../supabase.js");
  S = await import("../../lib/storage.js");
  S.setDemo(false);
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); await G.schliessen(); });   // fermeture ordonnée : la file vidée d'abord

let A;
const auftrag = (i) => ({ vorlage: "JOS-QM-CL-BAU-001", akte: "A-r355-" + i, baustelle: "BS r355 " + i, id: "dok-r355-" + i, am: "2026-10-28T10:00:0" + i + ".000Z", von: "Test" });
// W1-c (30.10.2026) : eine LESUNG ist die des Werts ; der Kopf (`version,updated_at`, VERSIONS_GEPRUEFT in lib/storage.js) zählt nicht
const lesungen = () => G.protokoll.filter((p) => p.tabelle === "app_state" && p.op === "select" && p.key === KEY && p.cols !== "version,updated_at").length;
const durchgang = (n, gebuendelt) => A.dokumenteInvalidierungBuendeln(async () => {
  const aus = [];
  for (let i = 1; i <= n; i++) aus.push(await A.dokumentAblage.nachfuehren(auftrag(i), { gebuendelt }));
  return aus;
});

describe("R3.5.5 · nachfuehren im Durchgang : Schnappschuss statt lies() je Geburt", () => {
  beforeAll(async () => { A = await import("../../lib/dokument/ablage.js"); });

  it("① ohne Kollision : bytegleich zu heute ; 1 Lesung statt n", async () => {
    await frisch();
    G.protokoll.length = 0;
    const heute = await durchgang(4, false);
    const lesHeute = lesungen();
    const wertHeute = (await roh("select value from public.app_state where key = $1", [KEY]))[0].value;
    expect(heute.map((r) => r.art)).toEqual(["angelegt", "angelegt", "angelegt", "angelegt"]);
    await frisch();
    G.protokoll.length = 0;
    const neu = await durchgang(4, true);
    const lesNeu = lesungen();
    const wertNeu = (await roh("select value from public.app_state where key = $1", [KEY]))[0].value;
    expect(neu.map((r) => r.art)).toEqual(["angelegt", "angelegt", "angelegt", "angelegt"]);
    expect(wertNeu, "Ergebnis bytegleich").toBe(wertHeute);
    expect(lesHeute, "heute : eine Lesung je Geburt").toBeGreaterThanOrEqual(4);
    expect(lesNeu, "im Durchgang : nur die erste Geburt liest, die übrigen schreiben auf dem Schnappschuss").toBe(1);
    expect(tuer().map((p) => p.status), "vier Türschreibungen, keine ganze").toEqual([200, 200, 200, 200]);
    expect(ganz().filter((p) => p.key === KEY), "keine ganze Schreibung von state:dokumente").toEqual([]);
  }, 120000);

  it("② zweites Gerät mitten im Durchgang : Kollision → eine Neulesung → Wiederholung ; beide Änderungen da", async () => {
    await frisch();
    G.protokoll.length = 0;
    const r = await A.dokumenteInvalidierungBuendeln(async () => {
      const a = await A.dokumentAblage.nachfuehren(auftrag(1), { gebuendelt: true });
      // das andere Gerät : eine eigene Fiche, an der Tür vorbei (Version + 1)
      const z = JSON.parse((await roh("select value from public.app_state where key = $1", [KEY]))[0].value);
      await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify([...z, dok(77, { zustand: "gesendet" })]), KEY]);
      const vorLesung = lesungen();
      const b = await A.dokumentAblage.nachfuehren(auftrag(2), { gebuendelt: true });
      return { a, b, neu: lesungen() - vorLesung };
    });
    expect(r.a.art).toBe("angelegt");
    expect(r.b.art).toBe("angelegt");
    // nach der Kollision : eine Lesung der CAS-Rückfallschreibung (storage/supabase.js, wie heute) + EINE Neulesung von nachfuehren
    expect(r.neu, "eine Neulesung nach der Kollision").toBe(2);
    expect(tuer().some((p) => p.status === 200 && p.key === KEY)).toBe(true);
    const ids = JSON.parse((await roh("select value from public.app_state where key = $1", [KEY]))[0].value).map((d) => d.id);
    expect(ids).toEqual(expect.arrayContaining(["dok-1", "dok-2", "dok-3", "dok-77", "dok-r355-1", "dok-r355-2"]));
    expect(ids.filter((x) => x === "dok-r355-2"), "kein Doppel").toHaveLength(1);
  }, 120000);

  it("③ ohne Durchgang : jede Geburt liest wie bisher", async () => {
    await frisch();
    G.protokoll.length = 0;
    await A.dokumentAblage.nachfuehren(auftrag(5));
    await A.dokumentAblage.nachfuehren(auftrag(6));
    expect(lesungen()).toBeGreaterThanOrEqual(2);
  }, 120000);
});
