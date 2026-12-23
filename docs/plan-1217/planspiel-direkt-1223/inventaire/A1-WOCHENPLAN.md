# A1-WOCHENPLAN : défauts du Wochenplan et de l'Einsatzplanung (23.12.2026)

**Lots 1 et 2 : 33 défauts trouvés, 32 corrigés, 1 à décider (n° 14, un montant). Une erreur de mon lot 1 est corrigée dans le lot 2 (n° 31) : ne pas prendre 54342a2c430.**

Mesures : app montée sur le banc `planspiel-abnahme-1222` (monde inventé, clés de la prod H96), base 3ad4ba9ac80, 1440 et 390 px. « Rouge avant » = le test échoue sur 3ad4ba9ac80 et passe sur la branche `c4/app-a1-wochenplan-1223`.

| # | Défaut | Preuve avant | Correction | Preuve après | État |
|---|---|---|---|---|---|
| 1 | La bande « Wirkung dieser Änderung » passe par-dessus la fenêtre d'envoi : « Begründung » et les deux boutons sont cachés | `a1/01-senden-vorher-1440.jpg` ; clic mesuré : couvert | La bande reste sous toute fenêtre | `a1/01-senden-nachher-1440.jpg` ; les trois boutons libres | FAIT |
| 2 | Pour envoyer à 2 personnes, la direction devait justifier 9 Schichten d'autres personnes, déjà envoyées, dont des jours passés | Vu à l'écran ; rouge avant | La question porte seulement sur les Schichten qui partent, à partir d'aujourd'hui | Vu à l'écran, test vert | FAIT |
| 3 | Titre « Einsatzplan an **alle** Eingeplanten senden? » pour 2 personnes | Vu ; rouge avant | « Nicht gesendete Schichten senden? » | Vu, test vert | FAIT |
| 4 | Après l'envoi, « Alle Eingeplanten haben den Plan erhalten » et en même temps 📨 chez deux collègues non touchés | Vu | Le signe suit la règle de la ligne : une confirmation encore valable ne se marque pas | Lu dans le code, tests existants verts ; **pas rejoué à l'écran, pas de test propre** | FAIT |
| 5 | Planungsqualität : la même ligne jusqu'à trois fois, et « 22 × Verwaltung » ou « 22 × Pflichtnachweis » qui restent (lignes fantômes, clé React en double) | Relevé toutes les 0,5 s, trois profils | Une clé par ligne | Même relevé, Administrator et Material : plus aucune | FAIT |
| 6 | « SiPo-Schein » compté deux fois pour les mêmes Schichten, en rouge et en ambre | Vu ; test | Le rouge l'emporte sur la même Schicht | Test vert ; pas rejoué à l'écran | FAIT |
| 7 | « Schicht löschen » et « Tag deaktivieren » gardent la Projekt-Nr. (et Share-ID, SAP) : le jour repris porte l'ancien projet | « P-9003 » vu dans le Kasten repris | Les trois champs se vident aussi | Supprimer : champ vide à l'écran. Désactiver : test seulement | FAIT |
| 8 | Une Schicht stornierte compte « unvollständig » | 19 affichés ; rouge avant | Plus de manque sur une Schicht annulée | 18 affichés | FAIT |
| 9 | « Lohn ≈ » compte 0 € pour qui n'a pas de Stundensatz, sans le dire | 435 h pour 3 184,50 € inventés | **Le montant ne change pas** ; il dit « nicht vollständig: Stundensatz fehlt bei 10 Personen » | Vu | FAIT |
| 10 | « Frei geworden » : « die Planungsregel lässt keinen Posten zu » alors qu'aucun poste n'est ouvert | Vu ; rouge avant | « An diesem Tag ist kein Posten offen. » | Vu | FAIT |
| 11 | « Zu tun 10 » le mercredi, dont 4 de lundi et mardi, avec « Ersatz vorschlagen » | Vu | Clé `planung:zutun_vorbei_1223`, **éteinte** : « Schon vorbei (4) », replié, rien d'enlevé | Vu, clé allumée : 6 et 4 | FAIT |
| 12 | Un « 0 » nu à côté de « Filter » ; recherche sans résultat = « — » ; « 1 fehlen » | Vus | Zéro retiré, phrases claires, « 1 fehlt » | Zéro et phrase vus ; « 1 fehlt » pas rejoué | FAIT |
| 13 | Chercher un matériel trouvait tous les jours du chantier | Lu dans le code | Le jour qui le porte seulement | « Handlampe » : 1 Schicht | FAIT |
| 14 | Coût du jour (« Optimierbar ») : le salaire et l'Unterkunft d'une équipe s'additionnent même quand une personne n'a pas de taux ou de loyer connu | Lu dans le code | Un montant affiché changerait : clé et accord du Chef d'abord. Pas touché | | À DÉCIDER |
| 15 | Une proposition refusée par la règle s'écrit quand même « übernommen » au Verlauf, avec tous les noms | Lu dans le code ; rouge avant | Seuls les noms vraiment posés ; personne posé = rien d'écrit | Test ; pas rejoué à l'écran | FAIT |
| 16 | « Rückgängig » après « Tag duplizieren » refuse « Der Kasten wurde inzwischen geändert » : l'app prenait sa propre ligne GSM-R pour la saisie d'un collègue | Vu à l'écran | La ligne de l'app est attendue ; toute autre saisie refuse encore | « Duplizierung zurückgenommen », vu | FAIT |
| 17 | L'autre bouton, « ↶ Rückgängig » de la bande, n'annulait que cette ligne GSM-R : la copie restait | Vu | Il annule tout le geste | Vu | FAIT |
| 18 | La marque « posée par l'app » du GSM-R se perd à l'enregistrement : après une relecture, le GSM-R reste commandé quand le Sakra quitte le jour | Rouge avant | La marque s'enregistre (un champ de plus, seulement sur ces lignes). Les GSM-R déjà enregistrés sans marque restent : rien n'est effacé | Vu après relecture : il part avec le Sakra | FAIT |
| 19 | « Woche kopieren » et « + Woche » sautent à la semaine d'aujourd'hui au lieu de montrer la semaine créée | Vu : copie depuis KW 02, écran sur KW 52 ; rouge avant | L'écran montre la semaine créée | Copie : vu (KW 02). « + Woche » : test seulement | FAIT |
| 20 | Échap ne ferme pas Sollbesetzung, Schichten, Übertragen, Duplizieren, « Ersatz vorbereiten », Schicht-Details | Lu ; « Ersatz » vu | Échap ferme, sauf depuis un champ ou sous une question | Les cinq premières vues ; Schicht-Details : test seulement | FAIT |
| 21 | Message de suppression : « am 2026-12-25 » | Vu | « am 25.12.2026 » | Test | FAIT |
| 22 | « Ersatz vorbereiten » propose en vert, « frei », qui finit sa nuit à 06:00 pour une Schicht de 07:00 ; le repos manquant n'apparaît qu'après le choix | Vu, 3 personnes | Clé `ketten:ersatz_ruhe_1223`, **éteinte** : « weniger als 11 Stunden Ruhe » sous le nom, rangé en dernier, personne d'enlevé | Vu, clé allumée | FAIT |
| 23 | « frei · Quelle: die Verfügbarkeitsmeldung der Person » pour qui n'a rien déclaré | Vu ; rouge avant | « An diesem Tag im Wochenplan frei. Die Person hat nichts gemeldet. » | Vu | FAIT |
| 24 | « Ersatz bestätigen und Kette starten » reste actif après le départ de la chaîne | Vu | Il part une fois le oui donné | Test, vu | FAIT |
| 25 | Dans cette chaîne, un clic pendant l'enregistrement est avalé sans un mot | Vu | Boutons grisés pendant l'écriture | Test ; pas rejoué à l'écran | FAIT |
| 26 | « 1 Konflikte », « 1 eingeplante Mitarbeiter erhalten » | Vus | Singulier | Tests | FAIT |
| 27 | Téléphone du Mitarbeiter : pendant le chargement, « 3 Schichten warten auf deine Antwort » et les boutons « Ablehnen / Bestätigen » sur une semaine déjà confirmée, puis tout disparaît sous le doigt | Vu, relevé toutes les 150 ms ; rouge avant | « wird geladen … », sans compte ni bouton, jusqu'à la lecture | Plus vu au même relevé | FAIT |
| 28 | Pastille rouge de l'onglet « Plan » : même faux nombre pendant le chargement | Rouge avant | Rien avant la lecture | Test | FAIT |
| 29 | Bureau, « Wer hat nicht bestätigt » : pendant le chargement, toute l'équipe est listée et « Alle erinnern » est actif | Rouge avant | « Wird geladen … », pas de relance possible | Test ; pas rejoué à l'écran | FAIT |
| 30 | Garde `dossier-warum-1219` rouge à cause de mon lot 1 : je ne l'avais pas vue | Essai | Liste fermée complétée | Vert | FAIT |
| 31 | **Mon erreur du lot 1 (n° 2)** : une personne dont toutes les Schichten à venir sont retenues (Nachweis abgelaufen) restait destinataire par ses jours passés, et marquée « Plan gesendet » | Vu à l'écran ; rouge avant | Elle n'est ni destinataire ni marquée | Vu : 1 destinataire, l'autre reste « noch nicht gesendet » | FAIT |
| 32 | Poser une Sollbesetzung de 3 : la bande « Wirkung » annonce « 11 fehlt », dont 3 le samedi et 3 le dimanche, où il n'y a aucune Schicht | Vu à l'écran ; rouge avant | La bande suit la règle qui colore la Schicht : ni jour sans Schicht, ni Schicht annulée | Vu : « 5 fehlt », comme les cinq jours du plan | FAIT |
| 33 | « Speichern » sur une Sollbesetzung vide qui l'était déjà : « Sollbesetzung entfernt », et une ligne au Verlauf | Vu ; rouge avant | La feuille se ferme, rien ne s'écrit | Test | FAIT |

**Pas des défauts, vérifié :** « 12/15 Leute bestätigt » et les heures sont les mêmes pour les 13 profils du bureau relevés au même moment ; « 1/2 » au pied d'une carte = réponses reçues ; le motif « Krank » est caché à ceux qui n'y ont pas droit ; × dans la question « Nachweis » n'envoie rien ; un Ersatz n'envoie rien tout seul. Wochenbilanz recomptée à la main : 23 jours, 53 Schichten, 397:30 h, 15 personnes, somme par fonction juste. Übertragen et son retour, Schicht löschen et son retour, Rund um die Uhr, Woche kopieren : bons. PDF et Excel de la semaine : équipes, heures et statuts justes. Heure changée par le bureau : le téléphone montre l'ancienne et la nouvelle, « Bestätigung bleibt gültig ». Schicht ajoutée, envoyée, confirmée au téléphone (390 px) : bon. « Noch unsicher » et « Ablehnen » (motif obligatoire) au téléphone : bons. Sollbesetzung posée, relue après rechargement, retirée, « Rückgängig » : bons.

Wochen-Übersicht recomptée depuis les cartes : 58 Schichten en KW 52 (60 posées, moins les 2 de la Schicht annulée), juste. Tagesübersicht : « Einsätze heute 11 » juste.

**Question 1 :** pour la même semaine, la Tagesübersicht dit « Schichten Woche (zählend) » 49 / 367:30 h et la Wochenbilanz 53 / 397:30 h. C'est voulu dans le code (la première ne compte que le confirmé, la seconde le planifié sans absents ni refus), mais seul le mot « zählend » le dit. L'écrire en clair (« nur bestätigt » / « geplant ») ? Rien changé.

**Question 2 :** le PDF et l'Excel de la semaine ne portent pas le matériel. Voulu ou non ? Je n'ai rien changé.

**Pour d'autres :** profil Material, 403 sur `planbar_medizinisch` (SRV1-FEHLER) ; Prognose « keine sichere Lücke » alors qu'un poste est sans personne vendredi, et « Zuerst: Rechnung fehlt » pour tous les profils (Zwilling) ; « Los Los 2 » dans la puce Projekt du plan (P1) ; carte « Meine Tauschanträge » au téléphone : ni la Schicht ni le collègue demandé n'y sont écrits, seulement le motif (MA-TELEFON, `MaSonstigeAntraege.jsx:517-536`).

**Pas regardé :** Zwilling d'un Kasten ; Tausch au-delà de l'envoi de la demande (réponse du collègue, décision du bureau), déjà au programme de MA-TELEFON ; vitesse, pas mesurée.
