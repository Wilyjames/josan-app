// ============================================================
//  TAGESBERICHT · PURGE Q5 — G2, les Abläufe (20261125410000) sous un vrai Postgres (PGlite).
//  Décision du propriétaire : un Ablauf (dossier `funktion_folge` du blob partagé app_state['state:ketten']) est
//  effacé 3 ans après la FIN DU DÉROULÉ, comme les autres données du Tagesbericht (« < grenze », la règle de R4).
//  FIN = le dernier fait daté de l'Ablauf (interruption, écritures du dossier, relais et oui des étapes, tâches des
//  étapes dans state:koordination) ; à défaut, le début (eroeffnetAm). Jour de Berlin.
//  Le monde : celui de purge-fenster-offen (toutes les migrations ; la CHAÎNE RÉELLE en FIXTURES, md5 épinglés), puis
//  360000, 370000 et 390000 (posées), puis la nôtre.
//  Le jour de Berlin est FIXÉ (public.tagesbericht_heute() relit `tb.heute`) : 15.03.2030 → grenze 01.01.2027.
//  Données INVENTÉES, rôles seulement.
//   (e) la garde : 410000 sans 390000 → P0001 ; la purge d'avant reste
//   ROUGE : sans 410000, les Abläufe échus restent dans state:ketten (à blanc et au réel)
//   (d) à blanc : rien n'est écrit ; faellig compte les Abläufe échus
//   (a) au réel : aux bords (veille / jour / lendemain de la limite, en heure de Berlin), ouvert, interrompu, d'une
//       autre personne, fin portée par la tâche ; les autres chaînes, les autres clés, les tâches et les 16 tables
//       restent comme avant
//   (b) state:koordination illisible : aucun Ablauf effacé ; une date illisible : ce dossier gardé
//   (f) le texte : le corps de 390000 MOT POUR MOT (rien n'en sort) ; LOCK = DELETE ; droits ; jamais 40001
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
const MIG = (f) => path.join(ROOT, "supabase", "migrations", f);
const INV410 = path.join(ROOT, "supabase", "rollback", "20261125410000_tagesbericht_purge_ablauf_inverse.sql");
const FIX = path.join(ROOT, "src", "modules", "tagesbericht", "__tests__", "fixtures");
const DAVOR = ["20261124210000_tagesbericht_basis.sql", "20261124220000_tagesbericht_import.sql",
  "20261124230000_tagesbericht_erinnerung.sql", "20261125000000_tagesbericht_thema_garde.sql",
  "20261125100000_tagesbericht_datenschutz.sql", "20261125110000_tagesbericht_aufbewahrung.sql",
  "20261125120000_tagesbericht_kein_40001.sql"];
const LERNEN = "20261125230000_tagesbericht_lernen.sql";
const G1 = "20261125260000_tagesbericht_auftrag.sql";
const G1A = "20261125340000_tagesbericht_auftrag_auskunft.sql";
const F2A = "20261125350000_tagesbericht_auskunft_vorschlag.sql";
/** La vraie chaîne, en fixtures, md5 épinglés (les mêmes que purge-fenster-offen). */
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

const uid = (i) => `00000000-0000-4000-8000-0000114100${String(i).padStart(2, "0")}`;
const K = Object.freeze({
  gf:   { sub: uid(1), email: "leitung-a@tbab.test", role: "disposition", drole: "chefin",     name: "Leitung A", aktiv: true },
  bea:  { sub: uid(2), email: "person-b@tbab.test",  role: "disposition", drole: "verwaltung", name: "Person B",  aktiv: true },
});

// ---- les dossiers (grenze 01.01.2027, jour de Berlin) ----
const FF = (teil) => `funktion_folge:${teil}`;
const A = {
  vorTag:     FF("monat:vor-tag"),      // fin = tâche de la dernière étape, 31.12.2026 23:30 Berlin (22:30Z) → effacé
  grenzTag:   FF("monat:grenz-tag"),    // fin = 01.01.2027 00:30 Berlin (31.12.2026 23:30Z) → gardé (jour de la limite)
  nachTag:    FF("monat:nach-tag"),     // fin = 02.01.2027 → gardé (lendemain)
  aufgabeNeu: FF("monat:aufgabe-neu"),  // dossier figé en 2026, la tâche de la dernière étape close le 01.03.2027 → gardé
  offenAlt:   FF("monat:offen-alt"),    // OUVERT (étape 2 en cours), dernière étape datée 01.05.2026 → effacé
  offenNeu:   FF("monat:offen-neu"),    // OUVERT, ouvert en 2026, sa tâche en cours touchée le 01.02.2027 → gardé
  abgebr:     FF("monat:abgebrochen"),  // interrompu le 01.10.2026 → effacé
  nurBeginn:  FF("monat:nur-beginn"),   // aucun fait daté que son début (01.05.2026) → effacé
  fremdAlt:   FF("quartal:fremd-alt"),  // ouvert par une AUTRE personne, fini en mars 2026 → effacé (la règle ne regarde pas qui)
  fremdNeu:   FF("quartal:fremd-neu"),  // ouvert par une AUTRE personne, fini en février 2027 → gardé
  kaputt:     FF("monat:kaputt"),       // une date illisible (ancien début) → GARDÉ (jamais effacé à tort)
};
const WEG = [A.vorTag, A.offenAlt, A.abgebr, A.nurBeginn, A.fremdAlt];
const BLEIBT = [A.grenzTag, A.nachTag, A.aufgabeNeu, A.offenNeu, A.fremdNeu, A.kaputt];
// les voisins dans state:ketten : d'autres chaînes, anciennes, jamais touchées
const FREMD = [
  { id: "abwesenheit:w-2026-10_a_1_0:x", kette: "abwesenheit", kontext: { sid: "w" }, schritte: [], abgebrochen: null,
    eroeffnetAm: "2026-01-05T08:00:00.000Z", geaendertAm: "2026-01-06T08:00:00.000Z" },
  { id: "baustellenende:banc-baustelle", kette: "baustellenende", kontext: {}, schritte: [{ code: "abschluss", stand: "erledigt", am: "2026-02-01T08:00:00.000Z" }],
    abgebrochen: null, eroeffnetAm: "2026-01-10T08:00:00.000Z", geaendertAm: "2026-02-01T08:00:00.000Z" },
  // la forme `funktion_folge` sans son préfixe d'id : pas un Ablauf, jamais touché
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
const TODOS = [
  aufgabe(A.vorTag, 1, "erledigt", { erledigtAm: "2026-11-19T08:00:00.000Z", updatedAt: "2026-11-19T08:00:00.000Z" }),
  aufgabe(A.vorTag, 2, "erledigt", { erledigtAm: "2026-12-31T22:30:00.000Z", updatedAt: "2026-12-31T22:30:00.000Z" }),
  aufgabe(A.grenzTag, 2, "geprueft", { erledigtAm: "2026-12-31T23:30:00.000Z", updatedAt: "2026-12-31T23:30:00.000Z" }),
  aufgabe(A.nachTag, 2, "erledigt", { erledigtAm: "2027-01-02T10:00:00.000Z", updatedAt: "2027-01-02T10:00:00.000Z" }),
  aufgabe(A.aufgabeNeu, 2, "erledigt", { erledigtAm: "2027-03-01T10:00:00.000Z", updatedAt: "2027-03-01T10:00:00.000Z" }),
  aufgabe(A.offenAlt, 1, "erledigt", { erledigtAm: "2026-04-20T08:00:00.000Z", updatedAt: "2026-04-20T08:00:00.000Z" }),
  aufgabe(A.offenAlt, 2, "in_arbeit", { updatedAt: "2026-05-01T08:00:00.000Z" }),
  aufgabe(A.offenNeu, 2, "in_arbeit", { updatedAt: "2027-02-01T08:00:00.000Z" }),
  aufgabe(A.fremdNeu, 2, "erledigt", { erledigtAm: "2027-02-01T10:00:00.000Z", updatedAt: "2027-02-01T10:00:00.000Z", besitzer: K.gf.sub }),
  // une tâche sans lien d'étape (id d'un autre dossier, préfixe trompeur) : ne date aucun Ablauf
  { id: `kette:${A.vorTag}:folge_x`, titel: "Banc", status: "erledigt", erledigtAm: "2029-01-01T08:00:00.000Z", updatedAt: "2029-01-01T08:00:00.000Z" },
  { id: "eigene-aufgabe-1", titel: "Banc", status: "offen", erledigtAm: null, updatedAt: "2026-01-01T08:00:00.000Z" },
];
const KOORD = JSON.stringify({ todos: TODOS, notizen: [] });
const LEHREN = JSON.stringify([{ id: "lehre-1", text: "Banc", am: "2026-01-01T08:00:00.000Z" }]);

let db, ohne390, ohne390Pro, m390, m410, rot;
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
const ids = async (t) => (await q(`select id::text v from public.${t} order by 1`)).map((r) => r.v);
const protokolle = async () => (await eins("select count(*)::int n from public.tagesbericht_loeschprotokoll")).n;
const zustand = (key) => eins("select value, version from public.app_state where key = $1", [key]);
const kettenIds = async () => JSON.parse((await zustand("state:ketten")).value).map((k) => k.id);
const block = (sql) => sql.slice(sql.indexOf("create or replace function public.tagesbericht_aufbewahrung_purgen("));
const koerper = (sql) => { const b = block(sql); return b.slice(0, b.indexOf("\n$$;\n") + 4); };
const lockListe = (b) => b.slice(b.indexOf("lock table"), b.indexOf("in share row exclusive mode"))
  .match(/public\.(tagesbericht_\w+)/g).map((x) => x.slice(7));
const deleteListe = (b) => [...b.matchAll(/delete from public\.(tagesbericht_\w+)/g)].map((m) => m[1]);
const grants = (t) => t.replace(/--[^\n]*/g, "").match(/^(revoke|grant)[^\n]*aufbewahrung_purgen[^\n]*/gim);
const nur = (a, b) => { const s = new Set(b); return a.filter((z) => !s.has(z)); };
const ohneAblauf = (z) => { const r = { ...z }; delete r[AB]; return r; };

async function daten() {
  const setzen = (key, value) => q(`insert into public.app_state (key, value, version) values ($1, $2, 7)
    on conflict (key) do update set value = excluded.value, version = 7`, [key, value]);
  await setzen("state:ketten", JSON.stringify(KETTEN));
  await setzen("state:koordination", KOORD);
  await setzen("state:lehren", LEHREN);
  // un voisin des 16 tables : une fenêtre échue (R4), qui part comme avant
  await q(`insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle) values ($1, $2, '2026-02-01', null, 'selbst')`,
    [uid(50), K.bea.sub]);
  await q(`insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle) values ($1, $2, '2027-02-01', null, 'selbst')`,
    [uid(51), K.bea.sub]);
}

beforeAll(async () => {
  for (const f of [M360, M370, M390, M410]) expect(migrationsListe()).toContain(f);
  // le monde de purge-fenster-offen : la chaîne du module hors du monde, rejouée (fixtures pour D1, B, E, E4, A+3, D4, F2)
  const OHNE = [...DAVOR, LERNEN, G1, G1A, F2A, M360, M370, "20261125380000_tagesbericht_auskunft_zielgespraech.sql", M390, M410];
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
  // (e) 410000 SANS 390000 : P0001, la purge de 370000 reste
  const vor = await prosrc();
  ohne390 = await meldung(roh(MIG(M410)));
  ohne390Pro = [vor, await prosrc()];
  await spielen(db, M390);
  m390 = await prosrc();

  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$;`);
  await q("select set_config('tb.heute', $1, false)", [HEUTE]);
  await daten();

  // ROUGE : sans 410000, aucun Ablauf n'est compté, et le réel les garde tous (transaction annulée : le monde reste)
  await schalter({ [LOESCHEN]: "an" });
  rot = { blanc: await purgen("dienst") };
  await db.exec("begin");
  rot.real = await purgen("dienst", HEUTE, true);
  rot.ketten = await kettenIds();
  await db.exec("rollback");
  await schalter({});

  await spielen(db, M410);
  m410 = await prosrc();
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("Tagesbericht · purge Q5 · G2 : les Abläufe (410000)", () => {
  it("⓪ les fixtures sont la vraie chaîne (md5 épinglés)", () => {
    for (const [f, m] of Object.values(KETTE)) expect(md5(lies(path.join(FIX, f))).slice(0, 12), f).toBe(m);
  });

  it("(e) garde : 410000 sans 390000 → P0001 ; la purge d'avant reste ; ACL inchangée", () => {
    expect(ohne390).toMatch(/^P0001 R4-Purge \(20261125390000_tagesbericht_purge_fenster_offen\) doit être posée avant 20261125410000/);
    expect(ohne390Pro[1]).toEqual(ohne390Pro[0]);
    expect(m410.m).not.toBe(m390.m);
    expect(m410.acl, "ACL inchangée").toBe(m390.acl);
  });

  it("ROUGE (sans 410000) : aucun Ablauf compté, tous gardés au réel", () => {
    expect(rot.blanc.faellig).not.toHaveProperty(AB);
    expect(rot.real.geloescht).not.toHaveProperty(AB);
    expect(rot.ketten).toEqual(KETTEN.map((k) => k.id));
    for (const id of WEG) expect(rot.ketten, id).toContain(id);
  });

  it("(d) à blanc : rien n'est écrit ; faellig compte les Abläufe échus ; les 16 tables comptent comme avant", async () => {
    await schalter({ [LOESCHEN]: "an" });
    const vorK = await zustand("state:ketten");
    const blanc = await purgen("dienst");
    expect(blanc.ausgefuehrt).toBe(false);
    expect(blanc.nachher).toEqual(blanc.vorher);
    expect(Object.values(blanc.geloescht).every((n) => n === 0)).toBe(true);
    expect(blanc.vorher[AB], "11 Abläufe, les 3 voisins non comptés").toBe(11);
    expect(blanc.faellig[AB]).toBe(WEG.length);
    expect(Object.keys(blanc.vorher)).toHaveLength(17);
    expect(ohneAblauf(blanc.vorher)).toEqual(rot.blanc.vorher);
    expect(ohneAblauf(blanc.faellig)).toEqual(rot.blanc.faellig);
    expect(await zustand("state:ketten")).toEqual(vorK);
    await schalter({});
  });

  it("(b) state:koordination illisible : aucun Ablauf effacé ; sans la clé : les dates du dossier suffisent", async () => {
    await schalter({ [LOESCHEN]: "an" });
    await db.exec("begin");
    await q("update public.app_state set value = 'kein json {' where key = 'state:koordination'");
    const kaputt = await purgen("dienst", HEUTE, true);
    expect(kaputt.vorher[AB]).toBe(11);
    expect(kaputt.geloescht[AB]).toBe(0);
    expect(await kettenIds()).toEqual(KETTEN.map((k) => k.id));
    await db.exec("rollback");
    await db.exec("begin");
    await q("delete from public.app_state where key = 'state:koordination'");
    const ohne = await purgen("dienst");
    // sans tâches : aufgabeNeu (fin portée par sa tâche) et offenNeu (tâche touchée en 2027) tombent sous la limite ;
    // grenzTag et nachTag aussi (leur fin était la tâche) — vorTag déjà échu
    expect(ohne.faellig[AB]).toBe(WEG.length + 4);
    await db.exec("rollback");
    await schalter({});
  });

  it("(a) au réel : bords, ouvert, interrompu, autre personne ; voisins intacts ; vorher/nachher ; rejeu sans effet", async () => {
    await schalter({});
    for (const wer of ["gf", null]) expect(await code(purgen(wer, HEUTE, true)), String(wer)).toBe("42501");
    expect(await code(purgen("dienst", HEUTE, true)), "sans la clé").toBe("42501");
    await schalter({ [LOESCHEN]: "an" });
    const p = await protokolle();
    const vorK = await zustand("state:ketten");
    const vorKoord = await zustand("state:koordination");
    const vorLehren = await zustand("state:lehren");
    const real = await purgen("dienst", HEUTE, true);
    expect(real.ausgefuehrt).toBe(true);
    expect(real.geloescht).toEqual(real.faellig);
    for (const t of Object.keys(real.vorher)) expect(real.vorher[t] - real.geloescht[t], t).toBe(real.nachher[t]);
    expect(real.geloescht[AB]).toBe(WEG.length);
    expect(real.nachher[AB]).toBe(BLEIBT.length);
    // les 16 tables : exactement ce que la purge d'avant effaçait (la fenêtre échue part, la récente reste)
    expect(ohneAblauf(real.geloescht)).toEqual(rot.real.geloescht);
    expect(await ids("tagesbericht_fenster")).toEqual([uid(51)]);
    // state:ketten : les Abläufe échus partent, eux seuls ; l'ordre et le contenu des autres restent
    const nach = await zustand("state:ketten");
    const liste = JSON.parse(nach.value);
    expect(liste.map((k) => k.id)).toEqual(KETTEN.map((k) => k.id).filter((id) => !WEG.includes(id)));
    expect(liste).toEqual(KETTEN.filter((k) => !WEG.includes(k.id)));
    for (const id of BLEIBT) expect(liste.map((k) => k.id), id).toContain(id);
    for (const f of FREMD) expect(liste, f.id).toContainEqual(f);
    expect(Number(nach.version)).toBe(Number(vorK.version) + 1);
    // les autres clés : à l'octet, version comprise (les tâches ne sont que lues)
    expect(await zustand("state:koordination")).toEqual(vorKoord);
    expect(await zustand("state:lehren")).toEqual(vorLehren);
    expect(await protokolle()).toBe(p + 1);
    const z = (await eins("select zahlen from public.tagesbericht_loeschprotokoll order by am desc limit 1")).zahlen;
    expect(JSON.stringify(z)).not.toMatch(/[0-9a-f]{8}-[0-9a-f]{4}-|Banc|funktion_folge:|Leitung|Person/);
    // rejeu : rien de plus, et state:ketten n'est pas réécrit
    const zwei = await purgen("dienst", HEUTE, true);
    expect(Object.values(zwei.geloescht).every((n) => n === 0)).toBe(true);
    expect(await zustand("state:ketten")).toEqual(nach);
    await schalter({});
  });

  it("(f) le texte : le corps de 390000 MOT POUR MOT (rien n'en sort) ; LOCK = DELETE ; droits ; jamais 40001", async () => {
    const b390 = koerper(lies(MIG(M390)));
    const b410 = koerper(lies(MIG(M410)));
    expect(nur(b390.split("\n"), b410.split("\n")), "aucune ligne de 390000 ne sort").toEqual([]);
    // l'ordre de 390000 est gardé : ses lignes se suivent dans 410000
    const z410 = b410.split("\n"); let j = 0;
    for (const z of b390.split("\n")) { j = z410.indexOf(z, j); expect(j, z).toBeGreaterThanOrEqual(0); j += 1; }
    expect(lockListe(b410)).toEqual(lockListe(b390));
    expect(deleteListe(b410)).toEqual(deleteListe(b390));
    const t = lies(MIG(M410)); const nu = t.replace(/--[^\n]*/g, "");
    // l'unique écriture hors des 16 tables : state:ketten, sous la version lue
    const ecr = [...nu.matchAll(/(update|insert into|delete from)\s+public\.app_state\b[\s\S]*?;/g)].map((m) => m[0]);
    expect(ecr).toHaveLength(1);
    expect(ecr[0]).toMatch(/^update public\.app_state[\s\S]*where key = 'state:ketten' and version is not distinct from v_ketten\.version;$/);
    expect(nu).toMatch(/errcode = 'PT409'/);
    expect(nu).toMatch(/coalesce\(v_fin, v_beginn\) < grenze/);
    expect(grants(t), "les droits de 390000 mot pour mot").toEqual(grants(lies(MIG(M390))));
    expect(nu.match(/create or replace function/g), "une seule fonction").toHaveLength(1);
    expect(nu).not.toMatch(/\bto\s+(anon|public)\b|grant all|40001|\btruncate\b|\bdrop\b|alter\s+table|create\s+table/i);
    expect(nu).toMatch(/^\s*do \$garde\$[\s\S]*'coalesce\(r\.bis, r\.von\) < grenze'[\s\S]*errcode = 'P0001'[\s\S]*\$garde\$;/);
    expect(await eins(`select has_function_privilege('anon', '${F}', 'execute') anon,
      has_function_privilege('authenticated', '${F}', 'execute') auth,
      has_function_privilege('service_role', '${F}', 'execute') dienst,
      (select proconfig from pg_proc where oid = '${F}'::regprocedure) cfg,
      (select prosecdef from pg_proc where oid = '${F}'::regprocedure) def`))
      .toEqual({ anon: false, auth: false, dienst: true, cfg: ['search_path=""'], def: true });
    expect((await eins(`select obj_description('${F}'::regprocedure, 'pg_proc') c`)).c).toMatch(/G2 20261125410000/);
  });

  it("(g) aller → retour (md5 du prosrc + ACL, à l'octet) → re-aller", async () => {
    expect(block(lies(INV410)), "l'inverse de 410000 porte le bloc de 390000 à l'octet").toBe(block(lies(MIG(M390))));
    await roh(INV410);
    expect(await prosrc(), "retour : 390000 à l'octet").toEqual(m390);
    await roh(INV410);
    expect(await prosrc()).toEqual(m390);
    expect((await eins(`select obj_description('${F}'::regprocedure, 'pg_proc') c`)).c).not.toMatch(/G2 20261125410000/);
    await schalter({ [LOESCHEN]: "an" });
    expect(Object.keys((await purgen("dienst")).vorher)).toHaveLength(16);
    await spielen(db, M410);
    await spielen(db, M410);
    expect(await prosrc(), "re-aller").toEqual(m410);
    const z = await purgen("dienst");
    expect(Object.keys(z.vorher)).toHaveLength(17);
    expect(z.vorher[AB]).toBe(BLEIBT.length);
    await schalter({});
  });
});
