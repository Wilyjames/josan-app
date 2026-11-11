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
import { ruhe as stilleRuhe } from "../_stille.js"; const ruhe = stilleRuhe;   // LOT H : le silence réel de l'app, au plus la seconde d'avant (40 × 25 ms)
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
    expect(await paritaet(), "(e) die Fiche von A hat ihre Zeile — und, seit dem Hotfix 02.11. (trg_97_u2_dokumente_zeilen_folgen), auch die von B, an der Tür vorbei geschrieben").toBe(2);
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
      expect(l1.find((d) => d.id === "dok-3").stempel, "der übergebene Wert (Query-Cache) bleibt unverändert").toBeUndefined();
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

  it("(f2) Rest Befund 4 : online durch die Tür, dann Netz weg → die nächste Geste wartet als Netz (nicht « kollision »), Nachsenden ohne Verlust", async () => {
    const liste = await start(true);
    const n1 = dok(1, { zustand: "gesendet" });
    const l1 = setze(liste, n1);
    expect(nachweis(await S.sSet(KEY, l1).then(() => null, (x) => x)), "online durch die Tür").toBeNull();
    const n2 = dok(2, { zustand: "unterschrieben" });
    await netz(true);
    let e;
    try { e = await S.sSet(KEY, setze(l1, n2)).then(() => null, (x) => x); } finally { await netz(false); }
    expect(nachweis(e), "keine Kollision offline").toBeNull();
    const w = S.ausstehendeSchreibungen().find((k) => (k.key || k) === KEY);
    expect(w, "die Geste wartet").toBeTruthy();
    expect(w.grund || "netz", "als Netz, nicht als Kollision").not.toBe("kollision");
    await bSchreibt(dok(3, { zustand: "abgelehnt" }));
    await S.ausstandSenden();
    expect(S.ausstehendeSchreibungen().map((k) => k.key || k)).not.toContain(KEY);
    expect((await zeile()).liste).toEqual([n1, n2, dok(3, { zustand: "abgelehnt" })]);
  });

  // ---------- Write-Skew : Regeln über mehrere Fiches, zwei Geräte → genau eine gewinnt ----------
  const tuerB = async (aend) => (await alsB("select public.dokumente_zeilen_setzen($1, $2::jsonb) r", [KEY, JSON.stringify(aend)]))[0].r;

  it("(i) N1 : zwei Geräte legen v2 derselben v1 an (versionAnlegen) → genau EINE v2", async () => {
    const liste = await start(true);
    const v2B = dok(11, { wurzel: "dok-1", vorgaenger: "dok-1", version: 2, vorlage: dok(1).vorlage });
    expect(await tuerB([{ teil: "", id: v2B.id, alt: null, neu: JSON.stringify(v2B) }])).toMatchObject({ ok: true });
    const v2A = dok(12, { wurzel: "dok-1", vorgaenger: "dok-1", version: 2, vorlage: dok(1).vorlage });
    const e = await S.sSet(KEY, [...liste, v2A]).then(() => null, (x) => x);
    expect(e && e.kollision, nachweis(e)).toBe(true);
    const nachfolger = (await zeile()).liste.filter((d) => d.vorgaenger === "dok-1");
    expect(nachfolger.map((d) => d.id), "genau eine v2").toEqual(["dok-11"]);
    // eine v2 einer ANDEREN Kette geht durch
    const andere = dok(13, { wurzel: "dok-2", vorgaenger: "dok-2", version: 2, vorlage: dok(2).vorlage });
    expect((await tuerB([{ teil: "", id: andere.id, alt: null, neu: JSON.stringify(andere) }])).ok).toBe(true);
  });

  it("(j) Kasten : zwei Geräte legen die Wurzel desselben Kastens an → genau eine ; gelesen, darf die zweite entstehen", async () => {
    const liste = await start(true);
    const kasten = { vorlage: "JOS-QM-KASTEN", akte: "AKTE-2026-0001", baustelle: "BS-1" };
    const rB = dok(21, kasten);
    expect(await tuerB([{ teil: "", id: rB.id, alt: null, neu: JSON.stringify(rB), kasten_basis: [] }])).toMatchObject({ ok: true });
    const rA = dok(22, kasten);
    const e = await S.sSet(KEY, [...liste, rA]).then(() => null, (x) => x);
    expect(e && e.kollision, nachweis(e)).toBe(true);
    expect((await zeile()).liste.filter((d) => d.vorlage === kasten.vorlage).map((d) => d.id)).toEqual(["dok-21"]);
    // A liest neu (sieht die Wurzel von B) : eine bewusste zweite Wurzel desselben Kastens ist kein Write-Skew
    const l2 = await S.sGet(KEY, [], { frisch: true });
    expect(nachweis(await S.sSet(KEY, [...l2, dok(23, kasten)]).then(() => null, (x) => x))).toBeNull();
  });

  it("(k) Vorversion/Archiv : die ausgelagerte Fiche fehlt → ihre Änderung ist ein Konflikt ; eine andere geht durch", async () => {
    const liste = await start(true);
    const { liste: jetzt } = await zeile();
    await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(jetzt.filter((d) => d.id !== "dok-2")), KEY]);
    const e = await S.sSet(KEY, setze(liste, dok(2, { zustand: "gesendet" }))).then(() => null, (x) => x);
    expect(e && e.kollision, nachweis(e)).toBe(true);
    expect((await zeile()).liste.map((d) => d.id), "nichts kehrt zurück").toEqual(["dok-1", "dok-3"]);
  });

  const C = "00000000-0000-4000-8000-0000000c2203";
  const alsC = async (text, p) => {
    await ruhe();
    await G.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: C, role: "authenticated" })]);
    await G.db.exec("set role authenticated");
    try { return { rows: (await G.db.query(text, p)).rows, fehler: null }; } catch (e) { return { rows: null, fehler: String(e.message || e) }; } finally { await G.db.exec("reset role"); }
  };
  const kontoC = async () => {
    await admin("insert into auth.users (id, email) values ($1, 'c@u2.test') on conflict do nothing", [C]);
    await admin("insert into public.profiles (id, email, role) values ($1, 'c@u2.test', 'mitarbeiter') on conflict (id) do nothing", [C]);
  };
  const unterschrieben = dok(3, { zustand: "unterschrieben", unterschriften: [{ rolle: "bauleiter", von: "X", am: "2026-10-30T10:00:00.000Z" }] });

  it("(l) A-N2 : MA-Kaskade über eine UNTERSCHRIEBENE Fiche — AUS wie heute ; EIN : Konflikt « unterschrieben » unter der Sperre, nichts geschrieben", async () => {
    await kontoC();
    const basis = [dok(1), dok(2), unterschrieben];
    const kaskade = [dok(1, { zustand: "abgelehnt" }), dok(2), { ...unterschrieben, zustand: "Entwurf", unterschriften: [] }];
    // heute (AUS) : die ganze Liste mit dem CAS des Schlüssels — unverändert
    await start(false, basis);
    const { v } = await zeile();
    const heute = await alsC("update public.app_state set value = $1, version = version + 1, updated_at = now() where key = $2 and version = $3 returning version", [JSON.stringify(kaskade), KEY, v]);
    // AUS : die Tür antwortet « aus » und schreibt nichts
    const vAus = (await zeile()).v;
    const aus = await alsC("select public.dokumente_zeilen_setzen($1, $2::jsonb) r", [KEY, JSON.stringify([{ teil: "", id: "dok-2", alt: dok(2), neu: JSON.stringify(dok(2, { zustand: "gesendet" })) }])]);
    expect(aus.rows && aus.rows[0].r, aus.fehler).toMatchObject({ ok: false, grund: "aus" });
    expect((await zeile()).v).toBe(vAus);
    // EIN : dieselbe Kaskade durch die Tür → Konflikt, nichts geschrieben
    await start(true, basis);
    const v0 = (await zeile()).v;
    const tuer = await alsC("select public.dokumente_zeilen_setzen($1, $2::jsonb) r", [KEY, JSON.stringify([
      { teil: "", id: "dok-1", alt: dok(1), neu: JSON.stringify(kaskade[0]) },
      { teil: "", id: "dok-3", alt: unterschrieben, neu: JSON.stringify(kaskade[2]) }])]);
    globalThis.process.stderr.write(`[U2-BANK] (l) heute: ${heute.fehler || "ok (MA-Wache schreibt um)"} · Tür EIN: ${tuer.fehler || JSON.stringify(tuer.rows[0].r).slice(0, 160)}\n`);
    expect(tuer.fehler).toBeNull();
    expect(tuer.rows[0].r).toMatchObject({ ok: false, grund: "konflikt", id: "dok-3", regel: "unterschrieben" });
    const z = await zeile();
    expect(z.v, "nichts geschrieben").toBe(v0);
    expect(z.liste).toEqual(basis);
    // dieselbe Kaskade OHNE die unterschriebene Fiche geht durch
    const ohne = await alsC("select public.dokumente_zeilen_setzen($1, $2::jsonb) r", [KEY, JSON.stringify([
      { teil: "", id: "dok-1", alt: dok(1), neu: JSON.stringify(kaskade[0]) }])]);
    expect(ohne.rows && ohne.rows[0].r, ohne.fehler).toMatchObject({ ok: true });
  });

  it("(l′) A-N2 : nur das MA-Konto ; das reine HINZUFÜGEN einer Kundenunterschrift (gesendet → unterschrieben) bleibt erlaubt", async () => {
    await kontoC();
    const gesendet = dok(2, { zustand: "gesendet", unterschriften: [] });
    await start(true, [dok(1), gesendet, unterschrieben]);
    // MA : eine bestehende Unterschrift ändern → Konflikt
    const geaendert = { ...unterschrieben, unterschriften: [{ ...unterschrieben.unterschriften[0], von: "Y" }] };
    const r1 = await alsC("select public.dokumente_zeilen_setzen($1, $2::jsonb) r", [KEY, JSON.stringify([{ teil: "", id: "dok-3", alt: unterschrieben, neu: JSON.stringify(geaendert) }])]);
    expect(r1.rows && r1.rows[0].r, r1.fehler).toMatchObject({ ok: false, grund: "konflikt", regel: "unterschrieben" });
    // MA : gesendet → zurück erhalten ohne Unterschrift → Konflikt
    const r2 = await alsC("select public.dokumente_zeilen_setzen($1, $2::jsonb) r", [KEY, JSON.stringify([{ teil: "", id: "dok-2", alt: gesendet, neu: JSON.stringify({ ...gesendet, zustand: "zurück erhalten" }) }])]);
    expect(r2.rows && r2.rows[0].r, r2.fehler).toMatchObject({ ok: false, grund: "konflikt", regel: "unterschrieben" });
    // MA : eine Kundenunterschrift HINZU (gesendet → unterschrieben) → kein Riegel (die MA-Wache urteilt wie heute)
    const kunde = { ...gesendet, zustand: "unterschrieben", unterschriften: [{ rolle: "kunde", von: "Sakra C", maId: null, modus: "kundenmodus", am: "2026-10-31T09:00:00.000Z" }] };
    const r3 = await alsC("select public.dokumente_zeilen_setzen($1, $2::jsonb) r", [KEY, JSON.stringify([{ teil: "", id: "dok-2", alt: gesendet, neu: JSON.stringify(kunde) }])]);
    expect(r3.fehler).toBeNull();
    expect(r3.rows[0].r.regel, JSON.stringify(r3.rows[0].r)).toBeUndefined();
    expect(r3.rows[0].r.ok).toBe(true);
    // kein MA (Konto B, disposition) : dieselbe Änderung einer Unterschrift → kein Riegel
    const { liste } = await zeile();
    const alt3 = liste.find((d) => d.id === "dok-3");
    expect(await tuerB([{ teil: "", id: "dok-3", alt: alt3, neu: JSON.stringify({ ...alt3, unterschriften: [{ ...alt3.unterschriften[0], von: "Y" }] }) }])).toMatchObject({ ok: true });
  });

  // ---------- Deploy-Review cd46da526 B1 : N1 auf der ENDLISTE ----------
  it("(i′) B1 : X (bestehender Nachfolger, korrekt alt) und Y (neu, derselbe vorgaenger) im SELBEN Stapel → Konflikt, genau ein Nachfolger", async () => {
    const x = dok(11, { wurzel: "dok-1", vorgaenger: "dok-1", version: 2, vorlage: dok(1).vorlage });
    await start(true, [dok(1), dok(2), x]);
    const v0 = (await zeile()).v;
    const y = dok(12, { wurzel: "dok-1", vorgaenger: "dok-1", version: 2, vorlage: dok(1).vorlage });
    const r = await tuerB([{ teil: "", id: x.id, alt: x, neu: JSON.stringify({ ...x, zustand: "gesendet" }) },
      { teil: "", id: y.id, alt: null, neu: JSON.stringify(y) }]);
    expect(r, JSON.stringify(r)).toMatchObject({ ok: false, grund: "konflikt", id: y.id, regel: "nachfolger" });
    const z = await zeile();
    expect(z.v, "nichts geschrieben").toBe(v0);
    expect(z.liste.filter((d) => d.vorgaenger === "dok-1").map((d) => d.id)).toEqual(["dok-11"]);
    // dasselbe vom Gerät A (ganze Liste, Kaskade) : Kollision
    // KERN v2f (Erzeugungsbasis ⑤) : die Geste baut wie die App aus dem gelesenen Stand (flache Kopie), nicht aus Literalen —
    // ein Wert ohne erkennbare Herkunft ginge den heutigen Weg (Schlüssel-CAS), nie als Zeilen-Diff
    const gelesen = await S.sGet(KEY, []);
    const e = await S.sSet(KEY, [...gelesen.map((d) => (d.id === x.id ? { ...d, zustand: "gesendet" } : d)), y]).then(() => null, (k) => k);
    expect(e && e.kollision, nachweis(e)).toBe(true);
    expect((await zeile()).liste.filter((d) => d.vorgaenger === "dok-1").map((d) => d.id)).toEqual(["dok-11"]);
    // X allein (vorgaenger unverändert) geht durch
    expect(await tuerB([{ teil: "", id: x.id, alt: x, neu: JSON.stringify({ ...x, zustand: "gesendet" }) }])).toMatchObject({ ok: true });
  });

  it("(i″) B1 : vorgaenger per Update UMHÄNGEN auf eine Fiche, die schon einen Nachfolger hat → Konflikt ; auf eine freie geht durch", async () => {
    const n1 = dok(11, { wurzel: "dok-1", vorgaenger: "dok-1", version: 2, vorlage: dok(1).vorlage });
    const n2 = dok(12, { wurzel: "dok-2", vorgaenger: "dok-2", version: 2, vorlage: dok(2).vorlage });
    await start(true, [dok(1), dok(2), dok(3), n1, n2]);
    const v0 = (await zeile()).v;
    const r = await tuerB([{ teil: "", id: n2.id, alt: n2, neu: JSON.stringify({ ...n2, vorgaenger: "dok-1" }) }]);
    expect(r, JSON.stringify(r)).toMatchObject({ ok: false, grund: "konflikt", id: n2.id, regel: "nachfolger" });
    expect((await zeile()).v, "nichts geschrieben").toBe(v0);
    expect(await tuerB([{ teil: "", id: n2.id, alt: n2, neu: JSON.stringify({ ...n2, vorgaenger: "dok-3" }) }])).toMatchObject({ ok: true });
  });

  // ---------- Deploy-Review cd46da526 B2 : keine Doppelschreibung nach einer Umschreibung ----------
  it("(g′) B2 : nach der Umschreibung durch eine Wache schickt die NÄCHSTE Geste (alter Query-Cache) die umgeschriebene Fiche nicht noch einmal", async () => {
    await admin(`create table if not exists public.u2_bank_zaehler (n int not null);
      delete from public.u2_bank_zaehler; insert into public.u2_bank_zaehler values (0);
      create or replace function public.u2_bank_wache() returns trigger language plpgsql security definer as $f$
      begin
        if new.key = 'state:dokumente' then
          if exists (select 1 from jsonb_array_elements(new.value::jsonb) e where e ->> 'id' = 'dok-3' and not (e ? 'stempel')) then
            update public.u2_bank_zaehler set n = n + 1;   -- die Wache musste umschreiben : dok-3 kam OHNE Stempel
          end if;
          new.value := (select coalesce(jsonb_agg(case when e ->> 'id' = 'dok-3' then jsonb_set(e, '{stempel}', '"wache"') else e end order by o), '[]'::jsonb)::text
                          from jsonb_array_elements(new.value::jsonb) with ordinality t(e, o));
        end if;
        return new;
      end $f$;
      create trigger trg_00_u2_bank_wache before update on public.app_state for each row execute function public.u2_bank_wache();`);
    const umschreibungen = async () => Number((await roh("select n from public.u2_bank_zaehler"))[0].n);
    try {
      const liste = await start(true);
      await admin("update public.u2_bank_zaehler set n = 0");
      const l1 = setze(liste, dok(3, { zustand: "unterschrieben" }));
      expect(nachweis(await S.sSet(KEY, l1).then(() => null, (x) => x))).toBeNull();
      expect(await umschreibungen(), "die erste Geste : eine Umschreibung").toBe(1);
      const v1 = (await zeile()).v;
      // die nächste Geste auf dem Query-Cache (dok-3 ohne Stempel) ändert NUR dok-1
      const l2 = setze(l1, dok(1, { zustand: "gesendet" }));
      expect(nachweis(await S.sSet(KEY, l2).then(() => null, (x) => x)), "keine Kollision").toBeNull();
      expect(await umschreibungen(), "dok-3 ging NICHT noch einmal an den Server").toBe(1);
      const z = await zeile();
      expect(z.v, "eine Schreibung").toBe(v1 + 1);
      expect(z.liste.find((d) => d.id === "dok-1").zustand).toBe("gesendet");
      expect(z.liste.find((d) => d.id === "dok-3")).toMatchObject({ zustand: "unterschrieben", stempel: "wache" });
      // eine Geste, die NUR den alten Cache trägt : keine Schreibung
      expect(nachweis(await S.sSet(KEY, l2).then(() => null, (x) => x))).toBeNull();
      expect((await zeile()).v, "kein Schreibversuch").toBe(v1 + 1);
      // ändert der Nutzer dok-3 wirklich, geht es (alt = gespeichert, kein falscher Konflikt)
      const l3 = setze(l2, dok(3, { zustand: "archiviert" }));
      expect(nachweis(await S.sSet(KEY, l3).then(() => null, (x) => x))).toBeNull();
      expect((await zeile()).liste.find((d) => d.id === "dok-3")).toMatchObject({ zustand: "archiviert", stempel: "wache" });
    } finally {
      await admin("drop trigger if exists trg_00_u2_bank_wache on public.app_state; drop function if exists public.u2_bank_wache(); drop table if exists public.u2_bank_zaehler");
    }
  });
});

// ============================================================
//  HOTFIX 02.11.2026 (Inhaber : « corrige tous les écarts ») — die Zeilen folgen
//  JEDER Schreibung von state:dokumente, auch an der Tür vorbei
//  (Migration 20261102180000). Prod 02.11. : 27 Fassungen ohne Zeile (Geburt
//  über dokument_setzen nach einer Archivierung), 25 Zeilen archivierter
//  Vorgänger ohne Fiche.
// ============================================================
describe("Hotfix 02.11. · dokumente · Zeilen folgen jeder Schreibung", () => {
  const genau = async () => {
    const { liste } = await zeile();
    const erste = new Map();
    for (const d of liste) if (d && d.id && !erste.has(d.id)) erste.set(d.id, d);
    const kz = await roh("select eintrag_id, daten from public.kv_zeilen where schluessel = $1 and daten is not null order by eintrag_id", [KEY]);
    expect(kz.map((z) => z.eintrag_id), "eine Zeile je Fiche, keine Zeile ohne Fiche").toEqual([...erste.keys()].sort());
    for (const z of kz) expect(z.daten, z.eintrag_id).toEqual(erste.get(z.eintrag_id));
    const p = (await admin("select public.kv_zeilen_paritaet('dokumente') r", []))[0].r;
    expect(p, "kv_zeilen_paritaet").toMatchObject({ abweichend: 0, fehlen_in_zeilen: 0 });
  };

  it("Geburt an der Tür vorbei (dokument_setzen) → die Fiche hat ihre Zeile", async () => {
    await start(true);   // start() leert kv_zeilen : der Stand vorher = der Abgleich (wie ③ der Migration)
    await admin("select public.dokumente_zeilen_abgleichen(value, key) from public.app_state where key = $1", [KEY]);
    const vorher = await roh("select eintrag_id, version from public.kv_zeilen where schluessel = $1 order by eintrag_id", [KEY]);
    const v2 = dok(21, { wurzel: "dok-1", vorgaenger: "dok-1", version: 2, vorlage: dok(1).vorlage });
    expect(await bSchreibt(v2)).toMatchObject({ ok: true });
    await genau();
    const nachher = await roh("select eintrag_id, version from public.kv_zeilen where schluessel = $1 and eintrag_id <> 'dok-21' order by eintrag_id", [KEY]);
    expect(nachher, "der schnelle Weg berührt NUR die geschriebene Fiche").toEqual(vorher);
  });

  it("Entfernen (dokumente_entfernen, wie die Archivierung : die Liste schrumpft) → die Zeile wird SQL-NULL", async () => {
    await start(true);
    await bSchreibt(dok(2, { zustand: "gesendet" }));
    const { v } = await zeile();
    const r = (await alsB("select public.dokumente_entfernen($1, $2::text[], $3, $4) r", [KEY, ["dok-2"], v, "bank"]))[0].r;
    expect(r, JSON.stringify(r)).toMatchObject({ ok: true });
    expect((await zeile()).liste.map((d) => d.id)).not.toContain("dok-2");
    expect((await roh("select daten from public.kv_zeilen where schluessel = $1 and eintrag_id = 'dok-2'", [KEY]))[0].daten, "entfernt = NULL").toBeNull();
    await genau();
  });

  it("Schreibung der ganzen Liste durch die Wache umgeschrieben / mehrere Fiches → Abgleich, Parität 0", async () => {
    await start(true);
    await admin("update public.app_state set value = $1, version = version + 1 where key = $2",
      [JSON.stringify([dok(1, { zustand: "x" }), dok(2), dok(3), dok(4)]), KEY]);
    await genau();
  });

  it("Rückfüllung : die Zeilen fehlen ganz → dokumente_zeilen_abgleichen bringt Parität 0, ein zweiter Lauf bucht nichts", async () => {
    await start(true);
    await admin("delete from public.kv_zeilen where schluessel = $1", [KEY]);
    await admin("insert into public.kv_zeilen (schluessel, teil, eintrag_id, domaene, daten) values ($1, '', 'dok-alt', 'dokumente', '{\"id\":\"dok-alt\"}'::jsonb)", [KEY]);
    const r1 = (await admin("select public.dokumente_zeilen_abgleichen(value, key) r from public.app_state where key = $1", [KEY]))[0].r;
    expect(r1).toMatchObject({ ok: true, gebucht: 3, entfernt: 1 });
    await genau();
    const r2 = (await admin("select public.dokumente_zeilen_abgleichen(value, key) r from public.app_state where key = $1", [KEY]))[0].r;
    expect(r2).toMatchObject({ ok: true, gebucht: 0, entfernt: 0 });
  });

  it("Ursache (Prod 01.11.) : die Basis trägt eine inzwischen archivierte Fiche → die nächste Geburt geht TROTZDEM durch die Tür (CAS, Ketten-Regeln), nicht an ihr vorbei", async () => {
    const liste = await start(true);   // A hat [dok-1, dok-2, dok-3] gelesen
    const { v } = await zeile();
    // die Archivierung (dokument_version_archivieren) / das Entfernen nimmt dok-2 aus der Liste — A weiß es nicht
    expect((await alsB("select public.dokumente_entfernen($1, $2::text[], $3, $4) r", [KEY, ["dok-2"], v, "bank"]))[0].r).toMatchObject({ ok: true });
    const v2 = dok(41, { wurzel: "dok-3", vorgaenger: "dok-3", version: 2, vorlage: dok(3).vorlage });
    G.protokoll.length = 0;
    const e = await S.sSet(KEY, [...liste.filter((d) => d.id !== "dok-2"), v2], { dok: v2 }).then(() => null, (x) => x);
    expect(nachweis(e), "0 Kollision").toBeNull();
    const rpcs = G.protokoll.filter((p) => p.rpc).map((p) => p.rpc);
    expect(rpcs, "durch die Tür").toContain("dokumente_zeilen_setzen");
    expect(rpcs, "nicht am heutigen Weg vorbei").not.toContain("dokument_setzen");
    expect((await zeile()).liste.map((d) => d.id), "das Entfernen bleibt, die Geburt ist da").toEqual(["dok-1", "dok-3", "dok-41"]);
    const g = (await roh("select geste from public.kv_zeilen where schluessel = $1 and eintrag_id = 'dok-41'", [KEY]))[0];
    expect(g, "die Zeile der Geburt").toBeTruthy();
  });

  it("ein Wert, der eine Fiche WEGLÄSST, entfernt sie nie (das Entfernen hat seine Geste)", async () => {
    const liste = await start(true);
    const neu = dok(1, { zustand: "gesendet" });
    const e = await S.sSet(KEY, [neu, liste[2]], { dok: neu }).then(() => null, (x) => x);
    expect(nachweis(e)).toBeNull();
    expect((await zeile()).liste.map((d) => d.id), "dok-2 bleibt").toEqual(["dok-1", "dok-2", "dok-3"]);
    expect((await zeile()).liste[0]).toEqual(neu);
  });

  it("Schalter AUS → kein Zeilen-Schreiben (wie heute)", async () => {
    await start(false);
    await bSchreibt(dok(31));
    expect((await roh("select count(*)::int n from public.kv_zeilen where schluessel = $1", [KEY]))[0].n).toBe(0);
  });

  it("die Abgleich-Funktion ist kein Client-Weg", async () => {
    const e = await alsB("select public.dokumente_zeilen_abgleichen('[]', 'state:dokumente')").then(() => null, (x) => x);
    expect(nachweis(e)).toMatch(/permission denied/i);
  });
});
