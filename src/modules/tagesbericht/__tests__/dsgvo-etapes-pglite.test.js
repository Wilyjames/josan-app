// ============================================================
//  TAGESBERICHT · A+3 — DSGVO DES ÉTAPES (20261125310000) sous un vrai Postgres (PGlite, toutes les migrations ;
//  le module joué APRÈS les droits de table de Supabase, comme en prod ; la nôtre jouée à part pour mesurer
//  avant / après). Données INVENTÉES, noms de démo. Le jour de Berlin est FIXÉ par le banc (tb.heute) :
//  vendredi 20.11.2026 ; samedi 05.01.2030 pour la purge.
//   ⓪ sans la migration : pas de tagesbericht_stufen_schwaerzen (42883) ; garde : une table d'étape absente →
//     P0001, rien posé ; puis la migration se joue (deux fois)
//   ① clés d'étape AUS : l'Auskunft (sommaire et année) = celle de 20261125100000 AU BIT PRÈS
//   ② Auskunft B (dialog) : reçues et écrites, Stellungnahme, retirée sans texte, punkte sans erledigt_von,
//     weitergaben sans destinataire ni donneur, gelesen ; jamais l'uuid d'autrui ; rien du rapport d'un autre
//   ③ Auskunft E (ziele) : SES Entwicklungsziele (sans gesetzt_von / geaendert_von), Meilensteine, SES notes de
//     Messpunkt ; année : zielbezuege de SES entrées
//   ④ Auskunft D (vertretung) : fenster, absagen, zuordnungen (rang, korrekturen) ; chaque section seule sous sa clé
//   ⑤ Schwärzen B : soi (marque, trace « selbst », version + 1) ; leitung sur un autre (« leitung ») ;
//     refus · texte d'autrui → 42501 ; version dépassée → PT409 (jamais 40001) ; déjà schwärzé, retiré → 22023 ;
//     objet / champ inconnus → 22023 ; clé dialog AUS, datenschutz AUS → 42501 ; anon, Mitarbeiter → 42501
//   ⑥ Schwärzen B Weitergabe : le donneur ; refus · le destinataire → 42501
//   ⑦ Schwärzen E : stand_notiz (la personne), titel (refus pour la personne, la leitung oui), Meilenstein de SON
//     objectif, Messpunkt saisi par soi ; refus · d'autrui → 42501 ; clé ziele AUS → 42501 ; vide → 22023
//   ⑧ B zurücknehmen : plus de texte en clair en base (marque), la ligne reste
//   ⑨ aucune korrektur ne porte un ancien texte ni un uuid de personne ; aucune ligne neuve dans event_log ni app_state
//   ⑩ purge à blanc par défaut : faellig par table (liste FERMÉE de 12), rien effacé, nachher = vorher
//   ⑪ refus purge · réel sans tagesbericht:aufbewahrung_loeschen → 42501 ; authenticated → 42501 ; compte faux → P0001
//   ⑫ purge réelle : exactement faellig ; chaîne folgt_auf gardée ; « bis auf Weiteres » gardé ; rejeu → 0
//   ⑬ liste fermée : toute autre table garde son compte (paie, temps, Urlaub, Abwesenheit, event_log, app_state) ;
//     relevé du texte : 12 DELETE, chacun sur une table de la liste ; ni TRUNCATE ni DROP ni SQL dynamique
//   ⑭ verrou SHARE ROW EXCLUSIVE sur les 12 tables au réel seul
//   ⑮ droits : EXECUTE (authenticated / service_role ; jamais anon ; interne service_role seul), SECURITY DEFINER,
//     search_path '' ; aucun 40001 ; aucun droit dans le texte
//   ⑯ aller → retour (auskunft et purgen reprennent les corps d'avant À L'OCTET, fonctions neuves parties,
//     colonne gardée) → re-aller (mêmes corps qu'à l'aller, l'Auskunft rend les sections)
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, code } from "../../../__tests__/team-t2k/_welt.js";
import { migrationsListe, spielen, ohneSupabaseExtension } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const MIG = "20261125310000_tagesbericht_dsgvo_etapes.sql";
const INVERSE = path.join(process.cwd(), "supabase", "rollback", "20261125310000_tagesbericht_dsgvo_etapes_inverse.sql");
// le module, dans l'ordre, joué après les droits de table de Supabase (comme en prod) ; G3 (Lernen) hors du monde
const KETTE = ["20261124210000_tagesbericht_basis.sql", "20261124220000_tagesbericht_import.sql",
  "20261124230000_tagesbericht_erinnerung.sql", "20261125000000_tagesbericht_thema_garde.sql",
  "20261125100000_tagesbericht_datenschutz.sql", "20261125110000_tagesbericht_aufbewahrung.sql",
  "20261125120000_tagesbericht_kein_40001.sql", "20261125200000_tagesbericht_vertretung.sql",
  "20261125220000_tagesbericht_dialog.sql", "20261125240000_tagesbericht_ziele.sql"];
const LERNEN = "20261125230000_tagesbericht_lernen.sql";
const LISTE = ["tagesbericht_eintraege", "tagesbericht_tage", "tagesbericht_erinnerungen", "tagesbericht_rueckmeldungen",
  "tagesbericht_faden_gelesen", "tagesbericht_gf_punkte", "tagesbericht_weitergaben", "tagesbericht_ziel_messpunkte",
  "tagesbericht_ziel_schritte", "tagesbericht_ziele", "tagesbericht_absagen", "tagesbericht_fenster"];
const MARKE = "— geschwärzt —";

const uid = (i) => `00000000-0000-4000-8000-0000112531${String(i).padStart(2, "0")}`;
const K = Object.freeze({
  gf:   { sub: uid(1), email: "gabi.gerlach@tba3.test", role: "disposition", drole: "chefin",     name: "Gabi Gerlach", aktiv: true },
  bea:  { sub: uid(2), email: "bea.berg@tba3.test",     role: "disposition", drole: "verwaltung", name: "Bea Berg",     aktiv: true },
  carl: { sub: uid(3), email: "carl.conrad@tba3.test",  role: "disposition", drole: "verwaltung", name: "Carl Conrad",  aktiv: true },
  mia:  { sub: uid(4), email: "mia.moser@tba3.test",    role: "mitarbeiter", maId: "mia-m-tba3",  name: "Mia Moser",    aktiv: true },
});
const T = { tank: uid(11), ln: uid(12) };
const R = { gfBea: uid(31), beaAntwort: uid(32), beaStellung: uid(33), gfCarl: uid(34), carlAntwort: uid(35), beaZurueck: uid(36), neu: uid(37) };
const W = { beaCarl: uid(41), carlBea: uid(42), neu: uid(43) };
const Z = { ezBea: uid(51), ezCarl: uid(52), zfTank: uid(53), zfTank27: uid(54), zfLn: uid(55) };
const S = { bea: uid(61), ln: uid(62) };
const M = { bea: uid(71), carl: uid(72) };
const FE = { alt: uid(81), offen: uid(82) };
const HEUTE = "2026-11-20";
// chaque texte du banc : jamais dans une korrektur, jamais chez un autre
const TXT = { gfBea: "GF-RM-BEA-GEHEIM", beaAntwort: "BEA-ANTWORT-GEHEIM", beaStellung: "BEA-STELLUNG-GEHEIM",
  gfCarl: "GF-RM-CARL-GEHEIM", carlAntwort: "CARL-ANTWORT-GEHEIM", beaZurueck: "BEA-ZURUECK-GEHEIM",
  wBea: "BEA-NOTIZ-W-GEHEIM", wCarl: "CARL-NOTIZ-W-GEHEIM", ezBeschr: "BEA-EZ-BESCHR-GEHEIM", ezNotiz: "BEA-STAND-NOTIZ-GEHEIM",
  schritt: "BEA-SCHRITT-GEHEIM", mpBea: "BEA-MP-NOTIZ-GEHEIM", mpCarl: "CARL-MP-NOTIZ-GEHEIM", ezCarl: "CARL-EZ-GEHEIM",
  zfTitel: "Tankquote Q4", eBea: "Bea Erledigt 17" };

let db, avant = {}, zaehlerVorher;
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
const rpc = (wer, sql, p) => als(wer, () => q(sql, p)).then((r) => r[0].r);
const auskunft = (wer, jahr = null) => rpc(wer, "select public.tagesbericht_auskunft($1) r", [jahr]);
const sw = (wer, objekt, id, feld, version) =>
  rpc(wer, "select public.tagesbericht_stufen_schwaerzen($1, $2, $3, $4) r", [objekt, id, feld, version]);
const purgen = (wer, stichtag, aus) => als(wer, () => (stichtag === undefined && aus === undefined
  ? q("select public.tagesbericht_aufbewahrung_purgen() r")
  : q("select public.tagesbericht_aufbewahrung_purgen($1, $2) r", [stichtag ?? null, aus ?? null]))).then((r) => r[0].r);
const SCHLUESSEL = ["tagesbericht:modul", "tagesbericht:datenschutz", "tagesbericht:dialog", "tagesbericht:ziele",
  "tagesbericht:vertretung", "tagesbericht:aufbewahrung_loeschen"];
const schalter = (werte) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - $2::text[]) || excluded.value`,
  [JSON.stringify(werte), SCHLUESSEL]);
const DS = { "tagesbericht:modul": "an", "tagesbericht:datenschutz": "an" };
const ALLE = { ...DS, "tagesbericht:dialog": "an", "tagesbericht:ziele": "an", "tagesbericht:vertretung": "an" };
const anzahl = async (t) => (await eins(`select count(*)::int n from public.${t}`)).n;
const zahlen = async (liste = LISTE) => Object.fromEntries(await Promise.all(liste.map(async (t) => [t, await anzahl(t)])));
const protokolle = () => anzahl("tagesbericht_loeschprotokoll");
const koerper = async (sig) => (await eins(`select md5(pg_get_functiondef(to_regprocedure('public.${sig}'))) m`)).m;
const zaehler = async () => ({
  event_log: (await eins("select count(*)::int n from public.event_log where tabelle is distinct from 'app_config'")).n,
  event_log_tb: (await eins("select count(*)::int n from public.event_log where tabelle like 'tagesbericht%'")).n,
  app_state: (await eins("select count(*)::int n from public.app_state")).n,
});
/** Le nombre de lignes de CHAQUE table du schéma public, sauf les 12 de la liste fermée. */
async function alleAnderen() {
  const tabellen = (await q(`select c.relname t from pg_class c join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind in ('r', 'p') and not c.relispartition order by 1`)).map((x) => x.t);
  const out = {};
  for (const t of tabellen) if (!LISTE.includes(t)) out[t] = await anzahl(t);
  out.event_log = (await eins("select count(*)::int n from public.event_log where tabelle is distinct from 'app_config'")).n;
  return out;
}

beforeAll(async () => {
  expect(migrationsListe()).toContain(MIG);
  db = await weltAufbauen({ ohne: ["20261223638000_dossier_lohn_einmal_1223.sql", "20261223668000_vertretungsplan_ein_gang_1224.sql", ...KETTE, LERNEN, MIG, "20261125210000_tagesbericht_vorrat.sql", "20261125260000_tagesbericht_auftrag.sql", "20261125340000_tagesbericht_auftrag_auskunft.sql", "20261125280000_tagesbericht_vorschlag.sql", "20261125300000_tagesbericht_zielgespraech.sql", "20261125320000_tagesbericht_uebergabe.sql", "20261125330000_tagesbericht_hinweis_angaben.sql", "20261125400000_tagesbericht_hinweis_textfassung_2.sql", "20261125350000_tagesbericht_auskunft_vorschlag.sql", "20261125360000_tagesbericht_purge_zielgespraech.sql", "20261125370000_tagesbericht_purge_auftrag_empfang.sql", "20261125380000_tagesbericht_auskunft_zielgespraech.sql", "20261125390000_tagesbericht_purge_fenster_offen.sql", "20261125410000_tagesbericht_purge_ablauf.sql", "20261125420000_tagesbericht_purge_ablauf_aufgaben.sql", "20261125430000_tagesbericht_purge_ablauf_verlauf.sql", "20261126100000_tagesbericht_kompakt.sql", "20261126110000_tagesbericht_vorrat_ruhe.sql", "20261126120000_tagesbericht_fristen.sql", "20261126200000_tagesbericht_konten_namen.sql", "20261126210000_tagesbericht_hinweis_textfassung3.sql", "20261126230000_tagesbericht_uebergabe_quittung.sql", "20261126240000_tagesbericht_hinweis_textfassung4.sql", "20261126250000_tagesbericht_vorrat_standard_reell.sql", "20261127100000_tagesbericht_schulung_erfasst.sql", "20261127110000_tagesbericht_ohne_gf.sql", "20261127120000_tagesbericht_anhang.sql", "20261128150000_tagesbericht_anhang_dsgvo.sql", "20261128300000_tagesbericht_anhang_loeschen.sql", "20261128301000_tagesbericht_hinweis_textfassung5.sql", "20261128410000_tagesbericht_loeschauftraege_versuche.sql", "20261128411000_tagesbericht_loeschprotokoll_ohne_person.sql", "20261128413000_tagesbericht_hinweis_textfassung5_korrektur.sql", "20261125270000_tagesbericht_ablauf.sql"] });   // C (intégration TB.2) : hors du monde, elle exige D1   // G1 (260000, 340000) : hors du monde (intégration TB.2)   // F2 (280000) : hors du monde (intégration TB.2)   // E4 (300000) : hors du monde (intégration TB.2)   // D4 (320000) : hors du monde (intégration TB.2)   // A+2b (330000) : hors du monde (intégration TB.2)
  for (const f of KETTE) await spielen(db, f);
  for (const k of Object.values(K)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, $3, $4, $5, $6, $7)",
      [k.sub, k.email, k.role, k.drole || null, k.maId || null, k.name, k.aktiv]);
  }
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$;`);
  await q("select set_config('tb.heute', $1, false)", [HEUTE]);

  // le référentiel et un jour, par les RPC du lot 1 (clé du module seule)
  await schalter({ "tagesbericht:modul": "an" });
  await rpc("gf", "select public.tagesbericht_stamm_schreiben($1::jsonb) r", [JSON.stringify([
    { art: "funktion", id: "tank", name: "Tank", position: 1 },
    { art: "funktion", id: "ln", name: "Leistungsnachweise", position: 2 },
    { art: "thema", id: T.tank, funktion_id: "tank", titel: "Tankbelege prüfen", position: 1, gueltig_ab: "2026-01-01" },
    { art: "thema", id: T.ln, funktion_id: "ln", titel: "LN schreiben", position: 1, gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(21), profil_id: K.bea.sub, funktion_id: "tank", rolle: "haupt", gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(22), profil_id: K.carl.sub, funktion_id: "ln", rolle: "haupt", gueltig_ab: "2026-01-01" },
  ])]);
  await rpc("bea", "select public.tagesbericht_tag_schreiben($1, $2::jsonb, null) r",
    ["2026-11-17", JSON.stringify({ status: "buero", eintraege: [{ thema_id: T.tank, erledigt: TXT.eBea }] })]);
  await schalter({});

  // D (posé en base) : un remplaçant de rang 1 avec une trace D0 ; deux fenêtres ; une absage
  await q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang, korrekturen)
    values ($1, $2, 'ln', 'vertretung', '2026-01-01', 1, '[{"feld":"gueltig_ab","vorher":"2026-02-01","am":"2026-03-01T08:00:00Z"}]')`, [uid(23), K.bea.sub]);
  await q(`insert into public.tagesbericht_fenster (id, profil_id, von, bis, quelle, korrekturen) values
    ($1, $3, '2026-12-01', '2026-12-05', 'selbst', '[{"feld":"bis","vorher":"2026-12-03","am":"2026-11-01T08:00:00Z","durch":"selbst"}]'),
    ($2, $3, '2027-02-01', null, 'leitung', '[]')`, [FE.alt, FE.offen, K.bea.sub]);
  await q("insert into public.tagesbericht_absagen (funktion_id, profil_id, datum) values ('ln', $1, '2026-11-25'), ('ln', $1, '2027-01-12')", [K.bea.sub]);

  // B (posé en base) : le fil du 17 de Bea, un fil de Carl, un point, deux Weitergaben, des lectures
  const rm = (id, profil, von, art, text, datum = "2026-11-17") => q(`insert into public.tagesbericht_rueckmeldungen
    (id, profil_id, datum, thema_id, von, art, text, client_id) values ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [id, K[profil].sub, datum, T.tank, K[von].sub, art, text, "banc-" + id.slice(-8)]);
  await rm(R.gfBea, "bea", "gf", "rueckmeldung", TXT.gfBea);
  await rm(R.beaAntwort, "bea", "bea", "antwort", TXT.beaAntwort);
  await rm(R.beaStellung, "bea", "bea", "stellungnahme", TXT.beaStellung);
  await rm(R.gfCarl, "carl", "gf", "rueckmeldung", TXT.gfCarl);
  await rm(R.carlAntwort, "carl", "carl", "antwort", TXT.carlAntwort);
  await rm(R.beaZurueck, "bea", "bea", "antwort", TXT.beaZurueck);
  await rm(R.neu, "bea", "gf", "rueckmeldung", "GF-RM-2027", "2027-01-15");
  await q(`insert into public.tagesbericht_gf_punkte (profil_id, datum, thema_id, dringend, client_id, erledigt_am, erledigt_von)
    values ($1, '2026-11-17', $2, true, 'banc-punkt-0001', '2026-11-18T09:00:00Z', $3),
           ($1, '2027-01-15', null, false, 'banc-punkt-0002', null, null)`, [K.bea.sub, T.tank, K.gf.sub]);
  await q(`insert into public.tagesbericht_weitergaben (id, thema_id, datum, von, an, notiz, status, client_id) values
    ($1, $4, '2026-11-20', $5, $6, $7, 'angenommen', 'banc-wg-00001'),
    ($2, $8, '2026-11-19', $6, $5, $9, 'abgelehnt', 'banc-wg-00002'),
    ($3, $4, '2027-01-15', $5, $6, null, 'angeboten', 'banc-wg-00003')`,
  [W.beaCarl, W.carlBea, W.neu, T.tank, K.bea.sub, K.carl.sub, TXT.wBea, T.ln, TXT.wCarl]);
  await q(`insert into public.tagesbericht_faden_gelesen (leser, profil_id, datum, gelesen_am) values
    ($1, $1, '2026-11-17', '2026-11-17T10:00:00Z'), ($2, $1, '2026-11-17', '2026-11-17T11:00:00Z'),
    ($2, $3, '2026-11-17', '2026-11-17T12:00:00Z'), ($1, $1, '2027-01-15', '2027-01-15T12:00:00Z')`, [K.bea.sub, K.gf.sub, K.carl.sub]);

  // E (posé en base) : Entwicklungsziele de Bea et de Carl ; Funktionsziele (Q4 2026, Q1 2027 qui suit, Q3 2026 seul)
  await q(`insert into public.tagesbericht_ziele (id, art, profil_id, titel, beschreibung, von, bis, messart, stand, stand_notiz,
      gesetzt_von, geaendert_von) values
    ($1, 'person', $3, 'Bea Entwicklung', $4, '2026-07-01', '2026-12-31', 'meilensteine', 'in_arbeit', $5, $6, $6),
    ($2, 'person', $7, $8, null, '2026-07-01', '2026-12-31', 'janein', 'offen', null, $6, $6)`,
  [Z.ezBea, Z.ezCarl, K.bea.sub, TXT.ezBeschr, TXT.ezNotiz, K.gf.sub, K.carl.sub, TXT.ezCarl]);
  await q(`insert into public.tagesbericht_ziele (id, art, funktion_id, titel, von, bis, messart, richtung, startwert, zielwert, folgt_auf, gesetzt_von) values
    ($1, 'funktion', 'tank', $4, '2026-10-01', '2026-12-31', 'messpunkt', 'mindestens', 0, 10, null, $5),
    ($2, 'funktion', 'tank', 'Tankquote Q1', '2027-01-01', '2027-03-31', 'messpunkt', 'mindestens', 0, 10, $1, $5),
    ($3, 'funktion', 'ln', 'LN-Ziel Q3', '2026-07-01', '2026-09-30', 'meilensteine', null, null, null, null, $5)`,
  [Z.zfTank, Z.zfTank27, Z.zfLn, TXT.zfTitel, K.gf.sub]);
  await q(`insert into public.tagesbericht_ziel_schritte (id, ziel_id, titel, position) values ($1, $2, $3, 1), ($4, $5, 'LN-Schritt', 1)`,
    [S.bea, Z.ezBea, TXT.schritt, S.ln, Z.zfLn]);
  await q(`insert into public.tagesbericht_ziel_messpunkte (id, ziel_id, datum, wert, notiz, erfasst_von) values
    ($1, $3, '2026-11-02', 4, $4, $5), ($2, $3, '2026-11-09', 5, $6, $7)`,
  [M.bea, M.carl, Z.zfTank, TXT.mpBea, K.bea.sub, TXT.mpCarl, K.carl.sub]);
  await q(`update public.tagesbericht_eintraege e set ziel_id = $1, hindernis_art = 'technik', zielbezug = 'Bea Hindernis 17'
    from public.tagesbericht_tage g where g.id = e.tag_id and g.profil_id = $2 and g.datum = '2026-11-17'`, [Z.zfTank, K.bea.sub]);
  // un jour de Bea en 2027 (gardé par la purge)
  await q(`with g as (insert into public.tagesbericht_tage (profil_id, datum, status) values ($1, '2027-01-15', 'buero') returning id)
    insert into public.tagesbericht_eintraege (tag_id, thema_id, erledigt) select g.id, $2, 'Bea 2027' from g`, [K.bea.sub, T.tank]);

  // l'Auskunft de 20261125100000 (A+1a), avant la migration : la mesure de « clés d'étape AUS = au bit près »
  await schalter(ALLE);
  for (const wer of ["bea", "gf"]) {
    avant[wer] = { summe: await auskunft(wer), j2026: await auskunft(wer, 2026) };
  }
  avant.auskunft = await koerper("tagesbericht_auskunft(integer)");
  avant.purgen = await koerper("tagesbericht_aufbewahrung_purgen(date,boolean)");
  await schalter({});
  zaehlerVorher = await zaehler();
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("Tagesbericht · A+3 · DSGVO des étapes", () => {
  it("⓪ sans la migration : pas de Schwärzen d'étape (42883) ; garde : table d'étape absente → P0001, rien posé ; puis la migration (deux fois)", async () => {
    expect((await eins("select to_regprocedure('public.tagesbericht_stufen_schwaerzen(text,uuid,text,integer)')::text p")).p).toBeNull();
    await schalter(ALLE);
    expect(await code(sw("bea", "rueckmeldung", R.beaAntwort, "text", 1))).toBe("42883");
    expect(Object.keys(await auskunft("bea")).sort()).toEqual(["erinnerungen", "jahre", "person", "zuordnungen"]);
    await schalter({});
    await db.exec("alter table public.tagesbericht_absagen rename to banc_absagen_weg");
    try {
      const e = await code(spielen(db, MIG));
      expect(e).toMatch(/P0001|braucht 20261125100000/);
      expect((await eins("select to_regprocedure('public.tagesbericht_stufen_schwaerzen(text,uuid,text,integer)')::text p")).p).toBeNull();
      expect(await koerper("tagesbericht_auskunft(integer)"), "rien posé").toBe(avant.auskunft);
    } finally { await db.exec("alter table public.banc_absagen_weg rename to tagesbericht_absagen"); }
    await spielen(db, MIG);
    await spielen(db, MIG);
    expect((await eins("select to_regprocedure('public.tagesbericht_stufen_schwaerzen(text,uuid,text,integer)')::text p")).p).not.toBeNull();
    expect(await koerper("tagesbericht_auskunft(integer)")).not.toBe(avant.auskunft);
    expect(await koerper("tagesbericht_aufbewahrung_purgen(date,boolean)")).not.toBe(avant.purgen);
  });

  it("① clés d'étape AUS (dialog, ziele, vertretung absentes ou « aus ») : l'Auskunft = celle d'A+1a au bit près", async () => {
    for (const werte of [DS, { ...DS, "tagesbericht:dialog": "aus", "tagesbericht:ziele": "ja", "tagesbericht:vertretung": "aus" }]) {
      await schalter(werte);
      for (const wer of ["bea", "gf"]) {
        expect(JSON.stringify(await auskunft(wer)), wer).toBe(JSON.stringify(avant[wer].summe));
        expect(JSON.stringify(await auskunft(wer, 2026)), wer).toBe(JSON.stringify(avant[wer].j2026));
      }
    }
  });

  it("② Auskunft B : reçues et écrites, Stellungnahme, punkte, weitergaben, gelesen — un rôle, jamais l'uuid d'autrui", async () => {
    await schalter({ ...DS, "tagesbericht:dialog": "an" });
    const a = await auskunft("bea");
    expect(Object.keys(a).sort()).toEqual(["dialog", "erinnerungen", "jahre", "person", "zuordnungen"]);
    const n = a.dialog.nachrichten;
    expect(n.map((x) => x.id).sort()).toEqual([R.gfBea, R.beaAntwort, R.beaStellung, R.beaZurueck, R.neu].sort());
    const gf = n.find((x) => x.id === R.gfBea);
    expect(gf).toMatchObject({ art: "rueckmeldung", von_rolle: "leitung", text: TXT.gfBea, eigener_bericht: true, schwaerzbar: false,
      version: 1, titel: "Tankbelege prüfen" });
    expect(n.find((x) => x.id === R.beaStellung)).toMatchObject({ art: "stellungnahme", von_rolle: "selbst", text: TXT.beaStellung, schwaerzbar: true });
    expect(a.dialog.punkte).toHaveLength(2);
    // les deux points sont posés dans la même transaction (même gesetzt_am) : l'ordre « gesetzt_am, id » départage par
    // un uuid aléatoire — on cherche le point par sa date, pas par son rang (banc instable 1 fois sur 2 sinon)
    expect(a.dialog.punkte.find((p) => p.datum === "2026-11-17")).toMatchObject({ dringend: true, status: "erledigt" });
    expect(a.dialog.punkte.find((p) => p.datum === "2027-01-15")).toMatchObject({ dringend: false, status: "offen" });
    for (const p of a.dialog.punkte) expect(Object.keys(p)).not.toContain("erledigt_von");
    expect(a.dialog.weitergaben.gegeben.map((w) => w.id).sort()).toEqual([W.beaCarl, W.neu].sort());
    expect(a.dialog.weitergaben.gegeben.find((w) => w.id === W.beaCarl)).toMatchObject({ notiz: TXT.wBea, schwaerzbar: true, version: 1 });
    expect(a.dialog.weitergaben.erhalten.map((w) => w.id)).toEqual([W.carlBea]);
    for (const w of [...a.dialog.weitergaben.gegeben, ...a.dialog.weitergaben.erhalten]) {
      expect(Object.keys(w)).not.toContain("an");
      expect(Object.keys(w)).not.toContain("von");
    }
    expect(a.dialog.gelesen).toEqual([
      { datum: "2026-11-17", gelesen_am: expect.any(String), eigener_bericht: true },
      { datum: "2027-01-15", gelesen_am: expect.any(String), eigener_bericht: true }]);
    const s = JSON.stringify(a);
    for (const x of [K.gf.sub, K.carl.sub, TXT.gfCarl, TXT.carlAntwort]) expect(s, x).not.toContain(x);
    // la GF : ce qu'elle a écrit dans le rapport d'un autre, sans le profil de ce rapport
    const g = await auskunft("gf");
    expect(g.dialog.nachrichten.map((x) => x.id).sort()).toEqual([R.gfBea, R.gfCarl, R.neu].sort());
    expect(g.dialog.nachrichten.every((x) => x.eigener_bericht === false && x.von_rolle === "selbst")).toBe(true);
    expect(g.dialog.gelesen.map((x) => x.eigener_bericht)).toEqual([false, false]);
    const gs = JSON.stringify(g);
    for (const x of [K.bea.sub, K.carl.sub, TXT.beaAntwort, TXT.carlAntwort]) expect(gs, x).not.toContain(x);
  });

  it("③ Auskunft E : SES Entwicklungsziele (sans auteur), Meilensteine, SES notes de Messpunkt ; année : zielbezuege", async () => {
    await schalter({ ...DS, "tagesbericht:ziele": "an" });
    const a = await auskunft("bea");
    expect(Object.keys(a).sort()).toEqual(["erinnerungen", "jahre", "person", "ziele", "zuordnungen"]);
    expect(a.ziele.entwicklungsziele.map((z) => z.id)).toEqual([Z.ezBea]);
    const ez = a.ziele.entwicklungsziele[0];
    expect(ez).toMatchObject({ beschreibung: TXT.ezBeschr, stand: "in_arbeit", stand_notiz: TXT.ezNotiz, version: 1, schwaerzbar: true });
    expect(ez.schritte).toEqual([{ id: S.bea, titel: TXT.schritt, position: 1, erledigt_am: null, archiviert: false, schwaerzbar: true }]);
    for (const k of ["gesetzt_von", "geaendert_von", "profil_id"]) expect(Object.keys(ez)).not.toContain(k);
    expect(a.ziele.messpunkt_notizen).toEqual([expect.objectContaining({ id: M.bea, ziel_titel: TXT.zfTitel, notiz: TXT.mpBea, wert: 4, version: 1 })]);
    const s = JSON.stringify(a);
    for (const x of [K.gf.sub, K.carl.sub, TXT.ezCarl, TXT.mpCarl]) expect(s, x).not.toContain(x);
    const j = await auskunft("bea", 2026);
    expect(j.zielbezuege).toEqual([{ datum: "2026-11-17", thema_id: T.tank, ziel_id: Z.zfTank, ziel_titel: TXT.zfTitel, hindernis_art: "technik" }]);
    expect(Object.keys(await auskunft("carl"))).not.toContain("dialog");
  });

  it("④ Auskunft D : fenster, absagen, zuordnungen (rang, korrekturen) ; chaque section seule sous sa clé", async () => {
    await schalter({ ...DS, "tagesbericht:vertretung": "an" });
    const a = await auskunft("bea");
    expect(Object.keys(a).sort()).toEqual(["erinnerungen", "jahre", "person", "vertretung", "zuordnungen"]);
    expect(a.vertretung.fenster.map((f) => [f.id, f.quelle, f.bis])).toEqual([[FE.alt, "selbst", "2026-12-05"], [FE.offen, "leitung", null]]);
    expect(a.vertretung.fenster[0].korrekturen).toEqual([{ feld: "bis", vorher: "2026-12-03", am: "2026-11-01T08:00:00Z", durch: "selbst" }]);
    expect(a.vertretung.absagen.map((x) => [x.funktion, x.datum])).toEqual([["Leistungsnachweise", "2026-11-25"], ["Leistungsnachweise", "2027-01-12"]]);
    expect(a.vertretung.zuordnungen.find((z) => z.art === "vertretung")).toMatchObject({ funktion_id: "ln", rang: 1 });
    expect(JSON.stringify(a)).not.toContain(K.gf.sub);
    await schalter(ALLE);
    expect(Object.keys(await auskunft("bea")).sort()).toEqual(["dialog", "erinnerungen", "jahre", "person", "vertretung", "ziele", "zuordnungen"]);
    expect(Object.keys(await auskunft("bea", 2026)).sort()).toEqual(["jahr", "tage", "themen", "zielbezuege"]);
  });

  it("⑤ Schwärzen B : soi (« selbst ») ; leitung sur un autre (« leitung ») ; refus · autrui 42501, version PT409, déjà / retiré / inconnu 22023, clés AUS, anon, Mitarbeiter 42501", async () => {
    await schalter(ALLE);
    // refus d'abord : rien ne bouge
    const roh = async (id) => eins("select text, korrekturen from public.tagesbericht_rueckmeldungen where id = $1", [id]);
    const vorher = await roh(R.gfBea);
    expect(await code(sw("bea", "rueckmeldung", R.gfBea, "text", 1)), "texte de la GF").toBe("42501");
    expect(await code(sw("carl", "rueckmeldung", R.beaAntwort, "text", 1)), "texte d'autrui").toBe("42501");
    expect(await code(sw(null, "rueckmeldung", R.beaAntwort, "text", 1))).toBe("42501");
    expect(await code(sw("mia", "rueckmeldung", R.beaAntwort, "text", 1))).toBe("42501");
    expect(await code(sw("bea", "rueckmeldung", R.beaAntwort, "text", 2)), "version dépassée").toBe("PT409");
    expect(await code(sw("bea", "rueckmeldung", R.beaAntwort, "text", null))).toBe("PT409");
    expect(await code(sw("bea", "rueckmeldung", R.beaAntwort, "notiz", 1)), "champ inconnu").toBe("22023");
    expect(await code(sw("bea", "tag", R.beaAntwort, "text", 1)), "objet inconnu").toBe("22023");
    expect(await code(sw("bea", "rueckmeldung", uid(99), "text", 1)), "inconnue").toBe("22023");
    await schalter({ ...ALLE, "tagesbericht:dialog": "aus" });
    expect(await code(sw("bea", "rueckmeldung", R.beaAntwort, "text", 1)), "clé dialog AUS").toBe("42501");
    await schalter({ ...ALLE, "tagesbericht:datenschutz": "aus" });
    expect(await code(sw("bea", "rueckmeldung", R.beaAntwort, "text", 1)), "clé datenschutz AUS").toBe("42501");
    await schalter(ALLE);
    expect(await roh(R.gfBea)).toEqual(vorher);
    expect((await roh(R.beaAntwort)).text).toBe(TXT.beaAntwort);
    // soi
    const r = await sw("bea", "rueckmeldung", R.beaAntwort, "text", 1);
    expect(r).toEqual({ objekt: "rueckmeldung", id: R.beaAntwort, feld: "text", geschwaerzt: true, durch: "selbst", version: 2 });
    const nach = await roh(R.beaAntwort);
    expect(nach.text).toBe(MARKE);
    expect(nach.korrekturen).toEqual([{ art: "geschwaerzt", feld: "text", am: expect.any(String), durch: "selbst" }]);
    expect(await code(sw("bea", "rueckmeldung", R.beaAntwort, "text", 2)), "déjà schwärzé").toBe("22023");
    const a = await auskunft("bea");
    expect(a.dialog.nachrichten.find((x) => x.id === R.beaAntwort)).toMatchObject({ text: null, geschwaerzt: true, schwaerzbar: false, version: 2 });
    // la lecture du dialogue (B) ne rend plus le texte
    const d = await rpc("bea", "select public.tagesbericht_dialog_lesen(null, '2026-11-01', '2026-11-30') r");
    expect(d.nachrichten.find((x) => x.id === R.beaAntwort)).toMatchObject({ text: null, geschwaerzt: true });
    // la leitung sur le texte d'un autre
    const l = await sw("gf", "rueckmeldung", R.carlAntwort, "text", 1);
    expect(l).toMatchObject({ durch: "leitung", version: 2 });
    expect((await roh(R.carlAntwort)).korrekturen[0].durch).toBe("leitung");
  });

  it("⑤ bis · la GF schwärzt depuis le fil : chaque message de tagesbericht_dialog_lesen porte la version (1 + korrekturen) qu'attend stufen_schwaerzen (décision TB.2)", async () => {
    await schalter(ALLE);
    const fil = async () => (await rpc("gf", "select public.tagesbericht_dialog_lesen($1, '2026-11-01', '2026-11-30') r", [K.bea.sub])).nachrichten;
    const m = (await fil()).find((x) => x.id === R.beaStellung);
    expect(m).toMatchObject({ text: TXT.beaStellung, version: 1 });
    expect((await fil()).find((x) => x.id === R.beaAntwort)).toMatchObject({ geschwaerzt: true, version: 2 });   // schwärzé en ⑤
    expect(await sw("gf", "rueckmeldung", m.id, "text", m.version)).toMatchObject({ geschwaerzt: true, durch: "leitung", version: 2 });
    expect((await fil()).find((x) => x.id === R.beaStellung)).toMatchObject({ text: null, geschwaerzt: true, version: 2 });
    expect(await code(sw("gf", "rueckmeldung", m.id, "text", 2)), "déjà schwärzé").toBe("22023");
  });

  it("⑥ Schwärzen B Weitergabe : le donneur ; refus · le destinataire → 42501 ; la trace dans weitergaben.korrekturen", async () => {
    await schalter(ALLE);
    expect(await code(sw("carl", "weitergabe", W.beaCarl, "notiz", 1)), "destinataire").toBe("42501");
    expect(await code(sw("bea", "weitergabe", W.neu, "notiz", 1)), "sans note").toBe("22023");
    const r = await sw("bea", "weitergabe", W.beaCarl, "notiz", 1);
    expect(r).toMatchObject({ durch: "selbst", version: 2 });
    const w = await eins("select notiz, korrekturen from public.tagesbericht_weitergaben where id = $1", [W.beaCarl]);
    expect(w).toEqual({ notiz: MARKE, korrekturen: [{ art: "geschwaerzt", feld: "notiz", am: expect.any(String), durch: "selbst" }] });
    const a = await auskunft("bea");
    expect(a.dialog.weitergaben.gegeben.find((x) => x.id === W.beaCarl)).toMatchObject({ notiz: null, geschwaerzt: true, schwaerzbar: false });
  });

  it("⑦ Schwärzen E : stand_notiz (soi), titel (leitung seule), Meilenstein de SON objectif, Messpunkt saisi par soi ; refus · autrui, clé AUS, vide", async () => {
    await schalter(ALLE);
    const ziel = (id) => eins("select titel, beschreibung, stand_notiz, version, korrekturen from public.tagesbericht_ziele where id = $1", [id]);
    expect(await code(sw("bea", "ziel", Z.ezBea, "titel", 1)), "titre : leitung").toBe("42501");
    expect(await code(sw("bea", "ziel", Z.ezBea, "beschreibung", 1)), "description : leitung").toBe("42501");
    expect(await code(sw("carl", "ziel", Z.ezBea, "stand_notiz", 1)), "autrui").toBe("42501");
    expect(await code(sw("bea", "ziel", Z.ezBea, "warum", 1)), "vide").toBe("42501");   // warum : leitung seule, avant le contenu
    expect(await code(sw("gf", "ziel", Z.ezBea, "warum", 1)), "vide").toBe("22023");
    expect(await code(sw("bea", "messpunkt", M.carl, "notiz", 1)), "Messpunkt d'autrui").toBe("42501");
    expect(await code(sw("carl", "schritt", S.bea, "titel", 1)), "Meilenstein d'autrui").toBe("42501");
    await schalter({ ...ALLE, "tagesbericht:ziele": "aus" });
    expect(await code(sw("bea", "ziel", Z.ezBea, "stand_notiz", 1)), "clé ziele AUS").toBe("42501");
    await schalter(ALLE);
    expect((await ziel(Z.ezBea)).version).toBe(1);
    expect(await sw("bea", "ziel", Z.ezBea, "stand_notiz", 1)).toMatchObject({ durch: "selbst", version: 2 });
    expect(await code(sw("bea", "schritt", S.bea, "titel", 1)), "version de l'objectif dépassée").toBe("PT409");
    expect(await sw("bea", "schritt", S.bea, "titel", 2)).toMatchObject({ durch: "selbst", version: 3 });
    expect(await sw("gf", "ziel", Z.ezBea, "beschreibung", 3)).toMatchObject({ durch: "leitung", version: 4 });
    expect(await sw("gf", "ziel", Z.zfTank, "titel", 1)).toMatchObject({ durch: "leitung", version: 2 });
    expect(await sw("bea", "messpunkt", M.bea, "notiz", 1)).toMatchObject({ durch: "selbst", version: 2 });
    const z = await ziel(Z.ezBea);
    expect(z).toMatchObject({ titel: "Bea Entwicklung", beschreibung: MARKE, stand_notiz: MARKE, version: 4 });
    expect(z.korrekturen.map((k) => [k.art, k.feld, k.durch])).toEqual([["geschwaerzt", "stand_notiz", "selbst"],
      ["geschwaerzt", "schritt", "selbst"], ["geschwaerzt", "beschreibung", "leitung"]]);
    expect(z.korrekturen[1].schritt_id).toBe(S.bea);
    expect((await eins("select titel from public.tagesbericht_ziel_schritte where id = $1", [S.bea])).titel).toBe(MARKE);
    expect((await eins("select notiz from public.tagesbericht_ziel_messpunkte where id = $1", [M.bea])).notiz).toBe(MARKE);
    expect(await code(sw("bea", "ziel", Z.ezBea, "stand_notiz", 4)), "déjà schwärzé").toBe("22023");
    const a = await auskunft("bea");
    expect(a.ziele.entwicklungsziele[0]).toMatchObject({ stand_notiz: MARKE, schwaerzbar: false, version: 4 });
    expect(a.ziele.messpunkt_notizen[0]).toMatchObject({ notiz: null, geschwaerzt: true, schwaerzbar: false });
  });

  it("⑧ B zurücknehmen (20261125220000) : plus de texte en clair en base — la marque, la ligne reste ; l'Auskunft sans texte", async () => {
    await schalter(ALLE);
    const r = await rpc("bea", "select public.tagesbericht_rueckmeldung_zuruecknehmen($1) r", [R.beaZurueck]);
    expect(r).toMatchObject({ text: null, zurueckgezogen: true });
    const roh = await eins("select text, zurueckgezogen_am from public.tagesbericht_rueckmeldungen where id = $1", [R.beaZurueck]);
    expect(roh.text).toBe("— zurückgenommen —");
    expect(roh.zurueckgezogen_am).not.toBeNull();
    const all = JSON.stringify(await q("select to_jsonb(r) j from public.tagesbericht_rueckmeldungen r"));
    expect(all).not.toContain(TXT.beaZurueck);
    expect((await auskunft("bea")).dialog.nachrichten.find((x) => x.id === R.beaZurueck)).toMatchObject({ text: null, zurueckgezogen: true, schwaerzbar: false });
    expect(await code(sw("bea", "rueckmeldung", R.beaZurueck, "text", 1)), "retirée : rien à schwärzen").toBe("22023");
  });

  it("⑨ aucune korrektur ne porte un ancien texte ni un uuid de personne ; aucun texte schwärzé ne reste en base ; event_log et app_state intacts", async () => {
    const korr = JSON.stringify(await q(`select korrekturen from public.tagesbericht_rueckmeldungen union all
      select korrekturen from public.tagesbericht_weitergaben union all select korrekturen from public.tagesbericht_ziele
      union all select korrekturen from public.tagesbericht_ziel_messpunkte`));
    for (const x of [...Object.values(TXT), ...Object.values(K).map((k) => k.sub)]) expect(korr, x).not.toContain(x);
    const alles = JSON.stringify(await q(`select to_jsonb(x) j from public.tagesbericht_rueckmeldungen x union all
      select to_jsonb(x) from public.tagesbericht_weitergaben x union all select to_jsonb(x) from public.tagesbericht_ziele x
      union all select to_jsonb(x) from public.tagesbericht_ziel_schritte x union all select to_jsonb(x) from public.tagesbericht_ziel_messpunkte x`));
    for (const x of [TXT.beaAntwort, TXT.carlAntwort, TXT.wBea, TXT.ezNotiz, TXT.ezBeschr, TXT.schritt, TXT.mpBea, TXT.zfTitel, TXT.beaZurueck])
      expect(alles, x).not.toContain(x);
    expect(await zaehler()).toEqual(zaehlerVorher);
  });

  it("⑩ purge à blanc par défaut : faellig par table (liste FERMÉE de 12), rien effacé, nachher = vorher, un protocole", async () => {
    await schalter({});
    await q("select set_config('tb.heute', '2030-01-05', false)");
    const vorher = await zahlen();
    const n = await protokolle();
    const r = await purgen("dienst");
    expect(r.ausgefuehrt).toBe(false);
    expect(r.grenze).toBe("2027-01-01");
    expect(Object.keys(r.vorher).sort()).toEqual([...LISTE].sort());
    expect(r.faellig).toEqual({ tagesbericht_eintraege: 1, tagesbericht_tage: 1, tagesbericht_erinnerungen: 0,
      tagesbericht_rueckmeldungen: 6, tagesbericht_faden_gelesen: 3, tagesbericht_gf_punkte: 1, tagesbericht_weitergaben: 2,
      tagesbericht_ziel_messpunkte: 2, tagesbericht_ziel_schritte: 2, tagesbericht_ziele: 3, tagesbericht_absagen: 1,
      tagesbericht_fenster: 1 });
    expect(r.vorher).toEqual(vorher);
    expect(r.nachher).toEqual(r.vorher);
    expect(Object.values(r.geloescht).every((x) => x === 0)).toBe(true);
    expect(await zahlen()).toEqual(vorher);
    expect(await protokolle()).toBe(n + 1);
  });

  it("⑪ refus purge · réel sans aufbewahrung_loeschen (clés d'étape « an ») → 42501 ; authenticated → 42501 ; compte faux → P0001, tout annulé", async () => {
    const vorher = await zahlen();
    const n = await protokolle();
    await schalter({ ...ALLE });
    expect(await code(purgen("dienst", null, true))).toBe("42501");
    expect(await code(purgen("gf", null, false))).toBe("42501");
    expect(await code(purgen("bea"))).toBe("42501");
    await schalter({ "tagesbericht:aufbewahrung_loeschen": "an" });
    await db.exec(`create function public.banc_glisser() returns trigger language plpgsql as $$ begin
        insert into public.tagesbericht_absagen (funktion_id, profil_id, datum) values ('ln', '${K.carl.sub}', '2029-12-20');
        return null; end $$;
      create trigger banc_glisser after delete on public.tagesbericht_weitergaben for each statement execute function public.banc_glisser();`);
    try {
      expect(await code(purgen("dienst", null, true))).toBe("P0001");
    } finally {
      await db.exec("drop trigger banc_glisser on public.tagesbericht_weitergaben; drop function public.banc_glisser();");
    }
    expect(await zahlen(), "tout est annulé").toEqual(vorher);
    expect(await protokolle()).toBe(n);
  });

  it("⑫ purge réelle : exactement faellig ; objectif cité par folgt_auf gardé ; fenêtre « bis auf Weiteres » gardée ; 2027 gardé ; rejeu → 0", async () => {
    await schalter({ "tagesbericht:aufbewahrung_loeschen": "an" });
    const anderen = await alleAnderen();
    const r = await purgen("dienst", null, true);
    expect(r.ausgefuehrt).toBe(true);
    expect(r.geloescht).toEqual(r.faellig);
    for (const t of LISTE) expect(r.nachher[t], t).toBe(r.vorher[t] - r.geloescht[t]);
    expect(await zahlen()).toEqual(r.nachher);
    expect((await q("select id from public.tagesbericht_ziele order by id")).map((x) => x.id)).toEqual([Z.zfTank, Z.zfTank27].sort());
    expect(await q("select id from public.tagesbericht_ziel_messpunkte")).toEqual([]);
    expect((await q("select id from public.tagesbericht_fenster")).map((x) => x.id)).toEqual([FE.offen]);
    expect((await q("select datum::text d from public.tagesbericht_absagen")).map((x) => x.d)).toEqual(["2027-01-12"]);
    expect((await q("select id from public.tagesbericht_rueckmeldungen")).map((x) => x.id)).toEqual([R.neu]);
    expect((await q("select id from public.tagesbericht_weitergaben")).map((x) => x.id)).toEqual([W.neu]);
    expect((await q("select datum::text d from public.tagesbericht_tage")).map((x) => x.d)).toEqual(["2027-01-15"]);
    const r2 = await purgen("dienst", null, true);
    expect(Object.values(r2.geloescht).every((x) => x === 0)).toBe(true);
    expect(r2.faellig).toEqual(r2.geloescht);
    const nachher = await alleAnderen();
    expect(nachher.tagesbericht_loeschprotokoll).toBe(anderen.tagesbericht_loeschprotokoll + 2);
    avant.anderen = anderen;
  });

  it("⑬ liste fermée : toute autre table garde son compte (paie, temps, Urlaub, Abwesenheit, event_log, app_state) ; 12 DELETE sur la liste, rien d'autre", async () => {
    const nachher = await alleAnderen();
    const diff = Object.keys(nachher).filter((t) => nachher[t] !== avant.anderen[t]).map((t) => t);
    expect(diff, "seul le protocole bouge").toEqual(["tagesbericht_loeschprotokoll"]);
    const zeugen = Object.keys(nachher);
    expect(zeugen.filter((t) => /^lohn/.test(t)).length, "tables de paie présentes dans le monde").toBeGreaterThan(5);
    expect(zeugen).toEqual(expect.arrayContaining(["zeitbefunde", "urlaub_konto", "urlaub_buchungen", "lohn_abrechnungen",
      "event_log", "app_state", "tagesbericht_funktionen", "tagesbericht_themen", "tagesbericht_zuordnungen", "tagesbericht_personen"]));
    // Urlaub / Abwesenheit : le module RH garde ses demandes dans urlaub_* (aucune table « abwesenheit » dans le monde)
    expect(zeugen.filter((t) => /^urlaub_/.test(t)).length, "tables d'Urlaub / d'absence présentes").toBeGreaterThan(2);
    for (const t of ["tagesbericht_funktionen", "tagesbericht_themen", "tagesbericht_zuordnungen"]) expect(nachher[t], t).toBeGreaterThan(0);
    const nu = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8").replace(/--[^\n]*/g, "");
    const deletes = [...nu.matchAll(/\bdelete\s+from\s+([a-z0-9_."]+)/gi)].map((m) => m[1]);
    expect(deletes).toEqual(LISTE.map((t) => "public." + t));
    expect((nu.match(/\bdelete\b/gi) || []).length, "aucun autre DELETE").toBe(12);
    expect(nu).not.toMatch(/\btruncate\b|\bdrop\b/i);
    expect(nu).not.toMatch(/role_permissions|rechte_katalog|event_log|app_state/i);
    expect(nu).not.toMatch(/\b(lohn|urlaub|abwesenheit|zeitbefund|stundenzettel)\w*/i);
    expect(nu).not.toMatch(/\bexecute\s+(format|'|\$)/i);
  });

  it("⑭ verrou : SHARE ROW EXCLUSIVE sur les 12 tables au réel seulement ; à blanc, aucun", async () => {
    await schalter({ "tagesbericht:aufbewahrung_loeschen": "an" });
    async function verrous(aus) {
      await db.exec("begin");
      try {
        await db.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ role: "service_role" })]);
        await db.exec("set local role service_role");
        await q("select public.tagesbericht_aufbewahrung_purgen(null, $1) r", [aus]);
        await db.exec("reset role");
        return (await q(`select c.relname t, l.mode from pg_locks l join pg_class c on c.oid = l.relation
          where l.pid = pg_backend_pid() and l.locktype = 'relation' and l.granted and c.relname = any($1) order by 1, 2`, [LISTE]));
      } finally { await db.exec("rollback"); }
    }
    expect((await verrous(false)).filter((x) => x.mode === "ShareRowExclusiveLock")).toEqual([]);
    expect((await verrous(true)).filter((x) => x.mode === "ShareRowExclusiveLock").map((x) => x.t).sort()).toEqual([...LISTE].sort());
    await schalter({});
    await q("select set_config('tb.heute', $1, false)", [HEUTE]);
  });

  it("⑮ droits : EXECUTE, SECURITY DEFINER, search_path '' ; interne service_role seul ; aucun 40001 ni droit dans le texte", async () => {
    const recht = (f, r) => eins(`select has_function_privilege($1, 'public.${f}', 'execute') x`, [r]).then((x) => x.x);
    const sws = "tagesbericht_stufen_schwaerzen(text,uuid,text,integer)";
    expect(await recht(sws, "authenticated")).toBe(true);
    expect(await recht(sws, "service_role")).toBe(true);
    expect(await recht(sws, "anon")).toBe(false);
    for (const f of ["tagesbericht_stufen_version(text,uuid)", "tagesbericht_aufbewahrung_purgen(date,boolean)"]) {
      expect(await recht(f, "authenticated"), f).toBe(false);
      expect(await recht(f, "anon"), f).toBe(false);
      expect(await recht(f, "service_role"), f).toBe(true);
    }
    expect(await recht("tagesbericht_auskunft(integer)", "authenticated")).toBe(true);
    expect(await recht("tagesbericht_auskunft(integer)", "anon")).toBe(false);
    for (const f of [sws, "tagesbericht_stufen_version(text,uuid)", "tagesbericht_auskunft(integer)", "tagesbericht_aufbewahrung_purgen(date,boolean)"]) {
      const p = await eins(`select prosecdef d, proconfig c from pg_proc where oid = 'public.${f}'::regprocedure`);
      expect(p.d, f).toBe(true);
      expect(p.c, f).toEqual(["search_path=\"\""]);
    }
    expect(await eins("select relrowsecurity r from pg_class where oid = 'public.tagesbericht_weitergaben'::regclass")).toEqual({ r: true });
    expect(await code(als("bea", () => q("select korrekturen from public.tagesbericht_weitergaben")))).toBe("42501");
    const nu = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8").replace(/--[^\n]*/g, "");
    expect(nu).not.toMatch(/40001/);
    expect(nu).not.toMatch(/grant\s+(select|insert|update|delete|all)\b/i);
    expect(nu).not.toMatch(/grant execute[^;]*\banon\b/i);
  });

  it("⑯ aller → retour (corps d'avant À L'OCTET, fonctions neuves parties, colonne gardée) → re-aller", async () => {
    const aller = { a: await koerper("tagesbericht_auskunft(integer)"), p: await koerper("tagesbericht_aufbewahrung_purgen(date,boolean)") };
    const wg = await q("select id, notiz, korrekturen from public.tagesbericht_weitergaben order by id");
    await db.exec(ohneSupabaseExtension(fs.readFileSync(INVERSE, "utf8")));
    expect(await koerper("tagesbericht_auskunft(integer)")).toBe(avant.auskunft);
    expect(await koerper("tagesbericht_aufbewahrung_purgen(date,boolean)")).toBe(avant.purgen);
    for (const f of ["tagesbericht_stufen_schwaerzen(text,uuid,text,integer)", "tagesbericht_stufen_version(text,uuid)"])
      expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).toBeNull();
    expect(await q("select id, notiz, korrekturen from public.tagesbericht_weitergaben order by id"), "colonne gardée").toEqual(wg);
    await schalter(ALLE);
    expect(Object.keys(await auskunft("bea")).sort()).toEqual(["erinnerungen", "jahre", "person", "zuordnungen"]);
    // le texte de l'inverse contient les deux corps d'avant, copiés tels quels
    const inv = fs.readFileSync(INVERSE, "utf8");
    const ds = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", "20261125100000_tagesbericht_datenschutz.sql"), "utf8");
    const ab = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", "20261125110000_tagesbericht_aufbewahrung.sql"), "utf8");
    const block = (s, von, bis) => s.slice(s.indexOf(von), s.indexOf(bis, s.indexOf(von)) + bis.length);
    expect(inv).toContain(block(ds, "create or replace function public.tagesbericht_auskunft", "grant execute on function public.tagesbericht_auskunft(int) to authenticated, service_role;"));
    expect(inv).toContain(block(ab, "create or replace function public.tagesbericht_aufbewahrung_purgen", "grant execute on function public.tagesbericht_aufbewahrung_purgen(date, boolean) to service_role;"));
    await db.exec(ohneSupabaseExtension(fs.readFileSync(INVERSE, "utf8")));   // l'inverse se rejoue
    await spielen(db, MIG);
    expect(await koerper("tagesbericht_auskunft(integer)")).toBe(aller.a);
    expect(await koerper("tagesbericht_aufbewahrung_purgen(date,boolean)")).toBe(aller.p);
    expect(Object.keys(await auskunft("bea")).sort()).toEqual(["dialog", "erinnerungen", "jahre", "person", "vertretung", "ziele", "zuordnungen"]);
    await schalter({});
  });
});
