# MA-3 · Meine Sachen : tableau des écrans et des gestes

Branche `c4/ma-sachen-1223` @ e64743534d0, construite sur la tête du Mitarbeiter `c4/ma-tete-1223` @ 6e64e5631b2. Les lignes 1 à 35 ont été jouées sur le lot 1 (05e0694e241) ; les lignes 36 à 41 sur la tête réunie. Vraie app compilée, monde inventé, 23.12.
Image avant/après à 360 : `docs/plan-1217/compte4/captures/ma-sachen-1223/lot1-avant-apres-360.jpg` (noms inventés).

**D'où vient la liste :** `scripts/ma-sachen-1223/inventar.mjs` la calcule depuis le code. Profil 41 boutons et 17 champs ; Anträge 44 et 18 ; Tank 41 et 9 ; Fahrzeug 12 et 16 ; Chat 54 et 8 ; Suche 3 et 1 ; Glocke 3 et 0. Les gestes ci-dessous regroupent ces boutons ; un geste absent du tableau vaut MANQUE.
**Lecture :** FAIT = ouvert, corrigé s'il le fallait, revu après, rien ne reste ouvert. MANQUE = il reste ce qui est écrit.
**Personnes :** Schicht aujourd'hui (Enno), aucune cette semaine (Kira), nuit avec Unterkunft (Elif), conducteur avec véhicule et Tank (Linus), compte neuf (Nele).
**Rapide ? :** changement d'onglet à 360, processeur ×4, réseau 9 Mbit/s et 60 ms, trois passages : Stunden 0,3 à 1,8 s ; Team 0,6 s ; Tank 0,3 s ; Anträge 0,2 s ; Profil 0,4 s ; pareil avant et après. **Le démarrage à froid n'est pas mesuré.** Le serveur du banc est local : la vraie base peut être plus lente.
**CSS :** Heute, Plan, Stunden, Team, Tank, Material, Anträge et Profil mesurés à 320, 360 (sombre), 390, 414, 768, 1024, 1440 (clair et sombre) : aucune page trop large. Les défauts de forme ont été repris et revus (lot 11).
**Console :** sur la tête réunie, les gestes des lignes 36 à 41 sont sans erreur ; le 403 `bautagebuch_liste` n'y est plus. Reste le 403 à « Zusage zurückziehen » (ligne 27).
**Ordinateur et tablette :** à 414, 768, 1024 et 1440, chaque porte d'Anträge, le menu, la recherche, la cloche, une demande de Tank, un message et le Profil ont été ouverts : rien hors de l'écran. Les envois sont joués à 360.

## Écrans

| # | Écran | Ouvert à 360 | Juste ? | Compréhensible ? | Rapide ? | Console | CSS sept largeurs | Défaut → correction | Preuve après | État |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | Profil | oui | oui, après correction | oui | oui | 403 MA-2 | « Mein Fahrzeug » : colonne trop étroite ; Verfügbarkeit 4 + 3 colonnes | voir gestes | image, 1 334 tests | FAIT (« Mein Fahrzeug » lisible ; 4 + 3 jours à 360 est voulu, 7 cases seraient trop petites pour le doigt ; 7 de front à 1024) |
| 2 | Anträge | oui | oui, après correction | oui | oui | 403 MA-2 | rien de trop large | Vorschuss et Tausch absents de la liste → une ligne chacun (a14846c274f) | image | FAIT (lot 11 : revu à 360, 768, 1440) |
| 3 | Tank | oui | oui | oui | oui | 403 MA-2 | « SCHICHT » et « KM » collés à la valeur ; « Nach deinem Plan » touche « Neue Anfrage » | voir gestes | écran | FAIT (rien ne se touche à 360 et 768) |
| 4 | Team (chat) | oui | oui | oui | oui | 403 MA-2 | micro sombre sur vert sombre | voir gestes | écran | FAIT (micro blanc sur vert ; triangle centré, mesuré sur le même bouton posé dans la page, bouton rond de 44 px) |
| 5 | Suche | oui | oui, après correction | oui | oui | propre | rien vu | « Nichts gefunden. » pour Urlaub, Tank, Lohn, Passwort → les écrans se trouvent (a14846c274f) | image, 6 mots cherchés | FAIT |
| 6 | Glocke | oui | oui, après correction | oui | oui | propre | rien vu | « wichtig deklariert » → « als wichtig gemeldet » (c22c1eefdeb) | écran : « Nicht stören » allumé puis éteint, rappel de 24 Std. posé | FAIT |
| 7 | Menü | oui | « Tutorial » et « Diese Seite erklären » faisaient la même chose | « Tutorial » et « Diese Seite erklären » font la même chose | oui | propre | rien vu | une seule entrée (décision COORD4) ; « Kapitel gesehen » seulement avec son compte (5895fe61d2e) | image à 360, 768, 1440 | FAIT |

## Gestes

| # | Geste | Juste ? | Défaut → correction | Preuve après | État |
|---|---|---|---|---|---|
| 8 | Lohnabrechnung voir, télécharger, fichier absent, jamais celle d'un autre | oui | aucun | écran (voir, fichier absent rejoués après) | FAIT |
| 9 | « Meine Dokumente » | silencieux si la lecture tombe | l'écran le dit | écran, lecture coupée ; test | FAIT |
| 10 | Startpunkt, Telefon, Geburtstag, Notfall « Speichern » | sans changement, aucune réponse | « Nichts geändert — es ist schon so gespeichert. » | écran, test rouge → vert | FAIT |
| 11 | Push allumer | « Aktivierung fehlgeschlagen », sans cause | la cause et quoi faire | écran, test | FAIT |
| 12 | Profilfoto mettre, enlever | oui | aucun | écran | FAIT |
| 13 | Passwort changer | oui | aucun | écran | FAIT |
| 14 | Anzeige sombre, A+, « Wie im Haus » | oui | aucun | écran | FAIT |
| 15 | Nachweis envoyer ; en effacer un | oui | aucun | écran : effacé, liste vide, écriture lue | FAIT |
| 16 | Unterkunft lire, problème signaler | des images à la place des mots | Zeitraum, Adresse, Kontakt, Baustelle | image | FAIT |
| 17 | Panne melden, « Meine Meldungen » | la date manquait | 23.12.2026 | image, test | FAIT |
| 18 | Schaden melden avec photo | oui | deux dates l'une sur l'autre dans « Wann? » (CSS-TELEFON) | écran | FAIT (lot 11 : dates séparées, nom du véhicule sur deux lignes dans son cadre) |
| 19 | Rückgabe / Protokoll | oui | aucun : sans protocole, la feuille s'ouvre sur « Übergabe », c'est voulu (deux tests le disent) | écran : Übernahme et Rückgabe signées et enregistrées | FAIT |
| 20 | Urlaub | « Bis-Datum liegt vor Von-Datum. » restait après correction | le rouge part | écran, test | FAIT |
| 21 | Krank, avec AU ; retirer | même défaut ; une Krankmeldung retirée demandait encore l'AU | le rouge part ; plus d'AU demandée | écran pour l'envoi et le retrait, test rouge → vert pour l'AU | FAIT (lot 11 : après le retrait, seul « zurückgezogen » se lit ; un refus d'envoi se lit en pleine largeur) |
| 22 | Vorschuss | « 1.250,50 » enregistré 1250,5 | jour de la demande ajouté | écran, écriture lue | FAIT |
| 23 | Schicht-Tausch demander | ni Schicht ni collègue dans la liste ; « Choose File » en anglais | les deux sont dits ; bouton allemand | image | FAIT |
| 24 | Tausch répondre | la cloche « deine Zusage fehlt » restait ouverte | elle se ferme avec la réponse (aecb7c4216c) | écran : 1 → vide ; test rouge → vert | FAIT |
| 25 | Tank : demande entière, sans demande (Notfall), corriger | deux boutons presque pareils | « Betrag korrigieren » et « Anfrage korrigieren » | écran | FAIT |
| 26 | Tank : retirer ; Beleg après paiement | retirer : oui, « Grund (freiwillig) (optional) » dit deux fois | « Grund (optional) » ; le message rouge du montant illisible part quand il est saisi (6c38d025fde) | écran : envoyé, « Beleg erhalten », rouvert ; test | FAIT |
| 27 | Fahrgemeinschaft « Ich komme », « Doch nicht mitfahren » | oui ; la phrase demandait d'absagen sans bouton pour une Fahrt du bureau | la phrase renvoie au Team | écran | FAIT (A5 : pas de 403 avec le réglage de la production) |
| 28 | Erklärung de chaque écran | « Ein Bereich dieser Seite … » | six écrans expliqués | écran, les six visites jusqu'au bout | FAIT |
| 29 | Chat : écrire, envoyer une photo | oui | aucun | écran | FAIT |
| 30 | Chat : voix, réaction, Archiv, « Neue Nachricht » | le premier message d'un chat ne pouvait pas être un vocal : « Dafür fehlt die Berechtigung » | le chat naît d'abord (5236ee4e45c) | écran : vocal envoyé, écouté par un autre, 👍 ; tests | FAIT |
| 31 | Unterschriften, Unterweisungen | oui | « 21.12-27.12.26 » → « Schicht am … » (c22c1eefdeb) | écran : PSA confirmée et Unterweisung listées ; test | FAIT (lot 11 : « Fertig unterschrieben. Du musst nichts mehr tun. », plus de bouton mort) |
| 32 | Abmelden | oui | aucun | écran | FAIT |
| 33 | App installieren | la page d'installation s'ouvre (MA-RECETTE) | aucun | écran de MA-RECETTE | MANQUE : entrée dans l'app (question au Chef), vrai téléphone |
| 34 | Sprache | aucun choix de langue dans l'app du Mitarbeiter | l'app est en allemand seulement | écran | MANQUE : décision du Chef |
| 35 | Lectures lentes de `state:unterkunft`, `state:antraege` | déjà groupées, et seulement ce qui est à lui ; la carte des distances n'est pas demandée | aucun | requêtes lues au banc (7 Ko) | MANQUE : vraie base pas mesurée |
| 36 | AU nachreichen, après une Krankmeldung sans AU | oui | aucun | écran | FAIT |
| 37 | Urlaub genehmigt : « Änderung beantragen », verkürzen | oui | aucun | écran | FAIT |
| 38 | Push aufs Handy, au Plan | « (kein_schluessel) » | la cause en mots simples | écran, test | FAIT |
| 39 | Kamera du scan | « (NotFoundError) » | code caché au Mitarbeiter, gardé au bureau | écran, test | FAIT |
| 40 | Chat : photo reçue, l'ouvrir en grand | oui | aucun | écran | FAIT |
| 41 | Check-in depuis Anträge | « Vor Ort » dit au Plan n'était pas connu ici ; boutons gris sans raison | les deux corrigés (9701e718b77) | écran : Vor Ort, Unterwegs, Feierabend appuyés ; tests | FAIT |
| 42 | Stellungnahme | oui ; « Stellungnahme erbeten (0) » restait après la réponse | « Deine Stellungnahme » (9701e718b77) | écran, écriture lue ; test | FAIT |
| 43 | Erklärung zur Qualität | oui ; « ist gefragt » restait après la réponse, et s'affichait si la lecture tombait | le titre suit la réponse ; la panne se dit (9701e718b77) | écran, écriture lue ; test | FAIT |
| 44 | Gespräch : demander, puis confirmer la date | oui | aucun | écran, Heute et Anträge ; écriture lue | FAIT |
| 45 | Umfrage et Termin dans un chat ; Vollbild | on ne pouvait pas répondre depuis le chat ouvert | boutons « Abstimmen » et « Zusagen » (5236ee4e45c) | écran : créés par l'un, répondus par l'autre ; test | FAIT |
| 46 | Lecture tombée : Tank, Material, Profil, bandeau | disait 0, 0,00 €, « kein Material bei dir » | « konnte gerade nicht geladen werden », « Erneut laden » ; revient seul au retour du serveur (6f2d6daaf43) | écran, coupé puis revenu ; test | FAIT |
| 47 | Lecture tombée : Heute, Plan, Stunden, Team | disait « Heute frei » à une personne en Schicht | le signal est prêt ; le plan revient seul, sur la semaine du jour | écran ; test | FAIT (Heute, Plan, Stunden, Team et Tank disent que le plan n'est pas chargé) |
| 48 | Anträge, Tank, Lohnabrechnungen, Chat : une ligne se comprend seule | « eingereicht », sans date, motif ni suite | depuis quand, motif, ce qui vaut entre-temps, « Nachfragen » (edf9849ef99) | écran 360, 390, 1440 ; test ; compte dans prets, lot 5 | FAIT |
| 49 | « Antworten » sous une question de la Disposition | ouvrait la liste du chat | ouvre la conversation (edf9849ef99) | écran : même chemin que « Nachfragen » ; test | FAIT |
| 50 | Même ligne : d'où l'app le sait | pas dit | Anträge, Vorschuss, Tausch : « Von dir », « Vom Büro für dich », « Von der Baustelle » (f82a4e239da) ; Tank « Von dir », Lohnabrechnung « Vom Büro » (d03056d4a67) | écran ; test | FAIT |
| 51 | Bureau : lecture tombée, 38 écrans | « 0 », « keine », « der Monat kann abgeschlossen werden » | « – », « nicht alles geladen » (f82a4e239da) | écran avant et après ; test | FAIT |
| 52 | Krank, Unfall, Panne, Tausch, Vorschuss en deux touches | 3 à 4 touches | « Schnell melden » dans Team (53d37a35920) | écran 360, 1440 ; test | FAIT |
| 53 | Retard au Check-in | « +549′ » | « 9 Std. 9 Min. » | test | FAIT |
| 54 | Formulaire laissé ouvert dans Team (D25) | Team montrait le formulaire | Team montre les chats (d03056d4a67) | écran 360, 1440 ; MA-RECETTE | FAIT |
| 55 | Un 0 exact quand une autre lecture tombe | « – » | 0 reste 0 (QUELLE) | test | FAIT |
| 56 | Bureau, serveur coupé, cinq profils et direction | textes faux | corrigés, Lage et trois fichiers figés compris | écran | FAIT (lots 9 et 10) |

**Compte : 53 FAIT, 3 MANQUE (33 installation, 34 langue : décisions du Chef ; 35 : lecture de la vraie base, pas mesurable depuis cette fenêtre). Le lot n'est pas FINI.**


Pas encore ouverts dans la liste de MA-RECETTE : Gespräch avec dates proposées, Stellungnahme, Erklärung zur Qualität, Beleg Tank ouvert, Sprachnachricht, Umfrage et Termin, Vollbild (ordinateur), installation.
