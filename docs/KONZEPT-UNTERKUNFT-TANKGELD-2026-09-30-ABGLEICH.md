# Abgleich du concept Unterkunft et Tankgeld avec l'existant

Date : 30 septembre 2026, au soir.
Concept d'origine : docs/KONZEPT-UNTERKUNFT-TANKGELD-2026-09-30.md (transmis par Wilfrid, archivé tel quel).
Exigence d'origine : Wortlaut 269 (le message de la Chefin sur le Tankgeld).

Le concept demande en §9 que chaque élément soit classé « déjà couvert », « à compléter » ou « ajout nécessaire », avec son point d'intégration, et que les noms proposés soient rapprochés de ceux qui existent. C'est l'objet de ce document. Wilfrid a ensuite demandé l'exécution du concept : la dernière colonne dit ce qui est construit dans ce passage (vague V1 à V5) et ce qui reste ouvert.

Les noms de fichiers sont ceux du dépôt. « Entscheidung » désigne l'onglet 🧭 Entscheidung du module Unterkunft (src/modules/unterkunft/components/UnterkunftEntscheidung.jsx, logique dans entscheidung.js). « Freigabe » désigne la carte de demande du Leitstand Kraftstoff (src/modules/kraftstoff/components/LeitstandAnfragen.jsx). La logique commune du lien Tankgeld et Unterkunft vit dans src/modules/unterkunft/tankgeld.js.

## 1. Objectif métier

| Élément | Classement | Point d'intégration | Dans ce passage |
|---|---|---|---|
| Examiner trajets quotidiens contre Unterkunft avant la Freigabe | à compléter | Freigabe, tankgeld.js | V1 : alerte et contrôle obligatoire avant « Annehmen & senden » |
| Coût total pour l'entreprise | à compléter | entscheidung.js (ersparnisRechnen) | V1 : l'aller du début et le retour de la fin sont comptés du côté Unterkunft ; auparavant ils manquaient |
| Temps de conduite et repos | ajout nécessaire | tankgeld.js (ruhe) | V1 : jours d'affilée ; V3 : charge de conduite en km affichée à part |
| Disponibilité réelle d'un logement | déjà couvert | logic.js (kapazitaetsBilanz, maUnterkunftAm) | réutilisé tel quel |
| Contrôle fait par les responsables désignés | à compléter | droits existants du domaine kraftstoff et unterkunft | V1 : le contrôle est porté par celui qui libère le montant ; aucune nouvelle matrice de droits |
| Montants de la Chefin = exemples, pas plafonds | à compléter | tankgeld.js (TANK_PRUEFUNG_STANDARD) | V1 : seuils 150 €, 2 jours, 400 €, 5 jours marqués « Vorschlag, von JOSAN zu bestätigen » |

## 2. Présélection pendant le Wochenplan

| Donnée | Classement | Point d'intégration | Dans ce passage |
|---|---|---|---|
| Lieu de départ réel | déjà couvert en partie | Stammdaten `start` ; fahrgemeinschaft/logic.js startpunktVon (départ depuis une Unterkunft) | l'Entscheidung lit `start` ; le départ depuis l'Unterkunft actuelle reste à brancher (voir §8) |
| Localisation de la Baustelle | déjà couvert | baustellenAdr | réutilisé |
| Distance et temps de trajet | déjà couvert | entscheidung.js entfernungLesen, lib/geo.js distanceKm (bouton « Entfernung berechnen ») | réutilisé ; la durée reste inconnue tant qu'aucun itinéraire ne la donne |
| Jours et horaires | déjà couvert | UnterkunftBereich (faelle), istNachtschicht | réutilisé |
| Tankgeld estimé ou cumulé | ajout nécessaire | tankgeld.js tankDerWoche, tankProTagAusVerlauf | V1 : cumul réel de la semaine et coût d'un jour appris des demandes passées |
| Mobilité prévue (Fahrgemeinschaft) | à compléter | fahrgemeinschaft/logic.js maFahrtAm | ouvert : le carburant d'un passager n'est pas le sien ; à brancher sur la même lecture |
| Unterkunft déjà attribuée | déjà couvert | maUnterkunftAm | V1 : un lit déjà là et du Tank chaque jour devient une contradiction signalée |
| Signal Coût (plusieurs petites demandes cumulées) | ajout nécessaire | tankgeld.js | V1 : cumul par homme, Baustelle et semaine ISO ; une Besonderheit et un refus ne comptent pas |
| Signal Conduite et repos | ajout nécessaire | tankgeld.js (ruhe), istNachtschicht | V1 : jours d'affilée ; Nachtschicht comptée pour les nuits ; le temps de récupération entre deux horaires reste à mesurer |
| Un signal fort suffit | ajout nécessaire | tankgeld.js et entscheidung.js | V2 : le signal Tank ou Repos fait un candidat même sous 400 km |

## 3. Qualification rapide

Rapprochement des noms, pour ne pas créer un second vocabulaire :

| Orientation du concept | État existant (entscheidung.js) | Libellé retenu à l'écran |
|---|---|---|
| Kein Prüfbedarf | `kein_kandidat` | « Kein Prüfbedarf » |
| Unterkunft prüfen | `kandidat` | « Unterkunft prüfen » |
| Unterkunft vorhanden | `vorhanden` | « Unterkunft vorhanden » |
| Angaben fehlen | `pruefen` et `regel_fehlt` | « Angaben fehlen », avec le manque nommé |

| Élément | Classement | Point d'intégration | Dans ce passage |
|---|---|---|---|
| Une donnée inconnue reste inconnue | déjà couvert | règle 1 de entscheidung.js | réutilisé |
| Liste « Unterkunft-Bedarf prüfen » (Mitarbeiter, mission, motif, urgence, responsable, prochaine action) | à compléter | Entscheidung (dossiers triés par urgence) | V2 : motif, urgence et prochaine action sur chaque dossier ; le responsable est celui qui décide, tracé à la décision |
| Unterkunft suchen | à compléter | sucheVorlage | V3 |
| Retenir les trajets, avec motif si le signal subsiste | à compléter | entscheidungFehler, wahl « fahrt » | V2 : motif obligatoire quand un signal fort subsiste |
| Rattacher une Unterkunft existante | déjà couvert | sélection « Eigene Unterkunft » puis « Zuordnung anlegen » | réutilisé |
| Clarifier une information | déjà couvert | wahl « offen » | libellé « Klären » |
| Ajouter manuellement un candidat | ajout nécessaire | Entscheidung | V2 : formulaire Mitarbeiter, Baustelle, von, bis |

## 4. Recherche depuis l'application

| Élément | Classement | Point d'intégration | Dans ce passage |
|---|---|---|---|
| Recherche autour de la Baustelle, dates, personnes | à compléter | sucheVorlage (aujourd'hui sans service vérifié, donc sans lien) | V3 : boutons Booking et Airbnb avec les seuls paramètres publics de leurs liens de recherche (destination, arrivée, départ, adultes, chambres) |
| Budget total du séjour | ajout nécessaire | tankgeld.js tankVergleich (lohntBisEuro) | V3 : le prix de bascule devient le budget proposé de la fiche |
| Besoins pratiques (parking, arrivée tardive, cuisine, chambres individuelles) | ajout nécessaire | fiche à copier | V3 : fiche texte copiable ; ces critères ne sont pas mis dans l'URL, faute de paramètre public garanti |
| Adresse privée jamais transmise | déjà couvert | sucheVorlage n'a pas de paramètre pour le domicile | conservé ; le nom du Mitarbeiter n'entre pas non plus dans la fiche |
| Offres directement dans l'app (API Booking, Airbnb) | hors de ce passage | partenariat nécessaire | non construit, à décider par JOSAN |

## 5. Offres et comparaison

| Élément | Classement | Point d'intégration | Dans ce passage |
|---|---|---|---|
| Logements existants disponibles aux dates | déjà couvert | kapazitaetsBilanz, sélection « Eigene Unterkunft » | réutilisé |
| Offre : lien, logement, localisation, dates, capacité, prix total, frais, annulation, date de vérification | à compléter | champs de l'offre (aujourd'hui nom, source, prix par nuit, frais fixes, trajets locaux, annulation en euros) | V4 : lien, capacité, conditions d'annulation et date de vérification ajoutés ; le prix total peut remplacer le prix par nuit |
| Comparatif Tägliche Fahrten contre Unterkunft vor Ort | à compléter | Entscheidung | V4 : tableau à deux colonnes (hébergement, grands trajets, trajets locaux, conduite, coût) |
| Même règle de trajet des deux côtés | déjà couvert | fahrtKosten, règle unique Tankgeld ou km_satz | V1 : l'aller et le retour du côté Unterkunft passent par la même fonction |
| Écart financier et charge de conduite séparés | ajout nécessaire | Entscheidung | V4 : km de conduite sur la période affichés à part du montant |
| Retenir l'Unterkunft pour le repos même un peu plus chère | à compléter | wahl « unterkunft » | V4 : autorisé, le motif « Ruhe » se trace |
| Une demande de Tank prouve un signal, pas une nécessité | déjà couvert | tankgeld.js (signaler, jamais conclure) | conservé |

## 6. Décision et réservation

| Élément | Classement | Point d'intégration | Dans ce passage |
|---|---|---|---|
| Solution, budget, motif, responsable, date | à compléter | unterkunftEntscheidungRepository (wahl, kostenEuro, entschiedenVon, entschiedenAm) | V4 : budget et motif enregistrés |
| Étapes distinctes : besoin confirmé, offre trouvée, solution choisie, réservation confirmée, séjour terminé | ajout nécessaire | champ `gebucht` (null, vrai, faux) aujourd'hui | V4 : une étape datée par décision, avancée à la main, avec retour possible |
| Offre choisie ne veut pas dire réservé | déjà couvert | « Buchung: unbekannt » | conservé |
| Nuits selon les horaires réels | déjà couvert | naechteRechnen (jour N−1, nuit N) | réutilisé |
| Distance estimée tant que l'adresse manque | déjà couvert | qualité de source berechnet, geschätzt, unbekannt | réutilisé |

## 7. Liaison avec Kraftstoff

| Élément | Classement | Point d'intégration | Dans ce passage |
|---|---|---|---|
| Détection par les demandes successives | ajout nécessaire | tankgeld.js, Freigabe, Entscheidung | V1 (Freigabe) et V2 (le candidat naît du signal) |
| La Freigabe consulte la décision Unterkunft | ajout nécessaire | KraftstoffLeitstand lit les décisions, Freigabe | V1 : la décision « Fahrt » de la Dispo vaut contrôle fait, avec son nom et sa date |
| Budget carburant Anreise, Lokale Fahrten, Abreise | ajout nécessaire | Freigabe | V5 : pour une Unterkunft retenue, le budget de la mission se lit et chaque demande s'y compare |
| Montants déjà autorisés et versés pour la mission | ajout nécessaire | Freigabe (cumul par homme et Baustelle) | V5 |
| Dépassement ou demande incompatible déclenche une vérification | ajout nécessaire | pruefungFehlt | V1 pour la contradiction entre un lit déjà là et un Tank quotidien ; V5 pour le dépassement du budget |
| Décision ou exception justifiée avant la Freigabe | ajout nécessaire | Freigabe | V1 : quatre réponses possibles, la réponse entre dans la Notiz et donc au Verlauf |
| Idem avant la publication du planning | à décider | publication du Wochenplan | non construit : bloquer la publication est une décision de conception pour Wilfrid ; l'indicateur de V2 prévient sans bloquer |
| Missions sans besoin : parcours habituel | déjà couvert | la carte ne change pas sous les seuils | conservé (banc ⑱) |

## 8. Cas particuliers et suivi

| Cas | Classement | Point d'intégration | Dans ce passage |
|---|---|---|---|
| Mission sur plusieurs semaines | à compléter | tageInFolge sur toutes les semaines chargées | V1 : le bloc de jours suit les semaines chargées ; le cumul Tank reste par semaine ISO |
| Plusieurs Baustellen proches, même séjour | ajout nécessaire | Zuordnung par Baustelle | ouvert |
| Départ depuis une Unterkunft actuelle | déjà couvert côté FG | startpunktVon | ouvert côté Entscheidung |
| Jours sans travail entre deux interventions | déjà couvert | tageInFolge coupe les blocs | réutilisé |
| Fahrgemeinschaft : carburant par véhicule, hébergement par personne | à compléter | fahrgemeinschaft | ouvert |
| Logements déjà loués : coût attribué contre dépense supplémentaire | déjà couvert | kostenJeKopf, Leerstand | réutilisé |
| Avances et justificatifs : une seule dépense | déjà couvert | betragDerAnfrage (freigegeben, sinon Vorschlag) | réutilisé, aucun second calcul |
| Économies prévues et constatées | à compléter | entscheidungen.js (Wirkung mesurée du Statistiker) | ouvert |
| Réévaluation ciblée avec historique | à compléter | Verlauf des décisions | ouvert |

## 9. Intégration

| Élément | Classement | Point d'intégration | Dans ce passage |
|---|---|---|---|
| Indicateur simple au Wochenplan | à compléter | colonne 🏠 de l'Einsatztabelle (maBedarfStufe) | V2 : le compte des dossiers « Unterkunft prüfen » sur l'onglet Entscheidung ; la colonne 🏠 ne change pas d'un mot dans ce passage |
| Unterkunft présente les candidats | déjà couvert | onglet Entscheidung | complété en V2 |
| Kraftstoff consulte la même décision | ajout nécessaire | KraftstoffLeitstand | V1 |
| Sans ressaisie, sans second calcul carburant | déjà couvert | betragVorschlag unique, betragDerAnfrage unique | conservé : tankgeld.js lit les montants, il ne recalcule aucun carburant |

## Décisions

Tranché le 30.09 au soir par Wilfrid, selon la proposition (Wortlaut 273) :

1. Les seuils sont confirmés : alerte dès 150 € sur au moins deux jours, urgence dès 400 € dans la semaine, repos dès cinq jours d'affilée. Ils ne portent plus la marque « Vorschlag » (tankgeld.js, tankParameterMarken) ; JOSAN peut les changer par les paramètres.
2. La publication du planning n'est pas bloquée par un dossier signalé. Le planning prévient ; le contrôle obligatoire reste à la Freigabe, là où l'argent part.
3. La règle de trajet est le Tankgeld, avec les valeurs de Kraftstoff : consommation des réglages Fuhrpark, sinon des Stammdaten, prix du litre des Stammdaten (entscheidung.js, regelMitKraftstoff ; UnterkunftBereich lit useVerbrauchEinstellungen ; App.jsx passe les Stammdaten). Une règle dite dans les paramètres garde la priorité ; un prix du litre absent reste « Regel fehlt ».
4. Aucun plafond fixe par nuit : la limite de chaque dossier est son prix de bascule (entscheidung.js, wirtschaftlichkeitsGrenze). Au-dessus, l'Unterkunft reste possible avec un motif obligatoire, que la porte garde (ueberGrenze, grenzeProNacht, notiz).

Reste ouvert : l'accès partenaire Booking ou Airbnb pour des offres dans l'app (§4).

Tranché le 30.09 au soir (Wortlaut 272) : le temps de trajet n'est pas payé comme temps de travail. La comparaison ne compte aucun coût de salaire pour les heures de volant ; ces heures restent une raison de repos, affichée à part dans la « Fahrbelastung ».

## 10. Ajouts du 30 septembre au soir (Wortlaut 271), exécutés

| Élément | Classement | Point d'intégration | Construit |
|---|---|---|---|
| Logements déjà utilisés proposés en premier (même Baustelle, puis même lieu, puis même région) | ajout nécessaire | src/modules/unterkunft/erfahrung.js bekannteUnterkuenfte ; Entscheidung, au-dessus de l'offre | oui : nom, source, lien, dernier prix par nuit, nombre de séjours, date du dernier ; « Übernehmen » remplit l'offre et laisse la date de vérification vide |
| Dire à la fin du séjour si on reprendrait le logement | ajout nécessaire | repository.js rueckblickSetzen, après « Aufenthalt beendet » | oui : « nicht wieder » exige un motif et retire le logement de la mémoire |
| La décision garde sa prévision | ajout nécessaire | repository.js (champ prognose), erfahrung.js prognoseAusDossier | oui : route tous les jours, Unterkunft avec aller et retour, écart, source (Tank réel ou règle) |
| Comparer au Tank réellement payé et au coût réel | ajout nécessaire | erfahrung.js istBilanz, missionTank | oui : par dossier après le séjour ; coût réel saisi au retour, sinon coût de l'offre, et c'est dit |
| Bilan d'ensemble pour ajuster les seuils | ajout nécessaire | erfahrung.js bilanzGesamt, en tête de l'Entscheidung | oui : l'écart s'affiche, aucun seuil ne change de lui-même |
