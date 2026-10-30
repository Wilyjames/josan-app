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
//   rechte_katalog.standard — NUR die Spalte, NUR fuhrpark/notation/verwaltung.daten_lesen
//                        (K1 #43 6524187269 Punkt 2 ; Ziel STANDARD_27_10, kein Journal)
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
//   Gegenprobe : das Code-Delta aus den Migrationen (CODE_DELTA unten,
//   PGlite 0440fc7d9 gegen ad11ace5f). Nicht leer : Abbruch (Exit 2), es sei denn,
//   die Abweichung kommt nachweislich vom Schirm (event_log.akteur gesetzt).
// RECHTE, DIE ES AM STICHTAG NICHT GAB (keine Zeile im zurückgespielten Stand) : bleiben wie
//   heute und werden als « neu, nicht 27.10. » gezeigt (z. B. sonder.antrag_tausch,
//   sonder.papierkorb_lesen, schreiben.dossier, schreiben.stammdaten_import,
//   lohn.zuschlaege_bearbeiten). Sie zu leeren hieße, neue Wachen für alle zu
//   schließen ; das entscheidet der Inhaber getrennt (Doku, Abschnitt Wachen).
//
// Aufruf (Verbindung NUR beim Deploy ; im Repo keine Secrets) :
//   SUPABASE_ACCESS_TOKEN=… node scripts/rechte/zurueck-auf-27-10.mjs --ref <ref> [--vorschau]
//   SUPABASE_ACCESS_TOKEN=… node scripts/rechte/zurueck-auf-27-10.mjs --ref <ref> --ja --pruefsumme <aus der Vorschau> [--gross]
//   SUPABASE_ACCESS_TOKEN=… node scripts/rechte/zurueck-auf-27-10.mjs --ref <ref> --rollback <sicherungs-id> --pruefsumme <x>
//     (die Prüfsumme druckt die Vorschau ; ohne passende Prüfsumme : Exit 2)
//   Optionen : --stichtag 2026-10-27T23:00:00Z (Standard = 28.10. 00:00 Berlin)
//              --json (Vorschau maschinenlesbar)
//   node scripts/rechte/zurueck-auf-27-10.mjs --delta-erzeugen   → PGlite aus git : CODE_DELTA/STANDARD_27_10 (stdout) + Bank-Fixture (Migrationsliste)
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
export const STICHTAG = "2026-10-27T23:00:00Z";       // 28.10.2026 00:00 Europe/Berlin (MEZ)
export const ZIEL_COMMIT = "0440fc7d9";               // letzter Mainline-Commit vor 28.10. 00:00 MEZ
export const HEUTE_COMMIT = "ad11ace5f";              // r363 Prod
export const QUELLE = "rechte-zurueck-27-10";
export const GROSS = 150;
// K1 (#43 6524187269, Punkt 2) : der Katalog-STANDARD dieser drei Rechte wurde
// mit dem Rückschnitt (20261029180500) gesetzt ; zurück auf den 27.10., sonst
// gilt der gekürzte Standard weiter. Nur die Spalte `standard`, nur diese Zeilen.
export const STANDARD_RECHTE = ["fuhrpark.daten_lesen", "notation.daten_lesen", "verwaltung.daten_lesen"];                              // mehr Zeilen als das : nur mit --gross

export const DROLE = { administrator: "master", geschaeftsfuehrung: "chefin", materialwirtschaft: "material",
  ln_manager: "lnb", qualitaetsmanagement: "qm" };
export const art = (p) => p.startsWith("ansicht.") ? "Menü/Modul" : p.startsWith("sonder.") ? "Sonderrecht"
  : (p.startsWith("schreiben.") || /\.(write|bearbeiten|setzen|pflegen)$|_bearbeiten$|_pflegen$/.test(p)) ? "Schreiben" : "Lesen/sonstige";

const rpKey = (r) => `${r.rolle}|${r.permission}`;
const psrKey = (r) => `${r.rolle}|${r.spalte}`;
const sortiert = (a) => [...a].sort();

// Code-Delta der Migrationen 0440fc7d9 → ad11ace5f (PGlite, Seed früh ; erzeugt mit
// --delta-erzeugen). NUR Gegenprobe und Katalog-Standard — nie die Quelle des Ziels.
export const CODE_DELTA = Object.freeze({
  zurueck: ["einsatzplaner|fuhrpark.daten_lesen","einsatzplaner|notation.daten_lesen","einsatzplaner|verwaltung.daten_lesen","fahrgemeinschaft|notation.daten_lesen","fahrgemeinschaft|verwaltung.daten_lesen","fuhrpark|notation.daten_lesen","fuhrpark|verwaltung.daten_lesen","kraftstoff|notation.daten_lesen","kraftstoff|verwaltung.daten_lesen","ln_manager|fuhrpark.daten_lesen","ln_manager|notation.daten_lesen","ln_manager|verwaltung.daten_lesen","lohn|fuhrpark.daten_lesen","lohn|notation.daten_lesen","lohn|verwaltung.daten_lesen","materialwirtschaft|fuhrpark.daten_lesen","materialwirtschaft|notation.daten_lesen","materialwirtschaft|verwaltung.daten_lesen","projektmanager|fuhrpark.daten_lesen","projektmanager|notation.daten_lesen","projektmanager|verwaltung.daten_lesen","statistiker|fuhrpark.daten_lesen","statistiker|notation.daten_lesen","statistiker|verwaltung.daten_lesen","teamleiter|fuhrpark.daten_lesen","unterkunft|fuhrpark.daten_lesen","unterkunft|notation.daten_lesen","unterkunft|verwaltung.daten_lesen","verwaltung|notation.daten_lesen"],
  faellt: ["administrator|schreiben.dossier","administrator|schreiben.stammdaten_import","administrator|sonder.antrag_tausch","administrator|sonder.papierkorb_lesen","einsatzleiter|schreiben.dossier","einsatzleiter|sonder.antrag_tausch","fahrgemeinschaft|schreiben.dossier","fuhrpark|schreiben.dossier","geschaeftsfuehrung|schreiben.dossier","geschaeftsfuehrung|schreiben.stammdaten_import","geschaeftsfuehrung|sonder.antrag_tausch","kraftstoff|schreiben.dossier","ln_manager|schreiben.dossier","lohn|schreiben.dossier","materialwirtschaft|schreiben.dossier","projektmanager|schreiben.dossier","statistiker|schreiben.dossier","teamleiter|schreiben.dossier","teamleiter|schreiben.stammdaten_import","teamleiter|sonder.antrag_tausch","unterkunft|schreiben.dossier","verwaltung|schreiben.dossier","verwaltung|sonder.papierkorb_lesen"],
});
export const STANDARD_27_10 = Object.freeze({"notation.daten_lesen":[],"fuhrpark.daten_lesen":[],"verwaltung.daten_lesen":[]});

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
export const SQL_IST_STD = `select recht, standard from public.rechte_katalog where recht in (${STANDARD_RECHTE.map((r) => `'${r}'`).join(", ")})`;
export const SQL_HASH_STD = `select md5(coalesce(string_agg(recht || '=' || coalesce(array_to_string(standard, ','), '-'), ';' order by recht collate "C"), '')) as h from public.rechte_katalog where recht in (${STANDARD_RECHTE.map((r) => `'${r}'`).join(", ")})`;
export const hashStd = (rows) => md5([...rows].sort((a, b) => cSort(a.recht, b.recht)).map((r) => `${r.recht}=${r.standard == null ? "-" : r.standard.join(",")}`).join(";"));
export const SQL_IST_PSR = "select rolle::text as rolle, spalte, darf_schreiben from public.plan_spalten_rechte";
export const sqlJournal = (stichtag) => {
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d)?(\.\d+)?(Z|[+-]\d\d:\d\d)$/.test(stichtag)) throw new Error("Stichtag ungültig : " + stichtag);
  return `select id::text as id, am, typ, payload, (akteur is not null) as ueber_schirm from public.event_log
 where am >= '${stichtag}'::timestamptz and tabelle in ('role_permissions', 'plan_spalten_rechte')
   and typ in ('role_permissions.insert', 'role_permissions.delete', 'role_permissions.update',
               'plan_spalten_rechte.insert', 'plan_spalten_rechte.delete', 'plan_spalten_rechte.update')
 order by am desc, id desc`;
};

/** Spielt das Journal rückwärts ab : vom heutigen Stand zum Stand am Stichtag.
 *  STRENG (Prüfer-RZ) : ein insert, dessen Zeile heute fehlt, ein delete, dessen
 *  Zeile heute da ist, ein leeres Journal — Exit 2, nichts geschrieben. */
export function rueckwaerts(istRp, istPsr, journal) {
  const fehl = (m) => { throw Object.assign(new Error("Journal nicht schlüssig : " + m), { exit: 2 }); };
  if (!journal.length) fehl("kein Ereignis seit dem Stichtag");
  const rp = new Map(istRp.map((r) => [rpKey(r), { rolle: r.rolle, permission: r.permission }]));
  const psr = new Map(istPsr.map((r) => [psrKey(r), { rolle: r.rolle, spalte: r.spalte, darf_schreiben: r.darf_schreiben }]));
  let schirm = 0;
  const herkunft = new Map();   // Schlüssel → ueber_schirm des ältesten Ereignisses
  for (const e of journal) {            // neueste zuerst
    const p = typeof e.payload === "string" ? JSON.parse(e.payload) : e.payload;
    const [tab, op] = e.typ.split(".");
    if (e.ueber_schirm) schirm++;
    const m = tab === "role_permissions" ? rp : psr;
    const key = tab === "role_permissions" ? rpKey : psrKey;
    const zeile = (z) => tab === "role_permissions" ? { rolle: z.rolle, permission: z.permission }
      : { rolle: z.rolle, spalte: z.spalte, darf_schreiben: z.darf_schreiben };
    if (op === "insert") { if (!m.has(key(p))) fehl(`insert ${e.id} ${key(p)} fehlt heute`); m.delete(key(p)); }
    else if (op === "delete") { if (m.has(key(p))) fehl(`delete ${e.id} ${key(p)} ist heute da`); m.set(key(p), zeile(p)); }
    else if (op === "update") { if (!m.has(key(p.neu))) fehl(`update ${e.id} ${key(p.neu)} fehlt heute`); m.delete(key(p.neu)); m.set(key(p.alt), zeile(p.alt)); }
    if (tab === "role_permissions") herkunft.set(key(op === "update" ? p.alt : p), !!e.ueber_schirm);
  }
  return { rp: [...rp.values()], psr: [...psr.values()], ereignisse: journal.length, schirm, herkunft };
}

/** Prüfer-RZ : ein Recht « gab es » am Stichtag, wenn es im zurückgespielten
 *  Stand mindestens eine Zeile hat (der Administrator hat jedes). Rechte ohne
 *  Zeile am Stichtag werden NIE angefasst : sie bleiben wie heute. */
export function zielMitNeuen(istRp, zielRp) {
  const alt = new Set(zielRp.map((r) => r.permission));
  const neu = istRp.filter((r) => !alt.has(r.permission));
  const ziel = new Map(zielRp.map((r) => [rpKey(r), r]));
  for (const r of neu) ziel.set(rpKey(r), r);
  return { ziel: [...ziel.values()], neu };
}

/** Der Unterschied je Profil. */
export function unterschied(istRp, zielRp, istPsr, zielPsr, neu = [], istStd = [], zielStd = []) {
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
  const zs = new Map(zielStd.map((r) => [r.recht, r.standard])), std = [];
  for (const r of istStd) if (zs.has(r.recht) && JSON.stringify(zs.get(r.recht)) !== JSON.stringify(r.standard)) std.push({ recht: r.recht, heute: r.standard, ziel: zs.get(r.recht) });
  return { zurueck, faellt, je, psr, std, anzahl: zurueck.length + faellt.length + psr.length + std.length };
}

/** Gegenprobe : das Code-Delta muss im Journal stehen ; was das Journal mehr
 *  zurückdreht, muss vom Schirm kommen (akteur gesetzt). Sonst Abbruch. */
export function gegenprobe(diff, roh, alt) {
  const zc = new Set(CODE_DELTA.zurueck), fc = new Set(CODE_DELTA.faellt.filter((k) => alt.has(k.split("|")[1])));
  const zj = new Set(diff.zurueck), fj = new Set(diff.faellt), ziel = new Set(roh.rp.map(rpKey));
  const ohneSchirm = (k) => !(roh.herkunft && roh.herkunft.get(k));
  return {
    // was die Migrationen seit dem Stichtag weggenommen haben, muss zurückkommen ; das « weg » des
    // Code-Deltas sind lauter Rechte ohne Zeile am Stichtag (bleiben) — es prüft sich über journalNichtCode
    codeNichtJournal: [...zc].filter((k) => alt.has(k.split("|")[1]) && !ziel.has(k)).map((k) => "zurück " + k),
    journalNichtCode: [...[...zj].filter((k) => !zc.has(k) && ohneSchirm(k)).map((k) => "zurück " + k), ...[...fj].filter((k) => !fc.has(k) && ohneSchirm(k)).map((k) => "weg " + k)],
  };
}

// ---------------------------------------------------------------------------
// Schreiben : eine Transaktion, Prüfsumme, Sicherung, Stand herstellen.
// ---------------------------------------------------------------------------
const lit = (s) => "'" + String(s).replace(/'/g, "''") + "'";
export function sqlHerstellen({ zielRp, zielPsr, zielStd = [], hashRpVorher, hashPsrVorher, hashStdVorher = null, sicherungId, grund, stichtag }) {
  const werte = zielRp.map((r) => `(${lit(r.rolle)}, ${lit(r.permission)})`).join(",\n  ");
  const pwerte = zielPsr.map((r) => `(${lit(r.rolle)}, ${lit(r.spalte)}, ${r.darf_schreiben ? "true" : "false"})`).join(",\n  ");
  return `begin;
do $rz$ begin
  if (${SQL_HASH_RP}) <> ${lit(hashRpVorher)} or (${SQL_HASH_PSR}) <> ${lit(hashPsrVorher)}${hashStdVorher ? ` or (${SQL_HASH_STD}) <> ${lit(hashStdVorher)}` : ""} then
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
                               order by rolle::text, spalte), '[]'::jsonb) from public.plan_spalten_rechte),
         'rechte_katalog_standard', (select coalesce(jsonb_agg(jsonb_build_object('recht', recht, 'standard', standard) order by recht), '[]'::jsonb)
                               from public.rechte_katalog where recht in (${STANDARD_RECHTE.map(lit).join(", ")})));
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
${zielStd.map((r) => `update public.rechte_katalog set standard = ${r.standard == null ? "null" : `array[${r.standard.map(lit).join(", ")}]::text[]`} where recht = ${lit(r.recht)} and standard is distinct from ${r.standard == null ? "null" : `array[${r.standard.map(lit).join(", ")}]::text[]`};`).join("\n")}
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
export const SQL_JOURNAL_MAX = "select coalesce(max(id), 0)::text as m, min(am) as beginn from public.event_log";
export const SQL_PARTITIONEN = `select pg_get_expr(c.relpartbound, c.oid) as grenze from pg_partition_tree('public.event_log'::regclass) t
  join pg_class c on c.oid = t.relid where t.isleaf`;
/** Deckt das Journal den Stichtag ab ? Beginn vor dem Stichtag und eine Partition, die ihn enthält. */
export function journalDeckt(beginn, grenzen, stichtag) {
  const t = Date.parse(stichtag);
  if (!beginn || Date.parse(beginn) > t) return `Journal beginnt erst ${beginn ? new Date(beginn).toISOString() : "nie"}`;
  const ok = grenzen.some((g) => {
    if (/DEFAULT/i.test(g)) return true;
    const m = /FROM \('([^']+)'\) TO \('([^']+)'\)/i.exec(g || "");
    return m && Date.parse(m[1]) <= t && t < Date.parse(m[2]);
  });
  return ok ? null : "keine Partition von event_log enthält den Stichtag";
}
export const pruefsummeVon = (teile) => crypto.createHash("sha256").update(JSON.stringify(teile)).digest("hex").slice(0, 16);

export async function lauf(db, { modus = "vorschau", stichtag = STICHTAG, sicherungId = null, gross = false, pruefsumme = null, log = console.log } = {}) {
  const istRp = await db.lesen(SQL_IST_RP), istPsr = await db.lesen(SQL_IST_PSR), istStd = await db.lesen(SQL_IST_STD);
  const [{ m: maxId, beginn }] = await db.lesen(SQL_JOURNAL_MAX);
  let roh, neu = [], probe = null;
  if (modus === "rollback") {
    const z = await db.lesen(sqlSicherungLesen(sicherungId));
    if (!z.length) throw Object.assign(new Error("Sicherung nicht gefunden (oder nicht von diesem Skript) : " + sicherungId), { exit: 1 });
    const inhalt = typeof z[0].inhalt === "string" ? JSON.parse(z[0].inhalt) : z[0].inhalt;
    roh = { rp: inhalt.role_permissions, psr: inhalt.plan_spalten_rechte, std: inhalt.rechte_katalog_standard || [], ereignisse: 0, schirm: 0 };
  } else {
    const luecke = journalDeckt(beginn, (await db.lesen(SQL_PARTITIONEN)).map((r) => r.grenze), stichtag);
    if (luecke) throw Object.assign(new Error(luecke), { exit: 2 });
    roh = rueckwaerts(istRp, istPsr, await db.lesen(sqlJournal(stichtag)));
    const alt = new Set(roh.rp.map((r) => r.permission));
    const m = zielMitNeuen(istRp, roh.rp);
    roh.rp = m.ziel; neu = m.neu;
    roh.std = Object.entries(STANDARD_27_10).map(([recht, standard]) => ({ recht, standard }));
    roh.alt = alt;
  }
  const diff = unterschied(istRp, roh.rp, istPsr, roh.psr, neu, istStd, roh.std);
  if (roh.alt) probe = gegenprobe(diff, roh, roh.alt);
  const summe = pruefsummeVon([stichtag, sicherungId, hashRp(istRp), hashPsr(istPsr), hashStd(istStd), maxId, diff.zurueck, diff.faellt, diff.psr, diff.std]);
  const bericht = { modus, stichtag, heute: { rp: istRp.length, psr: istPsr.length }, ziel: { rp: roh.rp.length, psr: roh.psr.length },
    journal: { ereignisse: roh.ereignisse, ueberSchirm: roh.schirm, maxId }, diff, probe, pruefsumme: summe, sicherungId: null, geschrieben: false };
  berichtDrucken(bericht, log);
  // Leitstand K4 (#36 6524662287) : app_state_ma_sitzung() erkennt ein MA-Konto daran, dass
  // `mitarbeiter` KEINE Zeile in role_permissions hat ; eine Zeile schaltet trg_15 für alle MA ab.
  const maZeilen = roh.rp.filter((r) => r.rolle === "mitarbeiter" && !istRp.some((i) => i.rolle === "mitarbeiter" && i.permission === r.permission));
  if (maZeilen.length) throw Object.assign(new Error(`Plan enthält ${maZeilen.length} Zeile(n) für rolle = 'mitarbeiter' (${maZeilen.map((r) => r.permission).join(", ")}) : `
    + "eine solche Zeile schaltet die MA-Wache (trg_15, app_state_ma_sitzung) für alle Mitarbeiter ab — nie zurückspielen ; nichts geschrieben"), { exit: 2, bericht });
  if (probe && (probe.codeNichtJournal.length || probe.journalNichtCode.length))
    throw Object.assign(new Error("Gegenprobe nicht leer — Journal und Migrationen passen nicht zusammen ; nichts geschrieben"), { exit: 2, bericht });
  if (modus === "vorschau") return bericht;
  if (modus === "rollback" && !pruefsumme) { log("Vorschau des Rollbacks — nichts geschrieben. Schreiben mit --pruefsumme " + summe); return bericht; }
  if (pruefsumme !== summe) throw Object.assign(new Error(`Prüfsumme ${pruefsumme || "(fehlt)"} ≠ ${summe} : erst die Vorschau zeigen, dann mit deren --pruefsumme schreiben`), { exit: 2, bericht });
  if (!diff.anzahl) { log("Nichts zu tun — der Stand ist schon erreicht. Nichts geschrieben."); return bericht; }
  if (diff.anzahl > GROSS && !gross) throw Object.assign(new Error(`${diff.anzahl} Änderungen > ${GROSS} : nur mit --gross (Inhaber hat die Vorschau gesehen)`), { exit: 2 });
  const id = crypto.randomUUID();
  await db.schreiben(sqlHerstellen({ zielRp: roh.rp, zielPsr: roh.psr, zielStd: diff.std.map((x) => ({ recht: x.recht, standard: x.ziel })), hashRpVorher: hashRp(istRp), hashPsrVorher: hashPsr(istPsr), hashStdVorher: hashStd(istStd), sicherungId: id, stichtag,
    grund: modus === "rollback" ? `vor Rollback auf Sicherung ${sicherungId}` : `Zugänge vor Rückstellung auf ${stichtag} (Inhaber #43 6522744937)` }));
  bericht.sicherungId = id; bericht.geschrieben = true;
  log(`GESCHRIEBEN. Sicherung des Stands davor : ${id}  (Rollback : Vorschau mit --rollback ${id}, dann mit deren --pruefsumme)`);
  return bericht;
}

export function berichtDrucken(b, log = console.log) {
  log(`== ${b.modus.toUpperCase()} · Stichtag ${b.stichtag} · Quelle ${b.modus === "rollback" ? "Sicherung" : "Journal"} · event_log max(id) ${b.journal.maxId}`);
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
  if (b.diff.std.length) log(`\n-- Katalog-Standard : ${b.diff.std.map((x) => `${x.recht} [${(x.heute || []).join(",")}] → [${(x.ziel || []).join(",")}]`).join(" · ")}`);
  if (b.diff.psr.length) log(`\n-- plan_spalten_rechte : ${b.diff.psr.map((x) => `${x.k} ${x.heute}→${x.ziel}`).join(" · ")}`);
  if (b.probe) {
    log(`\nGegenprobe Code-Delta (Migrationen ${ZIEL_COMMIT}..${HEUTE_COMMIT}) : im Code, nicht im Journal ${b.probe.codeNichtJournal.length} · im Journal, nicht im Code ${b.probe.journalNichtCode.length}`);
    for (const x of b.probe.codeNichtJournal.slice(0, 40)) log("   Code≠Journal " + x);
    for (const x of b.probe.journalNichtCode.slice(0, 80)) log("   Journal≠Code " + x);
  }
  log(`\nSumme : ${b.diff.zurueck.length} zurück, ${b.diff.faellt.length} weg, ${b.diff.psr.length} Plan-Spalten, ${b.diff.std.length} Katalog-Standard.`);
  log(`PRÜFSUMME ${b.pruefsumme}   (für --ja bzw. --rollback : --pruefsumme ${b.pruefsumme})`);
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

async function deltaErzeugen() {
  const { execFileSync } = await import("node:child_process");
  const os = await import("node:os");
  const raus = {};
  for (const [name, commit] of [["e27", ZIEL_COMMIT], ["heute", HEUTE_COMMIT]]) {
    const dir = fs.mkdtempSync(path.join(process.env.TMPDIR || os.tmpdir(), "rz-"));
    execFileSync("sh", ["-c", `git archive ${commit} supabase/migrations supabase/seed.sql | tar -x -C ${dir}`]);
    const db = await pgliteBauen(path.join(dir, "supabase/migrations"), path.join(dir, "supabase/seed.sql"));
    raus[name] = {
      migrationen: fs.readdirSync(path.join(dir, "supabase/migrations")).filter((f) => f.endsWith(".sql")).sort(),
      rp: new Set((await db.query(SQL_IST_RP)).rows.map(rpKey)),
      standard: Object.fromEntries((await db.query(SQL_IST_STD)).rows.map((r) => [r.recht, r.standard])),
    };
    await db.close();
    fs.rmSync(dir, { recursive: true, force: true });
  }
  const { e27: E, heute: H } = raus;
  // Bank-Fixture : NUR die Migrationsliste des Stichtags
  fs.writeFileSync(path.join(HIER, "../../src/__tests__/rechte/zurueck-auf-27-10.migrationen.json"), JSON.stringify(E.migrationen).replace(/","/g, '",\n"') + "\n");
  console.log(JSON.stringify({ CODE_DELTA: { zurueck: [...E.rp].filter((x) => !H.rp.has(x)).sort(), faellt: [...H.rp].filter((x) => !E.rp.has(x)).sort() },
    STANDARD_27_10: E.standard, rp: { e27: E.rp.size, heute: H.rp.size } }, null, 1));
}

// ---------------------------------------------------------------------------
// Verbindung beim Deploy : Supabase Management-API (wie scripts/k4/duplikat-suche.mjs).
// Lesen mit read_only ; nur SELECT/WITH.
// ---------------------------------------------------------------------------
export const REF_MUSTER = /^[a-z]{20}$/;
export function apiDb(ref, token) {
  if (!REF_MUSTER.test(ref || "")) throw Object.assign(new Error("--ref ungültig (20 Kleinbuchstaben erwartet)"), { exit: 1 });
  const q = async (query, readOnly) => {
    const r = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
      method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(readOnly ? { query, read_only: true } : { query }),
    });
    const t = await r.text();
    if (!r.ok) throw Object.assign(new Error(`HTTP ${r.status} : ${t.slice(0, 400)}`), { exit: /40001/.test(t) ? 2 : 1 });
    return t ? JSON.parse(t) : [];
  };
  return {
    lesen: (sql) => { if (!/^\s*(select|with)\b/i.test(sql)) throw new Error("lesen : nur SELECT"); return q(sql, true); },
    schreiben: (sql) => q(sql, false),
  };
}

async function main(argv) {
  const a = (n) => argv.includes(n);
  const w = (n) => { const i = argv.indexOf(n); return i >= 0 ? argv[i + 1] : null; };
  if (a("--delta-erzeugen")) return deltaErzeugen();
  const modi = ["--vorschau", "--ja", "--rollback"].filter(a);
  if (modi.length > 1) { console.error("Genau EIN Modus : --vorschau, --ja oder --rollback."); process.exitCode = 1; return; }
  if (a("--quelle")) { console.error("--quelle gibt es nicht mehr : Quelle ist immer das Journal."); process.exitCode = 1; return; }
  const ref = w("--ref"), token = process.env.SUPABASE_ACCESS_TOKEN;
  if (!ref || !token) { console.error("SUPABASE_ACCESS_TOKEN und --ref <ref> nötig (nur beim Deploy)."); process.exitCode = 1; return; }
  const modus = a("--rollback") ? "rollback" : a("--ja") ? "ja" : "vorschau";
  const b = await lauf(apiDb(ref, token), { modus, sicherungId: w("--rollback"), stichtag: w("--stichtag") || STICHTAG,
    pruefsumme: w("--pruefsumme"), gross: a("--gross"), log: a("--json") ? () => {} : console.log });
  if (a("--json")) console.log(JSON.stringify(b, null, 1));
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main(process.argv.slice(2)).catch((e) => { console.error("FEHLER : " + e.message); process.exitCode = e.exit || 1; });
}
