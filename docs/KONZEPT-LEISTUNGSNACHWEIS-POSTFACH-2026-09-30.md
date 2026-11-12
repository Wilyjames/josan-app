# KONZEPT — Le Leistungsnachweis-Postfach (clause 266)

Wortlaut 266 (30.09.2026, entre 19h25 et 19h45), mot pour mot : « les lnachweissignerdigitalement ou sur papier form et upload et envoyer au ln manAGERdoivent pouvoir etre ranger ds l app par kalenderwoche...donc il faut creer une sorte de leistungsnachweis postfach » ; « qui sera naturellement lier au baustelle postfach » ; « non pas seulement par kalenderwoche..le sortierung pourra se faire pro tag , pro woche , pro monat ou pro jahr » ; « et cadoit etre completemnt lier au baustellepostfach...si le zuordnung est fait ds l un des 2 module..le sortierung se fait automatiquement dans lautre » ; « donc sort un concept pour ce nouveau module ».

Version de concept du 30.09.2026, enrichie à la demande de le propriétaire. Les capacités nouvelles ci-dessous sont des propositions de conception ; leur disponibilité n'est pas établie par ce document.

**Le Leistungsnachweis-Postfach devient le poste de pilotage de la couverture documentaire des prestations : pour chaque chantier et période, le manager voit les LN attendus, reçus, incomplets et acceptés, avec la personne attendue et la prochaine action.**

Le tri demandé reste au centre. La dimension supplémentaire est le rapprochement entre ce qui devait être documenté et ce qui est effectivement établi. Le manager peut ainsi terminer sa semaine en sachant quels dossiers sont complets et ce qui empêche de clôturer les autres.

## 1. Le contrat de départ et les modules voisins

La clause 266 impose une source commune pour les LN digitaux et papier, l'ouverture de leurs pièces, les tris Tag / Woche / Monat / Jahr et une Zuordnung commune aux deux Postfächer. La clause 267 donne au [Datencenter](KONZEPT-DATENCENTER-2026-09-30.md) la propriété documentaire. Le [concept LN digital](KONZEPT-LN-DIGITAL-SIGNATUR-2026-09-30.md) définit la préparation, la libération, les signatures et le retour.

Le Postfach dirige vers ces parcours et expose leur résultat. Le LN-Dossier reste l'endroit où examiner un LN, ses versions, ses preuves et sa suite jusqu'à la facture. Les mêmes références circulent entre ces écrans.

Le constat initial au commit `d88dba59` décrivait deux sources : le flux classique `state:ln` et les documents de `lib/dokument` dans `state:dokumente`. Le Baustellen-Postfach lisait les LN classiques. Ce constat historique motive le raccordement ; il ne constitue pas une vérification du déploiement actuel.

## 2. Une identité commune pour toute la vie du LN

Chaque LN possède une identité racine stable, ses versions de contenu, ses pièces et ses événements. Les Schichten sont référencées par leurs identifiants persistants ; déplacer une ligne du Wochenplan ne déplace pas l'identité du document. Le chantier doit être relié par son identité stable lorsqu'elle est disponible ; les clés historiques « semaine|Kasten » restent des références de compatibilité à résoudre.

Le document appartient au Datencenter cible. `lib/dokument` fournit son modèle et ses opérations documentaires. Pendant la transition, le Postfach utilise les portes existantes et une lecture commune ; il ne crée pas un troisième magasin de LN. Chaque enregistrement conserve son origine, afin de reconnaître un LN classique tant que la migration n'est pas faite.

Un LN digital naît de la préparation. Un scan papier suit une décision de rapprochement :

1. **Un LN/version existe déjà :** le scan rejoint sa Rückgabe. Une proposition indique les éléments concordants et l'humain confirme.
2. **Aucun document correspondant n'existe :** le profil habilité crée un Papier-LN avec la pièce originale, sa provenance et sa date de réception.
3. **Le lien est incertain :** le scan reste reçu et « nicht zugeordnet », accessible dans la file d'action. Ni numéro officiel, ni période, ni signature vérifiée ne sont inventés.

Un scan et le PDF digital du même LN forment un dossier mixte. Plusieurs pages et plusieurs retours peuvent appartenir à une même version. Une empreinte identique signale une pièce déjà connue ; elle ne justifie pas de fusionner automatiquement deux LN ou deux versions.

## 3. Un écran qui permet de terminer le travail

Le module vit dans **PLANUNG > Leistungsnachweise > Postfach**. Dans cet onglet, trois lectures partagent les filtres et la sélection :

| Lecture proposée | Question du manager | Ce qui apparaît |
| --- | --- | --- |
| À traiter | Que dois-je faire maintenant ? | Retours à contrôler, affectations manquantes, corrections, conflits, délais dépassés |
| Par période | Que contient ce jour, cette KW, ce mois ou cette année ? | LN groupés, documents uniques et comptes expliqués |
| Couverture | Les prestations qui exigent un LN sont-elles documentées ? | Attentes confirmées, LN associés, couverture partielle et exceptions |

La vue « À traiter » ouvre en premier pour le manager. « Par période » reste accessible directement. Le Baustellen-Postfach propose ces mêmes lectures dans le périmètre du chantier ; il ne possède ni ses propres états ni sa propre file parallèle.

Chaque ligne donne **Baustelle / A-Nummer, Kunde, Leistungszeitraum, numéro ou identité provisoire, version, modèle, support, situation, responsable et prochaine action**. Les détails secondaires s'ouvrent dans le dossier. Sur ordinateur, une sélection peut afficher l'aperçu PDF à côté de la liste ; sur mobile, le détail s'ouvre en conservant la période et les filtres au retour.

## 4. Un suivi qui distingue contenu, preuves et décision

Le document conserve les états existants : `Entwurf`, `zu ergänzen`, `gesendet`, `zurück erhalten`, `unterschrieben`, `abgelehnt`, `archiviert`. « Vorbereitet » peut regrouper les deux premiers à l'écran. La proposition **« Bereit zur Unterschrift »** désigne la libération explicite du manager prévue par le concept LN digital ; elle ne crée pas discrètement un nouvel état de stockage.

La ligne explique plusieurs dimensions du dossier :

| Dimension | Exemples de situation | Ce qui établit la situation |
| --- | --- | --- |
| Affectation | Nicht zugeordnet, zugeordnet, écart à vérifier | Zuordnung confirmée et journal |
| Contenu | À compléter, libéré, version remplacée | Données, décision de libération, chaîne des versions |
| Circulation | Envoyé dans l'app, ouvert dans l'app, partage WhatsApp demandé | Événement réellement observé du canal |
| Preuves | Zones ouvertes, signatures digitales, papier reçu à contrôler | Signatures enregistrées et pièces liées à la version |
| Retour | Attendu, partiel, complet | Réception et obligations du modèle |
| Contrôle manager | À contrôler, correction demandée, accepté | Décision explicite avec auteur et date |

Le résumé devient une phrase : **« Papier reçu — page 2 manquante — contrôle manager attendu »** ou **« Client signé — signature Sakra manquante »**. L'action correspond au manque précis.

La complétude suit le contrat InfraGO / FWD / FSG, y compris les obligations papier. Un dossier digitalement signé peut rester incomplet. Un dossier complet reste à accepter par le manager. Une signature, une réception et une acceptation sont trois faits distincts.

**Amélioration du concept initial :** le support papier devient un filtre séparé du modèle. Un InfraGO scanné est « modèle InfraGO, support papier ». Un Papier-LN dont le modèle n'est pas identifié reste « modèle inconnu » jusqu'à confirmation.

## 5. Une Zuordnung unique avec ses conséquences visibles

Les deux Postfächer appellent la même porte conceptuelle `zuordnen`, avec le LN, la révision attendue, le chantier, la période, les Schichten concernées et le motif. Le Kunde provient de la relation chantier/client confirmée ; une divergence est montrée et traitée explicitement.

Avant confirmation, le manager voit l'ancien rangement et le nouveau : chantier, période, groupes temporels concernés et attentes de couverture associées. Déposer depuis un chantier préremplit une proposition de chantier ; le contexte d'ouverture ne prouve pas que le scan lui appartient.

La porte réalise une écriture commune, sérielle et tracée. Elle contrôle les droits, les identifiants, la période et la révision. Après confirmation, les vues concernées relisent cette révision et recalculent leurs groupes. Une vue qui n'a pas encore actualisé sa lecture l'indique ; elle n'affiche pas un succès de synchronisation supposé. Une collision demande une nouvelle lecture, et un nouvel essai identique reprend le résultat du même geste.

**Le rangement peut changer ; le contenu attesté reste conservé.** Si le PDF signé mentionne A-104 et que le manager range le LN sous A-108, le dossier montre l'écart. Cette opération ne transforme ni le PDF, ni ses signatures, ni son acceptation pour le nouveau contexte. Une acceptation affectée est à réexaminer. Corriger la prestation attestée exige une nouvelle version sans reprise des signatures.

Le journal garde avant/après, auteur, date, motif et écran d'origine. La Zuordnung ne modifie automatiquement ni plan, ni paie, ni facture. Un lien existant avec une facture signale une conséquence à examiner dans le LN-Dossier.

## 6. Quatre tris temporels avec des comptes fiables

L'axe métier est le **Leistungszeitraum confirmé**. La date de réception possède une lecture propre pour traiter les arrivées et les délais.

| Tri | Règle de rangement proposée | Passage de frontière |
| --- | --- | --- |
| Tag | Une référence sous chaque jour couvert | La période entière reste visible ; aucune copie du LN |
| Woche | Groupe principal de la KW ISO du début | « Bis KW … » avec l'année ISO si elle change |
| Monat | Groupe principal du mois du début | « Bis … » lorsque le LN touche le mois suivant |
| Jahr | Groupe principal de l'année civile du début | L'année de fin est indiquée |

Une recherche de période retient les LN qui la **chevauchent**, même si leur groupe principal commence avant. La lecture de couverture examine tous les jours concernés ; elle reste indépendante du groupe principal. Les semaines ISO sont calculées sur la date métier, sans décalage dû à une heure UTC.

Sans période confirmée, le LN apparaît sous la date de réception, marqué « Empfangsdatum — Leistungszeitraum ungeklärt ». Il reste dans la file « Nicht zugeordnet » jusqu'à résolution. Une période connue mais un chantier inconnu permet le tri temporel et conserve l'alerte d'affectation.

Les filtres couvrent chantier, client, modèle, support digital / papier / mixte, état documentaire, contrôle manager, signatures, responsable et action attendue. La recherche retrouve A-Nummer, chantier, client et numéro de LN. Les filtres s'appliquent dans le périmètre autorisé.

Les comptes portent sur les **identités racines distinctes**, avec la version courante clairement désignée ; les versions et pièces supplémentaires sont détaillées à part. Un LN affiché sur cinq jours compte une fois dans le total de période. Les heures ou montants d'un LN multi-jours ne sont ni répétés dans chaque journée, ni répartis arbitrairement sans détail journalier fiable.

Une lecture réussie sans résultat indique « aucun LN dans ce périmètre ». Une source absente ou en erreur indique « nicht gemessen ». Une lecture partielle ou ancienne indique son périmètre, son heure et sa limite ; elle ne produit pas de total présenté comme complet. Les indicateurs signé, reçu et accepté peuvent se recouper et ne doivent pas être additionnés comme des catégories exclusives.

## 7. Le radar des LN attendus

La nouvelle dimension principale est la **couverture documentaire**. Le Postfach rapproche les prestations qui exigent un LN des documents qui les couvrent. Une attente est un objet de travail lié au chantier et aux Schichten ; elle n'est jamais un faux document.

Le plan peut proposer une attente, selon une règle explicite du client/modèle et l'unité de LN retenue : Schicht, ensemble de Schichten ou période. La prestation réalisée ou la confirmation du manager établit cette attente ; une Schicht seulement planifiée reste « attente à confirmer ». Les annulations et modifications du plan réexaminent les attentes, avec trace. Aucune obligation n'est déduite de la simple présence d'un nom dans le calendrier.

Le manager voit pour chaque attente : sa source, son périmètre, le LN associé, les jours ou Schichten effectivement couverts et ce qui reste ouvert. Un LN peut couvrir plusieurs Schichten ; un retour supplémentaire complète le même dossier. Deux LN revendiquant la même prestation créent une alerte de chevauchement, sans fusion ni double compte automatique.

La lecture distingue **à confirmer, LN manquant, LN en préparation, retour attendu, contrôle attendu, couvert et accepté, exception**. Les quantités de couverture utilisent la même unité. Si cette unité ou les règles client ne sont pas établies, le taux reste « nicht gemessen ».

La clôture documentaire d'une KW devient une décision traçable : toutes les attentes confirmées sont couvertes par des versions acceptées, ou les exceptions sont explicitement motivées. Une semaine close avec exceptions le dit. Une pièce tardive, une réaffectation ou une correction ouvre une demande de réexamen ; elle n'efface pas la décision de clôture précédente. Cette clôture ne vaut ni autorisation de facturer ni clôture comptable.

## 8. Une file commune avec une prochaine action

Chaque besoin d'action possède une référence LN/version ou attente, un motif, un responsable habilité, une prochaine action et une échéance lorsque celle-ci est fixée. Sans responsable ou échéance, le manque est nommé. La file du Postfach et la file de décision générale pointent sur cette même tâche.

| Situation | Action proposée | Responsable attendu |
| --- | --- | --- |
| Scan sans affectation | Zuordnen ou rapprocher d'un LN existant | Profil autorisé à ranger |
| Prestation confirmée sans LN | Préparer ou demander le LN papier | LN-Manager ou responsable désigné |
| Version libérée sans destinataire | Choisir le responsable puis envoyer | LN-Manager |
| Signature ou page manquante | Demander précisément la zone ou la pièce | Responsable de collecte |
| Retour complet reçu | Contrôler puis accepter ou demander correction | LN-Manager |
| Mauvaise version ou écart de chantier | Examiner le rapprochement et ses conséquences | LN-Manager |

La priorité repose sur des faits lisibles : échéance dépassée, clôture documentaire empêchée, retour à contrôler, affectation manquante. Le manager peut changer une priorité avec un motif ; aucun score opaque n'est nécessaire.

Les relances proposées ciblent le manque exact et la version concernée. Elles suivent une échéance explicite, les droits et une règle d'escalade configurée. Une pièce reçue, une correction ou un passage au papier réévalue la tâche. Un même événement ne crée pas une tâche ou une relance par écran. La relance s'arrête lorsque son besoin disparaît.

Le digest présente les changements utiles : nouveaux retours, décisions attendues, échéances franchies. La veille peut fonctionner automatiquement ; les messages sortants suivent un geste du responsable ou une politique d'envoi expressément autorisée. Les modèles proposés restent éditables avant envoi.

## 9. Une intelligence qui montre ses raisons

Le Datencenter porte les capacités documentaires communes : texte extrait, recherche, empreintes, versions et liens. Le Postfach applique les règles propres aux LN.

- **Rapprocher :** proposer LN/version/chantier à partir d'un identifiant imprimé, d'un QR contrôlé ou de données lisibles du scan. Afficher les éléments concordants et les contradictions, puis demander confirmation.
- **Vérifier :** signaler une page attendue absente, une période divergente, une référence inconnue ou une version remplacée. Si l'analyse du scan ne permet pas de conclure, afficher « à vérifier ».
- **Anticiper :** montrer les attentes confirmées qui arrivent à échéance et les pièces qui bloquent une clôture ; proposer un responsable et une action explicables.
- **Préparer :** composer une demande de page, de signature ou de correction avec la référence du dossier et le manque précis.

L'extraction et l'OCR sont des aides à la saisie. Une image ressemblant à une signature ne devient pas une signature vérifiée. Une proposition d'affectation ne devient pas une Zuordnung. L'absence de texte détectable ne prouve pas l'absence de contenu sur le papier.

## 10. Les gestes et les limites de chaque geste

Le manager ouvre le dossier, consulte les pièces et versions, voit ou télécharge le PDF conservé, envoie dans l'app ou partage par WhatsApp, dépose une Rückgabe, crée un Papier-LN, rapproche une pièce, zuordnet ou umordnet, renvoie au manager, contrôle et archive selon ses droits.

Chaque action écrit par la porte de son propriétaire ; le Postfach n'en implémente pas une copie. Les gestes nouveaux doivent persister leur décision et leur journal. Un refus nomme le droit, l'état, la révision ou la pièce qui manque, et indique l'action permettant de poursuivre lorsqu'elle existe.

L'acceptation identifie la version et les preuves examinées. Toute modification substantielle ultérieure signale un réexamen. L'envoi WhatsApp demandé ne prouve ni livraison ni lecture ; l'export Excel ne prouve pas une acceptation.

L'archivage conserve identité, pièces, liens et historique. Il utilise la transition documentaire prévue et contrôle les tâches ou exceptions encore ouvertes. **Proposition :** suggérer l'archivage après clôture documentaire et traitement du dossier, sans effacement automatique. La durée de conservation et le droit de rouvrir restent à fixer ; les obligations applicables devront être établies avant toute politique de purge.

## 11. Les vues de chacun et leurs droits

| Vue | Périmètre et rôle |
| --- | --- |
| Leistungsnachweis-Postfach | Lecture transversale par période et action pour les profils autorisés |
| Baustellen-Postfach | Même dossier, mêmes tâches et Zuordnung, restreints au chantier consulté |
| Sakra-Mappe | LN et zones relevant de la mission et des droits de la personne ; collecte et retour |
| LN-Dossier | Contenu, versions, preuves, contrôle et liens de traitement jusqu'à la facture |
| Datencenter | Propriété, conservation, index et références communes |

Les profils de lecture recensés dans le concept initial sont lnb, einsatzleiter, teamleiter, chefin, master et verwaltung ; la réalisation vérifiera la matrice actuelle. Voir, déposer, rapprocher, ranger, modifier un contenu, signer, accepter et archiver sont contrôlés séparément côté écriture.

**Proposition pour le Papier-LN :** permettre le dépôt aux profils terrain autorisés sur leur mission ; réserver la création du document et la confirmation d'affectation au LN-Manager et aux délégataires explicitement habilités. Le droit générique de déposer un fichier n'accorde pas automatiquement le droit d'accepter un LN.

Les compteurs, aperçus, exports et suggestions respectent le même périmètre d'accès. Une notification pointe vers le dossier ; elle n'étend pas les droits du destinataire.

## 12. La passerelle classique et la migration

La première livraison lit `state:ln` par un adaptateur commun, conservant les anciennes références, pièces, droits et exports. L'adaptateur expose l'origine classique et distingue une observation historique d'une preuve du nouveau parcours.

| État classique | Lecture proposée | Ce qui reste à établir |
| --- | --- | --- |
| hochgeladen, digital | Reçu — à contrôler, selon la pièce disponible | Affectation, modèle, zones, acceptation |
| geprüft | Contrôlé dans le flux classique | Auteur/date disponibles ; portée du contrôle ancien |
| whatsapp | Partage indiqué dans l'historique | Livraison, signatures et acceptation indépendantes |
| excel | Export indiqué dans l'historique | Acceptation indépendante de l'export |
| abgelehnt | Refus historique avec son motif disponible | Correction et version suivante éventuelles |

Cette lecture corrige la traduction initiale « geprüft / whatsapp / excel = akzeptiert » : les canaux et exports ne suffisent pas à établir une décision. Une acceptation ancienne effectivement enregistrée peut être conservée comme telle avec sa provenance ; elle n'est pas reconstruite à partir d'un libellé de canal.

Lors de la migration, une table de correspondance relie chaque référence classique à son identité documentaire. Plusieurs entrées de Schichten peuvent pointer sur le même LN. Le rapprochement ambigu reste à traiter ; chaque entrée classique ne devient pas arbitrairement un document distinct.

Les nouveaux dépôts passent ensuite par le propriétaire commun. Chaque référence migre avec une seule autorité d'écriture ; un essai répété retrouve son résultat. La réconciliation vérifie pièces, versions, liens et comptes avant le retrait de la passerelle.

## 13. Une scène qui résume le parcours

Exemple fictif : le 30 septembre, un scan arrive pour une prestation du 27 septembre au 1er octobre. Il n'est pas affecté : il apparaît sous sa réception et dans « Nicht zugeordnet ».

Le manager confirme le chantier A-104, le modèle InfraGO et la période. Le même dossier apparaît dans le Baustellen-Postfach A-104, sous chacun des cinq jours en lecture Tag, sous KW 39 avec « bis KW 40 » en lecture Woche, et sous septembre avec « bis Oktober » en lecture Monat. Le total transversal reste **un LN**.

Le scan contient le visa client mais une obligation Sakra manque. La ligne dit « Papier reçu — signature Sakra à vérifier / compléter », selon le constat réel. La tâche demande cette preuve au responsable admissible. Après réception et contrôle de toutes les obligations, le manager accepte la version ; la couverture des Schichten associées peut alors être considérée complète.

Si le rangement est ensuite changé vers A-108, le PDF A-104 reste conservé. Les deux Postfächer suivent la nouvelle Zuordnung ; l'écart de contenu et le réexamen de l'acceptation restent visibles. Les attentes des deux chantiers sont recalculées. Aucun déplacement ne réécrit la preuve.

## 14. La livraison et les recettes

| Palier proposé | Résultat utilisable | Dépendance |
| --- | --- | --- |
| Source et rangement | LN classiques et documents lisibles ensemble ; Zuordnung commune ; quatre tris ; ouverture des pièces dans les deux Postfächer | Portes documentaires et modèle de référence commun |
| Contrôle et actions | Complétude par modèle ; contrôle manager ; file commune ; responsable ; conflits de version | Contrat LN digital et permissions |
| Couverture et clôture | Attentes explicites, rapprochement des Schichten, exceptions et clôture documentaire | Règles client et sources de prestation confirmées |
| Assistance et continuité | Recherche documentaire, rapprochements proposés, relances autorisées, migration réconciliée | Services Datencenter et politique de suivi |

L3 se raccorde à L2/M1 et aux phases Datencenter. La préparation du modèle commun peut avancer avec ces travaux ; les recettes de signature et de retour exigent leurs portes réelles. Le concept ne choisit pas de modèle d'agent, ne lance pas de branche et ne déclenche pas de déploiement.

La recette doit démontrer :

- une Zuordnung depuis chaque Postfach retrouvée dans l'autre, avec la même révision, y compris collision et nouvel essai ;
- un LN multi-jours, multi-KW, multi-mois et au changement d'année ISO, avec filtres de chevauchement et totaux sans duplication ;
- zéro résultat après lecture réussie, source non lue, lecture partielle et lecture ancienne correctement distingués ;
- un scan reçu sans période, un modèle inconnu, un retour mixte incomplet et une ancienne version signée ;
- deux entrées classiques du même LN rapprochées sans perte, et un export WhatsApp/Excel sans acceptation inventée ;
- une Schicht planifiée, confirmée, annulée ou modifiée produisant les attentes appropriées, et deux LN couvrant la même prestation signalés ;
- une réaffectation d'un LN accepté conservant son PDF et déclenchant le réexamen du contrôle et de la couverture ;
- une tâche unique dans les deux vues, une relance retirée après résolution, une clôture avec exceptions et une pièce tardive ;
- les droits sur lignes, compteurs, aperçus et actes ; les refus motivés et la reprise après erreur ;
- une colonne sous 390 px, la navigation clavier, les langues du catalogue réel de l'app, les ancres et contrôles habituels du projet.

## 15. Les choix proposés et les arbitrages restants

| Sujet | Proposition de cette révision |
| --- | --- |
| Emplacement | Onglet Postfach dans Leistungsnachweise, avec À traiter / Par période / Couverture |
| Mot « bereit » | Bereit zur Unterschrift, lié à la libération explicite du manager |
| Flux classique | Passerelle de lecture d'abord, puis migration par références réconciliées |
| LN multi-jours | Référence sous chaque jour ; total transversal par identité unique |
| Papier | Support séparé du modèle ; dépôt terrain autorisé, création et affectation confirmées par le manager ou ses délégataires |
| Intelligence | Suggestions motivées, confirmation humaine des rapprochements et affectations |
| Clôture | Décision documentaire explicite par période, avec exceptions nommées |
| Archivage | Proposition après clôture et traitement ; durée de conservation à fixer |

Les arbitrages métier restants portent sur l'unité de LN attendue par client/modèle, les responsables et échéances, les délégations de création/acceptation, les règles de relance, et la politique de conservation et réouverture. Ces paramètres devront être fixés avant d'activer les automatismes correspondants. Les principes de source commune, preuve conservée, comptes distincts et inconnus visibles gouvernent tous ces choix.
