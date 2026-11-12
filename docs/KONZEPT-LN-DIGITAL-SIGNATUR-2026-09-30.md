# KONZEPT — LN digital : le dossier vivant de la prestation

Version de concept du 30.09.2026, enrichie à la demande de le propriétaire : « améliore ce concept… rends-le dans une autre dimension ».

**Chaque Leistungsnachweis porte la prestation, sa version, ses responsables et ses preuves. À chaque instant, le Cockpit indique ce qui est établi, ce qui manque et la prochaine action utile.**

Le manager prépare et libère. Le terrain présente et fait signer. Le client voit ce qu'il atteste. Le dossier revient avec ses preuves, se retrouve dans les deux Postfächer et peut être contrôlé avant la suite du traitement.

Ce document enrichit le concept ; il ne déclare aucune nouvelle fonction livrée. Les exigences acquises, les constats du code et les propositions sont distingués dans la section 13. Il ne lance ni développement ni déploiement.

## 1. Le contrat de départ

Les exigences de [ANFORDERUNGEN-WORTLAUT.md](ANFORDERUNGEN-WORTLAUT.md), clauses 260 et 263, restent la base :

- préparation depuis le Wochenplan ; correction manuelle de toutes les informations avant l'envoi ; aperçu du PDF ; réception dans le profil, partage WhatsApp et téléchargement ;
- signature du Bauüberwacher au n° 12 sur InfraGO, FWD et FSG ; signature propre de la Sakra dans « Sachlich richtig durch SAKRA » sur InfraGO seulement ;
- retour du PDF au Leistungsnachweis-Manager ; papier imprimé, signé et déposé en retour à chaque étape où il est nécessaire ;
- aucune signature fabriquée ; contenu figé dès la première signature ; correction par version neuve sans reprise des signatures.

Les clauses 266 et 267 donnent la destination du dossier : [Leistungsnachweis-Postfach](KONZEPT-LEISTUNGSNACHWEIS-POSTFACH-2026-09-30.md) et [Datencenter](KONZEPT-DATENCENTER-2026-09-30.md). Le LN possède une identité commune ; les écrans du manager, de la Sakra et du chantier pointent dessus, selon leurs droits.

## 2. La promesse pour chacun

| Personne | Ce qu'elle trouve immédiatement | Son geste principal |
| --- | --- | --- |
| LN-Manager | Les LN à corriger, à envoyer, bloqués et revenus ; la raison de chaque blocage | Corriger, libérer ou contrôler le retour |
| Sakra / receveur autorisé | Le bon LN pour sa mission, sa version et les signatures attendues | Ouvrir et présenter au Bauüberwacher |
| Bauüberwacher | Le chantier, la période, le contenu complet et la zone qu'il signe | Lire, signer ou demander une correction |
| Einsatzleitung | La zone de contrôle interne FWD/FSG qui lui revient | Contrôler et signer depuis son compte |
| Gestion / direction | Les dossiers complets et ceux qui attendent une action identifiée | Traiter les exceptions et suivre les délais |

Une carte de LN répond à cinq questions : **quel chantier, quelle période, quelle version, qui doit agir, pourquoi ?** Son action principale change avec la situation : « Prüfen », « Senden », « Bauüberwacher unterschreiben lassen », « Rückgabe prüfen ».

Le statut affiché donne une phrase utile : « Client signé — contrôle interne manquant » ou « Papier reçu — page 2 manquante ». Le nombre de signatures seul ne suffit pas à expliquer un dossier.

## 3. Le parcours complet

### 3.1 Préparer un LN dont les sources restent visibles

La préparation reprend le Kunde et son modèle InfraGO/FWD/FSG, la Baustelle, le Leistungszeitraum, les Schichten, les personnes « abgerechnet als », les fonctions, les heures connues, le matériel et son statut par jour. Le statut saisi au plan prime sur la déduction prévue par la clause 262 ; toute valeur déduite reste identifiable comme telle.

Chaque valeur distingue les couches `plan`, `befund` et `beleg`. Une heure planifiée prépare le LN ; elle ne prouve pas la durée réalisée. Une donnée absente porte « zu ergänzen », avec le motif du manque. Zéro, vide et inconnu restent trois situations différentes.

À l'ouverture, le manager trouve une synthèse : champs obligatoires manquants, incohérences observables, différences déjà signalées par le terrain et signatures requises par le modèle. Une règle de cohérence explique son calcul et son champ concerné ; elle ne corrige aucune valeur en silence.

### 3.2 Corriger avec un atelier de contrôle

Sur ordinateur, le manager travaille avec le PDF et l'éditeur côte à côte. Cliquer une cellule dans l'éditeur met en évidence sa destination dans le PDF. Sur mobile, il passe entre le résumé, les cellules et l'aperçu sans perdre sa position.

Tous les champs de tête, les cellules de chaque feuille et la table du matériel restent modifiables avant l'envoi. Une correction conserve la valeur précédente, la nouvelle valeur, la couche, l'origine `ln-manager`, l'auteur et la date. Un motif est obligatoire pour une modification de personne, fonction, temps, quantité ou statut matériel ; un motif commun peut couvrir un ensemble de cellules explicitement sélectionnées.

Le manager voit le changement exact : « pause prévue → pause corrigée », avec sa source et son motif. Le Wochenplan d'origine reste consultable. Une correction du LN ne réécrit pas automatiquement le plan ou la paie.

Le terrain peut signaler « Angaben stimmen nicht » et nommer les cellules concernées. Le manager tranche la correction ; le receveur conserve ses droits de réception et de signature.

### 3.3 Libérer une version pour signature

Le geste proposé **« Zur Unterschrift freigeben »** vérifie :

1. les champs obligatoires et les correspondances de fonctions du modèle ;
2. la mesure du PDF : pages, débordements, continuation et emplacements des signatures ;
3. les destinataires et les personnes autorisées pour chaque zone ;
4. la présence d'un parcours papier pour les obligations qui restent manuscrites.

Le manager voit le PDF complet avant de confirmer. La libération identifie l'auteur, la date, la version et le PDF contrôlé. Une modification ultérieure du brouillon retire cette libération.

**Proposition de protection supplémentaire : dès qu'une version est envoyée, son contenu distribué est conservé.** Toute correction après cet envoi produit une version suivante, même sans signature. Les destinataires voient quelle version remplace laquelle ; un PDF déjà transmis reste retrouvable tel qu'il est parti.

Le libellé proposé est « Bereit zur Unterschrift ». Il représente une libération réelle du manager ; il n'ajoute pas encore un état à la base existante.

### 3.4 Distribuer et confier la prochaine action

Le manager choisit un responsable de collecte parmi les personnes autorisées et peut ajouter des destinataires en lecture. Recevoir le PDF ne donne aucun droit supplémentaire de signature.

L'envoi dans l'app attache la référence du LN, sa version et le PDF contrôlé à la notification. La Sakra-Mappe ouvre directement le dossier. WhatsApp partage ce même PDF ; un lien vers l'app pourra l'accompagner lorsque ce routage sera construit, avec connexion et contrôle des droits. Le téléchargement reste disponible.

Les événements sont séparés : envoi confirmé dans l'app, ouverture constatée dans l'app, partage WhatsApp demandé, téléchargement effectué. Le Cockpit ne déduit ni réception ni lecture WhatsApp de l'ouverture du partage.

Si aucun responsable admissible n'est trouvé, le manager voit « Zuständige Person fehlt ». Il choisit un responsable selon les droits existants ou poursuit sur papier. Un contact client pourra être proposé depuis les Kunden-Stammdaten, sans devenir signataire autorisé par cette seule présence.

### 3.5 Faire signer dans un mode dédié au client

Le receveur ouvre le LN dans « Dokumente ». Les LN à traiter passent en tête ; un LN encore ouvert reste accessible après le jour de sa Schicht. Une carte indique les zones restantes et le bouton **« Bauüberwacher unterschreiben lassen »**.

Ce bouton ouvre un mode de présentation limité au LN :

1. **Voir.** Le Bauüberwacher voit le chantier, la période, la version, les totaux calculables et le PDF entier, avec ses pages de continuation. Il peut agrandir et lire toutes les pages.
2. **S'identifier.** Il renseigne son nom ; sa fonction et son organisation sont saisies si le modèle les demande. L'écran indique la zone « Auftraggeber — n° 12 » et l'appareil hôte.
3. **Décider.** Il choisit « Unterschreiben », « Korrektur anfordern » ou « Auf Papier unterschreiben ». Demander le papier ne signifie pas refuser la prestation.
4. **Tracer.** Il dessine lui-même, peut effacer avant validation, puis confirme explicitement la signature de cette version.
5. **Recevoir confirmation.** L'écran montre son nom, la zone et l'heure enregistrée. Un succès s'affiche après confirmation de l'enregistrement ; le trait reste récupérable si l'enregistrement échoue.

Pendant cette remise du téléphone, le client accède seulement au document présenté et à sa propre zone. Les notifications et les autres dossiers sont masqués. Quitter ce mode pour revenir au profil exige une réauthentification de l'hôte.

**Deux personnes restent distinguées :** le Bauüberwacher est le signataire externe sous le nom qu'il déclare ; la Sakra connectée est l'hôte de la session. Le nom de l'hôte apparaît dans la mention « auf dem Gerät des Sakra ». Le compte de la Sakra n'est pas présenté comme le compte du Bauüberwacher, et le nom tapé n'est pas présenté comme une identité vérifiée par connexion.

Les signataires internes signent depuis leur propre compte. La possibilité existante pour le client de signer sur le téléphone de la Sakra reste une exception explicite au parcours interne.

### 3.6 Compléter, retourner, contrôler

Sur InfraGO, la Sakra habilitée signe sa propre zone depuis son compte. Après ce geste enregistré, la ligne « Firma und Name des SAKRA in Blockschrift » porte « Josan GmbH » et son nom. Sur FWD/FSG, cette action n'apparaît pas ; le contrôle interne suit sa zone propre.

L'ordre client/Sakra n'est pas imposé sans exigence du modèle. Les signatures portent toujours sur le même contenu figé. Une deuxième signature ajoute une preuve ; elle ne corrige aucune cellule.

Lorsque toutes les zones digitales requises sont enregistrées, le PDF disponible revient automatiquement au manager. **Le retour reste distinct de la complétude totale :** les obligations papier encore ouvertes sont indiquées dans ce retour. Le bouton « Zurück an den Manager » permet également de retourner un dossier partiel, accompagné de ce qui manque ou du motif de correction.

Le retour devient un événement unique par LN/version et révision des preuves. Un nouvel essai réseau ou l'emploi du bouton après le retour automatique retrouve ce retour ; il ne crée pas une seconde réception. Une preuve supplémentaire met à jour le dossier commun.

Le manager voit la pièce, les signatures par zone et les obligations restantes. Il contrôle le retour avant de l'accepter pour la suite du traitement. Une signature complète ne déclenche ni acceptation du manager ni facturation automatique.

## 4. Le contrat des zones

| Zone / élément | InfraGO | FWD / FSG | Qui agit et ce que cela produit |
| --- | --- | --- | --- |
| Bauüberwacher / Auftraggeber, n° 12 | Digital ou papier | Digital ou papier | Le client signe sa zone ; l'hôte autorisé est identifié à côté |
| « Sachlich richtig durch SAKRA » | Digital ou papier | Absente du parcours Sakra | La personne planifiée habilitée signe depuis son compte, codes 150, 175, 325, 350 |
| « Firmenintern geprüft » / Vorgesetzter | Selon le modèle, sans ajout d'une zone FWD | Digital ou papier | Einsatzleitung, Teamleiter ou Geschäftsführung selon la règle de zone existante |
| Blockschrift SAKRA | Renseignée après la signature Sakra enregistrée | Sans objet | « Josan GmbH » + nom du signataire ; ce texte n'est pas une signature supplémentaire |
| Blockschrift / fonction du client | Selon les champs du modèle | Selon les champs du modèle | Les données déclarées par le client alimentent les emplacements correspondants ; aucune organisation déduite |
| Signature de ligne Mitarbeiter et autre obligation manuscrite | Selon le modèle | Selon le modèle | Parcours papier conservé ; pas de signature digitale de ligne ajoutée par ce concept |

Le droit suit la zone et le document. La visibilité, le droit de corriger, celui de transmettre et celui de signer sont contrôlés séparément. « Qui de droit » doit désigner une personne explicitement admissible ; ce libellé ne permet aucune substitution à la Sakra dans sa zone.

Le contrat de chaque modèle distingue **zone de signature**, **champ d'identification** et **obligation papier**. Le total digital compte uniquement les zones digitales requises. Le dossier complet vérifie également les obligations papier applicables. Une Blockschrift ne doit ni bloquer artificiellement la dernière signature digitale ni faire disparaître une obligation manuscrite.

Le n° 12 doit être relié à la zone métier `auftraggeber` par une cartographie contrôlée du type, de la version de modèle, de la page et de son emplacement. Cette cartographie se vérifie sur les six Abbildungen de référence ; si leur numérotation est ambiguë, le responsable du modèle tranche avant livraison. Une position visuelle approximative ne suffit pas.

## 5. Un état qui explique la situation

Le dossier possède plusieurs dimensions lisibles ; les badges sont calculés à partir des événements et des pièces.

| Dimension | Situations possibles | Preuve nécessaire |
| --- | --- | --- |
| Contenu | Brouillon, à compléter, libéré, version remplacée | Données, contrôle du manager, chaîne des versions |
| Signatures | Zone ouverte, digitale enregistrée, papier à vérifier, papier vérifié | Geste enregistré ou pièce contrôlée pour cette zone |
| Circulation | À envoyer, envoyé dans l'app, ouvert dans l'app, partage demandé | Événement du canal réellement observé |
| Retour | Attendu, partiel reçu, complet reçu | Retour enregistré et pièces disponibles |
| Contrôle manager | À contrôler, correction demandée, accepté | Décision explicite du manager |

Le document conserve les états existants `Entwurf`, `zu ergänzen`, `gesendet`, `zurück erhalten`, `unterschrieben`, `abgelehnt`, `archiviert` jusqu'à une évolution de modèle validée. Les dimensions proposées enrichissent l'explication et devront avoir leur persistance propre lorsqu'un acte nouveau l'exige.

La progression comporte les étapes **Préparer → Contrôler → Envoyer → Signer → Recevoir → Vérifier**, avec le détail de ce qui bloque. « Refus du digital », « demande de correction » et « refus du contenu » sont des motifs différents. Un scan déposé signifie « reçu, à vérifier » ; il ne prouve pas à lui seul que toutes les zones sont signées.

```mermaid
flowchart LR
    A[Préparer depuis le plan] --> B[Corriger et contrôler]
    B --> C[Libérer la version et voir le PDF]
    C --> D[Envoyer au responsable]
    D --> E[Présenter et signer dans l'app]
    D --> P[Imprimer et signer sur papier]
    E --> R[Retour au manager avec preuves et manques]
    P --> R
    E --> P
    R --> V[Contrôler les zones et les pièces]
    V --> OK[Accepter pour la suite du traitement]
    V --> N[Créer une version corrigée sans signatures]
    N --> B
    OK --> F[Postfach LN et chantier : dossier commun]
```

## 6. La confiance se construit dans le dossier

### 6.1 Une identité stable, un contenu arrêté, des preuves qui s'ajoutent

Le LN garde son identité racine, son numéro, sa version, son modèle et la version de celui-ci, sa Baustelle, sa période et les identifiants persistants des Schichten. Le nom d'une personne et la position d'une ligne du plan ne deviennent pas des identifiants de document.

À la libération, le dossier conserve un instantané du contenu et du modèle utilisé. Les ajouts de signatures produisent des artefacts PDF successifs, identifiés et conservés ; le contenu de la version reste identique. Chaque signature se lie à cet instantané et au document effectivement présenté. Le PDF final représente les preuves enregistrées, sans régénération silencieuse depuis un plan ultérieurement modifié.

Une correction crée v2 reliée à v1, avec le résumé des changements. V1 reste consultable, avec ses signatures et son historique. Aucune signature, Blockschrift issue d'une signature ou décision de libération n'est copiée vers v2. Si une ancienne version revient signée, elle rejoint v1 ; elle ne valide pas v2.

Le rangement et le journal peuvent évoluer sans réécrire le contenu attesté : une Zuordnung corrigée reste tracée et ne change pas la Baustelle imprimée dans un LN déjà signé. Corriger cette dernière exige une nouvelle version.

### 6.2 Une trace précise de chaque geste

Une signature conserve la zone, la version de contenu, le trait réellement dessiné, le nom, l'identifiant du compte interne ou de l'hôte externe, les données client déclarées et l'heure du geste. La proposition ajoute l'heure de réception serveur, l'identifiant de l'événement et l'empreinte du contenu présenté.

L'heure de l'appareil et celle de réception sont nommées séparément. L'app ne présente pas ces heures comme un horodatage certifié. Une empreinte sert à détecter une différence de contenu ; elle n'authentifie pas à elle seule une personne.

Les informations de preuve détaillées vivent dans le dossier. Le formulaire client conserve ses emplacements et sa lisibilité ; une annexe de traçabilité peut être exportée pour les profils autorisés. Aucun texte additionnel ne recouvre une case officielle.

### 6.3 Des droits vérifiés au moment de l'écriture

La porte d'écriture vérifie la personne, la zone, les obligations préalables, la version attendue et la présence d'un vrai trait. La fermeture de l'écran ne constitue pas une signature. Les contrôles de l'interface sont reproduits côté serveur pour empêcher une écriture directe non autorisée.

Le lien au signataire interne utilise l'identifiant stable du compte et celui de la personne planifiée ; les noms servent à l'affichage et à la Blockschrift. Une modification d'affectation après l'envoi déclenche une vérification du responsable et des droits ; elle ne réattribue aucune signature déjà enregistrée.

Deux appareils ne peuvent pas remplacer la même zone. Une collision de version affiche le changement et exige une nouvelle lecture avant un nouveau geste. Un double clic ou un nouvel essai identique reprend le même événement ; il ne fabrique pas une seconde signature. Le journal ajoute les événements et conserve les anciens artefacts.

## 7. Le papier possède son propre parcours complet

Le choix « Auf Papier unterschreiben » produit le PDF de la version présentée, vierge ou partiellement signée, avec une référence de LN/version. Un QR de rapprochement est proposé si le modèle permet son placement ; il renvoie à une référence contrôlée, sans donner d'accès public au dossier.

Le receveur peut photographier les pages ou déposer un scan. L'app les montre dans leur ordre, demande de confirmer les pages et le LN/version concernés, puis renvoie la pièce au manager. Un rapprochement suggéré par QR ou lecture du document est confirmé ; un nom de fichier n'est pas une preuve d'affectation.

Le contrôle humain vérifie la lisibilité, les pages, la période, les zones manuscrites requises et les éventuelles modifications sur le papier. Une annotation qui change la prestation devient un écart à traiter, sans mise à jour automatique des cellules du LN digital.

Un parcours mixte conserve les signatures digitales et la pièce papier liée à la même version. Une signature visible dans le scan reste une preuve papier ; l'app ne la découpe pas pour la présenter comme un geste digital. La date de dépôt reste la date de dépôt ; l'heure manuscrite inconnue reste inconnue.

Le papier se retrouve dans les mêmes vues, avec la même prochaine action et le même contrôle de complétude que le parcours digital.

## 8. La continuité sur le terrain

Le parcours mobile prévoit les grandes cibles tactiles, le zoom du PDF, un pad utilisable en paysage, une confirmation lisible et la reprise après interruption. Les écrans suivent les langues configurées dans l'app : allemand, français, anglais, turc, polonais et roumain ; le formulaire conserve la langue prescrite par son modèle.

**Première livraison :** lorsqu'une confirmation serveur est nécessaire, le défaut de réseau est visible avant le geste. Un enregistrement interrompu reste « nicht bestätigt » jusqu'à réponse du serveur. La consultation d'un PDF déjà disponible et le parcours papier permettent de continuer selon les possibilités réelles de l'appareil.

**Extension proposée :** préparer avant le départ un dossier disponible hors connexion, puis recueillir localement le geste avec l'instantané, la zone, l'hôte et l'heure de l'appareil. Le statut reste « lokal erfasst — Synchronisierung ausstehend ». La synchronisation contrôle les droits et la version ; un conflit va au manager, sans application automatique à un autre contenu. Cette extension nécessite une conception du stockage local, de sa protection et de la durée de validité de l'autorisation ; elle n'est pas annoncée comme disponible.

Une signature locale en attente ne déclenche ni retour automatique complet ni PDF présenté comme confirmé par le serveur.

## 9. Le manager pilote les exceptions

Dans Leistungsnachweise, le manager retrouve un espace de travail structuré autour des actions :

- **À préparer / corriger** : manques, écarts signalés, cellules à vérifier.
- **Prêts à envoyer** : versions libérées et responsables choisis.
- **Sur le terrain** : personne attendue, zone ouverte, délai observé.
- **Retours à vérifier** : PDF digital, scan papier ou dossier mixte.
- **Exceptions** : mauvais LN/version, pièce illisible, responsable manquant, conflit, demande de correction.

Les tris jour, semaine, mois et année et la Zuordnung restent ceux du concept Postfach. Chaque ligne ouvre le dossier commun, son PDF, son journal et son action. Aucune entrée de menu nouvelle n'est créée par ce concept.

Les relances sont proposées autour d'une échéance explicite : notification au responsable, puis escalade au manager selon une règle configurée. Les signatures enregistrées, le passage au papier et les corrections modifient la tâche attendue. Une relance cesse dès que cette tâche est accomplie ou retirée.

Le digest indique les changements utiles : nouveau retour, échéance dépassée, correction demandée. Les mesures portent sur les faits enregistrés : délai entre envoi et retour, attente par zone, corrections après envoi, retours papier incomplets. Un montant en attente n'est calculé que si les quantités et tarifs validés existent ; sinon il reste inconnu. Ces indicateurs aident à agir et ne déclenchent pas d'écriture comptable.

## 10. Une seule source, plusieurs vues

Le Datencenter est la cible de propriété du document définie par la clause 267. Le Leistungsnachweis-Postfach, le Baustellen-Postfach, la Sakra-Mappe, la notification et le LN-Dossier utilisent les mêmes références, versions et pièces, selon les droits du profil.

L2/M1 utilisent d'abord les portes documentaires existantes ; ils ne construisent pas un deuxième magasin en attendant la migration Datencenter. Le branchement au propriétaire commun suit les phases de ce concept. Les PDF exportés restent des artefacts conservés du dossier, identifiés par leur `dateiId` ; changer de vue ne les régénère pas.

L'envoi et le retour dans l'app joignent une référence et le PDF enregistré. Les destinataires du retour proviennent d'une règle explicite des profils LN-Manager ; une notification ne donne pas un accès que le destinataire n'a pas déjà. Chaque action garde son auteur réel, y compris lorsqu'elle est effectuée par une autre personne habilitée que l'expéditeur initial.

## 11. Les principes qui gouvernent toutes les décisions

1. **Le contenu attesté reste identique.** Dès la première signature, aucune cellule n'est modifiée ; une correction crée une version neuve sans signatures.
2. **Le signataire reste identifiable.** Compte propre pour l'interne ; nom déclaré du client et hôte connecté distincts pour le parcours externe.
3. **La personne dessine et confirme.** Aucun trait préchargé, aucune reprise de signature, aucun geste imputé à un tiers.
4. **Le droit appartient à la zone.** Recevoir, présenter, modifier et signer sont des permissions différentes.
5. **Le retour décrit les preuves réellement présentes.** Une zone signée, un scan reçu et un dossier complet sont distingués.
6. **Le manager contrôle la suite.** Le retour automatique ne vaut ni validation de la prestation ni autorisation de facturer.
7. **Le papier reste praticable jusqu'au bout.** Impression, signature, dépôt, vérification et rangement constituent un parcours continu.
8. **Une donnée inconnue reste visible comme inconnue.** Ni montant, ni statut de lecture, ni date, ni identité vérifiée ne sont inventés.

## 12. Une livraison par résultats utilisables

| Palier proposé | Résultat vérifiable | Périmètre |
| --- | --- | --- |
| 1 — Terminer le parcours | Un LN corrigé par le manager arrive sur le téléphone, se fait signer dans les bonnes zones et revient avec son PDF | L2 + M1 : cellules, n° 12, Blockschrift après signature, Mappe, retour, papier |
| 2 — Tenir le dossier de confiance | La version distribuée reste retrouvable ; les personnes, zones, preuves et conflits sont explicites | Libération, conservation à l'envoi, identité stable, mode client protégé, journal serveur, complétude par modèle |
| 3 — Piloter le travail | Les deux Postfächer montrent le même dossier et dirigent chaque personne vers la tâche attendue | L3 + raccordement Datencenter, exceptions, échéances, relances, indicateurs |
| 4 — Continuer hors connexion | Un geste local reste traçable et peut être confirmé sans être appliqué à une version différente | Extension terrain après validation du stockage et du protocole de synchronisation |

Chaque palier est livré comme un parcours entier, avec ses refus et sa reprise après erreur. Les contrôles de base du palier 2 qui conditionnent une signature fiable entrent dans la recette du palier 1 ; ils ne sont pas différés pour accélérer l'interface.

## 13. Ce qui est acquis, observé et encore proposé

**État de production documenté dans le concept initial, au commit `e21fc26c`, 30.09.2026, 18h09 :** zones et ayants droit, porte de signature, pad dans l'écran documentaire, traits dans le PDF, verrouillage du contenu, Rückgabe papier, hôte Dispo, aperçu/envoi dans l'app/partage WhatsApp/téléchargement. Cette révision de concept ne constitue pas une nouvelle vérification des environnements déployés.

**Constats dans le checkout lors de cette révision :**

- [src/lib/dokument/unterschrift.js](../src/lib/dokument/unterschrift.js) distingue le signataire client et son hôte ; il juge les personnes planifiées par leurs noms. Le passage à une identité stable contrôlée côté serveur est une évolution proposée.
- [src/lib/dokument/objekt.js](../src/lib/dokument/objekt.js) verrouille les champs dès une première signature avec `inhaltGesperrt`. La conservation du contenu dès l'envoi est un renforcement proposé.
- [src/lib/lnwVordruck.js](../src/lib/lnwVordruck.js) contient les zones InfraGO et FWD/FSG et des éléments Blockschrift encore traités comme emplacements papier. `unterschriftenStand` compte actuellement tous les éléments : la séparation signature / identification / papier et la condition de retour doivent être résolues pour réaliser ce concept.
- [src/components/SakraMappe.jsx](../src/components/SakraMappe.jsx) constitue l'accueil terrain ; son existence ne démontre pas la livraison du parcours mobile complet décrit ici.
- [src/i18n.js](../src/i18n.js) expose six langues. La livraison suit ce catalogue réel ; le concept initial mentionnait cinq langues.

**Travail annoncé dans le concept initial :** L2 pour la correction `zelleSetzen`, la vérification du n° 12 sur les six Abbildungen, la Blockschrift après signature et le retour `anManagerZurueck` ; M1 pour « Dokumente » dans la Sakra-Mappe et l'écran `MaDokument`. Ces portes et ce parcours ne sont pas établis comme livrés dans le checkout consulté. Les branches de ces travaux ne sont pas auditées par cette révision.

**Propositions de cette révision :** atelier PDF/cellules, libération explicite, version distribuée conservée, mode client protégé, dimensions de suivi, contrat de complétude, identité stable, preuves serveur, reprise des conflits, tâches et relances, extension hors connexion. Elles décrivent la cible et ses recettes, sans attribuer de nouveaux commits ni annoncer leur disponibilité.

## 14. Les recettes qui rendent la promesse vérifiable

| Scène à rejouer | Résultat attendu |
| --- | --- |
| Le manager corrige une heure et le statut ATWS avant l'envoi | Cellules et PDF concordent ; source et motif conservés ; le plan reste retrouvable |
| Un champ obligatoire manque ou une fonction n'a pas de correspondance confirmée | Le blocage nomme le champ ou la correspondance ; le LN reste un brouillon identifiable |
| InfraGO : le client puis la Sakra signent, ou l'ordre est inversé | Même contenu attesté ; zones correctes ; Blockschrift Sakra seulement après son geste enregistré |
| FWD/FSG : le client signe puis l'Einsatzleitung contrôle | Aucune signature Sakra proposée ; la zone interne reste ouverte jusqu'à son propre signataire |
| Le client reçoit le téléphone | PDF entier lisible ; seule sa zone disponible ; aucun accès au profil hôte ; sortie protégée |
| Le manager corrige après envoi ou première signature | Nouvelle version sans signatures ; ancienne pièce inchangée ; remplacement visible aux destinataires |
| Le client choisit le papier ou une signature reste manuscrite | Impression correcte, dépôt et contrôle par zone ; retour digital identifié comme partiel si nécessaire |
| Un scan de v1 arrive alors que v2 circule | La pièce rejoint v1 ou attend rapprochement ; v2 reste non validée par cette pièce |
| La Blockschrift est renseignée et toutes les zones digitales sont signées | Retour automatique déclenché ; obligations papier applicables toujours visibles |
| Deux appareils signent la même zone, ou le réseau répète le retour | Une seule signature confirmée pour la zone ; conflit explicite ; une seule réception du même retour |
| Le serveur refuse ou ne confirme pas l'enregistrement | Aucun succès trompeur ; geste récupérable ; nouvelle lecture si la version a changé |
| Un dossier est rangé depuis l'un des Postfächer | L'autre vue retrouve la même référence et la même Zuordnung sans seconde saisie |
| Un nom change ou le responsable est réaffecté | Identité conservée ; droits revérifiés ; ancienne signature conservée sous son auteur réel |

La recette de rendu vérifie les trois modèles et leurs pages de continuation, le n° 12, les noms longs, les signatures, la mesure et la relecture du PDF. La recette mobile vérifie une colonne à 390 px, les gestes tactiles, le paysage, les langues configurées et la reprise après interruption. La recette des portes vérifie acteur, zone, version, collision, refus et journal, puis les contrôles habituels du projet et le Gate Sweep applicable.

Les objectifs de qualité sont mesurables : aucune réécriture d'un contenu attesté, aucune reprise de signature vers une correction, aucun retour dupliqué par nouvel essai, chaque blocage avec une raison et une action, chaque preuve rattachée au bon LN/version.

## 15. Décisions proposées et arbitrages restants

La cible recommandée adopte « Bereit zur Unterschrift », un responsable de collecte distinct des lecteurs, la conservation de toute version envoyée, un mode client limité au LN et un retour automatique qui déclare les obligations encore ouvertes. Ces choix renforcent le parcours demandé et restent identifiés comme propositions.

Avant la réalisation, trois points demandent une donnée ou une validation précise : la cartographie du n° 12 et des obligations par modèle ; l'extension éventuelle des personnes pouvant héberger la signature client quand aucune Sakra habilitée n'est disponible ; les échéances et destinataires des relances. En attendant, les règles de zone existantes s'appliquent, les cas ambigus restent nommés et le papier permet de poursuivre.

La conservation des pièces et l'acceptation du support digital suivent les règles applicables au client et à la maison, à documenter séparément. Ce concept ne leur attribue ni durée inventée ni certification supplémentaire.
