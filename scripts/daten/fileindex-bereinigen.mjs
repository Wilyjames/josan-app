// =============================================================================
// scripts/daten/fileindex-bereinigen.mjs — DAS DATEI-INDEX BEREINIGEN
// (`state:fileindex`). Inhaber 30.10.2026 ~20:55Z : « ok active le stockage et
// nettoie l'index ». Ausgeführt vom Deploy-Agenten ALLEIN ; Staging zuerst.
// =============================================================================
//   node scripts/daten/fileindex-bereinigen.mjs --ref <ref>                               Vorschau (nur lesend)
//   node scripts/daten/fileindex-bereinigen.mjs --ref <ref> --sicherung                   nur die Sicherung ablegen
//   node scripts/daten/fileindex-bereinigen.mjs --ref <ref> --ja --erwartet a=<n>,b=<m>   bereinigen (Sicherung inklusive)
//   node scripts/daten/fileindex-bereinigen.mjs --ref <ref> --nachher                     zweite Vorschau : a=0 und b=0 ?
//   node scripts/daten/fileindex-bereinigen.mjs --ref <ref> --rollback <id>              Rückweg, Vorschau
//   node scripts/daten/fileindex-bereinigen.mjs --ref <ref> --rollback <id> --ja         Rückweg, schreiben
//   Option : --demo (der Demo-Raum : demo:state:fileindex / demo:file:*)
//
// GENAU ZWEI DINGE, sonst nichts :
//   (a) ZEILE OHNE DATEI — `file:<id>` fehlt oder ist null : die Zeile geht aus
//       dem Index (alle Zeilen dieser id, und Zeilen ohne lesbare id).
//   (b) DATEI OHNE ZEILE — `file:<id>` ist da, der Index kennt die id nicht :
//       die Zeile kommt dazu (als Zeichenkette, wie `lib/files.js`
//       `dateiIndexieren`). Eine Reparatur : ohne Zeile ginge die Datei bei
//       einer Wiederherstellung verloren (lib/backup.js, sammleBackup).
//   Alle übrigen Zeilen bleiben in ihrer Reihenfolge und ihrer Form (Text oder
//   `{id,name}`), Doppelte werden gezählt, nicht angefasst.
//
// KEINE DATEI WIRD GELÖSCHT. Kein `file:*` wird gelesen, geschrieben oder
// entfernt ; die Bytes bleiben, wie sie sind. Auch die WAISEN (Dateien, die
// kein anderer Wert mehr nennt) bleiben : sie werden nur GEZÄHLT.
//
// · Die Vorschau läuft in `begin transaction read only … rollback` mit
//   `read_only: true` (Management-API) : die Datenbank verweigert jedes Schreiben.
// · --ja verlangt --erwartet a=<n>,b=<m> : weicht der Plan ab, Exit 2, nichts
//   wird geschrieben.
// · CAS : geschrieben wird nur, wenn `version` UND md5 des Index noch die
//   gelesenen sind (die App schreibt parallel per `sSeriell`). Kollision →
//   neu lesen, neu rechnen ; weichen die Zahlen dann ab, Exit 2.
// · Die Sicherung (`<index>:sicherung:<id>`, ein eigener Schlüssel) entsteht in
//   DERSELBEN Anweisung wie das Schreiben : kein Schreiben ohne Sicherung. Sie
//   trägt den alten Wert Byte für Byte und seine SHA-256.
// · --rollback <id> schreibt genau den alten Wert zurück (Prüfsumme geprüft) ;
//   die Vorschau nennt vorher, wie viele Zeilen, die seitdem dazukamen, dabei
//   wieder fehlen würden.
// · Die Ausgabe trägt NUR Zahlen und die Sicherungs-id : keine Werte, keine
//   Datei-ids, keine Namen. Das Token (SUPABASE_ACCESS_TOKEN) wird nie gedruckt.
// · Exit : 0 gut · 1 Fehler (Index unlesbar, Sicherung fehlt/beschädigt) ·
//   2 Zahlen weichen ab (--erwartet, Kollision, --nachher ≠ 0).
// =============================================================================
import { createHash } from "node:crypto";
import process from "node:process";
import { pathToFileURL } from "node:url";

const PRODUKTION = "uvtruhrykxkvjutbzkup";
const STAGING = "sbiwnyrmfroabvnbjslj";
export const CAS_VERSUCHE = 5;

export const sha256 = (s) => createHash("sha256").update(String(s), "utf8").digest("hex");
const md5 = (s) => (s == null ? null : createHash("md5").update(String(s), "utf8").digest("hex"));
export const lit = (s) => (s == null ? "null" : "'" + String(s).replace(/'/g, "''") + "'");

/** Die Schlüssel eines Raums ('' = echt, 'demo:' = Demo). */
export function raum(praefix = "") {
  const index = praefix + "state:fileindex";
  return { index, datei: praefix + "file:", sicherung: (id) => index + ":sicherung:" + id };
}

/** Die id einer Zeile, wie `lib/fileindex.js` sie liest (Text ODER `{id,name}`). */
export const zeilenId = (x) => (x && typeof x === "object" ? String(x.id || "") : String(x == null ? "" : x));

// ---------------------------------------------------------------------------
//  Abfragen. Jede ist EINE Anweisung ; die Vorschau läuft read only.
// ---------------------------------------------------------------------------
export const SQL = {
  index: (r) => `select value, version::text as version, md5(value) as h, (value is null) as leer
    from public.app_state where key = ${lit(r.index)}`,
  dateien: (r) => `select substr(key, ${r.datei.length + 1}) as id from public.app_state
    where left(key, ${r.datei.length}) = ${lit(r.datei)} and value is not null and btrim(value) <> 'null'`,
  // WAISEN (gezählt, nie gelöscht) : Dateien, deren id kein anderer Wert des
  // KV nennt (als "<id>" oder "file:<id>"). Ein Durchgang über die Werte,
  // ohne Datei- und Index-Schlüssel. Konservativ : was irgendwo genannt wird,
  // gilt als beansprucht ; Tabellen außerhalb von app_state werden nicht
  // durchsucht — die Zahl ist eine Obergrenze der Kandidaten.
  waisen: (r) => `with d as (${SQL.dateien(r)}),
    t as (select distinct m[1] as t from public.app_state a, regexp_matches(a.value, '"([^"\\\\]{1,255})"', 'g') m
           where a.value is not null and a.key !~ '^(demo:)?(file|foto):' and a.key not like '%state:fileindex%')
    select count(*)::int as waisen from d
     where d.id not in (select t from t) and (${lit("file:")} || d.id) not in (select t from t)`,
};

/** Liest Index und Dateien und rechnet den Plan. Schreibt nichts. */
export async function planen(db, r, { mitWaisen = true } = {}) {
  const [zeile] = await db.lesen(SQL.index(r));
  const wert = zeile ? zeile.value : null;
  const stand = { da: !!zeile, version: zeile ? zeile.version : null, h: zeile ? zeile.h : null, wert };
  let liste = [];
  if (wert != null && String(wert).trim() !== "null") {
    try { liste = JSON.parse(wert); } catch { liste = undefined; }
    if (!Array.isArray(liste)) return { stand, unlesbar: true };
  }
  const dateien = new Set((await db.lesen(SQL.dateien(r))).map((z) => String(z.id)));
  const bleibt = [], gesehen = new Set(), doppelt = new Set();
  let a = 0, aOhneId = 0; const aIds = new Set();
  for (const z of liste) {
    const id = zeilenId(z);
    if (!id) { a += 1; aOhneId += 1; continue; }
    if (!dateien.has(id)) { a += 1; aIds.add(id); continue; }
    if (gesehen.has(id)) doppelt.add(id);
    gesehen.add(id); bleibt.push(z);
  }
  const fehlt = [...dateien].filter((id) => !gesehen.has(id)).sort();
  const neu = [...bleibt, ...fehlt];
  const zahlen = { zeilen: liste.length, dateien: dateien.size, a, a_ids: aIds.size, a_ohne_id: aOhneId,
    b: fehlt.length, doppelt: doppelt.size, zeilen_nachher: neu.length };
  if (mitWaisen) {
    try { zahlen.waisen = Number(((await db.lesen(SQL.waisen(r)))[0] || {}).waisen); }
    catch (e) { zahlen.waisen = null; zahlen.waisen_fehler = String((e && e.message) || e).slice(0, 160); }
  }
  return { stand, zahlen, neuWert: a || fehlt.length ? JSON.stringify(neu) : null };
}

/** `a=<n>,b=<m>` → { a, b } ; sonst null. */
export function erwartetLesen(text) {
  const m = /^\s*a\s*=\s*(\d+)\s*,\s*b\s*=\s*(\d+)\s*$/.exec(String(text || ""));
  return m ? { a: Number(m[1]), b: Number(m[2]) } : null;
}

const sicherungWert = (r, stand, lauf, grund) => JSON.stringify({
  art: "fileindex-sicherung", schluessel: r.index, lauf, am: new Date().toISOString(), grund,
  da: stand.da, version: stand.version, md5: stand.h,
  sha256: stand.wert == null ? null : sha256(stand.wert), wert: stand.wert,
});

/** CAS-Bedingung auf den gelesenen Stand (version UND md5 ; « fehlte » = keine Zeile). */
const casBedingung = (stand) => stand.da
  ? `alt.version = ${lit(stand.version)}::bigint and alt.h is not distinct from ${lit(stand.h)}`
  : "false";

/** EINE Anweisung : Sicherung anlegen UND Index schreiben, nur wenn der Stand noch gilt. */
export function schreibSql(r, stand, neuWert, sicherungId, sicherungText) {
  const alt = `alt as (select key, version, md5(value) as h from public.app_state where key = ${lit(r.index)} for update)`;
  const sich = `sich as (insert into public.app_state (key, value, version, updated_at)
      select ${lit(r.sicherung(sicherungId))}, ${lit(sicherungText)}, 0, now()
      where ${stand.da ? `exists (select 1 from alt where ${casBedingung(stand)})` : "not exists (select 1 from alt)"}
      returning key)`;
  const upd = stand.da
    ? `upd as (update public.app_state s set value = ${lit(neuWert)}, version = s.version + 1, updated_at = now()
        from alt where s.key = alt.key and ${casBedingung(stand)} and exists (select 1 from sich) returning s.version::text as version)`
    : `upd as (insert into public.app_state (key, value, version, updated_at)
        select ${lit(r.index)}, ${lit(neuWert)}, 1, now() where exists (select 1 from sich)
        on conflict (key) do nothing returning version::text as version)`;
  return `with ${alt}, ${sich}, ${upd}
    select (select version from upd) as neue_version, (select key from sich) as sicherung`;
}

const stempel = () => new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d+Z$/, "Z");

/**
 * Der ganze Lauf auf injizierbaren Türen (der Banc spielt sie auf PGlite).
 * db : { lesen(sql) → rows (read only), schreiben(sql) → rows }.
 * vorDemSchreiben(versuch) : Haken für den Banc (Kollision) ; sonst leer.
 */
export async function bereinigen(db, { praefix = "", ja = false, erwartet = null, nurSicherung = false, nachher = false,
  lauf = stempel(), vorDemSchreiben = async () => {}, versuche = CAS_VERSUCHE } = {}) {
  const r = raum(praefix);
  let p = await planen(db, r, { mitWaisen: !ja });
  const bericht = { modus: nurSicherung ? "sicherung" : nachher ? "nachher" : ja ? "bereinigen" : "vorschau", schluessel: r.index };
  if (p.unlesbar) return { exit: 1, bericht: { ...bericht, fehler: "Index unlesbar (keine Liste) — nichts geschrieben" } };
  Object.assign(bericht, p.zahlen, { version: p.stand.version });
  if (nurSicherung) {
    const id = lauf;
    const rows = await db.schreiben(`insert into public.app_state (key, value, version, updated_at)
      values (${lit(r.sicherung(id))}, ${lit(sicherungWert(r, p.stand, id, "sicherung"))}, 0, now())
      on conflict (key) do nothing returning key`);
    if (!rows.length) return { exit: 1, bericht: { ...bericht, fehler: "Sicherung existiert schon" } };
    return { exit: 0, bericht: { ...bericht, sicherung: id } };
  }
  if (nachher) return { exit: p.zahlen.a === 0 && p.zahlen.b === 0 ? 0 : 2, bericht };
  if (!ja) return { exit: 0, bericht, weiter: `--ja --erwartet a=${p.zahlen.a},b=${p.zahlen.b}` };
  const soll = erwartetLesen(erwartet);
  if (!soll) return { exit: 2, bericht: { ...bericht, abbruch: "--erwartet a=<n>,b=<m> fehlt — nichts geschrieben" } };
  for (let versuch = 1; versuch <= versuche; versuch += 1) {
    if (p.zahlen.a !== soll.a || p.zahlen.b !== soll.b) {
      return { exit: 2, bericht: { ...bericht, ...p.zahlen, versuch,
        abbruch: `erwartet a=${soll.a},b=${soll.b} ≠ Plan a=${p.zahlen.a},b=${p.zahlen.b} — nichts geschrieben` } };
    }
    if (!p.neuWert) return { exit: 0, bericht: { ...bericht, unveraendert: true } };
    await vorDemSchreiben(versuch);
    const [z] = await db.schreiben(schreibSql(r, p.stand, p.neuWert, lauf, sicherungWert(r, p.stand, lauf, "vor bereinigen")));
    if (z && z.neue_version != null && z.sicherung) {
      return { exit: 0, bericht: { ...bericht, ...p.zahlen, versuch, geschrieben: true, neue_version: String(z.neue_version), sicherung: lauf },
        rueckweg: `--rollback ${lauf} --ja` };
    }
    bericht.kollisionen = (bericht.kollisionen || 0) + 1;   // der Index hat sich bewegt : neu lesen, neu rechnen
    p = await planen(db, r, { mitWaisen: false });
    if (p.unlesbar) return { exit: 1, bericht: { ...bericht, fehler: "Index nach Kollision unlesbar — nichts geschrieben" } };
  }
  return { exit: 2, bericht: { ...bericht, abbruch: `${versuche} Kollisionen hintereinander — nichts geschrieben` } };
}

/** Der Rückweg : genau der alte Wert, Prüfsumme geprüft, CAS auf den heutigen Stand. */
export async function zurueck(db, { praefix = "", id, ja = false } = {}) {
  const r = raum(praefix);
  const bericht = { modus: ja ? "rollback" : "rollback-vorschau", schluessel: r.index, sicherung: id };
  const [s] = await db.lesen(`select value from public.app_state where key = ${lit(r.sicherung(id))}`);
  if (!s || s.value == null) return { exit: 1, bericht: { ...bericht, fehler: "Sicherung nicht gefunden" } };
  let sich; try { sich = JSON.parse(s.value); } catch { sich = null; }
  if (!sich || sich.art !== "fileindex-sicherung" || sich.schluessel !== r.index)
    return { exit: 1, bericht: { ...bericht, fehler: "Sicherung unlesbar oder für einen anderen Schlüssel" } };
  if ((sich.wert == null ? null : sha256(sich.wert)) !== sich.sha256)
    return { exit: 1, bericht: { ...bericht, fehler: "Prüfsumme der Sicherung stimmt nicht — nichts geschrieben" } };
  const [jetzt] = await db.lesen(SQL.index(r));
  const ids = (w) => { try { const l = JSON.parse(w); return new Set(Array.isArray(l) ? l.map(zeilenId).filter(Boolean) : []); } catch { return new Set(); } };
  const alt = ids(sich.wert), heute = jetzt ? ids(jetzt.value) : new Set();
  bericht.zeilen_sicherung = sich.wert == null ? 0 : (() => { try { const l = JSON.parse(sich.wert); return Array.isArray(l) ? l.length : 0; } catch { return 0; } })();
  bericht.seitdem_neu = [...heute].filter((x) => !alt.has(x)).length;   // fehlen nach dem Rückweg wieder
  if (!ja) return { exit: 0, bericht };
  if (!sich.da) {   // vor dem Lauf gab es keine Zeile : der Rückweg nimmt sie wieder weg
    const rows = await db.schreiben(`delete from public.app_state where key = ${lit(r.index)}
      and ${jetzt ? `version = ${lit(jetzt.version)}::bigint and md5(value) is not distinct from ${lit(jetzt.h)}` : "false"} returning key`);
    return { exit: rows.length || !jetzt ? 0 : 2, bericht: { ...bericht, geschrieben: !!rows.length } };
  }
  const bedingung = jetzt ? `version = ${lit(jetzt.version)}::bigint and md5(value) is not distinct from ${lit(jetzt.h)}` : "false";
  const rows = jetzt
    ? await db.schreiben(`update public.app_state set value = ${lit(sich.wert)}, version = version + 1, updated_at = now()
        where key = ${lit(r.index)} and ${bedingung} returning md5(value) as h`)
    : await db.schreiben(`insert into public.app_state (key, value, version, updated_at) values (${lit(r.index)}, ${lit(sich.wert)}, 1, now())
        on conflict (key) do nothing returning md5(value) as h`);
  if (!rows.length) return { exit: 2, bericht: { ...bericht, abbruch: "Index hat sich bewegt — neu starten, nichts geschrieben" } };
  return { exit: rows[0].h === md5(sich.wert) ? 0 : 1, bericht: { ...bericht, geschrieben: true, byte_gleich: rows[0].h === md5(sich.wert) } };
}

// ---------------------------------------------------------------------------
//  Die echte Tür (Management-API). Nichts hiervon spielt der Banc.
// ---------------------------------------------------------------------------
export function apiTuer(ref, token = process.env.SUPABASE_ACCESS_TOKEN) {
  const senden = async (query, nurLesen) => {
    const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ query, ...(nurLesen ? { read_only: true } : {}) }),
      signal: AbortSignal.timeout(300_000),
    });
    const t = await r.text();
    if (!r.ok) throw new Error(`${r.status} ${t.slice(0, 300)}`);
    return JSON.parse(t);
  };
  return {
    lesen: (sql) => senden(`begin transaction read only; set local statement_timeout = '180s'; ${sql}; rollback;`, true),
    schreiben: (sql) => senden(sql, false),
  };
}

async function main() {
  const argv = process.argv.slice(2);
  const opt = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : null; };
  const ref = opt("--ref");
  if (![PRODUKTION, STAGING].includes(ref)) { console.error("--ref <staging|production ref> obligatorisch"); process.exit(2); }
  if (!process.env.SUPABASE_ACCESS_TOKEN) { console.error("SUPABASE_ACCESS_TOKEN fehlt"); process.exit(2); }
  const db = apiTuer(ref);
  const praefix = argv.includes("--demo") ? "demo:" : "";
  const ja = argv.includes("--ja");
  const e = argv.includes("--rollback")
    ? await zurueck(db, { praefix, id: opt("--rollback"), ja })
    : await bereinigen(db, { praefix, ja, erwartet: opt("--erwartet"), nurSicherung: argv.includes("--sicherung") && !ja,
      nachher: argv.includes("--nachher") });
  console.log(JSON.stringify({ ref, am: new Date().toISOString(), ...e.bericht }, null, 2));
  if (e.weiter) console.log(`Weiter : --ref ${ref}${praefix ? " --demo" : ""} ${e.weiter}`);
  if (e.rueckweg) console.log(`Rückweg : --ref ${ref}${praefix ? " --demo" : ""} ${e.rueckweg}`);
  process.exit(e.exit);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href)
  main().catch((err) => { console.error(String((err && err.message) || err).slice(0, 300)); process.exit(1); });
