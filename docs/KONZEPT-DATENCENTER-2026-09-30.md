# KONZEPT — Le Datencenter, source unique et intelligente de tous les documents (clause 267)

Wortlaut 267 (30.09.2026, vers 20h05), mot pour mot : « optimise egalement le datacenter de l app .. qui est la source de tout les document de tout les abteilung..chaque autre abteilung n ont plus a faire des copie particulier mais pointe juste leur zeiger dans le document sur le datencenter ....le data center doit etre mieux programmer , mieux optimiser , moderniser , tres tres intelligent ».

## 1. Le fait, mesuré sur la tête du 30.09

1. Le Datencenter existe depuis le Wortlaut du 24.07 (point 15 : « tous les documents retrouvables et classés automatiquement par catégorie ») et suit déjà une règle saine : il ne recopie rien, il AGRÈGE en lecture ce que chaque domaine tient chez lui (state:ln, state:fuelreq, state:fuhrpark, state:verwaltung, state:dokumente, …), et la catégorie vient de l'origine (dix-sept catégories : Leistungsnachweise, Rechnungen, Tankbelege, Kraftstoff-Anfragen, Fahrzeug-Dokumente, Übergabe-Protokolle, Mitarbeiter-Dokumente, Krank- und Urlaubsnachweise, Lohn, Fotos, Anschläge, Dokumentation, Ausgangsdokumente, Berichte, …), avec un routage par profil (chacun trouve d'abord ce qui le concerne), une date de validité transportée quand la source la connaît (Q28), la complétude jugée par `dateien/qualitaet.js`, un tri modifiable, une corbeille et un statut de traitement (Bearbeitungsstatus).
2. Les binaires vivent une fois (`file:<id>`), personne ne les efface (la cascade de suppression d'un chantier les garde et journalise) ; l'index des fichiers est une clé à part.
3. Mais la VÉRITÉ sur un document est encore chez chaque domaine : c'est le LN classique qui sait qu'il a un scan, la Personalakte qui sait qu'un certificat expire, le Fuhrpark qui sait quel rapport TÜV vaut ; le Datencenter les relit à chaque ouverture (`sammleDokumente`) et ne sait rien par lui-même. Deux conséquences : chaque domaine a sa propre façon de référencer une pièce (une dizaine de formes), et rien n'existe qui dise, pour un document, QUI pointe dessus, ce qu'il PROUVE, où il MANQUE.
4. Le monde `lib/dokument` (les documents qui sortent de la maison : Checkliste, Kontrolle, LNW, versions, signatures, Rückgabe) est le plus abouti : c'est le modèle à généraliser.

## 2. L'inversion demandée, en une phrase

Le Datencenter devient le PROPRIÉTAIRE de chaque document ; les Abteilungen ne gardent plus de copie ni de forme à elles : elles tiennent un Zeiger (une référence : l'identifiant du document dans le Datencenter, et rien d'autre), et le Datencenter sait pour chaque document d'où il vient, à quoi il est lié, ce qu'il prouve, quand il expire, et ce qui manque.

## 3. Le modèle : un document, un identifiant, des Zeiger

1. **Un Dokument** = un enregistrement unique du Datencenter : identifiant, catégorie (d'origine, jamais saisie à la main), nom, type de pièce (le registre des types, avec ses règles : obligatoire pour quelle fonction, durée de validité, régime de blocage), binaire (`file:<id>`) ou document engendré (`lib/dokument`), dates (reçu, valable de, valable jusqu'à), origine (quel module, quel geste, quel acteur), état de traitement, versions (chaîne), signatures et Rückgabe s'il y a lieu, empreinte (hash) et Verlauf.
2. **Un Zeiger** = une référence posée par un domaine sur un document : `{ dokumentId, bezug }` où `bezug` dit à quoi il est lié (une personne, un véhicule, une Baustelle et une période, une Schicht, une facture, un Antrag, un logement). Le Zeiger vit dans le Datencenter, pas dans le domaine : c'est le Datencenter qui répond « quels documents pour cette Baustelle, cette personne, cette semaine ».
3. **Le domaine** ne stocke que l'identifiant quand il en a besoin dans sa propre logique (la Personalakte garde `dokumentId` pour un certificat) et lit tout le reste par le Datencenter. Une seule forme de référence pour toute la maison.
4. **Les portes** : `ablegen` (déposer : binaire ou document engendré, catégorie d'origine, Zeiger initiaux), `verknuepfen` (poser ou retirer un Zeiger, tracé), `ersetzen` (une version neuve, chaînée, l'ancienne jamais effacée), `status` (traitement), `archivieren` ; toutes sérielles, tracées, gardées par la matrice des droits (domaine « dateien »). Aucune suppression physique d'une pièce qui a servi de preuve : la corbeille est un état, l'archive une durée.

## 4. La migration, sans casser la maison

1. Le Datencenter reçoit sa table de vérité (une clé KV `state:datencenter_dokumente` à versions, puis une table Supabase avec classe, comme les Ausgangsdokumente et les Zeitbefunde) ; les documents existants y sont inscrits UNE fois par un semis de migration qui relit chaque domaine comme `sammleDokumente` le fait déjà, et pose les Zeiger correspondants (personne, véhicule, Baustelle, période). Rien n'est perdu : l'identifiant de chaque pièce reste, seul le propriétaire change.
2. Domaine par domaine, les écritures passent par les portes du Datencenter (dépôt d'un scan de LN, d'un Tankbeleg, d'un certificat, d'un rapport TÜV, d'un contrat de logement) et les lectures passent par ses requêtes ; l'ancienne forme de référence est lue tant qu'elle existe (passerelle), puis retirée quand le domaine ne l'écrit plus. Les anciens liens, noms, droits et exports sont préservés (règle du concept du 28.09).
3. Le monde `lib/dokument` (Checkliste, Kontrolle, LNW) est déjà conforme : ses documents deviennent des documents du Datencenter avec leur catégorie « Ausgangsdokument » et leurs Zeiger (Baustelle, période, Schichten) ; le Leistungsnachweis-Postfach (266) est une vue du Datencenter sur les LN.

## 5. « Très très intelligent » : ce que le Datencenter sait faire de lui-même

1. **Retrouver** : une recherche qui comprend les mots de la maison (une A-Nummer, un nom de chantier, une KW, une personne, une immatriculation, un numéro de facture, un mot du contenu quand le PDF a du texte), avec les filtres de catégorie, de période, d'état, de Zeiger.
2. **Classer** : la catégorie par l'origine, le type par le registre, la période par le document lui-même ; une pièce déposée sans Zeiger n'est pas classée « on ne sait pas » : le Datencenter PROPOSE le Zeiger probable (le chantier de la semaine du scan, la personne du certificat lue dans le texte) et l'humain confirme ; rien n'est posé sans confirmation.
3. **Lier** : pour chaque document, tout ce qui pointe dessus ; pour chaque objet (personne, chantier, véhicule, période), tout ce qui le concerne ; les doublons (même empreinte, même contenu) sont nommés, jamais effacés.
4. **Manquer** : la complétude par objet (quels documents obligatoires manquent à cette personne, ce véhicule, ce chantier, cette semaine) devient la source unique de la file de décision et du radar « nicht planbar » ; le Datencenter dit où il manque une pièce AVANT que la planification ne s'y heurte.
5. **Échoir** : les validités (certificats, examens, TÜV, contrats, autorisations) avec un horizon (trente, soixante, quatre-vingt-dix jours), proposées comme tâches, et le blocage quand c'est échu.
6. **Prouver** : le Nachweis-Paket (concept DB, réforme R16) par chantier et par période, avec manifeste d'empreintes ; l'export pour un auditeur ; le Verlauf de chaque pièce.
7. **Veiller** : les pièces reçues et non traitées, les Zeiger orphelins (un document dont l'objet a disparu), les versions sans successeur signé, les Rückgaben en attente ; le tout dans le Morgen-Digest et la file de décision, jamais dans un tableau qu'il faudrait aller ouvrir.

## 6. Modernisation et optimisation

Lecture indexée (une table à colonnes et index, plus un blob relu entier à chaque ouverture) ; chargement par page et par catégorie ; aperçus légers (miniatures) et binaires à la demande ; le texte des PDF extrait une fois (pdf.js, déjà dans la maison) et indexé pour la recherche ; les gros documents hors du blob de l'état ; les requêtes du Datencenter servies aux autres modules par des hooks communs (une seule façon de lire). La performance se mesure comme la maison le fait : morceaux au démarrage, temps de première lecture, mémoire.

## 7. Ce qui ne change pas

Rien n'est inventé : une proposition de Zeiger est une proposition ; une catégorie vient de l'origine ; une pièce non lue se dit « nicht gemessen ». Les droits restent ceux de la matrice ; le routage par profil est un classement, pas une barrière. Aucune preuve n'est effacée.

## 8. Livraison

Phase K1 : le modèle, la table de vérité, les portes, le semis de migration, la passerelle de lecture (aucun écran ne change de place). Phase K2 : domaine par domaine, les écritures passent par les portes (LN classique, Tankbelege, Personalakte, Fuhrpark, Unterkunft, Anträge). Phase K3 : l'intelligence (recherche plein texte, propositions de Zeiger, doublons, échéances, Nachweis-Paket, veille). Chaque phase : bancs à deux étages, Gate Sweep, chaîne, staging, captures. Wilfrid décide : la durée de conservation par catégorie, et si le Datencenter propose les Zeiger dès la phase K1.
