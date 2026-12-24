// ============================================================
//  TAGESBERICHT · B1 — LE DIALOGUE (20261125220000, clé tagesbericht:dialog) sous un vrai Postgres (PGlite,
//  toutes les migrations ; celles du module jouées APRÈS les droits de table de Supabase, comme en prod ; la
//  nôtre jouée à part pour mesurer avant / après). Données INVENTÉES, noms de démo.
//  Le jour de Berlin est FIXÉ par le banc (tagesbericht_heute() relit `tb.heute`) : vendredi 20.11.2026.
//   ⓪ sans la migration : aucune RPC ; puis la migration ; refus · clé absente / « aus » (module « an ») → 42501,
//     rien écrit ; refus · module absent (clé dialog « an ») → 42501 ; clé AUS : themen_am = Stufe A
//   ① refus · anon (EXECUTE), Mitarbeiter, bureau inactif → 42501
//   ② Rückmeldung de la GF : fil du jour et d'une tâche ; cloche une par (jour, personne), push au 1er, silence
//     tant que non lue ; rejeu client_id ; refus · Admin, bureau sur un autre, Teamleiter → 42501 ; jour futur,
//     texte vide / > 2000, tâche hors du rapport, Bezug inconnu, kennung → 22023
//   ③ Antwort / Stellungnahme : cloche à la GF auteure, jamais à l'Admin ; refus · art inconnue → 22023
//   ④ Korrektur 15 min (korrekturen sans texte) ; refus · autre auteur 42501, après 15 min 22023 ; Zurücknehmen :
//     texte plus rendu, ligne gardée, cloche retirée
//   ⑤ Gelesen : cloche lue ; nouveau message après lecture = push de nouveau ; Admin : rien écrit
//   ⑥ Braucht GF : cloche du jour à chaque GF (pas l'Admin, pas le Teamleiter), 1re avec push puis silence ;
//     Dringend kritisch toujours ; GF absente : sans push ; refus · doublon ouvert, 11e, date, tâche, texte,
//     zurückziehen d'un autre → 22023/42501 ; liste offene (leitung, Dringend d'abord ; bureau 42501) ;
//     erledigen : Admin / bureau 42501, GF ok, cloches retirées ; Rückmeldung « erledigt » clôt le point
//   ⑦ Weitergabe : offre → cloche au collègue ; il ne lit que titre, fonction, date, prénom, note ; accepte →
//     la tâche entre dans SES tâches (tag_schreiben ok) ; refus · soi, passé, inactif, Mitarbeiter, tâche non
//     tenue (42501), déjà titulaire, chaîne, doublon, note > 280, décision d'un autre (42501), verfallen,
//     zurückziehen d'un autre (42501) / décidée (22023) ; clé AUS → la tâche reçue n'est plus écrivable
//   ⑧ non-fuite : le remplaçant et le collègue ne lisent jamais « krank » ni un texte d'autrui ; aucune cloche
//     ne porte un texte du rapport, un statut, ni l'Admin pour destinataire
//   ⑨ aucune ligne neuve dans app_state (dispomsgs compris) ni event_log du module
//   ⑩ refus · tables et fonctions internes en direct → 42501 ; droits EXECUTE ; RLS / 0 policy ; role_permissions
//     intact ; texte de la migration (aucun DELETE, aucun droit, aucun app_state, aucune table paie)
//   ⑪ aller → retour (fonctions parties, themen_am = Stufe A, tables et lignes gardées) → re-aller
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, code } from "../../../__tests__/team-t2k/_welt.js";
import { migrationsListe, spielen, ohneSupabaseExtension } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const MIG = "20261125220000_tagesbericht_dialog.sql";
const INVERSE = path.join(process.cwd(), "supabase", "rollback", "20261125220000_tagesbericht_dialog_inverse.sql");
const DAVOR = ["20261124210000_tagesbericht_basis.sql", "20261124220000_tagesbericht_import.sql",
  "20261124230000_tagesbericht_erinnerung.sql", "20261125000000_tagesbericht_thema_garde.sql"];
const ANDERE = ["20261125100000_tagesbericht_datenschutz.sql", "20261125110000_tagesbericht_aufbewahrung.sql",
  "20261125240000_tagesbericht_ziele.sql", "20261125230000_tagesbericht_lernen.sql",   // E1 (Ziele) et G3 (Lernen) : hors du monde du dialogue
  "20261125200000_tagesbericht_vertretung.sql", "20261125210000_tagesbericht_vorrat.sql", "20261125310000_tagesbericht_dsgvo_etapes.sql"];   // D1, C (intégration TB.2) et A+3 : hors du monde aussi
const RPC = ["tagesbericht_dialog_lesen(uuid,date,date)",
  "tagesbericht_rueckmeldung_schreiben(uuid,date,uuid,text,text,text,text,boolean)",
  "tagesbericht_rueckmeldung_korrigieren(uuid,text)", "tagesbericht_rueckmeldung_zuruecknehmen(uuid)",
  "tagesbericht_faden_gelesen(uuid,date)", "tagesbericht_gf_punkt_setzen(date,uuid,boolean,text,text)",
  "tagesbericht_gf_punkt_zurueckziehen(uuid)", "tagesbericht_gf_punkt_erledigen(uuid,boolean)",
  "tagesbericht_gf_punkte_offen()", "tagesbericht_weitergabe_anbieten(uuid,date,uuid,text,text)",
  "tagesbericht_weitergabe_entscheiden(uuid,boolean)", "tagesbericht_weitergabe_zurueckziehen(uuid)"];
const HELFER = ["tagesbericht_dialog_an()", "tagesbericht_dialog_konto()", "tagesbericht_dialog_gf(uuid)",
  "tagesbericht_dialog_vorname(uuid)", "tagesbericht_dialog_abwesend(uuid)", "tagesbericht_dialog_thema_im_bericht(uuid,date,uuid)",
  "tagesbericht_dialog_glocke(uuid,text,text,text,text,jsonb,text,boolean)", "tagesbericht_dialog_glocke_weg(text)",
  "tagesbericht_dialog_zahl_text(uuid,date,boolean)",
  "tagesbericht_dialog_gf_nachfuehren(boolean)", "tagesbericht_rueckmeldung_json(uuid,uuid)", "tagesbericht_dialog_glocken_aufraeumen(uuid)"];
const TABELLEN = ["tagesbericht_rueckmeldungen", "tagesbericht_faden_gelesen", "tagesbericht_gf_punkte", "tagesbericht_weitergaben"];

const uid = (i) => `00000000-0000-4000-8000-0000112522${String(i).padStart(2, "0")}`;
const K = Object.freeze({
  gf:   { sub: uid(1), email: "gabi.gerlach@tbdl.test", role: "disposition", drole: "chefin",     name: "Gabi Gerlach", aktiv: true },
  ada:  { sub: uid(2), email: "ada.admin@tbdl.test",    role: "disposition", drole: "master",     name: "Ada Admin",    aktiv: true },
  tom:  { sub: uid(3), email: "tom.leiter@tbdl.test",   role: "disposition", drole: "teamleiter", name: "Tom Leiter",   aktiv: true },
  bea:  { sub: uid(4), email: "bea.berg@tbdl.test",     role: "disposition", drole: "verwaltung", name: "Bea Berg",     aktiv: true },
  carl: { sub: uid(5), email: "carl.conrad@tbdl.test",  role: "disposition", drole: "verwaltung", name: "Carl Conrad",  aktiv: true },
  dora: { sub: uid(6), email: "dora.dietz@tbdl.test",   role: "disposition", drole: "verwaltung", name: "Dora Dietz",   aktiv: true },
  mia:  { sub: uid(7), email: "mia.moser@tbdl.test",    role: "mitarbeiter", maId: "mia-m-tbdl",  name: "Mia Moser",    aktiv: true },
  ina:  { sub: uid(8), email: "ina.inaktiv@tbdl.test",  role: "disposition", drole: "verwaltung", name: "Ina Inaktiv",  aktiv: false },
});
const T = { tank: uid(11), ablage: uid(12), ln: uid(13), post: uid(14) };
const HEUTE = "2026-11-20";
const GEHEIM = { bea: "GEHEIM-Bea-Tankbelege-17", rm: "Rückmeldung-Inhalt-VERTRAULICH", aw: "Antwort-Inhalt-VERTRAULICH", an: "Anliegen-Inhalt-VERTRAULICH" };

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
const heuteSetzen = (d) => q("select set_config('tb.heute', $1, false)", [d]);
let kn = 0;
const kennung = () => `kennung-${String(++kn).padStart(4, "0")}`;
const lesen = (wer, profil, von = "2026-11-01", bis = "2026-11-30") =>
  rpc(wer, "select public.tagesbericht_dialog_lesen($1, $2, $3) r", [profil, von, bis]);
const schreiben = (wer, { profil = null, datum = HEUTE, thema = null, text = "Danke", zitat = null, art = null, kid = kennung(), erledigt = false } = {}) =>
  rpc(wer, "select public.tagesbericht_rueckmeldung_schreiben($1, $2, $3, $4, $5, $6, $7, $8) r", [profil, datum, thema, text, zitat, art, kid, erledigt]);
const korrigieren = (wer, id, text) => rpc(wer, "select public.tagesbericht_rueckmeldung_korrigieren($1, $2) r", [id, text]);
const zuruecknehmen = (wer, id) => rpc(wer, "select public.tagesbericht_rueckmeldung_zuruecknehmen($1) r", [id]);
const gelesen = (wer, profil, datum) => rpc(wer, "select public.tagesbericht_faden_gelesen($1, $2) r", [profil, datum]);
const punkt = (wer, { datum = HEUTE, thema = null, dringend = false, text = null, kid = kennung() } = {}) =>
  rpc(wer, "select public.tagesbericht_gf_punkt_setzen($1, $2, $3, $4, $5) r", [datum, thema, dringend, text, kid]);
const punktZurueck = (wer, id) => rpc(wer, "select public.tagesbericht_gf_punkt_zurueckziehen($1) r", [id]);
const punktErledigen = (wer, id, ohne = true) => rpc(wer, "select public.tagesbericht_gf_punkt_erledigen($1, $2) r", [id, ohne]);
const offen = (wer) => rpc(wer, "select public.tagesbericht_gf_punkte_offen() r");
const anbieten = (wer, { thema = T.tank, datum = HEUTE, an = K.carl.sub, notiz = null, kid = kennung() } = {}) =>
  rpc(wer, "select public.tagesbericht_weitergabe_anbieten($1, $2, $3, $4, $5) r", [thema, datum, an, notiz, kid]);
const entscheiden = (wer, id, ja) => rpc(wer, "select public.tagesbericht_weitergabe_entscheiden($1, $2) r", [id, ja]);
const wgZurueck = (wer, id) => rpc(wer, "select public.tagesbericht_weitergabe_zurueckziehen($1) r", [id]);
const tagSchreiben = (wer, datum, t, version = null) =>
  rpc(wer, "select public.tagesbericht_tag_schreiben($1, $2::jsonb, $3) r", [datum, JSON.stringify(t), version]);
const stammSchreiben = (ops) => rpc("gf", "select public.tagesbericht_stamm_schreiben($1::jsonb) r", [JSON.stringify(ops)]);
const schalter = (werte) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - 'tagesbericht:modul' - 'tagesbericht:dialog') || excluded.value`,
  [JSON.stringify(werte)]);
const AN = { "tagesbericht:modul": "an", "tagesbericht:dialog": "an" };
const glocken = (wer) => q(`select quelle_id, typ, prioritaet::text prio, titel, text, ziel, gelesen_am, zurueckgezogen_am,
  push_gesendet_am, push_ergebnis from public.notifications where empfaenger_id = $1 and quelle_id like 'tb:%' order by created_at, quelle_id`, [K[wer].sub]);
const glocke = async (wer, quelle) => (await glocken(wer)).find((g) => g.quelle_id === quelle) || null;
const RECHTE = "select permission, rolle::text r from public.role_permissions order by 1, 2";
const stand = () => q(`select 'r' t, to_jsonb(x)::text v from public.tagesbericht_rueckmeldungen x
  union all select 'g', to_jsonb(g)::text from public.tagesbericht_faden_gelesen g
  union all select 'p', to_jsonb(p)::text from public.tagesbericht_gf_punkte p
  union all select 'w', to_jsonb(w)::text from public.tagesbericht_weitergaben w order by 1, 2`);
const zaehler = async () => ({
  event_log_tb: (await eins("select count(*)::int n from public.event_log where tabelle like 'tagesbericht%'")).n,
  app_state: (await eins("select count(*)::int n from public.app_state")).n,
  app_state_text: (await eins("select coalesce(md5(string_agg(key || coalesce(value::text, ''), '|' order by key)), '') h from public.app_state")).h,
});
const themenAm = (wer, datum) => q("select thema_id::text, funktion_id, art from public.tagesbericht_themen_am($1, $2) order by 1", [K[wer].sub, datum]);

beforeAll(async () => {
  expect(migrationsListe()).toContain(MIG);
  db = await weltAufbauen({ ohne: ["20261223638000_dossier_lohn_einmal_1223.sql", "20261223668000_vertretungsplan_ein_gang_1224.sql", ...DAVOR, ...ANDERE, MIG, "20261125260000_tagesbericht_auftrag.sql", "20261125340000_tagesbericht_auftrag_auskunft.sql", "20261125280000_tagesbericht_vorschlag.sql", "20261125300000_tagesbericht_zielgespraech.sql", "20261125320000_tagesbericht_uebergabe.sql", "20261125330000_tagesbericht_hinweis_angaben.sql", "20261125400000_tagesbericht_hinweis_textfassung_2.sql", "20261125350000_tagesbericht_auskunft_vorschlag.sql", "20261125360000_tagesbericht_purge_zielgespraech.sql", "20261125370000_tagesbericht_purge_auftrag_empfang.sql", "20261125380000_tagesbericht_auskunft_zielgespraech.sql", "20261125390000_tagesbericht_purge_fenster_offen.sql", "20261125410000_tagesbericht_purge_ablauf.sql", "20261125420000_tagesbericht_purge_ablauf_aufgaben.sql", "20261125430000_tagesbericht_purge_ablauf_verlauf.sql", "20261126100000_tagesbericht_kompakt.sql", "20261126110000_tagesbericht_vorrat_ruhe.sql", "20261126120000_tagesbericht_fristen.sql", "20261126200000_tagesbericht_konten_namen.sql", "20261126210000_tagesbericht_hinweis_textfassung3.sql", "20261126230000_tagesbericht_uebergabe_quittung.sql", "20261126240000_tagesbericht_hinweis_textfassung4.sql", "20261126250000_tagesbericht_vorrat_standard_reell.sql", "20261127100000_tagesbericht_schulung_erfasst.sql", "20261127110000_tagesbericht_ohne_gf.sql", "20261127120000_tagesbericht_anhang.sql", "20261128150000_tagesbericht_anhang_dsgvo.sql", "20261128300000_tagesbericht_anhang_loeschen.sql", "20261128301000_tagesbericht_hinweis_textfassung5.sql", "20261128410000_tagesbericht_loeschauftraege_versuche.sql", "20261128411000_tagesbericht_loeschprotokoll_ohne_person.sql", "20261128413000_tagesbericht_hinweis_textfassung5_korrektur.sql", "20261125270000_tagesbericht_ablauf.sql", "20261205102200_zwilling_admin_voll.sql"] });   // M40-NZ (05.12) lot ADMIN : 20261205102200 redéfinit tagesbericht_dialog_gf (clé zwilling:admin_voll_1205) — elle suit 20261125220000, hors du monde comme elle (ajout à la liste, aucune assertion touchée)   // G1 (260000, 340000) : hors du monde (intégration TB.2)   // F2 (280000) : hors du monde (intégration TB.2)   // E4 (300000) : hors du monde (intégration TB.2)   // D4 (320000) : hors du monde (intégration TB.2)   // A+2b (330000) : hors du monde (intégration TB.2)
  for (const f of DAVOR) await spielen(db, f);
  for (const k of Object.values(K)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, $3, $4, $5, $6, $7)",
      [k.sub, k.email, k.role, k.drole || null, k.maId || null, k.name, k.aktiv]);
  }
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$;`);
  await heuteSetzen(HEUTE);
  await schalter({ "tagesbericht:modul": "an" });
  await stammSchreiben([
    { art: "funktion", id: "tank", name: "Tank", position: 1 },
    { art: "funktion", id: "ln", name: "Leistungsnachweise", position: 2 },
    { art: "thema", id: T.tank, funktion_id: "tank", titel: "Tankbelege prüfen", position: 1, gueltig_ab: "2026-01-01" },
    { art: "thema", id: T.ablage, funktion_id: "tank", titel: "Ablage Tank", position: 2, gueltig_ab: "2026-01-01" },
    { art: "thema", id: T.ln, funktion_id: "ln", titel: "LN schreiben", position: 1, gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(21), profil_id: K.bea.sub, funktion_id: "tank", rolle: "haupt", gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(22), profil_id: K.carl.sub, funktion_id: "ln", rolle: "haupt", gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(23), profil_id: K.dora.sub, funktion_id: "tank", rolle: "vertretung", gueltig_ab: "2026-01-01" },
  ]);
  await tagSchreiben("bea", "2026-11-17", { status: "buero", eintraege: [{ thema_id: T.tank, erledigt: GEHEIM.bea }] });
  await tagSchreiben("bea", "2026-11-18", { status: "krank" });
  await schalter({});
  rechteVorher = await q(RECHTE);
  zaehlerVorher = await zaehler();
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("Tagesbericht · B1 · Dialog", () => {
  it("⓪ sans la migration : aucune RPC ; puis la migration se joue", async () => {
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).toBeNull();
    const avant = await themenAm("bea", HEUTE);
    await spielen(db, MIG);
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).not.toBeNull();
    expect(await themenAm("bea", HEUTE)).toEqual(avant);
  });

  it("⓪ refus · clé tagesbericht:dialog absente ou « aus » (module « an ») → 42501 partout, rien écrit", async () => {
    for (const werte of [{ "tagesbericht:modul": "an" }, { "tagesbericht:modul": "an", "tagesbericht:dialog": "aus" }, { "tagesbericht:modul": "an", "tagesbericht:dialog": "AN" }]) {
      await schalter(werte);
      const vor = await stand();
      expect(await code(lesen("bea", null))).toBe("42501");
      expect(await code(schreiben("gf", { profil: K.bea.sub }))).toBe("42501");
      expect(await code(schreiben("bea", {}))).toBe("42501");
      expect(await code(gelesen("bea", null, HEUTE))).toBe("42501");
      expect(await code(punkt("bea", {}))).toBe("42501");
      expect(await code(offen("gf"))).toBe("42501");
      expect(await code(anbieten("bea", {}))).toBe("42501");
      expect(await code(korrigieren("bea", uid(90), "x"))).toBe("42501");
      expect(await code(zuruecknehmen("bea", uid(90)))).toBe("42501");
      expect(await code(punktZurueck("bea", uid(90)))).toBe("42501");
      expect(await code(punktErledigen("gf", uid(90)))).toBe("42501");
      expect(await code(entscheiden("carl", uid(90), true))).toBe("42501");
      expect(await code(wgZurueck("bea", uid(90)))).toBe("42501");
      expect(await stand()).toEqual(vor);
    }
  });

  it("⓪ refus · module absent (clé dialog « an ») → 42501", async () => {
    await schalter({ "tagesbericht:dialog": "an" });
    expect(await code(lesen("bea", null))).toBe("42501");
    expect(await code(punkt("bea", {}))).toBe("42501");
    await schalter(AN);
  });

  it("① refus · anon (aucun EXECUTE), Mitarbeiter, bureau inactif → 42501", async () => {
    await schalter(AN);
    expect(await code(lesen(null, K.bea.sub))).toBe("42501");
    expect(await code(punkt(null, {}))).toBe("42501");
    for (const wer of ["mia", "ina"]) {
      expect(await code(lesen(wer, null)), wer).toBe("42501");
      expect(await code(schreiben(wer, {})), wer).toBe("42501");
      expect(await code(punkt(wer, {})), wer).toBe("42501");
      expect(await code(anbieten(wer, {})), wer).toBe("42501");
      expect(await code(offen(wer)), wer).toBe("42501");
    }
  });

  let rm1;
  it("② Rückmeldung de la GF : un fil du jour, une cloche à la personne (push), le 2e message la met à jour SANS push", async () => {
    rm1 = await schreiben("gf", { profil: K.bea.sub, datum: "2026-11-17", text: GEHEIM.rm, zitat: "erledigt", kid: "kennung-rm1-erst" });
    expect(rm1).toMatchObject({ art: "rueckmeldung", von_name: "Geschäftsführung", text: GEHEIM.rm, zitat_feld: "erledigt", eigen: true, korrigiert: false });
    const q1 = `tb:rm:${K.bea.sub}:2026-11-17:konto:${K.bea.sub}`;
    const g1 = await glocke("bea", q1);
    expect(g1).toMatchObject({ typ: "tagesbericht_rueckmeldung", prio: "wichtig", gelesen_am: null, zurueckgezogen_am: null, push_gesendet_am: null });
    expect(g1.titel).toBe("Rückmeldung der Geschäftsführung · 17.11.");
    expect(g1.ziel).toEqual({ view: "tagesbericht", datum: "2026-11-17", thema: null });
    expect(g1.text).toBe("1 Nachricht der Geschäftsführung — im Tagesbericht öffnen.");
    // la même cloche, encore non lue : un second message (sur une tâche) ne fait pas sonner
    await schreiben("gf", { profil: K.bea.sub, datum: "2026-11-17", thema: T.tank, text: "Bitte Beleg nachreichen" });
    const liste = (await glocken("bea")).filter((g) => g.quelle_id === q1);
    expect(liste).toHaveLength(1);
    expect(liste[0].push_gesendet_am).not.toBeNull();
    expect(liste[0].push_ergebnis).toBe("vor_start");
    expect(liste[0].text).toBe("2 Nachrichten der Geschäftsführung — im Tagesbericht öffnen.");
    const l = await lesen("bea", null);
    expect(l.rolle).toBe("selbst");
    expect(l.nachrichten.map((n) => [n.datum, n.thema_id, n.art])).toEqual([["2026-11-17", null, "rueckmeldung"], ["2026-11-17", T.tank, "rueckmeldung"]]);
    expect(l.nachrichten.every((n) => n.eigen === false)).toBe(true);
  });

  it("② rejeu · la même kennung rend la même ligne, rien de neu", async () => {
    const vor = await stand();
    const r = await schreiben("gf", { profil: K.bea.sub, datum: "2026-11-17", text: "ganz anders", kid: "kennung-rm1-erst" });
    expect(r.id).toBe(rm1.id);
    expect(await stand()).toEqual(vor);
  });

  it("② refus · Admin (lit seulement), un bureau sur un autre, le Teamleiter → 42501", async () => {
    expect(await code(schreiben("ada", { profil: K.bea.sub, datum: "2026-11-17" }))).toBe("42501");
    expect(await code(schreiben("carl", { profil: K.bea.sub, datum: "2026-11-17" }))).toBe("42501");
    expect(await code(schreiben("tom", { profil: K.bea.sub, datum: "2026-11-17" }))).toBe("42501");
    expect(await code(lesen("carl", K.bea.sub))).toBe("42501");
    expect(await code(lesen("tom", K.bea.sub))).toBe("42501");
  });

  it("② refus · jour futur, texte vide ou > 2000, tâche hors du rapport, Bezug inconnu, kennung → 22023", async () => {
    expect(await code(schreiben("gf", { profil: K.bea.sub, datum: "2026-11-21" }))).toBe("22023");
    expect(await code(schreiben("gf", { profil: K.bea.sub, text: "   " }))).toBe("22023");
    expect(await code(schreiben("gf", { profil: K.bea.sub, text: "x".repeat(2001) }))).toBe("22023");
    expect(await code(schreiben("gf", { profil: K.bea.sub, thema: T.ln }))).toBe("22023");
    expect(await code(schreiben("gf", { profil: K.bea.sub, zitat: "status" }))).toBe("22023");
    expect(await code(schreiben("gf", { profil: K.bea.sub, kid: "kurz" }))).toBe("22023");
    expect(await code(schreiben("gf", { profil: K.bea.sub, datum: "2025-12-31" }))).toBe("22023");
  });

  it("③ Antwort / Stellungnahme : la personne écrit dans SON fil, la GF auteure reçoit une cloche, jamais l'Admin", async () => {
    const a = await schreiben("bea", { datum: "2026-11-17", text: GEHEIM.aw });
    expect(a).toMatchObject({ art: "antwort", eigen: true });
    const s = await schreiben("bea", { datum: "2026-11-17", thema: T.tank, art: "stellungnahme", text: "Meine Stellungnahme" });
    expect(s.art).toBe("stellungnahme");
    const g = await glocke("gf", `tb:aw:${K.bea.sub}:2026-11-17:konto:${K.gf.sub}`);
    expect(g).toMatchObject({ typ: "tagesbericht_antwort", prio: "info", titel: "Antwort von Bea · 17.11." });
    expect(await glocken("ada")).toEqual([]);
    expect(await glocken("tom")).toEqual([]);
    // la GF lit le fil : elle voit la réponse
    const l = await lesen("gf", K.bea.sub);
    expect(l.rolle).toBe("leitung");
    expect(l.darf_schreiben).toBe(true);
    expect(l.nachrichten.map((n) => n.text)).toContain(GEHEIM.aw);
  });

  it("③ refus · art inconnue → 22023", async () => {
    expect(await code(schreiben("bea", { art: "rueckmeldung" }))).toBe("22023");
    expect(await code(schreiben("bea", { art: "anliegen" }))).toBe("22023");
  });

  it("④ Korrektur dans les 15 minutes : korrekturen ne garde que « geändert », jamais l'ancien texte ; pas de cloche", async () => {
    const vorG = await glocken("bea");
    const k = await korrigieren("gf", rm1.id, "Neu formuliert");
    expect(rm1.version).toBe(1);   // décision TB.2 : version = 1 + nombre de korrekturen (celle du Schwärzen A+3)
    expect(k).toMatchObject({ id: rm1.id, text: "Neu formuliert", korrigiert: true, version: 2 });
    const roh = await eins("select korrekturen from public.tagesbericht_rueckmeldungen where id = $1", [rm1.id]);
    expect(JSON.stringify(roh.korrekturen)).not.toContain(GEHEIM.rm);
    expect(roh.korrekturen).toHaveLength(1);
    expect(roh.korrekturen[0].art).toBe("geaendert");
    expect(await glocken("bea")).toEqual(vorG);
  });

  it("④ refus · un autre que l'auteur → 42501 ; après 15 minutes → 22023 ; texte vide → 22023", async () => {
    expect(await code(korrigieren("bea", rm1.id, "von Bea"))).toBe("42501");
    expect(await code(korrigieren("ada", rm1.id, "von Ada"))).toBe("42501");
    expect(await code(korrigieren("gf", rm1.id, " "))).toBe("22023");
    await q("update public.tagesbericht_rueckmeldungen set erstellt_am = now() - interval '16 minutes' where id = $1", [rm1.id]);
    expect(await code(korrigieren("gf", rm1.id, "zu spät"))).toBe("22023");
  });

  it("④ Zurücknehmen : la bulle reste, son texte n'est plus rendu, la ligne reste ; la cloche part quand plus rien n'est actif", async () => {
    const n = (await eins("select count(*)::int n from public.tagesbericht_rueckmeldungen")).n;
    expect(await code(zuruecknehmen("bea", rm1.id))).toBe("42501");
    const z = await zuruecknehmen("gf", rm1.id);
    expect(z).toMatchObject({ zurueckgezogen: true, text: null });
    expect((await eins("select count(*)::int n from public.tagesbericht_rueckmeldungen")).n).toBe(n);
    // A+3 : plus aucun texte en clair en base (même pour service_role) — la marque seule, la ligne reste
    expect((await eins("select text, zurueckgezogen_am is not null z from public.tagesbericht_rueckmeldungen where id = $1", [rm1.id])))
      .toEqual({ text: "— zurückgenommen —", z: true });
    const q1 = `tb:rm:${K.bea.sub}:2026-11-17:konto:${K.bea.sub}`;
    expect((await glocke("bea", q1)).zurueckgezogen_am).toBeNull();   // l'autre message de la GF est encore actif
    const zweite = (await lesen("gf", K.bea.sub)).nachrichten.find((x) => x.art === "rueckmeldung" && !x.zurueckgezogen);
    await zuruecknehmen("gf", zweite.id);
    expect((await glocke("bea", q1)).zurueckgezogen_am).not.toBeNull();
    expect(await zuruecknehmen("gf", zweite.id)).toMatchObject({ zurueckgezogen: true });   // rejeu
  });

  it("⑤ Gelesen : la personne ouvre le jour → cloche lue ; un message après lecture sonne de nouveau ; l'Admin n'écrit rien", async () => {
    await schreiben("gf", { profil: K.bea.sub, datum: "2026-11-19", text: "Gut gemacht" });
    const q19 = `tb:rm:${K.bea.sub}:2026-11-19:konto:${K.bea.sub}`;
    expect((await glocke("bea", q19)).push_gesendet_am).toBeNull();
    expect(await gelesen("bea", null, "2026-11-19")).toEqual({ gemerkt: true });
    expect((await glocke("bea", q19)).gelesen_am).not.toBeNull();
    await schreiben("gf", { profil: K.bea.sub, datum: "2026-11-19", text: "Noch etwas" });
    const g = await glocke("bea", q19);
    expect(g.gelesen_am).toBeNull();
    expect(g.push_gesendet_am).toBeNull();   // lue, puis un fait neuf : le push se réarme
    expect(Object.keys((await lesen("gf", K.bea.sub)).gegenseite_gelesen)).toContain("2026-11-19");
    const vor = await stand();
    expect(await gelesen("ada", K.bea.sub, "2026-11-19")).toEqual({ gemerkt: false });
    expect(await stand()).toEqual(vor);
    const la = await lesen("ada", K.bea.sub);
    expect(la).toMatchObject({ rolle: "admin", darf_schreiben: false });
    expect(await code(gelesen("carl", K.bea.sub, "2026-11-19"))).toBe("42501");
    expect(await code(gelesen("bea", null, "2026-12-31"))).toBe("22023");
  });

  let p1, p2, pd;
  it("⑥ Braucht GF : la cloche du jour à chaque GF (push), jamais à l'Admin ni au Teamleiter ; le 2e point se tait", async () => {
    p1 = await punkt("bea", { thema: T.tank, text: GEHEIM.an });
    expect(p1).toMatchObject({ status: "offen", dringend: false, thema_id: T.tank });
    const qgf = `tb:gf:${HEUTE}:konto:${K.gf.sub}`;
    let g = await glocke("gf", qgf);
    expect(g).toMatchObject({ typ: "tagesbericht_braucht_gf", prio: "wichtig", titel: "Tagesbericht: 1 Punkt für die GF", push_gesendet_am: null });
    expect(await glocken("ada")).toEqual([]);
    expect(await glocken("tom")).toEqual([]);
    // la GF lit, puis un 2e point arrive le même jour : mise à jour SANS push (première du jour, puis silence)
    await q("update public.notifications set gelesen_am = now() where quelle_id = $1", [qgf]);
    p2 = await punkt("carl", {});
    g = await glocke("gf", qgf);
    expect(g.titel).toBe("Tagesbericht: 2 Punkte für die GF");
    expect(g.push_gesendet_am).not.toBeNull();
    // l'anliegen devient le premier message du fil de Bea
    const l = await lesen("bea", null);
    expect(l.nachrichten.find((n) => n.art === "anliegen")).toMatchObject({ text: GEHEIM.an, thema_id: T.tank, datum: HEUTE });
    expect(l.punkte.map((x) => x.status)).toEqual(["offen"]);
  });

  it("⑥ Dringend : une cloche kritisch par point et par GF, toujours avec push", async () => {
    pd = await punkt("bea", { dringend: true });
    const g = await glocke("gf", `tb:gfd:${pd.id}:konto:${K.gf.sub}`);
    expect(g).toMatchObject({ prio: "kritisch", push_gesendet_am: null, titel: "Tagesbericht: Bea braucht die GF · dringend · 20.11." });
  });

  it("⑥ GF absente du jour (krank dans SON Tagesbericht) : la cloche s'écrit sans push, rien ne dit pourquoi", async () => {
    await tagSchreiben("gf", HEUTE, { status: "krank" });
    const pdora = await punkt("dora", { dringend: true });
    const g = await glocke("gf", `tb:gfd:${pdora.id}:konto:${K.gf.sub}`);
    expect(g.push_gesendet_am).not.toBeNull();
    expect(JSON.stringify(g)).not.toMatch(/krank/i);
    await punktZurueck("dora", pdora.id);
    await tagSchreiben("gf", HEUTE, { status: "buero" }, 1);
  });

  it("⑥ refus · doublon ouvert, date hors bornes, tâche hors du rapport, texte > 280, kennung → 22023", async () => {
    expect(await code(punkt("bea", { thema: T.tank }))).toBe("22023");
    expect(await code(punkt("bea", { datum: "2026-10-20" }))).toBe("22023");
    expect(await code(punkt("bea", { datum: "2026-12-05" }))).toBe("22023");
    expect(await code(punkt("bea", { thema: T.ln }))).toBe("22023");
    expect(await code(punkt("bea", { datum: "2026-11-19", text: "x".repeat(281) }))).toBe("22023");
    expect(await code(punkt("bea", { kid: "x" }))).toBe("22023");
  });

  it("⑥ refus · au-delà de 10 points ouverts → 22023 « Zu viele offene Punkte »", async () => {
    const ids = [];
    // Bea en a 2 (p1, pd) : 8 de plus = 10
    for (let i = 0; i < 8; i++) ids.push((await punkt("bea", { datum: `2026-11-${String(10 + i).padStart(2, "0")}` })).id);
    let fehler = null;
    try { await punkt("bea", { datum: "2026-11-09" }); } catch (e) { fehler = e; }
    expect(fehler && fehler.code).toBe("22023");
    expect(fehler.message).toMatch(/Zu viele offene Punkte/);
    for (const id of ids) await punktZurueck("bea", id);
  });

  it("⑥ zurückziehen : refus · un autre → 42501 ; la sienne → retirée, la cloche Dringend part", async () => {
    expect(await code(punktZurueck("carl", pd.id))).toBe("42501");
    expect(await code(punktZurueck("gf", pd.id))).toBe("42501");
    expect(await punktZurueck("bea", pd.id)).toMatchObject({ status: "zurueckgezogen" });
    expect((await glocke("gf", `tb:gfd:${pd.id}:konto:${K.gf.sub}`)).zurueckgezogen_am).not.toBeNull();
  });

  it("⑥ la liste offene : leitung (GF et Admin), Dringend d'abord ; refus · bureau, Teamleiter → 42501", async () => {
    const pd2 = await punkt("carl", { datum: "2026-11-19", dringend: true });
    const o = await offen("gf");
    expect(o.darf_schliessen).toBe(true);
    expect(o.punkte.map((x) => x.id)).toEqual([pd2.id, p1.id, p2.id]);
    expect(o.punkte.find((x) => x.id === p1.id)).toMatchObject({ name: "Bea", titel: "Tankbelege prüfen", anliegen: GEHEIM.an });
    const oa = await offen("ada");
    expect(oa.darf_schliessen).toBe(false);
    expect(oa.punkte).toHaveLength(3);
    expect(await code(offen("bea"))).toBe("42501");
    expect(await code(offen("tom"))).toBe("42501");
    await punktErledigen("gf", pd2.id);
  });

  it("⑥ erledigen : refus · Admin, bureau → 42501 ; la GF clôt ; Rückmeldung « erledigt » clôt le point du fil ; plus rien d'ouvert = cloche retirée", async () => {
    expect(await code(punktErledigen("ada", p2.id))).toBe("42501");
    expect(await code(punktErledigen("carl", p2.id))).toBe("42501");
    expect(await punktErledigen("gf", p2.id)).toMatchObject({ status: "erledigt" });
    expect(await code(punktErledigen("gf", pd.id))).toBe("22023");   // zurückgezogen
    const qgf = `tb:gf:${HEUTE}:konto:${K.gf.sub}`;
    expect((await glocke("gf", qgf)).titel).toBe("Tagesbericht: 1 Punkt für die GF");
    await schreiben("gf", { profil: K.bea.sub, thema: T.tank, text: "Erledigt, danke", erledigt: true });
    const k = await eins("select erledigt_am, erledigt_von from public.tagesbericht_gf_punkte where id = $1", [p1.id]);
    expect(k.erledigt_von).toBe(K.gf.sub);
    expect((await offen("gf")).punkte).toEqual([]);
    expect((await glocke("gf", qgf)).zurueckgezogen_am).not.toBeNull();
    expect(await code(punktZurueck("bea", p1.id))).toBe("22023");
  });

  let wg;
  it("⑦ Weitergabe : l'offre sonne chez le collègue ; il ne lit que titre, fonction, date, prénom, note", async () => {
    wg = await anbieten("bea", { notiz: "Bitte heute die Belege" });
    expect(wg.status).toBe("angeboten");
    const g = await glocke("carl", `tb:wg:${wg.id}:konto:${K.carl.sub}`);
    expect(g).toMatchObject({ typ: "tagesbericht_weitergabe", prio: "wichtig", titel: "Bea gibt dir eine Aufgabe ab: Tankbelege prüfen · 20.11.", push_gesendet_am: null });
    const l = await lesen("carl", null);
    expect(l.weitergaben.erhalten).toHaveLength(1);
    expect(Object.keys(l.weitergaben.erhalten[0]).sort()).toEqual(["datum", "funktion_id", "funktion_name", "id", "notiz", "position", "status", "thema_id", "titel", "verfallen", "von_name"]);
    expect(l.weitergaben.erhalten[0]).toMatchObject({ titel: "Tankbelege prüfen", funktion_name: "Tank", von_name: "Bea", notiz: "Bitte heute die Belege", status: "angeboten", verfallen: false });
    // pas encore accepté : la tâche n'est pas la sienne
    expect(await code(tagSchreiben("carl", HEUTE, { status: "buero", eintraege: [{ thema_id: T.tank, erledigt: "Belege geprüft" }] }))).toBe("42501");
  });

  it("⑦ refus · soi, passé, > 14 j, inactif, Mitarbeiter → 22023 ; tâche non tenue → 42501 ; déjà titulaire/remplaçant, doublon, note > 280 → 22023", async () => {
    expect(await code(anbieten("bea", { an: K.bea.sub, thema: T.ablage }))).toBe("22023");
    expect(await code(anbieten("bea", { datum: "2026-11-19", thema: T.ablage }))).toBe("22023");
    expect(await code(anbieten("bea", { datum: "2026-12-05", thema: T.ablage }))).toBe("22023");
    expect(await code(anbieten("bea", { an: K.ina.sub, thema: T.ablage }))).toBe("22023");
    expect(await code(anbieten("bea", { an: K.mia.sub, thema: T.ablage }))).toBe("22023");
    expect(await code(anbieten("bea", { thema: T.ln }))).toBe("42501");
    expect(await code(anbieten("bea", { thema: T.ablage, an: K.dora.sub }))).toBe("22023");   // Dora remplace la fonction
    expect(await code(anbieten("bea", {}))).toBe("22023");                                      // doublon actif
    expect(await code(anbieten("bea", { thema: T.ablage, notiz: "x".repeat(281) }))).toBe("22023");
  });

  it("⑦ refus · décision d'un autre → 42501 ; le collègue accepte : la tâche entre dans SES tâches du jour, il l'écrit", async () => {
    expect(await code(entscheiden("bea", wg.id, true))).toBe("42501");
    expect(await code(entscheiden("dora", wg.id, true))).toBe("42501");
    expect(await code(entscheiden("carl", wg.id, null))).toBe("22023");
    expect(await entscheiden("carl", wg.id, true)).toMatchObject({ status: "angenommen" });
    expect(await entscheiden("carl", wg.id, true)).toMatchObject({ status: "angenommen" });   // rejeu
    expect(await code(entscheiden("carl", wg.id, false))).toBe("22023");
    expect((await glocke("carl", `tb:wg:${wg.id}:konto:${K.carl.sub}`)).zurueckgezogen_am).not.toBeNull();
    const gb = await glocke("bea", `tb:wgd:${wg.id}:konto:${K.bea.sub}`);
    expect(gb).toMatchObject({ prio: "info", titel: "Aufgabe angenommen: Tankbelege prüfen · 20.11." });
    expect(gb.push_gesendet_am).not.toBeNull();   // silencieuse
    expect(await themenAm("carl", HEUTE)).toContainEqual({ thema_id: T.tank, funktion_id: "tank", art: "weitergabe" });
    expect(await themenAm("carl", "2026-11-21")).not.toContainEqual(expect.objectContaining({ thema_id: T.tank }));
    const t = await tagSchreiben("carl", HEUTE, { status: "buero", eintraege: [{ thema_id: T.tank, erledigt: "Belege geprüft" }] });
    expect(t.eintraege.map((e) => e.thema_id)).toContain(T.tank);
    const lb = await lesen("bea", null);
    expect(lb.weitergaben.gegeben[0]).toMatchObject({ status: "angenommen", an_name: "Carl" });
  });

  it("⑦ refus · chaîne : le collègue ne repasse pas une tâche reçue → 22023", async () => {
    expect(await code(anbieten("carl", { thema: T.tank, an: K.dora.sub }))).toBe("22023");
    expect(await code(anbieten("carl", { thema: T.tank, an: K.gf.sub }))).toBe("22023");
  });

  it("⑦ zurückziehen : refus · un autre → 42501, une offre décidée → 22023 ; une offre ouverte part, sa cloche aussi", async () => {
    expect(await code(wgZurueck("carl", wg.id))).toBe("42501");
    expect(await code(wgZurueck("bea", wg.id))).toBe("22023");
    const w2 = await anbieten("bea", { thema: T.ablage, datum: "2026-11-23" });
    expect(await wgZurueck("bea", w2.id)).toMatchObject({ status: "zurueckgezogen" });
    expect((await glocke("carl", `tb:wg:${w2.id}:konto:${K.carl.sub}`)).zurueckgezogen_am).not.toBeNull();
    expect((await lesen("carl", null)).weitergaben.erhalten.map((x) => x.id)).not.toContain(w2.id);
  });

  it("⑦ refus · verfallen : une offre non décidée le jour passé ne s'accepte plus → 22023 (rien n'est écrit pour « verfallen »)", async () => {
    const w3 = await anbieten("bea", { thema: T.ablage, datum: HEUTE, an: K.carl.sub });
    await heuteSetzen("2026-11-21");
    const vor = await stand();
    expect((await lesen("carl", null)).weitergaben.erhalten.find((x) => x.id === w3.id)).toMatchObject({ status: "angeboten", verfallen: true });
    expect(await stand()).toEqual(vor);
    expect(await code(entscheiden("carl", w3.id, true))).toBe("22023");
    await heuteSetzen(HEUTE);
    await entscheiden("carl", w3.id, false);
  });

  it("⑦ clé AUS : la branche Weitergabe se tait (themen_am = Stufe A), la tâche reçue n'est plus écrivable", async () => {
    await schalter({ "tagesbericht:modul": "an" });
    expect(await themenAm("carl", HEUTE)).not.toContainEqual(expect.objectContaining({ art: "weitergabe" }));
    expect(await code(tagSchreiben("carl", "2026-11-19", { status: "buero", eintraege: [{ thema_id: T.tank, erledigt: "x" }] }))).toBe("42501");
    await schalter(AN);
  });

  it("⑧ non-fuite : le remplaçant (Dora) et le collègue (Carl) ne lisent jamais « krank » ni un texte d'autrui", async () => {
    for (const wer of ["dora", "carl"]) {
      const s = JSON.stringify(await lesen(wer, null));
      expect(s, wer).not.toMatch(/krank/i);
      for (const g of Object.values(GEHEIM)) expect(s, wer).not.toContain(g);
      expect(await code(lesen(wer, K.bea.sub)), wer).toBe("42501");
    }
  });

  it("⑧ aucune cloche ne porte un texte du rapport ou du fil, un statut, ni l'Admin pour destinataire", async () => {
    const alle = await q("select empfaenger_id, titel, text, ziel::text z from public.notifications where quelle_id like 'tb:%'");
    expect(alle.length).toBeGreaterThan(5);
    const s = JSON.stringify(alle);
    for (const g of [...Object.values(GEHEIM), "Gut gemacht", "Noch etwas", "Belege geprüft", "Bitte heute die Belege"]) expect(s).not.toContain(g);
    expect(s).not.toMatch(/krank|urlaub|frei\b/i);
    expect(alle.filter((x) => x.empfaenger_id === K.ada.sub || x.empfaenger_id === K.tom.sub)).toEqual([]);
    for (const x of alle) expect(x.text, x.titel).toMatch(/^(\d+ (Nachricht|Nachrichten|Antwort|Antworten)( der Gesch.ftsf.hrung)? \u2014 im|Im) Tagesbericht .ffnen\.$/u);
  });

  it("⑨ aucune ligne neuve dans app_state (state:dispomsgs compris) ni dans event_log du module", async () => {
    const z = await zaehler();
    expect(z.app_state).toBe(zaehlerVorher.app_state);
    expect(z.app_state_text).toBe(zaehlerVorher.app_state_text);
    expect(z.event_log_tb).toBe(zaehlerVorher.event_log_tb);
    expect((await eins("select count(*)::int n from public.app_state where key = 'state:dispomsgs'")).n).toBe(0);
  });

  it("⑩ refus · tables et fonctions internes en direct → 42501 ; droits ; RLS sans policy ; role_permissions intact", async () => {
    for (const t of TABELLEN) {
      expect(await code(als("gf", () => q(`select * from public.${t}`))), t).toBe("42501");
      expect(await code(als("bea", () => q(`select * from public.${t}`))), t).toBe("42501");
    }
    expect(await code(als("bea", () => q("select public.tagesbericht_dialog_glocke($1, 'x', 'info', 'x', 'x', null, 'tb:x', false)", [K.gf.sub])))).toBe("42501");
    expect(await code(als("bea", () => q("select public.tagesbericht_dialog_gf_nachfuehren(true)")))).toBe("42501");
    for (const f of RPC) {
      expect(await eins(`select has_function_privilege('anon', 'public.${f}', 'execute') anon,
        has_function_privilege('authenticated', 'public.${f}', 'execute') auth,
        has_function_privilege('service_role', 'public.${f}', 'execute') srv`), f).toEqual({ anon: false, auth: true, srv: true });
    }
    for (const f of [...HELFER, "tagesbericht_themen_am(uuid,date)"]) {
      expect(await eins(`select has_function_privilege('anon', 'public.${f}', 'execute') anon,
        has_function_privilege('authenticated', 'public.${f}', 'execute') auth,
        has_function_privilege('service_role', 'public.${f}', 'execute') srv`), f).toEqual({ anon: false, auth: false, srv: true });
    }
    for (const f of [...RPC, ...HELFER]) {
      const p = await eins(`select prosecdef, proconfig from pg_proc where oid = to_regprocedure('public.${f}')`);
      expect(p.prosecdef, f).toBe(true);
      expect(p.proconfig, f).toEqual(['search_path=""']);
    }
    for (const t of TABELLEN) {
      const r = await eins(`select c.relrowsecurity rls, (select count(*)::int from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname) pol,
        has_table_privilege('anon', c.oid, 'select,insert,update,delete') anon, has_table_privilege('authenticated', c.oid, 'select,insert,update,delete') auth
        from pg_class c where c.oid = ('public.' || $1)::regclass`, [t]);
      expect(r, t).toEqual({ rls: true, pol: 0, anon: false, auth: false });
      expect((await eins("select klasse from public.tabellen_klassen where tabelle = $1", [t])).klasse, t).toBe("betrieb");
    }
    expect(await q(RECHTE)).toEqual(rechteVorher);
  });

  it("⑩ le texte de la migration : aucun DELETE, aucun droit, aucune écriture app_state, aucune table de paie", () => {
    const sql = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8");
    const code = sql.split("\n").filter((l) => !l.trim().startsWith("--")).join("\n");
    expect(code).not.toMatch(/\bdelete\s+from\b/i);
    expect(code).not.toMatch(/\btruncate\b/i);
    expect(code).not.toMatch(/role_permissions|rechte_katalog/i);
    expect(code).not.toMatch(/\bapp_state\b|dispomsgs|dispo_nachricht_senden/i);
    expect(code).not.toMatch(/event_log/i);
    expect(code).not.toMatch(/lohn|urlaub_antr|abwesenheit|zeitbefund|stundenzettel/i);
    expect(code).not.toMatch(/to\s+anon\b/i);
    expect(code).not.toMatch(/tagesbericht_traeger_am/);
  });

  it("k97p n° 5 / 6 · refus · Rückmeldung dans le rapport d'un Mitarbeiter ou d'un inactif → 22023 ; kennung « punkt: » réservée → 22023 ; message de la borne +14 de la personne", async () => {
    await schalter(AN);
    const n = (await eins("select count(*)::int n from public.tagesbericht_rueckmeldungen")).n;
    expect(await code(schreiben("gf", { profil: K.mia.sub, datum: "2026-11-17" })), "Mitarbeiter").toBe("22023");
    expect(await code(schreiben("gf", { profil: K.ina.sub, datum: "2026-11-17" })), "inactif").toBe("22023");
    expect(await code(schreiben("bea", { datum: "2026-11-17", kid: "punkt:00000000-0000" })), "punkt: réservé").toBe("22023");
    const zukunft = await als("bea", () => q("select public.tagesbericht_rueckmeldung_schreiben(null, '2026-12-05', null, 'x', null, null, $1, false) r", [kennung()])).catch((e) => e);
    expect(String(zukunft.message || zukunft)).toContain("14 Tage im Voraus");
    expect((await eins("select count(*)::int n from public.tagesbericht_rueckmeldungen")).n, "rien écrit").toBe(n);
  });

  it("k97p n° 3 · cloches réglées par le temps : l'offre « verfallen » et la cloche « Braucht GF » d'hier sont retirées à la lecture", async () => {
    await schalter(AN);
    const wg = await anbieten("bea", { thema: T.ablage, datum: HEUTE, an: K.carl.sub });
    const qWg = `tb:wg:${wg.id}:konto:${K.carl.sub}`;
    expect((await glocke("carl", qWg)).zurueckgezogen_am).toBeNull();
    const p = await punkt("dora", { datum: HEUTE });
    const qGf = `tb:gf:${HEUTE}:konto:${K.gf.sub}`;
    expect((await glocke("gf", qGf)).zurueckgezogen_am).toBeNull();
    await heuteSetzen("2026-11-21");
    try {
      await gelesen("carl", K.carl.sub, "2026-11-21");
      expect((await glocke("carl", qWg)).zurueckgezogen_am, "offre verfallen : cloche retirée").not.toBeNull();
      await offen("gf");
      expect((await glocke("gf", qGf)).zurueckgezogen_am, "« Braucht GF » d'hier : retirée").not.toBeNull();
    } finally {
      await heuteSetzen(HEUTE);
      await punktZurueck("dora", p.id);
      await wgZurueck("bea", wg.id).catch(() => null);
    }
  });

  it("⑪ aller → retour (fonctions parties, themen_am = Stufe A, tables et lignes gardées, la base marche) → re-aller", async () => {
    const basis = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", DAVOR[0]), "utf8");
    const corps = /create or replace function public\.tagesbericht_themen_am\([\s\S]*?as \$\$([\s\S]*?)\$\$;/.exec(basis)[1];
    const vor = await stand();
    await db.exec(ohneSupabaseExtension(fs.readFileSync(INVERSE, "utf8")));
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).toBeNull();
    expect((await eins("select prosrc from pg_proc where oid = to_regprocedure('public.tagesbericht_themen_am(uuid,date)')")).prosrc).toBe(corps);
    expect(await stand()).toEqual(vor);
    expect(await themenAm("carl", HEUTE)).not.toContainEqual(expect.objectContaining({ art: "weitergabe" }));
    expect((await rpc("bea", "select public.tagesbericht_lesen(null, $1, $2) r", ["2026-11-17", "2026-11-17"])).tage).toHaveLength(1);
    await db.exec(ohneSupabaseExtension(fs.readFileSync(INVERSE, "utf8")));   // l'inverse se rejoue
    await spielen(db, MIG);
    await spielen(db, MIG);   // et la migration aussi
    expect(await stand()).toEqual(vor);
    expect(await themenAm("carl", HEUTE)).toContainEqual({ thema_id: T.tank, funktion_id: "tank", art: "weitergabe" });
    expect((await lesen("carl", null)).weitergaben.erhalten.length).toBeGreaterThan(0);
  });
});
