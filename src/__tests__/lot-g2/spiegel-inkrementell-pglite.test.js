// ============================================================
//  LOT G2 · PERF 03.11.2026 — DIE SPIEGEL SCHREIBEN NUR, WAS SICH ÄNDERT
//  (20261103176500 : trg_95_kv_spiegel → Bestätigungen / kv4_spiegeln,
//  trg_96_kv_lese_form → kv_lese_form_berechnen).
//
//  EINE Basis (_welt.js : alle Migrationen ohne NEU, Schalter wie Prod,
//  Werte in Prod-Grösse und -Gestalt). Zwei Kopien desselben Abbilds :
//  « vorher » bleibt, « nachher » bekommt die Migration (zweimal : rejouable).
//   ① FOLGE : je Spiegel-Schlüssel LOTG2_N (200) zufällige Schreibungen —
//     ändern, hinzufügen, entfernen von Schichten / Einträgen / Fiches,
//     doppelte und fehlende Kennungen, Teil {} / [], derselbe Wert, mehrere
//     Konten (Disposition, Einsatzleitung, Lohn, Mitarbeiter, service_role,
//     ohne JWT) ; für die Bestätigungen dazu ABDRIFT (Schicht weg — Kaskade —,
//     Schicht neu — auflösbar —, Mitarbeiter neu, Spiegel AUS/AN, ungültiges
//     Datum, Absage ohne Grund, zwei Namen derselben Gruppe). Jede Schreibung
//     in BEIDEN Welten, je in einer Transaktion : Ergebnis (Zeilen, Meldung,
//     errcode), berührte Tabellen und ihr GANZER Inhalt (ohne Uhr/Zufall :
//     Spiegel, Bestätigungen, kv_lese_form, kv_spiegel_fehler, event_log …),
//     die Parität der Domäne (*_paritaet) und josan.* — vorher ≡ nachher,
//     Schritt für Schritt ; die Parität ohne fehlt/abweichend/unlesbar.
//   ② die ganze Übernahme NACH jeder Bestätigungs-Schreibung (nachher, in
//     einer zurückgerollten Transaktion) schreibt NICHTS mehr ; die liegende
//     Lese-Form = kvl_form(…) der alten Rechnung.
//   ③ kv_lese_form_berechnen ≡ kvl_form und kv_spiegel_teile ≡ kv4_teile
//     (Zeilen, Reihenfolge, Meldung) über ALLE Lese-Spezifikationen und
//     Rand-Werte (Wurzel kein Objekt, Teil {} / [] / null / Zahl, doppelte /
//     fehlende Kennungen, Schlüssel ausserhalb der Teile).
//   ④ Zeit je Schreibung vorher/nachher (Mediane, abwechselnd) und die Zeit
//     der Auslöser-Funktionen (track_functions) ; LOTG2_BERICHT=<datei.json>.
//  ERFUNDENE DATEN (Musterstadt).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import { MIG, spielen } from "../bugs947/l15/_pglite-dekor.js";
import { basisAbbild, welt, werte, J, claimsVon, zufall, NAMEN, WOCHEN } from "./_welt.js";

const NEU = "20261103176500_lot_g2_spiegel_inkrementell.sql";
// ZUG5-ROT (04.11.2026) : N = 200 (≈ 15 s par unité de N sous charge, plus 2 min fixes) ne finissait pas
// dans les 900 s d'un fichier de la suite. Défaut : 25 (≈ 8–9 min sous charge) ; le passage long
// (celui du lot, N = 200) : LOTG2_N=200. Mêmes contrôles de parité à chaque pas ; la couverture des
// sortes d'Abdrift est garantie par construction (folge()), plus par le hasard d'un grand N.
const N = +(process.env.LOTG2_N || 25);
const BERICHT = process.env.LOTG2_BERICHT || "";
const W = werte();
const SCHLUESSEL = Object.keys(W);
// Uhr = now() : mit Sekundenbruchteilen, oder in den Stunden dieses Laufs (UTC, +1, +2 ; auch auf Sekunden
// gerundet, wie Auslöser sie schreiben). Die erfundenen Zeiten (volle Sekunden, andere Stunden) bleiben im Vergleich.
const STUNDEN = (() => { const l = new Set(); for (let h = -1; h < 8; h++) for (const tz of [0, 1, 2]) {
  const d = new Date(Date.now() + (h + tz) * 3600e3).toISOString(); l.add(d.slice(0, 10) + "[T ]" + d.slice(11, 13)); } return [...l].join("|"); })();
const UHR = `(\\d{4}-\\d\\d-\\d\\d[T ]\\d\\d:\\d\\d:\\d\\d\\.\\d+|(${STUNDEN}):\\d\\d:\\d\\d)(Z|[+-]\\d\\d(:\\d\\d)?)?`;
const JOSAN = ["intern", "teilrecht_verglichen", "rollen", "kv_zeilen_tuer_aktiv", "lesestand"];

const DBS = {};
let SPALTEN, PARITAET, LESE, STRENG;
const q = async (db, sql, p) => (await db.query(sql, p)).rows;

async function spaltenLesen(db) {
  const r = await q(db, `select c.table_name t, array_agg(quote_ident(c.column_name)::text order by c.ordinal_position) s
      from information_schema.columns c join pg_class k on k.relname = c.table_name and k.relnamespace = 'public'::regnamespace and k.relkind in ('r', 'p')
     where c.table_schema = 'public'
       and coalesce(c.column_default, '') not like '%gen_random_uuid%'
       and coalesce(c.column_default, '') not like '%nextval%' and c.is_identity = 'NO'
     group by 1`);
  return Object.fromEntries(r.map((x) => [x.t, x.s]));
}

// ── die Schritte ──
const uuidAus = (s) => { const h = [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7).toString(16).padStart(8, "0"); return `${h}-0000-4000-8000-00000000g2`.replace("g2", "0002"); };

function folge() {
  const r = zufall(20261103);
  const pick = (l) => l[Math.floor(r() * l.length)];
  const schritte = [];
  const ABDRIFT = ["schicht_weg", "schicht_neu", "ma_neu", "aus", "an", "an"];
  let abdriftNr = 0;   // ZUG5-ROT : les six premières Abdrift (conf2 puis conf) parcourent ABDRIFT — chaque sorte présente à tout N ≥ 23
  for (const key of SCHLUESSEL) for (let i = 0; i < N; i++) {
    if (key === "state:conf2" || key === "state:conf") {
      if (i % 9 === 4) {
        const gezogen = pick(ABDRIFT);
        const art = abdriftNr < ABDRIFT.length ? ABDRIFT[abdriftNr] : gezogen; abdriftNr++;
        schritte.push({ key, art, w: WOCHEN[1 + Math.floor(r() * 4)], b: Math.floor(r() * 5), t: Math.floor(r() * 7), n: i });
        continue;
      }
    }
    const konto = key === "state:conf2" ? pick(["master", "master", "ma", "ma", "el", "service", "dienst"])
      : pick(["master", "master", "master", "el", "lohn", "ma", "service", "dienst"]);
    schritte.push({ key, art: "schreiben", konto, saat: Math.floor(r() * 1e9) });
  }
  return schritte;
}

/** Eine zufällige Änderung eines Werts (JS) ; r : Zufall. */
function aendern(key, alt, r, konto) {
  const pick = (l) => l[Math.floor(r() * l.length)];
  const v = structuredClone(alt);
  const txt = () => "Neu " + Math.floor(r() * 1e6);
  if (r() < 0.06) return v;   // derselbe Wert (Version + 1)
  if (key === "state:conf2") {
    if (r() < 0.3) {   // Heilung : die ungültigen Einträge (Datum, Absage ohne Grund, stellvertretend) weg — sonst wirft jede Übernahme
      for (const e of Object.values(v)) if (e && typeof e === "object" && e.schichten && typeof e.schichten === "object")
        for (const [sk, x] of Object.entries(e.schichten)) if (x && typeof x === "object"
          && (x.ts === "kein Datum" || (x.st === "abgelehnt" && !x.grund) || (x.stellvertretend !== undefined && typeof x.stellvertretend !== "boolean"))) delete e.schichten[sk];
      return v;
    }
    const name = konto === "ma" ? "Anna Muster" : pick(NAMEN.concat(["Neu Mann", "anna  MUSTER"]));
    const k = `${pick(WOCHEN)}_${name}`;
    const e = v[k] ||= { ts: "2026-11-03T08:00:00.000Z", schichten: {} };
    if (typeof e !== "object" || Array.isArray(e)) { v[k] = { schichten: {} }; return v; }
    const sch = e.schichten && typeof e.schichten === "object" ? e.schichten : (e.schichten = {});
    const sks = Object.keys(sch);
    const x = r();
    if (x < 0.35 && sks.length) {
      const s = sch[pick(sks)];
      if (s && typeof s === "object") { s.st = pick(["bestaetigt", "abgelehnt", "pendeln", "offen", "quatsch"]); if (s.st === "abgelehnt" && r() < 0.8) s.grund = "krank"; s.ts = r() < 0.9 ? `2026-11-0${1 + Math.floor(r() * 8)}T0${Math.floor(r() * 9)}:00:00.000Z` : undefined; }
    } else if (x < 0.55) sch[`b${Math.floor(r() * 6)}:t${Math.floor(r() * 7)}:p${Math.floor(r() * 2)}`] = { st: "bestaetigt", ts: "2026-11-03T09:00:00.000Z", v: "fp" + Math.floor(r() * 9), snap: { d: "Di" } };
    else if (x < 0.68 && sks.length) delete sch[pick(sks)];
    else if (x < 0.75 && konto !== "ma") delete v[Object.keys(v).find((k) => /_anna {2}MUSTER$/.test(k)) || k];
    else if (x < 0.83) e.gedeckt = { am: "2026-11-03T10:00:00.000Z", schluessel: sks.slice(0, Math.floor(r() * 3)) };
    else if (x < 0.86 && sks.length) sch[pick(sks)].ts = "kein Datum";            // ungültig : derselbe Fehler, dieselbe Stelle
    else if (x < 0.89 && sks.length) { const s = sch[pick(sks)]; s.st = "abgelehnt"; delete s.grund; }   // Absage ohne Grund (CHECK)
    else if (x < 0.92 && sks.length) sch[pick(sks)].stellvertretend = pick([true, false, "ja"]);
    else if (x < 0.95) sch[pick(sks.concat(["b9:t9:p9"]))] = pick([7, "x", null]);
    else e.ts = "2026-11-03T11:00:00.000Z";
    return v;
  }
  if (key === "state:conf") {
    if (r() < 0.3) { for (const [k, x] of Object.entries(v)) if (x === "kein Datum") delete v[k]; return v; }
    const k = `${pick(WOCHEN)}_${pick(NAMEN.concat(["anna muster"]))}`;
    const x = r();
    if (x < 0.5) v[k] = `2026-11-0${1 + Math.floor(r() * 8)}T08:00:00.000Z` + (r() < 0.3 ? "|whatsapp" : "");
    else if (x < 0.8) { const ks = Object.keys(v); if (ks.length) delete v[pick(ks)]; }
    else if (x < 0.87) v[k] = "kein Datum";
    else v[k] = pick([{ a: 1 }, 3]);
    return v;
  }
  // allgemeine Gestalt : Liste an der Wurzel, oder Objekt mit Teilen
  const liste = (l) => {
    const x = r();
    const ids = l.filter((e) => e && typeof e === "object").map((e) => e.id);
    if (x < 0.4 && l.length) { const i = Math.floor(r() * l.length); if (l[i] && typeof l[i] === "object") l[i] = { ...l[i], notiz: txt() }; }
    else if (x < 0.6) l.splice(Math.floor(r() * (l.length + 1)), 0, { id: "neu-" + Math.floor(r() * 1e6), notiz: txt(), fahrzeugId: "fz1", typId: "dt1" });
    else if (x < 0.78 && l.length) l.splice(Math.floor(r() * l.length), 1);
    else if (x < 0.83 && ids.length) l.push({ id: pick(ids), notiz: "doppelt" });
    else if (x < 0.87) l.push({ notiz: "ohne id" });
    else if (x < 0.92 && l.length > 1) { const a = Math.floor(r() * l.length), b = Math.floor(r() * l.length); [l[a], l[b]] = [l[b], l[a]]; }
    else if (x < 0.95) l.push(pick([1, "x", null, []]));
    return l;
  };
  const objekt = (o) => {
    const ks = Object.keys(o); const x = r();
    if (x < 0.45 && ks.length) { const k = pick(ks); o[k] = o[k] && typeof o[k] === "object" && !Array.isArray(o[k]) ? { ...o[k], notiz: txt() } : txt(); }
    else if (x < 0.7) o["neu" + Math.floor(r() * 1e6)] = { notiz: txt() };
    else if (ks.length) delete o[pick(ks)];
    return o;
  };
  if (Array.isArray(v)) return liste(v);
  if (!v || typeof v !== "object") return v;
  const teile = Object.keys(v);
  const t = pick(teile.concat(["zz_extra"]));
  const x = r();
  if (x < 0.04) v[t] = pick([{}, [], null, 5]);
  else if (x < 0.06) delete v[t];
  else if (Array.isArray(v[t])) liste(v[t]);
  else if (v[t] && typeof v[t] === "object") objekt(v[t]);
  else v[t] = typeof v[t] === "number" ? v[t] + 1 : txt();
  return v;
}

async function beruehrt(db) {
  return Object.fromEntries((await q(db, "select relname, n_tup_ins + n_tup_upd + n_tup_del + n_tup_hot_upd n from pg_stat_xact_user_tables")).map((x) => [x.relname, Number(x.n)]));
}
async function inhalt(db, t) {
  const sp = SPALTEN[t];
  if (!sp) return "?";
  // event_log : die Zeilen-Kennungen (gen_random_uuid) im Protokoll sind Zufall — die Spalten der Tabellen selbst nicht maskiert
  const zufall = /^event_log/.test(t) ? "[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}" : "^$x";
  return (await q(db, `select md5(coalesce(string_agg(x, E'\\n' order by x), '')) h, count(*)::int n
     from (select regexp_replace(regexp_replace(jsonb_build_array(${sp.map((c) => `t.${c}`).join(", ")})::text, $1, 'UHR', 'g'), $2, 'UUID', 'g') x
             from public.${t} t) s`, [UHR, zufall]))[0];
}

/** Ein Schritt in einer Welt : Ergebnis + alles, was er geschrieben hat. */
async function schritt(db, s, wert) {
  await db.exec("begin");
  try {
    const s0 = await beruehrt(db);
    let ergebnis, ms = 0;
    await db.exec("savepoint f");
    try {
      if (s.art === "schreiben") {
        await q(db, "select set_config('request.jwt.claims', $1, true)", [claimsVon(s.konto)]);
        const da = (await q(db, "select 1 from public.app_state where key = $1", [s.key])).length > 0;
        if (s.konto !== "dienst") await db.exec("set local role authenticated");
        const t0 = performance.now();
        // DROITS-FUITES B1 (06.11.2026) : une ligne cachée à la session (part « ma » de state:conf/conf2) —
        // le client écrit sur SA part (app_state_eigen_schreiben), trg_15 juge comme avant.
        const verborgen = da && s.konto !== "dienst" && !(await q(db, "select 1 from public.app_state where key = $1", [s.key])).length;
        ergebnis = { ok: verborgen
          ? [(await q(db, "select $1::text as key, (public.app_state_eigen_schreiben($1, $2, null) ->> 'version')::bigint as version", [s.key, wert]))[0]]
          : await q(db, "update public.app_state set value = $2, version = version + 1 where key = $1 returning key, version", [s.key, wert]) };
        ms = performance.now() - t0;
        await db.exec("reset role");
      } else if (s.art === "schicht_weg") {
        ergebnis = { ok: await q(db, "delete from public.schichten where source_key = $1 returning source_key", [`plan:${s.w}:b${s.b}:t${s.t}`]) };
      } else if (s.art === "schicht_neu") {
        ergebnis = { ok: await q(db, `insert into public.schichten (id, baustelle_id, datum, source_key)
            select $2::uuid, (select id from public.baustellen order by name limit 1), '2026-10-05', $1
             where not exists (select 1 from public.schichten where source_key = $1) returning source_key`, [`plan:${s.w}:b${s.b}:t${s.t}`, uuidAus(`${s.w}${s.b}${s.t}${s.n}`)]) };
      } else if (s.art === "ma_neu") {
        ergebnis = { ok: await q(db, `insert into public.mitarbeiter (id, name) select $2::uuid, $1
            where not exists (select 1 from public.mitarbeiter where name = $1) returning name`, [NAMEN[22 + (s.n % 4)], uuidAus("ma" + s.n)]) };
      } else {
        ergebnis = { ok: await q(db, "update public.app_config set value = jsonb_set(value, '{bestaetigungen}', to_jsonb($1::text)) where key = 'kv_spiegel' returning key", [s.art]) };
      }
      await db.exec("release savepoint f");
    } catch (e) { ergebnis = { fehler: String(e.message), code: e.code }; await db.exec("rollback to savepoint f"); await db.exec("reset role"); }
    const josan = Object.fromEntries(await Promise.all(JOSAN.map(async (n) => [n, (await q(db, "select current_setting($1, true) v", ["josan." + n]))[0].v])));
    const s1 = await beruehrt(db);
    const tabellen = Object.keys(s1).filter((t) => s1[t] !== (s0[t] || 0)).sort();
    const daten = {};
    for (const t of tabellen) daten[t] = await inhalt(db, t);
    const p = PARITAET[s.key];
    const paritaet = p ? (await q(db, `select public.${p}() p`))[0].p : null;
    if (paritaet) delete paritaet.fehler_24h;   // Uhr
    const form = (await q(db, "select domaene, kv_version, form from public.kv_lese_form where schluessel = $1", [s.key]))[0] || null;
    const wertNach = (await q(db, "select value, version from public.app_state where key = $1", [s.key]))[0];
    await db.exec("commit");
    return { ergebnis, josan, tabellen, daten, paritaet, form, wertNach, ms };
  } catch (e) { await db.exec("rollback"); throw e; }
}

/** nachher : die ganze Übernahme (zurückgerollt) schreibt nichts mehr ; die Form = kvl_form. */
async function gegenprobe(db, key) {
  const out = {};
  if (key === "state:conf2" || key === "state:conf") {
    await db.exec("begin");
    try {
      const an = (await q(db, "select public.kv_spiegel_an('bestaetigungen') an"))[0].an;
      if (an) {
        try {
          await q(db, "select public.uebernahme_bestaetigungen()");
          // geschriebene Zeilen = Fassungen dieser Transaktion (die Zähler von pg_stat zählen HOT doppelt, je nach Seite)
          const geschrieben = await q(db, `select x.t, x.w, x.n, x.s from (
              select 'w' t, woche_tag w, namens_schluessel n, '' s, xmin from public.wochen_bestaetigungen
              union all select 's', woche_tag, namens_schluessel, schicht_key, xmin from public.schicht_bestaetigungen) x
             where x.xmin::text = txid_current()::text order by 1, 2, 3, 4`);
          out.ganz_schreibt = geschrieben.length;
          out.ganz_zeilen = J(geschrieben);
        } catch (e) { out.ganz_fehler = e.message; }   // ein ungültiger Eintrag liegt : die ganze wirft (vorher wie nachher)
      }
    } finally { await db.exec("rollback"); }
  }
  const f = (await q(db, `select f.form = public.kvl_form(l.spec, a.value::jsonb, public.kvl_entitaeten(l.domaene, a.value)) gleich
      from public.kv_lese_form f join public.app_state a on a.key = f.schluessel and a.version = f.kv_version
      join public.kv_lese_quellen l on l.domaene = f.domaene where f.schluessel = $1`, [key]))[0];
  out.form_gleich = f ? f.gleich : null;
  return out;
}

let SCHRITTE, ERG, GEGEN, ZEIT, FORMPROBE, TEILEPROBE, PRODFASSUNG;
const median = (l) => { const t = [...l].sort((a, b) => a - b); return t.length ? t[Math.floor(t.length / 2)] : null; };

async function messen(db, key, n) {
  const v0 = J(W[key]);
  const v1 = (() => { const v = structuredClone(W[key]);
    if (key === "state:conf2") { const e = v["02.11-08.11.26_Anna Muster"].schichten; e[Object.keys(e)[0]].st = "pendeln"; }
    else if (key === "state:conf") v["02.11-08.11.26_Anna Muster"] = "2026-11-03T08:00:00.000Z";
    else if (Array.isArray(v)) v[3] = { ...v[3], notiz: "geändert" };
    else { const k = Object.keys(v).find((k) => Array.isArray(v[k]) && v[k].length) || Object.keys(v)[0];
      if (Array.isArray(v[k])) v[k][0] = { ...v[k][0], notiz: "geändert" }; else v[k] = { ...(typeof v[k] === "object" ? v[k] : {}), notiz: "geändert" }; }
    return J(v); })();
  await db.exec("begin");
  try {
    await db.exec("set local track_functions = 'all'");
    const tr = async () => Object.fromEntries((await q(db, `select f.funcname, f.total_time t from pg_stat_xact_user_functions f
      where f.funcname in (select p.proname from pg_trigger g join pg_proc p on p.oid = g.tgfoid where g.tgrelid = 'public.app_state'::regclass)`)).map((x) => [x.funcname, x.t]));
    await q(db, "select set_config('request.jwt.claims', $1, true)", [claimsVon("master")]);
    await db.exec("set local role authenticated");
    await q(db, "update public.app_state set value = $2, version = version + 1 where key = $1", [key, v1]);
    await q(db, "update public.app_state set value = $2, version = version + 1 where key = $1", [key, v0]);
    await db.exec("reset role");
    const f0 = await tr();
    const l0 = (await q(db, "select pg_current_wal_insert_lsn()::text l"))[0].l;
    await db.exec("set local role authenticated");
    const t0 = performance.now();
    for (let i = 0; i < n; i++) await q(db, "update public.app_state set value = $2, version = version + 1 where key = $1", [key, i % 2 ? v0 : v1]);
    const ms = (performance.now() - t0) / n;
    await db.exec("reset role");
    const wal = +(await q(db, "select pg_wal_lsn_diff(pg_current_wal_insert_lsn(), $1::pg_lsn) b", [l0]))[0].b / n;
    const f1 = await tr();
    const je = Object.fromEntries(Object.keys(f1).map((k) => [k, (f1[k] - (f0[k] || 0)) / n]));
    return { ms, wal, ausloeser: Object.values(je).reduce((a, b) => a + b, 0), je };
  } finally { await db.exec("rollback"); }
}

// ③ Rand-Werte je Spezifikation
function randWerte(spec, wert) {
  const out = [];
  const leer = spec.length === 1 && !(spec[0].pfad || []).length;
  const teilWerte = (s) => s.form === "liste"
    ? [[], {}, null, 5, "x", [{ id: "a", x: 1 }, { id: "b" }], [{ id: "a", x: 1 }, { id: "a", x: 2 }, { x: 3 }, 7, { id: "" }, { id: "c", lfd: "l1", woche: "w" }],
       [{ lfd: "1", id: "q" }, { lfd: "1" }, { lfd: "2" }], [{ wurzel: "w1", id: "i" }, { nummer: "n1" }, { abIso: "2026", baremId: "b" }, { art: "a", schluessel: "s", am: "x" }]]
    : s.form === "objekt" ? [{}, [], null, 5, { a: 1, b: { c: 2 } }, [1], "x"]
    : [null, 0, {}, [], { a: 1 }, "x"];
  if (leer) for (const tw of teilWerte(spec[0])) out.push(tw);
  else {
    const basis = Object.fromEntries(spec.map((s) => [s.pfad?.[0] ?? "", s.form === "liste" ? [{ id: "a" }] : s.form === "objekt" ? { a: 1 } : 1]));
    out.push(basis, { ...basis, zz: 1 }, {}, [], 5, "x", null);
    for (const s of spec) for (const tw of teilWerte(s)) {
      const k = s.pfad?.[0] ?? "";
      out.push({ ...basis, [k]: tw });
      const ohne = { ...basis }; delete ohne[k]; out.push(ohne);
    }
  }
  if (wert !== undefined) out.push(wert);
  return out;
}

beforeAll(async () => {
  const T0 = Date.now();
  const log = (...a) => process.env.LOTG2_LOG && console.log("·", Math.round((Date.now() - T0) / 1000) + " s", ...a);
  const abbild = await basisAbbild([NEU, "20261223656000_kvl_form_einmal_1223.sql"]);   // 656000 macht den alten Weg selbst schneller : das Verhältnis hier misst nur LOT G2
  DBS.vorher = await welt(abbild);
  DBS.nachher = await welt(abbild);
  const db = DBS.nachher;
  log("welten");
  PRODFASSUNG = (await q(db, `select proname, md5(prosrc) h from pg_proc where proname in ('kv4_spiegeln', 'kvs_bestaetigungen', 'kv_lese_form_trg') order by 1`));
  log("spielen");
  await spielen(db, NEU);
  await spielen(db, NEU);
  log("spalten");
  SPALTEN = await spaltenLesen(db);
  PARITAET = {};
  STRENG = new Set();
  for (const x of await q(db, `select schluessel, weitere_schluessel, paritaet, (select string_agg(p.prosrc, ' ') from pg_proc p
       where p.proname = q.paritaet) src from public.kv_spiegel_quellen q where paritaet is not null and not praefix`))
    for (const k of [x.schluessel, ...(x.weitere_schluessel || [])]) if (SCHLUESSEL.includes(k)) {
      PARITAET[k] = x.paritaet;
      // streng (fehlt = abweichend = überzählig = 0) : die Paritäten über den Weg, den diese Migration ändert
      if (/kv4_paritaet/.test(x.src || "") || x.paritaet === "kvs_bestaetigungen_paritaet") STRENG.add(k);
    }
  LESE = await q(db, "select domaene, spec from public.kv_lese_quellen order by domaene");

  // ③ Eigenschaft : berechnen ≡ kvl_form, kv_spiegel_teile ≡ kv4_teile
  FORMPROBE = { faelle: 0, schnell: 0, abw: [] };
  TEILEPROBE = { faelle: 0, abw: [] };
  for (const { domaene, spec } of LESE) {
    log("probe", domaene);
    const liegend = (await q(db, `select a.value from public.app_state a, public.kv_lese_quellen l
        where l.domaene = $1 and ((not l.praefix and a.key = l.schluessel) or (l.praefix and a.key like l.schluessel || '%')) limit 1`, [domaene]))[0];
    for (const w of randWerte(spec, liegend ? JSON.parse(liegend.value) : undefined)) {
      const text = J(w);
      FORMPROBE.faelle++;
      let alt, neu;
      try { alt = { f: (await q(db, "select public.kvl_form($1::jsonb, $2::jsonb, public.kvl_entitaeten($3::text, $2::text)) f", [J(spec), text, domaene]))[0].f }; }
      catch (e) { alt = { fehler: e.message }; }
      try { neu = { f: (await q(db, "select public.kv_lese_form_berechnen($3::text, $1::jsonb, $2::jsonb) f", [J(spec), text, domaene]))[0].f }; }
      catch (e) { neu = { fehler: e.message }; }
      if (neu.f !== null && neu.f !== undefined) FORMPROBE.schnell++;
      const gut = neu.fehler ? false : neu.f === null ? true : (!alt.fehler && J(alt.f) === J(neu.f));
      if (!gut) FORMPROBE.abw.push({ domaene, w: text.slice(0, 200), alt, neu });
      TEILEPROBE.faelle++;
      const teile = async (fn) => { try { return { z: await q(db, `select * from public.${fn}($1::text, $2::jsonb)`, [text, J(spec)]) }; } catch (e) { return { fehler: e.message, code: e.code }; } };
      const a = await teile("kv4_teile"), b = await teile("kv_spiegel_teile");
      if (J(a) !== J(b)) TEILEPROBE.abw.push({ domaene, w: text.slice(0, 200), a: J(a).slice(0, 300), b: J(b).slice(0, 300) });
    }
  }

  log("folge");
  // ① die Folge
  SCHRITTE = folge();
  if (process.env.LOTG2_STOPP) SCHRITTE = SCHRITTE.slice(0, +process.env.LOTG2_STOPP);
  ERG = [];
  GEGEN = [];
  const zeit = {};
  const wert = Object.fromEntries(SCHLUESSEL.map((k) => [k, W[k]]));
  for (const [i, s] of SCHRITTE.entries()) {
    let text = null;
    if (s.art === "schreiben") {
      const r = zufall(s.saat);
      text = J(aendern(s.key, wert[s.key], r, s.konto));
    }
    const reihen = i % 2 ? ["nachher", "vorher"] : ["vorher", "nachher"];
    const e = {};
    for (const seite of reihen) e[seite] = await schritt(DBS[seite], s, text);
    ERG.push(e);
    if (e.vorher.wertNach) wert[s.key] = JSON.parse(e.vorher.wertNach.value);
    const gruppen = (o) => Object.keys(o && typeof o === "object" ? o : {}).map((k) => { const t = k.split("_")[0]; return t + "|" + k.slice(t.length + 1).replace(/\s+/g, " ").trim().toLowerCase(); });
    const kollision = ((g) => new Set(g).size !== g.length)(gruppen(wert["state:conf2"])) || ((g) => new Set(g).size !== g.length)(gruppen(wert["state:conf"]));
    GEGEN.push({ ...(await gegenprobe(DBS.nachher, s.key)), vorher: await gegenprobe(DBS.vorher, s.key), kollision });
    if (s.art === "schreiben" && e.vorher.ergebnis.ok?.length)
      for (const seite of ["vorher", "nachher"]) ((zeit[s.key] ||= { vorher: [], nachher: [] })[seite]).push(e[seite].ms);
  }
  log("zeit");
  // ④ Zeit, gezielt : abwechselnd, Mediane, Auslöser-Funktionen
  const MESS = (process.env.LOTG2_MESS || "state:conf2,state:conf,state:koordination,state:msgs,state:material,state:fuhrpark,state:fuelreq,app:stammdaten,state:verwaltung,state:unterkunft_entscheidungen,state:personalakte").split(",");
  // frische Kopien (die Folge hat die Werte verändert) ; die der Folge zu (Speicher), danach neu für ⓪
  for (const d of Object.values(DBS)) await d.close();
  const mw = { vorher: await welt(abbild), nachher: await welt(abbild) };
  await spielen(mw.nachher, NEU);
  const roh = { vorher: {}, nachher: {} };
  const RUNDEN = +(process.env.LOTG2_RUNDEN || 5);
  for (let rd = 0; rd <= RUNDEN; rd++)
    for (const seite of rd % 2 ? ["nachher", "vorher"] : ["vorher", "nachher"])
      for (const key of MESS) {
        const m = await messen(mw[seite], key, 4);
        if (rd) (roh[seite][key] ||= []).push(m);
      }
  for (const d of Object.values(mw)) await d.close();
  log("neu");
  DBS.vorher = await welt(abbild);
  DBS.nachher = await welt(abbild);
  await spielen(DBS.nachher, NEU);
  await spielen(DBS.nachher, NEU);
  ZEIT = {};
  for (const key of MESS) {
    const z = (s) => ({ ms: +median(roh[s][key].map((x) => x.ms)).toFixed(1), ausloeser_ms: +median(roh[s][key].map((x) => x.ausloeser)).toFixed(1), wal_bytes: Math.round(median(roh[s][key].map((x) => x.wal))),
      je: Object.fromEntries(Object.keys(roh[s][key][0].je).map((f) => [f, +median(roh[s][key].map((x) => x.je[f] || 0)).toFixed(2)]).filter(([, v]) => v >= 0.3)) });
    ZEIT[key] = { vorher: z("vorher"), nachher: z("nachher") };
  }
  const folgeZeit = Object.fromEntries(Object.entries(zeit).map(([k, v]) => [k, { n: v.vorher.length, vorher: +median(v.vorher).toFixed(1), nachher: +median(v.nachher).toFixed(1) }]));
  const bericht = { schritte: SCHRITTE.length, n_je_schluessel: N, formprobe: { faelle: FORMPROBE.faelle, schnell: FORMPROBE.schnell, abw: FORMPROBE.abw.length },
    teileprobe: { faelle: TEILEPROBE.faelle, abw: TEILEPROBE.abw.length },
    zeit_ms_median: Object.fromEntries(Object.entries(ZEIT).map(([k, z]) => [k, { vorher: z.vorher.ms, nachher: z.nachher.ms, ausloeser_vorher: z.vorher.ausloeser_ms, ausloeser_nachher: z.nachher.ausloeser_ms, wal_vorher: z.vorher.wal_bytes, wal_nachher: z.nachher.wal_bytes }])),
    folge_zeit_ms_median: folgeZeit, detail: ZEIT };
  console.log(JSON.stringify(bericht.zeit_ms_median, null, 1));
  if (BERICHT) fs.writeFileSync(BERICHT, JSON.stringify(bericht, null, 1));
}, 7200000);
afterAll(async () => { for (const d of Object.values(DBS)) await d.close(); });

describe("LOT G2 · ⓪ die Migration", () => {
  it("die Basis trägt die Prod-Fassung (md5 wie Prod 03.11.), nachher die neue (rejouable, zweimal gespielt)", async () => {
    expect(Object.fromEntries(PRODFASSUNG.map((x) => [x.proname, x.h]))).toEqual({
      kv4_spiegeln: "987b019ab766d06a1d57d61866fe9c29", kv_lese_form_trg: "aa117bc8edd93fe2b7aea98cae7c0e10", kvs_bestaetigungen: "4a72ab9817f815007367a1836bed2956" });
    const neu = await q(DBS.nachher, `select proname from pg_proc where proname in ('kv4_spiegeln', 'kvs_bestaetigungen', 'kv_lese_form_trg') and prosrc like '%LOT G2%' order by 1`);
    expect(neu.map((x) => x.proname)).toEqual(["kv4_spiegeln", "kv_lese_form_trg", "kvs_bestaetigungen"]);
  });
  it("eine fremde Fassung bleibt, wie sie ist (NOTICE, nichts geändert)", async () => {
    const db = DBS.vorher;
    await db.exec("begin");
    try {
      await db.exec(`create or replace function public.kvs_bestaetigungen(p_alt text, p_neu text, p_version bigint, p_key text) returns jsonb
        language sql as $$ select '{"fremd": 1}'::jsonb $$`);
      const vor = (await q(db, "select md5(prosrc) h from pg_proc where proname = 'kvs_bestaetigungen'"))[0].h;
      await spielen(db, NEU);
      expect((await q(db, "select md5(prosrc) h from pg_proc where proname = 'kvs_bestaetigungen'"))[0].h).toBe(vor);
    } finally { await db.exec("rollback"); }
  });
  it("kein Drop, keine Policy, kein Grant an Rollen, keine Daten", () => {
    const sql = fs.readFileSync(path.join(MIG, NEU), "utf8").split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(sql).not.toMatch(/drop trigger|drop function|drop table|create policy|alter policy|grant |truncate|create trigger|alter table/i);
    // ausserhalb der Funktionskörper : nur create or replace function, revoke, do-Blöcke (die selbst nur create or replace ausführen)
    const oben = sql.replace(/\$fn\$[\s\S]*?\$fn\$/g, "").replace(/\$\$[\s\S]*?\$\$/g, "").replace(/\$do\$[\s\S]*?\$do\$/g, "");
    const anw = oben.split(";").map((x) => x.trim()).filter(Boolean);
    for (const a of anw) expect(a, a.slice(0, 80)).toMatch(/^(create or replace function|revoke all on function|do|end)\b/i);
  });
});

describe("LOT G2 · ③ dieselbe Form, dieselben Teile", () => {
  it("kv_lese_form_berechnen = kvl_form (oder NULL → kvl_form rechnet) über alle Lese-Spezifikationen und Rand-Werte", () => {
    expect(FORMPROBE.faelle).toBeGreaterThan(1500);
    expect(FORMPROBE.schnell).toBeGreaterThan(FORMPROBE.faelle * 0.5);
    expect(FORMPROBE.abw.slice(0, 3)).toEqual([]);
  });
  it("kv_spiegel_teile = kv4_teile : Zeilen, Reihenfolge, Meldung, errcode", () => {
    expect(TEILEPROBE.faelle).toBeGreaterThan(1500);
    expect(TEILEPROBE.abw.slice(0, 3)).toEqual([]);
  });
});

describe("LOT G2 · ① die Folge : vorher ≡ nachher, Schritt für Schritt", () => {
  it("die Folge ist nicht leer : jede Schlüsselart, erlaubt und verboten, Abdrift, Fehler im Spiegel", () => {
    expect(SCHRITTE.length).toBeGreaterThanOrEqual(N * SCHLUESSEL.length);
    const ok = ERG.filter((e) => e.vorher.ergebnis.ok?.length);
    expect(ok.length).toBeGreaterThan(SCHRITTE.length * 0.4);
    // ZUG5-ROT : 20 refus au passage long (N = 200) ; même proportion à N court, jamais moins de 5
    // (la suite est tirée d'une graine : à N = 25, 7 refus, toujours les mêmes).
    expect(ERG.filter((e) => e.vorher.ergebnis.fehler).length).toBeGreaterThan(Math.max(5, Math.round(20 * N / 200)));
    for (const t of ["schicht_bestaetigungen", "wochen_bestaetigungen", "kv_lese_form", "kv_spiegel_fehler", "chat_kv_nachrichten"])
      expect(ERG.some((e) => e.vorher.tabellen.includes(t)), t).toBe(true);
    for (const a of ["schicht_weg", "schicht_neu", "ma_neu", "aus", "an"]) expect(SCHRITTE.some((s) => s.art === a), a).toBe(true);
  });
  it("jeder Schritt : Ergebnis, Meldung + errcode, berührte Tabellen, ihr Inhalt, Parität, Lese-Form, josan.*", () => {
    const abw = [];
    ERG.forEach((e, i) => {
      const a = { ...e.vorher, ms: 0 }, b = { ...e.nachher, ms: 0 };
      if (J(a) !== J(b)) abw.push({ i, s: SCHRITTE[i], vorher: a, nachher: b });
    });
    if (abw.length && process.env.LOTG2_ABW) fs.writeFileSync(process.env.LOTG2_ABW, JSON.stringify(abw.slice(0, 20), null, 1));
    expect(abw.length).toBe(0);
  });
  it("die Parität nach jeder Schreibung : nichts fehlt, nichts weicht ab, nichts unlesbar (beide Welten gleich)", () => {
    const schlecht = [];
    let geprueft = 0, unlesbar = 0;
    const fehlerSeit = new Set();   // ein Spiegel-Fehler (kv_spiegel_fehler) rollt die Spiegelung DIESER Schreibung zurück ;
    // kv4 folgt danach nur noch alt→neu : der Rückstand bleibt (vorher wie nachher) — geprüft wird bis zum ersten Fehler
    ERG.forEach((e, i) => {
      if (e.vorher.tabellen.includes("kv_spiegel_fehler")) fehlerSeit.add(SCHRITTE[i].key);
      if (fehlerSeit.has(SCHRITTE[i].key) && !SCHRITTE[i].key.startsWith("state:conf")) return;
      // zusammengesetzte Paritäten : der kv4-Teil (fuhrpark : rest ; personalakte : dokumente) — der andere Teil ist ein unveränderter Weg
      const p = e.nachher.paritaet && (e.nachher.paritaet.rest || e.nachher.paritaet.dokumente || e.nachher.paritaet);
      if (!p) return;
      // Bestätigungen : im Fixpunkt der ganzen Übernahme (sie schreibt nichts mehr) ; Spiegel AUS, Abdrift vor der
      // nächsten Schreibung, ein liegender ungültiger Eintrag : es fehlt, vorher wie nachher
      if (SCHRITTE[i].key.startsWith("state:conf") && GEGEN[i].ganz_schreibt !== 0) return;
      if (!STRENG.has(SCHRITTE[i].key)) return;   // die anderen : vorher ≡ nachher (oben), ihr Weg ist unverändert
      if (p.unlesbar) { unlesbar++; return; }       // der KV-Wert selbst passt nicht zur Spezifikation (Zufall) : vorher ≡ nachher
      geprueft++;
      for (const f of ["fehlt", "abweichend", "ueberzaehlig"]) if ((p[f] ?? 0) !== 0 && !(f === "ueberzaehlig" && SCHRITTE[i].key.startsWith("state:conf")))
        schlecht.push([i, SCHRITTE[i].key, f, p[f]]);
    });
    // Bestätigungen : « ueberzaehlig » = Wochen-Zeilen entfernter Einträge — die ganze Übernahme löscht nie (vorher ≡ nachher)
    expect(geprueft).toBeGreaterThan(N * 4);
    expect(unlesbar).toBeLessThan(geprueft);
    expect(schlecht.slice(0, 5)).toEqual([]);
    expect(STRENG.size).toBeGreaterThan(5);
  });
  it("② nach jeder Bestätigungs-Schreibung schreibt die ganze Übernahme nichts mehr ; jede Lese-Form = kvl_form", () => {
    // dieselbe Zahl wie nach der GANZEN Übernahme (vorher) : 0, ausser zwei Einträge derselben Gruppe
    // (« Anna Muster » / « anna  MUSTER ») — die ganze Übernahme schreibt sie bei jedem Lauf beide, vorher wie nachher
    const rest = GEGEN.map((g, i) => [i, g.ganz_zeilen, g.vorher.ganz_zeilen]).filter(([, a, b]) => a !== b);
    if (rest.length && process.env.LOTG2_ABW) fs.writeFileSync(process.env.LOTG2_ABW + ".gegen.json", JSON.stringify(rest.map(([i]) => ({ i, s: SCHRITTE[i], g: GEGEN[i], vorher: ERG[i].vorher.ergebnis, tab: ERG[i].vorher.tabellen })), null, 1));
    expect(rest.slice(0, 5)).toEqual([]);
    // nach einer SCHREIBUNG (nach einem Abdrift-Schritt heilt erst die nächste Schreibung)
    // Fixpunkt : nach einer Schreibung, deren Spiegel lief, schreibt die ganze nichts mehr (vorher : sie lief selbst)
    const fix = GEGEN.filter((g) => g.ganz_schreibt === 0 && g.vorher.ganz_schreibt === 0);
    expect(fix.length).toBeGreaterThan(N * 0.3);
    expect(GEGEN.filter((g) => g.ganz_schreibt > 0).length).toBeGreaterThan(2);   // Abdrift, Spiegel AUS : sichtbar, und geheilt wie vorher
    const form = GEGEN.map((g, i) => [i, SCHRITTE[i].key, g.form_gleich]).filter(([, , g]) => g === false);
    expect(form.slice(0, 5)).toEqual([]);
    expect(GEGEN.filter((g) => g.form_gleich === true).length).toBeGreaterThan(N * 5);
  });
});

describe("LOT G2 · ④ Zeit je Schreibung", () => {
  it("die Auslöser von state:conf2 / state:conf : Bestätigungen und Lese-Form unter 0,3 × vorher", () => {
    for (const k of ["state:conf2", "state:conf"]) {
      const v = ZEIT[k].vorher.je, w = ZEIT[k].nachher.je;
      expect((w.kv_spiegel_trg || 0), k).toBeLessThan((v.kv_spiegel_trg || 0) * 0.3);
    }
    expect(ZEIT["state:conf2"].nachher.je.kv_lese_form_trg || 0).toBeLessThan((ZEIT["state:conf2"].vorher.je.kv_lese_form_trg || 0) * 0.3);
  });
  it("WAL je Schreibung : nachher nicht mehr als vorher (dieselben Zeilen geschrieben ; der Gewinn ist Rechenzeit)", () => {
    for (const k of Object.keys(ZEIT)) expect(ZEIT[k].nachher.wal_bytes, k).toBeLessThanOrEqual(ZEIT[k].vorher.wal_bytes * 1.02 + 64);
  });
  it("die Lese-Form der schweren Schlüssel unter 0,3 × vorher", () => {
    for (const k of ["state:msgs", "state:material", "state:fuhrpark", "state:fuelreq", "state:koordination"])
      expect(ZEIT[k].nachher.je.kv_lese_form_trg || 0, k).toBeLessThan((ZEIT[k].vorher.je.kv_lese_form_trg || 0) * 0.3);
  });
});
