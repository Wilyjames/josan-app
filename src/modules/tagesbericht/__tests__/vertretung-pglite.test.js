// ============================================================
//  TAGESBERICHT · ÉTAPE D, LOTS D0 + D1 — FONCTIONS VIVANTES (20261125200000) sous un vrai Postgres (PGlite,
//  toutes les migrations ; la nôtre jouée à part, APRÈS les droits de table de Supabase comme en prod, pour
//  mesurer avant / après). Concept TB.2 v7 §0 (Q6, P6 = NON), §4 D ; axe T3 §2, §4. Données INVENTÉES.
//  Le jour de Berlin est FIXÉ par le banc (public.tagesbericht_heute() relit `tb.heute`) : mercredi 18.11.2026.
//   ⓪ sans la migration : aucune fonction neuve ; puis la migration
//   ① clé tagesbericht:vertretung absente / « aus » / autre valeur : lecture et référentiel AU BIT PRÈS d'avant ;
//     refus · les 4 RPC neuves → 42501, rien écrit ; refus · module absent → 42501
//   ② refus · anon, Mitarbeiter, bureau inactif, GF inactive → 42501
//   ③ clé AUS : rang et geteilt d'une op ignorés, deux titulaires acceptés (Stufe A) ; D0 passif (trace sans clé)
//   ④ D0 : une affectation modifiée garde l'ancienne valeur (korrekturen), jamais d'uuid ; rejeu = rien
//   ⑤ rang : donné (1…20), gardé, null = sans rang ; refus · même rang qui se chevauche · 0 / 21 / x · rang d'un haupt
//     → 22023 ; funktionUebergeben (stammOps) passe, jugé sur l'état FINAL du lot (ouvrir avant de clore passe aussi)
//   ⑥ Q6 : konflikt d'avant visible ; refus · un titulaire de plus / élargi sans « geteilt », décocher → 22023 ;
//     les rangs d'une fonction à conflit restent réglables ; avec la case → partagée
//   ⑦ fenêtre : soi, leitung pour un autre, future, ouverte, id du serveur ; refus · un bureau pour un autre → 42501 ;
//     refus · dates, chevauchement, archivée, inactif, non bureau, forme → 22023 ; PT409 ; rejeu ; rétroactif marqué
//   ⑧ traeger_am (= traegerAm.js, D2) : haupt / vertretung (fenêtre, statut) / rang suivant / ungedeckt ; week-end et
//     férié RP ; inactif ; konflikt ; archivée (jusqu'à son jour) ; partagée ; vacante ; égalités ; interne (42501)
//   ⑨ « Kann nicht vertreten » : le remplaçant appelé seul, rang suivant, sans motif, rejeu, retrait ;
//     refus · pas appelé → 42501 ; refus · date, fonction → 22023
//   ⑩ tagesbericht_lesen sous la clé : vertretung_aktiv v2 (rang, borné), rang ; tagesbericht_vertretung_lesen (soi)
//   ⑪ NON-FUITE : aucun statut d'autrui, aucune fenêtre ni id d'autrui chez le remplaçant ; aucune colonne de motif
//   ⑫ Vertretungsplan (leitung) ; refus · > 62 jours → 22023, bureau → 42501
//   ⑬ clé remise AUS avec des données D : lecture d'avant (v1), RPC neuves 42501
//   ⑭ aucune ligne neuve dans event_log ni app_state
//   ⑮ refus · tables et fonctions internes en direct → 42501 ; droits ; RLS ; role_permissions ; texte (aucun DELETE,
//     aucun lien paie, jamais le module des absences RH)
//   ⑯ aller → retour (les 3 corps d'avant mot pour mot, données gardées, la base marche) → re-aller
// ============================================================
import fs from "node:fs";
import path from "node:path";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { weltAufbauen, code } from "../../../__tests__/team-t2k/_welt.js";
import { migrationsListe, spielen, ohneSupabaseExtension } from "../../../__tests__/bugs947/l15/_pglite-dekor.js";
import { STATUS_OHNE_BERICHT } from "../konstanten.js";
import { funktionUebergeben } from "../stammOps.js";

const MIG = "20261125200000_tagesbericht_vertretung.sql";
const INVERSE = path.join(process.cwd(), "supabase", "rollback", "20261125200000_tagesbericht_vertretung_inverse.sql");
const RPC = ["tagesbericht_vertretung_lesen(date,date)", "tagesbericht_fenster_schreiben(jsonb,integer)",
  "tagesbericht_kann_nicht(text,date,boolean)", "tagesbericht_vertretungsplan(date,date)"];
const HELFER = ["tagesbericht_vertretung_an()", "tagesbericht_vertretung_konto()", "tagesbericht_abwesend_am(uuid,date)",
  "tagesbericht_traeger_am(text,date)", "tagesbericht_zu_vertreten(uuid,date,date)", "tagesbericht_fenster_json(uuid)"];
const DAVOR = ["20261124210000_tagesbericht_basis.sql", "20261124220000_tagesbericht_import.sql",
  "20261124230000_tagesbericht_erinnerung.sql", "20261125000000_tagesbericht_thema_garde.sql",
  "20261125100000_tagesbericht_datenschutz.sql", "20261125110000_tagesbericht_aufbewahrung.sql"];
const ERSETZT = ["tagesbericht_lesen(uuid,date,date)", "tagesbericht_stamm_lesen()", "tagesbericht_stamm_schreiben(jsonb)"];

const uid = (i) => `00000000-0000-4000-8000-0000112520${String(i).padStart(2, "0")}`;
const K = Object.freeze({
  gf:   { sub: uid(1), email: "gabi.gerlach@tbvt.test", role: "disposition", drole: "chefin",     name: "Gabi Gerlach", aktiv: true },
  anna: { sub: uid(2), email: "anna.arndt@tbvt.test",   role: "disposition", drole: "verwaltung", name: "Anna Arndt",   aktiv: true },
  ben:  { sub: uid(3), email: "ben.bauer@tbvt.test",    role: "disposition", drole: "verwaltung", name: "Ben Bauer",    aktiv: true },
  carl: { sub: uid(4), email: "carl.conrad@tbvt.test",  role: "disposition", drole: "verwaltung", name: "Carl Conrad",  aktiv: true },
  dora: { sub: uid(5), email: "dora.dahl@tbvt.test",    role: "disposition", drole: "verwaltung", name: "Dora Dahl",    aktiv: true },
  emil: { sub: uid(6), email: "emil.engel@tbvt.test",   role: "disposition", drole: "verwaltung", name: "Emil Engel",   aktiv: true },
  mia:  { sub: uid(7), email: "mia.moser@tbvt.test",    role: "mitarbeiter", maId: "mia-m-tbvt",  name: "Mia Moser",    aktiv: true },
  ina:  { sub: uid(8), email: "ina.inaktiv@tbvt.test",  role: "disposition", drole: "verwaltung", name: "Ina Inaktiv",  aktiv: false },
  gfx:  { sub: uid(9), email: "gerd.gestern@tbvt.test", role: "disposition", drole: "chefin",     name: "Gerd Gestern", aktiv: false },
});
const T = { tank: uid(11), ln: uid(12), kasse: uid(13) };
const Z = {
  anna_tank: uid(21), ben_tank: uid(22), carl_tank: uid(23), dora_ln: uid(24), emil_ln: uid(25), ben_ln: uid(26),
  anna_kasse: uid(27), dora_kasse: uid(28), carl_kasse: uid(29),
};
const F = { anna: uid(51), anna_alt: uid(52), ben: uid(53), gf: uid(54), anna_spaet: uid(55), dora: uid(56) };
const HEUTE = "2026-11-18";
const tag = (n) => { const d = new Date(`${HEUTE}T12:00:00Z`); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const TXT = { anna: "Anna Erledigt 15", ben: "Ben Erledigt 15" };

let db, rechteVorher, zaehlerVorher, vorherLesen, vorherStamm, koerperVorher;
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
const lesen = (wer, profil, von, bis) => rpc(wer, "select public.tagesbericht_lesen($1, $2, $3) r", [profil, von, bis]);
const stammLesen = (wer = "gf") => rpc(wer, "select public.tagesbericht_stamm_lesen() r");
const stamm = (ops, wer = "gf") => rpc(wer, "select public.tagesbericht_stamm_schreiben($1::jsonb) r", [JSON.stringify(ops)]);
const schreiben = (wer, datum, t, version = null) =>
  rpc(wer, "select public.tagesbericht_tag_schreiben($1, $2::jsonb, $3) r", [datum, JSON.stringify(t), version]);
const fenster = (wer, f, version = null) =>
  rpc(wer, "select public.tagesbericht_fenster_schreiben($1::jsonb, $2) r", [JSON.stringify(f), version]);
// comme l'adaptateur de D2 (repository.js, vertretungRpc) : paramètres nommés, p_zurueck seulement pour retirer
const kannNicht = (wer, funktion, datum, zurueck) => (zurueck === undefined
  ? rpc(wer, "select public.tagesbericht_kann_nicht(p_funktion_id => $1, p_datum => $2) r", [funktion, datum])
  : rpc(wer, "select public.tagesbericht_kann_nicht(p_funktion_id => $1, p_datum => $2, p_zurueck => $3) r", [funktion, datum, zurueck]));
const vLesen = (wer, von, bis) => rpc(wer, "select public.tagesbericht_vertretung_lesen(p_von => $1, p_bis => $2) r", [von, bis]);
const plan = (wer, von, bis) => rpc(wer, "select public.tagesbericht_vertretungsplan($1, $2) r", [von, bis]);
const traeger = async (f, d) => (await eins("select public.tagesbericht_traeger_am($1, $2) r", [f, d])).r;
const wer = (t) => Object.keys(K).find((k) => K[k].sub === t?.traeger) ?? null;
/** [art, qui, rang] et les drapeaux qui ne valent pas leur défaut (werktag false, konflikt true, in_kraft false). */
const kurz = (t) => t && [t.art, wer(t), t.rang, ...(t.werktag ? [] : ["we"]), ...(t.konflikt ? ["konflikt"] : []), ...(t.in_kraft ? [] : ["aus"])];
const schalter = (werte) => q(`insert into public.app_config (key, value) values ('read_from', $1::jsonb)
  on conflict (key) do update set value = (coalesce(public.app_config.value, '{}'::jsonb) - 'tagesbericht:modul' - 'tagesbericht:vertretung') || excluded.value`,
  [JSON.stringify(werte)]);
const AUS = { "tagesbericht:modul": "an" };
const AN = { "tagesbericht:modul": "an", "tagesbericht:vertretung": "an" };
const RECHTE = "select permission, rolle::text r from public.role_permissions order by 1, 2";
const schl = (x) => x.permission + "|" + x.r;
const zuord = (id) => eins("select art, rang, gueltig_ab::text ab, gueltig_bis::text bis, archiviert_am is not null arch, korrekturen from public.tagesbericht_zuordnungen where id = $1", [id]);
/** Ce que D écrit (pour « rien écrit »). */
const standD = () => q(`select 'w' t, to_jsonb(w)::text v from public.tagesbericht_fenster w
  union all select 'a', to_jsonb(a)::text from public.tagesbericht_absagen a
  union all select 'z', to_jsonb(z)::text from public.tagesbericht_zuordnungen z
  union all select 'f', to_jsonb(f)::text from public.tagesbericht_funktionen f order by 1, 2`);
const zaehler = async () => ({
  // les bascules de la clé (app_config) et les comptes inactivés par le banc lui-même (profiles, ⑧) : hors du compte
  event_log: (await eins("select count(*)::int n from public.event_log where tabelle is distinct from 'app_config' and tabelle is distinct from 'profiles'")).n,
  event_log_tb: (await eins("select count(*)::int n from public.event_log where tabelle like 'tagesbericht%'")).n,
  app_state: (await eins("select count(*)::int n from public.app_state")).n,
});
const LESUNGEN = () => [["anna", null, tag(-30), tag(100)], ["ben", null, tag(-30), tag(100)], ["carl", null, tag(-10), tag(10)],
  ["dora", null, tag(-10), tag(10)], ["gf", K.ben.sub, tag(-30), tag(100)], ["gf", K.anna.sub, tag(-3), tag(3)]];
// l'une après l'autre : une seule connexion, et als() y pose le rôle et les claims
const alleLesen = async () => { const out = []; for (const [w, p, v, b] of LESUNGEN()) out.push(await lesen(w, p, v, b)); return out; };
const koerper = async () => Object.fromEntries(await Promise.all(ERSETZT.map(async (f) =>
  [f, (await eins(`select prosrc from pg_proc where oid = 'public.${f}'::regprocedure`)).prosrc])));

beforeAll(async () => {
  expect(migrationsListe()).toContain(MIG);
  // après D1 : C (210000), B (220000), G3 (230000) et E (240000) ; elles ne sont pas jouées ici
  // (elles n'ajoutent rien à D ; C a son banc vorrat-pglite, qui joue D1 puis C)
  // rot-o (11.12, PIN) : + 20261208003400, 030000, 032000, 033000, 034000, 034100, 20261210100000, 110000, 110700 — migrations posées depuis (trains 08.12 et 10.12), hors du monde comme les autres ; ajout de liste seulement
  // t7 (13.12) : + 20261213627100 (Q5 ligne 348) et 20261213731000 (lignes 144 + 188), hors du monde comme les autres ; ajout de liste seulement
  const NACH = ["20261125210000_tagesbericht_vorrat.sql",
    "20261125220000_tagesbericht_dialog.sql",
    "20261125230000_tagesbericht_lernen.sql",
    "20261125240000_tagesbericht_ziele.sql",
    "20261125260000_tagesbericht_auftrag.sql",
    "20261125270000_tagesbericht_ablauf.sql",
    "20261125280000_tagesbericht_vorschlag.sql",
    "20261125300000_tagesbericht_zielgespraech.sql",
    "20261125310000_tagesbericht_dsgvo_etapes.sql",
    "20261125320000_tagesbericht_uebergabe.sql",
    "20261125330000_tagesbericht_hinweis_angaben.sql",
    "20261125340000_tagesbericht_auftrag_auskunft.sql",
    "20261125350000_tagesbericht_auskunft_vorschlag.sql",
    "20261125360000_tagesbericht_purge_zielgespraech.sql",
    "20261125370000_tagesbericht_purge_auftrag_empfang.sql",
    "20261125380000_tagesbericht_auskunft_zielgespraech.sql",
    "20261125390000_tagesbericht_purge_fenster_offen.sql",
    "20261125400000_tagesbericht_hinweis_textfassung_2.sql",
    "20261125410000_tagesbericht_purge_ablauf.sql",
    "20261125420000_tagesbericht_purge_ablauf_aufgaben.sql",
    "20261125430000_tagesbericht_purge_ablauf_verlauf.sql",
    "20261126100000_tagesbericht_kompakt.sql",
    "20261126110000_tagesbericht_vorrat_ruhe.sql",
    "20261126120000_tagesbericht_fristen.sql",
    "20261126200000_tagesbericht_konten_namen.sql",
    "20261126210000_tagesbericht_hinweis_textfassung3.sql",
    "20261126230000_tagesbericht_uebergabe_quittung.sql",
    "20261126240000_tagesbericht_hinweis_textfassung4.sql",
    "20261126250000_tagesbericht_vorrat_standard_reell.sql",
    "20261127100000_tagesbericht_schulung_erfasst.sql",
    "20261127110000_tagesbericht_ohne_gf.sql",
    "20261127120000_tagesbericht_anhang.sql",
    "20261127140000_kraftstoff_beleg_stellvertretend.sql",
    "20261127150000_kraftstoff_beleg_stellvertretend_betrag.sql",
    "20261128090000_hotfix_a22_homonym_nur_aktive.sql",
    "20261128110000_tagesbericht_zuordnung_ohne_gf_beenden.sql",
    "20261128120000_tagesbericht_rueckgabe_geteilt.sql",
    "20261128130000_tagesbericht_glocke_erneut.sql",
    "20261128140000_tagesbericht_ablauf_archiv.sql",
    "20261128150000_tagesbericht_anhang_dsgvo.sql",
    "20261128160000_tagesbericht_auftrag_leitung_eigene.sql",
    "20261128180000_kraftstoff_beleg_ablehnen.sql",
    "20261128210000_ln_ma_eingang_glocke.sql",
    "20261128230000_bestaetigung_erinnerung_nur_aktive.sql",
    "20261128250000_lohn_umbenennen_mois_clos_empreinte.sql",
    "20261128260000_srv_stammdaten_austritte_ma_ohne_satz.sql",
    "20261128270000_fahrgemeinschaft_homonym_kein_namensrueckfall.sql",
    "20261128280000_material_teilannahme_fehlt_tuer.sql",
    "20261128300000_tagesbericht_anhang_loeschen.sql",
    "20261128301000_tagesbericht_hinweis_textfassung5.sql",
    "20261128400000_kraftstoff_ablehnung_einsatzleitung_maske.sql",
    "20261128400100_kraftstoff_einsatzleitung_maske_notiz_teil.sql",
    "20261128400200_kraftstoff_beleg_teilannahme.sql",
    "20261128410000_tagesbericht_loeschauftraege_versuche.sql",
    "20261128411000_tagesbericht_loeschprotokoll_ohne_person.sql",
    "20261128412000_ln_ma_eingang_glocke_intern.sql",
    "20261128413000_tagesbericht_hinweis_textfassung5_korrektur.sql",
    "20261128420000_urlaub_hausfeiertage_lesen.sql",
    "20261128430000_tagesbericht_auto_erinnerung.sql",
    "20261128900100_netz_ablauf_aufgabe_anker.sql",
    "20261128900200_netz_draht_entscheidungen.sql",
    "20261128900300_netz_vorschlaege.sql", "20261128900400_netz_d2_fuhrpark.sql", "20261128900500_netz_d2_rechnung.sql",
    "20261128900600_netz_d2_verwaltung.sql", "20261128900700_netz_d2_projektierung.sql", "20261128900800_netz_d2_plan.sql",
  // C1 (17.12) : + 300000 (SIGNALE) et 400000–400200 (ADAPT-JUMEAU-2), posées après D1 ; ajout de liste, assertion inchangée.
  // C3 (17.12) : + 100900 (FIX-VITESSE, work_mem des Dokumente), posée après D1 ; ajout de liste, assertion inchangée.
  // C7 (17.12) : + 20261217200000…  (FIX-PROFILS), posées après D1 ; ajout de liste, assertion inchangée.
  // B LOT 53 (18.12) : + 202000, 202100 (AUTO-MAX, posées en prod) et 202200 (delta), après 201600 ; ajout de liste, assertion inchangée.
  // I143 (19.12, reprise de a6f77b358c sur la tête n) : + 20261219610000 (fix:rollen_recht_1219, b2872c8f52) ; ajout de liste, assertion inchangée.
  // K-R9 (compte 3, 19.12) : + 20261219680000_v2_lektion (concept:v2_lernen_1219, écrite seulement) ; ajout de liste, assertion inchangée.
  //   // Z1 fusion (13.12) : + HF2 121300 zwilling_nur_hauptprofil — union triée   // Z1 fusion (13.12) : + 20261213600200_n1_tankbeleg_doppel_vorpruefen.sql, 20261213600300_n1_zwilling_lesen_schneller.sql — ajout trié   // Z1 fusion (13.12) : + 170000 zwilling_concept_reste (C-reste) — union triée   // Z1 fusion (13.12) : + N5 114400, 500100…500700 — union triée   // Z1 fusion (13.12) : + J3 153000 josan_voll_messung_baustelle — union triée   // Z1 fusion (13.12) : + 110700 audit_fix_arbzg_gesperrt (renommée de 110000) — ajout trié   // Z1 fusion (13.12) : + N3 200000…200300 — union triée   // Z1 fusion (13.12) : + 110500 zwilling_ausfall (fix1, renommée de 110000 : même horodatage que la migration de fix3)   // Z1 fusion (13.12) : + 140000 zwilling_leitstand_voll (fix2) et 600100 n1_netz_eingaben_klar (N1) — ajout trié   // Z1 fix 4 (13.12) : + 120000 zwilling_alle_sinne — ajout trié   // Z1 (13.12) correctif audit : + 110000 zwilling_katalog_ueberall — ajout trié   // Z1 (13.12) : + les six migrations du Zwilling (030000, 050000, 060000, 080000, 090000, 100000) — ajout trié, hors du monde   // MOTIF train-1208d : + 011700, 013200, 014700, 023000, 025500, 026000, 026100, 120000 (lots du train) — ajout trié   // M3-P3 (07.12) lot 3 : + 20261207120700 netz_profil_verteilung — ajout trié   // PROFIL (06.12) lot 1 : + 20261206120500 netz_profil_empfang — ajout trié   // M40-W2 (06.12) kunde_stufe3 : + 20261206110300 netz_kunde_stufe3_rechnung — ajout trié   // M10-L (06.12) mission 21 : + 20261206100500 et 20261206100700 (Lexoffice T3, T5) — ajout trié   // M40-P8 (06.12) S80 objet stable : + 20261206100000 netz_s80_objet_stable — ajout trié   // M40-I7B (05.12) int7-bis : refusion sur l'int6 finale — union triée sans doublon des deux côtés (179 int7, 173 int6 → 180)   // M40-I7 (05.12) intégration 7 : + 202210, 202220 (lot T6a-bis) et 202100…202140 (lot T15-bis) — union triée des deux côtés   // M40-T15C (04.12) lot T15-bis : + 202110 netz_signale_server_plan_s57, 202120 netz_signale_server_plan_s90, 202130 netz_signale_server_plan_s70 et 202140 netz_signale_server_plan_s80 — ajouts triés   // M40-T15B (04.12) lot T15-bis : + 202100 netz_signale_server_plan — ajout trié   // M9 (05.12) int7 : fusion de la prod 4673c252db (train24) — union triée sans doublon (180 int7, 173 prod → 196) ; commentaire de la prod :   // M9 (05.12) int7 : fusion de l'int6 finale 08003c70d5 (+ 101300 D78) — union triée sans doublon (196 int7, 189 int6 → 197)   // M9 (05.12) int7 : fusion de la prod 9a974c34a3 (train25) — union triée sans doublon (197 int7, 173 prod → 197)   // M9 (05.12) int7 : fusion de l'int6 f7dcc0fc8d (GO K1) — union triée sans doublon (197 int7, 190 int6 → 197)   // M40-P8 (05.12) D78 : + 20261205101300 (int6, après le lot 2 de M12) — ajout trié   // M10-A16c (04.12) intégration 6 : + 200800 (lot t6b) — ajout trié   // M10-A16c (04.12) intégration 6 : + 201990 (T1-greffe) — ajout trié   // M10-A16c (04.12) intégration 6 : + 200300, 200310, 200320 (lot T14) — ajout trié   // M10-A16 (04.12) intégration 6 : + 201300 netz_d2_fuehrerschein (lot T15) — ajout trié   // M10-A16 (04.12) intégration 6 : + 201970 netz_geld_stufe_setzen (décision 28) — ajout trié   // M10-A16 (04.12) intégration 6 : + 201000 netz_schritt_steuerung (lot T8) — ajout trié   // M10-A16 (04.12) intégration 6 : + 200700 netz_signal_regler (lot T6a) et 201960 fuhrpark_signal_regler_waechter (décision 45) — ajouts triés   // M10-A16 (04.12) intégration 6 : + 201320 netz_verantwortung (lot T17) et 201950 netz_verantwortung_motor (ses 3 lignes du moteur, intégration) — ajouts triés   // M10-A16 (04.12) intégration 6 : + 200900 netz_funktion_last (lot T7, objets neufs seulement) — ajout trié, sans doublon   // M10-A16b (04.12) intégration 6 : + 200500 netz_verteilung (lot T16) et 201980 (décision 71) ; + 201910 (A1b, intégration 5) ; + 200600 (T3) — union triée des deux côtés, 20261204300000 une seule fois (condition 7)   // M40-R17 (05.12) Mein digitaler Zwilling : + 20261205112300 tagesbericht_mein_zwilling, fusion de la prod e3873c04c0 (train22) : union des deux listes, trié   // M12 (05.12) lot 3 : + 100930/100940 (D10 30/7, D9 ziel), triés ; fusion de la prod 2a6dfe85c4 (train21)   // M3 (05.12) train23 : fusion de la prod e3873c04c0 (train22) — union triée sans doublon (170 lot 3, 169 prod → 171)   // M3 (05.12) train24 : Mein Zwilling 8425b97434 + fusion M9/prod c42d1bb9e2 — union triée sans doublon (170 Mein Zwilling, 171 prod → 172)   // M40-NZ (05.12) lot ADMIN : fusion de la prod train21 2a6dfe85c4 — union triée sans doublon (169 ADMIN, 168 train21 → 169)   // M40-NZ (05.12) lot ADMIN : fusion de la prod train20 c64e02ad4e — union triée sans doublon (161 ADMIN, 168 train20 → 169)   // M40-NZ (05.12) lot ADMIN : + 20261205102200 zwilling_admin_voll — ajout trié   // M40-NZ (05.12) lot ADMIN : base = train19 + lots 29 et 32 — union triée sans doublon (158 train19, 159 lots 29+32 → 160)   // M3 (05.12) train24 : fusion du lot Admin 9544f12474 (102200, déjà en prod) — union triée sans doublon (172 train24, 169 Admin → 173)   // M3 (05.12) train25 : fusion de B f26d8c94d6 — union triée sans doublon (173 train25, 169 B → 173)   // M13 (05.12) fusion du lot 29-bis 6edf9df64a (prod 101100) : union des deux listes, trié   // M13 (05.12) fusion de la prod 9e6fed5808 (train19) : + 20261205100000 material_bestand_1064_inhalt, union des deux listes, trié   // M13 (05.12) fusion de la prod c64e02ad4e (train20) : union des deux listes, trié   // M40-NZ (05.12) lot 29-bis : fusion de la prod train20 c64e02ad4e — union triée sans doublon (161 29-bis, 168 train20 → 169)   // M40-NZ (05.12) lot 29-bis : fusion de la prod train19 9e6fed5808 — union triée sans doublon (160 29-bis, 158 train19 → 161)   // M40-NZ (05.12) lot 29-bis : fusion de la prod 0c3bbd76e0 (lot 32) — union triée sans doublon (159 29-bis, 159 prod → 160)   // M40-NZ (05.12) lot 29-bis : + 20261205101100 netz_steuerung_zurueck_garde_bis — ajout trié   // M12 (05.12) lot 2 : fusion de la prod (100700, 100800) — union des deux listes, triée (100000…100500 avant 100700) ; + 100900/100910/100920 (D7, D8, D10), triés   // M40-P8 (05.12, accord de M3 10:35Z) : + 202010, 202020, 202030 (intégration C, jamais ajoutées) — ajout trié   // M40-NZ (05.12) lot 29 : + 20261205100700 netz_steuerung_zurueck_garde — ajout trié   // M40-P5 (05.12) fusion de la prod b00df8f9fd : + 400000 lnb_ansicht_projekte (lnb voit projekte), union des deux listes, trié   // M10-A1 (04.12) intégration 4 : + 200100…200150 (lots T4+T5, absents de la liste sur leur branche), 201900 netz_eskalation_deckel (plafond G2) et 300000 ln_mail_adressen_ok_revoke (OF-2 de la prod ecb654f141, absent de la liste EN PROD : banc rouge sur la prod nue) — ajouts triés, aucune assertion retirée ; 200010 netz_zwilling_verlauf_g2_t0 (verlauf = corps G2 + ligne T0), trié ; listes G2 / T2 / T0 fusionnées par numéro (200000 netz_geld_stufe1 du lot T0)   // M10 (04.12) lot G2 : 100050 netz_eskalation, trié   // M10 (04.12) lot T2 : démarreurs visibles au serveur (une fonction de sorte, deux groupes D2, le moteur redéfini sous clés), trié   // M9 (03.12) OF-1 Offenbach : deux colonnes nulles sur projekte + garde Leitung sur state:projekte, trié après 000300   // M9 (03.12) netz-qv : la liste des propositions filtrée par profil (clé AUS : à l octet), trié après 000900   // M9 (02.12) netz-vorschlaege-folgen : colonnes + CHECK élargi + objets neufs, trié après 000800   // M9 (02.12) netz-echt-alles-woerter : netz_echt_alles_lohnwort redéfinie seule (000530), triée après 000520   // M9 (02.12) lexoffice-schluessel-app : fonctions neuves seulement (clé API au Vault), trié   // M9 (02.12) netz-cockpit-1202 r2 : netz_echt_fortsetzen, une fonction neuve, trié après 000520   // M9 (02.12) netz-echt-alles : la décision « tous les Abläufe », la paie à 1 (hier : sans)   // M9 (02.12) netz-echt-anwenden R2–R4 : une fonction neuve, trois redéfinies, trié   // M9 (02.12) netz-echt-anwenden : la décision écrite (table, colonnes, fonctions neuves + 3 redéfinies), après 000480   // M9 (02.12) netz-perf : index, lectures à sortie identique, passage en tranches (clé netz:perf_1202), trié entre 000100 et 000480   // M9 (02.12) netz-schutz-erweitert : netz_motor_schutz redéfinie + netz_schutz_liste neuve, après 000100 (hier : sans)   // M9 (02.12) netz-qe-saisie : la fiche Q-E par code, objets neufs seulement (hier : rien)   // M9 (01.12) lexoffice-tankbeleg : file + déclencheur sur le miroir + tic + édition (005100/005110/005120/005130/005140/005150), objets neufs seulement, après 005010   // M9 (01.12) kraftstoff-mehrere-belege : garde des Teilbelege, objets neufs seulement, trié   // M9 (01.12) netz-leitung-entscheid : écran de décision de la Leitung, objets neufs seulement, trié   // M9 (01.12) netz-steuerung-6 : réserves M3 (1)–(3), fonctions redéfinies + une neuve, trié   // M9 policies-initplan (01.12) : 3 policies en InitPlan, trié   // train62 : 021146d428, trié   // train62 : 10603f7948, trié   // M9 Gesprächstermin 3 (01.12) : cloche au décideur + plafond 5, trié   // M9 G4 suite (01.12) : glocke_uebernehmen sous la garde 1064, trié   // M9 C41 suite 2 (01.12) : retrait immédiat de la cloche d'une remise stornée, trié   // M9 C41 suite (30.11) : storno PSA, colonnes neuves + tick redéfini, trié   // vague 4 G3 (30.11) : 197000 rappel serveur des Planungsfälle offen   // vague 3 F2 (30.11) : 194000 Widerruf, 194100 Material-Rückgabe serveur   // M9 C41 (30.11) : remise PSA + signature, objets neufs seulement   // NETZ 1c et D2 (M9 28.11)   // train18 (audit 28.11)   // M9 point 6 (lecture des noms) : hors du monde, rien pour D   // M9 (01.12) netz-steuerung-5 : condition (a) de M3, colonnes + RPC redéfinies, trié   // M9 (01.12) netz-steuerung-4 : réserves M3 (1)–(8), fonctions redéfinies + objets neufs, trié   // M9 (01.12) netz-motor-3 : réserves M3 A–H, fonctions redéfinies + deux colonnes, trié   // M9 (01.12) : le moteur du réseau côté serveur, objets neufs + liste des propositions redéfinie, trié   // M40-NZ (05.12) lot 32 : + 20261205100800 netz_steuerung_anwenden_zu — ajout trié   // M3-P2 (07.12) lot 2 : + 20261207070500 netz_profil_teile — ajout trié   // M3-NE (08.12) : + 20261208010500 (faits de fin, repose ticken et ausfuehren après 20261207070500 et exige 20261207210500) — ajout de liste   // MESURE (13.12) : + 630000…630900 zwilling_messung_* — union triée avec HF2 (670000, 670100)   // Z1 HOTFIX 5 (13.12) : + 680000 konten_hotfix_akte_verknuepfen — ajout trié, hors du monde   // Z1 fusion (13.12) : + HF4 690000 zwilling_eine_verteilung — ajout trié   // N1 (13.12) : + 695100 n1_glocke_hauptprofil_einmal — ajout trié   // N1 (13.12) : + 620100 n1_eine_hand_regler_einmal, + 620200 n1_motor_schalter_einmal — union triée (fusion N1 × MESURE)   // Z1 N3 (13.12) Q2 reste : + 660700 n3_traeger_ohne_recht — ajout trié   // Z1 N3 (13.12) Q2 reste : + 660000 n3_prognose_ist — ajout trié   // Z1 N3 (13.12) fusion : union triée sans doublon des deux côtés   // Z1 Q7b-3 (13.12) : + 20261213650300 zwilling_kette_woche_mahnen — ajout trié, hors du monde   // Z1 Q7c (13.12) : + 20261213650200 q7c_messung_haerten, 20261213720000 q7c_search_path_hf2_hf5 — ajout trié, hors du monde (720000 : renommée de 690000, pris par HF4)   // Z1 Q7b (13.12) : + 20261213650100 q7b_messung_nur_server_leitung — ajout trié, hors du monde   // Z1 Q7b (13.12) : + 20261213650000 q7b_client_fehler_search_path — ajout trié, hors du monde   // Z1 Q7d (13.12) : + 20261213720200 q7d_messung_stand_verbandbuch — ajout trié   // Z1 Q7d (13.12) : + 20261213720100 q7d_fakt_stunden_verlauf — ajout trié, hors du monde   // Z1 N3 (13.12) Q2 reste : + 660900 n3_engpass_traeger — ajout trié   // HF3 (13.12) : fusion de z1/mesure-1213 c6c82792fd — union triée des deux côtés   // HF3 (13.12) : + 640700 q6_szenario_uebernehmen — ajout trié   // Z1 F5b (13.12) : + 710000 zwilling_vorhersage_schliessen — ajout trié   // N4 (13.12) : + 730000 n4_zwilling_objekt_material (ligne 189) — ajout trié   // Z1 fusion (13.12) : + t7 627100 q5_t7_szenario_genau — ajout trié   // HF3 (13.12) : fusion de z1/n3-circuits-1213 04b65f2301 — union triée des deux côtés   // HF3 (13.12) : + 730300 q6_annehmen_t7 (arbitrage Z1) — ajout trié   // Z1 N3 (13.12) A5 : + 661000 n3_ereignis_start — ajout trié   // Z1 N3 (13.12) fusion t7 : + 627100 q5_t7_szenario_genau (branche z1/rouge-t7-1213) — ajout trié   // N1 (13.12) : + 696000 n1_netz_traeger_verteilung — ajout trié   // N1 (13.12) : + 696100 n1_waechter_schutz_einmal — ajout trié   // Z1 Q7e (13.12) : + 20261213720300 — ajout trié   // Z1 Q7f (13.12) : + 20261213720400 — ajout trié   // N1 (13.12) : + 620100 n1_eine_hand_regler_einmal — ajout trié   // N1 (13.12) : + 620200 n1_motor_schalter_einmal — ajout trié   // N1 (13.12) : + 696200 n1_eskalation_katalog — ajout trié   // N1 (13.12) : + 696150 n1_verteilung_an_zurueck — union triée (fusion A6 × w4)   // N1 (13.12) : + 696300 n1_kanaele_konto_inaktiv — union triée   // N4 (13.12) : + 730700 n4_zwilling_ereignis_n3_material (correctif t6 : corps de N3 661000 + material) — ajout trié   // Z1 Q2 ligne 68 (13.12) : + 731200 q2_frist_rejeu — ajout trié, hors du monde   // Z1 Q2 ligne 80 (13.12) : + 730200 q2_kette_woche_wer_wann (« par qui, quand ») — ajout trié, hors du monde   // Z1 HF1 ligne 11 (13.12) : + 730500 zwilling_echtzeit — ajout trié // Z1 HF1 ligne 13 (13.12) : + 736100 zwilling_profilziel_soll — ajout trié   // HF3 (13.12) : + 730300 q6_annehmen_t7 (arbitrage Z1), 730400 q6_weitere_uebernehmen — ajout trié   // + 700000 f2b_leitstand (fusion z1/f2b-leitstand-1213, arbitrage Z1)   // Z1 N3 (13.12) lignes 19/94 : + 731400 n3_krank_ausfall — ajout trié   // Z1 N3 (13.12) fusion HF2 (z1/hotfix-profil-1213) : + 670000, 670100 zwilling_nur_hauptprofil_{glocke,kanaele} — union triée   // Z1 Q7w (13.12) : + 20261213720500 — ajout trié   // Z1 Q7w (13.12) : + 20261213750000 — ajout trié   // Z1 F5b (13.12) : + 740200 zwilling_band_eine_hand — ajout trié   // Z1 F5b (13.12) : + 740400 zwilling_band_eine_hand — ajout trié   // Z1 F5b (13.12) : + 740500 zwilling_band_ln_anfordern   // Z1 F5b (13.12) : + 740400 zwilling_band_eine_hand — union triée avec la fusion 71c11dfa94   // Z1 L7 pose 3 (13.12) : + 760000 l7_frist_rejeu (731200 posée avec la pose 2 ; L7 en migration neuve) — ajout trié   // Z1 A5 (13.12) : + 775000 zwilling_stufe5 — ajout trié   // Z1 (14.12) : + 110000 stufe5_cle_une_fois (la clé stufe5 une fois par instruction) — ajout trié   // DOK (14.12) : + 20261214100000 projekt_dokumentation (table et RPC neuves, rien pour D) — ajout trié   // Z1 AUTO-1214 (14.12) : + 120000 autopilot_meister, 120100 autopilot_netz, 120200 autopilot_autonomie — ajout trié   // AUTO-GELD (14.12) : + 160000 geld_autopilot_lexoffice, 160100 geld_autopilot_lot2 — ajout trié   // AUTO-GELD HOTFIX (14.12) : + 161000 hotfix_lexoffice_vorschau — union triée   // AUTO-KOMM (14.12) : + 190000 komm_autopilot_1214 (Kommunikation von allein, sous autopilot:komm_1214) — ajout trié
    "20261129900100_netz_lage_ohne_titel.sql", "20261129900200_netz_d2_tuev.sql", "20261129900300_netz_g6_fuhrpark.sql", "20261129900400_netz_g6_rechnung.sql", "20261129900500_netz_g6_verwaltung.sql", "20261129900600_netz_g6_projektierung.sql", "20261129900700_netz_stand.sql", "20261129900800_netz_ziffern_fuhrpark.sql", "20261129900900_netz_ziffern_rechnung.sql", "20261129901000_netz_ziffern_verwaltung.sql", "20261129901100_netz_ziffern_projektierung.sql", "20261129901200_netz_d2_rueckgabe_mangel.sql", "20261129901300_netz_g9_mangel.sql", "20261129901400_netz_g10_mangel.sql", "20261129901500_netz_g11_mangel.sql", "20261129901600_kraftstoff_beleg_klassen.sql", "20261129901700_kraftstoff_beleg_stellvertretend_berliner_tag.sql", "20261129901800_hf_b6_woche_gesendet_per_zellname.sql", "20261129950000_hf_bestaetigung_vorbei_neue_fassung.sql", "20261129960000_hf_b6bis_woche_gesendet_per_maid.sql", "20261129960100_hf_b6bis_wkarte_maid_schluessel.sql", "20261129960200_hf_b6bis_kvs_wa_ohne_maid.sql", "20261129960300_hf_b6bis_kvs_wa_paritaet_ohne_maid.sql", "20261130010000_hf_glocke_an_zentral.sql", "20261130020000_fuhrpark_tuev_server_tick.sql", "20261130030000_perf_timeouts.sql", "20261130040000_client_fehler_zaehler.sql", "20261130050000_antraege_form_zeitmeldung_typen.sql", "20261130101000_l1_abgelehnt_ohne_ersatz.sql", "20261130110000_l2_fristen_glocken_server.sql", "20261130120000_projektierung_vier_augen_server.sql", "20261130121000_l3_klaerung_fristen_glocken.sql", "20261130122000_projektierung_vier_augen_kopie_text.sql", "20261130130000_l7_anforderung_beleg_pflicht.sql", "20261130131000_l7_aufgabe_eskalation_server.sql", "20261130132000_l7_rappels_vertagung_aushang.sql", "20261130133000_l7_eskalation_keine_auferstehung.sql", "20261130140000_papierkorb_zeitbefund_monat_zu.sql", "20261130160000_fuhrpark_protokoll_pflicht_server.sql", "20261130160100_fuhrpark_fuehrerschein_server_tick.sql", "20261130160200_arbeitsunfall_bearbeitung.sql", "20261130161000_ks_beleg_mahnung_paritaet.sql", "20261130161100_waechter_passation_ks_uk_bedarf.sql", "20261130161200_fuhrpark_versicherung_und_leitung_erinnerung.sql", "20261130161300_unterkunft_kaution_lohn_entscheid.sql", "20261130161400_fuhrpark_pflicht_upsert_widerruf.sql", "20261130170000_abwesenheit_au_fehlt_server.sql", "20261130170100_abwesenheit_au_fehlt_cron.sql", "20261130170200_psa_ausgabe_signatur.sql", "20261130170210_psa_ausgabe_cron.sql", "20261130170300_gespraech_termin_ma.sql", "20261130180000_hf_b6bis_kv_tabellen_lesen_maid.sql", "20261130190000_ma_qualis_fileid_eigene_datei.sql", "20261130191000_f1_au_fehlt_sortie_geurteilt.sql", "20261130192000_f1_meneurs_keine_auferstehung.sql", "20261130193000_f1_eskalation_traeger.sql", "20261130194000_fuhrpark_widerruf_nur_vorhalter.sql", "20261130194100_material_rueckgabe_server.sql", "20261130195000_ma_ln_fileid_eigene_datei.sql", "20261130196000_ma_ln_bedingung3_zitiert.sql", "20261130196100_eskalation_ab_uebergabe.sql", "20261130196200_fuhrpark_tuev_sperre_server.sql", "20261130196300_material_rueckgabe_gepackte_wochen.sql", "20261130197000_planungsfall_offen_erinnerung.sql", "20261130198000_g4_meneurs_garde_1064.sql", "20261130198100_g4_widerruf_letztes_protokoll.sql", "20261130198200_g4_eskalation_episode.sql", "20261130198300_g4_uebergabe_am_garde.sql", "20261130198400_g4_tuev_periode_bearbeiten.sql", "20261130198500_g4_ln_dateien_bedingung3.sql", "20261130198600_g4fix_glocke_neues_senden.sql", "20261130198700_g4fix_uebergabe_am_neutralisieren.sql", "20261130230300_team_tausch_archiviert.sql", "20261130235100_gespraech_termin_2.sql", "20261130235200_psa_ausgabe_storno.sql", "20261201000100_psa_storno_glocke_sofort.sql", "20261201000200_gespraech_termin_3.sql", "20261201000300_glocke_uebernehmen_1064.sql", "20261201001000_netz_motor_grund.sql", "20261201001100_netz_motor_lauf.sql", "20261201001200_netz_motor_vorschlaege_lesen.sql", "20261201001300_netz_motor_schutz_stufen.sql", "20261201001400_netz_motor_lauf_reserven.sql", "20261201001500_netz_motor_schutz_einstellungen_3.sql", "20261201001600_netz_motor_lauf_reserven_3.sql", "20261201002000_netz_leitstand.sql", "20261201003000_netz_zwilling_verlauf.sql", "20261201003100_netz_steuerung.sql", "20261201003200_netz_steuerung_tor.sql", "20261201003300_netz_zwilling_verlauf_2.sql", "20261201003400_netz_steuerung_4.sql", "20261201003500_netz_motor_schutz_4.sql", "20261201003600_netz_motor_lauf_4.sql", "20261201003700_netz_steuerung_5.sql", "20261201003800_policies_initplan_1201.sql", "20261201003900_netz_steuerung_6.sql", "20261201004000_netz_motor_lauf_6.sql", "20261201004100_netz_testmodus_freigabe.sql", "20261201004200_netz_leitung_entscheid.sql", "20261201005000_kraftstoff_mehrere_belege.sql", "20261201005010_kraftstoff_mehrere_belege_schnell.sql", "20261201005100_kraftstoff_lexoffice_tankbeleg.sql", "20261201005110_kraftstoff_lexoffice_cron.sql", "20261201005120_kraftstoff_lexoffice_bearbeiten.sql", "20261201005130_kraftstoff_lexoffice_rueckzug.sql", "20261201005140_kraftstoff_lexoffice_revue.sql", "20261201005150_kraftstoff_lexoffice_uebernahme.sql", "20261202000100_netz_qe_saisie.sql", "20261202000300_netz_perf_indizes.sql", "20261202000310_netz_perf_lesen.sql", "20261202000400_netz_perf_lauf.sql", "20261202000480_netz_schutz_erweitert.sql", "20261202000500_netz_echt_anwenden.sql", "20261202000510_netz_echt_anwenden_2.sql", "20261202000520_netz_echt_alles.sql", "20261202000530_netz_echt_alles_woerter.sql", "20261202000700_lexoffice_schluessel_app.sql", "20261202000800_netz_echt_fortsetzen.sql", "20261202000900_netz_vorschlaege_folgen.sql", "20261203000050_netz_qv_vorschlaege.sql", "20261203000100_netz_messung.sql", "20261203000200_netz_qv_2.sql", "20261203000300_netz_messung_2.sql", "20261203000700_ln_projekt_buero.sql", "20261203001200_ln_mail.sql", "20261203001300_einladung_ms.sql", "20261203004130_netz_schutz_klassen_klasse.sql", "20261203004200_nachtrag_motiv_server.sql", "20261203004300_ln_nummer.sql", "20261203100000_netz_reglage.sql", "20261204000100_ln_nummer_journal.sql", "20261204001200_ln_mail_dienst.sql", "20261204100000_netz_signal_schwelle.sql", "20261204100010_netz_reglage_schutz_2.sql", "20261204100020_netz_reglage_schutz_3.sql", "20261204100030_netz_reglage_schutz_4.sql", "20261204100040_netz_reglage_schutz_5.sql", "20261204100050_netz_eskalation.sql", "20261204200000_netz_geld_stufe1.sql", "20261204200010_netz_zwilling_verlauf_g2_t0.sql", "20261204200100_fuhrpark_tuev_60_server.sql", "20261204200110_fuhrpark_fuehrerschein_60_server.sql", "20261204200120_fuhrpark_adac_frist.sql", "20261204200130_material_miete_ende_server.sql", "20261204200140_material_bestand_niedrig_server.sql", "20261204200150_netz_d2_material.sql", "20261204200200_netz_antrag_art.sql", "20261204200210_netz_kette_start_d2.sql", "20261204200220_netz_regel_server.sql", "20261204200230_netz_motor_t2.sql", "20261204200300_netz_paie_schritt.sql", "20261204200310_netz_kunde_stufe3.sql", "20261204200320_netz_stufe3_vorschlag.sql", "20261204200400_netz_schritt_ende.sql", "20261204200500_netz_verteilung.sql", "20261204200600_netz_signal_einmal.sql", "20261204200700_netz_signal_regler.sql", "20261204200800_netz_signal_kanal.sql", "20261204200900_netz_funktion_last.sql", "20261204201000_netz_schritt_steuerung.sql", "20261204201100_netz_cockpit_teil.sql", "20261204201110_netz_pause_fragt.sql", "20261204201300_netz_d2_fuehrerschein.sql", "20261204201320_netz_verantwortung.sql", "20261204201900_netz_eskalation_deckel.sql", "20261204201910_netz_eskalation_ablauf.sql", "20261204201950_netz_verantwortung_motor.sql", "20261204201960_fuhrpark_signal_regler_waechter.sql", "20261204201970_netz_geld_stufe_setzen.sql", "20261204201980_netz_verteilung_paie_vorsicht.sql", "20261204201990_netz_schritt_ende_greffe.sql", "20261204202010_ln_mail_verlauf_1204.sql", "20261204202020_ln_mail_signatur_1204.sql", "20261204202030_ln_nummer_geburt_rolle_1204.sql", "20261204202100_netz_signale_server_plan.sql", "20261204202110_netz_signale_server_plan_s57.sql", "20261204202120_netz_signale_server_plan_s90.sql", "20261204202130_netz_signale_server_plan_s70.sql", "20261204202140_netz_signale_server_plan_s80.sql", "20261204202210_netz_signal_regler_waechter_tage.sql", "20261204202220_netz_material_rueckgabe_lage.sql", "20261204300000_ln_mail_adressen_ok_revoke.sql", "20261204400000_lnb_ansicht_projekte.sql", "20261205100000_material_bestand_1064_inhalt.sql", "20261205100100_fuhrpark_adac_miete_sortie.sql", "20261205100200_fuhrpark_fs_datum.sql", "20261205100300_material_bestand_dispo_material.sql", "20261205100400_material_bestand_prio_rouvre.sql", "20261205100500_material_bestand_nachtruhe.sql", "20261205100700_netz_steuerung_zurueck_garde.sql", "20261205100800_netz_steuerung_anwenden_zu.sql", "20261205100900_fuhrpark_glocke_lot2_d7.sql", "20261205100910_fuhrpark_glocke_lot2_d8.sql", "20261205100920_fuhrpark_glocke_lot2_d10.sql", "20261205100930_fuhrpark_fristen_lot3_d10.sql", "20261205100940_material_miete_ziel_lot3.sql", "20261205101100_netz_steuerung_zurueck_garde_bis.sql", "20261205101300_fuhrpark_signal_regler_nach_lot2.sql", "20261205102200_zwilling_admin_voll.sql", "20261205112300_tagesbericht_mein_zwilling.sql", "20261206100000_netz_s80_objet_stable.sql", "20261206100500_kraftstoff_lexoffice_ersetzt_pruefen.sql", "20261206100700_kraftstoff_lexoffice_tick_trocken.sql", "20261206110300_netz_kunde_stufe3_rechnung.sql", "20261206120500_netz_profil_empfang.sql", "20261207070500_netz_profil_teile.sql", "20261207120700_netz_profil_verteilung.sql", "20261207210500_netz_schritt_profil.sql", "20261208000500_netz_teile_lohn_darf_audit.sql", "20261208000700_netz_profil_verteilung_v3.sql", "20261208003400_ln_offenbach_signal.sql", "20261208010200_uk_plan_kreis.sql", "20261208010500_netz_ende_fakten.sql", "20261208011700_nachtrag_terrain_nachweis.sql", "20261208013200_fuhrpark_abzug_entscheid_status.sql", "20261208014700_netz_vorschlag_eindeutig.sql", "20261208020500_netz_vorgang_eindeutig.sql", "20261208021000_netz_frist_mindest.sql", "20261208021500_zwilling_mein_profil_schritte.sql", "20261208022000_netz_dossier_frist_vorgaenger.sql", "20261208023000_netz_dossier_profil_aktuell.sql", "20261208025500_ln_digital_ohne_dokument_korrektur.sql", "20261208026000_konto_verknuepfung_reparieren.sql", "20261208026100_glocke_umleitung_konto_inaktiv.sql", "20261208030000_glocke_push_noetig.sql", "20261208032000_kraftstoff_lexoffice_schon_da.sql", "20261208033000_kraftstoff_lexoffice_streng.sql", "20261208034000_zwilling_mein_fokus.sql", "20261208034100_zwilling_mein_fokus_profil_aktiv.sql", "20261208034200_zwilling_meine_schritte_profil_aktiv.sql", "20261208120000_ln_audit_r9_dokument_angenommen.sql", "20261210100000_klassen_nachtrag_1207_1208.sql", "20261210110000_mehrleistungen_lese_rest.sql", "20261210110700_glocke_noetig_anon_zu.sql", "20261213030000_zwilling_katalog_verteilung.sql", "20261213050000_zwilling_ein_zustand.sql", "20261213060000_zwilling_soll.sql", "20261213080000_zwilling_ablauf_kontrolle.sql", "20261213090000_zwilling_regler.sql", "20261213100000_zwilling_schliessen.sql", "20261213110000_zwilling_katalog_ueberall.sql", "20261213110500_zwilling_ausfall.sql", "20261213110700_audit_fix_arbzg_gesperrt.sql", "20261213114400_zwilling_klassen_nachtrag.sql", "20261213120000_zwilling_alle_sinne.sql", "20261213121300_zwilling_nur_hauptprofil.sql", "20261213121310_zwilling_traeger_klassen_nachtrag.sql", "20261213122000_rouge_t4_alle_sinne_einmal.sql", "20261213140000_zwilling_leitstand_voll.sql", "20261213153000_josan_voll_messung_baustelle.sql", "20261213170000_zwilling_concept_reste.sql", "20261213200000_n3_lv_verbrauch_server.sql", "20261213200100_netz_n3_rechnung_eine_quelle.sql", "20261213200200_n3_bg_frist.sql", "20261213200300_n3_au_prioritaet.sql", "20261213200400_n3_fz_tuev_sortie.sql", "20261213200500_n3_ks_badge.sql", "20261213200600_n3_ln_kw_fehlt_alle.sql", "20261213210000_q7_sicherheit.sql", "20261213210100_q7_glocke_eigene_kopie.sql", "20261213500100_n5_sicherung_schlank.sql", "20261213500200_n5_sperrregel_einmal.sql", "20261213500300_n5_waisen_vorfilter.sql", "20261213500400_n5_kv_zeilen_lesen_ordnung.sql", "20261213500500_n5_netz_und_auditrest_haerten.sql", "20261213500610_n5_zwilling_klassen_rest.sql", "20261213500700_n5_werksreset_geaendert_von_uuid.sql", "20261213600100_n1_netz_eingaben_klar.sql", "20261213600200_n1_tankbeleg_doppel_vorpruefen.sql", "20261213600300_n1_zwilling_lesen_schneller.sql", "20261213600400_n1_client_fehler_meldung.sql", "20261213610000_zwilling_nur_hauptprofil_ueberall.sql", "20261213620100_n1_eine_hand_regler_einmal.sql", "20261213620200_n1_motor_schalter_einmal.sql", "20261213627100_q5_t7_szenario_genau.sql", "20261213630000_zwilling_messung_alles.sql", "20261213630100_zwilling_messung_diagnose.sql", "20261213630200_zwilling_messung_au.sql", "20261213630300_zwilling_messung_schaden.sql", "20261213630310_zwilling_messung_unfall_verwaltung.sql", "20261213630320_zwilling_messung_unfall_qm.sql", "20261213630400_zwilling_messung_miete.sql", "20261213630500_zwilling_messung_unterkunft_leer.sql", "20261213630600_zwilling_messung_unterkunft_anpassung.sql", "20261213630700_zwilling_messung_fahrt_person.sql", "20261213630800_zwilling_messung_wirtschaft.sql", "20261213630900_zwilling_messung_vorschuss.sql", "20261213630950_zwilling_messung_notenpunkte.sql", "20261213631000_zwilling_messung_fakt_stunden.sql", "20261213631100_zwilling_messung_stand.sql", "20261213631200_zwilling_messung_notenpunkte_eine_quelle.sql", "20261213631300_zwilling_messung_anker_entscheid.sql", "20261213631400_zwilling_messung_system_daten.sql", "20261213631500_zwilling_messung_ln_stufen.sql", "20261213640100_q6_leitstand_spanne.sql", "20261213640200_q6_hebel_rejeu.sql", "20261213640300_q6_ersatz_motor.sql", "20261213640400_q6_vorausblick_fakten.sql", "20261213640500_q6_titulare.sql", "20261213640600_q6_hebel_vorschuss.sql", "20261213640700_q6_szenario_uebernehmen.sql", "20261213640800_q6_ereignis_simulation.sql", "20261213650000_q7b_client_fehler_search_path.sql", "20261213650100_q7b_messung_nur_server_leitung.sql", "20261213650200_q7c_messung_haerten.sql", "20261213650300_zwilling_kette_woche_mahnen.sql", "20261213660000_n3_prognose_ist.sql", "20261213660700_n3_traeger_ohne_recht.sql", "20261213660900_n3_engpass_traeger.sql", "20261213661000_n3_ereignis_start.sql", "20261213670000_zwilling_nur_hauptprofil_glocke.sql", "20261213670100_zwilling_nur_hauptprofil_kanaele.sql", "20261213680000_konten_hotfix_akte_verknuepfen.sql", "20261213690000_zwilling_eine_verteilung.sql", "20261213691000_zwilling_verteilung_sofort.sql", "20261213695100_n1_glocke_hauptprofil_einmal.sql", "20261213696000_n1_netz_traeger_verteilung.sql", "20261213696100_n1_waechter_schutz_einmal.sql", "20261213696150_n1_verteilung_an_zurueck.sql", "20261213696200_n1_eskalation_katalog.sql", "20261213696300_n1_kanaele_konto_inaktiv.sql", "20261213696400_n1_alle_sinne_einmal.sql", "20261213700000_zwilling_f2b_leitstand.sql", "20261213710000_zwilling_vorhersage_schliessen.sql", "20261213720000_q7c_search_path_hf2_hf5.sql", "20261213720100_q7d_fakt_stunden_verlauf.sql", "20261213720200_q7d_messung_stand_verbandbuch.sql", "20261213720300_q7e_vorhersage_garde_search_path.sql", "20261213720400_q7f_waechter_schutz_search_path.sql", "20261213730000_n4_zwilling_objekt_material.sql", "20261213730200_q2_kette_woche_wer_wann.sql", "20261213730300_q6_annehmen_t7.sql", "20261213730400_q6_weitere_uebernehmen.sql", "20261213730500_zwilling_echtzeit.sql", "20261213730600_q3_netz_wirkung.sql", "20261213730700_n4_zwilling_ereignis_n3_material.sql", "20261213730800_team_unterweisung_offen_buero.sql", "20261213731000_q2_mein_zwilling_profil.sql", "20261213731200_q2_frist_rejeu.sql", "20261213731400_n3_krank_ausfall.sql", "20261213736100_zwilling_profilziel_soll.sql", "20261213740100_zwilling_q1_glocke_anker.sql", "20261213740200_zwilling_q1_soll_garde.sql", "20261213740400_zwilling_band_eine_hand.sql", "20261213740500_zwilling_band_ln_anfordern.sql", "20261213750000_q7w_search_path_rest.sql", "20261213760000_l7_frist_rejeu.sql", "20261213775000_zwilling_stufe5.sql", "20261214100000_projekt_dokumentation.sql", "20261214110000_stufe5_cle_une_fois.sql", "20261214120000_autopilot_meister.sql", "20261214120100_autopilot_netz.sql", "20261214120200_autopilot_autonomie.sql", "20261214120300_autopilot_mein_zwilling.sql", "20261214120400_autopilot_lecteur.sql", "20261214120500_autopilot_glocken.sql", "20261214120600_autopilot_je_bereich.sql", "20261214120700_autopilot_nk_netz.sql", "20261214120800_regler_schnell.sql", "20261214120900_netz_wortliste_schnell.sql", "20261214121000_netz_schutz_einmal.sql", "20261214121100_netz_woerter_schnell.sql", "20261214130000_autopilot_planung.sql", "20261214130100_autopilot_planung_tausch.sql", "20261214140000_autopilot_terrain.sql", "20261214140100_autopilot_terrain_lot2.sql", "20261214160000_geld_autopilot_lexoffice.sql", "20261214160100_geld_autopilot_lot2.sql", "20261214160200_geld_lexoffice_nie_automatisch.sql", "20261214161000_hotfix_lexoffice_vorschau.sql", "20261214170100_res_psa_netz.sql", "20261214180000_autopilot_verwaltung_sicherheitsrisiko.sql", "20261214180100_autopilot_verwaltung_nk_fristen.sql", "20261214180200_autopilot_verwaltung_dokument_anfordern.sql", "20261214190000_komm_autopilot_1214.sql", "20261214200000_zwilling_uploads_verbunden.sql", "20261215121500_chiffres_regler_autopilot_einmal.sql", "20261216100000_zwilling_echo_still.sql", "20261216100100_notifications_muster_index_purge.sql", "20261216100200_zwilling_regler_schnell.sql", "20261216100900_dokumente_work_mem.sql", "20261216110000_kette_historie_kw49_50_nullen.sql", "20261216110100_automatik_alle_bereiche.sql", "20261216110200_frist_eine_quelle.sql", "20261216300000_signale_v2.sql", "20261216400000_jumeau_katalog_1216.sql", "20261216400100_jumeau_nr_grenze.sql", "20261216400200_jumeau_meine_ablaeufe.sql", "20261217100000_zwilling_einheitlich_ensemble.sql", "20261217120000_vernetzung_stufe.sql", "20261217120100_vernetzung_leser.sql", "20261217120200_vernetzung_schutz_regler.sql", "20261217120300_vernetzung_kette.sql", "20261217120400_vernetzung_auftraege.sql", "20261217120500_vernetzung_wirkung.sql", "20261217120600_vernetzung_ereignis.sql", "20261217120700_vernetzung_luecken.sql", "20261217200000_fix_profile_sicht.sql", "20261217200100_fix_vertretung_vorschlag.sql", "20261217200200_fix_traeger_profil.sql", "20261217200300_fix_unterkunft_lesen.sql", "20261217200400_fix_eine_abwesenheit.sql", "20261217200500_fix_vertretung_recht.sql", "20261217200600_tabellen_klassen_1217.sql", "20261217200700_jumeau_nr_filter.sql", "20261217200800_jumeau_motor_ids.sql", "20261217200900_jumeau_meine_ablaeufe_kommentar.sql", "20261217201000_jumeau_katalog_angleich.sql", "20261217201100_jumeau_nr_filter_c14.sql", "20261217201200_signale_v2_plan_ablauf.sql", "20261217201300_tabellen_klassen_vernetzung.sql", "20261217201400_jumeau_katalog_waisen.sql", "20261217201500_signale_v2_verteilung.sql", "20261217201600_tagesbericht_erinnerung_buero.sql", "20261217201900_alt_ablaeufe_weg.sql", "20261217202000_auto_max.sql", "20261217202100_auto_max_katalog.sql", "20261217202200_auto_max_nachzug.sql", "20261217202300_vernetzung_paie.sql", "20261217202400_vernetzung_paie_setzen.sql", "20261217410000_c14_f2b_nur_service.sql", "20261217410100_c14_krank_datum.sql", "20261217410200_c14_hand_beweis.sql", "20261217420000_c19_sperre_folgt.sql", "20261217420100_c20_anon_rechte.sql", "20261218100000_c24_alt_weg_tor_rechte.sql", "20261218150000_v2_selbst_faelle.sql", "20261218160000_v2_selbst_faelle_2.sql", "20261218170000_v2_signal_marken.sql", "20261218200000_v2_ueberwachung.sql", "20261218450000_bereich_stopp.sql", "20261218460000_jumeau_katalog_vertretungrpc.sql", "20261218470000_abwesenheit_fremd_maid.sql", "20261218490000_v2_entscheidungsdossier.sql", "20261218500000_v2_ereignisse_r10.sql", "20261218510000_v2_buero_offen.sql", "20261218520000_v2_erinnerung_sofort_l3.sql", "20261218525000_v2_befund_l2.sql", "20261218530000_vernetzung_folgen_deutsch.sql", "20261218531000_v2_klassen_nachtrag.sql", "20261218540000_v2_dossier_wohnort.sql", "20261218540100_v2_dossier_messung.sql", "20261218540200_v2_dossier_vorpruefung.sql", "20261218540300_v2_ticks_datum_sicher.sql", "20261218550000_v2_dossier_zweiter.sql", "20261218560000_fix_403_rest.sql", "20261218570000_v2_dossier_zweiter_entscheider.sql", "20261218580000_selbst_rueckgaengig_version.sql", "20261218581000_vernetzung_rueckgaengig_reservieren.sql", "20261218590000_v2_dossier_zwei_tabs.sql", "20261218595000_v2_dossier_grund.sql", "20261218595100_v2_r10_schicht_offen_schliessen.sql", "20261218595200_v2_l2_konflikt_gedeckt.sql", "20261218595300_v2_ueberwachung_puls_gruppen.sql", "20261218595400_v2_signal_marken_serverzeit.sql", "20261218595600_zwilling_ereignis_frist_vorwaerts.sql", "20261218600000_projekte_deckel.sql", "20261219503600_v2_chat_ereignis.sql", "20261219506301_v2_erinnerung_version_server.sql", "20261219506321_n3_prognose_ist_ist_felder.sql", "20261219510000_exklusiv_ressource_a4.sql", "20261219540000_zwilling_fakt_fuer_mich.sql", "20261219550000_kv_a10_nk_leeres_objekt.sql", "20261219610000_rollen_recht_1219.sql", "20261219620000_zwilling_vertretung_bis.sql", "20261219640000_v2_kein_40001.sql", "20261219650000_selbst_recht_1219.sql", "20261219660000_selbst_eigene_1219.sql", "20261219670000_selbst_stopp_deckel_1219.sql", "20261219680000_v2_lektion.sql", "20261219681900_v2_signal_kreislauf_1219.sql", "20261219683100_v2_ein_ausfuehrer_1219.sql", "20261219684000_v2_messen_lesen_1219.sql", "20261219691900_v2_ueberwachung_server.sql", "20261219693000_v2_ln_ruecklauf.sql", "20261220060000_jumeau_katalog_lernen_d6.sql", "20261220700000_v2_pilot_passage_1220.sql", "20261220700100_v2_dossier_phasen_1220.sql", "20261220700200_v2_dossier_mehrere_auftraege_1220.sql", "20261220700300_v2_dossier_statistik_1220.sql", "20261220700400_v2_sicht_audit_1220.sql", "20261220700500_v2_praeferenzen_1220.sql", "20261220700600_v2_ja_veraltet_1220.sql", "20261221090000_klassen_nachtrag_1219.sql", "20261221900000_planspiel_eingestellt_real.sql", "20261221950000_autonomie_ohne_deckel_1221.sql", "20261222100000_perf_zwilling_satz_1221.sql", "20261222110000_perf_netz_wort_memo_1221.sql", "20261222120000_perf_autopilot_heute_1221.sql", "20261222122000_perf_zwilling_regler_lesen_1222.sql", "20261222123000_perf_plan_wochen_lesen_1222.sql", "20261222124000_vernetzung_d1_nachtrag_1222.sql", "20261222124100_auto_max_d1_nachtrag_1222.sql", "20261222124200_auto_max_p6_nachzug_1222.sql", "20261222125000_perf_zwilling_autonomie_lesen_1222.sql", "20261222125100_perf_zwilling_eine_hand_lesen_1222.sql", "20261222125200_perf_netz_schutz_wort_1222.sql", "20261222125300_perf_abwesenheit_einmal_1222.sql", "20261222125400_perf_zwilling_stufe5_1222.sql", "20261222125500_perf_schluessel_einmal_1222.sql", "20261222130100_vier_daten_basis_1220.sql", "20261222140000_v2_erinnerung_antwort_1222.sql", "20261222150000_rechte_je_baustelle_1222.sql", "20261222151000_lesejournal_1222.sql", "20261222152000_planspiel_lese_sicht_1223.sql", "20261222152100_planspiel_fassung_fakten_meine_1223.sql", "20261222160000_v2_erinnerung_empfaenger_1222.sql", "20261222160100_planspiel_fassung_fakten_1223.sql", "20261222170000_plan_regler_frist_wirkung_1222.sql", "20261222171000_plan_regler_bedingung_soll_1222.sql", "20261222175000_ersatz_schicht_ref_1222.sql", "20261222180700_autopilot_aussetzen_1222.sql", "20261222180710_planspiel_buendel_lesen_1223.sql", "20261222180720_autopilot_aussetzen_weg_1224.sql", "20261222181100_nachtrag_quelle_1223.sql", "20261222188000_planspiel_kom_lesen_1223.sql", "20261222188100_planspiel_prognose_datiert_1223.sql", "20261222188200_planspiel_zeit_lesen_1223.sql", "20261222188300_planspiel_prognose_datiert_klasse_1223.sql", "20261223005900_planspiel_fassung_1223.sql", "20261223010000_planspiel_signale_zahlen_1223.sql", "20261223011000_planspiel_gedaechtnis_zahlen_1223.sql", "20261223020000_planspiel_motoren_lesen_1223.sql", "20261223023000_planspiel_regler_zahlen_1223.sql", "20261223030000_v2_erinnerungen_zurueckgezogen_1223.sql", "20261223030100_v2_erinnerungen_wie_produktion_1224.sql", "20261223110000_planspiel_fassung_ablegen_1223.sql", "20261223120000_planspiel_fassung_je_konto_1223.sql", "20261223130000_zwilling_auftraege_schluessel_lesen_1223.sql", "20261223134000_v2_erinnerung_lauf_schnell_1223.sql", "20261223135000_waechter_ablauf_gemerkt_1223.sql", "20261223140000_zwilling_auftrag_pflege_1223.sql", "20261223141000_zwilling_niemand_ohne_person_1223.sql", "20261223142000_zwilling_stau_waechter_1223.sql", "20261223143000_zwilling_frist_und_altes_1223.sql", "20261223143100_zwilling_stau_pakete_1223.sql", "20261223143200_zwilling_meldungen_erledigt_1223.sql", "20261223144000_absage_einmal_je_person_1223.sql", "20261223144100_zuordnung_suchen_server_1223.sql", "20261223144200_zwilling_auskunft_alt_1223.sql", "20261223145000_cockpit_teil_ohne_funktion_leer_1223.sql", "20261223146000_zwilling_stiller_zeuge_1223.sql", "20261223146100_zwilling_stiller_zeuge_assistent_1223.sql", "20261223147000_abwesenheit_abgleich_server_1223.sql", "20261223147100_stufe4_server_lauf_1223.sql", "20261223147200_abwesenheit_abgleich_sammelglocke_1223.sql", "20261223147300_sammelmeldung_namen_1223.sql", "20261223147400_signale_erledigt_1223.sql", "20261223147500_signal_abgelaufen_1223.sql", "20261223147600_signale_faelle_zu_2_1223.sql", "20261223147700_signale_faelle_genau_1223.sql", "20261223147800_signal_antrag_alter_name_1223.sql", "20261223147900_notfall_nur_gelesen_1223.sql", "20261223652000_schutz_karte_gemerkt_1223.sql", "20261223149000_planspiel_fassung_alle_profile_1223.sql", "20261223655000_frist_wirkung_aus_200_1223.sql", "20261223149100_planspiel_alles_lesen_1_1223.sql", "20261223150000_buero_abwesenheit_fiche_1223.sql", "20261223150100_glocke_ziele_1223.sql", "20261223150200_ln_mail_absender_heute_1223.sql", "20261223150300_ziele_standard_1223.sql", "20261223150400_standardwerte_1223.sql", "20261223150500_literpreis_eine_stelle_1223.sql", "20261223150600_signiert_ma_sitzung_1223.sql", "20261223150800_stufe_loesen_1223.sql", "20261223152000_plansperre_haupt_1223.sql", "20261223651000_dok_ablauf_schnell_1223.sql", "20261223152100_ablauf_glocken_sperre_1223.sql", "20261223154000_planspiel_tagesberichte_kurz_1223.sql", "20261223156000_planspiel_alles_lesen_felder_1223.sql", "20261223158000_zwilling_plafonds_1223.sql", "20261223158100_unfall_alarm_direkt_1223.sql", "20261223158200_vertretung_hin_und_zurueck_1223.sql", "20261223158300_plafonds_serveur_hoch_1223.sql", "20261223158400_zwilling_fenster_serveur_1223.sql", "20261223180000_konzept_auftrag_daten_1222.sql", "20261223181000_jumeau_katalog_vertragsdaten.sql", "20261223200000_zwilling_schirm_socle.sql", "20261223201000_zwilling_schirm_mein.sql", "20261223202000_zwilling_schirm_steuerung.sql", "20261223203000_zwilling_schirm_entscheidungen.sql", "20261223204000_zwilling_schirm_ablaeufe.sql", "20261223205000_zwilling_auftrag_einmal.sql", "20261223206000_zwilling_stopp_netz.sql", "20261223207000_zwilling_schirm_fuer_dich.sql", "20261223208000_zwilling_schirm_pult.sql", "20261223209000_zwilling_schirm_echtzeit.sql", "20261223210000_zwilling_schirm_ablaeufe_mehr.sql", "20261223211000_zwilling_auftrag_unklar.sql", "20261223212000_zwilling_schirm_lage.sql", "20261223213000_zwilling_stopp_haelt.sql", "20261223300000_josan_dauerauftrag_voll_1223.sql", "20261223301000_josan_relais_voll_1223.sql", "20261223302000_josan_lauf_einmal_1223.sql", "20261223303000_josan_wachen_1223.sql", "20261223304000_josan_wachen_fakten_1223.sql", "20261223305000_josan_stufe_zuweisen_1223.sql", "20261223306000_josan_ohne_konto_1223.sql", "20261223307000_josan_vertretung_gedeckt_1223.sql", "20261223308000_josan_ruf_1223.sql", "20261223360000_josan_konto_lesen_1223.sql", "20261223361000_josan_band_messung_1223.sql", "20261223410000_projektierung_vier_augen_einstellungen.sql", "20261223421000_projekte_auto_stufen.sql", "20261223422000_projekte_auto_los_stufe.sql", "20261223423000_projekte_auto_aushang_stufe.sql", "20261223440000_ln_mail_ja_und_ergebnis_1223.sql", "20261223450000_ln_postfach_zaehler_ohne_sakra_1223.sql", "20261223460000_lohn_feiertag_namen_1223.sql", "20261223462000_vernetzung_wer_hat_ja_gesagt.sql", "20261223500000_ln_fehlt_falsche_schliessen_1224.sql", "20261223520000_antraege_motiv_restfelder_1223.sql", "20261223520100_verlauf_antrag_motiv_1223.sql", "20261223520200_verlauf_antrag_motiv_rest_1223.sql", "20261223520300_verlauf_personendaten_ohne_wert_1223.sql", "20261223530000_glocke_ohne_konto_vertretung_1223.sql", "20261223540000_a5_glocke_privat_baustelle_1223.sql", "20261223540200_eskalation_dokument_nennt_1223.sql", "20261223540300_lesejournal_nacht_aus_1224.sql", "20261223540400_rechte_baustelle_spur_direkt_1224.sql", "20261223550001_material_verlust_einmal_1223.sql", "20261223560000_ma_status_nachmelden_1223.sql", "20261223561000_plan_da_1224.sql", "20261223600000_tagesbericht_voraus_zuruecknehmen.sql", "20261223620000_carte_ohne_kompression_1223.sql", "20261223621000_lesbar_plan_behalten_1223.sql", "20261223622000_kv_zeilen_lesen_ein_gang_1223.sql", "20261223623000_zwilling_fakten_melden_auf_einmal_1223.sql", "20261223624000_verlauf_hp_plan_behalten_1223.sql", "20261223625000_netz_schutz_memo_in_faechern_1223.sql", "20261223626000_autopilot_plan_behalten_1223.sql", "20261223628000_dossier_profil_einmal_1223.sql", "20261223629000_rollen_einmal_1223.sql", "20261223631000_netz_cockpit_teil_ohne_403_1223.sql", "20261223631100_netz_cockpit_teil_wie_produktion_1224.sql", "20261223632000_oeffnung_buendel_lesen_1223.sql", "20261223633000_verlauf_gezielt_ein_gang_1223.sql", "20261223634000_kenntnis_genommen_index_recht_1223.sql", "20261223635000_unterkunft_storno_rest_1223.sql", "20261223636000_netz_schutz_urteil_behalten_1223.sql", "20261223638000_dossier_lohn_einmal_1223.sql", "20261223639000_planbar_medizin_tranchen_1223.sql", "20261223640000_ma_schichten_index_1223.sql", "20261223641000_ma_plan_sicht_vorfilter_1223.sql", "20261223642000_netz_verlauf_traeger_einmal_1223.sql", "20261223643000_schritt_aufgaben_einmal_1223.sql", "20261223644000_index_doppelt_weg_1223.sql", "20261223645000_ln_signatur_konto_schnell_1223.sql", "20261223646000_dokumente_koepfe_nur_geaenderte_1223.sql", "20261223647000_waisen_nur_neues_1223.sql", "20261223648000_waechter_rechnung_gemerkt_1223.sql", "20261223649000_plan_fakten_gemerkt_1223.sql", "20261223650000_sicherung_altes_magasin_1223.sql", "20261223653000_heure_pleine_1223.sql", "20261223654000_conf2_version_schnell_1223.sql", "20261223656000_kvl_form_einmal_1223.sql", "20261223657000_dokumente_kaesten_index_1223.sql", "20261223659000_zwilling_steuerung_wartet_je_1224.sql", "20261223659100_planspiel_alles_lesen_schluessel_1223.sql", "20261223661000_planspiel_rechte_1223.sql", "20261223661100_planspiel_freigabe_1223.sql", "20261223658000_name_digitaler_zwilling_1224.sql", "20261223661200_planspiel_stopp_saetze_1223.sql", "20261223662000_zwilling_ja_nur_zustaendige_1223.sql", "20261223662100_zwilling_unklar_nur_zustaendige_1223.sql", "20261223662200_zwilling_rueckgaengig_nur_zustaendige_1223.sql", "20261223663000_verlauf_seite_brut_schnell_1223.sql", "20261223665000_fassung_platz_rollen_einmal_1224.sql", "20261223667000_planspiel_buendel_teile_1224.sql", "20261223668000_vertretungsplan_ein_gang_1224.sql", "20261223669000_autonomie_verlauf_nur_gemessene_1224.sql", "20261223670000_ma_wer_bin_ich_einmal_1224.sql", "20261223671000_ma_woche_nur_eine_sicht_1224.sql", "20261223672000_zwilling_medizin_filter_1223.sql", "20261223673100_z5_glocke_datum_deutsch_1223.sql", "20261223675000_zwilling_faelschlich_fehlt_medizin_1223.sql", "20261223676000_autonomie_ohne_deckel_einmal_1223.sql", "20261223677000_zwilling_tag_vorbei_1224.sql", "20261223678000_fix_403_zwei_lesungen_1224.sql", "20261223679000_zwilling_tag_vorbei_nachholen_1224.sql", "20261223680000_plansperre_haupt_je_person_1224.sql", "20261224000200_frist_kunde_1224.sql", "20261224000400_ketten_medizin_1224.sql", "20261224000500_adressen_gemeinsam_1224.sql", "20261224000600_lohn_auszahlung_1224.sql", "20261224001000_ln_mail_aus_koepfen_1224.sql", "20261224001100_lese_sicht_eine_zeile_1224.sql", "20261224001200_lese_sicht_ohne_werte_1224.sql", "20261224001300_index_und_uhr_wie_produktion_1224.sql", "20261224001400_tagesbericht_team_recht_je_person_1224.sql", "20261224001500_planspiel_zeit_tank_eine_frage_1224.sql", "20261224001600_stufe5_nur_verankerte_1224.sql", "20261224001900_dossier_phase_erste_note_1224.sql", "20261224003000_vorhersage_ab_erster_woche_1224.sql", "20261224003100_ketten_typ_unbekannt_1224.sql", "20261224003500_abwesenheit_nach_maid_1224.sql", "20261224003600_vorausblick_ab_erster_woche_1224.sql", "20261224003700_lohn_freigegeben_frage_1224.sql", "20261224003800_schwellen_vom_administrator_1224.sql", "20261224003900_netz_motor_ohne_obergrenze_1224.sql", "20261224004000_ln_kw_fehlt_abgelehnter_tag_1224.sql", "20261224004200_fuenf_tabellen_mit_klasse_1224.sql", "20261224004300_ablauf_schritt_an_traeger_1224.sql", "20261224004400_ablauf_schritt_teile_1224.sql", "20261224004500_traeger_recht_alle_profile_1224.sql", "20261224004600_msgs_schnell_1224.sql", "20261224004700_fakten_still_1224.sql", "20261224004800_spiegeln_ohne_lesung_1224.sql", "20261224004900_netz_spiegeln_ein_gang_1224.sql", "20261224005000_edge_grenzen_1224.sql", "20261224005100_glocke_einspringen_antwort_1224.sql", "20261224005200_rollen_einmal_1224.sql", "20261224005300_lesbar_ohne_umweg_1224.sql", "20261224005400_grosse_antwort_im_speicher_1224.sql", "20261224005500_falsche_alarme_dinge_1224.sql", "20261224005600_falsche_alarme_personen_1224.sql", "20261224005700_server_selbstheilung_1224.sql", "20261224005800_fehlalarme_ablaeufe_1224.sql", "20261224005900_sicherung_kommt_zurueck_1224.sql", "20261224006000_verlauf_seite_brut_fenster_1224.sql", "20261224006100_zwilling_nachpruefung_1224.sql", "20261224006200_plan_wochen_ein_text_1224.sql", "20261224006300_glocken_geregelt_1224.sql", "20261224006400_kv_politik_einmal_1224.sql", "20261224006500_realtime_politik_einmal_1224.sql", "20261224006600_kv_zeilen_neu_lesen_1224.sql", "20261224006700_zwilling_nachpruefung_genauer_1224.sql", "20261224006800_eskalation_profilname_1224.sql", "20261224006900_oeffnung_buendel_zeilen_1224.sql", "20261224007000_search_path_fixe_1224.sql", "20261224007100_glocken_rest_geregelt_1224.sql", "20261224007400_glocke_einspringen_vertretung_1224.sql", "20261224007600_ereignis_ausgang_1224.sql", "20261224008100_auftrag_typ_mit_regel_1224.sql", "20261224009200_lohnkosten_server_rechnen_1224.sql", "20261224008300_schritt_traeger_im_fakt_1224.sql"]   // C16 (17.12) : 201000/201100 sans le préfixe de chemin (les noms de migrationsListe), + 410000–410200 (C14), + 420000 (C19), + 420100 (C20) ; ajout de liste, assertion inchangée;   // Z1 fusion (13.12) : + HF2 121300 zwilling_nur_hauptprofil — union triée   // Z1 fusion (13.12) : + 20261213600200_n1_tankbeleg_doppel_vorpruefen.sql, 20261213600300_n1_zwilling_lesen_schneller.sql — ajout trié   // Z1 fusion (13.12) : + 170000 zwilling_concept_reste (C-reste) — union triée   // Z1 fusion (13.12) : + N5 114400, 500100…500700 — union triée   // Z1 fusion (13.12) : + J3 153000 josan_voll_messung_baustelle — union triée   // Z1 fusion (13.12) : + 110700 audit_fix_arbzg_gesperrt (renommée de 110000) — ajout trié   // Z1 fusion (13.12) : + N3 200000…200300 — union triée   // Z1 fusion (13.12) : + 110500 zwilling_ausfall (fix1, renommée de 110000 : même horodatage que la migration de fix3)   // Z1 fusion (13.12) : + 140000 zwilling_leitstand_voll (fix2) et 600100 n1_netz_eingaben_klar (N1) — ajout trié   // Z1 fix 4 (13.12) : + 120000 zwilling_alle_sinne — ajout trié   // Z1 (13.12) correctif audit : + 110000 zwilling_katalog_ueberall — ajout trié   // Z1 (13.12) : + les six migrations du Zwilling (030000, 050000, 060000, 080000, 090000, 100000) — ajout trié, hors du monde   // MOTIF train-1208d : + 011700, 013200, 014700, 023000, 025500, 026000, 026100, 120000 (lots du train) — ajout trié   // M3-P3 (07.12) lot 3 : + 20261207120700 netz_profil_verteilung — ajout trié   // PROFIL (06.12) lot 1 : + 20261206120500 netz_profil_empfang — ajout trié   // M40-W2 (06.12) kunde_stufe3 : + 20261206110300 netz_kunde_stufe3_rechnung — ajout trié   // M10-L (06.12) mission 21 : + 20261206100500 et 20261206100700 (Lexoffice T3, T5) — ajout trié   // M40-P8 (06.12) S80 objet stable : + 20261206100000 netz_s80_objet_stable — ajout trié   // M40-I7B (05.12) int7-bis : refusion sur l'int6 finale — union triée sans doublon des deux côtés (179 int7, 173 int6 → 180)   // M40-I7 (05.12) intégration 7 : + 202210, 202220 (lot T6a-bis) et 202100…202140 (lot T15-bis) — union triée des deux côtés   // M40-T15C (04.12) lot T15-bis : + 202110 netz_signale_server_plan_s57, 202120 netz_signale_server_plan_s90, 202130 netz_signale_server_plan_s70 et 202140 netz_signale_server_plan_s80 — ajouts triés   // M40-T15B (04.12) lot T15-bis : + 202100 netz_signale_server_plan — ajout trié   // M9 (05.12) int7 : fusion de la prod 4673c252db (train24) — union triée sans doublon (180 int7, 173 prod → 196) ; commentaire de la prod :   // M9 (05.12) int7 : fusion de l'int6 finale 08003c70d5 (+ 101300 D78) — union triée sans doublon (196 int7, 189 int6 → 197)   // M9 (05.12) int7 : fusion de la prod 9a974c34a3 (train25) — union triée sans doublon (197 int7, 173 prod → 197)   // M9 (05.12) int7 : fusion de l'int6 f7dcc0fc8d (GO K1) — union triée sans doublon (197 int7, 190 int6 → 197)   // M40-P8 (05.12) D78 : + 20261205101300 (int6, après le lot 2 de M12) — ajout trié   // M10-A16c (04.12) intégration 6 : + 200800 (lot t6b) — ajout trié   // M10-A16c (04.12) intégration 6 : + 201990 (T1-greffe) — ajout trié   // M10-A16c (04.12) intégration 6 : + 200300, 200310, 200320 (lot T14) — ajout trié   // M10-A16 (04.12) intégration 6 : + 201300 netz_d2_fuehrerschein (lot T15) — ajout trié   // M10-A16 (04.12) intégration 6 : + 201970 netz_geld_stufe_setzen (décision 28) — ajout trié   // M10-A16 (04.12) intégration 6 : + 201000 netz_schritt_steuerung (lot T8) — ajout trié   // M10-A16 (04.12) intégration 6 : + 200700 netz_signal_regler (lot T6a) et 201960 fuhrpark_signal_regler_waechter (décision 45) — ajouts triés   // M10-A16 (04.12) intégration 6 : + 201320 netz_verantwortung (lot T17) et 201950 netz_verantwortung_motor (ses 3 lignes du moteur, intégration) — ajouts triés   // M10-A16 (04.12) intégration 6 : + 200900 netz_funktion_last (lot T7, objets neufs seulement) — ajout trié, sans doublon   // M10-A16b (04.12) intégration 6 : + 200500 netz_verteilung (lot T16) et 201980 (décision 71) ; + 201910 (A1b, intégration 5) ; + 200600 (T3) — union triée des deux côtés, 20261204300000 une seule fois (condition 7)   // M40-R17 (05.12) Mein digitaler Zwilling : + 20261205112300 tagesbericht_mein_zwilling, fusion de la prod e3873c04c0 (train22) : union des deux listes, trié   // M12 (05.12) lot 3 : + 100930/100940 (D10 30/7, D9 ziel), triés ; fusion de la prod 2a6dfe85c4 (train21)   // M3 (05.12) train23 : fusion de la prod e3873c04c0 (train22) — union triée sans doublon (170 lot 3, 169 prod → 171)   // M3 (05.12) train24 : Mein Zwilling 8425b97434 + fusion M9/prod c42d1bb9e2 — union triée sans doublon (170 Mein Zwilling, 171 prod → 172)   // M40-NZ (05.12) lot ADMIN : fusion de la prod train21 2a6dfe85c4 — union triée sans doublon (169 ADMIN, 168 train21 → 169)   // M40-NZ (05.12) lot ADMIN : fusion de la prod train20 c64e02ad4e — union triée sans doublon (161 ADMIN, 168 train20 → 169)   // M40-NZ (05.12) lot ADMIN : + 20261205102200 zwilling_admin_voll — ajout trié   // M40-NZ (05.12) lot ADMIN : base = train19 + lots 29 et 32 — union triée sans doublon (158 train19, 159 lots 29+32 → 160)   // M3 (05.12) train24 : fusion du lot Admin 9544f12474 (102200, déjà en prod) — union triée sans doublon (172 train24, 169 Admin → 173)   // M3 (05.12) train25 : fusion de B f26d8c94d6 — union triée sans doublon (173 train25, 169 B → 173)   // M13 (05.12) fusion du lot 29-bis 6edf9df64a (prod 101100) : union des deux listes, trié   // M13 (05.12) fusion de la prod 9e6fed5808 (train19) : + 20261205100000 material_bestand_1064_inhalt, union des deux listes, trié   // M13 (05.12) fusion de la prod c64e02ad4e (train20) : union des deux listes, trié   // M40-NZ (05.12) lot 29-bis : fusion de la prod train20 c64e02ad4e — union triée sans doublon (161 29-bis, 168 train20 → 169)   // M40-NZ (05.12) lot 29-bis : fusion de la prod train19 9e6fed5808 — union triée sans doublon (160 29-bis, 158 train19 → 161)   // M40-NZ (05.12) lot 29-bis : fusion de la prod 0c3bbd76e0 (lot 32) — union triée sans doublon (159 29-bis, 159 prod → 160)   // M40-NZ (05.12) lot 29-bis : + 20261205101100 netz_steuerung_zurueck_garde_bis — ajout trié   // M12 (05.12) lot 2 : fusion de la prod (100700, 100800) — union des deux listes, triée (100000…100500 avant 100700) ; + 100900/100910/100920 (D7, D8, D10), triés   // M40-P8 (05.12, accord de M3 10:35Z) : + 202010, 202020, 202030 (intégration C, jamais ajoutées) — ajout trié   // M40-NZ (05.12) lot 29 : + 20261205100700 netz_steuerung_zurueck_garde — ajout trié   // M40-P5 (05.12) fusion de la prod b00df8f9fd : + 400000 lnb_ansicht_projekte (lnb voit projekte), union des deux listes, trié   // M10-A1 (04.12) intégration 4 : + 200100…200150 (lots T4+T5, absents de la liste sur leur branche), 201900 netz_eskalation_deckel (plafond G2) et 300000 ln_mail_adressen_ok_revoke (OF-2 de la prod ecb654f141, absent de la liste EN PROD : banc rouge sur la prod nue) — ajouts triés, aucune assertion retirée ; 200010 netz_zwilling_verlauf_g2_t0 (verlauf = corps G2 + ligne T0), trié ; listes G2 / T2 / T0 fusionnées par numéro (200000 netz_geld_stufe1 du lot T0)   // M10 (04.12) lot G2 : 100050 netz_eskalation, trié   // M10 (04.12) lot T2 : démarreurs visibles au serveur (une fonction de sorte, deux groupes D2, le moteur redéfini sous clés), trié   // M9 (03.12) OF-1 Offenbach : deux colonnes nulles sur projekte + garde Leitung sur state:projekte, trié après 000300   // M9 (03.12) netz-qv : la liste des propositions filtrée par profil (clé AUS : à l octet), trié après 000900   // M9 (02.12) netz-vorschlaege-folgen : colonnes + CHECK élargi + objets neufs, trié après 000800   // M9 (02.12) netz-echt-alles-woerter : netz_echt_alles_lohnwort redéfinie seule (000530), triée après 000520   // M9 (02.12) lexoffice-schluessel-app : fonctions neuves seulement (clé API au Vault), trié   // M9 (02.12) netz-cockpit-1202 r2 : netz_echt_fortsetzen, une fonction neuve, trié après 000520   // M9 (02.12) netz-echt-alles : la décision « tous les Abläufe », la paie à 1 (hier : sans)   // M9 (02.12) netz-echt-anwenden R2–R4 : une fonction neuve, trois redéfinies, trié   // M9 (02.12) netz-echt-anwenden : la décision écrite (table, colonnes, fonctions neuves + 3 redéfinies), après 000480   // M9 (02.12) netz-perf : index, lectures à sortie identique, passage en tranches (clé netz:perf_1202), trié entre 000100 et 000480   // M9 (02.12) netz-schutz-erweitert : netz_motor_schutz redéfinie + netz_schutz_liste neuve, après 000100 (hier : sans)   // M9 (02.12) netz-qe-saisie : la fiche Q-E par code, objets neufs seulement (hier : rien)   // M9 (01.12) lexoffice-tankbeleg : file + déclencheur sur le miroir + tic + édition (005100/005110/005120/005130/005140/005150), objets neufs seulement, après 005010   // M9 (01.12) kraftstoff-mehrere-belege : garde des Teilbelege, objets neufs seulement, trié   // M9 (01.12) netz-leitung-entscheid : écran de décision de la Leitung, objets neufs seulement, trié   // M9 (01.12) netz-steuerung-6 : réserves M3 (1)–(3), fonctions redéfinies + une neuve, trié   // M9 policies-initplan (01.12) : 3 policies en InitPlan, trié   // train62 : 021146d428, trié   // train62 : 10603f7948, trié   // M9 Gesprächstermin 3 (01.12) : cloche au décideur + plafond 5, trié   // M9 G4 suite (01.12) : glocke_uebernehmen sous la garde 1064, trié   // M9 C41 suite 2 (01.12) : retrait immédiat de la cloche d'une remise stornée, trié   // M9 C41 suite (30.11) : storno PSA, colonnes neuves + tick redéfini, trié   // vague 4 G3 (30.11) : 197000 rappel serveur des Planungsfälle offen   // vague 3 F2 (30.11) : 194000 Widerruf, 194100 Material-Rückgabe serveur   // M9 C41 (30.11) : remise PSA + signature, objets neufs seulement   // NETZ 1c et D2 (M9 28.11)   // train18 (audit 28.11)   // M9 point 6 (lecture des noms) : hors du monde, rien pour D   // M9 (01.12) netz-steuerung-5 : condition (a) de M3, colonnes + RPC redéfinies, trié   // M9 (01.12) netz-steuerung-4 : réserves M3 (1)–(8), fonctions redéfinies + objets neufs, trié   // M9 (01.12) netz-motor-3 : réserves M3 A–H, fonctions redéfinies + deux colonnes, trié   // M9 (01.12) : le moteur du réseau côté serveur, objets neufs + liste des propositions redéfinie, trié   // M40-NZ (05.12) lot 32 : + 20261205100800 netz_steuerung_anwenden_zu — ajout trié   // M3-P2 (07.12) lot 2 : + 20261207070500 netz_profil_teile — ajout trié   // M3-NE (08.12) : + 20261208010500 (faits de fin, repose ticken et ausfuehren après 20261207070500 et exige 20261207210500) — ajout de liste   // MESURE (13.12) : + 630000…630900 zwilling_messung_* — union triée avec HF2 (670000, 670100)   // Z1 HOTFIX 5 (13.12) : + 680000 konten_hotfix_akte_verknuepfen — ajout trié, hors du monde   // Z1 fusion (13.12) : + HF4 690000 zwilling_eine_verteilung — ajout trié   // N1 (13.12) : + 695100 n1_glocke_hauptprofil_einmal — ajout trié   // N1 (13.12) : + 620100 n1_eine_hand_regler_einmal, + 620200 n1_motor_schalter_einmal — union triée (fusion N1 × MESURE)   // Z1 N3 (13.12) Q2 reste : + 660700 n3_traeger_ohne_recht — ajout trié   // Z1 N3 (13.12) Q2 reste : + 660000 n3_prognose_ist — ajout trié   // Z1 N3 (13.12) fusion : union triée sans doublon des deux côtés   // Z1 Q7b-3 (13.12) : + 20261213650300 zwilling_kette_woche_mahnen — ajout trié, hors du monde   // Z1 Q7c (13.12) : + 20261213650200 q7c_messung_haerten, 20261213720000 q7c_search_path_hf2_hf5 — ajout trié, hors du monde (720000 : renommée de 690000, pris par HF4)   // Z1 Q7b (13.12) : + 20261213650100 q7b_messung_nur_server_leitung — ajout trié, hors du monde   // Z1 Q7b (13.12) : + 20261213650000 q7b_client_fehler_search_path — ajout trié, hors du monde   // Z1 Q7d (13.12) : + 20261213720200 q7d_messung_stand_verbandbuch — ajout trié   // Z1 Q7d (13.12) : + 20261213720100 q7d_fakt_stunden_verlauf — ajout trié, hors du monde   // Z1 N3 (13.12) Q2 reste : + 660900 n3_engpass_traeger — ajout trié   // HF3 (13.12) : fusion de z1/mesure-1213 c6c82792fd — union triée des deux côtés   // HF3 (13.12) : + 640700 q6_szenario_uebernehmen — ajout trié   // Z1 F5b (13.12) : + 710000 zwilling_vorhersage_schliessen — ajout trié   // N4 (13.12) : + 730000 n4_zwilling_objekt_material (ligne 189) — ajout trié   // Z1 fusion (13.12) : + t7 627100 q5_t7_szenario_genau — ajout trié   // HF3 (13.12) : fusion de z1/n3-circuits-1213 04b65f2301 — union triée des deux côtés   // HF3 (13.12) : + 730300 q6_annehmen_t7 (arbitrage Z1) — ajout trié   // Z1 N3 (13.12) A5 : + 661000 n3_ereignis_start — ajout trié   // Z1 N3 (13.12) fusion t7 : + 627100 q5_t7_szenario_genau (branche z1/rouge-t7-1213) — ajout trié   // N1 (13.12) : + 696000 n1_netz_traeger_verteilung — ajout trié   // N1 (13.12) : + 696100 n1_waechter_schutz_einmal — ajout trié   // Z1 Q7e (13.12) : + 20261213720300 — ajout trié   // Z1 Q7f (13.12) : + 20261213720400 — ajout trié   // N1 (13.12) : + 620100 n1_eine_hand_regler_einmal — ajout trié   // N1 (13.12) : + 620200 n1_motor_schalter_einmal — ajout trié   // N1 (13.12) : + 696200 n1_eskalation_katalog — ajout trié   // N1 (13.12) : + 696150 n1_verteilung_an_zurueck — union triée (fusion A6 × w4)   // N1 (13.12) : + 696300 n1_kanaele_konto_inaktiv — union triée   // N4 (13.12) : + 730700 n4_zwilling_ereignis_n3_material (correctif t6 : corps de N3 661000 + material) — ajout trié   // Z1 Q2 ligne 68 (13.12) : + 731200 q2_frist_rejeu — ajout trié, hors du monde   // Z1 Q2 ligne 80 (13.12) : + 730200 q2_kette_woche_wer_wann (« par qui, quand ») — ajout trié, hors du monde   // Z1 HF1 ligne 11 (13.12) : + 730500 zwilling_echtzeit — ajout trié // Z1 HF1 ligne 13 (13.12) : + 736100 zwilling_profilziel_soll — ajout trié   // HF3 (13.12) : + 730300 q6_annehmen_t7 (arbitrage Z1), 730400 q6_weitere_uebernehmen — ajout trié   // + 700000 f2b_leitstand (fusion z1/f2b-leitstand-1213, arbitrage Z1)   // Z1 N3 (13.12) lignes 19/94 : + 731400 n3_krank_ausfall — ajout trié   // Z1 N3 (13.12) fusion HF2 (z1/hotfix-profil-1213) : + 670000, 670100 zwilling_nur_hauptprofil_{glocke,kanaele} — union triée   // Z1 Q7w (13.12) : + 20261213720500 — ajout trié   // Z1 Q7w (13.12) : + 20261213750000 — ajout trié   // Z1 F5b (13.12) : + 740200 zwilling_band_eine_hand — ajout trié   // Z1 F5b (13.12) : + 740400 zwilling_band_eine_hand — ajout trié   // Z1 F5b (13.12) : + 740500 zwilling_band_ln_anfordern   // Z1 F5b (13.12) : + 740400 zwilling_band_eine_hand — union triée avec la fusion 71c11dfa94   // Z1 L7 pose 3 (13.12) : + 760000 l7_frist_rejeu (731200 posée avec la pose 2 ; L7 en migration neuve) — ajout trié   // Z1 A5 (13.12) : + 775000 zwilling_stufe5 — ajout trié   // Z1 (14.12) : + 110000 stufe5_cle_une_fois (la clé stufe5 une fois par instruction) — ajout trié   // DOK (14.12) : + 20261214100000 projekt_dokumentation (table et RPC neuves, rien pour D) — ajout trié   // Z1 AUTO-1214 (14.12) : + 120000 autopilot_meister, 120100 autopilot_netz, 120200 autopilot_autonomie — ajout trié   // AUTO-GELD (14.12) : + 160000 geld_autopilot_lexoffice, 160100 geld_autopilot_lot2 — ajout trié   // AUTO-GELD HOTFIX (14.12) : + 161000 hotfix_lexoffice_vorschau — union triée   // AUTO-KOMM (14.12) : + 190000 komm_autopilot_1214 (Kommunikation von allein, sous autopilot:komm_1214) — ajout trié
  const liste = migrationsListe();
  expect(liste.slice(liste.indexOf(MIG) + 1), "après D1 : C, B, G3, E, A+3").toEqual(NACH);   // G1 (260000, 340000) : hors du monde (intégration TB.2)   // G2 (270000) : hors du monde (intégration TB.2)   // F2 (280000) : hors du monde (intégration TB.2)   // E4 (300000) : hors du monde (intégration TB.2)   // D4 (320000) : hors du monde (intégration TB.2)   // A+2b (330000) : hors du monde (intégration TB.2)
  // le module joué APRÈS les droits de table de Supabase, comme en prod (ses revoke tiennent alors)
  db = await weltAufbauen({ ohne: [...DAVOR, MIG, ...NACH] });
  for (const f of DAVOR) await spielen(db, f);
  for (const k of Object.values(K)) {
    await db.query("insert into auth.users (id, email) values ($1, $2)", [k.sub, k.email]);
    await db.query("insert into public.profiles (id, email, role, drole, mitarbeiter_id, name, aktiv) values ($1, $2, $3, $4, $5, $6, $7)",
      [k.sub, k.email, k.role, k.drole || null, k.maId || null, k.name, k.aktiv]);
  }
  await db.exec(`create or replace function public.tagesbericht_heute() returns date language sql stable set search_path = ''
    as $$ select coalesce(nullif(current_setting('tb.heute', true), ''), ((now() at time zone 'Europe/Berlin')::date)::text)::date $$;`);
  await q("select set_config('tb.heute', $1, false)", [HEUTE]);

  // le décor de la Stufe A, par ses RPC (clé du module seule)
  await schalter(AUS);
  const ab = tag(-60);
  await stamm([
    { art: "funktion", id: "tank", name: "Tank", position: 1 },
    { art: "funktion", id: "ln", name: "Leistungsnachweise", position: 2 },
    { art: "funktion", id: "kasse", name: "Kasse", position: 3 },
    { art: "thema", id: T.tank, funktion_id: "tank", titel: "Tankbelege prüfen", position: 1, gueltig_ab: ab },
    { art: "thema", id: T.ln, funktion_id: "ln", titel: "LN schreiben", position: 1, gueltig_ab: ab },
    { art: "thema", id: T.kasse, funktion_id: "kasse", titel: "Kassenbuch", position: 1, gueltig_ab: ab },
    { art: "zuordnung", id: Z.anna_tank, profil_id: K.anna.sub, funktion_id: "tank", rolle: "haupt", gueltig_ab: ab },
    { art: "zuordnung", id: Z.ben_tank, profil_id: K.ben.sub, funktion_id: "tank", rolle: "vertretung", gueltig_ab: ab },
    { art: "zuordnung", id: Z.carl_tank, profil_id: K.carl.sub, funktion_id: "tank", rolle: "vertretung", gueltig_ab: ab },
    { art: "zuordnung", id: Z.dora_ln, profil_id: K.dora.sub, funktion_id: "ln", rolle: "haupt", gueltig_ab: ab },
    { art: "zuordnung", id: Z.emil_ln, profil_id: K.emil.sub, funktion_id: "ln", rolle: "vertretung", gueltig_ab: ab },
    { art: "zuordnung", id: Z.ben_ln, profil_id: K.ben.sub, funktion_id: "ln", rolle: "vertretung", gueltig_ab: ab },
    // Q6 en Stufe A : deux titulaires de la caisse, sans case (rien ne l'interdisait)
    { art: "zuordnung", id: Z.anna_kasse, profil_id: K.anna.sub, funktion_id: "kasse", rolle: "haupt", gueltig_ab: ab },
    { art: "zuordnung", id: Z.dora_kasse, profil_id: K.dora.sub, funktion_id: "kasse", rolle: "haupt", gueltig_ab: ab },
    { art: "zuordnung", id: Z.carl_kasse, profil_id: K.carl.sub, funktion_id: "kasse", rolle: "vertretung", gueltig_ab: ab },
  ]);
  await schreiben("anna", tag(-3), { status: "buero", eintraege: [{ thema_id: T.tank, erledigt: TXT.anna }] });
  await schreiben("anna", tag(-1), { status: "urlaub" });
  await schreiben("ben", tag(-3), { status: "buero", eintraege: [{ thema_id: T.tank, erledigt: TXT.ben }] });
  await schreiben("dora", tag(-2), { status: "frei" });

  vorherLesen = await alleLesen();
  vorherStamm = await stammLesen();
  koerperVorher = await koerper();
  await schalter({});
  rechteVorher = await q(RECHTE);
  zaehlerVorher = await zaehler();
}, 600_000);
afterAll(async () => { await db?.close(); });

describe("Tagesbericht · D0 + D1 · Vertretung", () => {
  it("⓪ sans la migration : aucune fonction neuve ; puis la migration se joue (deux fois)", async () => {
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).toBeNull();
    expect(vorherLesen[1].vertretung_aktiv.map((x) => [x.funktion_id, x.datum]).sort(), "le décor : Stufe A").toEqual([["ln", tag(-2)], ["tank", tag(-1)]]);
    await spielen(db, MIG);
    await spielen(db, MIG);
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).not.toBeNull();
  });

  it("① clé absente / « aus » / « ja » : lecture et référentiel au bit près d'avant ; refus · RPC neuves → 42501, rien écrit", async () => {
    const vorher = await standD();
    for (const werte of [AUS, { ...AUS, "tagesbericht:vertretung": "aus" }, { ...AUS, "tagesbericht:vertretung": "ja" }]) {
      await schalter(werte);
      const w = JSON.stringify(werte);
      expect(await alleLesen(), w).toEqual(vorherLesen);
      expect(await stammLesen(), w).toEqual(vorherStamm);
      for (const k of ["anna", "gf"]) {
        expect(await code(vLesen(k, tag(0), tag(5))), `${w} ${k}`).toBe("42501");
        expect(await code(fenster(k, { id: F.anna, von: tag(1), bis: tag(5) })), `${w} ${k}`).toBe("42501");
        expect(await code(kannNicht(k, "tank", tag(1))), `${w} ${k}`).toBe("42501");
        expect(await code(plan(k, tag(0), tag(5))), `${w} ${k}`).toBe("42501");
      }
    }
    await schalter(AUS);
    let meldung = null;
    try { await vLesen("anna", tag(0), tag(5)); } catch (e) { meldung = e.message; }
    expect(meldung).toBe("Vertretungs-Funktionen sind ausgeschaltet");
    for (const werte of [{ "tagesbericht:vertretung": "an" }, { "tagesbericht:modul": "aus", "tagesbericht:vertretung": "an" }]) {
      await schalter(werte);
      expect(await code(lesen("ben", null, tag(0), tag(1))), "refus · module absent").toBe("42501");
      expect(await code(vLesen("ben", tag(0), tag(1)))).toBe("42501");
      expect(await code(fenster("anna", { id: F.anna, von: tag(1), bis: tag(5) }))).toBe("42501");
      expect(await code(kannNicht("ben", "tank", tag(1)))).toBe("42501");
      expect(await code(plan("gf", tag(0), tag(5)))).toBe("42501");
    }
    expect(await standD(), "rien écrit").toEqual(vorher);
  });

  it("② refus · anon, Mitarbeiter, bureau inactif, GF inactive → 42501", async () => {
    await schalter(AN);
    const vorher = await standD();
    for (const k of [null, "mia", "ina", "gfx"]) {
      expect(await code(vLesen(k, tag(0), tag(5))), String(k)).toBe("42501");
      expect(await code(fenster(k, { id: F.anna, von: tag(1), bis: tag(5) })), String(k)).toBe("42501");
      expect(await code(kannNicht(k, "tank", tag(1))), String(k)).toBe("42501");
      expect(await code(plan(k, tag(0), tag(5))), String(k)).toBe("42501");
    }
    expect(await standD()).toEqual(vorher);
  });

  it("③ clé AUS : rang et geteilt ignorés, deux titulaires acceptés (Stufe A) ; D0 trace quand même (passif)", async () => {
    await schalter(AUS);
    const ab = tag(-60);
    expect(await stamm([
      { art: "funktion", id: "probe", name: "Probe", position: 9, geteilt: true },
      { art: "zuordnung", id: uid(31), profil_id: K.anna.sub, funktion_id: "probe", rolle: "haupt", gueltig_ab: ab },
      { art: "zuordnung", id: uid(32), profil_id: K.dora.sub, funktion_id: "probe", rolle: "haupt", gueltig_ab: ab },
      { art: "zuordnung", id: uid(33), profil_id: K.ben.sub, funktion_id: "probe", rolle: "vertretung", gueltig_ab: ab, rang: 5 },
      // pour ⑧ (égalités) : des remplaçants sans rang, posés comme en Stufe A, sur des fonctions sans titulaire
      { art: "funktion", id: "reihe", name: "Reihe", position: 10 },
      { art: "zuordnung", id: uid(34), profil_id: K.ben.sub, funktion_id: "reihe", rolle: "vertretung", gueltig_ab: tag(-30) },
      { art: "zuordnung", id: uid(35), profil_id: K.carl.sub, funktion_id: "reihe", rolle: "vertretung", gueltig_ab: tag(-60) },
      { art: "funktion", id: "reihe2", name: "Reihe 2", position: 11 },
      { art: "zuordnung", id: uid(36), profil_id: K.carl.sub, funktion_id: "reihe2", rolle: "vertretung", gueltig_ab: ab },
      { art: "zuordnung", id: uid(37), profil_id: K.ben.sub, funktion_id: "reihe2", rolle: "vertretung", gueltig_ab: ab },
    ])).toEqual({ angewendet: 10 });
    expect(await eins("select geteilt from public.tagesbericht_funktionen where id = 'probe'")).toEqual({ geteilt: false });
    expect((await zuord(uid(33))).rang, "rang ignoré sans la clé").toBeNull();
    const s = await stammLesen();
    expect(s.zuordnungen.find((z) => z.id === uid(33))).not.toHaveProperty("rang");
    expect(s.funktionen.find((f) => f.id === "probe")).not.toHaveProperty("geteilt");
    // D0 sans clé : la trace est posée (invisible), l'écriture reste celle d'avant
    expect(await stamm([{ art: "zuordnung", id: uid(33), profil_id: K.ben.sub, funktion_id: "probe", rolle: "vertretung", gueltig_ab: ab, gueltig_bis: tag(50) }]))
      .toEqual({ angewendet: 1 });
    const z = await zuord(uid(33));
    expect(z).toMatchObject({ bis: tag(50), rang: null });
    expect(z.korrekturen.map((k) => [k.feld, k.vorher])).toEqual([["gueltig_bis", null]]);
    expect(await stamm([{ art: "funktion", id: "probe", name: "Probe", position: 9, archiviert: true }])).toEqual({ angewendet: 1 });
  });

  it("④ D0 : une affectation modifiée garde l'ancienne valeur ({ feld, vorher, am }) ; rejeu identique = aucune trace", async () => {
    await schalter(AN);
    const ab = tag(-60);
    const ops = [
      { art: "zuordnung", id: Z.ben_tank, profil_id: K.ben.sub, funktion_id: "tank", rolle: "vertretung", gueltig_ab: ab, rang: 1 },
      { art: "zuordnung", id: Z.carl_tank, profil_id: K.carl.sub, funktion_id: "tank", rolle: "vertretung", gueltig_ab: ab, rang: 2 },
      { art: "zuordnung", id: Z.emil_ln, profil_id: K.emil.sub, funktion_id: "ln", rolle: "vertretung", gueltig_ab: ab, rang: 1 },
      { art: "zuordnung", id: Z.ben_ln, profil_id: K.ben.sub, funktion_id: "ln", rolle: "vertretung", gueltig_ab: ab, rang: 2 },
    ];
    expect(await stamm(ops)).toEqual({ angewendet: 4 });
    const z = await zuord(Z.ben_tank);
    expect(z.rang).toBe(1);
    expect(z.korrekturen).toHaveLength(1);
    expect(z.korrekturen[0]).toMatchObject({ feld: "rang", vorher: null });
    expect(Object.keys(z.korrekturen[0]).sort()).toEqual(["am", "feld", "vorher"]);
    expect(await stamm(ops), "rejeu").toEqual({ angewendet: 4 });
    expect((await zuord(Z.ben_tank)).korrekturen, "rejeu identique : aucune trace").toHaveLength(1);
    // dates, puis retour : chaque ancienne valeur reste ; rang absent = gardé
    const c = { art: "zuordnung", id: Z.carl_tank, profil_id: K.carl.sub, funktion_id: "tank", rolle: "vertretung", gueltig_ab: ab };
    await stamm([{ ...c, gueltig_bis: tag(200) }]);
    await stamm([{ ...c, gueltig_ab: tag(-59), gueltig_bis: null }]);
    await stamm([c]);
    expect((await zuord(Z.carl_tank)).korrekturen.map((k) => [k.feld, k.vorher])).toEqual([
      ["rang", null], ["gueltig_bis", null], ["gueltig_ab", ab], ["gueltig_bis", tag(200)], ["gueltig_ab", tag(-59)]]);
    expect((await zuord(Z.carl_tank)).rang, "rang absent = gardé").toBe(2);
    // la leitung lit rang, geteilt et korrekturen ; jamais un uuid dans une korrektur
    const s = await stammLesen();
    expect(s.zuordnungen.find((x) => x.id === Z.carl_tank)).toMatchObject({ rang: 2, archiviert: false });
    expect(s.zuordnungen.find((x) => x.id === Z.anna_tank)).toMatchObject({ rang: null, korrekturen: [] });
    expect(s.funktionen.find((f) => f.id === "kasse")).toMatchObject({ geteilt: false });
    const alle = JSON.stringify(await q("select korrekturen from public.tagesbericht_zuordnungen"));
    for (const k of Object.values(K)) expect(alle, k.email).not.toContain(k.sub);
  });

  it("⑤ rang : null = sans rang ; refus · même rang qui se chevauche → 22023 (tout ou rien) ; refus · 0, 21, x, 1.5 ; refus · rang d'un haupt", async () => {
    await schalter(AN);
    const ab = tag(-60);
    const vorher = await standD();
    const meldung = async (p) => { try { await p; return null; } catch (e) { return [e.code, e.message]; } };
    expect(await meldung(stamm([
      { art: "funktion", id: "ln", name: "LN umbenannt", position: 2 },
      { art: "zuordnung", id: Z.ben_ln, profil_id: K.ben.sub, funktion_id: "ln", rolle: "vertretung", gueltig_ab: ab, rang: 1 },
    ]))).toEqual(["22023", "Änderung Nr. 2 ungültig — Rang schon vergeben"]);
    expect(await code(stamm([{ art: "zuordnung", id: uid(40), profil_id: K.carl.sub, funktion_id: "ln", rolle: "vertretung", gueltig_ab: tag(5), rang: 2 }])),
      "rang 2 déjà tenu dans la période").toBe("22023");
    for (const rang of [0, 21, -1, "x", "1", 1.5, true]) {
      expect(await meldung(stamm([{ art: "zuordnung", id: uid(40), profil_id: K.carl.sub, funktion_id: "ln", rolle: "vertretung", gueltig_ab: ab, rang }])), String(rang))
        .toEqual(["22023", "Änderung Nr. 1 ungültig — Rang: ganze Zahl von 1 bis 20"]);
    }
    expect(await meldung(stamm([{ art: "zuordnung", id: uid(40), profil_id: K.carl.sub, funktion_id: "ln", rolle: "haupt", gueltig_ab: tag(300), rang: 1 }])),
      "refus · rang d'un haupt").toEqual(["22023", "Änderung Nr. 1 ungültig — Rang: nur für eine Vertretung"]);
    expect(await standD(), "rien écrit").toEqual(vorher);
    // neuve sans rang : sans rang (pas de rang deviné) ; 20 ; null explicite = sans rang ; puis archivée (une trace)
    const neu = { art: "zuordnung", id: uid(41), profil_id: K.anna.sub, funktion_id: "ln", rolle: "vertretung", gueltig_ab: tag(-10) };
    expect(await stamm([neu])).toEqual({ angewendet: 1 });
    expect((await zuord(uid(41))).rang).toBeNull();
    await stamm([{ ...neu, rang: 20 }]);
    expect((await zuord(uid(41))).rang).toBe(20);
    await stamm([{ ...neu, rang: null }]);
    expect((await zuord(uid(41))).rang, "null = sans rang").toBeNull();
    await stamm([{ ...neu, archiviert: true }]);
    expect((await zuord(uid(41))).korrekturen.map((k) => [k.feld, k.vorher])).toEqual([["rang", null], ["rang", 20], ["archiviert", false]]);
    // même rang sans chevauchement : permis
    expect(await stamm([
      { art: "funktion", id: "post", name: "Post", position: 12 },
      { art: "zuordnung", id: uid(42), profil_id: K.carl.sub, funktion_id: "post", rolle: "vertretung", gueltig_ab: ab, gueltig_bis: tag(11), rang: 1 },
      { art: "zuordnung", id: uid(43), profil_id: K.dora.sub, funktion_id: "post", rolle: "vertretung", gueltig_ab: tag(12), rang: 1 },
    ])).toEqual({ angewendet: 3 });
  });

  it("⑤ funktionUebergeben (stammOps) passe ; jugé sur l'état FINAL du lot (ouvrir avant de clore passe)", async () => {
    await schalter(AN);
    const ab = tag(-60);
    await stamm([
      { art: "funktion", id: "abgabe", name: "Abgabe", position: 13 },
      { art: "zuordnung", id: uid(44), profil_id: K.anna.sub, funktion_id: "abgabe", rolle: "haupt", gueltig_ab: ab },
      { art: "zuordnung", id: uid(45), profil_id: K.carl.sub, funktion_id: "abgabe", rolle: "vertretung", gueltig_ab: ab, rang: 1 },
    ]);
    const ops = funktionUebergeben({ stamm: await stammLesen(), funktion_id: "abgabe", von_profil: K.anna.sub, an_profil: K.carl.sub, ab: tag(5), vonWirdVertretung: true });
    expect(await stamm(ops)).toEqual({ angewendet: ops.length });
    const offen = (await stammLesen()).zuordnungen.filter((z) => z.funktion_id === "abgabe" && !z.archiviert && z.gueltig_bis === null);
    expect(offen.map((z) => [z.profil_id === K.carl.sub ? "carl" : "anna", z.art, z.rang]).sort()).toEqual([["anna", "vertretung", null], ["carl", "haupt", null]]);
    expect((await zuord(uid(44))).korrekturen.map((k) => [k.feld, k.vorher])).toEqual([["gueltig_bis", null]]);
    const zurueck = funktionUebergeben({ stamm: await stammLesen(), funktion_id: "abgabe", von_profil: K.carl.sub, an_profil: K.anna.sub, ab: tag(20) });
    expect(await stamm([...zurueck].reverse()), "ouvrir avant de clore").toEqual({ angewendet: zurueck.length });
    await stamm([{ art: "funktion", id: "abgabe", name: "Abgabe", position: 13, archiviert: true }]);
  });

  it("⑥ Q6 : konflikt d'avant ; refus · un titulaire de plus ou élargi sans « geteilt », décocher → 22023 ; avec la case → partagée", async () => {
    await schalter(AN);
    const ab = tag(-60);
    expect(kurz(await traeger("kasse", tag(0))), "deux titulaires d'avant, sans case").toEqual(["ungedeckt", null, null, "konflikt"]);
    const carlKasse = { art: "zuordnung", id: Z.carl_kasse, profil_id: K.carl.sub, funktion_id: "kasse", rolle: "vertretung", gueltig_ab: ab, rang: 1 };
    expect(await stamm([carlKasse]), "un rang reste réglable").toEqual({ angewendet: 1 });
    const vorher = await standD();
    const meldung = async (p) => { try { await p; return null; } catch (e) { return [e.code, e.message]; } };
    const zwei = ["22023", "Änderung Nr. 1 ungültig — Zwei Hauptverantwortliche gleichzeitig nur bei geteilter Funktion"];
    expect(await meldung(stamm([{ art: "zuordnung", id: uid(46), profil_id: K.carl.sub, funktion_id: "tank", rolle: "haupt", gueltig_ab: tag(30) }])),
      "refus · un second titulaire de Tank").toEqual(zwei);
    expect(await meldung(stamm([{ art: "zuordnung", id: Z.dora_kasse, profil_id: K.dora.sub, funktion_id: "kasse", rolle: "haupt", gueltig_ab: tag(-61) }])),
      "refus · élargir un titulaire en conflit").toEqual(zwei);
    expect(await meldung(stamm([{ art: "funktion", id: "kasse", name: "Kasse", position: 3, geteilt: false }])), "refus · décocher")
      .toEqual(["22023", "Änderung Nr. 1 ungültig — Die Funktion hat zwei Hauptverantwortliche gleichzeitig — erst eine Zuordnung beenden"]);
    expect(await standD(), "rien écrit").toEqual(vorher);
    expect(await stamm([{ art: "funktion", id: "kasse", name: "Kasse", position: 3, geteilt: true }])).toEqual({ angewendet: 1 });
    expect((await stammLesen()).funktionen.find((f) => f.id === "kasse")).toMatchObject({ geteilt: true });
    expect(kurz(await traeger("kasse", tag(0)))).toEqual(["haupt", "anna", null]);
    expect(await stamm([{ art: "funktion", id: "kasse", name: "Kasse", position: 3 }]), "absente = gardée").toEqual({ angewendet: 1 });
    expect(await eins("select geteilt from public.tagesbericht_funktionen where id = 'kasse'")).toEqual({ geteilt: true });
  });

  it("⑦ fenêtre : soi, future ; rejeu ; modifier (trace par rôle) ; refus · version → PT409", async () => {
    await schalter(AN);
    const w = await fenster("anna", { id: F.anna, von: tag(1), bis: tag(5) });
    expect(w).toEqual({ id: F.anna, profil_id: K.anna.sub, von: tag(1), bis: tag(5), version: 1, archiviert: false, rueckwirkend: false });
    expect(await eins("select quelle from public.tagesbericht_fenster where id = $1", [F.anna])).toEqual({ quelle: "selbst" });
    expect(await fenster("anna", { id: F.anna, von: tag(1), bis: tag(5) }), "rejeu (sans version)").toEqual(w);
    expect(await fenster("anna", { id: F.anna, profil_id: K.anna.sub, von: tag(1), bis: tag(5), grund: "ignoriert" }, 7), "rejeu (version quelconque, champ en trop)").toEqual(w);
    expect(await code(fenster("anna", { id: F.anna, von: tag(1), bis: tag(6) }, 2)), "refus · version").toBe("PT409");
    expect(await code(fenster("anna", { id: F.anna, von: tag(1), bis: tag(6) })), "refus · version absente").toBe("PT409");
    expect(await fenster("anna", { id: F.anna, von: tag(1), bis: tag(6) }, 1)).toMatchObject({ bis: tag(6), version: 2 });
    const k = (await eins("select korrekturen from public.tagesbericht_fenster where id = $1", [F.anna])).korrekturen;
    expect(k).toHaveLength(1);
    expect(k[0]).toMatchObject({ feld: "bis", vorher: tag(5), durch: "selbst" });
    expect(Object.keys(k[0]).sort()).toEqual(["am", "durch", "feld", "vorher"]);
  });

  it("⑦ la leitung pose pour un autre (quelle leitung) ; ouverte puis finie ; id du serveur ; refus · un bureau pour un autre → 42501", async () => {
    await schalter(AN);
    expect(await fenster("gf", { id: F.ben, profil_id: K.ben.sub, von: tag(2), bis: tag(2) })).toMatchObject({ profil_id: K.ben.sub, version: 1 });
    expect(await fenster("gf", { id: F.dora, profil_id: K.dora.sub, von: tag(5), bis: tag(5) })).toMatchObject({ profil_id: K.dora.sub });
    expect(await fenster("gf", { id: F.anna_spaet, profil_id: K.anna.sub, von: tag(95), bis: tag(96) })).toMatchObject({ profil_id: K.anna.sub });
    expect((await q("select quelle from public.tagesbericht_fenster where id = any ($1) order by quelle", [[F.ben, F.dora, F.anna_spaet]])).map((x) => x.quelle))
      .toEqual(["leitung", "leitung", "leitung"]);
    expect(await fenster("gf", { id: F.gf, von: tag(30), bis: null })).toMatchObject({ profil_id: K.gf.sub, bis: null });
    expect(await fenster("gf", { id: F.gf, von: tag(30), bis: tag(31) }, 1)).toMatchObject({ bis: tag(31), version: 2 });
    const ohneId = await fenster("gf", { id: null, von: tag(40), bis: tag(41) });
    expect(ohneId.id).toMatch(/^[0-9a-f-]{36}$/);
    const vorher = await standD();
    expect(await code(fenster("ben", { id: uid(60), profil_id: K.anna.sub, von: tag(7), bis: tag(8) }))).toBe("42501");
    expect(await code(fenster("ben", { id: F.anna, von: tag(1), bis: tag(9) }, 2)), "l'id de la fenêtre d'un autre").toBe("42501");
    expect(await code(fenster("ben", { id: F.anna, archiviert: true }, 2))).toBe("42501");
    expect(await standD()).toEqual(vorher);
  });

  it("⑦ refus · dates, chevauchement, forme, personne → 22023 (messages de traegerAm.js), rien écrit", async () => {
    await schalter(AN);
    const vorher = await standD();
    const meldung = async (p) => { try { await p; return null; } catch (e) { return [e.code, e.message]; } };
    const DATUM = "Abwesenheit: von und bis als Datum (bis leer = bis auf Weiteres)";
    const FORM = "Eingabe ungültig — keine Abwesenheit";
    const neu = (x) => ({ id: uid(61), von: tag(10), bis: tag(12), ...x });
    for (const [x, m] of [[{ bis: tag(9) }, "Abwesenheit: bis liegt vor von"], [{ von: tag(10), bis: tag(410) }, "Abwesenheit: höchstens 400 Tage"],
      [{ von: tag(401), bis: tag(402) }, DATUM], [{ von: "2025-12-31", bis: "2026-01-02" }, DATUM], [{ von: null }, DATUM],
      [{ von: "2026-13-01" }, DATUM], [{ bis: "morgen" }, DATUM], [{ id: "keine-uuid" }, FORM], [{ profil_id: "x" }, FORM],
      [{ archiviert: "vielleicht" }, FORM], [{ archiviert: true }, FORM],
      [{ von: tag(6), bis: tag(7) }, "Abwesenheit überschneidet sich mit einer anderen — bitte die bestehende ändern"]]) {
      expect(await meldung(fenster("anna", neu(x))), JSON.stringify(x)).toEqual(["22023", m]);
    }
    expect(await code(fenster("gf", { id: uid(61), profil_id: K.emil.sub, von: tag(100), bis: tag(499) })), "400 jours : permis").toBe("ok");
    await fenster("gf", { id: uid(61), profil_id: K.emil.sub, archiviert: true }, 1);
    expect(await code(fenster("anna", null)), "null").toBe("22023");
    expect(await code(rpc("anna", "select public.tagesbericht_fenster_schreiben('[1]'::jsonb, null) r")), "tableau").toBe("22023");
    for (const p of [K.ina.sub, K.mia.sub]) {
      expect(await meldung(fenster("gf", { id: uid(62), profil_id: p, von: tag(10), bis: tag(11) })))
        .toEqual(["22023", "Person unbekannt oder kein aktives Büro-Konto"]);
    }
    expect(await meldung(fenster("gf", { id: F.ben, profil_id: K.anna.sub, von: tag(2), bis: tag(2) }, 1)))
      .toEqual(["22023", "Eingabe ungültig — eine Abwesenheit wechselt nie die Person"]);
    const nachher = await standD();
    expect(nachher.filter((x) => !x.v.includes(uid(61)))).toEqual(vorher);
  });

  it("⑦ rétroactif (> 7 jours) : permis et marqué rueckwirkend ; archiver ; rejeu ; refus · modifier l'archivée → 22023", async () => {
    await schalter(AN);
    expect(await fenster("anna", { id: F.anna_alt, von: tag(-7), bis: tag(-7) }), "7 jours : pas rétroactif").toMatchObject({ rueckwirkend: false });
    const w = await fenster("anna", { id: F.anna_alt, von: tag(-20), bis: tag(-7) }, 1);
    expect(w).toMatchObject({ von: tag(-20), rueckwirkend: true, version: 2 });
    const a = await fenster("anna", { id: F.anna_alt, von: tag(-20), bis: tag(-7), archiviert: true }, 2);
    expect(a).toMatchObject({ archiviert: true, version: 3, rueckwirkend: true });
    expect(await fenster("anna", { id: F.anna_alt, archiviert: true }, 1), "rejeu").toEqual(a);
    let m = null;
    try { await fenster("anna", { id: F.anna_alt, von: tag(-20), bis: tag(-7) }, 3); } catch (e) { m = [e.code, e.message]; }
    expect(m).toEqual(["22023", "Abwesenheit ist archiviert"]);
    expect((await eins("select korrekturen from public.tagesbericht_fenster where id = $1", [F.anna_alt])).korrekturen.map((k) => [k.feld, k.vorher, k.durch]))
      .toEqual([["von", tag(-7), "selbst"], ["archiviert", false, "selbst"]]);
    expect((await eins("select count(*)::int n from public.tagesbericht_fenster")).n, "aucun DELETE").toBe(8);
  });

  it("⑧ traeger_am : haupt ; vertretung (fenêtre, statut) avec rang ; rang suivant ; inactif ; week-end, férié RP ; inconnue → null", async () => {
    await schalter(AN);
    expect(await traeger("tank", tag(0))).toEqual({ funktion_id: "tank", datum: tag(0), traeger: K.anna.sub, art: "haupt", rang: null,
      geteilt: false, werktag: true, in_kraft: true, konflikt: false });
    expect(kurz(await traeger("tank", tag(1))), "fenêtre de la titulaire").toEqual(["vertretung", "ben", 1]);
    expect(kurz(await traeger("tank", tag(2))), "le rang 1 aussi absent").toEqual(["vertretung", "carl", 2]);
    expect(kurz(await traeger("tank", tag(3))), "samedi : personne n'est appelé").toEqual(["haupt", "anna", null, "we"]);
    expect(kurz(await traeger("tank", "2026-12-25")), "férié RP").toEqual(["haupt", "anna", null, "we"]);
    expect(kurz(await traeger("tank", tag(-1))), "statut urlaub du jour").toEqual(["vertretung", "ben", 1]);
    expect(kurz(await traeger("ln", tag(-2))), "statut frei du jour").toEqual(["vertretung", "emil", 1]);
    await q("update public.profiles set aktiv = false where id = $1", [K.emil.sub]);
    expect(kurz(await traeger("ln", tag(-2))), "remplaçant inactif : sauté").toEqual(["vertretung", "ben", 2]);
    await q("update public.profiles set aktiv = true where id = $1", [K.emil.sub]);
    await q("update public.profiles set aktiv = false where id = $1", [K.dora.sub]);
    expect(kurz(await traeger("ln", tag(0))), "titulaire inactive = absente").toEqual(["vertretung", "emil", 1]);
    await q("update public.profiles set aktiv = true where id = $1", [K.dora.sub]);
    expect(kurz(await traeger("ln", tag(0)))).toEqual(["haupt", "dora", null]);
    for (const [f, d] of [["gibtsnicht", tag(0)], [null, tag(0)], ["tank", null]]) expect(await traeger(f, d), `${f} ${d}`).toBeNull();
    // archivée (Berlin, 20.11 00:30) : en vigueur jusqu'à ce jour inclus, puis plus
    await q("update public.tagesbericht_funktionen set archiviert_am = '2026-11-19T23:30:00Z' where id = 'probe'");
    expect(kurz(await traeger("probe", tag(2))), "le jour de l'archivage (deux titulaires sans case)").toEqual(["ungedeckt", null, null, "konflikt"]);
    expect(kurz(await traeger("probe", tag(5)))).toEqual(["ungedeckt", null, null, "aus"]);
  });

  it("⑧ traeger_am : fonction partagée ; vacante ; égalités (rang null en dernier, début, profil) ; refus · appel direct → 42501", async () => {
    await schalter(AN);
    expect(kurz(await traeger("kasse", tag(0))), "les deux là : la première").toEqual(["haupt", "anna", null]);
    expect((await traeger("kasse", tag(0))).geteilt).toBe(true);
    expect(kurz(await traeger("kasse", tag(1))), "une absente : l'autre tient").toEqual(["haupt", "dora", null]);
    expect(kurz(await traeger("kasse", tag(5))), "les deux absentes").toEqual(["vertretung", "carl", 1]);
    expect(kurz(await traeger("post", tag(0))), "vacante : rang 1").toEqual(["vertretung", "carl", 1]);
    expect(kurz(await traeger("post", tag(12)))).toEqual(["vertretung", "dora", 1]);
    expect(kurz(await traeger("post", tag(5))), "carl encore là le 23").toEqual(["vertretung", "carl", 1]);
    expect(kurz(await traeger("post", tag(3))), "vacante, samedi").toEqual(["ungedeckt", null, null, "we"]);
    await stamm([{ art: "funktion", id: "leer", name: "Leer", position: 14 }]);
    expect(kurz(await traeger("leer", tag(0))), "personne").toEqual(["ungedeckt", null, null]);
    expect(kurz(await traeger("reihe", tag(0))), "sans rang : le début le plus ancien").toEqual(["vertretung", "carl", null]);
    expect(kurz(await traeger("reihe2", tag(0))), "même début : le profil").toEqual(["vertretung", "ben", null]);
    await stamm([{ art: "zuordnung", id: uid(34), profil_id: K.ben.sub, funktion_id: "reihe", rolle: "vertretung", gueltig_ab: tag(-30), rang: 1 }]);
    expect(kurz(await traeger("reihe", tag(0))), "un rang passe avant null").toEqual(["vertretung", "ben", 1]);
    expect((await zuord(uid(35))).rang, "l'autre reste sans rang").toBeNull();
    for (const k of ["ben", "gf", null]) {
      expect(await code(als(k, () => q("select public.tagesbericht_traeger_am('tank', $1)", [tag(0)]))), String(k)).toBe("42501");
      expect(await code(als(k, () => q("select public.tagesbericht_abwesend_am($1, $2)", [K.anna.sub, tag(1)]))), String(k)).toBe("42501");
    }
    // ces fonctions d'essai sortent du monde (archivées, à une date passée fixe) : la suite ne lit que tank, ln, kasse
    await stamm(["post", "leer", "reihe", "reihe2"].map((id, i) => ({ art: "funktion", id, name: id, position: 20 + i, archiviert: true })));
    await q("update public.tagesbericht_funktionen set archiviert_am = '2026-11-01T10:00:00Z' where archiviert_am is not null");
  });

  it("⑨ « Kann nicht vertreten » : l'appelé seul, rang suivant, sans motif ; rejeu ; retrait ; rend { funktion_id, datum, kann_nicht }", async () => {
    await schalter(AN);
    const r = await kannNicht("carl", "tank", tag(2));
    expect(r).toEqual({ funktion_id: "tank", datum: tag(2), kann_nicht: true });
    expect(kurz(await traeger("tank", tag(2))), "plus personne").toEqual(["ungedeckt", null, null]);
    expect(await kannNicht("carl", "tank", tag(2)), "rejeu (il n'est plus appelé)").toEqual(r);
    expect((await eins("select count(*)::int n from public.tagesbericht_absagen where profil_id = $1", [K.carl.sub])).n, "une ligne").toBe(1);
    expect(await kannNicht("carl", "tank", tag(2), true)).toEqual({ funktion_id: "tank", datum: tag(2), kann_nicht: false });
    expect(kurz(await traeger("tank", tag(2)))).toEqual(["vertretung", "carl", 2]);
    expect(await kannNicht("carl", "tank", tag(2), true), "retrait rejoué").toMatchObject({ kann_nicht: false });
    await kannNicht("carl", "tank", tag(2));
    expect(await eins("select count(*)::int n, count(archiviert_am)::int arch from public.tagesbericht_absagen where profil_id = $1", [K.carl.sub]))
      .toEqual({ n: 2, arch: 1 });
    expect(await kannNicht("ben", "tank", tag(1))).toMatchObject({ kann_nicht: true });
    expect(kurz(await traeger("tank", tag(1))), "le rang suivant").toEqual(["vertretung", "carl", 2]);
    expect(Object.keys(await kannNicht("ben", "tank", tag(1))).sort()).toEqual(["datum", "funktion_id", "kann_nicht"]);
  });

  it("⑨ refus · pas appelé ce jour-là → 42501 ; date passée / > 90 jours, fonction inconnue ou archivée → 22023 ; rien écrit", async () => {
    await schalter(AN);
    const vorher = await standD();
    expect(await code(kannNicht("carl", "tank", tag(5))), "rang 2, le rang 1 est là").toBe("42501");
    expect(await code(kannNicht("ben", "tank", tag(0))), "la titulaire est là").toBe("42501");
    expect(await code(kannNicht("anna", "tank", tag(1))), "titulaire").toBe("42501");
    expect(await code(kannNicht("dora", "tank", tag(1))), "sans affectation").toBe("42501");
    expect(await code(kannNicht("anna", "tank", tag(1), true)), "retrait sans affectation").toBe("42501");
    for (const [f, d] of [["tank", tag(-1)], ["tank", tag(91)], ["tank", null], ["gibtsnicht", tag(1)], ["probe", tag(1)], [null, tag(1)]]) {
      expect(await code(kannNicht("ben", f, d)), `${f} ${d}`).toBe("22023");
    }
    expect(await standD()).toEqual(vorher);
  });

  it("⑩ tagesbericht_lesen sous la clé : vertretung_aktiv v2 (rang, borné à [heute − 7 ; heute + 90]) et rang, même forme", async () => {
    await schalter(AN);
    const b = await lesen("ben", null, tag(-10), tag(10));
    expect(b.vertretung_aktiv).toEqual([
      { funktion_id: "tank", datum: tag(-1), rang: 1 }, { funktion_id: "tank", datum: tag(5), rang: 1 }, { funktion_id: "tank", datum: tag(6), rang: 1 }]);
    const c = await lesen("carl", null, tag(-10), tag(10));
    expect(c.vertretung_aktiv).toEqual([{ funktion_id: "tank", datum: tag(1), rang: 2 }, { funktion_id: "kasse", datum: tag(5), rang: 1 }]);
    expect((await lesen("emil", null, tag(-10), tag(10))).vertretung_aktiv).toEqual([
      { funktion_id: "ln", datum: tag(-2), rang: 1 }, { funktion_id: "ln", datum: tag(5), rang: 1 }]);
    expect(await lesen("gf", K.ben.sub, tag(-10), tag(10)), "la leitung lit la même chose").toEqual(b);
    expect((await lesen("ben", null, tag(80), tag(100))).vertretung_aktiv, "heute + 95 : hors borne").toEqual([]);
    expect((await lesen("ben", null, tag(5), tag(5))).vertretung_aktiv).toEqual([{ funktion_id: "tank", datum: tag(5), rang: 1 }]);
    expect(b.zuordnungen.map((z) => [z.funktion_id, z.art, z.rang]).sort()).toEqual([["ln", "vertretung", 2], ["tank", "vertretung", 1]]);
    expect(Object.keys(b).sort(), "aucune clé neuve").toEqual(Object.keys(vorherLesen[1]).sort());
  });

  it("⑩ tagesbericht_vertretung_lesen (soi, ≤ 62 jours) : fenster, zu_vertreten, kann_nicht, vertreter ; refus · période → 22023", async () => {
    await schalter(AN);
    const b = await vLesen("ben", tag(-10), tag(10));
    expect(Object.keys(b).sort()).toEqual(["bis", "fenster", "kann_nicht", "vertreter", "von", "zu_vertreten"]);
    expect(b.zu_vertreten).toEqual((await lesen("ben", null, tag(-10), tag(10))).vertretung_aktiv);
    expect(b.fenster).toEqual([{ id: F.ben, profil_id: K.ben.sub, von: tag(2), bis: tag(2), version: 1, archiviert: false, rueckwirkend: false }]);
    expect(b.kann_nicht).toEqual([{ funktion_id: "tank", datum: tag(1) }]);
    expect(b.vertreter).toEqual([]);
    expect((await vLesen("carl", tag(-10), tag(10))).kann_nicht).toEqual([{ funktion_id: "tank", datum: tag(2) }]);
    const a = await vLesen("anna", tag(-10), tag(10));
    expect(a.fenster.map((w) => [w.id, w.von, w.bis])).toEqual([[F.anna, tag(1), tag(6)]]);
    expect(a.vertreter.map((v) => [v.funktion_id, Object.keys(K).find((k) => K[k].sub === v.profil_id), v.rang])).toEqual([
      ["kasse", "carl", 1], ["tank", "ben", 1], ["tank", "carl", 2]]);
    expect(Object.keys(a.vertreter[0]).sort()).toEqual(["funktion_id", "profil_id", "rang"]);
    expect(a.zu_vertreten).toEqual([]);
    for (const [v, bis] of [[tag(0), tag(63)], [tag(5), tag(4)], [null, tag(1)], [tag(1), null]]) expect(await code(vLesen("ben", v, bis)), `${v} ${bis}`).toBe("22023");
    expect(await code(vLesen("ben", tag(0), tag(62)))).toBe("ok");
    const sig = await q(`select pg_get_function_identity_arguments(p.oid) a from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = 'public' and p.proname = 'tagesbericht_vertretung_lesen'`);
    expect(sig, "aucun paramètre de profil").toEqual([{ a: "p_von date, p_bis date" }]);
  });

  it("⑪ NON-FUITE : le remplaçant ne reçoit aucun statut d'autrui, aucune fenêtre, aucune source ni id de titulaire", async () => {
    await schalter(AN);
    await schreiben("anna", tag(0), { status: "krank" });   // l'appel du matin, dans SON rapport
    for (const k of ["ben", "carl", "emil"]) {
      for (const r of [await lesen(k, null, tag(-10), tag(10)), await lesen(k, null, tag(-30), tag(100)), await vLesen(k, tag(-10), tag(10)),
        await vLesen(k, tag(0), tag(62))]) {
        const json = JSON.stringify(r);
        for (const s of STATUS_OHNE_BERICHT) expect(json, `${k} ${s}`).not.toContain(`"${s}"`);
        for (const andere of ["anna", "dora"]) expect(json, `${k} : id de ${andere}`).not.toContain(K[andere].sub);
        for (const id of [F.anna, F.anna_alt, F.anna_spaet, F.dora, F.gf]) expect(json, `${k} : fenêtre d'autrui`).not.toContain(id);
        for (const wort of ["quelle", "leitung", "selbst", "korrekturen", TXT.anna]) expect(json, `${k} ${wort}`).not.toContain(wort);
        for (const w of r.fenster ?? []) expect(w.profil_id, "seulement les siennes").toBe(K[k].sub);
        for (const v of r.vertretung_aktiv ?? r.zu_vertreten) expect(Object.keys(v).sort()).toEqual(["datum", "funktion_id", "rang"]);
      }
    }
    expect((await vLesen("ben", tag(0), tag(0))).zu_vertreten, "la fonction est « zu vertreten », sans dire pourquoi")
      .toEqual([{ funktion_id: "tank", datum: tag(0), rang: 1 }]);
    expect(JSON.stringify(await fenster("ben", { id: F.ben, profil_id: K.ben.sub, von: tag(2), bis: tag(2) }))).not.toMatch(/leitung|quelle/);
    // aucune colonne de motif, de catégorie ni de statut dans les objets D
    const spalten = async (t) => (await q("select column_name c from information_schema.columns where table_schema = 'public' and table_name = $1 order by 1", [t])).map((x) => x.c);
    expect(await spalten("tagesbericht_fenster")).toEqual(["archiviert_am", "bis", "erstellt_am", "geaendert_am", "id", "korrekturen",
      "profil_id", "quelle", "rueckwirkend", "version", "von"]);
    expect(await spalten("tagesbericht_absagen")).toEqual(["archiviert_am", "datum", "erstellt_am", "funktion_id", "id", "profil_id"]);
    const alles = JSON.stringify(await q("select * from public.tagesbericht_fenster")) + JSON.stringify(await q("select * from public.tagesbericht_absagen"));
    for (const s of STATUS_OHNE_BERICHT) expect(alles, s).not.toContain(s);
    expect(await code(plan("ben", tag(0), tag(5))), "un bureau ne lit jamais le plan").toBe("42501");
  });

  it("⑫ Vertretungsplan (leitung) : jour × fonction = traeger_am ; fenêtres avec quelle, rangs, « Kann nicht » ; refus · > 62 jours → 22023", async () => {
    await schalter(AN);
    const p = await plan("gf", tag(0), tag(6));
    expect(Object.keys(p).sort()).toEqual(["bis", "fenster", "funktionen", "kann_nicht", "raenge", "tage", "von"]);
    expect(p.funktionen.map((f) => [f.id, f.geteilt])).toEqual([["tank", false], ["ln", false], ["kasse", true]]);
    expect(p.tage).toHaveLength(21);
    for (const z of p.tage) {
      const t = await traeger(z.funktion_id, z.datum);
      delete t.geteilt; delete t.in_kraft;
      expect(z, `${z.funktion_id} ${z.datum}`).toEqual(t);
    }
    expect(Object.keys(p.tage[0]).sort()).toEqual(["art", "datum", "funktion_id", "konflikt", "rang", "traeger", "werktag"]);
    expect(p.tage.slice(0, 3).map((z) => z.funktion_id), "jour d'abord, puis fonction").toEqual(["tank", "ln", "kasse"]);
    expect(p.tage.filter((z) => z.funktion_id === "tank").map((z) => [z.datum, z.art, wer(z), z.werktag])).toEqual([
      [tag(0), "vertretung", "ben", true], [tag(1), "vertretung", "carl", true], [tag(2), "ungedeckt", null, true],
      [tag(3), "haupt", "anna", false], [tag(4), "haupt", "anna", false], [tag(5), "vertretung", "ben", true], [tag(6), "vertretung", "ben", true]]);
    expect(p.fenster.map((w) => [w.id, w.quelle])).toEqual([[F.anna, "selbst"], [F.ben, "leitung"], [F.dora, "leitung"]]);
    expect(p.raenge.map((r) => [r.funktion_id, wer({ traeger: r.profil_id }), r.rang])).toEqual([
      ["kasse", "carl", 1], ["ln", "emil", 1], ["ln", "ben", 2], ["tank", "ben", 1], ["tank", "carl", 2]]);
    expect(Object.keys(p.raenge[0]).sort()).toEqual(["funktion_id", "gueltig_ab", "gueltig_bis", "profil_id", "rang", "zuordnung_id"]);
    expect(p.kann_nicht.map((a) => [a.funktion_id, wer({ traeger: a.profil_id }), a.datum])).toEqual([["tank", "ben", tag(1)], ["tank", "carl", tag(2)]]);
    expect((await plan("gf", tag(0), tag(62))).tage).toHaveLength(3 * 63);
    for (const [v, b] of [[tag(0), tag(63)], [tag(5), tag(4)], [null, tag(1)]]) expect(await code(plan("gf", v, b)), `${v} ${b}`).toBe("22023");
  });

  it("⑬ clé remise AUS avec des données D : lecture d'avant (v1 par le statut seul), référentiel d'avant, RPC neuves 42501", async () => {
    await schalter(AUS);
    const b = await lesen("ben", null, tag(-10), tag(10));
    expect(Object.keys(b).sort()).toEqual(["funktionen", "person", "profil_id", "standard", "tage", "themen", "vertretung_aktiv", "zuordnungen"]);
    expect(b.vertretung_aktiv.map((x) => [x.funktion_id, x.datum]).sort(), "les fenêtres et « Kann nicht » ne comptent plus")
      .toEqual([["ln", tag(-2)], ["tank", tag(-1)], ["tank", tag(0)]]);
    for (const v of b.vertretung_aktiv) expect(Object.keys(v).sort()).toEqual(["datum", "funktion_id"]);
    for (const z of b.zuordnungen) expect(z).not.toHaveProperty("rang");
    const s = await stammLesen();
    for (const z of s.zuordnungen) { expect(z).not.toHaveProperty("rang"); expect(z).not.toHaveProperty("korrekturen"); }
    for (const f of s.funktionen) expect(f).not.toHaveProperty("geteilt");
    expect(await code(vLesen("ben", tag(0), tag(1)))).toBe("42501");
    expect(await code(fenster("anna", { id: F.anna, von: tag(1), bis: tag(7) }, 2))).toBe("42501");
    expect(await code(kannNicht("ben", "tank", tag(5)))).toBe("42501");
    expect(await code(plan("gf", tag(0), tag(1)))).toBe("42501");
    // sans la clé, un deuxième titulaire passe comme en Stufe A (puis on le retire : archivé)
    const z = { art: "zuordnung", id: uid(47), profil_id: K.carl.sub, funktion_id: "tank", rolle: "haupt", gueltig_ab: tag(30) };
    expect(await stamm([z])).toEqual({ angewendet: 1 });
    expect(await stamm([{ ...z, archiviert: true }])).toEqual({ angewendet: 1 });
  });

  it("⑭ aucune ligne neuve dans event_log ni app_state", async () => {
    expect(await zaehler()).toEqual(zaehlerVorher);
  });

  it("⑮ refus · tables et fonctions internes en direct → 42501 ; droits EXECUTE ; RLS ; classes ; role_permissions ; texte de la migration", async () => {
    await schalter(AN);
    const ARG = { "()": "", "(uuid,date)": `'${K.anna.sub}', '${tag(0)}'`, "(text,date)": `'tank', '${tag(0)}'`,
      "(uuid,date,date)": `'${K.anna.sub}', '${tag(0)}', '${tag(1)}'`, "(uuid)": `'${F.anna}'` };
    for (const k of ["ben", "gf", null]) {
      for (const t of ["tagesbericht_fenster", "tagesbericht_absagen"]) {
        expect(await code(als(k, () => q(`select * from public.${t}`))), `${k} ${t}`).toBe("42501");
        expect(await code(als(k, () => q(`update public.${t} set archiviert_am = now()`))), `${k} ${t}`).toBe("42501");
      }
      expect(await code(als(k, () => q("select rang, korrekturen from public.tagesbericht_zuordnungen"))), String(k)).toBe("42501");
      expect(await code(als(k, () => q("select geteilt from public.tagesbericht_funktionen"))), String(k)).toBe("42501");
      for (const f of HELFER) {
        const sig = f.slice(f.indexOf("("));
        expect(await code(als(k, () => q(`select public.${f.slice(0, f.indexOf("("))}(${ARG[sig]})`))), `${k} ${f}`).toBe("42501");
      }
    }
    for (const f of [...RPC, ...ERSETZT]) {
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
        (select prosecdef from pg_proc where oid = 'public.${f}'::regprocedure) def,
        (select proconfig from pg_proc where oid = 'public.${f}'::regprocedure) cfg`), f)
        .toEqual({ anon: false, auth: false, srv: true, def: true, cfg: ['search_path=""'] });
    }
    for (const t of ["tagesbericht_fenster", "tagesbericht_absagen", "tagesbericht_zuordnungen", "tagesbericht_funktionen"]) {
      expect(await eins(`select c.relrowsecurity rls,
          (select count(*)::int from pg_policies p where p.schemaname = 'public' and p.tablename = c.relname) pol,
          has_table_privilege('anon', c.oid, 'select,insert,update,delete') anon,
          has_table_privilege('authenticated', c.oid, 'select,insert,update,delete') auth,
          (select klasse from public.tabellen_klassen k where k.tabelle = c.relname) klasse
        from pg_class c join pg_namespace n on n.oid = c.relnamespace where n.nspname = 'public' and c.relname = $1`, [t]), t)
        .toEqual({ rls: true, pol: 0, anon: false, auth: false, klasse: "betrieb" });
    }
    expect((await q(RECHTE)).map(schl).sort(), "aucun droit neuf ni retiré").toEqual(rechteVorher.map(schl).sort());
    const nu = fs.readFileSync(path.join(process.cwd(), "supabase", "migrations", MIG), "utf8").replace(/--[^\n]*/g, "");
    expect(nu).not.toMatch(/\bdelete\b|\btruncate\b|\bdrop\b/i);
    expect(nu).not.toMatch(/role_permissions|rechte_katalog|event_log|app_state/i);
    // les seules relations lues ou écrites : celles du module, profiles, app_config, tabellen_klassen — jamais le module
    // des absences RH, la paie, les congés, le relevé de temps ni le Stundenzettel
    const rel = [...new Set([...nu.matchAll(/\bpublic\.(\w+)/g)].map((m) => m[1]))].filter((x) => !x.startsWith("tagesbericht_"));
    expect(rel.sort()).toEqual(["app_config", "profiles", "tabellen_klassen"]);
    expect(nu, "jamais le module des absences RH ni la paie").not.toMatch(/\b(lohn|urlaub_|abwesenheit_|zeitbefund|stundenzettel|antraege|antrag_)\w*/i);
    // règle de la maison : jamais le code de sérialisation (PostgREST 14 le rejoue sans fin) — 22023, 42501 et PT409 seuls
    expect([...new Set([...nu.matchAll(/errcode\s*=\s*'(\w+)'/g)].map((m) => m[1]))].sort(), "errcodes de D1").toEqual(["22023", "42501", "PT409"]);
    expect(nu, "aucune colonne ni clé de motif").not.toMatch(/\b(grund|motiv|kategorie)\s+(text|jsonb|varchar)|'(grund|motiv|kategorie|status)'\s*,/i);
  });

  it("⑯ aller → retour (les 3 corps d'avant mot pour mot, données gardées, la base marche) → re-aller", async () => {
    await schalter(AN);
    const anVorher = await alleLesen();
    const planVorher = await plan("gf", tag(0), tag(6));
    const vVorher = await vLesen("anna", tag(-10), tag(10));
    const zeilen = async () => q(`select 'w' t, count(*)::int n from public.tagesbericht_fenster union all
      select 'a', count(*)::int from public.tagesbericht_absagen union all
      select 'z', count(*)::int from public.tagesbericht_zuordnungen where rang is not null or korrekturen <> '[]'::jsonb union all
      select 'f', count(*)::int from public.tagesbericht_funktionen where geteilt order by 1`);
    const zVorher = await zeilen();
    await db.exec(ohneSupabaseExtension(fs.readFileSync(INVERSE, "utf8")));
    for (const f of [...RPC, ...HELFER]) expect((await eins(`select to_regprocedure('public.${f}')::text p`)).p, f).toBeNull();
    expect(await koerper(), "les corps d'avant, mot pour mot").toEqual(koerperVorher);
    for (const f of ERSETZT) {
      expect(await eins(`select has_function_privilege('anon', 'public.${f}', 'execute') anon,
        has_function_privilege('authenticated', 'public.${f}', 'execute') auth`), f).toEqual({ anon: false, auth: true });
    }
    expect(await zeilen(), "données gardées").toEqual(zVorher);
    expect(await code(vLesen("anna", tag(0), tag(1)))).toBe("42883");
    const b = await lesen("ben", null, tag(-10), tag(10));
    expect(b.vertretung_aktiv.map((x) => [x.funktion_id, x.datum]).sort(), "v1").toEqual([["ln", tag(-2)], ["tank", tag(-1)], ["tank", tag(0)]]);
    expect(await stamm([{ art: "funktion", id: "kasse", name: "Kasse", position: 3 }]), "le référentiel d'avant marche").toEqual({ angewendet: 1 });
    await db.exec(ohneSupabaseExtension(fs.readFileSync(INVERSE, "utf8")));   // l'inverse se rejoue
    await spielen(db, MIG);
    await spielen(db, MIG);   // et la migration aussi
    expect(await alleLesen()).toEqual(anVorher);
    expect(await plan("gf", tag(0), tag(6))).toEqual(planVorher);
    expect(await vLesen("anna", tag(-10), tag(10))).toEqual(vVorher);
    expect(await zeilen()).toEqual(zVorher);
    expect((await q(RECHTE)).map(schl).sort()).toEqual(rechteVorher.map(schl).sort());
  }, 300_000);   // rouges-1202 : aller-retour-re-aller : défaut 20 s trop court sous charge ; assertions identiques
});
