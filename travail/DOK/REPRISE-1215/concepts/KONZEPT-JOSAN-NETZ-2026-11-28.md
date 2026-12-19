# KONZEPT — Josan-Netz : un réseau, un signal, un moteur

Date : 28 novembre 2026. Version 1.

**Statut.** Proposition de concept, à la demande de la propriétaire (28.11) : « tout doit être interconnecté et le plus automatisé possible, et on doit pouvoir faire des réglages ».

**Cadre posé par le coordinateur** (bus `zwab`, 28.11), qui s'applique au code écrit maintenant :
- P5 reste entier : un lien sert à lire, simuler et proposer, jamais à démarrer un Ablauf tout seul ;
- aucune migration, aucune écriture en base, aucun deploy de la part de M9 ;
- les liens proposés au §12 sont des **questions** pour la propriétaire, pas des faits codés ;
- aucun nom de personne, aucune donnée de paie.

Les niveaux d'automatisation 2 et 3 (§6) restent fermés tant que la propriétaire ne les a pas ouverts par écrit et que le coordinateur n'a pas posé ce que la base demande.

**Sources.**
- Export de production du 28.11, lecture seule : `travail/M8/ablaeufe/ablaeufe-prod-20261128.json`, sha256 10d3afec…, sur le bus. Il contient 48 Abläufe (227 étapes), 17 fonctions et 178 Aufgaben ouvertes.
- Trois inventaires du code faits le 28.11 : personnel et planning, chantier/LN/documents, moyens et signaux.
- Concepts antérieurs :
  - [Entreprise vivante §8](KONZEPT-JOSAN-ENTREPRISE-VIVANTE-2026-09-30.md) ;
  - [Smart / Mitdenken, dimension 1](KONZEPT-SMART-MITDENKEN-2026-09-30.md) ;
  - [Assistent V5](KONZEPT-JOSAN-ASSISTENT-V5-SMART-2026-10-07-V2.md).

**Code déjà écrit** (branche `m9/zwilling-ablauf`) : `src/lib/zwilling/ablaufNetz.js`, le noyau pur (réseau, contrôle, état en cours, simulation), et son banc `src/lib/zwilling/__tests__/ablauf-netz.test.js` (20 tests).

---

## 1. La promesse

Ouvrir une seule page et savoir, pour toute l'entreprise :
- **qui** fait quoi ;
- **quand** ;
- **comment** ;
- ce qui **avance** ;
- ce qui **bloque**, et **à quel niveau**.

Puis **simuler** : « et si… ? ».

L'entreprise tourne d'elle-même partout où c'est permis. Les humains ne font que ce qui leur revient. Tout se règle depuis une seule centrale.

## 2. Ce qui existe aujourd'hui (constat du 28.11)

| Objet | Nombre | Où |
|---|---|---|
| Fonctions | 17 (dont 2 sans Abteilung ni lien : `projekt_altlasten_steuer`, `ausschreibung_qm`) | `tagesbericht_funktionen` |
| Aufgaben ouvertes | 178 (dont 6 avec une fin programmée au 30.11) | `tagesbericht_themen` |
| Abläufe modèles | 48, soit 227 étapes, de 1 à 8 étapes chacun, sans lien (P5) | `tagesbericht_ablaeufe` |
| Abläufe du code | 81 : 20 personnel et planning, 33 chantier/LN/documents, 28 moyens | modules et `lib/ketten` |
| Règles signal → fonction → Aufgabe | 38 | `VORRAT_STANDARD`, migration 250000 |
| Familles de signaux | 12 | voir §4 |

**Ce qui manque :**

1. **Les Abläufe ne sont pas reliés.** Aucun des 48 n'a de déclencheur ni de suite. Ils se démarrent à la main, avec un Anlass libre.
2. **Deux mondes parallèles.** Les 48 modèles et les chaînes du code font souvent le même travail, les premiers par fonctions, les secondes par rôles. Cinq modèles se disent déjà « Ergänzung zur Kette ».
3. **Un même fait sonne de 2 à 5 fois.** Exemples :
   - un Beleg manquant arrive par la Glocke, la file, la TodoEcke, le Postfach et le Tagesbericht ;
   - le TÜV, le retour de matériel, le stock bas et la Tankanfrage sont dans le même cas.
4. **Les Glocken n'ont pas de liste fermée** : environ 280 types écrits à la main.
5. **Des faits sans aucun signal** : ADAC, assurance, entretien, location de matériel, contrôle des appareils. La Frühwarnung annoncée n'existe pas.
6. **Des alertes qui dépendent d'une session ouverte.** Les gardiens du TÜV, du permis, du besoin en véhicules, du retour de matériel et des relances de Beleg tournent dans le navigateur.
7. **Des Glocken sans porteur**, c'est-à-dire sans fonction ni Aufgabe : panne à faire valider par la GF, Beleg en double, matériel perdu, contrôle du PV par QR, etc.
8. **Des étapes sans délai** : étapes 5 et 6 de la chaîne de remplacement, Einsatz-Freigabe d'un congé. Pour elles, « en retard » n'existe pas.
9. **Les étapes d'Ablauf ne sonnent pas.** L'étape suivante n'a ni Glocke ni Auftrag de la GF.

**Premier essai du réseau sur les données de prod :**
- les 38 règles mènent toutes à une fonction et une Aufgabe existantes, à part 5 signaux voulus sans Aufgabe ;
- **l'Einsatzleitung porte 38 étapes et apparaît dans 35 Abläufe sur 48** : c'est le point de fragilité de la maison ;
- la Buchhaltung apparaît dans 22 Abläufe.

## 3. Les cinq briques et une seule forme

| Brique | Répond à | Forme unique |
|---|---|---|
| **Fonction** | Qui ? | id, Abteilung, titulaire et remplaçants (règle D1 `tagesbericht_traeger_am`) |
| **Aufgabe** | Quoi, en continu ? | id, fonction, titre, validité |
| **Signal** | Pourquoi maintenant ? | §4 |
| **Ablauf** | Comment, à plusieurs ? | §5 |
| **Lien** | Et après ? | startet : signal → Ablauf ; meldet : fin d'Ablauf → signal ; ergaenzt : Ablauf → chaîne du code |

Le fil qui relie tout :

```
FAIT → SIGNAL → FONCTION (porteur du jour) → AUFGABE
                  └── si plusieurs fonctions : ABLAUF → étapes → fin → SIGNAL → ABLAUF suivant
```

## 4. Le registre unique des signaux (étape 1)

Chaque fait de l'entreprise devient **un seul signal**, quelle que soit sa famille d'origine :

| Champ | Sens |
|---|---|
| `id` | stable : `<typ>:<objet>` (même forme que la file : `<regel>:<clé>`) |
| `typ` | code du signal, liste FERMÉE |
| `objet` | sorte et clé : Schicht, Baustelle, personne (id seulement), véhicule, LN, document… |
| `funktion` / `aufgabe` | qui le porte, dans quelle Aufgabe (routage §5) |
| `ablauf` | l'Ablauf qu'il propose, s'il en propose un |
| `seit` / `frist` | depuis quand, jusqu'à quand agir |
| `stand` | neu → in Arbeit → erledigt, ou verworfen avec motif |
| `quelle` | famille d'origine, et « nicht gelesen » si la source n'a pas répondu |

Les règles du registre :

1. **Une seule source, aucune copie à la main** (condition 2 du coordinateur). Le registre dérive de `SIGNAL_VORSCHLAEGE` / `VORRAT_STANDARD` (jumelle de la migration 250000) et des règles de la file `entscheidungen.js`. Un banc échoue si un signal du code manque au registre, ou l'inverse.
2. **Les 12 familles deviennent des canaux.** Glocke, file / Kompass, Tagesbericht, TodoEcke, Postfach et Radar affichent le même signal, avec le même état. Un fait ne sonne qu'une fois par personne.
3. **Les doublons sont rattachés à une seule règle**, avec un seuil réglable :

| Fait | Familles aujourd'hui | Signal unique |
|---|---|---|
| TÜV qui expire | 4 | `fahrzeug_tuev_laeuft_ab` |
| Führerschein | 3 | `fuehrerschein_laeuft_ab` |
| Besoin en véhicules | 2 | `fahrzeug_bedarf` |
| Retour de matériel en retard | 4 | `material_rueckgabe_ueberfaellig` |
| Stock bas | 4 | `bestand_niedrig` |
| Matériel non reçu | 2 | `material_nicht_bereit` |
| Tankanfrage ouverte | 4 | `kraftstoff_offen` |
| Beleg manquant | 5 | `beleg_fehlt` |
| Facture manquante | 2 | `rechnung_fehlt` |

4. **Les signaux qui manquent sont proposés** (questions Q-S, §13) :
   - échéances : ADAC, assurance, entretien, location, contrôle des appareils ;
   - Glocken sans règle : panne et validation GF, Beleg en double, Beleg à contrôler, matériel perdu, matériel après départ, PV par QR, demande de véhicule, véhicule sans PV ;
   - événements qui ouvrent un Ablauf : accident du travail, maladie, demande de congé, avance, problème sur un chantier, problème de logement, demande d'entretien, facture reçue, contravention, embauche, départ, fin de chantier, nouvel Auftrag ;
   - échéances périodiques : clôture du mois, contrôle des pleins, TVA / BWA, bilan annuel, contrôle de gestion, suivi des factures. Elles existent déjà sous forme de Fristen D5 (`tagesbericht_fristen`).
5. **Le registre tourne sur le serveur**, pour ne plus dépendre d'une session ouverte. C'est un geste de base : il passe par le coordinateur (§14).

## 5. Le routage unique et le catalogue unifié

**Routage.** Une seule table, une ligne par signal :

**signal → fonction → Aufgabe → Ablauf proposé → délai → paliers d'escalade**

Elle remplace quatre aiguillages : `VORRAT_STANDARD`, les adresses des Glocken, les propriétaires du Kompass et `einreichenZiel`. Le signal va au porteur du jour de la fonction, selon la règle D1 (titulaire, remplaçant, « Kann nicht », absences, fériés RP).

**Catalogue.** Les 48 modèles et les 81 Abläufe du code sont décrits dans **une seule forme d'étape** :

| Champ | Exemple |
|---|---|
| fonction | `einsatzleitung` |
| délai (jours ouvrés) | 1 |
| condition de fin observée | « le remplaçant a confirmé » |
| action automatique | envoyer la demande de confirmation |
| signal de fin | `ersatz_bestaetigt` |
| niveau d'automatisation | réglable (§6) |

**Fusion des doublons** (questions Q-F, §13) :

| Modèle (48) | Chaîne ou flux du code |
|---|---|
| `abwesenheit_ersatz` | chaîne Abwesenheit (6 étapes) |
| `neue_baustelle` | chaîne Neuer Auftrag (6 étapes) + Machbarkeit |
| `neueinstellung` | chaîne Aufnahme (5 étapes) |
| `baustellenende` | chaîne Baustellenende (5 étapes + leçons) |
| `audit_probe` | chaîne Audit-Probe (4 étapes) |
| `nachweis_ablauf`, `fuehrerschein_kontrolle`, `fahrzeug` | 5 chaînes Erneuerung |
| `wochenplan_bestaetigung` | Plan senden → Bestätigung → Erinnerung |
| `schicht_tausch` | Schichttausch (Anträge) |
| `urlaub_antrag` | Urlaub + Einsatz-Freigabe |
| `nichtkonformitaet` | Nichtkonformität (7 origines) |
| `nachtrag` | Nachtrag (GF décide) |
| `ln_anforderung` | LN anfordern → einreichen → prüfen |
| `arbeitsunfall` | Arbeitsunfall melden |
| `tankbeleg`, `tank_beleg_fehlt` | Tankanfrage, Tankbeleg, Beleg fehlt, Rückzahlung |
| `material_verlust`, `material_qr`, `materialbestellung`, `mietmaterial` | Material M2 à M10 |
| `fahrzeug_nehmen`, `fahrzeug_rueckgabe`, `fahrzeug_schaden`, `strafzettel` | Fuhrpark F1 à F5 |
| `unterkunft`, `unterkunft_einzug`, `unterkunft_auszug` | Unterkunft Entscheidung → Buchung → Bett |
| `monatsabschluss_lohn` | Monatsabschluss (paie : boîte noire) |

Proposition : le modèle devient la **description métier** (fonctions et délais), la chaîne du code devient son **exécutant** (portes, droits, idempotence). Une seule ligne au catalogue, deux faces.

## 6. Le moteur et les niveaux d'automatisation

**Ce que le moteur fait :**
1. il démarre l'Ablauf proposé par le signal, avec l'Anlass rempli ;
2. il fait les gestes automatiques de l'étape ;
3. il **observe** la condition de fin : l'étape se ferme quand le fait est là, sans clic « erledigt » ;
4. il passe le relais au porteur du jour de la fonction suivante ;
5. il relance et escalade selon les paliers : rappel → remplaçant → Leitung → GF ;
6. la fin produit un signal, qui propose l'Ablauf suivant.

**Les quatre niveaux, réglables par Ablauf, par étape et par signal :**

| Niveau | Effet | Disponible |
|---|---|---|
| 0 · Aus | rien | maintenant |
| 1 · Vorschlagen | le moteur propose, un humain clique | **maintenant** (P5 entier) |
| 2 · Automatisch mit Einspruch | le moteur agit après un délai réglable, pendant lequel on peut dire non | après décision écrite de la propriétaire et GO du coordinateur |
| 3 · Automatisch | le moteur agit tout de suite | idem |

Le relais d'étape par geste (`SAMMEL_JA_ERLAUBT = false`) et l'interdiction de récursion des chaînes restent la loi tant que le niveau 2 n'est pas ouvert.

## 7. Les garde-fous (niveau 1 au maximum, toujours)

Pour ces actes, le moteur prépare tout et l'humain finit en un clic. Aucun réglage ne les automatise ; seule une décision écrite de la propriétaire, revue par le coordinateur, le pourrait.

- Décisions qui touchent une personne : refus, sanction, retenue (droit du travail ; DSGVO art. 22).
- Paie : Lohn, Urlaub, Abwesenheit, Zeitbefund et Stundenzettel restent des noms de signal ; le réseau ne lit jamais leurs tables.
- Signatures.
- Ce qui part chez le client.
- L'argent qui sort.
- Les actes irréversibles hors de l'app (« ohne Tür »).

## 8. La centrale de réglages « Steuerung »

| Élément | Réglages |
|---|---|
| Signal | seuils (TÜV 60/30/7, Beleg 3/7/14, retour de matériel 7 j…), priorité, fonction, Aufgabe, Ablauf proposé, canal (Glocke / Digest / silencieux), heures calmes |
| Ablauf et étape | ordre, fonction, délai, condition de fin, action automatique, paliers d'escalade, niveau, actif |
| Fonction | titulaire et remplaçants (déjà en place), charge maximale par jour |
| Global | jours ouvrés et fériés, niveau maximal autorisé, **mode test** (tout simulé, rien exécuté) |

Chaque réglage est :
- **versionné** : qui, quand, pourquoi ;
- **simulé avant d'être appliqué** : le jumeau rejoue les 4 dernières semaines réelles avec le nouveau réglage ;
- **réversible** en un clic.

## 9. Le poste de pilotage

- **Le réseau vivant** : chaque fonction, chaque Ablauf en cours, en vert (avance), orange (en retard) ou rouge (bloqué).
- **Les blocages à cinq niveaux** : étape → Ablauf → fonction → Abteilung → entreprise.
- **Quatre motifs de blocage**, toujours nommés : en retard, pas de porteur ce jour-là, attend un humain, attend un fait.
- **Les mesures** : délai réel par étape et par fonction, part des étapes tenues dans les temps, goulots, signaux fermés automatiquement.
- **Le détail en un clic**, jusqu'à l'étape et la pièce.
- **Chaque profil voit sa part**, la GF voit tout (question Q-V).

## 10. Le jumeau

C'est le même réseau, avec les mêmes réglages et les mêmes données. Il n'écrit jamais.

1. **« Was wäre, wenn ».** Un signal fictif (un accident mardi), une fonction absente (la Verwaltung pendant deux semaines), une charge (trois nouveaux Aufträge). On voit la cascade datée en jours ouvrés RP, la charge par fonction, les blocages et la date de fin.
2. **Tester un réglage avant de l'appliquer** (§8).
3. **Apprendre.** Les délais mesurés remplacent peu à peu les délais déclarés, et le jumeau propose de nouveaux réglages.

**Déjà codé et testé** (`ablaufNetz.js`) :
- `netzBauen(quellen, { stichtag })` : le réseau ;
- `netzPruefen` : ce qui n'est pas relié, y compris les cycles ;
- `netzStand` : qui porte l'étape, retard, attente de relais, avec le juge `folgeLage` de l'écran Abläufe ;
- `simuliereSignal` : la cascade datée, une fonction absente, un cycle jamais rejoué ;
- `ausfallWirkung` : ce qu'une fonction absente bloque.

## 11. Les règles du réseau

1. Le réseau ne possède aucune donnée métier : il relie.
2. Une seule réponse par question : il appelle les juges existants (`folgeLage`, `tagesbericht_traeger_am`, `maPlanbar`…) et ne les réécrit pas.
3. Ce qui n'est pas lu se dit « nicht gelesen », jamais « en ordre ».
4. Aucune horloge dans la logique : le jour de référence est toujours passé.
5. Aucun nombre ni nom dans un texte : les textes sont des clés traduisibles, les nombres voyagent à côté.
6. Chaque lot visible passe derrière sa clé `zwilling:*` ; clé éteinte = les octets d'hier.

## 12. Les liens proposés — QUESTIONS POUR LA PROPRIÉTAIRE

Ce ne sont **pas** des faits. Chaque ligne attend « oui », « non » ou une correction. Une fois validées, elles deviennent la table `verknuepfungen` que le réseau lit.

### 12.1 Signal → Ablauf (« startet »)

| # | Signal | Ablauf proposé |
|---|---|---|
| L1 | `schicht_unbestaetigt`, `anforderung_ueberfaellig_bestaetigung` | `wochenplan_bestaetigung` |
| L2 | `tausch_offen` | `schicht_tausch` |
| L3 | `unterkunft_fehlt` | `unterkunft` |
| L4 | `ln_fehlt`, `anforderung_ueberfaellig_ln` | `ln_anforderung` |
| L5 | `kraftstoff_offen` | `tankbeleg` |
| L6 | `beleg_fehlt`, `anforderung_ueberfaellig_kraftstoff` | `tank_beleg_fehlt` |
| L7 | `nachweis_laeuft_ab`, `pflicht_vor_einsatz`, `ma_nicht_planbar` | `nachweis_ablauf` |
| L8 | `fahrzeug_tuev_laeuft_ab` | `fahrzeug` |
| L9 | `fuehrerschein_laeuft_ab` | `fuehrerschein_kontrolle` |
| L10 | `fahrzeug_bedarf` | `fahrzeug_nehmen` |
| L11 | `material_nicht_bereit` | `material_verlust` |
| L12 | `bestand_niedrig` | `materialbestellung` |
| L13 | `nk_bewertung_offen` | `nichtkonformitaet` |
| L14 | `lv_alarm` | `nachtrag` |
| L15 | `rechnung_fehlt` | `einsatz_zur_rechnung` |
| L16 | `schicht_problem` | `problem_baustelle` |
| L17 | `kontrolle_offen`, `anforderung_ueberfaellig_checkliste` | `qualitaet_baustelle` |
| L18 | `fahrt_nach_planaenderung` | `fahrgemeinschaft_ausfall` (?) |
| L19 | `material_rueckgabe_ueberfaellig` | `material_qr`, partie retour (?) |

Signaux à créer d'abord (§4.4), puis lien :
- accident → `arbeitsunfall` ;
- maladie ou désistement → `abwesenheit_ersatz` ;
- demande de congé → `urlaub_antrag` ;
- avance → `vorschuss` ;
- problème MA sur chantier → `problem_baustelle` ;
- problème de logement → `unterkunft_problem` ;
- entretien ou autre demande → `mitarbeitergespraech` ;
- panne ou dommage → `fahrzeug_schaden` ;
- contravention → `strafzettel` ;
- facture reçue → `eingangsrechnung` ;
- embauche → `neueinstellung` ;
- départ → `austritt` ;
- nouvel Auftrag accepté → `neue_baustelle` ;
- fin de chantier → `baustellenende` ;
- facture à annuler → `storno_ausgangsrechnung` ;
- facture impayée → `rechnung_verfolgung` ;
- location de matériel → `mietmaterial` ;
- besoin d'amélioration → `prozess_verbesserung` ;
- formation due → `unterweisung_schulung` ;
- plan de sécurité à faire → `sicherungsplan` ;
- dépense avancée par un MA → `auslagen` ;
- échantillon d'audit demandé (Akte) → `audit_probe`.

Échéances périodiques (Fristen D5) :
- `monatsabschluss_lohn`, `tank_kontrolle`, `ust_bwa` : chaque mois ;
- `projekt_controlling` : cadence à fixer ;
- `jahresabschluss` : chaque année.

### 12.2 Fin d'Ablauf → signal → Ablauf suivant (« meldet »)

« (si) » marque une suite conditionnelle : elle ne vaut que si le fait se produit.

| # | Fin de | Suite proposée |
|---|---|---|
| M1 | `arbeitsunfall` | (si arbeitsunfähig) `abwesenheit_ersatz` ; (si cause organisationnelle) `nichtkonformitaet` |
| M2 | `urlaub_antrag` | (si des Schichten sont planifiées) `abwesenheit_ersatz` |
| M3 | `abwesenheit_ersatz` | (si logement touché) `unterkunft` ; (si conducteur) `fahrgemeinschaft_ausfall` |
| M4 | `neue_baustelle` | `sicherungsplan`, `unterkunft`, `wochenplan_bestaetigung` |
| M5 | `neueinstellung` | `unterweisung_schulung`, (si logement) `unterkunft_einzug` |
| M6 | `austritt` | `unterkunft_auszug`, `fahrzeug_rueckgabe` |
| M7 | `baustellenende` | `einsatz_zur_rechnung`, `unterkunft_auszug`, (si location) `mietmaterial` |
| M8 | `ln_anforderung` | `einsatz_zur_rechnung` |
| M9 | `einsatz_zur_rechnung`, `nachtrag` | `rechnung_verfolgung` |
| M10 | `storno_ausgangsrechnung` | `einsatz_zur_rechnung` |
| M11 | `tankbeleg` | (si pas de Beleg) `tank_beleg_fehlt` |
| M12 | `material_verlust` | (si à remplacer) `materialbestellung` |
| M13 | `materialbestellung`, `mietmaterial`, `unterkunft`, `fahrzeug_schaden` | `eingangsrechnung` |
| M14 | `eingangsrechnung`, `monatsabschluss_lohn` | `ust_bwa` |
| M15 | `qualitaet_baustelle`, `problem_baustelle`, `unterkunft_problem` | (si constat) `nichtkonformitaet` |
| M16 | `nichtkonformitaet` | (si mesure) `unterweisung_schulung`, `prozess_verbesserung` |
| M17 | `schicht_tausch` | `wochenplan_bestaetigung` |
| M18 | `fuehrerschein_kontrolle` | (si invalide) `fahrzeug_rueckgabe` |

Aucun de ces liens ne forme de cycle. Le banc du réseau le vérifie dès que la table existe.

**Essai sur les données de prod** (28.11, hors dépôt). Les liens ci-dessus ont été posés comme hypothèse dans le jumeau. Les 48 Abläufe sont tous cités en 12.1 ou 12.2 ; aucune cible n'est inconnue ; aucun cycle.

On simule un accident du travail le mardi 01.12, **en comptant toutes les suites conditionnelles comme réalisées** (le pire cas) :
- la cascade enchaîne 9 Abläufe et 39 étapes, et se termine le 09.02.2027 ;
- la charge se répartit ainsi : Einsatzleitung 7, QM 7, Verwaltung 5, Buchhaltung 4.

Même scénario sans la Verwaltung : tout s'arrête à l'étape 3 de `arbeitsunfall`, et rien derrière ne démarre.

C'est exactement la question « qu'est-ce qui bloque, et à quel niveau » à laquelle le poste de pilotage répondra.

## 13. Décisions ouvertes

| Code | Question | Recommandation |
|---|---|---|
| Q-A | Ouvrir les niveaux 2 et 3 ? Pour quels Abläufe ? | Ouvrir le niveau 2 d'abord sur les rappels, les relais et les fermetures observées ; jamais sur les garde-fous du §7 |
| Q-F | Fusionner chaque modèle « Ergänzung zur Kette » et sa chaîne du code (tableau du §5) ? | Oui : le modèle décrit, la chaîne exécute |
| Q-S | Créer les signaux manquants du §4.4 ? | Oui, par lots : échéances d'abord, puis les Glocken sans porteur |
| Q-L | Valider les liens L1 à L19 et M1 à M18 ? | Ligne par ligne |
| Q-V | Qui voit la vue d'ensemble ? | GF, plus Einsatzleitung pour la partie planning |
| Q-E | Les 2 fonctions sans lien (`projekt_altlasten_steuer`, `ausschreibung_qm`) : quelles Aufgaben, quels Abläufe ? | À donner par la GF |
| Q-R | Répartir la charge de l'Einsatzleitung (35 Abläufe sur 48) ? | Simuler d'abord avec le jumeau quelles étapes peuvent passer à `sicherung` ou `fuhrpark_uebergabe` |

### 13.1 Décisions de la propriétaire — 30.11.2026 (dans la fenêtre M9, ~20:00 Berlin)

| Code | Décision | Mise en œuvre |
|---|---|---|
| Q-A | **Oui** : les niveaux 2 (automatique avec Einspruch) et 3 (automatique) sont ouverts. | Capacité livrée sous clés AUS, niveau réglable par Ablauf / étape / signal. Répartition de départ proposée : niveau 3 pour les **rappels** et les **fermetures observées** (l'étape se ferme quand le fait est là) ; niveau 2 pour le **démarrage d'un Ablauf** et le **relais** à l'étape suivante ; tout le reste au niveau 1. Les garde-fous du §7 restent au niveau 1 au maximum (la décision Q-A ne les vise pas ; les ouvrir demanderait une décision écrite distincte). Chaque passage d'un élément au niveau 2/3 est d'abord simulé (jumeau, 4 semaines réelles) puis allumé par le coordinateur. |
| Q-F | **Oui** : chaque modèle « Ergänzung zur Kette » est fusionné avec sa chaîne du code — le modèle décrit, la chaîne exécute. | Étape 3 (catalogue unifié). |
| Q-V | La **GF voit tout** ; l'**Einsatzleitung** voit la partie planning ; **chaque Abteilung** voit la partie qui la concerne. | Étape 7 (poste de pilotage), filtrage côté serveur. |
| Q-E | **Selon la proposition de M9** pour `projekt_altlasten_steuer` et `ausschreibung_qm`. | Proposition écrite (Aufgaben + Abläufe), saisie ensuite dans l'écran Abläufe. |
| Q-R | **Suivre la recommandation** : simuler d'abord avec le jumeau quelles étapes de l'Einsatzleitung peuvent passer à `sicherung` ou `fuhrpark_uebergabe`. | Rapport de simulation, puis décision de répartition. |

Q-S et Q-L sont déjà réalisées (signaux manquants livrés ; liens validés, dont 9 allumés par la propriétaire le 30.11).

## 14. Ordre de réalisation

| Étape | Contenu | Qui | Base |
|---|---|---|---|
| 0 | Noyau du réseau et banc (fait : `c63449c1d1`, `4f96ef6bf6`) | M9 | non |
| 1 | Registre unique des signaux, dérivé du code, et banc de concordance | M9 | non |
| 2 | Table des liens validés (après Q-L) ; contrôle et simulation sur la prod | M9 | non |
| 3 | Catalogue unifié (après Q-F) : forme d'étape commune | M9 | non |
| 4 | Registre serveur, routage serveur, signaux manquants | M9 code, coordinateur pose | **oui** |
| 5 | Moteur : fin observée, relais, escalade (niveau 1, puis 2 après Q-A) | M9 code, coordinateur pose | **oui** |
| 6 | Centrale de réglages : versions, simulation préalable, retour arrière | M9 code, coordinateur pose | **oui** |
| 7 | Poste de pilotage et mesures (UI après GO du coordinateur) | M9 | non |
| 8 | Jumeau : tests de réglage et apprentissage | M9 | non |

Avant toute interface : concept et banc d'abord, puis GO du coordinateur (condition 5).
