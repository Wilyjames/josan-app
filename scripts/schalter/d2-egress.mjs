// =============================================================================
// scripts/schalter/d2-egress.mjs — SCHALTER D2 · EGRESS-MESSUNG (K4-EGRESS-D2,
// #43 6516519764 Punkt 3). LOKAL, PGlite, KEIN NETZ, KEIN PROD-WERT.
// =============================================================================
//   node scripts/schalter/d2-egress.mjs [--welt 2610|2910] [--n <Fiches>] [--stand vorher|nachher] [--json]
//   NODE_USE_ENV_PROXY=1 node scripts/schalter/d2-egress.mjs --staging   (optional, nur lesen)
//
// · WAS GEMESSEN WIRD: die Bytes und die Zahl der Anfragen, die der Client für
//   die Dokumente zieht, je Szenario (Boot, LN-Tab, Dokumentation, planFolger,
//   fremde Schreibung) und je `read_from["kvs:dokumente"]` = kv | dual | tables.
// · WIE: alle Migrationen des Repos auf PGlite (der Dekor von
//   scripts/lib/migrations-bootstrap.mjs), ein master-Konto unter RLS
//   (`set role authenticated`), die ECHTEN Server-Funktionen
//   (`dokumente_koepfe_stand_lesen`, `dokument_lesen`, `dokument_kette_lesen`)
//   und die ECHTE Zeile `state:dokumente`. Die Antwort wird so serialisiert,
//   wie PostgREST sie baut (`::text` der jsonb-Antwort; die Zeile als
//   json_build_object, d. h. `value` als JSON-String mit Escapes). Bytes =
//   UTF-8-Länge der Antwort ohne HTTP-Kopf, unkomprimiert (synthetische Daten
//   komprimieren unrealistisch gut: gzip wird deshalb NICHT berichtet).
// · WELCHE ANFRAGEN je Modus: `ANFRAGEN` unten, aus dem Quelltext abgeleitet
//   (listenLeser.js, koepfe.js, kopfStand.js, einDokument.js, useEinDokument.js,
//   planFolger.js#koepfeAbgleich, storage.js#sGet, queryClient.js staleTime 30 s).
// · DIE WELT: synthetisch, in Prod-FORM. Belegt sind nur Zahl und Bytes der
//   Zeile (PROD_BELEG); Ketten, Unterschriften-Anteil, Baustellen-Zahl sind
//   ANNAHMEN (WELT_ANNAHMEN) und werden mit ausgegeben.
// · EXIT 0: gemessen ; 1: --staging ohne Token ; 2: Aufruf/Basis fehlerhaft. Schreibt nichts außer stdout.
// =============================================================================
import { anwendenOhneLesen as __anwenden } from "../paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import process from "node:process";
import path from "node:path";
import fs from "node:fs";
import { Buffer } from "node:buffer";
import { pathToFileURL } from "node:url";

export const MODI = Object.freeze(["kv", "dual", "tables"]);

/** Die einzigen belegten Größen (Doku des Repos, keine Erfindung). */
export const PROD_BELEG = Object.freeze({
  2610: { n: 647, bytes: 6_400_000, quelle: "docs/deploy-2026-10-26/supabase/KV-PLAN.md (Inventar Nr. 2: 6,4 Mo · 647 docs)" },
  2910: { n: null, bytes: 3_700_000, quelle: "docs/EXT-DOMAENEN-EF.md (3,7 MB · v5207, 29.10; Zahl der Fiches nicht belegt)" },
});

/** Was NICHT belegt ist und hier angenommen wird. */
export const WELT_ANNAHMEN = Object.freeze({
  baustellen: 25,            // Fiches verteilt auf 25 Baustellen → LN-Tab-Gruppe ≈ n/25
  ketteJede: 3,              // jede 3. Wurzel hat eine v2, jede 9. eine v3
  unterschriebenJede: 5,     // jede 5. Fiche trägt eine Unterschrift (Strich als PNG-data-URL)
  bildBytes: 2_400,          // Länge des Strichs
  tabellenAnteil: 0.58,      // belegt nur für Staging: docs/R35-PERF-RENDU.md („≈ 58 % tabellen (Anteil wie Staging)“)
  sitzungSchreibungen: 0,    // „Sitzung“ = Boot + LN-Tab + Dokumentation + planFolger; Schreibungen getrennt
});

const KV_KEY = "state:dokumente";

// -----------------------------------------------------------------------------
// Die Welt
// -----------------------------------------------------------------------------
const pad = (i, n = 4) => String(i).padStart(n, "0");

function grundFiche(i, a) {
  const b = i % a.baustellen;
  const tag = `2026-10-${pad(1 + (i % 28), 2)}`;
  return {
    id: `dok-${pad(i)}`, wurzel: `dok-${pad(i)}`, vorgaenger: null, version: 1, modellVersion: 1,
    vorlage: i % 4 === 0 ? "CHECKLISTE-SAKRA" : "LNW-FWD", vorlageVersion: "3",
    akte: `AKTE-${pad(b, 3)}`, baustelle: `2026-10-26|${b}`, sids: [`s-${i}`, `s-${i + 1}`],
    zeitraum: { von: tag, bis: tag, woche: "2026-W44" },
    felder: {
      anr: { wert: `A-${b}` }, lnNr: { wert: `LN-${i}` }, baustelle: { wert: `Baustelle ${b}` },
      auftraggeber: { wert: "Muster Bahnbau GmbH" }, strecke: { wert: `Strecke ${1000 + b}` }, km: { wert: `${b}.4–${b}.9` },
      beginn: { wert: "06:00" }, ende: { wert: "14:30" }, sakra: { wert: "Probe Sakra" }, bemerkung: { wert: `Bemerkung ${i}` },
    },
    tabellen: null, zuErgaenzen: i % 6 === 2 ? [{ feld: "lnNr", label: "LN-Nummer", pflicht: true }] : [],
    zustand: "Entwurf", erstelltAm: `${tag}T06:00:00Z`, erstelltVon: "Probe Disposition", geaendertAm: `${tag}T07:00:00Z`,
    ausgabe: null, rueckgabe: null,
    verlauf: [0, 1, 2, 3].map((k) => ({ am: `${tag}T0${6 + k}:00:00Z`, von: "Probe Disposition", aktion: ["angelegt", "geaendert", "gesendet", "zurueck"][k] })),
  };
}

const zeile = (k) => ({ pos: k, name: `Mitarbeiter ${k % 17}`, funktion: "SAKRA", von: "06:00", bis: "14:30", pause: 30, stunden: 8, bemerkung: "" });
const verlaufEintrag = (k, tag) => ({ am: `${tag}T${pad(6 + (k % 12), 2)}:00:00Z`, von: "Probe Disposition", aktion: "geaendert", feld: `feld${k % 9}`, vorher: "alt", nachher: "neu" });
const groesse = (d) => Buffer.byteLength(JSON.stringify(d));

/** `tabellen` auf `anteil × ziel` Bytes, dann `verlauf` (bleibt im Kopf) bis `ziel`. */
function fuellen(d, ziel, anteil) {
  const proZeile = groesse(zeile(0)) + 1;
  d.tabellen = { blatt1: Array.from({ length: Math.max(0, Math.round((anteil * ziel) / proZeile)) }, (_, k) => zeile(k)) };
  const tag = d.zeitraum.von;
  const proEintrag = groesse(verlaufEintrag(0, tag)) + 1;
  const rest = ziel - groesse(d);
  for (let k = 0; k < Math.floor(rest / proEintrag); k += 1) d.verlauf.push(verlaufEintrag(k, tag));
  return d;
}

/**
 * Die Prod-förmige Welt: `n` Fiches (Wurzeln + Versionen) mit zusammen ≈ `zielBytes`.
 * Deterministisch (kein Zufall).
 */
export function weltBauen({ n, zielBytes, annahmen = WELT_ANNAHMEN } = {}) {
  const a = { ...WELT_ANNAHMEN, ...annahmen };
  if (!(n > 0) || !(zielBytes > 0)) throw new Error("weltBauen : n und zielBytes > 0");
  const bild = "data:image/png;base64," + "iVBORw0KGgo".padEnd(a.bildBytes - 22, "A");
  const doks = [];
  let i = 0;
  while (doks.length < n) {
    const w = grundFiche(i, a);
    const kette = [w];
    if (i % a.ketteJede === 0) kette.push({ ...grundFiche(i, a), id: `${w.id}-v2`, vorgaenger: w.id, version: 2 });
    if (i % (a.ketteJede * 3) === 0) kette.push({ ...grundFiche(i, a), id: `${w.id}-v3`, vorgaenger: `${w.id}-v2`, version: 3 });
    // K3-PRÜFER-E Befund 1 : nur ein zustand des CHECK ausgangsdokumente_zustand (20260929010000), sonst lässt der Spiegel die Fiche aus.
    kette.forEach((d, k) => { if (k < kette.length - 1) d.zustand = "archiviert"; });
    for (const d of kette) { if (doks.length < n) doks.push(d); }
    i += 1;
  }
  doks.forEach((d, k) => {
    // Befund 4 : eine ersetzte Version bleibt archiviert (nie „unterschrieben“).
    if (k % a.unterschriebenJede === 1 && d.zustand !== "archiviert") {d.unterschriften = [{ zone: "sakra", maId: "ma-1", name: "Probe Unterschrift", zeit: "2026-10-27T10:00:00Z", bild }]; d.zustand = "unterschrieben"; }
  });
  const proFiche = Math.floor((zielBytes - 2) / n) - 1;
  for (const d of doks) fuellen(d, proFiche, a.tabellenAnteil);
  return doks;
}

/** Kennzahlen der Welt (ohne Werte). */
export function weltKennzahlen(doks) {
  const bytes = Buffer.byteLength(JSON.stringify(doks));
  const tab = doks.reduce((s, d) => s + Buffer.byteLength(JSON.stringify(d.tabellen || null)), 0);
  const wurzeln = new Set(doks.map((d) => d.wurzel)).size;
  return { n: doks.length, bytes, wurzeln, versionen: doks.length - wurzeln, tabellenAnteil: Math.round((tab / bytes) * 100) / 100,
    unterschrieben: doks.filter((d) => Array.isArray(d.unterschriften)).length };
}

// -----------------------------------------------------------------------------
// Die Anfragen des Clients je Szenario und Modus (Modell aus dem Quelltext)
// -----------------------------------------------------------------------------
//   zeile  = GET app_state value,version,updated_at (storage.js#sGet → supabase.js#get;
//            state:dokumente ist NICHT in VERSIONS_GEPRUEFT und NICHT über die Tür,
//            kvLeseQuellen.js#dokumente.sperre → jede Lesung ist die ganze Zeile)
//   kopf   = GET app_state version,updated_at (storage.js#sKopf)
//   koepfe = RPC dokumente_koepfe_stand_lesen (kopfStand.js; Menü, Badge, planFolger — in JEDEM Modus)
//   lesen  = RPC dokument_lesen(id) ; kette = RPC dokument_kette_lesen(wurzel) (einDokument.js)
// ctx: { gruppe: [ids der LN-Tab-Gruppe], offen: { id, wurzel } }
export const SZENARIEN = Object.freeze({
  boot: {
    titel: "Boot (6 Listenansichten + Menü/Badge + planFolger, 1. Start)",
    // kv/dual: Listen über DOKUMENTE_QK (die Zeile, einmal geteilt) + die Köpfe des Menüs.
    // tables : Listen über DOKUMENTE_KOEPFE_QK, geteilt mit Menü/planFolger (eine Lesung).
    anfragen: (m) => (m === "tables" ? [{ art: "koepfe" }] : [{ art: "zeile" }, { art: "koepfe" }]),
  },
  lnTab: {
    titel: "LN-Tab öffnen (> 30 s nach Boot, eine Baustellen-Gruppe)",
    // staleTime 30 s → refetch. kv/dual: die Zeile. tables: Köpfe unverändert (kopfStand: sKopf) +
    // dokument_lesen je Fiche der Gruppe (listenLeser.js#useVolleDokumente).
    anfragen: (m, c) => (m === "tables" ? [{ art: "kopf" }, ...c.gruppe.map((id) => ({ art: "lesen", id }))] : [{ art: "zeile" }]),
  },
  dokumentation: {
    titel: "Dokumentation: eine Fiche mit Kette öffnen (> 30 s nach Boot)",
    // Host-Liste wie oben. kv: useEinDokument tut nichts. dual: einDokument.lesen und .kette lesen
    // JE den Katalog (sGet, die ganze Zeile) UND die Server-Tür (Vergleich). tables: nur die Türen.
    anfragen: (m, c) => {
      if (m === "kv") return [{ art: "zeile" }];
      if (m === "dual") return [{ art: "zeile" }, { art: "zeile" }, { art: "lesen", id: c.offen.id }, { art: "zeile" }, { art: "kette", id: c.offen.wurzel }];
      return [{ art: "kopf" }, { art: "lesen", id: c.offen.id }, { art: "kette", id: c.offen.wurzel }];
    },
  },
  planFolger: {
    titel: "planFolger-Durchgang (später, Katalog unverändert)",
    // koepfeFuerPlanFolger → kopfStandLesen ohne version → sKopf, gleiche Version → gehaltene Antwort. Modus-unabhängig.
    anfragen: () => [{ art: "kopf" }],
  },
  schreibung: {
    titel: "je fremde Schreibung (Realtime invalidiert [\"dokumente\"], eine Liste offen)",
    // kv/dual: Liste liest die Zeile neu; Menü: sKopf (Version neu) + Köpfe. tables: sKopf + Köpfe.
    anfragen: (m) => (m === "tables" ? [{ art: "kopf" }, { art: "koepfe" }] : [{ art: "zeile" }, { art: "kopf" }, { art: "koepfe" }]),
  },
  // K4-GPT-PERF-D2 (#43 6517876057 Punkt 5, Audit 33-egress M / 22-datencenter H1) : die Leser, die listenLeser.js
  // umgingen. `stand` = "nachher" (Standard, der Code dieses Zweigs) | "vorher" (Code bis 78bdb6014 : unter tables
  // weiter die ganze Zeile). kv/dual : in beiden Ständen die Zeile, wie heute.
  lnManagement: {
    titel: "LN-Management öffnen (> 30 s nach Boot; useLnManagement, ln/hooks.js)",
    // nachher tables : Schlüssel ["dokumente","koepfe"] (mit dem Menü geteilt), staleTime → kopfStand : sKopf, gleiche Version → gehalten.
    anfragen: (m, c, stand = "nachher") => (m === "tables" && stand === "nachher" ? [{ art: "kopf" }] : [{ art: "zeile" }]),
  },
  datencenter: {
    titel: "Datencenter öffnen (Quelle state:dokumente, datencenter/repository.js)",
    anfragen: (m, c, stand = "nachher") => (m === "tables" && stand === "nachher" ? [{ art: "kopf" }] : [{ art: "zeile" }]),
  },
  zeiterfassung: {
    titel: "Zeiterfassung: Formular « Abrechnung » öffnen (Beleg-Auswahl)",
    anfragen: (m, c, stand = "nachher") => (m === "tables" && stand === "nachher" ? [{ art: "kopf" }] : [{ art: "zeile" }]),
  },
  schreibungLn: {
    titel: "je fremde Schreibung, LN-Management offen (Echo [\"dokumente\"] : Liste + Menü)",
    anfragen: (m, c, stand = "nachher") => (m === "tables" && stand === "nachher" ? [{ art: "kopf" }, { art: "koepfe" }] : [{ art: "zeile" }, { art: "kopf" }, { art: "koepfe" }]),
  },
});
export const SITZUNG = Object.freeze(["boot", "lnTab", "dokumentation", "planFolger"]);
/** K4-GPT-PERF-D2 : eine Büro-Sitzung mit den früheren Umgehern (Sitzung + LN-Management + Datencenter + Zeiterfassung). */
export const SITZUNG_BUERO = Object.freeze([...SITZUNG, "lnManagement", "datencenter", "zeiterfassung"]);
export const STAENDE = Object.freeze(["vorher", "nachher"]);

/** Der Kontext der Szenarien aus der Welt: die erste Baustellen-Gruppe, die längste Kette. */
export function kontext(doks) {
  const b0 = doks[0].baustelle;
  const gruppe = doks.filter((d) => d.baustelle === b0).map((d) => d.id);
  const ketten = new Map();
  for (const d of doks) ketten.set(d.wurzel, (ketten.get(d.wurzel) || 0) + 1);
  const wurzel = [...ketten.entries()].sort((x, y) => y[1] - x[1] || (x[0] < y[0] ? -1 : 1))[0][0];
  const letzte = doks.filter((d) => d.wurzel === wurzel).sort((x, y) => y.version - x.version)[0];
  return { gruppe, offen: { id: letzte.id, wurzel } };
}

/**
 * Misst alle Szenarien × Modi. `fuehren(anfrage, modus)` → Antworttext (string) oder null.
 * Rückgabe: { [modus]: { [szenario]: { anfragen, bytes }, sitzung: {...} } }
 */
export async function messen({ fuehren, ctx, modi = MODI, setzeModus = async () => {}, stand = "nachher" }) {
  const aus = {};
  for (const m of modi) {
    await setzeModus(m);
    aus[m] = {};
    for (const [name, s] of Object.entries(SZENARIEN)) {
      let bytes = 0, anfragen = 0;
      for (const a of s.anfragen(m, ctx, stand)) {
        const t = await fuehren(a, m);
        anfragen += 1;
        if (t == null) continue;
        bytes += Buffer.byteLength(t, "utf8");
      }
      aus[m][name] = { anfragen, bytes };
    }
    aus[m].sitzung = SITZUNG.reduce((s, k) => ({ anfragen: s.anfragen + aus[m][k].anfragen, bytes: s.bytes + aus[m][k].bytes }),
      { anfragen: 0, bytes: 0 });
    aus[m].sitzungBuero = SITZUNG_BUERO.reduce((s, k) => ({ anfragen: s.anfragen + aus[m][k].anfragen, bytes: s.bytes + aus[m][k].bytes }),
      { anfragen: 0, bytes: 0 });
  }
  return aus;
}

/** Anteil von `modus` an kv (Bytes), je Szenario, in Prozent (eine Nachkommastelle). */
export function anteile(mess, modus) {
  const out = {};
  for (const k of Object.keys(mess.kv)) out[k] = mess.kv[k].bytes > 0 ? Math.round((mess[modus][k].bytes / mess.kv[k].bytes) * 1000) / 10 : null;
  return out;
}

// -----------------------------------------------------------------------------
// PGlite (nur auf Abruf importiert: der Banc der reinen Teile braucht es nicht)
// -----------------------------------------------------------------------------
const MASTER = "00000000-0000-4000-8000-0000000e2001";

export async function pgliteBasis({ wurzel = process.cwd() } = {}) {
  const { PGlite } = await import("@electric-sql/pglite");
  const { pgcrypto } = await import("@electric-sql/pglite/contrib/pgcrypto");
  const { SUPABASE_DEKOR, ohneSupabaseExtension, migrationsReihenfolge } = await import("../lib/migrations-bootstrap.mjs");
  const mig = path.join(wurzel, "supabase", "migrations");
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(SUPABASE_DEKOR);
  for (const f of await migrationsReihenfolge(mig)) {
    try { await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(path.join(mig, f), "utf8")))); }
    catch (e) { throw new Error(`${f} : ${String(e.message || e).split("\n")[0]}`, { cause: e }); }
  }
  await db.exec(__anwenden(() => fs.readFileSync(path.join(wurzel, "supabase", "seed.sql"), "utf8")));
  await db.exec("grant usage on schema public to authenticated, anon; grant select, insert, update, delete on all tables in schema public to authenticated;");
  await db.query("insert into auth.users (id, email) values ($1, 'master@d2-egress.test')", [MASTER]);
  await db.query("insert into public.profiles (id, email, role, drole, name) values ($1, 'master@d2-egress.test', 'dispo', 'master', 'master')", [MASTER]);
  await db.query(`insert into public.app_config (key, value) values ('kv_spiegel', '{"dokumente":"an"}'::jsonb)
    on conflict (key) do update set value = excluded.value`);
  return db;
}

/** Legt die Welt in die Zeile und den Spiegel, Version `version`. */
export async function pgliteWelt(db, doks, version = 5207) {
  await db.query(`insert into public.app_state (key, value, version) values ($1, $2, $3)
    on conflict (key) do update set value = excluded.value, version = excluded.version`, [KV_KEY, JSON.stringify(doks), version]);
  await db.query("select public.kv_spiegel_angleichen('dokumente', true)");
  await db.query("update public.kv_lese_quellen set quittiert_am = now() where domaene = 'dokumente'");
}

export async function pgliteModus(db, m) {
  await db.query(`insert into public.app_config (key, value) values ('read_from', jsonb_build_object('kvs:dokumente', $1::text))
    on conflict (key) do update set value = excluded.value`, [m]);
}

const SQL = {
  zeile: ["select json_build_object('value', value, 'version', version, 'updated_at', updated_at)::text t from public.app_state where key = $1", (a) => [KV_KEY]],
  kopf: ["select json_build_object('version', version, 'updated_at', updated_at)::text t from public.app_state where key = $1 and value is not null", () => [KV_KEY]],
  koepfe: ["select public.dokumente_koepfe_stand_lesen()::text t", () => []],
  lesen: ["select public.dokument_lesen($1, false)::text t", (a) => [a.id]],
  kette: ["select public.dokument_kette_lesen($1, false)::text t", (a) => [a.id]],
};

/** Führt eine Anfrage als master unter RLS aus; Antworttext oder null. */
export function pgliteFuehren(db, sub = MASTER) {
  return async (a) => {
    const [sql, p] = SQL[a.art] || [];
    if (!sql) throw new Error(`unbekannte Anfrage ${a.art}`);
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub, role: "authenticated" })]);
    await db.exec("set role authenticated");
    try { const r = await db.query(sql, p(a)); return r.rows[0] ? r.rows[0].t : null; }
    finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
  };
}

/** Eine ganze Messung auf PGlite. */
export async function pgliteMessen({ n, zielBytes, db: dbIn, stand = "nachher" } = {}) {
  const db = dbIn || await pgliteBasis();
  try {
    const doks = weltBauen({ n, zielBytes });
    await pgliteWelt(db, doks);
    const ctx = kontext(doks);
    const mess = await messen({ fuehren: pgliteFuehren(db), ctx, setzeModus: (m) => pgliteModus(db, m), stand });
    return { stand, welt: weltKennzahlen(doks), ctx: { gruppe: ctx.gruppe.length, kette: doks.filter((d) => d.wurzel === ctx.offen.wurzel).length }, mess };
  } finally { if (!dbIn) await db.close(); }
}

// -----------------------------------------------------------------------------
// Staging, NUR LESEN (optional): SUPABASE_ACCESS_TOKEN aus der Umgebung, die
// Staging-Ref aus retest-dual.mjs (nie ausgegeben), `begin transaction read only
// … rollback` + `read_only: true` wie scripts/w4-storage/messung.mjs. Der
// Lese-Nutzer der API darf die Köpfe-Tür nicht ausführen: die Köpfe werden in
// SQL nach derselben Regel gebaut (ohne tabellen, felder ⊂ KOPF_FELDER, Strich →
// 1×1-GIF). Netz über den Proxy: NODE_USE_ENV_PROXY=1.
// -----------------------------------------------------------------------------
export const STAGING_ABFRAGE = `with z as (select value, version from public.app_state where key = 'state:dokumente'),
 e as (select x.d from z, jsonb_array_elements(z.value::jsonb) x(d)),
 k as (select regexp_replace(
   (case when jsonb_typeof(d->'felder') = 'object' then jsonb_set(d - 'tabellen', '{felder}',
      coalesce((select jsonb_object_agg(f.key, f.value) from jsonb_each(d->'felder') f where f.key in ('anr','lnNr','baustelle')), '{}'::jsonb))
    else d - 'tabellen' end)::text, '"bild": "data:image/[^"]*"', '"bild": "data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7"', 'g') t from e)
select (select octet_length(value) from z)::bigint zeile, (select octet_length(to_json(value)::text) from z)::bigint zeile_draht,
  (select count(*) from e)::int n, (select count(distinct coalesce(nullif(d->>'wurzel',''), d->>'id')) from e)::int wurzeln,
  (select coalesce(sum(octet_length((d->'tabellen')::text)),0) from e)::bigint tabellen_jsonb,
  (select sum(octet_length(d::text)) from e)::bigint fiches_jsonb,
  (select sum(octet_length(t) + 2) from k)::bigint koepfe_liste,
  (select max(octet_length(d::text)) from e)::int max_fiche`;

/** Boot und je Schreibung aus den Staging-Größen (Zeile auf dem Draht, Köpfe). */
export function stagingVerhaeltnis({ zeile_draht: zeile, koepfe_liste: koepfe }) {
  const kv = Number(zeile) + Number(koepfe), tables = Number(koepfe);
  return { bootKv: kv, bootTables: tables, anteil: kv > 0 ? Math.round((tables / kv) * 1000) / 10 : null };
}

async function stagingLesen() {
  if (!process.env.SUPABASE_ACCESS_TOKEN) return null;
  const { STAGING } = await import("../w4-storage/retest-dual.mjs");
  const r = await fetch(`https://api.supabase.com/v1/projects/${STAGING}/database/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.SUPABASE_ACCESS_TOKEN}`, "Content-Type": "application/json" },
    body: JSON.stringify({ query: `begin transaction read only; ${STAGING_ABFRAGE}; rollback;`, read_only: true }),
    signal: AbortSignal.timeout(300_000),
  });
  if (!r.ok) throw new Error(`Staging ${r.status}`);
  const z = (await r.json())[0];
  return z ? { ...z, ...stagingVerhaeltnis(z) } : null;
}

// -----------------------------------------------------------------------------
// CLI
// -----------------------------------------------------------------------------
const kb = (b) => (b / 1000).toLocaleString("de-DE", { maximumFractionDigits: 1 });

function tabelle(r) {
  const z = [];
  z.push(`Welt: ${r.welt.n} Fiches (${r.welt.wurzeln} Wurzeln, ${r.welt.versionen} Versionen), Zeile ${kb(r.welt.bytes)} kB, tabellen-Anteil ${r.welt.tabellenAnteil}, unterschrieben ${r.welt.unterschrieben}; LN-Gruppe ${r.ctx.gruppe} Fiches, Kette ${r.ctx.kette}`);
  z.push("| Szenario | kv: Anfr. / kB | dual: Anfr. / kB | tables: Anfr. / kB | tables/kv |");
  z.push("|---|---|---|---|---|");
  const a = anteile(r.mess, "tables");
  for (const k of [...Object.keys(SZENARIEN), "sitzung", "sitzungBuero"]) {
    const c = (m) => `${r.mess[m][k].anfragen} / ${kb(r.mess[m][k].bytes)}`;
    z.push(`| ${k} | ${c("kv")} | ${c("dual")} | ${c("tables")} | ${a[k] == null ? "–" : a[k] + " %"} |`);
  }
  return z.join("\n");
}

async function main() {
  const argv = process.argv.slice(2);
  const opt = (k) => { const i = argv.indexOf(k); return i >= 0 ? argv[i + 1] : null; };
  if (argv.includes("--staging")) {
    const st = await stagingLesen();
    if (!st) { console.error("d2-egress : SUPABASE_ACCESS_TOKEN fehlt — Staging übersprungen."); process.exit(1); }
    console.log(JSON.stringify({ staging: st }));
    return;
  }
  const stand = opt("--welt") || "2610";
  const beleg = PROD_BELEG[stand];
  if (!beleg) { console.error("d2-egress : --welt 2610 | 2910"); process.exit(2); }
  const n = Number(opt("--n") || beleg.n || PROD_BELEG[2610].n);
  if (!(n > 0)) { console.error("d2-egress : --n > 0"); process.exit(2); }
  const codeStand = opt("--stand") || "nachher";
  if (!STAENDE.includes(codeStand)) { console.error("d2-egress : --stand vorher | nachher"); process.exit(2); }
  const r = await pgliteMessen({ n, zielBytes: beleg.bytes, stand: codeStand });
  r.beleg = { stand, ...beleg, nAngenommen: beleg.n == null };
  r.annahmen = WELT_ANNAHMEN;
  if (argv.includes("--json")) console.log(JSON.stringify(r));
  else {
    console.log(`D2-Egress · lokal gemessen (PGlite), kein Prod-Wert. Stand des Codes: ${codeStand}. Größe der Zeile belegt: ${beleg.quelle}${beleg.n == null ? `; n=${n} ANGENOMMEN` : ""}.`);
    console.log(tabelle(r));
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  main().catch((e) => { console.error("d2-egress :", String(e && e.message || e).slice(0, 300)); process.exit(2); });
}
