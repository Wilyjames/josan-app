# M8.planung — circuits (relève 3, troisième fenêtre)

Branche des bancs rouges : m8/nuit-conf2-rouges-1121, tête 73f2e78aa0 (base 5e218490a6) : CONF2-1, CONF2-2, DURCH-1, CONF2-3. Aucun correctif livré (clé conf2 / paie : M6, M3). CONF2-1 est confié à M8.conf2. Lot rendu : m8/nuit-maheute-homonym-1121, tête b036188f1f (base 3858760959).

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
| einsatzsteuerung (state:wa_ohne) | liste positionnelle « b:t:p@maId » après renumérotation | vérifié sain : listeAufloesen (planSenden.js:713) retrouve l'orpheline par contenu (clé + maId, même Kasten, même jour) ; sinon la liste est « veraltet » → renvoi bénin |
| bestaetigung | rueck (WhatsApp) validieren / Rückgängig | vérifié sain : nimmRueckZurueck (rueck.js:239) ne remet « vorher » que si l'entrée porte encore le rueck_id de CE retour ; une réponse plus récente du MA est sautée (uebersprungen). erfassen / erinnern : pas encore lu |
| bestaetigung | UnbestaetigtBoard (Dispo) : pastilles, listes, cloche de retour | pas encore lu |
| einsatzsteuerung | Plan senden → Mitteilung + cloche → MaHeute ; republication (copie par personne, « case quittée ») ; second clic tenu (LAUFEND) | lu, sain. Défaut voisin → CONF2-3 |
| ketten | ErsatzKetteHost.onWoche (App.jsx:12232) face à un second Disponent | vérifié sain : la semaine rendue est celle de planungRepository.writeWeekZusammengefuehrt (fusion à trois voies sur planBasis, lib/ketten/repository.js:350 et :999), pas la copie de l'écran ; cloche du remplaçant posée et retirée par la chaîne |
| durchfuehrung | constat « durchgeführt » posé après une renumérotation (second Disponent) | défaut DURCH-1 → banc rouge, non corrigé (paie M3, clé M6) ; aucune empreinte dans l'entrée. Même clé : state:ist / anwesen / psaq, non prouvé |
| Wochenplan + bestaetigung | remplacer une personne confirmée : boîte (depuis 19.11), cloche de X, case de Y « offen » | circuit décrit (54i7) ; signal manquant côté Dispo (« zuvor bestätigt von X ») ; défaut CONF2-3 (retiré puis remis à la main : bestätigt sans nouvel envoi) → banc rouge, non corrigé |
| dispoteam (canal interne de la Disposition, state:dispomsgs), phasec | gestes Dispo → travailleur | en-têtes lus seulement ; pas encore lu |
| maHeute | « Heute » : Schichten du jour, bande de la semaine, équipe, carte « weitere Schichten » — deux fiches du même nom | défaut → lot m8/nuit-maheute-homonym-1121, tête 59776a94bc, sous la clé neuve maheute:homonym_maid_1121 (AUS par défaut) ; R9 local PASS (r9-homonym/BEFUND.md). Reste nommé : « Deine Lage — Heute: n Schichten » et la Mappe (lib/sakra-mappe.js) lisent encore par le nom. Dates du jour : lu, sain |
| durchfuehrung / zeitbefund | state:anwesen (présence : travailleur, Sakra, Dispo) | clé de position SANS personne ; l'ordre d'écriture porte sid + personne (sain) ; le lecteur du miroir ne compare pas « name » à l'occupant — décrit (c0q8), mesuré 0 en novembre, non corrigé (M3). state:ist : garde L25 « an » en prod |
| ma, maB3, maTeamB1 (dont DispoFaden : cloche « Neue Mitteilung » non soldée à la lecture, à vérifier), maTeamB2, maTabbar, maTabbarB2 | écrans du travailleur, droits, textes | pas encore lu |
| Wochenplan | signal « Zuvor bestätigt von X » sur la case remplacée | lot m8/nuit-ersetzt-hinweis-1121 RENDU (décision M6 56dn : conf2 seul, sans date), clé neuve planung:ersetzt_hinweis_1121 AUS ; table du Kasten seulement, pas le raster (HF8) |
