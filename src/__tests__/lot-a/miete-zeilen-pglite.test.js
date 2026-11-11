// ============================================================
//  LOT A · 11.11.2026 — MIETMATERIAL : EINE ZEILE JE MIETVORGANG.
//  Migration 20261111101000_lot_a_miete_zeilen.sql ; Client
//  src/modules/material/schreibZeile.js (Ende der Datei) ; Schalter
//  read_from["material:miete_zeilen"] = "an", Standard AUS, umgelegt NUR über
//  public.material_miete_zeilen_schalten(true|false).
//
//  AUFBAU wie src/__tests__/k1/umzug-u4-material-pglite.test.js : PGlite mit
//  ALLEN Migrationen, supabase.js + storage.js + der ECHTE materialRepository.
//  Zwei Konten der Materialwirtschaft (Mona, Lena) auf zwei Geräten, ein
//  Mitarbeiter-Konto (Berta). Stand wie Production : schreib_zeile.material
//  = "ein", kvs:material = "tables". DATEN ERFUNDEN.
//
//  ① AUS (Standard) : der Server ist, wie er war (Tür 4 Teile, Spiegel 9 Teile —
//     gegen das Literal von 20261027080000 nachgerechnet ; `miete` im Rest der
//     Form ; die Tür lehnt den Teil ab) ; der Client schreibt den ganzen Wert,
//     und zwei Personen an zwei VERSCHIEDENEN Mietvorgängen kollidieren (das Rot).
//  ② UMLEGEN : nur der Eigentümer ; nicht ausdrückbar (doppelte id) = Abbruch,
//     nichts geändert ; sonst eine Zeile je Mietvorgang im Spiegel und an der
//     Tür, app_state Byte für Byte unverändert, Parität 0 ; zweiter Lauf = nichts.
//  ③ AN, die Tür : zwei Konten, zwei Mietvorgänge auf derselben Lesung → beide ;
//     DERSELBE → Konflikt mit teil/id, nichts überschrieben ; ein alter Client
//     (ganzer Wert) daneben : sein CAS gilt wie heute, die Zeilen ziehen nach.
//  ④ AN, der echte Repository auf zwei Geräten : zwei Mietvorgänge → beide, kein
//     ganzer Wert ; derselbe → benannte Kollision ; erster Mietvorgang überhaupt ;
//     Server (noch) ohne den Teil → der heutige Weg, nichts verloren.
//  ⑤ DER MITARBEITER bekommt `miete` weder über seine Teilsicht noch über die
//     Tür der Tabellen noch aus den Zeilen-Tabellen ; über die Zeilen-Tür
//     schreibt er nichts.
//  ⑥ RÜCKWEG : AUS stellt beide Spezifikationen wieder her, Parität 0, nichts
//     gelöscht ; erneut EIN gleicht an.
// ============================================================
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import fs from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

vi.mock("@supabase/supabase-js", async () => {
  const m = globalThis.__lotAMieteRest || (globalThis.__lotAMieteRest = await import("../w4/_pglite-rest.js"));
  const mod = m.supabaseModul();
  return { ...mod, createClient: (...a) => { const c = mod.createClient(...a);
    return new Proxy(c, { get(t, k) {
      // DAS RENNEN : ein Gerät hat gelesen, BEVOR das andere schrieb, und macht danach seine Geste auf SEINER Lesung.
      if (k === "rpc") return (name, args) => {
        const sub = m.G.sub, lesen = /^kv_tabellen_lesen/.test(String(name));
        if (lesen && globalThis.__laAlt === sub && globalThis.__laLesung) return Promise.resolve(globalThis.__laLesung);
        const q = t.rpc(name, args);
        if (lesen && globalThis.__laMerken === sub) return Promise.resolve(q).then((r) => { globalThis.__laLesung = r; globalThis.__laMerken = null; return r; });
        return q;
      };
      return t[k]; } }); } };
});
const { G } = globalThis.__lotAMieteRest || (globalThis.__lotAMieteRest = await import("../w4/_pglite-rest.js"));
vi.mock("../../modules/notifications/repository.js", () => ({
  notificationsRepository: { async sendeAlle(l) { return l; }, async sende(n) { return n; } },
}));

const MIGRATION = "20261111101000_lot_a_miete_zeilen.sql";
const MONA_U = "00000000-0000-4000-8000-0000a1a70001";
const LENA_U = "00000000-0000-4000-8000-0000a1a70002";
const BERTA_U = "00000000-0000-4000-8000-0000a1a70003";
const KEY = "state:material";
const TUER = "kv_zeilen_setzen";
const SCHALTER = "material:miete_zeilen";
const BS = "Musterstadt";
const MIETE_TEIL = { teil: "miete", pfad: ["miete"], form: "liste" };
const TUER_4 = [
  { teil: "audit", pfad: ["audit"], form: "liste" },
  { teil: "vorschlagEntscheidungen", pfad: ["vorschlagEntscheidungen"], form: "objekt" },
  { teil: "qrEinzelKategorien", pfad: ["qrEinzelKategorien"], form: "objekt" },
  { teil: "geloeschteStammdaten", pfad: ["geloeschteStammdaten"], form: "wert" },
];
const ruhe = async () => { for (let i = 0; i < 40; i++) await new Promise((r) => setTimeout(r, 25)); };
const admin = async (text, p) => {
  await ruhe(); await G.db.exec("reset role");
  await G.db.query("select set_config('request.jwt.claims', '', false)");
  return (await G.db.query(text, p)).rows;
};
const als = async (sub, text, p) => {
  await ruhe();
  await G.db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
  await G.db.exec("set role authenticated");
  try { return { rows: (await G.db.query(text, p)).rows, fehler: null }; }
  catch (e) { return { rows: null, fehler: { code: e.code, message: String(e.message || e) } }; }
  finally { await G.db.exec("reset role"); }
};
const zeile = async () => (await admin("select value, version from public.app_state where key = $1", [KEY]))[0];
const server = async () => JSON.parse((await zeile()).value);
const tuer = async (sub, aenderungen) => {
  const r = await als(sub, `select public.${TUER}($1, $2::jsonb) as a`, [KEY, JSON.stringify(aenderungen)]);
  return r.fehler ? { fehler: r.fehler } : r.rows[0].a;
};
const t = (x) => JSON.stringify(x);
const JETZT = Date.now();
const vor = (tage) => new Date(JETZT - tage * 86400000).toISOString();
const tag = (tage) => vor(tage).slice(0, 10);

const MI1 = () => ({ id: "mi-1", bezeichnung: "Minibagger 1,7 t", menge: 1, vermieter: { name: "Muster-Verleih", kontakt: "0000 111" }, baustelle: BS,
  beginn: tag(3), rueckgabeGeplant: tag(-10), preisArt: "tag", preis: 45.67, nebenkosten: [{ id: "nk1", art: "kaution", betrag: 512.34, notiz: null }],
  vertragNr: "MS-GEHEIM-0042", anhangId: null, anhangName: null, status: "im_einsatz", statusAuto: true, notiz: null, rueckgabeIst: null, rueckgabeVon: null,
  rueckgabeNotiz: null, endkosten: null, archiv: null, angelegtVon: "Mona Lager", createdAt: vor(3), geaendertAm: vor(3), clientRequestId: null,
  verlauf: [{ ts: vor(3), aktion: "angelegt", wer: "Mona Lager" }] });
const MI2 = () => ({ id: "mi-2", bezeichnung: "Stromaggregat", menge: 2, vermieter: { name: "Beispiel Mietpark", kontakt: null }, baustelle: "Beispielhausen",
  beginn: tag(2), rueckgabeGeplant: tag(-5), preisArt: "pauschal", preis: 321.09, nebenkosten: [], vertragNr: null, anhangId: null, anhangName: null,
  status: "im_einsatz", statusAuto: true, notiz: null, rueckgabeIst: null, rueckgabeVon: null, rueckgabeNotiz: null, endkosten: null, archiv: null,
  angelegtVon: "Lena Lager", createdAt: vor(2), geaendertAm: vor(2), clientRequestId: null, verlauf: [{ ts: vor(2), aktion: "angelegt", wer: "Lena Lager" }] });
const ZEUGEN = ["Muster-Verleih", "Beispiel Mietpark", "MS-GEHEIM-0042", "45.67", "512.34", "321.09", "Minibagger"];
const START = () => ({
  inventar: [{ id: "art-sh2", name: "Sh2 Schutzhaltscheibe", kategorie: "Signale", einheit: "Stück", bestand: 10, mindest: 2, preis: 40, standort: "Regal 1", notiz: null, createdAt: vor(60) }],
  bewegungen: [{ id: "b-berta-sh2", artikelId: "art-sh2", typ: "ausgabe", menge: 4, baustelle: BS, wer: "Mona Lager", empfaenger: "Berta Muster", empfaengerId: "ma-berta", einheitNr: null, ts: vor(20) }],
  rueckgaben: [], verbrauch: [], nichtErhalten: [],
  vorschlagEntscheidungen: {}, qrEinzelKategorien: {}, geloeschteStammdaten: [],
  baustellenQr: { musterstadt: { baustelle: BS, token: "bsqr-la-1", erzeugtAm: vor(2), alt: [] } },
  audit: [{ id: "a-1", aktion: "ausgabe_gebucht", zielId: "b-berta-sh2", wer: "Mona Lager", maId: "ma-berta", ts: vor(20) }],
  miete: [MI1(), MI2()],
});
const setzen = (wert) => admin("update public.app_state set value = $1, version = version + 1 where key = $2", [t(wert), KEY]);
const schalten = (ein) => admin("select public.material_miete_zeilen_schalten($1) as r", [ein]).then((r) => r[0].r);
const tuerSpec = async () => (await admin("select spec from public.kv_zeilen_domaenen where domaene = 'material'"))[0].spec;
const leseSpec = async () => (await admin("select spec from public.kv_lese_quellen where domaene = 'material'"))[0].spec;
const schalterWert = async () => (await admin("select value ->> $1 as w from public.app_config where key = 'read_from'", [SCHALTER]))[0].w;
const spiegelMiete = () => admin("select eintrag_id, daten, kv_version from public.material_kv_eintraege where quelle = $1 and teil = 'miete' order by eintrag_id", [KEY]);
const tuerZeilenMiete = () => admin("select eintrag_id, daten from public.kv_zeilen where schluessel = $1 and teil = 'miete' order by eintrag_id", [KEY]);
const lesePar = async () => (await admin("select public.kv_lese_paritaet('material', false) as p"))[0].p;
const form = async () => (await admin("select form, kv_version from public.kv_lese_form where schluessel = $1", [KEY]))[0];
/** Was die Tür der Tabellen einem Konto gibt (der Leseweg der Production). */
const tabellen = async (sub) => {
  const r = await als(sub, "select value, quelle from public.kv_tabellen_lesen(array[$1]::text[])", [KEY]);
  if (r.fehler) return { fehler: r.fehler };
  return r.rows.length && r.rows[0].value != null ? { quelle: r.rows[0].quelle, wert: JSON.parse(r.rows[0].value) } : { quelle: r.rows[0] && r.rows[0].quelle, wert: null };
};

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
const KARTE = (miete) => ({ "schreib_zeile.material": "ein", "kvs:material": "tables", verlauf: "tables", ...(miete ? { [SCHALTER]: "an" } : {}) });
const mona = () => geraet(MONA_U, { name: "Mona Lager", drole: "material" });
const lena = () => geraet(LENA_U, { name: "Lena Lager", drole: "material" });
const blob = () => G.protokoll.filter((p) => p.tabelle === "app_state" && p.key === KEY && ["update", "upsert", "insert"].includes(p.op));
const tuerRufe = () => G.protokoll.filter((p) => p.rpc === TUER);
const versuch = async (fn) => { try { return { ok: await fn(), fehler: null }; } catch (e) { return { ok: null, fehler: e }; } };
/** Zwei Geräte der Materialwirtschaft, beide haben denselben Stand gelesen. */
async function zweiGeraete(miete) {
  lsMaps.clear();
  const B = await lena(); B.F._readFromFuerBank(KARTE(miete)); await B.S.sGet(KEY, null);
  const A = await mona(); A.F._readFromFuerBank(KARTE(miete)); await A.S.sGet(KEY, null);
  G.protokoll.length = 0;
  return { A, B };
}
/** B liest (festgehalten), A macht seine Geste, dann macht B seine Geste auf SEINER Lesung von vorher. */
async function rennen(A, B, gesteA, gesteB) {
  B.an(); globalThis.__laMerken = B.sub; await B.S.sGet(KEY, null);
  expect(globalThis.__laLesung, "B hat vom Server gelesen (festgehalten)").toBeTruthy();
  A.an(); const ra = await versuch(gesteA); await ruhe();
  B.an(); globalThis.__laAlt = B.sub; const rb = await versuch(gesteB); await ruhe();
  globalThis.__laAlt = null; globalThis.__laMerken = null; globalThis.__laLesung = null;
  return { ra, rb };
}
const RECHT = { rolle: "material", schreibRechte: null };
/** Die Eingabe des Formulars für einen vorhandenen Mietvorgang, mit einer Änderung. */
const eingabe = (m, extra) => ({ id: m.id, bezeichnung: m.bezeichnung, menge: m.menge, vermieter: m.vermieter, baustelle: m.baustelle, beginn: m.beginn,
  rueckgabeGeplant: m.rueckgabeGeplant, preisArt: m.preisArt, preis: m.preis, nebenkosten: m.nebenkosten, vertragNr: m.vertragNr, status: "", notiz: m.notiz, ...extra });
const NEU = (bezeichnung) => ({ bezeichnung, menge: 1, vermieter: { name: "Muster-Verleih" }, baustelle: BS, beginn: tag(1), rueckgabeGeplant: tag(-7),
  preisArt: "tag", preis: 12, nebenkosten: [], status: "" });

beforeAll(async () => {
  G.db = new PGlite({ extensions: { pgcrypto } });
  await G.db.exec(DECOR);
  expect(migrationsListe()).toContain(MIGRATION);
  for (const f of migrationsListe()) await spielen(G.db, f);
  await spielen(G.db, MIGRATION);   // rejouable
  await G.db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(G.db);
  await admin("insert into auth.users (id, email) values ($1, 'mona@la.test'), ($2, 'lena@la.test'), ($3, 'berta@la.test')", [MONA_U, LENA_U, BERTA_U]);
  await admin("insert into public.profiles (id, email, role, drole, name) values ($1, 'mona@la.test', 'material', 'material', 'Mona Lager'), ($2, 'lena@la.test', 'material', 'material', 'Lena Lager')", [MONA_U, LENA_U]);
  await admin("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name) values ($1, 'berta@la.test', 'mitarbeiter', 'mitarbeiter', 'ma-berta', 'Berta Muster')", [BERTA_U]);
  await admin("insert into public.app_state (key, value, version) values ('app:stammdaten', $1, 1) on conflict (key) do update set value = excluded.value",
    [t({ mitarbeiter: [{ id: "ma-berta", name: "Berta Muster", email: "berta@la.test" }] })]);
  await admin("insert into public.app_config (key, value) values ('kv_spiegel', '{\"material\":\"an\"}'::jsonb) on conflict (key) do update set value = coalesce(public.app_config.value, '{}'::jsonb) || excluded.value");
  await admin("insert into public.app_config (key, value) values ('read_from', '{}'::jsonb) on conflict (key) do nothing");
  await admin(`update public.app_config set value = coalesce(value, '{}'::jsonb) || '{"verlauf":"tables","schreib_zeile.material":"ein"}'::jsonb where key = 'read_from'`);
  await admin("insert into public.app_state (key, value, version) values ($1, $2, 7) on conflict (key) do update set value = excluded.value, version = 7", [KEY, t(START())]);
  const { sqlFuer } = await import("../../../scripts/w4/lese-schalter.mjs");
  await admin(sqlFuer("schalten", "material", "dual"));
  await admin(sqlFuer("schalten", "material", "tables"));
  await admin("select public.kv_zeilen_rueckfuellen('material', true)");
  for (const m of ["warn", "log", "info"]) vi.spyOn(console, m).mockImplementation(() => {});
}, 300000);
afterAll(async () => { vi.unstubAllGlobals(); vi.restoreAllMocks(); if (G.db) await G.db.close(); });

// ============================================================
describe("① Schalter AUS (Standard) : der Server ist, wie er war", () => {
  it("die Migration schaltet nichts : kein Schalter, Tür 4 Teile, Spiegel = das Literal von 20261027080000, keine miete-Zeile", async () => {
    expect(await schalterWert()).toBe(null);
    expect((await admin("select public.material_miete_zeilen_an() as x"))[0].x).toBe(false);
    expect(await tuerSpec()).toEqual(TUER_4);
    const alt = fs.readFileSync(new URL("../../../supabase/migrations/20261027080000_w4_kv_spiegel_bestaetigungen_material.sql", import.meta.url), "utf8");
    const literal = JSON.parse(alt.match(/kv4_spiegeln\('material', 'material_kv_eintraege',\s*'(\[[\s\S]*?\])'::jsonb/)[1]);
    expect(literal.length).toBe(9);
    expect((await admin("select public.material_spiegel_spec() as s"))[0].s, "kvs_material_voll spiegelt bei AUS mit derselben Spezifikation").toEqual(literal);
    expect(await leseSpec()).toEqual(literal);
    expect(await spiegelMiete()).toEqual([]);
    const p = await lesePar();
    expect({ gleich: p.gleich, abweichend: p.abweichend, form_fehlt: p.form_fehlt, unlesbar: p.unlesbar }, t(p)).toEqual({ gleich: 1, abweichend: 0, form_fehlt: 0, unlesbar: 0 });
    expect((await form()).form.r.miete, "Zeuge : `miete` liegt als Ganzes im Rest der Form").toEqual(START().miete);
  });

  it("kvs_material_voll behält Signatur, SECURITY DEFINER, search_path und Rechte", async () => {
    const [f] = await admin(`select p.prosecdef, p.proconfig, l.lanname, pg_get_function_result(p.oid) erg,
        has_function_privilege('anon', p.oid, 'execute') anon, has_function_privilege('authenticated', p.oid, 'execute') auth
      from pg_proc p join pg_language l on l.oid = p.prolang where p.oid = 'public.kvs_material_voll(text, text, bigint, text)'::regprocedure`);
    expect(f).toEqual({ prosecdef: true, proconfig: ["search_path=public, pg_temp"], lanname: "plpgsql", erg: "jsonb", anon: false, auth: false });
    expect((await admin("select count(*)::int n from pg_proc where proname = 'kvs_material_voll'"))[0].n).toBe(1);
  });

  it("die Tür lehnt den Teil `miete` ab (22023), nichts geschrieben", async () => {
    const z0 = await zeile();
    const r = await tuer(MONA_U, [{ teil: "miete", id: "mi-1", alt: MI1(), neu: t({ ...MI1(), notiz: "x" }) }]);
    expect(r.fehler && r.fehler.code, t(r)).toBe("22023");
    expect(await zeile()).toEqual(z0);
  });

  it("DAS ROT : zwei Personen an zwei VERSCHIEDENEN Mietvorgängen — der ganze Wert, die zweite kollidiert", async () => {
    await setzen(START());
    const { A, B } = await zweiGeraete(false);
    const { ra, rb } = await rennen(A, B,
      () => A.M.mieteSpeichern({ daten: eingabe(MI1(), { notiz: "Mona war hier" }), wer: "Mona Lager", ...RECHT }),
      () => B.M.mieteSpeichern({ daten: eingabe(MI2(), { notiz: "Lena war hier" }), wer: "Lena Lager", ...RECHT }));
    expect(ra.fehler && String(ra.fehler.message)).toBe(null);
    expect(tuerRufe().some((p) => /"miete"/.test(t(p.args || p))), "keine Zeilen-Tür für miete bei AUS").toBe(false);
    expect(blob().filter((p) => p.status === 200 && p.zeilen === 1).length, "Mona : der ganze Wert, wie heute").toBeGreaterThanOrEqual(1);
    const n = await server();
    expect(n.miete.find((m) => m.id === "mi-1").notiz).toBe("Mona war hier");
    expect(rb.fehler, "Lena : auf ihrer Lesung kollidiert der ganze Wert — obwohl es ein ANDERER Mietvorgang ist").not.toBe(null);
    expect(!!rb.fehler.kollision || /Kollision/i.test(String(rb.fehler.message)), String(rb.fehler.message)).toBe(true);
    expect(n.miete.find((m) => m.id === "mi-2").notiz).toBe(null);
  }, 240000);
});

// ============================================================
describe("② Umlegen : eine Funktion, eine Transaktion, Parität als Bedingung", () => {
  it("nur der Eigentümer : ein Konto der Materialwirtschaft, ein Mitarbeiter und anon dürfen nicht umlegen", async () => {
    for (const sub of [MONA_U, BERTA_U]) {
      const r = await als(sub, "select public.material_miete_zeilen_schalten(true)");
      expect(r.fehler && r.fehler.code, t(r)).toBe("42501");
    }
    for (const rolle of ["anon", "authenticated", "service_role"])
      expect((await admin(`select has_function_privilege('${rolle}', 'public.material_miete_zeilen_schalten(boolean)', 'execute') as x`))[0].x, rolle).toBe(false);
    expect(await schalterWert()).toBe(null);
  });

  it("nicht als Zeilen ausdrückbar (doppelte id, fehlende id, keine Liste) : Abbruch, NICHTS geändert", async () => {
    const proben = [{ ...START(), miete: [MI1(), { ...MI2(), id: "mi-1" }] }, { ...START(), miete: [MI1(), { ...MI2(), id: "" }] }, { ...START(), miete: { a: 1 } }];
    for (const w of proben) {
      await setzen(w);
      const z0 = await zeile();
      let fehler = null;
      try { await schalten(true); } catch (e) { fehler = e; }
      expect(fehler && fehler.code, String(fehler && fehler.message)).toBe("22023");
      expect(await schalterWert()).toBe(null);
      expect(await tuerSpec()).toEqual(TUER_4);
      expect((await leseSpec()).length).toBe(9);
      expect(await spiegelMiete()).toEqual([]);
      expect(await zeile()).toEqual(z0);
    }
  }, 240000);

  it("EIN : eine Zeile je Mietvorgang (Spiegel und Tür), app_state Byte für Byte unverändert, Parität 0", async () => {
    await setzen(START());
    const z0 = await zeile();
    const r = await schalten(true);
    expect(r.schalter).toBe("an");
    expect(r.mietvorgaenge).toBe(2);
    expect(r.spiegel_zeilen_miete).toBe(2);
    expect({ gleich: r.paritaet.gleich, abweichend: r.paritaet.abweichend, unlesbar: r.paritaet.unlesbar }, t(r)).toEqual({ gleich: 1, abweichend: 0, unlesbar: 0 });
    expect(await zeile(), "app_state wird beim Umlegen nicht geschrieben").toEqual(z0);
    expect(await schalterWert()).toBe("an");
    expect(await tuerSpec()).toEqual([...TUER_4, MIETE_TEIL]);
    const ls = await leseSpec();
    expect(ls.length).toBe(10);
    expect(ls[9]).toEqual(MIETE_TEIL);
    const sp = await spiegelMiete();
    expect(sp.map((x) => x.eintrag_id)).toEqual(["mi-1", "mi-2"]);
    expect(sp.map((x) => x.daten)).toEqual([MI1(), MI2()]);
    expect((await tuerZeilenMiete()).map((x) => x.daten)).toEqual([MI1(), MI2()]);
    expect((await form()).form.r || {}, "`miete` liegt nicht mehr im Rest der Form").not.toHaveProperty("miete");
    // der Leseweg der Production gibt denselben Wert, aus den Zeilen
    const gelesen = await tabellen(MONA_U);
    expect(gelesen.wert).toEqual(JSON.parse(z0.value));
    expect(gelesen.wert.miete.map((m) => m.id), "die Reihenfolge der Liste bleibt").toEqual(["mi-1", "mi-2"]);
    expect((await admin("select count(*)::int n from public.kv_spiegel_fehler where schluessel = $1", [KEY]))[0].n).toBe(0);
  }, 240000);

  it("ein zweiter Lauf ändert nichts (idempotent) : dieselben Zeilen, dieselbe kv_version", async () => {
    const vorher = { sp: await spiegelMiete(), tz: await tuerZeilenMiete(), z: await zeile(), tuer: await tuerSpec(), lese: await leseSpec() };
    const r = await schalten(true);
    expect(r.paritaet.abweichend).toBe(0);
    expect({ sp: await spiegelMiete(), tz: await tuerZeilenMiete(), z: await zeile(), tuer: await tuerSpec(), lese: await leseSpec() }).toEqual(vorher);
  }, 240000);
});

// ============================================================
describe("③ Schalter AN · die Zeilen-Tür am Server", () => {
  it("zwei Konten, zwei VERSCHIEDENE Mietvorgänge auf derselben Lesung : beide bleiben", async () => {
    const z0 = await zeile();
    const ra = await tuer(MONA_U, [{ teil: "miete", id: "mi-1", alt: MI1(), neu: t({ ...MI1(), notiz: "Mona" }) },
      { teil: "audit", id: "a-mona-1", alt: null, neu: t({ id: "a-mona-1", aktion: "miete_geaendert", zielId: "mi-1", wer: "Mona Lager", ts: vor(0) }) }]);
    const rb = await tuer(LENA_U, [{ teil: "miete", id: "mi-2", alt: MI2(), neu: t({ ...MI2(), notiz: "Lena" }) },
      { teil: "audit", id: "a-lena-1", alt: null, neu: t({ id: "a-lena-1", aktion: "miete_geaendert", zielId: "mi-2", wer: "Lena Lager", ts: vor(0) }) }]);
    expect(ra && ra.ok, t(ra)).toBe(true);
    expect(rb && rb.ok, `Lena schreibt auf IHRER Lesung von mi-2 : ${t(rb)}`).toBe(true);
    const n = await server();
    expect(n.miete.map((m) => [m.id, m.notiz])).toEqual([["mi-1", "Mona"], ["mi-2", "Lena"]]);
    expect(n.audit.map((a) => a.id)).toEqual(["a-1", "a-mona-1", "a-lena-1"]);
    expect((await zeile()).version).toBe(z0.version + 2);
    // alles andere im Wert ist unberührt
    const s = START();
    for (const k of ["inventar", "bewegungen", "rueckgaben", "verbrauch", "nichtErhalten", "baustellenQr", "vorschlagEntscheidungen", "qrEinzelKategorien", "geloeschteStammdaten"])
      expect(n[k], k).toEqual(s[k]);
  }, 240000);

  it("DERSELBE Mietvorgang : die zweite bekommt den Konflikt mit teil und id, nichts wird überschrieben", async () => {
    const z0 = await zeile();
    const r = await tuer(LENA_U, [{ teil: "miete", id: "mi-1", alt: MI1(), neu: t({ ...MI1(), preis: 99 }) }]);
    expect(r && { ok: r.ok, grund: r.grund, teil: r.teil, id: r.id }, t(r)).toEqual({ ok: false, grund: "konflikt", teil: "miete", id: "mi-1" });
    expect(await zeile()).toEqual(z0);
  }, 240000);

  it("ein Regel-Teil (bewegungen) bleibt an der Tür abgelehnt ; die Anmeldung weitet sich nicht", async () => {
    const z0 = await zeile();
    const r = await tuer(MONA_U, [{ teil: "bewegungen", id: "b-x", alt: null, neu: t({ id: "b-x", artikelId: "art-sh2", typ: "ausgabe", menge: 1 }) }]);
    expect(r.fehler && r.fehler.code, t(r)).toBe("22023");
    expect(await zeile()).toEqual(z0);
  }, 240000);

  it("Parität nach den Zeilen-Schreibungen : Spiegel = KV, Tür-Zeilen = KV", async () => {
    const n = await server();
    expect((await spiegelMiete()).map((x) => x.daten)).toEqual(n.miete);
    expect((await tuerZeilenMiete()).map((x) => x.daten)).toEqual(n.miete);
    const p = await lesePar();
    expect({ gleich: p.gleich, abweichend: p.abweichend, form_fehlt: p.form_fehlt, unlesbar: p.unlesbar }, t(p)).toEqual({ gleich: 1, abweichend: 0, form_fehlt: 0, unlesbar: 0 });
    const pz = (await admin("select public.kv_zeilen_paritaet('material') as p"))[0].p;
    expect({ abweichend: pz.abweichend, fehlen: pz.fehlen_in_zeilen }, t(pz)).toEqual({ abweichend: 0, fehlen: 0 });
    expect((await tabellen(LENA_U)).wert).toEqual(n);
  }, 240000);

  it("ein ALTER Client daneben (ganzer Wert, CAS des Schlüssels) : veraltet = 0 Zeilen wie heute ; frisch = geschrieben, Zeilen ziehen nach, eine Zeilen-Geste auf altem Stand kollidiert", async () => {
    const z0 = await zeile();
    const w = JSON.parse(z0.value);
    const altText = w.miete.find((m) => m.id === "mi-2");
    w.miete = w.miete.map((m) => (m.id === "mi-2" ? { ...m, notiz: "alter Client" } : m));
    const veraltet = await als(LENA_U, "update public.app_state set value = $1, version = version + 1 where key = $2 and version = $3 returning version", [t(w), KEY, z0.version - 1]);
    expect(veraltet.fehler).toBe(null);
    expect(veraltet.rows.length, "CAS des Schlüssels : die Zeilen-Schreibungen haben die Version gehoben").toBe(0);
    const frisch = await als(LENA_U, "update public.app_state set value = $1, version = version + 1 where key = $2 and version = $3 returning version", [t(w), KEY, z0.version]);
    expect(frisch.rows.length).toBe(1);
    expect((await spiegelMiete()).find((x) => x.eintrag_id === "mi-2").daten.notiz, "der Spiegel folgt dem ganzen Wert").toBe("alter Client");
    expect((await tuerZeilenMiete()).find((x) => x.eintrag_id === "mi-2").daten.notiz, "der Nachzieh-Auslöser bucht die Zeile der Tür").toBe("alter Client");
    expect((await lesePar()).abweichend).toBe(0);
    const r = await tuer(MONA_U, [{ teil: "miete", id: "mi-2", alt: altText, neu: t({ ...altText, preis: 1 }) }]);
    expect(r && { ok: r.ok, grund: r.grund, teil: r.teil, id: r.id }, t(r)).toEqual({ ok: false, grund: "konflikt", teil: "miete", id: "mi-2" });
    expect((await server()).miete.find((m) => m.id === "mi-2").notiz).toBe("alter Client");
  }, 240000);
});

// ============================================================
describe("④ Schalter AN · der echte Repository auf zwei Geräten", () => {
  it("zwei Personen, zwei Mietvorgänge im Rennen : beide Gesten bleiben, kein ganzer Wert, keine Kollision", async () => {
    await setzen(START());
    const { A, B } = await zweiGeraete(true);
    const { ra, rb } = await rennen(A, B,
      () => A.M.mieteSpeichern({ daten: eingabe(MI1(), { notiz: "Mona war hier" }), wer: "Mona Lager", ...RECHT }),
      () => B.M.mieteRueckgabeBestaetigen({ id: "mi-2", datum: tag(0), wer: "Lena Lager", notiz: "sauber zurück", ...RECHT }));
    expect(ra.fehler && String(ra.fehler.message)).toBe(null);
    expect(rb.fehler && String(rb.fehler.message), "Lena auf IHRER Lesung, ein anderer Mietvorgang").toBe(null);
    expect(blob().map((p) => `${p.op}:${p.zeilen}`), "kein Gerät schreibt den ganzen Wert").toEqual([]);
    expect(tuerRufe().filter((p) => p.status === 200).length).toBe(2);
    const n = await server();
    expect(n.miete.find((m) => m.id === "mi-1").notiz).toBe("Mona war hier");
    expect(n.miete.find((m) => m.id === "mi-2")).toMatchObject({ status: "zurueckgegeben", rueckgabeIst: tag(0), rueckgabeVon: "Lena Lager", endkosten: 321.09 });
    expect(n.audit.map((a) => a.aktion).slice(-2).sort(), "beide Journal-Zeilen").toEqual(["miete_geaendert", "miete_rueckgabe_bestaetigt"]);
    expect(n.miete.map((m) => m.id)).toEqual(["mi-1", "mi-2"]);
    expect((await lesePar()).abweichend).toBe(0);
    expect((await spiegelMiete()).map((x) => x.daten)).toEqual(n.miete);
  }, 240000);

  it("DERSELBE Mietvorgang im Rennen : benannte Kollision, nichts überschrieben, kein ganzer Wert hinterher", async () => {
    await setzen(START());
    const { A, B } = await zweiGeraete(true);
    const { ra, rb } = await rennen(A, B,
      () => A.M.mieteSpeichern({ daten: eingabe(MI1(), { preis: 60 }), wer: "Mona Lager", ...RECHT }),
      () => B.M.mieteSpeichern({ daten: eingabe(MI1(), { notiz: "Lena überschreibt nicht" }), wer: "Lena Lager", ...RECHT }));
    expect(ra.fehler && String(ra.fehler.message)).toBe(null);
    expect(rb.fehler, "die zweite wird abgewiesen, nicht still").not.toBe(null);
    expect(rb.fehler.kollision).toBe(true);
    expect(rb.fehler.zeilenKonflikt).toMatchObject({ teil: "miete", id: "mi-1" });
    expect(String(rb.fehler.message)).toContain("Mietvorgang „Minibagger 1,7 t“");
    expect(String(rb.fehler.message)).toContain("nichts wurde überschrieben");
    const m1 = (await server()).miete.find((m) => m.id === "mi-1");
    expect({ preis: m1.preis, notiz: m1.notiz }, "Monas Preis steht, Lenas Wert von vorher hat ihn nicht zurückgesetzt").toEqual({ preis: 60, notiz: null });
    expect(blob().filter((p) => p.zeilen === 1).length, "kein ganzer Wert").toBe(0);
    // NACH der Kollision : Lena wiederholt ihre Geste — sie läuft auf dem FRISCHEN Stand (Monas Preis bleibt), als Zeile
    B.an();
    const nochmal = await versuch(() => B.M.mieteSpeichern({ daten: eingabe({ ...MI1(), preis: 60 }, { notiz: "Lena, zweiter Versuch" }), wer: "Lena Lager", ...RECHT }));
    await ruhe();
    expect(nochmal.fehler && String(nochmal.fehler.message), "die Wiederholung geht durch").toBe(null);
    const m2 = (await server()).miete.find((m) => m.id === "mi-1");
    expect({ preis: m2.preis, notiz: m2.notiz }).toEqual({ preis: 60, notiz: "Lena, zweiter Versuch" });
    expect(m2.verlauf.map((v) => v.wer), "beide Schritte stehen im Verlauf des Mietvorgangs").toEqual(["Mona Lager", "Mona Lager", "Lena Lager"]);
    expect(blob().filter((p) => p.zeilen === 1).length, "auch die Wiederholung : kein ganzer Wert").toBe(0);
  }, 240000);

  it("zwei NEUE Mietvorgänge von zwei Geräten im Rennen : beide stehen am Server", async () => {
    await setzen(START());
    const { A, B } = await zweiGeraete(true);
    const { ra, rb } = await rennen(A, B,
      () => A.M.mieteSpeichern({ daten: NEU("Rüttelplatte"), wer: "Mona Lager", clientRequestId: "ruf-mona-1", ...RECHT }),
      () => B.M.mieteSpeichern({ daten: NEU("Bauzaun 20 m"), wer: "Lena Lager", clientRequestId: "ruf-lena-1", ...RECHT }));
    expect(ra.fehler && String(ra.fehler.message)).toBe(null);
    expect(rb.fehler && String(rb.fehler.message)).toBe(null);
    const n = await server();
    expect(n.miete.map((m) => m.bezeichnung)).toEqual(["Minibagger 1,7 t", "Stromaggregat", "Rüttelplatte", "Bauzaun 20 m"]);
    expect(blob().map((p) => `${p.op}:${p.zeilen}`)).toEqual([]);
    expect((await lesePar()).abweichend).toBe(0);
    // der Doppelklick (derselbe Ruf) gibt den vorhandenen zurück, legt keinen zweiten an
    A.an();
    const doppelt = await A.M.mieteSpeichern({ daten: NEU("Rüttelplatte"), wer: "Mona Lager", clientRequestId: "ruf-mona-1", ...RECHT });
    expect(doppelt.id).toBe(ra.ok.id);
    expect((await server()).miete.length).toBe(4);
  }, 240000);

  it("der ERSTE Mietvorgang überhaupt (der Wert trägt `miete` noch nicht) geht als Zeile", async () => {
    const ohne = START(); delete ohne.miete;
    await setzen(ohne);
    lsMaps.clear();
    const A = await mona(); A.F._readFromFuerBank(KARTE(true)); await A.S.sGet(KEY, null);
    G.protokoll.length = 0;
    const r = await versuch(() => A.M.mieteSpeichern({ daten: NEU("Erster"), wer: "Mona Lager", ...RECHT }));
    await ruhe();
    expect(r.fehler && String(r.fehler.message)).toBe(null);
    expect(blob().map((p) => `${p.op}:${p.zeilen}`), "kein ganzer Wert").toEqual([]);
    const n = await server();
    expect(n.miete.map((m) => m.bezeichnung)).toEqual(["Erster"]);
    expect((await lesePar()).abweichend).toBe(0);
    expect((await spiegelMiete()).map((x) => x.eintrag_id)).toEqual([n.miete[0].id]);
  }, 240000);

  it("Stornieren und Wiederherstellen gehen als Zeile ; nichts wird gelöscht", async () => {
    await setzen(START());
    lsMaps.clear();
    const A = await mona(); A.F._readFromFuerBank(KARTE(true)); await A.S.sGet(KEY, null);
    G.protokoll.length = 0;
    await A.M.mieteArchivieren({ id: "mi-2", art: "storniert", grund: "falsch erfasst", wer: "Mona Lager", ...RECHT });
    await ruhe();
    expect((await server()).miete.find((m) => m.id === "mi-2").archiv).toMatchObject({ art: "storniert", grund: "falsch erfasst" });
    await A.M.mieteWiederherstellen({ id: "mi-2", grund: "doch richtig", wer: "Mona Lager", ...RECHT });
    await ruhe();
    const n = await server();
    expect(n.miete.map((m) => m.id)).toEqual(["mi-1", "mi-2"]);
    expect(n.miete.find((m) => m.id === "mi-2").archiv).toBe(null);
    expect(blob().map((p) => `${p.op}:${p.zeilen}`)).toEqual([]);
    expect(tuerRufe().filter((p) => p.status === 200).length).toBe(2);
  }, 240000);

  it("eine andere Material-Geste (Regel-Teil : Ausgabe) bleibt beim heutigen Weg und trägt `miete` unverändert mit", async () => {
    await setzen(START());
    lsMaps.clear();
    const A = await mona(); A.F._readFromFuerBank(KARTE(true)); await A.S.sGet(KEY, null);
    G.protokoll.length = 0;
    await A.M.bewegungBuchen({ artikelId: "art-sh2", typ: "ausgabe", baustelle: BS, menge: 1, wer: "Mona Lager", empfaenger: "Berta Muster", empfaengerId: "ma-berta", gueltigeBaustellen: [BS] });
    await ruhe();
    expect(tuerRufe(), "Regel-Teil : keine Zeilen-Tür").toEqual([]);
    expect((await server()).miete).toEqual(START().miete);
    expect((await lesePar()).abweichend).toBe(0);
  }, 240000);

  it("der Server kennt den Teil nicht (Rückweg am Server, Schalter im Browser noch « an ») : der heutige Weg, die Geste geht nicht verloren", async () => {
    await setzen(START());
    await schalten(false);
    lsMaps.clear();
    const A = await mona(); A.F._readFromFuerBank(KARTE(true)); await A.S.sGet(KEY, null);
    G.protokoll.length = 0;
    const r = await versuch(() => A.M.mieteSpeichern({ daten: eingabe(MI1(), { notiz: "trotzdem geschrieben" }), wer: "Mona Lager", ...RECHT }));
    await ruhe();
    expect(r.fehler && String(r.fehler.message)).toBe(null);
    expect(tuerRufe().filter((p) => p.status >= 400).length, "die Tür hat den Teil abgelehnt").toBe(1);
    expect(blob().filter((p) => p.status === 200 && p.zeilen === 1).length, "danach der ganze Wert, wie heute").toBe(1);
    expect((await server()).miete.find((m) => m.id === "mi-1").notiz).toBe("trotzdem geschrieben");
    expect((await lesePar()).abweichend).toBe(0);
    await schalten(true);
  }, 240000);
});

// ============================================================
describe("⑤ Der Mitarbeiter bekommt `miete` nicht — auch nicht über die Zeilen", () => {
  beforeAll(async () => { await setzen(START()); }, 120000);

  it("Schalter AN : die Tür der Tabellen und die Teilsicht geben ihm keinen Mietvorgang, keinen Preis, keinen Vermieter", async () => {
    expect(await schalterWert()).toBe("an");
    expect((await spiegelMiete()).length, "Zeuge : die Zeilen liegen im Spiegel").toBe(2);
    const ganz = await als(BERTA_U, "select value from public.app_state where key = $1", [KEY]);
    expect(ganz.rows, "die KV-Zeile selbst liest er nicht").toEqual([]);
    const teil = await als(BERTA_U, "select public.app_state_eigen_lesen($1) r", [KEY]);
    const sichten = { tabellen: (await tabellen(BERTA_U)).wert, teil: JSON.parse(teil.rows[0].r.value) };
    for (const [name, wert] of Object.entries(sichten)) {
      expect(wert, name).toBeTruthy();
      expect(wert, name).not.toHaveProperty("miete");
      for (const z of ZEUGEN) expect(JSON.stringify(wert), `${name} · ${z}`).not.toContain(z);
      expect(wert.bewegungen.map((b) => b.id), `${name} : seine Sicht ist sonst da`).toEqual(["b-berta-sh2"]);
    }
  }, 240000);

  it("die Zeilen-Tabellen selbst : keine Zeile für ihn (Spiegel, Tür-Zeilen, Form)", async () => {
    const sp = await als(BERTA_U, "select teil, eintrag_id from public.material_kv_eintraege where quelle = $1", [KEY]);
    expect(sp.fehler !== null || sp.rows.length === 0, t(sp)).toBe(true);
    for (const tabelle of ["kv_zeilen", "kv_lese_form", "kv_zeilen_domaenen", "kv_lese_quellen"]) {
      const r = await als(BERTA_U, `select * from public.${tabelle} limit 5`);
      expect(r.fehler !== null || r.rows.every((z) => !ZEUGEN.some((w) => JSON.stringify(z).includes(w))), `${tabelle} : ${t(r).slice(0, 300)}`).toBe(true);
      if (tabelle === "kv_zeilen" || tabelle === "kv_lese_form") expect(r.fehler !== null || r.rows.length === 0, tabelle).toBe(true);
    }
    // die Materialwirtschaft liest ihre Zeilen wie die anderen Teile (dieselbe Policy : app_state_lesbar)
    const mona = await als(MONA_U, "select eintrag_id from public.material_kv_eintraege where quelle = $1 and teil = 'miete' order by 1", [KEY]);
    expect(mona.rows.map((x) => x.eintrag_id)).toEqual(["mi-1", "mi-2"]);
  }, 240000);

  it("über die Zeilen-Tür schreibt er nichts (weder miete noch audit)", async () => {
    const z0 = await zeile();
    for (const a of [{ teil: "miete", id: "mi-neu", alt: null, neu: t({ id: "mi-neu", bezeichnung: "x" }) },
      { teil: "miete", id: "mi-1", alt: MI1(), neu: t({ ...MI1(), preis: 0 }) }]) {
      const r = await tuer(BERTA_U, [a]);
      const verweigert = (r && r.fehler && r.fehler.code === "42501") || (r && r.ok === false);
      expect(verweigert, t(r)).toBe(true);
    }
    expect(await zeile()).toEqual(z0);
  }, 240000);

  it("sein Gerät (echter Client, Teilsicht) : state:material ohne `miete` ; seine Schreibung leert die Mietvorgänge nicht", async () => {
    lsMaps.clear();
    const B = await geraet(BERTA_U, { name: "Berta Muster", drole: "mitarbeiter" });
    B.F._readFromFuerBank(KARTE(true));
    const sicht = await B.S.sGet(KEY, null);
    expect(sicht).toBeTruthy();
    expect(sicht).not.toHaveProperty("miete");
    G.protokoll.length = 0;
    await versuch(() => B.M.rueckgabeEinreichen({ artikelId: "art-sh2", baustelle: BS, menge: 1, maId: "ma-berta", maName: "Berta Muster",
      fotoId: "file:la-rueck", fotoName: "rueck.jpg", notiz: null, zustand: "einsatzbereit" }));
    await ruhe();
    expect(tuerRufe(), "das MA-Konto ruft die Zeilen-Tür nicht").toEqual([]);
    expect((await server()).miete).toEqual(START().miete);
  }, 240000);
});

// ============================================================
describe("⑥ Rückweg : AUS, und wieder EIN", () => {
  it("AUS : Schalter weg, beide Spezifikationen wie vorher, Parität 0, kein Mietvorgang und keine Zeile gelöscht", async () => {
    await setzen(START());
    const z0 = await zeile();
    const n0 = (await spiegelMiete()).length;
    const r = await schalten(false);
    expect(r.schalter).toBe("aus");
    expect(await schalterWert()).toBe(null);
    expect(await tuerSpec()).toEqual(TUER_4);
    expect((await leseSpec()).length).toBe(9);
    expect(await zeile()).toEqual(z0);
    const p = await lesePar();
    expect({ gleich: p.gleich, abweichend: p.abweichend, form_fehlt: p.form_fehlt, unlesbar: p.unlesbar }, t(p)).toEqual({ gleich: 1, abweichend: 0, form_fehlt: 0, unlesbar: 0 });
    expect((await form()).form.r.miete).toEqual(START().miete);
    expect((await spiegelMiete()).length, "die Spur bleibt stehen, keine Spezifikation liest sie").toBe(n0);
    expect((await tabellen(MONA_U)).wert).toEqual(JSON.parse(z0.value));
  }, 240000);

  it("bei AUS schreibt ein Gerät den ganzen Wert wie heute ; danach EIN gleicht die Zeilen an (auch die veraltete Spur)", async () => {
    lsMaps.clear();
    const A = await mona(); A.F._readFromFuerBank(KARTE(false)); await A.S.sGet(KEY, null);
    G.protokoll.length = 0;
    await A.M.mieteSpeichern({ daten: eingabe(MI1(), { notiz: "bei AUS geändert" }), wer: "Mona Lager", ...RECHT });
    await A.M.mieteSpeichern({ daten: NEU("bei AUS angelegt"), wer: "Mona Lager", ...RECHT });
    await ruhe();
    expect(tuerRufe().filter((p) => p.status === 200 && /miete/.test(t(p))).length).toBe(0);
    expect((await lesePar()).abweichend).toBe(0);
    expect((await spiegelMiete()).find((x) => x.eintrag_id === "mi-1").daten.notiz, "Zeuge : die Spur ist veraltet").toBe(null);
    const r = await schalten(true);
    expect(r.mietvorgaenge).toBe(3);
    expect(r.paritaet.abweichend).toBe(0);
    const n = await server();
    expect((await spiegelMiete()).map((x) => x.daten).sort((a, b) => a.id.localeCompare(b.id))).toEqual([...n.miete].sort((a, b) => a.id.localeCompare(b.id)));
    expect((await tabellen(MONA_U)).wert).toEqual(n);
    expect((await tabellen(BERTA_U)).wert).not.toHaveProperty("miete");
  }, 240000);
});
