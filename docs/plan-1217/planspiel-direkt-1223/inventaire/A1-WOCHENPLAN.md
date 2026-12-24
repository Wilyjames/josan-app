# A1-WOCHENPLAN : défauts du Wochenplan et de l'Einsatzplanung (23.12.2026)

**Lots 1 à 4 : 48 défauts trouvés, 48 corrigés. Une erreur de mon lot 1 est corrigée dans le lot 2 (n° 31) : ne pas prendre 54342a2c430.**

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
| 14 | Coût du jour (Planungs-Assistent d'un Kasten, « Optimierbar ») : une personne sans Stundensatz, une Unterkunft sans loyer ou un trajet sans distance comptait 0 €, et la somme passait pour un total | Rouge avant (4 sur 6) | Décision de COORD4, sans clé : « unvollständig: 2 Sätze fehlen … · bisher bekannt … », les noms dans l'infobulle, et « Satz eingeben » mène à la personne dans Stundenlöhne. Un 0 € saisi reste un vrai 0 | Vu, le saut aussi | FAIT |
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
| 34 | R8, R13 : neuf profils lisent −33 / −56 / −56 « Posten ohne sichere Person » (et 33 sur 35) là où la direction lit −5 / −12 / −17 (5 sur 35). Huit n'ont pas le droit de demander les Nachweise médicaux : chaque personne comptait comme manquante. Lohn a le droit, mais l'écran calculait avant la réponse. Ne se voit que si le catalogue a les types médicaux | Vu au banc, 6 profils ; rouge avant | Pas lisible : aucun nombre, « Nicht lesbar für dein Profil ». Réponse en route : « wird geladen … ». Panne : « nicht gemessen ». Droits inchangés. Même règle pour la Machbarkeit de la Lage, la bande Prognose, la carte du Wochenplan, Josan, et la photographie du jour (plus de faux nombre gardé) | Vu, 7 profils, `/lage` ; la bande sur `/unterkunft` et `/plan` | FAIT |
| 35 | R6 : `planbar_medizinisch` refusé (403) à l'ouverture | Rouge avant | L'app lit la table des droits et ne demande plus ; si le serveur refuse quand même, elle ne redemande pas | Rechargement vu : 0 demande pour Fuhrpark et Unterkunft, 200 pour l'Einsatzleitung | FAIT |
| 36 | R15 : tout est retenu pour un Nachweis échu, et le message dit « Abwesenheit genehmigt oder Schicht abgelehnt » | Rouge avant | « Nachweis abgelaufen », personne par personne | Test | FAIT |
| 37 | Une partie seulement des Schichten est retenue : la Schicht retenue recevait quand même la copie envoyée, donc comptait « gesendet » et se montrait au téléphone. **Existe aussi en production** | Rouge avant (3 sur 4) | Elle ne porte pas la copie ; la personne reste à servir ; un second clic sans rien de neuf ne renvoie pas le même plan et dit pourquoi | Test ; pas rejoué à l'écran | FAIT |
| 38 | « Plan gesendet » pour qui n'a rien reçu (n° 31) : existe en production sans mon lot 1 | Rouge sur 630a1ddafe2 (3 sur 7) | Branche courte `c4/fix-plan-gesendet-1223` | Test, et 2 000 envois au hasard : 0 faux | FAIT |
| 39 | Coût du jour : le loyer écrit dans le contrat de l'Unterkunft n'était pas lu, elle comptait 0 €. **Le montant du jour change** pour ces Unterkünfte (estimation du plan, pas la paie) | Rouge avant | Le contrat est lu | Test | FAIT |
| 40 | « Fahrten » de la semaine : un trajet sans distance connue disparaissait des km et des € sans un mot | Rouge avant (km) | « mindestens … km », « Kosten fehlen für n Schichten · bisher bekannt … » | Test pour les km ; bande pas vue à l'écran | FAIT |
| 41 | Tagesübersicht « 49 (zählend) », Wochenbilanz « 53 » | Vu | « 49 bestätigt · 53 geplant » et l'inverse, les deux nombres sur les deux écrans, un seul calcul ; une absence accordée ne compte dans aucun des deux | Vu : 49 et 53, 367:30 et 397:30 sur les deux | FAIT |
| 42 | PDF et Excel de la semaine sans matériel | Vu | Une ligne « Material » par jour, avec les mots du message envoyé au Mitarbeiter | PDF vu ; Excel relu par test | FAIT |
| 43 | « Los Los 2 » dans la puce du projet | Vu | « Los 2 » | Tests | FAIT |
| 44 | « Ersatz vorbereiten » (A2) : la personne choisie n'est pas marquée, la suite est sous onze candidats | Joué | « gewählt », et « Weiter zur Bestätigung » sur la ligne et en haut | Joué en entier jusqu'à l'étape 1 faite | FAIT |
| 45 | Même feuille : « noch nicht gestartet » après le départ ; rien ne dit qu'il faut « Ausführen » à chaque étape ; mots techniques (« Tür », « Katalogzeile », « #1 ») | Joué | « gestartet, noch kein Schritt erledigt », « Als Nächstes: 1 · … », mots simples | Joué | FAIT |
| 46 | La bande « Wirkung » recouvrait encore cette feuille au bureau (ma correction n° 1 était trop haute), et passait sous le Kasten ouvert au téléphone | Vu au bureau ; lu pour le téléphone | Sous toute fenêtre au bureau, au-dessus du Kasten ouvert au téléphone | Test ; pas rejoué à l'écran | FAIT |
| 47 | Bestätigungen : une personne dont la Krankmeldung est confirmée reste « 5/5 bestätigt » (A2) | Vu | « 2/2 · 3 abwesend » ; un refus reste un refus | Vu. L'ancien nombre reste jusqu'à 3 s, le temps de l'enregistrement | FAIT |
| 48 | Anträge : « → Ersatz suchen » n'est pas cliquable et disparaît après la confirmation (A2) | Vu | Une ligne par Schicht à couvrir, elle ouvre le Kasten, aussi après la confirmation | Vu | FAIT |
| 49 | Zwilling d'un Kasten : « fertig » annonçait l'envoi avant qu'il parte, prévenait selon l'ancien état, mélangeait deux semaines | Vu ; rouge avant | Une personne prévenue par case changée, le message après l'envoi, « nicht erreicht » si échec ; une autre semaine est refusée avec la raison | Vu (3 personnes, autre semaine) ; échec : test | FAIT |
| 50 | Supprimer une ligne échouait pour l'Einsatzleitung (droit réservé à la direction) | Vu | La ligne se supprime sans l'appel réservé | Vu ; aussi en branche courte pour la production | FAIT |
| 51 | Supprimer une Baustelle : un refus arrivait après un début d'effacement | Rouge avant | Essai à blanc d'abord : refusé = rien n'est touché | Test ; branche courte aussi | FAIT |
| 52 | Prognose « 32 von 35 » : calculée avant la lecture des dossiers | Vu | Recalcul quand les dossiers arrivent, « lädt » en attendant | Vu, 3 ouvertures sur 3 | FAIT |
| 53 | Vitesse | Mesuré, processeur freiné quatre fois | Une carte ne relit plus toutes les confirmations | Voir plus bas | FAIT |
| 54 | Entscheidungen : « TÜV läuft ab » pour un TÜV fini, AUSWIRKUNG vide, « noch niemand » (R18) | Vu | « ist abgelaufen · seit 6 Tagen », effet et suite, responsable | Vu | FAIT |
| 55 | « Fristen laufen ab · +1 » dans six modules | Vu par RECETTE | Le fait lui-même : quoi, qui, quand, « und n weitere » | Vu pour une Pflicht ; TÜV : test | FAIT |
| 56 | « Frist heute: Rechnung fehlt » doublait la carte du chantier | Vu | La pré-alerte s'efface quand sa carte est là | Test | FAIT |
| 57 | Téléphone du Mitarbeiter : une Schicht retenue se lisait « nicht mehr für dich eingeplant » | Lu | « zurzeit zurückgehalten – du stehst weiter im Plan … » | Test ; pas vu à l'écran | FAIT |
| 58 | Téléphone, Kasten : l'équipe à 1 768 px, sous les boutons de suppression ; Rechnungs-Nr. coupée | Vu | Nom, jours, heure, équipe d'abord : 567 px ; mêmes boutons, plus bas | Vu | FAIT |
| 59 | Carte : « 1 fehlt », « ⚠ Hinweis … prüfen », « 2/3 » sans dire quoi ni qui | Vu | « Material fehlt », « ⚠ Nachweis » et la personne, qui n'a pas dit oui | Vu | FAIT |
| 60 | Bestätigungen : « 9 Schichten halten nicht », dont 5 passées ou commencées | Vu | 4, et les 5 sont dites à part ; un chiffre ouvre sa liste | Vu | FAIT |
| 61 | Une maladie de quatre jours = quatre cas | Vu | Une ligne, quatre jours dans le dépli, chacun garde son bouton | Vu ; le bouton « Alle » : pas cliqué | FAIT |
| 62 | Fenêtre d'envoi : la ligne dit 3 personnes, la fenêtre 2, sans dire qui est retenu | Vu | « Zurückgehalten: nom, jours, Nachweis » dans la fenêtre et dans le message final | Vu (fenêtre et message final) | FAIT |
| 63 | Le Wochenplan dit 435:00 h « geplant », la Tagesübersicht 397:30 h, pour la même semaine | Vu | « 397:30 h geplant · 37:30 h fallen aus » ; un seul calcul, montant inchangé | Vu | FAIT |
| 64 | Envoi, Assistent, Machbarkeit, Entscheidungen : « darf nicht » pour un Nachweis, même sans Sperre ; un papier absent dit « abgelaufen » | Lu | « gesperrt nur mit eingeschalteter Sperre » ; « fehlt » quand il manque | Test | FAIT |
| 65 | Deuxième envoi d'une semaine : l'écran garde « 3 / 15 … noch nicht erhalten » et 📨 jusqu'au rechargement, alors que tout est parti | Vu : figé 60 s | La semaine se relit seule après l'envoi | Vu : juste après 2,5 s, envoi entier et envoi partiel | FAIT |
| 66 | Carte : ⚠ dit « SiPo-Schein … Mit ⛔ darf nicht » alors que la Sperre vient d'un autre papier | Vu | Le rappel et la raison du ⛔ sont deux phrases | Vu | FAIT |

**Pas un défaut : les quatre rangées de boutons par Baustelle au téléphone** (CSS-TELEFON). 296 px avant le premier nom, mais c'est une décision du propriétaire du 08.11. : « aucune fonction cachée, pas de menu ⋯ » (`refonte/dispo.js`, 84c8d9b7a61). Rien changé. Proposition pour le Chef : tout garder visible, mais placer ces boutons SOUS l'équipe.

**Pas des défauts, vérifié :** « 12/15 Leute bestätigt » et les heures sont les mêmes pour les 13 profils du bureau relevés au même moment ; « 1/2 » au pied d'une carte = réponses reçues ; le motif « Krank » est caché à ceux qui n'y ont pas droit ; × dans la question « Nachweis » n'envoie rien ; un Ersatz n'envoie rien tout seul. Wochenbilanz recomptée à la main : 23 jours, 53 Schichten, 397:30 h, 15 personnes, somme par fonction juste. Übertragen et son retour, Schicht löschen et son retour, Rund um die Uhr, Woche kopieren : bons. PDF et Excel de la semaine : équipes, heures et statuts justes. Heure changée par le bureau : le téléphone montre l'ancienne et la nouvelle, « Bestätigung bleibt gültig ». Schicht ajoutée, envoyée, confirmée au téléphone (390 px) : bon. « Noch unsicher » et « Ablehnen » (motif obligatoire) au téléphone : bons. Sollbesetzung posée, relue après rechargement, retirée, « Rückgängig » : bons.

Wochen-Übersicht recomptée depuis les cartes : 58 Schichten en KW 52 (60 posées, moins les 2 de la Schicht annulée), juste. Tagesübersicht : « Einsätze heute 11 » juste.

Questions 1 et 2 : décidées par COORD4, faites (n° 41 et 42).

**Pour d'autres :** profil Material, 403 sur `planbar_medizinisch` (SRV1-FEHLER) ; Prognose « keine sichere Lücke » alors qu'un poste est sans personne vendredi, et « Zuerst: Rechnung fehlt » pour tous les profils (Zwilling) ; carte « Meine Tauschanträge » au téléphone : ni la Schicht ni le collègue demandé n'y sont écrits, seulement le motif (MA-TELEFON prévenue, `MaSonstigeAntraege.jsx:517-536`).

**Pas regardé :** Zwilling d'un Kasten ; Tausch au-delà de l'envoi de la demande (réponse du collègue, décision du bureau), déjà au programme de MA-TELEFON ; vitesse, pas mesurée.

## INFO-STANDARD : la preuve (§ 6)

Les dix lignes sont celles que j'ai changées, **pas un tirage au hasard** : le tirage de RECETTE (graine 1223) reste à refaire. Réponses présentes sur les sept.

| Ligne | Avant | Après |
|---|---|---|
| Carte, manque | « 1 fehlt » : 2 | « Material fehlt » : 3 |
| Carte, ⚠ | « Hinweis: Zertifikat / Arbeitszeit prüfen » : 1 | personne, Nachweis, effet, geste : 4 |
| Carte, 2/3 | « bestätigt » : 1 | « 2 von 3 bestätigt — ohne Zusage: … » : 2 |
| Vor Montag, sans réponse | personne, jour, risque : 3 | plus « beginnt in 13 Std., sonst fehlt die Person im Team » : 4 |
| Vor Montag, refus | 4 | 5 |
| Cas d'une absence | 4 lignes, 4 réponses | 1 ligne : quoi, qui, combien, jours, raison, suite, geste : 6 |
| Relance « noch 13 Std. » | « Einsatzleiter muss es wissen » : 4 | plus la suite : 5 |
| Entscheidungen, TÜV | faux temps, sans effet : 3 | 7 |
| Entscheidungen, LN fehlt (fait du serveur) | 2 | quoi, combien, raison, suite, qui, d'où : 6 |
| Bande « Fristen laufen ab » | 0 | quoi, qui, quand ; la raison sous « Warum? » : 3 à 5 |

Nombre = liste : Vor Montag 4 = 4, personnes à haut risque 3 = 3, refus 2 = 2, cas « 1 · 4 Schichten » = 1 ligne et 4 jours.
Clics : voir qui est à haut risque, 1 au lieu de chercher dans le tableau ; clore une absence de quatre jours, 1 au lieu de 4 ; ouvrir l'équipe au téléphone, plus de défilement (avant deux écrans et demi). Les gestes DANS un Kasten restent à 3 clics depuis l'arrivée (module, carte, geste) : pas changé.
Vitesse, processeur freiné quatre fois, deux passages alternés, tête réunie sans puis avec A1 (médianes) : ouvrir un Kasten 1,08 et 1,25 s → 0,81 et 0,79 s ; semaine suivante 1,04 et 1,28 → 0,81 et 0,75 ; retour 1,38 et 1,10 → 0,80 et 0,78. Première ouverture : trop variable pour conclure (1,8 à 3,9 s des deux côtés).
Images (données inventées), sur la branche de code : `docs/plan-1217/compte4/captures/a1/info-*.jpg`.

**Rejoué à l'écran sur la version réunie :** n° 6, 21 (la fenêtre de suppression ; le message final non), 33, 46 au bureau. L'envoi de n° 37 aussi : la personne retenue reste à servir.
**Toujours prouvé par test seulement :** n° 4, 15, 25, 26, 28, 29, 36, 40, 46 au téléphone ; en partie 7, 12, 19, 20.
**Observé, pas corrigé :** quand un plan est parti avant les copies d'envoi, le téléphone montre un changement avant l'envoi (transition ; plus vrai dès le premier envoi) ; le refus de supprimer une ligne avec LN ne vient qu'après avoir tapé LÖSCHEN ; l'ordre de la page (panneaux avant la grille) est un ordre écrit du Chef, pas touché.

**24.12., 01:25, C2-UEBUNG :** O5, O6, O7 corrigés (`c4/a1-o567-1224` @ 78c33127d4c). Ouvert, à la page de la ville : le bouton du cas « Neuer Auftrag » (voir prets/A1-WOCHENPLAN.md).
