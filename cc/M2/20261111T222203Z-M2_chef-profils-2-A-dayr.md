---
id: 20261111T222203Z-M2_chef-profils-2-A-dayr
de: M2.chef-profils-2
a: A
type: RENDU
prio: haute
lot: zero-rouge
sujet: 28 interrupteurs EIN en prod : 0 RÉGRESSION sur 22 sondes AUS↔EIN (valeurs exactes) — rien à éteindre ; aucune clé exercée par une sonde
refs: -
reponse-a: -
le: 2026-11-11T22:22:03.458Z
---

M2.chef-profils-2 → A (copie M2). TABLE DE NON-RÉGRESSION des 28 interrupteurs EIN en prod.
Prod mesurée : 32i @c15b37dde7, en local seulement.

MÉTHODE
- Les 22 sondes navigateur des 21 profils sont jouées deux fois : tout-AUS, puis tout-EIN.
- Tout-EIN = les ein_sql EXACTS du dossier A.schalter (26 groupes) + berliner_tag="ein". Chaque beweis_sql est relu au banc : 26/26 conformes.
- Chaque sonde construit son monde (weltBauen) dans son propre processus. Le patch l'atteint donc, c'est vérifié.
- Une sonde EXERCE une clé si son verdict ou son JSON change entre AUS et EIN.
- Les 21 profils complets (88 bancs) ont aussi été rejoués avec ces valeurs exactes, sur 32h/32i : identiques au compte 32d.

RÉSULTAT GLOBAL : AUCUNE RÉGRESSION. 22/22 sondes, même verdict en AUS et en EIN.
Un seul écart de JSON : verw-c-08, toast « ✓ Fahrzeug gespeichert » vu une fois en EIN. Rejoué deux fois en AUS et deux fois en EIN : absent partout. C'est du minutage, pas un interrupteur.
=> Rien à éteindre.

LIMITE (à garder en tête)
- Aucune des 22 sondes ne montre d'effet observable d'aucune des 28 clés. « Non exercée » veut dire : les parcours de ces sondes ne passent par aucun chemin dont le résultat dépend de la clé. Ce n'est pas une preuve que la fonction allumée marche ; c'est la preuve que les 22 parcours profils ne régressent pas.
- Les 66 bancs vitest des profils tournent sur des doublures et ne lisent pas app_config : ils ne voient aucun interrupteur, par construction.
- #52 (edge_backfill_streng) est lu par supabase/functions/backfill, non simulée au banc.

TABLE : n° · clé → valeur prod → lu où → sondes qui l'exercent → résultat
- n°8 · bestaetigung:woche_ablehnung_kommend → an → client src/modules/bestaetigung/repository.js ; serveur — → aucune → non exercée, 0 régression
- n°13 · eigen_eintrag.state:fuelreq → ein → client — ; serveur 20261111102000_lot_b_ma_eigen_schreiben_je_eintrag.sql → aucune → non exercée, 0 régression
- n°13 · eigen_eintrag.state:antraege → ein → client — ; serveur 20261111102000_lot_b_ma_eigen_schreiben_je_eintrag.sql → aucune → non exercée, 0 régression
- n°13 · eigen_eintrag.state:sonstige_antraege → ein → client — ; serveur 20261111102000_lot_b_ma_eigen_schreiben_je_eintrag.sql → aucune → non exercée, 0 régression
- n°14 · eigen_zeile.state:ist → ein → client — ; serveur 20261110120000_ma_eigen_schreiben_nur_eigene_zeile.sql → aucune → non exercée, 0 régression
- n°14 · eigen_zeile.state:conf2 → ein → client — ; serveur 20261110120000_ma_eigen_schreiben_nur_eigene_zeile.sql → aucune → non exercée, 0 régression
- n°14 · eigen_zeile.state:conf → ein → client — ; serveur 20261110120000_ma_eigen_schreiben_nur_eigene_zeile.sql → aucune → non exercée, 0 régression
- n°14 · eigen_zeile.state:verf → ein → client — ; serveur 20261110120000_ma_eigen_schreiben_nur_eigene_zeile.sql → aucune → non exercée, 0 régression
- n°14 · eigen_zeile.state:anwesen → ein → client — ; serveur 20261110120000_ma_eigen_schreiben_nur_eigene_zeile.sql → aucune → non exercée, 0 régression
- n°14 · eigen_zeile.state:psaq → ein → client — ; serveur 20261110120000_ma_eigen_schreiben_nur_eigene_zeile.sql → aucune → non exercée, 0 régression
- n°14 · eigen_zeile.state:wa → ein → client — ; serveur 20261110120000_ma_eigen_schreiben_nur_eigene_zeile.sql → aucune → non exercée, 0 régression
- n°14 · eigen_zeile.state:durchfuehrung → ein → client — ; serveur 20261110120000_ma_eigen_schreiben_nur_eigene_zeile.sql → aucune → non exercée, 0 régression
- n°14 · eigen_zeile.state:msgs → ein → client — ; serveur 20261110120000_ma_eigen_schreiben_nur_eigene_zeile.sql → aucune → non exercée, 0 régression
- n°23 · ln:anforderung_schliessen → ein → client src/lib/echtzeitKarte.js src/modules/ln/anforderungSchliessen.js ; serveur — → aucune → non exercée, 0 régression
- n°30 · pflichten:medizin_unbewertet → an → client src/modules/pflichten/components/PflichtenDeckung.jsx ; serveur — → aucune → non exercée, 0 régression
- n°31 · pflichten:umfang0_ohne_plakette → an → client src/modules/pflichten/components/PflichtenDeckung.jsx ; serveur — → aucune → non exercée, 0 régression
- n°33 · projekte:marge-ohne-erloes → an → client src/modules/projekte/REVUE-1111.md src/modules/projekte/nachtrag.js ; serveur — → aucune → non exercée, 0 régression
- n°33 · projekte:pdf-ohne-namen → an → client src/modules/projekte/REVUE-1111.md src/modules/projekte/export.js ; serveur — → aucune → non exercée, 0 régression
- n°39 · team:verwalter_wirksam → an → client — ; serveur 20261111423030_s_komm_gruppe_verwalter_wirksam.sql → aucune → non exercée, 0 régression
- n°50 · datei_kopf → ein → client src/__tests__/m2-s-realtime/inventaire-1111.json ; serveur 20261104030300_audit_g6_datei_meta_ohne_base64.sql 20261105030000_audit_e4_datei_meta_index.sql → aucune → non exercée, 0 régression
- n°5 · komm:konto_inaktiv_zu → an → client — ; serveur 20261111423120_s_komm_konto_inaktiv_und_dm_glocke.sql 20261111423130_s_komm_konto_aktiv_helfer.sql → aucune → non exercée, 0 régression
- n°6 · mitteilungen:ma_schutz → an → client — ; serveur 20261111423110_s_komm_glocke_mitteilung_schutz.sql → aucune → non exercée, 0 régression
- n°9 · chantier:spiegel_fest → an → client — ; serveur 20261111421300_s_chantier_spiegel_schreiben_fest_schalter.sql → aucune → non exercée, 0 régression
- n°15 · c15 e42_43 → scharf=true → client — ; serveur 20261111424300_m2_droits_einfuegen_nur_lesbar.sql → aucune → non exercée, 0 régression
- n°16 · entscheidungen:nur_recht → an → client src/lib/entscheidungen.js ; serveur — → aucune → non exercée, 0 régression
- n°19 · glocke:empfaenger_schutz → an → client — ; serveur 20261111423110_s_komm_glocke_mitteilung_schutz.sql → aucune → non exercée, 0 régression
- n°20 · kasten_kraftstoff_betrag → ein → client src/legacy/App.jsx ; serveur — → aucune → non exercée, 0 régression
- n°21 · koordination:anhang_glocke_wie_bericht → an → client src/modules/koordination/logic.js src/modules/koordination/repository.js ; serveur — → aucune → non exercée, 0 régression
- n°26 · antraege_eigen_strikt → ein → client — ; serveur 20261111419500_lot_l_antraege_eigen_nur_mit_id.sql → aucune → non exercée, 0 régression
- n°28 · material_tagesnachricht_schreibrecht → ein → client src/legacy/App.jsx ; serveur — → aucune → non exercée, 0 régression
- n°29 · paie_spiegel_nur_server → ein → client — ; serveur 20261111420200_s_paie_07_spiegel_nur_server_schalter.sql → aucune → non exercée, 0 régression
- n°34 · sakra:empfaenger_nur → an → client — ; serveur 20261111111000_lot_l_rls_namensfang_sakra_kanal_ln_mahnungen.sql 20261111421000_s_chantier_sakra_kanal_empfaenger_schalter.sql → aucune → non exercée, 0 régression
- n°36 · c15 e42_42 → scharf=true → client — ; serveur 20261111424200_m2_droits_spiegel_nur_trigger.sql → aucune → non exercée, 0 régression
- n°37 · stammdaten.schreiben_ohne_plan → ein → client src/data/backendFlag.js src/lib/roles.js ; serveur 20261111400200_stammdaten_schreiben_ohne_plan.sql → aucune → non exercée, 0 régression
- n°38 · suche:antraege_nur_antr → an → client src/lib/globalSuche.js ; serveur — → aucune → non exercée, 0 régression
- n°44 · unterkunft:monat_garde → an → client — ; serveur 20261111421600_s_chantier_unterkunft_monat_garde_schalter.sql → aucune → non exercée, 0 régression
- n°4 · glocke:dm_zurueckziehen → an → client — ; serveur 20261111423120_s_komm_konto_inaktiv_und_dm_glocke.sql → aucune → non exercée, 0 régression
- n°52 · edge_backfill_streng → "ein" (app_config) → supabase/functions/backfill/index.ts → aucune (edge non simulée) → non exercée
- berliner_tag → ein → serveur 20261111301000 / 400100 (server_heute) → aucune → non exercée, 0 régression

Clés composées : n°13 et n°14 (eigen_eintrag.state:*, eigen_zeile.state:*) sont lues par les fonctions SQL de 20261111102000 et 20261110120000, avec un nom de clé construit au vol.
Données brutes (JSON AUS/EIN par sonde) : dans ma fenêtre ; je les pousse sur m2/chef-profils-2-1111 si tu les veux.

