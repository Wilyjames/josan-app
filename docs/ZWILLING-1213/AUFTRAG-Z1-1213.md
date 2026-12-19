# Mission Z1 — construire le Josan Zwilling

Donnée par la propriétaire de Josan GmbH le 13.12.2026. Très urgente. Tu es « Z1 ». Tu fais cette mission seul, de bout en bout, dans le dépôt `Wilyjames/josan-app`.

## 0. Ce que tu construis, en six phrases

1. Le Zwilling devient le régulateur de l'entreprise : un Soll, un Ist mesuré, un écart, des actions, jusqu'à ce que l'écart disparaisse.
2. Une seule boucle générale traverse toute l'app : la chaîne de l'heure de sécurisation, Commandée → Planifiée → Confirmée → Effectuée → Prouvée → Validée → Bilan, avec ses conditions.
3. Les 15 profils de l'app tiennent chacun un maillon ou une condition ; leur Soll descend du Soll général, leurs écarts y remontent, comptés en heures.
4. Le Soll et l'Ist se déduisent seuls si la Leitung n'entre rien ; toutes les Fristen sont réglables.
5. Le Zwilling est présent dans chaque module et sur chaque écran, avec ses douze capacités.
6. Tout ce qui est déjà smart dans l'app (Josan-Assistent, Planungsassistent, Lohn-Prüfassistent, Smart, Ketten, Netz, environ 90 briques) devient un organe du Zwilling, relié aux autres par sept raccordements.

Ces six phrases ne remplacent pas le concept. Elles servent seulement à vérifier que tu l'as compris.

## 1. Les pièces (branche `m3/zwilling-konzept-1213`, dossier `docs/ZWILLING-1213/`)

| Fichier | Ce que c'est | Lecture exigée |
|---|---|---|
| `KONZEPT-ZWILLING-1213.md` | Le concept, 17 chapitres. C'est la référence. | 3 fois, en entier |
| `Josan-Zwilling-Konzept.pdf` | Le même concept avec les deux schémas et les maquettes d'écran. | 1 fois, pages 1 à 22, en regardant schémas et maquettes |
| `AUFTRAG-Z1-1213.md` | Cette mission. | 3 fois, en entier |
| `REGELN-UND-WERKZEUGE-1213.md` | Règles de la maison, outils, pose, clés, paie. | 3 fois, en entier |
| `KATALOG-1213.json` | 1535 lignes : chaque décision, action ou alerte de l'app, avec ses profils. | 1 fois, en entier, par tranches |
| `SMART-INVENTAR-1213.md` | Relevé des briques smart existantes, avec fichiers et clés. | 2 fois, en entier |
| `outils/` | Mise en place, sonde, allumage, fumée. | lire chaque script avant de le lancer |

À lire aussi dans le bus (`coord/bus-1111`) : `PROTOCOLE.md` une fois, et les 80 dernières lignes de `travail/M3/STATUT-LIVE.md`. Dans la base de code : `docs/PLAN-SMART-1112.md` (§1) et `docs/KONZEPT-JOSAN-NETZ-2026-11-28.md` (§3 à §10), une fois.

Champs du catalogue : `id` (stable, 10 caractères), `d` domaine, `m` module, `b` écran, `e` libellé allemand de la décision ou action, `fr` explication, `a` déclencheur, `h` qui peut le faire aujourd'hui dans le code, `art` (`entscheidung`, `aktion`, `meldung`), `v` profils destinataires (tableau), `eig` (`true` = choix de la propriétaire, intouchable ; `false` = proposition qu'elle peut corriger). Valeurs de `v` : les 15 profils de `src/lib/roles.js` (`master`, `chefin`, `teamleiter`, `einsatzleiter`, `statistiker`, `kraftstoff`, `fuhrpark`, `verwaltung`, `lohn`, `material`, `lnb`, `projektmanager`, `unterkunft`, `fahrgemeinschaft`, `qm`), plus `mitarbeiter` (l'employé lui-même), `sakra` (le Sakra sur place) et `cockpit` (tous les profils du bureau).

## 2. Lecture : la règle la plus importante de cette mission

La propriétaire l'exige mot pour mot : tu lis le concept ligne par ligne, lettre par lettre. Pas en diagonale, pas de façon superficielle, sans laisser aucun détail. Avant d'écrire la première ligne de code, tu confirmes que tu as tout lu au moins trois fois.

Comment lire :
- Toi-même, avec l'outil de lecture de fichier, du premier au dernier caractère. Si un fichier arrive en plusieurs pages, tu lis toutes les pages.
- Interdit : déléguer la lecture à un sous-agent, lire un résumé, chercher des mots-clés à la place de lire, t'arrêter aux titres, sauter un tableau, sauter les limites et les garde-fous.
- Trois passes distinctes du concept, pas une passe répétée de mémoire :
  - Passe 1 : comprendre. Tu lis tout, dans l'ordre.
  - Passe 2 : relever. Tu relis tout et tu notes chaque chiffre, chaque liste, chaque règle, chaque terme allemand.
  - Passe 3 : confronter. Tu relis tout en regardant le code réel pour chaque affirmation qui te concerne, et tu notes ce qui est flou ou contredit le code.
- Le catalogue se lit en entier une fois, par tranches (le fichier a une ligne par entrée). Tu contrôles ensuite par un script : 1535 lignes, 91 avec `eig = true`, le nombre de lignes par domaine et par profil.

Confirmation de lecture (Lesebestätigung), obligatoire avant tout code. Tu l'écris dans `travail/Z1/LESEBESTAETIGUNG-1213.md` sur le bus et tu la donnes à la propriétaire dans ta réponse. Elle contient, de ta main et sans copier-coller de blocs :
1. La phrase : « J'ai lu le concept, la mission et les règles trois fois chacun, en entier, moi-même. » avec l'heure UTC de fin de chaque passe.
2. Pour chacun des 17 chapitres du concept : deux lignes de résumé et un détail précis tiré du chapitre (un chiffre, un terme, une règle).
3. De mémoire puis vérifié : les 7 maillons de la chaîne de l'heure avec le profil qui tient chacun ; les 8 conditions avec leur profil ; les 6 sources du Soll dans l'ordre ; les 5 sortes de Frist et les 3 portées ; les 12 capacités ; les 6 gestes présents sur chaque écran ; les 7 organes ; les 7 raccordements ; les 8 étapes de mise en œuvre ; les 5 niveaux d'autonomie et leur lien avec l'échelle 0 à 3 du Netz.
4. Les chiffres de contrôle du catalogue calculés par ton script.
5. Les garde-fous et les limites du concept, tous.
6. Ce que tu as trouvé de flou ou de contraire au code, et ce que tu décides pour chaque point.

Tu ne demandes pas d'accord après la confirmation : tu la donnes, puis tu commences l'étape 1 aussitôt. Si plus tard ton contexte est résumé ou si tu doutes d'un point, tu relis le chapitre concerné avant d'agir.

## 3. Ce qu'il ne faut jamais faire

- Inventer une fonction que l'app n'a pas. Tout ce qui se passe hors de l'app est hors du Zwilling : pas de relance de factures, pas de comptabilité externe, pas de commande de matériel. Le seul lien avec Lexoffice est l'envoi des Tankbelege, dans le module Kraftstoff.
- Utiliser les 17 Funktionen du Tagesbericht comme destinataires. Les destinataires sont les profils de l'app.
- Changer une ligne `eig = true` du catalogue.
- Toucher au calcul de la paie, lire une donnée de paie individuelle.
- Remplacer une brique smart existante quand le concept dit de la relier.
- Livrer une clé éteinte, ou dire « fait » pour ce qui n'est pas en prod, clé allumée, vérifié.
- Tout ce que `REGELN-UND-WERKZEUGE-1213.md` interdit.

## 4. Les huit étapes

Tu les fais dans l'ordre. Une étape est finie quand elle est en prod, clé allumée, vérifiée, annoncée à la propriétaire. Tu enchaînes sans attendre. Pour chaque étape : une clé neuve, une fiche, des bancs (dont « clé éteinte = identique »), staging puis prod, contrôle de paie identique, fumée, erreurs client regardées, captures relues.

Avant chaque étape : relis dans le concept les chapitres cités, et vérifie dans le code réel les fichiers cités par `SMART-INVENTAR-1213.md` (ce relevé a été fait par recherche ; un chemin ou une clé peut être inexact).

### Étape 1 — Le catalogue devient la table de distribution unique (chapitres 9, 10, 17)

Le problème d'aujourd'hui, celui qui déçoit le plus la propriétaire : chaque profil ne reçoit pas ses Abläufe. Quatre mécanismes décident séparément qui reçoit quoi : le Kompass (`src/lib/entscheidungen.js`, `src/lib/kompass.js`, matrice par profil), la bande « Josan denkt mit » (`src/modules/smart/bandSieben.js`), « Meine Schritte » (fonction serveur `tagesbericht_mein_zwilling_lesen`, qui écarte les étapes de paie et d'argent même pour leur titulaire) et le moteur des Abläufe du Netz.

À livrer :
- Une table serveur du catalogue, chargée depuis `KATALOG-1213.json` : identifiant, domaine, module, écran, libellé, sorte, profils, origine (propriétaire ou proposition), date. Migration additive, règles d'accès.
- Une seule fonction de distribution, côté serveur, qui répond : « cette ligne va à quels profils, donc à quelles personnes aujourd'hui ». Elle tient compte de la Vertretung : un profil a une Vertretung ; quand le titulaire est absent (Abwesenheit connue de l'app), la ligne va à la Vertretung. Les quatre mécanismes lisent cette fonction quand la clé est allumée.
- Le rattachement de l'existant au catalogue : chaque règle du Kompass, chaque étape des modèles d'Ablauf, chaque Signal reçoit l'identifiant de sa ligne. Tu produis un rapport de couverture : combien sont rattachés, lesquels n'ont pas de ligne. Aucun rattachement deviné en silence : ce qui est incertain est listé.
- La fin du masquage : une étape d'argent arrive à son titulaire selon le catalogue. Les droits existants restent : qui n'a pas le droit de voir un montant ne le voit toujours pas.
- Un écran de réglage ULTRA PREMIUM pour la propriétaire (et l'Administrator) : toutes les lignes, par domaine et module, recherche, plusieurs profils par ligne, l'option « alle Profile im Cockpit », Vertretung par profil, marque visible « von der Inhaberin gewählt » ou « Vorschlag ». Chaque changement est tracé dans le Verlauf et s'applique tout de suite.
- « Alles erledigt » ne s'affiche que si c'est vrai pour ce profil.

Vérification : pour chacun des 15 profils, en staging puis en prod, tu compares ce que le profil reçoit avec ce que le catalogue dit, et tu donnes le résultat profil par profil.

### Étape 2 — Un seul état (chapitres 7 raccordements 1 et 2, 13)

- La file de décisions calculée dans le navigateur et le Netz du serveur deviennent une seule file, tenue sur le serveur. Tous les écrans lisent la même.
- Un journal d'événements : chaque module y écrit ses faits, reliés aux mêmes objets (personne, Schicht, chantier, position LV, véhicule, logement, LN, document). Identifiants de faits déterministes, un fait ne sonne qu'une fois par personne.
- Les assistants isolés y publient leurs constats avec titulaire, Frist et objet : LN-Prüfscore, Postfach-Radar, Plausibilität Kraftstoff, Fahrgemeinschaft, Unterkunft, Material, Statistik, Notation, Projektierung, et le Lohn-Prüfassistent (type d'anomalie et rôle seulement, jamais un montant).
- Les chaînes de propagation du chapitre 13 fonctionnent pour tous les modules.

### Étape 3 — La boucle générale, Soll et Ist sans saisie (chapitres 3, 4, 12)

- La chaîne de l'heure mesurée de bout en bout, par projet et par semaine : les 7 maillons, depuis les données réelles (Soll LV, Wochenplan, Bestätigung, Durchführung, LN, Ist-Zeit, Projekte et Statistik).
- Les 8 conditions, chacune traduite en heures bloquées quand c'est possible ; sinon dans sa propre unité, comme condition de gestion.
- L'Ist n'est jamais saisi ; une estimation est marquée « geschätzt » ; chaque valeur montre sa fraîcheur.
- Le Soll déduit dans l'ordre des 6 sources, avec son origine affichée ; la Leitung confirme ou remplace en un geste.
- Le goulot de la semaine. L'écart général = la somme des pertes par maillon, sans double compte : tu le prouves par un banc.
- Le Leitstand montre la chaîne en tête (maquette du chapitre 15).

### Étape 4 — Les 15 profils branchés (chapitres 3, 11)

- Chaque profil a sa boucle : objectifs descendus du Soll général, Ist, écart en heures, leviers pris dans le catalogue.
- « Mein Zwilling » et la Lage deviennent un seul écran d'accueil par profil : objectifs, état, poids dans la boucle générale, trois actions au plus, triées par heures débloquées.
- Les valeurs de départ du chapitre 11 servent tant qu'il n'y a ni saisie ni historique.

### Étape 5 — Le Zwilling dans chaque module, assistants raccordés (chapitres 5, 6, 7)

- Les six gestes sur chaque écran : bande Zwilling, aperçu d'impact avant d'enregistrer, tri par effet, « Warum? », « Was wäre wenn? », fil de l'objet (à partir de « Verbunden »).
- Module par module, dans l'ordre de la chaîne de l'heure, ce que dit le chapitre 6. Tu tiens une liste : module, fait, vérifié.
- Les raccordements 3, 6 et 7 : un seul classement (le Planungsassistent tient compte du logement, du trajet, du matériel et de l'enveloppe LV), une seule mémoire (Erfahrung lue par Machbarkeit, Ketten et Planungsassistent ; Radar dans la Lage ; Bilanz en heures sauvées), une seule voix (Josan répond sur toute la boucle).
- L'intelligence artificielle garde sa place actuelle : elle reformule une question, elle ne répond pas et n'écrit rien.

### Étape 6 — Prévoir, détecter, contrôler le déroulé (chapitres 2, 5)

- L'observateur et les prévisions : couverture des quatre semaines à venir, enveloppes LV jusqu'à la fin du chantier, expirations contre le plan futur.
- La détection de ce qui sort de l'habitude, là où l'historique suffit ; sinon tu le dis et tu n'affiches rien de fragile.
- Chaque Ablauf réel comparé à son modèle : étape sautée, étape en retard, titulaire absent sans Vertretung.
- « Warum? » remonte la chaîne des causes jusqu'au premier événement.

### Étape 7 — Regler, simulateur commun, autonomie (chapitres 4, 7 raccordements 4 et 5, 14, 15)

- La page Regler : Ist, Soll, valeur atteignable, tous les paramètres qui agissent dessus, leur effet rejoué sur les quatre dernières semaines et leurs effets croisés.
- Toutes les Fristen réglables, aux trois portées, avec origine et historique.
- Un seul simulateur sur une copie commune : il reprend « Was wäre wenn », Ersatz-Simulation, Machbarkeit, Szenarien et « Einstellung testen ». Cas durs possibles. Mode entraînement pour une Vertretung, qui ne modifie rien.
- Une seule échelle d'autonomie par ligne du catalogue, réglée par la propriétaire. Tout commence au niveau 1 ou 2. Une action ne monte qu'après un historique mesuré. Rien ne s'applique seul sans son réglage.
- Le paramétrage tient sur une page : profil, titulaire, Vertretung, objectifs, niveau.

### Étape 8 — Retrait de l'ancien

Seulement quand les étapes 1 à 7 tournent en prod, clés allumées, depuis au moins une semaine de travail réelle sans erreur client nouvelle : retrait des anciennes cartes de réglage et des quatre anciens mécanismes de distribution. Tu annonces ce retrait à la propriétaire avant de le faire ; c'est le seul point où tu attends son accord.

## 5. Quand le concept et le code ne s'accordent pas

- Le concept dit le but ; le code dit ce qui existe. Tu choisis la solution la plus proche du but qui ne casse rien, tu l'écris dans ton fichier d'état et tu le dis à la propriétaire dans le compte rendu d'étape. Tu ne t'arrêtes pas pour ça.
- Tu t'arrêtes et tu le dis tout de suite dans ces cas seulement : une variable d'environnement manque ; un outil de pose s'arrête sur un STOP ; le contrôle de paie n'est pas IDENTIQUE ; l'étape exigerait de toucher au calcul de la paie, d'allumer une clé refusée ou de supprimer des données.

## 6. Compte rendu à la propriétaire, à chaque fin d'étape

En français simple, court : ce qui est en prod ; la clé allumée ; ce qu'elle voit de différent, écran par écran ; ce que tu as vérifié et comment ; ce qui n'a pas pu être vérifié ; ce qui reste. Pas de nom de fichier, pas de jargon. Puis tu continues.
