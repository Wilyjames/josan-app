// ============================================================
//  W4 (27.10.2026) — L'ORDRE DE POSE : 3.1 PUIS 3.2.
//
//  Les migrations W4 de la Release 3.2 (20261027070000, 080000, 080100)
//  portent des numéros PLUS PETITS que des migrations de la 3.1 (100000,
//  104400, et celles qui suivront), qui arrivent en Production AVANT elles.
//  Le Deploy-Agent les pose donc hors ordre numérique (`include-all` ou une
//  à une). Ce banc prouve que l'ordre ne change rien :
//   A = toutes les migrations dans l'ordre numérique ;
//   B = tout sauf les W4-3.2, puis les W4-3.2, puis ENCORE les W4-3.2
//       (idempotence sur l'état d'après la 3.1) ;
//   A et B : même catalogue (empreinte de scripts/db-manifest.mjs : tables,
//   colonnes, fonctions et leurs corps, policies, droits, déclencheurs…) et
//   mêmes registres (kv_spiegel_quellen, kv_lese_quellen, tabellen_klassen).
//  27.10.2026 : + 110600 (porte 3.2 avec les gardes de 110500) — sans elle,
//  070000 posé après 110500 rendait une autre porte (le banc le voit).
// ============================================================
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import { PGlite } from "@electric-sql/pglite";
import { pgcrypto } from "@electric-sql/pglite/contrib/pgcrypto";
import { DECOR, migrationsListe, spielen, supabaseTischrechte } from "../bugs947/l15/_pglite-dekor.js";
import { MANIFEST_SQL } from "../../../scripts/db-manifest.mjs";

const W4_32 = ["20261027070000", "20261027080000", "20261027080100", "20261027110600"];
const istW4 = (f) => W4_32.includes(f.split("_")[0]);
// 28.10.2026 (EXT-13) : 20261030130* redéfinit la porte de 110600 — elle s'appuie dessus et ne se pose
// qu'APRÈS la 3.2, jamais avant (en Production la porte W4 n'est pas encore posée du tout). B la pose donc
// après les W4-3.2, comme le Deploy-Agent ; tout le reste de B est inchangé, la zusicherung aussi.
// 03.11.2026 (PERF RLS) : 20261103120000 ersetzt app_state_ma_sitzung nur, wenn die EXT-13-Fassung
// (20261030130300) schon liegt — sie folgt ihr also, in B wie in der Production.
// 12.11.2026 (M2 lot cloche) : 20261112431240 redéfinit glocke_meldungen de 20261111423100 (NACH) — posée après elle, comme 110700/423100.
// 07.11.2026 (doku-mineurs) : 202611082099* (sous-plage doku, A) redéfinit deux vues de 20261107192600 — posée après elle.
const NACH_32 = ["20261030130", "20261103120000", "20261103120200", "20261103177600", "20261103180000", "20261106120500", "20261106120520", "20261106140300", "20261107192", "20261108100", "202611082099", "20261107132600", "20261107170100", "20261107135200", "20261109110100", "20261109110200", "20261109110400", "20261110110700", "20261110111100", "20261110112000", "20261111101000", "20261111102000", "20261111106000", "20261111106100", "20261111106200", "20261111106300", "20261111104000", "20261111104100", "20261111104200", "20261111306000", "20261111306100", "20261111309000", "20261111310000", "20261111400200", "20261111410000", "20261111421000", "20261111301000", "20261111303000", "20261111305000", "20261111308000", "20261111426000", "20261111423100", "20261111423110", "20261111423120", "20261111424000", "20261111426200", "20261111423130", "20261111425100", "20261111111", "20261111424010", "20261111304000", "20261111304100", "20261111304200", "20261111304300", "20261111421970", "20261111421980", "20261111428500", "20261111428510", "20261111428800", "20261111429500", "20261112418550", "20261112418600", "20261112431140", "20261112431240", "20261113432200", "20261113432720"];   // AUS-06 (M2.chef-serveur-2) : 429500 greffe app_state_lesbar sur le corps de S1 180000 (dans NACH_32) : elle la suit   // zéro EIN (M2.chef-serveur-2, 11.11) : 428500/428510 reprennent les corps de 111970 (app_state_spec_recht, app_state_eigen_ohne, app_state_eigen_lesen_ohne) : elles la suivent   // reste du 32 (M2.chef-serveur) : 424010 retire la policy posée par 424000 (dans NACH_32) : elle la suit   // train 29 : 112000 greffe ma_voraussetzung_offen sur le corps de 111100 ;   // train 28 (10.11) : 110700 (glocke_meldungen, corps de 110400) et 111100 (planbar_medizinisch, exemption Bahnarzt/Psycho) greffent après la 3.2, comme en Production ;   // audit-Business (Proprietaire 09.11) : G41 110100 et G25 110200 posent trg_05/trg_18b (110200 réaligne la sonde), G39 110400 greffe glocke_meldungen (corps de 140300) — après la 3.2, comme en Production   // admin-a3 (07.11) : 135200 greffe aktuelle_rollen sur le corps de 20261103120000 (perf), qui la remplacerait sinon — après, comme en Production   // train 24 (A.t24, décision A) : brett 132600 (app_state_ma_projektion) et glocke-droits 170100 (glocke_zurueckziehen) redéfinissent après la 3.2 ;   // t24 : ln-l123 L-1/L-2 et KV-DROITS greffent app_state_ma_projektion (redéfinie par 130400) et passent après 120520 (sondes) — après, comme en Production   // droits-fuites B2 : greffe sur verlauf_seite / verlauf_zu_refs après H2 177600   // ZUG5 (04.11) : H2 177600 (verlauf_lesbare_domaenen) et S1 180000 (app_state_lesbar/schreibbar) redéfinissent après 120000, gardés sur sa forme   // 03.11 : 120200 (lese_form_cache) redéfinit kvl_quelle_sql/kvl_gemerkt_domaenen après 130300   // p046 serveur (M2.reste-partiel, 12.11) : 431140 reprend les corps de 111100 (planbar_medizinisch) et de 20261105050000 (dok_ablauf_ma_soll) : elle les suit   // Q6 (M2, 12.11) : 20261113432720 (ex-420700, numéro A.mig) greffe authorize / hat_recht_fuer sur le corps de 20261103120000 (perf, dans NACH_32) : elle la suit
// 07.11.2026 (doku-mineurs) : 202611082099* (sous-plage doku, A) redéfinit deux vues de 20261107192600 — posée après elle.   // dat-05 (M1.ba-02, 12.11) : 418600 reprend les corps de 421970 (kommt_vor, kommt_vor_wert, vorkommen_bauen) et référence sa table : elle la suit   // ln-04 (M1.ba-02, 12.11) : 418550 greffe ln_einreichen sur le corps de lot L 111200 (dans NACH_32) : elle la suit   // 12.11.2026 (M1.ba-01, Unterkunft-Probleme) : 20261113432200 (ex-418420) greffe app_state_ma_projektion / _verborgen sur la tête posée par 20261108100* — posée après elle.
const istNach = (f) => NACH_32.some((p) => f.startsWith(p));
NACH_32.push("20261113432590");   // oubli du 38 réintégré au 40 (décision M4 13:08Z) : t03 v2 (ex-432200/418420) greffe app_state_ma_projektion / _verborgen sur la tête posée par 20261108100* — posée après elle, hors ordre déclarée
NACH_32.push("20261111429930");   // 429930 greffe app_state_lesbar (corps de S1 180000, apres la 3.2) — apres, comme en Production ; ligne a part pour ne pas toucher la ligne NACH_32 que G10 429910 modifie
NACH_32.push("20261119100100");   // T45.3 P60 (b) (A.mig, 19.11) : greffe app_state_ma_projektion (art « buero ») sur la tête posée après la 3.2 — après, comme en Production
NACH_32.push("20261111429900");   // zéro Plansperre serveur (M2, 12.11) : 429900 greffe ma_voraussetzung_offen (corps de 112000) et ma_gesperrte_funktionen — après la 3.2, comme en Production (ligne à part : la ligne NACH_32 bouge dans le train)
NACH_32.push("20261111429942");   // M2 zero-abschluss-oeffnen (12.11) : greffe app_state_journal_nur_anhaengen, posée par G41 110100 (dans NACH_32) — après, comme en Production
NACH_32.push("20261112418520");   // komm-propre ba-09 (M1.ba-12, 12.11) : 418520 (mitarbeiter_umbenennen, warueck_verwaltung) redéfinit des fonctions posées après la 3.2 — après, comme en Production
NACH_32.push("20261112431180");   // Anträge eigene (M2.reste-partiel, 12.11) : 431180 reprend le corps de app_state_spec_recht de 428500 : elle la suit
NACH_32.push("20261112402160");   // T23 (12.11) : 402160 redéfinit edge_drossel_zaehlen et la contrainte edge_drossel_bereich_check de lot L 111800 (dans NACH_32) — après, comme en Production
NACH_32.push("20261213750000");   // t6 Q7w (13.12) : 750000 vide le search_path (ALTER) de tankbeleg_einreichen (200500), app_state_datei_waisen_berechnen (500300) et de neuf autres, toutes posées après la 3.2 (dans NACH_32) — après, comme en Production
NACH_32.push("20261113432250");   // FIX-AU-01 (M1.ba-04, 12.11) : 432250 greffe une ligne dans app_state_datei_gesundheit (corps de lot L 111940, après la 3.2) — après, comme en Production
NACH_32.push("20261113432950");   // D5 (M1.ba-22, 13.11) : 432950 redéfinit mitarbeiter_umbenennen (corps de 418520, après la 3.2) — après, comme en Production
NACH_32.push("20261113432270");   // G20 (M1.ba-15, 13.11) : 432270 redéfinit app_state_ma_kvd_nk_sicht (nk:zweite_meldung), posée après la 3.2 — après, comme en Production
NACH_32.push("20261113432600");   // M2 permis TL/EL v4 (13.11, numéro A.mig) : greffe app_state_ma_projektion et app_state_eigen_schreiben (corps posés après la 3.2) — après, comme en Production
NACH_32.push("20261113432750");   // WAISE A2' (M2.s-lib37, 13.11) : 431440 greffe app_state_lesbar AVANT l'ancre AUS-06 de 429500 (dans NACH_32) : elle la suit, comme en Production (ajout déclaré par M1.ba-24, 432350 en dépend)
NACH_32.push("20261113432770");   // fileindex Dispo (M1.ba-24, 13.11) : 432350 greffe app_state_lesbar (corps de S1 180000 + AUS-06 429500 + WAISE 431440), app_state_schreibbar (corps de S1 180000) et app_state_ma_projektion (corps de 132600/KV-DROITS) : elle les suit, comme en Production
NACH_32.push("20261113432530");   // torWache/MA (M2.s-maplan37, train 38) : 432530 greffe app_state_schreibbar (corps de S1 180000, dans NACH_32) — après, comme en Production
NACH_32.push("20261113432990");   // E7 au 40 (A.mig 14.11 : 432980 passe au 41) : trg_19b sur app_state, posés après les sondes (dans NACH_32), comme en Production ; chacune réaligne dokumente_wache_probe (angleichen)
NACH_32.push("20261113432360");   // 432360 (M2.a2-droits, 13.11) : redéfinit verlauf_details_maske et verlauf_direkt_verdeckt depuis 304000 / 304200 (dans NACH_32) : elle les suit, comme en Production
NACH_32.push("20261113433300");   // P07 = D6 (ex-428600, A.mig 14.11) : greffe app_state_schreibbar (corps de S1 180000 + 432530, dans NACH_32) et app_state_ma_eigene_garde — après, comme en Production
NACH_32.push("20261113432950");   // D5 (M1.ba-22, 13.11) : 432950 redéfinit mitarbeiter_umbenennen de 418520 (dans NACH_32) — après, comme en Production
NACH_32.push("20261113432951");   // D5 jumeau (A.mig 14.11) : redéfinit wa_ohne_umbenennen_karte de 432950 — après, comme en Production
NACH_32.push("20261118150");   // LOHN 18.11 (hotfix zeitbefunde) : 150000 greffe app_state_eigen_spec_von et app_state_ma_zeitbefunde_sicht (111700) — après, comme en Production ; 150100 la suit
NACH_32.push("20261119120000");   // LOHN 19.11 (hotfix fuite Zeitbefunde) : 120000 redéfinit lohn_sakra_zb_zellen_id / lohn_sakra_zb_zellen (corps de 20261118150*, dans NACH_32) — après, comme en Production
NACH_32.push("20261119130000");   // LOHN 19.11 (retour lohn:zb_team_nur_sakra_1119) : 130000 redéfinit les deux mêmes fonctions sur le corps de 120000 — après, comme en Production
NACH_32.push("20261113432980");   // A7 au 41 (E7, M1.a3-sql 13.11) : trg_19 sur app_state, posé après les sondes (dans NACH_32), comme en Production ; réaligne dokumente_wache_probe
NACH_32.push("20261113433010");   // A5 au 41 (E7 K1, M1.a3-sql 13.11) : 433010 reprend app_state_ma_sitzung de 20261103120000 (dans NACH_32) : elle la suit, comme en Production
NACH_32.push("20261113433270");   // A14 (A.mig, train 41) : greffe le message de rechte_setzen de 433010 (dans NACH_32) — après, comme en Production
NACH_32.push("20261113433720");   // A20 (A.mig, train 42) : greffe app_state_schreibbar (ancre de 432350) et app_state_ma_datei (corps 111940/421980, dans NACH_32) — après, comme en Production
NACH_32.push("20261113433730");   // A22 (A.mig, train 42) : greffe app_state_ma_kvd_nk_sicht (432270) et app_state_ma_wkarte_sicht (251000), dans NACH_32 — après, comme en Production
NACH_32.push("20261113433740");   // A21 (A.mig, train 42) : greffe la liste d'edge_drossel_zaehlen et sa contrainte de 402160 (dans NACH_32) — après, comme en Production
NACH_32.push("20261122110000");   // G10-KV (M8, 22.11) : greffe app_state_lesbar sur l'ancre personal que 429930 (dans NACH_32) partage, et sur la tête de 432350 — après, comme en Production
NACH_32.push("20261127140000", "20261127150000", "20261128180000", "20261128400200", "20261129901600", "20261129901700");   // Kraftstoff (27-29.11) : la famille des tables kraftstoff_beleg_stellvertretend / _ablehnung (et les migrations qui greffent sur elles), nées APRÈS PERF RLS 20261103120000 (dans NACH_32), qui enveloppe authorize() des policies existantes — posées après elle, comme en Production (leurs policies gardent la forme non enveloppée)
NACH_32.push("20261128090000");   // hotfix A22 (28.11) : redéfinit app_state_a22_name_ok de 433730 (dans NACH_32) — après, comme en Production
NACH_32.push("20261128250000");   // Lohn (28.11) : greffe mitarbeiter_umbenennen sur le corps de 432950 (dans NACH_32) — après, comme en Production
NACH_32.push("20261128260000");   // Stammdaten (28.11) : redéfinit app_state_ma_stammdaten_fremd_ohne de lot L 111920 (dans NACH_32) — après, comme en Production
NACH_32.push("20261130030000");   // PERF 30.11 (M3) : greffe dokumente_ablauf_pruefen, event_log_partitionen_vorbereiten et app_state_datei_waisen_berechnen sous garde md5 du corps posé par 20261113432750 et ses voisins (dans NACH_32) — après, comme en Production
NACH_32.push("20261130040000");   // COMPTEUR 30.11 (M3) : sa policy est posée en Production après toutes les autres (01:02Z), donc hors de la réécriture « (select authorize()) » de la 3.2 — après, comme en Production
NACH_32.push("20261130180000");   // B6bis (rl53) : 180000 redéfinit kv_tabellen_lesen sur le corps de 20261030130400 (dans NACH_32) — après, comme en Production
NACH_32.push("20261130190000");   // garde fileId (M3, 30.11) : 190000 redéfinit app_state_ma_eigene_garde sur le corps de prod (20261107100000 + greffe 433300, dans NACH_32) — après, comme en Production
NACH_32.push("20261130195000");   // garde fileId LN (M3, 30.11) : 195000 redéfinit app_state_ma_eigene_garde sur le corps de 190000 (dans NACH_32) — après, comme en Production
NACH_32.push("20261130196000");   // condition 3 LN (M3 vague 4 G1, 30.11) : 196000 redéfinit app_state_ma_ln_zitierte_datei sur le corps de 195000 (dans NACH_32) — après, comme en Production
NACH_32.push("20261130198500");   // dateien[] LN (M3 vague 4 G4, 30.11) : 198500 redéfinit app_state_ma_ln_zitierte_datei sur le corps de 196000 (dans NACH_32) — après, comme en Production
NACH_32.push("20261201003800");   // M9 policies-initplan (01.12) : 003800 change par ALTER POLICY les policies posées par 20261127140000, 20261128180000 et 20261130040000 (dans NACH_32) — après, comme en Production
NACH_32.push("20261213500300");   // N5 (13.12) : 500300 greffe app_state_datei_waisen_berechnen sous garde md5 du corps posé par 20261130030000 (dans NACH_32) — après, comme en Production
NACH_32.push("20261213600400");   // N1 (13.12) : 600400 ajoute la colonne meldung à client_fehler_zaehler, créée par 20261130040000 (dans NACH_32) — elle la suit, comme en Production
NACH_32.push("20261213670100", "20261213696300");   // N1 (13.12) : 670100 (HF2) re-pose eigene_meldungs_kanaele dont la tête est 20261111423130 (dans NACH_32), 696300 la suit — après, comme en Production
NACH_32.push("20261213650000");   // t6 Q7b (13.12) : 650000 re-pose client_fehler_zaehlen (search_path vide), créée par 20261130040000 et étendue par 600400 (dans NACH_32) — après, comme en Production
NACH_32.push("20261213200500");   // N3 (13.12) : 200500 redéfinit tankbeleg_einreichen sur le corps de lot L 20261111111200 (dans NACH_32) — après, comme en Production
NACH_32.push("20261223540400");   // la trace des écritures directes : déclencheurs sur la table de 20261222150000 (dans NACH_32) — après, comme en Production
NACH_32.push("20261223675000");   // app_state_js_wahr vient de 20261106120500 (dans NACH_32) — après, comme en Production
NACH_32.push("20261222150000");   // rechte_je_baustelle (22.12) : sa politique konto_gueltig_sperre appelle konto_gueltig() de 20261111424000 (dans NACH_32) — après, comme en Production
NACH_32.push("20261223152100");   // ablauf_glocken_sperre_1223 : function public.plan_sperre_pruefen(text,date,uuid,jsonb,integer[]) does not exist (objet posé ou redéfini dans NACH_32) — après, comme en Production
NACH_32.push("20261223207000");   // zwilling_schirm_fuer_dich : relation public.rechte_je_konto does not exist (objet posé ou redéfini dans NACH_32) — après, comme en Production
NACH_32.push("20261223520100");   // verlauf_antrag_motiv_1223 : verlauf-antrag-motiv : verlauf_zu_refs : 1 lectures du motif, 2 attendues (objet posé ou redéfini dans NACH_32) — après, comme en Production
NACH_32.push("20261223520200");   // verlauf_antrag_motiv_rest_1223 : verlauf-antrag-motiv-rest : poser 20261223520100 d'abord (objet posé ou redéfini dans NACH_32) — après, comme en Production
NACH_32.push("20261223520300");   // verlauf_personendaten_ohne_wert_1223 : function public.verlauf_korrigierte_aktion(text, jsonb) does not exist (objet posé ou redéfini dans NACH_32) — après, comme en Production
NACH_32.push("20261223540200");   // eskalation_dokument_nennt_1223 : function public.app_state_verwaltung_frei_typen(jsonb) does not exist (objet posé ou redéfini dans NACH_32) — après, comme en Production
NACH_32.push("20261223621000");   // lesbar_plan_behalten (23.12) : redéfinit app_state_lesbar, dont le corps d'avant (180000, 429930) est dans NACH_32 — après, sinon il est recouvert
NACH_32.push("20261223659100");   // planspiel_alles_lesen_schluessel_1223 : Planspiel alles lesen : app_state_lesbar steht nicht wie erwartet ; nichts geändert (objet posé ou redéfini dans NACH_32) — après, comme en Production
NACH_32.push("20261219550000");   // redéfinit app_state_ma_kvd_nk_sicht (corps de 433730 dans NACH_32) — après, comme en Production (sinon le corps d'avant le recouvre)
NACH_32.push("20261222180710");   // greffe client_fehler_uebersicht de 20261130040000 (dans NACH_32) — après, comme en Production (sinon le corps d'avant le recouvre)
NACH_32.push("20261223149100");   // greffe client_fehler_uebersicht et planbar_medizinisch (corps dans NACH_32) — après, comme en Production (sinon le corps d'avant le recouvre)
NACH_32.push("20261223624000");   // redéfinit les fonctions du masque des Lohnsätze du Verlauf (corps de 432360 dans NACH_32) — après, comme en Production (sinon le corps d'avant le recouvre)
NACH_32.push("20261223633000");   // verlauf_gezielt en un passage, sous garde du corps de verlauf_seite (dans NACH_32) — après, comme en Production (sinon le corps d'avant le recouvre)
NACH_32.push("20261223647000", "20261223651000", "20261223653000", "20261223680000");   // 680000 complète une aide de 653000 ; 651000 reprend dok_ablauf_ma_soll et _glocken (152100) ; 647000 reprend app_state_datei_waisen_berechnen (500300) ; 653000 reprend dokumente_ablauf_pruefen et ses aides (20261130030000), sous garde du corps (dans NACH_32) — après, comme en Production
NACH_32.push("20261223670000");   // reprend app_state_ma_sitzung sous garde md5 du corps de 20261113433010 (dans NACH_32) — après, comme en Production
NACH_32.push("20261223663000");   // redéfinit les masques du Verlauf (520100, 520300, 633000, dans NACH_32) — après, comme en Production
NACH_32.push("20261223639000");   // redéfinit planbar_medizinisch de 20261106120500 (dans NACH_32) — après, comme en Production (sinon le corps d'avant le recouvre)
NACH_32.push("20261223672000");   // greffe zwilling_schirm_rechte_stand de 20261223207000 (dans NACH_32) — après, comme en Production (sinon le corps d'avant le recouvre)
NACH_32.push("20261223152000", "20261223655000");   // 152000 greffe waechter_ablauf_stempel_1223 de 20261223135000 ; 655000 reprend zwilling_frist_wirkung de 20261223149100 (dans NACH_32) — après, comme en Production
NACH_32.push("20261223135000");   // redéfinit dokumente_ablauf_pruefen de 20261130030000 (dans NACH_32) — après, comme en Production (sinon le corps d'avant le recouvre)
NACH_32.push("20261220700000");   // v2_pilot_passage : sa politique est posée en Production longtemps après la 3.2, donc hors de la réécriture « (select auth.uid()) » de la 3.2 — après, comme en Production
NACH_32.push("20261224001400", "20261224001500");   // greffent tagesbericht_team et planspiel_zeit_lesen_1223, dont le corps attendu vient de NACH_32 — après, comme en Production (sinon elles avertissent et ne changent rien)
NACH_32.push("20261224005000");   // greffe la liste d'edge_drossel_zaehlen (corps de 433740, dans NACH_32) — après, comme en Production
NACH_32.push("20261224");   // Z1 (25.12.2026) : tout ce qui porte le numéro du 24.12. a été écrit et posé en Production longtemps après la 3.2, sur les corps de NACH_32 — après, dans l'ordre des numéros (005600 : dokumente_ablauf_pruefen de 653000)

async function bauen(reihe) {
  const db = new PGlite({ extensions: { pgcrypto } });
  await db.exec(DECOR);
  for (const f of reihe) await spielen(db, f);
  await supabaseTischrechte(db);
  return db;
}
async function abdruck(db) {
  const schema = {};
  for (const { s, k, v } of (await db.query(MANIFEST_SQL)).rows) schema[`${s}:${k}`] = v;
  const register = {
    spiegel: (await db.query("select domaene, schluessel, praefix, funktion, paritaet, weitere_schluessel from public.kv_spiegel_quellen order by 1")).rows,
    lesen: (await db.query("select domaene, spiegel, schluessel, praefix, spec, zeilen, tabelle from public.kv_lese_quellen order by 1")).rows,
    klassen: (await db.query("select tabelle, klasse, quelle_key from public.tabellen_klassen order by 1")).rows,
    ausloeser: (await db.query("select tgname, pg_get_triggerdef(oid) d from pg_trigger where tgrelid = 'public.app_state'::regclass and not tgisinternal order by 1")).rows,
  };
  return { schema, register };
}

let A, B;
beforeAll(async () => {
  const alle = migrationsListe();
  expect(alle.filter(istW4).map((f) => f.split("_")[0])).toEqual(W4_32);   // toutes sont là
  const dbA = await bauen(alle);
  A = await abdruck(dbA);
  await dbA.close();
  const dbB = await bauen([...alle.filter((f) => !istW4(f) && !istNach(f)), ...alle.filter(istW4), ...alle.filter(istW4), ...alle.filter(istNach)]);
  B = await abdruck(dbB);
  await dbB.close();
}, 600000);
afterAll(() => {});

describe("W4 · 3.1 puis 3.2 = l'ordre numérique", () => {
  it("des migrations 3.1 portent un numéro plus grand que les W4-3.2 (sinon ce banc ne prouverait rien)", () => {
    const spaeter = migrationsListe().filter((f) => !istW4(f) && f.split("_")[0] > W4_32[0]);
    expect(spaeter.length).toBeGreaterThan(0);
  });
  it("même catalogue", () => {
    const diff = [...new Set([...Object.keys(A.schema), ...Object.keys(B.schema)])]
      .filter((k) => A.schema[k] !== B.schema[k])
      .map((k) => ({ k, numerisch: A.schema[k] ?? null, r31_dann_r32: B.schema[k] ?? null }));
    expect(diff).toEqual([]);
  });
  it("mêmes registres et déclencheurs de l'app_state", () => {
    expect(B.register).toEqual(A.register);
  });
});
