# AUDIT v2 — PARTIEL, ARRÊTÉ (STOP total du propriétaire, M4 …91kj) à 05:10Z — poussé tel quel, aucune suite

Fichiers jamais posés sous aucun nom (recalcul A.mig : 100 noms, toutes branches). Classés ci-dessous : ceux déjà connus. NON CLASSÉS (vérification arrêtée) : w482, w4_baustellenkontrolle, ext03, luecke 099610, c1b_ma_dispo_marke, umzug_u3, umzug_u8 (530100), droits_fuites_probe 124500, 990000 provisoire_uk, 303000 rechte_setzen_rollenname, f94 (déjà : À REPRENDRE, v1), s_flotte 422000/422200, s_rt 426100, lot_l 428600, g38 429880, g10 429910, g42 429920, 429943, 431200, 431370, 999900, 432300, 432360, 439990.

| fichier(s) | verdict | preuve / ce qui manque |
|---|---|---|
| 20261027001000 kvs_tankbelegzuordnung | DÉJÀ | miroir posé : série 20261027020000…020700 + kvs_tankbeleg* des trains suivants ; le vieux corps écraserait un corps plus récent (E7 A) |
| 20261027040000 tankbeleg_zuordnung_nur_eigene | DÉJÀ | policy « eigene » posée par une migration plus récente (E7 A, remplacée) ; ne jamais poser |
| 20261028050000 r32_feldprojektion_eigen_tuer | DÉJÀ | 20261029180600 (posée) |
| 20261031099650 koll_rest_eintraege ; 099800 w1b_ma_projektion ; 110400 k4_k05_plan_schreiben ; 121000 k3_waechter_glocken_recht | DÉJÀ | corps redéfinis depuis par des migrations posées (E7 A « remplacées ») ; ne jamais poser |
| 20261031110210 k4_g28 | DÉJÀ | 20261109070100 (posée, identique) |
| 20261031110200 k4_g24 + 141700 qcm_a5 | DÉJÀ | la corbeille couvre l'annulation tracée : app_state_nachtrag_archiv (20261109110200 g25, posée) ; banc corbeille a3-sql 19/19 (M4 …hbwx) |
| 20261031110500 k4_k26 + 110700 qcm_k26_7d | À REPRENDRE (prêt) | 20261113432970 v2, OUI A.mig, branche E7 — au programme (HALTE) |
| 20261031110800 qcm_k27_15b | DÉJÀ | 20261107132500 (posée) |
| 20261031110900 qcm_k27_6b | À REPRENDRE (prêt) | 20261113432980, OUI FINAL A.mig |
| 20261031142900 qcm_w1d1 | À REPRENDRE (prêt) | 20261113432990, OUI A.mig |
| 20261031110600 k1_kontotyp + 136600 k1_nach_sakra + 120000 k3_sakra (part ma_sitzung) | À REPRENDRE (prêt) | 20261113433010 OUI FINAL. Part « droit ln.sakra_aendern » de 120000 : À REPRENDRE AVEC l'écran qui le lit (aucun lecteur aujourd'hui) |
| 20261031120100 k3_reparatur_freigabe_recht ; 131500 c2_ln_postfach_recht | À REPRENDRE avec leur écran | droits sans lecteur dans src (E7 D) ; à poser AVEC le lot d'app qui les vérifie, numéro neuf à ce moment |
| 20261031123100 k3_meine_dokumente | À REPRENDRE (prêt) | 20261113433050, OUI A.mig |
| 20261031123400 qcm_d12_backfill_nur_leere | À REPRENDRE (correctif, pas le vieux fichier) | le backfill vit encore (edge backfill → backfill_woche_ersetzen, index.ts:558) ; reprendre « ne remplir que les vides » DANS backfill_woche_ersetzen depuis le corps prod (20261030400000 et suivants), sous interrupteur ; jamais rejouer sur l'existant |
| 20261101570100 / 570150 zeile_c_blob_aus ; 570200 zeile_d_freigabe_azk | À REPRENDRE (lot d'architecture) | gel du blob app_state pour clés paie/finance ; contredit d7 (azkeinstellungen non inscrit exprès) ; lot à part au programme, depuis l'état prod, sous AUS |
| 20261103180395 s2_idle_in_transaction_timeout | À REPRENDRE (geste prêt, hors migration) | E1 v3 (a/mig-1111 @5893dce5b7), OUI a3-sql ; staging arrêté (HALTE) ; le fichier reste dans supabase/vorschlaege/ |
| 20261106150500 wa_ohne_schluessel | À REPRENDRE (prêt) | 20261113432940 (D5, m1/ba-22-d5-39-1113) |
| 20261106150700 wa_ohne_umbenennen | À REPRENDRE (prêt) | 20261113432950 (D5, depuis le corps 20261112418520) |
| 20261107135300 + 135400 t1 koordination | À REPRENDRE (prêt) | 20261113432920 v2 (D3) |
| 20261107155100 lohn_mineurs_lohnfreigabe_ohne_brutto ; 190100 lohn_ouverts_ld7 | À REPRENDRE (prêt) | 20261113433000 (L-D7 v2) — r-paie confirme la couverture des deux |
| 20261107157500 zf_m4_ist_zeiten_ma_direktschreiben_zu | DÉJÀ | 20261111420200 S-PAIE-07 (policies restrictives sur ist_zeiten) + paie_spiegel_nur_server = ein |
| 20261108201000 kraftstoff_rueckzahlung_nur_genehmigt | À REPRENDRE (prêt, au 39) | 20261113432930 (dans a/train39b) |
| 20261111418400 ba05_d5_rf2_fahrzeug_archiv | À REPRENDRE (à refaire) | 433020 attribué puis retiré : corps périmés depuis le 38 ; à réécrire depuis l'état prod (M2.a2-droits) |
| 20261111418410 ba05_fuelreq ; 418420 ba05_material | DÉJÀ | remplacées par 20261111429310 / 429410 / 429420 (posées au 37) — NUMEROS 433030/433040 retirés |
| 20261111421910 / 421920 / 421940 / 421960 s_chantier_datei_* | DÉJÀ (JAMAIS) | verdict train 33 : remplacées par 20261111421970 + 421980 (posées) ; ne jamais poser |
| 20261111429970 plan_woche_archivieren | DÉJÀ | 20261112402100 + 20261113432890 (posées) |
| 20261112071200 / 418420 / 20261113432200 m1_unterkunft_probleme_fall | À REPRENDRE (prêt) | t03 v2 = 20261113432590 (OUI, sondes) — FILE-39 |
| 20261112418470 / 20261113432760 t48_bautagebuch | À REPRENDRE (au 39) | 20261113432760 dans a/train39b |
| 20261112420600 smart_ki_schalter | À REPRENDRE (au 39) | 20261113432960 dans a/train39b |
| 20261112420700 m2_rechte_je_konto | À REPRENDRE (au 39) | 20261113432720 dans a/train39b |
| 20261112420800 smart_konto_pt409 | DÉJÀ | RETIRÉ, remplacé par 20261113432560 (posée) |
| 20261112431250 / 431260 fzteam | À REPRENDRE (au 39) | 20261113432730 / 432740 dans a/train39b |
| 20261112431360 t38_tabellen_klassen | DÉJÀ | audit_kette et pruefer_zugang ont leur classe (system) en prod par 20261113432340 |
| 20261112431390 dokumente_ma_beteiligt_schluessel_lesen | DÉJÀ | RETIRÉ → 20261113432400 (posée) |
| 20261112431500 (×2 : fuehrerschein_nummer_maske / tl_el) | DÉJÀ | 431500 v4 = 20261113432600 (posée au 38) |
| 20261113432380 t38r16_s2_purge_siegel | À REPRENDRE (prêt) | 20261113433130, OUI FINAL A.mig @e29b453286 |
| 20261113432570 / 432620 gf38 leitlinien | À REPRENDRE (au 39) | dans a/train39b |
| 20261113432640 hotfix_arbzg_ausnahme_4_tage | DÉJÀ | RETIRÉ → 20261113432650 (posée) |
| 20261113433060 b5_urlaubkuerzung_entscheidung | À REPRENDRE (prêt) | OUI A.mig ; + 433140 (GF) réservé |
| 20261113433090 / 433100 / 433110 D8 | À REPRENDRE (prêtes) | sondes faites ; verdicts finals s-droits37 attendus ; HALTE |
| 20261113433120 d6_ist_person_zuordnen | À REPRENDRE (en écriture) | D6, M2.a2-droits ; relecture A.mig à la livraison |

## Dérive git ↔ prod (c)
- 433070, 433080 : posées en prod, absentes du git de la prod @86cba9abef (a/d8-1114).
- 20261108270900 (= 20261108990000 provisoire) : « posé en staging par A seul » d'après son en-tête ; absent du dépôt de la prod — à vérifier sur le registre du staging.
- 20261105030100 : dans l'arbre, jamais posée (voulu, JAMAIS).
