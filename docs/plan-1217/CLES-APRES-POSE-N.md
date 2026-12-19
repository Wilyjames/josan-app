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
