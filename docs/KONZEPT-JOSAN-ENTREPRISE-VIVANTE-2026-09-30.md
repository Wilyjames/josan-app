# KONZEPT — Josan, une entreprise vivante dans l'app

Date : 30 septembre 2026. Version 2, adaptée à l'app telle qu'elle est et à ce qui se fait (ordre de Wilfrid : « adapte-le par rapport à l'app et ce qui se fait »). La version 1, rédigée dans une autre fenêtre le même soir, est conservée dans son esprit ; ce qui change ici, ce sont les faits mesurés sur la tête v2-socle 22f33dbd (30.09, 23h), les noms de fichiers, les travaux en cours et l'ordre de réalisation réel.

**Josan connaît ce qui est prévu, distingue ce qui est réellement fait et prouvé, anticipe les blocages et prépare la prochaine action pour la bonne personne.**

## 0. Où en est l'app aujourd'hui (mesuré), et ce qui se fait ce soir

1. **En ligne dans les deux mondes** (e21fc26c, 30.09 18h09 ; bundle index-Djvoyz1R.js vérifié sur les trois hôtes) : le monde des documents sortants (`src/lib/dokument` : objet à versions chaînées, portes sérielles, signatures dans l'app, Rückgabe papier, PDF mesuré et relu, gabarits Checkliste / Kontrolle / LNW FWD, FSG, InfraGO), les zones de signature et leurs ayants droit, l'hôte de la Dispo qui signe, l'envoi dans l'app, WhatsApp et le téléchargement, le Datencenter en agrégation (quinze catégories mesurées : ln, rechnung, tankbeleg, anfrage, fahrzeug, protokoll, ma_dokument, au, lohn, foto, anschlag, bericht, ausgangsdokument, dokumentation, sonstiges), la file unique de décision (seize règles dans `src/lib/entscheidungen.js`), le radar et le Morgen-Digest, la Zeiterfassung et le réajustement du Lohn-Manager, la Wirtschaft et l'Unterkunft-Entscheidung, la classification par fonction, le matériel à une seule source.
2. **Fusionné, pas encore déployé** (22f33dbd) : L2, le LN digital (le manager corrige cellule par cellule, `korrektur.js`, `LnwBearbeiten`, le n° 12 lu des manuels, la Blockschrift SAKRA après signature, le retour au manager `anManagerZurueck`), la revue premium et ses correctifs, les cinq concepts.
3. **En cours, dans des arbres séparés** : W5 (la planification, clauses 241 à 262, App.jsx), M1 (la Sakra ouvre et signe depuis sa Mappe : `MaDokument`), L3 (le Leistungsnachweis-Postfach, paliers 1 et 2 de son concept), L4 (le dossier de confiance du LN, palier 2 de son concept : libération explicite, version distribuée conservée, contrat de complétude par modèle, preuves serveur, demandes de correction, responsable de collecte, événements de circulation, dimensions), puis I1 et I2 (les intégrations Lohn, LN, Material, Verwaltung dans App.jsx). Les autres fenêtres : la libération QM de la Kontrolle et les décisions de la revue (270), le Tankgeld contre l'Unterkunft (269), l'adaptation du concept du Datencenter.
4. **La preuve** : 535 portes au Gate Sweep, 568 fonctions au registre des écrans (99 pas encore rejouées sur staging), la loi du code à cinq clauses sans preuve, la chaîne de déploiement qui rejoue 1 750 fichiers de bancs avant chaque bascule.

Tout ce qui suit est écrit contre ces faits : « en ligne », « en cours » ou « à construire », jamais un futur présenté comme un présent.

## 1. La promesse et les concepts réunis

L'usager répond depuis son écran à cinq questions : qu'est-ce qui est prévu, qu'est-ce qui est réalisé, quelles preuves avons-nous, qu'est-ce qui manque, quel geste permet d'avancer ?

| Niveau | Fonction | Où il vit dans l'app | État |
| --- | --- | --- | --- |
| LN digital (263) | Corriger, libérer, envoyer, faire signer, recevoir | `lib/dokument`, `modules/ln`, `MaDokument` | L2 fusionné ; M1, L4 en cours |
| Leistungsnachweis-Postfach (266) | Recevoir, ouvrir, attribuer, ranger, suivre, par période | `modules/ln/postfach*`, `LnPostfach`, section LN du Baustellen-Postfach | L3 en cours |
| Datencenter (267) | Posséder les documents, leurs versions, pièces et Zeiger | `modules/datencenter`, `lib/dokument`, table `ausgangsdokumente` | Agrégation en ligne ; propriété à construire (K1 à K3) |
| Smart (268) : Zwilling, Vorschau, Kompass, chaînes, assistant | Relier, projeter, proposer, agir en chaîne | `lib/entscheidungen.js` (la file), `planungsAssistent.js`, `koordination` | La file et l'assistant de planification en ligne ; le reste par vagues |

Le lien central est le **registre des obligations** : ce que Josan doit posséder, faire vérifier ou faire réaliser pour un objet, une activité et une période. Il existe déjà en germes séparés : les types de documents obligatoires par fonction avec leur régime de blocage (`modules/verwaltung/logic.js`, « nur_abgelaufen » / « auch_fehlend »), les Unterweisungen et leur échéance (`lib/unterweisung-stand.js`), la règle « un LN par Baustelle et par Leistungszeitraum » (`lib/lnw.js`, clause 237), la QM-Freigabe de la Kontrolle, les exigences de la DB (concept DB, réformes R1 et R11). Le registre les réunit ; il ne les remplace pas.

## 2. Les fondations déjà présentes, nommées

`src/lib/dokument/objekt.js` (identité `wurzel`, versions `versionsKette`, couches plan / befund / beleg, gel du contenu signé `inhaltGesperrt`, Rückgabe), `ablage.js` (les portes sérielles : entwurfAnlegen, nachfuehren, versionAnlegen, zustand, rueckgabe, exportieren, versenden, geteilt, unterschreiben, korrigieren, anManagerZurueck ; à venir par L3 et L4 : zuordnen, papierLnAnlegen, akzeptieren, korrekturAnfordern, kwSchliessen, freigeben, geoeffnet), `unterschrift.js` (le droit suit la zone), `pdf.js` (mesuré avant d'écrire, relu par pdf.js), `gabarite.js` (le gabarit reconstruit, jamais copié), `src/lib/storage.js` (versions et collisions, n°428 : la révision du magasin est celle que les concepts appellent « révision attendue »), `src/lib/verlauf.js` (la trace universelle : qui, quand, avant, après, motif, pièces ; codes d'action K-1676), `src/lib/entscheidungen.js` et `modules/koordination/sichten.js` (la file unique, le radar, le digest), `modules/datencenter/logic.js` (l'agrégation par origine, la validité transportée, la complétude par `dateien/qualitaet.js`), `lib/planungsAssistent.js` (les candidats et leur « Warum »), `modules/statistik/wirtschaft.js` (lacunes, comparaison, Befunde, simulateur), `modules/unterkunft/entscheidung.js` (la décision de logement et sa formule).

Ce qui manque et que ce concept ajoute : la propriété documentaire unifiée (267), les obligations généralisées, le jumeau transversal, les chaînes de gestes, l'assistant.

## 3. Les règles communes (inchangées, et déjà celles du dépôt)

1. **Une autorité par fait** : le domaine garde ses objets et ses règles ; le Datencenter possède les enregistrements documentaires et leurs Zeiger dans la cible.
2. **Une identité durable** : personne (`maId`), chantier (Kasten « semaine|bi » aujourd'hui, Akte et A-Nummer comme identité stable quand elle existe), Schicht (`sid`), véhicule, document (`wurzel`), version.
3. **Trois couches** : plan, Befund, Beleg (`F2_SCHICHTEN` d'objekt.js) ; l'une ne devient pas l'autre.
4. **Une ignorance visible** : « nicht gemessen », jamais zéro, jamais `[]` pour `null` (la règle de la maison).
5. **Une décision humaine explicite** : les portes refusent en nommant, la matrice des droits juge (`roles.js`, `torwache.js`).
6. **Une preuve conservée** : une version signée ou utilisée reste identique ; une correction fait une version reliée.
7. **Une action vérifiable** : accepter une proposition, envoyer une demande, résoudre un manque sont trois événements du Verlauf.

## 4. Le modèle commun, rattaché aux structures existantes

| Élément | Où il est aujourd'hui | Ce qui change |
| --- | --- | --- |
| Objet métier | Stammdaten, Wochenplan, Fuhrpark, Unterkunft, Material (chacun son magasin `state:`) | Rien : l'autorité reste au domaine |
| Document | `state:dokumente` pour les sortants ; ailleurs, la pièce chez son domaine | Une fiche unique au Datencenter (K1), les domaines gardent un identifiant |
| Version | `versionsKette` d'objekt.js | Étendue à tout document du Datencenter |
| Pièce | `file:<id>`, index de sauvegarde, `ausgabe`, `rueckgabe` | Rôle et empreinte portés par la fiche |
| Zeiger | Les références propres à chaque domaine (une dizaine de formes) | Une seule forme, portée par le Datencenter, avec le sens du lien |
| Obligation | Éparpillée (types obligatoires, Unterweisungen, règle du LN, QM) | Un registre, versionné, avec autorité et échéance |
| Couverture | `dateien/qualitaet.js` (complétude), radar « nicht planbar » | Recalculée depuis le registre, résultat détaillé par partie |
| Décision | Entrées du Verlauf avec code d'action | Inchangé ; les décisions neuves (libération, acceptation, clôture) sont des entrées |
| Proposition | Le « Warum » de l'assistant de planification, les Befunde | Un objet unique `{ regel, was, warum, horizont, loesungen, kette, sicherheit, herkunft }` |

## 5. Le registre des obligations et la couverture

Le registre répond à : pour cet objet, cette activité et cette période, que faut-il établir, avant quand, qui peut le valider ? Une règle a une source, une version, une autorité, des conditions et des dates d'effet ; elle vient des domaines (jamais d'un modèle de langage). Les résultats de couverture : couvert, partiellement couvert, manquant, à vérifier, échu ou pas encore valable, refusé ou en conflit, non évalué ; une source inaccessible n'établit pas un manque ; une exception autorisée garde motif, portée, auteur et durée et ne transforme jamais une preuve absente en preuve reçue.

Dans l'app : les attentes de LN viennent de `lnwVorbereiten` (une par Baustelle et Leistungszeitraum, clause 237) et non d'un moteur neuf ; les obligations des personnes viennent des types de documents obligatoires et des Unterweisungen ; celles des chantiers de la Checkliste (clause 235, née avec l'Akte) et de la Kontrolle ; celles de la DB du concept DB (R1). Le registre est d'abord une LECTURE de ces sources, puis leur autorité quand elles y écrivent.

## 6. Le premier parcours complet : le LN (c'est ce qui se construit ce soir)

1. **Source commune digital et papier** : L2 (fusionné) et L3 (en cours) ; le flux classique `state:ln` lu par la passerelle `postfachAdapter.js` avec la table d'états corrigée (un partage ou un export n'est pas une acceptation).
2. **Trois lectures du Postfach** (Zu tun, Nach Zeitraum, Deckung) : L3 ; le Baustellen-Postfach lit la même source ; la Sakra-Mappe présente les LN à signer : M1.
3. **Des situations distinctes** : `dokumentDimensionen` (L4), lue par tous les écrans ; les sept états de stockage restent ; la libération « Bereit zur Unterschrift » est une décision tracée sur la version (L4), pas un état.
4. **Une Zuordnung unique** : la porte `zuordnen` (L3), révision = celle du magasin, avant/après, écart avec le PDF signé nommé.
5. **Le tri temporel et les comptes** : L3, sur le Leistungszeitraum, KW ISO sur la date métier, identités racines distinctes.
6. **Les gestes et la clôture** : les portes de l'Ablage ; la clôture documentaire d'une KW est une décision tracée (L3), qui ne vaut ni facture ni clôture comptable.

## 7. Chaque chantier devient un dossier vivant

La continuité Auftrag → Planung → réalisation constatée → LN → validation → facture → règlement existe déjà par morceaux : le Wochenplan, le Zeitbefund (constat), le LN (L2), le LN-Dossier de E3 (jusqu'à la facture, `modules/ln/dossier.js`), le rapprochement Rechnung ↔ Baustelle (`modules/ln/rechnung.js`), les niveaux d'Erlös de la Wirtschaft (facturé, encaissé, réalisé non facturé). Le dossier vivant les enchaîne par l'identité du chantier (Akte / A-Nummer) et lit leurs autorités ; il n'en copie aucune. Le Nachweis-Paket (concept DB, R16) fige un chantier et une période avec versions, empreintes, Zeiger, règles, décisions, signatures et lacunes déclarées.

## 8. Le jumeau et les horizons (concept Smart, dimensions 1 et 2)

Le Zwilling projette les faits autorisés (personnes, fonctions, Schichten, chantiers, matériel, véhicules, logements, obligations, preuves) sans devenir propriétaire ; chaque fait garde sa source, sa période d'effet, son heure de lecture. La Vorschau (aujourd'hui, semaine, mois, trimestre) et la Bedarfsprognose (besoin par fonction contre capacité qualifiée, y compris les qualifications qui expirent d'ici là) commencent par ce que la file lit déjà (`lohnAbrechnungUngesehen`, `maNichtPlanbar`, `unterkunftFehlt`, …) et par `weekEinsaetze` ; les premières simulations (absence, qualification à échéance, nouveau chantier) sont des calculs purs avec leurs hypothèses, jamais une écriture.

## 9. Le Kompass et la coordination entre rôles (dimension 5)

Un même dossier d'action garde son identité à travers les écrans ; la file unique porte les tâches avec responsable, échéance si connue, action directe, condition de clôture. Le Kompass par profil (Sakra : Schicht du jour, pièces à signer ; LN-Manager : réceptions, contrôles, couvertures, clôtures ; Einsatzleitung : départs, capacités, blocages ; Verwaltung et Fuhrpark : preuves à renouveler ; Geschäftsführung : risques et décisions) est une VUE de la file, filtrée par profil, dans l'écran que chacun ouvre déjà (Sakra-Mappe, Leistungsnachweise, Wochenplan, Stammdaten, Zahlen-Cockpit) : aucun écran neuf tant que la file suffit.

## 10. Les Handlungsketten (dimension 6)

Une chaîne = une séquence de portes existantes, visible avant le « oui », relue à chaque étape (préconditions, révisions), reprise sans doublon (idempotence par identifiant d'événement, comme L4 la pose pour la signature), partiellement réussie si besoin, réversible seulement où les portes le sont (un message envoyé, une signature donnée ne s'effacent pas). Premières chaînes : absence, entrée d'une personne, nouveau chantier, fin de chantier, préparation d'audit. Une écriture locale n'est jamais une transaction entre domaines et services externes.

## 11. L'assistant et la mémoire d'expérience (dimensions 3 et 4)

Faktenraum (les fonctions pures et les droits de la maison), formulation (déterministe d'abord ; un modèle de langage seulement sur décision de Wilfrid quant à la frontière des données : externe avec faits nécessaires, hébergé, ou aucun ; la pseudonymisation d'un nom ne rend pas un contexte anonyme), geste (la porte compétente après validation). La mémoire d'expérience rassemble décisions, motifs, leçons et statistiques avec leur périmètre ; les règles de sécurité, de qualification, de droit et d'argent restent explicites.

## 12. Le Compliance-Radar et la mesure de l'utilité (dimension 7 et concept DB)

Le radar rapproche les exigences DB, QMS et métier des preuves ; l'Audit-Probe prépare une revue interne sur un périmètre nommé. Les indicateurs : délai entre prestation constatée et LN accepté ; retours, obligations et contrôles en retard ; ressaisies et temps de traitement ; délai utile entre détection d'un risque et échéance ; temps de préparation d'un Nachweis-Paket ; propositions acceptées, corrigées, reportées, refusées avec motifs ; résultats observés après action. Le point de départ, la population et la période de chaque mesure sont conservés ; une causalité exige une méthode annoncée. Ces indicateurs nourrissent la Managementbewertung (concept DB, R14).

## 13. Fiabilité, droits et modernisation

Tables indexées et lectures par page (la table `ausgangsdokumente` avec classe existe, sa migration de production attend Wilfrid ; `zeitbefunde` de même), projections ciblées, miniatures, binaires à la demande, texte extrait une fois par version. Les portes sont sérielles et tracées ; pour les écritures concurrentes entre navigateurs, la révision du magasin (n°428) et l'unicité côté serveur jugent ; la matrice s'applique jusque dans la recherche, les aperçus et les exports. Le téléphone garde le plan, les contacts et les pièces utiles en lecture hors ligne avec leur date (la PWA et son Service Worker existent ; la file de réessai des écritures échouées existe : le hors ligne du LN digital, palier 4, s'y pose après conception du stockage local). Archivage, conservation et suppression physique sont distincts ; aucune purge automatique ; les durées par catégorie sont une décision de Wilfrid (concept DB, R10 : dix ans pour les pièces de facturation, sauvegardes reprises).

## 14. Migration et ordre de réalisation, aligné sur ce qui se fait

| Étape | Livraison | Qui, quand |
| --- | --- | --- |
| 1. Parcours LN commun | L2 (fait), M1, L3 paliers 1 et 2, L4 ; puis L5 (mode client protégé sur le téléphone) | Agents en cours ; fusion et chaîne au fil des livraisons |
| 2. Obligations et preuves | Registre des obligations (LN d'abord, personnes, chantiers), couverture, clôture documentaire, Nachweis-Paket ; les réformes R8, R13, R16 du concept DB | Après l'étape 1 ; la déclaration DB du 13.10 en fixe la priorité |
| 3. Datencenter propriétaire | K1 (modèle, table, portes, semis, passerelle), K2 (domaine par domaine), K3 (intelligence) | Après la v3 du concept (fenêtre Datencenter) |
| 4. Vorschau et chaînes ciblées | Horizons, capacité par fonction, trois simulations, cinq chaînes | Smart vagues 1 à 3 |
| 5. Assistant et expérience | Faktenraum, formulations, modèle sur décision, voix, mémoire | Smart vagues 5 et 6 |

Chaque étape : bancs à deux étages, Gate Sweep à zéro rouge, registre des écrans, cinq langues, chaîne de déploiement (tout ce qui est vert part, clause 265), captures de revue, recettes rejouées sur staging vers 100 % des 568 fonctions.

## 15. Les critères d'acceptation du premier parcours (inchangés, mesurables aux bancs de L3 et L4)

Un même LN dans les deux Postfächer avec la même identité, version et Zuordnung ; un retour papier qui rejoint la bonne version ou reste à rapprocher ; un LN multi-jours qui compte une fois ; une prestation soumise à une obligation signalée sans LN reçu, sans invention ; signature, réception, libération et acceptation distinctes ; une source absente qui produit une limite, jamais un faux zéro ; une Zuordnung ou une correction avec motif, auteur, révision et conséquences ; le contrôle d'une preuve qui recalcule les obligations ; digital, papier, mixte et classique utilisables ; des mesures de référence sans gains prétendus.

## 16. Les décisions à trancher (les mêmes, avec ce qui les tient)

Premier périmètre : le LN (en cours). Emplacement : onglet Postfach dans Leistungsnachweise (L3). Libération : « Bereit zur Unterschrift » comme décision tracée (L4) ; le mot d'état « konform » reste ouvert (L2). Migration classique : passerelle d'abord (L3). Tri mois et année : groupe principal du début avec chevauchement (L3), la variante « référence dans chaque groupe traversé » à décider. Papier-LN : profils habilités à décider. Obligations : autorités, échéances, exigences bloquantes, exceptions. Conservation : durées par catégorie (R10). Zeiger proposés : dès K1 ou non. Horizons par profil. Chaînes à un seul « oui ». Assistant : frontière des données, modèle, voix. Et, du côté de la DB : l'ordre de la phase G et la date du Cockpit dans la déclaration du 13.10.

La réussite se vérifie sur une continuité concrète : une prestation constatée produit une attente de preuve, un document digital ou papier la satisfait après les contrôles requis, les manques déclenchent des actions contextualisées, et chaque rôle voit la suite qui relève de lui.
