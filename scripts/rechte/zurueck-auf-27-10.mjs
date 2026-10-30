#!/usr/bin/env node
// =============================================================================
// scripts/rechte/zurueck-auf-27-10.mjs — K4-RECHTE-ZURUECK (30.10.2026)
// ENTSCHEID DES INHABERS (#43 6522735763, Korrektur 6522744937) :
// « alle Zugänge je Profil wie am 27.10.2026 (Ende des Tages) » — Rechte,
// Menüs (ansicht.*), Module je Profil (Sicht auf role_permissions), Sonderrechte
// (sonder.*), Lesen und Schreiben. NICHT der Ort der Daten (KV oder Tabellen).
// Ausdrückliche Ausnahme von « bestehende Rechte nie ändern » : NUR für diesen
// Datenlauf, den der Deploy mit eigenem OK des Inhabers ausführt. Im Code wird
// kein Recht an eine Rolle gebunden ; das Skript schreibt nur Zeilen.
//
// ZUGANGS-TABELLEN (die je Profil sagen, wer was darf, und ein Journal haben) :
//   role_permissions     (rolle, permission)            — Rechte, Menüs, Module, Sonder, Lesen, Schreiben
//   plan_spalten_rechte  (rolle, spalte, darf_schreiben) — Spalten des Wochenplans
// Alles andere (Katalog, Kopplung Menü→Recht, Schreibmatrix, Teilrechte,
// Verlauf je Domäne, Daten, app_state/KV) bleibt UNBERÜHRT : das sind Wachen
// bzw. Mechanik, siehe docs/RECHTE-ZURUECK-27-10.md.
//
// WOHER DER STAND VOM 27.10. KOMMT (Quelle « journal », Standard) :
//   trg_99_audit schreibt JEDE Zeile, die in role_permissions / plan_spalten_rechte
//   eingefügt oder gelöscht wird (Migration oder Rechte-Schirm), in derselben
//   Transaktion nach event_log (typ '<tabelle>.insert|update|delete', payload =
//   die Zeile). Der Stand am Stichtag = heute, rückwärts um jedes Ereignis seit
//   dem Stichtag zurückgespielt. Das ist Prod selbst, nicht eine Nachbildung.
//   Gegenprobe : das Code-Delta aus den Migrationen (zurueck-auf-27-10.stand.json,
//   PGlite 0440fc7d9 gegen ad11ace5f) ; Abweichungen werden genannt.
// RECHTE, DIE ES AM 27.10. NICHT GAB (nicht im Katalog vom 27.10.) : bleiben wie
//   heute und werden als « neu, nicht 27.10. » gezeigt (z. B. sonder.antrag_tausch,
//   sonder.papierkorb_lesen, schreiben.dossier, schreiben.stammdaten_import,
//   lohn.zuschlaege_bearbeiten). Sie zu leeren hieße, neue Wachen für alle zu
//   schließen ; das entscheidet der Inhaber getrennt (Doku, Abschnitt Wachen).
//
// Aufruf (Verbindung NUR beim Deploy ; im Repo keine Secrets) :
//   SUPABASE_ACCESS_TOKEN=… node scripts/rechte/zurueck-auf-27-10.mjs --ref <ref> [--vorschau]
//   SUPABASE_ACCESS_TOKEN=… node scripts/rechte/zurueck-auf-27-10.mjs --ref <ref> --ja [--gross]
//   SUPABASE_ACCESS_TOKEN=… node scripts/rechte/zurueck-auf-27-10.mjs --ref <ref> --rollback <sicherungs-id>
//   Optionen : --stichtag 2026-10-27T23:00:00Z (Standard = 28.10. 00:00 Berlin)
//              --quelle code (Ersatz, wenn das Journal fehlt : heute ± Code-Delta)
//              --json (Vorschau maschinenlesbar)
//   node scripts/rechte/zurueck-auf-27-10.mjs --stand-erzeugen   → baut beide Stände in PGlite (git archive), schreibt die .stand.json
//
// --vorschau schreibt nichts. --ja : 1) Sicherung des heutigen Stands beider
// Tabellen in public.sicherungen (art vor_wiederherstellung, welt 'zugaenge',
// quelle 'rechte-zurueck-27-10', inhalt = alle Zeilen ; KEINE sicherung_tabellen-
// Zeile, damit wiederherstellung_tabellen() sie nie für einen Daten-Restore
// nimmt), 2) Stand vom Stichtag herstellen, alles in EINER Transaktion, mit
// Prüfsumme gegen die Vorschau (hat sich etwas geändert : Abbruch, nichts
// geschrieben). Idempotent : ist nichts zu tun, schreibt --ja nichts.
// --rollback <id> : Stand aus der Sicherung zurück (vorher wieder eine Sicherung).
// Exit : 0 ok · 1 Aufruf/Verbindung · 2 Abbruch (Prüfsumme, Größe ohne --gross).
// =============================================================================
import fs from "node:fs";
import path from "node:path";
import process from "node:process";
import crypto from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";

const HIER = path.dirname(fileURLToPath(import.meta.url));
export const STAND_DATEI = path.join(HIER, "zurueck-auf-27-10.stand.json");
export const STICHTAG = "2026-10-27T23:00:00Z";       // 28.10.2026 00:00 Europe/Berlin (MEZ)
export const ZIEL_COMMIT = "0440fc7d9";               // letzter Mainline-Commit vor 28.10. 00:00 MEZ
export const HEUTE_COMMIT = "ad11ace5f";              // r363 Prod
export const QUELLE = "rechte-zurueck-27-10";
export const GROSS = 150;                              // mehr Zeilen als das : nur mit --gross

export const DROLE = { administrator: "master", geschaeftsfuehrung: "chefin", materialwirtschaft: "material",
  ln_manager: "lnb", qualitaetsmanagement: "qm" };
export const art = (p) => p.startsWith("ansicht.") ? "Menü/Modul" : p.startsWith("sonder.") ? "Sonderrecht"
  : (p.startsWith("schreiben.") || /\.(write|bearbeiten|setzen|pflegen)$|_bearbeiten$|_pflegen$/.test(p)) ? "Schreiben" : "Lesen/sonstige";

const rpKey = (r) => `${r.rolle}|${r.permission}`;
const psrKey = (r) => `${r.rolle}|${r.spalte}`;
const sortiert = (a) => [...a].sort();

export function standLaden(datei = STAND_DATEI) { return JSON.parse(fs.readFileSync(datei, "utf8")); }

// ---------------------------------------------------------------------------
// Prüfsumme wie in SQL : md5 der sortierten Zeilen.
// ---------------------------------------------------------------------------
export const SQL_HASH_RP = "select md5(coalesce(string_agg(rolle::text || '|' || permission, ',' order by (rolle::text || '|' || permission) collate \"C\"), '')) as h from public.role_permissions";
export const SQL_HASH_PSR = "select md5(coalesce(string_agg(rolle::text || '|' || spalte || '|' || darf_schreiben::text, ',' order by (rolle::text || '|' || spalte) collate \"C\"), '')) as h from public.plan_spalten_rechte";
const md5 = (s) => crypto.createHash("md5").update(s).digest("hex");
const cSort = (a, b) => (Buffer.compare(Buffer.from(a), Buffer.from(b)));
export const hashRp = (rows) => md5(rows.map(rpKey).sort(cSort).join(","));
export const hashPsr = (rows) => md5(rows.map((r) => [psrKey(r), `${psrKey(r)}|${r.darf_schreiben}`]).sort((x, y) => cSort(x[0], y[0])).map((x) => x[1]).join(","));

// ---------------------------------------------------------------------------
// Lesen (nur SELECT) : heutiger Stand und Journal seit dem Stichtag.
// ---------------------------------------------------------------------------
export const SQL_IST_RP = "select rolle::text as rolle, permission from public.role_permissions";
export const SQL_IST_PSR = "select rolle::text as rolle, spalte, darf_schreiben from public.plan_spalten_rechte";
export const sqlJournal = (stichtag) => {
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d)?(\.\d+)?(Z|[+-]\d\d:\d\d)$/.test(stichtag)) throw new Error("Stichtag ungültig : " + stichtag);
  return `select id::text as id, am, typ, payload, (akteur is not null) as ueber_schirm from public.event_log
 where am >= '${stichtag}'::timestamptz and tabelle in ('role_permissions', 'plan_spalten_rechte')
   and typ in ('role_permissions.insert', 'role_permissions.delete', 'role_permissions.update',
               'plan_spalten_rechte.insert', 'plan_spalten_rechte.delete', 'plan_spalten_rechte.update')
 order by am desc, id desc`;
};

/** Spielt das Journal rückwärts ab : vom heutigen Stand zum Stand am Stichtag. */
export function rueckwaerts(istRp, istPsr, journal) {
  const rp = new Map(istRp.map((r) => [rpKey(r), { rolle: r.rolle, permission: r.permission }]));
  const psr = new Map(istPsr.map((r) => [psrKey(r), { rolle: r.rolle, spalte: r.spalte, darf_schreiben: r.darf_schreiben }]));
  let schirm = 0;
  for (const e of journal) {            // neueste zuerst
    const p = typeof e.payload === "string" ? JSON.parse(e.payload) : e.payload;
    const [tab, op] = e.typ.split(".");
    if (e.ueber_schirm) schirm++;
    const m = tab === "role_permissions" ? rp : psr;
    const key = tab === "role_permissions" ? rpKey : psrKey;
    const zeile = (z) => tab === "role_permissions" ? { rolle: z.rolle, permission: z.permission }
      : { rolle: z.rolle, spalte: z.spalte, darf_schreiben: z.darf_schreiben };
    if (op === "insert") m.delete(key(p));
    else if (op === "delete") m.set(key(p), zeile(p));
    else if (op === "update") { m.delete(key(p.neu)); m.set(key(p.alt), zeile(p.alt)); }
  }
  return { rp: [...rp.values()], psr: [...psr.values()], ereignisse: journal.length, schirm };
}

/** Ersatzquelle ohne Journal : heute ± Code-Delta der Migrationen. */
export function ausCodeDelta(istRp, istPsr, stand) {
  const rp = new Map(istRp.map((r) => [rpKey(r), r]));
  for (const [rolle, permission] of stand.delta.faellt) rp.delete(`${rolle}|${permission}`);
  for (const [rolle, permission] of stand.delta.zurueck) rp.set(`${rolle}|${permission}`, { rolle, permission });
  return { rp: [...rp.values()], psr: istPsr, ereignisse: 0, schirm: 0 };
}

/** Rechte, die es am 27.10. nicht gab, bleiben wie heute. */
export function zielMitNeuen(istRp, zielRp, stand) {
  const alt = new Set(stand.e27.katalog);
  for (const r of zielRp) alt.add(r.permission);
  const neu = istRp.filter((r) => !alt.has(r.permission));
  const ziel = new Map(zielRp.filter((r) => alt.has(r.permission)).map((r) => [rpKey(r), r]));
  for (const r of neu) ziel.set(rpKey(r), r);
  return { ziel: [...ziel.values()], neu };
}

/** Der Unterschied je Profil. */
export function unterschied(istRp, zielRp, istPsr, zielPsr, neu = []) {
  const I = new Set(istRp.map(rpKey)), Z = new Set(zielRp.map(rpKey));
  const zurueck = sortiert([...Z].filter((k) => !I.has(k))), faellt = sortiert([...I].filter((k) => !Z.has(k)));
  const je = {};
  const fach = (rolle) => (je[rolle] ||= { zurueck: [], faellt: [], neu: [] });
  for (const k of zurueck) { const [r, p] = k.split("|"); fach(r).zurueck.push(p); }
  for (const k of faellt) { const [r, p] = k.split("|"); fach(r).faellt.push(p); }
  for (const r of neu) fach(r.rolle).neu.push(r.permission);
  const zp = new Map(zielPsr.map((r) => [psrKey(r), r])), ip = new Map(istPsr.map((r) => [psrKey(r), r]));
  const psr = [];
  for (const [k, z] of zp) { const i = ip.get(k); if (!i || i.darf_schreiben !== z.darf_schreiben) psr.push({ k, heute: i ? i.darf_schreiben : null, ziel: z.darf_schreiben }); }
  for (const [k, i] of ip) if (!zp.has(k)) psr.push({ k, heute: i.darf_schreiben, ziel: null });
  return { zurueck, faellt, je, psr, anzahl: zurueck.length + faellt.length + psr.length };
}

/** Gegenprobe : was das Code-Delta sagt und das Journal nicht (oder umgekehrt). */
export function gegenprobe(diff, stand) {
  const zc = new Set(stand.delta.zurueck.map(([r, p]) => `${r}|${p}`));
  const fc = new Set(stand.delta.faellt.map(([r, p]) => `${r}|${p}`).filter((k) => stand.e27.katalog.includes(k.split("|")[1])));
  const zj = new Set(diff.zurueck), fj = new Set(diff.faellt);
  return {
    codeNichtJournal: [...[...zc].filter((k) => !zj.has(k)).map((k) => "zurück " + k), ...[...fc].filter((k) => !fj.has(k)).map((k) => "weg " + k)],
    journalNichtCode: [...[...zj].filter((k) => !zc.has(k)).map((k) => "zurück " + k), ...[...fj].filter((k) => !fc.has(k)).map((k) => "weg " + k)],
  };
}

// ---------------------------------------------------------------------------
// Schreiben : eine Transaktion, Prüfsumme, Sicherung, Stand herstellen.
// ---------------------------------------------------------------------------
const lit = (s) => "'" + String(s).replace(/'/g, "''") + "'";
export function sqlHerstellen({ zielRp, zielPsr, hashRpVorher, hashPsrVorher, sicherungId, grund, stichtag }) {
  const werte = zielRp.map((r) => `(${lit(r.rolle)}, ${lit(r.permission)})`).join(",\n  ");
  const pwerte = zielPsr.map((r) => `(${lit(r.rolle)}, ${lit(r.spalte)}, ${r.darf_schreiben ? "true" : "false"})`).join(",\n  ");
  return `begin;
do $rz$ begin
  if (${SQL_HASH_RP}) <> ${lit(hashRpVorher)} or (${SQL_HASH_PSR}) <> ${lit(hashPsrVorher)} then
    raise exception 'rechte-zurueck: Zugangs-Tabellen seit der Vorschau geändert — nichts geschrieben' using errcode = '40001';
  end if;
end $rz$;
insert into public.sicherungen (id, art, welt, quelle, grund, wer, schluessel, source_key, inhalt)
select ${lit(sicherungId)}::uuid, 'vor_wiederherstellung', 'zugaenge', ${lit(QUELLE)}, ${lit(grund)},
       'scripts/rechte/zurueck-auf-27-10.mjs',
       (select count(*) from public.role_permissions)::int + (select count(*) from public.plan_spalten_rechte)::int,
       ${lit(QUELLE + "|" + sicherungId)},
       jsonb_build_object('zweck', 'zugaenge', 'stichtag', ${lit(stichtag)},
         'role_permissions', (select coalesce(jsonb_agg(jsonb_build_object('rolle', rolle::text, 'permission', permission)
                               order by rolle::text, permission), '[]'::jsonb) from public.role_permissions),
         'plan_spalten_rechte', (select coalesce(jsonb_agg(jsonb_build_object('rolle', rolle::text, 'spalte', spalte, 'darf_schreiben', darf_schreiben)
                               order by rolle::text, spalte), '[]'::jsonb) from public.plan_spalten_rechte));
create temp table _rz_rp (rolle text not null, permission text not null) on commit drop;
${zielRp.length ? `insert into _rz_rp (rolle, permission) values\n  ${werte};` : ""}
create temp table _rz_psr (rolle text not null, spalte text not null, darf_schreiben boolean not null) on commit drop;
${zielPsr.length ? `insert into _rz_psr (rolle, spalte, darf_schreiben) values\n  ${pwerte};` : ""}
-- zweimal : Auslöser (Menü weg → gekoppeltes Recht weg ; neues Recht → Administrator) dürfen nachziehen, der Ziel-Stand gewinnt
delete from public.role_permissions rp where not exists (select 1 from _rz_rp z where z.rolle = rp.rolle::text and z.permission = rp.permission);
insert into public.role_permissions (rolle, permission) select rolle::public.rolle, permission from _rz_rp on conflict do nothing;
delete from public.role_permissions rp where not exists (select 1 from _rz_rp z where z.rolle = rp.rolle::text and z.permission = rp.permission);
insert into public.role_permissions (rolle, permission) select rolle::public.rolle, permission from _rz_rp on conflict do nothing;
delete from public.plan_spalten_rechte p where not exists (select 1 from _rz_psr z where z.rolle = p.rolle::text and z.spalte = p.spalte);
insert into public.plan_spalten_rechte (rolle, spalte, darf_schreiben) select rolle::public.rolle, spalte, darf_schreiben from _rz_psr
  on conflict (rolle, spalte) do update set darf_schreiben = excluded.darf_schreiben
  where public.plan_spalten_rechte.darf_schreiben is distinct from excluded.darf_schreiben;
do $rz$ begin
  if exists (select rolle::text, permission from public.role_permissions except select rolle, permission from _rz_rp)
     or exists (select rolle, permission from _rz_rp except select rolle::text, permission from public.role_permissions)
     or exists (select rolle::text, spalte, darf_schreiben from public.plan_spalten_rechte except select * from _rz_psr)
     or exists (select * from _rz_psr except select rolle::text, spalte, darf_schreiben from public.plan_spalten_rechte) then
    raise exception 'rechte-zurueck: Ziel-Stand nicht erreicht — zurückgerollt' using errcode = 'P0001';
  end if;
end $rz$;
commit;`;
}
export const sqlSicherungLesen = (id) => {
  if (!/^[0-9a-f-]{36}$/i.test(id)) throw new Error("Sicherungs-ID ungültig : " + id);
  return `select inhalt from public.sicherungen where id = '${id}'::uuid and quelle = '${QUELLE}'`;
};

// ---------------------------------------------------------------------------
// Ablauf (Executor-unabhängig : PGlite in der Bank, Management-API beim Deploy).
// db = { lesen(sql) → rows, schreiben(sql) }
// ---------------------------------------------------------------------------
export async function lauf(db, { modus = "vorschau", stichtag = STICHTAG, quelle = "journal", sicherungId = null, gross = false, stand = standLaden(), log = console.log } = {}) {
  const istRp = await db.lesen(SQL_IST_RP), istPsr = await db.lesen(SQL_IST_PSR);
  let roh, neu = [];
  if (modus === "rollback") {
    const z = await db.lesen(sqlSicherungLesen(sicherungId));
    if (!z.length) throw Object.assign(new Error("Sicherung nicht gefunden (oder nicht von diesem Skript) : " + sicherungId), { exit: 1 });
    const inhalt = typeof z[0].inhalt === "string" ? JSON.parse(z[0].inhalt) : z[0].inhalt;
    roh = { rp: inhalt.role_permissions, psr: inhalt.plan_spalten_rechte, ereignisse: 0, schirm: 0 };
  } else {
    roh = quelle === "code" ? ausCodeDelta(istRp, istPsr, stand) : rueckwaerts(istRp, istPsr, await db.lesen(sqlJournal(stichtag)));
    const m = zielMitNeuen(istRp, roh.rp, stand);
    roh.rp = m.ziel; neu = m.neu;
  }
  const diff = unterschied(istRp, roh.rp, istPsr, roh.psr, neu);
  const probe = modus === "rollback" ? null : gegenprobe(diff, stand);
  const bericht = { modus, stichtag, quelle, heute: { rp: istRp.length, psr: istPsr.length }, ziel: { rp: roh.rp.length, psr: roh.psr.length },
    journal: { ereignisse: roh.ereignisse, ueberSchirm: roh.schirm }, diff, probe, sicherungId: null, geschrieben: false };
  berichtDrucken(bericht, log);
  if (modus === "vorschau") return bericht;
  if (!diff.anzahl) { log("Nichts zu tun — der Stand ist schon erreicht. Nichts geschrieben."); return bericht; }
  if (diff.anzahl > GROSS && !gross) throw Object.assign(new Error(`${diff.anzahl} Änderungen > ${GROSS} : nur mit --gross (Inhaber hat die Vorschau gesehen)`), { exit: 2 });
  const id = crypto.randomUUID();
  await db.schreiben(sqlHerstellen({ zielRp: roh.rp, zielPsr: roh.psr, hashRpVorher: hashRp(istRp), hashPsrVorher: hashPsr(istPsr), sicherungId: id, stichtag,
    grund: modus === "rollback" ? `vor Rollback auf Sicherung ${sicherungId}` : `Zugänge vor Rückstellung auf ${stichtag} (Inhaber #43 6522744937)` }));
  bericht.sicherungId = id; bericht.geschrieben = true;
  log(`GESCHRIEBEN. Sicherung des Stands davor : ${id}  (Rollback : --rollback ${id})`);
  return bericht;
}

export function berichtDrucken(b, log = console.log) {
  log(`== ${b.modus.toUpperCase()} · Stichtag ${b.stichtag} · Quelle ${b.modus === "rollback" ? "Sicherung" : b.quelle}`);
  log(`role_permissions heute ${b.heute.rp} → Ziel ${b.ziel.rp} · plan_spalten_rechte ${b.heute.psr} → ${b.ziel.psr} · Journal ${b.journal.ereignisse} Ereignisse (davon ${b.journal.ueberSchirm} über den Schirm)`);
  for (const [rolle, v] of Object.entries(b.diff.je).sort()) {
    if (!v.zurueck.length && !v.faellt.length && !v.neu.length) continue;
    log(`\n-- ${rolle}${DROLE[rolle] ? " (" + DROLE[rolle] + ")" : ""} : kommt zurück ${v.zurueck.length} · fällt weg ${v.faellt.length} · neu, nicht 27.10. (bleibt) ${v.neu.length}`);
    for (const [was, liste] of [["kommt zurück", v.zurueck], ["fällt weg", v.faellt], ["neu, nicht 27.10.", v.neu]]) {
      const g = {};
      for (const p of liste) (g[art(p)] ||= []).push(p);
      for (const [a, ps] of Object.entries(g)) log(`   ${was} · ${a} : ${sortiert(ps).join(", ")}`);
    }
  }
  if (b.diff.psr.length) log(`\n-- plan_spalten_rechte : ${b.diff.psr.map((x) => `${x.k} ${x.heute}→${x.ziel}`).join(" · ")}`);
  if (b.probe) {
    log(`\nGegenprobe Code-Delta (Migrationen ${ZIEL_COMMIT}..${HEUTE_COMMIT}) : im Code, nicht im Journal ${b.probe.codeNichtJournal.length} · im Journal, nicht im Code ${b.probe.journalNichtCode.length}`);
    for (const x of b.probe.codeNichtJournal.slice(0, 40)) log("   Code≠Journal " + x);
    for (const x of b.probe.journalNichtCode.slice(0, 80)) log("   Journal≠Code " + x);
  }
  log(`\nSumme : ${b.diff.zurueck.length} zurück, ${b.diff.faellt.length} weg, ${b.diff.psr.length} Plan-Spalten.`);
}

// ---------------------------------------------------------------------------
// --stand-erzeugen : beide Stände in PGlite aus git (nur lokal, nichts im Netz).
// Seed früh (nach der Tabelle, wie in Prod im Juli), dann die Migrationen in der
// Reihenfolge von scripts/lib/migrations-bootstrap.mjs.
// ---------------------------------------------------------------------------
export async function pgliteBauen(migrationsDir, seedPfad, { nur = null, nachher = null } = {}) {
  const { PGlite } = await import("@electric-sql/pglite");
  const { pgcrypto } = await import("@electric-sql/pglite/contrib/pgcrypto");
  const { SUPABASE_DEKOR, SUPABASE_STANDARDRECHTE, migrationsReihenfolge, ohneSupabaseExtension } = await import("../lib/migrations-bootstrap.mjs");
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(SUPABASE_DEKOR);
  await db.exec(SUPABASE_STANDARDRECHTE);
  const seed = fs.readFileSync(seedPfad, "utf8");
  let seedDrin = false;
  const alle = await migrationsReihenfolge(migrationsDir);
  const spielen = async (f) => {
    try { await db.exec(ohneSupabaseExtension(fs.readFileSync(path.join(migrationsDir, f), "utf8"))); }
    catch (e) { throw new Error(`${f} : ${String(e.message || e).split("\n")[0]}`, { cause: e }); }
    if (!seedDrin) {
      try { await db.exec("begin;\n" + seed + "\ncommit;"); seedDrin = true; } catch { await db.exec("rollback").catch(() => {}); }
    }
  };
  for (const f of alle.filter((x) => !nur || nur.includes(x))) await spielen(f);
  if (nachher) { await nachher(db); for (const f of alle.filter((x) => nur && !nur.includes(x))) await spielen(f); }
  return db;
}

async function standErzeugen() {
  const { execFileSync } = await import("node:child_process");
  const os = await import("node:os");
  const raus = {};
  for (const [name, commit] of [["e27", ZIEL_COMMIT], ["heute", HEUTE_COMMIT]]) {
    const dir = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), "rz-"));
    execFileSync("sh", ["-c", `git archive ${commit} supabase/migrations supabase/seed.sql | tar -x -C ${dir}`]);
    const db = await pgliteBauen(path.join(dir, "supabase/migrations"), path.join(dir, "supabase/seed.sql"));
    raus[name] = {
      commit, migrationen: fs.readdirSync(path.join(dir, "supabase/migrations")).filter((f) => f.endsWith(".sql")).sort(),
      rp: (await db.query(SQL_IST_RP)).rows.map((r) => [r.rolle, r.permission]),
      katalog: (await db.query("select recht from public.rechte_katalog order by recht")).rows.map((r) => r.recht),
    };
    await db.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
  const k = (a) => new Set(a.map(([r, p]) => `${r}|${p}`));
  const E = k(raus.e27.rp), H = k(raus.heute.rp);
  const paar = (s) => [...s].sort().map((x) => x.split("|"));
  const { rechteKatalog } = await import(pathToFileURL(path.join(HIER, "../../src/lib/rechteKatalog.js")).href);
  const client = rechteKatalog().map((e) => e.recht);
  const stand = {
    _zweck: "Code-Delta der Zugänge (role_permissions) zwischen dem 27.10. Ende des Tages und r363, aus den Migrationen in PGlite. Erzeugt mit --stand-erzeugen ; Gegenprobe und Katalog des 27.10. für scripts/rechte/zurueck-auf-27-10.mjs.",
    stichtag: STICHTAG, e27: { commit: ZIEL_COMMIT, rp: raus.e27.rp.length, katalog: raus.e27.katalog, migrationen: raus.e27.migrationen },
    heute: { commit: HEUTE_COMMIT, rp: raus.heute.rp.length, katalog_neu: raus.heute.katalog.filter((r) => !raus.e27.katalog.includes(r)),
      katalog_weg: raus.e27.katalog.filter((r) => !raus.heute.katalog.includes(r)) },
    client: { katalog: client.length, nicht_im_katalog_27_10: client.filter((r) => !raus.e27.katalog.includes(r)) },
    delta: { zurueck: paar([...E].filter((x) => !H.has(x))), faellt: paar([...H].filter((x) => !E.has(x))) },
  };
  fs.writeFileSync(STAND_DATEI, JSON.stringify(stand, null, 1) + "\n");
  console.log(`geschrieben : ${path.relative(process.cwd(), STAND_DATEI)} · 27.10. rp ${stand.e27.rp} · heute rp ${stand.heute.rp} · zurück ${stand.delta.zurueck.length} · weg ${stand.delta.faellt.length}`);
}

// ---------------------------------------------------------------------------
// Verbindung beim Deploy : Supabase Management-API (wie scripts/k4/duplikat-suche.mjs).
// ---------------------------------------------------------------------------
export function apiDb(ref, token) {
  const q = async (query) => {
    const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
      method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ query }),
    });
    const t = await r.text();
    if (!r.ok) throw Object.assign(new Error(`HTTP ${r.status} : ${t.slice(0, 400)}`), { exit: /40001/.test(t) ? 2 : 1 });
    return t ? JSON.parse(t) : [];
  };
  return { lesen: q, schreiben: q };
}

async function main(argv) {
  const a = (n) => argv.includes(n);
  const w = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : null; };
  if (a("--stand-erzeugen")) return standErzeugen();
  const ref = w("--ref") || process.env.SUPABASE_PROJECT_REF, token = process.env.SUPABASE_ACCESS_TOKEN;
  if (!ref || !token) { console.error("SUPABASE_ACCESS_TOKEN und --ref <ref> nötig (nur beim Deploy)."); process.exitCode = 1; return; }
  const modus = a("--rollback") ? "rollback" : a("--ja") ? "ja" : "vorschau";
  const b = await lauf(apiDb(ref, token), { modus, sicherungId: w("--rollback"), stichtag: w("--stichtag") || STICHTAG,
    quelle: w("--quelle") || "journal", gross: a("--gross"), log: a("--json") ? () => {} : console.log });
  if (a("--json")) console.log(JSON.stringify(b, null, 1));
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main(process.argv.slice(2)).catch((e) => { console.error("FEHLER : " + e.message); process.exitCode = e.exit || 1; });
}
