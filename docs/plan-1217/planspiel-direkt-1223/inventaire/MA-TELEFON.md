# MA-TELEFON : tableau des défauts

Le téléphone du Mitarbeiter, 360 × 780. Avant = base 3ad4ba9ac80, après = `c4/app-ma-1223`. Banc : monde inventé, vraie app compilée.

| # | Défaut | Correction | Preuve avant → après | État |
|---|---|---|---|---|
| 1 | Une saisie faite sans réseau sur un dossier jamais ouvert (messages, présence…) était refusée au retour du réseau | Elle s'ajoute à ce que le serveur a déjà ; rien n'est retiré | PGlite : 3 rouges → 4 verts | FAIT |
| 2 | « Ich bin vor Ort / Feierabend » sans réseau : le geste échouait | Il attend dans le téléphone, l'écran le dit, il part seul avec la vraie heure | 13 verts PGlite ; à l'écran sans réseau ; arrivé dans l'app montée avec l'heure du geste (12:05:48, envoyé à 12:06:00) | FAIT, migration à poser |
| 3 | Sans réseau, des écrans restaient vides alors que l'app gardait les données. Tank disait « Keine anstehende Schicht gefunden » : demande impossible | Les lectures se servent de la copie du téléphone | 2 rouges → 2 verts ; image Tank | FAIT |
| 4 | Le bandeau « Kein Netz » cachait le nom de l'écran, « Zurück », la cloche et des messages du chat | L'écran commence sous le bandeau | images Heute, Anträge | FAIT |
| 5 | Le haut des fenêtres (Material « Zurückbringen ») passait sous le bandeau | Même mesure | haut à 0 → 80, bandeau de 80 | FAIT |
| 6 | « Meine Anträge » disait « Eingereicht » pour une demande encore dans le téléphone ; période écrite deux fois | « ⏳ wartet auf Netz », période une fois | test + écran | FAIT |
| 7 | Tank : pareil, la liste disait « eingereicht » | « ⏳ wartet auf Netz », puis « eingereicht » à l'arrivée | écran : sans réseau puis avec | FAIT |
| 8 | Tank : « Diese Schicht wählen » cochait une ligne hors de l'écran | L'écran va à la ligne choisie | image Tank | FAIT |
| 9 | Tank : chiffre illisible sur le badge ; message d'attente dit deux fois | Chiffre blanc ; message raccourci | couleur lue ; 6 verts | FAIT |
| 10 | Un écran dont la feuille de style manque disait « Aktion fehlgeschlagen, Admin informieren » | « Keine Verbindung », et il se répare seul | écran : ancien message → nouveau, puis la page revient seule | FAIT |
| 11 | « Notfall-Standort gesendet » et « Absage gemeldet » s'affichaient sans réseau, alors que personne ne les avait reçus | « NICHT angekommen … 112 anrufen » ; « Die Einsatzleitung weiß noch nichts: ruf bitte an » | 2 verts | FAIT |
| 12 | Même mensonge pour Abweichung, Erklärung, Beleg, Fahrzeug-Anfrage, Übergabe, Profilfoto, Korrektur | « Noch nicht gesendet — wird übertragen, sobald wieder Netz da ist. » | vu à l'écran pour Abweichung (avant) ; après : tests | FAIT |
| 13 | Vorschuss et Tausch disaient « beantragt » pendant l'attente | « ⏳ wartet auf Netz » | test | FAIT |
| 14 | Réseau annoncé mais mort : rien pendant 45 s, le texte restait dans le champ | « Netz antwortet nicht » après 5 s, champ vidé après 4 s | 45 s sans rien → 5,6 s ; 3 verts ; image | FAIT, clé `ma:netz_stumm_1223` éteinte, Empfehlung: an |
| 15 | Leistungsnachweise : le nom de la Baustelle écrit lettre par lettre à la verticale | Le fichier passe à la ligne | page de 70 000 → 14 000 de haut ; image | FAIT |
| 16 | Fil Disposition : il s'ouvrait sur les plus vieux messages, le message envoyé restait hors de l'écran | Il s'ouvre sur le dernier et suit | 820 → 0 du bas | FAIT |
| 17 | Les onglets s'ouvraient au milieu de la page | Toujours en haut | Stunden 700 → 0 | FAIT |
| 18 | Team : l'en-tête prenait trois lignes pour le salut ; « Hallo » et « Guten Tag » à la même minute | Une ligne ; « Guten Tag » partout | 180 → 121 de haut | FAIT |
| 19 | Profil sans réseau : « Nicht gespeichert: TypeError: Failed to fetch » sans avoir rien saisi | « PSA-Ausgabe: ohne Netz nicht geladen. », relu au retour | 1 vert | FAIT |
| 20 | Protocole de véhicule : la croix pour fermer était blanche sur crème | Couleur du titre | lu à l'écran, pas revu après | FAIT |
| 21 | Un message écrit sans réseau a dit une fois « Ein anderes Gerät war schneller — nicht gespeichert » | Une coupure pendant l'envoi n'est plus prise pour un conflit | vu une seule fois ; rejoué avec une réponse perdue et avec un autre poste qui écrit pendant la coupure : jamais revenu, ancien et nouveau code | PAS PROUVÉ |
| 22 | « Quelle fehlt … » s'affichait au retour du réseau, jusqu'à 22 s, alors que tout allait être relu | Pendant 20 s après le retour, une lecture tombée faute de réseau est relue toutes les 3 s sans bandeau ; une vraie panne du serveur se dit tout de suite | réseau annoncé 8 s avant de passer : jusqu'à 22 s → rien, 3 fois sur 3 | FAIT |
| 23 | Une notification cachait le champ du chat pendant quelques secondes | Chat ouvert : l'avis passe en haut, comme quand une feuille est ouverte | `c4/app-ma-tete-1223` 5541fa89746 : avis avant à 650–708, sur le champ (664–712) ; après à 12–70 | FAIT |
| 24 | Feuille Urlaub : étiquettes décalées, jour écrit deux fois ; Verfügbarkeit en 4 + 3 colonnes | Étiquettes droites (déjà réglé dans app-gesamt) ; le jour n'est plus doublé. 4 + 3 reste : décision d'avant, des cases de 44 px au moins | `c4/app-ma-tete-1223` 34f9054cd9f, image `psa-haken-und-urlaub.jpg` | FAIT |
| 25 | Le bandeau compte « 2 Änderungen » pour une seule demande | Règle voulue d'avant (n°429 : il compte les dossiers), pas touchée | vu | LAISSÉ |

| 26 | **Photo du Leistungsnachweis sans réseau : refusée et perdue** (« Keine Verbindung zum Server »), alors que le bandeau promet « gespeichert » | L'outil qui fait le PDF est dans la réserve du téléphone ; la photo attend et part seule | écran : refus → 2 photos, 2 lignes et 2 fichiers arrivés ; image | FAIT |
| 27 | LN déposé sans réseau : « Eingereicht » et « danke » alors que rien n'était parti | « ⏳ wartet auf Netz », puis « Eingereicht » | image | FAIT |
| 28 | LN déposé sans réseau : la demande « Leistungsnachweis senden » restait ouverte pour toujours | Elle se ferme au retour, même compte, seulement si elle est plus vieille que le dépôt | 4 verts ; mémoire vidée à l'écran | FAIT |
| 29 | **« Schaden / Unfall melden » sans réseau : refusé ; quitter la page effaçait texte et photo** | La déclaration attend sur le téléphone, reste écrite dans « Mein Fahrzeug », part seule | rechargement compris : arrivée en 6 s, avec heure et photo ; image | FAIT |
| 30 | **Message à « Alle Mitarbeiter » ou à un groupe sans réseau : refusé** | Il attend dans le fil et part seul, une seule fois | Alle : 2 messages, 2 lignes au serveur ; groupe : test seulement, car un Mitarbeiter y lit sans écrire (droit `chat_gruppen`, pas touché) | FAIT |
| 31 | Chat de Schicht, Disposition : rien sur la bulle ne disait qu'elle attend | « ⏳ wartet auf Netz » dans la bulle | image | FAIT |
| 32 | **Notfall : le message rouge « 112 anrufen » couvrait le bouton 112** | La réponse s'écrit dans la feuille, sous les boutons | image ; le bouton répond au doigt | FAIT |
| 33 | « … konnten nicht geladen werden » restait affiché après le retour du réseau (plus de 30 s) | Le message relit tout seul. Vaut pour les 31 endroits qui s'en servent, bureau compris | > 30 s → 0,6 s | FAIT |
| 34 | Date écrite deux fois l'une sur l'autre : Schaden, Arbeitsunfall, Tag nachmelden | La classe de la maison | image (Schaden) ; les deux autres vus après | FAIT |
| 35 | LN déposé depuis le Plan sans réseau : la cloche du LN-Management ne part pas (la ligne arrive) | Décision écrite d'un lot précédent (« attend sa vraie écriture »), pas touchée | lu dans le code | LAISSÉ |
| 36 | Case PSA cochée : carré vert sans ✓ | La coche est là | `c4/app-ma-tete-1223` 34f9054cd9f, même image | FAIT |
| 37 | « Zeiterfassung — mein Team » montrait au Sakra des phrases de bureau (« Der Nachweis wird im Lohn-Monat übergeben … ») | Ces phrases expliquent des boutons déjà cachés au Sakra ; elles sont cachées avec eux, même clé `ze:sakra_rolle_knoepfe_aus` | test navigateur : 7 verts | FAIT |
| 38 | Cloche : « wichtig deklariert », peu clair pour un Mitarbeiter | « als wichtig gemeldet » | déjà dans la réunion | FAIT chez MA-3 |
| 39 | **R11 : en retard et sans réseau, l'arrivée elle-même était refusée, avec la note et la cloche** (« nennt keinen eigenen Check-in ») | Aucun droit changé. L'arrivée part d'abord et complète ce que le serveur a ; la proposition de note suit | téléphone neuf, sans réseau : 3 refus → 0 ; arrivée et proposition une seule fois ; avec réseau : pareil avant et après ; image | FAIT |
| 40 | Après une coupure courte, un écran relu sans réseau gardait l'ancien état comme frais. **Venait de ma correction n° 3** | Ce que le téléphone a répondu pendant la coupure est relu au retour, une fois | 2 rouges → 6 verts | FAIT |
| 41 | **Bureau : Wochenplan ouvert, coupure, un autre poste change la semaine. L'ancien plan restait affiché, sans un mot** | Au retour, l'app demande ce qui a changé et relit seulement cela | coupure de 8 s : 98 s → 6 s ; de 2 min : 103 s → 4,6 s | FAIT, clé `netz:wieder_lesen_1223` éteinte, Empfehlung: an |
| 42 | Bureau : « Keine Verbindung zum Server » restait affiché alors que le réseau était revenu | Les semaines montrées depuis l'appareil sont relues, le bandeau part avec elles | plus de 60 s, sur l'ancien et le nouveau → 2,1 s ; image (avant) | FAIT |
| 43 | Aucun moyen d'installer l'app une fois connecté | « App installieren » dans le menu, bureau et Mitarbeiter ; étapes iPhone, Android, ordinateur ; rien si déjà installée | 6 verts ; images 360 et 1440 ; vrai iPhone et vrai Android pas essayés | FAIT, clé `app:installieren_menue_1223` éteinte, Empfehlung: an |
| 44 | **Fil Disposition : un message tapé pendant que le précédent part encore était effacé sans être envoyé** (vu dans un tunnel, ancien et nouveau code) | Il reste dans le champ ; si on appuie trop tôt, l'app le dit | écran : effacé ; test : 1 rouge → vert | FAIT |
| 45 | Deux personnes, un Antrag : l'une l'accorde, l'autre le refuse avec un écran ancien. Une seule décision tient, c'est juste ; mais la liste restait ancienne et demandait de « neu laden », sans bouton | La liste se relit seule | 3 verts | FAIT |
| 46 | Deux personnes, un Leistungsnachweis : pareil. Une cinquantaine de messages de l'app finissent ainsi | L'app se relit seule après un tel refus et le dit | écran : ancien état sans fin → 3,7 s ; 4 verts ; images | FAIT, clé `fix:ueberholt_neu_lesen_1223` éteinte, Empfehlung: an |
| 47 | LN dont le fichier ne s'ouvre pas : il comptait quand même comme vu, et « Akzeptieren » s'ouvrait | Un fichier qui ne s'ouvre pas n'est pas lu : refuser reste possible, accepter non | corrigé par A2-TERRAIN (99ecc0dce49), dans app-gesamt ; lu dans le code | FAIT |
| 48 | **Übergabe de matériel sans réseau : « Alles annehmen » ou « Ablehnen » était refusé** | La réponse attend sous l'objet, avec « Antwort ändern », et part seule avec l'heure du geste | app fermée puis rouverte ailleurs : arrivée en 6 s ; image | FAIT |
| 49 | **PSA : la signature faite sans réseau était refusée** | « ⏳ Unterschrift wartet auf Netz » | pareil | FAIT |
| 50 | Matériel rendu sans réseau : « Bitte erneut zurückgeben », au risque de rendre deux fois | L'attente est dite et la quantité déjà comptée | écran | FAIT |
| 51 | « Verlust melden » sans réseau ne disait pas que la déclaration attend | Il le dit | test | FAIT |
| 52 | **Réseau annoncé mais mort (tunnel) : la photo jointe était perdue**, surtout celle du Leistungsnachweis depuis le Plan (« Keine Verbindung zum Server ») | Toute pièce jointe attend sur le téléphone et repart toutes les 30 s | 0 → 1 LN et 1 fichier au serveur ; image | FAIT |
| 53 | Plan : « LN: hochgeladen ✓ » alors que le LN était encore sur le téléphone | « LN: ⏳ wartet auf Netz » | image | FAIT |
| 54 | **Réaction 👍 sans réseau : perdue** | Elle porte ⏳ et part seule, app fermée comprise | 6 s après la réouverture ; rejoué par MA-RECETTE ; image | FAIT |
| 55 | **Photo de profil sans réseau : perdue** | Elle attend et part seule | écran | FAIT |
| 56 | « Nicht stören » changé sans réseau : perdu | Il attend et part seul | tests seulement : le banc ne montre pas ce bouton | FAIT |
| 57 | « ⏳ wartet auf Netz » restait jusqu'à 42 s après l'envoi (vu par MA-RECETTE) | Il part avec la file | « Kann nicht » : 0,2 s | FAIT |
| 58 | Suite de la ligne 46 : le message demandait encore de « neu laden », sans bouton pour le faire | « Die Ansicht wird aktualisiert. Bitte danach erneut wählen. » | test | FAIT, même clé que la ligne 46 |
| 59 | Tausch : on ne voyait pas quoi ni avec qui | Fait par MA-3 (`antragWorum`), le mien retiré | | FAIT chez MA-3 |
| 60 | Photo de profil en attente, puis « Speichern » : « Nichts geändert — es ist schon so gespeichert » (vu par MA-RECETTE) | « Noch nicht gesendet … » | écran | FAIT |
| 61 | Réseau annoncé mais mort, puis revenu : la cloche au bureau, « vor Ort » et la photo de profil attendent la réouverture de l'app (vu par MA-RECETTE) | Tant que quelque chose attend, une petite demande toutes les 15 s ; dès qu'elle passe, tout part | photo de profil arrivée en 16 s, « Feierabend » parti en 14 s, app jamais rouverte ; la cloche en 10 à 25 s, rejouée par MA-RECETTE | FAIT |
| 62 | « Arbeitsunfall melden » (h97a) : le champ de l'heure n'avait pas les règles du champ de la date. Sur iPhone l'heure pouvait s'afficher deux fois | Mêmes règles pour les deux champs (`ma-c2-host.css`), un test le garde | 9b8e989f521 : texte natif transparent, même boîte, 360 px ; pas vu sur un vrai iPhone | FAIT |
| 63 | **Mise à jour installée juste avant une coupure : l'app du Mitarbeiter ne s'ouvrait plus** (l'app elle-même manquait à la réserve hors ligne) | Elle y est | aussi vrai en production : branche courte `c4/fix-reserve-app-1223` @ 6519a3b089f (7 fichiers manquants → 0) ; essai strict : 3 fichiers manquants → 0 | FAIT |
| 64 | **Sakra sans réseau : « Präsenz deines Teams melden » ne s'ouvrait pas** s'il ne l'avait jamais ouvert | Dans la réserve ; petit correctif joint pour Z4 (`prets/MA-TELEFON-z4-zeiterfassung.patch`) | 3 fichiers manquants → 0, 20 ko de plus chez Z4 | FAIT |
| 65 | **En production : « wartet auf Netz » restait sous les messages de la Disposition, réseau présent, même sous un message reçu** | L'étiquette part dès que la file est vide ; jamais sur un message reçu | `c4/fix-wartet-netz-1223` @ 5a819c70445 : 2 étiquettes fausses → 0 ; sans réseau, seul le nouveau message attend | FAIT |
| 66 | **Coupure dans les secondes après une mise à jour : la page neuve était déjà là, l'app pas encore ; rien ne s'ouvrait** (vu par MA-RECETTE) | L'ancienne version entière reste jusqu'à ce que la réserve neuve soit complète | `c4/fix-schale-1223` @ 5283fd8afe8, vrai service worker : ancienne version ouverte, puis la neuve une fois la réserve finie | FAIT |
| 67 | iOS 15 : le repli des feuilles de style ne se chargeait plus juste après `kompat.js` (app-gesamt) | Remis en premier | `c4/app-ma-tete-1223` 4f66670f3e0, 2 gardes rouges → vertes ; pas vu sur un vrai iPhone | FAIT |
| 68 | Vieil iPhone (iOS avant 16.4) : `konsequenzen.js` ligne 157, une écriture que ce navigateur ne lit pas ; le morceau de code entier ne se charge pas | Corrigé dans app-gesamt ; signalé à COORD4 pour les branches h98 | garde `hf-ios/garde-statique` | FAIT chez nous, à reprendre dans h98 |
| 69 | h98, points 6 à 9 : date passée dite « Bis », deux « Zurück », panne vers un écran sans droit, « RE-Haken » | Corrigé, sans clé ni droit de plus | `c4/app-ma-punkte-1223` 5cc9ffc76b7, joué au banc avant et après | FAIT |
| 70 | Écrans du Mitarbeiter : modes d'emploi, jours finis et lignes « bereit » avant ce qu'on touche | Descendu ou fermé, clé `ma:platz_1223` éteinte | `c4/ma-platz-ecrans-1223` 4cc6d44037a, images avant et après | FAIT |
| 71 | « Einsatzleitung prüft deine Zeit » touche le bord droit dans Plan à 360 | Passe à la ligne, sans clé | 4cc6d44037a, 1 px → 14 px | FAIT |
| 72 | Cloche groupée « 2× Dein Dokument ist abgelaufen » : le document qui empêche de travailler est caché (trouvé par A3) | Il passe devant, avec son nom et le geste | `c4/fix-dokument-blockiert-1223` a12fb475a15, image avant et après | FAIT |
| 73 | Zwilling, Einsatzleitung : « Mehr dazu » montre des lignes « nicht eingetragen » | Une réponse que l'app n'a pas ne s'affiche pas | `c4/h98-einsatz-reste-1223` cb1e4660b92, banc 14 feuilles : 18 → 0 | FAIT |
| 74 | « Schritt öffnen » : au Retour, la carte touchée est perdue (3543 px plus bas) | Retour du téléphone et bouton « Zurück » ramènent à la carte | `c4/h98-einsatz-reste-1223` cb1e4660b92, banc Verwaltung et LNB | FAIT |
| 75 | « TÜV », « Führerschein », « Fahrzeug zuordnen » promettent un geste que l'Einsatzleitung ne peut pas faire | Le bouton dit « Ansehen », la feuille « Das macht der Fuhrpark. Du kannst es nur ansehen. » | `c4/h98-einsatz-reste-1223` cb1e4660b92, image avant et après | FAIT |
| 76 | Stunden, `ma:platz_1223` allumée : la Schicht d'aujourd'hui cachée dans « Geplant (n) » (MA-RECETTE) | Elle reste visible sous « Heute », seuls les jours suivants se replient ; une nuit en cours aussi | `c4/ma-platz-ecrans-1223` 732688279a4, banc 360 et 1024, image | FAIT |
| 77 | Prognose du Wochenplan : « 29 (32) von 35 nicht sicher (SI, SA) », l'écran d'à côté 5 (R24) | Une source sans valeur comptait comme lue. Sans elle : « wird geladen » ou « nicht gemessen », puis relecture seule | `c4/fix-prognose-quelle-1223` 128e77f5ca7, banc rouge puis vert | FAIT |
| 78 | La panne d'un véhicule n'est plus sur la page de l'Einsatzleitung (clé du Zwilling allumée) | Elle ne venait que d'un ancien Ablauf, caché depuis `hotfix:alt_weg_1217`. Lue maintenant dans le Fuhrpark ; l'Einsatzleitung la voit si une Schicht à venir a besoin du véhicule | `c4/fix-panne-1223` 0079ed48e15, banc rouge puis vert | FAIT |
| 79 | « Betroffene Schichten bis zur Erneuerung absichern » a disparu avec elle | Même remède : lue dans le signal du Nachweis lui-même, quand la première Schicht touchée est aujourd'hui ou plus tard. La Verwaltung garde le renouvellement | `c4/rouges-2-1223` de1d0f1288b, vu à 360 et 1440 | FAIT |
| 80 | « Beleg stellvertretend hochladen » : les quatre champs ne sont plus à la même hauteur (1440) | Deux champs par ligne, à la même hauteur ; mesuré à 390 et 1440 | `c4/rouges-2-1223` de1d0f1288b | FAIT |
| 81 | « Zurück » du téléphone avec la feuille « Urlaub » ouverte : la page changeait derrière, la feuille restait | « Zurück » ferme la feuille, la page reste | `c4/ma-dunkel-1223` 6fe99976030, vu à 360 | FAIT |
| 82 | La même chose avec « Panne melden » et les autres questions de l'app sur le téléphone | « Zurück » répond « Abbrechen », rien n'est envoyé. Le bureau ne change pas | `c4/ma-dunkel-1223` 6fe99976030, vu à 360 | FAIT |
| 83 | « Verlust melden » : « Zurück » quittait Material et la saisie était perdue | La feuille se ferme, on reste dans Material | `c4/ma-dunkel-1223` 6fe99976030, vu à 360 | FAIT |
| 84 | Plan en sombre : une lueur claire sous chaque carte | L'ombre est sombre la nuit ; le jour ne change pas | `c4/ma-dunkel-1223` 6fe99976030, avant et après dans les captures | FAIT |
| 85 | Feuilles de saisie : une coupure entre l'étiquette et son champ (« Von », « Bis », « Anmerkung ») | Un seul bloc, en sombre et en clair | `c4/ma-dunkel-1223` 6fe99976030 | FAIT |
| 86 | Plan : la pastille « LN: geprüft » décalée à gauche des autres | Alignée | `c4/ma-dunkel-1223` 6fe99976030 | FAIT |
| 87 | De minuit à 5 h, l'entête dit « Schöne Nacht » sur Heute et Anträge, « Guten Abend » sur Plan, Stunden, Team, Tank, Material, Profil | Pas touché : l'entête reste comme en production (Chef) | `src/lib/hotfixEntlasten1215.js`, `src/modules/ma-design/kopfLogik.js` | RESTE (décidé : l'entête ne change pas) |
| 88 | Bureau, Einsatzleitung, Teamleiter au téléphone : « Zurück » quittait la page avec la feuille ouverte (Plan : 6 feuilles sur 6) | Une seule pièce pour toutes les feuilles : elle se ferme, la page reste | `c4/h98-zurueck-1224` 4991dd205b3, 360 | FAIT |
| 89 | Une saisie commencée dans une feuille partait avec « Zurück » | « Eingabe verwerfen? » d'abord ; « Weiter ausfüllen » garde tout | `c4/h98-zurueck-1224` 4991dd205b3, vu chez 3 profils | FAIT |
| 90 | « Vorschuss » et « Schaden oder Unfall » sont dans la page : « Zurück » quittait l'écran avec le texte | La même question | `c4/h98-zurueck-1224` 4991dd205b3 | FAIT |
| 91 | L'app se ferme au milieu d'une saisie du Mitarbeiter : texte perdu | Il revient à la réouverture ; clé `ma:entwurf_bleibt_1224`, AUS, Empfehlung : an | `c4/h98-zurueck-1224` 4991dd205b3, 10 formulaires sur 10 | FAIT, clé éteinte |
| 92 | `20261223658000_name_digitaler_zwilling_1224.sql` ne se rejoue pas sur une base vide : elle cherche des fonctions créées par 20261223661000 et 661100 | Pas touché, pas à moi. Mon banc la saute | signalé à COORD4 | OUVERT |
| 93 | Un choix fait dans une liste et une photo ne reviennent pas avec le brouillon | Ils reviennent, un Ja / Nein aussi ; même clé `ma:entwurf_bleibt_1224`, AUS. Photo sur le téléphone, effacée à l'envoi, à l'abandon ou si on la retire | `c4/h98-listen-ma-1224` 16652d25446 | FAIT, clé éteinte |
| 94 | Une photo seule ou un choix de liste seul : « Zurück » jetait sans demander | La question « Eingabe verwerfen? » vient aussi | même branche | FAIT |
| 95 | Une année de données : Tank 15,9 écrans, Profil 21,5 | 2,7 et 8,0 : la liste défile dans sa boîte, titre et nombre au-dessus | même branche, `welt-ma-gross.mjs` | FAIT |
| 96 | La croix « Datei entfernen » n'était pas au milieu de son rond | Centrée | même branche | FAIT |
| 97 | Profil, « Schaden / Unfall » ouvert sur une année de données : 8,9 écrans | Pas touché : c'est un formulaire ouvert, pas une liste | mesure | RESTE |
| 98 | Écriture à 200 % : la barre du bas sortait de l'écran (Tank et Material), heures coupées, mots l'un sur l'autre | Tout tient à 320, 360 et 390 ; à 100 % rien ne change | `c4/h98-ma-morgen-1224` 2413e93d5db | FAIT |
| 99 | « Schrift größer » n'agrandissait pas le texte des cartes du Mitarbeiter | Il suit le réglage ; clé `ma:schrift_folgt_1224`, AUS, Empfehlung : an | même branche | FAIT, clé éteinte |
| 100 | Bautagebuch à 320 et 360 : noms de l'équipe coupés | Le nom prend sa ligne entière | même branche | FAIT |
| 101 | Bautagebuch : la liste « Zug verspätet » faisait 20 px de haut | 46 px, avec l'aspect d'un bouton | même branche | FAIT |
| 102 | « Kann nicht », clavier ouvert : le champ du motif presque caché | Les deux boutons côte à côte, le champ se voit | même branche | FAIT |
| 103 | « Choose Files » en anglais au Fahrzeug-Protokoll et à « Abweichung melden » | « Foto hinzufügen » | même branche | FAIT |
| 104 | Écriture à 200 % : l'entête coupe « Guten Morgen, … » sur Plan et Profil | Pas touché : l'entête reste comme elle est (Chef) | mesure | OUVERT, à décider |
| 105 | Après « Abmelden », le texte et la photo d'une Krankmeldung commencée restaient sur le téléphone (MA-RECETTE T1) | Ils partent ; un autre compte ou trois jours les effacent aussi ; une session qui tombe seule n'efface rien | `c4/h98-entwurf-weg-1224` 1ff9a5fe8e3, joué avec le vrai bouton | FAIT |
| 106 | Sans réseau, la Fahrgemeinschaft disait « ✓ Gemeldet » ou « ✓ Bestätigt » (Plan, Heute, Profil) | L'avis dit « Noch nicht gesendet » tant que ça attend | `c4/h98-ma-abend-1224` b0b04f330eb, joué au banc sur le Plan ; Heute et Profil : même code, non joués | FAIT |
| 107 | Sans réseau, un problème de chantier disait que l'Einsatzleitung était informée | L'écran dit que personne ne l'a lu et d'appeler | `c4/h98-ma-abend-1224` b0b04f330eb, joué au banc | FAIT |
| 108 | Sans réseau, l'Ist-Zeit disait « wird geprüft » et Team melden ne disait rien | « wartet auf Netz » à côté | `c4/h98-ma-abend-1224` b0b04f330eb, joué au banc, l'Ist-Zeit arrive au retour du réseau | FAIT |
| 109 | Sans réseau, la Notfall-Tankung disait « Gesendet » | « Noch nicht gesendet » tant que ça attend | `c4/h98-ma-abend-1224` b0b04f330eb, joué au banc, la demande arrive au retour du réseau | FAIT |
| 110 | Sans réseau, la barre « Kein Netz » cachait la première ligne d'un avis | L'avis passe dessous | `c4/h98-ma-abend-1224` b0b04f330eb, joué au banc | FAIT |
| 111 | Grande écriture : dans Stunden, la date passait sous l'horaire et la troisième tuile sortait de l'écran | La date est au-dessus du chantier, les tuiles tiennent | `c4/h98-ma-abend-1224` b0b04f330eb, 320 et 360, à 200 % | FAIT |
| 112 | Grande écriture : dans Tank, nom coupé, cinq étapes et trois chiffres l'un sur l'autre | Tout se lit | `c4/h98-ma-abend-1224` b0b04f330eb, 320 et 360, à 200 % | FAIT |
| 113 | Anträge à 200 % : la colonne de droite sortait de l'écran (K7) | Une colonne quand deux ne tiennent pas | `c4/h98-ma-abend-1224` 3d446cada5a, 320, 360 et 390 | FAIT |
| 114 | À 100 %, barre du bas et en-tête comparés à la production, au pixel | Identiques à 8e8b22d0e34 et à b0fc4a154d0 (avant mon lot du matin) : 6 pages (Heute, Plan, Stunden, Team, Tank, Material), 320, 360, 390. En clair : identique partout. En sombre, quelques écarts passagers : la même version varie aussi d'elle-même, et chaque cas a un rendu commun aux deux versions | mesure au banc | FAIT |
| 115 | Chat Disposition, clavier ouvert : le bas de la ligne où l'on écrit passait sous la barre du bas, même à 100 % | Elle reste visible | `c4/h98-ma-abend-1224` 21aa09a3b16, 320, 360, 390, clavier ouvert | FAIT |
| 116 | Team à 200 % : « Chat » et « Keine offenen Punkte » sortaient de la carte ; le titre d'un chat prenait l'écran ; champ trop étroit | Tout se lit, on peut écrire | `c4/h98-ma-abend-1224` 21aa09a3b16, 320 et 390, clair et sombre | FAIT |
| 117 | Une Unfallmeldung faite sans réseau puis refusée par le serveur : seule la feuille « Unfall » le disait | Une ligne rouge le dit dans l'app et donne le chemin, sans détail de l'accident | `c4/h98-ma-abend-1224` 21aa09a3b16, joué au banc, refus provoqué ; la ligne part quand la liste est vide | FAIT |
| 118 | Sans réseau : message de chat, Verlust, Krankmeldung, Unfall | Rien à corriger : l'écran dit que ça attend, tout arrive en base au retour du réseau. Panne : vérifiée depuis, ligne 122 | `c4/h98-ma-abend-1224` 21aa09a3b16, joué au banc | FAIT |
| 119 | Avant 5 h, Heute disait « Schöne Nacht », Stunden et Team « Guten Abend » (G3) | « Schöne Nacht » partout, aussi dans l'entête du bureau, qui lit la même règle | `c4/h98-ma-reste-1224` f44706a2f92, joué au banc à 3 h 30 et 6 h 30 | FAIT |
| 120 | Sans aucun Einsatz, Stunden montrait déjà le contrat de la semaine d'après (G4) | L'étiquette dit le contrat du lundi de cette semaine ; aucune heure ne change | `c4/h98-ma-reste-1224` f44706a2f92, test | FAIT |
| 121 | Tank : après un redémarrage, « Abbrechen » laissait le brouillon sur le téléphone (K7) | Il s'efface à toutes les étapes | `c4/h98-ma-reste-1224` f44706a2f92, joué au banc avec « Werkstatt » | FAIT |
| 122 | Sans réseau : Fahrgemeinschaft depuis Profil (« Ich komme », Absage), Panne, Vorschuss, Tausch | L'écran dit que ça attend, tout arrive en base au retour du réseau. Heute n'a pas de bouton, seulement un lien | `c4/h98-ma-reste-1224` f44706a2f92, joué au banc | FAIT |
| 123 | Téléphone réglé à l'ouest de Berlin : Mein Plan glissait d'un jour, 1 Einsatz au lieu de 5, 5 Schichten « geändert » (K7) | Semaine, jours et comparaison justes ; Berlin et Istanbul inchangés | `c4/h98-ma-zone-1224` bb675646ca2, Londres et New York joués au banc, 8 fuseaux en test | FAIT |
| 124 | « Geändert seit deiner Bestätigung » montrait 2026-12-25 (K7) | 25.12.2026 | `c4/h98-ma-zone-1224` bb675646ca2, pas joué à l'écran | FAIT |
| 125 | Téléphone réglé à l'ouest de Berlin : la fin d'une Schicht est lue à l'heure du téléphone (Londres : une heure trop tard dans Stunden) | Pas touché : plusieurs règles la lisent, dont les heures comptées | vu au banc | **FAIT** : c4/ma-tutorial-zurueck-1224 @ 5661b96ba88.
| 126 | Menu du portrait, Profil | « Tutorial » caché, « Ersteinrichtung ansehen » renommé | remis comme le 22.12. | **FAIT** : c4/ma-tutorial-zurueck-1224 @ 5661b96ba88 |
| 127 | Plan, en clair | initiales dans le rond violet : 4,15 pour 1 (corrigé : la première mesure, 3,4 sur « BP », oubliait l ombre du rond ; « BP » a 4,83) | même teinte, plus foncée : 4,75 | **FAIT** : c4/ma-initialen-1224 |

**Vérifié, pas de défaut** : deux personnes, un Fahrzeug, trois cas (champs différents : les deux gardés ; même champ : « Gleichzeitig geändert », rien d'écrit avant le choix ; même voiture donnée à deux personnes : la première la garde, la seconde lit qui l'a, et son écran se relit en 3 à 4 s avec la clé de la ligne 46) ; deux personnes sur le même jour du Wochenplan (champs différents réunis, même champ montré avec le choix) ; photo de Krankmeldung, Schicht-Tausch, Tag nachmelden, Arbeitsunfall (rechargement compris), PSA, « Wochenplan bestätigen », « Kann nicht », cloche (ouvrir un message, il reste lu), tous sans réseau ; coupures de 8 s (message arrivé 0,26 s après le retour) et de 5 minutes ; pas de message en double ; Vorschuss, Gespräch, Sonstiger Antrag et Panne sans réseau, arrivés au serveur ; mode sombre sur les huit écrans.

**Lohnabrechnungen non lues montrées comme « noch keine »** : déjà corrigé chez P7 et MA-3 (`c4/ma-sachen-1223b`), pas refait ici.
**Poids à l'ouverture**, ancien et nouveau : 26 demandes au serveur dans les deux, 0,1 % de code en plus.
**Ouverture en 4G, processeur 4 fois plus lent** (6 essais chacun, ordre alterné) : 17,8 s sur l'ancien, 17,2 s sur le nouveau ; passer de Heute à Plan : 1,9 s contre 1,7 s. Mon travail ne ralentit rien. Les secondes elles-mêmes sont trop hautes : le banc sert du code non compressé. La vitesse d'ouverture est chez Z4.

**Reprise du 24.12., après-midi**

| N° | Quoi | État |
|---|---|---|
| 128 | J3 : un geste dont la réponse s'est perdue restait bloqué ; il est réessayé après 1, 2, 4, 8 puis 15 minutes | fait, dffd2504fa7 |
| 129 | J6 : une ligne de Verlauf en attente était vue par la personne connectée ensuite ; elle porte maintenant son compte et attend son retour | fait, dffd2504fa7 |
| 130 | Feuilles « Krankmeldung » et « Abweichung melden » (360 px, clavier ouvert) : le champ était caché ou le bouton final sous le bord ; la feuille défile en entier, le bouton colle en bas | fait, c4/ma-blatt-ende-1224 |
| 131 | Heute, Schicht de nuit : le téléphone jugeait la fin, la phase, l'Einweisung « vor Beginn » et le départ de la voiture à sa propre heure ; tout à l'heure de Berlin | fait, c4/ma-nacht-berlin-1224 |
| 132 | Lohn (ABNAHME-2) : « Einzelne in der Zeiterfassung entscheiden » n'ouvre que les Schichten à régler ; les minutes sont déjà proposées et « Abrechnen » suit la frappe ; « Abwesend und trotzdem Stunden » ouvre le mois, la personne et ses jours | fait, c4/ma-lohn-wege-b-1224 |
| 133 | Meine Anträge : « 📎 AU » pour n'importe quelle pièce (A3) | fait, c4/ma-au-wort-1224 : « AU » pour une Krankmeldung, « Dokument » sinon |
| 134 | Feuilles, clavier ouvert, 360 et 390 : « Tag nachmelden », « Reklamieren », « Neue Anfrage » et « Anfrage korrigieren » (Tank) cachaient leur bouton final ; « Verlust melden » et « Urlaub beantragen » cachaient une partie du champ touché | fait, c4/ma-blatt-ende-b-1224 |
| 135 | Josan au téléphone (ordre du Chef, 24.12. 13:19) : micro à 941 px pour 780 chez le Mitarbeiter, sous le clavier au bureau, 14 lettres lisibles de la phrase dictée | fait, c4/ma-josan-telefon-1224 : micro toujours en bas, « Ich höre zu … » et la phrase entière, accord, motif d'échec, réponse et « Ja » visibles ; joué à 360 et 390, Mitarbeiter et bureau, clavier ouvert et fermé |
| 136 | Ville numérique au téléphone, version calme (ordre du Chef, 24.12., 14:32) : 45 boutons et 109 mots à l'ouverture | fait, c4/ruhe-telefon-1224 @ 8ee584e7568, clé `zwilling:ruhe_1224` : 20 boutons, 49 mots, la ville prend la moitié de l'écran ; 97 épreuves à 390, clé éteinte, toutes vertes ; réuni par LOTS-VILLE |
| 137 | « Mein digitaler Zwilling » au téléphone, version calme : 28 boutons, 155 mots | fait, c4/ma-ruhe-mein-b-1224 @ 577dd7a75c4, même clé : trois choses à faire, un bouton plein, ce qui attend un « Ja », le reste sous « Mehr » ; clé éteinte : même HTML (96 rendus comparés) |
| 138 | « Zwilling-Steuerung » au téléphone, version calme (JUMEAU-3) | regardée à 390 et 360 : 18 boutons avec le cadre, aucune cible sous 44 px ; les pages d'hier restent dessous (ordre du Chef), dit à JUMEAU-3 |
| 139 | « Bester Plan » au-dessus de « Plan senden » (FONCTIONS-1) : liens soulignés, « Übernehmen » avant la liste | refait, c4/ma-bester-plan-1224 @ 64c57cf15a6, à prendre par FONCTIONS-1 |
| 140 | Les écrans de zug1 à zug25 au téléphone sont-ils premium ? (ordre du Chef, 15:45) | 68 écrans de la Geschäftsführung (360, 390, clair et sombre) et 11 du Mitarbeiter regardés ; huit défauts refaits, c4/ma-premium-telefon-1224 @ f20d38b26cf ; tableau dans prets/PREMIUM-PRUEFUNG-1224.md |
| 141 | Material à 360 : la date de « … AB 24.12. » coupée ; Rentabilität : pastille « Rot » étirée | fait, même branche |
| 142 | « Ab wann geht ein ganzes Team? » (JUMEAU-3) | pas premium : liste envoyée, à revoir quand le sha arrive |
| 143 | « Besserer Plan möglich » réuni (FONCTIONS-1, 5f92d6ed473) | peut partir à 390 ; feuille « Übernehmen » au téléphone à voir |
| 144 | L'écran de Wily au téléphone (ordre du Chef, 17:15) | refait au bureau et chez le Mitarbeiter, c4/ma-wily-telefon-1224 @ 8c82df28105 |
| 145 | Le micro disait « Ich höre zu » avant d'écouter ; l'accord disait que la voix part chez un fournisseur | fait, c4/ma-tasten-telefon-1224 @ 1d46a88b613, joué dans l'app avec le vrai moteur |
| 146 | « Folgen vor der Geste » dans Anträge : réponse coupée, boutons en escalier | fait, même branche |
| 147 | « Drei Pläne », « Wer an welchem Tag » : quinze fois « Nachweis offen », coupé au hasard | fait, c4/ma-tasten2-telefon-1224 @ 4f85e6e706f |
| 148 | Kraftstoff : « Belege & Geld », « Verbrauch & Bericht » et « Einstellungen » montraient le même premier écran, l'onglet ouvert était hors du cadre | fait, c4/ma-fenster-telefon-1224 @ 7029245b3e8 |
| 149 | Kraftstoff, Buchhaltung : « Von D. », « Bis D. », dates illisibles | fait, même branche, 390 et 360 |
| 150 | Zeiterfassung — Lohn : trois boutons morts, texte collé au bord | fait, même branche : une carte, les phrases disent où cela se fait |
| 151 | Kompass : « Öffnen » entre le titre et l'explication ; Zahlen-Cockpit : période collée et coupée | fait, même branche |
| 152 | « Rücklauf der Leistungsnachweise » (JUMEAU-3) : semaines en liste à puces | fait, c4/ma-ln-ruecklauf-telefon-1224 @ 2f4a1f21973 |
| 153 | Sous-onglets et fenêtres du bureau, chefin : 60 onglets, 8 fenêtres, 390 clair et sombre | relevé fait ; seuls défauts : 148 à 151 |
| 154 | « Folgen » au téléphone dans Fuhrpark et Unterkunft | vu à 390 et 360 ; croix décalée dans Unterkunft : fait, c4/ma-fenster-telefon-1224 @ 7916e6bfd57 |
| 155 | Fuhrpark, Auto ↔ Mitarbeiter : « Zuordnen » coupait la phrase du véhicule | fait, même branche |
| 156 | Ville calme, « Verlauf » : la pastille « n Änderungen ansehen » cache un compteur, 390 et 360 | correction donnée à LOTS-VILLE, à revoir sur sa prochaine page |
| 157 | « Rücklauf » refait deux fois (CSS-BUERO et moi) | réuni, c4/ma-ln-ruecklauf-b-telefon-1224 @ 46e5189eb42 ; remplace la ligne 152 |
| 158 | « Alle Aufgaben » et « Berichte » au téléphone : jusqu'à neuf filtres ouverts repoussaient la liste d'environ 1 000 px | fait, c4/ma-profile-telefon-1224 @ 90f3c52de96 : « Filter · n », la recherche reste |
| 159 | Fuhrpark, Kraftstoff, Material : boutons en escalier, pastilles de 44 px, phrases en pastille | fait, même branche |
| 160 | Team, fil ouvert, clavier ouvert : l'en-tête sortait de l'écran | fait pour tous les fils de Team, 390 clair et 360 sombre, même branche ; clavier simulé, pas un vrai téléphone |
| 161 | Profils du bureau autres que la Geschäftsführung | douze profils regardés à 390 clair ; pas regardés en sombre |
| 162 | Compte rendu de l'autopilote (`zwilling:autopilot_bericht_1224`) : titres du code, phrase de cinq lignes | corrections données à SMART-3, à revoir |
| 163 | Treize profils du bureau en sombre, à 390 : images regardées, contraste mesuré sur les écrans de la Geschäftsführung en clair et sombre | fait, reste corrigé, c4/ma-profile-telefon-1224 @ ee7addf63e2 |
| 164 | Kraftstoff « Tag » illisible en sombre ; date coupée dans Anfragen ; phrase qui dépasse dans Rentabilität ; point sans icône dans Anträge | fait, même branche |
| 165 | Wochenplan au téléphone : pastille « Kein Vertrag hinterlegt » étirée, personnes d'une Schicht sans séparation | fait, c4/ma-wochenplan-telefon-1224 @ 1b0d6870bc0 |
| 166 | Quatre clés de K7 jugées au téléphone (deux photographiées ici, clé allumée) : quatre oui | fait, PREMIUM-PRUEFUNG-1224.md |
| 167 | Bureau au téléphone : Anträge, Lohn-Monat, Bestätigungen, Leistungsnachweise, Lage (390 et 360), rien de coupé, boutons de 44 px | fait, c4/ma-buero-telefon-1224 @ 2c1f8c97e03, à poser |
| 168 | « Frag Wily », Schichttausch, Statistik, corbeilles jugés | fait, PREMIUM-PRUEFUNG-1224.md |
| 169 | Bureau au téléphone, suite : Material, Dokumente, Statistik, Unterkunft, Fuhrpark, Schulungen, Wily (390 et 360, clair et sombre). Les tableaux restent des tableaux | fait, c4/ma-buero-telefon-1224 @ d1b1b125a2e, à poser |
| 170 | Question au Chef par COORD : au téléphone, tableaux larges ou cartes ? Lohn-Monat (71fd283b620) est en cartes | attend |
| 171 | Lohn-Monat au téléphone : de nouveau un tableau, nom, heures et montant visibles à 360 (tranché par COORD, 22:27) | fait, c4/ma-lohntabelle-1224 @ 560f5f0bf1c, à poser |
| 172 | « Start », tiroir de navigation, montants, corbeilles, Unterkunft, Tausch, Scheine jugés à 390 | fait, PREMIUM-PRUEFUNG-1224.md |
| 173 | Mitarbeiter, « Heute », Noch offen : 5 choses sur 5 sans bouton (7 sur 7 avec Dokument et Tankbeleg) | fait, c4/ma-knoepfe-1224 : 7 sur 7 avec leur bouton |
| 174 | « Als Nächstes » : seulement « Öffnen » | fait : le bouton de la chose elle-même |
| 175 | Mitteilungen et « Für dich » : 3 rappels sur 3 sans bouton | fait : « Beleg fotografieren », « Bestätigen », « Dokument hochladen » |
| 176 | Le rappel du bureau (cloche) ouvrait l'onglet, pas la chose | fait pour le Tankbeleg : la photo se choisit tout de suite ; les autres sujets avec un endroit exact par la même règle |
| 177 | Lien « Nachweise » de Heute : l'ancre ma-nachweise n'existe plus | fait : « Meine Nachweise » du Profil |
| 178 | Plan, Tank, Material, Profil : la chose qui attend a déjà son bouton (bestätigen, Beleg senden, Ins Lager zurückbringen, Datei) ; Stunden : la tuile « Ist-Zeit fehlt » ouvre le jour | rien à faire |
| 179 | « Aufgabe erledigt », « Aushang gelesen » en un appui depuis Heute | ouvert : aujourd'hui le bouton mène au texte à lire |
180. 25.12. Boutons de « Heute » : « Alle bestätigen » en un appel par semaine (12 Schichten : 3 s, « 7 von 12 » pendant l'attente) ; « Krankenschein » ouvre le choix de la photo dans l'appui. Les quatre boutons non essayés sont joués et relus au banc. 3000c4aa7cf7bcff3c0342d43b1403489d1f5700
181. 25.12. Mots clairs de l'app (ma:klare_worte_1225, AUS) : 17 textes, fiche docs/schalter/ma-klare-worte-1225.md ; 360 et 390, aucun bouton coupé.
182. 25.12. Ville au pouce, page ffdc4ef0dd6 dans l'app : 52 endroits, 417 boutons, 0 sous 44 px, 0 caché, 0 hors écran, à 360 et 390. Rappel puis Rückgängig joués. Feuille c4/stadt-telefon-loesen-1225 @ 2f75686bc4a.
183. 25.12. Photo du Leistungsnachweis : allait au lundi, va maintenant au jour que la ligne nomme ; relue dans la base au banc. 51085966259a8ab0b953eb79556acebc1f87e522
184. 25.12. Boutons de « Heute » sans réseau, app fermée, rouverte, puis réseau : 11 Schichten, PSA, Fahrt, Zeiten, Material, Krankenschein, LN et Tankbeleg arrivent une fois chacun, à 360 et 390.
185. 25.12. Ouverture sur un téléphone lent simulé (processeur ×4, 150 ms, 1,5 Mo/s) : la Schicht du jour à 1,3 s au lieu de 3,1 à 3,5 s (clé perf:ma_start_karte_1225) ; l'app entière reste à environ 3,5 s.
186. 25.12. Première carte de Wily (app du Mitarbeiter) : elle choisissait ses mots selon la phrase de la personne, pas selon la clé ; mêmes mots clairs partout maintenant. ded488b2e9b26e04a65599dade15cb31e6fe3402
187. 25.12. Schicht du jour dans la première image de l'app : 1,7 s au lieu de 3,6 s sur un téléphone lent simulé (clé perf:ma_erstes_bild_1225). 7e005b16dc7
188. 25.12. Plan s'ouvre sur le jour d'aujourd'hui, pas sur lundi. 7e005b16dc7
189. 25.12. Téléphone premium : badges au coin, « Bei dir », Lage et « Mein digitaler Zwilling » avec la chose à gauche et son bouton à droite ; 360, 390, 412, grande police, clair et sombre. c227e13ec9c
190. 25.12. App du Mitarbeiter comparée au 02.11. et au 17.12. : « Anträge » de nouveau un onglet dans Team et une ligne du menu, « Deine Lage » ouverte dans Heute, « Meine Angaben » dans le Profil, noms d'avant dans la Zeiterfassung du Sakra. c227e13ec9c
191. 25.12. PSA et Material-Übergabe faits hors réseau, app fermée, rouverte, puis réseau : les deux arrivent une seule fois en 4 s, 390.
192. 25.12. Leistungsnachweise et Material au téléphone : un seul style de carte, noms entiers, boutons pleins à 44 px ; 390, 360, clair, sombre. 154f9c89d92
193. 25.12. Kraftstoff et Wochenplan au téléphone : même style ; la barre rouge « incomplet » du plan reste ; 390, 360, clair, sombre. 3c80641805f
194. 25.12. Anträge, Lohn, Personal et Finanzen au téléphone : même style de carte ; les 40 autres écrans du bureau vus à 360 ; Datencenter : les filtres ne se touchent plus ; Durchführung : bouton doré remis. 86177c4c4d8
195. 25.12. Bande « Live » au téléphone : rayons de la maison, « Öffnen » en haut de sa ligne, détail en deux colonnes ; 390, 360, clair, sombre. bbbeef0b5bd
196. 25.12. Wily au téléphone : la carte tient à l'écran avec « Ja » et « Nein » côte à côte, « Oder meinst du » reste au-dessus du champ, champ de correction sur une ligne. bbbeef0b5bd
197. 25.12. « Falsch verstanden? » et sa carte au téléphone : deux onglets sur une ligne, bouton d'or, même carte que « Ja » (jugé sur 2fa16974fea). c448bf5bb90
198. HOTFIX réseau faible, clé netz:letzter_stand_1225 (AUS) : e5eb61b3129 sur le Zug 53, 0131bbc72b2 fusionné avec le Zug 55. Mesuré à 412 px : très lent, ouverte en 10 s (avant : pas en 75 s) ; coupé, derniers messages, écriture, arrivée au retour en 2 s. Image captures/premium-1224/telefon-ohne-netz-1225.jpg.
199. Reste vu, pas corrigé : bandeau du haut affiché et saisie ouverte, la tête du chat est poussée d'environ 40 px sous le bandeau.
200. Corrigé (199) : avec le bandeau du haut, la tête du chat reste entière pendant la saisie, mesuré à 390, 412 et 1440. 9d8fb2e338a, une ligne de CSS sur d7b11380954.
201. Train 56, part 2 : 2007 fichiers, réparés KommTeam (file d'attente et photo), gardes TeamFil, DispoFaden et colonne de Team. d2d66f49bdd. Mesure 412 : très lent 9,4 s, coupé 1,9 s.
202. Train 56, les 131 fichiers écartés joués avec tous les essais de base de données (206) : 173 verts, 33 rouges déjà rouges avant le train (liste : reprise-1224/MA-TELEFON-ROUGES-ANCIENS-1225.md). Un seul rouge venait du train (signal-einmal), réparé. Scène Tank : 8,4 Go de mémoire au lieu de plus de 13,5. af3286e8da3.
203. Train 57 (a3ad7477bd8e) : 2700 fichiers, 33 964 verts, 2 rouges sans faute de l'app (horloge, attente sous charge). Train 58 (e4d3d71ba7a) : 719 fichiers, 9308 verts, 0 rouge. Les 388 essais écartés par vite.config.js sont en cours sur le 58.
204. Les 388 essais écartés, train 58 : 342 fichiers sans rouge, 43 rouges déjà rouges au 56 (liste : MA-TELEFON-ROUGES-ANCIENS-1225.md), 1 nouveau (paquet zwilling-nacht périmé, à jour au 61), 1 rouge sous charge et vert seul, 1 scène qui ne démarrait plus, réparée. 6b6d8e868e7.
205. App du Mitarbeiter au téléphone, train 61, 390 et 360, clair et sombre : tous les onglets et 42 feuilles avec clavier ouvert, aucun bouton caché, rien qui dépasse. Réparés : le champ des messages grandit avec le texte (1 à 5 lignes, avant : une seule ligne coupée), « Schicht-Chat » ouvre la conversation de la Schicht, Profil en pleine largeur, recherche du Team, thème dans Disposition, prénom entier sur Heute, tuiles de Tank alignées, « 5 Einsätze » sur une ligne. 48e95617734. Essais : 694 fichiers, 5842 verts ; au navigateur : pièce jointe 5/5, Sakra 13/13, parcours 007 8/8.
206. Les 43 rouges anciens, tous réglés, aucun sauté. L'app avait tort : contrôle du Vorrat à deux lectures, feuille de style du Zwilling, codes 40001, deuxième profil oublié, « Jeden Freitag », réponse tardive de Wily qui effaçait le résultat, trois graisses, « Flüsse » du Planspiel trop petit. Les autres essais étaient périmés. Inventaire des rôles : 1155 endroits, tous classés. Migration 20261226010900 : « Unbeantwortet » arrive à l'Einsatzleitung. c3a932084dd.
