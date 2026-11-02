# JOSAN Cockpit : plan de démarrage et de Pflege par Abteilung

Version du 7 septembre 2026. Guide opérationnel en français ; les intitulés allemands permettent de retrouver les écrans.

## 1. Le but

Chaque service prend en charge ses données, ses paramétrages et leur mise à jour. « Pflegen » signifie vérifier, compléter, corriger puis maintenir ces informations, pas seulement les saisir une première fois.

- **Production : [JOSAN Cockpit](https://josan-cockpit.de/).** Uniquement les informations réelles et les opérations effectivement décidées.
- **Entraînement : [JOSAN Cockpit Staging](https://josan-app-staging.josan-cockpit.workers.dev/).** Essais avec des données fictives ou anonymisées ; pas de dossiers personnels réels pour s'exercer.
- Les comptes, données et réglages des deux environnements sont séparés. Un paramétrage essayé sur le staging doit être reporté volontairement en production par la personne autorisée.

Ce guide décrit les champs et parcours repérés dans l'application et son code. Il ne certifie pas que les données actuelles sont complètes ni que tous les scénarios métier ont été validés. Aucune donnée n'a été modifiée pour sa préparation.

**Répartition proposée :** les propriétaires métier ci-dessous sont à confirmer par la direction. Cette répartition ne change pas les droits d'accès de l'application. Si un champ est inaccessible, le service fournit les informations au responsable autorisé ; il n'utilise pas le compte d'un collègue.

## 2. Règles communes à tous les services

1. Vérifier l'adresse du site et utiliser son propre compte et le bon profil.
2. Rechercher la fiche existante avant de créer un Mitarbeiter, véhicule, article, chantier ou projet. Les listes conservées après la remise à zéro ne doivent pas être recréées.
3. Comparer les informations avec leur source réelle : collaborateur, commande client, contrat, inventaire physique, permis, justificatif ou facture.
4. Corriger les données dans leur module d'origine. Ne pas ressaisir ailleurs un coût ou un document déjà enregistré et rattachable.
5. Contrôler les liens : personne, véhicule, chantier, projet, date et période concernés.
6. Vérifier l'enregistrement : quitter le champ si nécessaire, utiliser « Speichern » lorsqu'il existe, puis rouvrir la fiche. Certains champs se sauvegardent dès la saisie ou à la sortie du champ.
7. Signaler ce qui manque avec un responsable et une échéance. Une valeur inconnue n'est pas un zéro ; une case vide peut appliquer un réglage par défaut.
8. Ne pas supprimer un historique, désactiver une règle ou déclarer une validation fictive pour faire disparaître une alerte.
9. Garder les documents médicaux et salariaux dans les espaces prévus pour eux, avec les accès appropriés ; pas dans les discussions générales.

**Indispensable** signifie nécessaire à l'activité concernée, même si l'écran ne bloque pas une case vide. **Si applicable** signifie que l'information doit être renseignée lorsqu'elle existe réellement. Les étoiles affichées par les formulaires restent leurs obligations techniques.

## 3. Ordre de préparation recommandé

| Étape | Travail à réaliser | Services principaux |
| --- | --- | --- |
| A | Désigner les responsables, vérifier les comptes, profils et droits ; décider de la période de démarrage | Geschäftsführung, Administrator, Teamleiter |
| B | Compléter les Mitarbeiter, adresses de départ, documents, qualifications, absences et paramètres de paie | Verwaltung, Mitarbeiter, Lohnbuchhaltung |
| C | Fiabiliser véhicules, permis, stocks, logements existants et paramètres de coût | Fuhrpark, Materialwirtschaft, Unterkunft, Kraftstoff, Statistiker |
| D | Définir clients, références, budgets, tarifs de vente et besoins commandés ; créer les vrais chantiers avec leurs adresses | Projektmanager, Einsatzleitung |
| E | Construire le planning et ses rattachements ; attribuer les logements, trajets et matériels nécessaires | Einsatzleitung, Unterkunft, Fahrgemeinschaft, Materialwirtschaft |
| F | Informer les équipes, recueillir les confirmations puis constater le travail effectivement réalisé | Einsatzleitung, Mitarbeiter, Sakra |
| G | Contrôler les LN, factures, dépenses, justificatifs et heures avant les validations financières | LN-Management, Kraftstoff, Verwaltung, Fuhrpark, Lohnbuchhaltung |
| H | Réconcilier les coûts et recettes ; traiter les écarts et suivre les actions restantes | Statistiker, Projektmanager, Teamleiter, Geschäftsführung |

Les étapes B et C peuvent avancer en parallèle. La liste des Baustellen se nourrit du planning : créer d'abord les vrais chantiers pour pouvoir ensuite les sélectionner dans les modules liés. Ne pas créer de faux chantiers pour remplir les écrans.

## 4. Adresses et références : la base commune

| Information | Où la maintenir | Responsable métier proposé | À contrôler |
| --- | --- | --- | --- |
| Adresse de départ du Mitarbeiter | `Stammdaten > Mitarbeiter > Startpunkt` ; le collaborateur peut aussi modifier `Profil > Startpunkt / Adresse` | Verwaltung, avec confirmation du Mitarbeiter | Rue, numéro, code postal, ville, pays si nécessaire ; point de départ réel |
| Nom et adresse du chantier | `Wochenplan`, fiche du chantier ; adresse générale également dans `Kraftstoff > Adressen` | Einsatzleitung ; Kraftstoff contrôle la cohérence des trajets | Nom stable, adresse précise, accès réel au site |
| Treffpunkt | Dans le jour/la mission du `Wochenplan` | Einsatzleitung | Lieu de rendez-vous exact, indications d'accès, horaire cohérent |
| Ansprechpartner | Dans le jour/la mission du `Wochenplan` | Einsatzleitung, avec le Projektmanager | Nom, téléphone joignable et e-mail lorsqu'il est disponible |
| Adresse du logement | `Unterkunft > Unterkünfte` | Unterkunft | Adresse complète et accès ; occupation valable aux bonnes dates |
| Départ et destination d'un covoiturage | `Fahrgemeinschaft` | Fahrgemeinschaft | Lieu de prise en charge, heure, destination, passagers |
| Itinéraire d'une demande carburant | `Kraftstoff`, demande/transaction concernée | Kraftstoff, avec le demandeur | Aller/retour, détours et leurs motifs, véhicule, chantier |
| Client, Projekt-Nr., A-Nr., Share-ID, SAP-Nr. | `Projekte & Nachträge` et références du `Wochenplan` | Projektmanager avec Einsatzleitung | Même référence partout ; Share-ID/SAP lorsque le dossier client, notamment FWD, les utilise |

### Checklist adresse

- [ ] Le nom du chantier n'est pas utilisé à la place de son adresse.
- [ ] Une adresse ne se limite pas à une ville ou à un surnom de chantier.
- [ ] Le Treffpunkt et l'adresse de calcul du trajet sont cohérents, même s'ils désignent deux lieux différents.
- [ ] Les adresses générales et les adresses propres aux fiches hebdomadaires ne se contredisent pas. Une adresse inscrite dans une fiche hebdomadaire peut prendre priorité sur l'adresse générale.
- [ ] L'outil « prüfen » et l'itinéraire sont contrôlés lorsqu'ils sont disponibles. « Nicht gefunden » demande une vérification humaine, pas une adresse inventée.
- [ ] Un changement de domicile, de logement, d'entrée de chantier ou de lieu de rendez-vous est transmis aux services concernés avant le prochain départ.
- [ ] Après modification, les distances/propositions affectées sont revérifiées ; ne pas présumer que tous les anciens calculs ont été actualisés.
- [ ] Si le planning propose `Adressen erfassen`, les adresses manquantes peuvent y être complétées. Le collage `Nom;Adresse` doit reprendre exactement les noms existants ; traiter chaque nom non reconnu.

Ne pas remplacer chaque semaine l'adresse habituelle du Mitarbeiter par celle d'un logement temporaire : enregistrer le logement et sa période d'occupation dans Unterkunft, puis vérifier le départ réellement retenu pour le trajet.

## 5. Verwaltung : dossiers Mitarbeiter et administration

**Écrans :** `Stammdaten`, `Dokumente & Scheine`, `Schulungen`, `Urlaub`, `Bestätigungen`, `Kosten`, `PSA & Kleidung`, `Medizin. Unterlagen`.

### Mise en place

1. **Vérifier chaque Mitarbeiter existant.** Nom et prénom exacts, absence de doublon, adresse de départ complète, téléphone avec indicatif, e-mail personnel correct, langue de l'application. Compléter Geburtstag si cette information est requise/communiquée ; ne pas inventer de date.
2. **Contrôler le compte avec l'Administrator.** La bonne personne doit être reliée à sa bonne fiche. La création/invitation du compte et la fiche Mitarbeiter sont deux opérations distinctes. Faire corriger les départs ou changements de rôle sans effacer les preuves d'activité.
3. **Définir les qualifications et documents.** Dans `Dokumente & Scheine`, vérifier les types de documents, leur catégorie, leurs avertissements avant échéance et leur caractère requis. Associer les fonctions réellement détenues à chaque personne.
4. **Compléter chaque dossier.** Collaborateur, type de document, fichier lisible, date d'émission, date d'expiration si le document en possède une et note utile. « Unbefristet » ne s'utilise que pour un document réellement sans échéance. Les pièces médicales vont dans le module médical dédié.
5. **Préparer les congés et absences.** Formulaire de congés utilisé par l'entreprise, droits annuels, report/solde justifié au démarrage, congés et absences déjà accordés. Réconcilier avec le contrat et la paie ; les valeurs standard de l'app ne remplacent pas ces sources.
6. **Renseigner les formations.** Thème, personnes concernées, dates de début/fin, coût, chantier lorsque le coût lui est directement lié, statut de paiement et note. Attention au champ Mitarbeiter vide lorsqu'il signifie « tous ».
7. **Préparer PSA & Kleidung.** Désignation, taille, unité, stock réel et seuil minimum. Pour les commandes : article, quantité, fournisseur, montant, date et statut réel de livraison.
8. **Saisir les frais administratifs réels.** Catégorie, désignation, montant, date, chantier ou répartition pertinente. Utiliser le véhicule existant pour les frais liés au parc et convenir avec Fuhrpark de qui saisit la dépense, une seule fois.

### Pflege et contrôle

- À chaque changement : téléphone/adresse, arrivée/départ, nouvelle qualification, renouvellement, congé, formation et livraison.
- Chaque jour : dossiers bloquants, demandes et documents en attente. Chaque semaine : échéances à venir et stocks PSA.
- Contrôler la règle documentaire avec la direction : « expirés seulement » ou « manquants et expirés ». Ne pas changer cette règle pour rendre les dossiers artificiellement verts.
- **Prêt lorsque :** les personnes à planifier sont identifiées, joignables, leurs adresses sont exploitables et leurs fonctions/documents/absences reflètent la réalité. Chaque dossier incomplet a une action attribuée.

**Transmettre :** disponibilité et blocages à Einsatzleitung ; données contractuelles et congés à Lohnbuchhaltung ; coûts documentés au Statistiker. Le contact d'urgence se renseigne dans le profil du Mitarbeiter, où l'accès est spécifique.

## 6. Projektmanager : clients, projets, commande et tarifs

**Écran :** `Projekte & Nachträge`.

### Mise en place

1. Rassembler les commandes et accords clients réellement en cours, avec les références et périodes officielles.
2. Créer/vérifier le projet : `Titel (Maßnahme)`, `Kunde`, `Projekt-Nr.`, `A-Nummern`, `Share-ID (FWD)` et `SAP-Nr. (FWD)` si applicables, dates de début/fin, budget client.
3. Préparer le catalogue de **prix de vente par client et fonction**. Ne pas confondre ces prix avec les salaires des Mitarbeiter.
4. Dans `Soll`, renseigner personnel prévu, exigences de la mission, heures prévues par fonction, prix propres au projet lorsqu'ils diffèrent du catalogue et matériel prévu avec les quantités.
5. Vérifier le rattachement des vrais chantiers au projet et les numéros du planning encore sans projet. Harmoniser les références avec Einsatzleitung avant la première transmission au LN-Management.
6. Enregistrer les véritables prestations supplémentaires dans les Nachträge : objet, quantité, unité, montant, justification, période/chantier et preuves disponibles. Le statut doit correspondre à la décision réelle, jamais à une recette espérée.

### Pflege et contrôle

- Mettre à jour les modifications de commande, périodes, budgets, tarifs et exigences lorsqu'elles sont décidées et justifiées.
- Examiner les écarts Soll/Ist. L'Ist proposé vient du planning ; toute correction manuelle proposée par l'écran doit être fondée sur une preuve, pas utilisée pour masquer un écart.
- **Prêt lorsque :** chaque projet actif possède ses références, un Soll exploitable, un budget et une base tarifaire validée ; ses chantiers sont correctement reliés.

**Transmettre :** besoins et références à Einsatzleitung ; périodes, prix et justificatifs au LN-Management ; budgets et recettes documentées au Statistiker.

## 7. Einsatzleitung : Baustellen, adresses et planning

**Écrans :** `Wochenplan`, `Cockpit`, `Bestätigungen`, `Durchführung`, `Abwesenheiten`, `Baustellen-Postfach`, `WhatsApp`.

### Mise en place

1. Créer la première **vraie** semaine de travail. Réutiliser les Mitarbeiter existants et les références convenues avec le Projektmanager.
2. Pour chaque Baustelle : nom clair et stable, adresse complète, client, A-Nr., Projekt-Nr. et références client complémentaires applicables. Vérifier le point d'accès au chantier.
3. Pour chaque jour/mission : date, horaire de début/fin, Treffpunkt, Ansprechpartner avec coordonnées, effectif, personnes nommées, fonction par personne, responsable Sakra lorsque requis et consignes particulières de sécurité.
4. Définir les besoins réels de matériel : désignation cohérente avec le catalogue, quantité, unité et lieu/jour d'utilisation. Ne pas compter du matériel défectueux comme disponible.
5. Vérifier les ressources avec les services concernés : conducteur/véhicule, personnes passagères, hébergement nécessaire et période d'occupation.
6. Contrôler avant transmission : doublons d'affectation, horaires qui se chevauchent, qualifications et absences, adresses manquantes, logements et véhicules indisponibles.
7. Envoyer les informations aux personnes réellement concernées et suivre leurs réponses dans `Bestätigungen`. Une réponse reçue sur WhatsApp doit être lue et enregistrée par le parcours prévu, pas supposée confirmée.

### Pflege et contrôle

- Actualiser immédiatement tout changement d'équipe, horaire, adresse, contact, véhicule, besoin matériel ou annulation.
- Après un changement important, vérifier les nouvelles confirmations et prévenir les services transport/logement/matériel.
- Après la mission, renseigner `Durchführung` conformément aux faits ; traiter les questions LN/paie et les écarts d'heures. **Confirmer sa présence avant la mission ne prouve pas sa réalisation après.**
- Une semaine copiée est une base à recontrôler : dates, personnes, disponibilités, lieux, contacts et références ne sont pas validés par la copie.
- **Prêt lorsque :** un Mitarbeiter peut lire sa mission et savoir quand, où, avec qui, dans quelle fonction, avec quel transport et quel matériel il doit intervenir ; les contrôles de ressources sont faits.

**Transmettre :** planning fiable à tous les services ; réalisation et réponses aux clarifications au LN-Management et à Lohnbuchhaltung.

## 8. Fuhrpark : véhicules, permis et affectations

**Écrans :** `Fahrzeugliste`, `Führerscheine`, `Auto ↔ Mitarbeiter`, `Übergabe-Protokolle`, `Fahrzeugpostfach`, `TÜV & Wartung`, `ADAC`, `Versicherung`, `Ereignisse`, `Kfz-Kosten`, `Fahrten je Fahrzeug`.

### Mise en place

1. Vérifier chaque véhicule conservé : immatriculation unique, désignation/modèle, catégorie/type proposé par le formulaire, statut réel, date TÜV, consommation propre si connue et note utile.
2. Compléter l'ADAC si le véhicule est couvert : couverture, numéro et échéance lorsqu'ils existent. Ne pas cocher une couverture supposée.
3. Compléter les assurances : véhicule, numéro, période, contribution/montants demandés par le formulaire et statut. Déposer les pièces réelles dans le dossier véhicule approprié.
4. Renseigner les permis des conducteurs : bon Mitarbeiter, numéro, catégorie, validité lorsqu'elle est applicable ; vérifier aussi l'information « voiture privée » lorsqu'elle concerne la personne.
5. Renseigner les affectations : conducteur actuel, véhicule, début et fin de période ou affectation réellement ouverte. Retirer/corriger les affectations devenues fausses via le parcours prévu.
6. Préparer les protocoles de remise : date/participants, kilométrage, état constaté, signature ou document papier numérisé. Générer les QR de production pour les véhicules concernés, sans réutiliser des étiquettes staging.
7. Reprendre les échéances et dépenses encore pertinentes : entretien, panne, accident, taxe, assurance, leasing. Pour chaque événement : véhicule, type, date, description et coût connu.

### Pflege et contrôle

- Mise à jour immédiate lors d'un changement de conducteur, d'une panne, d'une immobilisation ou d'un retour de l'atelier.
- Vérification régulière des échéances permis/TÜV/assurance/ADAC et des protocoles manquants.
- Une réparation déjà chiffrée dans `Ereignisse` ne doit pas être comptabilisée une seconde fois dans `Kfz-Kosten` ou Verwaltung.
- `Fahrten je Fahrzeug` sert à contrôler l'usage issu des sources de l'app ; ne pas créer des trajets fictifs pour le remplir.
- **Prêt lorsque :** chaque véhicule utilisé a une fiche correcte, un état connu, les documents nécessaires contrôlés et un conducteur admissible clairement identifié.

**Transmettre :** disponibilités à Einsatzleitung/Fahrgemeinschaft, consommations à Kraftstoff, dépenses documentées au Statistiker.

## 9. Materialwirtschaft : inventaire, Lagerbestand et QR

**Écrans :** `Material > Bestand & Radar`, `Material-QR > Artikel`, `Prüfung`, `Vorschläge`, `Journal`.

### Mise en place

1. Faire le rapprochement entre le stock physique et les articles déjà conservés. Ne pas ressaisir toute la liste sous de nouveaux noms.
2. Pour chaque article : `Bezeichnung`, `Kategorie`, `Gruppe`, `Einheit`, `Gesamtbestand`, `Mindestbestand`, `Wert € / Einheit`, `Standort im Lager` et `Lager` (chantier ou bureau/inventaire entreprise).
3. Distinguer le total possédé du matériel dehors, défectueux et réellement disponible. Toute différence de reprise doit être expliquée ; ne pas faire disparaître un écart par un mouvement fictif.
4. Configurer les catégories suivies par QR individuel et le nombre d'unités lorsqu'il est applicable. Imprimer les QR de **production**, les associer au bon article/à la bonne unité et les poser sur le bon équipement.
5. Avant chaque sortie réelle : chantier issu du planning, quantité, mode de remise, destinataire, état et note utile. Documenter le motif si le destinataire n'est pas planifié sur ce chantier. Ajouter la photo de dépôt lorsque ce mode l'exige.
6. Pour les retours : chantier d'origine, quantité, état, photo demandée et observation. Le contrôle du gestionnaire doit correspondre au matériel effectivement reçu.

### Pflege et contrôle

- Enregistrer les vraies sorties, remises, transferts, retours, défauts et approvisionnements au moment de l'opération.
- Examiner `Bestand & Radar`, `Prüfung` et `Vorschläge` chaque jour d'activité. Une proposition du système reste à vérifier.
- Maintenir seuils, valeurs et emplacements quand ils changent ; coordonner les articles PSA avec Verwaltung pour éviter deux stocks incompatibles du même objet.
- **Prêt lorsque :** le stock de départ est réconcilié, les articles sont identifiables, les seuils sont décidés et une lecture de QR ouvre le bon article dans le bon environnement, sans mouvement de test en production.

**Transmettre :** disponibilité/manques à Einsatzleitung ; détenteurs et consignes aux Mitarbeiter ; valeurs et coûts documentés au Statistiker.

## 10. Unterkunft : logements, occupants, contrats et paiements

**Écrans :** `Unterkunft > Unterkünfte`, `Baustellen`, `Verträge & Zahlungen`, `Übersicht`.

### Mise en place

1. Pour chaque logement réel : nom, type, **adresse complète**, chantier de référence, distance vérifiée, nombre de places, montant mensuel, dates du contrat, propriétaire, contact téléphone/e-mail et remarques utiles.
2. Renseigner le contrat détaillé : logement, partenaire contractuel, début/fin, loyer, charges, caution, cycle et préavis en jours. Faire concorder ces informations avec la fiche logement.
3. Régler les alertes : niveau d'éloignement déclenchant le besoin, seuil de sous-occupation, nombre de jours d'alerte avant échéance du contrat. Ces valeurs se décident, elles ne se devinent pas.
4. Affecter les occupants réels : bon Mitarbeiter, dates de début/fin, lit si suivi. Sélectionner la personne existante lorsqu'elle est disponible dans la liste, plutôt que créer une variante orthographique.
5. Dans l'onglet Baustellen, contrôler logement/chantier/période, effectif prévu et réellement hébergé. Une affectation collective et les noms des occupants doivent raconter la même situation.
6. Reprendre les paiements réels par mois/période avec montant et justificatif disponible. Ne pas marquer un loyer payé simplement parce que le contrat est saisi.

### Pflege et contrôle

- Mettre à jour les arrivées/départs, prolongations, changements de chantier, capacité, résiliations et paiements.
- Vérifier chaque semaine les places libres, la sous-occupation et les échéances ; un logement vide peut continuer à coûter.
- **Prêt lorsque :** chaque personne à héberger dispose d'une place aux bonnes dates, la capacité est respectée, l'adresse est utilisable et les engagements locatifs sont renseignés.

**Transmettre :** adresses/périodes à Fahrgemeinschaft et Einsatzleitung ; besoins de trajet à Kraftstoff ; engagements et paiements au Statistiker.

## 11. Fahrgemeinschaft : organiser les trajets

**Écran :** `Fahrgemeinschaft`, avec consultation du planning, des logements et du parc.

### Mise en place

1. Vérifier les trois sources avant toute proposition : planning réel, adresses de départ/logements et véhicules/conducteurs disponibles.
2. Pour chaque trajet : jour, chantier cible, conducteur, véhicule, capacité de places du trajet, heure de départ, **adresse de départ précise** et adresse de destination lorsque différente de celle du chantier.
3. Renseigner les passagers réels et leur point de prise en charge. Contrôler que chacun peut arriver à temps et n'est pas affecté à deux trajets incompatibles.
4. Examiner les propositions de regroupement ; confirmer seulement les trajets effectivement convenus. Motiver les refus et le recours à un véhicule supplémentaire lorsque l'écran le demande.
5. Vérifier que le groupe annoncé correspond au départ réel : conducteur, passagers, lieu et horaire.

### Pflege et contrôle

- Revoir les trajets après un changement de planning, d'adresse, de logement, de véhicule ou d'absence.
- Faire corriger une donnée erronée dans son module d'origine avant de forcer un résultat dans le trajet.
- **Prêt lorsque :** chaque personne concernée sait avec qui elle part, dans quel véhicule, d'où et à quelle heure ; la capacité et les conditions d'utilisation sont contrôlées.

**Transmettre :** groupes et exceptions à Einsatzleitung ; conducteurs/véhicules à Fuhrpark ; itinéraires réels à Kraftstoff.

## 12. Kraftstoff : paramètres, adresses, demandes et justificatifs

**Écrans :** `Kraftstoff`, `Adressen`, demandes, justificatifs/comptes, affectations, remboursements et rapports ; consultation du parc.

### Mise en place

1. Vérifier les paramètres avec Fuhrpark : consommation de référence voiture/bus, consommation propre des véhicules, prix du litre et budget mensuel si utilisé. Faire modifier les paramètres globaux par un profil autorisé lorsque nécessaire.
2. Contrôler la complétude des **Startadressen des Mitarbeiter** et des **Baustellen-Adressen**. Comparer l'adresse générale et la fiche du planning ; faire corriger les contradictions avec Einsatzleitung.
3. Vérifier les trajets avec les logements et covoiturages réels. Un manque d'adresse n'est pas une distance nulle.
4. Pour chaque vraie demande : demandeur, date, chantier/mission ou motif du trajet particulier, véhicule, départ, destination, aller/retour, détours et leurs motifs, pièces justificatives disponibles.
5. Vérifier le montant proposé avant de fixer le montant accordé et sa justification. Enregistrer les opérations de versement/remboursement selon ce qui a réellement eu lieu.
6. Contrôler les reçus sur leur image : montant réel, date, transaction et personne concernées. La lecture automatique reste une aide. Rattacher les coûts au bon chantier ou au traitement justifié d'un trajet particulier.

### Pflege et contrôle

- Suivre les demandes ouvertes, justificatifs manquants, écarts et remboursements à chaque journée d'activité.
- Réconcilier les soldes et périodes ; ne pas reprendre un solde ancien non justifié par un faux reçu ou une fausse demande.
- Éviter le double traitement d'un reçu déjà reçu par le LN-Management ou le Datencenter.
- Les compensations touchant la paie doivent suivre le circuit de décision autorisé, avec Lohnbuchhaltung ; ne pas les improviser pour équilibrer un écran.
- **Prêt lorsque :** paramètres et itinéraires sont cohérents ; les transactions reprises sont réelles, justifiées et attribuables, avec une liste explicite des pièces encore attendues.

## 13. LN-Management : preuves de travail et factures

**Écrans :** `Leistungsnachweise`, contrôles, périodes sans LN, factures/rapprochement et `Datencenter`.

### Mise en place

1. Contrôler la base reçue d'Einsatzleitung : nom de chantier, client, A-Nr./Projekt-Nr., période, jours, horaires, effectifs, Sakra et interlocuteur client.
2. Définir le `Leistungszeitraum` réellement couvert par chaque LN. Ne pas appliquer une période globale à des chantiers différents sans vérifier sa portée.
3. Classer chaque document réel : type, chantier, période, provenance/déposant, fichier lisible. Rechercher d'abord un document déjà présent dans le Datencenter.
4. Comparer le LN avec la prestation : dates, heures, personnes, fonctions, références et signatures/validations attendues dans le dossier. Accepter seulement après lecture ; sinon indiquer précisément la correction demandée.
5. Pour les factures déjà émises : contrôler numéro, client, montant, date/période, références et statut documenté dans la source de facturation. Rattacher par chantier, A-Nr. ou période selon le dossier ; vérifier la répartition d'une facture multi-chantiers.
6. Traiter les avoirs, annulations et compléments avec leurs preuves. Une prestation acceptée, une facture émise et une facture payée sont trois états distincts.

### Pflege et contrôle

- Suivre les manques, refus et relances ; envoyer les questions sur la prestation à Einsatzleitung via le circuit de clarification.
- Ne pas déposer de fausses pièces pour remplir les indicateurs LN/RE. Ne pas effacer les originaux avec les outils de stockage pendant le démarrage.
- **Prêt lorsque :** les chantiers de la période sont correctement identifiés ; chaque pièce reçue est rattachée et contrôlée, chaque pièce manquante a un interlocuteur et une relance.

**Transmettre :** couverture réelle des prestations et factures rattachées au Statistiker ; points d'activité litigieux à Einsatzleitung/Projektmanager.

## 14. Lohnbuchhaltung : contrats, salaires et conditions

**Écrans :** `Stundenlöhne`, `Lohn (automatisch) > Konditionen`, `Nachweis`, `Büro`, `Abzüge`, `Klärung`, `Lohn-Monat`, `Lohnabrechnungen`.

### Mise en place

1. Pour chaque Mitarbeiter : contrat correct, volume contractuel associé, Steuerklasse lorsqu'elle est connue et nécessaire, salaire horaire de base individuel, suppléments personnels par fonction et éventuels taux finaux propres à certaines fonctions.
2. Vérifier les volumes mensuels par type de contrat et les valeurs de départ des Funktionszusätze. **Champ vide peut signifier héritage du standard ; taux final saisi et supplément ne sont pas la même chose.**
3. Contrôler les majorations et conditions applicables : nuit, dimanche, jour férié, règles concernées d'heures supplémentaires/Nachweis, pauses, arrondis, heures retenues, traitement des annulations et absences par type de contrat.
4. Décider du paramétrage VMA lorsqu'il est utilisé : mode prévu par l'écran, taux, seuil et date d'effet. Faire valider les règles de rémunération selon les accords de l'entreprise et les obligations applicables ; les réglages par défaut de l'app ne constituent pas une validation de paie.
5. Renseigner les soldes initiaux réellement justifiés, notamment `AZK Vormonat` dans Nachweis pour la bonne personne et le bon mois. Vérifier les suivis chantier/bureau concernés ; ne pas remettre les compteurs à zéro par commodité.
6. Reprendre uniquement les vraies heures de bureau, avances et corrections encore pertinentes, avec date, personne, montant/heures, note et preuve. Les heures de bureau attendent le contrôle/validation prévu.
7. Contrôler un calcul connu à partir de pièces réelles avant la première clôture. Traiter les confirmations, réalisations et clarifications manquantes avec Einsatzleitung, et les problèmes de dossier avec Verwaltung.

### Pflege et contrôle

- Mettre à jour tout changement contractuel ou salarial validé ; vérifier sa portée et son effet sur les périodes calculées.
- Ne pas modifier les règles pour obtenir un montant souhaité sans justification. Réconcilier d'abord heures, pauses, fonctions, taux et absences.
- Les bulletins se déposent sur le **bon Mitarbeiter et le bon mois** ; exports et validations financières ne se font qu'après contrôle.
- **Prêt lorsque :** les personnes concernées ont un contrat, des taux et des soldes de départ justifiés ; les règles sont validées et un calcul de référence est réconcilié avant toute validation finale.

## 15. Statistiker : modèle de coûts et qualité des résultats

**Écrans :** `Kostenmodell`, `Kosten-Zuordnung`, `Kosten & Erlöse`, `Rentabilität je Baustelle`, `Defizit-Analyse`.

### Mise en place

1. Définir avec la direction les catégories de coûts, les objectifs/seuils de marge utilisés et les règles de répartition pertinentes.
2. Pour chaque coût complémentaire non saisi par un autre service : catégorie, désignation, nature, montant fixe ou taux, date/période, chantier, mode de répartition et rythme s'il est récurrent.
3. Contrôler les coûts arrivant de la paie, du carburant, du parc, du matériel, des logements et de Verwaltung. Ne pas recréer ces coûts dans `Kostenmodell`.
4. Paramétrer la règle générale par nature puis traiter les exceptions : affectation directe, répartition selon l'option disponible et la justification métier. Lire les propositions avant validation.
5. Vérifier les recettes avec Projektmanager et LN-Management : tarifs, commande, prestations couvertes, factures, avoirs et paiements. Ne pas assimiler un budget ou un Nachtrag en attente à un encaissement.
6. Réconcilier les totaux de la période avec les sources. Documenter les montants non affectés, incertains ou encore provisoires.

### Pflege et contrôle

- Contrôler chaque semaine coûts non affectés, doublons, périodes incohérentes, recettes manquantes et données insuffisantes.
- Les chiffres de rentabilité sont des résultats à contrôler, pas des champs à « remplir pour faire vert ».
- **Prêt lorsque :** chaque poste a une source et une règle compréhensibles ; les résultats expliquent leurs données manquantes et les chiffres présentés à la direction sont réconciliés.

## 16. Teamleiter : organiser et vérifier la préparation

**Écrans :** `Koordination`, `Alle Aufgaben`, `Ziele`, `Überwachung`, `Verlauf`.

1. Créer une tâche de préparation par Abteilung : responsable/profil, titre précis, données attendues, priorité et échéance convenue.
2. Définir un critère vérifiable : « toutes les personnes de la première semaine ont une adresse complète » plutôt que « s'occuper des adresses ».
3. Suivre les dépendances. Une tâche transport bloquée par une adresse manquante doit revenir au propriétaire de cette adresse.
4. Contrôler les résultats dans les modules : rouvrir les fiches, vérifier les périodes, rattachements et pièces, puis demander correction si nécessaire.
5. Traiter les escalades et questions ouvertes ; garder un nom, une prochaine action et une échéance sur chaque blocage.
6. Faire le point avec la direction à la cadence convenue et distinguer préparé, vérifié et réellement utilisé.

**Prêt lorsque :** chaque service a un responsable, un périmètre et une échéance ; les données bloquantes du premier planning sont identifiées et les tâches ne sont closes qu'après contrôle dans l'app.

## 17. Geschäftsführung : décisions communes et validation

**Écrans :** `Zahlen-Cockpit`, `Berichte`, coordination et paramétrages accessibles selon les droits.

1. Désigner le responsable et le remplaçant de chaque service ; approuver la répartition des données communes.
2. Fixer la période de démarrage et ce qui doit être repris : soldes/engagements en cours et données nécessaires, sans recréer un historique fictif après la remise à zéro.
3. Valider les paramètres à impact collectif avec les responsables : paie/pauses, règle documentaire, budgets, prix de vente, objectifs de marge, règles de coûts et alertes logement.
4. Décider du circuit de contrôle : qui prépare, qui vérifie, qui approuve et qui enregistre l'exécution/paiement.
5. Contrôler les rapports avec leurs données manquantes et arbitrer les vrais blocages ; un tableau vide ou un voyant vert isolé ne démontre pas que le service est prêt.

**Prêt lorsque :** responsabilités et règles communes sont décidées, les paramètres sensibles sont relus et le démarrage repose sur des données réelles contrôlées.

## 18. Administrator : comptes et socle technique

**Écrans :** `Mein Konto` pour les accès Disposition, `Stammdaten > Mitarbeiter` pour les invitations concernées, `Stammdaten > Schreibrechte`, `System-Health`, `Speicher`.

1. Vérifier les comptes réels, leur activation, le rattachement au bon Mitarbeiter et les rôles de chaque responsable. Retirer les droits devenus inutiles par les fonctions prévues, sans confondre retrait d'accès et suppression du dossier métier.
2. Faire vérifier l'accès à chaque espace par son propriétaire. Ne pas distribuer l'accès administrateur pour pallier un profil mal affecté.
3. Vérifier la matrice de droits avec les personnes autorisées à la régler ; limiter les documents médicaux/salariaux aux circuits correspondants.
4. Renseigner les paramètres généraux validés par les services : contact de direction pour les rapports WhatsApp, paramètres carburant, objectifs horaires et règles communes. Les liens sociaux sont complémentaires, pas bloquants pour le démarrage.
5. Contrôler la synchronisation, l'accès aux documents, les alertes techniques et la distinction production/staging. Ne pas confondre cache local du navigateur et stockage serveur.
6. Prévoir une sauvegarde/récupération vérifiée avant une reprise ou une modification importante. Aucun Werksreset ni nettoyage massif dans ce plan.

**Prêt lorsque :** les responsables accèdent au bon environnement avec les bons droits, leurs modifications se retrouvent après réouverture et les problèmes techniques bloquants sont traités ou explicitement signalés.

## 19. Mitarbeiter et Sakra : données personnelles et retours terrain

### Chaque Mitarbeiter

1. Se connecter avec son compte de production et vérifier son identité ; signaler immédiatement une mauvaise fiche.
2. Dans `Profil`, compléter/vérifier **Startpunkt / Adresse**, téléphone, langue, Geburtstag si demandé et communiqué, contact d'urgence (nom et téléphone) et disponibilités.
3. Fournir les qualifications/documents demandés par Verwaltung. Une disponibilité déclarée ne remplace pas une demande de congé ou une absence justifiée.
4. Lire son planning, vérifier chantier/adresse/Treffpunkt/horaire/fonction/transport et répondre aux confirmations.
5. Déclarer les heures et faits réels, besoins, incidents et justificatifs par les parcours prévus ; signaler les erreurs plutôt que créer une deuxième identité.
6. Pour le matériel et les véhicules : ne confirmer que ce qui a été effectivement reçu/rendu, avec les photos, états ou signatures demandés.

### En plus pour le Sakra désigné

1. Vérifier le chantier, la période, les personnes, fonctions et heures réellement concernés par le LN.
2. Déposer un document lisible ou utiliser la saisie numérique prévue lorsque cette modalité convient au dossier réel.
3. Suivre les refus et clarifications du LN-Management et fournir la correction demandée.

**Prêt lorsque :** la personne se connecte sur sa bonne fiche, ses coordonnées sont correctes et elle sait consulter/répondre à sa première vraie mission. L'entraînement préalable aux manipulations se fait sur le staging.

## 20. Quand peut-on dire qu'une Abteilung est prête ?

Cette checklist est un suivi organisationnel proposé ; elle ne modifie pas automatiquement les couleurs de l'application.

- [ ] Le responsable et le remplaçant sont identifiés.
- [ ] Le bon profil donne accès aux écrans nécessaires.
- [ ] Les fiches existantes ont été contrôlées avant tout ajout.
- [ ] Les données indispensables à la première période d'activité sont complètes.
- [ ] Les adresses, personnes, chantiers, projets et périodes se correspondent.
- [ ] Les paramètres sensibles ont été validés par le responsable compétent.
- [ ] Les données et pièces se retrouvent après enregistrement/réouverture.
- [ ] Les informations attendues par les autres services sont disponibles dans leurs écrans.
- [ ] Les anomalies restantes ont une action, un responsable et une échéance ; aucune donnée fictive ne les masque.
- [ ] Le résultat a été relu dans l'application par le Teamleiter ou le vérificateur désigné.

**Ne pas déclarer « prêt pour l'activité concernée » tant qu'une donnée bloquante manque.** Les informations complémentaires non bloquantes peuvent rester en suivi, explicitement nommées.

### Tableau de suivi à utiliser

| Abteilung | Responsable / remplaçant | À compléter | Bloquant pour | Échéance convenue | Contrôlé par / date | État |
| --- | --- | --- | --- | --- | --- | --- |
| Verwaltung | À désigner | À relever | Personnel / planning | À fixer | À renseigner | À démarrer |
| Projektmanager | À désigner | À relever | Planning / LN / recettes | À fixer | À renseigner | À démarrer |
| Einsatzleitung | À désigner | À relever | Première semaine | À fixer | À renseigner | À démarrer |
| Fuhrpark | À désigner | À relever | Conducteurs / transport | À fixer | À renseigner | À démarrer |
| Materialwirtschaft | À désigner | À relever | Disponibilité matériel | À fixer | À renseigner | À démarrer |
| Unterkunft | À désigner | À relever | Hébergement / départs | À fixer | À renseigner | À démarrer |
| Fahrgemeinschaft | À désigner | À relever | Trajets | À fixer | À renseigner | À démarrer |
| Kraftstoff | À désigner | À relever | Trajets / frais | À fixer | À renseigner | À démarrer |
| LN-Management | À désigner | À relever | Preuves / factures | À fixer | À renseigner | À démarrer |
| Lohnbuchhaltung | À désigner | À relever | Calcul / paie | À fixer | À renseigner | À démarrer |
| Statistiker | À désigner | À relever | Coûts / recettes | À fixer | À renseigner | À démarrer |
| Teamleiter | À désigner | À relever | Coordination | À fixer | À renseigner | À démarrer |
| Geschäftsführung | À désigner | À relever | Arbitrages | À fixer | À renseigner | À démarrer |
| Administrator | À désigner | À relever | Accès / technique | À fixer | À renseigner | À démarrer |

### Message de retour par service

```text
Abteilung :
Responsable :
Période préparée :
Données complétées et vérifiées :
Paramétrages effectués et validés :
Informations encore manquantes :
Blocage pour un autre service :
Prochaine action / responsable / échéance :
Contrôlé dans l'application par :
État : à démarrer / en cours / bloqué / prêt et contrôlé
```

## 21. Base de préparation du guide

Guide rapproché du code actuel, et non recopié à l'identique des notices plus anciennes. En particulier, les droits configurables, les champs de l'Ist projet et les paramètres de paie doivent être lus dans leurs écrans actuels.

- `src/lib/roles.js` : noms des profils, accès aux vues et droits par domaine.
- `src/legacy/App.jsx` : Stammdaten, Mitarbeiter, planning, coordonnées, adresses carburant, inventaire, salaires horaires et profil personnel.
- `src/modules/einsatzsteuerung/components/AdressenErfassen.jsx` : saisie groupée des adresses manquantes.
- `src/modules/verwaltung/components/VerwaltungBereich.jsx` : documents, qualifications, formations, frais et PSA.
- `src/modules/fuhrpark/components/FuhrparkBereich.jsx` : véhicules, permis, affectations, assurances et coûts.
- `src/modules/material/components/MaterialAktionSheet.jsx` et `MaterialVerfolgung.jsx` : sorties, retours, destinataires et QR.
- `src/modules/unterkunft/components/UnterkunftHaeuser.jsx`, `UnterkunftVertraege.jsx`, `UnterkunftZuordnungen.jsx` : logements, contrats, règles et affectations.
- `src/modules/fahrgemeinschaft/components/FahrgemeinschaftBereich.jsx` : trajets, horaires, adresses et capacités.
- `src/modules/projekte/components/ProjekteBereich.jsx` : références client, catalogue, budget et Soll/Ist.
- `src/modules/ln/components/LnManagementView.jsx` et `RechnungAbgleich.jsx` : périodes LN et rapprochement des factures.
- `src/modules/lohn/components/LohnBereich.jsx` et `NachweisTab.jsx` : conditions, rémunération et soldes AZK.
- `scripts/handbuch/inhalt/` : procédures et relations entre services, utilisées comme contexte et recoupées pour les champs détaillés.

Les montants, taux, durées, responsables et échéances propres à l'entreprise ne sont pas inventés dans ce document : ils doivent venir des sources réelles et des décisions autorisées.
