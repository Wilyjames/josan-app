// ============================================================
//  K1-UMZUG-U2 · state:dokumente — JEDE FICHE IHRE ZEILE. ROTE BANK (Spezifikation)
//  für den Umzug auf den gemeinsamen KERN von K1-UMZUG-U1 (#43 6541892984) :
//  sie fragt nur nach dem VERHALTEN, nicht nach dem Namen der Tür.
//  PGlite, alle Migrationen, Spiegel an, supabase.js + storage.js echt
//  (Gerät A), Gerät B = ein zweites Konto, das in der Zwischenzeit schreibt.
//  Schalter read_from["schreib_zeile.dokumente"] = "ein" (KERN 066f9191b).
//   (a) zwei Geräte, zwei VERSCHIEDENE Fiches (Geste, ganze Liste, Geburt) →
//       beide bleiben, 0 Kollision ;
//   (b) dieselbe Fiche → Kollision gemeldet, kein stiller Verlust ;
//   (c) zwei Domänen gleichzeitig (dokumente + dossiers) → keine Wechselwirkung ;
//   (d) Schalter AUS → dieselben Aufrufe wie heute ;
//   (e) Parität : Zeilen (ausgangsdokumente.daten) = KV-Kopie.
//  Basis 6da8927e0 : (a) ROT (« Kollision: state:dokumente ») — (b)(c)(d) grün.
//  DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "../w4/_pglite-rest.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const A = "00000000-0000-4000-8000-0000000a2201";
const B = "00000000-0000-4000-8000-0000000b2202";
const KEY = "state:dokumente";
const DOSS = "state:dossiers";
const SCHALTER = "schreib_zeile.dokumente";
const roh = async (text, p) => (await G.db.query(text, p)).rows;
const ruhe = async () => { for (let i = 0; i < 40; i++) await new Promise((r) => setTimeout(r, 25)); };
const admin = async (text, p) => { await ruhe(); await G.db.exec("reset role"); await G.db.query("select set_config('request.jwt.claims', '', false)"); return p ? (await G.db.query(text, p)).rows : G.db.exec(text); };
// Gerät B : ein anderes Konto, das zwischen Lesen und Schreiben von A eine Fiche schreibt (der Weg von heute)
const alsB = async (text, p) => {
  await ruhe();
  await G.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: B, role: "authenticated" })]);
  await G.db.exec("set role authenticated");
  try { return (await G.db.query(text, p)).rows; } finally { await G.db.exec("reset role"); }
};
const dok = (i, extra = {}) => ({ id: "dok-" + i, wurzel: "dok-" + i, version: 1, modellVersion: 1, vorlage: "JOS-QM-CL-BAU-00" + i,
  vorlageVersion: "3", zustand: "Entwurf", felder: { a: { wert: "w" + i } }, verlauf: [], ...extra });
const zeile = async (k = KEY) => { const r = await roh("select value, version from public.app_state where key = $1", [k]); return { liste: JSON.parse(r[0].value), v: Number(r[0].version) }; };
const setze = (liste, d) => { const i = liste.findIndex((x) => x.id === d.id); if (i < 0) return [...liste, d]; const k = liste.slice(); k[i] = d; return k; };
const bSchreibt = async (d) => { const { v } = await zeile(); return (await alsB("select public.dokument_setzen($1, $2, $3) r", [KEY, JSON.stringify(d), v]))[0].r; };
const paritaet = async () => {
  const { liste } = await zeile();
  const zeilen = await roh("select id, daten from public.ausgangsdokumente order by id");
  expect(zeilen.map((z) => z.id), "eine Zeile je Fiche").toEqual(liste.map((d) => d.id).sort());
  for (const d of liste) expect(zeilen.find((z) => z.id === d.id).daten, d.id).toEqual(d);
  // die Zeilen des Kerns (kv_zeilen), soweit durch die Tür gebucht, = die KV-Kopie
  const kz = await roh("select eintrag_id, daten from public.kv_zeilen where schluessel = $1 and daten is not null", [KEY]);
  for (const z of kz) expect(liste.find((d) => d.id === z.eintrag_id), "kv_zeilen " + z.eintrag_id).toEqual(z.daten);
  return kz.length;
};
const nachweis = (e) => (e ? String(e.message || e) : null);

let S; let flag;
const schalter = async (an) => {
  await admin(an
    ? `insert into public.app_config (key, value) values ('read_from', '{"${SCHALTER}":"ein"}'::jsonb) on conflict (key) do update set value = excluded.value`
    : "delete from public.app_config where key = 'read_from'");
  flag._readFromFuerBank(an ? { [SCHALTER]: "ein" } : null);
};
const start = async (an, liste = [dok(1), dok(2), dok(3)]) => {
  await schalter(an);
  await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(liste), KEY]);
  await admin("delete from public.kv_zeilen where schluessel = $1", [KEY]);
  S._resetFuerTests && S._resetFuerTests();
  return S.sGet(KEY, [], { frisch: true });
};

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  for (const [id, m] of [[A, "a@u2.test"], [B, "b@u2.test"]]) {
    await roh("insert into auth.users (id, email) values ($1, $2)", [id, m]);
    await roh("insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', 'master')", [id, m]);
  }
  await roh(`insert into public.app_config (key, value) values ('kv_spiegel', '{"dokumente":"an"}'::jsonb)
             on conflict (key) do update set value = excluded.value`);
  await roh("insert into public.app_state (key, value, version) values ($1, $2, 1)", [KEY, JSON.stringify([dok(1), dok(2), dok(3)])]);
  await roh("insert into public.app_state (key, value, version) values ($1, $2, 1) on conflict (key) do nothing", [DOSS, JSON.stringify([{ id: "d-1", nr: 1, faktId: "f-1", text: "x" }])]);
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
  await import("../../supabase.js");
  S = await import("../../lib/storage.js");
  flag = await import("../../data/backendFlag.js");
  await import("../../lib/dokument/zeilenTuer.js");   // die Anmeldung der Domäne (sonst am Ende von ablage.js)
  S.setDemo(false);
  await ruhe();
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

const ganz = () => G.protokoll.filter((p) => p.tabelle === "app_state" && p.op !== "select");

describe("U2 · dokumente · zwei Geräte, eine Zeile je Fiche", () => {
  it("(a) Geste : B schrieb eine ANDERE Fiche → A schreibt ohne Kollision, beide bleiben", async () => {
    const liste = await start(true);
    const fremd = dok(1, { zustand: "abgelehnt" });
    expect(await bSchreibt(fremd)).toMatchObject({ ok: true });
    const neu = dok(3, { zustand: "unterschrieben" });
    const e = await S.sSet(KEY, setze(liste, neu), { dok: neu }).then(() => null, (x) => x);
    expect(nachweis(e), "0 Kollision").toBeNull();
    expect((await zeile()).liste).toEqual([fremd, dok(2), neu]);
    expect(await paritaet(), "(e) die Fiche von A hat ihre Zeile").toBe(1);
  });

  it("(a) ganze Liste (Kaskade, Sicherung, Duplikation schreiben ohne `dok`) : B schrieb eine andere Fiche → beide bleiben", async () => {
    const liste = await start(true);
    const fremd = dok(1, { zustand: "abgelehnt" });
    await bSchreibt(fremd);
    G.protokoll.length = 0;
    const neu = [liste[0], dok(2, { zustand: "unterschrieben" }), liste[2], dok(5)];
    const e = await S.sSet(KEY, neu).then(() => null, (x) => x);
    expect(nachweis(e), "0 Kollision").toBeNull();
    expect(ganz(), "nicht mehr der ganze KV-Wert").toEqual([]);
    expect((await zeile()).liste).toEqual([fremd, dok(2, { zustand: "unterschrieben" }), dok(3), dok(5)]);
    await paritaet();
  });

  it("(a) Geburt : A legt eine neue Fiche an, während B eine andere ändert → beide bleiben", async () => {
    const liste = await start(true);
    const fremd = dok(2, { zustand: "gesendet" });
    await bSchreibt(fremd);
    const neu = dok(6);
    const e = await S.sSet(KEY, [...liste, neu], { dok: neu }).then(() => null, (x) => x);
    expect(nachweis(e), "0 Kollision").toBeNull();
    expect((await zeile()).liste.map((d) => d.id).sort()).toEqual(["dok-1", "dok-2", "dok-3", "dok-6"]);
    expect((await zeile()).liste.find((d) => d.id === "dok-2")).toEqual(fremd);
    await paritaet();
  });

  it("(b) dieselbe Fiche : Kollision gemeldet, die Schreibung von B bleibt (kein stiller Verlust)", async () => {
    const liste = await start(true);
    const fremd = dok(3, { zustand: "abgelehnt" });
    await bSchreibt(fremd);
    const vorher = await zeile();
    const neu = dok(3, { zustand: "unterschrieben" });
    const e = await S.sSet(KEY, setze(liste, neu), { dok: neu }).then(() => null, (x) => x);
    expect(e && e.kollision, nachweis(e)).toBe(true);
    expect((await zeile()).liste).toEqual(vorher.liste);
  });

  it("(c) zwei Domänen : B schreibt state:dossiers, A state:dokumente → keine Wechselwirkung", async () => {
    const liste = await start(true);
    const d0 = await zeile(DOSS);
    const dneu = [...d0.liste, { id: "d-2", nr: 2, faktId: "f-2", text: "y" }];
    expect(await alsB("update public.app_state set value = $1, version = version + 1 where key = $2 and version = $3 returning key", [JSON.stringify(dneu), DOSS, d0.v])).toHaveLength(1);
    const neu = dok(1, { zustand: "gesendet" });
    const e = await S.sSet(KEY, setze(liste, neu), { dok: neu }).then(() => null, (x) => x);
    expect(nachweis(e)).toBeNull();
    expect((await zeile(DOSS)).liste).toEqual(dneu);
    expect((await zeile()).liste).toEqual([neu, dok(2), dok(3)]);
    await paritaet();
  });

  it("(d) Schalter AUS : der Weg von heute (dokument_setzen, CAS der ganzen Zeile), nichts sonst", async () => {
    const liste = await start(false);
    G.protokoll.length = 0;
    const neu = dok(2, { zustand: "gesendet" });
    await S.sSet(KEY, setze(liste, neu), { dok: neu });
    expect(G.protokoll.filter((p) => p.rpc).map((p) => p.rpc)).toEqual(["dokument_setzen"]);
    expect(ganz()).toEqual([]);
    expect((await zeile()).liste).toEqual([dok(1), neu, dok(3)]);
    // und mit AUS kollidiert (a) wie heute
    const l2 = await start(false);
    await bSchreibt(dok(1, { zustand: "abgelehnt" }));
    const n2 = dok(3, { zustand: "x" });
    const e = await S.sSet(KEY, setze(l2, n2), { dok: n2 }).then(() => null, (x) => x);
    expect(e && e.kollision, nachweis(e)).toBe(true);
  });

  // ---------- Deploy-Review zu 463a148bb ----------
  const netz = async (aus) => {
    const m = await import("../../supabase.js");
    if (aus) { m.supabase.__rpc = m.supabase.rpc; m.supabase.rpc = () => Promise.reject(new TypeError("Failed to fetch")); }
    else if (m.supabase.__rpc) { m.supabase.rpc = m.supabase.__rpc; delete m.supabase.__rpc; }
  };

  it("(f) Befund 4 : Netz weg an der Tür → die Schlange von heute MIT Fiche-Basis ; Nachsenden : beide bleiben, 0 Kollision", async () => {
    const liste = await start(true);
    const neu = dok(3, { zustand: "unterschrieben" });
    await netz(true);
    let e;
    try { e = await S.sSet(KEY, setze(liste, neu), { dok: neu }).then(() => null, (x) => x); } finally { await netz(false); }
    expect(S.ausstehendeSchreibungen().map((k) => k.key || k), "die Geste wartet in der Schlange" + (e ? " · " + nachweis(e) : "")).toContain(KEY);
    const fremd = dok(1, { zustand: "abgelehnt" });
    await bSchreibt(fremd);
    G.protokoll.length = 0;
    await S.ausstandSenden();
    expect(S.ausstehendeSchreibungen().map((k) => k.key || k), "nachgesendet, nicht geparkt").not.toContain(KEY);
    expect((await zeile()).liste).toEqual([fremd, dok(2), neu]);
    expect(ganz(), "kein ganzer KV-Wert beim Nachsenden").toEqual([]);
  });

  it("(g) Befund 5 : eine Wache schreibt die Fiche um → die Basis ist der GESPEICHERTE Text, die nächste Änderung kollidiert nicht", async () => {
    await admin(`create or replace function public.u2_bank_wache() returns trigger language plpgsql as $f$
      begin
        if new.key = 'state:dokumente' then
          new.value := (select coalesce(jsonb_agg(case when e ->> 'id' = 'dok-3' then jsonb_set(e, '{stempel}', '"wache"') else e end order by o), '[]'::jsonb)::text
                          from jsonb_array_elements(new.value::jsonb) with ordinality t(e, o));
        end if;
        return new;
      end $f$;
      create trigger trg_00_u2_bank_wache before update on public.app_state for each row execute function public.u2_bank_wache();`);
    try {
      const liste = await start(true);
      const n1 = dok(3, { zustand: "unterschrieben" });
      const l1 = setze(liste, n1);
      expect(nachweis(await S.sSet(KEY, l1).then(() => null, (x) => x))).toBeNull();
      expect((await zeile()).liste.find((d) => d.id === "dok-3").stempel, "die Wache hat umgeschrieben").toBe("wache");
      expect(l1.find((d) => d.id === "dok-3").stempel, "der geschriebene Wert trägt den gespeicherten Text").toBe("wache");
      // die nächste Geste, ohne Neulesen, auf dem eigenen Wert
      const n2 = { ...l1.find((d) => d.id === "dok-3"), zustand: "gesendet" };
      const e = await S.sSet(KEY, setze(l1, n2)).then(() => null, (x) => x);
      expect(nachweis(e), "keine falsche Kollision").toBeNull();
      expect((await zeile()).liste.find((d) => d.id === "dok-3").zustand).toBe("gesendet");
    } finally {
      await admin("drop trigger if exists trg_00_u2_bank_wache on public.app_state; drop function if exists public.u2_bank_wache()");
    }
  });

  it("(h) Befund 1 : 1,2 MB / 186 Fiches, Kaskade über 40 Fiches → EIN Update, Latenz in der Größenordnung der ganzen Schreibung", async () => {
    const gross = (i, extra = {}) => dok(i, { felder: { a: { wert: "w" + i }, text: { wert: "x".repeat(6300) } }, ...extra });
    const basis = Array.from({ length: 186 }, (_, i) => gross(i + 1));
    expect(JSON.stringify(basis).length).toBeGreaterThan(1.15e6);
    // heute (AUS) : dieselbe Kaskade als ganze Schreibung
    let l = await start(false, basis);
    const kaskade = (liste) => liste.map((d, i) => (i < 40 ? { ...d, zustand: "abgelehnt" } : d));
    let t0 = Date.now();
    await S.sSet(KEY, kaskade(l));
    const msHeute = Date.now() - t0;
    // EIN : B schreibt Fiche 100, A die Kaskade über 40 Fiches durch die Tür
    l = await start(true, basis);
    await bSchreibt(gross(100, { zustand: "gesendet" }));
    const v0 = (await zeile()).v;
    G.protokoll.length = 0;
    t0 = Date.now();
    const e = await S.sSet(KEY, kaskade(l)).then(() => null, (x) => x);
    const msTuer = Date.now() - t0;
    expect(nachweis(e), "0 Kollision").toBeNull();
    const z = await zeile();
    expect(z.v, "EIN Update für 40 Fiches (vorher +40)").toBe(v0 + 1);
    expect(z.liste.filter((d) => d.zustand === "abgelehnt")).toHaveLength(40);
    expect(z.liste.find((d) => d.id === "dok-100").zustand, "die Fiche von B bleibt").toBe("gesendet");
    globalThis.process.stderr.write(`[U2-BANK] (h) 186 Fiches ${(JSON.stringify(basis).length / 1e6).toFixed(2)} MB : heute ${msHeute} ms, Tür ${msTuer} ms\n`);
    expect(msTuer, `Tür ${msTuer} ms gegen heute ${msHeute} ms`).toBeLessThan(Math.max(3 * msHeute, 4000));
    await paritaet();
  }, 120000);
});
