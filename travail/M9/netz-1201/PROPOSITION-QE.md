# PROPOSITION Q-E — `projekt_altlasten_steuer` et `ausschreibung_qm` : Aufgaben et Abläufe

Date : 01.12.2026. Lot D (M9). Document de travail. **Aucun code de prod, aucune migration** : tout se saisit à l'écran (Stamm pour les Aufgaben, Abläufe pour les modèles), après « oui » de la propriétaire, ligne par ligne.

Décision Q-E (30.11, §13.1) : « selon la proposition de M9 ». Voici cette proposition.

**Sources, en lecture seule :**
- export prod du 28.11 (`travail/M8/ablaeufe/ablaeufe-prod-20261128.json`) ;
- jumeau `origin/m3/train59` @91d230b643 ;
- recherche dans `src/`.

**Contrôles** (script `lotD/sim-qr.mjs`, scénario `empfohlen_mit_qe`, sortie `lotD/sim-qr-sortie.json`) :
- chaque modèle passe `ablaufPruefen` ;
- chaque étape s'ancre dans la bonne fonction (`verdrahten`) ;
- `netzPruefen` ne trouve aucun cycle, et `funktion_ungenutzt` passe de 2 à 0.

Aucun nom de personne : les Aufgaben existantes sont citées par fonction et par position.

---

## 1. Ce que l'on sait des deux fonctions

| | `projekt_altlasten_steuer` | `ausschreibung_qm` |
|---|---|---|
| Nom | Projektmanagement, Altlasten & Steuern | Ausschreibungen & Qualitätsmanagement |
| Abteilung | aucune | aucune |
| Aufgaben ouvertes (depuis le 27.11) | 6 (positions 1 à 6) | 5 (positions 1 à 5) |
| Étapes d'Ablauf | 0 | 0 |
| Règles de signal | 0 | 0 |
| Constat du jumeau (`netzPruefen`) | `funktion_ungenutzt` | `funktion_ungenutzt` |

**Le sens métier, lu dans leurs Aufgaben :**
- **`projekt_altlasten_steuer`** a trois volets :
  - **projet** (positions 1 et 2) : diriger et suivre un grand projet nommé, coordonner et surveiller son exécution ;
  - **« Altlasten »** (positions 3 et 4) : le libellé dit « problèmes existants et anciens dossiers ouverts de l'entreprise ». Ce sont donc des **dossiers anciens**, pas une pollution des sols ;
  - **impôts** (positions 5 et 6) : relation avec le Finanzamt et le Steuerberater, coordination USt, KSt et GewSt.
- **`ausschreibung_qm`** a deux volets :
  - **Ausschreibungen** (positions 1 et 2) : DB, DB Fahrwegdienste, entreprises de construction ; contacts avec les chefs de projet pour gagner des marchés ;
  - **QM** (positions 3 à 5) : standards de qualité, respect des règles internes et **des exigences du client**, mesures d'amélioration.

**Ce que dit le code** (`grep` dans `src/`, hors tests) :
- « altlast » n'apparaît que dans `src/lib/storage.js`, un nettoyage technique de cache, sans rapport ;
- « ausschreibung » n'apparaît nulle part : **aucune chaîne du code** ne couvre ni l'Ausschreibung, ni le Finanzamt, ni les anciens dossiers ;
- les briques voisines existent :
  - `projekte/` : LV, Lose, Vergabe-Nr., tracker, Nachträge, alarme `lv_alarm` ;
  - `lib/zwilling/machbarkeit.js` : faisabilité d'une demande ;
  - `audit/` : registre NK, Nachweis-Paket, relance ;
  - `projekte/qmFreigabe.js` : validation QM des modèles.

Les nouveaux Abläufe **décrivent** donc, sans chaîne à fusionner (Q-F ne s'applique pas).

**Frontières avec les fonctions voisines** (pour ne pas créer de doublon) :

| Sujet | Reste chez | Va à la nouvelle fonction |
|---|---|---|
| UStVA du mois, BWA, Rechnungsprüfung, Lohnjournal | `steuer` (`ust_bwa`, `monatsabschluss_lohn`) | — |
| Questions courantes au Steuerberater, paiements | `buchhaltung` | — |
| Bescheide, courrier du Finanzamt, Einspruch, acomptes KSt et GewSt, déclarations annuelles | — | `projekt_altlasten_steuer` |
| Angebot, Machbarkeit, Nachträge, budget de projet | `rechnungswesen` | — |
| Repérer les appels d'offres, dossier de candidature, preuves d'aptitude, dépôt | — | `ausschreibung_qm` |
| NK au quotidien, Audit-Probe, Ecota, validation des modèles | `qm` | — |
| Bilan qualité annuel, exigences du client au démarrage | — | `ausschreibung_qm` |

---

## 2. (a) Les Aufgaben

Les 11 Aufgaben existantes **restent** telles quelles : elles sont saines et datent du 27.11. On ajoute :
- les Aufgaben « fourre-tout » que portent toutes les autres fonctions (SPEZIALE AUFGABEN, SONSTIGES) ;
- les tâches récurrentes et les points d'entrée des Abläufe ci-dessous.

Le **rythme** n'est pas un champ de l'Aufgabe. Il se saisit comme **Frist D5** de l'Aufgabe (`tagesbericht_fristen`, règles fermées de `src/modules/tagesbericht/fristen.js`). Si la date tombe un samedi, un dimanche ou un férié RP, elle est avancée au jour ouvré précédent.

### `projekt_altlasten_steuer`

| Pos. | Titel (à saisir) | gültig ab | gültig bis | Frist D5 (rythme) | Pourquoi |
|---|---|---|---|---|---|
| 1–6 | *(existantes)* | 2026-11-27 | — | — | gardées |
| 7 | Steuerbescheide prüfen und Einspruchsfristen überwachen | 2026-12-01 | — | aucune (à l'arrivée : Ablauf `steuer_finanzamt`) | point d'entrée de l'Ablauf ; le délai d'Einspruch est d'un mois et ne doit pas se perdre |
| 8 | Steuervorauszahlungen und Steuertermine überwachen | 2026-12-01 | — | `{art:"quartalsweise", monat:3, tag:3}` (KSt, avant le 10.03/06/09/12) **et** `{art:"quartalsweise", monat:2, tag:8}` (GewSt, avant le 15.02/05/08/11) | les acomptes trimestriels ne sont couverts par aucune Aufgabe |
| 9 | Altfälle-Liste führen und nachverfolgen | 2026-12-01 | — | `{art:"monatlich", tag:15}` | donne un rythme aux positions 3 et 4 ; point d'entrée de l'Ablauf `altfall_klaerung` |
| 10 | Projekt-Statusbericht an die Geschäftsführung | 2026-12-01 | **fin du projet** (date à donner) | `{art:"woechentlich", wochentag:5}` | rend visible le suivi du grand projet (positions 1 et 2) |
| 11 | SPEZIALE AUFGABEN | 2026-12-01 | — | — | même gabarit que les 15 autres fonctions |
| 12 | SONSTIGES | 2026-12-01 | — | — | idem |

### `ausschreibung_qm`

| Pos. | Titel (à saisir) | gültig ab | gültig bis | Frist D5 (rythme) | Pourquoi |
|---|---|---|---|---|---|
| 1–5 | *(existantes)* | 2026-11-27 | — | — | gardées |
| 6 | Vergabeportale und Ausschreibungen sichten | 2026-12-01 | — | `{art:"woechentlich", wochentag:1}` | la veille hebdomadaire précède toute candidature ; point d'entrée de `ausschreibung_angebot` |
| 7 | Eignungsnachweise und Präqualifikation für Auftraggeber aktuell halten | 2026-12-01 | — | `{art:"quartalsweise", monat:1, tag:15}` | une preuve d'aptitude expirée exclut d'un appel d'offres ; ne pas confondre avec les Nachweise des salariés (`verwaltung`) |
| 8 | Angebotsunterlagen zusammenstellen und Abgabefristen überwachen | 2026-12-01 | — | aucune (selon l'appel d'offres : Ablauf) | la date de dépôt est le seul délai qui ne pardonne pas |
| 9 | Jährliche QM-Bewertung (Management-Review) | 2026-12-01 | — | `{art:"jaehrlich", monat:1, tag:15}` | donne un rythme à la position 3 ; point d'entrée de `qm_jahresbewertung` |
| 10 | SPEZIALE AUFGABEN | 2026-12-01 | — | — | même gabarit |
| 11 | SONSTIGES | 2026-12-01 | — | — | idem |

**Bloc de saisie** (écran Stamm, pour chaque ligne) : *Funktion → Aufgabe hinzufügen → Titel, Position, gültig ab, gültig bis → Frist hinzufügen* (Art, puis Tag, Wochentag ou Monat).

Les titres sont choisis pour que les étapes ci-dessous s'y ancrent par ressemblance. Ce point est contrôlé (§4).

---

## 3. (b) Les Abläufe

**Format :** celui de l'export (`{nr, funktion_id, titel, frist_werktage}`), avec au plus 8 étapes, un titre de 120 caractères au plus, un nom de 80 caractères au plus et un délai de 0 à 30 jours ouvrés.

La **condition de fin** et le **niveau maximal** ne sont pas des champs de l'écran d'aujourd'hui :
- ils sont donnés pour le catalogue unifié (étape 3 du concept) et pour le moteur ;
- jusque-là, l'étape se ferme par « erledigt ».

**Niveaux (Q-A) :**
- démarrage par le calendrier et relais : niveau 2 au plus ;
- rappel : niveau 3 ;
- **§7** (client, signature, argent qui sort, acte irréversible hors de l'app, décision sur une personne) : **niveau 1 au plus, toujours**.

**Kennung.** L'écran tire l'id du nom (`kennungAus`) ; il n'y a pas de champ id. Pour obtenir l'id court proposé :
1. saisir d'abord le **Name** égal à l'id lisible (par exemple « Ausschreibung Angebot », qui donne `ausschreibung_angebot`) ;
2. enregistrer ;
3. corriger ensuite le Name : l'id d'un modèle existant ne change plus.

Sans ce geste, l'id sera tiré du nom long (par exemple `ausschreibung_von_der_bekanntmachung_bis`), et les liens QE1 à QE6 devront utiliser cet id.

### E1 — `ausschreibung_angebot` : « Ausschreibung: von der Bekanntmachung bis zur Angebotsabgabe »

**Pourquoi :**
- c'est le cœur de la position 1 de `ausschreibung_qm`, et il n'existe aujourd'hui ni dans les modèles ni dans le code ;
- il relie la veille (`ausschreibung_qm`), la faisabilité et le prix (`rechnungswesen`, positions 12 et 3) et le concept de sécurité (`sicherung`, position 1), indispensable pour un appel d'offres ferroviaire ;
- le dépôt part chez le client avec une signature : il relève du §7.

| Nr | Funktion | Frist | Titel (à saisir) | Condition de fin | Niveau max |
|---|---|---|---|---|---|
| 1 | Ausschreibungen & Qualitätsmanagement | 2 | Vergabeportale und Ausschreibungen sichten: Vergabeunterlagen anfordern, Fristen erfassen, Teilnahme vorschlagen | la GF a dit oui ou non à la participation (non : l'Ablauf est abandonné, avec motif) | 1 (décision GF) |
| 2 | Rechnungswesen | 3 | Machbarkeit neuer Aufträge prüfen (Personal, Fahrzeuge, Zeitraum der Ausschreibung) | une Machbarkeit est enregistrée pour cette demande | 2 |
| 3 | Sicherung & Baustellenkoordination | 3 | Sicherungspläne erstellen: Sicherungskonzept für das Angebot skizzieren | concept joint au dossier (sans objet si l'appel d'offres n'exige pas de sécurité : erledigt le jour même) | 2 |
| 4 | Rechnungswesen | 3 | Angebot erstellen: Leistungsverzeichnis kalkulieren und Preise festlegen | prix et LV figés | 2 |
| 5 | Ausschreibungen & Qualitätsmanagement | 2 | Kontrolle der Einhaltung interner Vorgaben und Kundenanforderungen: Nachweise beifügen, zur Freigabe vorlegen | dossier complet, soumis à la GF | 1 |
| 6 | Ausschreibungen & Qualitätsmanagement | 1 | Angebotsunterlagen zusammenstellen und Abgabefristen überwachen: Angebot nach Freigabe der GF fristgerecht abgeben | dépôt confirmé par le portail ou le client | **1 §7** (client, signature) |

Total : 14 jours ouvrés. **Démarrage** à la main (« Starten », avec l'Anlass égal à la Vergabe-Nr.), depuis l'Aufgabe 6. **Suite** : voir le lien QE3.

### E2 — `qm_jahresbewertung` : « QM-Jahresbewertung: Kennzahlen, Qualitätsziele und Maßnahmen »

**Pourquoi :**
- il donne un contenu de pilotage au volet QM de la fonction (positions 3 et 5), sans reprendre le quotidien de `qm` (NK, Audit, Ecota) ;
- `qm` fournit les chiffres et valide les modèles ; `ausschreibung_qm` en tire les objectifs ;
- c'est aussi l'argument qualité des appels d'offres.

| Nr | Funktion | Frist | Titel (à saisir) | Condition de fin | Niveau max |
|---|---|---|---|---|---|
| 1 | Ausschreibungen & Qualitätsmanagement | 10 | Jährliche QM-Bewertung (Management-Review): Kennzahlen sammeln (Nichtkonformitäten, Audits, Reklamationen) | tableau des chiffres de l'année déposé | 2 |
| 2 | QM & Nachhaltigkeit | 5 | Nichtkonformitäten bewerten und Maßnahmen verfolgen: Jahresauswertung und offene Maßnahmen liefern | bilan NK joint | 2 |
| 3 | Ausschreibungen & Qualitätsmanagement | 5 | Umsetzung von Qualitätsverbesserungsmaßnahmen: Ziele und Maßnahmen der Geschäftsführung vorschlagen | la GF a décidé des objectifs | 1 (décision GF) |
| 4 | QM & Nachhaltigkeit | 3 | QM-Freigabe der Vorlagen: beschlossene Änderungen freigeben und Beteiligte informieren | validation QM enregistrée | **1 §7** (validation = signature) |

Total : 23 jours ouvrés. **Démarrage** : lien QE1 (calendrier, chaque année). **Suite** : lien QE4.

### E3 — `steuer_finanzamt` : « Schreiben oder Bescheid des Finanzamts: Prüfung bis Erledigung »

**Pourquoi :**
- c'est le volet impôts (positions 5 et 6, et la nouvelle position 7) ;
- un Bescheid laisse **un mois** pour l'Einspruch : 14 jours ouvrés au total tiennent dans ce délai, avec de la marge ;
- `buchhaltung` fournit les pièces (son Aufgabe 7 : questions au Steuerberater) et enregistre le paiement (son Aufgabe 6 : Kontoführung) ;
- `steuer` n'est **pas** sollicitée, car elle reste sur le mensuel.

| Nr | Funktion | Frist | Titel (à saisir) | Condition de fin | Niveau max |
|---|---|---|---|---|---|
| 1 | Projektmanagement, Altlasten & Steuern | 1 | Steuerbescheide prüfen und Einspruchsfristen überwachen: Schreiben des Finanzamts aufnehmen, Frist erfassen | document scanné, date limite saisie | 2 |
| 2 | Buchhaltung & Digitalisierung | 3 | Steuerberater — allgemeine Fragen: Buchungsunterlagen zum Bescheid bereitstellen | pièces transmises | 2 |
| 3 | Projektmanagement, Altlasten & Steuern | 5 | Steuerangelegenheiten – Kommunikation mit Finanzamt und Steuerberater: Bescheid prüfen, Vorschlag an die GF | proposition (Einspruch, paiement ou classement) soumise à la GF | 1 |
| 4 | Projektmanagement, Altlasten & Steuern | 3 | Steuerbescheide prüfen und Einspruchsfristen überwachen: Entscheidung umsetzen (Einspruch oder Zahlung) | Einspruch déposé ou paiement ordonné | **1 §7** (argent qui sort, acte hors de l'app) |
| 5 | Buchhaltung & Digitalisierung | 2 | Kontoführung: Steuerzahlung erfassen und abgleichen | paiement rapproché sur le compte | **1 §7** (argent qui sort) |

**Démarrage** à la main, à l'arrivée du courrier (Anlass = numéro de dossier, sans nom). Aucun signal n'existe pour le courrier du Finanzamt, et il n'est pas proposé d'en créer un : le courrier arrive hors de l'app.

### E4 — `altfall_klaerung` : « Altfall: Klärung eines offenen Altfalls » (optionnel)

**Pourquoi :**
- il donne une forme suivie aux positions 3 et 4 (anciens dossiers) : prise en charge, proposition, **décision de la GF**, puis mise en œuvre ;
- l'Ablauf ne compte qu'une fonction : il ne vaut que pour la traçabilité (retard, blocage) et la décision de la GF ;
- si la GF préfère, l'Aufgabe 9 avec sa Frist mensuelle suffit, et cet Ablauf n'est pas créé.

| Nr | Funktion | Frist | Titel (à saisir) | Condition de fin | Niveau max |
|---|---|---|---|---|---|
| 1 | Projektmanagement, Altlasten & Steuern | 5 | Altfälle-Liste führen und nachverfolgen: Altfall aufnehmen, Unterlagen sammeln und Ursache klären | dossier ouvert dans la liste, avec ses pièces | 2 |
| 2 | Projektmanagement, Altlasten & Steuern | 5 | Erarbeitung und Umsetzung von Lösungsmaßnahmen: Lösung der Geschäftsführung zur Entscheidung vorlegen | la GF a décidé | 1 |
| 3 | Projektmanagement, Altlasten & Steuern | 10 | Erarbeitung und Umsetzung von Lösungsmaßnahmen: beschlossene Maßnahme umsetzen und Altfall abschließen | dossier fermé | **1 §7** si la mesure fait sortir de l'argent ou touche une personne |

**Démarrage** à la main (Anlass = numéro de l'ancien dossier). **Suite** : lien QE6.

### E5 — `projekt_wochenstatus` : « Großprojekt: Wochenstand und Steuerung »

**Pourquoi :**
- les positions 1 et 2 (diriger et surveiller un grand projet) n'ont aujourd'hui aucun rendez-vous visible ;
- `projekt_controlling`, qui est mensuel et passe par `rechnungswesen` et `buchhaltung`, ne suffit pas pour un projet suivi chaque semaine ;
- `rechnungswesen` fournit le Soll/Ist (son Aufgabe 11) ;
- **aucune étape n'est confiée à l'Einsatzleitung**, pour ne pas alourdir Q-R.

| Nr | Funktion | Frist | Titel (à saisir) | Condition de fin | Niveau max |
|---|---|---|---|---|---|
| 1 | Projektmanagement, Altlasten & Steuern | 2 | Koordination und Überwachung der Projektabwicklung: Wochenstand erheben (Termine, Mengen, offene Punkte) | état de la semaine déposé | 2 |
| 2 | Rechnungswesen | 2 | Projekt-Budget und Soll/Ist pflegen: Stand des Projekts liefern | Soll/Ist du projet mis à jour | 2 |
| 3 | Projektmanagement, Altlasten & Steuern | 1 | Projekt-Statusbericht an die Geschäftsführung: Risiken und mögliche Nachträge benennen | rapport lu par la GF | 1 |

**Démarrage** : lien QE2 (chaque semaine, tant que le projet dure ; on éteint le lien à la fin du projet). **Suite** : lien QE5.

### Ajouts à des Abläufe existants

Ces étapes sont ajoutées **à la fin** : les numéros existants ne bougent pas, donc les liens U01 à U17 et R01 à R38 restent valides.

| Code | Ablauf (id) | Position | Funktion | Frist | Titel (à saisir) | Condition de fin | Niveau max | Pourquoi |
|---|---|---|---|---|---|---|---|---|
| X1 | `neue_baustelle` | **7** (après 6, sur 7) | Ausschreibungen & Qualitätsmanagement | 5 | Kontrolle der Einhaltung interner Vorgaben und Kundenanforderungen: Erstkontrolle nach dem Baustellenstart | contrôle de démarrage enregistré | 2 | la fonction qui a gagné le marché vérifie que les exigences du client sont tenues au démarrage (position 4) ; `qm#5` reste la liste de contrôle générale |
| X2 | `jahresabschluss` | **6** (après 5, sur 6) | Projektmanagement, Altlasten & Steuern | 10 | Koordination der Umsatzsteuer, Körperschaftsteuer und Gewerbesteuer: Jahreserklärungen mit dem Steuerberater abstimmen | déclarations annuelles validées avec le Steuerberater | **1 §7** (signature, envoi au Finanzamt) | le bilan (`steuer#5`) précède les déclarations USt, KSt et GewSt, qui reviennent à la position 6 |
| X3 *(optionnel)* | `nichtkonformitaet` | **5** (après 4, sur 5) | Ausschreibungen & Qualitätsmanagement | 2 | Kontrolle der Einhaltung interner Vorgaben und Kundenanforderungen: Kundenbezug prüfen, Meldung vorbereiten | décision « à signaler au client » ou « non » | **1 §7** (part chez le client) | le lien F15 (fin de `nichtkonformitaet` vers `audit_probe`, « wesentlich ») suppose que quelqu'un juge le lien avec le client ; X3 rallonge chaque NK de 2 jours ouvrés, d'où l'option |

**Bloc de saisie** (écran Abläufe) :
- pour un **nouveau modèle** : *Neue Vorlage → Name → pour chaque Nr : Funktion (liste), Titel, Frist (Werktage) → Schritt hinzufügen → Speichern*. Les tableaux E1 à E5 donnent les trois champs, dans l'ordre ;
- pour un **ajout** (X1 à X3) : *Vorlage öffnen → Schritt hinzufügen (en dernier) → Funktion, Titel, Frist → Speichern*. Cela crée une nouvelle version ; les Abläufe en cours gardent leur copie.

---

## 4. Liens proposés (QUESTIONS pour la propriétaire, comme au §12)

| # | Von | Nach | Wenn | Niveau | Remarque |
|---|---|---|---|---|---|
| QE1 | `kalender:jaehrlich` | `qm_jahresbewertung` | en janvier, 1er jour ouvré | 2 (démarrage) | |
| QE2 | `kalender:woechentlich` | `projekt_wochenstatus` | chaque lundi, tant que le grand projet dure | 2 | à éteindre à la fin du projet |
| QE3 | `ende:ausschreibung_angebot` | `neue_baustelle` | marché attribué (Zuschlag) | 1 | **un fait, un déclencheur** : S20 (`glocke:machbarkeit_angenommen`) démarre déjà `neue_baustelle`. Ne garder QE3 que si le Zuschlag ne passe pas par l'acceptation de la Machbarkeit |
| QE4 | `ende:qm_jahresbewertung` | `prozess_verbesserung` | mesure décidée | 1 | |
| QE5 | `ende:projekt_wochenstatus` | `nachtrag` | prestation supplémentaire repérée | 1 | `nachtrag#1` est à l'Einsatzleitung (voir Q-R) |
| QE6 | `ende:altfall_klaerung` | `prozess_verbesserung` | la cause est dans un Ablauf | 1 | seulement si E4 est créé |

E1, E3 et E4 démarrent **à la main** : aucun lien n'est nécessaire. Dans le jumeau, ils sont simulés par des entrées `hand:*`, qui ne sont pas des sources de lien valides et ne sont pas à créer.

---

## 5. Contrôle avec le jumeau (scénario `empfohlen_mit_qe`)

Il s'agit de la répartition Q-R recommandée, plus E1, E2, E3, E4, E5, X1, X2 et les liens QE1 à QE6. X3, optionnel, est contrôlé à part.

| Mesure | Avant Q-E | Avec Q-E |
|---|---|---|
| Abläufe / étapes | 48 / 227 | **53 / 250** |
| `funktion_ungenutzt` | 2 | **0** |
| Cycles, liens invalides, étapes sans fonction | 0 | **0** |
| `projekt_altlasten_steuer` : étapes / Abläufe / somme des délais | 0 / 0 / 0 | **9 / 4 / 42** j. o. |
| `ausschreibung_qm` : étapes / Abläufe / somme des délais | 0 / 0 / 0 | **6 / 3 / 25** j. o. |
| Signaux de départ simulés / étapes planifiées | 69 / 787 | 72 / 892 |
| Charge en cascade `qm` | 110 | 128 |
| Charge en cascade `buchhaltung` | 78 | 90 |
| Charge en cascade `rechnungswesen` | 18 | 26 |
| Charge en cascade `sicherung` | 30 | 38 |
| Charge en cascade `einsatzleitung` | 90 | 100 (*) |
| Cascade la plus longue | 12 Abläufe, 51 j. o. | 13 Abläufe, 70 j. o. (`hand:ausschreibung` → `neue_baustelle` → …), profondeur 4 |
| `ausfallWirkung` `projekt_altlasten_steuer` | — | 4 Abläufe, 8 étapes retenues |
| `ausfallWirkung` `ausschreibung_qm` | — | 3 Abläufe, 8 étapes retenues |

(*) La charge de l'Einsatzleitung monte, mais aucune nouvelle étape ne lui est confiée. La hausse vient seulement des suites QE3 et QE5, qui mènent vers `neue_baustelle#6` et `nachtrag#1`. Sans QE3, elle disparaît en grande partie.

**Ancrage** (`verdrahten`, avec les Aufgaben du §2 ajoutées) :
- les 21 étapes de E1 à E5 et les 3 ajouts s'ancrent tous **dans la fonction de l'étape** ;
- la sûreté est « vorschlag », avec une proximité de 0,50 à 0,85, et aucune étape n'est `umgezogen` ;
- l'ancre la plus faible est `steuer_finanzamt#5` (0,50, Kontoführung) : poser une ancre `fest` à l'écran si on la garde ;
- sans les nouvelles Aufgaben (`projekt_altlasten_steuer` 7, 9, 10 et `ausschreibung_qm` 6, 8, 9), 7 étapes resteraient sans ancre (`ausschreibung_angebot#1` et `#6`, `qm_jahresbewertung#1`, `steuer_finanzamt#1` et `#4`, `altfall_klaerung#1`, `projekt_wochenstatus#3`) : **saisir les Aufgaben avant les Abläufe**.

**`ablaufPruefen`** : les 8 modèles (5 nouveaux, 3 complétés) sont valides. Les noms font de 38 à 62 caractères et les titres de 51 à 118.

---

## 6. Ce qui reste à la propriétaire

1. Oui, non ou correction pour chaque Aufgabe du §2, en particulier la **date de fin du projet** pour la position 10.
2. Oui, non ou correction pour E1 à E5 et X1 à X3 ; dire si E4 (anciens dossiers) est un Ablauf ou seulement une Aufgabe.
3. Les liens QE1 à QE6, en particulier **QE3 contre S20** (un seul déclencheur pour un nouveau marché).
4. Une Abteilung pour ces deux fonctions ? Elles n'en ont aucune. Avec Q-V (« chaque Abteilung voit sa partie », filtrage serveur), une fonction sans Abteilung n'est visible que par la GF. C'est peut-être voulu (fonctions de direction), mais à confirmer.
5. Q-A : aucune étape §7 de ce document ne passe au-dessus du niveau 1. Les démarrages QE1 et QE2 au niveau 2 suivent le cadre, après une simulation de 4 semaines réelles faite par le coordinateur.

**Réserves :**
- le sens de « Altlasten » est **déduit** du libellé de l'Aufgabe 3 (anciens dossiers de l'entreprise). Si c'était une pollution de sol sur un chantier, E4 serait à revoir ;
- les règles de Frist (jours d'acompte KSt et GewSt) suivent le calendrier légal habituel ; à confirmer avec le Steuerberater ;
- l'export ne dit rien de la charge réelle de ces deux fonctions : aucune donnée de temps n'a été lue.
