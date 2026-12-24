// ============================================================
//  TAGESBERICHT · PURGE Q5 — G2b, les TÂCHES des étapes des Abläufe purgés (20261125420000, correctif (a)) sous un
//  vrai Postgres (PGlite), et la relance côté client (R2).
//  Décision de la propriétaire (verdict k97p de 410000, réserves R1 et R2) : la purge qui efface un dossier d'Ablauf
//  (funktion_folge, state:ketten) efface AUSSI les tâches de ses étapes (state:koordination, id
//  « kette:<dossier>:folge_<n> », folgeAufgabeId). Les autres tâches restent, dans leur ordre.
//  Le monde : celui de purge-ablauf (toutes les migrations ; la CHAÎNE RÉELLE en FIXTURES, md5 épinglés), puis 360000,
//  370000, 390000 et 410000 (posées), puis la nôtre.
//  Le jour de Berlin est FIXÉ (public.tagesbericht_heute() relit `tb.heute`) : 15.03.2030 → grenze 01.01.2027.
//  Données INVENTÉES, rôles seulement.
//   (e) la garde : 420000 sans 410000 → P0001 ; la purge d'avant reste
//   ROUGE : avec 410000 seule, les tâches des dossiers effacés restent ; la relance retrouve la vieille tâche (R2)
//   (i)   au réel : les tâches des dossiers échus partent, les autres (autres dossiers, autres tâches) restent, dans
//         le même ordre ; les autres parts de state:koordination aussi ; une version de plus
//   (ii)  à blanc : le compte juste, 0 écriture, version de state:koordination inchangée
//   (iii) relance du même modèle et du même anlass après la purge : l'étape 1 a une tâche NEUVE (R2 fermé)
//   (iv)  state:koordination absente, vide, illisible, todos null, sans todos : 0 tâche effacée, aucune erreur ;
//         state:ketten illisible : rien
//   (v)   bord : un dossier non échu (jour de la limite, lendemain, fin portée par sa tâche) → ses tâches gardées ;
//         un id de dossier encore porté par une entrée gardée → ses tâches gardées
//   (vi)  les dossiers « abwesenheit » (et toute autre chaîne) de state:ketten réécrits à l'identique ;
//         state:koordination ne perd que les tâches visées
//   (f) le texte : le corps de 410000 MOT POUR MOT (rien n'en sort, ordre gardé) ; LOCK = DELETE ; deux écritures
//       d'app_state, chacune sous sa version ; droits ; jamais 40001
//   (g) aller → retour (md5 du prosrc + ACL, à l'octet) → re-aller
// ============================================================
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { describe, it, expect, beforeAll, afterAll, vi } from "vitest";
import { weltAufbauen, code } from "../../../__tests__/team-t2k/_welt.js";
import { migrationsListe, spielen, ohneSupabaseExtension } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";
import { MEM, setDemo } from "../../../lib/storage.js";
import { setVerlaufAkteur } from "../../../lib/verlauf.js";
import { schalterLeserSetzen } from "../../../lib/schalterKarte.js";
import { _resetDemo } from "../../notifications/repository.js";
import { todoRepository } from "../../todo/repository.js";
import { kettenRepository as KR } from "../../../lib/ketten/repository.js";
import { _bancEmpfaengerSetzen } from "../ablaufKette.js";
import { ablaufGesten as G } from "../ablaufRepository.js";
import { folgeAufgabeId, folgeLage } from "../ablauf.js";

const ROOT = process.cwd();
const M360 = "20261125360000_tagesbericht_purge_zielgespraech.sql";
const M370 = "20261125370000_tagesbericht_purge_auftrag_empfang.sql";
const M390 = "20261125390000_tagesbericht_purge_fenster_offen.sql";
const M410 = "20261125410000_tagesbericht_purge_ablauf.sql";
const M420 = "20261125420000_tagesbericht_purge_ablauf_aufgaben.sql";
const MIG = (f) => path.join(ROOT, "supabase", "migrations", f);
const INV420 = path.join(ROOT, "supabase", "rollback", "20261125420000_tagesbericht_purge_ablauf_aufgaben_inverse.sql");
const FIX = path.join(ROOT, "src", "modules", "tagesbericht", "__tests__", "fixtures");
const DAVOR = ["20261124210000_tagesbericht_basis.sql", "20261124220000_tagesbericht_import.sql",
  "20261124230000_tagesbericht_erinnerung.sql", "20261125000000_tagesbericht_thema_garde.sql",
  "20261125100000_tagesbericht_datenschutz.sql", "20261125110000_tagesbericht_aufbewahrung.sql",
  "20261125120000_tagesbericht_kein_40001.sql"];
const LERNEN = "20261125230000_tagesbericht_lernen.sql";
const G1 = "20261125260000_tagesbericht_auftrag.sql";
const G1A = "20261125340000_tagesbericht_auftrag_auskunft.sql";
const F2A = "20261125350000_tagesbericht_auskunft_vorschlag.sql";
/** La vraie chaîne, en fixtures, md5 épinglés (les mêmes que purge-ablauf). */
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

const uid = (i) => `00000000-0000-4000-8000-0000114200${String(i).padStart(2, "0")}`;
const K = Object.freeze({
  gf:   { sub: uid(1), email: "leitung-a@tbaa.test", role: "disposition", drole: "chefin",     name: "Leitung A", aktiv: true },
  bea:  { sub: uid(2), email: "person-b@tbaa.test",  role: "disposition", drole: "verwaltung", name: "Person B",  aktiv: true },
});

// ---- les dossiers (grenze 01.01.2027, jour de Berlin) — ceux de purge-ablauf ----
const FF = (teil) => `funktion_folge:${teil}`;
const A = {
  vorTag:     FF("monat:vor-tag"),      // fin = tâche de la dernière étape, 31.12.2026 23:30 Berlin → effacé
  grenzTag:   FF("monat:grenz-tag"),    // fin = 01.01.2027 00:30 Berlin → gardé (jour de la limite)
  nachTag:    FF("monat:nach-tag"),     // fin = 02.01.2027 → gardé
  aufgabeNeu: FF("monat:aufgabe-neu"),  // fin portée par la tâche de la dernière étape (01.03.2027) → gardé
  offenAlt:   FF("monat:offen-alt"),    // OUVERT, dernière étape datée 01.05.2026 → effacé
  offenNeu:   FF("monat:offen-neu"),    // OUVERT, sa tâche en cours touchée le 01.02.2027 → gardé
  abgebr:     FF("monat:abgebrochen"),  // interrompu le 01.10.2026 → effacé
  nurBeginn:  FF("monat:nur-beginn"),   // aucun fait daté que son début (01.05.2026) → effacé
  fremdAlt:   FF("quartal:fremd-alt"),  // ouvert par une AUTRE personne, fini en mars 2026 → effacé
  fremdNeu:   FF("quartal:fremd-neu"),  // ouvert par une AUTRE personne, fini en février 2027 → gardé
  kaputt:     FF("monat:kaputt"),       // une date illisible → GARDÉ
};
const WEG = [A.vorTag, A.offenAlt, A.abgebr, A.nurBeginn, A.fremdAlt];
const BLEIBT = [A.grenzTag, A.nachTag, A.aufgabeNeu, A.offenNeu, A.fremdNeu, A.kaputt];
// les voisins dans state:ketten : d'autres chaînes, anciennes, jamais touchées
const FREMD = [
  { id: "abwesenheit:w-2026-10_a_1_0:x", kette: "abwesenheit", kontext: { sid: "w" }, schritte: [], abgebrochen: null,
    eroeffnetAm: "2026-01-05T08:00:00.000Z", geaendertAm: "2026-01-06T08:00:00.000Z" },
  { id: "baustellenende:banc-baustelle", kette: "baustellenende", kontext: {}, schritte: [{ code: "abschluss", stand: "erledigt", am: "2026-02-01T08:00:00.000Z" }],
    abgebrochen: null, eroeffnetAm: "2026-01-10T08:00:00.000Z", geaendertAm: "2026-02-01T08:00:00.000Z" },
  { id: "ohne-praefix", kette: "funktion_folge", kontext: {}, schritte: [], abgebrochen: null,
    eroeffnetAm: "2026-01-10T08:00:00.000Z", geaendertAm: "2026-01-10T08:00:00.000Z" },
];

const schritt = (nr, am) => ({ code: `folge_${nr}`, stand: "erledigt", am, rang: nr * 2,
  freigabe: { von: "Leitung A", rolle: "chefin", am, rang: nr * 2 - 1, sammel: false } });
function dossier(id, { beginn, schritte = [], abgebrochen = null, geaendert = null, von = "Leitung A" }) {
  return {
    id, kette: "funktion_folge",
    kontext: { folge: { modell: { id: id.split(":")[1], name: "Banc" }, schritte: [
      { nr: 1, funktion_id: "tank", titel: "Schritt eins", frist_werktage: 2 },
      { nr: 2, funktion_id: "kasse", titel: "Schritt zwei", frist_werktage: 2 }] } },
    basis: null,
    schritte: schritte.map((am, i) => schritt(i + 1, am)),
    abgebrochen, eroeffnetAm: beginn, eroeffnetVon: von, eroeffnetRolle: "chefin", geaendertAm: geaendert,
  };
}
const aufgabe = (dossierId, nr, status, { erledigtAm = null, updatedAt, besitzer = K.bea.sub }) => ({
  id: `kette:${dossierId}:folge_${nr}`, titel: `Schritt ${nr}`, besitzerId: besitzer, status, quelle: "zugewiesen",
  refTabelle: "ketten", refId: dossierId, erledigtAm, createdAt: updatedAt, updatedAt,
});

const KETTEN = [
  FREMD[0],
  dossier(A.vorTag, { beginn: "2026-11-02T08:00:00.000Z", schritte: ["2026-11-02T08:00:00.000Z", "2026-11-20T08:00:00.000Z"], geaendert: "2026-11-20T08:00:00.000Z" }),
  dossier(A.grenzTag, { beginn: "2026-11-02T08:00:00.000Z", schritte: ["2026-11-02T08:00:00.000Z", "2026-11-20T08:00:00.000Z"], geaendert: "2026-11-20T08:00:00.000Z" }),
  dossier(A.nachTag, { beginn: "2026-11-02T08:00:00.000Z", schritte: ["2026-11-02T08:00:00.000Z", "2026-11-20T08:00:00.000Z"], geaendert: "2026-11-20T08:00:00.000Z" }),
  FREMD[1],
  dossier(A.aufgabeNeu, { beginn: "2026-06-01T08:00:00.000Z", schritte: ["2026-06-01T08:00:00.000Z", "2026-06-10T08:00:00.000Z"], geaendert: "2026-06-10T08:00:00.000Z" }),
  dossier(A.offenAlt, { beginn: "2026-04-01T08:00:00.000Z", schritte: ["2026-04-01T08:00:00.000Z"], geaendert: "2026-04-15T08:00:00.000Z" }),
  dossier(A.offenNeu, { beginn: "2026-06-01T08:00:00.000Z", schritte: ["2026-06-01T08:00:00.000Z"], geaendert: "2026-06-01T08:00:00.000Z" }),
  dossier(A.abgebr, { beginn: "2026-09-01T08:00:00.000Z", schritte: ["2026-09-01T08:00:00.000Z"], geaendert: "2026-10-01T08:00:00.000Z",
    abgebrochen: { am: "2026-10-01T08:00:00.000Z", von: "Leitung A", rolle: "chefin", grund: "Banc" } }),
  dossier(A.nurBeginn, { beginn: "2026-05-01T08:00:00.000Z" }),
  FREMD[2],
  dossier(A.fremdAlt, { beginn: "2026-02-01T08:00:00.000Z", schritte: ["2026-02-01T08:00:00.000Z", "2026-03-01T08:00:00.000Z"], geaendert: "2026-03-01T08:00:00.000Z", von: "Person B" }),
  dossier(A.fremdNeu, { beginn: "2026-12-01T08:00:00.000Z", schritte: ["2026-12-01T08:00:00.000Z", "2027-01-20T08:00:00.000Z"], geaendert: "2027-01-20T08:00:00.000Z", von: "Person B" }),
  { ...dossier(A.kaputt, { beginn: "2026-02-01T08:00:00.000Z" }), geaendertAm: "kein Datum" },
];
// les tâches, mêlées, dans un ordre qui n'est pas celui des dossiers
const TODOS = [
  { id: "eigene-aufgabe-1", titel: "Banc", status: "offen", erledigtAm: null, updatedAt: "2026-01-01T08:00:00.000Z" },
  aufgabe(A.vorTag, 1, "erledigt", { erledigtAm: "2026-11-19T08:00:00.000Z", updatedAt: "2026-11-19T08:00:00.000Z" }),
  aufgabe(A.grenzTag, 2, "geprueft", { erledigtAm: "2026-12-31T23:30:00.000Z", updatedAt: "2026-12-31T23:30:00.000Z" }),
  aufgabe(A.vorTag, 2, "erledigt", { erledigtAm: "2026-12-31T22:30:00.000Z", updatedAt: "2026-12-31T22:30:00.000Z" }),
  aufgabe(A.nachTag, 2, "erledigt", { erledigtAm: "2027-01-02T10:00:00.000Z", updatedAt: "2027-01-02T10:00:00.000Z" }),
  aufgabe(A.aufgabeNeu, 2, "erledigt", { erledigtAm: "2027-03-01T10:00:00.000Z", updatedAt: "2027-03-01T10:00:00.000Z" }),
  aufgabe(A.offenAlt, 1, "erledigt", { erledigtAm: "2026-04-20T08:00:00.000Z", updatedAt: "2026-04-20T08:00:00.000Z" }),
  // une tâche de chaîne d'une AUTRE chaîne, ancienne : jamais touchée
  { id: "kette:abwesenheit:w-2026-10_a_1_0:x:ersatz", titel: "Banc", status: "erledigt", refTabelle: "ketten",
    refId: "abwesenheit:w-2026-10_a_1_0:x", erledigtAm: "2026-01-06T08:00:00.000Z", updatedAt: "2026-01-06T08:00:00.000Z" },
  aufgabe(A.offenAlt, 2, "in_arbeit", { updatedAt: "2026-05-01T08:00:00.000Z" }),
  aufgabe(A.offenNeu, 2, "in_arbeit", { updatedAt: "2027-02-01T08:00:00.000Z" }),
  aufgabe(A.abgebr, 1, "storniert", { updatedAt: "2026-10-01T08:00:00.000Z" }),
  aufgabe(A.fremdAlt, 1, "erledigt", { erledigtAm: "2026-02-15T08:00:00.000Z", updatedAt: "2026-02-15T08:00:00.000Z", besitzer: K.gf.sub }),
  aufgabe(A.fremdAlt, 2, "geprueft", { erledigtAm: "2026-03-01T08:00:00.000Z", updatedAt: "2026-03-01T08:00:00.000Z", besitzer: K.gf.sub }),
  aufgabe(A.fremdNeu, 2, "erledigt", { erledigtAm: "2027-02-01T10:00:00.000Z", updatedAt: "2027-02-01T10:00:00.000Z", besitzer: K.gf.sub }),
  // ni étape ni dossier effacé : un suffixe non numérique, un préfixe d'un autre dossier, un lien par refId seul
  { id: `kette:${A.vorTag}:folge_x`, titel: "Banc", status: "erledigt", erledigtAm: "2026-01-01T08:00:00.000Z", updatedAt: "2026-01-01T08:00:00.000Z" },
  { id: `kette:${A.vorTag}-zwei:folge_1`, titel: "Banc", status: "erledigt", erledigtAm: "2026-01-01T08:00:00.000Z", updatedAt: "2026-01-01T08:00:00.000Z" },
  { id: "eigene-aufgabe-2", titel: "Banc", status: "erledigt", refTabelle: "ketten", refId: A.vorTag, erledigtAm: "2026-01-01T08:00:00.000Z", updatedAt: "2026-01-01T08:00:00.000Z" },
  "keine Aufgabe",
];
const KOORD_OBJ = { todos: TODOS, ziele: [{ id: "ziel-1", titel: "Banc" }], berichte: [{ id: "bericht-1", text: "Banc" }],
  entscheidungen: [], entscheidungAufschuebe: [], faktenVerlauf: [] };
const KOORD = JSON.stringify(KOORD_OBJ);
const istWeg = (t) => !!t && typeof t === "object" && WEG.some((d) => new RegExp(`^kette:${d.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}:folge_[0-9]+$`).test(t.id));
const TODOS_WEG = TODOS.filter(istWeg);
const TODOS_BLEIBT = TODOS.filter((t) => !istWeg(t));
const istAblaufAufgabe = (t) => !!t && typeof t === "object" && /^kette:funktion_folge:.*:folge_[0-9]+$/.test(t.id);

// ---- le client (démo) : R2 ----
const FN = [{ id: "tank", name: "Tank" }, { id: "ln", name: "Leistungsnachweise" }, { id: "lohn", name: "Lohn" }];
const s = (nr, funktion_id, titel, frist_werktage = 2) => ({ nr, funktion_id, titel, frist_werktage });
const MODELL = { id: "monatsabschluss", name: "Monatsabschluss", version: 1, archiviert: false,
  schritte: [s(1, "tank", "Tankbelege abschließen"), s(2, "ln", "LN prüfen", 1), s(3, "lohn", "Unterlagen an Lohn", 3)] };
const D = "funktion_folge:monatsabschluss:kw_48";
const GF = { name: "Gabi Gerlach", drole: "chefin", kontoId: "u-gf" };
const BEA = { name: "Bea Berg", drole: "verwaltung", kontoId: "u-bea" };
const AN = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an" };

let db, ohne410, ohne410Pro, m410, m420, rot;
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
const md5 = (t) => crypto.createHash("md5").update(t).digest("hex");
const lies = (p) => fs.readFileSync(p, "utf8");
const fixSpielen = (k) => db.exec(ohneSupabaseExtension(lies(path.join(FIX, KETTE[k][0]))));
const roh = (p) => db.exec(ohneSupabaseExtension(lies(p)));
const prosrc = () => eins(`select md5(prosrc) m, proacl::text acl from pg_proc where oid = to_regprocedure('${F}')`);
const protokolle = async () => (await eins("select count(*)::int n from public.tagesbericht_loeschprotokoll")).n;
const zustand = (key) => eins("select value, version from public.app_state where key = $1", [key]);
const kettenListe = async () => JSON.parse((await zustand("state:ketten")).value);
const koord = async () => JSON.parse((await zustand("state:koordination")).value);
const setzen = (key, value, version = 7) => q(`insert into public.app_state (key, value, version) values ($1, $2, $3)
  on conflict (key) do update set value = excluded.value, version = excluded.version`, [key, value, version]);
const block = (sql) => sql.slice(sql.indexOf("create or replace function public.tagesbericht_aufbewahrung_purgen("));
const koerper = (sql) => { const b = block(sql); return b.slice(0, b.indexOf("\n$$;\n") + 4); };
const lockListe = (b) => b.slice(b.indexOf("lock table"), b.indexOf("in share row exclusive mode"))
  .match(/public\.(tagesbericht_\w+)/g).map((x) => x.slice(7));
const deleteListe = (b) => [...b.matchAll(/delete from public\.(tagesbericht_\w+)/g)].map((m) => m[1]);
const grants = (t) => t.replace(/--[^\n]*/g, "").match(/^(revoke|grant)[^\n]*aufbewahrung_purgen[^\n]*/gim);
const nur = (a, b) => { const st = new Set(b); return a.filter((z) => !st.has(z)); };
const ohne = (z, ...k) => { const r = { ...z }; for (const x of k) delete r[x]; return r; };

async function daten() {
  await setzen("state:ketten", JSON.stringify(KETTEN));
  await setzen("state:koordination", KOORD);
  await setzen("state:lehren", JSON.stringify([{ id: "lehre-1", text: "Banc", am: "2026-01-01T08:00:00.000Z" }]));
}

/** Un réel dans une transaction annulée : le monde reste. */
async function realImRollback(vorbereiten = async () => {}) {
  await db.exec("begin");
  try {
    await schalter({ [LOESCHEN]: "an" });
    await vorbereiten();
    const vorKoord = await zustand("state:koordination");
    let real = null;
    const m = await meldung((async () => { real = await purgen("dienst", HEUTE, true); })());
    return { meldung: m, real, ketten: await zustand("state:ketten"), koord: await zustand("state:koordination"), vorKoord };
  } finally { await db.exec("rollback"); }
}

/** R2 : la GF lance « Monatsabschluss / KW 48 », l'étape 1 est faite ; la purge (serveur, transaction annulée) ;
 *  puis la GF relance le même modèle avec le même anlass. → ce que la relance trouve. */
async function r2Lauf() {
  const uhr = (iso) => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(iso)); };
  setDemo(true);
  try {
    for (const k of Object.keys(MEM)) delete MEM[k];
    _resetDemo();
    _bancEmpfaengerSetzen(async (f) => ({ funktion_id: f, besetzt: true, empfaenger: [{ tank: "u-bea", ln: "u-carl", lohn: "u-dora" }[f]] }));
    schalterLeserSetzen(() => AN);
    uhr("2026-11-20T08:00:00.000Z");
    try {
      setVerlaufAkteur({ name: GF.name, drole: GF.drole });
      const start = await G.starten({ modell: MODELL, funktionen: FN, anlass: "KW 48", ich: GF });
      expect(start.kette && start.kette.id).toBe(D);
      setVerlaufAkteur({ name: BEA.name, drole: BEA.drole });
      await G.weitergeben({ aufgabeId: folgeAufgabeId(D, 1), ich: BEA, heute: "2026-11-20", mitWeitergabe: false });
    } finally { vi.useRealTimers(); }
    const vorTodos = (await todoRepository.uebersicht()).todos;
    expect(vorTodos.find((t) => t.id === folgeAufgabeId(D, 1)).status).toBe("erledigt");
    // le serveur : la purge au réel, sur ces deux clés (une tâche étrangère en plus), puis annulée
    const ketten = JSON.stringify(MEM["state:ketten"]);
    const koordWert = JSON.stringify({ ...MEM["state:koordination"],
      todos: [...MEM["state:koordination"].todos, { id: "eigene-aufgabe-r2", titel: "Banc", status: "offen", updatedAt: "2026-11-20T08:00:00.000Z" }] });
    const p = await realImRollback(async () => { await setzen("state:ketten", ketten); await setzen("state:koordination", koordWert); });
    expect(p.meldung).toBe("ok");
    MEM["state:ketten"] = JSON.parse(p.ketten.value);
    MEM["state:koordination"] = JSON.parse(p.koord.value);
    const nachPurge = { ketten: MEM["state:ketten"].map((k) => k.id), todos: MEM["state:koordination"].todos.map((t) => t.id),
      geloescht: p.real.geloescht };
    // la relance, après la purge
    uhr("2030-03-18T08:00:00.000Z");
    let lauf;
    try {
      setVerlaufAkteur({ name: GF.name, drole: GF.drole });
      lauf = await G.starten({ modell: MODELL, funktionen: FN, anlass: "KW 48", ich: GF });
    } finally { vi.useRealTimers(); }
    const todos = (await todoRepository.uebersicht()).todos;
    const kette = await KR.holen(D);
    return { nachPurge, lauf: { art: lauf.art, refus: lauf.refus ? lauf.refus.code : null, schonDa: !!(lauf.ergebnis && lauf.ergebnis.schonDa) },
      t1: todos.find((t) => t.id === folgeAufgabeId(D, 1)) || null,
      zahl: todos.filter((t) => String(t.id).startsWith(`kette:${D}:`)).length,
      lage: folgeLage(kette, todos).map((z) => z.stand), eigene: todos.some((t) => t.id === "eigene-aufgabe-r2") };
  } finally {
    setVerlaufAkteur(null); schalterLeserSetzen(null); _bancEmpfaengerSetzen(null);
    for (const k of Object.keys(MEM)) delete MEM[k];
    setDemo(false);
  }
}

beforeAll(async () => {
  for (const f of [M360, M370, M390, M410, M420]) expect(migrationsListe()).toContain(f);
  const OHNE = [...DAVOR, LERNEN, G1, G1A, F2A, M360, M370, "20261125380000_tagesbericht_auskunft_zielgespraech.sql", M390, M410, M420];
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
  // (e) 420000 SANS 410000 : P0001, la purge de 390000 reste
  const vor = await prosrc();
  ohne410 = await meldung(roh(MIG(M420)));
  ohne410Pro = [vor, await prosrc()];
  await spielen(db, M410);
  m410 = await prosrc();

  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$;`);
  await q("select set_config('tb.heute', $1, false)", [HEUTE]);
  await daten();

  // ROUGE : avec 410000 seule, les dossiers partent et leurs tâches restent ; la relance trouve la vieille tâche
  rot = { blanc: await purgen("dienst"), haupt: await realImRollback(), r2: await r2Lauf() };

  await spielen(db, M420);
  m420 = await prosrc();
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("Tagesbericht · purge Q5 · G2b : les tâches des étapes des Abläufe purgés (420000)", () => {
  it("⓪ les fixtures sont la vraie chaîne (md5 épinglés) ; le banc a ses tâches à effacer et à garder", () => {
    for (const [f, m] of Object.values(KETTE)) expect(md5(lies(path.join(FIX, f))).slice(0, 12), f).toBe(m);
    expect(TODOS_WEG.map((t) => t.id).sort()).toEqual([
      folgeAufgabeId(A.abgebr, 1), folgeAufgabeId(A.fremdAlt, 1), folgeAufgabeId(A.fremdAlt, 2),
      folgeAufgabeId(A.offenAlt, 1), folgeAufgabeId(A.offenAlt, 2), folgeAufgabeId(A.vorTag, 1), folgeAufgabeId(A.vorTag, 2)].sort());
    expect(TODOS_BLEIBT.length).toBe(TODOS.length - 7);
  });

  it("(e) garde : 420000 sans 410000 → P0001 ; la purge d'avant reste ; ACL inchangée", () => {
    expect(ohne410).toMatch(/^P0001 Ablauf-Purge \(20261125410000_tagesbericht_purge_ablauf\) doit être posée avant 20261125420000/);
    expect(ohne410Pro[1]).toEqual(ohne410Pro[0]);
    expect(m420.m).not.toBe(m410.m);
    expect(m420.acl, "ACL inchangée").toBe(m410.acl);
  });

  it("ROUGE (410000 seule) : les dossiers échus partent, leurs tâches restent ; la relance trouve la vieille tâche (R2)", () => {
    expect(rot.blanc.faellig).not.toHaveProperty(AUF);
    expect(rot.haupt.meldung).toBe("ok");
    expect(rot.haupt.real.geloescht[AB]).toBe(WEG.length);
    expect(JSON.parse(rot.haupt.koord.value)).toEqual(KOORD_OBJ);
    expect(rot.haupt.koord.version).toEqual(rot.haupt.vorKoord.version);
    // R2 : le dossier est parti, sa tâche d'étape 1 est restée ; la relance la voit « schonDa », faite
    expect(rot.r2.nachPurge.ketten).toEqual([]);
    expect(rot.r2.nachPurge.todos).toContain(folgeAufgabeId(D, 1));
    expect(rot.r2.t1.status).toBe("erledigt");
    expect(rot.r2.lauf.schonDa).toBe(true);
    expect(rot.r2.lage, "le prédécesseur passe pour fait").toEqual(["erledigt", "wartet", "spaeter"]);
  });

  it("(ii) à blanc : le compte juste ; 0 écriture ; state:koordination et state:ketten inchangées, version comprise", async () => {
    await schalter({ [LOESCHEN]: "an" });
    const vorK = await zustand("state:ketten");
    const vorKoord = await zustand("state:koordination");
    const p = await protokolle();
    const blanc = await purgen("dienst");
    expect(blanc.ausgefuehrt).toBe(false);
    expect(blanc.vorher[AUF], "toutes les tâches d'étape d'Ablauf").toBe(TODOS.filter(istAblaufAufgabe).length);
    expect(blanc.faellig[AUF], "celles des dossiers échus").toBe(TODOS_WEG.length);
    expect(blanc.faellig[AB]).toBe(WEG.length);
    expect(blanc.geloescht[AUF]).toBe(0);
    expect(blanc.nachher).toEqual(blanc.vorher);
    expect(Object.keys(blanc.vorher)).toHaveLength(18);
    expect(ohne(blanc.vorher, AUF)).toEqual(rot.blanc.vorher);
    expect(ohne(blanc.faellig, AUF)).toEqual(rot.blanc.faellig);
    expect(await zustand("state:koordination")).toEqual(vorKoord);
    expect(await zustand("state:ketten")).toEqual(vorK);
    expect(await protokolle()).toBe(p + 1);
    await schalter({});
  });

  it("(i) au réel : les tâches des dossiers échus partent ; les autres restent, dans le même ordre ; une version de plus", async () => {
    await schalter({});
    for (const wer of ["gf", null]) expect(await code(purgen(wer, HEUTE, true)), String(wer)).toBe("42501");
    expect(await code(purgen("dienst", HEUTE, true)), "sans la clé").toBe("42501");
    expect(await zustand("state:koordination"), "refusé : rien écrit").toMatchObject({ value: KOORD });
    await schalter({ [LOESCHEN]: "an" });
    const p = await protokolle();
    const vorKoord = await zustand("state:koordination");
    const vorK = await zustand("state:ketten");
    const vorLehren = await zustand("state:lehren");
    const real = await purgen("dienst", HEUTE, true);
    expect(real.ausgefuehrt).toBe(true);
    expect(real.geloescht).toEqual(real.faellig);
    for (const t of Object.keys(real.vorher)) expect(real.vorher[t] - real.geloescht[t], t).toBe(real.nachher[t]);
    expect(real.geloescht[AUF]).toBe(TODOS_WEG.length);
    expect(real.nachher[AUF]).toBe(TODOS.filter(istAblaufAufgabe).length - TODOS_WEG.length);
    expect(ohne(real.geloescht, AUF)).toEqual(rot.haupt.real.geloescht);
    // state:koordination : égalité PROFONDE — les tâches gardées dans leur ordre, les autres parts telles quelles
    const nach = await zustand("state:koordination");
    expect(JSON.parse(nach.value)).toEqual({ ...KOORD_OBJ, todos: TODOS_BLEIBT });
    expect(Number(nach.version)).toBe(Number(vorKoord.version) + 1);
    for (const t of TODOS_WEG) expect(JSON.parse(nach.value).todos.map((x) => x && x.id), t.id).not.toContain(t.id);
    // (vi) state:ketten : comme 410000 — les dossiers échus partent, les autres chaînes réécrites À L'IDENTIQUE
    const liste = await kettenListe();
    expect(liste).toEqual(KETTEN.filter((k) => !WEG.includes(k.id)));
    for (const f of FREMD) expect(liste, f.id).toContainEqual(f);
    expect(Number((await zustand("state:ketten")).version)).toBe(Number(vorK.version) + 1);
    expect(await zustand("state:lehren")).toEqual(vorLehren);
    expect(await protokolle()).toBe(p + 1);
    const z = (await eins("select zahlen from public.tagesbericht_loeschprotokoll order by am desc limit 1")).zahlen;
    expect(z.geloescht[AUF]).toBe(TODOS_WEG.length);
    expect(JSON.stringify(z), "des nombres seulement").not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-|Banc|funktion_folge:|kette:|Leitung|Person|folge_/);
    // rejeu : rien de plus, aucune des deux clés réécrite
    const zwei = await purgen("dienst", HEUTE, true);
    expect(Object.values(zwei.geloescht).every((n) => n === 0)).toBe(true);
    expect(await zustand("state:koordination")).toEqual(nach);
    await schalter({});
  });

  it("(v) bord : les tâches des dossiers NON échus restent (jour de la limite, lendemain, fin portée par la tâche, ouvert récent)", async () => {
    const k = JSON.parse((await zustand("state:koordination")).value);
    for (const d of BLEIBT) {
      for (const t of TODOS.filter((x) => x && x.refId === d)) expect(k.todos, t.id).toContainEqual(t);
    }
    // un id de dossier qu'une entrée GARDÉE porte encore (doublon, l'une échue, l'autre non) : ses tâches restent
    const doppelt = FF("monat:doppelt");
    const alt = dossier(doppelt, { beginn: "2026-02-01T08:00:00.000Z", schritte: ["2026-02-01T08:00:00.000Z"], geaendert: "2026-02-01T08:00:00.000Z" });
    const neu = { ...alt, geaendertAm: "2027-06-01T08:00:00.000Z" };
    const tAlt = aufgabe(doppelt, 1, "erledigt", { erledigtAm: "2026-02-02T08:00:00.000Z", updatedAt: "2026-02-02T08:00:00.000Z" });
    const z = await realImRollback(async () => {
      await setzen("state:ketten", JSON.stringify([alt, neu]));
      await setzen("state:koordination", JSON.stringify({ todos: [tAlt] }));
    });
    expect(z.meldung).toBe("ok");
    expect(z.real.geloescht[AB], "l'entrée échue part (410000)").toBe(1);
    expect(z.real.geloescht[AUF], "la tâche reste : l'id vit encore").toBe(0);
    expect(JSON.parse(z.koord.value)).toEqual({ todos: [tAlt] });
    expect(z.koord.version).toEqual(z.vorKoord.version);
  });

  it("(iii) R2 fermé : relancer le même modèle et le même anlass après la purge crée une tâche NEUVE à l'étape 1", async () => {
    const r = await r2Lauf();
    expect(r.nachPurge.ketten).toEqual([]);
    expect(r.nachPurge.todos, "les tâches du dossier sont parties avec lui ; l'autre tâche reste").toEqual(["eigene-aufgabe-r2"]);
    expect(r.nachPurge.geloescht[AUF]).toBe(1);
    expect(r.eigene).toBe(true);
    expect(r.lauf.schonDa).toBe(false);
    expect(r.lauf.art).toBe("erledigt");
    expect(r.t1).toMatchObject({ status: "zugewiesen", besitzerId: "u-bea", refId: D, deadline: "2030-03-20" });
    expect(r.zahl).toBe(1);
    expect(r.lage, "l'étape 1 est ouverte, rien ne passe pour fait").toEqual(["offen", "spaeter", "spaeter"]);
  });

  it("(iv) state:koordination absente, vide, illisible, todos null, sans todos : 0 tâche effacée, aucune erreur ; state:ketten illisible : rien", async () => {
    const faelle = {
      absente: async () => { await q("delete from public.app_state where key = 'state:koordination'"); },
      vide: async () => { await setzen("state:koordination", ""); },
      illisible: async () => { await setzen("state:koordination", "kein json {"); },
      "todos null": async () => { await setzen("state:koordination", JSON.stringify({ ...KOORD_OBJ, todos: null })); },
      "sans todos": async () => { await setzen("state:koordination", JSON.stringify({ ziele: [] })); },
      "todos objet": async () => { await setzen("state:koordination", JSON.stringify({ todos: { a: 1 } })); },
      tableau: async () => { await setzen("state:koordination", JSON.stringify(TODOS)); },
    };
    for (const [n, vorbereiten] of Object.entries(faelle)) {
      const z = await realImRollback(vorbereiten);
      expect(z.meldung, n).toBe("ok");
      expect(z.real.geloescht[AUF], n).toBe(0);
      expect(z.real.vorher[AUF], n).toBe(0);
      expect(z.koord, n).toEqual(z.vorKoord);
    }
    // ketten illisible : ni dossier ni tâche
    const k = await realImRollback(async () => { await setzen("state:ketten", "kaputt ["); });
    expect(k.meldung).toBe("ok");
    expect(k.real.geloescht[AB]).toBe(0);
    expect(k.real.geloescht[AUF]).toBe(0);
    expect(k.real.faellig[AUF]).toBe(0);
    expect(k.koord).toEqual(k.vorKoord);
    // à blanc, même chose
    for (const vorbereiten of Object.values(faelle)) {
      await db.exec("begin");
      await vorbereiten();
      const b = await purgen("dienst");
      expect(b.faellig[AUF]).toBe(0);
      await db.exec("rollback");
    }
  });

  it("(f) le texte : le corps de 410000 MOT POUR MOT (ordre gardé) ; LOCK = DELETE ; deux écritures d'app_state sous leur version ; droits", async () => {
    const b410 = koerper(lies(MIG(M410)));
    const b420 = koerper(lies(MIG(M420)));
    expect(nur(b410.split("\n"), b420.split("\n")), "aucune ligne de 410000 ne sort").toEqual([]);
    const z420 = b420.split("\n"); let j = 0;
    for (const z of b410.split("\n")) { j = z420.indexOf(z, j); expect(j, z).toBeGreaterThanOrEqual(0); j += 1; }
    expect(lockListe(b420)).toEqual(lockListe(b410));
    expect(deleteListe(b420)).toEqual(deleteListe(b410));
    const t = lies(MIG(M420)); const nu = t.replace(/--[^\n]*/g, "");
    const ecr = [...nu.matchAll(/(update|insert into|delete from)\s+public\.app_state\b[\s\S]*?;/g)].map((m) => m[0]);
    expect(ecr).toHaveLength(2);
    expect(ecr[0]).toMatch(/^update public\.app_state[\s\S]*where key = 'state:ketten' and version is not distinct from v_ketten\.version;$/);
    expect(ecr[1]).toMatch(/^update public\.app_state[\s\S]*where key = 'state:koordination' and version is not distinct from v_kver;$/);
    expect(nu.match(/errcode = 'PT409'/g)).toHaveLength(2);
    expect(nu).toMatch(/select a\.version into v_kver from public\.app_state a where a\.key = 'state:koordination' for update;/);
    // l'écriture de state:koordination vit dans la branche du réel, après les comptes
    const aus = b420.indexOf("  if aus then\n    -- EXCEPTION NOMMÉE");
    expect(aus).toBeGreaterThan(0);
    expect(b420.indexOf("where key = 'state:koordination' and version")).toBeGreaterThan(aus);
    expect(grants(t), "les droits de 410000 mot pour mot").toEqual(grants(lies(MIG(M410))));
    expect(nu.match(/create or replace function/g), "une seule fonction").toHaveLength(1);
    expect(nu).not.toMatch(/\bto\s+(anon|public)\b|grant all|40001|\btruncate\b|\bdrop\b|alter\s+table|create\s+table/i);
    expect(nu).not.toMatch(/lohn|urlaub|abwesenheit|zeitbefund|stundenzettel/i);
    expect(nu).toMatch(/^\s*do \$garde\$[\s\S]*'tagesbericht_ablauf_dossiers'[\s\S]*errcode = 'P0001'[\s\S]*\$garde\$;/);
    expect(await eins(`select has_function_privilege('anon', '${F}', 'execute') anon,
      has_function_privilege('authenticated', '${F}', 'execute') auth,
      has_function_privilege('service_role', '${F}', 'execute') dienst,
      (select proconfig from pg_proc where oid = '${F}'::regprocedure) cfg,
      (select prosecdef from pg_proc where oid = '${F}'::regprocedure) def`))
      .toEqual({ anon: false, auth: false, dienst: true, cfg: ['search_path=""'], def: true });
    expect((await eins(`select obj_description('${F}'::regprocedure, 'pg_proc') c`)).c).toMatch(/G2b 20261125420000/);
  });

  it("(g) aller → retour (md5 du prosrc + ACL, à l'octet) → re-aller", async () => {
    expect(block(lies(INV420)), "l'inverse de 420000 porte le bloc de 410000 à l'octet").toBe(block(lies(MIG(M410))));
    await roh(INV420);
    expect(await prosrc(), "retour : 410000 à l'octet").toEqual(m410);
    await roh(INV420);
    expect(await prosrc()).toEqual(m410);
    expect((await eins(`select obj_description('${F}'::regprocedure, 'pg_proc') c`)).c).not.toMatch(/G2b/);
    await schalter({ [LOESCHEN]: "an" });
    expect(Object.keys((await purgen("dienst")).vorher)).toHaveLength(17);
    await spielen(db, M420);
    await spielen(db, M420);
    expect(await prosrc(), "re-aller").toEqual(m420);
    expect(Object.keys((await purgen("dienst")).vorher)).toHaveLength(18);
    await schalter({});
  });
});
