// ============================================================
//  KOLLISION 03.11.2026 — state:dokumente : DIE LETZTEN WEGE AN DER TÜR VORBEI
//  (src/lib/dokument/zeilenTuer.js ohneBasis.live / ohneBasis.warte,
//   src/lib/zeilenListeTuer.js, src/lib/storage.js zeilenTuerInDerSchlange).
//
//  BEFUND (lies-zeile) : je Fiche durch die Tür = 0 Kollision. Die Kollisionen
//  in Prod kamen von den Wegen, die die Tür umgingen :
//   ① eine Geste OHNE Basis (Kopie, Kette : der Wert stammt aus keiner
//     erkannten Lesung) → dokument_setzen mit der Version des Schlüssels →
//     Kollision, sobald ein anderes Gerät IRGENDEINE Fiche schrieb ;
//   ② die Wartende ohne zeileBasis, mit Fiche-Basis (fb) → dokumenteNachspielen
//     (Versions-Rennen, 3 Runden).
//  Diese Bank (echtes supabase.js + storage.js = Gerät A, PGlite mit ALLEN
//  Migrationen, Gerät B = zweites Konto direkt an der Tür) beweist :
//   (1) Kopie ohne Basis, B schreibt eine ANDERE Fiche → 0 Kollision, 0 Verlust,
//       nur dokumente_zeilen_setzen (kein dokument_setzen, kein ganzer Wert) ;
//   (2) Kette (v2 einer Fiche) ohne Basis, dasselbe ; zwei v2 derselben v1 → N1 ;
//   (3) Geburt zweier VERSCHIEDENER Fiches gleichzeitig → 0 Kollision ;
//   (4) DIESELBE Fiche (Änderung / Geburt derselben id) → Konflikt, nichts überschrieben ;
//   (5) Nachsenden aus der Schlange (ohne zeileBasis, mit fb) → durch die Tür,
//       nicht dokumenteNachspielen ; Kette geändert → Kollision, nichts geschrieben.
//  ERFUNDENE DATEN (Musterstadt).
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "../w4/_pglite-rest.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const A = "00000000-0000-4000-8000-0000000d0311";
const B = "00000000-0000-4000-8000-0000000d0312";
const KEY = "state:dokumente";
const SCHALTER = "schreib_zeile.dokumente";
const roh = async (text, p) => (await G.db.query(text, p)).rows;
import { ruhe as stilleRuhe } from "../_stille.js"; const ruhe = stilleRuhe;   // LOT H : le silence réel de l'app, au plus la seconde d'avant (40 × 25 ms)
const admin = async (text, p) => { await ruhe(); await G.db.exec("reset role"); await G.db.query("select set_config('request.jwt.claims', '', false)"); return p ? (await G.db.query(text, p)).rows : G.db.exec(text); };
const alsB = async (text, p) => {
  await ruhe();
  await G.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: B, role: "authenticated" })]);
  await G.db.exec("set role authenticated");
  try { return (await G.db.query(text, p)).rows; } finally { await G.db.exec("reset role"); await G.db.query("select set_config('request.jwt.claims', '', false)"); }
};
const dok = (i, extra = {}) => ({ id: "dok-" + i, wurzel: "dok-" + i, version: 1, modellVersion: 1, vorlage: "JOS-QM-CL-BAU-00" + i,
  vorlageVersion: "3", zustand: "Entwurf", felder: { a: { wert: "Musterstadt " + i } }, verlauf: [], ...extra });
const D0 = () => [dok(1), dok(2), dok(3)];
const zeile = async () => { const r = await roh("select value, version from public.app_state where key = $1", [KEY]); return { liste: JSON.parse(r[0].value), text: r[0].value, v: Number(r[0].version) }; };
const tuerB = async (aend) => (await alsB("select public.dokumente_zeilen_setzen($1, $2::jsonb) r",
  [KEY, JSON.stringify(aend.map((a) => ({ teil: "", ...a, neu: JSON.stringify(a.neu) })))]))[0].r;
const kopie = (x) => JSON.parse(JSON.stringify(x));   // ein Wert OHNE erkannte Lesung (Kopie, Datei, Kopf-Stand)
const nachweis = (e) => (e ? String(e.message || e) : null);
const rpcs = (...namen) => G.protokoll.filter((p) => namen.includes(p.rpc));
const ganz = () => G.protokoll.filter((p) => p.tabelle === "app_state" && p.op !== "select");
const amSchluessel = () => G.protokoll.filter((p) => ["dokument_setzen", "app_state_setzen_mit_entfernen"].includes(p.rpc));

let S, flag, SB;
const schalter = async (an) => {
  await admin(an
    ? `insert into public.app_config (key, value) values ('read_from', '{"${SCHALTER}":"ein"}'::jsonb) on conflict (key) do update set value = excluded.value`
    : "delete from public.app_config where key = 'read_from'");
  flag._readFromFuerBank(an ? { [SCHALTER]: "ein" } : null);
};
const start = async (liste = D0()) => {
  await schalter(true);
  await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(liste), KEY]);
  await admin("delete from public.kv_zeilen where schluessel = $1", [KEY]);
  try { localStorage.removeItem("ausstand:schreiben"); } catch { /* */ }
  S._resetFuerTests && S._resetFuerTests();
  const l = await S.sGet(KEY, [], { frisch: true });
  G.protokoll.length = 0;
  return l;
};
const netz = (aus) => {
  if (aus) { SB.supabase.__rpc = SB.supabase.rpc; SB.supabase.rpc = () => Promise.reject(new TypeError("Failed to fetch")); }
  else if (SB.supabase.__rpc) { SB.supabase.rpc = SB.supabase.__rpc; delete SB.supabase.__rpc; }
};
const wartet = () => S.ausstehendeSchreibungen().map((k) => k.key || k);

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  for (const [id, m] of [[A, "a@dt0311.test"], [B, "b@dt0311.test"]]) {
    await roh("insert into auth.users (id, email) values ($1, $2)", [id, m]);
    await roh("insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', 'master')", [id, m]);
  }
  await roh(`insert into public.app_config (key, value) values ('kv_spiegel', '{"dokumente":"an"}'::jsonb) on conflict (key) do update set value = excluded.value`);
  await roh("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do update set value = excluded.value, version = 1", [KEY, JSON.stringify(D0())]);
  await roh("select public.kv_spiegel_angleichen('dokumente', true)");
  await roh("update public.kv_lese_quellen set quittiert_am = now() where domaene = 'dokumente'");
  G.sub = A;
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
  SB = await import("../../supabase.js");
  S = await import("../../lib/storage.js");
  flag = await import("../../data/backendFlag.js");
  await import("../../lib/dokument/zeilenTuer.js");
  S.setDemo(false);
  await ruhe();
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

describe("KOLLISION 03.11 · state:dokumente · ohne Basis durch die Tür", { timeout: 300000 }, () => {
  it("(0) Accessor : zeileStandEintrag liest eine Fiche des zuletzt Gelesenen (Kopie), null = nicht da", async () => {
    const liste = await start();
    expect(S.zeileStandEintrag(KEY, "dok-2")).toEqual(dok(2));
    expect(S.zeileStandEintrag(KEY, "dok-9")).toBeNull();
    expect(S.zeileStandEintrag("state:gibtsnicht", "x")).toBeUndefined();
    const k = S.zeileStandEintrag(KEY, "dok-2"); k.zustand = "verändert";
    expect(S.zeileStandEintrag(KEY, "dok-2"), "eine Kopie, kein Verweis").toEqual(dok(2));
    expect(liste).toEqual(D0());
  });

  it("(1) KOPIE ohne Basis (Duplikat) während B eine ANDERE Fiche schreibt → 0 Kollision, 0 Verlust, nur die Tür", async () => {
    const liste = await start();
    const fremd = dok(1, { zustand: "abgelehnt" });
    expect(await tuerB([{ id: "dok-1", alt: dok(1), neu: fremd }])).toMatchObject({ ok: true });
    const duplikat = { ...kopie(dok(2)), id: "dok-2k", wurzel: "dok-2k", felder: { a: { wert: "Kopie Musterstadt" } } };
    const e = await S.sSet(KEY, [...kopie(liste), duplikat], { dok: duplikat }).then(() => null, (x) => x);
    expect(nachweis(e), "0 Kollision").toBeNull();
    expect(rpcs("dokumente_zeilen_setzen").map((p) => p.status), "durch die Tür").toEqual([200]);
    expect(amSchluessel(), "kein dokument_setzen mit der Version des Schlüssels").toEqual([]);
    expect(ganz(), "kein ganzer Wert").toEqual([]);
    expect((await zeile()).liste).toEqual([fremd, dok(2), dok(3), duplikat]);
    // die nächste Geste (wieder ohne Basis) auf einer weiteren Fiche : auch durch die Tür
    G.protokoll.length = 0;
    const n3 = dok(3, { zustand: "gesendet" });
    const e2 = await S.sSet(KEY, kopie([...liste, duplikat]).map((d) => (d.id === "dok-3" ? n3 : d)), { dok: n3 }).then(() => null, (x) => x);
    expect(nachweis(e2)).toBeNull();
    expect(amSchluessel()).toEqual([]);
    expect((await zeile()).liste).toEqual([fremd, dok(2), n3, duplikat]);
  });

  it("(2) KETTE ohne Basis (v2 einer Fiche) während B eine andere schreibt → 0 Kollision ; eine zweite v2 derselben v1 → N1, nichts geschrieben", async () => {
    const liste = await start();
    const fremd = dok(1, { zustand: "gesendet" });
    expect(await tuerB([{ id: "dok-1", alt: dok(1), neu: fremd }])).toMatchObject({ ok: true });
    const v2 = dok(31, { wurzel: "dok-3", vorgaenger: "dok-3", version: 2, vorlage: dok(3).vorlage });
    const e = await S.sSet(KEY, [...kopie(liste), v2], { dok: v2 }).then(() => null, (x) => x);
    expect(nachweis(e), "0 Kollision").toBeNull();
    expect(amSchluessel()).toEqual([]);
    expect((await zeile()).liste).toEqual([fremd, dok(2), dok(3), v2]);
    // B legt, von SEINER alten Lesung, ebenfalls eine v2 von dok-3 an : N1
    expect(await tuerB([{ id: "dok-32", alt: null, neu: dok(32, { wurzel: "dok-3", vorgaenger: "dok-3", version: 2, vorlage: dok(3).vorlage }) }]))
      .toMatchObject({ ok: false, grund: "konflikt", regel: "nachfolger" });
    // A versucht dasselbe ohne Basis (eine zweite v2 von dok-2, nachdem B eine v2 von dok-2 anlegte)
    const v2B = dok(21, { wurzel: "dok-2", vorgaenger: "dok-2", version: 2, vorlage: dok(2).vorlage });
    expect(await tuerB([{ id: "dok-21", alt: null, neu: v2B }])).toMatchObject({ ok: true });
    const vorher = await zeile();
    G.protokoll.length = 0;
    const v2A = dok(22, { wurzel: "dok-2", vorgaenger: "dok-2", version: 2, vorlage: dok(2).vorlage });
    const e2 = await S.sSet(KEY, [...kopie(liste), v2, v2A], { dok: v2A }).then(() => null, (x) => x);
    expect(e2 && e2.kollision, nachweis(e2)).toBe(true);
    expect(e2.zeilenKonflikt).toMatchObject({ id: "dok-22", regel: "nachfolger" });
    expect(amSchluessel(), "kein Rückfall auf den Schlüssel").toEqual([]);
    expect(await zeile(), "nichts geschrieben").toEqual(vorher);
  });

  it("(3) GEBURT zweier VERSCHIEDENER Fiches gleichzeitig (A ohne Basis, B an der Tür) → 0 Kollision, beide da", async () => {
    const liste = await start();
    const vonA = dok(7, { vorlage: "JOS-QM-CL-MUSTER-A" }), vonB = dok(8, { vorlage: "JOS-QM-CL-MUSTER-B" });
    const [eA, rB] = await Promise.all([
      S.sSet(KEY, [...kopie(liste), vonA], { dok: vonA }).then(() => null, (x) => x),
      tuerB([{ id: "dok-8", alt: null, neu: vonB }]),
    ]);
    expect(nachweis(eA), "0 Kollision").toBeNull();
    expect(rB).toMatchObject({ ok: true });
    expect(amSchluessel()).toEqual([]);
    const l = (await zeile()).liste;
    expect(l.slice(0, 3)).toEqual(D0());
    expect(l.slice(3).map((d) => d.id).sort()).toEqual(["dok-7", "dok-8"]);
    expect(l.find((d) => d.id === "dok-7")).toEqual(vonA);
    expect(l.find((d) => d.id === "dok-8")).toEqual(vonB);
  });

  it("(4) DIESELBE Fiche : Änderung und Geburt derselben id → Konflikt erkannt, nichts überschrieben", async () => {
    const liste = await start();
    const vonB = dok(2, { zustand: "gesendet" });
    expect(await tuerB([{ id: "dok-2", alt: dok(2), neu: vonB }])).toMatchObject({ ok: true });
    let vorher = await zeile();
    G.protokoll.length = 0;
    const vonA = dok(2, { zustand: "abgelehnt" });
    const e = await S.sSet(KEY, kopie(liste).map((d) => (d.id === "dok-2" ? vonA : d)), { dok: vonA }).then(() => null, (x) => x);
    expect(e && e.kollision, nachweis(e)).toBe(true);
    expect(e.zeilenKonflikt).toMatchObject({ id: "dok-2" });
    expect(amSchluessel(), "kein Rückfall auf den Schlüssel").toEqual([]);
    expect(ganz()).toEqual([]);
    expect(await zeile(), "nichts überschrieben").toEqual(vorher);
    // Geburt derselben id : B zuerst
    const l2 = await start();
    expect(await tuerB([{ id: "dok-9", alt: null, neu: dok(9, { zustand: "von B" }) }])).toMatchObject({ ok: true });
    vorher = await zeile();
    const n9 = dok(9, { zustand: "von A" });
    const e2 = await S.sSet(KEY, [...kopie(l2), n9], { dok: n9 }).then(() => null, (x) => x);
    expect(e2 && e2.kollision, nachweis(e2)).toBe(true);
    expect(e2.zeilenKonflikt).toMatchObject({ id: "dok-9" });
    expect(amSchluessel()).toEqual([]);
    expect(await zeile()).toEqual(vorher);
  });

  it("(5) NACHSENDEN : Geste ohne Basis offline → Schlange mit Fiche-Basis ; B schreibt eine andere Fiche ; Nachsenden durch die Tür, nicht dokumenteNachspielen", async () => {
    const liste = await start();
    const n3 = dok(3, { zustand: "unterschrieben" });
    netz(true);
    let e;
    try { e = await S.sSet(KEY, kopie(liste).map((d) => (d.id === "dok-3" ? n3 : d)), { dok: n3 }).then(() => null, (x) => x); } finally { netz(false); }
    expect(wartet(), "die Geste wartet" + (e ? " · " + nachweis(e) : "")).toContain(KEY);
    const w = JSON.parse(localStorage.getItem("ausstand:schreiben") || "{}")[KEY];
    expect(w && w.zeileBasis, "ohne zeileBasis").toBeUndefined();
    expect(w && w.fb && w.fb.e, "mit Fiche-Basis").toEqual(["dok-3"]);
    expect(w.fb.b && w.fb.b["dok-3"]).toBe(JSON.stringify(dok(3)));
    const fremd = dok(1, { zustand: "abgelehnt" });
    expect(await tuerB([{ id: "dok-1", alt: dok(1), neu: fremd }])).toMatchObject({ ok: true });
    G.protokoll.length = 0;
    await S.ausstandSenden();
    expect(wartet(), "nachgesendet, nicht geparkt").not.toContain(KEY);
    expect(rpcs("dokumente_zeilen_setzen").map((p) => p.status), "durch die Tür").toEqual([200]);
    expect(amSchluessel(), "nicht dokumenteNachspielen (dokument_setzen mit Version)").toEqual([]);
    expect(ganz()).toEqual([]);
    expect((await zeile()).liste).toEqual([fremd, dok(2), n3]);
  });

  it("(5d) Gegenprobe zu (5c) : dieselbe Kette, B ändert eine Fiche einer ANDEREN Kette → Nachsenden durch die Tür, beide bleiben", async () => {
    const v2 = dok(11, { wurzel: "dok-1", vorgaenger: "dok-1", version: 2, vorlage: dok(1).vorlage });
    const liste = await start([dok(1), v2, dok(2)]);
    const n11 = { ...v2, zustand: "gesendet" };
    netz(true);
    try { await S.sSet(KEY, kopie(liste).map((d) => (d.id === "dok-11" ? n11 : d)), { dok: n11 }).catch(() => null); } finally { netz(false); }
    expect(wartet()).toContain(KEY);
    const fremd = dok(2, { zustand: "archiviert" });
    expect(await tuerB([{ id: "dok-2", alt: dok(2), neu: fremd }])).toMatchObject({ ok: true });
    G.protokoll.length = 0;
    await S.ausstandSenden();
    expect(wartet()).not.toContain(KEY);
    expect(rpcs("dokumente_zeilen_setzen").map((p) => p.status)).toEqual([200]);
    expect(amSchluessel()).toEqual([]);
    expect((await zeile()).liste).toEqual([dok(1), n11, fremd]);
  });

  it("(5b) NACHSENDEN : dieselbe Fiche inzwischen geändert → Kollision, nichts geschrieben, die Wartende bleibt benannt", async () => {
    const liste = await start();
    const n2 = dok(2, { zustand: "unterschrieben" });
    netz(true);
    try { await S.sSet(KEY, kopie(liste).map((d) => (d.id === "dok-2" ? n2 : d)), { dok: n2 }).catch(() => null); } finally { netz(false); }
    expect(wartet()).toContain(KEY);
    expect(await tuerB([{ id: "dok-2", alt: dok(2), neu: dok(2, { zustand: "abgelehnt" }) }])).toMatchObject({ ok: true });
    const vorher = await zeile();
    G.protokoll.length = 0;
    await S.ausstandSenden();
    expect(amSchluessel(), "kein Versions-Rennen").toEqual([]);
    expect(await zeile(), "nichts überschrieben").toEqual(vorher);
    const w = S.ausstehendeSchreibungen().find((k) => (k.key || k) === KEY);
    expect(w && w.grund, "zurückgehalten als Kollision").toBe("kollision");
  });

  it("(5c) NACHSENDEN : eine ANDERE Fiche derselben Kette geändert (Regel « Kette ») → Kollision, die Tür wird nicht gefragt", async () => {
    const v2 = dok(11, { wurzel: "dok-1", vorgaenger: "dok-1", version: 2, vorlage: dok(1).vorlage });
    const liste = await start([dok(1), v2, dok(2)]);
    const n11 = { ...v2, zustand: "unterschrieben" };
    netz(true);
    try { await S.sSet(KEY, kopie(liste).map((d) => (d.id === "dok-11" ? n11 : d)), { dok: n11 }).catch(() => null); } finally { netz(false); }
    const w0 = JSON.parse(localStorage.getItem("ausstand:schreiben") || "{}")[KEY];
    expect(Object.keys((w0 && w0.fb && w0.fb.b) || {}), "die Kette in der Fiche-Basis (dok-2 : die zurückgehaltene Wartende aus (5b), am Server unverändert)").toEqual(expect.arrayContaining(["dok-1", "dok-11"]));
    expect(await tuerB([{ id: "dok-1", alt: dok(1), neu: dok(1, { zustand: "archiviert" }) }])).toMatchObject({ ok: true });
    const vorher = await zeile();
    G.protokoll.length = 0;
    await S.ausstandSenden();
    expect(rpcs("dokumente_zeilen_setzen"), "die Tür wird nicht gefragt").toEqual([]);
    expect(amSchluessel()).toEqual([]);
    expect(await zeile()).toEqual(vorher);
    const w = S.ausstehendeSchreibungen().find((k) => (k.key || k) === KEY);
    expect(w && w.grund).toBe("kollision");
  });

  it("(6) Schalter AUS : derselbe Weg wie heute (die Tür wird nicht gefragt)", async () => {
    const liste = await start();
    await schalter(false);
    G.protokoll.length = 0;
    const d = { ...kopie(dok(2)), id: "dok-2z", wurzel: "dok-2z" };
    const e = await S.sSet(KEY, [...kopie(liste), d], { dok: d }).then(() => null, (x) => x);
    expect(nachweis(e)).toBeNull();
    expect(rpcs("dokumente_zeilen_setzen")).toEqual([]);
    expect((await zeile()).liste).toEqual([...D0(), d]);
  });
});
