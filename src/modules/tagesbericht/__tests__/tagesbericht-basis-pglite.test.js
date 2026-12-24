// ============================================================
//  TAGESBERICHT · LOT 1 · LE SERVEUR (20261124210000) sous un vrai Postgres (PGlite, TOUTES les
//  migrations, la nôtre jouée à part pour mesurer avant / après). Données INVENTÉES, noms de démo.
//   ⓪ le monde : la GF (drole chefin) tient sonder.vollzugriff (role_permissions de la saat, comme en prod) ;
//     un Mitarbeiter jamais (rollen_von = ['mitarbeiter']), un inactif jamais (rollen_von = '{}')
//   ① AUS (clé absente) : toute RPC → 42501, rien écrit
//   ② un compte bureau écrit SON jour (statut, von/bis, entrées de SA fonction) et le relit
//   ③ une tâche hors de ses fonctions → 42501 ; une tâche datée hors validité → 42501
//   ④ un cas par refus : a anon · b Mitarbeiter (non-disposition) · c inactif · d buero lit un autre ·
//     e buero → team · f buero → stamm_lesen / stamm_schreiben · g lecture directe des tables
//   ⑤ la GF (sonder.vollzugriff, testé AVANT le rôle) lit tout, team, stamm
//   ⑥ version : dépassée → 40001, rien écrasé ; rejeu identique = sans effet (ni version, ni correction)
//   ⑦ nachgetragen (> 7 jours) ; date future → 22023 ; corriger un jour écrit à temps ne le marque pas
//   ⑧ korrekturen garde l'ancienne valeur du statut et des heures ; d'un texte, rien que « text_geaendert » (Art. 17)
//   ⑨ vertretung_aktiv : fonction + date quand le titulaire est absent, SANS le statut ; le remplaçant écrit
//   ⑩ stamm_schreiben tout-ou-rien ; une affectation ne vise qu'un compte bureau ; saisie mal formée → 22023
//   ⑪ RLS activée, aucune policy, aucun droit de table ; aucun droit role_permissions touché ; classes posées
//   ⑬ T-1 absence d'avance : urlaub / frei jusqu'à J+90, sans heures ni texte ; tout autre futur → 22023 ;
//     vertretung_aktiv s'allume ce jour-là chez le remplaçant (aucune lecture du module Urlaub)
//   ⑭ T-7 op zuordnung : jamais d'autre personne ni d'autre fonction sur une affectation existante ;
//     la personne visée est un compte bureau ACTIF (clore / archiver l'affectation d'un parti reste possible)
//   ⑮ op « signal » refusée en Stufe A (22023) ; ⑯ vertretung_aktiv borné à [heute − 7 ; heute + 90]
//   ⑰ texte long : 20000 caractères par champ, 20001 → 22023 (check de table aussi)
//   ⑱ B1 : fonction / tâche / affectation archivée ignorée en lecture (l'entrée passée garde son titre) ;
//     une entrée vide pour une tâche non permise est ignorée, avec contenu → 42501
//   ⑲ Q6 : deux titulaires — vertretung_aktiv seulement si TOUS les titulaires en vigueur sont absents
//   ⑳ T-7 bis (migration neuve 20261125000000, la base étant posée) : l'op « thema » ne change jamais la fonction d'une tâche existante, ni son titre dès qu'elle a une entrée ;
//     ⑳e l'inverse de la garde : aller → retour → re-aller
//   ⑫ l'inverse : aller → retour (les RPC tombent, les données restent) → re-aller (les données se relisent)
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, code } from "../../../__tests__/team-t2k/_welt.js";
import { migrationsListe, spielen, ohneSupabaseExtension } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const MIG = "20261124210000_tagesbericht_basis.sql";
const INVERSE = path.join(process.cwd(), "supabase", "rollback", "20261124210000_tagesbericht_basis_inverse.sql");
// 20261124210000 est posée : la garde de l'op « thema » vit dans une migration neuve, jouée juste après la base.
const GARDE = "20261125000000_tagesbericht_thema_garde.sql";
const GARDE_INVERSE = path.join(process.cwd(), "supabase", "rollback", "20261125000000_tagesbericht_thema_garde_inverse.sql");
const TABELLEN = ["tagesbericht_funktionen", "tagesbericht_themen", "tagesbericht_zuordnungen", "tagesbericht_personen",
  "tagesbericht_einstellungen", "tagesbericht_tage", "tagesbericht_eintraege", "tagesbericht_signale"];
const RPC = ["tagesbericht_lesen(uuid,date,date)", "tagesbericht_tag_schreiben(date,jsonb,integer)",
  "tagesbericht_team(date,date)", "tagesbericht_stamm_lesen()", "tagesbericht_stamm_schreiben(jsonb)"];
const HELFER = ["tagesbericht_an()", "tagesbericht_konto()", "tagesbericht_heute()", "tagesbericht_themen_am(uuid,date)",
  "tagesbericht_zeit(text,text)", "tagesbericht_tag_json(uuid)"];

// Les comptes du banc (inventés) — en plus de ceux de _welt.js.
const uid = (i) => `00000000-0000-4000-8000-0000112421${String(i).padStart(2, "0")}`;
const K = Object.freeze({
  gf:     { sub: uid(1), email: "gabi.gerlach@tb.test", role: "disposition", drole: "chefin",     name: "Gabi Gerlach", aktiv: true },
  bea:    { sub: uid(2), email: "bea.berg@tb.test",     role: "disposition", drole: "verwaltung", name: "Bea Berg",     aktiv: true },
  carl:   { sub: uid(3), email: "carl.conrad@tb.test",  role: "disposition", drole: "verwaltung", name: "Carl Conrad",  aktiv: true },
  mia:    { sub: uid(4), email: "mia.moser@tb.test",    role: "mitarbeiter", maId: "mia-m",       name: "Mia Moser",    aktiv: true },
  ina:    { sub: uid(5), email: "ina.inaktiv@tb.test",  role: "disposition", drole: "verwaltung", name: "Ina Inaktiv",  aktiv: false },
  // sonder.vollzugriff sans role 'disposition' (n'existe pas en prod) : 'leitung' quand même (ordre M3)
  ada:    { sub: uid(6), email: "ada.admin@tb.test",    role: "admin",       drole: "master",     name: "Ada Admin",    aktiv: true },
  // une GF désactivée : jamais
  gfx:    { sub: uid(7), email: "gerd.gestern@tb.test", role: "disposition", drole: "chefin",     name: "Gerd Gestern", aktiv: false },
});
const T = { tank1: uid(11), tank_alt: uid(12), ln1: uid(13), tank_spaet: uid(14) };
const Z = { bea_tank: uid(21), carl_ln: uid(22), carl_tank_v: uid(23) };

let db, rechteVorher, H;
const q = async (sql, p) => (await db.query(sql, p)).rows;
const eins = async (sql, p) => (await q(sql, p))[0];
/** Le jour de Berlin + n jours, « YYYY-MM-DD ». */
const tag = (n) => { const d = new Date(H + "T12:00:00Z"); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };

/** fn dans la session REST du compte (authenticated, RLS active) ; null = anon. */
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
const lesen = (wer, profil, von, bis) => rpc(wer, "select public.tagesbericht_lesen($1, $2, $3) r", [profil, von, bis]);
const schreiben = (wer, datum, t, version = null) =>
  rpc(wer, "select public.tagesbericht_tag_schreiben($1, $2::jsonb, $3) r", [datum, JSON.stringify(t), version]);
const team = (wer, von, bis) => rpc(wer, "select public.tagesbericht_team($1, $2) r", [von, bis]);
const stammLesen = (wer) => rpc(wer, "select public.tagesbericht_stamm_lesen() r");
const stammSchreiben = (wer, ops) => rpc(wer, "select public.tagesbericht_stamm_schreiben($1::jsonb) r", [JSON.stringify(ops)]);
const schalter = (an) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - 'tagesbericht:modul') || excluded.value`,
  [JSON.stringify(an ? { "tagesbericht:modul": "an" } : {})]);
const anzahl = async (t) => (await eins(`select count(*)::int n from public.${t}`)).n;
const RECHTE = "select permission, rolle::text r from public.role_permissions order by 1, 2";
const schl = (x) => x.permission + "|" + x.r;

const STAMM = () => [
  { art: "funktion", id: "tank", name: "Tank", position: 1 },
  { art: "funktion", id: "ln", name: "Leistungsnachweise", position: 2 },
  { art: "thema", id: T.tank1, funktion_id: "tank", titel: "Tankbelege prüfen", position: 1, gueltig_ab: tag(-60) },
  { art: "thema", id: T.tank_alt, funktion_id: "tank", titel: "Tankkarten (alt)", position: 2, gueltig_ab: tag(-60), gueltig_bis: tag(-20) },
  { art: "thema", id: T.tank_spaet, funktion_id: "tank", titel: "Neue Aufgabe ab nächster Woche", position: 3, gueltig_ab: tag(5) },
  { art: "thema", id: T.ln1, funktion_id: "ln", titel: "LN schreiben", position: 1, gueltig_ab: tag(-60) },
  { art: "zuordnung", id: Z.bea_tank, profil_id: K.bea.sub, funktion_id: "tank", rolle: "haupt", gueltig_ab: tag(-60) },
  { art: "zuordnung", id: Z.carl_ln, profil_id: K.carl.sub, funktion_id: "ln", rolle: "haupt", gueltig_ab: tag(-60) },
  { art: "zuordnung", id: Z.carl_tank_v, profil_id: K.carl.sub, funktion_id: "tank", rolle: "vertretung", gueltig_ab: tag(-60) },
  { art: "person", profil_id: K.bea.sub, std_von: "08:00", std_bis: "14:00", farbe: "saphir" },
];

beforeAll(async () => {
  expect(migrationsListe()).toContain(MIG);
  db = await weltAufbauen({ ohne: [MIG, "20261223638000_dossier_lohn_einmal_1223.sql", "20261223668000_vertretungsplan_ein_gang_1224.sql", "20261124220000_tagesbericht_import.sql", "20261124230000_tagesbericht_erinnerung.sql", GARDE,
    "20261125100000_tagesbericht_datenschutz.sql", "20261125110000_tagesbericht_aufbewahrung.sql", "20261125120000_tagesbericht_kein_40001.sql",
    "20261125200000_tagesbericht_vertretung.sql", "20261125230000_tagesbericht_lernen.sql", "20261125210000_tagesbericht_vorrat.sql", "20261125220000_tagesbericht_dialog.sql", "20261205102200_zwilling_admin_voll.sql", "20261125240000_tagesbericht_ziele.sql", "20261125310000_tagesbericht_dsgvo_etapes.sql", "20261125260000_tagesbericht_auftrag.sql", "20261125340000_tagesbericht_auftrag_auskunft.sql", "20261125350000_tagesbericht_auskunft_vorschlag.sql", "20261125360000_tagesbericht_purge_zielgespraech.sql", "20261125370000_tagesbericht_purge_auftrag_empfang.sql", "20261125380000_tagesbericht_auskunft_zielgespraech.sql", "20261125390000_tagesbericht_purge_fenster_offen.sql", "20261125410000_tagesbericht_purge_ablauf.sql", "20261125420000_tagesbericht_purge_ablauf_aufgaben.sql", "20261125430000_tagesbericht_purge_ablauf_verlauf.sql", "20261125270000_tagesbericht_ablauf.sql", "20261125280000_tagesbericht_vorschlag.sql", "20261125300000_tagesbericht_zielgespraech.sql", "20261125320000_tagesbericht_uebergabe.sql", "20261125330000_tagesbericht_hinweis_angaben.sql", "20261125400000_tagesbericht_hinweis_textfassung_2.sql",
    "20261126100000_tagesbericht_kompakt.sql", "20261126110000_tagesbericht_vorrat_ruhe.sql", "20261126120000_tagesbericht_fristen.sql", "20261126200000_tagesbericht_konten_namen.sql", "20261126210000_tagesbericht_hinweis_textfassung3.sql", "20261126230000_tagesbericht_uebergabe_quittung.sql", "20261126240000_tagesbericht_hinweis_textfassung4.sql", "20261126250000_tagesbericht_vorrat_standard_reell.sql", "20261127100000_tagesbericht_schulung_erfasst.sql", "20261127110000_tagesbericht_ohne_gf.sql", "20261127120000_tagesbericht_anhang.sql", "20261128150000_tagesbericht_anhang_dsgvo.sql", "20261128300000_tagesbericht_anhang_loeschen.sql", "20261128301000_tagesbericht_hinweis_textfassung5.sql", "20261128410000_tagesbericht_loeschauftraege_versuche.sql", "20261128411000_tagesbericht_loeschprotokoll_ohne_person.sql", "20261128413000_tagesbericht_hinweis_textfassung5_korrektur.sql", "20261128430000_tagesbericht_auto_erinnerung.sql", "20261128900100_netz_ablauf_aufgabe_anker.sql", "20261128900200_netz_draht_entscheidungen.sql", "20261205112300_tagesbericht_mein_zwilling.sql", "20261208021500_zwilling_mein_profil_schritte.sql"] });   // M40-R17 (05.12) Mein digitaler Zwilling : sa fonction tagesbericht_* lit les tables du lot 1, hors du monde (⑫ veut 0 fonction tagesbericht* après l'inverse)   // M9 point 6 (noms, 200000) hors du monde : son banc m9-konten-namen-pglite   // D (vertretung), C (vorrat), B (dialog), G3 (Lernen), E (ziele) et A+3 aussi : elles lisent les tables du lot 1 ; G1 (260000, et 340000 qui exige D4) hors du monde (intégration TB.2) ; F2 (280000) hors du monde (intégration TB.2) ; E4 (300000) hors du monde (intégration TB.2)   // D4 (320000) hors du monde (intégration TB.2 ; D1 reste dans le monde de tb2/int) ; A+2b (330000) hors du monde (intégration TB.2)
      // M40-NZ (05.12) lot ADMIN : + 20261205102200 (redéfinit tagesbericht_dialog_gf, suit 20261125220000 — hors du monde comme elle ; ajout à la liste, aucune assertion touchée)
      // les lots 4 et 5, FIX6 (qui recrée tag_schreiben ; ⑥ mesure la base seule), la garde ⑳ et A+1a / A+1b suivent le lot 1 : hors du monde, ils lisent les tables du lot 1 (et ⑫ veut 0 fonction tagesbericht* après l'inverse)
  for (const k of Object.values(K)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, $3, $4, $5, $6, $7)",
      [k.sub, k.email, k.role, k.drole || null, k.maId || null, k.name, k.aktiv]);
  }
  rechteVorher = await q(RECHTE);
  await spielen(db, MIG);
  await spielen(db, GARDE);
  H = (await eins("select public.tagesbericht_heute()::text h")).h;
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("Tagesbericht · lot 1 · le serveur", () => {
  it("⓪ le monde : la GF (chefin) tient sonder.vollzugriff, un compte bureau simple et un Mitarbeiter non", async () => {
    const recht = async (k) => (await eins("select coalesce(public.hat_recht_fuer($1, 'sonder.vollzugriff'), false) b", [K[k].sub])).b;
    expect(await recht("gf")).toBe(true);
    expect(await recht("bea")).toBe(false);
    expect(await recht("mia"), "rollen_von d'un Mitarbeiter = ['mitarbeiter']").toBe(false);
    expect((await eins("select public.rollen_von($1) r", [K.mia.sub])).r).toEqual(["mitarbeiter"]);
    expect(await recht("ina"), "un compte inactif n'a aucun rôle").toBe(false);
    const rollen = (await q("select rolle::text r from public.role_permissions where permission = 'sonder.vollzugriff' order by 1")).map((x) => x.r);
    expect(rollen).toEqual(expect.arrayContaining(["administrator", "geschaeftsfuehrung"]));
    expect(await recht("ada")).toBe(true);
    expect(await recht("gfx"), "GF désactivée : rollen_von → {}").toBe(false);
  });

  it("① refus · clé absente (ou « aus ») : les cinq RPC → 42501 (bureau comme GF), rien écrit", async () => {
    await schalter(false);
    for (const wer of ["bea", "gf"]) {
      expect(await code(lesen(wer, null, tag(-1), tag(0)))).toBe("42501");
      expect(await code(schreiben(wer, tag(0), { status: "buero" }))).toBe("42501");
      expect(await code(team(wer, tag(-1), tag(0)))).toBe("42501");
      expect(await code(stammLesen(wer))).toBe("42501");
      expect(await code(stammSchreiben(wer, STAMM()))).toBe("42501");
    }
    for (const t of TABELLEN.filter((x) => x !== "tagesbericht_einstellungen")) expect(await anzahl(t), t).toBe(0);
    await q("update public.app_config set value = value || '{\"tagesbericht:modul\":\"aus\"}'::jsonb where key = 'read_from'");
    expect(await code(lesen("bea", null, tag(-1), tag(0))), "« aus » vaut AUS").toBe("42501");
  });

  it("⑩ stamm_schreiben : tout-ou-rien ; affectation d'un compte bureau seulement ; saisie mal formée → 22023", async () => {
    await schalter(true);
    const kaputt = [...STAMM(), { art: "thema", id: uid(99), funktion_id: "gibtsnicht", titel: "x", gueltig_ab: tag(0) }];
    expect(await code(stammSchreiben("gf", kaputt))).toBe("22023");
    for (const t of ["tagesbericht_funktionen", "tagesbericht_themen", "tagesbericht_zuordnungen", "tagesbericht_personen"]) {
      expect(await anzahl(t), t + " : rien appliqué").toBe(0);
    }
    const zuMa = { art: "zuordnung", id: uid(98), profil_id: K.mia.sub, funktion_id: "tank", rolle: "haupt", gueltig_ab: tag(0) };
    expect(await code(stammSchreiben("gf", [...STAMM(), zuMa])), "un Mitarbeiter n'est jamais affecté").toBe("22023");
    for (const schlecht of [
      { art: "thema", id: "keine-uuid", funktion_id: "tank", titel: "x", gueltig_ab: tag(0) },
      { art: "thema", id: uid(97), funktion_id: "tank", titel: "x", gueltig_ab: "2026-13-45" },
      { art: "thema", id: uid(97), funktion_id: "tank", titel: "x", gueltig_ab: tag(0), gueltig_bis: tag(-1) },
      { art: "funktion", id: "tank", name: "Tank", position: 5000 },
      { art: "funktion", id: "tank", name: "Tank", archiviert: "vielleicht" },
      { art: "zuordnung", id: uid(96), profil_id: "nix", funktion_id: "tank", rolle: "haupt", gueltig_ab: tag(0) },
      { art: "einstellung", schluessel: "standardzeit", wert: { von: "18:00", bis: "08:00" } },
      { art: "loeschen" },
    ]) {
      expect(await code(stammSchreiben("gf", [...STAMM(), schlecht])), JSON.stringify(schlecht)).toBe("22023");
      expect(await anzahl("tagesbericht_funktionen")).toBe(0);
    }
    expect(await code(stammSchreiben("gf", []))).toBe("22023");
    expect(await stammSchreiben("gf", STAMM())).toEqual({ angewendet: STAMM().length });
    expect(await stammSchreiben("gf", STAMM()), "rejouable").toEqual({ angewendet: STAMM().length });
    expect(await anzahl("tagesbericht_zuordnungen")).toBe(3);
  });

  it("② un compte bureau écrit SON jour et le relit (Bericht, Tag)", async () => {
    const r = await schreiben("bea", tag(-1), {
      status: "buero", von: "08:00", bis: "14:30",
      eintraege: [{ thema_id: T.tank1, erledigt: "  Belege KW geprüft  ", geplant: "", zielbezug: null }],
    });
    expect(r).toMatchObject({ datum: tag(-1), status: "buero", von: "08:00", bis: "14:30", version: 1, nachgetragen: false,
      eintraege: [{ thema_id: T.tank1, erledigt: "Belege KW geprüft", geplant: null, zielbezug: null }] });
    expect(typeof r.geaendert_am).toBe("string");
    const b = await lesen("bea", null, tag(-7), tag(0));
    expect(b).toMatchObject({ profil_id: K.bea.sub, standard: { von: "09:00", bis: "17:30" },
      person: { std_von: "08:00", std_bis: "14:00", farbe: "saphir" },
      funktionen: [{ id: "tank", name: "Tank", position: 1 }],
      zuordnungen: [{ funktion_id: "tank", art: "haupt", gueltig_ab: tag(-60), gueltig_bis: null }],
      vertretung_aktiv: [] });
    expect(b.themen.map((t) => t.id), "ni la tâche expirée, ni celle de la semaine prochaine").toEqual([T.tank1]);
    expect(b.tage).toEqual([r]);
    expect(await lesen("bea", K.bea.sub, tag(-7), tag(0)), "p_profil = soi").toEqual(b);
    expect(await code(lesen("bea", null, tag(-401), tag(0))), "> 400 jours").toBe("22023");
    expect(await code(lesen("bea", null, tag(0), tag(-1)))).toBe("22023");
  });

  it("③ une tâche hors de ses fonctions, ou datée hors validité → 42501 ; rien écrit", async () => {
    const vorher = await anzahl("tagesbericht_tage");
    expect(await code(schreiben("bea", tag(-2), { status: "buero", eintraege: [{ thema_id: T.ln1, erledigt: "fremd" }] }))).toBe("42501");
    expect(await code(schreiben("bea", tag(-2), { eintraege: [{ thema_id: T.tank_alt, erledigt: "abgelaufen" }] }))).toBe("42501");
    expect(await code(schreiben("bea", tag(0), { eintraege: [{ thema_id: T.tank_spaet, erledigt: "zu früh" }] }))).toBe("42501");
    expect(await code(schreiben("bea", tag(-2), { eintraege: [{ thema_id: uid(90), erledigt: "unbekannt" }] }))).toBe("42501");
    expect(await anzahl("tagesbericht_tage"), "le jour neuf n'est pas resté").toBe(vorher);
    // la tâche expirée reste écrivable au jour où elle valait
    const alt = await schreiben("bea", tag(-25), { eintraege: [{ thema_id: T.tank_alt, erledigt: "Karten getauscht" }] });
    expect(alt.eintraege[0]).toMatchObject({ thema_id: T.tank_alt, erledigt: "Karten getauscht" });
    // saisie mal formée → 22023
    for (const schlecht of [{ status: "kaffee" }, { von: "08:00" }, { von: "14:00", bis: "08:00" }, { von: "8 Uhr", bis: "9 Uhr" },
      { eintraege: [{ thema_id: "x" }] }, { eintraege: [{ thema_id: T.tank1 }, { thema_id: T.tank1 }] },
      { eintraege: [{ thema_id: T.tank1, erledigt: "x".repeat(20001) }] }]) {
      expect(await code(schreiben("bea", tag(-3), schlecht)), JSON.stringify(schlecht)).toBe("22023");
    }
  });

  // ④ · un cas nommé par refus (relecture M3)
  const alleRpc = (wer) => [lesen(wer, null, tag(-7), tag(0)), lesen(wer, K.bea.sub, tag(-7), tag(0)),
    schreiben(wer, tag(0), { status: "buero" }), team(wer, tag(-7), tag(0)), stammLesen(wer), stammSchreiben(wer, STAMM())];
  const tageVon = async (k) => (await eins("select count(*)::int n from public.tagesbericht_tage where profil_id = $1", [K[k].sub])).n;

  it("④a refus · anon : les cinq RPC → 42501", async () => {
    for (const p of alleRpc(null)) expect(await code(p)).toBe("42501");
  });

  it("④b refus · compte non-disposition (Mitarbeiter) : les cinq RPC → 42501, rien écrit", async () => {
    for (const p of alleRpc("mia")) expect(await code(p)).toBe("42501");
    expect(await tageVon("mia")).toBe(0);
  });

  it("④c refus · compte inactif (bureau, et GF désactivée) : les cinq RPC → 42501, rien écrit", async () => {
    for (const wer of ["ina", "gfx"]) {
      for (const p of alleRpc(wer)) expect(await code(p), wer).toBe("42501");
      expect(await tageVon(wer)).toBe(0);
    }
  });

  it("④d refus · buero qui lit le rapport d'un autre → 42501", async () => {
    expect(await code(lesen("carl", K.bea.sub, tag(-7), tag(0)))).toBe("42501");
    expect(await code(lesen("bea", K.carl.sub, tag(-7), tag(0)))).toBe("42501");
    expect(await code(lesen("bea", K.gf.sub, tag(-7), tag(0)))).toBe("42501");
  });

  it("④e refus · buero qui appelle tagesbericht_team → 42501", async () => {
    expect(await code(team("bea", tag(-7), tag(0)))).toBe("42501");
    expect(await code(team("carl", tag(-7), tag(0)))).toBe("42501");
  });

  it("④f refus · buero qui appelle stamm_lesen et stamm_schreiben → 42501, rien écrit", async () => {
    expect(await code(stammLesen("bea"))).toBe("42501");
    expect(await code(stammSchreiben("bea", [{ art: "funktion", id: "tank", name: "Gekapert" }]))).toBe("42501");
    expect(await code(stammSchreiben("bea", [{ art: "zuordnung", id: uid(95), profil_id: K.bea.sub, funktion_id: "ln", rolle: "haupt", gueltig_ab: tag(-60) }]))).toBe("42501");
    expect((await eins("select name from public.tagesbericht_funktionen where id = 'tank'")).name).toBe("Tank");
    expect(await anzahl("tagesbericht_zuordnungen")).toBe(3);
  });

  it("④g refus · lecture / écriture directe des tables et des fonctions internes → 42501 (même la GF)", async () => {
    for (const wer of ["bea", "gf", null]) {
      for (const t of TABELLEN) {
        expect(await code(als(wer, () => q(`select * from public.${t}`))), `${wer} ${t}`).toBe("42501");
      }
      expect(await code(als(wer, () => q("update public.tagesbericht_tage set status = 'frei'")))).toBe("42501");
      expect(await code(als(wer, () => q("insert into public.tagesbericht_funktionen (id, name) values ('xx', 'x')")))).toBe("42501");
    }
    for (const f of ["tagesbericht_konto()", `tagesbericht_themen_am('${K.bea.sub}', current_date)`]) {
      expect(await code(als("gf", () => q(`select public.${f}`))), f).toBe("42501");
    }
  });

  it("⑤ la GF (et tout sonder.vollzugriff) lit tout rapport, le tableau d'équipe et le référentiel", async () => {
    const b = await lesen("gf", K.bea.sub, tag(-7), tag(0));
    expect(b.profil_id).toBe(K.bea.sub);
    expect(b.tage.map((t) => t.datum)).toEqual([tag(-1)]);
    const tm = await team("gf", tag(-30), tag(0));
    expect(tm.standard).toEqual({ von: "09:00", bis: "17:30" });
    const bea = tm.personen.find((p) => p.profil_id === K.bea.sub);
    expect(bea).toMatchObject({ email: K.bea.email, person: { std_von: "08:00", std_bis: "14:00", farbe: "saphir" },
      funktionen: [{ funktion_id: "tank", art: "haupt", gueltig_ab: tag(-60), gueltig_bis: null }] });
    expect(bea.tage.find((t) => t.datum === tag(-1))).toEqual({ datum: tag(-1), status: "buero", von: "08:00", bis: "14:30",
      nachgetragen: false, n_erledigt: 1, n_geplant: 0, n_ziel: 0 });
    expect(tm.personen.map((p) => p.profil_id).sort()).toEqual([K.bea.sub, K.carl.sub].sort());
    const s = await stammLesen("gf");
    expect(s.einstellungen).toEqual({ standardzeit: { von: "09:00", bis: "17:30" } });
    expect(s.funktionen.map((f) => f.id)).toEqual(["tank", "ln"]);
    expect(s.themen).toHaveLength(4);
    expect(s.zuordnungen.find((z) => z.id === Z.bea_tank)).toMatchObject({ profil_id: K.bea.sub, email: K.bea.email, art: "haupt", archiviert: false });
    expect(s.personen).toEqual([{ profil_id: K.bea.sub, std_von: "08:00", std_bis: "14:00", farbe: "saphir" }]);
    expect(s.signale).toEqual([]);
    // sonder.vollzugriff passe AVANT le rôle : un compte vollzugriff non-disposition est 'leitung'
    expect((await team("ada", tag(-30), tag(0))).personen).toHaveLength(2);
    expect((await lesen("ada", K.bea.sub, tag(-7), tag(0))).profil_id).toBe(K.bea.sub);
    // la GF écrit aussi son propre jour (sans fonction : statut et heures)
    expect(await schreiben("gf", tag(0), { status: "buero", von: "09:00", bis: "17:00" })).toMatchObject({ status: "buero", version: 1 });
  });

  it("⑥ version : dépassée → 40001, rien écrasé ; rejeu identique sans effet de bord", async () => {
    const v1 = (await lesen("bea", null, tag(-1), tag(-1))).tage[0];
    expect(v1.version).toBe(1);
    const neu = { status: "buero", von: "08:00", bis: "15:00", eintraege: [{ thema_id: T.tank1, erledigt: "Belege KW geprüft und gebucht" }] };
    const v2 = await schreiben("bea", tag(-1), neu, 1);
    expect(v2).toMatchObject({ version: 2, bis: "15:00", eintraege: [{ erledigt: "Belege KW geprüft und gebucht" }] });
    // un second appareil, resté à la version 1, envoie autre chose
    expect(await code(schreiben("bea", tag(-1), { status: "homeoffice", eintraege: [{ thema_id: T.tank1, erledigt: "anders" }] }, 1))).toBe("40001");
    expect(await code(schreiben("bea", tag(-1), { status: "homeoffice" }, null)), "jour existant sans version").toBe("40001");
    expect(await code(schreiben("bea", tag(-4), { status: "buero" }, 3)), "jour neuf avec une version").toBe("40001");
    expect((await lesen("bea", null, tag(-1), tag(-1))).tage[0]).toEqual(v2);
    // rejeu identique : à la version courante comme à l'ancienne (réseau coupé après l'écriture) → rien ne bouge
    const korrVorher = (await eins("select korrekturen k from public.tagesbericht_tage where profil_id = $1 and datum = $2", [K.bea.sub, tag(-1)])).k;
    expect(await schreiben("bea", tag(-1), neu, 2)).toEqual(v2);
    expect(await schreiben("bea", tag(-1), neu, 1)).toEqual(v2);
    expect(await schreiben("bea", tag(-1), { ...neu, eintraege: [{ ...neu.eintraege[0], erledigt: "  Belege KW geprüft und gebucht ", geplant: "" }] }, 1)).toEqual(v2);
    const nachher = await eins("select korrekturen k, version from public.tagesbericht_tage where profil_id = $1 and datum = $2", [K.bea.sub, tag(-1)]);
    expect(nachher).toEqual({ k: korrVorher, version: 2 });
    expect(await anzahl("tagesbericht_eintraege")).toBe(2);
    // un rejeu qui porte une tâche interdite AVEC contenu reste refusé (sans contenu : ignorée, voir ⑱c)
    expect(await code(schreiben("bea", tag(-1), { ...neu, eintraege: [...neu.eintraege, { thema_id: T.ln1, erledigt: "fremd" }] }, 2))).toBe("42501");
  });

  it("⑦ nachgetragen pour un jour de plus de 7 jours ; date future → 22023", async () => {
    expect((await schreiben("bea", tag(-10), { status: "buero", eintraege: [{ thema_id: T.tank1, erledigt: "spät erfasst" }] })).nachgetragen).toBe(true);
    expect((await schreiben("bea", tag(-7), { status: "buero", eintraege: [{ thema_id: T.tank1, erledigt: "genau 7 Tage" }] })).nachgetragen).toBe(false);
    expect((await schreiben("bea", tag(-8), { status: "urlaub" })).nachgetragen, "Urlaub tardif = nachgetragen").toBe(true);
    expect(await code(schreiben("bea", tag(1), { status: "buero" }))).toBe("22023");
    expect(await code(schreiben("bea", "2025-12-31", { status: "buero" }))).toBe("22023");
    // un jour écrit à temps puis corrigé plus tard ne devient pas nachgetragen (simulé : on vieillit la ligne)
    await q("update public.tagesbericht_tage set datum = $3 where profil_id = $1 and datum = $2", [K.bea.sub, tag(-7), tag(-12)]);
    const korr = await schreiben("bea", tag(-12), { status: "buero", eintraege: [{ thema_id: T.tank1, erledigt: "genau 7 Tage, korrigiert" }] }, 1);
    expect(korr).toMatchObject({ nachgetragen: false, version: 2 });
    // un jour existant mais vide, rempli tard → nachgetragen
    await schreiben("bea", tag(-6), { status: "buero" });
    await q("update public.tagesbericht_tage set datum = $3 where profil_id = $1 and datum = $2", [K.bea.sub, tag(-6), tag(-13)]);
    expect((await schreiben("bea", tag(-13), { status: "buero", eintraege: [{ thema_id: T.tank1, erledigt: "endlich" }] }, 1)).nachgetragen).toBe(true);
    // une fois pour toutes
    expect((await schreiben("bea", tag(-10), { status: "buero", eintraege: [{ thema_id: T.tank1, erledigt: "spät, korrigiert" }] }, 1)).nachgetragen).toBe(true);
  });

  it("⑧ korrekturen garde l'ancienne valeur du statut et des heures ; d'un texte, seulement qu'il a changé (Art. 17)", async () => {
    const rueck = async () => (await eins("select korrekturen k from public.tagesbericht_tage where profil_id = $1 and datum = $2", [K.bea.sub, tag(-1)])).k;
    const k = await rueck();
    expect(k).toHaveLength(2);
    expect(k[0]).toMatchObject({ feld: "zeit", vorher: { von: "08:00", bis: "14:30" } });
    expect(Object.keys(k[1]).sort(), "un texte : ni vorher, ni nachher").toEqual(["am", "art", "feld", "thema_id"]);
    expect(k[1]).toMatchObject({ feld: "erledigt", thema_id: T.tank1, art: "text_geaendert" });
    const v = (await lesen("bea", null, tag(-1), tag(-1))).tage[0].version;
    await schreiben("bea", tag(-1), { status: "homeoffice", von: "08:00", bis: "15:00", eintraege: [{ thema_id: T.tank1, erledigt: "" }] }, v);
    const k2 = await rueck();
    expect(k2.slice(2)).toEqual([
      expect.objectContaining({ feld: "status", vorher: "buero" }),
      { feld: "erledigt", thema_id: T.tank1, art: "text_geaendert", am: expect.any(String) },
    ]);
  });

  it("⑧b Art. 17 · un texte réécrit ou effacé n'apparaît plus nulle part dans la base du module", async () => {
    const ALT = "Geheimnis-Altext 4711 bitte vergessen";
    await schreiben("bea", tag(-5), { status: "buero", eintraege: [{ thema_id: T.tank1, erledigt: ALT, geplant: ALT + " (geplant)", zielbezug: ALT + " (ziel)" }] });
    const v = (await lesen("bea", null, tag(-5), tag(-5))).tage[0].version;
    await schreiben("bea", tag(-5), { status: "buero", eintraege: [{ thema_id: T.tank1, erledigt: "neu geschrieben", geplant: "", zielbezug: null }] }, v);
    for (const t of TABELLEN) {
      const n = await eins(`select count(*)::int n from public.${t} x where strpos(to_jsonb(x)::text, $1) > 0`, [ALT]);
      expect(n.n, t).toBe(0);
    }
    const k = (await eins("select korrekturen k from public.tagesbericht_tage where profil_id = $1 and datum = $2", [K.bea.sub, tag(-5)])).k;
    expect(k.map((x) => x.feld).sort()).toEqual(["erledigt", "geplant", "zielbezug"]);
    expect(k.every((x) => x.art === "text_geaendert" && !("vorher" in x))).toBe(true);
  });

  it("⑨ vertretung_aktiv : la fonction et la date quand le titulaire est absent, sans le statut ; le remplaçant écrit", async () => {
    await schreiben("bea", tag(-2), { status: "krank" });
    await schreiben("bea", tag(-3), { status: "frei" });
    const c = await lesen("carl", null, tag(-5), tag(0));
    expect(c.vertretung_aktiv.sort((a, b) => a.datum.localeCompare(b.datum))).toEqual([
      { funktion_id: "tank", datum: tag(-3) }, { funktion_id: "tank", datum: tag(-2) }]);
    expect(JSON.stringify(c), "le statut du titulaire ne sort jamais").not.toMatch(/krank|frei/);
    expect(c.funktionen.map((f) => f.id).sort()).toEqual(["ln", "tank"]);
    expect(c.zuordnungen.find((z) => z.funktion_id === "tank").art).toBe("vertretung");
    const r = await schreiben("carl", tag(-2), { status: "buero", eintraege: [
      { thema_id: T.ln1, erledigt: "LN KW geschrieben" }, { thema_id: T.tank1, erledigt: "Belege in Vertretung geprüft" }] });
    expect(r.eintraege.map((e) => e.thema_id).sort()).toEqual([T.ln1, T.tank1].sort());
    // le titulaire présent : aucun jour de remplacement
    await schreiben("bea", tag(-4), { status: "buero" });
    expect((await lesen("carl", null, tag(-4), tag(-4))).vertretung_aktiv).toEqual([]);
    // Carl ne lit toujours pas le rapport de Bea
    expect(await code(lesen("carl", K.bea.sub, tag(-2), tag(-2)))).toBe("42501");
  });

  // ⑬ · T-1 : poser à l'avance un jour d'absence (relecture TB.2)
  it("⑬a T-1 · futur urlaub accepté (sans heures ni texte), jusqu'à J+90", async () => {
    expect(await schreiben("bea", tag(3), { status: "urlaub" })).toMatchObject({ datum: tag(3), status: "urlaub",
      von: null, bis: null, version: 1, nachgetragen: false, eintraege: [] });
    expect((await schreiben("bea", tag(90), { status: "urlaub", von: "", bis: "", eintraege: [] })).status).toBe("urlaub");
  });
  it("⑬b T-1 · futur frei accepté", async () => {
    expect(await schreiben("bea", tag(4), { status: "frei" })).toMatchObject({ datum: tag(4), status: "frei", version: 1 });
  });
  it("⑬c T-1 · futur krank → 22023", async () => {
    expect(await code(schreiben("bea", tag(5), { status: "krank" }))).toBe("22023");
  });
  it("⑬d T-1 · futur avec texte → 22023", async () => {
    expect(await code(schreiben("bea", tag(6), { status: "urlaub", eintraege: [{ thema_id: T.tank1, erledigt: "vorab" }] }))).toBe("22023");
    expect(await code(schreiben("bea", tag(6), { status: "frei", eintraege: [{ thema_id: T.tank1, geplant: "nächste Woche" }] }))).toBe("22023");
  });
  it("⑬e T-1 · futur avec heures → 22023", async () => {
    expect(await code(schreiben("bea", tag(6), { status: "urlaub", von: "08:00", bis: "12:00" }))).toBe("22023");
  });
  it("⑬f T-1 · J+91 → 22023 ; tout autre statut futur (ou aucun) → 22023 ; rien écrit", async () => {
    expect(await code(schreiben("bea", tag(91), { status: "urlaub" }))).toBe("22023");
    for (const st of ["buero", "homeoffice", "feiertag", null]) {
      expect(await code(schreiben("bea", tag(7), { status: st })), String(st)).toBe("22023");
    }
    // un jour futur posé ne devient pas autre chose
    expect(await code(schreiben("bea", tag(3), { status: "buero" }, 1))).toBe("22023");
    expect(await code(schreiben("bea", tag(3), { status: "krank" }, 1))).toBe("22023");
    const n = await eins("select count(*)::int n from public.tagesbericht_tage where profil_id = $1 and datum > $2", [K.bea.sub, tag(0)]);
    expect(n.n, "J+3, J+4, J+90 seulement").toBe(3);
    // il se change en l'autre absence d'avance (version tenue)
    expect((await schreiben("bea", tag(3), { status: "frei" }, 1))).toMatchObject({ status: "frei", version: 2 });
    expect((await schreiben("bea", tag(3), { status: "urlaub" }, 2))).toMatchObject({ status: "urlaub", version: 3 });
  });
  it("⑬g T-1 · vertretung_aktiv rendu ce jour-là chez le remplaçant (sans statut), le remplaçant n'écrit pas d'avance", async () => {
    const c = await lesen("carl", null, tag(1), tag(10));
    expect(c.vertretung_aktiv.sort((a, b) => a.datum.localeCompare(b.datum))).toEqual([
      { funktion_id: "tank", datum: tag(3) }, { funktion_id: "tank", datum: tag(4) }]);
    expect(JSON.stringify(c)).not.toMatch(/urlaub|frei/);
    expect((await lesen("carl", null, tag(90), tag(90))).vertretung_aktiv).toEqual([{ funktion_id: "tank", datum: tag(90) }]);
    // le remplaçant n'écrit pas d'avance (son jour futur n'a ni texte ni heures)
    expect(await code(schreiben("carl", tag(3), { status: "buero", eintraege: [{ thema_id: T.tank1, erledigt: "vorab" }] }))).toBe("22023");
  });

  // ⑭ · T-7 : l'op zuordnung (relecture TB.2)
  it("⑭a T-7 · même id, autre personne → 22023, rien changé", async () => {
    const op = { art: "zuordnung", id: Z.bea_tank, profil_id: K.carl.sub, funktion_id: "tank", rolle: "haupt", gueltig_ab: tag(-60) };
    await expect(stammSchreiben("gf", [op])).rejects.toMatchObject({ code: "22023", message: expect.stringMatching(/^Änderung Nr\. 1 ungültig/) });
    expect(await eins("select profil_id, funktion_id from public.tagesbericht_zuordnungen where id = $1", [Z.bea_tank]))
      .toEqual({ profil_id: K.bea.sub, funktion_id: "tank" });
  });
  it("⑭b T-7 · même id, autre fonction → 22023, rien changé (même au milieu d'un lot valide)", async () => {
    const ok = { art: "funktion", id: "tank", name: "Tank neu", position: 1 };
    const op = { art: "zuordnung", id: Z.bea_tank, profil_id: K.bea.sub, funktion_id: "ln", rolle: "haupt", gueltig_ab: tag(-60) };
    await expect(stammSchreiben("gf", [ok, op])).rejects.toMatchObject({ code: "22023", message: expect.stringMatching(/^Änderung Nr\. 2 ungültig/) });
    expect(await eins("select funktion_id from public.tagesbericht_zuordnungen where id = $1", [Z.bea_tank])).toEqual({ funktion_id: "tank" });
    expect((await eins("select name from public.tagesbericht_funktionen where id = 'tank'")).name).toBe("Tank");
  });
  it("⑭c T-7 · même id : dates, rolle et archivage changent, personne et fonction restent", async () => {
    const z = { art: "zuordnung", id: Z.carl_tank_v, profil_id: K.carl.sub, funktion_id: "tank" };
    expect(await stammSchreiben("gf", [{ ...z, rolle: "haupt", gueltig_ab: tag(-50), gueltig_bis: tag(200) }])).toEqual({ angewendet: 1 });
    expect(await eins("select art, gueltig_ab::text ab, gueltig_bis::text bis, archiviert_am is null offen from public.tagesbericht_zuordnungen where id = $1", [Z.carl_tank_v]))
      .toEqual({ art: "haupt", ab: tag(-50), bis: tag(200), offen: true });
    expect(await stammSchreiben("gf", [{ ...z, rolle: "vertretung", gueltig_ab: tag(-60) }])).toEqual({ angewendet: 1 });
    expect(await eins("select art, gueltig_bis from public.tagesbericht_zuordnungen where id = $1", [Z.carl_tank_v])).toEqual({ art: "vertretung", gueltig_bis: null });
  });
  it("⑭d T-7 · une affectation neuve vise un compte bureau ACTIF, sinon 22023", async () => {
    const neu = { art: "zuordnung", id: uid(80), profil_id: K.ina.sub, funktion_id: "ln", rolle: "vertretung", gueltig_ab: tag(0) };
    await expect(stammSchreiben("gf", [neu])).rejects.toMatchObject({ code: "22023", message: expect.stringMatching(/^Änderung Nr\. 1 ungültig/) });
    expect(await code(stammSchreiben("gf", [{ ...neu, profil_id: K.mia.sub }])), "Mitarbeiter").toBe("22023");
    expect(await code(stammSchreiben("gf", [{ ...neu, profil_id: uid(79) }])), "aucun profil").toBe("22023");
    expect((await eins("select count(*)::int n from public.tagesbericht_zuordnungen where id = $1", [uid(80)])).n).toBe(0);
  });
  it("⑭e T-7 · la personne partie (inactive) : on peut clore ou archiver son affectation, rien d'autre", async () => {
    const z = { art: "zuordnung", id: uid(81), profil_id: K.carl.sub, funktion_id: "ln", rolle: "vertretung", gueltig_ab: tag(-10) };
    // (carl actif) — une affectation de plus, puis carl part
    expect(await stammSchreiben("gf", [z])).toEqual({ angewendet: 1 });
    await q("update public.profiles set aktiv = false where id = $1", [K.carl.sub]);
    try {
      expect(await code(stammSchreiben("gf", [{ ...z, rolle: "haupt" }])), "rouvrir / changer : non").toBe("22023");
      expect(await code(stammSchreiben("gf", [{ ...z, gueltig_ab: tag(-20) }])), "pas de date sans fin").toBe("22023");
      expect(await stammSchreiben("gf", [{ ...z, gueltig_bis: tag(-1) }]), "clore : oui").toEqual({ angewendet: 1 });
      expect(await stammSchreiben("gf", [{ ...z, gueltig_bis: tag(-1), archiviert: true }]), "archiver : oui").toEqual({ angewendet: 1 });
      expect(await eins("select art, gueltig_bis::text bis, archiviert_am is not null arch from public.tagesbericht_zuordnungen where id = $1", [uid(81)]))
        .toEqual({ art: "vertretung", bis: tag(-1), arch: true });
    } finally {
      await q("update public.profiles set aktiv = true where id = $1", [K.carl.sub]);
    }
  });

  it("⑮ op « signal » refusée en Stufe A → 22023 « Signale kommen erst mit Stufe C », la table reste vide", async () => {
    const sig = { art: "signal", typ: "baustelle_rueckfrage", funktion_id: "tank", thema_id: T.tank1, aktiv: true };
    await expect(stammSchreiben("gf", [sig])).rejects.toMatchObject({ code: "22023",
      message: expect.stringMatching(/^Änderung Nr\. 1 ungültig — Signale kommen erst mit Stufe C/) });
    await expect(stammSchreiben("gf", [{ art: "funktion", id: "tank", name: "Tank", position: 1 }, { art: "signal", typ: "lohn_abrechnung", funktion_id: "tank" }]))
      .rejects.toMatchObject({ code: "22023", message: expect.stringMatching(/^Änderung Nr\. 2 ungültig/) });
    expect(await anzahl("tagesbericht_signale")).toBe(0);
    expect((await stammLesen("gf")).signale).toEqual([]);
  });

  it("⑯ vertretung_aktiv borné à [heute − 7 ; heute + 90] : une absence à heute − 30 n'apparaît pas", async () => {
    await schreiben("bea", tag(-30), { status: "urlaub" });
    await schreiben("bea", tag(-8), { status: "urlaub" });
    await schreiben("bea", tag(-7), { status: "urlaub" });
    const c = await lesen("carl", null, tag(-60), tag(100));
    const daten = c.vertretung_aktiv.map((x) => x.datum).sort();
    expect(daten).not.toContain(tag(-30));
    expect(daten).not.toContain(tag(-8));
    expect(daten).toEqual([tag(-7), tag(-3), tag(-2), tag(3), tag(4), tag(90)]);
    expect((await lesen("carl", null, tag(-40), tag(-20))).vertretung_aktiv, "période toute passée").toEqual([]);
    // la GF, qui lit le rapport de Carl, ne reçoit pas davantage
    expect((await lesen("gf", K.carl.sub, tag(-60), tag(100))).vertretung_aktiv.map((x) => x.datum).sort()).toEqual(daten);
  });

  it("⑰ texte long : 20000 caractères par champ acceptés (rangés tels quels), 20001 → 22023", async () => {
    // une petite syntaxe de mise en forme (paragraphes, souligné, surligneur) : le serveur n'y touche pas
    const stueck = "Absatz mit __unterstrichen__ und ==markiert==.\n\n";
    const lang = (stueck.repeat(Math.ceil(20000 / stueck.length)) + "<b>kein HTML</b>").slice(-20000);
    expect(lang).toHaveLength(20000);
    const r = await schreiben("bea", tag(-6), { status: "buero", eintraege: [{ thema_id: T.tank1, erledigt: lang, geplant: lang, zielbezug: lang }] });
    expect(r.eintraege[0].erledigt.length).toBe(lang.trim().length);
    expect(r.eintraege[0].geplant).toBe(lang.trim());
    const zuLang = "y".repeat(20001);
    for (const f of ["erledigt", "geplant", "zielbezug"]) {
      await expect(schreiben("bea", tag(-6), { status: "buero", eintraege: [{ thema_id: T.tank1, [f]: zuLang }] }, r.version))
        .rejects.toMatchObject({ code: "22023", message: `${f}: höchstens 20000 Zeichen` });
    }
    expect((await lesen("bea", null, tag(-6), tag(-6))).tage[0].version, "rien écrit").toBe(r.version);
    // la table porte la même borne
    const tid = (await eins("select id from public.tagesbericht_tage where profil_id = $1 and datum = $2", [K.bea.sub, tag(-6)])).id;
    expect(await code(q("update public.tagesbericht_eintraege set erledigt = $2 where tag_id = $1", [tid, zuLang]))).toBe("23514");
  });

  // ⑱ · B1 (banc visuel TB.2) : l'archivé disparaît de la lecture, le passé reste ; une entrée vide n'est pas une faute
  const FAKT = uid(31), Z_FAKT = uid(32);
  it("⑱a B1 · fonction archivée : ni elle, ni ses tâches, ni l'affectation ne sont rendues — sauf l'entrée passée, avec son titre", async () => {
    expect(await stammSchreiben("gf", [
      { art: "funktion", id: "fakt", name: "Fakturierung", position: 3 },
      { art: "thema", id: FAKT, funktion_id: "fakt", titel: "Rechnungen prüfen", position: 1, gueltig_ab: tag(-60) },
      { art: "zuordnung", id: Z_FAKT, profil_id: K.bea.sub, funktion_id: "fakt", rolle: "haupt", gueltig_ab: tag(-60) },
    ])).toEqual({ angewendet: 3 });
    await schreiben("bea", tag(-14), { status: "buero", eintraege: [{ thema_id: FAKT, erledigt: "Rechnungen KW geprüft" }] });
    expect((await lesen("bea", null, tag(-20), tag(0))).funktionen.map((f) => f.id)).toContain("fakt");
    await stammSchreiben("gf", [{ art: "funktion", id: "fakt", name: "Fakturierung", position: 3, archiviert: true }]);
    // période SANS entrée : plus rien de « fakt »
    const ohne = await lesen("bea", null, tag(-10), tag(0));
    expect(ohne.funktionen.map((f) => f.id)).toEqual(["tank"]);
    expect(ohne.zuordnungen.map((z) => z.funktion_id)).toEqual(["tank"]);
    expect(ohne.themen.map((t) => t.id)).not.toContain(FAKT);
    // période AVEC l'entrée passée : la tâche est rendue avec son titre (et sa fonction pour le grouper),
    // mais l'affectation archivée non — l'écran ne la propose plus aux autres jours
    const mit = await lesen("bea", null, tag(-20), tag(0));
    expect(mit.themen.find((t) => t.id === FAKT)).toMatchObject({ titel: "Rechnungen prüfen", funktion_id: "fakt" });
    expect(mit.funktionen.find((f) => f.id === "fakt")).toMatchObject({ name: "Fakturierung" });
    expect(mit.zuordnungen.map((z) => z.funktion_id)).toEqual(["tank"]);
    expect(mit.tage.find((t) => t.datum === tag(-14)).eintraege).toEqual([{ thema_id: FAKT, erledigt: "Rechnungen KW geprüft", geplant: null, zielbezug: null }]);
  });
  it("⑱b B1 · tâche archivée et affectation archivée : ignorées en lecture, l'entrée passée garde son titre", async () => {
    await stammSchreiben("gf", [{ art: "thema", id: T.tank1, funktion_id: "tank", titel: "Tankbelege prüfen", position: 1, gueltig_ab: tag(-60), archiviert: true }]);
    try {
      const b = await lesen("bea", null, tag(-1), tag(0));
      expect(b.themen.find((t) => t.id === T.tank1), "entrée de J-1 : titre gardé").toMatchObject({ titel: "Tankbelege prüfen" });
      expect((await lesen("bea", null, tag(0), tag(0))).themen.map((t) => t.id), "aujourd'hui, sans entrée").not.toContain(T.tank1);
    } finally {
      await stammSchreiben("gf", [{ art: "thema", id: T.tank1, funktion_id: "tank", titel: "Tankbelege prüfen", position: 1, gueltig_ab: tag(-60) }]);
    }
    await stammSchreiben("gf", [{ art: "zuordnung", id: Z.carl_ln, profil_id: K.carl.sub, funktion_id: "ln", rolle: "haupt", gueltig_ab: tag(-60), archiviert: true }]);
    try {
      const c = await lesen("carl", null, tag(0), tag(0));
      expect(c.zuordnungen.map((z) => z.funktion_id)).toEqual(["tank"]);
      expect(c.funktionen.map((f) => f.id)).toEqual(["tank"]);
      expect(c.themen.map((t) => t.funktion_id)).not.toContain("ln");
    } finally {
      await stammSchreiben("gf", [{ art: "zuordnung", id: Z.carl_ln, profil_id: K.carl.sub, funktion_id: "ln", rolle: "haupt", gueltig_ab: tag(-60) }]);
    }
  });
  it("⑱c B1 · tag_schreiben : une entrée VIDE pour une tâche non permise est ignorée (rien écrit) ; avec contenu → 42501", async () => {
    const vorher = await anzahl("tagesbericht_eintraege");
    const r = await schreiben("bea", tag(-15), { status: "buero", eintraege: [
      { thema_id: T.tank1, erledigt: "Belege" },
      { thema_id: FAKT, erledigt: null, geplant: null, zielbezug: null },   // fonction archivée
      { thema_id: T.ln1, erledigt: "", geplant: "  ", zielbezug: null },    // fonction d'un autre
      { thema_id: uid(77) },                                                // tâche inconnue
    ] });
    expect(r.eintraege.map((e) => e.thema_id)).toEqual([T.tank1]);
    expect(await anzahl("tagesbericht_eintraege")).toBe(vorher + 1);
    expect(await code(schreiben("bea", tag(-15), { status: "buero", eintraege: [{ thema_id: T.tank1, erledigt: "Belege" }, { thema_id: FAKT, erledigt: "doch" }] }, r.version))).toBe("42501");
    expect(await code(schreiben("bea", tag(-15), { status: "buero", eintraege: [{ thema_id: T.ln1, zielbezug: "fremd" }] }, r.version))).toBe("42501");
    expect(await anzahl("tagesbericht_eintraege")).toBe(vorher + 1);
    // l'écran renvoie tout ce qu'il montre (entrée passée d'une fonction archivée incluse) : l'enregistrement passe
    const alt = (await lesen("bea", null, tag(-14), tag(-14))).tage[0];
    const n = await schreiben("bea", tag(-14), { status: "homeoffice", eintraege: [
      { thema_id: FAKT, erledigt: "Rechnungen KW geprüft" }, { thema_id: T.tank1, erledigt: "" }] }, alt.version);
    expect(n).toMatchObject({ status: "homeoffice", version: alt.version + 1 });
  });

  // ⑲ · Q6 (décision du propriétaire, 24.11) : une fonction peut avoir DEUX titulaires en même temps
  const Z_KASSE = { bea: uid(41), gf: uid(42), carl: uid(43) };
  const kasseTage = async () => (await lesen("carl", null, tag(-7), tag(0))).vertretung_aktiv
    .filter((x) => x.funktion_id === "kasse").map((x) => x.datum).sort();
  it("⑲a Q6 · deux haupt simultanés : aucune contrainte serveur ne l'interdit", async () => {
    expect(await stammSchreiben("gf", [
      { art: "funktion", id: "kasse", name: "Kasse", position: 4 },
      { art: "thema", id: uid(44), funktion_id: "kasse", titel: "Kasse zählen", position: 1, gueltig_ab: tag(-60) },
      { art: "zuordnung", id: Z_KASSE.bea, profil_id: K.bea.sub, funktion_id: "kasse", rolle: "haupt", gueltig_ab: tag(-60) },
      { art: "zuordnung", id: Z_KASSE.gf, profil_id: K.gf.sub, funktion_id: "kasse", rolle: "haupt", gueltig_ab: tag(-60) },
      { art: "zuordnung", id: Z_KASSE.carl, profil_id: K.carl.sub, funktion_id: "kasse", rolle: "vertretung", gueltig_ab: tag(-60) },
    ])).toEqual({ angewendet: 5 });
    expect((await eins("select count(*)::int n from public.tagesbericht_zuordnungen where funktion_id = 'kasse' and art = 'haupt' and archiviert_am is null")).n).toBe(2);
    // ni index unique, ni contrainte d'exclusion sur (fonction, art) — seulement la clé primaire
    const idx = await q(`select indexname, indexdef from pg_indexes where schemaname = 'public' and tablename = 'tagesbericht_zuordnungen' and indexdef ilike '%unique%'`);
    expect(idx.map((x) => x.indexname)).toEqual(["tagesbericht_zuordnungen_pkey"]);
    const con = await q(`select conname, contype from pg_constraint where conrelid = 'public.tagesbericht_zuordnungen'::regclass and contype in ('u', 'x')`);
    expect(con).toEqual([]);
    // et chacun écrit la tâche de la fonction le même jour
    expect((await schreiben("gf", tag(-6), { status: "buero", eintraege: [{ thema_id: uid(44), erledigt: "Kasse gezählt (GF)" }] })).eintraege).toHaveLength(1);
  });
  it("⑲b Q6 · deux titulaires, un seul absent → pas de vertretung (le présent couvre la fonction)", async () => {
    // J-2 : Bea krank, la GF sans jour écrit (= présente) ; J-5 : la GF urlaub, Bea au bureau
    await schreiben("gf", tag(-5), { status: "urlaub" });
    const t = await kasseTage();
    expect(t).not.toContain(tag(-2));
    expect(t).not.toContain(tag(-5));
    expect(t).toEqual([]);
  });
  it("⑲c Q6 · les deux titulaires absents → vertretung ce jour-là (sans statut)", async () => {
    await schreiben("gf", tag(-3), { status: "frei" });     // Bea : frei aussi ce jour-là
    await schreiben("gf", tag(-7), { status: "krank" });    // Bea : urlaub ce jour-là
    expect(await kasseTage()).toEqual([tag(-7), tag(-3)]);
    const c = await lesen("carl", null, tag(-7), tag(0));
    expect(JSON.stringify(c)).not.toMatch(/urlaub|krank|frei/);
  });
  it("⑲d Q6 · un seul titulaire absent → vertretung (inchangé)", async () => {
    const tank = (await lesen("carl", null, tag(-7), tag(0))).vertretung_aktiv.filter((x) => x.funktion_id === "tank").map((x) => x.datum).sort();
    expect(tank).toEqual([tag(-7), tag(-3), tag(-2)]);
    // la borne [heute − 7 ; heute + 90] tient toujours : deux absents à J-8 ne sortent pas
    await schreiben("gf", tag(-8), { status: "urlaub" });   // Bea : urlaub ce jour-là
    expect((await lesen("carl", null, tag(-10), tag(0))).vertretung_aktiv.map((x) => x.datum)).not.toContain(tag(-8));
  });

  // ⑳ · T-7 bis (constat TB.2) : l'op « thema » ne réécrit jamais l'historique d'une tâche existante
  const THEMA = (x = {}) => ({ art: "thema", id: T.tank1, funktion_id: "tank", titel: "Tankbelege prüfen", position: 1, gueltig_ab: tag(-60), ...x });
  const themaZeile = (id) => eins("select funktion_id, titel, position, gueltig_ab::text ab, gueltig_bis::text bis, archiviert_am is not null arch from public.tagesbericht_themen where id = $1", [id]);
  it("⑳a T-7 · une tâche existante ne change jamais de fonction → 22023, rien changé (même au milieu d'un lot valide)", async () => {
    const vorher = await themaZeile(T.tank1);
    await expect(stammSchreiben("gf", [THEMA({ funktion_id: "ln" })])).rejects.toMatchObject({ code: "22023",
      message: "Änderung Nr. 1 ungültig — eine Aufgabe wechselt nie die Funktion (neue Aufgabe anlegen)" });
    await expect(stammSchreiben("gf", [{ art: "funktion", id: "tank", name: "Tank X", position: 1 }, { ...THEMA({ id: T.tank_spaet, funktion_id: "ln", titel: "Neue Aufgabe ab nächster Woche", position: 3, gueltig_ab: tag(5) }) }]))
      .rejects.toMatchObject({ code: "22023", message: expect.stringMatching(/^Änderung Nr\. 2 ungültig — eine Aufgabe wechselt nie die Funktion/) });
    expect(await themaZeile(T.tank1)).toEqual(vorher);
    expect((await themaZeile(T.tank_spaet)).funktion_id).toBe("tank");
    expect((await eins("select name from public.tagesbericht_funktionen where id = 'tank'")).name).toBe("Tank");
  });
  it("⑳b T-7 · une tâche qui a déjà des entrées ne change pas de titre → 22023, l'historique garde son titre", async () => {
    await expect(stammSchreiben("gf", [THEMA({ titel: "Tankbelege buchen" })])).rejects.toMatchObject({ code: "22023",
      message: "Änderung Nr. 1 ungültig — Aufgabe hat schon Einträge: ab einem Datum neue Aufgabe anlegen" });
    expect((await themaZeile(T.tank1)).titel).toBe("Tankbelege prüfen");
    // même une tâche archivée, ou dont toutes les entrées ont été vidées, garde son titre
    const leer = uid(51);
    await stammSchreiben("gf", [THEMA({ id: leer, titel: "Kurz da", position: 9 })]);
    const r = await schreiben("bea", tag(-16), { status: "buero", eintraege: [{ thema_id: leer, erledigt: "einmal" }] });
    await schreiben("bea", tag(-16), { status: "buero", eintraege: [{ thema_id: leer, erledigt: "" }] }, r.version);
    expect(await code(stammSchreiben("gf", [THEMA({ id: leer, titel: "Umbenannt", position: 9, archiviert: true })]))).toBe("22023");
    expect((await themaZeile(leer)).titel).toBe("Kurz da");
  });
  it("⑳c T-7 · une tâche sans aucune entrée peut être renommée", async () => {
    const op = THEMA({ id: T.tank_spaet, titel: "Neue Aufgabe (umbenannt)", position: 3, gueltig_ab: tag(5) });
    expect(await stammSchreiben("gf", [op])).toEqual({ angewendet: 1 });
    expect((await themaZeile(T.tank_spaet)).titel).toBe("Neue Aufgabe (umbenannt)");
    await stammSchreiben("gf", [{ ...op, titel: "Neue Aufgabe ab nächster Woche" }]);
  });
  it("⑳d T-7 · dates, position et archivage restent modifiables sur une tâche avec entrées (titre identique, espaces rognés)", async () => {
    const vorher = await themaZeile(T.tank1);
    expect(await stammSchreiben("gf", [THEMA({ titel: "  Tankbelege prüfen ", position: 7, gueltig_ab: tag(-90), gueltig_bis: tag(300) })])).toEqual({ angewendet: 1 });
    expect(await themaZeile(T.tank1)).toEqual({ ...vorher, position: 7, ab: tag(-90), bis: tag(300) });
    expect(await stammSchreiben("gf", [THEMA({ archiviert: true })])).toEqual({ angewendet: 1 });
    expect((await themaZeile(T.tank1)).arch).toBe(true);
    expect(await stammSchreiben("gf", [THEMA()])).toEqual({ angewendet: 1 });
    expect(await themaZeile(T.tank1)).toEqual(vorher);
  });

  it("⑳e garde · l'inverse 20261125000000 : aller → retour (l'ancien corps, données intactes) → re-aller (la garde revient)", async () => {
    expect(migrationsListe()).toContain(GARDE);
    expect(migrationsListe().indexOf(GARDE)).toBeGreaterThan(migrationsListe().indexOf(MIG));
    const neu = uid(52);
    await stammSchreiben("gf", [THEMA({ id: neu, titel: "Probe", position: 8 })]);
    await schreiben("bea", tag(-17), { status: "buero", eintraege: [{ thema_id: neu, erledigt: "Probe erledigt" }] });
    const zahl = async () => (await eins("select count(*)::int n from public.tagesbericht_themen")).n;
    const n0 = await zahl();
    const rechte = "select has_function_privilege('anon', 'public.tagesbericht_stamm_schreiben(jsonb)', 'execute') a, has_function_privilege('authenticated', 'public.tagesbericht_stamm_schreiben(jsonb)', 'execute') u";
    expect(await eins(rechte)).toEqual({ a: false, u: true });
    // retour : le corps de 20261124210000 — la fonction se change de nouveau (ce que la garde interdit)
    await db.exec(ohneSupabaseExtension(fs.readFileSync(GARDE_INVERSE, "utf8")));
    expect(await eins(rechte)).toEqual({ a: false, u: true });
    expect(await stammSchreiben("gf", [THEMA({ id: neu, funktion_id: "ln", titel: "Probe", position: 8 })])).toEqual({ angewendet: 1 });
    expect((await themaZeile(neu)).funktion_id).toBe("ln");
    expect(await zahl(), "aucune ligne perdue").toBe(n0);
    await stammSchreiben("gf", [THEMA({ id: neu, titel: "Probe", position: 8 })]);   // remis en place
    await db.exec(ohneSupabaseExtension(fs.readFileSync(GARDE_INVERSE, "utf8")));     // l'inverse se rejoue
    // re-aller : la garde revient, rejouable
    await spielen(db, GARDE);
    await spielen(db, GARDE);
    expect(await eins(rechte)).toEqual({ a: false, u: true });
    expect(await code(stammSchreiben("gf", [THEMA({ id: neu, funktion_id: "ln", titel: "Probe", position: 8 })]))).toBe("22023");
    expect(await code(stammSchreiben("gf", [THEMA({ id: neu, titel: "Probe 2", position: 8 })]))).toBe("22023");
    expect(await themaZeile(neu)).toMatchObject({ funktion_id: "tank", titel: "Probe" });
    expect((await lesen("bea", null, tag(-17), tag(-17))).tage[0].eintraege[0]).toMatchObject({ thema_id: neu, erledigt: "Probe erledigt" });
    // la base posée reste octet pour octet celle de la pose (md5 de 80f5e88089)
    const md5 = (await import("node:crypto")).createHash("md5").update(fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG))).digest("hex");
    expect(md5).toBe("2ac20162cc0ce22ee5e9e91e8f542184");
  });

  it("⑪ tables : RLS activée, aucune policy, aucun droit anon/authenticated ; role_permissions intact ; classes posées", async () => {
    for (const t of TABELLEN) {
      const r = await eins(`select c.relrowsecurity rls,
          (select count(*)::int from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname) pol,
          has_table_privilege('anon', c.oid, 'select,insert,update,delete') anon,
          has_table_privilege('authenticated', c.oid, 'select,insert,update,delete') auth,
          (select klasse from public.tabellen_klassen k where k.tabelle = c.relname) klasse
        from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relname = $1`, [t]);
      expect(r, t).toEqual({ rls: true, pol: 0, anon: false, auth: false, klasse: "betrieb" });
    }
    expect((await q(RECHTE)).map(schl).sort()).toEqual(rechteVorher.map(schl).sort());
    for (const f of RPC) {
      const r = await eins(`select has_function_privilege('anon', 'public.${f}', 'execute') anon,
        has_function_privilege('authenticated', 'public.${f}', 'execute') auth`);
      expect(r, f).toEqual({ anon: false, auth: true });
    }
    for (const f of HELFER) {
      const r = await eins(`select has_function_privilege('anon', 'public.${f}', 'execute') anon,
        has_function_privilege('authenticated', 'public.${f}', 'execute') auth`);
      expect(r, f).toEqual({ anon: false, auth: false });
    }
    const text = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8");
    expect(text).not.toMatch(/\b(lohn|urlaub_|abwesenheit|zeitbefund|stundenzettel)\w*\s*\(/i);
    expect(text).not.toMatch(/insert\s+into\s+public\.role_permissions|delete\s+from\s+public\.role_permissions/i);
  });

  it("⑫ l'inverse : aller → retour (les RPC tombent, les données restent) → re-aller (les données se relisent)", async () => {
    const vorher = await lesen("gf", K.bea.sub, tag(-30), tag(0));
    const zahlen = async () => Object.fromEntries(await Promise.all(TABELLEN.map(async (t) => [t, await anzahl(t)])));
    const zVorher = await zahlen();
    await db.exec(ohneSupabaseExtension(fs.readFileSync(INVERSE, "utf8")));
    const reste = await q("select p.proname from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname like 'tagesbericht%'");
    expect(reste).toEqual([]);
    expect(await code(lesen("gf", K.bea.sub, tag(-30), tag(0)))).toBe("42883");
    expect(await zahlen(), "les données restent").toEqual(zVorher);
    await db.exec(ohneSupabaseExtension(fs.readFileSync(INVERSE, "utf8")));   // l'inverse se rejoue
    await spielen(db, MIG);
    await spielen(db, GARDE);
    expect(await lesen("gf", K.bea.sub, tag(-30), tag(0))).toEqual(vorher);
    expect(await zahlen()).toEqual(zVorher);
    expect((await stammLesen("gf")).einstellungen, "l'heure standard n'est pas réécrite").toEqual({ standardzeit: { von: "09:00", bis: "17:30" } });
    expect((await q(RECHTE)).map(schl).sort()).toEqual(rechteVorher.map(schl).sort());
    // et l'écriture repart
    const v = vorher.tage.find((t) => t.datum === tag(-1)).version;
    expect((await schreiben("bea", tag(-1), { status: "buero", von: "08:00", bis: "15:00" }, v)).version).toBe(v + 1);
  });
});
