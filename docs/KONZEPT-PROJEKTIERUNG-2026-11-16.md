# KONZEPT Projektierung : du SiPla à la Projektierung ATWS, automatiquement

Version 1 du 16.11.2026. Proposition de produit et d'architecture : ce document ne construit rien.

## 0 Le Wortlaut qui fait foi

Ordre du propriétaire du 16.11.2026, mot pour mot : « sur un sipla le module doit etre capable de determiner et faire le projktierung automatiquement .. regarde, analyse comprend tout les documentx 1 par 1 en profondeur .. lit tout ne saute rien et sort moi le concept du module ».

## 1 Ce qui a été lu

Trois archives, 64 fichiers, 51 documents distincts (les autres sont des doublons exacts, vérifiés par empreinte).

| Nature | Nombre | Rôle pour le module |
|---|---|---|
| SiPla finaux (`*_sipla.pdf`) | 23 | l'entrée complète **et** la sortie attendue : Abschnitt 1 à 7, avec l'Abschnitt 3 rempli par Josan et la Projektierung en annexe |
| SiPla « après Abschnitt 2 » (`*_a2.pdf`) | 18 | l'entrée réelle du module : ce que Josan reçoit de la BzS avant de planifier |
| Feuilles « Projektierung Sipla » isolées | 5 | la sortie, telle qu'elle sort du modèle Excel de la maison |
| Betra (dont une Berichtigung) | 4 | le contexte d'exploitation : Sperrungen, Baugleis, La, horaires |
| Avis de virement bancaire | 1 | sans rapport ; ignoré, rien n'en est repris |

Vérifié par programme : chacun des 17 `_a2` qui a son `_sipla` y est contenu ligne pour ligne. Le SiPla final est donc l'`_a2` plus l'Abschnitt 3 et suivants. C'est ce qui rend l'automatisation prouvable : chaque paire donne l'entrée et la bonne réponse.

Répartition des 23 SiPla finaux : 18 avec Projektierung ATWS (19 feuilles, un plan en porte deux), 5 sans (UV-Sperrung seule, Feste Absperrung, Absperrposten).

Aucun de ces documents n'entre dans le dépôt : ils portent des noms de personnes et des numéros de téléphone.

## 2 Ce qu'est la Projektierung

Le Sicherungsplan (Vordruck 132.0118V10, version 2.0) est un formulaire en sept parties, produit par le SiPla-Workflow de la DB :

1. **Abschnitt 1**, l'entreprise qui travaille : quoi, où (Betriebsstelle, Gleis, km), fixe ou wandernd, combien de personnes, largeur de travail, machines et leur Störschallpegel. Il peut y en avoir plusieurs par plan (deux entreprises sur le même chantier).
2. **Abschnitt 2**, la BzS : pour chaque Arbeitsgleis (2.1) et chaque Nachbargleis (2.2), la mesure de sécurité retenue dans un catalogue coché, puis les vitesses (2.8, 2.9), les distances et les consignes libres (2.10 à 2.16).
3. **Abschnitt 3**, Josan : le tableau des Annäherungsstrecken (3.1), le Sicherheitsraum (3.4), les postes et Warngeber (3.5), les compléments (3.8), et en annexe la **Projektierung ATWS**.
4. Abschnitt 4 à 7 : signatures, Plausibilitätsprüfung, Einweisung, Sicherungsüberwachung.

La Projektierung est une feuille A4 paysage, toujours la même :

- **En-tête** : de chaque côté « Von und Nach », le km du Beginn der Annäherungsstrecke et la longueur de l'Annäherungsstrecke ; au centre l'Auftragsort et l'Arbeitsstellenausdehnung.
- **Dessin** : la Lageplanskizze du SiPla, avec les pictogrammes posés dessus (ZFS aux deux bouts, ZPW et centrale près des Versicherten).
- **ATWS Konfiguration** : Arbeitsgleisbereich, von/bis, longueur, Annäherungsstrecke, Räumzeit, Sicherheitszuschlag, Störschallpegel, wandernd oui/non, Aufbauort der Zentrale, nombre de Warngeber par direction, Abstand der Warngeber, Art der Einschaltung (HFE ou TD), Warnsignal, Warnsignalpegel.
- **Angaben zur Projektierung** : numéro du SiPla, Gültig vom/bis (date et heure), remarque (« Punktuelle Warnung im Arbeitsbereich 60 m »).
- **Signatures** : Planer, Planprüfer, Montage/Funktionsprüfung, TFA.

## 3 Ce que le module fait

**Entrée** : un PDF de SiPla après Abschnitt 2, déposé dans l'app. En option, la Betra.

**Sortie** :

1. la **décision** par voie : faut-il une Projektierung, et laquelle ;
2. le **tableau 3.1** calculé et les textes 3.2 à 3.8, prêts à reporter dans le SiPla-Workflow ;
3. la ou les **feuilles de Projektierung** en PDF, au format de la maison ;
4. une **liste de contrôles** : ce qui a été lu, ce qui a été calculé, ce qui est douteux.

Le planificateur ne saisit plus rien ; il vérifie, corrige au besoin le placement des pictogrammes, et fait contrôler par une deuxième personne.

## 4 Les règles, tirées des 23 plans

### 4.1 La mesure cochée décide de tout

| Voie | Mesure cochée par la BzS | Tableau 3.1 | Projektierung |
|---|---|---|---|
| Arbeitsgleis | 1, pas de circulation (UV-Sperrung) | Sperrung Ja, tout le reste « entfällt » | non |
| Arbeitsgleis | 2, circulations à 20 km/h au plus | Sperrung Ja, « entfällt » | non |
| Nachbargleis | 1, UV-Sperrung | Sperrung Ja, FA Nein, « entfällt » | non |
| Nachbargleis | 2, Feste Absperrung | Sperrung Nein, FA Ja, « entfällt » | non (c'est un plan de FA) |
| Nachbargleis | 5, Sicherungsposten mit Handschalter für Warnsystem | Sperrung Nein, FA Nein, Zuschlag, Frist, Annäherungsstrecke, signal Ja | **oui** |
| Nachbargleis | 8, Absperrposten | Sperrung Nein, « entfällt » | non |
| Nachbargleis | 3 et 4, ATWS (avec ou sans FA) | à calculer | oui, mais **aucun exemple** dans le corpus |

Dans le corpus : 18 plans ont au moins une voie en mesure 5, donc une Projektierung ; 5 n'en ont pas.

### 4.2 Le calcul de l'Annäherungsstrecke

- **Vitesse** : celle de 2.9, « Für die Dauer der Arbeiten gilt », et non la vzul de 2.8. Preuve : un plan a vzul 100 et vitesse de chantier 80, et l'Annäherungsstrecke retenue est celle de 80.
- **Sicherheitsfrist** = Räumzeit + Sicherheitszuschlag. Dans les 18 plans : Räumzeit 0, Zuschlag 25 s, Frist 25 s, y compris là où l'Abschnitt 1 annonce une Räumzeit de 5 s et là où la BzS coche « Erhöhung der Sicherheitsfrist ».
- **Formule** : la vitesse est montée au palier de 20 km/h supérieur, convertie en m/s, multipliée par la Frist, puis arrondie à la dizaine de mètres supérieure.

| Vitesse 2.9 (km/h) | Palier | Annäherungsstrecke (m) | Vu dans |
|---|---|---|---|
| 60 | 60 | 420 | 6 plans |
| 80 | 80 | 560 | 2 plans |
| 100 | 100 | 700 | 1 plan |
| 110 | 120 | 840 | 5 plans |
| 140 | 140 | 980 | 3 plans |
| 150 | 160 | 1120 | 1 plan |
| 160 | 160 | 1120 | 2 plans |

Les 20 valeurs du corpus sortent toutes de cette formule. Le palier de 20 km/h est prouvé par 110 → 840 et 150 → 1120 ; sans palier on aurait 770 et 1050.

- **Beginn der Annäherungsstrecke** : km le plus bas moins l'Annäherungsstrecke d'un côté, km le plus haut plus l'Annäherungsstrecke de l'autre.
- **Arbeitsstellenausdehnung** : l'écart entre von et bis.
- **Plusieurs voies en mesure 5 avec des vitesses différentes** : une feuille par Annäherungsstrecke (un plan en porte deux, 1120 et 980).

### 4.3 Les valeurs fixes de la maison

Constantes sur 18 des 19 feuilles : Zentrale « bei den Versicherten », 1 Warngeber par direction, Abstand 30 m, Einschaltung HFE, Warnsignalpegel jusqu'à 120 dB(A), Störschallpegel « siehe 1. Seite », wandernde Baustelle Ja, et le texte « Projektierung umfasst die Gesamtausdehnung der Baustelle, die Position der Einschaltstellen müssen unter Berücksichtigung der Annäherungsstrecke dem Arbeitsabschnitt angepasst werden ».

La dix-neuvième (FF5-26-01069, bourrage mécanique, autre planificateur) est un second gabarit : 7 Warngeber par direction à 27 m, posés sur la Stopfmaschine, un Überwachungsposten dessiné, toujours HFE. 14 × 27 m font 378 m, pour une TWS limitée à 400 m par la BzS. Cette feuille porte aussi trois points à éclaircir : « wandernde Baustelle : Nein » alors que le SiPla dit kontinuierlich wandernd et que la remarque demande d'adapter les HFE à l'avancement ; un km de Zentrale à 26,200, hors du chantier (54,000 à 60,030), à côté de la case « bei den Versicherten » cochée ; et la BzS a coché « Erhöhung der Sicherheitsfrist » sans que la Frist dépasse 25 s.

### 4.4 Les textes de l'Abschnitt 3 sont des reprises

3.4 reprend 2.10 ; 3.8 reprend 2.11 ; 3.5 vaut « Siehe Projektierung » ; l'annexe vaut « Projektierung ATWS » ; 3.6 vaut « entfällt » ; 3.2 vaut « entfällt », sauf quand les Warngeber sont sur une machine (FF5-26-01069 : « Anbringung an der Stopfmaschine auf den dafür vorgesehen Standorten »). La case « Arbeiten finden neben dem Gleis statt » de 3.1 suit celle de l'Abschnitt 1.3. Les dates de validité de la feuille sont celles de l'en-tête (In Kraft / Außer Kraft), pas la durée des travaux de 1.4 : sur FF5-26-01069 les deux diffèrent, et la feuille suit l'en-tête. La remarque de la feuille vient de l'Abschnitt 1 : « Punktuelle Warnung im Arbeitsbereich N m », où N est la Länge des wandernden Arbeitsbereiches.

### 4.5 Le cas sans réponse : NW1-26-03688

C'est le seul `_a2` sans SiPla final : il n'a pas encore sa Projektierung. Travaux à côté de la voie, pas d'Arbeitsgleis, un Nachbargleis (5321, km 99,500 à 101,424) en mesure 5, circulations dans les deux sens à 110 km/h. Avec les règles ci-dessus le module sortirait :

| Ligne | Valeur |
|---|---|
| Sperrung / Feste Absperrung | Nein / Nein |
| Sicherheitszuschlag / Sicherheitsfrist | 25 s / 25 s |
| Annäherungsstrecke | 840 m |
| Signal (Ro 5) / Arbeitsunterbrechung | Ja / Nein |
| Beginn der AS | km 98,660 et km 102,264 |
| Arbeitsstellenausdehnung | 1,924 km |
| Gültig | 26.10.2026 08:00 au 11.12.2026 18:00 |
| 3.4 / 3.8 | repris de 2.10 et 2.11 |

Deux points que le module ne tranche pas seul : la Länge des wandernden Arbeitsbereiches est vide, et côté Herrnberchtheim l'Annäherungsstrecke entre dans la gare, au-delà du tronçon pour lequel la BzS donne 110 km/h. Ce plan sert de premier essai : la feuille du module est à comparer à celle que la maison ferait.

## 5 Ce que les feuilles faites à la main contiennent d'erreurs

Relevé en recalculant les 19 feuilles :

| Feuille | Écart |
|---|---|
| NW1-26-04027 | Beginn der AS 71,002 au lieu de 71,020 (chiffres intervertis) ; la feuille sœur 04062 porte bien 71,020 |
| NW1-26-04038 et 04061 | Beginn der AS 71,821 au lieu de 70,981 (l'Annäherungsstrecke ajoutée au lieu d'être retranchée) |
| NW1-26-04085 | deux Nachbargleise, 560 m et 700 m ; une seule feuille, à 560 m |
| NW5-26-01875 | numéro de plan écrit NW1-26-01875 |
| NW5-26-01889 | Arbeitsgleisbereich « Gleis 90G302 », resté d'un autre plan |
| NW1-26-04085 et 04086 | « Strecke 5221 » pour 5321 |
| 8 feuilles (Kitzingen) | « Kititzingen » |
| les 19 feuilles | la longueur de l'Arbeitsbereich est donnée en km sous l'unité « meter », avec un signe tantôt négatif, tantôt positif |

Quatre feuilles sur dix-neuf portent une erreur sur un chiffre de sécurité (km du Beginn der AS, ou Annäherungsstrecke manquante), et quatre une erreur de désignation (numéro de plan, voie, Strecke). Le module calcule, donc ces erreurs disparaissent ; il les signale aussi quand on lui donne une ancienne feuille à comparer.

## 6 Lire le SiPla

Le PDF du SiPla-Workflow est un vrai PDF texte (iText), ce qui évite l'OCR. Trois pièges, tous résolus à l'essai :

1. **Les cases cochées sont des images**, pas du texte. Une case vide et une case cochée sont deux images de 170 × 170 points répétées. Le lecteur relève chaque image avec sa position et la rattache au texte qui suit sur la ligne. Essayé sur les 41 SiPla : les mesures retrouvées concordent avec les tableaux 3.1 signés.
2. **Les tableaux 2.8, 2.9 et 3.1 sont sur des pages tournées de 90°.** Le lecteur redresse la page avant de reconstruire les colonnes.
3. **Le nombre de voies varie** (de 1 à 4 colonnes, Arbeitsgleis 1 et 2, Nachbargleis 1 à 4) ; les sections 2.1 et 2.2 se numérotent alors 2.1.1, 2.1.2, 2.2.1…

L'app embarque déjà `pdfjs-dist` (lecture), `pdf-lib` et `jspdf` (écriture) : aucune dépendance nouvelle, et tout se fait dans le navigateur, sans envoyer le PDF à un service extérieur.

Ce que le lecteur extrait : numéro du plan, In Kraft / Außer Kraft, chaque Abschnitt 1 (travaux, lieu, km, type et longueurs d'Arbeitsstelle, effectif, Räumzeit, machines et dB(A)), chaque voie de 2.1 et 2.2 (désignation, km, mesure cochée et sous-cases), 2.8 et 2.9 par voie, les textes 2.10 à 2.16, et les pages d'annexe qui portent la Lageplanskizze.

Chaque valeur extraite garde sa provenance (page, ligne). Une valeur absente ou ambiguë n'est jamais devinée : elle est demandée à l'écran.

## 7 Le dessin

C'est la seule partie qui ne se déduit pas du texte.

- **Fond** : la page d'annexe « Anlage zu Abschnitt 1 » est rendue en image, redressée et recadrée par le planificateur.
- **Pictogrammes** : ZFS aux deux extrémités, ZPW et centrale au milieu, posés d'office, puis déplacés à la souris ou au doigt.
- **Zone de travail** : surlignée entre von et bis.
- **Étape suivante** (hors première version) : caler deux points km sur le plan pour que les pictogrammes se placent seuls au bon km.

Sur les feuilles lues, le placement est schématique et non à l'échelle. La première version fait donc aussi bien que la main.

## 8 Le parcours à l'écran

1. **Déposer** le SiPla. L'app affiche aussitôt ce qu'elle a lu, voie par voie, avec la mesure cochée.
2. **Décision** : « Projektierung nécessaire pour Nachbargleis 2 » ou « aucune Projektierung : toutes les voies sont en UV-Sperrung ».
3. **Calcul** : le tableau 3.1 et la feuille, chaque chiffre avec sa formule dépliable.
4. **Dessin** : fond et pictogrammes.
5. **Contrôles** : la liste de la section 9.
6. **Prüfung** : une deuxième personne valide. Le formulaire l'exige : « Die Person, die die Planung durchführt, darf nicht die Planprüfung durchführen ». L'app refuse que le Planer se valide lui-même.
7. **Sortie** : le PDF de la Projektierung, et une fiche « Abschnitt 3 » dont chaque valeur se copie d'un geste dans le SiPla-Workflow.

États d'un dossier : `entwurf` → `zur_pruefung` → `geprueft` → `exportiert`. Toute correction après `geprueft` renvoie en `entwurf` et garde l'ancienne version.

## 9 Les contrôles automatiques

- Beginn der AS recalculé des deux côtés, sens des km vérifié.
- Vitesse prise en 2.9 ; alerte si 2.9 est vide ou supérieure à 2.8.
- Une feuille par Annäherungsstrecke distincte.
- Numéro du plan et dates repris de l'en-tête du PDF, jamais saisis.
- Mesure 5 cochée mais « Fahrten : Nein » en 2.9, ou l'inverse : incohérence signalée.
- Plus d'une mesure cochée pour une voie, ou aucune : arrêt, question au planificateur.
- Störschallpegel d'une machine de l'Abschnitt 1 supérieur au Warnsignalpegel moins 3 dB(A) : alerte (un plan annonce 130 dB(A) pour des Handstopfgeräte).
- Consignes de 2.14 et 2.16 affichées en regard de la feuille (« der Standort des Sicherungsposten mit Handschalter ist in der ATWS Planung genau zu kennzeichnen », « ZVW vorgegeben »).
- L'Annäherungsstrecke sort du tronçon décrit en 2.2 (elle entre dans une gare ou un tronçon voisin) : la vitesse de 2.9 n'y est peut-être plus la bonne ; signalé pour décision.
- Länge des wandernden Arbeitsbereiches vide dans l'Abschnitt 1 : la remarque « Punktuelle Warnung im Arbeitsbereich N m » ne peut pas se remplir seule ; demandée.
- Si une Betra est jointe : dates de validité comparées, La trouvée dans la Betra comparée à la vitesse de 2.9.

## 10 Architecture dans l'app

Le module suit la forme des modules existants (`src/modules/<nom>/` avec `logic.js`, `repository.js`, `components/`, `__tests__/`).

```
src/modules/projektierung/
  siplaLesen.js        PDF → lignes, cases, pages tournées (pdfjs-dist)
  siplaModell.js       lignes → objet SiPla (Abschnitt 1, voies, mesures, 2.8/2.9)
  regeln.js            mesure → décision ; vitesse → Annäherungsstrecke ; constantes de la maison
  pruefungen.js        les contrôles de la section 9
  blatt.js             objet Projektierung → PDF (pdf-lib), gabarit de la maison
  repository.js        lecture/écriture, derrière le drapeau
  components/          Ablage, Lesung, Berechnung, Zeichnung, Pruefung, Ausgabe
  __tests__/
```

- `regeln.js` et `pruefungen.js` sont du calcul pur, sans réseau ni écran : c'est là que vivent les bancs.
- **Interrupteur** : domaine `projektierung` dans `read_from` (`src/data/backendFlag.js`), éteint par défaut. Éteint, le module n'apparaît dans aucun menu.
- **Données** : une table `projektierung_dossiers` (numéro de SiPla, état, objet lu, objet calculé, positions des pictogrammes, Planer, Prüfer, versions) et un dossier de stockage privé pour les PDF. Écriture réservée aux rôles de planification, lecture aux Sicherungsaufsichten affectées. Les migrations sont livrées en fichiers ; rien n'est appliqué par ce lot.
- **Constantes de la maison** (25 s, 30 m, 1 Warngeber, 120 dB(A), paliers de 20 km/h) : dans une table de réglages versionnée, pas dans le code, pour qu'un changement de règle ne demande pas de déploiement.
- **Bancs** : le corpus réel ne peut pas entrer dans le dépôt. Les bancs portent donc des SiPla synthétiques, fabriqués sur le même gabarit, et les 20 couples vitesse → Annäherungsstrecke du corpus, qui ne sont que des nombres.

## 11 Ce que la première version ne fait pas

- Les mesures 3 et 4 (ATWS avec détection technique, chaînes à plusieurs Warngeber, Warnbereichsumschaltung, Ausschaltung de chaînes) : aucun exemple, règles à fournir.
- Le plan de Feste Absperrung et le plan de postes (Absperrposten) : le module dit seulement « pas de Projektierung ATWS ».
- L'écriture dans le SiPla-Workflow de la DB : pas d'accès ; l'app prépare les valeurs à recopier.
- Le placement des pictogrammes à l'échelle.
- Les SiPla scannés ou d'un autre gabarit que 132.0118V10 version 2.0 : refusés avec le motif.

## 12 Questions au propriétaire

Chaque réponse fixe une règle du module. En attendant, la valeur par défaut indiquée est celle des 19 feuilles.

1. **Sicherheitszuschlag** : toujours 25 s, Räumzeit toujours 0 ? Sinon, de quoi dépendent-ils ? (défaut : 25 et 0)
2. **Paliers de vitesse** : le passage au palier de 20 km/h supérieur est-il la règle voulue, et que vaut-elle au-delà de 160 km/h ? (défaut : oui ; refus au-delà de 160)
3. **Deux Annäherungsstrecken différentes** : une feuille par valeur (comme NW5-26-01876), ou une seule feuille à la plus grande ? (défaut : une par valeur)
4. **Chaîne fixe** : quand prend-on le gabarit « 7 Warngeber à 27 m » au lieu de « 1 Warngeber à 30 m », et comment se calcule le nombre ? (défaut : gabarit HFE wandernd ; chaîne fixe saisie à la main)
5. **Ligne du signal en 3.1** : elle s'appelle « Ro 5 » sur certains plans et « Wa 2 » sur d'autres ; qui choisit, et selon quoi ? (défaut : repris tel que le formulaire l'affiche)
6. **Signatures** : la feuille doit-elle porter l'image des signatures du Planer et du Planprüfer, ou seulement les noms et la date ? (défaut : noms et date)
7. **Qui s'en sert** : quels comptes sont Planer, lesquels Planprüfer ? (défaut : les rôles de planification existants)
8. **Lien avec le reste de l'app** : le dossier se rattache-t-il à un projet du module Projekte et à l'Einsatzsteuerung, ou reste-t-il autonome au début ? (défaut : autonome, rattachement par le numéro de SiPla)
9. **Mesures 3 et 4** : y a-t-il des exemples à fournir pour une deuxième version ?
10. **« Erhöhung der Sicherheitsfrist » cochée par la BzS** (FF5-26-01069) : la Frist reste-t-elle à 25 s ? (défaut : 25 s, avec une alerte)
11. **Annäherungsstrecke qui dépasse le tronçon de 2.2** (NW1-26-03688, côté gare) : garde-t-on la vitesse de 2.9, ou faut-il la vitesse du tronçon voisin ? (défaut : vitesse de 2.9, avec une alerte)

## 13 Ordre de construction

1. `regeln.js` et `pruefungen.js` avec leurs bancs (le calcul, prouvé sur les 20 valeurs).
2. `siplaLesen.js` et `siplaModell.js` avec des SiPla synthétiques.
3. `blatt.js` : la feuille PDF au gabarit de la maison.
4. Les écrans, derrière le drapeau éteint.
5. La migration et le stockage, en fichiers.
6. Le dessin : fond, pictogrammes, déplacement.

Les étapes 1 à 3 donnent déjà, hors écran, un SiPla en entrée et une feuille juste en sortie.
