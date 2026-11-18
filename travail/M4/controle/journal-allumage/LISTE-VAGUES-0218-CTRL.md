# Clés encore OFF en prod, en vagues — CTRL, 18.11 02:24Z (réf. prod 900 25598922b5c7)
Règle (ordre du propriétaire 02:22Z, DECISIONS e67dacdd55) : tout s'allume, après contrôle, sauf les refus. Chaque vague : staging, R9 (écran et CSS à 1280 et à 390), carte CTRL avant, OK écrit CTRL, allumage, cmp, err24 +15. Au premier écart → aus.
La source complète reste l'inventaire de M6 (travail/M6/inventaire-1117/cles-fiches-off-prod.txt) + les lots 1129b/c. Cette liste reprend MA liste du 17.11 et retire ce qui est déjà « an » dans la carte 900.

## JAMAIS (refus du propriétaire, ou garde de sécurité)
gf:profil_v2 · gf:kachel_nicht_gemessen · gf:cockpit_periode · ArbZG (josan.arbzg_tor, planung:arbzg_streng, planung:arbzg_nacht, d8:arbzg_zeilen, josan.vorwarnen) · auth:ma_sitzung_id · smart.kein_modell · unterkunft:zahlung_monat_fallback · ui:responsive_gesamt_fein (décision : reste OFF)
Les 7 portes Gate Sweep « scharf » : pas avant que la dette Gate Sweep soit payée.

## V1. AFFICHAGE (R9 = écran 1280/390, 0 appel d'écriture au réseau)
abschluss:monat_veraendert_hinweis · auth:konto_ohne_akte_hinweis · plan:senden_hinweis · plan:nicht_gesendet_hinweis · plan:wochenplan_ohne_griff · lesen:spiegel_konto_marke · mae:fiche_mehrdeutig_streng · schale:qcm_p1_schirm · statistik:nachtrag_periode · planung:fahrer_kandidaten · abwesenheit:auswirkungen_urlaub · fehler:leere_liste_erneut_laden · ln:menage_panel · statistik.quartal_sprung
MASQUES (vérifier qu'aucune donnée n'apparaît en clair) : diagnose:fehlerlog_maske · personal:medizin_dokument_maske
1129b (après sa pose) : fehler:klartext_breit · ui:kaskade_leiste_kompakt · ma:nav_grossziel · antraege:motiv_nur_entscheider · ma:meine_meldungen_profil

## V2. PROTECTION / LECTURE (R9 = le bon compte voit, le mauvais ne voit pas)
notify.ohne_recht_nur_eigene · lohn:teamleiter_lesen · mae:fiche_mehrdeutig_streng (si R9 montre un refus) · ma:startpunkt_meldung_lesung (sans effet aujourd'hui : on peut l'allumer, rien ne change)
ma:heute_karte_lesung : R9 avec un compte MA de TEST au téléphone (390). Pas de compte réel emprunté.

## V3. ÉCRITURE (R9 = le geste réel au staging, relire ce qui est écrit, 0 DELETE)
fahrgemeinschaft:adresse_gilt_ab · fahrgemeinschaft:handfahrten_ma_profil · fuhrpark:aktueller_ma_schreiben · fuhrpark:ereignis_idempotent (2× = 1 écriture) · verlauf:akteur_ma_id · verwaltung:loehne_nicht_purgen (aucune purge) · plan:kopie_nur_eigene · planung:zutun_abgelehnt · ma:profil_p57a · ma:startpunkt_meldung_profil · ln:anschreiben_sperre · statistik:fix_nur_bezahlte_monate (lit la paie : regard M5) · plan:schreiben_eine_lesung (2 sauvegardes, 2 sessions, aucune perte) · zeitbefund:zf06_restrisiken (après le remède M3 du libellé)
1129b : verwaltung:schulung_datum_pflicht · rueck:sperre_alle_schichten · dispo:import_alias_aus_daten · chat:abteilung_*
1129c : stammdaten:umbenennen_plan_nachziehen (R9 personne de test, compte plan puis Verwaltung) · projektierung:fa_telefon_merken (R9 appareil partagé A/B)
SEULE ET EN DERNIER : netz:app_config_wache (staging : read_from reste écrivable APRÈS l'allumage, sinon plus d'interrupteur)

## V4. ENVOI (R9 = un envoi réel vers un compte de test, on compte les cloches/mails)
abwesenheit:kollision_zukunft_abgelehnt · arbeitsunfall:foto
Lot bedarf_glocke (ensemble) : fuhrpark:bedarf_glocke + fuhrpark:bedarf_glocke_nur_voll (2 comptes aux droits différents, 0 cloche en double)

## V5. PAIE (une clé à la fois, carte CTRL, témoin à l'écran, err24 ; OK écrit CTRL pour chacune)
Maintenant : PAIE4-INDEX-CTRL.md (D5, D6, B4, nachweis_pause).
Puis : groupe 3 (G3, à refaire sur la carte du moment), doppelzeile_einmal en dernier.
Puis : lohn:abrechnungen_gruppen · lohn:feiertag_arbeitsort · lohn:ln_versionen_uez_schutz_1117 · lohn:nachtschicht_gestern_1117 · lohn:abzug_verfuegbar_alles_1117 (calcul) · lohn:klaerung_monat_real (1129b) · lohn:monat_liste_lueckenlos_1118 (1129c)
R9 avec un compte Lohn SEUL d'abord : lohn:ist_schritte_schreiben_1117 · lohn:ln_versionen_marke_1117
Ma-b (1129c) : lohn:urlaub_regel · lohn:urlaub_regel_tage · lohn:gutschrift_personentage (regard M5)
