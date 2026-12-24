// ============================================================
//  TAGESBERICHT · G2 — ABLAUF (20261125270000) sous un vrai Postgres (PGlite, toutes les migrations ; le module
//  joué APRÈS les droits de table de Supabase, comme en prod ; la nôtre jouée à part pour mesurer avant / après).
//  Données INVENTÉES, noms de démo. Le jour de Berlin est FIXÉ (public.tagesbericht_heute() relit `tb.heute`) :
//  vendredi 20.11.2026.
//  D1 (20261125200000, « qui porte la fonction ») : la VRAIE migration de D1 en FIXTURE de banc
//  (__tests__/fixtures/, copiée telle quelle d'origin/ersatz/tb-g1-auftrag-r3, md5 9cb200f70358 épinglé, jamais dans
//  supabase/migrations) ; M8 la remplace à l'intégration.
//   ⓪ sans la migration : aucune RPC (42883) ; SANS D1 : la garde lève (P0001), rien n'est posé ; puis D1 (fixture),
//     puis la migration ; refus · clé tagesbericht:ablauf absente / « aus »
//     / autre valeur (module « an »), module absent (clé « an ») → les 3 RPC 42501, rien écrit
//   ① refus · anon, Mitarbeiter, bureau inactif → 42501 ; refus · bureau sur les modèles (lire, écrire) → 42501
//   ② modèles : créer (version 1), relire (sans geaendert_von), modifier (version + 1), rejeu identique (même
//     version), archiver / réactiver ; refus · version périmée → PT409 (jamais 40001) ; refus · neuf avec version → 22023
//   ③ forme fermée — refus nommés 22023 : 0 étape, 9 étapes, ordre 1 2 2 (Rücksprung), ordre 2 1, champ « zurueck »,
//     champ « ablauf » (récursion), champ « link » (P5), champ inconnu du modèle, fonction inconnue, fonction
//     archivée, titre vide, titre > 120, frist 31, −1, 1,5, texte, id invalide, nom vide ; rien écrit
//   ④ porteur D (tagesbericht_ablauf_traeger → tagesbericht_traeger_am de D1) par tagesbericht_ablauf_empfaenger :
//     titulaire présent ; titulaire absent (krank) → remplaçant ; remplaçant absent aussi → non couverte ; fonction
//     partagée (Q6) → UN porteur (le premier titulaire présent, règle de D1) ; affectation archivée ignorée ; compte
//     inactif ignoré ; fenêtre d'absence D1 → le remplaçant de plus petit rang ; « Kann nicht » → le rang suivant ;
//     la réponse ne porte NI statut NI art (R3)
//   ⑤ refus · fonction hors de tout modèle actif (ou seulement dans un modèle archivé) → 42501 ; refus · date hors
//     [heute − 7 ; heute + 7] → 22023 (leitung : J+8 refusé, J+7 lu ; bureau : J+8 → 42501) ; refus · funktion / datum null → 22023
//   ⑥ refus · table et fonctions internes en direct → 42501 ; droits EXECUTE ; RLS / policies ; service_role sans
//     DELETE ; tabellen_klassen ; role_permissions intact ; aucune ligne dans event_log ni app_state ; texte de la
//     migration (aucun DELETE, aucun droit, aucun mot de paie) ; refus · aucune fonction de 20261125270000 ne
//     contient 40001 (texte du fichier + prosrc) ; tagesbericht_traeger_am (D1) jamais créée, APPELÉE par
//     tagesbericht_ablauf_traeger ; la garde ⓪ (P0001) en tête
//   ⑦ aller → retour (fonctions parties, table et modèles gardés, la base marche ; tagesbericht_traeger_am
//     jamais touchée) → re-aller
//   ⑧ le porteur inscrit le relais de SON étape (tagesbericht_ablauf_weitergabe_eintragen, décision du propriétaire
//     du 25.11, aucun droit neuf) : le porteur écrit son étape (l'entrée suivante du dossier, comme le moteur) ;
//     rejeu = rien ; refus · un autre bureau → 42501 ; refus · le porteur n'écrit pas l'étape suivante → 42501 ;
//     refus · anon, Mitarbeiter, inactif, GF non porteuse, clé AUS → 42501 ; refus · dossier inconnu → 42501 ;
//     refus · tâche non faite, relais absent, dossier interrompu → 22023 ; dernière étape : rien à inscrire
//   ⑨ DSGVO R3 : un compte bureau ne sonde pas les porteurs — porteur de l'étape n → fonction n + 1 aujourd'hui OK ;
//     refus · bureau qui sonde une autre fonction → 42501 ; refus · bureau qui sonde J+3 (ou hier) → 42501 ;
//     refus · dossier interrompu ne compte pas ; la leitung garde la vue large (J+3, toute fonction d'un modèle)
//   ⑪ (r4, k97p B1) une Vertretung que D1 désigne (titulaire en fenêtre d'absence, sans jour urlaub/krank/frei)
//     porte l'étape et RELAIE (42501 avec le bouchon d'avant) ; le titulaire absent ne relaie plus (42501)
// ============================================================
import { anwendenOhneLesen as __anwenden } from "../../../../scripts/paie-garde.mjs";   // C 1219d : une migration *lohn* n'est lue que pour être APPLIQUÉE
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, code } from "../../../__tests__/team-t2k/_welt.js";
import { migrationsListe, spielen, ohneSupabaseExtension } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const MIG = "20261125270000_tagesbericht_ablauf.sql";
const INVERSE = path.join(process.cwd(), "supabase", "rollback", "20261125270000_tagesbericht_ablauf_inverse.sql");
/** La VRAIE migration de D1, en fixture de banc (copie d'origin/ersatz/tb-g1-auftrag-r3) — md5 épinglé ; M8 la remplace à l'intégration. */
const D1 = "20261125200000_tagesbericht_vertretung.sql";
const D1_FIXTURE = path.join(process.cwd(), "src", "modules", "tagesbericht", "__tests__", "fixtures", D1);
const D1_MD5 = "9cb200f70358";
const md5 = (t) => crypto.createHash("md5").update(t).digest("hex");
const meldung = async (p) => { try { await p; return "ok"; } catch (e) { return `${e.code} ${String(e.message || e)}`; } };
// le module, dans l'ordre ; joué après les droits de table de Supabase (comme en prod)
const DAVOR = ["20261124210000_tagesbericht_basis.sql", "20261124220000_tagesbericht_import.sql",
  "20261124230000_tagesbericht_erinnerung.sql", "20261125000000_tagesbericht_thema_garde.sql",
  "20261125100000_tagesbericht_datenschutz.sql", "20261125110000_tagesbericht_aufbewahrung.sql",
  "20261125120000_tagesbericht_kein_40001.sql", "20261125230000_tagesbericht_lernen.sql"];
const RPC = ["tagesbericht_ablaeufe_lesen()", "tagesbericht_ablauf_schreiben(jsonb)", "tagesbericht_ablauf_empfaenger(text,date)",
  "tagesbericht_ablauf_weitergabe_eintragen(text,integer)"];
const HELFER = ["tagesbericht_ablauf_an()", "tagesbericht_ablauf_konto()", "tagesbericht_ablauf_traeger(text,date)", "tagesbericht_ablauf_json(text)"];

const uid = (i) => `00000000-0000-4000-8000-0000112527${String(i).padStart(2, "0")}`;
const K = Object.freeze({
  gf:   { sub: uid(1), email: "gabi.gerlach@tbab.test", role: "disposition", drole: "chefin",     name: "Gabi Gerlach", aktiv: true },
  bea:  { sub: uid(2), email: "bea.berg@tbab.test",     role: "disposition", drole: "verwaltung", name: "Bea Berg",     aktiv: true },
  carl: { sub: uid(3), email: "carl.conrad@tbab.test",  role: "disposition", drole: "verwaltung", name: "Carl Conrad",  aktiv: true },
  dora: { sub: uid(4), email: "dora.dorn@tbab.test",    role: "disposition", drole: "lohn",       name: "Dora Dorn",    aktiv: true },
  mia:  { sub: uid(5), email: "mia.moser@tbab.test",    role: "mitarbeiter", maId: "mia-m-tbab",  name: "Mia Moser",    aktiv: true },
  ina:  { sub: uid(6), email: "ina.inaktiv@tbab.test",  role: "disposition", drole: "verwaltung", name: "Ina Inaktiv",  aktiv: false },
});
const HEUTE = "2026-11-20";

let db, rechteVorher, zaehlerVorher;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
async function als(wer, fn) {
  const claims = wer ? { sub: K[wer].sub, role: "authenticated" } : { role: "anon" };
  await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify(claims)]);
  await db.exec(wer ? "set role authenticated" : "set role anon");
  try { return await fn(); } finally {
    await db.exec("reset role");
    await db.query("select set_config('request.jwt.claims', '', false)");
  }
}
const rpc = (wer, sql, p) => als(wer, () => q(sql, p)).then((r) => r[0].r);
const lesen = (wer) => rpc(wer, "select public.tagesbericht_ablaeufe_lesen() r");
const schreiben = (wer, a) => rpc(wer, "select public.tagesbericht_ablauf_schreiben($1::jsonb) r", [JSON.stringify(a)]);
const empf = (wer, f, d) => rpc(wer, "select public.tagesbericht_ablauf_empfaenger($1, $2) r", [f, d]);
const stammSchreiben = (ops) => rpc("gf", "select public.tagesbericht_stamm_schreiben($1::jsonb) r", [JSON.stringify(ops)]);
const schalter = (werte) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - 'tagesbericht:modul' - 'tagesbericht:ablauf') || excluded.value`,
  [JSON.stringify(werte)]);
const AN = { "tagesbericht:modul": "an", "tagesbericht:ablauf": "an" };
const RECHTE = "select permission, rolle::text r from public.role_permissions order by 1, 2";
const schl = (x) => x.permission + "|" + x.r;
const stand = () => q("select to_jsonb(a)::text v from public.tagesbericht_ablaeufe a order by a.id");
const zaehler = async () => ({
  event_log: (await eins("select count(*)::int n from public.event_log where tabelle is distinct from 'app_config'")).n,
  event_log_tb: (await eins("select count(*)::int n from public.event_log where tabelle like 'tagesbericht%'")).n,
  app_state: (await eins("select count(*)::int n from public.app_state")).n,
});
const schritt = (nr, funktion_id, titel = "Schritt " + nr, frist_werktage = 2) => ({ nr, funktion_id, titel, frist_werktage });
const MONAT = { id: "monatsabschluss", name: "Monatsabschluss Büro", version: null,
  schritte: [schritt(1, "tank", "Tankbelege abschließen"), schritt(2, "ln", "LN prüfen", 1), schritt(3, "lohn", "Unterlagen an Lohn", 3)] };

// ⑧ / ⑩ : le dossier kw_48 (state:ketten) et ses tâches (state:koordination), comme le moteur
const ID = "funktion_folge:monatsabschluss:kw_48";
const JETZT = "2026-11-20T07:00:00.000Z";
const s = (nr, funktion_id, titel) => ({ nr, funktion_id, funktion_name: funktion_id, titel, frist_werktage: 1 });
const eintrag = (code) => ({ code, stand: "offen", rang: 0, freigabe: null, ergebnis: null, refus: null, versuche: 0 });
const dossier = (id, extra = {}) => ({ id, kette: "funktion_folge",
  kontext: { folge: { modell: { id: "monatsabschluss", version: 2, name: "Monatsabschluss" },
    schritte: [s(1, "tank", "Tankbelege"), s(2, "ln", "LN prüfen"), s(3, "lohn", "Unterlagen an Lohn")] }, anlass: "KW 48" },
  basis: null,
  schritte: [{ code: "folge_1", stand: "erledigt", rang: 2, freigabe: { von: "Gabi Gerlach", rolle: "chefin", am: JETZT, rang: 1, sammel: true },
    ergebnis: { tor: "todoRepository.todoSpeichern", aufgabe: `kette:${id}:folge_1`, von: "Gabi Gerlach" }, refus: null, versuche: 1, am: JETZT },
  eintrag("folge_2"), eintrag("folge_3")],
  abgebrochen: null, eroeffnetAm: JETZT, eroeffnetVon: "Gabi Gerlach", eroeffnetRolle: "chefin", geaendertAm: JETZT, ...extra });
const ANDERE = { id: "auf-1", kette: "neuer_auftrag", kontext: { auftragId: "auf-1" }, schritte: [eintrag("baustelle_anlegen")], abgebrochen: null };
const ABGEBROCHEN = dossier("funktion_folge:monatsabschluss:kw_47", { abgebrochen: { grund: "doppelt", von: "Gabi Gerlach", am: JETZT } });
const aufgabe = (id, nr, besitzerId, status, extra = {}) => ({ id: `kette:${id}:folge_${nr}`, besitzerId, status, refTabelle: "ketten", refId: id,
  abhaengigVon: nr > 1 ? `kette:${id}:folge_${nr - 1}` : null, titel: "x", ...extra });
const legen = (key, wert) => q(`insert into public.app_state (key, value, version) values ($1, $2, 1)
  on conflict (key) do update set value = excluded.value, version = coalesce(public.app_state.version, 0) + 1`, [key, JSON.stringify(wert)]);
const ketten = async () => (await eins("select value, version from public.app_state where key = 'state:ketten'"));
const dossierLesen = async (id = ID) => JSON.parse((await ketten()).value).find((d) => d.id === id);
const eintragen = (wer, id, nr) => rpc(wer, "select public.tagesbericht_ablauf_weitergabe_eintragen($1, $2) r", [id, nr]);

beforeAll(async () => {
  expect(migrationsListe()).toContain(MIG);
  db = await weltAufbauen({ ohne: ["20261223638000_dossier_lohn_einmal_1223.sql", "20261223668000_vertretungsplan_ein_gang_1224.sql", ...DAVOR, MIG, "20261125200000_tagesbericht_vertretung.sql", "20261125210000_tagesbericht_vorrat.sql", "20261125220000_tagesbericht_dialog.sql", "20261125240000_tagesbericht_ziele.sql", "20261125260000_tagesbericht_auftrag.sql", "20261125310000_tagesbericht_dsgvo_etapes.sql", "20261125340000_tagesbericht_auftrag_auskunft.sql", "20261125280000_tagesbericht_vorschlag.sql", "20261125300000_tagesbericht_zielgespraech.sql", "20261125320000_tagesbericht_uebergabe.sql", "20261125330000_tagesbericht_hinweis_angaben.sql", "20261125400000_tagesbericht_hinweis_textfassung_2.sql", "20261125350000_tagesbericht_auskunft_vorschlag.sql", "20261125360000_tagesbericht_purge_zielgespraech.sql", "20261125370000_tagesbericht_purge_auftrag_empfang.sql", "20261125380000_tagesbericht_auskunft_zielgespraech.sql", "20261125390000_tagesbericht_purge_fenster_offen.sql", "20261125410000_tagesbericht_purge_ablauf.sql", "20261125420000_tagesbericht_purge_ablauf_aufgaben.sql", "20261125430000_tagesbericht_purge_ablauf_verlauf.sql", "20261126100000_tagesbericht_kompakt.sql", "20261126110000_tagesbericht_vorrat_ruhe.sql", "20261126120000_tagesbericht_fristen.sql", "20261126200000_tagesbericht_konten_namen.sql", "20261126210000_tagesbericht_hinweis_textfassung3.sql", "20261126230000_tagesbericht_uebergabe_quittung.sql", "20261126240000_tagesbericht_hinweis_textfassung4.sql", "20261126250000_tagesbericht_vorrat_standard_reell.sql", "20261127100000_tagesbericht_schulung_erfasst.sql", "20261127110000_tagesbericht_ohne_gf.sql", "20261127120000_tagesbericht_anhang.sql", "20261128150000_tagesbericht_anhang_dsgvo.sql", "20261128300000_tagesbericht_anhang_loeschen.sql", "20261128301000_tagesbericht_hinweis_textfassung5.sql", "20261128410000_tagesbericht_loeschauftraege_versuche.sql", "20261128411000_tagesbericht_loeschprotokoll_ohne_person.sql", "20261128413000_tagesbericht_hinweis_textfassung5_korrektur.sql"] });   // D1, C, B, E, G1, A+3 (tb2/int) : hors du monde de G2 (intégration TB.2)   // F2 (280000) : hors du monde (intégration TB.2)   // E4 (300000) : hors du monde (intégration TB.2)   // D4 (320000) : hors du monde (intégration TB.2)   // A+2b (330000) : hors du monde (intégration TB.2)   // 350000–380000 (Auskunft F2, purges, Auskunft E4) : leurs gardes exigent G1/D4/E4, hors du monde (intégration TB.2)
  for (const f of DAVOR) await spielen(db, f);
  for (const k of Object.values(K)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, $3, $4, $5, $6, $7)",
      [k.sub, k.email, k.role, k.drole || null, k.maId || null, k.name, k.aktiv]);
  }
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$;`);
  await q("select set_config('tb.heute', $1, false)", [HEUTE]);

  await schalter({ "tagesbericht:modul": "an" });
  await stammSchreiben([
    { art: "funktion", id: "tank", name: "Tank", position: 1 },
    { art: "funktion", id: "ln", name: "Leistungsnachweise", position: 2 },
    { art: "funktion", id: "lohn", name: "Lohn", position: 3 },
    { art: "funktion", id: "geteilt", name: "Empfang", position: 4 },
    { art: "funktion", id: "inakt", name: "Altes Lager", position: 5 },
    { art: "funktion", id: "frei_fn", name: "Ohne Ablauf", position: 6 },
    { art: "funktion", id: "nur_alt", name: "Nur alt", position: 7 },
    { art: "funktion", id: "weg", name: "Archivierte Funktion", position: 8 },
    { art: "zuordnung", id: uid(21), profil_id: K.bea.sub, funktion_id: "tank", rolle: "haupt", gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(22), profil_id: K.carl.sub, funktion_id: "tank", rolle: "vertretung", gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(23), profil_id: K.carl.sub, funktion_id: "ln", rolle: "haupt", gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(24), profil_id: K.bea.sub, funktion_id: "ln", rolle: "haupt", gueltig_ab: "2026-01-01", archiviert: true },
    { art: "zuordnung", id: uid(25), profil_id: K.dora.sub, funktion_id: "lohn", rolle: "haupt", gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(26), profil_id: K.bea.sub, funktion_id: "geteilt", rolle: "haupt", gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(27), profil_id: K.carl.sub, funktion_id: "geteilt", rolle: "haupt", gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(28), profil_id: K.carl.sub, funktion_id: "nur_alt", rolle: "haupt", gueltig_ab: "2026-01-01" },
  ]);
  await stammSchreiben([{ art: "funktion", id: "weg", name: "Archivierte Funktion", position: 8, archiviert: true }]);
  // posé en base : un compte inactif titulaire (l'op zuordnung le refuse, c'est voulu), et les jours d'absence
  await q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab) values ($1, $2, 'inakt', 'haupt', '2026-01-01')`, [uid(29), K.ina.sub]);
  await q(`insert into public.tagesbericht_tage (profil_id, datum, status) values ($1, '2026-11-19', 'krank'), ($2, '2026-11-18', 'frei'), ($2, '2026-11-17', 'urlaub'), ($1, '2026-11-17', 'urlaub')`,
    [K.bea.sub, K.carl.sub]);
  await schalter({});
  rechteVorher = await q(RECHTE);
  zaehlerVorher = await zaehler();
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("Tagesbericht · G2 · Ablauf (serveur)", () => {
  it("⓪ sans la migration : aucune RPC (42883) ; SANS D1 → P0001, rien posé ; avec D1 (fixture) la migration se joue (deux fois)", async () => {
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).toBeNull();
    await schalter(AN);
    expect(await code(lesen("gf"))).toBe("42883");
    await schalter({});
    // SANS D1 : la garde ⓪ lève P0001, et rien ne reste (ni table, ni fonction)
    expect((await eins("select to_regprocedure('public.tagesbericht_traeger_am(text,date)')::text p")).p, "D1 absente").toBeNull();
    const ohneD1 = await meldung(db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8")))));
    expect(ohneD1).toMatch(/^P0001 D1 \(20261125200000_tagesbericht_vertretung\) doit être posée avant 20261125270000/);
    expect(await eins("select to_regclass('public.tagesbericht_ablaeufe')::text t")).toEqual({ t: null });
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, `${f} sans D1`).toBeNull();
    // D1 (fixture, md5 épinglé), puis la nôtre
    expect(md5(fs.readFileSync(D1_FIXTURE, "utf8")).slice(0, 12)).toBe(D1_MD5);
    await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(D1_FIXTURE, "utf8"))));
    // Q6 : la fonction « geteilt » est partagée (case de D1) — sans elle, deux titulaires = konflikt
    await q("update public.tagesbericht_funktionen set geteilt = true where id = 'geteilt'");
    await spielen(db, MIG);
    await spielen(db, MIG);
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).not.toBeNull();
  });

  it("⓪ refus · clé tagesbericht:ablauf absente, « aus », autre valeur ; module absent ou « aus » : les 3 RPC → 42501, rien écrit", async () => {
    const vorher = await stand();
    for (const werte of [{ "tagesbericht:modul": "an" }, { "tagesbericht:modul": "an", "tagesbericht:ablauf": "aus" },
      { "tagesbericht:modul": "an", "tagesbericht:ablauf": "ja" }, { "tagesbericht:ablauf": "an" },
      { "tagesbericht:modul": "aus", "tagesbericht:ablauf": "an" }, {}]) {
      await schalter(werte);
      for (const wer of ["gf", "bea"]) {
        const w = JSON.stringify(werte) + " " + wer;
        expect(await code(lesen(wer)), w).toBe("42501");
        expect(await code(schreiben(wer, MONAT)), w).toBe("42501");
        expect(await code(empf(wer, "tank", HEUTE)), w).toBe("42501");
      }
    }
    expect(await stand(), "rien écrit").toEqual(vorher);
  });

  it("① refus · anon, Mitarbeiter, bureau inactif → 42501 ; refus · un compte bureau ne lit ni n'écrit les modèles", async () => {
    await schalter(AN);
    for (const wer of [null, "mia", "ina"]) {
      expect(await code(lesen(wer)), String(wer)).toBe("42501");
      expect(await code(schreiben(wer, MONAT)), String(wer)).toBe("42501");
      expect(await code(empf(wer, "tank", HEUTE)), String(wer)).toBe("42501");
    }
    for (const wer of ["bea", "dora"]) {
      expect(await code(lesen(wer)), wer).toBe("42501");
      expect(await code(schreiben(wer, MONAT)), wer).toBe("42501");
    }
    expect(await stand()).toEqual([]);
  });

  it("② modèles : créer, relire (sans geaendert_von), modifier, rejeu identique, archiver, réactiver ; refus · version périmée PT409 ; refus · neuf avec version 22023", async () => {
    await schalter(AN);
    const a = await schreiben("gf", MONAT);
    expect(a).toMatchObject({ id: "monatsabschluss", name: "Monatsabschluss Büro", version: 1, archiviert: false });
    expect(a.schritte).toEqual(MONAT.schritte);
    expect(Object.keys(a).sort()).toEqual(["archiviert", "geaendert_am", "id", "name", "schritte", "version"]);
    const roh = await eins("select geaendert_von from public.tagesbericht_ablaeufe where id = 'monatsabschluss'");
    expect(roh.geaendert_von, "la trace reste en base").toBe(K.gf.sub);
    expect(JSON.stringify(await lesen("gf")), "jamais un uuid de compte").not.toContain(K.gf.sub);
    // rejeu identique (version d'origine null, ou ancienne) : rien de neuf
    expect((await schreiben("gf", MONAT)).version).toBe(1);
    const b = await schreiben("gf", { ...MONAT, version: 1, name: "Monatsabschluss" });
    expect(b.version).toBe(2);
    expect(await code(schreiben("gf", { ...MONAT, version: 1, name: "Monatsabschluss neu" })), "périmée : PT409 (HTTP 409, jamais rejoué)").toBe("PT409");
    expect(await code(schreiben("gf", { ...MONAT, id: "gibt_es_nicht", version: 3 })), "neuf avec version").toBe("22023");
    expect((await schreiben("gf", { ...MONAT, version: 1, name: "Monatsabschluss" })).version, "rejeu identique, même périmé").toBe(2);
    // un second modèle, puis un troisième archivé (pour ⑤)
    await schreiben("gf", { id: "zwei", name: "Empfang und Lager", schritte: [schritt(1, "geteilt"), schritt(2, "inakt"), schritt(3, "tank")] });
    const alt = await schreiben("gf", { id: "alt_ablauf", name: "Alt", schritte: [schritt(1, "nur_alt")] });
    const arch = await schreiben("gf", { id: "alt_ablauf", name: "Alt", version: 1, archiviert: true, schritte: alt.schritte });
    expect(arch).toMatchObject({ version: 2, archiviert: true });
    const wieder = await schreiben("gf", { id: "alt_ablauf", name: "Alt", version: 2, archiviert: false, schritte: alt.schritte });
    expect(wieder).toMatchObject({ version: 3, archiviert: false });
    await schreiben("gf", { id: "alt_ablauf", name: "Alt", version: 3, archiviert: true, schritte: alt.schritte });
    expect((await lesen("gf")).map((x) => [x.id, x.version, x.archiviert])).toEqual([
      ["alt_ablauf", 4, true], ["zwei", 1, false], ["monatsabschluss", 2, false]]);
  });

  it("③ forme fermée — refus nommés 22023 (liste sans retour, ≤ 8, pas de récursion, pas de lien) ; rien écrit", async () => {
    await schalter(AN);
    const vorher = await stand();
    const neu = (schritte, extra = {}) => ({ id: "probe", name: "Probe", schritte, ...extra });
    const neun = Array.from({ length: 9 }, (_, i) => schritt(i + 1, "tank"));
    const FAELLE = {
      "0 étape": neu([]),
      "9 étapes (> 8)": neu(neun),
      "ordre 1 2 2 (Rücksprung)": neu([schritt(1, "tank"), schritt(2, "ln"), schritt(2, "tank")]),
      "ordre 2 1": neu([schritt(2, "tank"), schritt(1, "ln")]),
      "champ zurueck": neu([schritt(1, "tank"), { ...schritt(2, "ln"), zurueck: 1 }]),
      "champ ablauf (récursion)": neu([{ ...schritt(1, "tank"), ablauf: "monatsabschluss" }]),
      "champ link (P5)": neu([{ ...schritt(1, "lohn"), link: "lohn" }]),
      "champ inconnu du modèle": neu([schritt(1, "tank")], { start: "monatsabschluss" }),
      "fonction inconnue": neu([schritt(1, "gibt_es_nicht")]),
      "fonction archivée": neu([schritt(1, "weg")]),
      "titre vide": neu([schritt(1, "tank", "  ")]),
      "titre > 120": neu([schritt(1, "tank", "x".repeat(121))]),
      "frist 31": neu([schritt(1, "tank", "T", 31)]),
      "frist −1": neu([schritt(1, "tank", "T", -1)]),
      "frist 1,5": neu([schritt(1, "tank", "T", 1.5)]),
      "frist texte": neu([schritt(1, "tank", "T", "2")]),
      "id invalide": { id: "Probe!", name: "Probe", schritte: [schritt(1, "tank")] },
      "nom vide": { id: "probe", name: " ", schritte: [schritt(1, "tank")] },
      "schritte pas une liste": { id: "probe", name: "Probe", schritte: { nr: 1 } },
    };
    for (const [n, a] of Object.entries(FAELLE)) expect(await code(schreiben("gf", a)), n).toBe("22023");
    expect(await stand(), "rien écrit").toEqual(vorher);
    // TÉMOIN POSITIF : huit étapes passent
    const acht = await schreiben("gf", neu(neun.slice(0, 8)));
    expect(acht.schritte).toHaveLength(8);
    await schreiben("gf", { ...neu(neun.slice(0, 8)), version: 1, archiviert: true });
  });

  it("④ porteur D = règle de D1 (tagesbericht_ablauf_traeger → tagesbericht_traeger_am) : titulaire présent, absent → remplaçant, non couverte, partagée, archivée, inactif, fenêtre d'absence, rang, Kann nicht ; jamais statut ni art", async () => {
    await schalter(AN);
    const r = await empf("gf", "tank", HEUTE);
    expect(Object.keys(r).sort(), "rien d'autre ne sort").toEqual(["besetzt", "datum", "empfaenger", "funktion_id"]);
    expect(r).toEqual({ funktion_id: "tank", datum: HEUTE, besetzt: true, empfaenger: [K.bea.sub] });
    expect((await empf("gf", "tank", "2026-11-19")).empfaenger, "titulaire krank → remplaçant").toEqual([K.carl.sub]);
    expect((await empf("gf", "tank", "2026-11-18")).empfaenger, "remplaçant frei, titulaire là").toEqual([K.bea.sub]);
    expect(await empf("gf", "tank", "2026-11-17"), "titulaire ET remplaçant absents → non couverte")
      .toEqual({ funktion_id: "tank", datum: "2026-11-17", besetzt: false, empfaenger: [] });
    expect(await empf("gf", "ln", "2026-11-18"), "titulaire frei, aucun remplaçant").toMatchObject({ besetzt: false, empfaenger: [] });
    expect((await empf("gf", "ln", HEUTE)).empfaenger, "l'affectation archivée de Bea est ignorée").toEqual([K.carl.sub]);
    expect((await empf("gf", "geteilt", HEUTE)).empfaenger, "Q6 : D1 désigne UN porteur, le premier titulaire présent").toEqual([K.bea.sub]);
    expect((await empf("gf", "geteilt", "2026-11-19")).empfaenger, "un des deux absent").toEqual([K.carl.sub]);
    expect(await empf("gf", "inakt", HEUTE), "compte inactif : personne").toMatchObject({ besetzt: false, empfaenger: [] });
    expect((await empf("gf", "lohn", HEUTE)).empfaenger, "la leitung lit le porteur d'une étape").toEqual([K.dora.sub]);
    // D1 : fenêtre d'absence (sans jour urlaub/krank/frei), rang des remplaçants, « Kann nicht »
    await stammSchreiben([
      { art: "funktion", id: "kasse", name: "Kasse", position: 9 },
      { art: "zuordnung", id: uid(41), profil_id: K.bea.sub, funktion_id: "kasse", rolle: "haupt", gueltig_ab: "2026-01-01" },
      { art: "zuordnung", id: uid(42), profil_id: K.carl.sub, funktion_id: "kasse", rolle: "vertretung", gueltig_ab: "2026-01-01" },
      { art: "zuordnung", id: uid(43), profil_id: K.dora.sub, funktion_id: "kasse", rolle: "vertretung", gueltig_ab: "2026-01-01" },
    ]);
    await q("update public.tagesbericht_zuordnungen set rang = case profil_id when $1::uuid then 1 else 2 end where funktion_id = 'kasse' and art = 'vertretung'", [K.dora.sub]);
    await schreiben("gf", { id: "kasse_ablauf", name: "Kasse", schritte: [schritt(1, "kasse")] });
    const TAG = "2026-11-24";
    expect((await empf("gf", "kasse", TAG)).empfaenger, "titulaire présent").toEqual([K.bea.sub]);
    await q("insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle) values ($1, $2, $3, $3, 'selbst')", [uid(44), K.bea.sub, TAG]);
    expect((await empf("gf", "kasse", TAG)).empfaenger, "fenêtre d'absence D1 → le remplaçant de rang 1 (le bouchon d'avant : Bea)").toEqual([K.dora.sub]);
    await q("insert into public.tagesbericht_absagen (funktion_id, profil_id, datum) values ('kasse', $1, $2)", [K.dora.sub, TAG]);
    expect((await empf("gf", "kasse", TAG)).empfaenger, "« Kann nicht » du rang 1 → le rang 2").toEqual([K.carl.sub]);
    expect((await empf("gf", "kasse", "2026-11-23")).empfaenger, "la fenêtre ne couvre que son jour").toEqual([K.bea.sub]);
    const alles = JSON.stringify([await empf("gf", "tank", "2026-11-19"), await empf("gf", "tank", "2026-11-17"), await empf("gf", "kasse", TAG)]);
    expect(alles).not.toMatch(/krank|urlaub|frei"|haupt|vertretung|status|grund|rang|fenster|absage/);
  });

  it("⑤ refus · fonction hors de tout modèle actif → 42501 ; seulement dans un modèle archivé → 42501 ; date hors fenêtre / null → 22023", async () => {
    await schalter(AN);
    expect(await code(empf("bea", "frei_fn", HEUTE))).toBe("42501");
    expect(await code(empf("gf", "nur_alt", HEUTE))).toBe("42501");
    expect(await code(empf("gf", "gibt_es_nicht", HEUTE))).toBe("42501");
    expect(await code(empf("gf", "tank", "2026-11-12")), "heute − 8").toBe("22023");
    expect(await meldung(empf("gf", "tank", "2026-11-28")), "leitung, heute + 8 (k97p B2)").toBe("22023 Datum außerhalb des Fensters (heute − 7 bis heute + 7)");
    expect(await code(empf("gf", "tank", "2026-12-20")), "leitung, heute + 30 (accepté en r3)").toBe("22023");
    expect(await code(empf("bea", "tank", "2026-11-28")), "bureau, heute + 8").toBe("42501");
    expect(await code(empf("gf", "tank", "2026-11-13")), "heute − 7 : dans la fenêtre").toBe("ok");
    expect(await code(empf("gf", "tank", "2026-11-27")), "heute + 7 : dans la fenêtre").toBe("ok");
    expect(await code(empf("bea", null, HEUTE))).toBe("22023");
    expect(await code(empf("bea", "tank", null))).toBe("22023");
  });

  it("⑥ refus · table et fonctions internes en direct → 42501 ; droits ; RLS ; service_role sans DELETE ; aucune trace ; texte", async () => {
    await schalter(AN);
    for (const wer of ["bea", "gf", null]) {
      expect(await code(als(wer, () => q("select * from public.tagesbericht_ablaeufe"))), String(wer)).toBe("42501");
      expect(await code(als(wer, () => q("update public.tagesbericht_ablaeufe set name = 'x'"))), String(wer)).toBe("42501");
      expect(await code(als(wer, () => q("insert into public.tagesbericht_ablaeufe (id, name, schritte) values ('xx', 'x', '[{}]')"))), String(wer)).toBe("42501");
      for (const f of HELFER) {
        const arg = f.includes("(text,date)") ? "('tank', current_date)" : f.includes("(text)") ? "('monatsabschluss')" : "()";
        expect(await code(als(wer, () => q(`select public.${f.replace(/\(.*\)/, "")}${arg}`))), `${wer} ${f}`).toBe("42501");
      }
    }
    for (const f of RPC) {
      expect(await eins(`select has_function_privilege('anon', 'public.${f}', 'execute') anon,
        has_function_privilege('authenticated', 'public.${f}', 'execute') auth,
        (select prosecdef from pg_proc where oid = 'public.${f}'::regprocedure) def,
        (select proconfig from pg_proc where oid = 'public.${f}'::regprocedure) cfg`), f)
        .toEqual({ anon: false, auth: true, def: true, cfg: ['search_path=""'] });
    }
    for (const f of HELFER) {
      expect(await eins(`select has_function_privilege('anon', 'public.${f}', 'execute') anon,
        has_function_privilege('authenticated', 'public.${f}', 'execute') auth,
        has_function_privilege('service_role', 'public.${f}', 'execute') srv,
        (select proconfig from pg_proc where oid = 'public.${f}'::regprocedure) cfg`), f)
        .toEqual({ anon: false, auth: false, srv: true, cfg: ['search_path=""'] });
    }
    expect(await eins(`select c.relrowsecurity rls,
        (select count(*)::int from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname) pol,
        has_table_privilege('anon', c.oid, 'select,insert,update,delete') anon,
        has_table_privilege('authenticated', c.oid, 'select,insert,update,delete') auth,
        has_table_privilege('service_role', c.oid, 'delete') srv_delete,
        has_table_privilege('service_role', c.oid, 'truncate') srv_truncate,
        has_table_privilege('service_role', c.oid, 'select') srv_select
      from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relname = 'tagesbericht_ablaeufe'`))
      .toEqual({ rls: true, pol: 0, anon: false, auth: false, srv_delete: false, srv_truncate: false, srv_select: true });
    expect(await eins("select klasse from public.tabellen_klassen where tabelle = 'tagesbericht_ablaeufe'")).toEqual({ klasse: "betrieb" });
    expect((await q(RECHTE)).map(schl).sort(), "aucun droit neuf ni retiré").toEqual(rechteVorher.map(schl).sort());
    const z = await zaehler();
    expect(z.event_log_tb, "aucune ligne tagesbericht au journal").toBe(zaehlerVorher.event_log_tb);
    expect(z.app_state, "aucune ligne app_state").toBe(zaehlerVorher.app_state);
    const nu = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8").replace(/--[^\n]*/g, "");
    expect(nu).not.toMatch(/\bdelete\b|\btruncate\b|\bdrop\b/i);
    expect(nu).not.toMatch(/role_permissions|rechte_katalog|event_log/i);
    // app_state : la SEULE écriture est celle de ⑦ (un update de state:ketten sous la version lue), une lecture de state:koordination
    expect((nu.match(/app_state/g) || []).length, "app_state : quatre mentions (3 lectures, 1 écriture), pas une de plus").toBe(4);
    expect(nu.match(/update public\.app_state[\s\S]*?;/g)).toEqual([expect.stringMatching(/where key = 'state:ketten' and version is not distinct from v_row\.version;$/)]);
    expect(nu).not.toMatch(/insert into public\.app_state|delete from public\.app_state/i);
    expect(nu).not.toMatch(/\b(lohn|urlaub_|abwesenheit|zeitbefund|stundenzettel)\w*/i);
    // texte HORS commentaires (`nu` : chaque « -- … » retiré) — D1 n'est JAMAIS créée ici ; elle est APPELÉE (une fois),
    // et la garde ⓪ en tête exige sa présence (P0001)
    expect(nu, "jamais créée ici").not.toMatch(/function\s+public\.tagesbericht_traeger_am\b/i);
    expect(nu.match(/public\.tagesbericht_traeger_am\(p_funktion, p_datum\)/g), "appelée par tagesbericht_ablauf_traeger").toHaveLength(1);
    expect(nu, "la garde ⓪ en tête").toMatch(/^\s*do \$garde\$[\s\S]*to_regprocedure\('public\.tagesbericht_traeger_am\(text,date\)'\) is null[\s\S]*errcode = 'P0001'/);
    const corps = (await eins("select prosrc from pg_proc where oid = 'public.tagesbericht_ablauf_traeger(text,date)'::regprocedure")).prosrc;
    expect(corps, "le corps appelle D1").toMatch(/public\.tagesbericht_traeger_am\(p_funktion, p_datum\)/);
    expect(corps, "plus de bouchon sur les zuordnungen").not.toMatch(/tagesbericht_zuordnungen|tagesbericht_tage/);
  });

  it("⑥ refus · aucune fonction de 20261125270000 ne contient 40001 (texte du fichier + prosrc) ; la version périmée dit PT409", async () => {
    const roh = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8");
    expect(roh, "texte du fichier, commentaires compris").not.toMatch(/40001/);
    expect(roh).toMatch(/errcode = 'PT409'/);
    const namen = [...RPC, ...HELFER].map((f) => f.replace(/\(.*\)/, ""));
    const koerper = await q("select p.proname, p.prosrc from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = any($1)", [namen]);
    expect(koerper.map((r) => r.proname).sort()).toEqual([...namen].sort());
    for (const r of koerper) expect(r.prosrc, r.proname).not.toMatch(/40001/);
    expect(koerper.filter((r) => /'PT409'/.test(r.prosrc)).map((r) => r.proname).sort()).toEqual(["tagesbericht_ablauf_schreiben", "tagesbericht_ablauf_weitergabe_eintragen"]);
    expect(roh.match(/'PT409'/g)).toHaveLength(3);
  });

  it("⑦ aller → retour (fonctions parties, table et modèles gardés, la base marche) → re-aller (les modèles se relisent)", async () => {
    await schalter(AN);
    const vorher = await lesen("gf");
    const zeilen = await stand();
    const D1 = "select to_regprocedure('public.tagesbericht_traeger_am(text,date)')::text p";
    const d1Vorher = (await eins(D1)).p;
    expect(fs.readFileSync(INVERSE, "utf8").replace(/--[^\n]*/g, ""), "l'inverse ne touche jamais le nom de D1").not.toMatch(/tagesbericht_traeger_am/);
    await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(INVERSE, "utf8"))));
    expect((await eins(D1)).p, "tagesbericht_traeger_am tel quel").toBe(d1Vorher);
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).toBeNull();
    expect(await code(lesen("gf"))).toBe("42883");
    expect(await stand(), "table et modèles gardés").toEqual(zeilen);
    expect(await code(rpc("bea", "select public.tagesbericht_lesen(null, '2026-11-01', '2026-11-20') r")), "la base marche").toBe("ok");
    expect(await code(rpc("gf", "select public.tagesbericht_team('2026-11-01', '2026-11-20') r"))).toBe("ok");
    await db.exec(ohneSupabaseExtension(__anwenden(() => fs.readFileSync(INVERSE, "utf8"))));   // l'inverse se rejoue
    await spielen(db, MIG);
    await spielen(db, MIG);
    expect(await lesen("gf")).toEqual(vorher);
    expect((await q(RECHTE)).map(schl).sort()).toEqual(rechteVorher.map(schl).sort());
    expect((await empf("gf", "tank", HEUTE)).empfaenger).toEqual([K.bea.sub]);
  });

  it("⑧ le porteur inscrit le relais de SON étape ; refus · autre bureau, étape suivante, anon, Mitarbeiter, inactif, GF, clé AUS, dossier inconnu → 42501 ; 22023 ; rejeu ; dernière étape", async () => {
    await schalter(AN);
    await legen("state:ketten", [ANDERE, dossier(ID), ABGEBROCHEN]);
    await legen("state:koordination", { todos: [aufgabe(ID, 1, K.bea.sub, "zugewiesen"), aufgabe(ABGEBROCHEN.id, 1, K.bea.sub, "erledigt"),
      aufgabe(ABGEBROCHEN.id, 2, K.carl.sub, "zugewiesen")], ziele: [], berichte: [] });
    const roh0 = await ketten();

    // refus · clé AUS (module seul) → 42501
    await schalter({ "tagesbericht:modul": "an" });
    expect(await code(eintragen("bea", ID, 1)), "clé AUS").toBe("42501");
    await schalter(AN);
    // refus · anon, Mitarbeiter, inactif ; GF non porteuse ; un AUTRE bureau (Carl : remplaçant, Bea présente ; Dora : Lohn)
    for (const wer of [null, "mia", "ina", "gf", "carl", "dora"]) expect(await code(eintragen(wer, ID, 1)), String(wer)).toBe("42501");
    // refus · le porteur de l'étape 1 n'écrit pas l'étape suivante (fonction ln : Carl)
    expect(await code(eintragen("bea", ID, 2)), "étape suivante").toBe("42501");
    // refus · dossier inconnu (aucune sonde) → 42501 ; forme → 22023
    expect(await code(eintragen("bea", "funktion_folge:gibt_es:nicht", 1))).toBe("42501");
    expect(await code(eintragen("bea", "neuer_auftrag:auf-1", 1)), "pas un Ablauf").toBe("22023");
    expect(await code(eintragen("bea", ID, 0))).toBe("22023");
    // refus · tâche de l'étape 1 pas encore faite → 22023 ; faite mais relais absent → 22023
    expect(await code(eintragen("bea", ID, 1)), "tâche ouverte").toBe("22023");
    await legen("state:koordination", { todos: [aufgabe(ID, 1, K.bea.sub, "erledigt"), aufgabe(ABGEBROCHEN.id, 1, K.bea.sub, "erledigt"),
      aufgabe(ABGEBROCHEN.id, 2, K.carl.sub, "zugewiesen")], ziele: [], berichte: [] });
    expect(await code(eintragen("bea", ID, 1)), "relais absent").toBe("22023");
    // refus · dossier interrompu → 22023 (après le jugement du porteur)
    expect(await code(eintragen("bea", ABGEBROCHEN.id, 1)), "interrompu").toBe("22023");
    expect(await ketten(), "rien écrit par les refus").toEqual(roh0);

    // le porteur écrit son étape : Bea relaie l'étape 1 → l'entrée folge_2 du dossier, comme le moteur
    await legen("state:koordination", { todos: [aufgabe(ID, 1, K.bea.sub, "erledigt"), aufgabe(ID, 2, K.carl.sub, "zugewiesen", { gesetztVon: "Bea Berg" }),
      aufgabe(ID, 3, K.dora.sub, "zugewiesen")], ziele: [], berichte: [] });
    const vorher = await ketten();
    expect(await eintragen("bea", ID, 1)).toEqual({ kette_id: ID, nr: 1, eingetragen: 2, unveraendert: false });
    const nach = await ketten();
    expect(nach.version, "une version de plus").toBe(vorher.version + 1);
    const d = await dossierLesen();
    const alt = dossier(ID);
    expect(d.schritte[0]).toEqual(alt.schritte[0]);
    expect(d.schritte[2]).toEqual(alt.schritte[2]);
    expect(d.schritte[1]).toMatchObject({ code: "folge_2", stand: "erledigt", rang: 4, refus: null, versuche: 1,
      freigabe: { von: "Bea Berg", rolle: "verwaltung", rang: 3, sammel: false },
      ergebnis: { tor: "todoRepository.todoSpeichern", aufgabe: `kette:${ID}:folge_2`, schonDa: true, von: "Bea Berg" } });
    expect(d.schritte[1].am).toMatch(/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{3}Z$/);
    expect(d.geaendertAm).toBe(d.schritte[1].am);
    const ohne = (x) => Object.fromEntries(Object.entries(x).filter(([k]) => k !== "schritte" && k !== "geaendertAm"));
    expect(ohne(d), "rien d'autre ne bouge dans le dossier").toEqual(ohne(alt));
    const liste = JSON.parse(nach.value);
    expect(liste.map((x) => x.id)).toEqual(["auf-1", ID, ABGEBROCHEN.id]);
    expect(liste[0]).toEqual(ANDERE);
    expect(liste[2]).toEqual(ABGEBROCHEN);
    // rejeu : rien de neuf
    expect(await eintragen("bea", ID, 1)).toEqual({ kette_id: ID, nr: 1, eingetragen: 2, unveraendert: true });
    expect((await ketten()).version).toBe(nach.version);
    // toujours pas l'étape d'autrui : Bea ne relaie pas l'étape 2
    expect(await code(eintragen("bea", ID, 2))).toBe("42501");
    // Carl relaie l'étape 2 (tâche 2 faite, tâche 3 posée) ; Dora, dernière étape : rien à inscrire
    await legen("state:koordination", { todos: [aufgabe(ID, 1, K.bea.sub, "erledigt"), aufgabe(ID, 2, K.carl.sub, "geprueft"),
      aufgabe(ID, 3, K.dora.sub, "zugewiesen")], ziele: [], berichte: [] });
    expect(await eintragen("carl", ID, 2)).toEqual({ kette_id: ID, nr: 2, eingetragen: 3, unveraendert: false });
    expect((await dossierLesen()).schritte[2]).toMatchObject({ stand: "erledigt", rang: 6, freigabe: { von: "Carl Conrad", rang: 5, sammel: false } });
    const v3 = (await ketten()).version;
    expect(await eintragen("dora", ID, 3)).toEqual({ kette_id: ID, nr: 3, eingetragen: null, unveraendert: true });
    expect((await ketten()).version).toBe(v3);
    // aucun droit neuf
    expect((await q(RECHTE)).map(schl).sort()).toEqual(rechteVorher.map(schl).sort());
  });

  it("⑨ DSGVO R3 : le bureau lit le porteur SEULEMENT de la fonction qu'il transmet, aujourd'hui ; refus · autre fonction, J+3, hier → 42501 ; la leitung garde la vue large", async () => {
    // l'état laissé par ⑧ : dossier kw_48 en cours (tank → ln → lohn), kw_47 interrompu ; Bea porte tank, Carl ln, Dora lohn
    await schalter(AN);
    expect((await empf("bea", "ln", HEUTE)).empfaenger, "porteur de l'étape 1 → la fonction de l'étape 2, aujourd'hui").toEqual([K.carl.sub]);
    expect((await empf("carl", "lohn", HEUTE)).empfaenger, "porteur de l'étape 2 → la fonction de l'étape 3").toEqual([K.dora.sub]);
    for (const [wer, f, d, w] of [
      ["bea", "lohn", HEUTE, "autre fonction (étape 3, pas la suivante de la sienne)"],
      ["bea", "tank", HEUTE, "sa propre fonction : aucune étape ne la suit chez lui"],
      ["bea", "geteilt", HEUTE, "fonction d'un autre modèle, hors de tout dossier"],
      ["bea", "ln", "2026-11-23", "J+3"],
      ["bea", "ln", "2026-11-19", "hier"],
      ["carl", "ln", HEUTE, "Carl ne porte pas tank aujourd'hui (Bea présente)"],
      ["dora", "lohn", HEUTE, "dernière étape : rien à transmettre"],
      ["dora", "tank", HEUTE, "étape 1 : la suivante d'aucune"],
    ]) expect(await code(empf(wer, f, d)), `${wer} ${f} ${d} — ${w}`).toBe("42501");
    // la leitung : vue large (fenêtre, toute fonction d'un modèle actif)
    expect((await empf("gf", "ln", "2026-11-23")).empfaenger).toEqual([K.carl.sub]);
    expect((await empf("gf", "tank", "2026-11-19")).empfaenger).toEqual([K.carl.sub]);
    // un dossier interrompu n'ouvre rien : seul kw_47 (interrompu) a lohn → … ; sans kw_48 le bureau ne lit plus rien
    const roh = (await eins("select value from public.app_state where key = 'state:ketten'")).value;
    await q("update public.app_state set value = $1, version = version + 1 where key = 'state:ketten'",
      [JSON.stringify(JSON.parse(roh).filter((d) => d.id !== "funktion_folge:monatsabschluss:kw_48"))]);
    expect(await code(empf("bea", "ln", HEUTE)), "seul le dossier interrompu reste").toBe("42501");
  });

  it("⑩ refus · tâche n pas encore faite, puis faite et ROUVERTE, relais posé → 22023 « Dieser Schritt ist noch nicht erledigt » ; rien écrit ; refaite → relayée", async () => {
    // (NIT 3 de M3) le relais de l'étape 2 est posé à chaque fois : seule la garde du statut de la tâche n peut refuser
    const fehler = async (p) => { try { await p; return "ok"; } catch (e) { return `${e.code} ${e.message}`; } };
    const NICHT = "22023 Dieser Schritt ist noch nicht erledigt";
    const relais = aufgabe(ID, 2, K.carl.sub, "zugewiesen", { gesetztVon: "Bea Berg" });
    const todos = (status1, extra1 = {}) => legen("state:koordination", { todos: [aufgabe(ID, 1, K.bea.sub, status1, extra1), relais,
      aufgabe(ID, 3, K.dora.sub, "zugewiesen")], ziele: [], berichte: [] });

    await schalter(AN);
    await legen("state:ketten", [ANDERE, dossier(ID), ABGEBROCHEN]);
    const roh0 = await ketten();
    // pas encore faite (la tâche n n'a jamais été « erledigt »)
    await todos("offen");
    expect(await fehler(eintragen("bea", ID, 1)), "tâche n pas encore faite").toBe(NICHT);
    // faite, puis rouverte : le statut repasse à un état non fait
    await todos("erledigt", { erledigtAm: "2026-11-20T08:00:00.000Z" });
    await todos("zugewiesen", { wiedereroeffnetAm: "2026-11-20T09:00:00.000Z" });
    expect(await fehler(eintragen("bea", ID, 1)), "tâche n rouverte (zugewiesen)").toBe(NICHT);
    await todos("offen");
    expect(await fehler(eintragen("bea", ID, 1)), "tâche n rouverte (offen)").toBe(NICHT);
    expect(await ketten(), "rien écrit par les refus").toEqual(roh0);
    // refaite : le même relais passe (le refus venait bien de la garde du statut)
    await todos("erledigt");
    expect(await eintragen("bea", ID, 1)).toEqual({ kette_id: ID, nr: 1, eingetragen: 2, unveraendert: false });
    expect((await dossierLesen()).schritte[1]).toMatchObject({ code: "folge_2", stand: "erledigt" });
  });

  it("⑪ (r4, k97p B1) la Vertretung que D1 désigne porte l'étape et RELAIE ; le titulaire en fenêtre d'absence ne relaie plus", async () => {
    // Bea (titulaire de tank) est en fenêtre d'absence D1 aujourd'hui, SANS jour urlaub/krank/frei : D1 désigne Carl (vertretung)
    await schalter(AN);
    await legen("state:ketten", [ANDERE, dossier(ID), ABGEBROCHEN]);
    await legen("state:koordination", { todos: [aufgabe(ID, 1, K.carl.sub, "erledigt"), aufgabe(ID, 2, K.carl.sub, "zugewiesen", { gesetztVon: "Carl Conrad" }),
      aufgabe(ID, 3, K.dora.sub, "zugewiesen")], ziele: [], berichte: [] });
    expect(await eins("select count(*)::int n from public.tagesbericht_tage where profil_id = $1 and datum = $2", [K.bea.sub, HEUTE])).toEqual({ n: 0 });
    await q("insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle) values ($1, $2, $3, $3, 'leitung')", [uid(45), K.bea.sub, HEUTE]);
    try {
      expect((await empf("gf", "tank", HEUTE)).empfaenger, "D1 : Carl porte tank aujourd'hui").toEqual([K.carl.sub]);
      expect(await code(eintragen("bea", ID, 1)), "la titulaire absente ne porte pas l'étape").toBe("42501");
      const vorher = await ketten();
      expect(await eintragen("carl", ID, 1), "la Vertretung D1 relaie (42501 avec le bouchon)").toEqual({ kette_id: ID, nr: 1, eingetragen: 2, unveraendert: false });
      expect((await ketten()).version).toBe(vorher.version + 1);
      expect((await dossierLesen()).schritte[1]).toMatchObject({ code: "folge_2", stand: "erledigt",
        freigabe: { von: "Carl Conrad", rolle: "verwaltung", sammel: false }, ergebnis: { schonDa: true, von: "Carl Conrad" } });
      // et, porteur de l'étape 1, Carl lit le porteur de l'étape 2 (DSGVO R3 : la fonction suivante, aujourd'hui)
      expect((await empf("carl", "ln", HEUTE)).empfaenger).toEqual([K.carl.sub]);
      expect((await q(RECHTE)).map(schl).sort(), "aucun droit neuf").toEqual(rechteVorher.map(schl).sort());
    } finally {
      await q("update public.tagesbericht_fenster set archiviert_am = now() where id = $1", [uid(45)]);
    }
  });
});
