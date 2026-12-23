# MA-CSS : l'app du Mitarbeiter, la forme (compte 4, 23.12.)

Branches : `c4/app-css-telefon-1223` @ b50496cbbe2, puis `c4/css-telefon-1223b` @ c648b94e750 (la même chose, sur la tête de MA-1, plus le lot 2).
**117 lignes : 68 FAIT, 49 MANQUE. Le lot n'est pas FINI.** Un écran absent du tableau vaut MANQUE.

**Ce que FAIT veut dire ici :** la forme seulement, mesurée à 320, 360, 390, 414, 768, 1024 et 1440, clair et sombre, écrit à 130 % (écrans), téléphone couché, clavier ouvert, et plus rien trouvé. Ce que l'écran dit (« juste », « compréhensible », « rapide ») est mesuré par MA-1, MA-2, MA-3 et MA-TELEFON : « hors mesure » ici.
**Limites :** le grand tour est fait sur une version d'essai avec 9de62bfa8ef, les sous-écrans avec b50496cbbe2 ; le lot 2 (c648b94e750) est vu à l'image à 360 et 768, le grand tour n'est pas rejoué dessus. Personnes et données inventées. Aucun vrai téléphone. « rien vu » en console : cinq personnes ; le compte neuf a un 409 sur les Stammdaten dans le Team.
« MANQUE : 1440 pas mesuré » : à cette largeur, la fenêtre devient une colonne à côté, l'outil ne l'a pas retrouvée.
**Images :** `css-1223/ma-css-lot-1.jpg`, `css-1223/ma-css-lot-2.jpg` (avant à gauche, après à droite).

| Fenêtre | Écran ou geste | Ouvert à 360 (heure) | Juste ? | Compréhensible ? (image) | Rapide ? | Console | CSS aux sept largeurs | Défaut | Correction (sha) | Preuve après |
|---|---|---|---|---|---|---|---|---|---|---|
| MA-1 | Anmeldung | MANQUE | — | — | — | — | MANQUE | pas ouvert dans mon banc | — | — |
| MA-1 | Passwort vergessen | MANQUE | — | — | — | — | MANQUE | pas ouvert dans mon banc | — | — |
| MA-1 | Neues Passwort (lien reçu) | MANQUE | — | — | — | — | MANQUE | pas ouvert dans mon banc | — | — |
| MA-1 | Kein Netz à l'ouverture | MANQUE | — | — | — | — | MANQUE | pas ouvert dans mon banc | — | — |
| MA-1 | Première ouverture (coque) | MANQUE | — | — | — | — | MANQUE | pas ouvert dans mon banc | — | — |
| MA-1 | Ersteinrichtung, étape 1 | MANQUE | — | — | — | — | MANQUE | pas ouvert dans mon banc | — | — |
| MA-1 | Ersteinrichtung, étape 2 | MANQUE | — | — | — | — | MANQUE | pas ouvert dans mon banc | — | — |
| MA-1 | Heute | 13:44 | hors mesure | oui, image regardée | hors mesure | rien vu | FAIT | semaine hors de sa carte à 320 ; noms de Baustelle coupés au bureau | 230a1d1bb9e | mesuré après |
| MA-1 | Heute › Kontakte | 13:37 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | MANQUE : 1440, couché, clavier pas mesuré | aucun vu | — | mesuré en partie |
| MA-1 | Heute › Hinweise | 13:37 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | MANQUE : 1440, couché, clavier pas mesuré | aucun vu | — | mesuré en partie |
| MA-1 | Heute › Arbeit & Sicherung | 13:37 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | MANQUE : 1440, couché, clavier pas mesuré | aucun vu | — | mesuré en partie |
| MA-1 | Heute › Dokumente | 13:38 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | MANQUE : 1440, couché, clavier pas mesuré | aucun vu | — | mesuré en partie |
| MA-1 | Heute › Material | 13:38 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | MANQUE : 1440, couché, clavier pas mesuré | aucun vu | — | mesuré en partie |
| MA-1 | Heute › Abweichung melden | 13:39 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | bouton de fichier brut du navigateur | 9de62bfa8ef | mesuré après |
| MA-1 | Plan, semaine | 13:46 | hors mesure | oui, image regardée | hors mesure | rien vu | FAIT | Treffpunkt coupé ; raison d'un refus coupée à 320 | 230a1d1bb9e, 9de62bfa8ef | mesuré après |
| MA-1 | Plan › Schicht ouverte | 13:36 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | MANQUE : 1440 pas mesuré | aucun vu | — | mesuré en partie |
| MA-1 | Schicht › Problem melden | 13:36 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| MA-1 | Schicht › Kann nicht | MANQUE | — | — | — | — | MANQUE | pas ouvert dans mon banc | — | — |
| MA-1 | Schicht › Ablehnen, avec raison | 14:05 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | question : boutons coupés en bas au bureau | 2f6992baddd | mesuré après |
| MA-1 | Schicht › Nicht mitfahren | 14:07 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| MA-1 | Schicht › Problem der Fahrt | 14:07 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| MA-1 | Plan › Notfall | 13:36 | hors mesure | oui, image regardée | hors mesure | rien vu | FAIT | un avis couvrait le bouton 112 | 2f6992baddd | mesuré après |
| MA-1 | Entzogene Schichten | MANQUE | — | — | — | — | MANQUE | pas ouvert dans mon banc | — | — |
| MA-1 | Demande d'Ersatz reçue | MANQUE | — | — | — | — | MANQUE | pas ouvert dans mon banc | — | — |
| MA-1 | Team › Chats | 13:44 | hors mesure | oui, image regardée | hors mesure | rien vu | MANQUE | textes à 11, blanc sur vert clair, salut coupé à 320 ; RESTE wort_ragt_heraus Baustellen-Chat (1024) | 64cc4936f77, 9de62bfa8ef | mesuré en partie |
| MA-1 | Team › Für dich | 14:03 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| MA-1 | Team › Gesendet | 14:03 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| MA-1 | Team › Gruppe d'une Baustelle | 14:03 | hors mesure | oui, image regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| MA-1 | Team › Sakra-Kanal | 14:03 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| MA-1 | Team › Schwarzes Brett | MANQUE | — | — | — | — | MANQUE | pas ouvert dans mon banc | — | — |
| MA-2 | Stunden | 13:43 | hors mesure | oui, image regardée | hors mesure | rien vu | FAIT | 8-h-Minimum coupé, solde serré | 230a1d1bb9e | mesuré après |
| MA-2 | Stunden › Tag | 13:36 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| MA-2 | Stunden › Welche Wochen? | 13:37 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| MA-2 | Stunden › Tag nachmelden | 13:37 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| MA-2 | Stunden › Reklamieren | MANQUE | — | — | — | — | MANQUE | pas ouvert dans mon banc | — | — |
| MA-2 | Schicht › Zeiten erfassen | 14:05 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | MANQUE : 1440 pas mesuré | aucun vu | — | mesuré en partie |
| MA-2 | Schicht › équipe du Sakra, anwesend/abwesend | 14:05 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | MANQUE : 1440 pas mesuré | aucun vu | — | mesuré en partie |
| MA-2 | Schicht › Bautagebuch | 14:05 | hors mesure | oui, image regardée | hors mesure | rien vu | MANQUE : 1440 pas mesuré | Frost et Sturm cachés ; ✕ de 11 de large, mal placé | 230a1d1bb9e, b50496cbbe2 | mesuré en partie |
| MA-2 | LN › hochladen | 13:38 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| MA-2 | LN › ma liste (Sakra) | 14:04 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | MANQUE | aucun vu ; RESTE ziel_klein Regeln (844) | — | mesuré en partie |
| MA-2 | Document ouvert, lire et signer | MANQUE | — | — | — | — | MANQUE | pas ouvert dans mon banc | — | — |
| MA-2 | Checkliste | MANQUE | — | — | — | — | MANQUE | pas ouvert dans mon banc | — | — |
| MA-2 | PSA › liste de la Schicht | 14:06 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | MANQUE : 1440 pas mesuré | aucun vu | — | mesuré en partie |
| MA-2 | PSA › Ausgabe unterschreiben | MANQUE | — | — | — | — | MANQUE | pas ouvert dans mon banc | — | — |
| MA-2 | Meine Unterschriften | MANQUE | — | — | — | — | MANQUE | pas ouvert dans mon banc | — | — |
| MA-2 | Material | 13:44 | hors mesure | oui, image regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| MA-2 | Material › Scannen | 13:36 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | nom du champ sous son cadre | 9de62bfa8ef | mesuré après |
| MA-2 | Material › nach Baustelle | 13:36 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| MA-2 | Material › in Prüfung | 13:36 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| MA-2 | Material › photo du retour | 14:06 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| MA-2 | Material › Übergabe | MANQUE | — | — | — | — | MANQUE | pas ouvert dans mon banc | — | — |
| MA-2 | Material › Verlust melden | MANQUE | — | — | — | — | MANQUE | pas ouvert dans mon banc | — | — |
| MA-2 | Arbeitsunfall melden | 14:06 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| MA-2 | Qualifikationen, Nachweis ajouté | 13:47 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| MA-2 | Nachweis entfernen | 13:38 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | boutons coupés en bas au bureau | 2f6992baddd | mesuré après |
| MA-3 | Anträge | 13:44 | hors mesure | oui, image regardée | hors mesure | rien vu | FAIT | phrase de Josan écrasée (D5) | 9de62bfa8ef, b50496cbbe2 | mesuré après |
| MA-3 | Urlaub | 13:36 | hors mesure | oui, image regardée | hors mesure | rien vu | FAIT | boutons sans marge au bureau | 2f6992baddd | mesuré après |
| MA-3 | Urlaub ändern | MANQUE | — | — | — | — | MANQUE | pas ouvert dans mon banc | — | — |
| MA-3 | Antrag zurückziehen | MANQUE | — | — | — | — | MANQUE | pas ouvert dans mon banc | — | — |
| MA-3 | Krankmeldung | 13:36 | hors mesure | oui, image regardée | hors mesure | rien vu | FAIT | case Arbeitsunfall géante, texte hors de l'écran | d9a74da02de | mesuré après |
| MA-3 | AU nachreichen | MANQUE | — | — | — | — | MANQUE | pas ouvert dans mon banc | — | — |
| MA-3 | Gespräch | 13:36 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| MA-3 | Gespräch, dates proposées | MANQUE | — | — | — | — | MANQUE | pas ouvert dans mon banc | — | — |
| MA-3 | Sonstiger Antrag | 13:37 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | texte prérempli caché | d9a74da02de | mesuré après |
| MA-3 | Vorschuss | 14:04 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| MA-3 | Schicht-Tausch | 14:04 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| MA-3 | Check-in depuis Anträge | 14:04 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| MA-3 | Stellungnahme | MANQUE | — | — | — | — | MANQUE | pas ouvert dans mon banc | — | — |
| MA-3 | Erklärung zur Qualität | MANQUE | — | — | — | — | MANQUE | pas ouvert dans mon banc | — | — |
| MA-3 | Tank | 13:47 | hors mesure | oui, image regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| MA-3 | Tank › Neue Anfrage | 13:36 | hors mesure | oui, image regardée | hors mesure | rien vu | FAIT | étapes l'une sur l'autre et mots cassés à 320 | 230a1d1bb9e | mesuré après |
| MA-3 | Tank › Ohne Anfrage getankt | 13:36 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| MA-3 | Tank › Mein Konto | 13:36 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| MA-3 | Tank › Detail d'une demande | 13:39 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | étapes serrées ; 14 px à lire couché | 2f6992baddd, 9de62bfa8ef | mesuré après |
| MA-3 | Tank › Beleg senden | 13:44 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| MA-3 | Tank › Chat Kraftstoff | 14:04 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| MA-3 | Tank › Beleg ouvert | MANQUE | — | — | — | — | MANQUE | pas ouvert dans mon banc | — | — |
| MA-3 | Profil | 13:47 | hors mesure | oui, image regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| MA-3 | Lohnabrechnung ouvrir, télécharger | MANQUE | — | — | — | — | MANQUE | pas ouvert dans mon banc | — | — |
| MA-3 | Meine Dokumente, ouvrir | MANQUE | — | — | — | — | MANQUE | pas ouvert dans mon banc | — | — |
| MA-3 | Unterkunft | 13:47 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| MA-3 | Fahrgemeinschaft | 14:07 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| MA-3 | Fahrzeug › Übernahme et Rückgabe | 14:07 | hors mesure | oui, image regardée | hors mesure | rien vu | FAIT | gris illisible en sombre | 230a1d1bb9e, b50496cbbe2 | mesuré après |
| MA-3 | Fahrzeug › Schaden melden | 14:07 | hors mesure | oui, image regardée | hors mesure | rien vu | FAIT | question : boutons coupés en bas au bureau | 2f6992baddd | mesuré après |
| MA-3 | Fil avec une Abteilung | 14:04 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| MA-3 | Dispo-Faden | 14:04 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| MA-3 | Neue Nachricht | 14:04 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | MANQUE : couché, clavier pas mesuré | aucun vu | — | mesuré en partie |
| MA-3 | Fil › Sprachnachricht | MANQUE | — | — | — | — | MANQUE | pas ouvert dans mon banc | — | — |
| MA-3 | Fil › pièce jointe ouverte | MANQUE | — | — | — | — | MANQUE | pas ouvert dans mon banc | — | — |
| MA-3 | Team › « + Antrag » : Anträge & Belege | 14:04 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| MA-2 | Team › « + Antrag » › Problem melden, choix | 14:06 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| MA-3 | Umfrage et Termin dans un fil | MANQUE | — | — | — | — | MANQUE | pas ouvert dans mon banc | — | — |
| MA-3 | Vollbild | MANQUE | — | — | — | — | MANQUE | pas ouvert dans mon banc | — | — |
| MA-3 | Benachrichtigungen (cloche) | 14:04 | hors mesure | oui, image regardée | hors mesure | rien vu | FAIT | textes à 10, ✕ de 26 de large, couché | b50496cbbe2 | mesuré après |
| MA-3 | Push aktivieren | 13:37 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | boutons coupés en bas au bureau, titre cassé à 320 | 2f6992baddd | mesuré après |
| MA-3 | Menü du nom | 13:37 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | initiales et compteur trop pâles | 9de62bfa8ef | mesuré après |
| MA-3 | Deine Lage | 13:37 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | résumé coupé | 9de62bfa8ef | mesuré après |
| MA-3 | Mein digitaler Zwilling | 13:38 | hors mesure | oui, image regardée | hors mesure | rien vu | MANQUE | « Erledigt » haut de 21 ; RESTE ziel_klein Erledigt (1) (844) | 9de62bfa8ef, b50496cbbe2 | mesuré en partie |
| MA-3 | Frag Josan | 14:05 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| MA-3 | Suchen | 14:05 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| MA-3 | Tutorial de la page | 13:37 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | MANQUE | aucun vu ; RESTE schrift_klein Diese Seite erklären (844) | — | mesuré en partie |
| MA-3 | Installation de l'app | MANQUE | — | — | — | — | MANQUE | pas ouvert dans mon banc | — | — |
| en plus | Team › Archiviert | 14:03 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| en plus | Alle Mitarbeiter | 14:04 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| en plus | Team › Antrag | 14:04 | hors mesure | oui, image regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| en plus | Team › Antrag › Problem melden | 14:06 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| en plus | Anträge › Kraftstoff | 14:04 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| en plus | Schicht à confirmer | 14:05 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| en plus | Schicht à confirmer, ouverte | 14:05 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | MANQUE : 1440 pas mesuré | aucun vu | — | mesuré en partie |
| en plus | Schicht de nuit avec Unterkunft | 14:05 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | MANQUE : 1440 pas mesuré | aucun vu | — | mesuré en partie |
| en plus | Schicht › Kann nicht | 14:05 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| en plus | Stunden › Woche | 14:07 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| en plus | Stunden › Monat | 14:07 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| en plus | Tank › étape 2 | 14:07 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| en plus | Verfügbarkeit | 14:06 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| en plus | Zeiterfassung, mein Team | 14:06 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |
| en plus | material›Warnleuchte (Übung) | 13:39 | hors mesure | mesuré, image pas regardée | hors mesure | rien vu | FAIT | aucun vu | — | mesuré après |

## Lot 2 (c648b94e750), les défauts envoyés par COORD4, MA-1, MA-3 et MA-RECETTE

| Défaut | État |
|---|---|
| Lohnabrechnungen : « November 2026 » en six lignes | FAIT, image à 360 clair et sombre |
| Micro sombre et décentré dans le fil du Team | FAIT, image à 360 clair et sombre |
| Plan : « KW 1 : 4 Schichten warten » et « Nur unbestätigte zeigen » à droite, loin l'une de l'autre | FAIT, deux lignes à gauche, 44 de haut |
| Phrase de Josan écrasée (« E i. »), collée au bord du Profil | FAIT, image Anträge et Profil |
| Heute : le bouton du message seul sur sa ligne | FAIT pour « Vor Ort » ; MANQUE : l'état avant l'arrivée pas revu à l'image |
| Termin : « Do., 24.12.2… » coupé | MANQUE : règle posée, pas revue à l'image |
| Triangle de lecture d'un message vocal | MANQUE : règle posée, pas revue à l'image |
| Tank, « SCHICHT » et « KM » collés à la valeur | MANQUE : règle posée, pas revue à l'image |
| Mein Fahrzeug, colonne de droite trop étroite | FAIT, règle posée ; image avec un nom court seulement |
| « Neue Anfrage » touche « Nach deinem Plan » ; deux dates l'une sur l'autre ; « Urlaub beantragen » à 768 | FAIT, déjà dans les lots d'avant, images revues (la date : règle seulement) |
| « AL-LES » coupé en deux syllabes | FAIT dans Chrome ; Safari ignore peut-être cette règle |
| Verfügbarkeit, jours en 4 + 3 colonnes | décision écrite dans `profilStil.js`, gardée |

## Vu chez d'autres
La page saute à l'ouverture (Heute à 320 : 0,23, à 768 : 0,24 ; Tank à 320 : 0,11), à cause de la carte Zwilling. 409 « app:stammdaten » pour un compte neuf. `dossier-audit-1219-lot2` rouge à cause de `DispoFaden.jsx` (ligne « Die vorige Nachricht geht noch raus »).
