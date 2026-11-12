# Abgleich du concept Unterkunft et Tankgeld avec l'existant

Date : 30 septembre 2026, au soir.
Concept d'origine : docs/KONZEPT-UNTERKUNFT-TANKGELD-2026-09-30.md (transmis par le propriétaire, archivé tel quel).
Exigence d'origine : Wortlaut 269 (le message de la Chefin sur le Tankgeld).

Le concept demande en §9 que chaque élément soit classé « déjà couvert », « à compléter » ou « ajout nécessaire », avec son point d'intégration, et que les noms proposés soient rapprochés de ceux qui existent. C'est l'objet de ce document. le propriétaire a ensuite demandé l'exécution du concept : la dernière colonne dit ce qui est construit dans ce passage (vague V1 à V5) et ce qui reste ouvert.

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
| Idem avant la publication du planning | à décider | publication du Wochenplan | non construit : bloquer la publication est une décision de conception pour le propriétaire ; l'indicateur de V2 prévient sans bloquer |
| Missions sans besoin : parcours habituel | déjà couvert | la carte ne change pas sous les seuils | conservé (banc ⑱) |

## 8. Cas particuliers et suivi

| Cas | Classement | Point d'intégration | Dans ce passage |
|---|---|---|---|
| Mission sur plusieurs semaines | à compléter | tageInFolge sur toutes les semaines chargées | V1 : le bloc de jours suit les semaines chargées ; le cumul Tank reste par semaine ISO |
| Plusieurs Baustellen proches, même séjour | ajout nécessaire | `verbund.js` (`verbundeBilden`, `verbundSignal`, `verbundTank`) ; Zuordnung reste par Baustelle | **FAIT le 01.10 (§13)** : les deux seuils se jugent sur le séjour entier et non sur un bout. Les dossiers ne sont PAS fusionnés : une décision et une Zuordnung appartiennent à une Baustelle, et choisir laquelle porterait le logement est une question de conception |
| Départ depuis une Unterkunft actuelle | déjà couvert côté FG | startpunktVon ; logic.js `bettFuerBaustelle` | **FAIT le 01.10 (§11)** : les trois écrans de la clause 269 mesurent la route depuis le logement où l'homme dort, et un lit rattaché à un autre chantier n'éteint plus la question |
| Jours sans travail entre deux interventions | déjà couvert | tageInFolge coupe les blocs | réutilisé |
| Fahrgemeinschaft : carburant par véhicule, hébergement par personne | à compléter | `rolleAufTagen` (fahrgemeinschaft/logic.js) ; `tagesKosten` et `planSignal` | **FAIT le 01.10 (§12)** pour le carburant : un passager ne porte plus le prix d'une voiture qu'il ne paie pas. L'hébergement comptait déjà par personne et ne change pas. Reste posé à le propriétaire : le signal de REPOS doit-il se déclencher pour un passager ? |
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

Tranché le 30.09 au soir par le propriétaire, selon la proposition (Wortlaut 273) :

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

## 11. Le palier du 1er octobre 2026 : le lit qui n'est pas ici

Ce palier n'est pas un ajout du concept : c'est un **défaut franc**, trouvé en relisant le module pour ses cas encore ouverts du §8, et corrigé sans demander (un rouge se corrige, le droit et la conception se demandent).

### 11.1 Ce que le défaut faisait

`maHausStatus` sépare depuis le n°149 « il a un lit » de « il a un lit, mais pour un **autre** chantier », et la colonne 🏠 du Wochenplan le montre en ambre. Les trois écrans de la clause 269 ne le séparaient pas : ils lisaient `maUnterkunftAm` nu, qui rend le lit sans regarder à quelle Baustelle il est rattaché.

| Écran | Ce qu'il faisait | Ce que ça coûtait |
|---|---|---|
| Onglet 🧭 Entscheidung (`UnterkunftBereich`) | rendait `stand: "vorhanden"` pour un lit rattaché ailleurs | le dossier sortait de la liste **sans qu'aucune comparaison Tankgeld contre Unterkunft ait lieu** — précisément le cas que la clause 269 existe pour attraper |
| Freigabe Kraftstoff (`LeitstandAnfragen`) | tenait le nom de la Baustelle dans la main (`bs`, deux lignes plus haut) et ne le passait pas | elle écrivait « Unterkunft vorhanden (X), trotzdem Tank für n Tage: nur Hin und Zurück wären nötig » à un homme qui **n'a pas** de lit pour ce chantier : un reproche **faux**, sur une décision d'argent, devant celui qui libère. Et elle éteignait son signal de repos alors qu'il roule bien chaque jour |
| Repère ⛽ du Wochenplan (`App.jsx`) | recevait le même lit nu | le repère se taisait pour le même homme |

### 11.2 La règle, et ce qu'elle ne dit pas

Un lit ailleurs **n'est pas une faute** (n°145) : un logement qui sert deux chantiers voisins est légitime, c'est même son intérêt. Il change deux choses, et seulement ces deux-là :

1. **Il n'éteint pas la question.** L'homme fait la route tous les jours ; la comparaison doit avoir lieu.
2. **Il déplace le point de départ.** La route part du logement où il dort, pas de son domicile — sans quoi la comparaison compare deux routes dont aucune n'est la sienne. C'est le cas « départ depuis une Unterkunft actuelle » que le §8 laissait ouvert, et c'est la règle que la Fahrgemeinschaft applique déjà (`startpunktVon`).

### 11.3 Ce qui est construit

| Élément | Point d'intégration | Construit |
|---|---|---|
| La séparation des deux faits, **une fois pour les trois écrans** | `src/modules/unterkunft/logic.js`, `bettFuerBaustelle` | rend `{ hier, andere, belegung, eigeneBaustelle }` ; aucun lit : les deux sont `null`, et `null` n'est pas « pas besoin de lit » |
| Le signal ne se tait plus | `tankgeld.js`, `planSignal` et `wochenplanSignal` (`unterkunftAndereBaustelle`) | le lit d'ailleurs ne tait ni le coût ni le repos ; il ajoute sa ligne, et seulement quand le dossier est de toute façon à examiner |
| Le reproche faux disparaît | `tankgeld.js`, `tankUnterkunftPruefung` | `widerspruch` ne naît plus que d'un lit **ici** ; le lit d'ailleurs rend `andereBaustelle` et sa phrase dit « das ist kein Vorwurf » |
| Le dossier s'examine | `entscheidung.js`, `entscheidungKern` et `entscheidungFuerMitarbeiter` (`andereUnterkunft`) | `stand: "vorhanden"` ne vaut plus que pour un lit d'ici ; le dossier porte le lit d'ailleurs et le dit dans son motif |
| Le point de départ suit l'homme | `UnterkunftBereich` (`startQuelle`) et `App.jsx` (`vonAdr`) | la distance se mesure depuis l'adresse du logement quand il y en a un ; aucune adresse n'est affichée, seul le FAIT |
| Les trois écrans le lisent | les trois appelants | ancre `unterkunft-entscheidung.fall.start-unterkunft` et ancre `kraftstoff.anfrage.unterkunft-pruefung.andere-baustelle` |
| La garde contre le retour en arrière | banc `w269-das-bett-einer-anderen-baustelle` (21 cas) | quatre cas lisent le **source** des trois appelants : une correction qui ne garde que la couche pure se défait au premier écran qui revient à l'ancien appel, sans qu'un seul cas ne rougisse |

Trois clés neuves en six langues (`ab der Unterkunft`, `Unterkunft vorhanden, aber für eine andere Baustelle`, `die Fahrt beginnt dort, nicht zu Hause; das ist kein Vorwurf`).

### 11.4 Ce qui reste ouvert du §8

Dans l'ordre où ces cas coûtent de l'argent ou de la justesse :

1. **La Fahrgemeinschaft** : le carburant d'un passager n'est pas le sien (le signal de coût le compte aujourd'hui comme si c'était lui qui conduisait), et l'hébergement compte par personne là où le carburant compte par véhicule.
2. **Plusieurs Baustellen proches dans le même séjour** : aujourd'hui une Zuordnung par Baustelle, donc deux dossiers pour un seul séjour.
3. **La réévaluation ciblée avec historique** : « une demande conforme au budget ne relance pas tout le dossier ; une modification importante entraîne une réévaluation ciblée ».
4. **Le temps de récupération entre deux horaires** : les jours d'affilée se comptent, l'intervalle entre la fin d'une Schicht et le début de la suivante ne se mesure pas encore.

Et la décision qui n'appartient pas au code : **l'accès partenaire Booking ou Airbnb** pour des offres dans l'app (§4). Elle attend le propriétaire.

## 12. Le palier du 1er octobre, suite : le carburant appartient à la voiture

Deuxième défaut franc du même jour, et de la **même famille** que le §11 : un écran qui dit autre chose que la vérité du magasin, sur une décision d'argent, devant celui qui libère l'argent.

### 12.1 Ce que le défaut faisait

Le signal de coût de la clause 269 chiffre le prix d'un jour de route dans cet ordre (`tagesKosten`) : d'abord les demandes de Tank que l'homme a **lui-même** déposées — un fait sur lui —, sinon **la distance × la règle de trajet**. Cette seconde branche suppose qu'il **conduit**.

Pour celui qui monte à côté, elle est fausse deux fois : il ne paie rien, et le carburant de cette voiture est déjà compté chez son conducteur. Une voiture de quatre hommes faisait donc apparaître **la même route quatre fois** dans les signaux, et trois de ces quatre hommes pouvaient se voir reprocher un coût qui n'était pas le leur.

### 12.2 Ce qui le prouve dans le magasin, et non dans une opinion

`kraftstoffKonflikte` (fahrgemeinschaft/logic.js) signale depuis longtemps le cas « covoiturage validé avec N véhicules, mais **plus de N** demandes de carburant séparées ». La maison sait donc déjà qu'**une voiture porte une dépense**. Cette correction ne fait qu'appliquer sa propre règle là où le signal de coût ne la lisait pas.

### 12.3 Ce qui est construit

| Élément | Point d'intégration | Construit |
|---|---|---|
| Le rôle d'un homme sur ses jours planifiés | `fahrgemeinschaft/logic.js`, `rolleAufTagen` | rend `{ gemessen, tage, fahrer, mitfahrer, ohne, nurMitfahrer }`. **La source est celle de la pastille F / M du Wochenplan** (`maFgStatusAm`, Fahrgemeinschaften validées) : lire l'autre magasin donnerait un second avis sur « qui conduit » |
| Un covoiturage seulement **proposé** ne compte pas | `rolleAufTagen` | tant qu'il n'est pas validé, personne n'est monté dans la voiture de personne |
| La branche « distance × règle » se ferme pour un passager | `tankgeld.js`, `tagesKosten` (`nurMitfahrer`) | rend `proTag: null`, `quelle: "mitfahrer"`, avec sa formule en clair |
| Ses **propres** demandes de Tank gardent la priorité | `tagesKosten` | un fait ne se raye pas au nom d'une règle — et `kraftstoffKonflikte` signale déjà ce conflit |
| Le silence du coût **s'explique** | `planSignal` (`kostenQuelle`) | une ligne dit « Mitfahrer: der Kraftstoff gehört zur Fahrt des Fahrers », sinon le silence se lirait « rien à signaler » |
| Le mot juste pour le repos | `planSignal` | la clause 269 ④ parle de celui qui **conduit** ; pour un passager la phrase devient « als Mitfahrer: er fährt nicht selbst, die Zeit von zu Hause weg bleibt dieselbe » |
| Sans lecture, aucune conclusion | les trois écrans | `gemessen: false` quand le magasin n'a pas répondu : on ne décide pas qu'un homme conduit lui-même faute d'avoir lu les voitures |
| La garde | banc `w269-der-kraftstoff-gehoert-dem-wagen` (19 cas) | trois cas lisent le **source** des trois appelants |

### 12.4 Ce qui reste, et ce qui appartient à le propriétaire

Construit : le carburant. Inchangé : **l'hébergement compte par personne** — s'il faut un lit, il en faut un pour le passager aussi, et son prix se compte par tête.

**La question de conception, posée et non tranchée :** le signal de **repos** doit-il se déclencher pour un passager ? La clause 269 ④ parle de celui qui conduit (« un Mitarbeiter ne conduit pas du lundi au dimanche, chaque jour, aller et retour »), et un passager ne conduit pas. Aujourd'hui le signal se déclenche encore, avec la phrase juste. Trois réponses possibles : il se déclenche comme aujourd'hui ; il ne se déclenche plus du tout pour un passager ; il se déclenche à un seuil de jours plus élevé que pour un conducteur.

Restent ouverts du §8 : plusieurs Baustellen proches dans un seul séjour, la réévaluation ciblée avec historique, le temps de récupération entre deux horaires. Et l'accès partenaire Booking ou Airbnb (§4), qui attend le propriétaire.

## 13. Le palier du 1er octobre, fin : plusieurs Baustellen proches, un seul séjour

Dernier des cas ouverts du §8 qui coûte de l'argent, et le trou tombe exactement sur l'exemple que la Chefin a nommé.

### 13.1 Le trou, mesuré avant d'être écrit

Un homme, une semaine, deux chantiers du même code postal : lundi et mardi sur l'un, mercredi à vendredi sur l'autre, 100 € de Tank par jour.

| Ce que l'app voyait | Ce que l'homme vit |
|---|---|
| chantier 1 : 2 jours, 200 € — signal actif, famille « kosten » | **cinq jours d'affilée** loin de chez lui |
| chantier 2 : 3 jours, 300 € — signal actif, famille « kosten » | **500 €** de Tank sur la semaine |

Deux conséquences, les deux au cœur de la clause 269 :

1. **Le repos ne parlait jamais.** Le seuil est de cinq jours d'affilée ; deux et trois ne l'atteignent pas. L'homme qui roule du lundi au vendredi passait sans un mot, alors que la clause 269 ④ existe pour lui.
2. **L'urgence n'était jamais atteinte.** Le seuil est de 400 € dans la semaine (clause 273 ①). Chaque dossier plafonnait à 200 et à 300 : « au lieu de payer 500 € de Tank en une semaine à un Mitarbeiter », mot pour mot le cas de la Chefin, restait un simple avertissement.

Et l'économie se calculait sur des bouts : « Unterkunft lohnt sich bis … » ne valait que pour deux jours, là où la décision porte sur cinq.

### 13.2 Ce que « proche » veut dire, et pourquoi ce n'est pas un seuil neuf

La même règle que la mémoire des bons logements emploie déjà (`erfahrung.js`, `naeheZwischen`) : `naehe()` de `lib/geo.js` sur les adresses de **Baustelle**, jamais sur un domicile. « nah » (même code postal ou même lieu) et « mittel » (même région) comptent ; « fern » et inconnu ne comptent pas. Inventer un second seuil ici donnerait deux notions de « proche » dans le même module.

### 13.3 Ce qui est construit

| Élément | Point d'intégration | Construit |
|---|---|---|
| Le groupement des dossiers d'un même homme | `verbund.js`, `verbundeBilden` | transitif (A proche de B, B proche de C : les trois font un séjour), un groupe seulement à partir de **deux** Baustellen, et le degré le plus **loin** du groupe est rendu |
| Le jugement sur le séjour entier | `verbundSignal` | les deux familles avec les seuils de la clause 273 ; chaque raison **nomme** les chantiers du séjour, pour que deux dossiers affichant 500 € ne se lisent pas mille |
| Le Tank du séjour | `verbundTank` | borné par les chantiers **et** par les jours du séjour, là où `tankDerWoche` ne sait sommer que sur une Baustelle et une semaine ISO |
| Les raisons du séjour s'ajoutent à celles du dossier | `UnterkunftEntscheidung` | le dossier garde ses propres chiffres ; le séjour ajoute les siens et dit qu'ils sont les siens |
| Le fait à l'écran | ancre `unterkunft-entscheidung.fall.verbund` | « ein Einsatz über 2 benachbarte Baustellen : … · 5 Tage in Folge » |
| Rien n'est inventé | `nahBeieinander` | sans l'une des deux adresses, `null` : on ne mesure pas une proximité qu'on ne peut pas mesurer, et `null` n'est pas « loin ». `verbundTank` rend `null` quand les demandes n'ont pas été lues, et `null` n'est pas « zéro euro » |
| La garde | banc `w269-ein-einsatz-ueber-mehrere-baustellen` (28 cas) | dont trois qui épinglent ce que la correction **ne fait pas** |

Deux clés neuves en six langues (`ein Einsatz über`, `benachbarte Baustellen`).

### 13.4 Ce que la correction ne fait pas, et c'est voulu

Elle **ne fusionne pas les dossiers**. Une décision et une Zuordnung appartiennent à **une** Baustelle (`unterkunftZuordnungRepository` en pose une par Baustelle et par période) : fusionner obligerait à choisir laquelle porte le logement, et ce choix est une question de conception, pas de calcul. Le séjour est un **fait** affiché à côté des dossiers.

**Vérifié au navigateur, et ce que le monde de démo ne peut pas montrer :** l'écran se rend sans régression (21 dossiers, 652 cibles toutes à 44 px ou plus à 390 px, aucun débordement, aucun texte tronqué, zéro erreur de console sur un onglet neuf). La ligne du séjour, elle, n'a **aucun objet** dans ce monde : les cinq hommes y travaillent bien sur plusieurs chantiers, mais **18 dossiers sur 21 n'ont aucune adresse de chantier**, et le module refuse d'inventer une proximité. Les 28 cas du banc couvrent la logique ; la preuve d'écran de cette ligne attend un sol qui porte des adresses.

### 13.5 Ce qui reste du §8

La **réévaluation ciblée avec historique** (« une demande conforme au budget ne relance pas tout le dossier ; une modification importante entraîne une réévaluation ciblée ») et le **temps de récupération entre deux horaires** (les jours d'affilée se comptent, l'intervalle entre la fin d'une Schicht et le début de la suivante ne se mesure pas encore).

## 14. Le palier du 1er octobre au soir : qui tranche pour la maison a un nom

**Décision 37**, mot pour mot : « Un geste "von JOSAN bestätigen", oui, et tant qu'il n'est pas posé la valeur s'affiche comme proposée et non comme fixée. Une valeur par défaut qu'on prend pour une décision de la maison est exactement le piège que cette app passe son temps à fermer. »

### 14.1 Ce qui manquait, et ce qui ne manquait pas

Les deux champs existaient (`bestaetigtAm`, `bestaetigtVon` dans `ENTSCHEIDUNG_PARAMETER_STANDARD`), la marque se lisait déjà à l'écran, la porte d'écriture existait (`parameterSetzen`). Seul le **geste** manquait : c'est « le déclencheur manquant » de la maison, la règle juste que rien n'appelle. La décision se posait donc presque entièrement en écran.

### 14.2 Le défaut trouvé en préparant la décision, et pourquoi il la bloquait

`src/legacy/App.jsx` passait `akteur={DROLE_LABEL[drole] || "Verwaltung"}` au module : un **libellé de fonction** là où il faut une personne, descendant dans neuf écritures dont la décision de logement elle-même. Inscrire la confirmation avec cet acteur aurait fabriqué une nouvelle instance du défaut **en exécutant une décision**, sur le registre qui dit « la maison a tranché ces sept seuils ».

La fenêtre intégratrice a posé le patron de la maison (`akteurPerson(verlaufAkteur()) || DROLE_LABEL[drole] || "…"`) sur **dix-sept** sites : cinq hôtes d'App.jsx, huit expéditeurs de messages et quatre modules. Le dernier recours reste un libellé de rôle, par conception ; c'est pourquoi la garde ci dessous existe.

### 14.3 Ce qui est construit

| Élément | Point d'intégration | Construit |
|---|---|---|
| La garde « un nom, pas une fonction » | `entscheidung.js`, `bestaetigerPruefen` | tous les libellés de `DROLE_LABEL` refusés (quatorze le matin, quinze le soir : la garde lit la source, elle n'a pas bougé), **lus de leur seule source** (une copie divergerait au premier renommage), casse et espaces compris |
| Un refus dit son motif | la même fonction | `{ ok, name, grund }` et jamais un booléen seul ; l'écran montre le motif, la porte le lève en exception |
| Un nom est une chaîne | la même fonction | pris par son propre banc : `clean` passe par `String(x ?? "")`, donc `{}` devenait « [object Object] », `0` devenait « 0 », `false` devenait « false » |
| Le geste | ancre `unterkunft-entscheidung.parameter.bestaetigen` | un bouton nommé, inactif avec son motif quand la session ne porte pas de personne ; il n'écrit que le jour et le nom |
| La garde vit à la **porte** | `repository.js`, `parameterSetzen` | une garde chez l'appelant est une garde qu'on oublie ; la porte refuse aussi un jour illisible et une confirmation à moitié (un nom sans jour, un jour sans nom) |
| Une seule lecture du champ | `bestaetigungStand`, `bestaetigungText` | `tankgeld.js` le lisait une seconde fois ; deux lectures du même champ finissent par dire deux jours différents |
| La forme de la date | `bestaetigungText` | stockée en ISO, **affichée** au format de la maison, parce que la ligne voisine du même panneau dit « am 30.09.2026 » et qu'une forme qui ne colle pas se lit comme une absence |
| Une date illisible n'est pas une confirmation | `bestaetigungStand` | sinon le panneau afficherait « bestätigt am — », donc une affirmation sans son jour |
| La garde | banc `w269-entscheidung-37-wer-bestaetigt-hat-einen-namen` (17 cas) | dont les quatre de la porte, et le piège du § ci dessous |

Cinq clés neuves en six langues.

### 14.4 Le piège épinglé, parce qu'il serait silencieux

`parameterSetzen` se termine par « les mêmes seuils, reposés, ne sont pas un réglage » (Gate Sweep ⑦). La confirmation passe cette garde **parce que** `parameterMitStandard` est un simple étalement et conserve les deux champs. Si quelqu'un « normalisait » un jour cette fonction pour ne garder que les champs connus, la confirmation serait avalée et la garde dirait « rien n'a changé ». Un cas de banc tient ce chemin exact.

### 14.5 Ce que la décision 47 a déplacé au passage

Le repos d'un passager de covoiturage se déclenche à un seuil **double** de celui du conducteur (`ruheMitfahrerFaktor`, défaut 2). Son banc, écrit la veille au soir sous la famine de mémoire et jamais joué, tourne maintenant ; **trois cas voisins écrits avant que la décision soit prise** mesuraient un passager à cinq jours et sont passés à dix, l'un d'eux épinglant en plus le silence à cinq. Le nom du paramètre est passé aux six langues, il était resté allemand seul.

### 14.6 Ce qui reste ouvert

Les décisions **35** (le bouton qui ouvre la création d'une maison préremplie, adresse vide) et **36** (la veille et le lendemain saisis sur la décision) ont leur fiche d'exécution dans `docs/FICHES-DECISIONS-35-36-37-UNTERKUNFT.md` et ne sont pas écrites.
