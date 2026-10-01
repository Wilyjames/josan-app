# KONZEPT — Josan, une entreprise vivante dans l'app

Date : 30 septembre 2026. Version 1.

Statut : proposition de concept unifié. Ce document décrit une cible et un ordre de réalisation recommandé ; il ne constate ni une implémentation complète, ni un déploiement, ni l'approbation des choix encore ouverts.

**Josan connaît ce qui est prévu, distingue ce qui est réellement fait et prouvé, anticipe les blocages et prépare la prochaine action pour la bonne personne.**

## 1. La promesse et les trois concepts réunis

L'usager doit pouvoir répondre, depuis son écran de travail, à cinq questions : qu'est-ce qui est prévu, qu'est-ce qui est réalisé, quelles preuves avons-nous, qu'est-ce qui manque, et quel geste permet d'avancer ?

Les trois concepts forment les niveaux d'un même système :

| Niveau | Fonction | Valeur pour l'usager |
| --- | --- | --- |
| Leistungsnachweis-Postfach | Recevoir, ouvrir, attribuer, ranger et suivre les LN digitaux et papier | Terminer le traitement d'une période et retrouver immédiatement chaque LN |
| Datencenter | Conserver les documents, leurs versions, leurs pièces et leurs liens | Comprendre ce que chaque pièce prouve et retrouver les preuves d'un objet ou d'une décision |
| Zwilling, Vorschau et Kompass | Relier les faits, projeter les besoins et préparer les actions | Voir les conséquences d'un manque avant qu'il ne bloque le travail |

Le lien central est le **registre des obligations** : ce que Josan doit posséder, faire vérifier ou faire réaliser pour un objet, une activité et une période. Il permet de détecter une preuve absente même lorsqu'aucun document n'a encore été créé.

Ce concept complète les documents détaillés :

- [Leistungsnachweis-Postfach, clause 266](KONZEPT-LEISTUNGSNACHWEIS-POSTFACH-2026-09-30.md).
- [Datencenter, clause 267](KONZEPT-DATENCENTER-2026-09-30.md).
- [Smart / Mitdenken, clause 268](KONZEPT-SMART-MITDENKEN-2026-09-30.md).
- [LN digital et signatures](KONZEPT-LN-DIGITAL-SIGNATUR-2026-09-30.md).

Le catalogue élargi des dimensions du concept Smart reste une perspective d'évolution. Le parcours LN sert ici de premier cas complet pour construire et vérifier le socle commun.

## 2. Les fondations déjà présentes

La lecture du code montre un modèle de documents sortants avec identité, versions, provenance, signatures, Rückgabe et gel du contenu signé. Le Datencenter agrège encore les documents des domaines. La file unique de décisions et ses vues de coordination fournissent déjà un point commun pour les anomalies, le radar et le Morgen-Digest. La Wirtschaft et l'Unterkunft-Entscheidung donnent des bases de calcul et de simulation.

Ces fondations doivent être prolongées. La propriété documentaire unifiée, les obligations généralisées, le jumeau transversal et les chaînes complètes restent des objectifs de ce concept. Cette rédaction ne constitue pas une recette fonctionnelle ni une mesure de performance.

Sources de code principales : `src/lib/dokument/objekt.js`, `src/lib/dokument/ablage.js`, `src/modules/datencenter/logic.js`, `src/modules/datencenter/repository.js`, `src/lib/entscheidungen.js`, `src/modules/koordination/sichten.js`.

## 3. Les règles communes

1. **Une autorité par fait.** Le domaine métier conserve ses objets et ses règles ; le Datencenter possède les enregistrements documentaires et leurs rattachements dans la cible.
2. **Une identité durable.** Personne, chantier, AKTE, Schicht, véhicule, document et version ont des identifiants persistants. Un nom ou une position dans le planning ne suffit pas à les identifier.
3. **Trois couches distinctes.** Le plan décrit une intention ; le Befund décrit un constat ; le Beleg apporte une pièce justificative. L'une ne devient pas l'autre par déduction.
4. **Une ignorance visible.** Une source non lue, refusée, ancienne ou partielle conserve cette limite. Elle ne produit ni zéro, ni preuve de conformité, ni absence supposée.
5. **Une décision humaine explicite.** Les propositions, corrections, acceptations, exceptions et actions qui engagent une personne ou l'argent suivent les droits du profil compétent.
6. **Une preuve conservée.** Une version signée ou utilisée pour une décision reste identifiable et inchangée. Sa correction crée une version reliée.
7. **Une action vérifiable.** Accepter une proposition, envoyer une demande et résoudre un manque sont trois événements différents.

## 4. Le modèle commun : objets, obligations, preuves et décisions

| Élément | Contenu essentiel | Règle |
| --- | --- | --- |
| Objet métier | Identifiant, domaine propriétaire, relations et faits métier | Reste chez son autorité métier |
| Document | Identité racine, type, origine, responsable et chaîne des versions | Une seule fiche documentaire dans la cible |
| Version | Contenu, période, auteur, provenance, pièces, signatures et historique | Une décision ou signature référence la version exacte |
| Pièce | Référence au binaire, rôle, format et empreinte calculée | PDF envoyé, scan de retour et miniature ont des fonctions distinctes |
| Zeiger | Objet lié, document/version, sens du lien, période, Schichten, auteur et confirmation | Un rattachement proposé ne compte pas comme preuve confirmée |
| Obligation | Objet, activité, périmètre, règle applicable, preuve requise, échéance et autorité | Peut exister avant toute réception de document |
| Couverture | Obligation, versions justificatives, période couverte, résultat et explication | Se recalcule depuis les règles et les sources autorisées |
| Décision | Acteur, geste, motif, date et versions consultées | Conserve ce qui était connu au moment du geste |
| Proposition | Situation, raisons, solutions, conséquences, préconditions et horizon | Se distingue de l'action exécutée |

Le Zeiger porte le sens du lien : « concerne cette personne », « justifie cette qualification », « couvre ces Schichten » ou « retour signé de cette version ». Un lien générique ne suffit pas à établir une preuve.

Une référence courante peut demander la version applicable aujourd'hui. Une signature, une acceptation, une facture liée ou un paquet d'audit doit conserver les versions exactes utilisées.

## 5. Le registre des obligations et la couverture

Le registre répond à la question : **pour cet objet, cette activité et cette période, que faut-il établir, avant quand, et qui peut le valider ?**

Une règle possède une source, une version, une autorité, des conditions d'application et des dates d'effet. Elle peut dépendre de la fonction, du chantier, du client, du contrat ou du type de prestation. Les domaines restent responsables de la définition de leurs exigences ; un modèle de langage ne crée aucune obligation.

Une attente issue du planning est prévisionnelle. Une prestation constatée peut produire une obligation effective selon la règle applicable. Une annulation ou une correction entraîne un réexamen tracé ; elle ne réécrit pas les décisions passées.

| Résultat | Signification |
| --- | --- |
| Couvert | Les preuves acceptées satisfont tout le périmètre connu |
| Partiellement couvert | Des jours, signatures ou éléments précis restent à établir |
| Manquant | Une obligation applicable est connue et la recherche complète autorisée n'a trouvé aucune preuve admissible |
| À vérifier | Une pièce existe mais son contrôle nécessaire reste ouvert |
| Échu ou pas encore valable | La validité ne couvre pas la période du besoin |
| Refusé ou en conflit | Une décision motivée ou des faits contradictoires empêchent l'utilisation |
| Non évalué | Une règle, une source ou une donnée nécessaire n'est pas disponible |

Les résultats peuvent être détaillés par partie de l'obligation. Une source inaccessible n'établit pas un manque. Un score global montre son périmètre, ses inconnues et ses blocages ; une exigence bloquante ne disparaît pas derrière un bon pourcentage.

Une exception autorisée conserve son motif, sa portée, son auteur et sa durée. Elle peut permettre un geste lorsque la règle le prévoit ; elle ne transforme jamais une preuve absente en preuve reçue.

## 6. Le premier parcours complet : le LN

### 6.1 Une source commune pour le digital et le papier

Le LN digital naît de la LN-Vorbereitung. Un papier reçu rejoint la Rückgabe du document et de la version correspondants après rapprochement confirmé. Lorsqu'aucun document correspondant n'existe, le profil habilité crée un Papier-LN avec sa pièce originale et sa provenance.

Un scan incertain reste « nicht zugeordnet ». Sa date de réception est connue ; son chantier, sa période ou sa version peuvent rester inconnus. L'ouverture depuis un chantier fournit un contexte de proposition, sans prouver le rattachement.

Le flux classique `state:ln` est lu en passerelle pendant la transition. Son origine et ses limites restent visibles. Le raccordement ne crée ni copie documentaire supplémentaire ni signature ou acceptation déduite sans justification.

### 6.2 Trois lectures du même Postfach

Le module vit dans **PLANUNG > Leistungsnachweise > Postfach**. Le Baustellen-Postfach lit la même source dans le périmètre du chantier ; la Sakra-Mappe présente les mêmes LN à signer.

| Lecture | Question | Contenu |
| --- | --- | --- |
| À traiter | Quel geste est attendu maintenant ? | Zuordnung, retours à contrôler, corrections, signatures et retards |
| Par période | Quels LN concernent ce jour, cette KW, ce mois ou cette année ? | Documents, versions courantes, filtres et comptes expliqués |
| Couverture | Les prestations qui exigent un LN sont-elles documentées ? | Attentes, preuves associées, couverture partielle et exceptions |

La lecture « À traiter » est recommandée comme entrée du LN-Manager. Chaque ligne montre le chantier, l'A-Nummer, le client, la période, l'identité du LN, sa version, son modèle, son support, sa situation et la prochaine action.

### 6.3 Des situations distinctes

Les états documentaires existants sont conservés pendant le raccordement : `Entwurf`, `zu ergänzen`, `gesendet`, `zurück erhalten`, `unterschrieben`, `abgelehnt`, `archiviert`. La libération pour signature et son libellé doivent être raccordés explicitement au parcours LN digital.

Le suivi distingue le modèle FWD / FSG / InfraGO, le support papier / digital / mixte, la circulation, les signatures, le retour et le contrôle manager. Un LN signé peut encore attendre son contrôle. Un scan déposé ne prouve pas à lui seul que toutes les signatures requises sont présentes.

Une situation se lit comme une phrase : « Papier reçu — page manquante — contrôle manager attendu ». Chaque refus nomme son motif et le geste possible.

### 6.4 Une Zuordnung unique

Les deux Postfächer appellent la même porte. Elle vérifie les droits, les identifiants durables, la période, la révision attendue et le motif ; elle conserve l'avant/après et l'écran d'origine.

Changer le rangement ne modifie pas le contenu signé. Si la nouvelle attribution contredit le PDF ou affecte une acceptation, le dossier signale l'écart et demande le réexamen nécessaire. Corriger la prestation attestée exige une nouvelle version.

Les vues relisent la révision commune. Une vue encore ancienne indique cette limite au lieu d'annoncer une actualisation supposée.

### 6.5 Le tri temporel et les comptes

Pour rester cohérent avec le concept détaillé du Postfach, le regroupement principal recommandé suit ces règles :

| Vue | Regroupement principal | Lecture de couverture |
| --- | --- | --- |
| Tag | Référence sous chaque jour couvert | Examine chaque jour et Schicht concernés |
| Woche | KW ISO du début, avec mention de la KW de fin | Retient tout LN chevauchant la semaine recherchée |
| Monat | Mois du début, avec mention de la fin | Retient tout LN chevauchant le mois recherché |
| Jahr | Année civile du début, avec mention de la fin | Retient tout LN chevauchant l'année recherchée |

Afficher aussi une référence dans chaque mois ou année traversé reste une variante à décider. Dans les deux variantes, une recherche de période et la couverture utilisent le chevauchement réel.

Sans période confirmée, le rangement provisoire utilise la réception et porte « Leistungszeitraum ungeklärt ». Les jours métier et les KW ISO ne sont pas décalés par une conversion d'horodatage.

Les totaux comptent les identités racines distinctes. Les versions et pièces sont comptées séparément ; les heures et montants ne sont pas répétés ou répartis entre les jours sans détail fiable. Les filtres couvrent chantier, client, modèle, support, état, signatures, contrôle manager et responsable ; la recherche retrouve A-Nummer, chantier, client et numéro.

### 6.6 Les gestes et la clôture

Ouvrir, voir et télécharger le PDF, envoyer selon le canal autorisé, déposer un retour papier, créer un Papier-LN, attribuer, réattribuer, demander une correction, renvoyer au manager et archiver passent par les portes compétentes.

La clôture documentaire d'une période vérifie les obligations et les versions acceptées. Elle conserve les exceptions et les inconnues. Elle ne vaut pas autorisation de facturer ni clôture comptable.

## 7. Chaque chantier devient un dossier vivant

Le dossier rassemble la continuité **Auftrag → Planung → réalisation constatée → LN → validation → facture → règlement**. Chaque étape conserve son autorité et ses sources.

Il permet de savoir quelles prestations sont établies, lesquelles attendent un retour, lesquelles sont liées à une facture et quels règlements sont effectivement confirmés. Les heures, montants et conditions viennent des domaines responsables ; une prévision de paiement reste distincte d'un paiement reçu.

Exemple hypothétique : « La prestation est constatée. Le LN est reçu mais le retour signé manque. Le contrôle documentaire reste ouvert. Voici le responsable et l'action proposée. » L'effet sur la facturation dépend ensuite de la règle applicable et du contrôle du domaine compétent.

Le Nachweis-Paket fige un chantier et une période : versions exactes, empreintes, rattachements, règles, décisions, signatures et lacunes déclarées. Une correction produit un nouveau paquet relié au précédent.

## 8. Le jumeau et les horizons

Le Zwilling est une projection commune des faits autorisés des domaines. Il relie personnes, fonctions, Schichten, chantiers, matériel, véhicules, logements, obligations et preuves sans devenir un second propriétaire de leurs données métier.

Chaque fait utile à une projection conserve sa source, sa période d'effet, son heure de lecture et ses limites. Le modèle est recalculé lors des changements pertinents ; il indique son actualité réelle.

La Vorschau propose aujourd'hui, la semaine, le mois et le trimestre. Elle distingue les besoins confirmés des scénarios et tient compte des délais de résolution : formation, renouvellement d'une pièce, recrutement ou réservation.

La Bedarfsprognose rapproche les besoins par fonction de la capacité qualifiée disponible pour la période. Une affectation prévue dans dix jours est contrôlée à cette date future, y compris les qualifications qui expireront entre-temps.

Exemple hypothétique : une qualification expire avant deux Schichten prévues. L'app nomme les affectations concernées, le délai utile, les solutions possibles et les données encore inconnues. Elle ne présente pas automatiquement une personne comme disponible parce que son planning n'a pas été lu.

Les premières simulations sont limitées et vérifiables : absence, qualification arrivant à échéance, nouveau chantier. Chacune conserve ses hypothèses, les faits de départ, les règles appliquées et les conséquences calculées. Une simulation ne modifie pas le réel.

## 9. Le Kompass et la coordination entre les rôles

Un même dossier d'action conserve son identité à travers les écrans. Les tâches nécessaires peuvent avoir des responsables distincts, sans multiplier les règles qui produisent le même constat.

| Profil | Ce que son Kompass privilégie |
| --- | --- |
| Sakra | Schicht du jour, changements, pièces à signer, contacts et gestes attendus |
| LN-Manager | Réceptions, contrôles, couvertures manquantes et clôtures documentaires |
| Einsatzleitung | Départs proches, capacités, confirmations et solutions aux blocages |
| Verwaltung / Fuhrpark | Preuves à vérifier ou renouveler et affectations futures concernées |
| Geschäftsführung | Risques, conséquences et décisions relevant de son autorité |

Chaque tâche possède un responsable, une échéance lorsqu'elle est connue, une action directe et une condition de clôture vérifiable. Une absence de responsable ou d'échéance est visible.

Le radar et le Morgen-Digest lisent la file existante. Les changements utiles, échéances franchies et décisions attendues sont prioritaires. Un report ou un refus motivé est respecté ; une situation revient à la date convenue ou lorsqu'un fait pertinent change. Un refus répété n'efface pas une obligation active.

## 10. Les Handlungsketten : un accord, des étapes contrôlées

Une chaîne prépare plusieurs gestes liés : remplacement, documents de Schicht, trajet, logement et communications requises. Avant le « oui », le profil voit les étapes, les effets, les autorisations nécessaires et les actions irréversibles.

L'exécution relit les préconditions et les révisions. Un changement significatif rend l'ancien accord insuffisant pour les étapes affectées. Chaque étape passe par sa porte, conserve son résultat et peut être reprise sans produire deux fois le même effet.

Une chaîne peut être partiellement réussie. L'écran distingue les étapes terminées, échouées, bloquées et encore à approuver. Une écriture locale ne constitue pas une transaction atomique entre tous les domaines et services externes.

Seules les étapes réellement réversibles proposent une annulation. Les autres nécessitent une correction ou une action compensatoire tracée. Un message déjà envoyé ou une signature donnée ne sont pas effacés. Les communications et engagements suivent les accords du profil habilité.

Chaînes recommandées : absence, entrée d'une personne, nouveau chantier, fin de chantier et préparation d'audit. Le droit à un seul accord dépend du périmètre et des droits de l'acteur ; les autorisations des autres responsables restent nécessaires.

## 11. Le Josan-Assistent et la mémoire d'expérience

L'assistant comporte trois étages :

1. **Faktenraum :** calcule et rassemble les faits avec les fonctions et droits de la maison.
2. **Formulation :** explique les résultats, leurs sources et leurs limites dans la langue de l'usager ; demande la précision nécessaire.
3. **Geste :** prépare une proposition acceptée, puis appelle la porte compétente après les validations requises.

« Bereite den LN der KW 40 vor » doit préciser le chantier et l'année si le contexte ne les établit pas. La réponse peut préparer les données connues ; elle ne transforme pas le plan en prestation réalisée.

Le Faktenraum et les formulations déterministes peuvent fonctionner avant le choix d'un modèle. La voix sur téléphone est une modalité d'accès ; elle ne change ni les droits ni les confirmations. La frontière des données du formulateur reste une décision explicite : externe, hébergé par la maison ou sans modèle. La pseudonymisation de noms ne suffit pas à garantir l'anonymat de tout un contexte.

L'Erfahrungsgedächtnis rassemble décisions, motifs, leçons humaines et statistiques avec leur périmètre. Une suggestion indique les cas comparables, leur nombre et leurs limites. Les règles de sécurité, de qualification, de droit et d'argent restent explicites ; une corrélation ne les remplace pas et ne justifie pas une décision automatique sur une personne.

## 12. Le Compliance-Radar et la mesure de l'utilité

Le radar rapproche les exigences DB, QMS et métier des preuves disponibles. L'Audit-Probe prépare une revue interne sur un périmètre nommé avec les lacunes connues ; elle ne garantit pas le résultat d'un audit externe.

Les indicateurs recommandés sont :

- délai entre prestation constatée et LN accepté ;
- retours, obligations et contrôles en retard ;
- ressaisies et temps de traitement ;
- délai utile entre détection d'un risque et échéance ;
- temps nécessaire pour préparer un Nachweis-Paket ;
- propositions acceptées, corrigées, reportées ou refusées, avec leurs motifs ;
- résultats effectivement observés après les actions.

Le point de départ, la population et la période de chaque mesure sont conservés. Une proposition acceptée suivie d'un bon résultat ne démontre pas à elle seule qu'elle a évité le problème. Toute estimation causale exige une méthode distincte et annoncée.

## 13. Fiabilité, droits et modernisation

La cible utilise des tables indexées, des lectures par page, des projections ciblées, des miniatures et des binaires chargés à la demande. L'extraction de texte est conservée par version et méthode pour éviter les traitements répétés ; un changement de contenu ou de méthode peut justifier une nouvelle extraction.

Les portes de mutation sont sérielles et tracées. Pour les écritures concurrentes entre utilisateurs, l'autorité persistante contrôle aussi les révisions et l'unicité ; une file dans un seul navigateur ne suffit pas. Les lectures et écritures appliquent la matrice et les restrictions de l'objet jusque dans la recherche, les aperçus et les exports.

Le téléphone peut disposer du plan, des contacts et des pièces utiles en lecture hors ligne, avec leur date d'actualisation. Les gestes pris en charge hors ligne restent « en attente » jusqu'au résultat de la synchronisation ; ils conservent l'heure du geste et celle de la réception serveur. Les conflits passent par un réexamen explicite.

Les performances sont mesurées sur des volumes représentatifs : ouverture des vues, recherche, pagination, aperçu, recalcul de couverture et fraîcheur des projections. Les objectifs chiffrés sont fixés après mesure de référence.

Archivage, conservation et suppression physique sont des notions distinctes. Aucune purge automatique de preuve n'est introduite ici. Les durées par catégorie et les éventuelles procédures de suppression doivent être définies dans une politique versionnée.

## 14. Migration et ordre de réalisation

La migration commence par un registre versionné des sources, identités, versions et correspondances. Le semis est relançable sans créer de doublons ; il conserve les origines et laisse les rapprochements incertains à confirmer.

Chaque parcours basculé possède une autorité d'écriture nommée. Les formes anciennes restent lisibles en passerelle jusqu'à la vérification des identités, pièces, droits, signatures, décisions et sauvegardes. Un retour technique au fonctionnement précédent ne doit pas perdre les écritures produites après la bascule.

| Étape recommandée | Livraison | Condition de passage |
| --- | --- | --- |
| 1. Parcours LN commun | Registre documentaire pour les LN, digital et papier, Zuordnung unique, deux Postfächer et passerelle classique | Identités, pièces, versions, droits et comptes concordants |
| 2. Obligations et preuves | Attentes LN, couverture, tâches, clôtures et dossiers de preuves ; extension progressive aux domaines | Manques explicables, inconnues visibles, résolution contrôlée |
| 3. Vorschau et chaînes ciblées | Horizons, capacité par fonction, quelques simulations et chaînes vérifiables | Préconditions relues, échecs repris, impacts et accords tracés |
| 4. Assistant et expérience | Faktenraum, formulations, éventuel modèle, voix et mémoire d'expérience | Réponses sourcées, gestes gardés, résultats observables |

La qualité des données, la fiabilité et les mesures commencent dès la première étape. Les autres dimensions du catalogue Smart s'appuient ensuite sur ce socle selon leur priorité décidée.

## 15. Les critères d'acceptation du premier parcours

1. Un même LN se retrouve dans les deux Postfächer avec la même identité, version courante et Zuordnung ; une lecture ancienne le signale.
2. Un retour papier rejoint la bonne version ou reste explicitement à rapprocher ; les originaux sont accessibles.
3. Un LN multi-jours apparaît selon le tri choisi et compte une fois dans le total des documents uniques.
4. Une prestation soumise à une obligation peut être signalée sans LN reçu ; une prestation inconnue n'est pas inventée.
5. Signature, réception, libération et acceptation restent distinctes ; modifier le contenu ne transfère aucune signature.
6. Une source absente, refusée ou partielle produit une limite lisible, jamais un faux zéro ou une fausse couverture.
7. Une Zuordnung ou une correction conserve son motif, son auteur, sa révision et ses conséquences à examiner.
8. Le contrôle d'une preuve recalcule les obligations concernées ; accepter une proposition ne clôt pas automatiquement le dossier.
9. Les parcours digital, papier, mixte et classique restent utilisables dans le périmètre autorisé.
10. Les mesures de référence et les résultats du parcours sont disponibles sans prétendre à des gains non mesurés.

## 16. Les décisions à trancher

| Sujet | Recommandation ou question |
| --- | --- |
| Premier périmètre | Commencer par le parcours LN complet pour vérifier les trois concepts ensemble |
| Emplacement | Onglet Postfach dans Leistungsnachweise ; décider séparément si une entrée directe est utile |
| Libération LN | Confirmer le libellé, notamment « Bereit zur Unterschrift », et son raccordement au modèle existant |
| Migration classique | Passerelle de lecture d'abord, puis bascule contrôlée des écritures |
| Tri mois / année | Groupe principal du début avec recherche par chevauchement, ou référence dans chaque groupe traversé |
| Création Papier-LN | Définir les profils habilités et le traitement des scans sans attribution |
| Obligations | Nommer les autorités, échéances, exigences bloquantes et exceptions autorisées |
| Conservation | Définir les durées par catégorie et les conditions d'archivage |
| Zeiger proposés | Métadonnées déterministes dès le socle, confirmation humaine avant couverture |
| Horizons | Choisir les horizons par profil et le délai de rappel pertinent |
| Chaînes | Définir lesquelles peuvent être approuvées en une fois et les gestes nécessitant un autre accord |
| Assistant | Fixer la frontière des données, l'usage éventuel d'un modèle et la place de la voix |

La réussite du concept se vérifie sur une continuité concrète : une prestation constatée produit une attente de preuve, un document digital ou papier la satisfait après les contrôles requis, les manques déclenchent des actions contextualisées, et chaque rôle voit la suite qui relève de lui.
