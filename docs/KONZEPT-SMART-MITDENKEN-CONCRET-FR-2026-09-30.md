# Josan — Les sept dimensions, concept concret

Date : 30 septembre 2026.  
Statut : concept fonctionnel proposé.

**Chaque événement dans Josan ouvre un dossier de décision qui rassemble ses conséquences dans les autres modules, propose des solutions et permet de suivre leur résolution.** Une absence concerne le Wochenplan, mais aussi la confirmation, l’Unterkunft, la Fahrgemeinschaft et les documents. Un LN incomplet concerne la Sakra, le LN-Manager et éventuellement la facturation.

Ce concept s’appuie sur les modules présents dans le code : Planungsassistent, file de décision commune, Sakra-Mappe, LN-Dossier, Wirtschaft et Unterkunft-Entscheidung. **Les comportements décrits ci-dessous sont les extensions proposées. Les noms, montants et situations chiffrées sont fictifs.**

## 1. Zwilling : avant d’accepter un Auftrag, Josan montre le plan réalisable et ses conséquences

La Geschäftsführung reçoit une demande pour **Kandel, Auftrag A-9001, cinq vacations de nuit en KW 42**, avec, par vacation :

- une personne en fonction **150 SA** ;
- deux **100 SiPO** ;
- une **325 BÜP** ;
- le matériel défini dans l’Auftrag.

Dans la fiche Auftrag, elle clique sur **« Machbarkeit prüfen »**.

Josan prépare une simulation à partir du Wochenplan, des fonctions et pièces des personnes, des absences, du matériel, des logements et des données économiques disponibles.

L’écran montre :

| Point examiné | Résultat du scénario |
|---|---|
| SA | Couverture possible sur les cinq nuits avec deux personnes |
| SiPO | Couverture possible, mais une disponibilité reste à confirmer |
| BÜP | Mardi et mercredi non couverts |
| Matériel | Un équipement attendu est déjà affecté ailleurs |
| Unterkunft | Une offre existe ; réservation non confirmée |
| Wirtschaft | Comparatif possible avec les coûts renseignés |

Sous les deux nuits sans BÜP, l’app propose des solutions précises :

> **Option A :** déplacer une personne depuis un autre chantier. Cela découvre une vacation sur ce chantier.  
> **Option B :** demander une prestation externe pour les deux nuits. Prix encore manquant.  
> **Option C :** proposer au client une couverture limitée aux trois nuits réalisables.

Le changement de chantier se simule **avec son effet sur le chantier d’origine**. Josan ne présente pas une solution qui déplace simplement le problème hors de l’écran.

La Wirtschaft compare ensuite les options de déplacement et de logement :

| Hypothèses renseignées | Trajets quotidiens | Unterkunft |
|---|---:|---:|
| Recette prévisionnelle | 10 500 € | 10 500 € |
| Personnel, matériel et autres coûts hors mobilité | 6 800 € | 6 800 € |
| Déplacements | 1 800 € | 450 € |
| Hébergement pour les dates nécessaires | 0 € | 1 000 € |
| Résultat prévisionnel | **1 900 €** | **2 250 €** |

L’offre Unterkunft doit encore être confirmée. Le coût de prestation externe reste absent du calcul tant qu’il n’est pas renseigné.

La Geschäftsführung peut **enregistrer une variante**, demander les informations manquantes ou accepter l’Auftrag sous des conditions explicites. Le plan réel change seulement après la décision autorisée.

C’est l’extension du [simulateur Wirtschaft](../src/modules/statistik/wirtschaft.js) et de l’[Unterkunft-Entscheidung](../src/modules/unterkunft/entscheidung.js) à l’ensemble de l’Auftrag.

## 2. Vorschau : une pièce qui expire produit une proposition sur les vacations qu’elle affecte

Nous sommes le **30 septembre**. Une pièce obligatoire d’Adel expire le **11 octobre**. Adel est déjà prévu comme SA sur cinq vacations entre le 12 et le 16 octobre.

Dans Verwaltung, on voit l’échéance. Avec Vorschau, Josan en montre immédiatement la conséquence :

> **Adel — pièce valable jusqu’au 11.10.**  
> Cinq vacations SA en KW 42 sont concernées.  
> Le renouvellement n’est pas documenté.  
> Responsable : Verwaltung.  
> L’Einsatzleiter doit préparer une solution de remplacement si le renouvellement ne couvre pas ces dates.

Les actions proposées sont :

**« Examiner le renouvellement » · « Chercher des remplaçants pour ces cinq vacations » · « Ouvrir les affectations concernées »**

Dans le Wochenplan, ces mêmes vacations portent le même dossier de décision. Le Teamleiter et la Geschäftsführung voient sa progression, sans recevoir trois tâches différentes.

La Bedarfsprognose pousse ce raisonnement à l’échelle de la maison :

| KW 42 — vacations par fonction | Besoin confirmé | Capacité mobilisable | Déficit |
|---|---:|---:|---:|
| 150 SA | 12 | 10 | 2 |
| 325 BÜP | 18 | 12 | 6 |

Le déficit tient compte des dates des pièces, des absences et des autres affectations. Posséder six BÜP dans les Stammdaten ne signifie pas disposer de six BÜP sur chaque nuit.

Si la prochaine formation enregistrée se termine le 23 octobre, Josan écrit :

> « Cette formation peut améliorer la capacité à partir du 23.10. Elle ne couvre pas le déficit de KW 42. Pour cette semaine, examiner des personnes déjà qualifiées ou une prestation externe. »

L’app sépare ainsi **la solution pour le chantier proche** et **la décision de recrutement ou de formation pour les mois suivants**.

## 3. Josan-Assistent : une question ouvre une réponse calculée et le geste correspondant

L’Einsatzleiter écrit :

> « Wer kann am 2. Oktober von 22 bis 6 Uhr in Kandel die SA machen? »

Josan répond avec les candidats et les raisons :

| Personne | Situation examinée | Suite proposée |
|---|---|---|
| Adel | Fonction et pièces compatibles ; disponibilité déclarée ; aucun conflit relevé | Examiner le remplacement |
| Stefan | Vacation précédente terminant à 15 h ; intervalle de sept heures avant Kandel | Afficher l’avertissement de repos et la règle applicable |
| Ion | Pièce obligatoire échue à la date demandée | Ouvrir le manque documentaire |
| Malik | Fonction compatible ; disponibilité non renseignée | Demander sa disponibilité |

L’assistant ajoute :

> « Adel est le candidat proposé avec les données actuellement disponibles. Son trajet est estimé ; il reste à vérifier. Son affectation devra être confirmée selon le parcours habituel. »

Boutons : **« Voir pourquoi » · « Préparer le remplacement » · « Demander à Malik »**.

Le moteur de candidats existe dans le [Planungsassistent](../src/lib/planungsAssistent.js). L’extension consiste à rendre son résultat accessible par une question et à y raccorder les conséquences du remplacement.

Autre demande, côté LN-Manager :

> « Prépare les LN de Musterbahn pour la KW 40. »

Josan examine les dossiers dont la période de prestation chevauche cette semaine. Il présente, par exemple :

> « Trois dossiers concernés : un accepté, un retour à contrôler, un brouillon incomplet. Pour le brouillon, les heures réelles du mercredi restent à confirmer. »

Il ouvre les dossiers existants et prépare ce qui peut l’être. **Il ne crée pas un deuxième LN parce que le premier traverse deux KW.** Cette logique respecte le [LN-Dossier](../src/modules/ln/dossier.js), qui suit la période de prestation.

Sur le téléphone, la Sakra peut demander dans sa langue :

> « Qu’est-ce qui manque pour terminer ma vacation ? »

La réponse porte sur sa Schicht et ses droits : pièce attendue, signature à recueillir, retour à déposer, contact à appeler. Elle ne lui expose pas les coûts salariaux ou les informations privées des collègues.

## 4. Erfahrungsgedächtnis : les corrections de LN deviennent une prévention sur le prochain chantier

Sur les six derniers dossiers d’un client, quatre ont nécessité une correction pour une signature client manquante.

Lors de la préparation du prochain LN pour ce client, Josan affiche :

> « Sur les six derniers dossiers comparables, quatre retours concernaient la signature client. Le modèle applicable exige cette signature. Proposition : prévoir sa collecte avant le départ de la personne responsable. »

Le LN-Manager peut consulter les quatre retours et leurs motifs. Il peut aussi constater que le problème venait d’un interlocuteur client indisponible à la fin des nuits.

Le Teamleiter écrit alors une leçon :

> « Pour ces vacations, identifier avant le démarrage qui peut signer et à quel moment. Le contact de nuit n’est pas toujours le signataire attendu. »

Lors du prochain chantier comparable, cette leçon réapparaît **dans la préparation**, avec une action : **« Confirmer le contact pour la signature »**.

La mémoire sert aussi à l’Unterkunft :

> « Lors du précédent séjour, l’arrivée après 22 h n’était pas possible. Vérifier les conditions d’arrivée pour cette offre avant de la retenir. »

Ou au matériel :

> « Le dernier chantier comparable a nécessité un deuxième GSM-R, absent de la préparation initiale. Vérifier le besoin inscrit dans le nouvel Auftrag. »

Chaque suggestion ouvre son expérience source. Le droit, les qualifications exigées et les conditions financières restent issus des règles écrites.

## 5. Kompass : chaque rôle reçoit la partie du travail qu’il peut résoudre

Pour la même vacation de Kandel, voici ce que chacun voit :

| Rôle | Contenu concret de son compas |
|---|---|
| **Sakra** | Vacation 22–06 ; contacts ; consigne modifiée depuis sa dernière consultation ; Einweisung attendue ; matériel à vérifier ; LN à compléter |
| **Einsatzleiter** | Remplacement en préparation ; confirmation d’Adel attendue ; conséquence sur son trajet |
| **Materialverwaltung** | Équipement attendu pour cette Schicht, disponibilité et personne chargée de sa remise |
| **Unterkunft** | Changement d’occupant à examiner, dates et réservation concernées |
| **Fahrgemeinschaft** | Place et point de rendez-vous à réexaminer après le remplacement |
| **LN-Manager** | Brouillon affecté par le changement de personne ; retour et signatures attendus |
| **Lohn** | Écart d’heures réel à examiner lorsqu’il existe, avec ses justificatifs |
| **Geschäftsführung** | Arbitrages ou exceptions qui nécessitent effectivement son droit de décision |

À 21 h 35, la Sakra ouvre sa [Sakra-Mappe](../src/lib/sakra-mappe.js). En haut, elle lit :

> **Deux points restent ouverts avant la vacation :**  
> preuve d’Einweisung attendue ; remise du GSM-R non confirmée.

Elle clique sur le matériel et indique : **« Nicht erhalten »**.

Le responsable matériel reçoit une tâche contenant la Schicht, le lieu, l’équipement et la personne concernée. Si l’équipement appartient à une Fremdfirma selon les données du chantier, la tâche indique cette responsabilité ; l’app ne suppose pas que Josan doit le fournir.

Lorsque la remise est enregistrée, la Sakra voit la mise à jour. Le même dossier suit le manque et sa résolution dans les deux compas. La [file de décision commune](../src/lib/entscheidungen.js) fournit déjà le point d’appui pour cette continuité.

## 6. Handlungsketten : remplacer une personne sans oublier les cinq conséquences autour

Karim signale son absence pour la nuit du 2 octobre à Kandel. L’Einsatzleiter ouvre **« Ersatz vorbereiten »**.

Après sélection d’Adel, l’app présente la chaîne :

| Étape | Geste préparé | Validation ou résultat attendu |
|---|---|---|
| 1 | Remplacer Karim par Adel dans la vacation concernée | Décision de l’Einsatzleiter |
| 2 | Présenter la nouvelle vacation à Adel | Confirmation liée à cette affectation |
| 3 | Préparer les informations destinées aux personnes concernées | Envoi selon le canal et les droits autorisés |
| 4 | Réexaminer Einweisung et brouillons documentaires | Nouvelle version si nécessaire ; documents signés conservés |
| 5 | Réexaminer logement et Fahrgemeinschaft | Traitement par les responsables compétents |
| 6 | Préparer une information client si une règle applicable l’exige | Validation du profil habilité |

Le bouton **« Valider le remplacement et lancer la chaîne »** autorise les gestes relevant de l’Einsatzleiter. Les autres deviennent des étapes assignées avec leur contexte.

La confirmation de Karim ne passe pas à Adel. Les signatures existantes ne sont pas récupérées sur un document modifié. L’absence ne provoque pas une suppression automatique de droits de paie.

Si une étape échoue, l’écran reste précis :

> **Planning modifié. Confirmation d’Adel attendue. Nachricht non envoyée. Unterkunft à examiner.**

L’Einsatzleiter peut reprendre l’envoi sans recréer le remplacement.

Le dossier se termine lorsque les conditions annoncées sont réellement satisfaites. Un remplaçant inscrit au plan mais encore non confirmé reste visible comme tel.

La même logique s’applique à une fin de chantier : retours LN, matériel rendu, logement terminé, pièces manquantes et clôture à préparer.

## 7. Compliance-Radar : préparer un audit avec les preuves et les trous du dossier

Le Teamleiter lance **« Audit-Probe — A-9001 — période choisie »**.

Josan construit un examen documentaire :

| Point examiné | Résultat dans cet exemple |
|---|---|
| Prestations réalisées | Cinq Schichten constatées |
| Couverture LN | Quatre Schichten couvertes par des versions acceptées ; une reste ouverte |
| Qualifications à la date des prestations | Une pièce reçue tard : situation au moment de l’affectation à examiner |
| Einweisung | Une preuve non rattachée |
| Baustellenkontrolle | Un Mangel ouvert ; correction déclarée, efficacité non encore vérifiée |
| Historique | Décisions et versions disponibles pour les objets lus |

En cliquant sur « une Schicht reste ouverte », le Teamleiter arrive dans le LN concerné. En cliquant sur le Mangel, il arrive sur le constat et sa mesure corrective.

Il peut demander **« Nachweis-Paket vorbereiten »**. Le paquet contient les pièces disponibles, leurs versions et un bordereau des manques. Il n’obtient pas un dossier déclaré complet parce que l’export a réussi.

Pour la déclaration DB, la Geschäftsführung reçoit une proposition de texte appuyée sur ces preuves. Les processus encore prévus restent présentés comme des travaux en cours.

La boucle fermée vérifie ensuite des résultats observables :

- Adel a-t-il confirmé la nouvelle vacation ?
- La prestation a-t-elle été constatée comme réalisée ?
- La pièce renouvelée a-t-elle été reçue et vérifiée avant les affectations concernées ?
- Le LN corrigé a-t-il été accepté ?
- L’efficacité de la mesure corrective a-t-elle été contrôlée ?

L’app peut mesurer un délai de résolution ou une récidive. Elle garde séparée l’hypothèse selon laquelle une proposition aurait évité un problème.

## Les trois premiers parcours à construire

| Parcours | Résultat attendu pour l’usager |
|---|---|
| **Absence → remplacement → confirmation → logement et trajet → documents** | L’Einsatzleiter voit tout ce qui reste à terminer autour du remplacement |
| **Pièce arrivant à échéance → vacations affectées → renouvellement ou remplacement** | Verwaltung et Planung interviennent avant la première vacation concernée |
| **Prestation réalisée → LN attendu → retour → correction → acceptation** | Le LN-Manager sait exactement ce qui empêche de terminer le dossier |

Chacun de ces parcours fait travailler ensemble plusieurs dimensions. Leur achèvement se vérifie dans l’app : une vacation confirmée, une qualification valable pour les dates prévues, un dossier accepté avec ses preuves et sa trace.
