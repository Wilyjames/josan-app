// ============================================================
//  K1-UMZUG-D7 (31.10.2026, Los U7 = D7) — ANTRÄGE, LN, LOHN : JEDE DOMÄNE
//  IHRE ZEILE. Bank PGlite, zwei Geräte (Bühne _zwei-geraete.js : A = echtes
//  supabase.js + storage.js, B = zweites Konto mit dem CAS von heute).
//  16 Domänen : 7 je Zeile (D7_DOMAENEN), 9 bleiben BLOB (D7_BLOB, Write-Skew
//  (a)). Je Zeilen-Domäne :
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
//  Write-Skew : je Regel zwei Geräte gleichzeitig → genau eines, benannte
//  Kollision (BLOB : CAS des Schlüssels ; Zeile : die Regel-Zeile).
//  KERN_ROT_LISTE leer seit KERN v2c : (c2) Entfernen und (f) fehlende RPC grün.
//  Tür und Haken : KERN K1-UMZUG-U1 v2c (c52db4b7b, gemergt). DATEN ERFUNDEN.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";   // 22.12 (C2-GARDES-RETRAIT-4) : garde de paie gardeFsStreng retirée
import { createHash } from "node:crypto";
import path from "node:path";
import process from "node:process";
import { G } from "../w4/_pglite-rest.js";
import { buehne, abbau, zeile, ganz, nachweis, admin, alsB, bSchreibt } from "./_zwei-geraete.js";
import { D7_DOMAENEN as D7_ZIELE, D7_BLOB, D7_SCHREIBSTELLEN } from "../../lib/umzug/d7Zeilen.js";
import { eintragAenderungenNachSpec } from "../../lib/kvEintraege.js";
import { ZEILE_A_DOMAENEN } from "../../lib/umzug/zeileA.js";
// K1-BAU-ZEILE-A (01.11.) : Inhaber-Weisung 01.11. (~01:55 Paris, Auftrag K1-BAU-ZEILE-A) « ils doivent basculer..je tai dit que
// tout doit avoir leur ligne..plus rien ds les block ». Die D7-BLOB-Schlüssel mit W4-Spiegel sind jetzt am KERN (los ZEILE-A,
// Migration 20261101565100), ihre Regel hält die Wächter-Zeile (zeile-a-pglite). Diese Bank prüft für sie : angemeldet von ZEILE-A.
const ZEILE_A_KEYS = new Set(ZEILE_A_DOMAENEN.map((d) => d.schluessel));

vi.mock("@supabase/supabase-js", async () => (await import("../w4/_pglite-rest.js")).supabaseModul());

const MIG = "20261031520000_umzug_d7_zeilen_anmelden.sql";
// 20261031520000 ist mit r363.6 (ext/train-r363.6 @ 9c0bf61d7) ausgeliefert und kann eingespielt sein :
// eine eingespielte Migration wird nie geändert (R42 A1). Abdruck der ausgelieferten Fassung :
const MIG_R3636_SHA256 = "968a802b826a033fc8e5a03e723dc5840bf600b3c3fd4e85a088639bdf0a0eed";
// Die Herausnahme von lohnkonfig (ZEILE → BLOB) ist die NEUE Folge-Migration ; die D7-Kette läuft in dieser Reihenfolge.
const MIG_FOLGE = "20261031520100_umzug_d7_lohnkonfig_abmelden.sql";
const MIGS = [MIG, MIG_FOLGE];
const migSql = (f) => fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", f), "utf8");
const kette = async () => { for (const f of MIGS) await admin(migSql(f)); };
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
    w0: () => ({ antraege: [{ id: "s1", typ: "tausch", status: "beantragt" }, { id: "s2", typ: "vorschuss", status: "beantragt" }], checkins: [] }),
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
const KEYS = Object.keys(FAELLE);                 // alle 16 Schlüssel des Loses
const ZKEYS = Object.keys(D7_ZIELE);              // je Zeile (angemeldet)
const BKEYS = Object.keys(D7_BLOB);               // Write-Skew (a) : BLOB
const DN = (k) => k.slice("state:".length);       // Domäne = Spiegel-Domäne
// Eintrag 2 (die Kaskade/Restore-Probe entfernt ihn) : Liste → id (auch für die Listen-Wache), Objekt → Schlüssel
const ID2 = { "state:antraege": "a2", "state:sonstige_antraege": "s2", "state:ln": "26.10-01.11.26|1|2", "state:lnanfragen": "q2",
  "state:nachweis": "m2|2026-10", "state:lohnkonfig": "zielStundenWoche", "state:lohnkosten": "2026-10", "state:lohnkonditionen": "k2",
  "state:lohn": "l2", "state:lohnabschluss": "2026-10", "state:lohnfreigabe": "m2|2026-10", "state:lohnklaerung": "c2",
  "state:lohnsonderfall": "m2|2026-10-30", "state:lohnexporte": "e2", "state:azkkorrektur": "z2", "state:azkeinstellungen": "g2" };
for (const k of KEYS) {
  const id = ID2[k];
  // Entfernen-Ankündigung wie die echte Geste : Listen und state:ln (ln/repository.js : sSet(LN_KEY, neu, { entfernen: [key] }))
  FAELLE[k].id2 = Array.isArray(FAELLE[k].w0()) || k === "state:ln" ? id : null;
  FAELLE[k].ohne2 = (w) => {
    if (Array.isArray(w)) return w.filter((x) => x.id !== id);
    for (const t of ["antraege", "items"]) if (Array.isArray(w[t])) return { ...w, [t]: w[t].filter((x) => x.id !== id) };
    return Object.fromEntries(Object.entries(w).filter(([k]) => k !== id));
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
  const q = (await admin("select paritaet from public.kv_spiegel_quellen where domaene = $1", [DN(key)]))[0];
  const p = (await admin(`select public.${q.paritaet}() p`, []))[0].p;
  for (const f of ["fehlt", "ueberzaehlig", "abweichend", "unlesbar"]) if (p[f] != null) expect(Number(p[f]), key + " " + f + " " + JSON.stringify(p)).toBe(0);
  expect(Number(p.kv), key + " kv " + JSON.stringify(p)).toBe(Number(p.tabelle));
  return p;
};

/** Erwartet ROT wegen des KERNS (it.fails über KERN_ROT). Seit KERN v2c
 *  (c52db4b7b, gemergt) LEER : (c2) Entfernen (Fehler 7, JSON-null) und (f)
 *  fehlende RPC (Fehler 8) sind grün und laufen als normale `it`. */
const KERN_ROT_LISTE = [];

let S, start0;
/** Startwert, Schalter, kv_zeilen frisch zurückgefüllt (wie der Deploy), A liest. */
const start = async (key, d, an, wert) => {
  const r = await start0(key, d, an, wert);
  await admin("delete from public.kv_zeilen where schluessel = $1", [key]);
  await admin("select public.kv_zeilen_rueckfuellen($1, true)", [d]);
  return r;
};
beforeAll(async () => {
  const domaenen = KEYS.map(DN);   // E4 (433680/433305) : azkeinstellungen hat jetzt Spiegel UND Zeile — kein Ausnehmen mehr
  ({ S, start: start0 } = await buehne({
    domaenen, werte: Object.fromEntries(KEYS.map((k) => [k, FAELLE[k].w0()])), letzte: MIGS,
    vorher: async (db) => { rechteVorher = (await db.query(RECHTE)).rows[0].h; },
    nachher: async (db) => { rechteNachher = (await db.query(RECHTE)).rows[0].h; },   // direkt nach 20261031520000 + 20261031520100, vor Seed/Tischrechten
  }));
}, 600000);
afterAll(abbau);

describe("D7 · Zielkarte, Spiegel, Rechte, Grep", () => {
  it("Anmeldung Client = Server (kv_zeilen_domaenen), genau der Schlüssel, demo: nie", async () => {
    const zn = (t) => t.map((x) => ({ teil: x.teil, pfad: x.pfad === null ? [] : [x.pfad], form: x.form }));
    const dom = await admin("select domaene, muster, spec, los from public.kv_zeilen_domaenen where los = 'D7' order by domaene", []);
    expect(dom.map((x) => x.domaene).sort()).toEqual(ZKEYS.map((k) => D7_ZIELE[k].domaene).sort());
    expect([...ZKEYS, ...BKEYS].sort(), "jede Domäne entschieden : Zeile oder BLOB").toEqual([...KEYS].sort());
    for (const k of BKEYS) {
      const z = (await admin("select (public.kv_zeilen_domaene($1)).domaene d, (public.kv_zeilen_domaene($1)).los l", [k]))[0];
      if (ZEILE_A_KEYS.has(k)) expect(z, k + " : seit 01.11. am KERN (ZEILE-A, Wächter-Zeile)").toMatchObject({ l: "ZEILE-A" });
      else expect(z.d, k + " bleibt BLOB").toBeNull();
    }
    for (const k of ZKEYS) {
      const z = (await admin("select (public.kv_zeilen_domaene($1)).*", [k]))[0];
      expect(z.domaene, k).toBe(D7_ZIELE[k].domaene);
      expect(z.spec, k).toEqual(zn(D7_ZIELE[k].teile));
      expect((await admin("select public.schreib_zeile_an($1) a", [z.domaene]))[0].a, "Standard AUS").toBe(false);
    }
    // ^state:lohn$ fasst state:lohnsaetze nicht ; fremde Schlüssel bleiben fremd
    for (const k of ["state:lohnsaetze", "state:lnklaerung", "state:fuelreq", "state:antraege_x"]) {
      const z = (await admin("select (public.kv_zeilen_domaene($1)).domaene d", [k]))[0];
      expect(z.d === null || !ZKEYS.some((kk) => D7_ZIELE[kk].domaene === z.d), k).toBe(true);
    }
  }, 300000);

  it("jede Domäne hat ihren Spiegel kvs_<d> (Lesen wie heute), Parität 0", async () => {
    for (const k of KEYS) {
      await paritaet(k);
    }
  }, 300000);

  it("main.jsx lädt die Anmeldung ; sie meldet genau die Zeilen-Domänen beim KERN an, die BLOB-Domänen nicht (R16 A3)", async () => {
    const main = fs.readFileSync(path.join(process.cwd(), "src", "main.jsx"), "utf8");
    expect(main).toMatch(/^import "\.\/lib\/umzug\/d7Zeilen\.js";/m);
    const { ZEILEN_DOMAENEN } = await import("../../lib/schreibZeile.js");
    const da = [...ZEILEN_DOMAENEN.keys()];
    for (const k of ZKEYS) {
      const z = ZEILEN_DOMAENEN.get(D7_ZIELE[k].domaene);
      expect(z, k + " angemeldet").toBeTruthy();
      expect(z.re.test(k), k + " passt").toBe(true);
    }
    for (const k of BKEYS) expect(da.some((d) => ZEILEN_DOMAENEN.get(d).re.test(k)), k + " bleibt BLOB").toBe(false);
    expect(ZKEYS.length + BKEYS.length).toBe(16);
  });

  it("Migration überschreibt keine fremde Anmeldung : wiederholbar, bei Abweichung Abbruch (R16 A4)", async () => {
    const sql = migSql(MIG);
    await kette();   // wiederholt (520000, dann 520100) : nichts ändert sich
    await admin("update public.kv_zeilen_domaenen set spec = '[{\"teil\": \"\", \"pfad\": [], \"form\": \"objekt\"}]'::jsonb, los = 'fremd' where domaene = 'lohn'", []);
    try {
      const f = await admin(sql).then(() => null, (x) => String(x.message || x));
      expect(f).toMatch(/schon angemeldet/);
      expect((await admin("select los from public.kv_zeilen_domaenen where domaene = 'lohn'", []))[0].los, "fremde Zeile unberührt").toBe("fremd");
    } finally {
      await admin("update public.kv_zeilen_domaenen set spec = '[{\"teil\": \"\", \"pfad\": [], \"form\": \"liste\"}]'::jsonb, los = 'D7' where domaene = 'lohn'", []);
    }
  });

  it("Migration bricht ab, wenn eine FREMDE Domäne einen D7-Schlüssel fasst (R17 ②)", async () => {
    const sql = migSql(MIG);
    await admin("insert into public.kv_zeilen_domaenen (domaene, muster, spec, los) values ('fremd_breit', '^state:lohn.*$', '[{\"teil\": \"\", \"pfad\": [], \"form\": \"liste\"}]'::jsonb, 'fremd')", []);
    try {
      const f = await admin(sql).then(() => null, (x) => String(x.message || x));
      expect(f).toMatch(/fremde Domäne fremd_breit/);
    } finally { await admin("delete from public.kv_zeilen_domaenen where domaene = 'fremd_breit'", []); }
    await kette();   // ohne die fremde Zeile : wieder grün
  });

  it("20261031520000 ist ausgeliefert (r363.6) : byte-gleich zu dieser Fassung, nie geändert (R42 A1)", () => {
    const roh = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG));
    expect(createHash("sha256").update(roh).digest("hex"), MIG + " gegenüber r363.6 geändert").toBe(MIG_R3636_SHA256);
  });

  it("Folge-Migration 20261031520100 : lohnkonfig/D7 abgemeldet, nur die eigene Zeile, wiederholbar, kv_zeilen unberührt, Rücknahme-Kopf = Stand nach 520000 (R42 A1)", async () => {
    const LK = "select domaene, muster, spec, los from public.kv_zeilen_domaenen where domaene = 'lohnkonfig'";
    const ANGEMELDET = [{ domaene: "lohnkonfig", muster: "^state:lohnkonfig$", spec: [{ teil: "", pfad: [], form: "objekt" }], los: "D7" }];
    const folge = migSql(MIG_FOLGE);
    // nach der GANZEN Kette meldet ZEILE-A (20261101565100) lohnkonfig neu an — 520100 betrifft nur die D7-Zeile ;
    // für die Prüfung von 520100 wird die ZEILE-A-Zeile beiseitegelegt und am Ende wiederhergestellt
    const za = await admin(LK, []);
    expect(za.map((x) => x.los), "nach der Kette : lohnkonfig von ZEILE-A angemeldet, nicht von D7").toEqual(["ZEILE-A"]);
    await admin("delete from public.kv_zeilen_domaenen where domaene = 'lohnkonfig' and los = 'ZEILE-A'", []);
    try {
    expect(await admin(LK, []), "ohne ZEILE-A : lohnkonfig nicht angemeldet").toEqual([]);
    // Server, auf dem 20261031520000 (r363.6) schon lief : die Folge meldet ab, wiederholt ändert sich nichts
    await admin(migSql(MIG));
    expect(await admin(LK, []), "520000 (r363.6) meldet lohnkonfig an").toEqual(ANGEMELDET);
    await admin("insert into public.kv_zeilen (schluessel, teil, eintrag_id, domaene, daten) values ('state:lohnkonfig', '', 'satz', 'lohnkonfig', '1'::jsonb)", []);
    try {
      await admin(folge);
      expect(await admin(LK, []), "520100 meldet ab").toEqual([]);
      await admin(folge);
      expect(await admin(LK, []), "wiederholbar").toEqual([]);
      expect((await admin("select count(*)::int n from public.kv_zeilen where schluessel = 'state:lohnkonfig'", []))[0].n, "kv_zeilen nicht gelöscht").toBe(1);
    } finally { await admin("delete from public.kv_zeilen where schluessel = 'state:lohnkonfig' and eintrag_id = 'satz'", []); }
    // fremde gleichnamige Zeile (anderes Los) : unberührt
    await admin("insert into public.kv_zeilen_domaenen (domaene, muster, spec, los) values ('lohnkonfig', '^state:lohnkonfig$', '[{\"teil\": \"\", \"pfad\": [], \"form\": \"objekt\"}]'::jsonb, 'fremd')", []);
    try {
      await admin(folge);
      expect((await admin(LK, [])).map((x) => x.los), "fremde Zeile bleibt").toEqual(["fremd"]);
    } finally { await admin("delete from public.kv_zeilen_domaenen where domaene = 'lohnkonfig' and los = 'fremd'", []); }
    // Rücknahme-Kopf : stellt genau die Anmeldung von 520000 wieder her ; danach wieder abgemeldet
    const kopf = folge.split("\n");
    const ab = kopf.findIndex((z) => /^-- ROLLBACK/.test(z));
    const rueck = kopf.slice(ab + 1).filter((z) => /^-- {3}/.test(z)).map((z) => z.replace(/^-- {3}/, "")).join("\n");
    expect(ab, "Rücknahme-Kopf").toBeGreaterThan(0);
    await admin(rueck);
    expect(await admin(LK, []), "Rücknahme = Stand nach 520000").toEqual(ANGEMELDET);
    await admin(folge);
    expect(await admin(LK, []), "Endzustand").toEqual([]);
    } finally {
      await admin("insert into public.kv_zeilen_domaenen (domaene, muster, spec, los) values ($1, $2, $3::jsonb, $4) on conflict (domaene) do update set muster = excluded.muster, spec = excluded.spec, los = excluded.los",
        [za[0].domaene, za[0].muster, JSON.stringify(za[0].spec), za[0].los]);
    }
  }, 300000);

  it("Rechte : 20261031520000 + 20261031520100 ändern role_permissions, Policies, Grants, Matrizen nicht", async () => {
    expect(rechteVorher).toBeTruthy();
    expect(rechteNachher).toBe(rechteVorher);
  });

  it("Teilsicht des MA (ln) : die Tür passt nicht, der heutige Weg bleibt", async () => {
    for (const k of ZKEYS.filter((x) => D7_ZIELE[x].eigen)) {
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
      const eigen = {}; for (const m of t.matchAll(/const\s+([A-Z_]+)\s*=\s*["'](state:[a-z_]+)["']/g)) (eigen[m[1]] ||= []).push(m[2]);   // 24.12 (A5) : « KEY » heißt in jeder Datei etwas anderes ; die Konstante der EIGENEN Datei gilt vor der gleichnamigen einer fremden
      for (const m of t.matchAll(/\b(?:sSet|spiegelSchreiben)\(\s*(?:["'](state:[a-z_]+)["']|([A-Z_]+)\b)/g)) {
        for (const key of m[1] ? [m[1]] : eigen[m[2]] || [konst[m[2]]])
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

describe.each(ZKEYS)("D7 · %s · zwei Geräte", (KEY) => {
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

  it("(c1) Querschreiber bei EIN : Restore, das gelesene Einträge weiterträgt (Erzeugungsbasis erkannt) → Zeile, kein Blob", async () => {
    const r = await start(KEY, D, true, F.w0());
    G.protokoll.length = 0;
    const neu = F.e1(r, "R");   // ein Eintrag aus der Sicherung, der andere so, wie gelesen
    const e = await S.sSet(KEY, neu).then(() => null, (x) => x);
    expect(nachweis(e)).toBeNull();
    expect(ganz(KEY), "kein Blob").toEqual([]);
    expect((await zeile(KEY)).wert).toEqual(neu);
    await zeilenParitaet(KEY);
  });

  it("(c1b) Restore eines GANZ neu gebauten Werts (Backup-Datei, kein gelesener Knoten) → KERN v2d : heutiger Weg (CAS des Schlüssels), nichts verloren", async () => {
    const r = await start(KEY, D, true, F.w0());
    G.protokoll.length = 0;
    const neu = JSON.parse(JSON.stringify(F.e2(F.e1(r, "R"), "R")));   // keine Knoten aus der Lesung
    const e = await S.sSet(KEY, neu).then(() => null, (x) => x);
    expect(nachweis(e)).toBeNull();
    expect(tuer(KEY), "nicht über die Tür (Erzeugungsbasis unbekannt)").toEqual([]);
    expect((await zeile(KEY)).wert).toEqual(neu);
  });

  it("(c2) Querschreiber bei EIN : Kaskade entfernt einen Eintrag (Listen : mit { entfernen } der Listen-Wache) → über die Tür, kein Blob [war KERN-Fehler 7 + JSON-null, grün seit KERN v2c c52db4b7b]", async () => {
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

  it("(f) Tür fehlt am Server (RPC nicht da) → der heutige Weg (Blob), nichts verloren [war KERN-Fehler 8, grün seit KERN v2c c52db4b7b]", async () => {
    const r = await start(KEY, D, true, F.w0());
    await admin("alter function public.kv_zeilen_setzen(text, jsonb, jsonb) rename to kv_zeilen_setzen_weg", []);
    try {
      const e = await S.sSet(KEY, F.e1(r, "A")).then(() => null, (x) => x);
      expect(nachweis(e), "Rückfall auf den Blob").toBeNull();
      expect((await zeile(KEY)).wert).toEqual(F.e1(F.w0(), "A"));
    } finally { await admin("alter function public.kv_zeilen_setzen_weg(text, jsonb, jsonb) rename to kv_zeilen_setzen", []); }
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

// ============================================================
//  WRITE-SKEW (Pflicht-Nachtrag Review U5) — je Regel : zwei Geräte versuchen
//  GLEICHZEITIG, sie zu verletzen ; genau eines kommt durch, das andere bekommt
//  eine benannte Kollision, die Regel hält. Schalter der Domäne jeweils EIN.
// ============================================================
const URL = (id, von, bis) => ({ id, typ: "urlaub", name: "P1", von, bis, status: "offen" });
const REGELN_BLOB = {
  "state:antraege": { regel: "Urlaub-Überschneidung je Person",
    b: (w) => [...w, URL("u-b", "2026-12-01", "2026-12-05")], a: (w) => [...w, URL("u-a", "2026-12-03", "2026-12-08")] },
  "state:sonstige_antraege": { regel: "ein offener Tausch je Schicht",
    b: (w) => ({ ...w, antraege: [...w.antraege, { id: "t-b", typ: "tausch", status: "beantragt", schichtRef: "s:1|b1|t2" }] }),
    a: (w) => ({ ...w, antraege: [...w.antraege, { id: "t-a", typ: "tausch", status: "beantragt", schichtRef: "s:1|b1|t2" }] }) },
  "state:lnanfragen": { regel: "eine offene Anforderung je Kasten",
    b: (w) => [...w, { id: "q-b", key: "k9", status: "offen", empfaenger: [] }], a: (w) => [...w, { id: "q-a", key: "k9", status: "offen", empfaenger: [] }] },
  "state:lohnkonditionen": { regel: "eine Kondition je Schlüssel + gültig ab",
    b: (w) => [...w, { id: "k-b", schluessel: "VA", gueltigAb: "2026-11-01", wert: 2 }], a: (w) => [...w, { id: "k-a", schluessel: "VA", gueltigAb: "2026-11-01", wert: 3 }] },
  "state:lohnexporte": { regel: "ein « aktuell » je exportSchluessel",
    b: (w) => ({ ...w, items: [...w.items, { id: "e-b", monat: "2026-11", typ: "lohn", status: "aktuell" }] }),
    a: (w) => ({ ...w, items: [...w.items, { id: "e-a", monat: "2026-11", typ: "lohn", status: "aktuell" }] }) },
  "state:lohnklaerung": { regel: "Nummernkreis K-<monat>-NNN",
    b: (w) => [...w, kl(3, { id: "c-b", nummer: "K-2026-10-003" })], a: (w) => [...w, kl(3, { id: "c-a", nummer: "K-2026-10-003" })] },
  "state:azkkorrektur": { regel: "Inhalts-Garde (AZK-Summe, Geld)",
    b: (w) => [...w, { id: "z-b", maId: "m1", monat: "2026-10", stunden: 8, grund: "x", ts: T }], a: (w) => [...w, { id: "z-a", maId: "m1", monat: "2026-10", stunden: 8, grund: "x", ts: T }] },
  "state:lohnkonfig": { regel: "ein Wert je Einstellung (BLOB : Werte ohne Objekt-Knoten, KERN v2d)",
    b: (w) => ({ ...w, rundung: "viertel" }), a: (w) => ({ ...w, rundung: "halb" }) },
  "state:azkeinstellungen": { regel: "Inhalts-Garde Einstellung",
    b: (w) => [...w, { id: "g-b", ziel: "m1", ab: "2026-11-01", werte: { soll: 30 }, ts: T }], a: (w) => [...w, { id: "g-a", ziel: "m1", ab: "2026-11-01", werte: { soll: 30 }, ts: T }] },
};
// je Zeile : die Regel liegt IN einer Zeile — zwei Geräte an derselben Zeile (Geburt oder Änderung)
const REGELN_ZEILE = {
  "state:ln": { regel: "ein Nachweis je Kasten (Geburt desselben Kastens)", id: "26.10-01.11.26|2|1",
    b: (w) => ({ ...w, "26.10-01.11.26|2|1": { st: "hochgeladen", fileId: "f-b" } }), a: (w) => ({ ...w, "26.10-01.11.26|2|1": { st: "hochgeladen", fileId: "f-a" } }) },
  "state:nachweis": { regel: "ein Nachweis je Person/Monat", id: "m3|2026-10",
    b: (w) => ({ ...w, "m3|2026-10": { azkVormonat: 5 } }), a: (w) => ({ ...w, "m3|2026-10": { azkVormonat: 6 } }) },
  "state:lohnkosten": { regel: "eine Kostenliste je Periode (Geld)", id: "2026-11",
    b: (w) => ({ ...w, "2026-11": { BS1: 300, _ts: T } }), a: (w) => ({ ...w, "2026-11": { BS1: 999, _ts: T } }) },
  "state:lohnabschluss": { regel: "Monat abgerechnet : zwei Personen desselben Monats = dieselbe Zeile", id: "2026-10",
    b: (w) => ({ ...w, "2026-10": { ...w["2026-10"], m2: T } }), a: (w) => ({ ...w, "2026-10": { ...w["2026-10"], m3: T } }) },
  "state:lohnfreigabe": { regel: "eine Freigabe je Person/Monat", id: "m3|2026-10",
    b: (w) => ({ ...w, "m3|2026-10": { status: "frei" } }), a: (w) => ({ ...w, "m3|2026-10": { status: "gesperrt" } }) },
  "state:lohnsonderfall": { regel: "ein Sonderfall je Schlüssel", id: "m3|2026-10-30",
    b: (w) => ({ ...w, "m3|2026-10-30": { art: "b" } }), a: (w) => ({ ...w, "m3|2026-10-30": { art: "a" } }) },
  "state:lohn": { regel: "keine Regel über Einträge (Lohndateien je id) : verschiedene Dateien bleiben beide", id: null,
    b: (w) => [...w, { id: "l-b", maId: "m3", monat: "2026-10" }], a: (w) => [...w, { id: "l-a", maId: "m3", monat: "2026-10" }] },
};

describe("D7 · Write-Skew : jede Regel über mehrere Einträge hält", () => {
  it("Inventar vollständig : jede Domäne hat ihre Regel-Bank", () => {
    expect(Object.keys(REGELN_BLOB).sort()).toEqual([...BKEYS].sort());
    expect(Object.keys(REGELN_ZEILE).sort()).toEqual([...ZKEYS].sort());
    expect(KERN_ROT_LISTE, "KERN v2c : nichts mehr erwartet rot").toEqual([]);
  });

  it.each(BKEYS)("(a) BLOB %s : Schalter EIN ändert nichts, die Regel hält (CAS des Schlüssels), die Tür nimmt den Schlüssel nicht", async (KEY) => {
    const R = REGELN_BLOB[KEY];
    const r = await start0(KEY, DN(KEY), true, FAELLE[KEY].w0());
    expect(await bSchreibt(KEY, R.b(FAELLE[KEY].w0())), "B (heute : ganzer Wert)").toHaveLength(1);
    G.protokoll.length = 0;
    const e = await S.sSet(KEY, R.a(r)).then(() => null, (x) => x);
    expect(tuer(KEY), "keine Zeilen-Tür").toEqual([]);
    expect(e && e.kollision, R.regel + " : A bekommt die Kollision · " + nachweis(e)).toBe(true);
    expect((await zeile(KEY)).wert, R.regel + " : nur B steht").toEqual(R.b(FAELLE[KEY].w0()));
    const tf = await admin("select public.kv_zeilen_setzen($1, '[]'::jsonb) r", [KEY]).then(() => null, (x) => String(x.message || x));
    if (ZEILE_A_KEYS.has(KEY)) {
      expect((await admin("select (public.kv_zeilen_domaene($1)).los l", [KEY]))[0].l, "Server : seit 01.11. am KERN (ZEILE-A) — Regel dort über die Wächter-Zeile, zeile-a-pglite").toBe("ZEILE-A");
      // E4 (433680) : unter AN nimmt die Tür den Schlüssel — der Client dieser Bühne meldet nur die D7-Domänen an
      // (d7Zeilen.js wie main.jsx), darum bleibt die Geste hier BLOB ; die Zeilen-Seite hält zeile-a-pglite.
      expect(tf === null || !/nicht angemeldet/.test(tf), "Server : angemeldet — die Tür weist den Schlüssel NICHT als unangemeldet ab (Antwort : " + tf + ")").toBe(true);
    } else expect(tf, "Server : Schlüssel nicht angemeldet").toMatch(/nicht angemeldet/);
  });

  // E4 (433680, 14.11.) : die AUS-Seite des Schlüssels schreib_zeile.<d> für die ZEILE-A-Domänen des D7-Loses,
  // azkeinstellungen eingeschlossen — AUS = der ganze Wert wie heute, die Tür sagt « aus ». (AN = Zeilen : zeile-a-pglite.)
  it.each(BKEYS.filter((k) => ZEILE_A_KEYS.has(k)))("(d) BLOB %s : Schalter AUS → der ganze Wert wie heute, die Tür sagt « aus »", async (KEY) => {
    const R = REGELN_BLOB[KEY];
    const r = await start0(KEY, DN(KEY), false, FAELLE[KEY].w0());
    G.protokoll.length = 0;
    await S.sSet(KEY, R.a(r));
    expect(ganz(KEY).length, "heute : der ganze Wert").toBeGreaterThan(0);
    expect(tuer(KEY), "keine Zeilen-Tür").toEqual([]);
    expect((await zeile(KEY)).wert, "der ganze Wert steht").toEqual(R.a(FAELLE[KEY].w0()));
    // KEIN .catch(… grund:"aus") : ein Fehler der Nutzlast dürfte nicht als « aus » durchgehen — unter AN
    // antwortet die Tür mit dem Text der leeren Änderungsliste, unter AUS mit dem Grund « aus » (gemessen).
    const tfAus = await admin("select public.kv_zeilen_setzen($1, '[]'::jsonb) r", [KEY]).then((rs) => rs[0].r, (x) => String(x.message || x));
    expect(tfAus && tfAus.grund, "Tür : « aus » weil der Schalter AUS ist, nicht wegen der Nutzlast (Antwort : " + JSON.stringify(tfAus) + ")").toBe("aus");
  });

  it.each(ZKEYS)("ZEILE %s : zwei Geräte gleichzeitig an der Regel-Zeile → genau eines, benannte Kollision", async (KEY) => {
    const R = REGELN_ZEILE[KEY];
    const D = D7_ZIELE[KEY].domaene;
    const r = await start(KEY, D, true, FAELLE[KEY].w0());
    expect((await bTuer(KEY, R.b(FAELLE[KEY].w0()))).ok, "B über die Tür").toBe(true);
    G.protokoll.length = 0;
    const e = await S.sSet(KEY, R.a(r)).then(() => null, (x) => x);
    expect(ganz(KEY), "kein Blob").toEqual([]);
    if (R.id === null) {   // keine Regel : beide bleiben
      expect(nachweis(e)).toBeNull();
      expect((await zeile(KEY)).wert).toEqual(R.a(R.b(FAELLE[KEY].w0())));
    } else {
      expect(e && e.kollision, R.regel + " · " + nachweis(e)).toBe(true);
      expect(e.zeilenKonflikt && e.zeilenKonflikt.id, "die Zeile ist benannt").toBe(R.id);
      expect((await zeile(KEY)).wert, R.regel + " : nur B steht").toEqual(R.b(FAELLE[KEY].w0()));
    }
    await zeilenParitaet(KEY);
  });
});

// ============================================================
//  R17 ③ GELD — Umbenennen hängt ALLE Sonderfälle/Freigaben mit dem Präfix des
//  alten Namens um (eine Regel über eine Menge von Zeilen) : BLOB-Geste, auch
//  bei EIN. Gleichzeitig legt B einen Sonderfall unter dem ALTEN Namen an →
//  Kollision für A, nichts still verloren.
// ============================================================
describe("D7 · R17 : Umhängen beim Umbenennen bleibt BLOB-Geste", () => {
  it.each([["state:lohnsonderfall", "sonderfaelleUmhaengen", (n) => n + "|2026-11-02", (alt) => ({ art: "b", name: alt })],
           ["state:lohnfreigabe", "freigabenUmhaengen", (n) => "2026-11|" + n, () => ({ status: "frei" })]])(
    "%s : Umbenennen + gleichzeitig ein Eintrag unter dem alten Namen → Kollision, kein stiller Verlust", async (KEY, fnName, schluessel, wert) => {
    const SN = await import("../../modules/lohn/sonderfallNamen.js");
    const { namensSchluessel } = await import("../../lib/format.js");
    const { d7BlobGeste } = await import("../../lib/umzug/d7Zeilen.js");
    const alt = "Max Alt", neu = "Max Neu", a = namensSchluessel(alt);
    const w0 = { ...FAELLE[KEY].w0(), [schluessel(a).replace("2026-11-02", "2026-10-30").replace("2026-11|", "2026-10|")]: wert(alt) };
    const r = await start(KEY, D7_ZIELE[KEY].domaene, true, w0);
    const bNeu = { ...w0, [schluessel(a)]: wert(alt) };
    expect((await bTuer(KEY, bNeu)).ok, "B legt unter dem alten Namen an (Tür)").toBe(true);
    const um = SN[fnName](r, alt, neu);
    expect(um.zahl).toBe(1);
    G.protokoll.length = 0;
    const e = await d7BlobGeste(KEY, () => S.sSet(KEY, um.karte)).then(() => null, (x) => x);
    expect(tuer(KEY), "nicht über die Tür").toEqual([]);
    expect(e && e.kollision, "A : Kollision (CAS des ganzen Schlüssels) · " + nachweis(e)).toBe(true);
    expect((await zeile(KEY)).wert, "B steht, nichts verloren").toEqual(bNeu);
    // nach dem Neulesen hängt A beide um
    S._resetFuerTests && S._resetFuerTests();
    const frisch = await S.sGet(KEY, null, { frisch: true });
    const um2 = SN[fnName](frisch, alt, neu);
    expect(um2.zahl).toBe(2);
    expect(await d7BlobGeste(KEY, () => S.sSet(KEY, um2.karte)).then(() => null, (x) => nachweis(x))).toBeNull();
    expect(Object.keys((await zeile(KEY)).wert).filter((k) => k.includes(namensSchluessel(neu)))).toHaveLength(2);
  });
});
