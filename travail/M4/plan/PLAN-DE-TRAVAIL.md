# Le programme que j'adopte — partie 1 sur 5

## Le cadre

| Train | Ce qu'il contient | Nombre de lignes |
|---|---|---|
| 39 | Le train 39 actuel, gelé et posé, plus tout ce qui s'y ajoute sans conflit | 63 |
| 40 | Ce qui est fini et se fusionne sans conflit | 59 |
| 41 | Ce qui est fini mais en conflit : réécrit sur la version du jour, par couloirs | 206 |
| 42 | Ce qui n'a jamais été écrit, et les écrans à fabriquer | 113 |
| 43 | Les allumages dans l'ordre, et les abandonnés tranchés | 55 |

**Répartition des comptes** : M4 (moi) = droits, sécurité, serveur, toutes les migrations, gels, poses, déploiements. M3 = paie, puis plan, Mitarbeiter, LN, Dokumente, CSS. M5 = Geschäftsführung, Smart, Projekt et métier.

**Règles pour éviter les conflits** :
- Un couloir = une zone de fichiers réservée à une seule fenêtre.
- Les trois gros fichiers (App.jsx, styles.js, roles.js) et backup.js passent par une file d'attente : une fenêtre à la fois, en dernier dans le train.
- Un seul porteur pour toutes les migrations.
- Staging avant prod. Contrôle visuel du CSS avant tout allumage.

---

## TRAIN 39 — gel, pose, et ajouts sans conflit

### Paie
| N° | Ce que ça fait |
|---|---|
| P01 | Déjà dans le 39 : droits par compte, « Kosten je Mitarbeiterstunde » sur les heures du Lohn |
| P02 | « Einzelne Personen » : le bon bouton actif et la bonne taille de texte |
| P03 | **Paquet paie D14, en un wagon. Tout reste éteint derrière environ 35 interrupteurs** |
| P03a | Décisions Lohn A à G : Nachtzuschlag 6 h max, AZK au compte, changement d'heure, VMA, Werkstudent sans Zulagen, Lohngruppe du contrat, Büro « Beginn = Ende » refusé |
| P03b | Wartezeit au Krank chantier, Überstunden 25 % par jour civil, Fixgehalt Büro sans jours non payés, une ligne Grundlohn par taux, cloches de paie |
| P03c | Kondition Büro datée, date Büro réelle, Klärung, pause Excel Büro, Speicher freigeben, Vorschuss ancien format |
| P03d | Audit Lohn 1, 2, 3 : LN avec toutes les Stammdaten, Schicht 00–24, « 24:00 », contrat rétroactif au Verlauf, minutes à l'heure de Berlin |
| P03e | Paie 3 : boucle de calcul cassée, ligne des justificatifs carburant |
| R6 | A7 Entwurf (rattrapage) |

### Droits et serveur
| N° | Ce que ça fait |
|---|---|
| A1 | Droits réglables par compte (déjà dans le 39) |
| A3 | Le menu attend la table des droits ; une panne réseau ne ferme plus un domaine ; « Kein » partout retire le domaine |
| A4 | Garde serveur de la Koordination : personne ne valide, ne rouvre ni ne vide les Aufgaben d'un autre |
| D1 | Les deux migrations qui sont en base mais pas dans le dépôt y sont remises |
| F1 | Sauvegardes T18, partie Worker |
| E1 | L'outil de nettoyage ne propose plus de supprimer un compte non vérifié |
| F4 | Correction des deux alertes rouges du contrôle |

### Plan, Mitarbeiter, Kommunikation, Dokumente
| N° | Ce que ça fait |
|---|---|
| P01 | Bautagebuch v2 côté serveur (éteint) |
| P02 | La déclaration d'Arbeitsunfall part en file d'attente hors ligne |
| P03 | Petites corrections : « Abmelden », marque « réaction vue », LN option |
| P04 | TeamChat et Mitteilungen-Zentrale en écriture explicite |
| P05 | « Heute » ouvre Team et Brett |
| P06 | Au téléphone, le Bereich ouvert revient dans le cadre |
| P07 | Mitteilungen sort d'App.jsx ; modifier et supprimer seulement ses propres messages |
| P08 | Stunden v5 du Mitarbeiter (banc témoin) |
| P09 | Corrections Unterkunft et Dispoteam |
| P10 | Josan : portes d'Antrag |
| P11 | Zentrale à 390 px sans débordement |
| P12 | Section PSA dépliée visible à l'écran |
| P13 | 25 listes vides disent « nicht geladen » quand la source tombe |
| P14 | Étiquettes reliées aux champs, lignes au clavier |
| P15 | Revue B : même nom = même responsable, refus du canal dit, etc. |
| P16 | Stammdaten à 390 px : tableaux en cartes |
| P17 | Erlös en cartes à 390 px |

### Geschäftsführung, Smart, Projekt, métier
| N° | Ce que ça fait |
|---|---|
| GF-01 | Aufgabenblick et Kontrolle du GF dans le GF-Cockpit (éteint) |
| GF-02 | Leitlinien de la Geschäftsführung |
| GF-03 | Mitteilungen dans le profil GF |
| GF-18 | Koordination : « Verknüpfen » corrigé ; seul le poseur supprime une tranche |
| SM-01 | Bouton « Assistent KI » ; la direction pilote l'IA elle-même (éteint) |
| SM-02 | Josan prépare aussi Krank et Material, pas seulement Urlaub |
| SM-03 | Kennzahlen « Vorlauf » : le pire cas est le plus petit délai |
| SM-13 | Daueraufträge : « verpasst » ne compte que les échéances passées |
| PN-15 | Renommer une Baustelle garde les coordonnées et l'adresse ; une ville n'est plus prise pour un pays |
| MT-11 | Material-Postfach |
| KS-01 | Rückforderung seulement pour une Anfrage genehmigt (éteint) |
| KS-05 | Alerte de consommation calculée par le serveur comme par l'écran (éteint) |
| FZ-15 | Le Teamleiter voit « Fahrzeuge meines Teams » en lecture (éteint) |
| UK-02 | Kaution, clés, état des lieux (éteint) |
| UK-04 | Le Belegungsbuch compte le loyer au prorata des jours |
| VW-01 | Décisions Verwaltung du 11.11 : Bestandsschutz, report échu, verrou de déchéance, Schulung |
| VW-07 | Bouton « Dokument anfordern » sur le radar « Wer ist nicht planbar » |
| VW-10 | Stammdaten : un échec de lecture se lit à sa place, sans toast par-dessus |
| VW-12 | Champ de nombre partagé, avec la virgule allemande |


# Partie 2 sur 5 — TRAIN 40 : ce qui est fini et se fusionne sans conflit

Tous les wagons partent en parallèle. Quelques lignes ont une petite suite au train 41 (une ligne dans App.jsx).

### Paie
| N° | Ce que ça fait |
|---|---|
| P04 | Le Brutto libéré n'est lu qu'avec un droit dédié |
| P05 | Le Stundenlohn d'un Mitarbeiter retiré se tait au serveur pour qui n'a pas le droit de lire les montants |
| P06 | Journaux de clôture en ajout seul : on ne peut plus les réécrire |
| P07 | Le Disponent qui a une fiche est jugé comme un Mitarbeiter pour les heures |
| P08 | Le serveur refuse deux lignes Büro qui se chevauchent |
| P09 | Nachweis en état « Fehler » si une source manque ; Sammelfreigabe compte les Freigaben périmées ; calendrier Büro avec jours fériés |
| P10 | Le calcul Lohn ne redéplie plus le plan à chaque appel (plus rapide) |
| P11 | Export Lohn : « Gesamt » rangé en CSV ; un type inconnu ne disparaît plus en silence |
| P12 | Lohnabrechnungen groupées par personne |
| P14 | Nachweis-Paket : période réellement couverte, « alle Wochen dieser Baustelle » |
| P15 | Le Mitarbeiter déclare un jour non planifié, réclame une heure, conteste une Ist ; « Meine Meldungen » ; décision au bureau |
| P16 | La restauration d'une sauvegarde demande un OUI si elle change les verrous de paie |

### Droits, sécurité, serveur
| N° | Ce que ça fait |
|---|---|
| B8 | « Schicht nach dem Versand » : l'écran juge comme le serveur |
| C1 | L'écran de connexion ne lit plus les profils sans session |
| C7 | Mot de passe : erreur en allemand |
| E1 | Suite de la bascule vers les lignes de Schicht : l'ancienne table est à l'arrêt pour les clients (trois migrations) |
| F2 | La purge de rétention n'est plus vue comme une cassure de la chaîne d'audit |
| F6 | Une semaine archivée ne revient plus dans le plan |
| F10 | **« Duplizieren » : le défaut qui est toujours en prod est corrigé** |
| G1 | Les vraies pages Datenschutz, Impressum, Download ne sont plus écrasées hors ligne |
| G2 | La nouvelle version n'entre au cache qu'avec tous ses fichiers |
| G3 | La garde de démarrage des 12 secondes existe hors ligne dès la première visite |
| G4 | Réseau mort mais appareil « en ligne » : l'app le voit et ne vide plus la session |
| H2 | Une lecture de domaine réutilise la lecture déjà en cours |
| H3 | Quatre portes de lecture corrigées |
| H10 | Hygiène de la base : le kit de mesure (les corrections sont au 42) |
| J3 | Fil d'Ariane plus grand ; champs et gestes du bureau à 44 px |
| J5 | Tutoriel : les 13 chapitres qui pointaient dans le vide sont corrigés |
| L6 | Push : le lien profond fonctionne avec les caractères spéciaux |

### Plan, Mitarbeiter, Kommunikation, Dokumente
| N° | Ce que ça fait |
|---|---|
| P18 | « Plan senden » exact par cellule : reçu par cellule, homonymes, marques « nicht gesendet » |
| P19 | « Meine Dokumente » pour le Mitarbeiter ; la vue Dispo de la Notation est un résumé sans texte ; garde serveur sur les Notenpunkte |
| P21 | « Kästen neu zuordnen » retrouve la copie après un Duplizieren (éteint) |
| P22 | Pastille Projekt·Los sur le Kasten et filtre « Projekt » du Wochenplan |
| P23 | L'avis d'affectation pointe sur le premier jour travaillé |
| P24 | Entscheidungen : « Unvollständig gezählt » nomme la source muette |
| P28 | Le rappel WhatsApp nomme la bonne section |
| P29 | Un refus motivé ne se rouvre pas sans motif ; un Tausch rejoué relance le balayage |
| P30 | Team au téléphone : le geste Retour ferme le fil et reste dans Team |
| P31 | Sonde : 15 fils sans débordement sur trois largeurs |
| P33 | « Tankbelege konnten nicht gelesen werden » au lieu du silence ; Storno abandonné remet l'ancien statut |
| P36 | « Gemeldet als » à 390 px en deux colonnes |

### Geschäftsführung, Smart, Projekt, métier
| N° | Ce que ça fait |
|---|---|
| FZ-06 | Bußgeld : le conducteur est trouvé avec l'heure déclarée du protocole |
| UK-01 | Le signalement Unterkunft du Mitarbeiter devient un cas : photo, « Meine Meldungen », « Gemeldete Probleme » au bureau |
| KS-09 | Bandeau des lectures en échec (Fahrgemeinschaft, Tankbeleg) ; confirmation avant de supprimer un Nachweis |

### Ajouts du rattrapage
| N° | Ce que ça fait |
|---|---|
| R1 | Contraste du QR |
| R2 | Démo g13 |
| R7 | Patch R24-01 (cascade Baustelle) |
| R8 | Lien téléphone cliquable |


# Partie 3 sur 5 — TRAIN 41 : ce qui est fini mais en conflit (réécrit par couloirs)

Chaque couloir a sa zone de fichiers et travaille en parallèle. Les lignes dans les gros fichiers passent en dernier, une fenêtre à la fois.

## 41 — Paie (compte M3, 5 couloirs, 6 fenêtres)

**Couloir Zeiterfassung**
| N° | Ce que ça fait |
|---|---|
| P17 | Chevauchement d'absences par personne ; Krank un samedi ou dimanche planifié payé ; pause prise reportée au LN |
| P18 | **« Stunden ohne Person » : rattacher par l'app les heures sans personne (votre ordre du 14.11)** |
| P19 | Un état de trajet n'est plus pris pour une présence |
| P20 | Le Lohnbuch ne prête plus les heures Büro d'un homonyme |

**Couloir Lohn-Moteur**
| N° | Ce que ça fait |
|---|---|
| P21 | Heures Büro avec la règle de pause du jour ; Schulung le week-end compte ; Feiertag hors contrat non compté |
| P22 | Nachweis : Urlaub, Krank, Feiertag sur leur propre ligne ; somme des lignes = total |
| P23 | Büro : une saisie qui chevauche est refusée |
| P25 | Retrait d'un ancien miroir de configuration mort |
| P26 | Réglages AZK copiés au serveur ligne par ligne |

**Couloir Lohn-Écrans**
| N° | Ce que ça fait |
|---|---|
| P24 | Phrase fixe « Brutto calculé : base interne, pas une fiche de paie » sous le total et dans les exports |
| P27 | Verrou de mois sûr : si la lecture du verrou échoue, le mois reste fermé |
| P28 | Un seul mois partagé entre les onglets Monat, Nachweis, Büro, Klärung |
| P29 | Export DATEV : dit l'état du mois et demande confirmation s'il est ouvert |
| P30 | « Monat übernehmen » en un seul envoi |
| P31 | Taux horaire Büro réglé à un seul endroit |
| P32 | Dernier onglet Lohn mémorisé par appareil |
| P33 | À la clôture du mois, le coût salarial par chantier est archivé tout seul |
| P34 | Avertissement quand on clôture le mois en cours |
| P35 | Un Befund peut naître dans un mois clos sans changer ses chiffres |
| P36 | **Écran pour réduire à la main le droit annuel à l'Urlaub (votre décision B5)** |

**Couloir Urlaub**
| N° | Ce que ça fait |
|---|---|
| P37 | Passage d'année des comptes de congés : report = reste au 31.12 |
| P38 | Colonne « Kontojahr » et date de déchéance ; « Genommen laut Register » |
| P39 | Déchéance du report au 01.04 tracée toute seule ; cloches d'un Antrag en un lot |
| P40 | Colonne « Resturlaub » ; Krank en jours calendaires |
| P41 | Le Mitarbeiter dépose lui-même son AU après coup |
| P42 | Antrag : retirer une demande ouverte, lire le motif d'un refus, « Bis » jamais avant « Von » |
| P43 | Une même saisie rejouée ne s'applique pas deux fois au Urlaubskonto |
| P44 | Absence sur un jour futur confirmé : la mission passe « abgelehnt » |
| P45 | Le Mitarbeiter voit ses jours de bureau confirmés |
| P46 | Reste de T06 : motif du bouton désactivé |

## 41 — Droits, sécurité, serveur (compte M4, 13 couloirs)

| N° | Ce que ça fait |
|---|---|
| A5 | **Protection Mitarbeiter : le serveur refuse de donner au rôle Mitarbeiter un droit hors catalogue (passe en premier)** |
| A6 | Colonne « Mitarbeiter » verrouillée dans l'écran des droits |
| A7 | Corriger un Notenpunkt exige le droit aussi au serveur |
| A8 | « Standard wiederherstellen » ne retire plus le droit Führerschein à la Geschäftsführung |
| A14 | Message SQL des droits corrigé |
| A15 | Aucun abonnement temps réel sans session |
| B3 | Datencenter ne charge que les sources visibles : Lohn, AU, Akte jamais lus sans droit |
| B11 | L'Audit-Mappe nomme la personne, jamais son e-mail |
| B12 | Purge des noms en clair dans les scripts de garde |
| B15 | Notation : la vue Dispo et les profils bureau ne voient qu'un résumé |
| B16 | Montants Miete et Kaution lisibles seulement par les profils argent (partie serveur) |
| C2 | Une fiche, un compte |
| C5 | « Mémoire du navigateur pleine » au lieu de « service bloqué » ; la session tient |
| C6 | Mot de passe : 10 caractères minimum |
| C8 | Verlauf : l'acteur d'un compte bureau porte sa fiche |
| C9 | Assistant : la réponse va au compte qui a demandé |
| D5 | Alarme groupée des erreurs de miroir : une cloche par heure |
| D8 | Temps réel posé clé par clé |
| E5 | Clé stable des éléments ; renommage refusé gardé à l'écran |
| F3 | La vidange du journal vers les archives, qui ne tournait jamais, tourne |
| F5 | Journal du profil Verwaltung montre aussi les Stammdaten |
| F9 | Remise à zéro des tableaux tracée ; effacement des journaux : cloche à la Chefin |
| G5 | Saisies hors ligne de plus de 7 jours : retenues, envoyées après un geste |
| G7 | Hors ligne sûr, numéros serveur : le reste des 26 commits |
| H1 | Une seule lecture du Verlauf à l'ouverture du Wochenplan |
| H4 | **l-perf : préchargement Kraftstoff et veille de version après le chargement** |
| H5 | 8 semeurs de démo à la demande ; Plan, Stunden, SchichtDetail chargés à la demande |
| H6 | Démarrage Mitarbeiter plus rapide ; barre d'onglets fixe |
| H8 | Diagnose : registres servis sans les champs inutiles |
| I3 | Les lectures groupées signalent leurs erreurs |
| J1 | Fenêtres et boutons « fermer » utilisables au clavier et au lecteur d'écran |
| K1 | Gate Sweep : chaque contrôle « nicht gespielt » dit pourquoi |
| L4 | Rappel d'échéance des tâches envoyé tout seul une fois par jour |
| R3, R4 | Registres Diagnose et commentaires CSS retirés au build (rattrapage) |

## 41 — Plan, Mitarbeiter, Kommunikation, LN (compte M3, 6 couloirs, 9 fenêtres) — première moitié

**Couloir Plan**
| N° | Ce que ça fait |
|---|---|
| P37 | Wochenplan : grille sans hauteur bornée ; Kasten ouvert collé en bas dès 600 px |
| P38 | « Plan senden » au téléphone : le dépliant s'ouvre seul ; signal « Plan noch nicht gesendet » |
| P39 | Phrase d'aide « Planen ist still — senden ist dein Klick » en 5 langues |
| P40 | Plansperre côté écran : plusieurs corrections |
| P41 | Semaine archivée : texte « Diese Woche ist archiviert » |
| P42 | Règle de nuit légale ArbZG : code posé **éteint**, comme vous l'avez ordonné |
| P44 | Planungsassistent : refus de la semaine transmis |
| P45 | Confirmation pour une semaine à plus de 12 mois |
| P46 | Puce de présence colorée ; suppression de ligne refusée arrêtée avant le geste |
| P47 | « offen » en orange ; le profil lecture seule voit « qui planifie » |
| P50 | Scripts du plan : notes de case qui changent de semaine |
| P51 | Import d'une semaine Dispo sans créer de fiche |
| P52 | Verlauf : l'acteur est la personne |
| P53 | Ancres de test manquantes |

**Couloir Mitarbeiter**
| N° | Ce que ça fait |
|---|---|
| P55 | Anträge : « Zurückziehen », motif du refus lu, « Antworten » ouvre le fil |
| P56 | « AU nachreichen » ; cloche « AU eingegangen » ; une AU posée n'est jamais remplacée |
| P57 | Profil : mot de passe en allemand, « Änderung melden », erreurs photo nommées |
| P59 | App allégée : carte « Heute » et prochaine mission au démarrage |
| P60 | Point de départ changé : cloche Kraftstoff et Dispo ; bloc « Bestätigte Bürotage » |
| P61 | Icônes Brett et Team-Kanäle à 18 px |
| P62 | Le retour Android ferme la feuille ouverte |
| P63 | Bouton Antrag adapté jusqu'à 389 px |
| P64 | « Meine Meldungen » dans Mein Fahrzeug et Meine Fahrgemeinschaft |
| P67, P68 | Cloches d'Antrag en un lot ; cloche au Sakra pour une Ist contestée |

**Couloir Kommunikation**
| N° | Ce que ça fait |
|---|---|
| P49 | Cloche « Schicht » sans cible : seulement « Im Plan öffnen » |
| P69 | Chat : saisie gardée pendant l'envoi ; auteur supprimé compté non lu |
| P70 | Chat : un destinataire mal formé ne fait plus échouer l'envoi |
| P71, P72 | Notifications : plus de fusion entre rôles ; objet sans destinataire refusé |
| P73 | **Schwarzes Brett Dispo joignable (défaut bloquant)** |

**Couloir LN**
| N° | Ce que ça fait |
|---|---|
| P65 | Arbeitsunfall hors ligne : part sans photo et le dit |
| P74 | LN-Zeitraum par Baustelle ; Vorbereitung et Checklisten par période |
| P75 | LN signé gelé ; nouveaux jours dans un LN de suite ; archivage de la chaîne |
| P76 | LN accepté sur la Tafel = couvert au Postfach |
| P77 | Kompass : pas de faux « LN ohne Zuordnung » |
| P78 | Accepter deux fois n'avertit pas deux fois ; « Fehlende LN anmahnen » |
| P79 | LN-Ordre W1 à W7 : le reste non posé |
| P80 | Dokumente et Audit : versions « gilt », « Dokument archivieren? », Mappe par paquets |


## 41 — Qualité, Audit, CSS (compte M3, suite)

| N° | Ce que ça fait |
|---|---|
| P82 | Audit-Mappe : texte corrigé ; parcours guidé en six pas |
| P84 | QM : contrôle par visite ; file « écarts pas encore évalués » ; cloche QM par nouvel écart |
| P85 | Notation : texte corrigé ; Krank et storniert ne coûtent plus −5 |
| P86 | Audit : la même mesure saisie deux fois n'est pas recréée |
| P87 | Grand écran (1600, 1920, 2400) et tactile (cibles 44 px) |
| P88 | 4 noms de couleurs inexistants remplacés : fonds, traits, survols reviennent |
| R5 | Les 19 petites corrections « partiels mineurs », réparties sur les couloirs |
| R3bis | ba04-7, eslint-profil (rattrapage) |

## 41 — Geschäftsführung (compte M5)

| N° | Ce que ça fait |
|---|---|
| GF-04 | **Le menu de la Geschäftsführung, l'atterrissage Chefin, « GF-Steuerung » du GF-Cockpit. Passe en premier dans la file des gros fichiers.** |
| GF-06 | Période du GF-Cockpit : Monat, Quartal, Jahr avec flèches, archive lue à l'ouverture |
| GF-07 | Tuiles « nicht gemessen » : plus de faux 0 € ni de « 0 » vert |
| GF-08 | La tuile Einsatzleitung compte les Schichten prévues |
| GF-10 | Lohn partiellement inconnu : « x MA ohne Lohnsatz », Gewinn et Marge non donnés |
| GF-11 | Reparatur-Freigabe : la GF libère ou refuse une facture de réparation, avec motif |
| GF-12 | Meine Aufgaben sans deuxième boîte vide |
| GF-13 | L'exemple de l'Assistent adapté au profil |
| GF-14 | Kosten-Inventar : statut « Standard » ou « angepasst » |
| GF-19 | Termin obligatoire pour une Aufgabe confiée à un autre service |
| GF-20 | Un Bericht reprend les Kennzahlen de la tuile de son Abteilung |
| GF-21 | Un même fait vu 3 jours sur 28 devient une Aufgabe « wichtig » du Teamleiter |
| GF-22 | Rappel d'échéance des tâches une fois par jour |

## 41 — Smart et Josan (compte M5)

| N° | Ce que ça fait |
|---|---|
| SM-04 | Les Vorwarnungen aussi dans la bande de l'écran visé, 3 au plus |
| SM-11 | L'IA reçoit le jour de Berlin, pas le jour UTC |
| SM-12 | La réponse de l'assistant va au compte qui a demandé |
| SM-15 | Bande Josan « chic » : filet d'or, une ligne par phrase |

## 41 — Projekt et Nachtrag (compte M5)

| N° | Ce que ça fait |
|---|---|
| PN-01 | La section SOLL suit le projet ouvert ; un champ traversé sans saisie n'écrase plus le collègue |
| PN-02 | Un seul Nachtrag LV en cours par Los ; « Bearbeiten » n'envoie que les champs changés |
| PN-03 | Le PDF dit « Ist corrigé à la main » ; Verlängerung sans Schichten à venir |
| PN-04 | Singulier et pluriel ; la cloche LV repose une alarme qui revient |
| PN-05 | « Postfach » sur chaque Baustelle d'une KW dépliée |
| PN-06 | « Öffnen in Lohn-Monat » ouvre le bon mois |
| PN-07 | Saisir un ou plusieurs Zahlungseingänge sur un Nachtrag facturé |
| PN-08 | Joindre le Nachweis à un Nachtrag |
| PN-09 | « Marge gesichert » devient « Restbudget » |
| PN-10 | Storno d'un Nachtrag déjà genehmigt, motif obligatoire |
| PN-11 | Après création d'un projet, l'écran attend la relecture |

## 41 — Statistik (compte M5)

| N° | Ce que ça fait |
|---|---|
| ST-02 | Frist obligatoire pour une décision du Wirtschafts-Cockpit |
| ST-06 | Bornes de période lues au jour de Berlin |
| ST-07 | « Lohn vorläufig » au Cockpit et lacune à la Wirtschaft (défaut bloquant) |
| ST-08 | Rouvrir Cockpit ou Kosten & Erlöse ne refait plus tout le calcul |
| ST-10, ST-11 | Entscheidungen : une correction ne garde que les champs changés ; l'action attend la relecture |
| ST-12 | Fonction serveur « Lohnkosten je Baustelle » : somme par chantier et par mois, sans les fiches |
| ST-24 | Ancres de banc |
| R1, R2 | Speicher et Monat sortent d'App.jsx ; F1 clic Zahlen-Cockpit ; F2 colonne « Ist h » |

## 41 — Material (compte M5)

| N° | Ce que ça fait |
|---|---|
| MT-01 | Ausgabe, Rückgabe, Verbrauch : un retour ne ressuscite pas le consommé |
| MT-02 | Fehlschlag, Storno, Korrektur : plusieurs corrections |
| MT-03 | Defekt par pièce entière ; badge « unter Mindest » sur le disponible |
| MT-04 | Droit Material sur l'inventaire ; Teilannahme « fehlt » |
| MT-05 | Miete : un brouillon n'écrase plus la modification d'un autre onglet |
| MT-06 | Catalogue de base semé une seule fois |
| MT-07 | Material du Teamleiter en lecture seule (votre mot du 24.10) |
| MT-08 | « Transferieren » grisé avec motif sans le droit |

## 41 — Kraftstoff et Tank (compte M5)

| N° | Ce que ça fait |
|---|---|
| KS-04 | Exception du Tankmanager : dispenser un Mitarbeiter de rembourser, motif obligatoire |
| KS-07 | « Tankbeleg fehlt » ouvre la demande |
| KS-08 | Cloche « ticket reste nécessaire » ; montant masqué « nicht sichtbar » |
| KS-10 | « Zur Bestätigung » mène à une Schicht confirmable ; « Route nicht gefunden » |
| KS-11 | Ticket déposé deux fois = un seul ; cloche « Tankbeleg geprüft » |
| KS-12 | Les euros de la semaine rejoignent l'écran |

## 41 — Fuhrpark et Fahrgemeinschaft (compte M5)

| N° | Ce que ça fait |
|---|---|
| FZ-01 | Le masque du permis suit le droit dédié |
| FZ-02 | Feux TÜV à 60, 30 et 7 jours ; 0 € refusé, gros montant confirmé |
| FZ-03 | La Geschäftsführung dans le standard du droit Führerschein |
| FZ-04 | TÜV refusé s'il est passé ou à plus de 3 ans |
| FZ-07 | Fahrgemeinschaft confirmée du jour ; cloche « Abfahrt (Vortag) » |
| FZ-09 | « Meine Fahrgemeinschaft » montre les Fahrten placées à la main |
| FZ-10 | Revue Fahrgemeinschaft 13 à 17 |
| FZ-11 | « Verbrauch Bus » peut être vidé |

## 41 — Unterkunft (compte M5)

| N° | Ce que ça fait |
|---|---|
| UK-05 | **Loyer au jour près, à partir du 01.12.2026 (votre décision)** |
| UK-06 | Menu « Typ » retiré de la fiche maison (votre ordre du 24.10) |
| UK-07 | Bouton seulement avec le droit d'écriture |
| UK-08 | Une seule lecture des décisions Unterkunft |
| UK-09 | Cloches de veille liées au droit côté serveur |
| UK-10 | Doublons : même affectation ou paiement pas deux fois |
| UK-12 | « Storniert » : **déjà en prod, retiré du 41 après contrôle visuel** |
| UK-13 | Même homme deux fois les mêmes nuits : alerte nommée ; « Haus voll » |

## 41 — Verwaltung (compte M5)

| N° | Ce que ça fait |
|---|---|
| VW-02 | Nom médical masqué pas réécrit ; bouton « × » des Stammdaten |
| VW-03 | Journal de la Verwaltung et domaine Stammdaten |
| VW-04 | Phrase « qui voit le contact d'urgence » alignée sur le serveur ; export Excel sans contact d'urgence |
| VW-05 | Clé d'envoi des documents stable |
| VW-06 | Schulung : l'avertissement vient après le succès ; date obligatoire |


# Partie 4 sur 5 — TRAIN 42 : ce qui n'a jamais été écrit, et les écrans à fabriquer

## 42 — Paie (compte M3)

| N° | Ce que ça fait |
|---|---|
| P47 | **Teamleiter et paie : lecture seule (votre décision)** |
| P48 | Geschäftsführung dans le droit Urlaub (votre ordre du 14.11) |
| P49 | **L'écran Lohn-Einstellungen : un seul panneau pour Zuschläge, Überstunden, VMA, « zusätzlicher Lohn », avec aperçu avant écriture. Un texte d'explication pour chaque réglage. Modifiable par le Lohnmanager seul.** |
| P49+ | Dans ce même écran, vos décisions : Mindestlohn, Midijob, Pfändungsfreigrenze en alerte seule ; Minijob-Grenze activable ; Stichtage ; un Bundesland ; Pausen en une table ; Fahrzeit 125 et 100 % avec l'écart affiché ; défauts contraires à la loi avec avertissement |
| P50 | Tableau paie contre Lohnnachweise par personne, puis réalignement des paramètres par l'app |
| P51 | Marquer « P0 » les deux lignes de la KW47 (geste fait par Einsatzleitung, Geschäftsführung ou Admin) |
| P52 | Le Lohnmanager revoit dans l'app les pointages de la semaine dupliquée d'octobre |
| P53 | Écrire la règle des Überstunden 25 % au-delà de 8 h dans le texte officiel |
| P54 | 3 petits défauts de l'audit Lohn jamais écrits |
| P55 | Fermer la dernière écriture directe des heures de la Leitung |
| P56 | Deux risques restants de la Zeiterfassung |
| P57 | Seuil de l'Ist détecté à toute minute, pas seulement à l'heure pleine |
| P58 | Sur un refus non nommé, la porte ne dit plus « Antrag neu » alors que rien n'est écrit |
| P59 | La correction manuelle de l'Ist change aussi les tableaux KW, Monat, Jahr |
| P60 | La Statistik dit les mêmes chiffres que la paie |
| P61 | Vorschuss : tester en vrai la feuille jamais atteinte |

## 42 — Droits, sécurité, serveur (compte M4)

| N° | Ce que ça fait |
|---|---|
| A9 | Sans le droit Führerschein, la base des permis se lit seulement |
| A12 | Matrice incohérente : QM et Teamleiter ont des droits sans la lecture qui va avec. **Votre décision : QM voit la Diagnose** |
| A16 | Wochenplan : seul le droit « schreiben.plan » écrit le plan côté serveur |
| A18 | La demande de correction d'un document passe sous le droit « Dateien » |
| A19 | Fil archivé et message retiré : verrou aussi au serveur |
| A20 | Un salarié ne peut plus écrire dans un magasin de fichiers qui n'est pas le sien |
| A21 | Chat d'équipe : identifiant sûr et limite de débit |
| A22 | Restes de l'audit droits : homonymes |
| A23, A24 | Bancs droits jamais écrits ; requête qui compte les clés parasites |
| B4 | Wiedervorlage : les identifiants ne sont plus lisibles par tous |
| B5 | Datencenter : « Plan erledigt » survit à la fermeture |
| B6 | Schichten non envoyées : fermées aussi pour un client API |
| B7 | La liste « sans WhatsApp » cachée au Mitarbeiter |
| B9 | Les jetons sont masqués dans les erreurs |
| B10 | L'e-mail ne sert plus de nom |
| B13 | Notfallkontakt : texte « qui voit » aligné ; export Excel sans ces colonnes |
| B14 | **Documents médicaux : nom de l'examinateur et note masqués sans droit santé (votre décision)** |
| B17 | **« abwesend » montré aussi pour les congés (votre décision)** |
| C10 | Compte sans fiche : plus d'impasse, avis à la Disposition |
| C11 | Miroir local effacé au changement de compte |
| D11 | **Backfill du plan « lignes vides seulement », réécrit sur la version de prod (repris sur votre ordre)** |
| E3 | « Blob aus » par domaine, avec liste de validation — **en tout dernier, après le 43** |
| E4 | Réglages AZK en lignes au serveur |
| F4 | Verlauf : la colonne acteur nomme la personne |
| F8 | La sauvegarde photographie aussi les notes |
| G6 | Hors ligne : repli sûr |
| H7 | Profil Mitarbeiter : listes gardées 5 minutes |
| H9 | Mesures de vitesse jamais faites |
| H10 | Hygiène de la base : les corrections |
| I1 | 46 messages d'erreur en clair, plus de texte serveur brut |
| I2 | « Quelle fehlt » nomme la source dans environ 60 écrans |
| I4 | 35 listes vides : « Konnte nicht geladen werden » et « Erneut laden » |
| I5 | Profil : erreurs de photo et de fichier nommées |
| J4 | Panneau « Alles zur Schicht » au clavier |
| K2, K3 | Diagnose : magasins non relus montrés |
| L3 | Horloge des veilles : staging puis prod, famille par famille |
| L5 | Vérifier en prod le rappel automatique des Anforderungen |
| Nouveau | **Fuites F1 à F4 fermées, staging d'abord (votre décision)** |
| Nouveau | **Membre ré-ajouté à un groupe : il voit tout l'historique (votre décision)** |
| Nouveau | **IA Josan : c'est l'Admin qui peut couper (votre décision)** |

## 42 — Plan, Mitarbeiter, Kommunikation, LN (compte M3)

| N° | Ce que ça fait |
|---|---|
| P89, P90 | Suite « Plan senden » : juge serveur par cellule ; grille recalculée |
| P91 | « Ganze Woche bestätigen » d'un geste |
| P92 | Dispo : écarts de l'audit plan-Schicht |
| P93 | **Droit séparé « LN-Postfach », donné aux 9 profils, retirable (repris sur votre ordre)** |
| P94 | Le Sakra modifie le LN digital de son chantier tant que le client n'a pas signé |
| P96 | **Écran à contrôler avant d'allumer la Plansperre. Salarié sans fonction = non planifiable (votre décision), derrière un interrupteur ; je vous donne le nombre avant d'allumer** |
| P98 | Le refus de l'hôte n'arrête plus les Schichten suivantes |
| P99 | CSS Kommunikation jamais écrits : toast qui couvre la Zentrale, cloche en paysage |
| P100 | La pastille d'un Bereich ouvre le bon onglet |
| P101 | **Team « Alle Mitarbeiter » : la direction retire un message abusif (votre décision) ; modifier un message envoyé (votre décision)** |
| P103 | Panneau « Auswirkungen » aussi sur un congé |
| P104 | Défauts « Heute » et profil jamais corrigés |
| P105 | Contrôle visuel du design Mitarbeiter contre les maquettes |
| P106 | Cartes Rückgabe et Nachweise ; phrase Sakra-Kanal |
| P108 | À prouver par le contenu : hotfix Sakra-Team, hotfix Plan-Update, cloche Team |
| P122 | Chaque sauvegarde du plan ne relit plus la semaine entière |
| F3 | Bouton « Woche archivieren » (rattrapage) |

## 42 — Geschäftsführung, Smart, Projekt, métier (compte M5)

| N° | Ce que ça fait |
|---|---|
| GF-15 | Le bouton flottant Josan ne couvre plus « Fragen » |
| GF-23 | Cocher une Aufgabe vérifie qui coche |
| GF-25 | Teamleiter et Gespräche : votre ordre du 24.10 |
| GF-26 | Une ancienne référence ne masque plus le bon candidat |
| GF-27, GF-28 | Champs trop petits au téléphone en profil GF |
| SM-09 | 3 clés Smart sans code en prod |
| SM-14 | « Für dich » affiché deux fois |
| PN-18 | Le bandeau Nachträge de la Statistik suit la période choisie |
| PN-20 | Après un Nachtrag validé, l'onglet dit « le mois a changé depuis la clôture » |
| ST-16, ST-17 | Deux réserves de calcul Statistik |
| ST-18 | Le bandeau « Lohn ≈ » suit la règle de paie |
| ST-20 à ST-23 | Bancs et CSS Wirtschaft |
| Nouveau | **Inventaire de tous les coûts de l'app, et remontée de chacun chez le Statistiker (votre règle)** |
| Nouveau | **Statistik D1, D3 à D6, tranchées selon mon Vorschlag** |
| Nouveau | **Personalbuch : montants lus par Lohnbuchhaltung et Geschäftsführung, et remontés aux statistiques** |
| KS-02 | Rückzahlung : « storniert puis non storniert » traité correctement |
| KS-06 | Tank voie B, étapes 3 et 4 |
| FZ-05 | TÜV neuf : protection contre le double envoi |
| FZ-13 | Le conducteur actuel du véhicule est rempli par l'app à chaque attribution |
| FZ-14 | Fahrgemeinschaft : corriger les adresses pour l'avenir seulement |
| Nouveau | **Mietmaterial : suivi simple de la Kaution ; fin de Baustelle = clôture du projet (vos décisions). Pas de vue Buchhaltung pour la Lohnbuchhaltung (votre non)** |
| Nouveau | **Unterkunft : lit dans un mois clos, retrait accepté avec cloche ; Leerstand repris** |
| VW-13 | Stammdaten : matrices de droits plus rapides |
| VW-14 | Baustellen-Adressen : un clic sans frappe ne réécrit plus la ligne |
| VW-15 | Les taux « Std. » ne s'effacent plus après une modification de fiche |
| VW-16 | Une clé Verwaltung sans code |
| VW-17 | « Prüfung nicht möglich » quand la lecture tombe |


# Partie 5 sur 5 — TRAIN 43 : les allumages, dans l'ordre

**Condition pour chaque allumage** : le code est en prod, l'écran existe, le contrôle visuel du CSS est fait. Staging d'abord, puis prod.

## 43 — Ordre d'allumage côté droits et serveur

| Rang | Ce qui s'allume | Avant |
|---|---|---|
| 1 | Dokumente lus en lignes (votre oui du 14.11) | Essai staging |
| 2 | La Baustelle se lit comme le KV | Rien : allumable tout de suite |
| 3 | Le menu attend la table des droits ; « Kein » partout | Train 39 en prod |
| 4 | Garde des Aufgaben de la Koordination | Train 39 en prod |
| 5 | Protection Mitarbeiter, puis « Meine Dokumente », puis Notation serveur | Train 41 en prod |
| 6 | Masques du Verlauf | Train 41 en prod |
| 7 | Renommage dans les Stammdaten | Banc de renommage |
| 8 | Führerschein pour Teamleiter et Einsatzleitung | Train 41 en prod |
| 9 | Bascule vers les lignes de Schicht (la part ArbZG reste éteinte) | Une semaine d'observation |
| 10 | Heures sans plan, puis « sa propre ligne », puis « sa propre entrée » | Rattachement des heures sans personne |
| 11 | Une fiche, un compte | Comptes de test archivés ; zéro compte sans fiche |
| 12 | Alarme groupée du miroir | — |
| 13 | Temps réel seulement avec session | — |
| 14 | Garde « réseau mort » et bandeau hors ligne | Contrôle au téléphone |
| 15 | Mot de passe 10 caractères | — |
| 16 | Accessibilité et en-tête de la Zentrale | **Contrôle visuel obligatoire, clair et sombre** |
| 17 | Archive du Verlauf, chat après clôture, clé Dokumente | — |
| 18 | Journaux de clôture en ajout seul | Accord avec la paie |
| 19 | Horloge des veilles | Staging, puis prod, famille par famille |
| 20 | Dokumente par tables | Staging et sauvegarde fraîche |
| 21 | « Blob aus », un domaine à la fois | **En tout dernier** |

## 43 — Allumages paie

| N° | Ce qui s'allume | Condition |
|---|---|---|
| P62 | 3 interrupteurs déjà en prod : « Abrechnung nur Lohn », « alter Monat gesperrt », « Abzug im Folgemonat » | Contrôle visuel |
| P63 | Les 5 interrupteurs C6. Le dernier est le seul qui baisse une paie : je compte d'abord, je vous donne le chiffre | Comptage |
| P64 | Environ 30 interrupteurs du paquet D14, par groupes. **Lohn A à G s'appliquent à partir de septembre (votre décision)** | Je vérifie d'abord qu'aucun mois n'est clos |
| P65 | Les interrupteurs livrés aux trains 40 à 42 | Écran Lohn-Einstellungen prêt |
| P66 | Le Mitarbeiter écrit sa propre ligne d'heures | Rang 10 |
| P67 | Contrôles visuels restants : tuile Resturlaub à 320 px | — |

## 43 — Allumages plan, Mitarbeiter, Kommunikation, LN

| N° | Ce qui s'allume |
|---|---|
| P109 | Plansperre (3 interrupteurs), après l'écran de contrôle et le comptage des « sans fonction » |
| P110 | Joignabilité (« Plan senden » par cellule) |
| P111 | Seulement ses propres messages |
| P112 | Bautagebuch v2 |
| P113 | Arbeitsunfall du Mitarbeiter |
| P114 | Audit NK et Dokumente |
| P116 | LN : « vorbereitet nur auf Wunsch » et le droit LN-Postfach |
| P117 | Dokumente stricts |
| P118 | Plan : Duplizieren retrouvé, motif de Storno obligatoire |
| P119 | Parcours guidé de l'Audit, accessibilité |
| P120 | Anträge et chat |
| R9 | « Nur besetzte Rollen » |
| R10 | Porte e42_40, après lecture de son état réel en prod |

## 43 — Allumages Geschäftsführung, Smart, Projekt, métier

| N° | Ce qui s'allume |
|---|---|
| GF-29 | **Profil Geschäftsführung v2**, après le menu GF (train 41) et l'audit CSS des 146 écrans |
| SM-01 | Bouton « Assistent KI » ; l'Admin peut couper |
| SM-05 | Auftragsbuch au serveur |
| SM-06 | Mémoire et veilles de Josan au serveur |
| SM-07 | Bande à 7 lignes, « Verbunden » partout |
| SM-08 | Les autres interrupteurs Smart livrés, après relecture de leur état |
| SM-10 | « Kein Modell » : abandonné, réintégré avec sa fiche et sa sonde |
| PN-13 | Nachtrag-Tracker : allumable tout de suite |
| PN-21 | Statut « storniert » pour les Nachträge |
| MT-10 | Material par familles de pièces |
| KS-01, KS-05 | Rückzahlung seulement genehmigt ; alerte de consommation serveur |
| KS-13, KS-14 | Archive hebdomadaire Kraftstoff ; saisie après coup par le Mitarbeiter |
| FZ-15, FZ-16 | « Fahrzeuge meines Teams » ; Schaden sur tout véhicule ; retenue Bußgeld |
| UK-02 | Kaution, clés, état des lieux |
| UK-11 | Lit dans un mois clos : retrait accepté avec cloche |
| UK-14 | Montants Miete et Kaution aux seuls profils argent |
| ST-13, ST-14 | Seuil de 2 personnes ; Leerstand compté correctement |

## 43 — Gestes hors allumage

| N° | Geste |
|---|---|
| C4 | Archiver les comptes de test à la fin de la campagne (votre décision) |
| C13 | Déconnexion de tous les comptes après le changement de droits |
| E2 | Fin de l'ancienne table des affectations, après une semaine d'observation |
| F7 | Archiver, jamais supprimer, la semaine aberrante de 2056 |
| L1 | Réglage de délai de la base |
| L2 | Remettre le staging d'aplomb |
| L7 | Déployer les fonctions serveur en prod |
| VW-19 | 7 fiches Stammdaten à réaligner par l'app |

## Ce qui reste éteint ou hors programme, par votre ordre

- **ArbZG** : tout reste éteint (plan strict, porte Josan, Vorwarnen, règle de nuit).
- **Jamais planifié** : la vidéo, Urlaub au prorata automatique, migration 030100, T45, R1, Lohnsätze en lignes, Q4.
- **Factures de 2025** : laissées.
- **Non repris** : les 9 branches Smart d'octobre (la prod est plus récente), les migrations déjà remplacées, koepfe-direkt, la voie i de T50.

## Ordre de marche si vous validez

1. Je gèle le train 39 avec ses ajouts, staging, contrôle, prod.
2. Trains 40 et 41 préparés en parallèle par les trois comptes pendant la pose du 39.
3. Train 42 démarre dès que les couloirs du 41 se libèrent.
4. Train 43 : allumages un par un, dans l'ordre ci-dessus.
5. « Blob aus » à la toute fin.

Avant le premier allumage, je fais les trois lectures en prod : état de la porte e42_40, mois clos, nombre de salariés sans fonction.

Le programme est complet tel que je l'adopte. Rien n'est lancé : j'attends votre accord pour geler le train 39.