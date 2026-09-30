# KONZEPT Le Datencenter comme source unique de documents et de preuves

Version 2 du 30.09.2026, clause 267. Proposition d'architecture et de produit ; les capacités nouvelles décrites ci-dessous restent à construire.

Wortlaut 267 (30.09.2026, vers 20h05), mot pour mot : « optimise egalement le datacenter de l app .. qui est la source de tout les document de tout les abteilung..chaque autre abteilung n ont plus a faire des copie particulier mais pointe juste leur zeiger dans le document sur le datencenter ....le data center doit etre mieux programmer , mieux optimiser , moderniser , tres tres intelligent ».

Le Datencenter devient la mémoire documentaire de Josan. Pour chaque objet et chaque période, il peut expliquer quelles exigences sont couvertes, par quelles versions de quelles pièces, ce qui reste incertain et quelles actions permettraient de résoudre un manque. Il peut aussi reconstituer les preuves disponibles au moment d'une décision passée. C'est le socle documentaire de l'app qui « mitdenkt » (268), et la source du Leistungsnachweis-Postfach (266).

## 1 Ce qui existe dans le code

Le Datencenter agrège en lecture les documents détenus par les domaines, avec un classement par origine, un routage par profil, un tri modifiable, une couche de suivi et les dates de validité connues. `sammleDokumente` relit leurs formes respectives ; `dateien/qualitaet.js` porte déjà des contrôles de qualité, de doublons et de complétude. Le catalogue `KATEGORIEN` déclare actuellement quinze catégories, contrairement aux dix-sept annoncées dans la première version du concept.

Les binaires passent par le magasin `file:<id>` et son index de sauvegarde. Les documents sortants disposent déjà d'un modèle plus riche dans `lib/dokument` : identité, chaîne de versions, champs avec provenance, signatures, retour papier et gel des versions signées. Ce modèle est un point de départ ; sa généralisation devra couvrir les pièces entrantes, les Zeiger, les exigences et leurs droits spécifiques.

Ces constats proviennent de la lecture du code du 30.09, sans nouvelle mesure de performance ni recette fonctionnelle dans cette révision du concept. Sources principales : `src/modules/datencenter/{logic,repository}.js`, `src/modules/dateien/qualitaet.js`, `src/lib/dokument/{objekt,ablage}.js`, `src/lib/files.js`.

## 2 Le rôle du Datencenter dans toute la maison

Le Datencenter possède l'identité des documents, leurs versions, leurs fichiers, leurs rattachements, leur provenance et l'historique de leur utilisation comme preuves. Chaque Abteilung garde ses objets métier et, lorsqu'elle en a besoin, une référence au document. Le nom, le fichier, les dates et les versions se lisent par un contrat commun ; aucun domaine ne maintient sa propre fiche documentaire.

Les autorités métier restent nommées. Le LN-Management accepte un LN ; la Verwaltung vérifie un Nachweis ; le Fuhrpark traite une pièce de véhicule. Le Datencenter conserve leur décision et calcule la couverture documentaire selon les règles versionnées applicables. Déposer un fichier, confirmer son rattachement et accepter sa valeur comme preuve sont trois gestes distincts.

La chaîne de raisonnement est explicite : **exigence applicable → preuve requise → document et version → objet et période couverts → décision possible**. Le plan fournit des besoins futurs ; un Befund fournit un constat ; une pièce fournit un justificatif. Ces couches conservent leur provenance et ne deviennent pas interchangeables.

## 3 Le modèle documentaire

Une fiche unique peut posséder plusieurs versions et plusieurs représentations physiques. Le PDF envoyé, sa miniature et le scan revenu signé ont chacun une fonction explicite ; ils appartiennent au même parcours documentaire sans être confondus.

| Élément | Ce qu'il conserve | Règle essentielle |
| --- | --- | --- |
| Dokument | Identité stable, nom, type, origine, responsable du traitement | Le même document se retrouve depuis tous les modules. |
| Version | Identifiant propre, prédécesseur, contenu, période, auteur, dates, état | Une version figée ne se réécrit pas. |
| Fichier | Référence au binaire, format, rôle, empreinte calculée sur les octets | Un identifiant de fichier n'est pas une empreinte de contenu. |
| Zeiger | Document, objet stable, rôle du lien, période ou Schichten, auteur, confirmation | Le rattachement est conservé une fois dans le Datencenter. |
| Information extraite | Champ, valeur, page ou zone source, méthode, confiance, validation | Lire un champ ne suffit pas à en faire une vérité validée. |
| Exigence | Source, version de règle, périmètre, dates d'effet, conditions, autorité | Les obligations ne sont pas inventées par un modèle. |
| Couverture | Exigence, objet, période, versions justificatives, résultat et explication | Elle se recalcule depuis les sources et les règles. |
| Décision | Acteur, geste, motif, règles et versions consultées, horodatage | On peut expliquer ce qui a autorisé ou empêché le geste. |

Les Zeiger utilisent des identifiants persistants de personnes, véhicules, logements, AKTE et Schichten. Une position de bloc dans une semaine reste un repère de compatibilité, jamais l'identité durable du chantier. Un lien contient aussi son sens : « concerne cette personne », « justifie cette qualification », « couvre ces Schichten », « retour signé de cette version », « annexe de cette facture ». Un lien générique ne suffit pas à établir une preuve.

Pour l'usage courant, une référence peut demander la version actuellement applicable. Pour une signature, une acceptation, une décision ou un paquet d'audit, elle désigne la version exacte utilisée. Une nouvelle version ne remplace jamais silencieusement la preuve d'une décision passée ; les signatures restent attachées au contenu signé.

L'origine reste traçable. Les tris, regroupements et classements d'affichage restent modifiables sans réécrire la provenance. Les états sont séparés : traitement du document, validité temporelle, vérification et acceptation pour un usage donné. Un LN peut être reçu et signé tout en restant refusé par le manager, ou accepté pour trois journées sans couvrir une quatrième.

## 4 Le temps et la mémoire des décisions

Le Datencenter distingue la période que la pièce couvre de la date à laquelle Josan l'a reçue, vérifiée et utilisée. Une pièce reçue tard peut justifier une période passée ; elle ne permet pas d'affirmer que l'entreprise la possédait déjà au moment d'une planification. Une correction conserve la valeur précédente, son auteur et sa date.

Deux lectures deviennent possibles : « quelles preuves couvrent aujourd'hui cette période ? » et « quelles preuves étaient connues et validées au moment de cette décision ? ». La seconde conserve aussi les versions des exigences et les rattachements alors connus. Une modification du catalogue ne réécrit pas les décisions historiques.

Un LN qui traverse deux KW ou deux mois couvre les jours et Schichten explicitement concernés. Il apparaît dans chaque vue pertinente par ses Zeiger, sans copie et sans double comptage. Une date de dépôt, un nom de fichier et une date de prestation restent trois informations distinctes. Les jours métier suivent le calendrier de la maison ; les instants de réception et de signature restent horodatés.

## 5 Le moteur de couverture documentaire

La question centrale devient : **pour cet objet, cette activité et cette période, quelle exigence est satisfaite, par quelle preuve, et pourquoi ?** Les exigences peuvent dépendre de la fonction, du client, du type de chantier, de la Schicht, du véhicule ou du contrat. Leur source, leur responsable et leur période d'effet figurent dans le catalogue commun ; les domaines cessent de réimplémenter chacun leur contrôle documentaire.

| Résultat | Ce que le Datencenter explique |
| --- | --- |
| Couvert | La règle applicable et les versions acceptées couvrent tout le besoin. |
| Partiellement couvert | Les jours, personnes, signatures ou éléments encore manquants sont nommés. |
| Manquant | L'exigence est connue et aucune preuve admissible n'a été trouvée dans les sources disponibles. |
| Échu ou pas encore valable | La période de validité ne couvre pas le besoin demandé. |
| À vérifier | Une pièce ou un champ existe, mais sa validation nécessaire manque. |
| Refusé | Le responsable a refusé cette pièce pour cet usage, avec son motif. |
| En conflit | Des sources ou versions incompatibles empêchent une conclusion. |
| Non évalué | Une source, une règle ou une donnée nécessaire est indisponible ou inconnue. |

L'inconnu ne devient ni « couvert » ni « manquant ». Une absence d'accès ne prouve pas une absence de pièce. Un pourcentage de complétude indique son périmètre et ne masque jamais une exigence bloquante derrière beaucoup d'éléments secondaires satisfaits.

Le radar « nicht planbar », les vues des domaines, la file de décision et le Morgen-Digest lisent ce même résultat. Le Datencenter apporte le résultat documentaire à la planification ; les autres causes de non-planifiabilité restent chez leurs autorités. Un blocage documentaire suit une règle explicite pour l'activité et la période concernées. Toute exception permise par cette règle conserve son autorité, son motif et sa portée ; elle ne transforme pas une pièce manquante en pièce reçue.

## 6 L'intelligence qui anticipe et propose une résolution

### Retrouver et répondre avec ses sources

La recherche comprend les mots de la maison : A-Nummer, AKTE, KW, fonction, personne, immatriculation, fournisseur et numéro de facture. Elle combine identifiants, filtres, vocabulaire métier et texte des pièces. Une réponse à « quels LN manquent pour ce chantier ? » cite les exigences, les périodes et les documents examinés ; elle distingue les sources disponibles de celles qu'elle n'a pas pu lire.

Le texte d'un PDF se traite une fois par fichier et version d'extracteur. Un scan sans couche texte demande une reconnaissance de caractères, distincte de la lecture PDF. Chaque champ proposé renvoie à sa page ou à sa zone source. Les erreurs, ambiguïtés et pages illisibles restent visibles ; une date lue automatiquement n'ouvre pas seule un droit ni une couverture.

### Comprendre les rattachements sans les inventer

Lors d'un dépôt depuis un dossier explicitement choisi, ce choix humain fournit le Zeiger. Pour une pièce sans contexte certain, le Datencenter propose un rattachement et explique ses indices : numéro de chantier, nom reconnu, période, rapprochement avec une pièce existante. L'humain peut accepter, corriger ou refuser. Une proposition non confirmée ne compte jamais dans la couverture.

Un dépôt multiple présente les propositions dans une file de traitement : aperçu, objet proposé, type, période, indices et ambiguïtés. Les corrections enrichissent le vocabulaire de recherche et les prochains classements proposés ; elles ne créent pas automatiquement des obligations ou des droits.

### Montrer l'impact avant l'échéance

La veille à 30, 60 et 90 jours reste utile. Elle gagne une lecture du plan : quelles Schichten déjà prévues seront touchées, quels chantiers dépendent de la pièce, à quelle date la première conséquence apparaît et qui peut la résoudre. Une pièce sans utilisation prévue peut rester un renouvellement à préparer ; une pièce qui conditionne plusieurs affectations proches devient une priorité expliquée.

Le moteur propose les issues disponibles à partir des faits : déposer une pièce déjà reçue, rattacher une version existante, vérifier un retour, préparer un renouvellement ou demander au Planungsassistent des candidats disposant de la qualification requise. La qualification documentaire est une condition parmi les autres contrôles du plan. Les délais historiques peuvent aider à anticiper un retard de Rückgabe ; ils sont affichés comme estimations et ne changent pas les échéances obligatoires.

### Détecter les conflits et fermer les manques

Le Datencenter rapproche les doublons exacts par empreinte et les doublons probables par leurs références et leur contenu. Deux scans semblables ne sont pas fusionnés automatiquement. Réutiliser un même binaire ne fusionne pas deux actes métier distincts et ne révèle pas leur existence à un profil sans droit.

La veille détecte aussi les pièces sans rattachement, les liens vers des objets introuvables, les pages manquantes, les champs contradictoires, les versions concurrentes, les retours signés rattachés à une mauvaise version et les usages d'une version remplacée. Une anomalie suit un parcours : constat, responsable, résolution proposée, décision, contrôle du résultat. Accepter une tâche ne signifie pas que le manque est résolu ; la couverture doit ensuite être recalculée.

### Coordonner une action sur accord humain

Une proposition peut regrouper plusieurs gestes visibles : rattacher la pièce, la faire vérifier, recalculer la couverture et résoudre l'anomalie correspondante. Chaque étape passe par sa porte et ses droits. Les préconditions sont relues avant exécution ; une validation ancienne n'autorise pas une action sur des faits qui ont changé. Les étapes réussies et échouées restent distinctes, et seules les actions réellement réversibles proposent une annulation. Aucun envoi externe ni aucune signature ne découle du simple dépôt d'une pièce.

Les propositions alimentent la file et le Morgen-Digest existants. Un même manque touchant plusieurs modules forme un dossier avec ses impacts et les tâches de ses responsables. Un refus ou un report ne réapparaît qu'à la date convenue ou en présence d'un fait nouveau pertinent.

## 7 Les dossiers vivants et le Nachweis Paket

Chaque personne, véhicule, chantier, période ou logement dispose d'une vue documentaire composée depuis les mêmes sources. Elle répond à quatre besoins : voir les preuves applicables, comprendre les manques, anticiper les conséquences et retrouver les décisions passées. Le Leistungsnachweis-Postfach et le Baustellen-Postfach lisent les mêmes rattachements ; une Zuordnung faite dans l'un se retrouve dans l'autre, sans synchronisation de copies.

Dans l'écran existant du Datencenter, trois regards sont proposés : les documents, les dossiers par objet et période, et les situations à résoudre. La fiche d'une pièce rassemble aperçu, origine, versions, validités, Zeiger, exigences couvertes, impacts et Verlauf. Les actions restent accessibles dans les écrans métier ; aucune nouvelle entrée de menu n'est nécessaire à ce concept.

Le Nachweis-Paket est une photographie figée d'un chantier et d'une période. Son manifeste contient les versions exactes des pièces, leurs empreintes, leurs rattachements, les décisions d'acceptation, les versions des exigences, les signatures et les lacunes déclarées. Un paquet incomplet peut être préparé mais se présente comme incomplet. Une correction produit un nouveau paquet relié au précédent.

Les empreintes permettent de vérifier l'intégrité par rapport au manifeste conservé. Elles ne prouvent, à elles seules, ni la véracité du contenu ni l'identité d'un signataire. Le paquet doit expliquer ce qu'il démontre et ce qu'il ne permet pas de conclure. L'export applique les droits du demandeur à chaque pièce incluse.

## 8 Les portes et la fiabilité

Les portes communes couvrent le dépôt, le rattachement et son retrait, la confirmation d'informations, la vérification ou l'acceptation selon le métier, la nouvelle version, le changement d'état et l'archivage. Elles nomment l'acteur, le motif, les objets touchés et les versions concernées. Retirer un lien le clôt dans l'historique ; archiver conserve la pièce et ses usages comme preuves.

La sérialisation porte sur l'objet documentaire concerné. Les contraintes d'unicité, les versions attendues et les transactions côté serveur protègent les écritures entre plusieurs navigateurs ; une file locale seule ne suffit pas. Un identifiant d'opération rend le rejeu d'un dépôt ou d'une migration sans doublon. L'écriture métier et son événement durable sont enregistrés ensemble ; l'indexation et les notifications peuvent ensuite être reprises sans perdre la trace.

Le dépôt confirme la présence du binaire et de sa fiche avant d'annoncer une réussite. Un traitement interrompu est reprenable et visible. Recherche, miniatures et couverture sont des projections reconstruisibles, avec leur version et leur fraîcheur. Un index en retard ne suffit jamais à autoriser une action qui exige une preuve à jour ; la porte vérifie les sources faisant autorité.

Les droits restent ceux de la matrice, avec les restrictions propres aux personnes, à la santé, à la paie et aux zones de signature. Le domaine `dateien` ne remplace pas ces restrictions. Les contrôles s'appliquent côté serveur aux fichiers, métadonnées, résultats, extraits, propositions et exports ; un Zeiger n'élargit aucun droit. Le routage « mon domaine » reste un choix d'affichage.

L'assistant formule à partir de faits autorisés et de leurs sources. Une réponse conserve son périmètre et ses incertitudes ; le contenu d'une pièce reste une donnée à analyser. Le recours éventuel à un modèle externe suit la décision sur les données prévue dans le concept 268, sans devenir une dépendance du socle documentaire.

## 9 La migration vers une seule autorité

La généralisation part du modèle existant `lib/dokument` et de son magasin `state:dokumente`. Avant de créer une nouvelle clé, l'implémentation vérifie si ce registre peut être étendu ou repris derrière le contrat commun. La cible est un registre canonique dans des tables Supabase indexées, avec leur classe, leur sauvegarde et leurs droits. Une passerelle KV temporaire doit avoir un périmètre et une condition de retrait ; elle ne devient pas un second propriétaire permanent.

1. **Inventorier.** Pour chaque domaine : formes de référence, fichiers, versions, liens, dates, droits, chemins de lecture et d'écriture. Une pièce au format ambigu reste à vérifier.
2. **Inscrire une fois.** Le semis utilise une correspondance durable entre source historique et identité canonique. Il conserve les références existantes et crée les Zeiger explicitement présents. Les rapprochements déduits restent des propositions. Rejouer le semis ne crée ni document ni version supplémentaire.
3. **Comparer.** Les nouvelles lectures sont confrontées aux anciennes : pièces visibles par profil, liens, versions, périodes, états, exports et accès aux binaires. Les écarts sont expliqués avant bascule.
4. **Basculer par domaine.** Une seule autorité d'écriture est désignée à chaque étape. Le domaine passé aux portes communes cesse d'écrire son ancienne fiche documentaire ; sa passerelle relit le registre canonique sous la forme attendue par les consommateurs restants. La double écriture durable est exclue.
5. **Retirer la passerelle.** Après vérification des lecteurs, sauvegardes et recettes, les formes anciennes cessent d'être utilisées. Un retour de migration a une procédure explicite qui réconcilie les écritures nouvelles ; il ne réactive pas deux autorités concurrentes.

Les identités des Ausgangsdokumente, leurs versions, leurs signatures et leurs Rückgaben sont reprises sans réémission. Les anciens liens demeurent résolubles. Une cible archivée garde ses documents historiques ; une cible introuvable produit une anomalie distincte. Le semis ne supprime aucun original.

## 10 Modernisation et mesures

Les requêtes portent sur des colonnes et index pour l'identité, l'objet, le type, la période, l'état et les échéances. Les relations entre pièces et objets peuvent être servies par ces tables ; un graphe documentaire ne nécessite pas d'emblée une base de graphes supplémentaire. Les caches restent des vues reconstruites, sans seconde vérité documentaire.

Le chargement se fait par page, avec compteurs autorisés, miniatures légères et binaires à la demande. Extraction de texte, reconnaissance des scans, empreintes, aperçus et rapprochements se traitent en arrière-plan, avec reprise et suivi des erreurs. Modifier un Zeiger ne relance pas l'extraction d'un PDF inchangé. Les recalculs ciblent les exigences et objets touchés ; aucune ouverture de liste ne relit toute la maison.

Les performances sont mesurées avant et après sur un corpus nommé : première page, recherche exacte et textuelle, ouverture d'un dossier, aperçu, mémoire, volume réseau, délai d'indexation et temps de recalcul. Les mesures distinguent cache froid et chaud, téléphone et ordinateur. Les budgets existants de la maison s'appliquent ; ce concept n'annonce aucun gain chiffré sans mesure.

L'utilité se mesure aussi : proportion de pièces sans rattachement, délai jusqu'à vérification, alertes pertinentes, propositions corrigées, manques résolus avant la première Schicht touchée et temps de préparation d'un Nachweis-Paket. Une alerte ou un clic accepté ne compte pas comme une résolution.

## 11 Exemple de parcours complet

Exemple fictif : un certificat expire dans dix jours et concerne plusieurs Schichten planifiées après cette échéance.

Le Datencenter identifie la version, sa période, l'exigence applicable et les affectations touchées. Il explique : « ce certificat ne couvrira pas ces Schichten à partir de cette date ». La Verwaltung voit la tâche de renouvellement ; l'Einsatzleiter voit l'impact sur le plan. Les deux regards portent le même dossier documentaire.

Si une pièce renouvelée est déjà reçue, le Datencenter propose de la rattacher et de la vérifier. Sinon, il propose la préparation du renouvellement et, si les sources disponibles le permettent, une recherche de candidats auprès du Planungsassistent. Les alternatives disent leurs limites ; aucune affectation n'est changée silencieusement.

Après dépôt et validation par l'autorité compétente, le moteur recalcule la couverture et contrôle les Schichten concernées. Le dossier n'est résolu que si leurs exigences documentaires sont effectivement satisfaites. L'ancienne version reste dans les preuves historiques. Une consultation ultérieure peut distinguer ce qui était connu avant le renouvellement de ce qui a été reçu ensuite.

## 12 Livraison et choix proposés

| Phase | Résultat attendu | Condition de sortie |
| --- | --- | --- |
| K1 Le modèle et la migration | Contrat commun, identités, versions, Zeiger, portes, droits, trace durable, semis reprenable et comparaison des lectures | Aucun original perdu, semis rejouable sans doublon, anciens liens résolus, accès vérifiés et une autorité par écriture. |
| K2 Les domaines et la couverture | Bascule des flux, catalogue versionné, couverture commune, impacts dans le plan et les Postfach, premiers dossiers de résolution | Les domaines concernés lisent le même résultat et n'entretiennent plus de fiches documentaires concurrentes. |
| K3 La compréhension et l'anticipation | Texte et OCR, recherche métier, rapprochements, propositions expliquées, délais estimés, Nachweis-Paket et mesure de l'utilité | Sources consultables, incertitudes visibles, propositions humaines confirmées et résultats suivis. |

Les premiers calculs déterministes de couverture arrivent en K2. La valeur du Datencenter ne dépend donc pas de l'arrivée d'un modèle de langage en K3. Des propositions simples de Zeiger fondées sur les métadonnées existantes sont recommandées dès K1, dans une file de confirmation ; leur absence de validation les exclut du calcul de couverture.

La construction vérifie notamment : rejeu et reprise de migration, écritures concurrentes, signature d'une version ensuite remplacée, pièce reçue tard, LN traversant plusieurs périodes, source indisponible, retrait d'un lien et recherche sous droits restreints. Chaque phase suit les bancs à deux étages, la chaîne, le Gate Sweep, les recettes sur staging et les captures de la maison.

Les décisions de Wilfrid portent sur la politique de conservation par catégorie, les autorités d'acceptation lorsque le métier ne les a pas encore définies, les exigences bloquantes et leurs éventuelles exceptions, puis le recours éventuel à un modèle externe. Les durées et règles ne sont pas inventées dans ce concept. L'archivage se distingue de la conservation ; aucune purge physique automatique de preuve n'est introduite. La politique retenue sera versionnée et tracée.
