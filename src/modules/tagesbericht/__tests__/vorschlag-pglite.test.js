// ============================================================
//  TAGESBERICHT · F2 — VORSCHLAG (20261125280000) sous un vrai Postgres (PGlite, toutes les migrations ; celles du
//  module jouées APRÈS les droits de table de Supabase, comme en prod ; la nôtre jouée à part pour mesurer avant /
//  après). Concept v7 §4 F2+, T5 §4.1/§4.3, T8 §2.4 (Art. 21) ; décision du propriétaire P2 NON (F2b supprimé).
//  Données INVENTÉES, noms de démo. Le jour de Berlin est FIXÉ par le banc (tb.heute) : vendredi 20.11.2026.
//   ⓪ sans la migration : aucune RPC (42883), la lecture du rapport d'hier mesurée ; puis la migration ;
//     refus · clé tagesbericht:vorschlag absente / « aus » / autre valeur, module absent / « aus » → 42501, rien écrit
//   ① refus · anon, Mitarbeiter, bureau inactif → 42501 ; refus · la GF (leitung) → 42501 sur les 4 RPC
//   ② refus · autre profil impossible (aucun paramètre de profil) ; refus · J−8, futur, null → 22023
//   ③ comptes seulement : ses actes du jour (Berlin) par (rolle, domaene), ≤ 3 aktionen ; jamais ceux d'un autre,
//     jamais demo ; r1 : SEULS les codes de la liste d'ADMISSION (v_aktionen) comptent — un cas nommé par fragment
//     exclu (lohn, urlaub, abwesenheit, krank, zeit, zeiterfassung, stundenzettel, zeitbefund, vorschuss, abzug),
//     un cas « code inconnu NON compté » ; « schicht sans heures » (un nombre, jamais une durée ni une heure) ; un cas « ln_eingereicht n'est pas compté » (LN hors liste, propriétaire) ; domaines hors liste (paie, absences, chat…) et profil de la paie
//     jamais comptés ; aucun ref / details / vorher / nachher / grund / nom / heure rendu ; bornes du jour de
//     Berlin ; thema_id par la correspondance de la GF, seulement pour une tâche tenue ce jour ; letzter_tag
//   ④ jour Krank / Urlaub / Frei → gesperrt, event_log NON lu (table renommée : la lecture tomberait) ;
//     journal éteint (verlauf:ganz aus, verlauf kv) → verlauf null (« nicht gelesen ») ; lu et vide → 0
//   ⑤ livre des ordres : clé smart AUS → null ; EIN → nombre d'ordres « erledigt » du jour, hors « zeigen »,
//     horodatage illisible ignoré, jamais la liste d'un autre, jamais un titre
//   ⑥ opposition Art. 21 : abgewaehlt, rien lu ; seule vorschlag_aus change ; ligne créée ; refus · null → 22023
//   ⑦ provenance : refus · avant enregistrement / champ vide → 22023 ; poser, relire ; ni version ni korrektur ;
//     un champ vidé ne rend plus sa marque ; retirer ; refus · feld / wert inconnus, jour hors fenêtre, jour
//     Krank → 22023 ; la check de table refuse une valeur inconnue ; la GF ne voit jamais la marque
//   ⑧ aucune ligne neuve dans event_log ni app_state
//   ⑨ refus · tables (colonnes neuves comprises) et fonctions internes en direct → 42501 ; droits EXECUTE ; RLS ;
//     role_permissions intact ; texte de la migration : aucun DELETE, aucun droit, aucune écriture event_log /
//     app_state, aucun nom de table ou fonction de la paie, des congés, des absences, des constats ou feuilles
//     d'heures (commentaires compris), aucun appel de modèle de langue
//   ⑩ aller → retour (fonctions parties, colonnes et valeurs gardées, la base marche) → re-aller ;   ⑪ (M9) un compte à plusieurs profils : l'UNION de rollen_von → 42501 (constat serveur figé)
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, code } from "../../../__tests__/team-t2k/_welt.js";
import { migrationsListe, spielen, ohneSupabaseExtension } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";

const MIG = "20261125280000_tagesbericht_vorschlag.sql";
const INVERSE = path.join(process.cwd(), "supabase", "rollback", "20261125280000_tagesbericht_vorschlag_inverse.sql");
const DAVOR = ["20261124210000_tagesbericht_basis.sql", "20261124220000_tagesbericht_import.sql",
  "20261124230000_tagesbericht_erinnerung.sql", "20261125000000_tagesbericht_thema_garde.sql",
  "20261125100000_tagesbericht_datenschutz.sql", "20261125110000_tagesbericht_aufbewahrung.sql",
  "20261125120000_tagesbericht_kein_40001.sql", "20261125230000_tagesbericht_lernen.sql"];
// r1 · les fragments de la paie et des absences : un code d'acte qui en porte un n'est JAMAIS compté (admission)
const FRAGMENTE = Object.freeze({
  lohn: ["lohnabzug", "lohn_export", "lohnkosten_geaendert"],
  urlaub: ["urlaub_genehmigt", "urlaubsantrag_gestellt"],
  abwesenheit: ["abwesenheit_erfasst"],
  krank: ["krankmeldung_erfasst"],
  zeit: ["zeit_erfasst", "arbeitszeit_geaendert"],
  zeiterfassung: ["zeiterfassung_geaendert"],
  stundenzettel: ["stundenzettel_freigegeben"],
  zeitbefund: ["zeitbefund_geprueft"],
  vorschuss: ["vorschuss_gebucht"],
  abzug: ["abzug_gebucht"],
});
const UNBEKANNT = ["schicht_neu", "kommentar", "Schicht Neu mit Name", "neuer_code_2027"];
const TAG_R1 = "2026-11-15";
const TAG_H = "2026-11-13";   // « schicht sans heures » : des actes schicht_* dont le journal porte des heures
const RPC = ["tagesbericht_vorschlag_lesen(date)", "tagesbericht_herkunft_lesen(date)",
  "tagesbericht_herkunft_setzen(date,uuid,text,text)", "tagesbericht_vorschlag_abwahl(boolean)"];
const HELFER = ["tagesbericht_vorschlag_an()", "tagesbericht_vorschlag_konto()", "tagesbericht_vorschlag_iso_tag(text)"];

const uid = (i) => `00000000-0000-4000-8000-0000112528${String(i).padStart(2, "0")}`;
const K = Object.freeze({
  gf:   { sub: uid(1), email: "gabi.gerlach@tbvs.test", role: "disposition", drole: "chefin",     name: "Gabi Gerlach", aktiv: true },
  bea:  { sub: uid(2), email: "bea.berg@tbvs.test",     role: "disposition", drole: "verwaltung", name: "Bea Berg",     aktiv: true },
  carl: { sub: uid(3), email: "carl.conrad@tbvs.test",  role: "disposition", drole: "verwaltung", name: "Carl Conrad",  aktiv: true },
  mia:  { sub: uid(4), email: "mia.moser@tbvs.test",    role: "mitarbeiter", maId: "mia-m-tbvs",  name: "Mia Moser",    aktiv: true },
  ina:  { sub: uid(5), email: "ina.inaktiv@tbvs.test",  role: "disposition", drole: "verwaltung", name: "Ina Inaktiv",  aktiv: false },
});
const T = { tank: uid(11), ln: uid(12), fremd: uid(13) };
const HEUTE = "2026-11-20";
// les textes qui ne doivent JAMAIS sortir de la lecture (ref, details, vorher, nachher, grund, nom)
const GEHEIM = ["REF-GEHEIM-7", "DETAIL-GEHEIM-8", "VORHER-GEHEIM", "NACHHER-GEHEIM", "GRUND-GEHEIM", "NAME-GEHEIM"];

let db, rechteVorher, zaehlerVorher, lesenVorMig;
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
const lesen = (wer, datum) => rpc(wer, "select public.tagesbericht_vorschlag_lesen($1) r", [datum]);
const herkunftLesen = (wer, datum) => rpc(wer, "select public.tagesbericht_herkunft_lesen($1) r", [datum]);
const herkunftSetzen = (wer, datum, thema, feld, wert) =>
  rpc(wer, "select public.tagesbericht_herkunft_setzen($1, $2, $3, $4) r", [datum, thema, feld, wert]);
const abwahl = (wer, aus) => rpc(wer, "select public.tagesbericht_vorschlag_abwahl($1) r", [aus]);
const schreiben = (wer, datum, t, version = null) =>
  rpc(wer, "select public.tagesbericht_tag_schreiben($1, $2::jsonb, $3) r", [datum, JSON.stringify(t), version]);
const berichtLesen = (wer, profil, von, bis) =>
  rpc(wer, "select public.tagesbericht_lesen($1, $2, $3) r", [profil, von, bis]);
const stammSchreiben = (ops) => rpc("gf", "select public.tagesbericht_stamm_schreiben($1::jsonb) r", [JSON.stringify(ops)]);
const SCHALTER = ["tagesbericht:modul", "tagesbericht:vorschlag", "verlauf", "verlauf:ganz", "smart.auftragsbuch_server"];
const schalter = (werte) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - $2::text[]) || excluded.value`,
  [JSON.stringify(werte), SCHALTER]);
const AN = { "tagesbericht:modul": "an", "tagesbericht:vorschlag": "an", verlauf: "tables" };
const RECHTE = "select permission, rolle::text r from public.role_permissions order by 1, 2";
const schl = (x) => x.permission + "|" + x.r;
/** Tout ce que le module garde d'une personne, en clair (pour « rien écrit »). */
const stand = () => q(`select 'p' t, to_jsonb(x)::text v from public.tagesbericht_personen x
  union all select 'g', to_jsonb(g)::text from public.tagesbericht_tage g
  union all select 'e', to_jsonb(e)::text from public.tagesbericht_eintraege e order by 1, 2`);
const tagRoh = (wer, datum) => eins("select * from public.tagesbericht_tage where profil_id = $1 and datum = $2 and archiviert_am is null", [K[wer].sub, datum]);
const zaehler = async () => ({
  event_log: (await eins("select count(*)::int n from public.event_log where tabelle is distinct from 'app_config'")).n,
  app_state: (await eins("select count(*)::int n from public.app_state")).n,
});
/** Un acte du Verlauf, posé en base comme verlauf_anhaengen le pose (auteur, profil, jour). */
let aktNr = 0;
async function akt({ wer, am, domaene, aktion, rolle = "verwaltung", demo = false, quelle = "verlauf" }) {
  aktNr += 1;
  await q(`insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, rolle, ref_text, vorher, nachher, grund,
      payload, demo, idempotenz_key, quelle_key)
    values ($1, $2, $3, $4, $5, 'NAME-GEHEIM', $6, 'REF-GEHEIM-7', 'VORHER-GEHEIM', 'NACHHER-GEHEIM', 'GRUND-GEHEIM',
      '{"details":"DETAIL-GEHEIM-8"}'::jsonb, $7, $8, $9)`,
  [am, domaene + "." + aktion, domaene, aktion, K[wer].sub, rolle, demo, "tbvs:" + aktNr, quelle]);
}
const buch = (wer, liste) => q(`insert into public.smart_konto_ablage (profil, art, wert, stand) values ($1, 'auftraege', $2::jsonb, 1)
  on conflict (profil, art) do update set wert = excluded.wert`, [K[wer].sub, JSON.stringify(liste)]);

beforeAll(async () => {
  expect(migrationsListe()).toContain(MIG);
  db = await weltAufbauen({ ohne: ["20261223638000_dossier_lohn_einmal_1223.sql", "20261223668000_vertretungsplan_ein_gang_1224.sql", ...DAVOR, MIG, "20261125200000_tagesbericht_vertretung.sql", "20261125210000_tagesbericht_vorrat.sql", "20261125220000_tagesbericht_dialog.sql", "20261125240000_tagesbericht_ziele.sql", "20261125260000_tagesbericht_auftrag.sql", "20261125310000_tagesbericht_dsgvo_etapes.sql", "20261125340000_tagesbericht_auftrag_auskunft.sql", "20261125300000_tagesbericht_zielgespraech.sql", "20261125320000_tagesbericht_uebergabe.sql", "20261125330000_tagesbericht_hinweis_angaben.sql", "20261125400000_tagesbericht_hinweis_textfassung_2.sql", "20261125350000_tagesbericht_auskunft_vorschlag.sql", "20261125360000_tagesbericht_purge_zielgespraech.sql", "20261125370000_tagesbericht_purge_auftrag_empfang.sql", "20261125380000_tagesbericht_auskunft_zielgespraech.sql", "20261125390000_tagesbericht_purge_fenster_offen.sql", "20261125410000_tagesbericht_purge_ablauf.sql", "20261125420000_tagesbericht_purge_ablauf_aufgaben.sql", "20261125430000_tagesbericht_purge_ablauf_verlauf.sql", "20261126100000_tagesbericht_kompakt.sql", "20261126110000_tagesbericht_vorrat_ruhe.sql", "20261126120000_tagesbericht_fristen.sql", "20261126200000_tagesbericht_konten_namen.sql", "20261126210000_tagesbericht_hinweis_textfassung3.sql", "20261126230000_tagesbericht_uebergabe_quittung.sql", "20261126240000_tagesbericht_hinweis_textfassung4.sql", "20261126250000_tagesbericht_vorrat_standard_reell.sql", "20261127100000_tagesbericht_schulung_erfasst.sql", "20261127110000_tagesbericht_ohne_gf.sql", "20261127120000_tagesbericht_anhang.sql", "20261128150000_tagesbericht_anhang_dsgvo.sql", "20261128300000_tagesbericht_anhang_loeschen.sql", "20261128301000_tagesbericht_hinweis_textfassung5.sql", "20261128410000_tagesbericht_loeschauftraege_versuche.sql", "20261128411000_tagesbericht_loeschprotokoll_ohne_person.sql", "20261128413000_tagesbericht_hinweis_textfassung5_korrektur.sql", "20261125270000_tagesbericht_ablauf.sql"] });   // D1, C, B, E, G1, A+3 (tb2/int2) : hors du monde de F2 (intégration TB.2)   // E4 (300000) : hors du monde (intégration TB.2)   // D4 (320000) : hors du monde (intégration TB.2)   // A+2b (330000) : hors du monde (intégration TB.2)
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
    { art: "funktion", id: "fremd", name: "Fremde Funktion", position: 3 },
    { art: "thema", id: T.tank, funktion_id: "tank", titel: "Tankbelege prüfen", position: 1, gueltig_ab: "2026-01-01" },
    { art: "thema", id: T.ln, funktion_id: "ln", titel: "LN schreiben", position: 1, gueltig_ab: "2026-01-01" },
    { art: "thema", id: T.fremd, funktion_id: "fremd", titel: "Fremde Aufgabe", position: 1, gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(21), profil_id: K.bea.sub, funktion_id: "tank", rolle: "haupt", gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(22), profil_id: K.bea.sub, funktion_id: "ln", rolle: "haupt", gueltig_ab: "2026-01-01" },
    { art: "zuordnung", id: uid(23), profil_id: K.carl.sub, funktion_id: "fremd", rolle: "haupt", gueltig_ab: "2026-01-01" },
    { art: "person", profil_id: K.bea.sub, std_von: "08:00", std_bis: "14:00", farbe: "saphir" },
  ]);
  // Bea : le 17 avec deux « Geplant », le 18 avec un « Geplant », le 19 sans « Geplant » ; Krank le 16 ; Carl le 18
  await schreiben("bea", "2026-11-17", { status: "buero", eintraege: [{ thema_id: T.tank, geplant: "Plan A" }, { thema_id: T.ln, geplant: "Plan B" }] });
  await schreiben("bea", "2026-11-18", { status: "buero", eintraege: [{ thema_id: T.tank, erledigt: "fertig", geplant: "Plan C" }] });
  await schreiben("bea", "2026-11-19", { status: "buero", eintraege: [{ thema_id: T.tank, erledigt: "nur erledigt" }] });
  await schreiben("bea", "2026-11-16", { status: "krank" });
  await schreiben("carl", "2026-11-18", { status: "buero", eintraege: [{ thema_id: T.fremd, geplant: "Carl plant" }] });
  // la correspondance de la GF « Verlauf-Bereich → Aufgabe » (l'op signal arrive avec l'étape C : posée en base)
  await q(`insert into public.tagesbericht_signale (typ, funktion_id, thema_id, aktiv) values
    ('verlauf_planung', 'tank', $1, true), ('verlauf_material', 'fremd', $2, true), ('verlauf_kette', 'tank', $1, false)`, [T.tank, T.fremd]);
  // les actes du Verlauf (heures UTC ; Berlin = UTC+1 en novembre)
  const A = (am, domaene, aktion, extra = {}) => akt({ wer: "bea", am, domaene, aktion, ...extra });
  await A("2026-11-19T23:30:00Z", "planung", "schicht_zugewiesen");   // 20.11 00:30 Berlin : compté le 20
  await A("2026-11-20T08:00:00Z", "planung", "schicht_zugewiesen");
  await A("2026-11-20T09:00:00Z", "planung", "schicht_zugewiesen");
  await A("2026-11-20T09:10:00Z", "planung", "schicht_geaendert");
  await A("2026-11-20T09:20:00Z", "planung", "woche_angelegt");
  await A("2026-11-20T09:30:00Z", "planung", "woche_kopiert");         // 4e action : hors des 3 nommées, comptée
  await A("2026-11-20T10:00:00Z", "material", "ausgabe_gebucht");       // tâche d'une fonction qu'elle ne tient pas
  await A("2026-11-20T10:05:00Z", "kette", "kette_schritt_erledigt");   // correspondance inactive
  await A("2026-11-20T22:59:00Z", "projekte", "projekt_geaendert");     // 20.11 23:59 Berlin : compté le 20
  await A("2026-11-20T23:00:00Z", "projekte", "projekt_geaendert");     // 21.11 00:00 Berlin : PAS le 20
  await A("2026-11-19T22:59:00Z", "projekte", "projekt_geaendert");     // 19.11 23:59 Berlin : PAS le 20
  await A("2026-11-20T11:00:00Z", "planung", "zugriff_verweigert");     // un refus : jamais compté
  await A("2026-11-20T11:01:00Z", "planung", "schicht_zugewiesen", { demo: true });
  await A("2026-11-20T11:02:00Z", "planung", "schicht_zugewiesen", { quelle: "andere" });
  await A("2026-11-20T11:03:00Z", "lohn", "abrechnung", { rolle: "verwaltung" });       // domaine de la paie
  await A("2026-11-20T11:04:00Z", "abwesenheit", "genehmigt");                          // absences
  await A("2026-11-20T11:05:00Z", "zeitbefund", "geprueft");
  await A("2026-11-20T11:06:00Z", "chat", "gesendet");                                  // contenu de tiers
  await A("2026-11-20T11:07:00Z", "system", "start");
  await A("2026-11-20T11:08:00Z", "planung", "schicht_zugewiesen", { rolle: "lohn" }); // le profil de la paie
  await A("2026-11-20T11:09:00Z", "planung", "Schicht Neu mit Name");                   // code hors admission : jamais compté
  await A("2026-11-20T11:10:00Z", "planung", "lohnabzug");                              // code de la paie : jamais compté
  await akt({ wer: "carl", am: "2026-11-20T08:00:00Z", domaene: "planung", aktion: "schicht_zugewiesen" });
  await akt({ wer: "carl", am: "2026-11-20T08:01:00Z", domaene: "material", aktion: "ausgabe_gebucht" });
  // r1 · le 15.11 : un témoin ADMIS (schicht_geaendert) ; puis, dans un domaine et un profil admis, des codes qui
  // portent un fragment de la paie / des absences, et des codes inconnus — aucun ne doit être compté
  await A("2026-11-15T08:00:00Z", "planung", "schicht_geaendert");
  let minute = 1;
  for (const codes of Object.values(FRAGMENTE)) {
    for (const c of codes) {
      for (const domaene of ["planung", "verwaltung"]) {
        await A(`2026-11-15T09:${String(minute++).padStart(2, "0")}:00Z`, domaene, c);
      }
    }
  }
  for (const c of UNBEKANNT) await A(`2026-11-15T10:${String(minute++).padStart(2, "0")}:00Z`, "planung", c);
  // décision du propriétaire (prudence P2) : les Leistungsnachweise HORS liste — code ln_*, domaine ln, profil lnb
  for (const domaene of ["planung", "verwaltung", "ln"]) await A(`2026-11-15T11:${String(minute++).padStart(2, "0")}:00Z`, domaene, "ln_eingereicht");
  await A(`2026-11-15T11:${String(minute++).padStart(2, "0")}:00Z`, "ln", "schicht_geaendert");
  await A(`2026-11-15T11:${String(minute++).padStart(2, "0")}:00Z`, "planung", "schicht_geaendert", { rolle: "lnb" });
  // « schicht sans heures » (réserve paie de M3) : le 13.11, des actes schicht_* dont le journal porte des heures
  // (ref, vorher, nachher, grund, payload : beginn, ende, von, bis, stunden, minuten, dauer) — seul un NOMBRE sort
  let n13 = 0;
  for (const aktion of ["schicht_zugewiesen", "schicht_zugewiesen", "schicht_geaendert", "schicht_entfernt", "schicht_status_geaendert"]) {
    n13 += 1;
    await q(`insert into public.event_log (am, typ, domaene, aktion, akteur, akteur_name, rolle, ref_text, vorher, nachher, grund,
        payload, demo, idempotenz_key, quelle_key)
      values ($1, $2, 'planung', $3, $4, 'Bea 07:15', 'verwaltung', 'Schicht 06:45–15:15', 'Beginn 07:00 Ende 15:30', 'Beginn 08:00 Ende 16:30',
        '7,5 Std. / 450 Min.', $5::jsonb, false, $6, 'verlauf')`,
    [`2026-11-13T0${n13}:00:00Z`, "planung." + aktion, aktion, K.bea.sub,
      JSON.stringify({ beginn: "08:00", ende: "16:30", von: "2026-11-13T07:00:00Z", bis: "2026-11-13T15:30:00Z", stunden: 7.5, minuten: 450,
        dauer: "PT7H30M", pause: 30, schicht: { start: "06:45", stop: "15:15", stunden: 8.5 } }), "tbvs:h" + n13]);
  }
  await schalter({});
  lesenVorMig = await (async () => { await schalter({ "tagesbericht:modul": "an" }); const r = await berichtLesen("bea", null, "2026-11-01", HEUTE); await schalter({}); return r; })();
  rechteVorher = await q(RECHTE);
  zaehlerVorher = await zaehler();
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("Tagesbericht · F2 · Vorschlag", () => {
  it("⓪ sans la migration : aucune RPC (42883) ; puis la migration se joue ; la lecture du rapport reste au bit près", async () => {
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).toBeNull();
    await schalter(AN);
    expect(await code(lesen("bea", HEUTE))).toBe("42883");
    await schalter({});
    await spielen(db, MIG);
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).not.toBeNull();
    await schalter({ "tagesbericht:modul": "an" });
    expect(await berichtLesen("bea", null, "2026-11-01", HEUTE), "Stufe A au bit près").toEqual(lesenVorMig);
    expect(JSON.stringify(lesenVorMig)).not.toContain("herkunft");
  });

  it("⓪ refus · clé tagesbericht:vorschlag absente / « aus » / autre, module absent / « aus » : les 4 RPC → 42501, rien écrit", async () => {
    const vorher = await stand();
    for (const werte of [{ "tagesbericht:modul": "an", verlauf: "tables" },
      { "tagesbericht:modul": "an", "tagesbericht:vorschlag": "aus", verlauf: "tables" },
      { "tagesbericht:modul": "an", "tagesbericht:vorschlag": "ja", verlauf: "tables" },
      { "tagesbericht:vorschlag": "an", verlauf: "tables" },
      { "tagesbericht:modul": "aus", "tagesbericht:vorschlag": "an" }, {}]) {
      await schalter(werte);
      const w = JSON.stringify(werte);
      expect(await code(lesen("bea", HEUTE)), w).toBe("42501");
      expect(await code(herkunftLesen("bea", "2026-11-18")), w).toBe("42501");
      expect(await code(herkunftSetzen("bea", "2026-11-18", T.tank, "erledigt", "vorschlag")), w).toBe("42501");
      expect(await code(abwahl("bea", true)), w).toBe("42501");
    }
    expect(await stand(), "rien écrit").toEqual(vorher);
  });

  it("① refus · anon, Mitarbeiter, bureau inactif → 42501 ; refus · la GF (leitung) ne lit aucun brouillon → 42501", async () => {
    await schalter(AN);
    const vorher = await stand();
    for (const wer of [null, "mia", "ina", "gf"]) {
      expect(await code(lesen(wer, HEUTE)), String(wer)).toBe("42501");
      expect(await code(herkunftLesen(wer, "2026-11-18")), String(wer)).toBe("42501");
      expect(await code(herkunftSetzen(wer, "2026-11-18", T.tank, "erledigt", "vorschlag")), String(wer)).toBe("42501");
      expect(await code(abwahl(wer, true)), String(wer)).toBe("42501");
    }
    expect(await stand()).toEqual(vorher);
  });

  it("② refus · autre profil impossible : aucun paramètre de profil ; refus · J−8, futur, null → 22023", async () => {
    await schalter(AN);
    const args = await q(`select p.proname, coalesce(array_to_string(p.proargnames, ','), '') n
      from pg_proc p join pg_namespace s on s.oid = p.pronamespace
      where s.nspname = 'public' and p.proname in ('tagesbericht_vorschlag_lesen', 'tagesbericht_herkunft_lesen',
        'tagesbericht_herkunft_setzen', 'tagesbericht_vorschlag_abwahl') order by 1`);
    expect(args.map((a) => a.proname + "(" + a.n + ")")).toEqual([
      "tagesbericht_herkunft_lesen(p_datum)", "tagesbericht_herkunft_setzen(p_datum,p_thema_id,p_feld,p_wert)",
      "tagesbericht_vorschlag_abwahl(p_aus)", "tagesbericht_vorschlag_lesen(p_datum)"]);
    expect(await code(lesen("bea", "2026-11-12")), "J−8").toBe("22023");
    expect(await code(lesen("bea", "2026-11-21")), "futur").toBe("22023");
    expect(await code(lesen("bea", null)), "null").toBe("22023");
    expect(await code(lesen("bea", "2026-11-13")), "J−7 permis").toBe("ok");
  });

  it("③ comptes seulement : ses actes du jour de Berlin, listes fermées, ≤ 3 aktionen, thema_id de la GF, letzter_tag", async () => {
    await schalter(AN);
    const r = await lesen("bea", HEUTE);
    expect(Object.keys(r).sort()).toEqual(["abgewaehlt", "auftragsbuch", "datum", "gesperrt", "letzter_tag", "verlauf"]);
    expect(r).toMatchObject({ datum: HEUTE, abgewaehlt: false, gesperrt: false, auftragsbuch: null });
    expect(r.letzter_tag, "le 19 n'a pas de Geplant : le 18, une tâche").toEqual({ datum: "2026-11-18", geplant: 1 });
    expect(r.verlauf).toEqual({
      anzahl: 9,
      gruppen: [
        { rolle: "verwaltung", domaene: "planung", anzahl: 6, thema_id: T.tank,
          aktionen: [{ aktion: "schicht_zugewiesen", anzahl: 3 }, { aktion: "schicht_geaendert", anzahl: 1 }, { aktion: "woche_angelegt", anzahl: 1 }] },
        { rolle: "verwaltung", domaene: "kette", anzahl: 1, thema_id: null, aktionen: [{ aktion: "kette_schritt_erledigt", anzahl: 1 }] },
        { rolle: "verwaltung", domaene: "material", anzahl: 1, thema_id: null, aktionen: [{ aktion: "ausgabe_gebucht", anzahl: 1 }] },
        { rolle: "verwaltung", domaene: "projekte", anzahl: 1, thema_id: null, aktionen: [{ aktion: "projekt_geaendert", anzahl: 1 }] },
      ],
    });
    const json = JSON.stringify(r);
    for (const g of GEHEIM) expect(json, g).not.toContain(g);
    for (const w of ["lohn", "abwesenheit", "zeitbefund", "chat", "system", "zugriff_verweigert", "Schicht Neu", "demo", "schicht_neu"]) {
      expect(json, w).not.toContain(w);
    }
    expect(json, "aucune heure").not.toMatch(/\d{2}:\d{2}/);
    expect(json, "jamais un autre compte").not.toContain(K.carl.sub);
    expect(json).not.toContain(K.bea.sub);
    // Carl : ses actes à lui seul ; sa tâche « fremd » reliée (material) est la sienne ce jour
    const c = await lesen("carl", HEUTE);
    expect(c.verlauf.anzahl).toBe(2);
    expect(c.verlauf.gruppen.find((g) => g.domaene === "material").thema_id).toBe(T.fremd);
    expect(c.letzter_tag).toEqual({ datum: "2026-11-18", geplant: 1 });
    // un autre jour : le 19 (Berlin) — l'acte de 22:59Z le 19 (23:59 Berlin) seulement
    const r19 = await lesen("bea", "2026-11-19");
    expect(r19.verlauf.anzahl).toBe(1);
    expect(r19.letzter_tag).toEqual({ datum: "2026-11-18", geplant: 1 });
    // le 18 : letzter_tag = le 17, deux tâches
    expect((await lesen("bea", "2026-11-18")).letzter_tag).toEqual({ datum: "2026-11-17", geplant: 2 });
  });

  it.each(Object.keys(FRAGMENTE))("③ r1 · fragment « %s » : un code d'acte qui le porte n'est JAMAIS compté ni nommé (domaine et profil admis)", async (frag) => {
    await schalter(AN);
    const r = await lesen("bea", TAG_R1);
    // le témoin admis seul est compté : la lecture marche, l'exclusion vient de l'ADMISSION des codes
    expect(r.verlauf).toEqual({ anzahl: 1, gruppen: [{ rolle: "verwaltung", domaene: "planung", anzahl: 1, thema_id: T.tank,
      aktionen: [{ aktion: "schicht_geaendert", anzahl: 1 }] }] });
    expect(JSON.stringify(r).toLowerCase(), frag).not.toContain(frag);
    for (const c of FRAGMENTE[frag]) {
      expect((await eins("select count(*)::int n from public.event_log where akteur = $1 and aktion = $2 and am::date = $3::date", [K.bea.sub, c, TAG_R1])).n,
        `${c} est bien en base (sinon le cas ne prouve rien)`).toBe(2);
    }
  });

  it("③ r1 · code INCONNU (schicht_neu, kommentar, forme libre, code futur) : NON compté — admission, pas exclusion", async () => {
    await schalter(AN);
    const r = await lesen("bea", TAG_R1);
    expect(r.verlauf.anzahl).toBe(1);
    const json = JSON.stringify(r);
    for (const c of UNBEKANNT) expect(json, c).not.toContain(c);
    expect((await eins("select count(*)::int n from public.event_log where akteur = $1 and aktion = any($2) and am::date = $3::date", [K.bea.sub, UNBEKANNT, TAG_R1])).n)
      .toBe(UNBEKANNT.length);
  });

  it("③ r1 · ln_eingereicht n'est PAS compté (ni code ln_*, ni domaine ln, ni profil lnb : décision du propriétaire)", async () => {
    await schalter(AN);
    const r = await lesen("bea", TAG_R1);
    expect(r.verlauf.anzahl, "le témoin admis seul").toBe(1);
    expect(r.verlauf.gruppen.map((g) => [g.rolle, g.domaene])).toEqual([["verwaltung", "planung"]]);
    const json = JSON.stringify(r);
    for (const w of ["ln_", "\"ln\"", "lnb", "eingereicht"]) expect(json, w).not.toContain(w);
    expect((await eins("select count(*)::int n from public.event_log where akteur = $1 and aktion = 'ln_eingereicht' and am::date = $2::date",
      [K.bea.sub, TAG_R1])).n, "bien en base").toBe(3);
  });

  it("③ r1 · schicht sans heures : les codes schicht_* ne rendent qu'un NOMBRE d'actes — jamais une durée, une heure, une plage (beginn/ende), même si le journal en porte", async () => {
    await schalter(AN);
    const r = await lesen("bea", TAG_H);
    expect(r.verlauf).toEqual({ anzahl: 5, gruppen: [{ rolle: "verwaltung", domaene: "planung", anzahl: 5, thema_id: T.tank,
      aktionen: [{ aktion: "schicht_zugewiesen", anzahl: 2 }, { aktion: "schicht_entfernt", anzahl: 1 }, { aktion: "schicht_geaendert", anzahl: 1 }] }] });
    // le journal porte bien des heures (sinon le cas ne prouve rien)
    expect((await eins(`select count(*)::int n from public.event_log where akteur = $1 and am::date = $2::date
      and payload ? 'beginn' and payload ? 'stunden' and vorher ~ '\\d{2}:\\d{2}'`, [K.bea.sub, TAG_H])).n).toBe(5);
    // chaque clé du JSON rendu est une clé de COMPTE connue ; chaque nombre est un compte
    const ERLAUBT = new Set(["datum", "abgewaehlt", "gesperrt", "letzter_tag", "verlauf", "auftragsbuch", "anzahl", "gruppen", "rolle",
      "domaene", "aktionen", "aktion", "thema_id", "geplant", "erledigt"]);
    const geh = (x, schluessel) => {
      if (Array.isArray(x)) return x.forEach((y) => geh(y, schluessel));
      if (x && typeof x === "object") return Object.entries(x).forEach(([k, v]) => { expect(ERLAUBT.has(k), k).toBe(true); geh(v, k); });
      if (typeof x === "number") expect(["anzahl", "geplant", "erledigt"], `${schluessel}=${x}`).toContain(schluessel);
      if (typeof x === "string") expect(x, schluessel).not.toMatch(/\d{1,2}:\d{2}|^PT|\bStd\b|\bMin\b/);
    };
    geh(r, "");
    const json = JSON.stringify(r);
    for (const w of ["beginn", "\"ende\"", "\"von\"", "\"bis\"", "stunden", "minuten", "dauer", "pause", "start", "stop",
      "07:00", "08:00", "15:30", "16:30", "06:45", "15:15", "7.5", "8.5", "450", "PT7H30M", "Std", "Min"]) expect(json, w).not.toContain(w);
    expect(json, "aucune heure").not.toMatch(/\d{1,2}:\d{2}/);
    expect(json, "aucun horodatage").not.toMatch(/T\d{2}/);
  });

  it("④ jour Krank / Urlaub / Frei → gesperrt, event_log NON lu ; journal éteint → nicht gelesen (null) ; lu et vide → 0", async () => {
    await schalter(AN);
    await q("alter table public.event_log rename to event_log_weg");
    try {
      const k = await lesen("bea", "2026-11-16");
      expect(k).toEqual({ datum: "2026-11-16", abgewaehlt: false, gesperrt: true });
      expect(await code(lesen("bea", HEUTE)), "un jour ordinaire lirait la table").not.toBe("ok");
    } finally {
      await q("alter table public.event_log_weg rename to event_log");
    }
    for (const s of ["urlaub", "frei"]) {
      await q("update public.tagesbericht_tage set status = $1 where profil_id = $2 and datum = '2026-11-16'", [s, K.bea.sub]);
      expect((await lesen("bea", "2026-11-16")).gesperrt, s).toBe(true);
    }
    await q("update public.tagesbericht_tage set status = 'krank' where profil_id = $1 and datum = '2026-11-16'", [K.bea.sub]);
    for (const werte of [{ ...AN, "verlauf:ganz": "aus" }, { ...AN, verlauf: "kv" }, { "tagesbericht:modul": "an", "tagesbericht:vorschlag": "an" }]) {
      await schalter(werte);
      const r = await lesen("bea", HEUTE);
      expect(r.verlauf, JSON.stringify(werte)).toBeNull();
      expect(r.letzter_tag, "S1 reste").toEqual({ datum: "2026-11-18", geplant: 1 });
    }
    await schalter({ ...AN, verlauf: "dual" });
    expect((await lesen("bea", "2026-11-14")).verlauf).toEqual({ anzahl: 0, gruppen: [] });
  });

  it("⑤ livre des ordres : clé smart AUS → null ; EIN → ordres « erledigt » du jour (hors zeigen), jamais un titre ni la liste d'un autre", async () => {
    await buch("bea", [
      { id: "a1", titel: "TITEL-GEHEIM-1", stufe: "ausfuehren", stand: "erledigt", zeit: "2026-11-19T08:00:00Z", geaendert: "2026-11-20T09:00:00Z" },
      { id: "a2", titel: "TITEL-GEHEIM-2", stufe: "vorbereiten", stand: "erledigt", zeit: "2026-11-19T23:30:00Z", geaendert: null },
      { id: "a3", titel: "TITEL-GEHEIM-3", stufe: "zeigen", stand: "erledigt", zeit: "2026-11-20T09:00:00Z" },
      { id: "a4", titel: "TITEL-GEHEIM-4", stufe: "ausfuehren", stand: "offen", zeit: "2026-11-20T09:00:00Z" },
      { id: "a5", titel: "TITEL-GEHEIM-5", stufe: "ausfuehren", stand: "verworfen", zeit: "2026-11-20T09:00:00Z", geaendert: "2026-11-20T10:00:00Z" },
      { id: "a6", titel: "TITEL-GEHEIM-6", stufe: "ausfuehren", stand: "erledigt", zeit: "kaputt", geaendert: "2026-13-45T99:00" },
      { id: "a7", titel: "TITEL-GEHEIM-7", stufe: "ausfuehren", stand: "erledigt", geaendert: "2026-11-19T10:00:00Z" },
      "kein Objekt",
    ]);
    await buch("carl", [{ id: "c1", titel: "CARL", stufe: "ausfuehren", stand: "erledigt", geaendert: "2026-11-20T09:00:00Z" }]);
    await schalter(AN);
    expect((await lesen("bea", HEUTE)).auftragsbuch, "clé AUS : nicht gelesen").toBeNull();
    await schalter({ ...AN, "smart.auftragsbuch_server": "ein" });
    const r = await lesen("bea", HEUTE);
    expect(r.auftragsbuch).toEqual({ erledigt: 2 });
    expect(JSON.stringify(r)).not.toContain("TITEL");
    expect((await lesen("bea", "2026-11-19")).auftragsbuch).toEqual({ erledigt: 1 });
    expect((await lesen("carl", HEUTE)).auftragsbuch).toEqual({ erledigt: 1 });
    await schalter({ ...AN, "smart.auftragsbuch_server": "an" });
    expect((await lesen("bea", HEUTE)).auftragsbuch, "seule la valeur « ein » de la maison").toBeNull();
  });

  it("⑥ opposition Art. 21 : abgewaehlt, rien lu ; seule vorschlag_aus change ; ligne créée ; refus · null → 22023", async () => {
    await schalter(AN);
    const personVorher = await eins("select std_von::text, std_bis::text, farbe, geaendert_am, geaendert_von, hinweis_fassung, hinweis_am from public.tagesbericht_personen where profil_id = $1", [K.bea.sub]);
    expect(await code(abwahl("bea", null))).toBe("22023");
    expect(await abwahl("bea", true)).toEqual({ abgewaehlt: true });
    await q("alter table public.event_log rename to event_log_weg");
    try {
      expect(await lesen("bea", HEUTE)).toEqual({ datum: HEUTE, abgewaehlt: true, gesperrt: false });
    } finally {
      await q("alter table public.event_log_weg rename to event_log");
    }
    expect(await eins("select std_von::text, std_bis::text, farbe, geaendert_am, geaendert_von, hinweis_fassung, hinweis_am from public.tagesbericht_personen where profil_id = $1", [K.bea.sub]))
      .toEqual(personVorher);
    expect(await abwahl("bea", true), "rejeu").toEqual({ abgewaehlt: true });
    expect(await abwahl("bea", false)).toEqual({ abgewaehlt: false });
    expect((await lesen("bea", HEUTE)).abgewaehlt).toBe(false);
    // Carl n'a pas de ligne : elle est créée, sans heure, sans couleur, sans auteur
    expect((await eins("select count(*)::int n from public.tagesbericht_personen where profil_id = $1", [K.carl.sub])).n).toBe(0);
    await abwahl("carl", true);
    expect(await eins("select std_von, std_bis, farbe, geaendert_von, vorschlag_aus from public.tagesbericht_personen where profil_id = $1", [K.carl.sub]))
      .toEqual({ std_von: null, std_bis: null, farbe: null, geaendert_von: null, vorschlag_aus: true });
    expect((await lesen("bea", HEUTE)).abgewaehlt, "l'opposition de l'un ne touche pas l'autre").toBe(false);
    await abwahl("carl", false);
  });

  it("⑦ provenance : poser après l'enregistrement, relire, sans version ni korrektur ; champ vidé ; retirer ; refus nommés", async () => {
    await schalter(AN);
    expect(await code(herkunftSetzen("bea", HEUTE, T.tank, "erledigt", "vorschlag")), "refus · jour pas encore enregistré").toBe("22023");
    await schreiben("bea", HEUTE, { status: "buero", eintraege: [{ thema_id: T.tank, erledigt: "Wochenplan: 7 Änderungen" }] });
    const g = await tagRoh("bea", HEUTE);
    expect(await code(herkunftSetzen("bea", HEUTE, T.ln, "erledigt", "vorschlag")), "refus · tâche sans entrée").toBe("22023");
    expect(await code(herkunftSetzen("bea", HEUTE, T.tank, "geplant", "vorschlag")), "refus · champ vide").toBe("22023");
    expect(await code(herkunftSetzen("bea", HEUTE, T.tank, "status", "vorschlag")), "refus · feld inconnu").toBe("22023");
    expect(await code(herkunftSetzen("bea", HEUTE, T.tank, "erledigt", "ki")), "refus · wert inconnu").toBe("22023");
    expect(await code(herkunftSetzen("bea", "2026-11-12", T.tank, "erledigt", "vorschlag")), "refus · J−8").toBe("22023");
    expect(await code(herkunftSetzen("bea", "2026-11-16", T.tank, "erledigt", "vorschlag")), "refus · jour Krank").toBe("22023");
    const r = await herkunftSetzen("bea", HEUTE, T.tank, "erledigt", "vorschlag");
    expect(r).toEqual({ datum: HEUTE, thema_id: T.tank, herkunft: { erledigt: "vorschlag" } });
    expect(await herkunftSetzen("bea", HEUTE, T.tank, "erledigt", "vorschlag"), "rejeu").toEqual(r);
    expect(await herkunftLesen("bea", HEUTE)).toEqual({ datum: HEUTE, herkunft: { [T.tank]: { erledigt: "vorschlag" } } });
    const g2 = await tagRoh("bea", HEUTE);
    expect([g2.version, g2.korrekturen, g2.geaendert_am], "ni version, ni korrektur").toEqual([g.version, g.korrekturen, g.geaendert_am]);
    // « vorschlag_bearbeitet » après une frappe sur le champ
    await schreiben("bea", HEUTE, { status: "buero", eintraege: [{ thema_id: T.tank, erledigt: "Wochenplan: 7 Änderungen, geprüft", geplant: "morgen" }] }, g.version);
    await herkunftSetzen("bea", HEUTE, T.tank, "erledigt", "vorschlag_bearbeitet");
    await herkunftSetzen("bea", HEUTE, T.tank, "geplant", "geplant_uebernommen");
    expect((await herkunftLesen("bea", HEUTE)).herkunft[T.tank]).toEqual({ erledigt: "vorschlag_bearbeitet", geplant: "geplant_uebernommen" });
    // la GF lit le rapport : jamais la marque
    const gf = await berichtLesen("gf", K.bea.sub, "2026-11-01", HEUTE);
    expect(JSON.stringify(gf)).not.toMatch(/herkunft|vorschlag/);
    // un champ vidé ne rend plus sa marque ; la prochaine pose la fait tomber
    const v = (await tagRoh("bea", HEUTE)).version;
    await schreiben("bea", HEUTE, { status: "buero", eintraege: [{ thema_id: T.tank, erledigt: "Wochenplan: 7 Änderungen, geprüft", geplant: null }] }, v);
    expect((await herkunftLesen("bea", HEUTE)).herkunft[T.tank]).toEqual({ erledigt: "vorschlag_bearbeitet" });
    expect((await herkunftSetzen("bea", HEUTE, T.tank, "erledigt", null)).herkunft, "retirer ; la marque du champ vide tombe").toEqual({});
    expect(await herkunftLesen("bea", HEUTE)).toEqual({ datum: HEUTE, herkunft: {} });
    // la check de table refuse une valeur hors liste, même en direct
    const e = await eins("select id from public.tagesbericht_eintraege where thema_id = $1 and tag_id = $2", [T.tank, g.id]);
    expect(await code(q(`update public.tagesbericht_eintraege set herkunft = '{"erledigt":"ki"}' where id = $1`, [e.id]))).toBe("23514");
    expect(await code(q(`update public.tagesbericht_eintraege set herkunft = '{"status":"vorschlag"}' where id = $1`, [e.id]))).toBe("23514");
    expect(await code(q(`update public.tagesbericht_eintraege set herkunft = '[]' where id = $1`, [e.id]))).toBe("23514");
    await herkunftSetzen("bea", HEUTE, T.tank, "erledigt", "vorschlag");
  });

  it("⑧ aucune ligne neuve dans event_log ni app_state", async () => {
    expect(await zaehler()).toEqual(zaehlerVorher);
  });

  it("⑨ refus · tables et fonctions internes en direct → 42501 ; droits ; RLS ; role_permissions intact ; texte de la migration", async () => {
    await schalter(AN);
    for (const wer of ["bea", "gf", null]) {
      expect(await code(als(wer, () => q("select herkunft from public.tagesbericht_eintraege"))), String(wer)).toBe("42501");
      expect(await code(als(wer, () => q("update public.tagesbericht_eintraege set herkunft = '{}'"))), String(wer)).toBe("42501");
      expect(await code(als(wer, () => q("select vorschlag_aus from public.tagesbericht_personen"))), String(wer)).toBe("42501");
      expect(await code(als(wer, () => q("update public.tagesbericht_personen set vorschlag_aus = true"))), String(wer)).toBe("42501");
      for (const f of HELFER) {
        const arg = f.includes("(text)") ? "('2026-11-20T08:00:00Z')" : "()";
        expect(await code(als(wer, () => q(`select public.${f.replace(/\(.*\)$/, "")}${arg}`))), `${wer} ${f}`).toBe("42501");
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
    for (const t of ["tagesbericht_personen", "tagesbericht_eintraege"]) {
      expect(await eins(`select c.relrowsecurity rls,
          (select count(*)::int from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname) pol,
          has_table_privilege('anon', c.oid, 'select,insert,update,delete') anon,
          has_table_privilege('authenticated', c.oid, 'select,insert,update,delete') auth
        from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relname = $1`, [t]), t)
        .toEqual({ rls: true, pol: 0, anon: false, auth: false });
    }
    expect((await q(RECHTE)).map(schl).sort(), "aucun droit neuf ni retiré").toEqual(rechteVorher.map(schl).sort());
    const voll = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8");
    const nu = voll.replace(/--[^\n]*/g, "");
    expect(nu).not.toMatch(/\bdelete\b|\btruncate\b|\bdrop\b|\bgrant\s+(select|insert|update|delete|all)\b/i);
    expect(nu).not.toMatch(/role_permissions|rechte_katalog|app_state|insert\s+into\s+public\.event_log|update\s+public\.event_log/i);
    expect(nu).not.toMatch(/\b(lohn|urlaub_|abwesenheit|zeitbefund|stundenzettel)\w*/i);
    // F2b SUPPRIMÉ (P2 NON) : aucun nom de table, de vue ou de fonction de la paie, des congés, des absences, des
    // constats ou des feuilles d'heures dans le TEXTE (commentaires compris), ni sous-clé vorschlag_lohn
    const paie = await q(`select c.relname n from pg_class c join pg_namespace s on s.oid = c.relnamespace
        where s.nspname = 'public' and c.relkind in ('r', 'p', 'v', 'm') and c.relname ~ '(lohn|loehne|urlaub|abwesenheit|zeitbefund|stundenzettel)'
      union select p.proname from pg_proc p join pg_namespace s on s.oid = p.pronamespace
        where s.nspname = 'public' and p.proname ~ '(lohn|loehne|urlaub|abwesenheit|zeitbefund|stundenzettel)'`);
    expect(paie.length, "le monde a bien de telles tables (sinon le test ne prouve rien)").toBeGreaterThan(5);
    for (const { n } of paie) expect(voll.toLowerCase(), n).not.toMatch(new RegExp("\\b" + n + "\\b"));
    expect(voll.toLowerCase()).not.toMatch(/\b(lohn|loehne|urlaub_|abwesenheit|zeitbefund|stundenzettel)/);
    expect(voll).not.toMatch(/vorschlag_lohn/);
    // Q7 : aucun appel de modèle de langue, aucune sortie réseau
    expect(nu).not.toMatch(/assistent[-_]ki|net\.http|http_post|pg_net|workers?\s*ai/i);
  });

  it("⑩ aller → retour (fonctions parties, colonnes et valeurs gardées, la base marche) → re-aller", async () => {
    await schalter(AN);
    await abwahl("carl", true);
    const vorher = await lesen("bea", HEUTE);
    const herkunft = await herkunftLesen("bea", HEUTE);
    const spalten = await q("select id, herkunft from public.tagesbericht_eintraege order by id");
    const personen = await q("select profil_id, vorschlag_aus from public.tagesbericht_personen order by profil_id");
    await db.exec(ohneSupabaseExtension(fs.readFileSync(INVERSE, "utf8")));
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).toBeNull();
    expect(await code(lesen("bea", HEUTE))).toBe("42883");
    expect(await q("select id, herkunft from public.tagesbericht_eintraege order by id"), "colonnes et valeurs gardées").toEqual(spalten);
    expect(await q("select profil_id, vorschlag_aus from public.tagesbericht_personen order by profil_id")).toEqual(personen);
    expect(await code(berichtLesen("bea", null, "2026-11-01", HEUTE)), "la base marche").toBe("ok");
    const g = await tagRoh("bea", HEUTE);
    expect(await code(schreiben("bea", HEUTE, { status: "homeoffice", eintraege: [{ thema_id: T.tank, erledigt: "Wochenplan: 7 Änderungen, geprüft" }] }, g.version))).toBe("ok");
    await db.exec(ohneSupabaseExtension(fs.readFileSync(INVERSE, "utf8")));   // l'inverse se rejoue
    await spielen(db, MIG);
    await spielen(db, MIG);   // et la migration aussi
    expect(await lesen("bea", HEUTE)).toEqual(vorher);
    expect(await herkunftLesen("bea", HEUTE)).toEqual(herkunft);
    expect((await lesen("carl", HEUTE)).abgewaehlt).toBe(true);
    expect((await q(RECHTE)).map(schl).sort()).toEqual(rechteVorher.map(schl).sort());
  });
});

// ============================================================
//  ⑪ M9 herkunft-mehrprofil (29.11) — LE CONSTAT SERVEUR, figé (aucune migration ne change) : un compte Büro à PLUSIEURS
//   profils (role disposition, drole verwaltung, droles {verwaltung, chefin}) est jugé sur l'UNION de rollen_von
//   (rolle + drole + droles) : hat_recht_fuer(sonder.vollzugriff) le dit 'leitung' → 42501 sur les 4 RPC, alors que
//   son profil ACTIF est du bureau. Le même compte sans chefin : le Büro, lu ('ok'). Sous rechte_nur_aktives_profil
//   (absent en prod, posé ici le temps d'une mesure, puis retiré) : seul le profil actif compte → 'ok'. Le front
//   (vorschlagFuerKonto, vorschlag-profil.test.jsx ④) ne monte donc rien pour un tel compte. DONNÉES INVENTÉES.
// ============================================================
describe("Tagesbericht · F2 · Vorschlag · ⑪ compte à plusieurs profils (M9)", () => {
  const MEHR = { sub: uid(41), email: "mehrprofil.konto@tbvs.test" };
  const alsMehr = async (fn) => {
    await db.query("select set_config('request.jwt.claims', $1, false)", [JSON.stringify({ sub: MEHR.sub, role: "authenticated" })]);
    await db.exec("set role authenticated");
    try { return await fn(); } finally { await db.exec("reset role"); await db.query("select set_config('request.jwt.claims', '', false)"); }
  };
  const mehr = (sql, p) => alsMehr(() => q(sql, p)).then((r) => r[0].r);
  const droles = (liste) => q("update public.profiles set droles = $2::text[] where id = $1", [MEHR.sub, liste]);
  const vier = async () => [
    await code(mehr("select public.tagesbericht_vorschlag_lesen($1) r", [HEUTE])),
    await code(mehr("select public.tagesbericht_herkunft_lesen($1) r", ["2026-11-18"])),
    await code(mehr("select public.tagesbericht_herkunft_setzen($1, $2, $3, $4) r", ["2026-11-18", T.tank, "erledigt", "vorschlag"])),
    await code(mehr("select public.tagesbericht_vorschlag_abwahl($1) r", [false])),
  ];

  it("profil actif verwaltung, chefin en profil secondaire : 'leitung' par l'UNION → 42501 ; sans chefin : le Büro", async () => {
    await schalter(AN);
    expect(await q("select key from public.app_config where key = 'rechte_nur_aktives_profil'"), "l'interrupteur est absent, comme en prod").toEqual([]);
    await db.query("insert into auth.users (id, email) values ($1, $2)", [MEHR.sub, MEHR.email]);
    await db.query("insert into public.profiles (id, email, role, drole, droles, name, aktiv) values ($1, $2, 'disposition', 'verwaltung', $3::text[], 'Konto Mehrprofil', true)",
      [MEHR.sub, MEHR.email, ["verwaltung", "chefin"]]);
    expect((await eins("select public.hat_recht_fuer($1, 'sonder.vollzugriff') v", [MEHR.sub])).v, "l'UNION porte la Leitung").toBe(true);
    const vorher = await stand();
    // tagesbericht_herkunft_lesen (le 403 du relevé) et les trois autres : 42501
    expect(await vier()).toEqual(["42501", "42501", "42501", "42501"]);
    expect(await stand(), "rien écrit").toEqual(vorher);
    // le même compte, profil Büro seul : le serveur le lit (la provenance d'un jour sans ligne : vide)
    await droles(["verwaltung"]);
    expect((await eins("select public.hat_recht_fuer($1, 'sonder.vollzugriff') v", [MEHR.sub])).v).toBe(false);
    expect(await mehr("select public.tagesbericht_herkunft_lesen($1) r", ["2026-11-18"])).toEqual({ datum: "2026-11-18", herkunft: {} });
    await droles(["verwaltung", "chefin"]);
    expect(await code(mehr("select public.tagesbericht_herkunft_lesen($1) r", ["2026-11-18"]))).toBe("42501");
  });

  it("le jour où rechte_nur_aktives_profil sera allumé : seul le profil actif compte → le serveur lit ; retiré : 42501 de nouveau", async () => {
    await schalter(AN);
    await q("insert into public.app_config (key, value) values ('rechte_nur_aktives_profil', '\"an\"'::jsonb)");
    try {
      expect((await eins("select public.hat_recht_fuer($1, 'sonder.vollzugriff') v", [MEHR.sub])).v).toBe(false);
      expect(await mehr("select public.tagesbericht_herkunft_lesen($1) r", ["2026-11-18"])).toEqual({ datum: "2026-11-18", herkunft: {} });
    } finally {
      await q("delete from public.app_config where key = 'rechte_nur_aktives_profil'");
    }
    expect(await code(mehr("select public.tagesbericht_herkunft_lesen($1) r", ["2026-11-18"]))).toBe("42501");
  });
});
