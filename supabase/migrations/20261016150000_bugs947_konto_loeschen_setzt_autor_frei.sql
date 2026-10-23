-- ============================================================
--  BUGS-947 · 16.10.2026 — UN COMPTE SE LAISSE SUPPRIMER : LES POINTEURS
--  D'AUTEUR LIBERENT LA FICHE (on delete set null).
--
--  LE MAL, mesure en production le 16.10 : ~190 colonnes d'auteur
--  (created_by, geaendert_von, akteur_id, wer_id, ...) referencent
--  profiles(id) SANS regle de suppression. Tout compte qui a ecrit UNE
--  ligne est indestructible, et l'ecran Konten avale l'erreur (defaut
--  S207-4, corrige par ce meme train). Premiere victime nommee :
--  lohn_stundensaetze.geaendert_von retenait un compte Disposition.
--
--  LA REGLE : l'ACTE reste (la ligne, son contenu, sa date), le LIEN
--  d'auteur part avec le compte. Les sujets metier (mitarbeiter_id des
--  lignes de paie, empfaenger, besitzer) ne sont PAS touches : une Akte
--  avec de la paie reste protegee, c est voulu.
--
-- ============================================================

alter table public.anschlaege drop constraint "anschlaege_created_by_fkey";
alter table public.anschlaege add constraint "anschlaege_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.anschlaege drop constraint "anschlaege_von_id_fkey";
alter table public.anschlaege add constraint "anschlaege_von_id_fkey"
  foreign key (von_id) references public.profiles(id) on delete set null;

alter table public.anwesenheit_befunde drop constraint "anwesenheit_befunde_created_by_fkey";
alter table public.anwesenheit_befunde add constraint "anwesenheit_befunde_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.anwesenheit_selbstmeldungen drop constraint "anwesenheit_selbstmeldungen_created_by_fkey";
alter table public.anwesenheit_selbstmeldungen add constraint "anwesenheit_selbstmeldungen_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.app_config drop constraint "app_config_geaendert_von_fkey";
alter table public.app_config add constraint "app_config_geaendert_von_fkey"
  foreign key (geaendert_von) references public.profiles(id) on delete set null;

alter table public.bareme drop constraint "bareme_wer_id_fkey";
alter table public.bareme add constraint "bareme_wer_id_fkey"
  foreign key (wer_id) references public.profiles(id) on delete set null;

alter table public.baustellen drop constraint "baustellen_created_by_fkey";
alter table public.baustellen add constraint "baustellen_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.baustellen_fotos drop constraint "baustellen_fotos_created_by_fkey";
alter table public.baustellen_fotos add constraint "baustellen_fotos_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.baustellen_hinweise drop constraint "baustellen_hinweise_created_by_fkey";
alter table public.baustellen_hinweise add constraint "baustellen_hinweise_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.baustellen_hinweise drop constraint "baustellen_hinweise_von_id_fkey";
alter table public.baustellen_hinweise add constraint "baustellen_hinweise_von_id_fkey"
  foreign key (von_id) references public.profiles(id) on delete set null;

alter table public.baustellen_loeschlaeufe drop constraint "baustellen_loeschlaeufe_wer_id_fkey";
alter table public.baustellen_loeschlaeufe add constraint "baustellen_loeschlaeufe_wer_id_fkey"
  foreign key (wer_id) references public.profiles(id) on delete set null;

alter table public.berichte drop constraint "berichte_autor_fkey";
alter table public.berichte add constraint "berichte_autor_fkey"
  foreign key (autor) references public.profiles(id) on delete set null;

alter table public.bestaetigung_erinnerungen drop constraint "bestaetigung_erinnerungen_erinnert_von_fkey";
alter table public.bestaetigung_erinnerungen add constraint "bestaetigung_erinnerungen_erinnert_von_fkey"
  foreign key (erinnert_von) references public.profiles(id) on delete set null;

alter table public.buero_abschluss_verlauf drop constraint "buero_abschluss_verlauf_akteur_id_fkey";
alter table public.buero_abschluss_verlauf add constraint "buero_abschluss_verlauf_akteur_id_fkey"
  foreign key (akteur_id) references public.profiles(id) on delete set null;

alter table public.buero_konditionen drop constraint "buero_konditionen_gesetzt_von_id_fkey";
alter table public.buero_konditionen add constraint "buero_konditionen_gesetzt_von_id_fkey"
  foreign key (gesetzt_von_id) references public.profiles(id) on delete set null;

alter table public.buero_monatsabschluss drop constraint "buero_monatsabschluss_von_id_fkey";
alter table public.buero_monatsabschluss add constraint "buero_monatsabschluss_von_id_fkey"
  foreign key (von_id) references public.profiles(id) on delete set null;

alter table public.buero_zeiten drop constraint "buero_zeiten_created_by_fkey";
alter table public.buero_zeiten add constraint "buero_zeiten_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.checkin_korrekturen drop constraint "checkin_korrekturen_akteur_id_fkey";
alter table public.checkin_korrekturen add constraint "checkin_korrekturen_akteur_id_fkey"
  foreign key (akteur_id) references public.profiles(id) on delete set null;

alter table public.checkins drop constraint "checkins_created_by_fkey";
alter table public.checkins add constraint "checkins_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.datei_bearbeitung drop constraint "datei_bearbeitung_created_by_fkey";
alter table public.datei_bearbeitung add constraint "datei_bearbeitung_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.dateien drop constraint "dateien_created_by_fkey";
alter table public.dateien add constraint "dateien_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.datencenter_dokument_overlay drop constraint "datencenter_dokument_overlay_zugeordnet_von_fkey";
alter table public.datencenter_dokument_overlay add constraint "datencenter_dokument_overlay_zugeordnet_von_fkey"
  foreign key (zugeordnet_von) references public.profiles(id) on delete set null;

alter table public.dokument_archiv drop constraint "dokument_archiv_created_by_fkey";
alter table public.dokument_archiv add constraint "dokument_archiv_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.dokument_typen drop constraint "dokument_typen_created_by_fkey";
alter table public.dokument_typen add constraint "dokument_typen_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.dokument_typen drop constraint "dokument_typen_geloescht_von_fkey";
alter table public.dokument_typen add constraint "dokument_typen_geloescht_von_fkey"
  foreign key (geloescht_von) references public.profiles(id) on delete set null;

alter table public.dokumentation_schwellen drop constraint "dokumentation_schwellen_gesetzt_von_fkey";
alter table public.dokumentation_schwellen add constraint "dokumentation_schwellen_gesetzt_von_fkey"
  foreign key (gesetzt_von) references public.profiles(id) on delete set null;

alter table public.dokumentationen drop constraint "dokumentationen_erstellt_von_fkey";
alter table public.dokumentationen add constraint "dokumentationen_erstellt_von_fkey"
  foreign key (erstellt_von) references public.profiles(id) on delete set null;

alter table public.durchfuehrung_befunde drop constraint "durchfuehrung_befunde_created_by_fkey";
alter table public.durchfuehrung_befunde add constraint "durchfuehrung_befunde_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.einsatz_kontrollen drop constraint "einsatz_kontrollen_created_by_fkey";
alter table public.einsatz_kontrollen add constraint "einsatz_kontrollen_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.fahrgemeinschaft_fahrt_mitfahrer drop constraint "fahrgemeinschaft_fahrt_mitfahrer_created_by_fkey";
alter table public.fahrgemeinschaft_fahrt_mitfahrer add constraint "fahrgemeinschaft_fahrt_mitfahrer_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.fahrgemeinschaft_fahrten drop constraint "fahrgemeinschaft_fahrten_created_by_fkey";
alter table public.fahrgemeinschaft_fahrten add constraint "fahrgemeinschaft_fahrten_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.fahrgemeinschaft_probleme drop constraint "fahrgemeinschaft_probleme_created_by_fkey";
alter table public.fahrgemeinschaft_probleme add constraint "fahrgemeinschaft_probleme_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.fahrgemeinschaft_regeln drop constraint "fahrgemeinschaft_regeln_geaendert_von_fkey";
alter table public.fahrgemeinschaft_regeln add constraint "fahrgemeinschaft_regeln_geaendert_von_fkey"
  foreign key (geaendert_von) references public.profiles(id) on delete set null;

alter table public.fahrgemeinschaft_teilnehmer drop constraint "fahrgemeinschaft_teilnehmer_created_by_fkey";
alter table public.fahrgemeinschaft_teilnehmer add constraint "fahrgemeinschaft_teilnehmer_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.fahrgemeinschaft_vorschlaege drop constraint "fahrgemeinschaft_vorschlaege_created_by_fkey";
alter table public.fahrgemeinschaft_vorschlaege add constraint "fahrgemeinschaft_vorschlaege_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.fahrgemeinschaften drop constraint "fahrgemeinschaften_created_by_fkey";
alter table public.fahrgemeinschaften add constraint "fahrgemeinschaften_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.fahrzeug_anfragen drop constraint "fahrzeug_anfragen_created_by_fkey";
alter table public.fahrzeug_anfragen add constraint "fahrzeug_anfragen_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.fahrzeug_dokumente drop constraint "fahrzeug_dokumente_created_by_fkey";
alter table public.fahrzeug_dokumente add constraint "fahrzeug_dokumente_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.fahrzeug_ereignisse drop constraint "fahrzeug_ereignisse_created_by_fkey";
alter table public.fahrzeug_ereignisse add constraint "fahrzeug_ereignisse_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.fahrzeug_kosten drop constraint "fahrzeug_kosten_created_by_fkey";
alter table public.fahrzeug_kosten add constraint "fahrzeug_kosten_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.fahrzeug_protokolle drop constraint "fahrzeug_protokolle_created_by_fkey";
alter table public.fahrzeug_protokolle add constraint "fahrzeug_protokolle_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.fahrzeug_versicherungen drop constraint "fahrzeug_versicherungen_created_by_fkey";
alter table public.fahrzeug_versicherungen add constraint "fahrzeug_versicherungen_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.fahrzeug_zuordnungen drop constraint "fahrzeug_zuordnungen_created_by_fkey";
alter table public.fahrzeug_zuordnungen add constraint "fahrzeug_zuordnungen_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.fahrzeuge drop constraint "fahrzeuge_created_by_fkey";
alter table public.fahrzeuge add constraint "fahrzeuge_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.finanz_ausgaben drop constraint "finanz_ausgaben_created_by_fkey";
alter table public.finanz_ausgaben add constraint "finanz_ausgaben_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.interne_post drop constraint "interne_post_created_by_fkey";
alter table public.interne_post add constraint "interne_post_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.ist_zeiten drop constraint "ist_zeiten_created_by_fkey";
alter table public.ist_zeiten add constraint "ist_zeiten_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.kaskaden drop constraint "kaskaden_wer_id_fkey";
alter table public.kaskaden add constraint "kaskaden_wer_id_fkey"
  foreign key (wer_id) references public.profiles(id) on delete set null;

alter table public.konversationen drop constraint "konversationen_created_by_fkey";
alter table public.konversationen add constraint "konversationen_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.kosten_positionen drop constraint "kosten_positionen_erstellt_von_fkey";
alter table public.kosten_positionen add constraint "kosten_positionen_erstellt_von_fkey"
  foreign key (erstellt_von) references public.profiles(id) on delete set null;

alter table public.kosten_positionen drop constraint "kosten_positionen_geloescht_von_fkey";
alter table public.kosten_positionen add constraint "kosten_positionen_geloescht_von_fkey"
  foreign key (geloescht_von) references public.profiles(id) on delete set null;

alter table public.kosten_zuordnungen drop constraint "kosten_zuordnungen_entschieden_von_fkey";
alter table public.kosten_zuordnungen add constraint "kosten_zuordnungen_entschieden_von_fkey"
  foreign key (entschieden_von) references public.profiles(id) on delete set null;

alter table public.kostenmodell_saetze drop constraint "kostenmodell_saetze_created_by_fkey";
alter table public.kostenmodell_saetze add constraint "kostenmodell_saetze_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.kraftstoff_anfragen drop constraint "kraftstoff_anfragen_bearbeiter_id_fkey";
alter table public.kraftstoff_anfragen add constraint "kraftstoff_anfragen_bearbeiter_id_fkey"
  foreign key (bearbeiter_id) references public.profiles(id) on delete set null;

alter table public.kraftstoff_anfragen drop constraint "kraftstoff_anfragen_created_by_fkey";
alter table public.kraftstoff_anfragen add constraint "kraftstoff_anfragen_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.kraftstoff_belegverluste drop constraint "kraftstoff_belegverluste_created_by_fkey";
alter table public.kraftstoff_belegverluste add constraint "kraftstoff_belegverluste_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.kraftstoff_lohnabzuege drop constraint "kraftstoff_lohnabzuege_created_by_fkey";
alter table public.kraftstoff_lohnabzuege add constraint "kraftstoff_lohnabzuege_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.kraftstoff_nachrichten drop constraint "kraftstoff_nachrichten_created_by_fkey";
alter table public.kraftstoff_nachrichten add constraint "kraftstoff_nachrichten_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.kraftstoff_rueckzahlungen drop constraint "kraftstoff_rueckzahlungen_created_by_fkey";
alter table public.kraftstoff_rueckzahlungen add constraint "kraftstoff_rueckzahlungen_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.kraftstoff_transaktionen drop constraint "kraftstoff_transaktionen_gesendet_von_fkey";
alter table public.kraftstoff_transaktionen add constraint "kraftstoff_transaktionen_gesendet_von_fkey"
  foreign key (gesendet_von) references public.profiles(id) on delete set null;

alter table public.kunden_katalog_preise drop constraint "kunden_katalog_preise_gesetzt_von_fkey";
alter table public.kunden_katalog_preise add constraint "kunden_katalog_preise_gesetzt_von_fkey"
  foreign key (gesetzt_von) references public.profiles(id) on delete set null;

alter table public.leistungsnachweise drop constraint "leistungsnachweise_created_by_fkey";
alter table public.leistungsnachweise add constraint "leistungsnachweise_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.leistungsnachweise drop constraint "leistungsnachweise_geprueft_von_fkey";
alter table public.leistungsnachweise add constraint "leistungsnachweise_geprueft_von_fkey"
  foreign key (geprueft_von) references public.profiles(id) on delete set null;

alter table public.leistungsnachweise drop constraint "leistungsnachweise_zuordnung_bestaetigt_von_fkey";
alter table public.leistungsnachweise add constraint "leistungsnachweise_zuordnung_bestaetigt_von_fkey"
  foreign key (zuordnung_bestaetigt_von) references public.profiles(id) on delete set null;

alter table public.ln_ablehnungen drop constraint "ln_ablehnungen_erstellt_von_fkey";
alter table public.ln_ablehnungen add constraint "ln_ablehnungen_erstellt_von_fkey"
  foreign key (erstellt_von) references public.profiles(id) on delete set null;

alter table public.ln_anfrage_mahnungen drop constraint "ln_anfrage_mahnungen_akteur_id_fkey";
alter table public.ln_anfrage_mahnungen add constraint "ln_anfrage_mahnungen_akteur_id_fkey"
  foreign key (akteur_id) references public.profiles(id) on delete set null;

alter table public.ln_anfragen drop constraint "ln_anfragen_erstellt_von_fkey";
alter table public.ln_anfragen add constraint "ln_anfragen_erstellt_von_fkey"
  foreign key (erstellt_von) references public.profiles(id) on delete set null;

alter table public.ln_dateien drop constraint "ln_dateien_created_by_fkey";
alter table public.ln_dateien add constraint "ln_dateien_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.ln_entscheidungen drop constraint "ln_entscheidungen_akteur_id_fkey";
alter table public.ln_entscheidungen add constraint "ln_entscheidungen_akteur_id_fkey"
  foreign key (akteur_id) references public.profiles(id) on delete set null;

alter table public.ln_klaerungen drop constraint "ln_klaerungen_antwort_von_fkey";
alter table public.ln_klaerungen add constraint "ln_klaerungen_antwort_von_fkey"
  foreign key (antwort_von) references public.profiles(id) on delete set null;

alter table public.ln_klaerungen drop constraint "ln_klaerungen_entschieden_von_fkey";
alter table public.ln_klaerungen add constraint "ln_klaerungen_entschieden_von_fkey"
  foreign key (entschieden_von) references public.profiles(id) on delete set null;

alter table public.ln_klaerungen drop constraint "ln_klaerungen_frage_von_fkey";
alter table public.ln_klaerungen add constraint "ln_klaerungen_frage_von_fkey"
  foreign key (frage_von) references public.profiles(id) on delete set null;

alter table public.ln_zeitraum_freigaben drop constraint "ln_zeitraum_freigaben_akteur_id_fkey";
alter table public.ln_zeitraum_freigaben add constraint "ln_zeitraum_freigaben_akteur_id_fkey"
  foreign key (akteur_id) references public.profiles(id) on delete set null;

alter table public.lohn_abrechnungen drop constraint "lohn_abrechnungen_created_by_fkey";
alter table public.lohn_abrechnungen add constraint "lohn_abrechnungen_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.lohn_abrechnungsstand drop constraint "lohn_abrechnungsstand_abgerechnet_von_fkey";
alter table public.lohn_abrechnungsstand add constraint "lohn_abrechnungsstand_abgerechnet_von_fkey"
  foreign key (abgerechnet_von) references public.profiles(id) on delete set null;

alter table public.lohn_abrechnungsstand drop constraint "lohn_abrechnungsstand_zurueckgenommen_von_fkey";
alter table public.lohn_abrechnungsstand add constraint "lohn_abrechnungsstand_zurueckgenommen_von_fkey"
  foreign key (zurueckgenommen_von) references public.profiles(id) on delete set null;

alter table public.lohn_exporte drop constraint "lohn_exporte_created_by_fkey";
alter table public.lohn_exporte add constraint "lohn_exporte_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.lohn_feiertage drop constraint "lohn_feiertage_geaendert_von_fkey";
alter table public.lohn_feiertage add constraint "lohn_feiertage_geaendert_von_fkey"
  foreign key (geaendert_von) references public.profiles(id) on delete set null;

alter table public.lohn_freigaben drop constraint "lohn_freigaben_freigegeben_von_id_fkey";
alter table public.lohn_freigaben add constraint "lohn_freigaben_freigegeben_von_id_fkey"
  foreign key (freigegeben_von_id) references public.profiles(id) on delete set null;

alter table public.lohn_freigaben drop constraint "lohn_freigaben_zurueck_von_id_fkey";
alter table public.lohn_freigaben add constraint "lohn_freigaben_zurueck_von_id_fkey"
  foreign key (zurueck_von_id) references public.profiles(id) on delete set null;

alter table public.lohn_funktionszusaetze drop constraint "lohn_funktionszusaetze_geaendert_von_fkey";
alter table public.lohn_funktionszusaetze add constraint "lohn_funktionszusaetze_geaendert_von_fkey"
  foreign key (geaendert_von) references public.profiles(id) on delete set null;

alter table public.lohn_klaerungsfaelle drop constraint "lohn_klaerungsfaelle_created_by_fkey";
alter table public.lohn_klaerungsfaelle add constraint "lohn_klaerungsfaelle_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.lohn_konfig drop constraint "lohn_konfig_geaendert_von_fkey";
alter table public.lohn_konfig add constraint "lohn_konfig_geaendert_von_fkey"
  foreign key (geaendert_von) references public.profiles(id) on delete set null;

alter table public.lohn_nachweis_azk drop constraint "lohn_nachweis_azk_autor_id_fkey";
alter table public.lohn_nachweis_azk add constraint "lohn_nachweis_azk_autor_id_fkey"
  foreign key (autor_id) references public.profiles(id) on delete set null;

alter table public.lohn_stundensaetze drop constraint "lohn_stundensaetze_geaendert_von_fkey";
alter table public.lohn_stundensaetze add constraint "lohn_stundensaetze_geaendert_von_fkey"
  foreign key (geaendert_von) references public.profiles(id) on delete set null;

alter table public.lohn_vma_regeln drop constraint "lohn_vma_regeln_geaendert_von_fkey";
alter table public.lohn_vma_regeln add constraint "lohn_vma_regeln_geaendert_von_fkey"
  foreign key (geaendert_von) references public.profiles(id) on delete set null;

alter table public.lohn_zuschlagsregeln drop constraint "lohn_zuschlagsregeln_geaendert_von_fkey";
alter table public.lohn_zuschlagsregeln add constraint "lohn_zuschlagsregeln_geaendert_von_fkey"
  foreign key (geaendert_von) references public.profiles(id) on delete set null;

alter table public.ma_bewertung_ereignisse drop constraint "ma_bewertung_ereignisse_erstellt_von_fkey";
alter table public.ma_bewertung_ereignisse add constraint "ma_bewertung_ereignisse_erstellt_von_fkey"
  foreign key (erstellt_von) references public.profiles(id) on delete set null;

alter table public.ma_bewertung_ereignisse drop constraint "ma_bewertung_ereignisse_zurueckgenommen_von_fkey";
alter table public.ma_bewertung_ereignisse add constraint "ma_bewertung_ereignisse_zurueckgenommen_von_fkey"
  foreign key (zurueckgenommen_von) references public.profiles(id) on delete set null;

alter table public.ma_dokumente drop constraint "ma_dokumente_created_by_fkey";
alter table public.ma_dokumente add constraint "ma_dokumente_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.ma_dokumente drop constraint "ma_dokumente_geloescht_von_fkey";
alter table public.ma_dokumente add constraint "ma_dokumente_geloescht_von_fkey"
  foreign key (geloescht_von) references public.profiles(id) on delete set null;

alter table public.ma_funktionen drop constraint "ma_funktionen_zugeordnet_von_fkey";
alter table public.ma_funktionen add constraint "ma_funktionen_zugeordnet_von_fkey"
  foreign key (zugeordnet_von) references public.profiles(id) on delete set null;

alter table public.ma_konto_bewegungen drop constraint "ma_konto_bewegungen_created_by_fkey";
alter table public.ma_konto_bewegungen add constraint "ma_konto_bewegungen_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.ma_nachweise drop constraint "ma_nachweise_created_by_fkey";
alter table public.ma_nachweise add constraint "ma_nachweise_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.ma_noten_vorschlaege drop constraint "ma_noten_vorschlaege_entschieden_von_fkey";
alter table public.ma_noten_vorschlaege add constraint "ma_noten_vorschlaege_entschieden_von_fkey"
  foreign key (entschieden_von) references public.profiles(id) on delete set null;

alter table public.ma_verfuegbarkeit drop constraint "ma_verfuegbarkeit_gesetzt_von_fkey";
alter table public.ma_verfuegbarkeit add constraint "ma_verfuegbarkeit_gesetzt_von_fkey"
  foreign key (gesetzt_von) references public.profiles(id) on delete set null;

alter table public.material_bewegungen drop constraint "material_bewegungen_created_by_fkey";
alter table public.material_bewegungen add constraint "material_bewegungen_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.material_rueckgaben drop constraint "material_rueckgaben_created_by_fkey";
alter table public.material_rueckgaben add constraint "material_rueckgaben_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.material_stammdaten_tombstones drop constraint "material_stammdaten_tombstones_geloescht_von_fkey";
alter table public.material_stammdaten_tombstones add constraint "material_stammdaten_tombstones_geloescht_von_fkey"
  foreign key (geloescht_von) references public.profiles(id) on delete set null;

alter table public.material_vorschlag_entscheidungen drop constraint "material_vorschlag_entscheidungen_created_by_fkey";
alter table public.material_vorschlag_entscheidungen add constraint "material_vorschlag_entscheidungen_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.medizinisch_zugriffe drop constraint "medizinisch_zugriffe_geoeffnet_von_fkey";
alter table public.medizinisch_zugriffe add constraint "medizinisch_zugriffe_geoeffnet_von_fkey"
  foreign key (geoeffnet_von) references public.profiles(id) on delete set null;

alter table public.mitarbeiter drop constraint "mitarbeiter_created_by_fkey";
alter table public.mitarbeiter add constraint "mitarbeiter_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.mitteilungen drop constraint "mitteilungen_created_by_fkey";
alter table public.mitteilungen add constraint "mitteilungen_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.monatsabschluesse drop constraint "monatsabschluesse_geschlossen_von_fkey";
alter table public.monatsabschluesse add constraint "monatsabschluesse_geschlossen_von_fkey"
  foreign key (geschlossen_von) references public.profiles(id) on delete set null;

alter table public.monatsabschluss_verlauf drop constraint "monatsabschluss_verlauf_akteur_fkey";
alter table public.monatsabschluss_verlauf add constraint "monatsabschluss_verlauf_akteur_fkey"
  foreign key (akteur) references public.profiles(id) on delete set null;

alter table public.nachrichten drop constraint "nachrichten_autor_id_fkey";
alter table public.nachrichten add constraint "nachrichten_autor_id_fkey"
  foreign key (autor_id) references public.profiles(id) on delete set null;

alter table public.nachtraege drop constraint "nachtraege_erfasst_von_fkey";
alter table public.nachtraege add constraint "nachtraege_erfasst_von_fkey"
  foreign key (erfasst_von) references public.profiles(id) on delete set null;

alter table public.nachtrag_verlauf drop constraint "nachtrag_verlauf_akteur_fkey";
alter table public.nachtrag_verlauf add constraint "nachtrag_verlauf_akteur_fkey"
  foreign key (akteur) references public.profiles(id) on delete set null;

alter table public.notation_regeln drop constraint "notation_regeln_gesetzt_von_fkey";
alter table public.notation_regeln add constraint "notation_regeln_gesetzt_von_fkey"
  foreign key (gesetzt_von) references public.profiles(id) on delete set null;

alter table public.personalakte_dokumente drop constraint "personalakte_dokumente_created_by_fkey";
alter table public.personalakte_dokumente add constraint "personalakte_dokumente_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.plan_bloecke drop constraint "plan_bloecke_created_by_fkey";
alter table public.plan_bloecke add constraint "plan_bloecke_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.plan_wochen drop constraint "plan_wochen_created_by_fkey";
alter table public.plan_wochen add constraint "plan_wochen_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.planungs_faelle drop constraint "planungs_faelle_created_by_fkey";
alter table public.planungs_faelle add constraint "planungs_faelle_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.planungs_faelle drop constraint "planungs_faelle_entschieden_von_fkey";
alter table public.planungs_faelle add constraint "planungs_faelle_entschieden_von_fkey"
  foreign key (entschieden_von) references public.profiles(id) on delete set null;

alter table public.presence drop constraint "presence_created_by_fkey";
alter table public.presence add constraint "presence_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.presence drop constraint "presence_genehmigt_von_fkey";
alter table public.presence add constraint "presence_genehmigt_von_fkey"
  foreign key (genehmigt_von) references public.profiles(id) on delete set null;

alter table public.profilbilder drop constraint "profilbilder_created_by_fkey";
alter table public.profilbilder add constraint "profilbilder_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.projekte drop constraint "projekte_angelegt_von_fkey";
alter table public.projekte add constraint "projekte_angelegt_von_fkey"
  foreign key (angelegt_von) references public.profiles(id) on delete set null;

alter table public.psa_artikel drop constraint "psa_artikel_created_by_fkey";
alter table public.psa_artikel add constraint "psa_artikel_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.psa_artikel drop constraint "psa_artikel_geloescht_von_fkey";
alter table public.psa_artikel add constraint "psa_artikel_geloescht_von_fkey"
  foreign key (geloescht_von) references public.profiles(id) on delete set null;

alter table public.psa_bestellungen drop constraint "psa_bestellungen_created_by_fkey";
alter table public.psa_bestellungen add constraint "psa_bestellungen_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.psa_bestellungen drop constraint "psa_bestellungen_geliefert_von_fkey";
alter table public.psa_bestellungen add constraint "psa_bestellungen_geliefert_von_fkey"
  foreign key (geliefert_von) references public.profiles(id) on delete set null;

alter table public.psa_bestellungen drop constraint "psa_bestellungen_geloescht_von_fkey";
alter table public.psa_bestellungen add constraint "psa_bestellungen_geloescht_von_fkey"
  foreign key (geloescht_von) references public.profiles(id) on delete set null;

alter table public.psa_quittungen drop constraint "psa_quittungen_bestaetigt_von_fkey";
alter table public.psa_quittungen add constraint "psa_quittungen_bestaetigt_von_fkey"
  foreign key (bestaetigt_von) references public.profiles(id) on delete set null;

alter table public.rechnung_handzuordnungen drop constraint "rechnung_handzuordnungen_created_by_fkey";
alter table public.rechnung_handzuordnungen add constraint "rechnung_handzuordnungen_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.rechnung_register_importe drop constraint "rechnung_register_importe_akteur_id_fkey";
alter table public.rechnung_register_importe add constraint "rechnung_register_importe_akteur_id_fkey"
  foreign key (akteur_id) references public.profiles(id) on delete set null;

alter table public.rechnung_zuordnungen drop constraint "rechnung_zuordnungen_abgelehnt_von_fkey";
alter table public.rechnung_zuordnungen add constraint "rechnung_zuordnungen_abgelehnt_von_fkey"
  foreign key (abgelehnt_von) references public.profiles(id) on delete set null;

alter table public.rechnung_zuordnungen drop constraint "rechnung_zuordnungen_bestaetigt_von_fkey";
alter table public.rechnung_zuordnungen add constraint "rechnung_zuordnungen_bestaetigt_von_fkey"
  foreign key (bestaetigt_von) references public.profiles(id) on delete set null;

alter table public.rechnung_zuordnungen drop constraint "rechnung_zuordnungen_created_by_fkey";
alter table public.rechnung_zuordnungen add constraint "rechnung_zuordnungen_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.rechnungen drop constraint "rechnungen_created_by_fkey";
alter table public.rechnungen add constraint "rechnungen_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.reset_protokolle drop constraint "reset_protokolle_wer_id_fkey";
alter table public.reset_protokolle add constraint "reset_protokolle_wer_id_fkey"
  foreign key (wer_id) references public.profiles(id) on delete set null;

alter table public.sakra_kanal_lesungen drop constraint "sakra_kanal_lesungen_leser_id_fkey";
alter table public.sakra_kanal_lesungen add constraint "sakra_kanal_lesungen_leser_id_fkey"
  foreign key (leser_id) references public.profiles(id) on delete set null;

alter table public.sakra_kanal_nachrichten drop constraint "sakra_kanal_nachrichten_autor_id_fkey";
alter table public.sakra_kanal_nachrichten add constraint "sakra_kanal_nachrichten_autor_id_fkey"
  foreign key (autor_id) references public.profiles(id) on delete set null;

alter table public.schicht_bestaetigungen drop constraint "schicht_bestaetigungen_created_by_fkey";
alter table public.schicht_bestaetigungen add constraint "schicht_bestaetigungen_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.schicht_zeilen drop constraint "schicht_zeilen_created_by_fkey";
alter table public.schicht_zeilen add constraint "schicht_zeilen_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.schichten drop constraint "schichten_created_by_fkey";
alter table public.schichten add constraint "schichten_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.schulungen drop constraint "schulungen_bezahlt_von_fkey";
alter table public.schulungen add constraint "schulungen_bezahlt_von_fkey"
  foreign key (bezahlt_von) references public.profiles(id) on delete set null;

alter table public.schulungen drop constraint "schulungen_created_by_fkey";
alter table public.schulungen add constraint "schulungen_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.schulungen drop constraint "schulungen_geloescht_von_fkey";
alter table public.schulungen add constraint "schulungen_geloescht_von_fkey"
  foreign key (geloescht_von) references public.profiles(id) on delete set null;

alter table public.showroom_beitraege drop constraint "showroom_beitraege_gepinnt_von_fkey";
alter table public.showroom_beitraege add constraint "showroom_beitraege_gepinnt_von_fkey"
  foreign key (gepinnt_von) references public.profiles(id) on delete set null;

alter table public.sicherungen drop constraint "sicherungen_wer_id_fkey";
alter table public.sicherungen add constraint "sicherungen_wer_id_fkey"
  foreign key (wer_id) references public.profiles(id) on delete set null;

alter table public.sonstige_antraege drop constraint "sonstige_antraege_bearbeitet_von_fkey";
alter table public.sonstige_antraege add constraint "sonstige_antraege_bearbeitet_von_fkey"
  foreign key (bearbeitet_von) references public.profiles(id) on delete set null;

alter table public.sonstige_antraege drop constraint "sonstige_antraege_entfallen_von_fkey";
alter table public.sonstige_antraege add constraint "sonstige_antraege_entfallen_von_fkey"
  foreign key (entfallen_von) references public.profiles(id) on delete set null;

alter table public.sonstige_antraege drop constraint "sonstige_antraege_umgesetzt_von_fkey";
alter table public.sonstige_antraege add constraint "sonstige_antraege_umgesetzt_von_fkey"
  foreign key (umgesetzt_von) references public.profiles(id) on delete set null;

alter table public.statistik_eigene_kosten drop constraint "statistik_eigene_kosten_erfasst_von_fkey";
alter table public.statistik_eigene_kosten add constraint "statistik_eigene_kosten_erfasst_von_fkey"
  foreign key (erfasst_von) references public.profiles(id) on delete set null;

alter table public.statistik_entscheidung_verlauf drop constraint "statistik_entscheidung_verlauf_von_fkey";
alter table public.statistik_entscheidung_verlauf add constraint "statistik_entscheidung_verlauf_von_fkey"
  foreign key (von) references public.profiles(id) on delete set null;

alter table public.statistik_entscheidungen drop constraint "statistik_entscheidungen_vorgeschlagen_von_fkey";
alter table public.statistik_entscheidungen add constraint "statistik_entscheidungen_vorgeschlagen_von_fkey"
  foreign key (vorgeschlagen_von) references public.profiles(id) on delete set null;

alter table public.statistik_kostenmodell drop constraint "statistik_kostenmodell_gesetzt_von_fkey";
alter table public.statistik_kostenmodell add constraint "statistik_kostenmodell_gesetzt_von_fkey"
  foreign key (gesetzt_von) references public.profiles(id) on delete set null;

alter table public.statistik_wirtschaftsregeln drop constraint "statistik_wirtschaftsregeln_gesetzt_von_fkey";
alter table public.statistik_wirtschaftsregeln add constraint "statistik_wirtschaftsregeln_gesetzt_von_fkey"
  foreign key (gesetzt_von) references public.profiles(id) on delete set null;

alter table public.stellungnahme_antworten drop constraint "stellungnahme_antworten_erfasst_von_fkey";
alter table public.stellungnahme_antworten add constraint "stellungnahme_antworten_erfasst_von_fkey"
  foreign key (erfasst_von) references public.profiles(id) on delete set null;

alter table public.stellungnahme_verursacher drop constraint "stellungnahme_verursacher_entschieden_von_fkey";
alter table public.stellungnahme_verursacher add constraint "stellungnahme_verursacher_entschieden_von_fkey"
  foreign key (entschieden_von) references public.profiles(id) on delete set null;

alter table public.stellungnahmen drop constraint "stellungnahmen_erledigt_von_fkey";
alter table public.stellungnahmen add constraint "stellungnahmen_erledigt_von_fkey"
  foreign key (erledigt_von) references public.profiles(id) on delete set null;

alter table public.stellungnahmen drop constraint "stellungnahmen_erstellt_von_fkey";
alter table public.stellungnahmen add constraint "stellungnahmen_erstellt_von_fkey"
  foreign key (erstellt_von) references public.profiles(id) on delete set null;

alter table public.steuerfall_antworten drop constraint "steuerfall_antworten_wer_id_fkey";
alter table public.steuerfall_antworten add constraint "steuerfall_antworten_wer_id_fkey"
  foreign key (wer_id) references public.profiles(id) on delete set null;

alter table public.tankbeleg_zuordnungen drop constraint "tankbeleg_zuordnungen_created_by_fkey";
alter table public.tankbeleg_zuordnungen add constraint "tankbeleg_zuordnungen_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.tankbelege drop constraint "tankbelege_geprueft_von_fkey";
alter table public.tankbelege add constraint "tankbelege_geprueft_von_fkey"
  foreign key (geprueft_von) references public.profiles(id) on delete set null;

alter table public.todo_nachrichten drop constraint "todo_nachrichten_von_fkey";
alter table public.todo_nachrichten add constraint "todo_nachrichten_von_fkey"
  foreign key (von) references public.profiles(id) on delete set null;

alter table public.todo_status_verlauf drop constraint "todo_status_verlauf_wer_id_fkey";
alter table public.todo_status_verlauf add constraint "todo_status_verlauf_wer_id_fkey"
  foreign key (wer_id) references public.profiles(id) on delete set null;

alter table public.todos drop constraint "todos_geprueft_von_fkey";
alter table public.todos add constraint "todos_geprueft_von_fkey"
  foreign key (geprueft_von) references public.profiles(id) on delete set null;

alter table public.todos drop constraint "todos_zugewiesen_von_fkey";
alter table public.todos add constraint "todos_zugewiesen_von_fkey"
  foreign key (zugewiesen_von) references public.profiles(id) on delete set null;

alter table public.unterkuenfte drop constraint "unterkuenfte_created_by_fkey";
alter table public.unterkuenfte add constraint "unterkuenfte_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.unterkunft_belegungen drop constraint "unterkunft_belegungen_created_by_fkey";
alter table public.unterkunft_belegungen add constraint "unterkunft_belegungen_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.unterkunft_betten drop constraint "unterkunft_betten_created_by_fkey";
alter table public.unterkunft_betten add constraint "unterkunft_betten_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.unterkunft_regeln drop constraint "unterkunft_regeln_geaendert_von_fkey";
alter table public.unterkunft_regeln add constraint "unterkunft_regeln_geaendert_von_fkey"
  foreign key (geaendert_von) references public.profiles(id) on delete set null;

alter table public.unterkunft_vertraege drop constraint "unterkunft_vertraege_created_by_fkey";
alter table public.unterkunft_vertraege add constraint "unterkunft_vertraege_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.unterkunft_zahlungen drop constraint "unterkunft_zahlungen_created_by_fkey";
alter table public.unterkunft_zahlungen add constraint "unterkunft_zahlungen_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.unterkunft_zahlungseingaenge drop constraint "unterkunft_zahlungseingaenge_created_by_fkey";
alter table public.unterkunft_zahlungseingaenge add constraint "unterkunft_zahlungseingaenge_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.unterkunft_zuordnungen drop constraint "unterkunft_zuordnungen_created_by_fkey";
alter table public.unterkunft_zuordnungen add constraint "unterkunft_zuordnungen_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.urlaub_buchungen drop constraint "urlaub_buchungen_gebucht_von_fkey";
alter table public.urlaub_buchungen add constraint "urlaub_buchungen_gebucht_von_fkey"
  foreign key (gebucht_von) references public.profiles(id) on delete set null;

alter table public.urlaub_freigaben drop constraint "urlaub_freigaben_angefordert_von_fkey";
alter table public.urlaub_freigaben add constraint "urlaub_freigaben_angefordert_von_fkey"
  foreign key (angefordert_von) references public.profiles(id) on delete set null;

alter table public.urlaub_freigaben drop constraint "urlaub_freigaben_entschieden_von_fkey";
alter table public.urlaub_freigaben add constraint "urlaub_freigaben_entschieden_von_fkey"
  foreign key (entschieden_von) references public.profiles(id) on delete set null;

alter table public.urlaub_konto drop constraint "urlaub_konto_geaendert_von_fkey";
alter table public.urlaub_konto add constraint "urlaub_konto_geaendert_von_fkey"
  foreign key (geaendert_von) references public.profiles(id) on delete set null;

alter table public.whatsapp_rueckmeldungen drop constraint "whatsapp_rueckmeldungen_created_by_fkey";
alter table public.whatsapp_rueckmeldungen add constraint "whatsapp_rueckmeldungen_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.whatsapp_rueckmeldungen_17_07 drop constraint "whatsapp_rueckmeldungen_erfasst_von_fkey";
alter table public.whatsapp_rueckmeldungen_17_07 add constraint "whatsapp_rueckmeldungen_erfasst_von_fkey"
  foreign key (erfasst_von) references public.profiles(id) on delete set null;

alter table public.whatsapp_rueckmeldungen_17_07 drop constraint "whatsapp_rueckmeldungen_validiert_von_fkey";
alter table public.whatsapp_rueckmeldungen_17_07 add constraint "whatsapp_rueckmeldungen_validiert_von_fkey"
  foreign key (validiert_von) references public.profiles(id) on delete set null;

alter table public.wiederherstellung_abbrueche drop constraint "wiederherstellung_abbrueche_quittiert_von_fkey";
alter table public.wiederherstellung_abbrueche add constraint "wiederherstellung_abbrueche_quittiert_von_fkey"
  foreign key (quittiert_von) references public.profiles(id) on delete set null;

alter table public.wochen_abschluesse drop constraint "wochen_abschluesse_gesetzt_von_fkey";
alter table public.wochen_abschluesse add constraint "wochen_abschluesse_gesetzt_von_fkey"
  foreign key (gesetzt_von) references public.profiles(id) on delete set null;

alter table public.wochen_abschluss_verlauf drop constraint "wochen_abschluss_verlauf_akteur_fkey";
alter table public.wochen_abschluss_verlauf add constraint "wochen_abschluss_verlauf_akteur_fkey"
  foreign key (akteur) references public.profiles(id) on delete set null;

alter table public.wochen_bestaetigungen drop constraint "wochen_bestaetigungen_created_by_fkey";
alter table public.wochen_bestaetigungen add constraint "wochen_bestaetigungen_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.wochenplan_versand drop constraint "wochenplan_versand_gesendet_von_fkey";
alter table public.wochenplan_versand add constraint "wochenplan_versand_gesendet_von_fkey"
  foreign key (gesendet_von) references public.profiles(id) on delete set null;

alter table public.zeitbefunde drop constraint "zeitbefunde_created_by_fkey";
alter table public.zeitbefunde add constraint "zeitbefunde_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.zuweisungen drop constraint "zuweisungen_created_by_fkey";
alter table public.zuweisungen add constraint "zuweisungen_created_by_fkey"
  foreign key (created_by) references public.profiles(id) on delete set null;

alter table public.zuweisungen drop constraint "zuweisungen_whatsapp_validiert_von_fkey";
alter table public.zuweisungen add constraint "zuweisungen_whatsapp_validiert_von_fkey"
  foreign key (whatsapp_validiert_von) references public.profiles(id) on delete set null;
