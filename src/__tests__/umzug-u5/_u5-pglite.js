// ============================================================
//  K1-UMZUG-U5 (31.10.2026, Koordinator #43 6541726201, Deploy « KV-PLAN
//  Étape 6 ») — gemeinsames Dekor der drei Kraftstoff-Bänke (fuelreq,
//  tankbelegzuordnung, fuelwk). PGlite, ALLE Migrationen, Spiegel an ;
//  Browser = echtes supabase.js + storage.js gegen die PostgREST-Nachbildung
//  (w4/_pglite-rest.js). Gerät B ruft die Tür direkt, mit seinen Rechten.
//  Eine Bank-Datei je Domäne ; dieses Dekor stellt nur den Aufbau.
//  ERFUNDENE DATEN.
// ============================================================
import { vi } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { G } from "../w4/_pglite-rest.js";

export { G };
// die Tür des gemeinsamen KERNS (K1-UMZUG-U1) und ihr Schalter je Domäne
export const TUER = "kv_zeilen_setzen";
export const TUER_SIG = "(text, jsonb, jsonb)";   // KERN v2 : p_entfernen (default null)
export const EIN = "ein";
export const schalterName = (d) => "schreib_zeile." + d;

export const A = "00000000-0000-4000-8000-000000005a01";   // Disposition, Gerät A (Browser)
export const B = "00000000-0000-4000-8000-000000005b02";   // Disposition, Gerät B
export const MA = "00000000-0000-4000-8000-000000005c03";  // Mitarbeiter (liest seine Part)

export const FK = "state:fuelreq", TK = "state:tankbelegzuordnung", WK = "state:fuelwk";

export const roh = async (text, p) => (await G.db.query(text, p)).rows;
import { ruhe as stilleRuhe } from "../_stille.js"; export const ruhe = stilleRuhe;   // LOT H : le silence réel de l'app, au plus la seconde d'avant (40 × 25 ms)
export const admin = async (text, p) => {
  await ruhe(); await G.db.exec("reset role"); await G.db.query("select set_config('request.jwt.claims', '', false)");
  return p ? (await G.db.query(text, p)).rows : G.db.exec(text);
};
export const zeile = async (key) => {
  const r = await roh("select value, version from public.app_state where key = $1", [key]);
  return { wert: JSON.parse(r[0].value), text: r[0].value, v: Number(r[0].version) };
};
export const tuer = (key) => G.protokoll.filter((p) => p.rpc === TUER && (!key || p.key === key));
// eine Schreibung des GANZEN Werts : REST auf app_state oder eine der Ganz-Wert-Türen
export const ganz = (key) => G.protokoll.filter((p) =>
  ((p.tabelle === "app_state" && p.op !== "select") || ["app_state_eigen_schreiben", "app_state_setzen_mit_entfernen"].includes(p.rpc))
  && (!p.key || p.key === key));
export const alsText = (z) => z.map((x) => ({ ...x, neu: x.neu == null ? null : JSON.stringify(x.neu) }));

export async function alsKonto(sub, fn) {
  await ruhe();
  await G.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await G.db.exec("set role authenticated");
  try { return await fn(); } finally { await G.db.exec("reset role"); await G.db.query("select set_config('request.jwt.claims', '', false)"); }
}
/** Gerät B (oder ein anderes Konto) : die Tür direkt. Fehlt sie, { fehler }. */
export const tuerB = (key, zl, _basis, sub = B) => alsKonto(sub, async () => {   // _basis : der KERN prüft je Zeile (alt), nicht die Version des Schlüssels
  try { return (await roh(`select public.${TUER}($1, $2::jsonb) r`, [key, JSON.stringify(alsText(zl))]))[0].r; }
  catch (e) { return { fehler: e.code || e.message }; }
});

export const U = { S: null, SP: null, BF: null, KR: null };
export const zeilenParitaet = async (d) => (await admin("select public.kv_zeilen_paritaet($1) p", [d]))[0].p;
export const rueckfuellen = async (d, an) => (await admin("select public.kv_zeilen_rueckfuellen($1, $2) r", [d, an]))[0].r;
export async function schalter(karte) {
  U.BF._readFromFuerBank(karte);   // die Karte DIESES Browsers ; der Server liest app_config
  await admin(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
     on conflict (key) do update set value = excluded.value`, [JSON.stringify(karte || {})]);
}
/** Neuer Stand am Server, Browser vergisst alles und liest frisch. */
export async function frisch(key, wert) {
  await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [JSON.stringify(wert), key]);
  await admin("delete from public.kv_zeilen where schluessel = $1", [key]);   // frischer Stand : keine Zeilen eines früheren Falls (KERN v2 ⑥ prüft Zeile gegen KV)
  U.S._resetFuerTests && U.S._resetFuerTests();
  window.storage && window.storage._zeileFuerBank && window.storage._zeileFuerBank();
  window.storage && window.storage._eintragFuerBank && window.storage._eintragFuerBank();
  return U.S.sGet(key, null, { frisch: true });
}
export const paritaet = async (d) => (await admin("select public.kv_lese_paritaet($1, false) p", [d]))[0].p;

/** Aufbau : Datenbank, Konten, Startwerte der drei Schlüssel, Browser. */
export async function aufbauen(start) {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await roh(`insert into public.mitarbeiter (name, source_key) values ('Probe Person', 'u5-ma')`);
  for (const [id, mail] of [[A, "a@u5.test"], [B, "b@u5.test"]]) {
    await roh("insert into auth.users (id, email) values ($1, $2)", [id, mail]);
    await roh("insert into public.profiles (id, email, role, drole) values ($1, $2, 'disposition', 'master')", [id, mail]);
  }
  await roh("insert into auth.users (id, email) values ($1, 'ma@u5.test')", [MA]);
  await roh("insert into public.profiles (id, email, role, mitarbeiter_id, name) values ($1, 'ma@u5.test', 'mitarbeiter', 'u5-ma', 'Probe Person')", [MA]);
  await roh(`insert into public.app_config (key, value) values ('kv_spiegel', '{"fuelreq":"an","tankbelegzuordnung":"an","fuelwk":"an"}'::jsonb)
             on conflict (key) do update set value = excluded.value`);
  for (const [k, w] of Object.entries(start)) await roh("insert into public.app_state (key, value, version) values ($1, $2, 1)", [k, JSON.stringify(w)]);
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
  U.SP = await import("../../supabase.js");
  U.S = await import("../../lib/storage.js");
  U.S.setDemo(false);
  U.BF = await import("../../data/backendFlag.js");
  U.KR = await import("../../modules/kraftstoff/repository.js");   // wie in der App (App.jsx lädt es statisch) : meldet die Kraftstoff-Domänen an
  await ruhe();   // die dynamischen Importe am Ende von supabase.js
  return U;
}
/** Abnahme ① + Anmeldung Client = Server (Spezifikation gleich). */
export async function abnahme(expect, D, grepMuster) {
  const src = path.join(process.cwd(), "src");
  expect(umgehungen(src, grepMuster)).toEqual([]);
  const repo = fs.readFileSync(path.join(src, "modules", "kraftstoff", "repository.js"), "utf8");
  expect(repo).toMatch(/import "\.\/schreibZeile\.js";/);
  const st = fs.readFileSync(path.join(src, "lib", "storage.js"), "utf8");
  expect(st, "die Tür steht im Kopf von sSet").toMatch(/export async function sSet\([^\n]*zeilenTuerZu\(key\)/);
  const M = await import("../../modules/kraftstoff/schreibZeile.js");
  const c = M.KRAFTSTOFF_ZEILEN.find((x) => x.domaene === D);
  expect(c, D + " ist im Client angemeldet").toBeTruthy();
  const srv = (await admin("select muster, spec from public.kv_zeilen_domaenen where domaene = $1", [D]))[0];
  expect(srv, D + " ist am Server angemeldet").toBeTruthy();
  expect(srv.muster).toBe(c.re.source);
  expect(srv.spec.map((s) => [s.teil, s.form, (s.pfad || [])[0] ?? null])).toEqual(c.teile.map((s) => [s.teil, s.form, s.pfad || null]));
}
/** (h) Ein Browser, der « en part » liest (Mitarbeiter), bleibt mit Schalter EIN beim heutigen Weg. */
export async function teilLeser(expect, D, KEY, W0, neuId, neuWert) {
  await schalter({ [schalterName(D)]: EIN });
  const w = await frisch(KEY, W0());
  const vorher = window.storage.alsTeilGelesen;
  window.storage.alsTeilGelesen = (k) => k === KEY;
  try {
    G.protokoll.length = 0;
    const neu = typeof neuId === "function" ? neuId(w) : { ...w, [neuId]: neuWert };
    await U.S.sSet(KEY, neu);
    expect(tuer(KEY), "Part-Leser : keine Tür").toEqual([]);
    expect(ganz(KEY).length).toBe(1);
    expect((await zeile(KEY)).text).toBe(JSON.stringify(neu));
  } finally { window.storage.alsTeilGelesen = vorher; }
}
export async function abbauen() { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); }

/** Abnahme Deploy ① : Zeilen einer Quelldatei, die den Schlüssel an der Tür vorbei schreiben. */
export function umgehungen(src, muster) {
  const dateien = [];
  const lauf = (d) => { for (const n of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, n.name);
    if (n.isDirectory()) { if (n.name !== "__tests__" && n.name !== "diagnose") lauf(p); }
    else if (/\.(js|jsx|mjs)$/.test(n.name) && !/\.test\./.test(n.name)) dateien.push(p);
  } };
  lauf(src);
  const aus = [];
  for (const f of dateien) {
    fs.readFileSync(f, "utf8").split("\n").forEach((z, i) => {
      if (!muster.test(z)) return;
      if (/setTeil|setMitEntfernen|app_state_setzen_mit_entfernen|from\(["']app_state["']\)\.(update|upsert|insert)/.test(z)) aus.push(path.relative(process.cwd(), f) + ":" + (i + 1));
    });
  }
  return aus;
}

/** Die Bank einer Domäne mit Wurzel-Objekt (teil "", eine Zeile je Mitglied) :
 *  tankbelegzuordnung (Beleg → Zuordnung), fuelwk (Woche → Berechnung).
 *  (a)–(g) wie fuelreq ; `zeilenSql` liest die Zeilen der Domäne (id, daten). */
export function objektDomaeneBank({ it, expect, D, KEY, W0, neuId, neuWert, aendern, zeilenSql, nachbarKey, nachbarNeu, migMuster, grepMuster }) {
  const AN = { [schalterName(D)]: EIN };
  const zeilen = async () => Object.fromEntries((await admin(zeilenSql, [KEY])).map((z) => [z.id, z.daten]));
  const ids = () => Object.keys(W0());
  it("Manifest : eine NEUE Migration nennt " + D + ", Schalter, Rollback ; kein Recht, keine Daten", () => {
    const dir = path.join(process.cwd(), "supabase", "migrations");
    const mig = fs.readdirSync(dir).filter((f) => migMuster.test(f));
    expect(mig, "Migration " + migMuster + " fehlt").toHaveLength(1);
    const sql = fs.readFileSync(path.join(dir, mig[0]), "utf8");
    for (const s of ["MANIFEST", "ROLLBACK", schalterName(D), KEY]) expect(sql).toContain(s);
    const code = sql.split("\n").filter((z) => !/^\s*--/.test(z)).join("\n");
    expect(code).not.toMatch(/role_permissions|create policy|alter policy|(insert into|update|delete from) public\.app_config/i);
    expect(code).not.toMatch(/(insert into|update|delete from) public\.(app_state|kraftstoff_kv_eintraege|kraftstoff_wochen)\b/i);
  });

  it("(a) zwei Geräte, dieselbe Version, VERSCHIEDENE Einträge → beide bleiben, 0 Kollisionen, kein ganzer Wert", async () => {
    await schalter(AN);
    const w = await frisch(KEY, W0());
    const { v } = await zeile(KEY);
    const [i1, i2] = ids();
    const vonB = aendern(w[i2], "B");
    expect(await tuerB(KEY, [{ teil: "", id: i2, alt: w[i2], neu: vonB }], v)).toMatchObject({ ok: true, version: v + 1 });
    G.protokoll.length = 0;
    const vonA = aendern(w[i1], "A");
    await U.S.sSet(KEY, { ...w, [i1]: vonA, [neuId]: neuWert });
    expect(tuer(KEY).map((p) => p.status)).toEqual([200]);
    expect(ganz(KEY), "keine Schreibung des ganzen Werts").toEqual([]);
    const z = await zeile(KEY);
    expect(z.v).toBe(v + 2);
    expect(z.wert).toEqual({ ...W0(), [i1]: vonA, [i2]: vonB, [neuId]: neuWert });
    const gelesen = await U.S.sGet(KEY, null);   // FEHLER 100 (KERN v2h, v2c⑤) : die nächste Geste baut auf DIESER Lesung (ihren Knoten), nicht auf der Bank-Abfrage z.wert
    expect(gelesen, "nach cas fiche neu gelesen").toEqual(z.wert);
    const t = await zeilen();
    expect(t[i1]).toEqual(vonA);
    expect(t[i2]).toEqual(vonB);
    expect(t[neuId]).toEqual(neuWert);
    G.protokoll.length = 0;
    const nochmal = aendern(gelesen[neuId], "A2");
    await U.S.sSet(KEY, { ...gelesen, [neuId]: nochmal });
    expect(tuer(KEY)).toHaveLength(1);
    expect(ganz(KEY)).toEqual([]);
    expect((await zeile(KEY)).wert[i2]).toEqual(vonB);
    expect((await zeilen())[neuId]).toEqual(nochmal);
    // Gegenprobe (KERN v2c⑤ / Deploy c1b) : ein Wert aus der Bank-Abfrage (kein gelesener Knoten) geht als ganzer Wert mit CAS, nichts verloren
    await U.S.sGet(KEY, null);
    G.protokoll.length = 0;
    const roh2 = (await zeile(KEY)).wert, dritt = aendern(roh2[neuId], "A3");
    await U.S.sSet(KEY, { ...roh2, [neuId]: dritt });
    expect({ tuer: tuer(KEY).length, ganz: ganz(KEY).length }).toEqual({ tuer: 0, ganz: 1 });
    expect((await zeile(KEY)).wert).toEqual({ ...roh2, [neuId]: dritt });
  });

  it("(b) zwei Geräte, DERSELBE Eintrag → Kollision erkannt und genannt, nichts überschrieben, kein Rückfall", async () => {
    await schalter(AN);
    const w = await frisch(KEY, W0());
    const { v } = await zeile(KEY);
    const [i1, i2] = ids();
    const vonB = aendern(w[i1], "B");
    expect(await tuerB(KEY, [{ teil: "", id: i1, alt: w[i1], neu: vonB }], v)).toMatchObject({ ok: true });
    const vorher = await zeile(KEY);
    const zVorher = await zeilen();
    G.protokoll.length = 0;
    const e = await U.S.sSet(KEY, { ...w, [i1]: aendern(w[i1], "A") }).then(() => null, (x) => x);
    expect(e && e.kollision, String(e)).toBe(true);
    expect(tuer(KEY).map((p) => p.status)).toEqual([200]);
    expect(ganz(KEY), "kein Rückfall auf den ganzen Wert").toEqual([]);
    expect(await zeile(KEY)).toEqual(vorher);
    expect(await zeilen()).toEqual(zVorher);
    const r = await tuerB(KEY, [{ teil: "", id: i2, alt: w[i2], neu: aendern(w[i2], "x") }, { teil: "", id: i1, alt: w[i1], neu: aendern(w[i1], "y") }], v);
    expect(r).toMatchObject({ ok: false, grund: "konflikt", id: i1 });
    expect(await zeile(KEY)).toEqual(vorher);
    expect(await tuerB(KEY, [{ teil: "", id: "neu-9", alt: null, neu: neuWert }], vorher.v)).toMatchObject({ ok: true });
    expect(await tuerB(KEY, [{ teil: "", id: "neu-9", alt: null, neu: aendern(neuWert, "z") }], vorher.v)).toMatchObject({ ok: false, grund: "konflikt", id: "neu-9" });
    expect((await zeile(KEY)).wert["neu-9"]).toEqual(neuWert);
  });

  it("(c) zwei Domänen gleichzeitig : " + D + " je Zeile, " + nachbarKey + " ganz → keine Wechselwirkung", async () => {
    await schalter(AN);
    const w = await frisch(KEY, W0());
    const f = await zeile(KEY), n = await zeile(nachbarKey);
    const [i1] = ids();
    const neuN = JSON.stringify(nachbarNeu(n.wert));
    const [x, y] = await Promise.all([
      tuerB(KEY, [{ teil: "", id: i1, alt: w[i1], neu: aendern(w[i1], "c") }], f.v),
      alsKonto(B, async () => (await roh("update public.app_state set value = $2, version = version + 1 where key = $1 and version = $3 returning version", [nachbarKey, neuN, n.v])).length),
    ]);
    expect(x).toMatchObject({ ok: true, version: f.v + 1 });
    expect(y).toBe(1);
    expect((await zeile(nachbarKey)).text).toBe(neuN);
    expect((await zeile(KEY)).wert[i1]).toEqual(aendern(w[i1], "c"));
    expect(Object.keys(await zeilen()).sort()).toEqual(ids().sort());
  });

  it("(d) Schalter AUS → heutiger Weg zeichengleich, Tür wird nicht gerufen und schreibt selbst nichts", async () => {
    for (const karte of [{}, { [schalterName(D)]: "aus" }, { [schalterName(D)]: "an" }, { [schalterName(D)]: "EIN" }, { [D + ":cas"]: "eintrag" }]) {
      await schalter(karte);
      const w = await frisch(KEY, W0());
      const { v } = await zeile(KEY);
      const [i1] = ids();
      expect(await tuerB(KEY, [{ teil: "", id: i1, alt: w[i1], neu: aendern(w[i1], "d") }], v)).toMatchObject({ ok: false, grund: "aus" });
      expect((await zeile(KEY)).v).toBe(v);
      G.protokoll.length = 0;
      const neu = { ...w, [neuId]: neuWert };
      await U.S.sSet(KEY, neu);
      expect(tuer(KEY), JSON.stringify(karte)).toEqual([]);
      expect(ganz(KEY).map((p) => [p.op, p.status])).toEqual([["update", 200]]);
      expect((await zeile(KEY)).text).toBe(JSON.stringify(neu));
    }
  });

  it("(e) Parität : Zeilen = KV-Kopie nach Rückfüllen, Anlegen, Ändern und Entfernen", async () => {
    await schalter(AN);
    const w = await frisch(KEY, W0());
    const { v } = await zeile(KEY);
    const [i1, i2] = ids();
    await admin("delete from public.kv_zeilen where domaene = $1", [D]);
    // Runbook Deploy : Vorschau zählt und schreibt nichts, dann Rückfüllen, dann Abgleich
    expect(await rueckfuellen(D, false)).toMatchObject({ angewendet: false, gelesen: ids().length, neu: ids().length, bereits: 0 });
    expect((await zeilenParitaet(D)).fehlen_in_zeilen).toBe(ids().length);
    expect(await rueckfuellen(D, true)).toMatchObject({ angewendet: true, neu: ids().length });
    expect(await zeilenParitaet(D)).toMatchObject({ kv_eintraege: ids().length, gleich: ids().length, abweichend: 0, fehlen_in_zeilen: 0 });
    const r = await tuerB(KEY, [{ teil: "", id: neuId, alt: null, neu: neuWert }, { teil: "", id: i1, alt: w[i1], neu: aendern(w[i1], "e") }, { teil: "", id: i2, alt: w[i2], neu: null }], v);
    expect(r).toMatchObject({ ok: true, version: v + 1 });
    const t = await zeilen();
    expect(t[neuId]).toEqual(neuWert);
    expect(t[i1]).toEqual(aendern(w[i1], "e"));
    expect(t[i2]).toBeUndefined();
    expect((await zeile(KEY)).wert).toEqual({ [i1]: aendern(w[i1], "e"), [neuId]: neuWert });
    expect(await zeilenParitaet(D)).toMatchObject({ kv_eintraege: 2, gleich: 2, abweichend: 0, fehlen_in_zeilen: 0 });
    // die entfernte Zeile bleibt mit Version, ihr Inhalt ist « gelöscht » (KERN : daten = JSON null ; kv_zeilen_paritaet zählt sie in `zeilen` mit — Befund an U1)
    const weg = await admin("select daten, version from public.kv_zeilen where domaene = $1 and eintrag_id = $2", [D, i2]);
    expect(weg).toHaveLength(1);
    expect(weg[0].daten).toBeNull();
    expect(Number(weg[0].version)).toBe(2);
    const p = await paritaet(D);
    expect(p).toMatchObject({ abweichend: 0, unlesbar: 0 });
    expect(p.fehlt ?? 0).toBe(0);
    expect(p.ueberzaehlig ?? 0).toBe(0);
  });

  it("(f) Rechte : Mitarbeiter → nichts geschrieben ; anon ohne Zugang ; INVOKER", async () => {
    await schalter(AN);
    const w = await frisch(KEY, W0());
    const vor = await zeile(KEY);
    const [i1] = ids();
    const r = await tuerB(KEY, [{ teil: "", id: i1, alt: w[i1], neu: aendern(w[i1], "f") }], vor.v, MA);
    expect(r.ok === true, JSON.stringify(r)).toBe(false);
    expect(await zeile(KEY)).toEqual(vor);
    const anon = await admin(`select has_function_privilege('anon', 'public.${TUER}${TUER_SIG}', 'execute') a`, []);
    expect(anon[0]).toEqual({ a: false });
    const def = await admin("select prosecdef from pg_proc where proname = $1", [TUER]);
    expect(def.map((x) => x.prosecdef)).toEqual([false]);
  });

  it("(g) Abnahme Deploy ① : kein Schreibweg auf " + KEY + " an der Tür vorbei ; angemeldet wie am Server", async () => {
    await abnahme(expect, D, grepMuster);
  });

  it("(h) Part-Leser (Mitarbeiter) : mit Schalter EIN bleibt sein Schreiben beim heutigen Weg", async () => {
    await teilLeser(expect, D, KEY, W0, neuId, neuWert);
  });
}
