# Concept Unterkunft — extension du fonctionnement actuel de JOSAN

Date : 30 septembre 2026.  
Destination : brief fonctionnel à transmettre à Claude.  
Statut : concept uniquement, sans programmation.

Ce concept est un **ajout à l'existant**. Il complète le module Unterkunft et ses relations avec Wochenplan et Kraftstoff. Les écrans, données, calculs, droits et processus déjà présents constituent la base à réutiliser.

## 1. Objectif métier

Avant de finaliser certaines affectations et d'autoriser le Tankgeld, le responsable doit examiner si les trajets quotidiens sont appropriés ou si une Unterkunft près de la Baustelle serait préférable.

La décision tient compte :

- Du **coût total pour l'entreprise**.
- Du **temps de conduite et du repos du Mitarbeiter**.
- De la disponibilité réelle d'un logement adapté.

Ce contrôle doit pouvoir être réalisé par les responsables désignés, sans intervention systématique de la chefin.

Les montants évoqués par la chefin restent des exemples d'alerte, pas des plafonds officiels.

## 2. Une présélection avant le processus détaillé

Le processus Unterkunft complet concerne uniquement les missions sélectionnées.

Pendant la préparation du Wochenplan, l'application utilise les données disponibles pour détecter les situations nécessitant un examen :

- Lieu de départ réel du Mitarbeiter.
- Localisation de la Baustelle.
- Distance et temps de trajet.
- Jours et horaires de travail.
- Tankgeld estimé ou cumulé.
- Mobilité prévue, notamment Fahrgemeinschaft.
- Unterkunft déjà attribuée.

Un candidat correspond à **un Mitarbeiter, une période et une Baustelle ou zone de travail**. Cette qualification évolue avec ses affectations.

Deux familles de signaux déclenchent la présélection :

| Signal | Situation à examiner |
|---|---|
| **Coût** | Tankgeld élevé sur la mission, y compris plusieurs petites demandes cumulées |
| **Conduite et repos** | Trajets longs répétés, Nachtschichten ou horaires laissant peu de temps pour récupérer |

Un signal important dans l'une des deux familles peut suffire. Les seuils sont des paramètres à définir par JOSAN ; les montants cités par la chefin restent des exemples d'alerte.

## 3. Qualification rapide des candidats

Le filtre produit quatre orientations, à rapprocher des statuts existants :

- **Kein Prüfbedarf** : fonctionnement habituel.
- **Unterkunft prüfen** : candidat à qualifier.
- **Unterkunft vorhanden** : vérifier la couverture du séjour.
- **Angaben fehlen** : compléter les informations nécessaires.

Une donnée inconnue reste inconnue ; elle ne devient ni zéro ni « aucun besoin ».

La liste **« Unterkunft-Bedarf prüfen »** présente le Mitarbeiter, la mission, le motif de sélection, l'urgence, le responsable et la prochaine action.

Le responsable peut :

- Confirmer le besoin : **Unterkunft suchen**.
- Retenir les trajets quotidiens, avec motif lorsqu'un signal important subsiste.
- Rattacher une Unterkunft existante et disponible.
- Clarifier une information.
- Ajouter manuellement un candidat.

La recherche d'offres et le comparatif détaillé commencent après cette qualification.

## 4. Recherche depuis l'application

Depuis un candidat confirmé, **« Unterkunft suchen »** prépare une recherche autour de la Baustelle avec :

- Destination ou coordonnées du chantier.
- Dates d'arrivée et de départ.
- Nombre de personnes, chambres et couchages.
- Budget total du séjour.
- Besoins pratiques : parking, arrivée tardive, cuisine, chambres individuelles, etc.

L'adresse de départ du Mitarbeiter sert au calcul interne des trajets. Pour la recherche externe, on transmet les critères du séjour ; le nom et l'adresse privée ne sont pas nécessaires.

Pour une première extension, prévoir des boutons vers **Booking, Airbnb et d'autres plateformes compatibles**, avec les paramètres effectivement acceptés par leurs liens. Les critères supplémentaires restent disponibles dans une fiche à copier.

Une recherche avec les offres directement dans notre app pourra être envisagée selon les accès disponibles. Booking propose cette possibilité via une API nécessitant un partenariat ; l'accès Airbnb relève de programmes partenaires et ne doit pas être présumé disponible. Sources : [accès Booking](https://developers.booking.com/demand/docs/getting-started/prerequisites), [programmes Airbnb](https://www.airbnb.com/help/article/3418).

## 5. Offres et comparaison complète

Les logements existants et disponibles aux bonnes dates sont examinés, ainsi que les offres externes.

Chaque offre enregistrée comporte : lien, logement, localisation disponible, dates, capacité, prix total, frais applicables, conditions d'annulation et date de vérification.

Le comparatif présente :

| Élément | Tägliche Fahrten | Unterkunft vor Ort |
|---|---|---|
| Hébergement | Aucun | Séjour et frais applicables |
| Grands trajets | Allers-retours quotidiens nécessaires | Anreise et Abreise |
| Trajets locaux | Selon la mission | Unterkunft ↔ Baustelle |
| Conduite | Total sur la période | Total sur la période |
| Coût | Total des déplacements | Logement + tous les déplacements nécessaires |

Les deux solutions utilisent la même règle de trajet approuvée : carburant ou indemnité kilométrique, sans double comptage.

Afficher séparément **l'écart financier prévisionnel** et **la charge de conduite**. Le responsable peut retenir une Unterkunft pour préserver le repos même si elle coûte légèrement plus cher.

Une demande de Tankgeld est un signal à vérifier ; son montant ne prouve pas que cette dépense est nécessaire.

## 6. Décision et réservation

La décision conserve la solution retenue, le budget, le motif, le responsable et la date.

Les étapes restent distinctes :

**Besoin confirmé → offre trouvée → solution choisie → réservation confirmée → séjour terminé.**

Une offre sélectionnée ne signifie pas que le logement est réservé. La confirmation doit couvrir les dates, les places et les conditions d'arrivée.

Les dates du séjour suivent les horaires réels. Cinq jours de travail ne correspondent pas automatiquement à cinq nuits.

Lorsque l'adresse exacte est indisponible, la distance et le temps de trajet restent estimés. Sur Airbnb, l'adresse complète devient accessible après confirmation de la réservation. Source : [informations Airbnb après réservation](https://www.airbnb.com/help/article/4116).

## 7. Liaison avec Kraftstoff

Kraftstoff intervient à deux moments :

- **Détection** : les demandes successives peuvent faire entrer une mission dans la liste des candidats.
- **Contrôle** : la Freigabe consulte la décision Unterkunft et son budget.

Pour une Unterkunft confirmée, le budget carburant distingue :

- **Anreise**.
- **Lokale Fahrten**.
- **Abreise**.

Chaque demande affiche les montants déjà autorisés et versés pour la mission. Un dépassement ou une demande incompatible avec le séjour déclenche une vérification.

Avant la publication du planning et la Freigabe du Tankgeld, les cas sélectionnés doivent avoir une décision ou une exception urgente justifiée, selon les droits existants.

Les missions sans besoin identifié continuent dans le parcours habituel.

## 8. Cas particuliers et suivi

Le concept doit couvrir :

- Les missions traversant plusieurs semaines.
- Plusieurs Baustellen proches appartenant au même séjour.
- Le départ depuis une Unterkunft actuelle.
- Les jours sans travail entre deux interventions.
- La Fahrgemeinschaft : carburant par véhicule et trajet, hébergement selon les personnes.
- Les logements déjà loués : distinguer coût attribué et dépenses supplémentaires.
- Les avances et justificatifs : une seule dépense.
- Les économies prévues et les économies réellement constatées.

Une demande conforme au budget ne relance pas tout le dossier. Une modification importante — chantier, dates, horaires, mobilité, indisponibilité du logement ou dépassement — entraîne une réévaluation ciblée avec historique.

## 9. Intégration dans l'existant

Le Wochenplan affiche un indicateur simple. Unterkunft présente les candidats et les actions à réaliser. Kraftstoff consulte la même décision.

Les informations sont partagées sans ressaisie, sans créer un dossier parallèle ou un deuxième calcul carburant.

Pour Claude, chaque élément doit être classé **« déjà couvert »**, **« à compléter »** ou **« ajout nécessaire »**, avec son point d'intégration. Les noms de vues et de statuts proposés doivent être rapprochés de ceux qui existent déjà.

**Le travail demandé à cette étape reste la consolidation du concept fonctionnel, sans programmation.**

## 10. Ajouts du 30 septembre 2026 au soir (Wortlaut 271)

le propriétaire a retenu deux des améliorations proposées après l'exécution du concept et demandé leur exécution.

### 10.1 La mémoire des bons logements

Quand un besoin d'Unterkunft se présente, les logements déjà utilisés près du chantier sont proposés en premier : d'abord ceux de la même Baustelle, puis ceux du même secteur (même code postal ou même région). Chaque proposition montre le nom, la source, le lien, le dernier prix par nuit connu, la date du dernier séjour et le nombre de séjours.

À la fin d'un séjour (étape « Aufenthalt beendet »), le responsable indique si le logement serait repris, avec une remarque. Un logement marqué « nicht wieder » n'est plus proposé. Reprendre une proposition remplit l'offre sans ressaisie ; le prix reste à vérifier, et la date de vérification le dit.

### 10.2 L'économie prévue contre l'économie réelle

Chaque décision garde sa prévision au moment où elle est prise : le coût de la route tous les jours, le coût avec l'Unterkunft (séjour plus un aller et un retour) et l'écart prévu.

Après le séjour, l'application compare cette prévision au Tank réellement payé pour la mission (les demandes versées sur la période) et au coût réel de l'Unterkunft (saisi à la fin du séjour, sinon le coût de l'offre). Elle affiche l'écart prévu, l'écart réel et la différence, pour chaque dossier et en bilan sur l'ensemble des séjours terminés.

Pour une décision « tägliche Fahrten », la comparaison porte sur le Tank prévu et le Tank payé.

Ce bilan sert à ajuster les seuils avec des faits. L'application montre les écarts ; elle ne modifie aucun seuil d'elle-même.
