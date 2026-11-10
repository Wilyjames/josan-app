// ============================================================
//  K1-UMZUG-U4 · 31.10.2026 — state:material, JEDE EINHEIT IHRE ZEILE.
//  Auftrag : Koordinator #43 6541726201 (Inhaber-Wortlaut dort zitiert),
//  Verteilung #43 6541892984, Plan docs/DOMAENEN/BAUPLAN.md (U4) auf
//  docs/domaenen @ 12771da99. Deploy-Messung #43 6541757205 : der Client
//  schreibt den GANZEN Wert state:material ; 31 MA-Schreibungen verweigert
//  (BEFUND #43 6541398645, die enge Rückgabe-Tür von K1-MATERIAL-FIX-2 ist
//  hier gemergt).
//
//  AUFBAU wie src/__tests__/k1/material-rueckgabe-einreichen-pglite.test.js :
//  PGlite mit ALLEN Migrationen, supabase.js + storage.js + der echte
//  materialRepository. Zwei Lager-Konten (Mona, Lena) auf zwei Geräten,
//  ein MA-Konto (Berta). DATEN ERFUNDEN.
//
//  Die Tür : rpc material_zeilen_schreiben(p_aenderungen, p_version) —
//  [{teil, id, alt, neu}] ; `alt` = die Einheit, wie das Gerät sie bei
//  p_version gelesen hat (null = neu), `neu` = JSON-Text (null = entfernen).
//  Schalter read_from["material:schreib_zeile"] = "an", Standard AUS.
//
//  (a) zwei Geräte, zwei VERSCHIEDENE Einheiten, beide auf derselben gelesenen
//      Version : beide bleiben, 0 Kollisionen (Tür und Repository).
//  (b) zwei Geräte, DIESELBE Einheit : Konflikt erkannt, nichts still verloren
//      (die Tür schreibt nichts und nennt teil/id ; das Repository nennt die
//      Kollision wie heute).
//  (c) material und eine zweite Domäne gleichzeitig : keine Wechselwirkung.
//  (d) Schalter AUS : die Tür schreibt nichts ; das Repository schreibt wie
//      heute den ganzen Wert und ruft die Tür nicht.
//  (e) Parität : material_kv_eintraege = KV-Kopie (kv4_paritaet 0/0/0).
//  (f) Rechte unverändert : das MA-Konto ändert über die Tür nichts.
//  r363.7.1 (K1-BAU-U4E) : die Tür-Fälle (a)(b)(c)(e)(f) laufen auf den 4 Zeilen-Teilen
//  der engen Anmeldung (20261031560200) ; Regel-Teile an der Tür = 22023.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__k1U4Rest || (globalThis.__k1U4Rest = await import("../w4/_pglite-rest.js"));
  const mod = m.supabaseModul();
  return { ...mod, createClient: (...a) => { const c = mod.createClient(...a);
    return new Proxy(c, { get(t, k) {
      // DAS RENNEN (Write-Skew) : ein Gerät hat gelesen, BEVOR das andere schrieb, und schreibt danach. `__u4Merken = sub`
      // hält die nächste Lesung dieses Kontos fest, `__u4Alt = sub` gibt sie ihm während seiner Geste wieder (sie rechnet darauf).
      if (k === "rpc") return (name, args) => {
        const sub = m.G.sub, lesen = /^kv_tabellen_lesen/.test(String(name));
        if (lesen && globalThis.__u4Alt === sub && globalThis.__u4Lesung) return Promise.resolve(globalThis.__u4Lesung);
        const q = t.rpc(name, args);
        if (lesen && globalThis.__u4Merken === sub) return Promise.resolve(q).then((r) => { globalThis.__u4Lesung = r; globalThis.__u4Merken = null; return r; });
        return q;
      };
      return t[k]; } }); } };
});
const { G } = globalThis.__k1U4Rest || (globalThis.__k1U4Rest = await import("../w4/_pglite-rest.js"));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

const MONA_U = "00000000-0000-4000-8000-0000a4b40001";
const LENA_U = "00000000-0000-4000-8000-0000a4b40002";
const BERTA_U = "00000000-0000-4000-8000-0000a4b40003";
const KEY = "state:material";
const ANDERE = "state:notation";
const TUER = "kv_zeilen_setzen";   // KERN U1 (20261031171000) — keine zweite Tür (Koordinator #43 6541948404)
const SCHALTER = "schreib_zeile.material";   // KERN U1 : read_from["schreib_zeile.<d>"] = "ein", Standard AUS
const BS = "Musterstadt";
import { ruhe as stilleRuhe } from "../_stille.js"; const ruhe = stilleRuhe;   // LOT H : le silence réel de l'app, au plus la seconde d'avant (40 × 25 ms)
const admin = async (text, p) => {
  await ruhe(); await G.db.exec("reset role");
  await G.db.query("select set_config('request.jwt.claims', '', false)");
  return (await G.db.query(text, p)).rows;
};
/** Eine Abfrage als angemeldetes Konto, wie PostgREST sie fährt. */
const als = async (sub, text, p) => {
  await ruhe();
  await G.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await G.db.exec("set role authenticated");
  try { return { rows: (await G.db.query(text, p)).rows, fehler: null }; }
  catch (e) { return { rows: null, fehler: { code: e.code, message: String(e.message || e) } }; }
  finally { await G.db.exec("reset role"); }
};
const zeile = async (k = KEY) => (await admin("select value, version from public.app_state where key = $1", [k]))[0];
const server = async (k = KEY) => JSON.parse((await zeile(k)).value);
/** Die Tür, als Konto `sub`. Antwort : das jsonb der Tür, oder { fehler }. */
const tuer = async (sub, aenderungen, version) => {
  void version;   // der KERN prüft je Zeile (alt), nicht die Version des Schlüssels
  const r = await als(sub, `select public.${TUER}($1, $2::jsonb) as a`, [KEY, JSON.stringify(aenderungen)]);
  return r.fehler ? { fehler: r.fehler } : r.rows[0].a;
};
const t = (x) => JSON.stringify(x);
const JETZT = Date.now();
const vor = (tage) => new Date(JETZT - tage * 86400000).toISOString();

const START = () => ({
  inventar: [
    { id: "art-sh2", name: "Sh2 Schutzhaltscheibe", kategorie: "Signale", einheit: "Stück", bestand: 10, mindest: 2, preis: 40, standort: "Regal 1", notiz: null, createdAt: vor(60) },
    { id: "art-fern", name: "Funkgerät", kategorie: "Kommunikation", einheit: "Stück", bestand: 6, mindest: 1, preis: 300, standort: "Regal 2", notiz: null, createdAt: vor(60) },
    { id: "art-lampe", name: "Warnleuchte", kategorie: "Sicherung", einheit: "Stück", bestand: 5, mindest: 1, preis: 80, standort: "Regal 3", notiz: null, createdAt: vor(60) },
  ],
  bewegungen: [
    { id: "b-berta-sh2", artikelId: "art-sh2", typ: "ausgabe", menge: 4, baustelle: BS, wer: "Mona Lager", empfaenger: "Berta Muster", empfaengerId: "ma-berta", einheitNr: null, ts: vor(20) },
  ],
  rueckgaben: [], verbrauch: [], nichtErhalten: [],
  vorschlagEntscheidungen: { "art-sh2|nachbestellen": { status: "abgelehnt", wer: "Mona Lager", ts: vor(5) } },
  qrEinzelKategorien: {}, geloeschteStammdaten: [],
  baustellenQr: { musterstadt: { baustelle: BS, token: "bsqr-u4-1", erzeugtAm: vor(2), alt: [] } },
  audit: [{ id: "a-1", aktion: "ausgabe_gebucht", zielId: "b-berta-sh2", wer: "Mona Lager", ts: vor(20) }],
});
const NOTATION = () => ({ eintraege: [{ id: "n-1", text: "Notiz", ts: vor(3) }] });

async function zuruecksetzen() {
  await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [t(START()), KEY]);
  await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [t(NOTATION()), ANDERE]);
}
async function schalter(an) {
  await admin(`update public.app_config set value = case when $1 then coalesce(value, '{}'::jsonb) || jsonb_build_object($2::text, 'ein')
                 else coalesce(value, '{}'::jsonb) - $2::text end where key = 'read_from'`, [an, SCHALTER]);
}

// ------------------------------------------------------------
//  Geräte : jedes behält SEIN window, SEINEN localStorage, SEINE Module.
// ------------------------------------------------------------
const lsMaps = new Map();
async function geraet(sub, akteur) {
  vi.resetModules();
  G.sub = sub;
  if (!lsMaps.has(sub)) lsMaps.set(sub, new Map());
  const ls = lsMaps.get(sub);
  const lsObj = { getItem: (k) => (ls.has(k) ? ls.get(k) : null), setItem: (k, v) => ls.set(k, String(v)),
    removeItem: (k) => ls.delete(k), key: (i) => [...ls.keys()][i] ?? null, get length() { return ls.size; } };
  const win = { addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => true,
    location: { search: "", hostname: "localhost" }, localStorage: lsObj };
  vi.stubGlobal("localStorage", lsObj);
  vi.stubGlobal("navigator", { onLine: true });
  vi.stubGlobal("window", win);
  await import("../../supabase.js");
  await ruhe();
  const S = await import("../../lib/storage.js");
  S.setDemo(false);
  (await import("../../lib/verlauf.js")).setVerlaufAkteur(akteur);
  const F = await import("../../data/backendFlag.js");
  const M = (await import("../../modules/material/repository.js")).materialRepository;
  const d = { S, M, F, win, lsObj, sub, akteur };
  d.an = () => { G.sub = sub; vi.stubGlobal("window", win); vi.stubGlobal("localStorage", lsObj); return d; };
  return d;
}
const mona = () => geraet(MONA_U, { name: "Mona Lager", drole: "material" });
const lena = () => geraet(LENA_U, { name: "Lena Lager", drole: "material" });
/** Ganze-Wert-Schreibungen des Clients auf state:material (der Blob) und Kollisionen (CAS 0 Zeilen). */
const blob = () => G.protokoll.filter((p) => p.tabelle === "app_state" && p.key === KEY && ["update", "upsert", "insert"].includes(p.op));
const kollisionen = () => blob().filter((p) => p.op === "update" && p.status === 200 && p.zeilen === 0);
const tuerRufe = () => G.protokoll.filter((p) => p.rpc === TUER);

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await admin("insert into auth.users (id, email) values ($1, 'mona@u4.test'), ($2, 'lena@u4.test'), ($3, 'berta@u4.test')", [MONA_U, LENA_U, BERTA_U]);
  await admin("insert into public.profiles (id, email, role, drole) values ($1, 'mona@u4.test', 'material', 'material'), ($2, 'lena@u4.test', 'material', 'material')", [MONA_U, LENA_U]);
  await admin("insert into public.profiles (id, email, role, drole, mitarbeiter_id) values ($1, 'berta@u4.test', 'mitarbeiter', 'mitarbeiter', 'ma-berta')", [BERTA_U]);
  await admin("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
    [t({ mitarbeiter: [{ id: "ma-berta", name: "Berta Muster", email: "berta@u4.test" }] })]);
  await admin("insert into public.app_config (key, value) values ('kv_spiegel', '{\"material\":\"an\"}'::jsonb) on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value");
  await admin("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  // S1 (03.11.2026, 20261103180290 EIN) : le journal comme en PRODUCTION (read_from.verlauf = 'tables', porte
  // verlauf_anhaengen) — sous EIN le KV state:eventlog n'est plus lisible, donc plus écrivable, sans le menu Verlauf.
  await admin(`update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"verlauf":"tables"}'::jsonb where key = 'read_from'`);
  await admin("insert into public.app_state (key, value, version) values ($1, $2, 7) on conflict (key) do update set value = excluded.value, version = 7", [KEY, t(START())]);
  await admin("insert into public.app_state (key, value, version) values ($1, $2, 3) on conflict (key) do update set value = excluded.value, version = 3", [ANDERE, t(NOTATION())]);
  const { sqlFuer } = await import("../../../scripts/w4/lese-schalter.mjs");
  await admin(sqlFuer("schalten", "material", "dual"));
  await admin(sqlFuer("schalten", "material", "tables"));
  for (const m of ["warn", "log", "info"]) vi.spyOn(console, m).mockImplementation(() => {});
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

// ============================================================
//  DIE TÜR (Server) — zwei Konten auf derselben gelesenen Version
// ============================================================
describe("U4 material · die Zeilen-Tür am Server (Schalter AN)", () => {
  beforeAll(async () => { await zuruecksetzen(); await schalter(true);
    // Rückfüllen KV → Zeilen, wie Deploy es vor dem Einschalten fährt (KERN ⑤)
    await admin("select public.kv_zeilen_rueckfuellen('material', true)").catch(() => null); }, 120000);

  // r363.7.1 (K1-BAU-U4E, R27 A1) : die Anmeldung trägt nur noch die 4 Zeilen-Teile (20261031560200) — die
  // Tür-Fälle laufen auf diesen Teilen ; ein Regel-Teil an der Tür ist 22023 (Bank r3637-u4-material-anmeldung-eng).
  it("(a) zwei Geräte, zwei verschiedene Einheiten auf derselben Version : beide bleiben, 0 Kollisionen", async () => {
    const { version: v } = await zeile();
    const ra = await tuer(MONA_U, [
      { teil: "qrEinzelKategorien", id: "Signale", alt: null, neu: t(true) },
      { teil: "audit", id: "a-mona-1", alt: null, neu: t({ id: "a-mona-1", aktion: "qr_einzel_kategorie", zielId: "Signale", wer: "Mona Lager", ts: vor(0) }) },
    ], v);
    const rb = await tuer(LENA_U, [
      { teil: "vorschlagEntscheidungen", id: "art-fern|nachbestellen", alt: null, neu: t({ status: "angenommen", wer: "Lena Lager", ts: vor(0) }) },
      { teil: "audit", id: "a-lena-1", alt: null, neu: t({ id: "a-lena-1", aktion: "vorschlag_entschieden", zielId: "art-fern", wer: "Lena Lager", ts: vor(0) }) },
    ], v);
    expect(ra && ra.ok, `Mona : ${t(ra)}`).toBe(true);
    expect(rb && rb.ok, `Lena (gleiche gelesene Version) : ${t(rb)}`).toBe(true);
    const n = await server();
    expect(n.qrEinzelKategorien).toEqual({ Signale: true });
    expect(n.vorschlagEntscheidungen["art-fern|nachbestellen"].wer).toBe("Lena Lager");
    expect(n.audit.map((a) => a.id)).toEqual(["a-1", "a-mona-1", "a-lena-1"]);
    // nichts Fremdes verloren : die Regel-Teile bleiben
    expect(n.baustellenQr).toEqual(START().baustellenQr);
    expect(n.bewegungen).toEqual(START().bewegungen);
    expect(n.vorschlagEntscheidungen["art-sh2|nachbestellen"]).toEqual(START().vorschlagEntscheidungen["art-sh2|nachbestellen"]);
    expect((await zeile()).version).toBe(v + 2);
  }, 240000);

  it("(b) zwei Geräte, dieselbe Einheit : der zweite bekommt den Konflikt mit teil/id, nichts wird geschrieben, nichts still verloren", async () => {
    const { version: v } = await zeile();
    const K = "art-sh2|nachbestellen";
    const alt = (await server()).vorschlagEntscheidungen[K];
    const ra = await tuer(MONA_U, [{ teil: "vorschlagEntscheidungen", id: K, alt, neu: t({ ...alt, status: "angenommen", wer: "Mona Lager" }) }], v);
    expect(ra && ra.ok, t(ra)).toBe(true);
    const vorher = await zeile();
    const rb = await tuer(LENA_U, [{ teil: "vorschlagEntscheidungen", id: K, alt, neu: t({ ...alt, status: "zurueckgestellt", wer: "Lena Lager" }) },
      { teil: "audit", id: "a-lena-2", alt: null, neu: t({ id: "a-lena-2", aktion: "vorschlag_entschieden", zielId: "art-sh2", ts: vor(0) }) }], v);
    expect(rb && { ok: rb.ok, grund: rb.grund, teil: rb.teil, id: rb.id }, t(rb)).toEqual({ ok: false, grund: "konflikt", teil: "vorschlagEntscheidungen", id: K });
    const nachher = await zeile();
    expect(nachher.version, "der Konflikt schreibt nichts").toBe(vorher.version);
    expect(nachher.value).toBe(vorher.value);
    expect((await server()).vorschlagEntscheidungen[K].status, "Monas Wert bleibt").toBe("angenommen");
    // ein Anlegen derselben id durch zwei Geräte ist ebenfalls ein Konflikt
    const neu = { id: "a-doppelt", aktion: "notiz", wer: "Mona Lager", ts: vor(0) };
    const v2 = (await zeile()).version;
    expect((await tuer(MONA_U, [{ teil: "audit", id: neu.id, alt: null, neu: t(neu) }], v2)).ok).toBe(true);
    const r2 = await tuer(LENA_U, [{ teil: "audit", id: neu.id, alt: null, neu: t({ ...neu, wer: "Lena Lager" }) }], v2);
    expect(r2 && r2.grund).toBe("konflikt");
    expect((await server()).audit.filter((b) => b.id === "a-doppelt").map((b) => b.wer)).toEqual(["Mona Lager"]);
  }, 240000);

  it("(c) material und eine zweite Domäne gleichzeitig : keine Wechselwirkung", async () => {
    const m0 = await zeile(), n0 = await zeile(ANDERE);
    // verschränkt auf EINER Verbindung (PGlite) : beide lesen, die zweite Domäne schreibt, dann material auf seinem Stand
    const rn = await admin("update public.app_state set value = $1, version = version + 1 where key = $2 and version = $3 returning version",
      [t({ eintraege: [...NOTATION().eintraege, { id: "n-2", text: "Zweite", ts: vor(0) }] }), ANDERE, n0.version]);
    const rm = await tuer(MONA_U, [{ teil: "qrEinzelKategorien", id: "Sicherung", alt: null, neu: t(true) }], m0.version);
    expect(rm && rm.ok, t(rm)).toBe(true);
    expect(rn.length, "die zweite Domäne geschrieben").toBe(1);
    expect((await zeile()).version).toBe(m0.version + 1);
    expect((await zeile(ANDERE)).version).toBe(n0.version + 1);
    expect((await server(ANDERE)).eintraege.map((e) => e.id)).toEqual(["n-1", "n-2"]);
    expect((await server()).qrEinzelKategorien.Sicherung).toBe(true);
  }, 240000);

  it("(e) Parität : die Zeilen von material_kv_eintraege sind die KV-Kopie (fehlt/überzählig/abweichend = 0)", async () => {
    const spec = (await admin("select spec from public.kv_lese_quellen where domaene = 'material'"))[0].spec;
    const p = (await admin("select public.kv4_paritaet('material', 'material_kv_eintraege', $1::jsonb, $2, false) as p", [t(spec), KEY]))[0].p;
    expect({ fehlt: p.fehlt, ueberzaehlig: p.ueberzaehlig, abweichend: p.abweichend }, t(p)).toEqual({ fehlt: 0, ueberzaehlig: 0, abweichend: 0 });
    expect(p.kv).toBeGreaterThan(0);
    // die Zeile je Einheit (KERN kv_zeilen) mit Versionsfeld : jede Änderung zählt es hoch ; Zeilen = KV-Kopie
    const z = await admin("select version from public.kv_zeilen where schluessel = $1 and teil = 'vorschlagEntscheidungen' and eintrag_id = 'art-sh2|nachbestellen'", [KEY]);
    expect(Number(z[0] && z[0].version)).toBeGreaterThan(1);
    const kp = (await admin("select public.kv_zeilen_paritaet('material') as p"))[0].p;
    expect(kp && { abweichend: kp.abweichend, fehlen: kp.fehlen_in_zeilen }, t(kp)).toEqual({ abweichend: 0, fehlen: 0 });
  }, 240000);

  it("(f) Rechte unverändert : das MA-Konto ändert über die Tür nichts ; anonym gar nichts", async () => {
    const vorher = await zeile();
    // r363.7.1 : ein Teil der Anmeldung (ein Regel-Teil wäre schon 22023, 20261031560200)
    const r = await tuer(BERTA_U, [{ teil: "qrEinzelKategorien", id: "Signale", alt: null, neu: t(true) }], vorher.version);
    const verweigert = (r && r.fehler && r.fehler.code === "42501") || (r && r.ok === false && r.grund === "verweigert");
    expect(verweigert, t(r)).toBe(true);
    expect((await zeile()).value).toBe(vorher.value);
    const anon = await admin(`select has_function_privilege('anon', 'public.${TUER}(text, jsonb, jsonb)', 'execute') as x`).catch(() => [{ x: "fehlt" }]);
    expect(anon[0].x).toBe(false);
  }, 240000);
});

describe("U4 material · Schalter AUS (Standard) : heutiges Verhalten", () => {
  beforeAll(async () => { await zuruecksetzen(); await schalter(false); }, 120000);

  it("(d) die Tür schreibt bei AUS nichts und antwortet grund « aus »", async () => {
    const vorher = await zeile();
    const s = await server();
    const sh2 = s.inventar.find((a) => a.id === "art-sh2");
    const r = await tuer(MONA_U, [{ teil: "inventar", id: "art-sh2", alt: sh2, neu: t({ ...sh2, standort: "X" }) }], vorher.version);
    expect(r && { ok: r.ok, grund: r.grund }, t(r)).toEqual({ ok: false, grund: "aus" });
    expect((await zeile()).value).toBe(vorher.value);
  }, 240000);

  it("(d) das Repository schreibt bei AUS den ganzen Wert wie heute und ruft die Tür nicht", async () => {
    lsMaps.clear();
    const A = await mona();
    await A.S.sGet(KEY, null);
    G.protokoll.length = 0;
    await A.M.inventarFeld("art-sh2", "preis", 41);
    await ruhe();
    expect(tuerRufe(), "keine Tür bei AUS").toEqual([]);
    expect(blob().filter((p) => p.status === 200 && p.zeilen === 1).length, "der ganze Wert, wie heute").toBe(1);
    expect((await server()).inventar.find((a) => a.id === "art-sh2").preis).toBe(41);
  }, 240000);
});

describe("U4 material · das Repository auf zwei Geräten (Schalter AN)", () => {
  beforeAll(async () => { await zuruecksetzen(); await schalter(true); lsMaps.clear(); }, 120000);

  /** Zwei Lager-Geräte, beide lesen denselben Stand ; danach schreibt erst A, dann B auf SEINEM alten Stand. */
  async function zweiGeraete() {
    lsMaps.clear();
    const B = await lena(); B.F._readFromFuerBank({ [SCHALTER]: "ein", "kvs:material": "tables", verlauf: "tables" });
    await B.S.sGet(KEY, null);
    const A = await mona(); A.F._readFromFuerBank({ [SCHALTER]: "ein", "kvs:material": "tables", verlauf: "tables" });
    await A.S.sGet(KEY, null);
    G.protokoll.length = 0;
    return { A, B };
  }
  const versuch = async (fn) => { try { return { ok: await fn(), fehler: null }; } catch (e) { return { ok: null, fehler: e }; } };

  it("(a) zwei Geräte, zwei verschiedene Einstellungen (qrEinzelKategorien + audit, ohne Regel-Teil) : als Zeilen, kein Blob, 0 Kollisionen, beides am Server", async () => {
    await zuruecksetzen();
    const { A, B } = await zweiGeraete();
    await A.M.qrEinzelKategorieSetzen("Signale", true, "Mona Lager");
    await ruhe();
    B.an();
    const rb = await versuch(() => B.M.qrEinzelKategorieSetzen("Kommunikation", true, "Lena Lager"));
    await ruhe();
    expect(rb.fehler && String(rb.fehler.message)).toBe(null);
    expect(blob().map((p) => `${p.op}:${p.zeilen}`), "kein Gerät schreibt den ganzen Wert").toEqual([]);
    expect(kollisionen().length).toBe(0);
    expect(tuerRufe().filter((p) => p.status === 200).length).toBe(2);
    const n = await server();
    expect(n.qrEinzelKategorien).toEqual({ Signale: true, Kommunikation: true });
    expect(n.audit.filter((x) => x.aktion === "qr_einzel_kategorie").length).toBe(2);
  }, 240000);

  it("(b) dieselbe Einstellung von zwei Geräten : der zweite sieht die Kollision oder macht es auf dem frischen Stand neu — nie still", async () => {
    await zuruecksetzen();
    const { A, B } = await zweiGeraete();
    await A.M.qrEinzelKategorieSetzen("Sicherung", true, "Mona Lager");
    await ruhe();
    B.an();
    const rb = await versuch(() => B.M.qrEinzelKategorieSetzen("Sicherung", false, "Lena Lager"));
    await ruhe();
    const n = await server();
    if (n.qrEinzelKategorien.Sicherung === false) expect(n.audit.filter((x) => x.aktion === "qr_einzel_kategorie").length, "beide Entscheidungen im Journal").toBe(2);
    else expect(rb.fehler && rb.fehler.kollision, String(rb.fehler && rb.fehler.message)).toBe(true);
    expect(blob().filter((p) => p.zeilen === 1).length, "kein ganzer Wert").toBe(0);
  }, 240000);

  it("(g) ein älterer Wert ohne Teile (verbrauch, nichtErhalten, qrEinzelKategorien fehlen) : eine Einstellung geht trotzdem als Zeile, kein Blob", async () => {
    const alt = START(); delete alt.verbrauch; delete alt.nichtErhalten; delete alt.qrEinzelKategorien;
    await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [t(alt), KEY]);
    lsMaps.clear();
    const A = await mona(); A.F._readFromFuerBank({ [SCHALTER]: "ein", "kvs:material": "tables", verlauf: "tables" });
    await A.S.sGet(KEY, null);
    G.protokoll.length = 0;
    await A.M.qrEinzelKategorieSetzen("Signale", true, "Mona Lager");
    await ruhe();
    expect(blob().map((p) => `${p.op}:${p.zeilen}`), "kein Blob").toEqual([]);
    expect(tuerRufe().filter((p) => p.status === 200).length).toBe(1);
    expect((await server()).qrEinzelKategorien).toEqual({ Signale: true });
  }, 240000);

  // ============================================================
  //  WRITE-SKEW (Deploy-Review KERN v2, Pflicht je Los) : zwei Geräte wollen
  //  dieselbe Regel über MEHRERE Einträge verletzen → genau eins gewinnt.
  // ============================================================
  /** DAS RENNEN : B liest (festgehalten), A macht seine Geste und schreibt, dann macht B seine Geste auf SEINER
   *  Lesung von vorher (wie ein Gerät, dessen Geste lief, während A schrieb). Je Zeile gewännen beide. */
  async function rennen(A, B, gesteA, gesteB) {
    B.an(); globalThis.__u4Merken = B.sub; await B.S.sGet(KEY, null);
    expect(globalThis.__u4Lesung, "B hat vom Server gelesen (festgehalten)").toBeTruthy();
    A.an(); const ra = await versuch(gesteA); await ruhe();
    B.an(); globalThis.__u4Alt = B.sub; const rb = await versuch(gesteB); await ruhe();
    globalThis.__u4Alt = null; globalThis.__u4Merken = null; globalThis.__u4Lesung = null;
    return { ra, rb };
  }

  it("(k) Bestand : die letzte Einheit (Lager 1) von zwei Geräten im Rennen ausgegeben → genau eine Ausgabe", async () => {
    const w = START(); w.inventar = w.inventar.map((a) => (a.id === "art-lampe" ? { ...a, bestand: 1 } : a));
    await admin("update public.app_state set value = $1, version = version + 1 where key = $2", [t(w), KEY]);
    const { A, B } = await zweiGeraete();
    const aus = (D, wer) => () => D.M.bewegungBuchen({ artikelId: "art-lampe", typ: "ausgabe", baustelle: BS, menge: 1, wer,
      empfaenger: "Berta Muster", empfaengerId: "ma-berta", gueltigeBaustellen: [BS] });
    const { ra, rb } = await rennen(A, B, aus(A, "Mona Lager"), aus(B, "Lena Lager"));
    expect(ra.fehler && String(ra.fehler.message)).toBe(null);
    const n = await server();
    expect(n.bewegungen.filter((b) => b.artikelId === "art-lampe" && b.typ === "ausgabe").map((b) => b.wer),
      `genau eine Ausgabe der letzten Einheit (B : ${rb.fehler ? rb.fehler.message : "angenommen"})`).toEqual(["Mona Lager"]);
    expect(rb.fehler, "die zweite wird abgewiesen, nicht still").not.toBe(null);
  }, 240000);

  it("(l) Rückgabe-Obergrenze : 4 draußen, zwei Geräte buchen im Rennen je 3 zurück → genau eine Rückbuchung", async () => {
    await zuruecksetzen();
    const { A, B } = await zweiGeraete();
    const rueck = (D, wer) => () => D.M.bewegungBuchen({ artikelId: "art-sh2", typ: "rueckgabe", baustelle: BS, menge: 3, wer,
      empfaenger: "Berta Muster", empfaengerId: "ma-berta", gueltigeBaustellen: [BS] });
    const { ra, rb } = await rennen(A, B, rueck(A, "Mona Lager"), rueck(B, "Lena Lager"));
    expect(ra.fehler && String(ra.fehler.message)).toBe(null);
    const zurueck = (await server()).bewegungen.filter((b) => b.artikelId === "art-sh2" && b.typ === "rueckgabe").reduce((x, b) => x + b.menge, 0);
    expect(zurueck, `nie mehr zurück als draußen (B : ${rb.fehler ? rb.fehler.message : "angenommen"})`).toBe(3);
    expect(rb.fehler).not.toBe(null);
  }, 240000);

  it("(m) « schon erfasst » : derselbe Verbrauch (gleiches Ereignis) von zwei Geräten im Rennen → genau ein Eintrag", async () => {
    await zuruecksetzen();
    const { A, B } = await zweiGeraete();
    const verb = (D) => () => D.M.verbrauchBuchen({ artikelId: "art-sh2", menge: 1, ereignisId: "ev-u4-1", akteur: "Mona Lager", rolle: "material",
      schicht: { sid: "s-u4-1", baustelle: BS, tag: new Date(JETZT).toISOString().slice(0, 10) } });
    const { ra, rb } = await rennen(A, B, verb(A), verb(B));
    expect(ra.fehler && String(ra.fehler.message)).toBe(null);
    expect((await server()).verbrauch.length, `genau einer (B : ${rb.fehler ? rb.fehler.message : "angenommen"})`).toBe(1);
  }, 240000);

  it("(h) Querschreiber Baustellen-QR (Regel : Jeton eindeutig) : der heutige Weg mit Schlüssel-CAS ; eine Ausgabe vom alten Stand daneben geht nicht verloren", async () => {
    await zuruecksetzen();
    const { A, B } = await zweiGeraete();
    const Q = (await import("../../modules/material/baustellenQr.js")).baustellenQrRepository;
    A.an();
    await Q.baustellenQrErzeugen({ baustelle: "Beispielhausen", wer: "Mona Lager", rolle: "material" });
    await ruhe();
    B.an();
    await B.M.bewegungBuchen({ artikelId: "art-lampe", typ: "ausgabe", baustelle: BS, menge: 1, wer: "Lena Lager",
      empfaenger: "Berta Muster", empfaengerId: "ma-berta", gueltigeBaustellen: [BS] });
    await ruhe();
    expect(tuerRufe(), "Regel-Teile : keine Zeilen-Tür").toEqual([]);
    const n = await server();
    expect(Object.keys(n.baustellenQr).sort()).toEqual(["beispielhausen", "musterstadt"]);
    expect(n.bewegungen.some((b) => b.artikelId === "art-lampe" && b.wer === "Lena Lager")).toBe(true);
  }, 240000);

  it("(i) Entfernen (bewegungLoeschen, Regel-Teil) : der heutige Weg, die Einheit ist am Server weg", async () => {
    await zuruecksetzen(); lsMaps.clear();
    const A = await mona(); A.F._readFromFuerBank({ [SCHALTER]: "ein", "kvs:material": "tables", verlauf: "tables" });
    await A.S.sGet(KEY, null);
    G.protokoll.length = 0;
    const r = await versuch(() => A.M.bewegungLoeschen("b-berta-sh2", "Mona Lager", "Fehlbuchung (Bank)"));
    await ruhe();
    expect(r.fehler && String(r.fehler.message)).toBe(null);
    expect(tuerRufe()).toEqual([]);
    expect((await server()).bewegungen.some((b) => b.id === "b-berta-sh2"), "am Server entfernt").toBe(false);
  }, 240000);

  it("(j) MA-Konto (Teilsicht) bei EIN : die Rückgabe geht wie heute über die enge Tür, nie über kv_zeilen_setzen ; sie steht in der Prüfung", async () => {
    await zuruecksetzen(); lsMaps.clear();
    const B = await geraet(BERTA_U, { name: "Berta Muster", drole: "mitarbeiter" });
    B.F._readFromFuerBank({ [SCHALTER]: "ein", "kvs:material": "tables", verlauf: "tables" });
    await B.S.sGet(KEY, null);
    G.protokoll.length = 0;
    let fehler = null, neu = null;
    try {
      neu = await B.M.rueckgabeEinreichen({ artikelId: "art-sh2", baustelle: BS, menge: 1, maId: "ma-berta", maName: "Berta Muster",
        fotoId: "file:u4-rueck", fotoName: "rueck.jpg", notiz: null, zustand: "einsatzbereit" });
    } catch (e) { fehler = String(e && e.message); }
    await ruhe();
    expect(fehler).toBe(null);
    expect(tuerRufe(), "das MA-Konto ruft die Zeilen-Tür nicht").toEqual([]);
    expect(G.protokoll.some((p) => p.rpc === "material_rueckgabe_einreichen" && p.status === 200), "die enge Tür von K1-MATERIAL-FIX-2").toBe(true);
    const r = (await server()).rueckgaben.find((x) => x.id === neu.id);
    expect(r && r.status).toBe("pruefung");
    // jede andere MA-Schreibung des Schlüssels (sie liest ihn « en part ») : der heutige Eigen-Weg, nie die Zeilen-Tür
    const sicht = await B.S.sGet(KEY, null);
    try { await B.S.sSet(KEY, { ...sicht, audit: [...(sicht.audit || []), { id: "a-berta-u4", aktion: "notiz", wer: "Berta Muster", maId: "ma-berta", ts: vor(0) }] }); }
    catch { /* das Urteil des heutigen Wegs (Eigen-Weg / trg_15) zählt hier nicht — nur, welcher Weg gefahren wird */ }
    await ruhe();
    expect(tuerRufe(), "keine Zeilen-Tür für die Teilsicht").toEqual([]);
  }, 240000);
});
