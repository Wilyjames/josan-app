// ============================================================
//  TAGESBERICHT · PURGE Q5 — G2c, le VERLAUF des Abläufe purgés (20261125430000, réserve R1 du verdict k97p de 420000)
//  sous un vrai Postgres (PGlite).
//  Décision de la propriétaire : le Verlauf d'un Ablauf est gardé 3 ans. Les entrées du Verlauf de la App qui portent
//  sur un dossier d'Ablauf purgé (kette_*, ref = l'id du dossier) ou sur les tâches de ses étapes (aufgabe_*, ref =
//  « kette:<dossier>:folge_<n> » ; un rappel groupé dont TOUTES les tâches sont de ces dossiers) sont effacées par la
//  même purge, et elles seules. Avec elles : les rappels de ces tâches (state:aufgabenerinnerung, -zurueck). Les avis
//  (public.notifications, state:notifv2) ne sont PAS couverts par l'autorisation (décision M8) : ils restent intacts.
//  Le monde : celui de purge-ablauf-aufgaben (toutes les migrations ; la CHAÎNE RÉELLE en FIXTURES, md5 épinglés), puis
//  360000, 370000, 390000, 410000, 420000 (posées), puis la nôtre.
//  Le jour de Berlin est FIXÉ (public.tagesbericht_heute() relit `tb.heute`) : 15.03.2030 → grenze 01.01.2027.
//  Données INVENTÉES, rôles seulement.
//   (e) la garde : 430000 sans 420000 → P0001 ; la purge d'avant reste
//   ROUGE : avec 420000 seule, dossiers et tâches partent, leur Verlauf et leurs rappels restent
//   (i)   au réel : les entrées du Verlauf des dossiers échus partent (fenêtre, tranches du jour, archive ancienne,
//         tranches d'archive, copie archiv.eventlog_kv_tage d'une tranche évincée) ; celles d'un autre dossier, d'un
//         dossier non échu, un rappel groupé mêlé et toute autre activité restent, dans leur ordre ; version + 1 sur les
//         seules clés écrites
//   (ii)  à blanc : le compte juste, 0 écriture, versions inchangées
//   (iii) blobs absents, vides, illisibles ou d'une autre forme : 0 effacé, aucune erreur
//   (iv)  rien de ce qui porte sur une « abwesenheit » ou sur la paie n'est touché
//   (v)   rappels : ceux des tâches des dossiers échus partent, les autres restent ; les avis restent TOUS (table et
//         state:notifv2, version comprise) ; un id encore porté par une entrée gardée ne libère rien
//   (f) le texte : le corps de 420000 MOT POUR MOT (ordre gardé) ; LOCK = DELETE de la liste fermée (aucun DELETE de
//       plus, aucun avis lu ni écrit) ; chaque écriture d'app_state sous sa version ; droits ; jamais 40001
//   (g) aller → retour (md5 du prosrc + ACL, à l'octet) → re-aller
// ============================================================
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, code } from "../../../__tests__/team-t2k/_welt.js";
import { migrationsListe, spielen, ohneSupabaseExtension } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const ROOT = process.cwd();
const M360 = "20261125360000_tagesbericht_purge_zielgespraech.sql";
const M370 = "20261125370000_tagesbericht_purge_auftrag_empfang.sql";
const M390 = "20261125390000_tagesbericht_purge_fenster_offen.sql";
const M410 = "20261125410000_tagesbericht_purge_ablauf.sql";
const M420 = "20261125420000_tagesbericht_purge_ablauf_aufgaben.sql";
const M430 = "20261125430000_tagesbericht_purge_ablauf_verlauf.sql";
const MIG = (f) => path.join(ROOT, "supabase", "migrations", f);
const INV430 = path.join(ROOT, "supabase", "rollback", "20261125430000_tagesbericht_purge_ablauf_verlauf_inverse.sql");
const FIX = path.join(ROOT, "src", "modules", "tagesbericht", "__tests__", "fixtures");
const DAVOR = ["20261124210000_tagesbericht_basis.sql", "20261124220000_tagesbericht_import.sql",
  "20261124230000_tagesbericht_erinnerung.sql", "20261125000000_tagesbericht_thema_garde.sql",
  "20261125100000_tagesbericht_datenschutz.sql", "20261125110000_tagesbericht_aufbewahrung.sql",
  "20261125120000_tagesbericht_kein_40001.sql"];
const LERNEN = "20261125230000_tagesbericht_lernen.sql";
const G1 = "20261125260000_tagesbericht_auftrag.sql";
const G1A = "20261125340000_tagesbericht_auftrag_auskunft.sql";
const F2A = "20261125350000_tagesbericht_auskunft_vorschlag.sql";
/** La vraie chaîne, en fixtures, md5 épinglés (les mêmes que purge-ablauf et purge-ablauf-aufgaben). */
const KETTE = {
  d1: ["20261125200000_tagesbericht_vertretung.sql", "9cb200f70358"],
  b: ["20261125220000_tagesbericht_dialog.sql", "13c71ade897f"],
  e: ["20261125240000_tagesbericht_ziele.sql", "b37181f38df9"],
  e4: ["20261125300000_tagesbericht_zielgespraech.sql", "c84245982f93"],
  a3: ["20261125310000_tagesbericht_dsgvo_etapes.sql", "b9758599b121"],
  d4: ["20261125320000_tagesbericht_uebergabe.sql", "54c673115e4d"],
  f2: ["20261125280000_tagesbericht_vorschlag.sql", "9e0b099abc50"],
};
const F = "public.tagesbericht_aufbewahrung_purgen(date,boolean)";
const LOESCHEN = "tagesbericht:aufbewahrung_loeschen";
const HEUTE = "2030-03-15";   // grenze = 01.01.2027
const AB = "tagesbericht_ablauf_dossiers";
const AUF = "tagesbericht_ablauf_aufgaben";
const VL = "tagesbericht_ablauf_verlauf";
const VA = "tagesbericht_ablauf_verlauf_archiv";
const ER = "tagesbericht_ablauf_erinnerungen";
const NEU = [VL, VA, ER];

const uid = (i) => `00000000-0000-4000-8000-0000114300${String(i).padStart(2, "0")}`;
const K = Object.freeze({
  gf:   { sub: uid(1), email: "leitung-a@tbav.test", role: "disposition", drole: "chefin",     name: "Leitung A", aktiv: true },
  bea:  { sub: uid(2), email: "person-b@tbav.test",  role: "disposition", drole: "verwaltung", name: "Person B",  aktiv: true },
});

// ---- les dossiers (grenze 01.01.2027, jour de Berlin) ----
const FF = (teil) => `funktion_folge:${teil}`;
const A = {
  vorTag:   FF("monat:vor-tag"),     // fini le 20.11.2026 → effacé
  abgebr:   FF("monat:abgebrochen"), // interrompu le 01.10.2026 → effacé
  fremdAlt: FF("quartal:fremd-alt"), // ouvert par une autre personne, fini en mars 2026 → effacé
  nachTag:  FF("monat:nach-tag"),    // fini le 02.01.2027 → gardé
  zwei:     FF("monat:vor-tag-zwei"),// un AUTRE dossier dont l'id commence comme vorTag, récent → gardé
};
const WEG = [A.vorTag, A.abgebr, A.fremdAlt];
const ABW = "abwesenheit:w-2026-10_a_1_0:x";
const schritt = (nr, am) => ({ code: `folge_${nr}`, stand: "erledigt", am, rang: nr * 2,
  freigabe: { von: "Leitung A", rolle: "chefin", am, rang: nr * 2 - 1, sammel: false } });
function dossier(id, { beginn, schritte = [], abgebrochen = null, geaendert = null }) {
  return { id, kette: "funktion_folge",
    kontext: { folge: { modell: { id: id.split(":")[1], name: "Banc" }, schritte: [
      { nr: 1, funktion_id: "tank", titel: "Schritt eins", frist_werktage: 2 },
      { nr: 2, funktion_id: "kasse", titel: "Schritt zwei", frist_werktage: 2 }] } },
    basis: null, schritte: schritte.map((am, i) => schritt(i + 1, am)), abgebrochen,
    eroeffnetAm: beginn, eroeffnetVon: "Leitung A", eroeffnetRolle: "chefin", geaendertAm: geaendert };
}
const KETTEN = [
  { id: ABW, kette: "abwesenheit", kontext: { sid: "w" }, schritte: [], abgebrochen: null,
    eroeffnetAm: "2026-01-05T08:00:00.000Z", geaendertAm: "2026-01-06T08:00:00.000Z" },
  dossier(A.vorTag, { beginn: "2026-11-02T08:00:00.000Z", schritte: ["2026-11-02T08:00:00.000Z", "2026-11-20T08:00:00.000Z"], geaendert: "2026-11-20T08:00:00.000Z" }),
  dossier(A.abgebr, { beginn: "2026-09-01T08:00:00.000Z", schritte: ["2026-09-01T08:00:00.000Z"], geaendert: "2026-10-01T08:00:00.000Z",
    abgebrochen: { am: "2026-10-01T08:00:00.000Z", von: "Leitung A", rolle: "chefin", grund: "Banc" } }),
  dossier(A.fremdAlt, { beginn: "2026-02-01T08:00:00.000Z", schritte: ["2026-02-01T08:00:00.000Z", "2026-03-01T08:00:00.000Z"], geaendert: "2026-03-01T08:00:00.000Z" }),
  dossier(A.nachTag, { beginn: "2026-11-02T08:00:00.000Z", schritte: ["2026-11-02T08:00:00.000Z", "2027-01-02T10:00:00.000Z"], geaendert: "2027-01-02T10:00:00.000Z" }),
  dossier(A.zwei, { beginn: "2027-02-01T08:00:00.000Z", schritte: ["2027-02-01T08:00:00.000Z"], geaendert: "2027-02-01T08:00:00.000Z" }),
];
const TID = (d, nr) => `kette:${d}:folge_${nr}`;
const aufgabe = (d, nr, at) => ({ id: TID(d, nr), titel: `Schritt ${nr}`, besitzerId: K.bea.sub, status: "erledigt",
  quelle: "zugewiesen", refTabelle: "ketten", refId: d, erledigtAm: at, createdAt: at, updatedAt: at });
const TODOS = [
  { id: "eigene-aufgabe-1", titel: "Banc", status: "offen", updatedAt: "2026-01-01T08:00:00.000Z" },
  aufgabe(A.vorTag, 1, "2026-11-10T08:00:00.000Z"), aufgabe(A.vorTag, 2, "2026-11-20T08:00:00.000Z"),
  aufgabe(A.abgebr, 1, "2026-09-02T08:00:00.000Z"), aufgabe(A.fremdAlt, 1, "2026-02-15T08:00:00.000Z"),
  aufgabe(A.nachTag, 2, "2027-01-02T10:00:00.000Z"),
];
const KOORD = JSON.stringify({ todos: TODOS, ziele: [], berichte: [] });

// ---- le Verlauf (les entrées telles que logEreignis / eventlog_kv_eintrag les posent) ----
let nr = 0;
const ev = (aktion, ref, extra = {}) => ({ id: `ev-${++nr}`, ts: "2026-11-20T08:00:00.000Z", domaene: aktion.startsWith("kette_") ? "kette" : "koordination",
  aktion, akteur: "Leitung A", rolle: "chefin", ref, details: null, demo: false, ...extra });
const E = {
  eroeffnet:   ev("kette_eroeffnet", A.vorTag, { nachher: "funktion_folge", details: { kette: "funktion_folge", sid: null, schritte: ["folge_1", "folge_2"] } }),
  freigabeNeu: ev("kette_schritt_freigegeben", A.nachTag, { details: { kette: "funktion_folge", schritt: "folge_2" } }),
  angelegt:    ev("aufgabe_angelegt", TID(A.vorTag, 1), { details: { titel: "Schritt 1", status: "zugewiesen" } }),
  statusNeu:   ev("aufgabe_status_geaendert", TID(A.nachTag, 2)),
  bericht:     ev("bericht_erstellt", "bericht-1"),
  abwKette:    ev("kette_eroeffnet", ABW, { details: { kette: "abwesenheit" } }),
  abwAufgabe:  ev("aufgabe_angelegt", `kette:${ABW}:ersatz`),
  erinnertWeg: ev("aufgabe_erinnert", null, { nachher: "2", details: { anzahl: 2, tag: "2026-11-21", aufgaben: [TID(A.vorTag, 2), TID(A.abgebr, 1)] } }),
  erinnertMix: ev("aufgabe_erinnert", null, { nachher: "2", details: { anzahl: 2, tag: "2026-11-21", aufgaben: [TID(A.vorTag, 1), "eigene-aufgabe-1"] } }),
  andereAktion: ev("bericht_erstellt", A.vorTag),                           // ref = le dossier, mais pas un verbe kette_* : reste
  suffixX:     ev("aufgabe_angelegt", `kette:${A.vorTag}:folge_x`),         // pas une étape : reste
  abgebrochen: ev("kette_abgebrochen", A.abgebr, { grund: "Banc", details: { kette: "funktion_folge" } }),
  zwei:        ev("kette_eroeffnet", A.zwei),                               // l'autre dossier (même début d'id) : reste
  zweiAufgabe: ev("aufgabe_angelegt", TID(A.zwei, 1)),
  // la tranche du jour
  fremdFrei:   ev("kette_schritt_freigegeben", A.fremdAlt, { details: { kette: "funktion_folge", schritt: "folge_1" } }),
  fremdNachr:  ev("aufgabe_nachricht_gesendet", TID(A.fremdAlt, 1)),
  // l'archive ancienne (clé unique) et les tranches d'archive
  fremdErl:    ev("kette_schritt_erledigt", A.fremdAlt),
  lohnAndere:  ev("lohn_freigabe_gesetzt", "2026-03"),                      // une entrée de paie : jamais lue comme Ablauf
  abwAlt:      ev("kette_schritt_erledigt", ABW),
  fremdBlock:  ev("kette_schritt_blockiert", A.fremdAlt, { grund: "Banc" }),
  fremdZurueck: ev("kette_schritt_zurueckgezogen", A.fremdAlt, { grund: "Banc" }),
  // la tranche évincée (renvoi dans app_state ; le contenu dans archiv.eventlog_kv_tage)
  fremdErinnert: ev("aufgabe_erinnert", TID(A.fremdAlt, 1), { details: { anzahl: 1, tag: "2026-02-15", aufgaben: [TID(A.fremdAlt, 1)] } }),
  fremdZurueckErinnerung: ev("aufgabe_erinnerung_zurueckgenommen", TID(A.fremdAlt, 1), { details: { aufgabeId: TID(A.fremdAlt, 1) } }),
  archivAnders: ev("bericht_erstellt", "bericht-2"),
  archivAnders2: ev("ziel_angelegt", "ziel-7"),                            // reste dans la tranche évincée : son reste diffère de l'autre
  fremdeTranche: ev("bericht_erstellt", "bericht-3"),                      // une tranche d'archive SANS Ablauf : jamais écrite
};
const LIVE = [E.eroeffnet, E.freigabeNeu, E.angelegt, E.statusNeu, E.bericht, E.abwKette, E.abwAufgabe, E.erinnertWeg,
  E.erinnertMix, E.andereAktion, E.suffixX, E.abgebrochen, E.zwei, E.zweiAufgabe, "keine Eintrag", null];
const TAG = [E.fremdFrei, E.bericht, E.fremdNachr];
const ALT = [E.abwAlt, E.fremdErl, E.lohnAndere];
const ARCH_TAG = [E.fremdBlock, E.archivAnders, E.fremdZurueck];
const EVINCE = [E.archivAnders2, E.fremdErinnert, E.fremdZurueckErinnerung];
const FREMD_ARCHIV = JSON.stringify([E.fremdeTranche]);                    // archiv.eventlog_kv_tage, clé non concernée
const WEG_E = new Set([E.eroeffnet, E.angelegt, E.erinnertWeg, E.abgebrochen, E.fremdFrei, E.fremdNachr, E.fremdErl,
  E.fremdBlock, E.fremdZurueck, E.fremdErinnert, E.fremdZurueckErinnerung].map((x) => x.id));
const bleibt = (l) => l.filter((x) => !(x && typeof x === "object" && WEG_E.has(x.id)));
const KEYS = {
  live: "state:eventlog", tag: "state:eventlog_tag_2026-11-02", alt: "state:eventlog_archiv",
  archTag: "state:eventlog_archiv_tag_2026-03-01", evince: "state:eventlog_archiv_tag_2026-02-15",
  kaputt: "state:eventlog_archiv_tag_ohne-datum", demo: "demo:state:eventlog",
  fremdArchiv: "state:eventlog_archiv_tag_2026-01-10",
};
const md5 = (t) => crypto.createHash("md5").update(t).digest("hex");
const RENVOI = (m) => `{"t20_ausgelagert":"archiv.eventlog_kv_tage","md5":"${m}"}`;
const KAPUTT = `[{"aktion":"kette_eroeffnet","ref":"${A.vorTag}"`;   // illisible
// les rappels et les avis
const ERIN = { [TID(A.vorTag, 2)]: "2026-11-21", [TID(A.nachTag, 2)]: "2027-01-02", "eigene-aufgabe-1": "2026-11-21",
  [`kette:${ABW}:ersatz`]: "2026-01-06" };
const ERIN_Z = { [TID(A.abgebr, 1)]: "2026-09-05", "eigene-aufgabe-1": "2026-11-22" };
const NOTIF = [
  { q: `aufgabe:${TID(A.vorTag, 2)}:erinnerung`, zumGeloeschten: true },
  { q: `aufgabe:${TID(A.fremdAlt, 1)}:rueckmeldung`, zumGeloeschten: true },
  { q: `aufgabe-zugewiesen:${TID(A.abgebr, 1)}:verwaltung`, zumGeloeschten: true },
  { q: `kette:${A.vorTag}:ja-noetig:tank:chefin`, zumGeloeschten: true },
  { q: `aufgabe:${TID(A.nachTag, 2)}:erinnerung`, zumGeloeschten: false },
  { q: `aufgabe:${TID(A.zwei, 1)}:erinnerung`, zumGeloeschten: false },
  { q: `kette:${A.zwei}:ja-noetig:tank:chefin`, zumGeloeschten: false },
  { q: "aufgabe:eigene-aufgabe-1:erinnerung", zumGeloeschten: false },
  { q: `kette:${ABW}:ja-noetig:schichten:chefin`, zumGeloeschten: false },
  { q: `aufgabe:${TID(A.vorTag, 1)}`, zumGeloeschten: false },   // pas une des formes (rien après l'étape) : reste
  { q: null, zumGeloeschten: false },
];
const NOTIFV2 = [
  { id: `aufgabe:${TID(A.vorTag, 1)}:erinnerung`, typ: "aufgabe_erinnerung", titel: "Banc" },
  { id: "plan-1", typ: "schicht", titel: "Banc" },
  { id: `kette:${A.fremdAlt}:ja-noetig:tank:chefin`, typ: "kette", titel: "Banc" },
  { id: `aufgabe:${TID(A.nachTag, 2)}:erinnerung`, typ: "aufgabe_erinnerung", titel: "Banc" },
  "kein Objekt",
];

let db, ohne420, ohne420Pro, m420, m430, rot;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function als(wer, fn) {
  const claims = wer === "dienst" ? { role: "service_role" } : wer ? { sub: K[wer].sub, role: "authenticated" } : { role: "anon" };
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(claims)]);
  await db.exec(wer === "dienst" ? "set role service_role" : wer ? "set role authenticated" : "set role anon");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const purgen = (wer, stichtag, aus) => als(wer, () => (stichtag === undefined && aus === undefined
  ? q("select public.tagesbericht_aufbewahrung_purgen() r")
  : q("select public.tagesbericht_aufbewahrung_purgen($1, $2) r", [stichtag ?? null, aus ?? null]))).then((r) => r[0].r);
const meldung = async (p) => { try { await p; return "ok"; } catch (e) { return `${e.code} ${String(e.message || e)}`; } };
const schalter = (werte) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - '${LOESCHEN}') || excluded.value`,
[JSON.stringify(werte)]);
const lies = (p) => fs.readFileSync(p, "utf8");
const fixSpielen = (k) => db.exec(ohneSupabaseExtension(lies(path.join(FIX, KETTE[k][0]))));
const roh = (p) => db.exec(ohneSupabaseExtension(lies(p)));
const prosrc = () => eins(`select md5(prosrc) m, proacl::text acl from pg_proc where oid = to_regprocedure('${F}')`);
const protokolle = async () => (await eins("select count(*)::int n from public.tagesbericht_loeschprotokoll")).n;
const zustand = (key) => eins("select value, version from public.app_state where key = $1", [key]);
const setzen = (key, value, version = 7) => q(`insert into public.app_state (key, value, version) values ($1, $2, $3)
  on conflict (key) do update set value = excluded.value, version = excluded.version`, [key, value, version]);
const archivSetzen = (key, value) => q(`insert into archiv.eventlog_kv_tage (key, value, octets, md5, kv_version)
  values ($1, $2, octet_length($2), md5($2), 7) on conflict (key) do update set value = excluded.value,
  octets = excluded.octets, md5 = excluded.md5`, [key, value]);
const archivRoh = async (key) => ((await eins("select to_regclass('archiv.eventlog_kv_tage') is not null da")).da
  ? eins("select key, value, octets::int octets, md5, kv_version::int kv_version, kv_updated_at, archiviert_am from archiv.eventlog_kv_tage where key = $1", [key]) : null);
const archiv = async (key) => ((await eins("select to_regclass('archiv.eventlog_kv_tage') is not null da")).da
  ? eins("select value, octets::int octets, md5 from archiv.eventlog_kv_tage where key = $1", [key]) : null);
const notifs = async () => (await q("select quelle_id from public.notifications")).map((r) => r.quelle_id ?? "<null>").sort();
const block = (sql) => sql.slice(sql.indexOf("create or replace function public.tagesbericht_aufbewahrung_purgen("));
const koerper = (sql) => { const b = block(sql); return b.slice(0, b.indexOf("\n$$;\n") + 4); };
const lockListe = (b) => b.slice(b.indexOf("lock table"), b.indexOf("in share row exclusive mode"))
  .match(/public\.(tagesbericht_\w+)/g).map((x) => x.slice(7));
const deleteListe = (b) => [...b.matchAll(/delete from public\.(\w+)/g)].map((m) => m[1]);
const grants = (t) => t.replace(/--[^\n]*/g, "").match(/^(revoke|grant)[^\n]*aufbewahrung_purgen[^\n]*/gim);
const nur = (a, b) => { const st = new Set(b); return a.filter((z) => !st.has(z)); };
const ohne = (z, ...k) => { const r = { ...z }; for (const x of k) delete r[x]; return r; };
const BEOBACHTET = ["state:ketten", "state:koordination", "state:aufgabenerinnerung", "state:aufgabenerinnerung-zurueck",
  "state:notifv2", ...Object.values(KEYS)];

async function daten() {
  await setzen("state:ketten", JSON.stringify(KETTEN));
  await setzen("state:koordination", KOORD);
  await setzen(KEYS.live, JSON.stringify(LIVE));
  await setzen(KEYS.tag, JSON.stringify(TAG));
  await setzen(KEYS.alt, JSON.stringify(ALT));
  await setzen(KEYS.archTag, JSON.stringify(ARCH_TAG));
  await archivSetzen(KEYS.archTag, JSON.stringify(ARCH_TAG));          // la copie à l'octet d'une tranche non évincée
  await archivSetzen(KEYS.evince, JSON.stringify(EVINCE));             // une tranche évincée : son contenu n'est que là
  await setzen(KEYS.evince, RENVOI(md5(JSON.stringify(EVINCE))));
  await archivSetzen(KEYS.fremdArchiv, FREMD_ARCHIV);                  // une archive non concernée (R2) : intacte à l'octet
  await setzen(KEYS.fremdArchiv, RENVOI(md5(FREMD_ARCHIV)));
  await setzen(KEYS.kaputt, KAPUTT);
  await setzen(KEYS.demo, JSON.stringify([E.eroeffnet]));             // le monde démo : jamais lu
  await setzen("state:aufgabenerinnerung", JSON.stringify(ERIN));
  await setzen("state:aufgabenerinnerung-zurueck", JSON.stringify(ERIN_Z));
  await setzen("state:notifv2", JSON.stringify(NOTIFV2));
  await q("delete from public.notifications");
  for (const n of NOTIF) {
    await q("insert into public.notifications (empfaenger_id, typ, titel, quelle_id) values ($1, 'aufgabe_erinnerung', 'Banc', $2)",
      [K.bea.sub, n.q]);
  }
}
const bild = async () => {
  const z = {};
  for (const k of BEOBACHTET) z[k] = await zustand(k);
  return { app: z, archTag: await archiv(KEYS.archTag), evince: await archiv(KEYS.evince),
    fremdArchiv: await archivRoh(KEYS.fremdArchiv), notifs: await notifs() };
};

/** Un réel dans une transaction annulée : le monde reste. */
async function realImRollback(vorbereiten = async () => {}) {
  await db.exec("begin");
  try {
    await schalter({ [LOESCHEN]: "an" });
    await vorbereiten();
    const vor = await bild();
    let real = null;
    const m = await meldung((async () => { real = await purgen("dienst", HEUTE, true); })());
    return { meldung: m, real, vor, nach: await bild() };
  } finally { await db.exec("rollback"); }
}

beforeAll(async () => {
  for (const f of [M360, M370, M390, M410, M420, M430]) expect(migrationsListe()).toContain(f);
  const OHNE = [...DAVOR, LERNEN, G1, G1A, F2A, M360, M370, "20261125380000_tagesbericht_auskunft_zielgespraech.sql", M390, M410, M420, M430];
  const DEPOT = migrationsListe().filter((f) => /_tagesbericht_/.test(f) && !OHNE.includes(f));
  db = await weltAufbauen({ ohne: ["20261223638000_dossier_lohn_einmal_1223.sql", "20261223668000_vertretungsplan_ein_gang_1224.sql", ...OHNE, ...DEPOT] });
  for (const f of DAVOR) await spielen(db, f);
  for (const k of Object.values(K)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, $3, $4, $5, $6, $7)",
      [k.sub, k.email, k.role, k.drole || null, k.maId || null, k.name, k.aktiv]);
  }
  await fixSpielen("d1");
  await fixSpielen("b");
  await spielen(db, LERNEN);
  await fixSpielen("e");
  await fixSpielen("e4");
  await fixSpielen("a3");
  await fixSpielen("d4");
  await spielen(db, G1);
  await fixSpielen("f2");
  await spielen(db, G1A);
  await spielen(db, F2A);
  await spielen(db, M360);
  await spielen(db, M370);
  await spielen(db, M390);
  await spielen(db, M410);
  // (e) 430000 SANS 420000 : P0001, la purge de 410000 reste
  const vor = await prosrc();
  ohne420 = await meldung(roh(MIG(M430)));
  ohne420Pro = [vor, await prosrc()];
  await spielen(db, M420);
  m420 = await prosrc();

  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$;`);
  await q("select set_config('tb.heute', $1, false)", [HEUTE]);
  await daten();
  // ROUGE : avec 420000 seule, dossiers et tâches partent ; le Verlauf, les rappels et les avis restent
  rot = { blanc: await purgen("dienst"), haupt: await realImRollback() };

  await spielen(db, M430);
  m430 = await prosrc();
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("Tagesbericht · purge Q5 · G2c : le Verlauf des Abläufe purgés (430000)", () => {
  it("⓪ les fixtures sont la vraie chaîne (md5 épinglés) ; le banc a ses entrées à effacer et à garder", () => {
    for (const [f, m] of Object.values(KETTE)) expect(md5(lies(path.join(FIX, f))).slice(0, 12), f).toBe(m);
    expect(WEG_E.size).toBe(11);
    expect(bleibt(LIVE)).toHaveLength(LIVE.length - 4);
  });

  it("(e) garde : 430000 sans 420000 → P0001 ; la purge d'avant reste ; ACL inchangée", () => {
    expect(ohne420).toMatch(/^P0001 Ablauf-Aufgaben-Purge \(20261125420000_tagesbericht_purge_ablauf_aufgaben\) doit être posée avant 20261125430000/);
    expect(ohne420Pro[1]).toEqual(ohne420Pro[0]);
    expect(m430.m).not.toBe(m420.m);
    expect(m430.acl, "ACL inchangée").toBe(m420.acl);
  });

  it("ROUGE (420000 seule) : dossiers et tâches partent ; le Verlauf et les rappels restent", () => {
    for (const k of NEU) expect(rot.blanc.faellig, k).not.toHaveProperty(k);
    expect(rot.haupt.meldung).toBe("ok");
    expect(rot.haupt.real.geloescht[AB]).toBe(WEG.length);
    expect(rot.haupt.real.geloescht[AUF]).toBe(4);
    for (const k of Object.values(KEYS)) expect(rot.haupt.nach.app[k], k).toEqual(rot.haupt.vor.app[k]);
    for (const k of ["state:aufgabenerinnerung", "state:aufgabenerinnerung-zurueck", "state:notifv2"]) {
      expect(rot.haupt.nach.app[k], k).toEqual(rot.haupt.vor.app[k]);
    }
    expect(rot.haupt.nach.evince).toEqual(rot.haupt.vor.evince);
    expect(rot.haupt.nach.notifs).toEqual(rot.haupt.vor.notifs);
  });

  it("(ii) à blanc : le compte juste ; 0 écriture ; versions inchangées", async () => {
    await schalter({ [LOESCHEN]: "an" });
    const vor = await bild();
    const p = await protokolle();
    const blanc = await purgen("dienst");
    expect(blanc.ausgefuehrt).toBe(false);
    // vorher : ce qui porte sur un Ablauf quelconque (le rappel mêlé, l'autre aktion, folge_x : non)
    expect(blanc.vorher[VL], "fenêtre 8 + jour 2 + archive 1 + tranche 2").toBe(13);
    expect(blanc.faellig[VL], "fenêtre 4 + jour 2 + archive 1 + tranche 2").toBe(9);
    expect(blanc.vorher[VA], "copie de la tranche (2) + tranche évincée (2)").toBe(4);
    expect(blanc.faellig[VA]).toBe(4);
    expect(blanc.vorher[ER]).toBe(3);
    expect(blanc.faellig[ER]).toBe(2);
    for (const k of ["tagesbericht_ablauf_notifications", "tagesbericht_ablauf_notifv2"]) expect(blanc.vorher, k).not.toHaveProperty(k);
    for (const k of NEU) expect(blanc.geloescht[k], k).toBe(0);
    expect(blanc.nachher).toEqual(blanc.vorher);
    expect(Object.keys(blanc.vorher)).toHaveLength(21);
    expect(ohne(blanc.vorher, ...NEU)).toEqual(rot.blanc.vorher);
    expect(ohne(blanc.faellig, ...NEU)).toEqual(rot.blanc.faellig);
    expect(await bild(), "rien écrit, versions comprises").toEqual(vor);
    expect(await protokolle()).toBe(p + 1);
    await schalter({});
  });

  it("(i) au réel : le Verlauf des dossiers échus part ; le reste demeure, dans l'ordre ; version + 1 sur les seules clés écrites", async () => {
    await schalter({});
    for (const wer of ["gf", null]) expect(await code(purgen(wer, HEUTE, true)), String(wer)).toBe("42501");
    expect(await code(purgen("dienst", HEUTE, true)), "sans la clé").toBe("42501");
    await schalter({ [LOESCHEN]: "an" });
    const vor = await bild();
    const p = await protokolle();
    const real = await purgen("dienst", HEUTE, true);
    expect(real.ausgefuehrt).toBe(true);
    expect(real.geloescht).toEqual(real.faellig);
    for (const t of Object.keys(real.vorher)) expect(real.vorher[t] - real.geloescht[t], t).toBe(real.nachher[t]);
    expect(real.geloescht[VL]).toBe(9);
    expect(real.geloescht[VA]).toBe(4);
    expect(ohne(real.geloescht, ...NEU)).toEqual(rot.haupt.real.geloescht);
    const nach = await bild();
    const json = (k) => JSON.parse(nach.app[k].value);
    const plus1 = (k) => expect(Number(nach.app[k].version), k).toBe(Number(vor.app[k].version) + 1);
    // le Verlauf : égalité PROFONDE, ordre gardé
    expect(json(KEYS.live)).toEqual(bleibt(LIVE));
    expect(json(KEYS.live).map((x) => x && x.id)).toEqual(expect.arrayContaining([E.erinnertMix.id, E.andereAktion.id, E.suffixX.id, E.zwei.id, E.zweiAufgabe.id, E.freigabeNeu.id, E.statusNeu.id]));
    expect(json(KEYS.tag)).toEqual([E.bericht]);
    expect(json(KEYS.alt)).toEqual([E.abwAlt, E.lohnAndere]);
    expect(json(KEYS.archTag)).toEqual([E.archivAnders]);
    for (const k of [KEYS.live, KEYS.tag, KEYS.alt, KEYS.archTag]) plus1(k);
    // la copie d'archive suit sa tranche (md5 et octets justes) ; la tranche évincée est nettoyée dans l'archive, son renvoi reste
    expect(JSON.parse(nach.archTag.value)).toEqual([E.archivAnders]);
    expect(nach.archTag.value).toBe(nach.app[KEYS.archTag].value);
    expect(nach.archTag.md5).toBe(md5(nach.archTag.value));
    expect(nach.archTag.octets).toBe(Buffer.byteLength(nach.archTag.value));
    expect(JSON.parse(nach.evince.value)).toEqual([E.archivAnders2]);
    expect(nach.evince.value, "deux tranches purgées, deux restes différents").not.toBe(nach.archTag.value);
    // R2 : une ligne d'archive NON concernée reste à l'octet (valeur, md5, octets, kv_version, dates)
    expect(nach.fremdArchiv).toEqual(vor.fremdArchiv);
    expect(nach.fremdArchiv.value).toBe(FREMD_ARCHIV);
    expect(nach.evince.md5).toBe(md5(nach.evince.value));
    expect(nach.app[KEYS.evince]).toEqual(vor.app[KEYS.evince]);
    // les avis : TOUS intacts (hors de l'autorisation, décision M8), state:notifv2 version comprise
    expect(nach.notifs).toEqual(vor.notifs);
    expect(nach.notifs).toHaveLength(NOTIF.length);
    expect(nach.app["state:notifv2"]).toEqual(vor.app["state:notifv2"]);
    // illisible, démo : intacts
    expect(nach.app[KEYS.kaputt]).toEqual(vor.app[KEYS.kaputt]);
    expect(nach.app[KEYS.demo]).toEqual(vor.app[KEYS.demo]);
    // les dossiers et les tâches (410000 + 420000) partent toujours
    expect(JSON.parse(nach.app["state:ketten"].value).map((k) => k.id)).toEqual([ABW, A.nachTag, A.zwei]);
    expect(JSON.parse(nach.app["state:koordination"].value).todos.map((t) => t.id)).toEqual(["eigene-aufgabe-1", TID(A.nachTag, 2)]);
    expect(await protokolle()).toBe(p + 1);
    const z = (await eins("select zahlen from public.tagesbericht_loeschprotokoll order by am desc limit 1")).zahlen;
    expect(z.geloescht[VL]).toBe(9);
    expect(JSON.stringify(z), "des nombres seulement").not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-|Banc|funktion_folge:|kette:|Leitung|Person|folge_|ev-/);
    // rejeu : rien de plus, aucune clé réécrite
    const zwei = await purgen("dienst", HEUTE, true);
    expect(Object.values(zwei.geloescht).every((x) => x === 0)).toBe(true);
    expect(await bild()).toEqual(nach);
    await schalter({});
  });

  it("(v) rappels : ceux des tâches des dossiers échus partent, les autres restent ; les avis restent tous ; un id gardé ne libère rien", async () => {
    // l'état laissé par (i)
    expect(JSON.parse((await zustand("state:aufgabenerinnerung")).value)).toEqual({ [TID(A.nachTag, 2)]: "2027-01-02",
      "eigene-aufgabe-1": "2026-11-21", [`kette:${ABW}:ersatz`]: "2026-01-06" });
    expect(JSON.parse((await zustand("state:aufgabenerinnerung-zurueck")).value)).toEqual({ "eigene-aufgabe-1": "2026-11-22" });
    expect(Number((await zustand("state:aufgabenerinnerung")).version)).toBe(8);
    expect(JSON.parse((await zustand("state:notifv2")).value), "avis intacts").toEqual(NOTIFV2);
    expect(Number((await zustand("state:notifv2")).version)).toBe(7);
    expect(await notifs(), "avis intacts, ceux des dossiers effacés compris").toEqual(NOTIF.map((n) => n.q ?? "<null>").sort());
    // un id de dossier qu'une entrée GARDÉE porte encore (doublon, l'une échue, l'autre non) : rien ne part de son Verlauf
    const doppelt = FF("monat:doppelt");
    const alt = dossier(doppelt, { beginn: "2026-02-01T08:00:00.000Z", schritte: ["2026-02-01T08:00:00.000Z"], geaendert: "2026-02-01T08:00:00.000Z" });
    const neu = { ...alt, geaendertAm: "2027-06-01T08:00:00.000Z" };
    const eintraege = [ev("kette_eroeffnet", doppelt), ev("aufgabe_angelegt", TID(doppelt, 1))];
    const z = await realImRollback(async () => {
      await setzen("state:ketten", JSON.stringify([alt, neu]));
      await setzen(KEYS.live, JSON.stringify(eintraege));
      await setzen("state:aufgabenerinnerung", JSON.stringify({ [TID(doppelt, 1)]: "2026-02-02" }));
      await q("insert into public.notifications (empfaenger_id, typ, titel, quelle_id) values ($1, 'x', 'Banc', $2)",
        [K.bea.sub, `aufgabe:${TID(doppelt, 1)}:erinnerung`]);
    });
    expect(z.meldung).toBe("ok");
    expect(z.real.geloescht[AB], "l'entrée échue part (410000)").toBe(1);
    for (const k of NEU) expect(z.real.geloescht[k], k).toBe(0);
    expect(z.nach.app[KEYS.live]).toEqual(z.vor.app[KEYS.live]);
    expect(z.nach.app["state:aufgabenerinnerung"]).toEqual(z.vor.app["state:aufgabenerinnerung"]);
    expect(z.nach.notifs).toEqual(z.vor.notifs);
  });

  it("(iii) blobs absents, vides, illisibles ou d'une autre forme : 0 effacé, aucune erreur ; état inchangé", async () => {
    const famille = [KEYS.live, KEYS.tag, KEYS.alt, KEYS.archTag, "state:aufgabenerinnerung", "state:aufgabenerinnerung-zurueck", "state:notifv2"];
    const faelle = {
      absents: async () => {
        await q("delete from public.app_state where key = any($1)", [famille]);
        await q("delete from public.notifications");
      },
      vides: async () => { for (const k of famille) await setzen(k, ""); },
      illisibles: async () => { for (const k of famille) await setzen(k, `kaputt [ ${A.vorTag} ${TID(A.vorTag, 1)}`); },
      "autre forme": async () => {
        for (const k of [KEYS.live, KEYS.tag, KEYS.alt, KEYS.archTag, "state:notifv2"]) await setzen(k, JSON.stringify({ a: [E.eroeffnet], id: A.vorTag }));
        for (const k of ["state:aufgabenerinnerung", "state:aufgabenerinnerung-zurueck"]) await setzen(k, JSON.stringify([TID(A.vorTag, 2)]));
      },
    };
    for (const [n, vorbereiten] of Object.entries(faelle)) {
      const z = await realImRollback(async () => { await daten(); await vorbereiten(); });
      expect(z.meldung, n).toBe("ok");
      for (const k of [VL, ER]) expect(z.real.geloescht[k], `${n} ${k}`).toBe(0);
      for (const k of famille) expect(z.nach.app[k], `${n} ${k}`).toEqual(z.vor.app[k]);
      expect(z.real.geloescht[AB], n).toBe(WEG.length);
    }
    // la copie d'archive absente (un monde sans H6) : 0, aucune erreur — la table refuse le DELETE (T20) : on la renomme
    const z = await realImRollback(async () => {
      await daten();
      await q("alter table archiv.eventlog_kv_tage rename to eventlog_kv_tage_weg");
    }).catch((e) => ({ meldung: String(e.message || e) }));
    expect(z.meldung).toBe("ok");
    expect(z.real.vorher[VA]).toBe(0);
    expect(z.real.geloescht[VA]).toBe(0);
    expect(z.real.geloescht[VL]).toBe(9);
    // à blanc, même chose
    for (const vorbereiten of Object.values(faelle)) {
      await db.exec("begin");
      await daten();
      await vorbereiten();
      const b = await purgen("dienst");
      for (const k of [VL, ER]) expect(b.faellig[k]).toBe(0);
      await db.exec("rollback");
    }
  });

  it("(iv) rien de ce qui porte sur une abwesenheit ou sur la paie n'est touché", async () => {
    const z = await realImRollback(daten);
    expect(z.meldung).toBe("ok");
    const live = JSON.parse(z.nach.app[KEYS.live].value);
    expect(live).toContainEqual(E.abwKette);
    expect(live).toContainEqual(E.abwAufgabe);
    expect(JSON.parse(z.nach.app[KEYS.alt].value)).toEqual([E.abwAlt, E.lohnAndere]);
    expect(JSON.parse(z.nach.app["state:ketten"].value)).toContainEqual(KETTEN[0]);
    expect(JSON.parse(z.nach.app["state:aufgabenerinnerung"].value)[`kette:${ABW}:ersatz`]).toBe("2026-01-06");
    expect(z.nach.notifs).toContain(`kette:${ABW}:ja-noetig:schichten:chefin`);
    // le texte : aucune table ni fonction de paie, d'Urlaub, d'Abwesenheit, de Zeitbefund ou de Stundenzettel
    const nu = lies(MIG(M430)).replace(/--[^\n]*/g, "");
    expect(nu).not.toMatch(/lohn|urlaub|abwesenheit|zeitbefund|stundenzettel/i);
    const tabellen = [...nu.matchAll(/\b(?:from|update|into|join)\s+(public|archiv)\.(\w+)/g)].map((m) => `${m[1]}.${m[2]}`);
    expect([...new Set(tabellen)].filter((t) => !/^public\.tagesbericht_/.test(t)).sort())
      .toEqual(["archiv.eventlog_kv_tage", "public.app_config", "public.app_state"]);
  });

  it("(f) le texte : le corps de 420000 MOT POUR MOT (ordre gardé) ; écritures sous version ; aucun avis ; droits", async () => {
    const b420 = koerper(lies(MIG(M420)));
    const b430 = koerper(lies(MIG(M430)));
    expect(nur(b420.split("\n"), b430.split("\n")), "aucune ligne de 420000 ne sort").toEqual([]);
    const z430 = b430.split("\n"); let j = 0;
    for (const z of b420.split("\n")) { j = z430.indexOf(z, j); expect(j, z).toBeGreaterThanOrEqual(0); j += 1; }
    expect(lockListe(b430)).toEqual(lockListe(b420));
    expect(deleteListe(b430), "aucun DELETE de plus (ni avis)").toEqual(deleteListe(b420));
    expect(b430.replace(/--[^\n]*/g, ""), "aucun avis lu ni écrit").not.toMatch(/notification|notifv2/);
    const t = lies(MIG(M430)); const nu = t.replace(/--[^\n]*/g, "");
    const ecr = [...nu.matchAll(/(update|insert into|delete from)\s+public\.app_state\b[\s\S]*?;/g)].map((m) => m[0]);
    expect(ecr).toHaveLength(3);
    expect(ecr[2]).toMatch(/^update public\.app_state[\s\S]*version = coalesce\(v_wvers\[v_j\], 0\) \+ 1[\s\S]*where key = v_wkeys\[v_j\] and version is not distinct from v_wvers\[v_j\];$/);
    expect(nu.match(/errcode = 'PT409'/g)).toHaveLength(3);
    // les verrous : au réel, après state:ketten et state:koordination ; les écritures dans la branche du réel, après les comptes
    const i420 = nu.indexOf("where a.key = 'state:koordination' for update;");
    const iVerrou = nu.indexOf("where a.key in ('state:aufgabenerinnerung', 'state:aufgabenerinnerung-zurueck')\n     order by a.key for update;");
    expect(i420).toBeGreaterThan(0);
    expect(iVerrou).toBeGreaterThan(i420);
    const iVerl = nu.indexOf("order by a.key for update;", iVerrou + 120);
    const iArch = nu.indexOf("order by e.key for update;");
    expect(iVerl).toBeGreaterThan(iVerrou);
    expect(iArch).toBeGreaterThan(iVerl);
    const aus = b430.indexOf("  if aus then\n    -- EXCEPTION NOMMÉE");
    expect(b430.indexOf("where key = v_wkeys[v_j]")).toBeGreaterThan(aus);
    expect(b430.indexOf("update archiv.eventlog_kv_tage")).toBeGreaterThan(aus);
    expect(nu.match(/update archiv\.eventlog_kv_tage/g)).toHaveLength(1);
    expect(grants(t), "les droits de 420000 mot pour mot").toEqual(grants(lies(MIG(M420))));
    expect(nu.match(/create or replace function/g), "une seule fonction").toHaveLength(1);
    expect(nu).not.toMatch(/\bto\s+(anon|public)\b|grant all|40001|\btruncate\b|\bdrop\b|alter\s+table|create\s+table/i);
    expect(b430.replace(/--[^\n]*/g, ""), "la table event_log n'est jamais lue ni écrite").not.toMatch(/event_log\b/);
    expect(nu).toMatch(/^\s*do \$garde\$[\s\S]*'tagesbericht_ablauf_aufgaben'[\s\S]*errcode = 'P0001'[\s\S]*\$garde\$;/);
    expect(await eins(`select has_function_privilege('anon', '${F}', 'execute') anon,
      has_function_privilege('authenticated', '${F}', 'execute') auth,
      has_function_privilege('service_role', '${F}', 'execute') dienst,
      (select proconfig from pg_proc where oid = '${F}'::regprocedure) cfg,
      (select prosecdef from pg_proc where oid = '${F}'::regprocedure) def`))
      .toEqual({ anon: false, auth: false, dienst: true, cfg: ['search_path=""'], def: true });
    expect((await eins(`select obj_description('${F}'::regprocedure, 'pg_proc') c`)).c).toMatch(/G2c 20261125430000/);
  });

  it("(g) aller → retour (md5 du prosrc + ACL, à l'octet) → re-aller", async () => {
    expect(block(lies(INV430)), "l'inverse de 430000 porte le bloc de 420000 à l'octet").toBe(block(lies(MIG(M420))));
    await roh(INV430);
    expect(await prosrc(), "retour : 420000 à l'octet").toEqual(m420);
    await roh(INV430);
    expect(await prosrc()).toEqual(m420);
    expect((await eins(`select obj_description('${F}'::regprocedure, 'pg_proc') c`)).c).not.toMatch(/G2c/);
    await schalter({ [LOESCHEN]: "an" });
    expect(Object.keys((await purgen("dienst")).vorher)).toHaveLength(18);
    await spielen(db, M430);
    await spielen(db, M430);
    expect(await prosrc(), "re-aller").toEqual(m430);
    expect(Object.keys((await purgen("dienst")).vorher)).toHaveLength(21);
    await schalter({});
  });
});
