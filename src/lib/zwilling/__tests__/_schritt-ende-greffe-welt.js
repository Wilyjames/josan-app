// ============================================================
//  M40-T1G (04.12) — lot T1-greffe : le monde PGlite et le scénario communs des bancs netz-schritt-ende-greffe-1204-*.
//  Repris du banc de l'ancien conteneur (m10/zw-schritt-ende-1204 @2c68807f89, netz-schritt-ende-1204-pglite.test.js) : mêmes
//  Abläufe, mêmes faits ; `szenario` n'appelle les RPC neuves (Erledigt) que si `erledigt` est vrai (le monde d'hier ne les a pas).
//  DONNÉES INVENTÉES, aucune personne, aucune donnée de paie.
// ============================================================
import crypto from "node:crypto";
import { expect } from "vitest";
import { weltAufbauen, KONTEN } from "../../../__tests__/m2-s-droits/_welt.js";

export const J = (x) => JSON.stringify(x);
export const CLE = "netz:schritt_ende_1204";
export const GREFFE = "20261204201990_netz_schritt_ende_greffe.sql";
export const VW = KONTEN.teamleiter.sub;
export const EL = KONTEN.einsatzleiter.sub;
export const md5 = (s) => crypto.createHash("md5").update(typeof s === "string" ? s : J(s)).digest("hex");
export const OBJ_K = `k${md5("kette-banc-1").slice(0, 19)}`;

/** [id, étapes, catégorie de garde-fou] — chaque étape classée (sinon « neu » : ≤ 1) */
export const ABLAEUFE = [
  ["unterweisung_schulung", [{ nr: 1, funktion_id: "verwaltung", titel: "Termin sichten", frist_werktage: 2 }, { nr: 2, funktion_id: "einsatzleitung", titel: "Unterlagen sichten", frist_werktage: 2 }], "frei"],
  ["folge_ablauf", [{ nr: 1, funktion_id: "verwaltung", titel: "Nachbereiten", frist_werktage: 2 }], "frei"],
  ["melde_ablauf", [{ nr: 1, funktion_id: "verwaltung", titel: "Sichten", frist_werktage: 2 }], "frei"],
  ["neueinstellung", [{ nr: 1, funktion_id: "verwaltung", titel: "Vorbereiten", frist_werktage: 2 }, { nr: 2, funktion_id: "verwaltung", titel: "Anlegen", frist_werktage: 2 }], "frei"],
  ["kaution_ablauf", [{ nr: 1, funktion_id: "verwaltung", titel: "Kaution auszahlen", frist_werktage: 2 }], "frei"],   // argent : par les mots (netz_motor_schutz → geld)
  ["lohn_ablauf", [{ nr: 1, funktion_id: "verwaltung", titel: "Abrechnen", frist_werktage: 2 }], "paie"],
  ["einzel_ablauf", [{ nr: 1, funktion_id: "verwaltung", titel: "Einzeln", frist_werktage: 2 }], "frei"],   // une seule étape : le relais d'après (décision 2)
];

export async function welt({ ohne = [] } = {}) {
  const db = await weltAufbauen({ ohne: ["20261216400100_jumeau_nr_grenze.sql", "20261208000500_netz_teile_lohn_darf_audit.sql", "20261214120700_autopilot_nk_netz.sql", "20261208000700_netz_profil_verteilung_v3.sql", "20261208010500_netz_ende_fakten.sql", "20261208021000_netz_frist_mindest.sql", "20261208021500_zwilling_mein_profil_schritte.sql", "20261208022000_netz_dossier_frist_vorgaenger.sql", "20261207210500_netz_schritt_profil.sql", "20261207070500_netz_profil_teile.sql", "20261206120500_netz_profil_empfang.sql", "20261208034000_zwilling_mein_fokus.sql", "20261208034100_zwilling_mein_fokus_profil_aktiv.sql", ...ohne] });   // PROFIL (06.12) lot 1 : 20261206120500 repose ticken après 201990 et en dépend — le monde du lot T1-greffe s'arrête avant (assertions inchangées ; hier : { ohne })   // M3-P2 (07.12) lot 2 : + 20261207070500 (repose les cinq corps du lot 1 et en dépend) — ajout de liste   // M3-V3 (08.12) : + 20261208000500 et 20261208000700 (garde Lohn + Profil-Verteilung v3, exigent les lots 2 et 3) — ajout de liste   // M3-NE (08.12) : + 20261208010500 (faits de fin, repose ticken et ausfuehren après 20261207070500 et exige 20261207210500) — ajout de liste   // rot-j 10.12 : + 20261208034000 et 20261208034100 (Mein Fokus, exigent 201990 et 20261207210500, hors de ce monde) — ajout de liste, comme netz-verantwortung-1204   // C8 17.12 : sans 400100 (ADAPT-JUMEAU-2 réécrit en place les corps comparés ici)
  const Q = async (sql, p) => (await db.query(sql, p)).rows;
  const E1 = async (sql, p) => (await Q(sql, p))[0];
  const ALS = async (k, sql, p) => {
    await db.exec("begin");
    try {
      await Q("select set_config('request.jwt.claims', $1, true)", [J({ sub: KONTEN[k].sub, role: "authenticated" })]);
      await db.exec("set local role authenticated");
      const r = (await Q(sql, p))[0].r;
      await db.exec("commit");
      return r;
    } catch (e) { await db.exec("rollback"); return `${e.code} ${e.message}`; }
  };
  await Q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb) on conflict (key) do update set value = public.app_config.value || excluded.value`,
    [J({ "tagesbericht:modul": "an", "tagesbericht:ablauf": "an", "tagesbericht:netz": "an", "netz:motor_1201": "an", "netz:zwilling_verlauf_1201": "an",
      "netz:echtbetrieb_freigabe": "an", "netz:stufen_1201": "an" })]);
  await Q("insert into public.tagesbericht_funktionen (id, name, position) values ('verwaltung', 'Verwaltung', 1), ('einsatzleitung', 'Einsatzleitung', 2) on conflict do nothing");
  await Q(`insert into public.tagesbericht_zuordnungen (id, profil_id, funktion_id, art, gueltig_ab, rang) values
    (gen_random_uuid(), $1, 'einsatzleitung', 'haupt', '2026-01-01', null), (gen_random_uuid(), $2, 'verwaltung', 'haupt', '2026-01-01', null)`, [EL, VW]);
  const klasse = (art, element, kat, fp) => Q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck)
    values ($1, $2, $3, 'Banc T1', md5($4)) on conflict (art, element) do update set kategorie = excluded.kategorie, fingerabdruck = excluded.fingerabdruck`, [art, element, kat, fp]);
  for (const [id, schritte, kat] of ABLAEUFE) {
    await Q("insert into public.tagesbericht_ablaeufe (id, name, version, schritte) values ($1, $2, 1, $3) on conflict do nothing", [id, id, J(schritte)]);
    await klasse("ablauf", id, kat, id);
    for (const s of schritte) await klasse("schritt", `${id}#${s.nr}`, kat, `${s.funktion_id}|${s.titel}`);
  }
  await Q(`insert into public.netz_schutz_klassen (art, element, kategorie, grund, fingerabdruck) values ('signal', 'ende:unterweisung_schulung', 'frei', 'Banc T1', null)
    on conflict (art, element) do update set kategorie = 'frei'`);
  expect(await ALS("chefin", "select public.netz_motor_einstellungen_setzen($1::jsonb, 'banc', 1) r",
    [J({ testmodus: false, max_glocken_pro_empfaenger_tag: 20, max_glocken_pro_lauf: 20 })])).toMatchObject({ version: 2 });
  for (const [id] of ABLAEUFE) for (const a of ["starten", "schliessen", "weitergeben"]) {
    await ALS("chefin", "select public.netz_motor_stufe_setzen('ablauf', $1, $2, 3, 'banc') r", [id, a]);
  }
  await Q("update public.netz_motor_uhr set an_seit = now() - interval '1 day', echt_seit = now() - interval '1 day', stufen_seit = now() - interval '1 day', letzter_lauf = now(), letzter_modus = 'echt' where id = 1");
  return { db, Q, E1, ALS };
}

export const neuVorgang = (W, ablauf, nr, anlass, signal, traeger) => W.E1(`insert into public.netz_motor_vorgaenge (ablauf_id, nr, anlass, signal, herkunft, funktion_id, traeger, frist, eroeffnet_am)
  values ($1, $2, $3, $4, 'motor', 'verwaltung', $5, current_date + 5, now() - interval '1 hour') returning id`, [ablauf, nr, anlass, signal, traeger]);
export const ticken = (W) => W.E1("select public.netz_motor_ticken() r");
export const stand = async (W) => (await W.Q(`select ablauf_id || '#' || nr || '|' || anlass || '|' || stand || '|' || coalesce(grund, '-') z from public.netz_motor_vorgaenge
  order by ablauf_id, nr, anlass`)).map((x) => x.z);
export const gesten = async (W) => (await W.Q(`select regexp_replace(schluessel, '[0-9a-f]{8}-[0-9a-f-]{27}', 'ID', 'g') || '|' || aktion || '|' || ablauf_id || '#' || coalesce(nr, 0) || '|' || zustand || '|' || stufe || '|' || coalesce(grund, '-') z
  from public.netz_motor_aktionen where not simuliert order by ablauf_id, nr, aktion, schluessel`)).map((x) => x.z);
/** Les compteurs d'un passage, sans les heures (elles changent d'une passe à l'autre). */
const ohneZeit = (x) => JSON.parse(J(x).replace(/"\d{4}-\d{2}-\d{2}T[0-9:.+Z-]+"/g, "\"<t>\"").replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g, "<id>"));

/** Le scénario commun : les mêmes faits ; seule la clé change ce que le moteur en fait. `erledigt` : appelle les RPC neuves. */
export async function szenario(W, { an, erledigt = an }) {
  if (an) await W.Q("update public.app_config set value = value || jsonb_build_object($1::text, 'an') where key = 'read_from'", [CLE]);
  const r = {};
  r.us1 = (await neuVorgang(W, "unterweisung_schulung", 1, "obj1", null, VW)).id;
  r.melde = (await neuVorgang(W, "melde_ablauf", 1, "obj2", null, VW)).id;
  r.geld = (await neuVorgang(W, "kaution_ablauf", 1, "obj3", null, VW)).id;
  r.ne2 = (await neuVorgang(W, "neueinstellung", 2, `aufnahme:${OBJ_K}`, "kette:aufnahme", VW)).id;
  r.einzel = (await neuVorgang(W, "einzel_ablauf", 1, "obj5", null, VW)).id;
  await W.Q("insert into public.app_state (key, value) values ('state:ketten', $1) on conflict (key) do update set value = excluded.value",
    [J([{ id: "kette-banc-1", kette: "aufnahme", schritte: [{ code: "stammdaten_anlegen", stand: "offen" }] }])]);
  r.lauf1 = await ticken(W);
  r.nachLauf1 = await stand(W);
  if (erledigt) {
    r.fremd = await W.ALS("einsatzleiter", "select public.netz_schritt_erledigt($1) r", [r.us1]);
    r.erledigt = await W.ALS("teamleiter", "select public.netz_schritt_erledigt($1) r", [r.us1]);
    r.einzelErledigt = await W.ALS("teamleiter", "select public.netz_schritt_erledigt($1) r", [r.einzel]);
  }
  r.lauf2 = await ticken(W);
  r.us2 = (await W.E1("select id from public.netz_motor_vorgaenge where ablauf_id = 'unterweisung_schulung' and nr = 2")) || null;
  await W.Q("insert into public.notifications (empfaenger_id, typ, titel, quelle_id) values ($1, 'schulung_angekuendigt', 'Banc', 'obj1')", [EL]);
  for (const [ab, an_] of [["melde_ablauf", "x_gemeldet:obj2"], ["kaution_ablauf", "x_gemeldet:obj3"]]) {
    await W.Q(`insert into public.tagesbericht_netz_vorschlaege (tun, ablauf_id, nr, anlass, quelle, stufe, stand, automatisch_am, automatisch_grund)
      values ('melden', $1, 1, $2, 'glocke:x_gemeldet', 1, 'automatisch', now(), 'stufe3')`, [ab, an_]);
  }
  r.lauf3 = await ticken(W);
  r.nachLauf3 = await stand(W);
  r.gestenLauf3 = await gesten(W);
  r.lage = await W.E1("select public.tagesbericht_netz_lage(now()) r");
  await W.Q(`insert into public.tagesbericht_netz_vorschlaege (tun, ablauf_id, nr, anlass, quelle, stufe)
    values ('starten', 'folge_ablauf', null, 'unterweisung_schulung:obj1', 'ende:unterweisung_schulung', 1)`);
  await W.Q("update public.app_state set value = $1 where key = 'state:ketten'",
    [J([{ id: "kette-banc-1", kette: "aufnahme", schritte: [{ code: "stammdaten_anlegen", stand: "erledigt" }] }])]);
  r.lauf4 = await ticken(W);
  r.lauf5 = await ticken(W);
  r.ende = await stand(W);
  r.gesten = await gesten(W);
  r.dossiers = await W.E1("select public.netz_motor_dossiers() r");
  r.faktDa = await W.E1(`select public.netz_motor_fakt_da('ende:unterweisung_schulung', 'unterweisung_schulung:obj1', '{}'::jsonb) e,
    public.netz_motor_fakt_da('bedingung:aufnahme.stammdaten_angelegt', $1, '{}'::jsonb) b`, [`aufnahme.stammdaten_angelegt:${OBJ_K}`]);
  return r;
}

/** L'empreinte de ce qui est observable d'un scénario SANS les RPC neuves (le monde d'hier ne les a pas). */
export function ausAbdruck(r) {
  const { us1, melde, geld, ne2, einzel, us2, ...rest } = r;   // eslint-disable-line no-unused-vars
  return ohneZeit(rest);
}
