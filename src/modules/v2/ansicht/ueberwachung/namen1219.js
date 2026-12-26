// ============================================================
//  V2 · ÜBERWACHUNG · namen1219.js (HOTFIX 19.12.2026, COORD 08:12Z) — clé fix:v2_ueberwachung_namen_1219, livrée AUS.
//  Règle d'écran : aucun id technique visible. L'écran listait les noms des jobs pg_cron (« fuhrpark-fs-60 »,
//  « komm-autopilot-1214 »…) ; clé AN, chaque job est dit par un libellé allemand lisible, tiré de SA migration (la fonction
//  appelée par cron.schedule et l'en-tête du fichier), rien d'inventé. Un job inconnu → « eine Hintergrundaufgabe ».
//  L'id ne vit plus qu'en attribut data-job. PUR (sauf la lecture de la clé) ; aucune lecture de plus, aucune écriture.
// ============================================================
import { schalterAn } from "../../../../lib/schalterKarte.js";

export const V2_UEBERWACHUNG_NAMEN = "fix:v2_ueberwachung_namen_1219";
export const ueberwachungNamenAn = () => { try { return schalterAn(V2_UEBERWACHUNG_NAMEN) === true; } catch { return false; } };
export const UNBEKANNTER_JOB = "eine Hintergrundaufgabe";

/** id du job → libellé. Source entre parenthèses : la fonction appelée par le job (supabase/migrations). */
export const JOB_NAMEN = Object.freeze({
  "au-fehlt-server": "Personal: fehlende AU-Bescheinigung melden",                                  // au_fehlt_server_ticken
  "aufbewahrung-inventar": "System: Sicherungen erfassen (nichts wird gelöscht)",                   // aufbewahrung_inventar
  "bestaetigung-ep-erinnern": "Planung: Einsatzplanung erinnern, wenn Schichten unbestätigt sind",  // bestaetigung_einsatzplanung_erinnern
  "dokumente-ablauf": "Dokumente: Ablauf prüfen",                                                   // dokumente_ablauf_pruefen
  "dokumente-blob-nachzug": "Dokumente: Dateien nachziehen",                                        // dokumente_blob_nachziehen
  "erinnerungen-verarbeiten": "Erinnerungen verarbeiten",                                           // erinnerungen_verarbeiten
  "event-log-partitionen": "Verlauf: Monatsablagen vorbereiten",                                    // event_log_partitionen_vorbereiten
  "fuhrpark-adac": "Fuhrpark: Ende des ADAC-Schutzes melden",                                       // fuhrpark_adac_ticken
  "fuhrpark-fristen": "Fuhrpark: ablaufender Führerschein",                                         // fuhrpark_fristen_ticken (Führerschein)
  "fuhrpark-fs-60": "Fuhrpark: Führerschein läuft in 60 Tagen ab",                                  // fuhrpark_fs60_ticken
  "fuhrpark-glocken": "Fuhrpark: TÜV-Fälligkeit",                                                   // fuhrpark_glocken_ticken (TÜV)
  "fuhrpark-tuev-60": "Fuhrpark: TÜV in 60 Tagen fällig",                                           // fuhrpark_tuev60_ticken
  "g6-event-log-pflege": "System: Warnlisten und Pflege des Verlaufs",                              // audit_g6_event_log_pflege
  "geld-lexoffice-auto-abgleich": "Geld: täglicher Abgleich mit Lexoffice",                         // geld_lexoffice_auto_abgleichen
  "geld-lexoffice-auto-freigabe": "Geld: Freigabe der Tankbelege an Lexoffice (mit Einspruchsfrist)", // geld_lexoffice_auto_freigeben
  "ketten-medizin-kopie-weg": "Ketten: Kopien ersetzter Namen nach 30 Tagen löschen",              // ketten_medizin_kopie_weg
  "komm-autopilot-1214": "Kommunikation: läuft von allein",                                         // komm_autopilot_1214_ticken
  "kraftstoff-lexoffice": "Kraftstoff: Tankbelege an Lexoffice",                                    // kraftstoff_lexoffice_ticken
  "ks-schaetz-waechter": "Kraftstoff: Warnung über der Wochenschätzung",                           // ks_schaetz_waechter_ticken
  "kv-spiegel-fehler-alarm": "System: Alarm bei Fehlern der Datenspiegel",                          // kv_spiegel_fehler_alarm
  "l1-abgelehnt-ohne-ersatz": "Planung: Absage ohne Ersatz melden",                                 // l1_abgelehnt_ohne_ersatz_ticken
  "l2-fristen-glocken": "Fristen: Mietrückgabe, Kaution und Stellungnahme",                         // l2_fristen_glocken_ticken
  "l3-klaerung-fristen": "Leistungsnachweise: Frist der Klärung nachhalten",                        // l3_klaerung_fristen_ticken
  "ln-mail": "Leistungsnachweise: Versand per E-Mail",                                              // ln_mail_ticken
  "ln-offenbach-ln-fehlt": "Leistungsnachweise: fehlender unterschriebener Rücklauf",               // ln_offenbach_ln_fehlt_ticken
  "ma-fristen-glocken": "Personal: Fristen der Mitarbeiter (Dokument, Unterweisung, Leistungsnachweis)", // ma_fristen_glocken
  "material-bestand": "Material: Mindestbestand unterschritten",                                    // material_bestand_ticken
  "material-miete-ende": "Material: Ende einer Miete",                                              // material_miete_ende_ticken
  "n3-bg-frist": "Personal: BG-Unfallanzeige binnen 3 Tagen",                                       // n3_bg_frist_ticken
  "n3-fz-tuev-sortie": "Fuhrpark: erledigte TÜV-Glocke zurücknehmen",                               // n3_fz_tuev_aufraeumen
  "n3-ln-kw-fehlt-alle": "Leistungsnachweise: Leistungsnachweis der Woche fehlt",                   // n3_ln_kw_fehlt_alle_ticken
  "n3-lv-verbrauch": "Leistungsnachweise: Verbrauch des Leistungsverzeichnisses",                   // n3_lv_verbrauch_ticken
  "netz-perf-weiter": "Netz: Durchlauf in Abschnitten",                                             // netz_perf_weiter
  "notifications-gelesen-purge": "Mitteilungen: gelesene aufräumen",                                // notifications_gelesen_purgen
  "notify-auto-taeglich": "Mitarbeiter: tägliche Erinnerungen",                                     // notify_auto_taeglich
  "papierkorb-frist": "Papierkorb: nach 30 Tagen leeren (mit Sicherung)",                           // papierkorb_frist_leeren
  "planungsfall-offen-erinnern": "Planung: offenen Planungsfall erinnern",                          // planungsfall_offen_erinnern
  "psa-ausgabe-erinnern": "Material: PSA-Ausgabe unterschreiben lassen",                            // psa_ausgabe_erinnern_ticken
  "push-abo-erinnerung": "Push: Erinnerung an Mitarbeiter ohne Push",                               // push_abo_erinnern
  "push-uhr": "Push: Uhr der Benachrichtigungen",                                                   // push_uhr_ticken
  "push-uhr-kehraus": "Push: alte Laufprotokolle aufräumen",                                        // delete from cron.job_run_details
  "s2-aufbewahrung": "Aufbewahrung: nach sechs Monaten löschen",                                    // s2_aufbewahrung_purgen
  "s2-profil-austritt": "Konten: ausgetretene Mitarbeiter abgleichen",                              // s2_profile_austritt_abgleichen
  "sicherung-taeglich": "System: tägliche Sicherung",                                               // sicherung_taeglich
  "signale-v2-digest": "Signale: Zusammenfassung zustellen",                                        // signale_v2_digest_zustellen
  "smart-dauerauftraege": "Daueraufträge vorbereiten",                                              // smart_dauerauftraege_vorbereiten
  "tagesbericht-auto-erinnerung-morgen": "Tagesbericht: Erinnerung am Morgen",                      // tagesbericht_auto_erinnerung_1128
  "tagesbericht-auto-erinnerung-nachmittag": "Tagesbericht: Erinnerung am Nachmittag",              // tagesbericht_auto_erinnerung_1128
  "team-anforderung-auto-erinnern": "Team-Anforderungen: automatische Erinnerung",                  // team_anforderung_auto_erinnern
  "unterkunft-fristen-glocken": "Unterkunft: Fristen für Miete und Vertrag",                        // uk_fristen_glocken
  "v2-befund-l2": "Zwilling: Befunde als Ereignisse",                                               // v2_befund_l2_ticken
  "v2-ereignisse-r10": "Zwilling: Ereignisse Panne und Schichtende",                                // v2_ereignisse_r10_ticken
  "verlauf-archiv-tage": "Verlauf: Tagesarchive ablegen",                                           // eventlog_kv_tage_archivieren
  "vernetzung-tick": "Vernetzung: fällige Aufträge bereitstellen",                                  // vernetzung_tick
  "waechter-uhr": "Wächter-Uhr (Fristen und Erinnerungen)",                                         // waechter_uhr_ticken
  "waisen-berechnen-stuendlich": "Dateien: verwaiste Dateien markieren",                            // app_state_datei_waisen_berechnen
  "zwilling-kette-woche-mahnen": "Zwilling: fehlende Wochenmessung der Kette mahnen",               // zwilling_kette_woche_mahnen
  "zwilling-tag-vorbei": "Zwilling: Meldungen zu vergangenen Tagen schließen",               // zwilling_tag_vorbei_schliessen
  // 24.12 : planifiés en production, jusqu'ici sans nom
  "abwesenheit-abgleich-server": "Planung: Schichten nach genehmigter Abwesenheit absagen",          // abwesenheit_abgleich_ticken
  "josan-wachen": "Wily: erinnern, wenn etwas eintritt",                                            // josan_wachen_pruefen
  "netz-motor": "Abläufe: Ende eines Schritts erkennen, weitergeben und erinnern",                   // netz_motor_ticken
  "netz-signal-digest": "Abläufe: gesammelte und zurückgehaltene Hinweise zustellen",                // netz_signal_kanal_ticken
  "netz-vorschlaege": "Abläufe: neue Vorschläge aus Ereignissen bilden",                             // tagesbericht_netz_ticken
  "netz-vorschlaege-folgen": "Abläufe: offene Vorschläge nach eingestellter Stufe ausführen",        // netz_vorschlaege_folgen
  "netz-wort-memo-fuellen-1222": "Abläufe: Schutzwörter für schnelles Prüfen vorbereiten",           // netz_wort_memo_fuellen_1222
  "planspiel-prognose-datiert": "Digitaler Zwilling: Prognose festhalten und später vergleichen",    // planspiel_prognose_festhalten
  "signale-faelle-zu": "Meldungen: Erledigtes zurücknehmen (Schichten, Anträge, Aufgaben)",          // signale_faelle_zu_1223
  "signale-faelle-zu-2": "Meldungen: Erledigtes zurücknehmen (Gespräche, Ziele, Notfälle)",          // signale_faelle_zu_2_1223
  "signale-v2-fuhrpark": "Fuhrpark: TÜV, Führerschein und ADAC gemeinsam prüfen",                    // signale_v2_cron_fusion
  "signale-v2-ln-woche": "Leistungsnachweise: fehlende Nachweise der Woche melden",                  // signale_v2_cron_fusion
  "zwilling-ereignis-ende": "Zwilling: gemeldete Ereignisse schließen, wenn ihre Sache geregelt ist",          // zwilling_ereignis_ende_1225
  "zwilling-server-rappel": "Zwilling: Dokumente anfordern und an überfällige Anforderungen erinnern",          // zwilling_server_rappel
  "stufe4-server-lauf": "Zwilling: Aufträge der Verwaltung ohne offenes Fenster ausführen",          // stufe4_lauf
  "tagesbericht-anhang-loeschen": "Tagesbericht: Dateien entfernter Anhänge löschen",                // edge function du même nom
  "v2-lesejournal-purge": "Leseprotokoll: alte Einträge löschen, wenn eine Frist eingestellt ist",   // v2_lesejournal_purgen
  "v2-sicht-audit-purge": "Leseprotokoll: Einträge zu Vorgängen nach zwei Monaten löschen",          // v2_sicht_audit_purgen
  "v2-ueberwachung-waechter": "Zwilling: Zeiten ohne Messung erfassen",                              // 20261219691900, montré par server1219.js
  "zuordnung-suchen": "Belege: Vorschläge für die Zuordnung suchen",                                 // zuordnung_suchen_1223
  "zwilling-fenster-lauf": "Zwilling: alte Gespräche und Baustellen zum Archivieren vorschlagen",    // zwilling_fenster_lauf
  "zwilling-stau-waechter": "Zwilling: melden, was nicht weitergeht",                                // zwilling_stau_ticken
  "zwilling-nachpruefung": "Zwilling: Erledigtes schließen",                                         // zwilling_nachpruefung
  "zwilling-ausfall-abgleich": "Zwilling: geregelte Ausfälle schließen",                             // zwilling_ausfall_abgleichen
  "zwilling-ersatz": "Zwilling: Ersatz prüfen, wenn kein Büro offen ist",                            // zwilling_ersatz_ticken
  "zwilling-geprueft-weg": "Zwilling: gelöste Meldungen nach sieben Tagen entfernen",                // zwilling_geprueft_weg
  "tagesbericht-frist-erinnern": "Tagesbericht: an überfällige Fristen erinnern",                   // tagesbericht_frist_erinnern_ticken_1225
  "zwilling-vorwarnung": "Zwilling: vor einer Frist warnen (heute, morgen)",                         // zwilling_vorwarnung_takt
  "zwilling-ereignis-ausgang": "Zwilling: geregelte Ereignisse schließen",                           // zwilling_ereignis_ausgang_1224
  "zwilling-nacht": "Zwilling: nachts den nächsten Tag durchspielen",                                // zwilling_nacht_ticken
  "server-heilung-waechter": "System: ausgefallene Aufgaben erkennen",                               // server_heilung_waechter
  "server-heilung-lauf": "System: ausgefallene Aufgaben nachholen",                                  // server_heilung_lauf
  "sicherung-waechter": "System: prüfen, ob die tägliche Sicherung da ist",                          // sicherung_waechter
  "dok-glocken-geregelt": "Dokumente: Meldungen zu geregelten Dokumenten zurücknehmen",              // dok_glocken_geregelt_1224
  "glocken-rest-geregelt": "Glocken: Meldungen zu erledigten Sachen zurücknehmen",                   // glocken_rest_geregelt_1224
  "zwilling-vertretung": "Vertretung: Meldungen weitergeben und zurückgeben",                        // zwilling_vertretung_ticken
  "zwilling-vertretung-rechte-1223": "Vertretung: Rechte für den Tag geben",                         // zwilling_vertretung_rechte_erteilen
  "dateien-nacht": "Dateien: ältere Dateien nachts in den Dateispeicher legen",                      // kv_dateien_nacht
});

/** Le libellé d'un job ; inconnu → « eine Hintergrundaufgabe » (jamais l'id). */
export const jobName = (id) => (Object.prototype.hasOwnProperty.call(JOB_NAMEN, String(id)) ? JOB_NAMEN[String(id)] : UNBEKANNTER_JOB);

const IDS = Object.keys(JOB_NAMEN).sort((a, b) => b.length - a.length);
// HOTFIX SELBST 19.12 (COORD2 10:06Z) : sans lookbehind (interdit dans src ; un Safari < 16.4 refuse le motif et le module ne
// se charge plus, clé AUS comprise) — le caractère qui précède est capturé, puis rendu tel quel. Même résultat, à l'octet.
const muster = (id) => new RegExp(`(^|[^\\w-])${id.replace(/[-]/g, "\\-")}(?![\\w-])`, "g");
const MUSTER = IDS.map((id) => [muster(id), id]);
/** Un texte de l'écran (« durch waechter-uhr », « (vernetzung-tick) ») : chaque id de job connu → son libellé. */
export function ohneJobIds(text) {
  if (text == null) return text;
  let out = String(text);
  for (const [re, id] of MUSTER) out = out.replace(re, (_, vor) => vor + jobName(id));
  return out;
}
