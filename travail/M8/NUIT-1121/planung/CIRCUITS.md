# M8.planung — circuits (état au 2026-11-21T00:17:01Z, première fenêtre, avant RECYCLE)

Branche des bancs rouges : m8/nuit-conf2-rouges-1121, tête dbc9b203c31dd73c4c611b499faecfcd009947af (base 5e218490a6). Aucun correctif livré : les deux défauts prouvés touchent la clé de state:conf2 (attend M6).

| module | circuit | état |
|---|---|---|
| bestaetigung + Wochenplan | réponse du MA écrite APRÈS une renumérotation (rangée effacée, Kasten dupliqué ; Kasten supprimé non joué) | défaut CONF2-1 → banc rouge, non corrigé (keying, M6). Tient aussi par le chemin serveur (PS-01 ne juge ni la personne ni l'empreinte) |
| bestaetigung + serveur (trg_15, wkarte_sicht) | cellule au maId du MA, nom ≠ fiche (mae:client = an) | défaut CONF2-2 → banc rouge pglite, non corrigé (clé / règle serveur, M6). Vivant en prod si de telles cellules existent : MESURE demandée |
| bestaetigung | écritures concurrentes (file sérielle, versions, fusion à trois voies, eigen_zeile) | lu, vérifié sain hors CONF2-1 |
| bestaetigung | rangée effacée / Kasten dupliqué / Kasten supprimé : conf2, warueck, planungsfaelle renumérotés ; dupB n'avance que si la semaine est écrite « ok », sinon le dit | lu, vérifié sain |
| Wochenplan (App.jsx) | déplacer une ligne : ordre d'affichage seul ; vider une case : pas de splice, seules les rangées vides de la fin tombent | vérifié sain |
| bestaetigung | zuruecknehmen (Dispo) efface TOUTE l'entrée de semaine du MA, refus compris ; voulu, motif exigé | lu, conforme au texte du code ; à confirmer par M6 si « voulu » tient encore |
| bestaetigung | statusFuer : v1/conf2, règle verte, heure changée, refus périmé (PS-02) | lu, vérifié sain |
| bestaetigung (hooks, SchichtBestaetigung) | affichage optimiste, retour en arrière au refus, textes allemands de la carte | lu, sain ; un refus serveur 42501 est « beiseitegelegt » (OfflineLeiste) |
| einsatzsteuerung (planSenden.weltFuerMa) | le monde du MA garde les positions (map, rangée « verlassen » ajoutée à la FIN) | lu, sain. Remarque : weltFuerMa ne reconnaît la cellule que par le NOM — une cellule au nom ≠ fiche échappe au juge « envoyé / pas envoyé » (même famille que CONF2-2, non prouvé par banc) |
| einsatzsteuerung (state:wa_ohne) | liste positionnelle « b:t:p@maId » : aucune renumérotation côté client (dupB, delB, rangée effacée) | soupçon, non prouvé ; le serveur (433810) rattrape les rangées par maId, pas les Kästen |
| bestaetigung | rueck (WhatsApp) erfassen / validieren / Rückgängig, relances (erinnern), absences | pas encore lu |
| bestaetigung | UnbestaetigtBoard (Dispo) : pastilles, listes, cloche de retour | pas encore lu |
| einsatzsteuerung | Plan senden → cloche → MaHeute ; republication ; deux Disponenten | pas encore lu (seul weltFuerMa) |
| dispoteam, ketten (ErsatzKetteHost.onWoche remplace tous les blocks de la semaine par ceux de SON écran : à vérifier face à une écriture concurrente), durchfuehrung, phasec | gestes Dispo → travailleur | pas encore lu |
| maHeute, ma, maB3, maTeamB1, maTeamB2, maTabbar, maTabbarB2 | écrans du travailleur, droits, textes | pas encore lu |
