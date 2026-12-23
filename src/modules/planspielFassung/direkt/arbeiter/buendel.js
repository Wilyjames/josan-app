// PLANSPIEL-FASSUNG, DIRECT (K7, 23.12.2026) : les petites lectures que le serveur sait rendre ensemble (public.planspiel_buendel_lesen_1223, migration 20261222180710).
//  Une lecture qui n'est pas ici part seule. La liste et celle de la migration sont la même (banc buendel-pglite.test.js).
export const BUENDEL_RUF = 'planspiel_buendel_lesen_1223', BUENDEL_MAX = 12, BUENDEL_MS = 6000
export const BUENDEL = new Set([
  'app_state_eigen_lesen', 'app_state_lesbar', 'autopilot_stufen_lesen', 'client_fehler_uebersicht', 'dispo_gruppe_lesen',
  'ma_status_lesen', 'n3_ereignis_starts_lesen', 'netz_dossier_profil_lesen', 'netz_eskalation_lesen', 'netz_leitung_lesen',
  'netz_messung', 'netz_profil_verteilung_lesen', 'netz_schritt_ende_lesen', 'netz_signal_regler_waechter_tage', 'netz_zwilling_verlauf',
  'planspiel_fassung_fakten', 'planspiel_gedaechtnis_zahlen', 'planspiel_kom_lesen', 'planspiel_motoren_lesen_1223', 'planspiel_regler_zahlen',
  'planspiel_signale_zahlen', 'planspiel_tagesberichte_kurz_1223', 'planspiel_zeit_lesen_1223', 'push_erreichbarkeit', 'smart_vorbereitungen_lesen',
  'tagesbericht_ablaeufe_lesen', 'tagesbericht_draehte_lesen', 'tagesbericht_konten_namen', 'tagesbericht_stamm_lesen', 'tagesbericht_stand',
  'tagesbericht_team', 'tagesbericht_vertretungsplan', 'team_alle_lesen', 'v2_erinnerungen_zurueckgezogen', 'v2_selbst_faelle',
  'v2_sichtbare_baustellen_1220', 'verbandbuch_lesen', 'zwilling_ablauf_stufen_lesen', 'zwilling_auftraege_lesen', 'zwilling_autonomie_lesen',
  'zwilling_buero_offen_lesen', 'zwilling_dossier_lesen', 'zwilling_ersatz_offene', 'zwilling_fakten_lesen', 'zwilling_fristen_wirksam',
  'zwilling_katalog_lesen', 'zwilling_katalog_stand', 'zwilling_kette_woche_spanne', 'zwilling_mein_zwilling_profil_lesen', 'zwilling_messung_lesen',
  'zwilling_profilziel_soll_lesen', 'zwilling_regler_lesen', 'zwilling_schutz_regler_lesen', 'zwilling_selbststaendigkeit_lesen', 'zwilling_soll_lesen',
  'zwilling_stufe5_lesen', 'zwilling_traeger_lesen', 'zwilling_vertretung_bis_lesen', 'zwilling_vorausblick_fakten',
])
