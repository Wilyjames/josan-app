# Clés à allumer après la pose n (COORD)

Ordre : staging → prod → smoke. Valeur = la chaîne "an".


## SELBST (relevé COORD 06:14Z, PROD-CLES-0602)
- Contrôle préalable en prod après les migrations : role_permissions 'sonder.zwilling_selbst_einstellen' = administrator + geschaeftsfuehrung (aujourd'hui 0, saat de 650000).
- Paquet 1 : fix:selbst_stopp_deckel_1219 (670000), fix:selbst_recht_1219 (650000), ensemble.
- Paquet 2 : fix:selbst_eigene_1219 (660000).
- Paquet 3 : fix:selbst_geld_zeile_1219 (autopilot:geld_1214 reste aus), fix:ziele_soll_1219.
- Plus tard : fix:vertretung_ende_1219, après la porte QUELLEN et la relecture SELBST.
- Absentes en prod, avec la pose n : fix:selbst_rueckgaengig_1218 (580000), perf:start_schlank_1218, perf:planspiel_vorladen_1219.
- Déjà "an" : concept:v2_ecran_selbst_1217, concept:v2_selbst_faelle_1217, fix:leser_akteur_1218.

## PLANSPIEL intérieurs (PLANSPIEL-3, 06:15Z)
- Ordre : planspiel:innen_ansicht_1218 + innen_<domaine>, puis fix:planspiel_null_1218, puis fix:planspiel_innen_form_1219.
- Condition : HOTFIX PLANSPIEL (keine_fakezahlen, à la source) en prod et AN AVANT tout intérieur.

## MA (MZ, 06:27Z)
- ma:heute_block_1219 + ma:heute_karte (les deux "an") : bloc Heute / Nächste Schicht dans l app MA allégée. Après la pose n ; vérification Chromium MA en prod.

## V2 · B-21 sans code en prod (V2, 07:20Z, relevé sur la prod 1ec2cda549)
Ces 9 clés n'ont AUCUNE ligne de code en prod 1ec2cda549 : `git grep` dans src, hors __tests__ et hors .json, rend 0 fichier. Elles arrivent avec la pose n (essai ca52029794). Les allumer avant n'aurait aucun effet.
B-21 (reprise/c2-b21-1219@a323c31add) les juge ALLUMER, sur l'essai. Après la pose n, les allumer ensemble, après R2, puis repasser klick-r2 et le banc visuel V2.
- concept:v2_audit_reste_1219
- concept:v2_audit_10_4_suite_1219
- concept:v2_audit_18_20_1219
- fix:v2_a53_rueckweg_1219
- fix:v2_quellen_zustaendig_1219
- fix:v2_signal_was_text_1219
- fix:v2_nutzen_bilanz_1219
- concept:v2_ecran_nutzen_1219 : un écran, vérification Chromium GF/Administrator en prod
- v2audit:g7_vorpruefung_1218
Restent AUS, quoi que dise B-21 (COORD) : concept:v2_ecran_vergleich_1217 et concept:v2_ecran_stadt_1217 (R3), concept:v2_events_factures_1219, concept:v2_fristen_fragil_1219.
Présentes en prod, en R2b (moteurs côté serveur, même nom de clé au serveur, hors du banc DOM) : concept:v2_befund_l2_1218, concept:v2_ereignisse_r10_1218.

## ROUGES (08:05Z)
- fix:planspiel_einstellen_erhalten_1219 ("an") : l'onglet « Einstellen » du Planspiel garde la ligne ouverte quand la fiche se redessine (fin des clics perdus d'app-pruefen ④). Branche reprise/rouges-einstellen-tempo-1219 @ 18936d092c (posée par B). Après la pose n ; contrôle : app-pruefen 1440, ohneBlock = 0.
- Rappel (HOTFIX PLANSPIEL 4ce58c5a4b, pas la pose n) : fix:planspiel_laufend_null_1219 avec fix:planspiel_null_1218 ; fix:planspiel_probe_fest_1219 (lignes fermées au catalogue → grises).

## V2LageVoll (SELBST, 08:00Z, reprise/selbst-lage-voll-1219 @076aec87bc)
- fix:lage_voll_datum_1219 + fix:lage_voll_c1_1219 : à allumer ENSEMBLE AVEC concept:v2_ecran_lage_voll_1218 (aujourd'hui "aus" en prod), pas avant (sans l'écran, aucun effet).
- Tâche liée à cet allumage : retirer l'entrée `GEERBT` V2LageVoll du banc `c2-regles-ecran-1219` (I158), comme le dit besoins/n1-stand/LISEZ-MOI-02.md l.56. Sinon le banc reste rouge une fois la clé AN.
- Hors clé (décision COORD) : les autres hunks de a131179421 restent tels quels ; sous AUS, ils ne touchent qu'une Lage non lue.
