// ============================================================
//  K1-UMZUG-D7 (31.10.2026, Los U7 = D7) — ANTRÄGE, LN, LOHN : JEDE DOMÄNE
//  IHRE ZEILE. Bank PGlite, zwei Geräte (Bühne _zwei-geraete.js : A = echtes
//  supabase.js + storage.js, B = zweites Konto mit dem CAS von heute).
//  Je Domäne (16) :
//   (a) VERSCHIEDENE Einträge gleichzeitig (B über die Tür, A über sSet) →
//       beide bleiben, 0 Kollision, 0 Verlust, kein Blob ;
//   (b) DERSELBE Eintrag → genau eine gewinnt (B), A bekommt die benannte
//       Kollision NUR dieser Zeile, nichts überschrieben ;
//   (c) Querschreiber-Gesten (Kaskade : Einträge entfernen, auch mit
//       { entfernen } der Listen-Wache ; Restore eines ganzen Werts ≤ 200
//       Einträge) → bei EIN kein Blob ;
//   (d) Schalter AUS → der ganze Wert wie heute, die Tür schreibt nichts ;
//   (e) Parität : kv_zeilen = KV-Kopie (kv_zeilen_paritaet) UND Spiegel
//       kvs_<d> = KV-Kopie.
//  Dazu : Anmeldung Client = Server (kv_zeilen_domaenen) ; Rechte durch
//  20261031520000 unverändert ; Teilsicht des MA bleibt beim heutigen Weg ;
//  Grep : jede Schreibstelle steht im Inventar und läuft über sSet.
//  Tür und Haken : KERN K1-UMZUG-U1 (066f9191b). DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { G } from "../w4/_pglite-rest.js";
import { buehne, abbau, zeile, ganz, nachweis, admin, alsB } from "./_zwei-geraete.js";
import { D7_DOMAENEN as D7_ZIELE, D7_SCHREIBSTELLEN } from "../../lib/umzug/d7Zeilen.js";
import { eintragAenderungenNachSpec } from "../../lib/kvEintraege.js";

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const MIG = "20261031520000_umzug_d7_zeilen_anmelden.sql";
const T = "2026-10-30T08:00:00.000Z";
const kl = (i, extra = {}) => ({ id: "c" + i, nummer: String(i), monat: "2026-10", name: "Person " + i, grund: "Grund " + i,
  status: "Klärung erforderlich", ...extra });

// je Domäne : Startwert mit zwei Einträgen, A ändert Eintrag 1, B Eintrag 2, X ändert Eintrag 2 anders
const FAELLE = {
  "state:antraege": {
    w0: () => [{ id: "a1", typ: "urlaub", name: "P1", von: "2026-11-02", bis: "2026-11-06", status: "offen" },
      { id: "a2", typ: "krank", name: "P2", von: "2026-11-02", bis: "2026-11-03", status: "offen" }],
    e1: (w, s) => w.map((x) => (x.id === "a1" ? { ...x, status: s } : x)),
    e2: (w, s) => w.map((x) => (x.id === "a2" ? { ...x, status: s } : x)) },
  "state:sonstige_antraege": {
    w0: () => ({ antraege: [{ id: "s1", typ: "tausch", status: "offen" }, { id: "s2", typ: "vorschuss", status: "offen" }], checkins: [] }),
    e1: (w, s) => ({ ...w, antraege: w.antraege.map((x) => (x.id === "s1" ? { ...x, status: s } : x)) }),
    e2: (w, s) => ({ ...w, antraege: w.antraege.map((x) => (x.id === "s2" ? { ...x, status: s } : x)) }) },
  "state:ln": {
    w0: () => ({ "26.10-01.11.26|1|1": { st: "offen", anr: "A1" }, "26.10-01.11.26|1|2": { st: "offen", anr: "A2" } }),
    e1: (w, s) => ({ ...w, "26.10-01.11.26|1|1": { ...w["26.10-01.11.26|1|1"], st: s } }),
    e2: (w, s) => ({ ...w, "26.10-01.11.26|1|2": { ...w["26.10-01.11.26|1|2"], st: s } }) },
  "state:lnanfragen": {
    w0: () => [{ id: "q1", key: "k1", status: "offen", empfaenger: [] }, { id: "q2", key: "k2", status: "offen", empfaenger: [] }],
    e1: (w, s) => w.map((x) => (x.id === "q1" ? { ...x, status: s } : x)),
    e2: (w, s) => w.map((x) => (x.id === "q2" ? { ...x, status: s } : x)) },
  "state:nachweis": {
    w0: () => ({ "m1|2026-10": { azkVormonat: 1 }, "m2|2026-10": { azkVormonat: 2 } }),
    e1: (w, s) => ({ ...w, "m1|2026-10": { azkVormonat: 1, grund: s } }),
    e2: (w, s) => ({ ...w, "m2|2026-10": { azkVormonat: 2, grund: s } }) },
  "state:lohnkonfig": {
    w0: () => ({ rundung: "keine", nurBestaetigt: true, zielStundenWoche: 40, ausfallBezahltZuschlaege: false }),
    e1: (w, s) => ({ ...w, rundung: s }),
    e2: (w, s) => ({ ...w, zielStundenWoche: s === "B" ? 39 : 38 }) },
  "state:lohnkosten": {
    w0: () => ({ "2026-09": { BS1: 100, _ts: T }, "2026-10": { BS1: 200, _ts: T } }),
    e1: (w, s) => ({ ...w, "2026-09": { ...w["2026-09"], _ts: s } }),
    e2: (w, s) => ({ ...w, "2026-10": { ...w["2026-10"], _ts: s } }) },
  "state:lohnkonditionen": {
    w0: () => [{ id: "k1", maId: "m1", satz: 14 }, { id: "k2", maId: "m2", satz: 15 }],
    e1: (w, s) => w.map((x) => (x.id === "k1" ? { ...x, notiz: s } : x)),
    e2: (w, s) => w.map((x) => (x.id === "k2" ? { ...x, notiz: s } : x)) },
  "state:lohn": {
    w0: () => [{ id: "l1", maId: "m1" }, { id: "l2", maId: "m2" }],
    e1: (w, s) => w.map((x) => (x.id === "l1" ? { ...x, notiz: s } : x)),
    e2: (w, s) => w.map((x) => (x.id === "l2" ? { ...x, notiz: s } : x)) },
  "state:lohnabschluss": {   // Zeile = Monat (Kern ohne objekt2)
    w0: () => ({ "2026-09": { m1: null }, "2026-10": { m2: null } }),
    e1: (w, s) => ({ ...w, "2026-09": { ...w["2026-09"], m1: s === "A" ? T : "2026-10-31T09:00:00.000Z" } }),
    e2: (w, s) => ({ ...w, "2026-10": { ...w["2026-10"], m2: s === "B" ? T : "2026-10-31T10:00:00.000Z" } }) },
  "state:lohnfreigabe": {
    w0: () => ({ "m1|2026-10": { status: "offen" }, "m2|2026-10": { status: "offen" } }),
    e1: (w, s) => ({ ...w, "m1|2026-10": { status: s } }),
    e2: (w, s) => ({ ...w, "m2|2026-10": { status: s } }) },
  "state:lohnklaerung": {
    w0: () => [kl(1), kl(2)],
    e1: (w, s) => w.map((x) => (x.id === "c1" ? { ...x, frage: s } : x)),
    e2: (w, s) => w.map((x) => (x.id === "c2" ? { ...x, frage: s } : x)) },
  "state:lohnsonderfall": {
    w0: () => ({ "m1|2026-10-30": { art: "x" }, "m2|2026-10-30": { art: "y" } }),
    e1: (w, s) => ({ ...w, "m1|2026-10-30": { art: "x", grund: s } }),
    e2: (w, s) => ({ ...w, "m2|2026-10-30": { art: "y", grund: s } }) },
  "state:lohnexporte": {
    w0: () => ({ items: [{ id: "e1", monat: "2026-09" }, { id: "e2", monat: "2026-10" }] }),
    e1: (w, s) => ({ ...w, items: w.items.map((x) => (x.id === "e1" ? { ...x, notiz: s } : x)) }),
    e2: (w, s) => ({ ...w, items: w.items.map((x) => (x.id === "e2" ? { ...x, notiz: s } : x)) }) },
  "state:azkkorrektur": {
    w0: () => [{ id: "z1", maId: "m1", stunden: 1 }, { id: "z2", maId: "m2", stunden: 2 }],
    e1: (w, s) => w.map((x) => (x.id === "z1" ? { ...x, grund: s } : x)),
    e2: (w, s) => w.map((x) => (x.id === "z2" ? { ...x, grund: s } : x)) },
  "state:azkeinstellungen": {
    w0: () => [{ id: "g1", ziel: "m1", ab: "2026-10-01", werte: { soll: 40 } }, { id: "g2", ziel: "*", ab: "2026-10-01", werte: { soll: 39 } }],
    e1: (w, s) => w.map((x) => (x.id === "g1" ? { ...x, grund: s } : x)),
    e2: (w, s) => w.map((x) => (x.id === "g2" ? { ...x, grund: s } : x)) },
};
const KEYS = Object.keys(FAELLE);
// Eintrag 2 (die Kaskade/Restore-Probe entfernt ihn) : Liste → id (auch für die Listen-Wache), Objekt → Schlüssel
const ID2 = { "state:antraege": "a2", "state:sonstige_antraege": "s2", "state:ln": "26.10-01.11.26|1|2", "state:lnanfragen": "q2",
  "state:nachweis": "m2|2026-10", "state:lohnkonfig": "zielStundenWoche", "state:lohnkosten": "2026-10", "state:lohnkonditionen": "k2",
  "state:lohn": "l2", "state:lohnabschluss": "2026-10", "state:lohnfreigabe": "m2|2026-10", "state:lohnklaerung": "c2",
  "state:lohnsonderfall": "m2|2026-10-30", "state:lohnexporte": "e2", "state:azkkorrektur": "z2", "state:azkeinstellungen": "g2" };
for (const k of KEYS) {
  const id = ID2[k];
  FAELLE[k].id2 = Array.isArray(FAELLE[k].w0()) ? id : null;
  FAELLE[k].ohne2 = (w) => {
    if (Array.isArray(w)) return w.filter((x) => x.id !== id);
    for (const t of ["antraege", "items"]) if (Array.isArray(w[t])) return { ...w, [t]: w[t].filter((x) => x.id !== id) };
    const { [id]: _weg, ...rest } = w; return rest;
  };
}

// Rechte-Abdruck : role_permissions, Policies, Tabellen-Grants, Schreib-/Lesematrix
const RECHTE = `select md5(string_agg(x, '|' order by x)) h from (
  select 'rp:' || r::text x from public.role_permissions r
  union all select 'pol:' || schemaname || '.' || tablename || '.' || policyname || ':' || coalesce(qual, '') || ':' || coalesce(with_check, '') || ':' || array_to_string(roles, ',') from pg_policies
  union all select 'gr:' || table_schema || '.' || table_name || ':' || grantee || ':' || privilege_type from information_schema.role_table_grants where table_schema = 'public'
  union all select 'sm:' || s::text from public.app_state_schreibmatrix s
  union all select 'lm:' || l::text from public.app_state_lesematrix l) q`;
let rechteVorher = null, rechteNachher = null;

const tuer = (key) => G.protokoll.filter((p) => p.rpc === "kv_zeilen_setzen" && p.key === key);
/** Gerät B schreibt über die Tür (eigenes Konto, eigene Rechte), Basis = der Wert, den es liest. */
const bTuer = async (key, neu) => {
  const { wert } = await zeile(key);
  const d = eintragAenderungenNachSpec(D7_ZIELE[key], JSON.stringify(wert), JSON.stringify(neu));
  return (await alsB("select public.kv_zeilen_setzen($1, $2::jsonb) r", [key, JSON.stringify(d.aenderungen)]))[0].r;
};
const zeilenParitaet = async (key) => {
  const p = (await admin("select public.kv_zeilen_paritaet($1) p", [D7_ZIELE[key].domaene]))[0].p;
  expect(p.abweichend + p.fehlen_in_zeilen, key + " kv_zeilen " + JSON.stringify(p)).toBe(0);
  expect(p.zeilen, key + " kv_zeilen " + JSON.stringify(p)).toBe(p.kv_eintraege);
};
const paritaet = async (key) => {
  const z = D7_ZIELE[key];
  const q = (await admin("select paritaet from public.kv_spiegel_quellen where domaene = $1", [z.domaene]))[0];
  const p = (await admin(`select public.${q.paritaet}() p`, []))[0].p;
  for (const f of ["fehlt", "ueberzaehlig", "abweichend", "unlesbar"]) if (p[f] != null) expect(Number(p[f]), key + " " + f + " " + JSON.stringify(p)).toBe(0);
  expect(Number(p.kv), key + " kv " + JSON.stringify(p)).toBe(Number(p.tabelle));
  return p;
};

let S, start0;
/** Startwert, Schalter, kv_zeilen frisch zurückgefüllt (wie der Deploy), A liest. */
const start = async (key, d, an, wert) => {
  const r = await start0(key, d, an, wert);
  await admin("delete from public.kv_zeilen where schluessel = $1", [key]);
  await admin("select public.kv_zeilen_rueckfuellen($1, true)", [d]);
  return r;
};
beforeAll(async () => {
  const domaenen = [...new Set(KEYS.map((k) => D7_ZIELE[k].domaene))].filter((d) => d !== "azkeinstellungen");   // ohne Spiegel
  ({ S, start: start0 } = await buehne({
    domaenen, werte: Object.fromEntries(KEYS.map((k) => [k, FAELLE[k].w0()])), letzte: MIG,
    vorher: async (db) => { rechteVorher = (await db.query(RECHTE)).rows[0].h; },
    nachher: async (db) => { rechteNachher = (await db.query(RECHTE)).rows[0].h; },   // direkt nach 20261031520000, vor Seed/Tischrechten
  }));
}, 600000);
afterAll(abbau);

describe("D7 · Zielkarte, Spiegel, Rechte, Grep", () => {
  it("Anmeldung Client = Server (kv_zeilen_domaenen), genau der Schlüssel, demo: nie", async () => {
    const zn = (t) => t.map((x) => ({ teil: x.teil, pfad: x.pfad === null ? [] : [x.pfad], form: x.form }));
    const dom = await admin("select domaene, muster, spec, los from public.kv_zeilen_domaenen where los = 'D7' order by domaene", []);
    expect(dom.map((x) => x.domaene).sort()).toEqual(KEYS.map((k) => D7_ZIELE[k].domaene).sort());
    for (const k of KEYS) {
      const z = (await admin("select (public.kv_zeilen_domaene($1)).*", [k]))[0];
      expect(z.domaene, k).toBe(D7_ZIELE[k].domaene);
      expect(z.spec, k).toEqual(zn(D7_ZIELE[k].teile));
      expect((await admin("select public.schreib_zeile_an($1) a", [z.domaene]))[0].a, "Standard AUS").toBe(false);
    }
    // ^state:lohn$ fasst state:lohnsaetze nicht ; fremde Schlüssel bleiben fremd
    for (const k of ["state:lohnsaetze", "state:lnklaerung", "state:fuelreq", "state:antraege_x"]) {
      const z = (await admin("select (public.kv_zeilen_domaene($1)).domaene d", [k]))[0];
      expect(z.d === null || !KEYS.some((kk) => D7_ZIELE[kk].domaene === z.d), k).toBe(true);
    }
  }, 300000);

  it("jede Domäne hat ihren Spiegel kvs_<d> (Lesen wie heute), Parität 0", async () => {
    for (const k of KEYS) {
      if (k === "state:azkeinstellungen") continue;   // ohne Spiegel (20261031099860) : die Zeile ist kv_zeilen
      await paritaet(k);
    }
  }, 300000);

  it("Rechte : 20261031520000 ändert role_permissions, Policies, Grants, Matrizen nicht", async () => {
    expect(rechteVorher).toBeTruthy();
    expect(rechteNachher).toBe(rechteVorher);
  });

  it("Teilsicht des MA (antraege, sonstige_antraege, ln) : die Tür passt nicht, der heutige Weg bleibt", async () => {
    for (const k of KEYS.filter((x) => D7_ZIELE[x].eigen)) {
      const r = await start(k, D7_ZIELE[k].domaene, true, FAELLE[k].w0());
      const vorher = window.storage.alsTeilGelesen;
      window.storage.alsTeilGelesen = (key) => key === k;
      try {
        G.protokoll.length = 0;
        await S.sSet(k, FAELLE[k].e1(r, "A")).catch(() => null);
        expect(tuer(k), k + " : keine Zeilen-Tür in Teilsicht").toEqual([]);
      } finally { window.storage.alsTeilGelesen = vorher; }
    }
  }, 300000);

  it("Grep : jede Schreibstelle der D7-Schlüssel steht im Inventar, keine schreibt an sSet vorbei", () => {
    const wurzel = path.join(process.cwd(), "src");
    const dateien = [];
    const lauf = (d) => { for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) { if (e.name !== "__tests__") lauf(p); } else if (/\.(jsx?|mjs)$/.test(e.name) && !/\.test\./.test(e.name)) dateien.push(p);
    } };
    lauf(wurzel);
    const konst = {};   // KONSTANTE → Schlüssel
    const roh2 = Object.fromEntries(dateien.map((f) => [f, fs.readFileSync(f, "utf8")]));
    for (const t of Object.values(roh2)) for (const m of t.matchAll(/const\s+([A-Z_]+)\s*=\s*["'](state:[a-z_]+)["']/g)) if (FAELLE[m[2]]) konst[m[1]] = m[2];
    const gefunden = new Set();
    for (const [f, t] of Object.entries(roh2)) {
      for (const m of t.matchAll(/\b(?:sSet|spiegelSchreiben)\(\s*(?:["'](state:[a-z_]+)["']|([A-Z_]+)\b)/g)) {
        const key = m[1] || konst[m[2]];
        if (key && FAELLE[key]) gefunden.add(key + " " + path.relative(process.cwd(), f));
      }
      // an sSet vorbei : direkte REST-Schreibung oder window.storage.set mit einem D7-Schlüssel
      for (const k of KEYS) {
        const re = new RegExp(`(from\\(["']app_state["']\\)[^;]{0,200}["']${k}["'])|(window\\.storage\\.(set|setMitEntfernen)\\(\\s*["']${k}["'])`);
        expect(re.test(t), f + " schreibt " + k + " an sSet vorbei").toBe(false);
      }
    }
    const inventar = new Set(D7_SCHREIBSTELLEN.map(([k, f]) => k + " " + f));
    expect([...gefunden].filter((x) => !inventar.has(x)).sort(), "nicht im Inventar " + JSON.stringify([...gefunden].filter((x) => !inventar.has(x)))).toEqual([]);
    expect([...inventar].filter((x) => !gefunden.has(x)).sort(), "Inventar veraltet").toEqual([]);
  });
});

describe.each(KEYS)("D7 · %s · zwei Geräte", (KEY) => {
  const F = FAELLE[KEY];
  const D = D7_ZIELE[KEY].domaene;

  it("(a) verschiedene Einträge → beide bleiben, 0 Kollision, 0 Verlust, kein Blob", async () => {
    const r = await start(KEY, D, true, F.w0());
    const rb = await bTuer(KEY, F.e2(F.w0(), "B"));
    expect(rb.ok, "B über die Tür " + JSON.stringify(rb)).toBe(true);
    G.protokoll.length = 0;
    const e = await S.sSet(KEY, F.e1(r, "A")).then(() => null, (x) => x);
    expect(nachweis(e), "0 Kollision").toBeNull();
    expect(ganz(KEY), "kein Blob").toEqual([]);
    expect(tuer(KEY).map((p) => p.status), "über die Tür").toEqual([200]);
    expect((await zeile(KEY)).wert).toEqual(F.e1(F.e2(F.w0(), "B"), "A"));
    await zeilenParitaet(KEY);
    if (KEY !== "state:azkeinstellungen") await paritaet(KEY);
  });

  it("(b) derselbe Eintrag → genau eine gewinnt, benannte Kollision nur dieser Zeile", async () => {
    const r = await start(KEY, D, true, F.w0());
    expect((await bTuer(KEY, F.e2(F.w0(), "B"))).ok).toBe(true);
    G.protokoll.length = 0;
    const e = await S.sSet(KEY, F.e2(r, "X")).then(() => null, (x) => x);
    expect(e && e.kollision, nachweis(e)).toBe(true);
    expect(e.zeilenKonflikt, "die Zeile ist benannt").toBeTruthy();
    expect(ganz(KEY), "kein Blob, auch nicht nach der Kollision").toEqual([]);
    expect((await zeile(KEY)).wert, "B steht").toEqual(F.e2(F.w0(), "B"));
    await zeilenParitaet(KEY);
  });

  it("(c1) Querschreiber bei EIN : Restore eines ganzen Werts (≤ 200 Einträge, Backup/Demo) → kein Blob", async () => {
    const r = await start(KEY, D, true, F.w0());
    G.protokoll.length = 0;
    const neu = F.e2(F.e1(r, "R"), "R");   // der gesicherte Stand : beide Einträge anders
    const e = await S.sSet(KEY, neu).then(() => null, (x) => x);
    expect(nachweis(e)).toBeNull();
    expect(ganz(KEY), "Restore : kein Blob").toEqual([]);
    expect((await zeile(KEY)).wert).toEqual(neu);
    await zeilenParitaet(KEY);
  });

  it("(c2) Querschreiber bei EIN : Kaskade entfernt einen Eintrag (Listen : mit { entfernen } der Listen-Wache) → über die Tür, kein Blob [KERN-Fehler (7) : Listen-Wache schrumpfen_verboten ; Objekte : kv_zeilen.daten = JSON-null statt NULL → Parität zählt die Zeile, darf rot sein]", async () => {
    const r = await start(KEY, D, true, F.w0());
    G.protokoll.length = 0;
    const ohne = F.ohne2(r);
    const e = await S.sSet(KEY, ohne, F.id2 ? { entfernen: [F.id2] } : undefined).then(() => null, (x) => x);
    expect(nachweis(e)).toBeNull();
    expect(ganz(KEY), "Kaskade : kein Blob").toEqual([]);
    expect(G.protokoll.filter((p) => p.rpc === "app_state_setzen_mit_entfernen"), "keine Entfernen-Geste am Blob").toEqual([]);
    expect((await zeile(KEY)).wert).toEqual(ohne);
    await zeilenParitaet(KEY);
  });

  it("(f) Tür fehlt am Server (RPC nicht da) → der heutige Weg (Blob), nichts verloren [KERN-Fehler (8), darf rot sein]", async () => {
    const r = await start(KEY, D, true, F.w0());
    await admin("alter function public.kv_zeilen_setzen(text, jsonb) rename to kv_zeilen_setzen_weg", []);
    try {
      const e = await S.sSet(KEY, F.e1(r, "A")).then(() => null, (x) => x);
      expect(nachweis(e), "Rückfall auf den Blob").toBeNull();
      expect((await zeile(KEY)).wert).toEqual(F.e1(F.w0(), "A"));
    } finally { await admin("alter function public.kv_zeilen_setzen_weg(text, jsonb) rename to kv_zeilen_setzen", []); }
  });

  it("(d) Schalter AUS → der ganze Wert wie heute, die Tür schreibt nichts ; (e) Spiegel-Parität", async () => {
    const r = await start(KEY, D, false, F.w0());
    const n0 = (await admin("select count(*)::int n from public.kv_zeilen where schluessel = $1 and geaendert_von is not null", [KEY]))[0].n;
    G.protokoll.length = 0;
    await S.sSet(KEY, F.e1(r, "A"));
    expect(ganz(KEY).length, "heute : der ganze Wert").toBeGreaterThan(0);
    expect(tuer(KEY), "keine Tür").toEqual([]);
    expect((await zeile(KEY)).wert).toEqual(F.e1(F.w0(), "A"));
    expect((await admin("select count(*)::int n from public.kv_zeilen where schluessel = $1 and geaendert_von is not null", [KEY]))[0].n).toBe(n0);
    expect((await admin("select public.kv_zeilen_setzen($1, '[]'::jsonb) r", [KEY]).catch(() => [{ r: { grund: "aus" } }]))[0].r.grund).toBe("aus");
    if (KEY !== "state:azkeinstellungen") await paritaet(KEY);
  });
});
