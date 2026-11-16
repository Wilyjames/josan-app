// ============================================================
//  LOT G · PERF 03.11.2026 — DIE AUSLÖSER VON public.app_state (20261103176000).
//
//  EINE Basis : alle Migrationen OHNE 20261103176000, Konten, Schalter wie
//  Prod (read_from, kv_spiegel, app_state_ma_schalter, c15-Türen : alle EIN,
//  lesend gesehen 03.11.), Werte in Prod-Grösse (state:conf2 ≈ 150 Ko,
//  app:stammdaten ≈ 30 Ko …). Zwei Kopien : « vorher » bleibt, « nachher »
//  bekommt die Migration (zweimal : rejouable).
//   ① MATRIX : Konten (master, einsatzleiter, lohn, qm, Mitarbeiter, ohne
//     Profil, service_role, ohne JWT) × Schlüssel (betroffene und nicht
//     betroffene, demo:, neu) × Schreibungen (PATCH mit Änderung — erlaubte
//     und verbotene —, gleicher Wert, nichts, upsert, insert, delete,
//     umbenennen, entfernen + wieder anlegen). Je Fall in EINER Transaktion
//     (rollback) : Ergebnis (Zeilen, RETURNING, Fehlermeldung + errcode), die
//     GESAMTE berührte Datenlage (jede Tabelle, in die geschrieben wurde,
//     Inhalt ohne Zeitstempel : app_state, kv_zeilen, kv_zeilen_fremd,
//     kv_zeilen_form, Spiegel, Signale, Quittungen, event_log …) und die
//     josan.*-Variablen — vorher ≡ nachher, Fall für Fall.
//   ② die Auslöser : neue WHEN, keine Garde verloren (dieselben Funktionen,
//     dieselben Ereignisse je Funktion, dieselbe Reihenfolge je Ereignis).
//   ③ Zeit je Schreibung vorher/nachher (abwechselnd, Mediane) und die Zeit
//     der Auslöser-Funktionen (track_functions) ; LOTG_BERICHT=<datei.json>.
//  ERFUNDENE DATEN (Musterstadt).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, SEED, MIG, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";

const NEU = "20261103176000_perf_app_state_ausloeser_when.sql";
const BERICHT = process.env.LOTG_BERICHT || "";
const uid = (i) => `00000000-0000-4000-8000-0000000c76${String(i).padStart(2, "0")}`;
const KONTEN = {
  master: { sub: uid(1), role: "disposition", drole: "master" },
  el: { sub: uid(2), role: "disposition", drole: "einsatzleiter" },
  lohn: { sub: uid(3), role: "disposition", drole: "lohn" },
  qm: { sub: uid(4), role: "disposition", drole: "qm" },
  ma: { sub: uid(5), role: "mitarbeiter", drole: null, ma: ["m-1", "Anna Muster"] },
  ohne: { sub: uid(6) },
};
const ALLE = [...Object.keys(KONTEN), "service", "dienst"];
const claimsVon = (k) => k === "dienst" ? "" : k === "service" ? JSON.stringify({ role: "service_role" })
  : JSON.stringify({ sub: KONTEN[k].sub, role: "authenticated" });

// ── erfundene Werte in Prod-Grösse ──
function zufall(seed) { let s = seed >>> 0; return () => { s = (s * 1103515245 + 12345) & 0x7fffffff; return s / 0x7fffffff; }; }
function werte() {
  const r = zufall(7);
  const txt = (n) => { let s = ""; while (s.length < n) s += "Musterstadt " + Math.floor(r() * 1e6) + " "; return s.slice(0, n); };
  const NAMEN = ["Anna Muster", ...Array.from({ length: 25 }, (_, i) => "Mann" + i + " Probe")];
  const WOCHEN = ["2026-10-05", "2026-10-12", "2026-10-19", "2026-10-26", "2026-11-02"];
  const conf2 = {};
  for (const w of WOCHEN) for (const m of NAMEN) {
    const schichten = {};
    for (let s = 0; s < 6; s++) schichten[`b${s}:t${s % 7}:p0`] = { st: "bestaetigt", ts: `2026-10-0${1 + s}T06:00:00.000Z`, quelle: "app", v: "fp" + s,
      snap: { d: "Mo", u: "07:00-15:00", b: "Baustelle " + s, t: "", f: "" } };
    conf2[`${w}_${m}`] = { ts: "2026-10-10T06:00:00.000Z", schichten, gedeckt: { am: "2026-10-10T06:00:00.000Z", schluessel: Object.keys(schichten) } };
  }
  const mitarbeiter = NAMEN.concat(Array.from({ length: 35 }, (_, i) => "Weitere" + i)).map((n, i) =>
    ({ id: "m-" + (i + 1), name: n, tel: "0170" + i, einsatzbereich: i % 9 ? "bau" : "buero", notiz: txt(300) }));
  return {
    "state:conf2": conf2,
    "app:stammdaten": { mitarbeiter, funktionen: Array.from({ length: 20 }, (_, i) => ({ id: "f" + i, name: txt(30) })), preis: 1.7, verbrauch: 9, kunden: [txt(2000)], urlaubTage: 30 },
    "state:dispoprofiles": Object.fromEntries(Array.from({ length: 15 }, (_, i) => ["p" + i, { name: txt(40), farbe: "#" + i, ansicht: txt(300) }])),
    "state:lohnsaetze": Object.fromEntries(Array.from({ length: 60 }, (_, i) => ["m-" + (i + 1), { satz: 15 + i, ab: "2026-01-01", notiz: txt(330) }])),
    "state:koordination": { todos: [{ id: "t1", text: txt(3000) }], ziele: [{ id: "z1", text: txt(1500) }], berichte: [txt(2000)], entscheidungen: [txt(2000)] },
    "plan:week:02.11-08.11.26": Object.fromEntries(Array.from({ length: 40 }, (_, i) => ["b" + i, { name: "Baustelle " + i,
      tage: Array.from({ length: 5 }, (_, t) => ({ t, leute: [NAMEN[(i + t) % NAMEN.length]], text: txt(120) })) }])),
    "plan:praesenz:02.11-08.11.26": { "m-1": { am: "2026-11-03T08:00:00Z" } },
    "geo:eaba960c4db4ca1753a35776b895039f": { lat: 50.1, lng: 8.6 },
    "state:antraege": Array.from({ length: 12 }, (_, i) => ({ id: "a" + i, typ: i % 2 ? "urlaub" : "krank", status: "offen", name: NAMEN[i], von: "2026-11-1" + (i % 9) })),
    "state:abschluss": Object.fromEntries(WOCHEN.map((w) => [w, { abgerechnet: w < "2026-10-20" }])),
    "state:lohnklaerung": Array.from({ length: 6 }, (_, i) => ({ id: "k" + i, nummer: "K-2026-11-00" + (i + 1), status: i < 3 ? "Frage gesendet" : "Antwort erhalten", frage: txt(200) })),
    "state:admin_reset_audit": [{ am: "2026-10-01", wer: "master", was: "reset" }],
    "state:fuelreq": { reqs: Array.from({ length: 10 }, (_, i) => ({ id: "fr" + i, ma: NAMEN[i], betrag: 50 + i })) },
    "state:qualis": [{ id: "q1", name: "Anna Muster", nachweise: [] }],
    "zz:unbekannt": { a: 1 },
    "demo:state:conf2": { x: 1 },
    "demo:state:lohnklaerung": [{ id: "k0", status: "Frage gesendet", frage: "x" }],
    "demo:plan:week:02.11-08.11.26": { b0: { name: "Demo" } },
    "state:conf": { "2026-10-05_Anna Muster": "2026-10-04T07:00:00.000Z" },
  };
}
const W = werte();
const J = (v) => JSON.stringify(v);
const mit = (k, f) => { const v = structuredClone(W[k]); f(v); return J(v); };
/** Je Schlüssel : Varianten einer Änderung (erlaubte und verbotene). */
const VARIANTEN = {
  "state:conf2": {
    // PS-01 (07.11.2026) : la semaine 2026-11-02 est passée — le MA n'y change plus une Schicht ; il réécrit sa clé (ts).
    eigen: mit("state:conf2", (v) => { v["2026-11-02_Anna Muster"].ts = "2026-11-06T06:00:00.000Z"; }),
    fremd: mit("state:conf2", (v) => { v["2026-11-02_Mann3 Probe"].schichten["b0:t0:p0"].st = "abgelehnt"; }),
    weg: mit("state:conf2", (v) => { delete v["2026-10-05_Mann4 Probe"]; }),
  },
  "app:stammdaten": {
    tel: mit("app:stammdaten", (v) => { v.mitarbeiter[3].tel = "999"; }),
    eigen: mit("app:stammdaten", (v) => { v.mitarbeiter[0].tel = "111"; }),
    weg: mit("app:stammdaten", (v) => { v.mitarbeiter.splice(5, 1); }),
    preis: mit("app:stammdaten", (v) => { v.preis = 1.9; }),
  },
  "state:dispoprofiles": { a: mit("state:dispoprofiles", (v) => { v.p3.farbe = "#fff"; }) },
  "state:lohnsaetze": { a: mit("state:lohnsaetze", (v) => { v["m-4"].satz = 99; }) },
  "state:koordination": {
    todos: mit("state:koordination", (v) => { v.todos.push({ id: "t2", text: "neu" }); }),
    ziele: mit("state:koordination", (v) => { v.ziele[0].text = "anders"; }),
  },
  "plan:week:02.11-08.11.26": { a: mit("plan:week:02.11-08.11.26", (v) => { v.b2.tage[1].text = "geändert"; }) },
  "demo:plan:week:02.11-08.11.26": { a: J({ b0: { name: "Demo2" } }) },
  "plan:praesenz:02.11-08.11.26": { a: J({ "m-1": { am: "2026-11-03T09:00:00Z" } }) },
  "geo:eaba960c4db4ca1753a35776b895039f": { a: J({ lat: 50.2, lng: 8.6 }) },
  "state:antraege": {
    entscheiden: mit("state:antraege", (v) => { v[1].status = "genehmigt"; }),
    neu: mit("state:antraege", (v) => { v.push({ id: "a99", typ: "urlaub", status: "offen", name: "Anna Muster" }); }),
  },
  "state:abschluss": { abrechnen: mit("state:abschluss", (v) => { v["2026-10-26"].abgerechnet = true; }) },
  "state:lohnklaerung": {
    antwort: mit("state:lohnklaerung", (v) => { Object.assign(v[0], { status: "Antwort erhalten", antwort: "erledigt", antwortVon: "EL", antwortTs: "2026-11-03T10:00:00Z" }); }),
    zwei: mit("state:lohnklaerung", (v) => { for (const i of [0, 1]) Object.assign(v[i], { status: "Antwort erhalten", antwort: "x", antwortVon: "EL", antwortTs: "2026-11-03T10:00:00Z" }); }),
    neu: mit("state:lohnklaerung", (v) => { v.push({ id: "k9", status: "Frage gesendet" }); }),
  },
  "demo:state:lohnklaerung": { neu: J([{ id: "k0", status: "Frage gesendet", frage: "x" }, { id: "k1" }]) },
  "state:admin_reset_audit": {
    anhaengen: mit("state:admin_reset_audit", (v) => { v.push({ am: "2026-11-03", wer: "master", was: "reset" }); }),
    aendern: J([{ am: "2026-10-01", wer: "jemand", was: "reset" }]),
  },
  "state:fuelreq": { a: mit("state:fuelreq", (v) => { v.reqs[2].betrag = 1; }) },
  "state:qualis": { a: J([{ id: "q1", name: "Anna Muster", nachweise: [{ id: "n1" }] }]) },
  "zz:unbekannt": { a: J({ a: 2 }) },
  "demo:state:conf2": { a: J({ x: 2 }) },
  "state:conf": { a: J({ "2026-10-05_Anna Muster": "2026-10-04T08:00:00.000Z" }) },
};
const NEUE_SCHLUESSEL = { "plan:week:09.11-15.11.26": J({ b0: { name: "B" } }), "geo:neu0001": J({ lat: 1 }), "state:lohnklaerung_x": J([]),
  "demo:state:antraege": J([{ id: "d1", status: "genehmigt" }]), "state:neu_unbekannt": J({}), "plan:praesenz:09.11-15.11.26": J({}) };

/** Alle Fälle : [konto, art, key, wert?, name]. */
function faelle() {
  const f = [];
  for (const k of ALLE) {
    for (const [key, vs] of Object.entries(VARIANTEN)) {
      for (const [n, v] of Object.entries(vs)) f.push([k, "patch", key, v, n]);
      f.push([k, "upsert", key, Object.values(vs)[0], "upsert"]);
      f.push([k, "gleich", key, J(W[key]), "gleicher Wert, Version+1"]);
      f.push([k, "nichts", key, null, "set value = value"]);
      f.push([k, "delete", key, null, "delete"]);
      f.push([k, "hin_und_zurueck", key, Object.values(vs).at(-1), "ändern, dann zurück"]);
    }
    for (const [key, v] of Object.entries(NEUE_SCHLUESSEL)) f.push([k, "insert", key, v, "insert neu"]);
    f.push([k, "umbenennen", "state:lohnklaerung", "state:lohnklaerung_alt", "umbenennen weg"]);
    f.push([k, "umbenennen", "zz:unbekannt", "demo:state:lohnklaerung_2", "umbenennen hin"]);
    f.push([k, "umbenennen", "plan:week:02.11-08.11.26", "plan:week:alt", "umbenennen Woche"]);
  }
  return f;
}

const DBS = {};
let db;
const q = async (sql, p) => (await db.query(sql, p)).rows;
let SPALTEN;   // je Tabelle : die Spalten ohne Uhr/Zufall

async function ausfuehren(art, key, wert) {
  switch (art) {
    case "patch": case "gleich":
      return q("update public.app_state set value = $2, version = version + 1 where key = $1 returning key, value, version", [key, wert]);
    case "nichts":
      return q("update public.app_state set value = value where key = $1 returning key, value, version", [key]);
    case "upsert": case "insert":
      return q(`insert into public.app_state (key, value, version) values ($1, $2, 1)
        on conflict (key) do update set value = excluded.value, version = public.app_state.version + 1 returning key, value, version`, [key, wert]);
    case "delete":
      return q("delete from public.app_state where key = $1 returning key, version", [key]);
    case "umbenennen":
      return q("update public.app_state set key = $2 where key = $1 returning key, version", [key, wert]);
    case "hin_und_zurueck": {
      const a = await q("update public.app_state set value = $2, version = version + 1 where key = $1 returning key, version", [key, wert]);
      const b = await q("update public.app_state set value = $2, version = version + 1 where key = $1 returning key, value, version", [key, J(W[key])]);
      return [...a, ...b];
    }
  }
  throw new Error(art);
}

const JOSAN = ["teilrecht_verglichen", "dokument_ma_teil", "dokument_ma_dok", "dokument_ma_hash", "rollen", "kv_zeilen_tuer_aktiv",
  "eventlog_stand_inkrementell", "papierkorb_grund", "lesestand", "intern"];
// Zeitstempel IN jsonb (event_log.payload …) : now() erscheint mit Versatz (+01:00), die erfundenen Werte mit « Z »
const UHR = "\\d{4}-\\d\\d-\\d\\dT\\d\\d:\\d\\d:\\d\\d(\\.\\d+)?[+-]\\d\\d:\\d\\d";
/** Ein Fall in einer Transaktion : Ergebnis + alles, was er geschrieben hat. */
async function fall([konto, art, key, wert]) {
  await db.exec("begin");
  try {
    const st = async () => Object.fromEntries((await q(`select relname, n_tup_ins + n_tup_upd + n_tup_del + n_tup_hot_upd n
      from pg_stat_xact_user_tables`)).map((x) => [x.relname, Number(x.n)]));
    const s0 = await st();
    await q("select set_config('request.jwt.claims', $1, true)", [claimsVon(konto)]);
    if (konto !== "dienst") await db.exec("set local role authenticated");
    let ergebnis;
    await db.exec("savepoint f");
    try { ergebnis = { ok: (await ausfuehren(art, key, wert)) }; await db.exec("release savepoint f"); }
    catch (e) { ergebnis = { fehler: String(e.message), code: e.code }; await db.exec("rollback to savepoint f"); }
    await db.exec("reset role");
    const josan = Object.fromEntries(await Promise.all(JOSAN.map(async (n) => [n, (await q("select current_setting($1, true) v", ["josan." + n]))[0].v])));
    const s1 = await st();
    const beruehrt = Object.keys(s1).filter((t) => s1[t] !== (s0[t] || 0)).sort();
    const inhalt = {};
    for (const t of beruehrt) {
      const sp = SPALTEN[t];
      if (!sp) { inhalt[t] = "?"; continue; }
      inhalt[t] = (await q(`select md5(coalesce(string_agg(x, E'\\n' order by x), '')) h, count(*)::int n
        from (select regexp_replace(jsonb_build_array(${sp.map((c) => `t.${c}`).join(", ")})::text, $1, 'UHR', 'g') x from public.${t} t) s`, [UHR]))[0];
    }
    return { ergebnis, josan, beruehrt, inhalt };
  } finally { await db.exec("rollback"); }
}

async function spaltenLesen() {
  const r = await q(`select c.table_name t, array_agg(quote_ident(c.column_name)::text order by c.ordinal_position) s
      from information_schema.columns c join pg_class k on k.relname = c.table_name and k.relnamespace = 'public'::regnamespace and k.relkind in ('r', 'p')
     where c.table_schema = 'public' and c.data_type not in ('timestamp with time zone', 'timestamp without time zone')
       and coalesce(c.column_default, '') not like '%gen_random_uuid%' and coalesce(c.column_default, '') not like '%now()%'
     group by 1`);
  return Object.fromEntries(r.map((x) => [x.t, x.s]));
}

// ── Zeit ──
const MESSUNG = [
  ["master", "geo:eaba960c4db4ca1753a35776b895039f", "kleiner Schlüssel"],
  ["master", "state:dispoprofiles", "mittlerer Schlüssel (dispoprofiles)"],
  ["master", "state:koordination", "mittlerer Schlüssel (koordination)"],
  ["master", "state:conf2", "state:conf2 ≈150 Ko (Dispo)"],
  ["master", "app:stammdaten", "app:stammdaten (Dispo)"],
  ["ma", "state:conf2", "state:conf2, Mitarbeiter (eigene Antwort)"],
  ["el", "plan:week:02.11-08.11.26", "plan:week, Einsatzleitung"],
];
async function messen(konto, key, n) {
  const v1 = Object.values(VARIANTEN[key]).find((v) => v) , v0 = J(W[key]);
  const wert = konto === "ma" && key === "state:conf2" ? VARIANTEN[key].eigen : v1;
  await db.exec("begin");
  try {
    await db.exec("set local track_functions = 'all'");
    const tr = async () => Object.fromEntries((await q(`select f.funcname, f.total_time t from pg_stat_xact_user_functions f
      where f.funcname in (select p.proname from pg_trigger g join pg_proc p on p.oid = g.tgfoid where g.tgrelid = 'public.app_state'::regclass)`)).map((x) => [x.funcname, x.t]));
    await q("select set_config('request.jwt.claims', $1, true)", [claimsVon(konto)]);
    await db.exec("set local role authenticated");
    await q("update public.app_state set value = $2, version = version + 1 where key = $1", [key, v0]);   // anwärmen
    await db.exec("reset role");
    const f0 = await tr();
    await db.exec("set local role authenticated");
    const t0 = performance.now();
    for (let i = 0; i < n; i++) await q("update public.app_state set value = $2, version = version + 1 where key = $1", [key, i % 2 ? v0 : wert]);
    const ms = (performance.now() - t0) / n;
    await db.exec("reset role");
    const f1 = await tr();
    const je = Object.fromEntries(Object.keys(f1).map((k) => [k, (f1[k] - (f0[k] || 0)) / n]));
    return { ms, ausloeser: Object.values(je).reduce((a, b) => a + b, 0), je };
  } finally { await db.exec("rollback"); }
}
const median = (l) => { const t = [...l].sort((a, b) => a - b); return t[Math.floor(t.length / 2)]; };

let VOR, NACH, FAELLE, ZEIT, AUSLOESER;
const ausloeser = async () => q(`select t.tgname, p.proname, t.tgtype::int tgtype, pg_get_triggerdef(t.oid) def
  from pg_trigger t join pg_proc p on p.oid = t.tgfoid where t.tgrelid = 'public.app_state'::regclass and not t.tgisinternal order by t.tgname`);

beforeAll(async () => {
  db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of migrationsListe()) if (f !== NEU) await spielen(db, f);
  await db.exec(fs.readFileSync(SEED, "utf8"));
  await supabaseTischrechte(db);
  for (const [n, k] of Object.entries(KONTEN)) {
    await q("insert into auth.users (id, email) values ($1, $2)", [k.sub, n + "@lotg.test"]);
    if (!k.role) continue;
    if (k.ma) await q("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name) values ($1,$2,$3,$4,$5,$6)", [k.sub, n + "@lotg.test", k.role, k.drole, ...k.ma]);
    else await q("insert into public.profiles (id, email, role, drole) values ($1,$2,$3,$4)", [k.sub, n + "@lotg.test", k.role, k.drole]);
  }
  // Schalter wie Prod 03.11. (lesend) : read_from (252 Einträge), kv_spiegel, MA- und c15-Schalter alle EIN
  const prod = JSON.parse(fs.readFileSync(path.join(process.cwd(), "src/__tests__/lot-g/prod-schalter-0311.json"), "utf8"));
  await q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb), ('kv_spiegel', $2::jsonb)
    on conflict (key) do update set value = excluded.value`, [J(prod.read_from), J(prod.kv_spiegel)]);
  await q("update public.app_state_ma_schalter set scharf = true, unbekannt_sperren = true, teil_scharf = true, feld_scharf = true");
  await q("update public.app_state_c15_schalter set scharf = true");
  for (const [k, v] of Object.entries(W))
    await q("insert into public.app_state (key, value, version) values ($1, $2, 5) on conflict (key) do update set value = excluded.value, version = 5", [k, J(v)]);
  const abbild = await db.dumpDataDir("none");
  await db.close();
  // beide Welten frisch aus DEMSELBEN Abbild (dieselbe Sitzungsgeschichte : keine GUC-Reste der Migrationen)
  DBS.vorher = new PGlite({ extensions: { pgcrypto }, loadDataDir: abbild });
  await DBS.vorher.waitReady;
  DBS.nachher = new PGlite({ extensions: { pgcrypto }, loadDataDir: abbild });
  await DBS.nachher.waitReady;
  db = DBS.nachher;
  await spielen(db, NEU);
  await spielen(db, NEU);
  SPALTEN = await spaltenLesen();
  AUSLOESER = { vorher: null, nachher: await ausloeser() };
  FAELLE = faelle();
  NACH = [];
  for (const f of FAELLE) NACH.push(await fall(f));
  db = DBS.vorher;
  AUSLOESER.vorher = await ausloeser();
  VOR = [];
  for (const f of FAELLE) VOR.push(await fall(f));
  // Zeit : abwechselnd, nach einem nicht gezählten Durchgang
  const RUNDEN = +(process.env.LOTG_RUNDEN || 5), N = +(process.env.LOTG_N || 6);
  const roh = { vorher: {}, nachher: {} };
  for (let r = 0; r <= RUNDEN; r++)
    for (const seite of ["vorher", "nachher"]) {
      db = DBS[seite];
      for (const [k, key, name] of MESSUNG) {
        const m = await messen(k, key, N);
        if (r === 0) continue;
        (roh[seite][name] ||= []).push(m);
      }
    }
  ZEIT = {};
  for (const [, , name] of MESSUNG) {
    const z = (s) => ({ ms: +median(roh[s][name].map((x) => x.ms)).toFixed(2), ausloeser_ms: +median(roh[s][name].map((x) => x.ausloeser)).toFixed(2),
      je: Object.fromEntries(Object.keys(roh[s][name][0].je).map((f) => [f, +median(roh[s][name].map((x) => x.je[f] || 0)).toFixed(3)]).filter(([, v]) => v >= 0.01)) });
    ZEIT[name] = { vorher: z("vorher"), nachher: z("nachher") };
  }
  const bericht = { faelle: FAELLE.length, zeit_ms_median: Object.fromEntries(Object.entries(ZEIT).map(([n, z]) => [n,
    { vorher: z.vorher.ms, nachher: z.nachher.ms, ausloeser_vorher: z.vorher.ausloeser_ms, ausloeser_nachher: z.nachher.ausloeser_ms }])), detail: ZEIT };
  console.log(JSON.stringify(bericht.zeit_ms_median, null, 1));
  if (BERICHT) fs.writeFileSync(BERICHT, JSON.stringify(bericht, null, 1));
}, 1800000);
afterAll(async () => { for (const d of Object.values(DBS)) await d.close(); });

describe("LOT G · ① dieselben Urteile, dieselben Wirkungen", () => {
  it("die Matrix ist nicht leer : erlaubt, verboten (mit Meldung), stille Fälle, Zeilen, Spiegel", () => {
    const fehler = VOR.filter((v) => v.ergebnis.fehler);
    const ok = VOR.filter((v) => v.ergebnis.ok?.length);
    expect(FAELLE.length).toBeGreaterThan(900);
    expect(fehler.length).toBeGreaterThan(50);
    expect(ok.length).toBeGreaterThan(200);
    const meldungen = new Set(fehler.map((v) => v.ergebnis.fehler));
    for (const m of ["C15 E18", "C15 E21", "Keine Berechtigung — die Einsatzleitung", "Keine Berechtigung — diesen Speicher schreibt das Mitarbeiterkonto"])
      expect([...meldungen].some((x) => x.startsWith(m)), m).toBe(true);
    expect(VOR.some((v) => v.beruehrt.includes("kv_zeilen"))).toBe(true);
    expect(VOR.some((v) => v.beruehrt.includes("kv_zeilen_form"))).toBe(true);
    expect(VOR.some((v) => v.beruehrt.includes("app_state_signal"))).toBe(true);
  });
  it("jeder Fall : Ergebnis, Fehlermeldung + errcode, berührte Tabellen, ihr Inhalt, josan.* — vorher ≡ nachher", () => {
    const abw = [];
    FAELLE.forEach((f, i) => {
      if (JSON.stringify(VOR[i]) !== JSON.stringify(NACH[i])) abw.push({ fall: f.slice(0, 3).concat(f[4]), vorher: VOR[i], nachher: NACH[i] });
    });
    if (abw.length && process.env.LOTG_ABW) fs.writeFileSync(process.env.LOTG_ABW, JSON.stringify(abw, null, 1));
    expect(abw.length).toBe(0);
  });
  it("kv_zeilen : entfernen setzt daten = NULL, wieder anlegen füllt die Zeile (beide Welten gleich, nicht leer)", () => {
    const i = FAELLE.findIndex((f) => f[0] === "dienst" && f[1] === "hin_und_zurueck" && f[2] === "app:stammdaten");
    expect(VOR[i].beruehrt).toContain("kv_zeilen");
    expect(NACH[i]).toEqual(VOR[i]);
  });
});

describe("LOT G · ② die Auslöser : WHEN neu, keine Garde verloren", () => {
  it("dieselben Funktionen je Ereignis, in derselben Reihenfolge", () => {
    // tgtype : 2 = BEFORE, 4 = INSERT, 8 = DELETE, 16 = UPDATE
    const folge = (l) => Object.fromEntries([4, 8, 16].map((e) => [e, Object.fromEntries([true, false].map((b) => [b ? "before" : "after",
      l.filter((t) => (t.tgtype & e) && Boolean(t.tgtype & 2) === b).map((t) => t.proname)]))]));
    expect(folge(AUSLOESER.nachher)).toEqual(folge(AUSLOESER.vorher));
  });
  it("die neuen WHEN, genau an den fünf Auslösern (und ihren _neu/_weg)", () => {
    const def = Object.fromEntries(AUSLOESER.nachher.map((t) => [t.tgname, t.def]));
    for (const t of ["trg_17_c15_e18_schreibluecken", "trg_17_c15_e18_schreibluecken_weg", "trg_17_c15_e21_entscheiden", "trg_17_c15_e21_entscheiden_weg",
      "trg_20_lohnklaerung_nur_die_antwort", "trg_20_lohnklaerung_nur_die_antwort_neu", "trg_20_lohnklaerung_nur_die_antwort_weg",
      "trg_96_kv_zeilen_form", "trg_97_u1_kv_zeilen_blob"]) expect(def[t], t).toMatch(/ WHEN /);
    const vorher = Object.fromEntries(AUSLOESER.vorher.map((t) => [t.tgname, t.def]));
    const geaendert = Object.keys(def).filter((t) => def[t] !== vorher[t]).sort();
    expect(geaendert).toEqual(["trg_17_c15_e18_schreibluecken", "trg_17_c15_e18_schreibluecken_weg", "trg_17_c15_e21_entscheiden",
      "trg_17_c15_e21_entscheiden_weg", "trg_20_lohnklaerung_nur_die_antwort", "trg_20_lohnklaerung_nur_die_antwort_neu",
      "trg_20_lohnklaerung_nur_die_antwort_weg", "trg_96_kv_zeilen_form", "trg_97_u1_kv_zeilen_blob"]);
    expect(AUSLOESER.nachher.length).toBe(AUSLOESER.vorher.length + 4);
  });
  it("die Migration : kein Drop einer Garde, keine Policy, kein Grant, keine Daten", () => {
    const sql = fs.readFileSync(path.join(MIG, NEU), "utf8").split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(sql).not.toMatch(/drop trigger|drop function|create policy|alter policy|grant |delete from|truncate/i);
    expect(sql).toMatch(/create or replace trigger/);
  });
});

describe("LOT G · ③ Zeit je Schreibung", () => {
  it("die Auslöser-Zeit sinkt bei grossen Schlüsseln (trg_97_u1 : eine Zerlegung, keine Sperre unveränderter Zeilen)", () => {
    for (const n of ["state:conf2 ≈150 Ko (Dispo)", "app:stammdaten (Dispo)"]) {
      const v = ZEIT[n].vorher.je.kv_zeilen_blob_nachziehen, w = ZEIT[n].nachher.je.kv_zeilen_blob_nachziehen;
      expect(w, n).toBeLessThan(v * 0.9);   // gemessen ≈ 0,6 (Rauschen der geteilten Maschine)
    }
    for (const n of Object.keys(ZEIT)) {
      for (const f of ["c15_e18_garde", "c15_e21_garde", "lohnklaerung_nur_die_antwort"])
        if (!/koordination|plan:week/.test(n) || f !== "c15_e18_garde") expect(ZEIT[n].nachher.je[f] || 0, n + " " + f).toBe(0);
    }
  });
});
