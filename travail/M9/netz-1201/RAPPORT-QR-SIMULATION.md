# RAPPORT Q-R — Charge de l'Einsatzleitung : simulation avec le jumeau

Date : 01.12.2026. Lot D (M9). Document de travail, **aucun code de prod, aucune migration**.

Décision Q-R de la propriétaire (30.11, concept §13.1) : simuler d'abord avec le jumeau quelles étapes de l'Einsatzleitung peuvent passer à `sicherung` ou à `fuhrpark_uebergabe`, puis proposer une répartition. Ce rapport est cette simulation. La décision reste à la propriétaire (§6).

**Sources, en lecture seule :**
- export prod du 28.11 : `travail/M8/ablaeufe/ablaeufe-prod-20261128.json` (48 Abläufe, 227 étapes, 17 fonctions, 178 Aufgaben) ;
- jumeau `origin/m3/train59` @91d230b643 : `src/lib/zwilling/ablaufNetz.js` (`netzBauen`, `netzPruefen`, `simuliereSignal`, `ausfallWirkung`), avec les liens du catalogue `drahtVorschlaege.js` et les décisions D1 « ja » (`draht-entscheidungen-20261128.json`, 160 liens) ;
- l'ancrage d'étape vient de `verdrahten`, la validation de l'écran de `ablaufPruefen`.

**Fichiers joints :**
- script : `lotD/sim-qr.mjs` ;
- sortie brute : `lotD/sim-qr-sortie.json`. Elle ne contient que des ids, des dates et des nombres ; un contrôle du script refuse d'écrire si un titre de l'export s'y trouve.

La sortie est identique octet pour octet sous `TZ=UTC` et `TZ=Europe/Berlin`.

Aucun nom de personne dans ce document : seulement des ids de fonction, d'Ablauf et d'étape (`ablauf#nr`).

---

## 1. Recomptage

| Mesure | Concept (28.11) | **Recompté (01.12)** |
|---|---|---|
| Étapes portées par `einsatzleitung` | 38 | **38** sur 227 (16,7 %) |
| Abläufe où elle apparaît | 35 sur 48 | **35** sur 48 (73 %) |
| Abläufe où elle porte **l'étape 1** (rien ne démarre sans elle) | — | **11** |
| Somme des délais de ses étapes | — | **48** jours ouvrés |
| Abläufe où elle porte 2 étapes | — | 3 (`problem_baustelle`, `sicherungsplan`, `unterkunft`) |

Les 11 Abläufe où l'Einsatzleitung porte l'étape 1 :
- `arbeitsunfall`, `baustellenende`, `einsatz_zur_rechnung` ;
- `fahrgemeinschaft_ausfall`, `mietmaterial`, `monatsabschluss_lohn` ;
- `nachtrag`, `problem_baustelle`, `schicht_tausch` ;
- `unterkunft`, `wochenplan_bestaetigung`.

Pour comparer, les deux fonctions cibles :

| Fonction | Abteilung | Étapes | Abläufe | Somme des délais |
|---|---|---|---|---|
| `sicherung` | einsatzleiter (la même que l'Einsatzleitung) | 7 | 6 | 18 j. o. |
| `fuhrpark_uebergabe` | fuhrpark | 15 | 13 | 19 j. o. |

Le chiffre du concept est confirmé : la Buchhaltung apparaît bien dans 22 Abläufe.

**Charge en cascade.** On simule chacun des **69 signaux de départ** distincts (règles, Glocken, faits, chaînes, calendrier), un à la fois, le lundi 07.12.2026, en comptant toutes les suites, conditionnelles comprises. Cela donne **787 étapes planifiées**, dont :
- **140** pour l'Einsatzleitung (**17,8 %**, 1re fonction de la maison) ;
- 110 pour `qm`, 83 pour `verwaltung`, 78 pour `buchhaltung` ;
- 61 pour `fuhrpark_uebergabe` et 25 pour `sicherung`.

---

## 2. Les 38 étapes, une par une

Périmètre des fonctions cibles, d'après leurs Aufgaben dans l'export :
- **`sicherung`** : plans de sécurité, coordination de chantier, Baustellencheck et sa liste de contrôle, Betra.
- **`fuhrpark_uebergabe`** : demandes de véhicule et attribution, prise en charge et restitution (protocole), pannes, dommages et amendes, besoin en véhicules tiré du Wochenplan (colonne Auto), contrôle des permis, frais de véhicule.

L'Einsatzleitung garde ses Aufgaben propres :
- Einsatztabelle ;
- disposer et suivre le chantier ;
- Wochenplan et confirmations ;
- absences et remplacement ;
- covoiturages et véhicules par chantier ;
- double contrôle des plans de sécurité.

**Légende :**
- **A** : l'étape passe nettement dans le périmètre de la cible ;
- **B** : elle peut passer, sous une condition à trancher ;
- **R** : elle reste à l'Einsatzleitung ;
- **§7** : l'étape touche un garde-fou ; elle reste au niveau 1 au maximum, quel que soit son porteur.

| # | Étape | Délai | Contenu, en résumé | Verdict | Pourquoi |
|---|---|---|---|---|---|
| 1 | `abwesenheit_ersatz#3` | 1 | informer le client du changement de personnel | **R** §7 | part chez le client ; relève du planning |
| 2 | `arbeitsunfall#1` | 0 | prendre l'accident, sécuriser le chantier et le remplacement | **R** | le remplacement relève du planning ; la sécurisation est déjà faite par `sicherung` à l'étape 2 |
| 3 | `auslagen#2` | 2 | rattacher une dépense à l'Einsatz | **R** | lecture de l'Einsatztabelle ; le signal S11 vit hors de l'app, donc rare |
| 4 | `austritt#2` | 1 | retirer le salarié du planning, prévoir le remplacement | **R** §7 | décision qui touche une personne ; planning |
| 5 | `baustellenende#1` | 1 | inscrire la fin de chantier dans l'Einsatztabelle | **R** | l'Einsatztabelle est à l'Einsatzleitung |
| 6 | `einsatz_zur_rechnung#1` | 1 | mettre à jour l'Einsatztabelle à la fin de l'Einsatz | **R** | idem |
| 7 | `fahrgemeinschaft_ausfall#1` | 0 | désigner un nouveau conducteur et prévenir les passagers | **B → FU** | `fuhrpark_uebergabe` connaît les permis et remet le véhicule à l'étape 2 ; condition : covoiturage seulement, sans changer les équipes |
| 8 | `fahrzeug#3` | 1 | assurer les trajets du véhicule jusqu'au TÜV | **A → FU** | « couvrir le besoin en véhicules » est une Aufgabe de `fuhrpark_uebergabe` |
| 9 | `fahrzeug_nehmen#3` | 1 | noter le véhicule dans le planning | **A → FU** | colonne Auto, déjà tenue par FU (`wochenplan_bestaetigung#2`) ; les étapes 1 et 2 sont déjà FU |
| 10 | `fahrzeug_rueckgabe#3` | 1 | libérer le véhicule dans le planning | **A → FU** | idem ; l'étape 1 est FU |
| 11 | `fahrzeug_schaden#2` | 0 | tenir compte de la panne dans le planning | **A → FU** | FU donne le véhicule de remplacement à l'étape 1 ; si personne ne roule plus, le signal `fahrt_nach_planaenderung`, routé vers l'Einsatzleitung, la prévient |
| 12 | `fuehrerschein_kontrolle#3` | 1 | assurer un conducteur pour les postes touchés | **B → FU** | FU contrôle le permis à l'étape 1 ; condition : choisir un autre conducteur dans le même covoiturage |
| 13 | `ln_anforderung#4` | 2 | écarts entre LN et Einsatztabelle | **R** | Einsatztabelle |
| 14 | `material_verlust#2` | 1 | assurer du matériel de remplacement | **R** | hors périmètre SI et FU ; meilleur porteur hors Q-R : `material_logistik` |
| 15 | `mietmaterial#1` | 1 | annoncer le besoin de matériel loué (chantier, période) | **A → SI** | le besoin vient du plan de sécurité (barrières, avertisseurs), et S88 démarre sur « Projektierung geprüft » |
| 16 | `mitarbeitergespraech#2` | 1 | caler le rendez-vous avec l'Einsatz | **R** §7 | entretien avec une personne ; planning |
| 17 | `monatsabschluss_lohn#1` | 2 | clôturer l'Einsatztabelle du mois | **R** §7 | paie (nom seulement) |
| 18 | `nachtrag#1` | 1 | signaler une prestation supplémentaire (quantité, photos, LN) | **B → SI** | constat de terrain possible par `sicherung` ; condition : qui est sur place ? |
| 19 | `nachweis_ablauf#2` | 1 | couvrir les postes jusqu'au renouvellement | **R** | réaffecter des personnes relève du planning |
| 20 | `neue_baustelle#6` | 1 | confirmer le démarrage et suivre le chantier | **R** | Aufgabe propre (« Baustelle verfolgen ») |
| 21 | `nichtkonformitaet#2` | 3 | appliquer la mesure sur le chantier | **R** | `sicherung` contrôle l'efficacité à l'étape 3 : ne pas contrôler son propre travail |
| 22 | `problem_baustelle#1` | 0 | prendre le signalement du salarié | **R** | premier contact, délai 0 |
| 23 | `problem_baustelle#3` | 2 | appliquer la solution, répondre au salarié | **B → SI** | si le problème est de chantier ou de sécurité ; s'il touche une personne, il reste à l'Einsatzleitung |
| 24 | `projekt_controlling#2` | 2 | confirmer les heures réelles et les Einsätze par projet | **R** | Einsatztabelle ; proche des heures (gel Istzeit) |
| 25 | `qualitaet_baustelle#3` | 3 | corriger les défauts du Baustellencheck | **B → SI** | `sicherung` fait le check à l'étape 2 ; `qm` reste le tiers indépendant à l'étape 5 |
| 26 | `schicht_tausch#1` | 1 | vérifier l'échange et le porter au plan | **R** | planning |
| 27 | `sicherungsplan#2` | 2 | double contrôle du plan de sécurité | **R** | `sicherung` en est l'auteur à l'étape 1 : le contrôle ne peut pas lui revenir |
| 28 | `sicherungsplan#4` | 1 | préparer l'instruction des salariés pour le chantier | **A → SI** | l'auteur du plan prépare l'instruction ; le signal `einweisung_fehlt`, routé vers l'Einsatzleitung sans Aufgabe, est à revoir |
| 29 | `strafzettel#3` | 1 | confirmer le conducteur au jour de l'infraction dans l'Einsatztabelle | **B → FU** §7 | FU trouve déjà le conducteur à l'étape 2 ; il faudrait un droit de lecture du plan d'un jour passé (Q-V, filtre serveur) ; mène à une retenue (§7) |
| 30 | `tank_beleg_fehlt#2` | 2 | confirmer les trajets et l'Einsatz au jour du plein | **B → FU** §7 | même condition de lecture ; mène à une retenue (§7) |
| 31 | `tank_kontrolle#4` | 2 | adapter le planning aux frais de trajet | **R** | planning |
| 32 | `unterkunft#1` | 1 | annoncer le besoin de logement (chantier, période, nombre) | **R** | planning ; c'est l'étape 1 |
| 33 | `unterkunft#6` | 1 | communiquer le logement aux salariés | **R** | hors périmètre SI et FU ; meilleur porteur hors Q-R : `rechnung_unterkunft`, qui le fait déjà dans `unterkunft_einzug#2` |
| 34 | `unterkunft_einzug#3` | 1 | organiser le covoiturage depuis le logement | **B → FU** | même logique que #7 ; condition identique |
| 35 | `unterkunft_problem#2` | 1 | vérifier l'Einsatz des salariés touchés | **R** | planning |
| 36 | `unterweisung_schulung#3` | 2 | libérer les participants dans le planning | **R** | planning |
| 37 | `urlaub_antrag#2` | 2 | comparer le congé au Wochenplan, prévoir le remplacement | **R** §7 | Urlaub (nom de paie) ; planning |
| 38 | `wochenplan_bestaetigung#1` | 1 | envoyer le Wochenplan, suivre les confirmations | **R** | Aufgabe propre ; c'est l'étape 1 |

**Bilan :**
- **A : 6 étapes**, dont 4 vers `fuhrpark_uebergabe` et 2 vers `sicherung` ;
- **B : 8 étapes**, dont 5 vers FU et 3 vers SI ;
- **R : 24 étapes**, dont 2 qui auraient un meilleur porteur hors du périmètre Q-R (`material_verlust#2` vers `material_logistik`, `unterkunft#6` vers `rechnung_unterkunft`).

---

## 3. Les répartitions simulées

| Code | Contenu | Étapes déplacées |
|---|---|---|
| `ist` | (i) l'état actuel, l'export du 28.11 | 0 |
| `vorschlag_a` | les 6 étapes A | 6 |
| `empfohlen` | (ii) **recommandée** : A, plus les 3 B « covoiturage » (#7, #12, #34) | 9 |
| `vorschlag_ab` | A et B, soit tout ce qui est possible | 14 |
| `empfohlen_mit_qe` | `empfohlen`, plus la proposition Q-E (voir PROPOSITION-QE) | 9 |

**Méthode de déplacement :**
- on change seulement la fonction et le titre de l'étape ; son **numéro ne bouge pas**, donc les liens `schritt:…#n` (U01 à U17) et `…#n` (R01 à R38) restent valides ;
- le titre est réécrit pour s'ancrer à une Aufgabe de la fonction cible. Sinon, `verdrahten` rattacherait l'étape, par son titre, à l'Aufgabe d'origine de l'Einsatzleitung (`schritt_umgezogen`) ;
- contrôle : **les 14 étapes déplacées s'ancrent dans leur nouvelle fonction**, ancre « vorschlag », proximité de 0,53 à 0,76, aucune `umgezogen`. Les 14 Abläufe modifiés passent `ablaufPruefen`.

---

## 4. Résultats

### 4.1 Charge par fonction

**Statique :** étapes / Abläufe / somme des délais en jours ouvrés.

| Fonction | `ist` | `vorschlag_a` | **`empfohlen`** | `vorschlag_ab` |
|---|---|---|---|---|
| `einsatzleitung` | 38 / 35 / 48 | 32 / 30 / 43 | **29 / 27 / 41** | 24 / 23 / 32 |
| … dont étapes 1 | 11 | 10 | **9** | 8 |
| `fuhrpark_uebergabe` | 15 / 13 / 19 | 19 / 13 / 22 | **22 / 14 / 24** | 24 / 15 / 27 |
| `sicherung` | 7 / 6 / 18 | 9 / 7 / 20 | **9 / 7 / 20** | 12 / 8 / 26 |

**En cascade :** étapes planifiées sur les 69 signaux, soit 787 étapes au total.

| Fonction | `ist` | `vorschlag_a` | **`empfohlen`** | `vorschlag_ab` |
|---|---|---|---|---|
| `einsatzleitung` | **140** (17,8 %, 1re) | 111 (14,1 %, 1re) | **90** (11,4 %, 3e) | 75 (9,5 %, 5e) |
| `fuhrpark_uebergabe` | 61 (5e) | 85 (3e) | **106** (2e) | 112 (1re) |
| `sicherung` | 25 | 30 | **30** | 39 |
| `qm` | 110 | 110 | 110 (1re) | 110 |

### 4.2 Longueur des cascades

Les délais ne changent pas : la longueur des cascades est **la même dans toutes les répartitions** :

| Mesure | Valeur |
|---|---|
| Cascade la plus longue | 12 Abläufe, 63 étapes, 51 jours ouvrés (signal `glocke:machbarkeit_angenommen` ou `kette:neuer_auftrag`, fin le 18.02.2027) |
| Profondeur maximale | 3 niveaux |
| Moyenne | 2,58 Abläufe et 18,1 jours ouvrés par signal |
| Cycles | aucun |
| Contrôle du réseau (`netzPruefen`) | aucune étape sans fonction, aucun lien invalide |

Avec la proposition Q-E, la cascade la plus longue passe à 13 Abläufe et 70 jours ouvrés. C'est la chaîne Ausschreibung → `neue_baustelle`, dans le pire cas où toutes les suites ont lieu.

### 4.3 Einsatzleitung absente sur toute la période

`simuliereSignal` avec `ausfall: ["einsatzleitung"]` :

| Mesure | `ist` | `vorschlag_a` | **`empfohlen`** | `vorschlag_ab` |
|---|---|---|---|---|
| Signaux dont la cascade bloque (sur 69) | 57 | 49 | **43** | 36 |
| Étapes encore réalisées (sur 787) | 148 | 199 | **221** (+49 %) | 262 (+77 %) |
| Étapes bloquantes | 62 | 54 | **47** | 41 |
| `ausfallWirkung` : Abläufe touchés | 35 | 30 | **27** | 23 |
| `ausfallWirkung` : étapes retenues derrière | 99 | 85 | **83** | 69 |

Exemples de signaux, dans la répartition `empfohlen` :

| Signal | Avant (`ist`) | Après (`empfohlen`) |
|---|---|---|
| `regel:fahrzeug_bedarf` | bloqué à `fahrzeug_nehmen#3` | les 4 étapes passent |
| `glocke:fahrgemeinschaft_fahrer_ausgefallen` | bloqué à l'étape 1 | les 3 étapes passent |
| `glocke:fz_panne` | 1 étape sur 13 | 9 étapes sur 13 ; bloque encore à `strafzettel#3` (B non retenu) |

Ce que la répartition ne débloque pas :
- `glocke:arbeitsunfall`, `regel:schicht_problem` et `kalender:woechentlich` restent bloqués **dès l'étape 1** ;
- l'Einsatzleitung y porte l'entrée (`arbeitsunfall#1`, `problem_baustelle#1`, `wochenplan_bestaetigung#1`), et ces étapes doivent rester (§2).

### 4.4 Einsatzleitung absente deux semaines

Fenêtre : du 07.12 au 18.12.2026, soit 10 jours ouvrés, comparée avant et après la répartition.

Le jumeau ne connaît que l'absence « sur toute la période ». Le script ajoute donc un parcours **borné** (`simuliereFenster`) :
- c'est le même parcours, avec les mêmes liens, les mêmes délais et le même `werktagePlus` ;
- une étape de l'Einsatzleitung qui commencerait dans la fenêtre attend le 21.12 ;
- **contrôle** : sans fenêtre, il redonne exactement la chronologie du jumeau (69 signaux, 0 écart).

| Mesure | `ist` | `vorschlag_a` | **`empfohlen`** | `vorschlag_ab` |
|---|---|---|---|---|
| *Signaux arrivés le 07.12 (1er jour d'absence)* | | | | |
| Étapes qui attendent le retour | 57 | 46 | **40** | 35 |
| Signaux touchés (sur 69) | 53 | 42 | **36** | 31 |
| Retard cumulé des fins de cascade | 435 j. o. | 362 | **317** (−27 %) | 278 |
| Retard maximal d'une cascade | 10 j. o. | 10 | **10** | 10 |
| *Signaux arrivés le 30.11 (une semaine avant)* | | | | |
| Étapes qui attendent le retour | 34 | 26 | **12** | 11 |
| Signaux touchés | 25 | 19 | **10** | 10 |
| Retard cumulé | 141 j. o. | 111 | **46** (−67 %) | 42 |

Les étapes qui attendent encore dans `empfohlen` sont les 24 étapes R et les 5 étapes B non retenues. Les plus fréquentes :
- `abwesenheit_ersatz#3`, `material_verlust#2`, `nachweis_ablauf#2` et `problem_baustelle#1`, 4 cascades chacune ;
- `baustellenende#1`, `nichtkonformitaet#2` et `tank_beleg_fehlt#2`, 2 cascades chacune.

### 4.5 Le revers : la nouvelle fragilité

- `fuhrpark_uebergabe` devient la 2e fonction en cascade (106, contre 61). `ausfallWirkung` sur elle : 14 Abläufe et 40 étapes retenues, contre 13 et 38 aujourd'hui.
- `sicherung` reste modeste : 9 étapes et 7 Abläufe, 30 en cascade.
- Dans `vorschlag_ab`, FU passe 1re (112) : on déplacerait simplement le goulot. C'est une des raisons de ne pas recommander A et B en entier.

---

## 5. Répartition recommandée, à décider par la propriétaire

**Recommandation : `empfohlen`, soit 9 étapes déplacées.**

**Résultat pour l'Einsatzleitung :**

| Mesure | Avant | Après |
|---|---|---|
| Étapes | 38 | **29** |
| Abläufe | 35 | **27** |
| Étapes 1 | 11 | **9** |
| Charge en cascade | 140 | **90** (−36 %) |

| Mesure en cas d'absence | Avant | Après |
|---|---|---|
| Absence totale : signaux bloqués | 57 | **43** |
| Absence totale : étapes réalisées | 148 | **221** |
| 2 semaines : étapes en attente | 57 | **40** |
| 2 semaines : retard cumulé | 435 j. o. | **317** j. o. |
| 2 semaines, signal arrivé une semaine plus tôt : retard cumulé | 141 j. o. | **46** j. o. |

**Prix à payer :**

| Fonction | Avant | Après |
|---|---|---|
| `fuhrpark_uebergabe` : étapes | 15 | **22** |
| `fuhrpark_uebergabe` : charge en cascade | 61 | **106** |
| `sicherung` : étapes | 7 | **9** |
| `sicherung` : charge en cascade | 25 | **30** |

**Blocs prêts à saisir** dans l'écran Abläufe : *Ablauf öffnen → Schritt n → Funktion, Titel*. Le délai ne change pas. La propriétaire coche chaque ligne : oui ou non.

| ✔ | Ablauf | Schritt | Funktion (neu) | Titel (neu) | Frist |
|---|---|---|---|---|---|
| ☐ | `fahrzeug` | 3 | Fuhrpark: Fahrzeugübergabe & Schäden | Fahrzeugbedarf aus dem Wochenplan decken: Fahrten des Fahrzeugs bis zum TÜV absichern | 1 |
| ☐ | `fahrzeug_nehmen` | 3 | Fuhrpark: Fahrzeugübergabe & Schäden | Fahrzeugbedarf aus dem Wochenplan decken: Fahrzeug in der Einsatzplanung vermerken (Spalte Auto) | 1 |
| ☐ | `fahrzeug_rueckgabe` | 3 | Fuhrpark: Fahrzeugübergabe & Schäden | Fahrzeugbedarf aus dem Wochenplan decken: Fahrzeug in der Einsatzplanung wieder freigeben | 1 |
| ☐ | `fahrzeug_schaden` | 2 | Fuhrpark: Fahrzeugübergabe & Schäden | Fahrzeugbedarf aus dem Wochenplan decken: Fahrzeugausfall in der Einsatzplanung (Spalte Auto) berücksichtigen | 0 |
| ☐ | `mietmaterial` | 1 | Sicherung & Baustellenkoordination | Sicherungspläne erstellen: Bedarf an Mietmaterial melden (Baustelle, Zeitraum) | 1 |
| ☐ | `sicherungsplan` | 4 | Sicherung & Baustellenkoordination | Baustelle koordinieren: Einweisung der Mitarbeiter für die Baustelle vorbereiten | 1 |
| ☐ | `fahrgemeinschaft_ausfall` | 1 | Fuhrpark: Fahrzeugübergabe & Schäden | Fahrzeuganfragen der Mitarbeiter bearbeiten und Fahrzeug zuordnen: neuen Fahrer bestimmen und Mitfahrer informieren | 0 |
| ☐ | `fuehrerschein_kontrolle` | 3 | Fuhrpark: Fahrzeugübergabe & Schäden | Führerscheine der Fahrer kontrollieren: Ersatzfahrer für die betroffenen Schichten bestimmen | 1 |
| ☐ | `unterkunft_einzug` | 3 | Fuhrpark: Fahrzeugübergabe & Schäden | Fahrzeuganfragen der Mitarbeiter bearbeiten und Fahrzeug zuordnen: Fahrgemeinschaft ab der Unterkunft einteilen | 1 |

Toutes les lignes tiennent dans les 120 caractères du champ Titel (de 78 à 115). Le niveau d'automatisation reste celui de l'étape : 1 par défaut, puis selon la répartition Q-A.

**Option, à trancher ligne par ligne** : les 5 étapes B non retenues.

| ✔ | Ablauf | Schritt | Funktion (neu) | Titel (neu) | Frist | Condition |
|---|---|---|---|---|---|---|
| ☐ | `strafzettel` | 3 | Fuhrpark: Fahrzeugübergabe & Schäden | Pannen, Schäden, Unfälle und Bußgelder bearbeiten: Fahrer am Tattag mit der Einsatztabelle abgleichen | 1 | FU lit l'Einsatztabelle d'un jour passé (filtre Q-V) ; §7 retenue |
| ☐ | `tank_beleg_fehlt` | 2 | Fuhrpark: Fahrzeugübergabe & Schäden | Kfz-Kosten erfassen: Fahrten am Tanktag mit Übergabeprotokoll und Einsatztabelle abgleichen | 2 | idem ; §7 retenue |
| ☐ | `nachtrag` | 1 | Sicherung & Baustellenkoordination | Baustelle koordinieren: Mehrleistung auf der Baustelle melden (Menge, Fotos, LN) | 1 | `sicherung` est sur place au moment de la prestation |
| ☐ | `qualitaet_baustelle` | 3 | Sicherung & Baustellenkoordination | Baustelle koordinieren: Mängel aus dem Baustellencheck beheben | 3 | accepter que celui qui contrôle corrige (`qm` reste le tiers à l'étape 5) |
| ☐ | `problem_baustelle` | 3 | Sicherung & Baustellenkoordination | Baustelle koordinieren: Lösung umsetzen und dem Mitarbeiter antworten | 2 | seulement pour les problèmes de chantier, pas de personne |

**Ce qui accompagne la décision :**

1. **Le vrai levier contre l'absence, c'est le remplaçant, pas la répartition.** Même avec `empfohlen`, 43 signaux sur 69 bloquent sans Einsatzleitung, parce qu'elle porte l'entrée de 9 Abläufe, dont le Wochenplan, l'accident et le problème de chantier.
   - Le jumeau compte une fonction absente comme une fonction **sans porteur**.
   - En réel, la règle D1 (`tagesbericht_traeger_am`) passe au remplaçant.
   - Recommandation : désigner un remplaçant pour `einsatzleitung`. Le titulaire de `sicherung` est un candidat naturel : même Abteilung, et déjà dans 7 Abläufe.
   - Un banc pourra le montrer quand le jumeau saura lire D1.
2. **Stamm à ajuster avec les 3 B covoiturage.** L'Aufgabe de l'Einsatzleitung « covoiturages et véhicules par chantier » (position 9) porte le signal `fahrt_nach_planaenderung`.
   - Si les covoiturages passent à FU, cette Aufgabe doit être partagée ou déplacée.
   - `verdrahten` dira alors `signal_umgezogen` ; c'est voulu, à valider.
3. **Signal `einweisung_fehlt`** : il est routé vers l'Einsatzleitung sans Aufgabe. Avec `sicherungsplan#4` chez `sicherung`, il serait plus juste de le router vers `sicherung` (question de routage, M3).
4. **Hors Q-R, pour une décision suivante** : `material_verlust#2` irait à `material_logistik` et `unterkunft#6` à `rechnung_unterkunft`. L'Einsatzleitung passerait alors à 27 étapes.
5. **Effet sur l'existant** : modifier un modèle crée une nouvelle version. Les Abläufe en cours gardent leur copie figée (`ablaufKopie`) : rien ne change pour eux. Aucun lien n'est à modifier, puisque les numéros d'étape sont conservés.

---

## 6. Réserves

- **Aucune fréquence réelle.** Chaque signal pèse 1. La prod n'est pas lue, et les « 4 semaines réelles » du §8 restent à faire par le coordinateur.
  - Un Ablauf démarré par plusieurs signaux compte plusieurs fois : `problem_baustelle` par 4, `abwesenheit_ersatz` par 4, `fahrzeug` par 4.
  - Les parts relatives sont donc indicatives ; les comparaisons entre répartitions, elles, sont justes, car c'est la même base.
- **Pire cas.** Toutes les suites conditionnelles sont comptées comme réalisées (`wenn` …), comme au §12.
- **Sous-Abläufe** (`schritt:A#n`, U01 à U17) : le jumeau ne relaie qu'à la fin d'un Ablauf. Ils sont donc datés à la fin de A, au plus tard. Cela compte dans les dates, pas dans la charge.
- **Liens S96 et S97** (après D1) : ils n'ont pas de décision dans le fichier D1, et sont donc hors simulation. Ils ne visent que `fahrzeug` et `fahrzeug_schaden`, déjà démarrés par d'autres signaux.
- **Absence bornée** : c'est une extension du script, pas une fonction du jumeau. Elle est contrôlée à l'identique sans fenêtre (0 écart sur 69 signaux).
- **Étapes ambiguës** :
  - `arbeitsunfall#1` mêle sécurisation et remplacement ; on pourrait la scinder en deux étapes, mais cela renumérote et casse U05 ;
  - `baustellenende#1` pourrait être faite par `sicherung` si elle tient la fin de chantier ;
  - `fahrzeug_schaden#2` est en A seulement parce que FU fournit le véhicule de remplacement ; sans véhicule, l'Einsatzleitung reprend la main par le signal `fahrt_nach_planaenderung` ;
  - les 8 étapes B dépendent toutes d'une condition humaine.
- **Ancrage « vorschlag »** : les titres proposés s'ancrent par ressemblance (de 0,53 à 0,76), pas par `aufgabe_id`. Une ancre `fest` se pose à l'écran (G4) si on veut la figer.

Pour rejouer : `node lotD/sim-qr.mjs <worktree origin/m3/train59> <export.json> <sortie.json>`. Le worktree doit avoir `node_modules`.
