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
| 23 | Une notification peut cacher le champ du chat pendant quelques secondes | Feuille de style commune : proposé à CSS-TELEFON (la mettre en haut quand un chat est ouvert, comme déjà pour les fenêtres) | vu | MANQUE |
| 24 | Feuille Urlaub : étiquettes décalées, jour répété ; Verfügbarkeit en 4 + 3 colonnes | Pour CSS-TELEFON | vu | MANQUE |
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
| 36 | Case PSA cochée : carré vert sans ✓ | Pour CSS-TELEFON | vu | MANQUE |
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
| 47 | LN dont le fichier ne s'ouvre pas (« Datei nicht gefunden ») : il compte quand même comme vu, et « Akzeptieren » s'ouvre | Pour la fenêtre des LN | vu au banc | MANQUE |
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

**Vérifié, pas de défaut** : deux personnes, un Fahrzeug, trois cas (champs différents : les deux gardés ; même champ : « Gleichzeitig geändert », rien d'écrit avant le choix ; même voiture donnée à deux personnes : la première la garde, la seconde lit qui l'a, et son écran se relit en 3 à 4 s avec la clé de la ligne 46) ; deux personnes sur le même jour du Wochenplan (champs différents réunis, même champ montré avec le choix) ; photo de Krankmeldung, Schicht-Tausch, Tag nachmelden, Arbeitsunfall (rechargement compris), PSA, « Wochenplan bestätigen », « Kann nicht », cloche (ouvrir un message, il reste lu), tous sans réseau ; coupures de 8 s (message arrivé 0,26 s après le retour) et de 5 minutes ; pas de message en double ; Vorschuss, Gespräch, Sonstiger Antrag et Panne sans réseau, arrivés au serveur ; mode sombre sur les huit écrans.

**Lohnabrechnungen non lues montrées comme « noch keine »** : déjà corrigé chez P7 et MA-3 (`c4/ma-sachen-1223b`), pas refait ici.
**Poids à l'ouverture**, ancien et nouveau : 26 demandes au serveur dans les deux, 0,1 % de code en plus.
**Ouverture en 4G, processeur 4 fois plus lent** (6 essais chacun, ordre alterné) : 17,8 s sur l'ancien, 17,2 s sur le nouveau ; passer de Heute à Plan : 1,9 s contre 1,7 s. Mon travail ne ralentit rien. Les secondes elles-mêmes sont trop hautes : le banc sert du code non compressé. La vitesse d'ouverture est chez Z4.
