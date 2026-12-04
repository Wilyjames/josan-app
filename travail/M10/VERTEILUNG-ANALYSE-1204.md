# Répartition des responsables (Verteilung) — analyse détaillée et proposition

*04.12.2026 · fenêtre d'analyse de M10 · lecture seule (aucune écriture en base, aucun code, aucun commit). Fonctions seulement : aucun nom de personne, aucune donnée de paie.*

## 0. En bref

- **Périmètre** : 53 Abläufe, **251 étapes** (48 modèles de prod du 28.11 = 227 étapes, + 5 Abläufe Q-E = 21 étapes, + 3 étapes ajoutées en dernier X1–X3). Identique, étape par étape, au catalogue T13 (`katalogModelle-1204.gen.json`, 79caa9e894).
- **Aujourd'hui** : l'Einsatzleitung porte **38 étapes sur 251** (15.1 %) dans **35 Abläufe sur 53**, démarre 11 Abläufe, et reçoit **141 étapes sur 839** dans les cascades simulées (16.8 %, 1re fonction). Elle est en plus le palier « Leitung » de l'escalade de **tous** les Abläufe (réglage `leitung_funktion`).
- **Proposition** : **19 étapes changent de fonction** (12 quittent l'Einsatzleitung, 7 réalignent Material/Lager, Fuhrpark/Tank et Versicherung) ; **2 Aufgaben déplacées, 7 retirées comme doublons, 5 à vérifier** ; **17 Vertretungen** proposées ; une **fonction responsable par Ablauf** pour le palier « Leitung ».
- **Après** : Einsatzleitung **26 étapes / 25 Abläufe**, cascade **83** (−41 %) ; aucune fonction ne dépasse la QM (105) ; Fuhrpark 94 (2e) — la variante Q-R « empfohlen » l'aurait mis à 106.
- **Lohn** : aucune étape Lohn n'est déplacée, ni vers le Lohn ni hors du Lohn (contrôle automatique). `personal_lohn` garde ses 17 étapes.
- **Niveaux** (paie par étape + argent ≤ 1) : **144 étapes au niveau 3, 107 au niveau 1** (31 étapes Lohn + 76 étapes argent). Abläufe : **19 entièrement au niveau 3**, 24 mixtes, 10 entièrement au niveau 1. Si le plafond « kunde ≤ 1 » de T0 reste : 103 / 148.
- **Garde serveur** : les 19 déplacements seraient **tous refusés (22023)** par « Übernehmen » du jumeau (seul un pas classé « frei » dans un Ablauf « frei » peut changer de porteur). Ils doivent passer par l'écran **Abläufe › Bearbeiten** (Leitung), puis une **nouvelle Einstufung** de chaque étape déplacée (sinon elle reste « neu », niveau ≤ 1). Voir §8.

## 1. Sources et méthode

- Modèles : `katalogModelle.gen.json` (48 modèles, prod 28.11) + migration `20261202000100_netz_qe_saisie.sql` (E1–E5, X1–X3) ; contrôle croisé avec `katalogModelle-1204.gen.json` (T13) : 0 écart sur 251 étapes (fonction et Frist).
- Titres et Aufgaben : export prod lecture seule du 28.11 (`travail/M8/ablaeufe/ablaeufe-prod-20261128.json`, 178 Aufgaben ; 6 Aufgaben échues le 30.11 (Steuer 3, 3, 5, 6 ; Rechnungswesen 6 ; Tank & LN 3) retirées du compte au 04.12) + les 12 Aufgaben Q-E.
- Classes de protection : pré-remplissage de `netz_schutz_klassen` (migration 20261202000480 : 53 Abläufe, 251 étapes), classement calculé `klassen.json` (classe du moteur, mot du titre), juge `netz_reglage_schutz` (100010–100040).
- Simulation : le jumeau (`ablaufNetz.js` : `simuliereSignal`, `ausfallWirkung`, `verdrahten`, `ablaufPruefen`) avec le script du rapport Q-R (lot D, M9) recopié et adapté dans le scratchpad : 72 signaux de départ, liens D1 « ja » + QE1/2/4/5/6, lundi 07.12.2026, chaque signal pèse 1, toutes les suites comptées (pire cas). Contrôle du parcours borné : 0 écart sur 72 signaux.
- **Durées mesurées** : non disponibles localement (les fixtures de `netzMessung` du dépôt sont des données de test inventées). La charge est donc donnée en **étapes**, en **somme des Fristen déclarées** (jours ouvrés) et en **charge en cascade** (simulation). La somme des Fristen mesure un délai accordé, pas un effort : elle est indicative.

## 2. État actuel par fonction

| Fonction | Abteilung | Étapes | Part | Abläufe | Étapes 1 | Σ Fristen (j. o.) | Part Fristen | Cascade | Aufgaben (04.12) |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| Einsatzleitung | einsatzleiter | 38 | 15.1 % | 35 | 11 | 48 | 7.9 % | 141 | 10 |
| Buchhaltung & Digitalisierung | master | 26 | 10.4 % | 23 | 1 | 72 | 11.8 % | 85 | 20 |
| Verwaltung & Versicherungen | verwaltung | 20 | 8.0 % | 14 | 6 | 44 | 7.2 % | 83 | 12 |
| Rechnung & Unterkunft | lnb | 20 | 8.0 % | 13 | 3 | 48 | 7.9 % | 60 | 15 |
| Personal & Lohn | lohn | 17 | 6.8 % | 13 | 3 | 61 | 10.0 % | 31 | 11 |
| QM & Nachhaltigkeit | qm | 17 | 6.8 % | 12 | 4 | 47 | 7.7 % | 116 | 9 |
| Tank & Leistungsnachweise | lnb | 16 | 6.4 % | 12 | 4 | 32 | 5.2 % | 47 | 15 |
| Fuhrpark: Fahrzeugübergabe & Schäden | fuhrpark | 15 | 6.0 % | 13 | 4 | 19 | 3.1 % | 61 | 9 |
| Rechnungswesen | projektmanager | 12 | 4.8 % | 8 | 3 | 33 | 5.4 % | 25 | 11 |
| LN & Ausgangsrechnung | lnb | 11 | 4.4 % | 9 | 2 | 15 | 2.5 % | 33 | 8 |
| Bilanz & Eingangsrechnungen | verwaltung | 11 | 4.4 % | 11 | 1 | 31 | 5.1 % | 35 | 7 |
| Materialvorbereitung & Baustellenlogistik | material | 10 | 4.0 % | 7 | 4 | 16 | 2.6 % | 28 | 10 |
| Projektmanagement, Altlasten & Steuern | — (P2) | 9 | 3.6 % | 4 | 3 | 42 | 6.9 % | 9 | 12 |
| Sicherung & Baustellenkoordination | einsatzleiter | 8 | 3.2 % | 7 | 1 | 21 | 3.4 % | 26 | 7 |
| Steuer & Rechnungsprüfung | verwaltung | 7 | 2.8 % | 7 | 0 | 31 | 5.1 % | 15 | 9 |
| Lager & Fuhrpark | material | 7 | 2.8 % | 7 | 1 | 23 | 3.8 % | 26 | 8 |
| Ausschreibungen & Qualitätsmanagement | — (P2) | 7 | 2.8 % | 4 | 2 | 27 | 4.4 % | 18 | 11 |
| **Total** | | **251** | | 53 | 53 | **610** | | **839** | **184** |

Lecture :
- L'Einsatzleitung est 1re en étapes (2,5 fois la moyenne de 14,8), en Abläufe et en cascade ; sa somme de Fristen est moyenne parce que ses étapes sont courtes (0 à 3 jours) : sa charge est **la fréquence et l'interruption**, pas la durée.
- Sans les 5 Abläufe Q-E (227 étapes) : 38/227 étapes dans 35/48 Abläufe — chiffres de la demande confirmés. `projekt_altlasten_steuer` et `ausschreibung_qm` n'ont des étapes **que** par Q-E (9 et 7) ; sans Q-E, elles en ont 0.
- Doublons d'Aufgaben relevés (même intitulé dans deux fonctions) : Autoversicherung (Verwaltung 5 / Lager & Fuhrpark 5) ; Lagerbestand, Materialvorbereitung, Ausgabe & Rücknahme (Lager & Fuhrpark 1–3 / Materiallogistik 1–3) ; Bilanz, UStVA, Lexoffice-Eingang, Partner (Steuer 7–10 / Bilanz & Eingang 1–5) ; Rechnung vorbereiten/schreiben et Storno (Rechnungswesen, Rechnung & Unterkunft, Tank & LN) ; Steuerberater — Rechnungen (Steuer 1 / Rechnung & Unterkunft 4) ; Materialbestellung (QM 4, et « PSA & Materialbestellung » Personal & Lohn 6).
- Absence de l'Einsatzleitung sur toute la période (jumeau) : 57 signaux sur 72 bloqués, 176 étapes encore réalisées sur 839 ; absence de deux semaines (07.12–18.12) : 58 étapes attendent, retard cumulé 430 j. o.

## 3. Règles appliquées à la proposition

1. **Lohn reste au Lohn** : une étape « Lohn » = classée `paie` au niveau de l'étape, ou portée par Personal & Lohn (31 étapes). Aucune n'est déplacée ; aucune étape n'est déplacée vers Personal & Lohn (assertion du script). Niveau 1.
2. **Argent ≤ 1** : une étape classée `geld` (76 hors Lohn) reste au niveau 1 ; 6 étapes argent changent de porteur parce que le métier l'exige (commande de matériel ×2, matériel de remplacement, location rendue, contrôle des kilométrages, assurance auto), leur niveau reste 1.
3. **L'Einsatzleitung garde le terrain** : Einsatz, Einsatztabelle, Wochenplan, Baustelle (démarrage, suivi, mesures, défauts), équipe, décision sur place, contrôle à quatre yeux du Sicherungsplan, et les confirmations indépendantes avant une retenue sur salaire (strafzettel#3, tank_beleg_fehlt#2).
4. **Le reste va au métier** : véhicules → Fuhrpark (ou Lager & Fuhrpark pour TÜV) ; sécurité → Sicherung ; matériel → Materiallogistik / Lager ; logement → Rechnung & Unterkunft ; LN → LN & Ausgangsrechnung.
5. **Pas de nouveau goulot** : la variante Q-R « empfohlen » mettait le Fuhrpark 1er en cascade (106) ; ici, `fahrzeug#3` va à Lager & Fuhrpark et `tank_kontrolle#2` à Tank & LN → Fuhrpark 94, sous la QM.
6. **Numéros d'étape inchangés** : seuls la fonction (et, conseillé, le titre) changent ; les liens `schritt:…#n` restent valides. Frist inchangée.
7. **Titres** : chaque étape déplacée reçoit un titre qui commence par une Aufgabe de la fonction cible, pour que l'ancrage (`verdrahten`) la rattache à la bonne fonction. Contrôle jumeau : **19/19 ancrées dans la fonction cible**, proximité 0,53 à 0,89, aucune « umgezogen » ; les 15 Abläufe modifiés passent `ablaufPruefen`. Aucun titre proposé n'ajoute de mot de paie ou d'argent (« auslösen » évité : il est lu « Auslöse » = paie par le juge serveur).

## 4. Les déplacements proposés

| # | Étape | Avant | Après | Niveau | Classe (Ablauf / étape) | Pourquoi | Condition |
|---|---|---|---|---:|---|---|---|
| 1 | `fahrzeug#3` Fahrten des Fahrzeugs bis zum TÜV absichern | Einsatzleitung | **Lager & Fuhrpark** | 3 | plan / plan | le rendez-vous TÜV et les trajets jusqu'au TÜV vont ensemble : Lager & Fuhrpark fixe le TÜV à l'étape 1 (son Aufgabe 4) ; variante au rapport Q-R (qui visait le Fuhrpark) pour ne pas créer un nouveau goulot au Fuhrpark | — |
| 2 | `fahrzeug_nehmen#3` Fahrzeug in der Einsatzplanung vermerken | Einsatzleitung | **Fuhrpark: Fahrzeugübergabe & Schäden** | 3 | plan / plan | la colonne Auto du plan est déjà tenue par le Fuhrpark (wochenplan_bestaetigung#2) ; les étapes 1 et 2 sont déjà au Fuhrpark | — |
| 3 | `fahrzeug_rueckgabe#3` Fahrzeug in der Einsatzplanung wieder freigeben | Einsatzleitung | **Fuhrpark: Fahrzeugübergabe & Schäden** | 3 | plan / plan | même logique ; l'étape 1 est déjà au Fuhrpark | — |
| 4 | `fahrzeug_schaden#2` Fahrzeugausfall in der Einsatzplanung berücksichtigen | Einsatzleitung | **Fuhrpark: Fahrzeugübergabe & Schäden** | 3 | paie / plan | le Fuhrpark fournit le véhicule de remplacement à l'étape 1 ; l'EL reste prévenue par le signal fahrt_nach_planaenderung | — |
| 5 | `fahrgemeinschaft_ausfall#1` Fahrgemeinschaften einteilen: neuen Fahrer bestimmen und Mitfahrer informieren | Einsatzleitung | **Fuhrpark: Fahrzeugübergabe & Schäden** | 3 | plan / plan | conducteur et véhicule = savoir du Fuhrpark (permis, remise du véhicule à l'étape 2) ; suit P3 (Aufgabe 9 au Fuhrpark) | covoiturage seulement, les équipes ne changent pas (P3) |
| 6 | `fuehrerschein_kontrolle#3` Fahrer für die betroffenen Schichten absichern | Einsatzleitung | **Fuhrpark: Fahrzeugübergabe & Schäden** | 3 | person / plan | le Fuhrpark contrôle le permis à l'étape 1 et connaît les conducteurs | conducteur de remplacement pris dans le même covoiturage ; sinon question à l'EL |
| 7 | `unterkunft_einzug#3` Fahrgemeinschaft ab der Unterkunft einteilen | Einsatzleitung | **Fuhrpark: Fahrzeugübergabe & Schäden** | 3 | plan / plan | covoiturage = véhicule + conducteur ; suit P3 | comme fahrgemeinschaft_ausfall#1 |
| 8 | `mietmaterial#1` Bedarf an Mietmaterial melden (Baustelle, Zeitraum) | Einsatzleitung | **Sicherung & Baustellenkoordination** | 3 | geld / frei | le besoin (barrières, signalisation) naît du Sicherungsplan ; « A » du rapport Q-R | — |
| 9 | `sicherungsplan#4` Einweisung der Mitarbeiter für die Baustelle vorbereiten | Einsatzleitung | **Sicherung & Baustellenkoordination** | 3 | signatur / frei | l'auteur du Sicherungsplan prépare l'instruction ; l'EL garde le contrôle à quatre yeux (étape 2) | — |
| 10 | `material_verlust#2` Ersatzmaterial für die Baustelle sicherstellen | Einsatzleitung | **Materialvorbereitung & Baustellenlogistik** | 1 | paie / geld | la Materiallogistik traite déjà les étapes 1 et 3 (son Aufgabe 9) ; un relais de moins | — |
| 11 | `unterkunft#6` Mitarbeitern die Unterkunft mitteilen | Einsatzleitung | **Rechnung & Unterkunft** | 3 | plan / plan | Rechnung & Unterkunft envoie déjà l'adresse dans unterkunft_einzug#2 et attribue les lits à l'étape 5 | — |
| 12 | `ln_anforderung#4` Abweichungen zwischen LN und Einsatztabelle klären | Einsatzleitung | **LN & Ausgangsrechnung** | 3 | kunde / kunde | le rapprochement LN – Einsatztabelle est l'Aufgabe 6 de LN & Ausgangsrechnung ; l'EL n'est sollicitée qu'en cas d'écart réel | conditionnel (B) : seulement si LN & Ausgangsrechnung peut lire l'Einsatztabelle |
| 13 | `materialbestellung#1` Lagerbestand prüfen und Bedarf melden | Materialvorbereitung & Baustellenlogistik | **Lager & Fuhrpark** | 3 | geld / frei | le stock est l'Aufgabe 1 de Lager & Fuhrpark (doublon chez la Materiallogistik) ; étapes 1 à 3 d'une seule main | — |
| 14 | `materialbestellung#2` Materialbestellung auslösen | QM & Nachhaltigkeit | **Lager & Fuhrpark** | 1 | geld / geld | commander du matériel est un métier du stock, pas de la QM ; suit l'Aufgabe 4 « Materialbestellung » de la QM vers Lager & Fuhrpark | argent : porteur changé pour le métier, niveau 1 inchangé |
| 15 | `material_verlust#5` Materialbestellung für den Ersatz auslösen | QM & Nachhaltigkeit | **Lager & Fuhrpark** | 1 | paie / geld | même logique que materialbestellung#2 | argent : porteur changé pour le métier, niveau 1 inchangé |
| 16 | `fahrzeug#2` Autoversicherung prüfen und aktualisieren | Verwaltung & Versicherungen | **Lager & Fuhrpark** | 1 | plan / geld | l'Autoversicherung est en double (Verwaltung 5 et Lager & Fuhrpark 5) ; Lager & Fuhrpark déclare déjà les sinistres à l'assurance (fahrzeug_schaden#3) ; allège la Verwaltung | argent : niveau 1 inchangé ; quelle fonction tient l'assurance auto ? (point 6) |
| 17 | `wochenplan_bestaetigung#4` Materialvorbereitung der Woche je Baustelle | Lager & Fuhrpark | **Materialvorbereitung & Baustellenlogistik** | 3 | plan / frei | la préparation du matériel est le nom même de la Materiallogistik (Aufgabe 1) ; doublon chez Lager & Fuhrpark | — |
| 18 | `tank_kontrolle#2` Kilometerstände der Übergabeprotokolle abgleichen | Fuhrpark: Fahrzeugübergabe & Schäden | **Tank & Leistungsnachweise** | 1 | plan / geld | le contrôle de consommation est le métier de Tank & LN (Aufgabe 2), qui fait déjà les étapes 1 et 3 : étapes 1 à 3 d'une seule main ; allège le Fuhrpark | argent : niveau 1 (3 si reclassement, liste U) |
| 19 | `mietmaterial#3` Ausgabe & Rücknahme Baustellen: Mietmaterial zum Nutzungsende an den Vermieter zurückgeben | Lager & Fuhrpark | **Materialvorbereitung & Baustellenlogistik** | 1 | geld / geld | la Materiallogistik fait les étapes 2 et 4 (location) ; « Ausgabe & Rücknahme » est son Aufgabe 2 ; étapes 2 à 4 d'une seule main | — |

Titres proposés (à saisir avec la fonction ; Frist inchangée) :

- `fahrzeug#3` → Lager & Fuhrpark : « Fuhrpark — Anmeldung, TÜV, Wartung: Fahrten des Fahrzeugs bis zum TÜV absichern »
- `fahrzeug_nehmen#3` → Fuhrpark: Fahrzeugübergabe & Schäden : « Fahrzeugbedarf aus dem Wochenplan decken: Fahrzeug in der Einsatzplanung vermerken (Spalte Auto) »
- `fahrzeug_rueckgabe#3` → Fuhrpark: Fahrzeugübergabe & Schäden : « Fahrzeugbedarf aus dem Wochenplan decken: Fahrzeug in der Einsatzplanung wieder freigeben »
- `fahrzeug_schaden#2` → Fuhrpark: Fahrzeugübergabe & Schäden : « Fahrzeugbedarf aus dem Wochenplan decken: Fahrzeugausfall in der Einsatzplanung (Spalte Auto) berücksichtigen »
- `fahrgemeinschaft_ausfall#1` → Fuhrpark: Fahrzeugübergabe & Schäden : « Fahrgemeinschaften und Fahrzeuge je Baustelle einteilen: neuen Fahrer bestimmen und Mitfahrer informieren »
- `fuehrerschein_kontrolle#3` → Fuhrpark: Fahrzeugübergabe & Schäden : « Führerscheine der Fahrer kontrollieren: Ersatzfahrer für die betroffenen Schichten bestimmen »
- `unterkunft_einzug#3` → Fuhrpark: Fahrzeugübergabe & Schäden : « Fahrgemeinschaften und Fahrzeuge je Baustelle einteilen: Fahrgemeinschaft ab der Unterkunft einteilen »
- `mietmaterial#1` → Sicherung & Baustellenkoordination : « Sicherungspläne erstellen: Bedarf an Mietmaterial melden (Baustelle, Zeitraum) »
- `sicherungsplan#4` → Sicherung & Baustellenkoordination : « Baustelle koordinieren: Einweisung der Mitarbeiter für die Baustelle vorbereiten »
- `material_verlust#2` → Materialvorbereitung & Baustellenlogistik : « Nicht erhalten, Verlust und Defekt bearbeiten: Ersatzmaterial für die Baustelle sicherstellen »
- `unterkunft#6` → Rechnung & Unterkunft : « Mitarbeiter einer Unterkunft zuweisen (Belegung): Mitarbeitern die Unterkunft mitteilen »
- `ln_anforderung#4` → LN & Ausgangsrechnung : « Einsatz-T. – Pflege (LN – RN): Abweichungen zwischen LN und Einsatztabelle klären, bei Bedarf mit der Einsatzleitung »
- `materialbestellung#1` → Lager & Fuhrpark : « Lagerbestand verfolgen: Bestand prüfen und Bedarf melden »
- `materialbestellung#2` → Lager & Fuhrpark : « Lagerbestand verfolgen: Material bestellen »
- `material_verlust#5` → Lager & Fuhrpark : « Lagerbestand verfolgen: Ersatzmaterial bestellen »
- `fahrzeug#2` → Lager & Fuhrpark : « Autoversicherung prüfen und aktualisieren » (titre inchangé : il s'ancre déjà)
- `wochenplan_bestaetigung#4` → Materialvorbereitung & Baustellenlogistik : « Materialvorbereitung der Woche je Baustelle » (titre inchangé : il s'ancre déjà)
- `tank_kontrolle#2` → Tank & Leistungsnachweise : « Tankverlauf prüfen und freigeben: Kilometerstände der Übergabeprotokolle abgleichen »
- `mietmaterial#3` → Materialvorbereitung & Baustellenlogistik : « Ausgabe & Rücknahme Baustellen: Mietmaterial zum Nutzungsende an den Vermieter zurückgeben » (titre inchangé : il s'ancre déjà)

**Étapes de l'Einsatzleitung examinées et laissées** (26) : voir le tableau complet §6 ; les cas discutés :
- `nachtrag#1`, `qualitaet_baustelle#3`, `problem_baustelle#3` (B du rapport Q-R vers Sicherung) : restent — constat ou correction sur place ; Sicherung contrôle `qualitaet_baustelle` (pas de contrôle de son propre travail).
- `strafzettel#3`, `tank_beleg_fehlt#2` (B vers Fuhrpark) : restent — ce sont les confirmations **indépendantes** avant une retenue sur salaire (le Fuhrpark identifie le conducteur à l'étape d'avant) ; esprit de la règle « ce qui va au Lohn reste ».
- `sicherungsplan#2` (quatre yeux) : reste — la Sicherung en est l'auteur.
- `unterkunft#1` : reste — le besoin (chantier, période, nombre) sort de la planification ; option : Rechnung & Unterkunft le lit dans le Wochenplan (déjà son Aufgabe 9).

## 5. Avant / après par fonction

| Fonction | Étapes avant → après | Part après | Abläufe | Étapes 1 | Σ Fristen | Cascade (ist → Q-R empfohlen → proposition) | Aufgaben |
|---|---|---:|---|---|---|---|---|
| Buchhaltung & Digitalisierung | 26 → **26** | 10.4 % | 23 → 23 | 1 → 1 | 72 → 72 | 85 → 85 → **85** | 20 → 20 |
| Einsatzleitung | 38 → **26** | 10.4 % | 35 → 25 | 11 → 9 | 48 → 37 | 141 → 91 → **83** | 10 → 9 |
| Rechnung & Unterkunft | 20 → **21** | 8.4 % | 13 → 13 | 3 → 3 | 48 → 49 | 60 → 60 → **63** | 15 → 14 |
| Fuhrpark: Fahrzeugübergabe & Schäden | 15 → **20** | 8.0 % | 13 → 13 | 4 → 5 | 19 → 21 | 61 → 106 → **94** | 9 → 10 |
| Verwaltung & Versicherungen | 20 → **19** | 7.6 % | 14 → 13 | 6 → 6 | 44 → 41 | 83 → 83 → **75** | 12 → 11 |
| Personal & Lohn | 17 → **17** | 6.8 % | 13 → 13 | 3 → 3 | 61 → 61 | 31 → 31 → **31** | 11 → 11 |
| Tank & Leistungsnachweise | 16 → **17** | 6.8 % | 12 → 12 | 4 → 4 | 32 → 34 | 47 → 47 → **51** | 15 → 15 |
| QM & Nachhaltigkeit | 17 → **15** | 6.0 % | 12 → 10 | 4 → 4 | 47 → 43 | 116 → 116 → **105** | 9 → 8 |
| LN & Ausgangsrechnung | 11 → **12** | 4.8 % | 9 → 9 | 2 → 2 | 15 → 17 | 33 → 33 → **34** | 8 → 8 |
| Rechnungswesen | 12 → **12** | 4.8 % | 8 → 8 | 3 → 3 | 33 → 33 | 25 → 25 → **25** | 11 → 11 |
| Materialvorbereitung & Baustellenlogistik | 10 → **12** | 4.8 % | 7 → 7 | 4 → 3 | 16 → 22 | 28 → 28 → **30** | 10 → 9 |
| Bilanz & Eingangsrechnungen | 11 → **11** | 4.4 % | 11 → 11 | 1 → 1 | 31 → 31 | 35 → 35 → **35** | 7 → 7 |
| Lager & Fuhrpark | 7 → **10** | 4.0 % | 7 → 6 | 1 → 2 | 23 → 26 | 26 → 26 → **55** | 8 → 7 |
| Sicherung & Baustellenkoordination | 8 → **10** | 4.0 % | 7 → 8 | 1 → 2 | 21 → 23 | 26 → 31 → **31** | 7 → 7 |
| Projektmanagement, Altlasten & Steuern | 9 → **9** | 3.6 % | 4 → 4 | 3 → 3 | 42 → 42 | 9 → 9 → **9** | 12 → 12 |
| Steuer & Rechnungsprüfung | 7 → **7** | 2.8 % | 7 → 7 | 0 → 0 | 31 → 31 | 15 → 15 → **15** | 9 → 7 |
| Ausschreibungen & Qualitätsmanagement | 7 → **7** | 2.8 % | 4 → 4 | 2 → 2 | 27 → 27 | 18 → 18 → **18** | 11 → 11 |

Écart à la moyenne (14,8 étapes) : avant, de 7 à 38 (EL = 2,6 × la moyenne) ; après, de 7 à 26 (EL = 1,8 ×, Buchhaltung 26 = étapes argent, inchangées). La Buchhaltung n'est pas touchée : ses 26 étapes sont des paiements/rapprochements (niveau 1, quatre yeux avec Bilanz & Eingang).

**Effet sur l'absence de l'Einsatzleitung (jumeau)** :

| Mesure | Aujourd'hui | Q-R « empfohlen » (9) | **Proposition (19)** |
|---|---:|---:|---:|
| Part EL dans les cascades | 16.8 % | 10.8 % | **9.9 %** |
| Absence totale : signaux bloqués (sur 72) | 57 | 43 | **38** |
| Absence totale : étapes encore réalisées (sur 839) | 176 | 249 | **291** |
| 2 semaines : étapes qui attendent | 58 | 41 | **36** |
| 2 semaines : retard cumulé (j. o.) | 430 | 312 | **265** |
| 2 semaines, signal arrivé une semaine avant : retard cumulé | 141 | 56 | **49** |
| Absence du Fuhrpark : signaux bloqués | 31 | 32 | 32 |
| `ausfallWirkung` EL : Abläufe / étapes retenues | 35 / 101 | 27 / 85 | **25 / 81** |
| `ausfallWirkung` Fuhrpark | 13 / 39 | 14 / 41 | 13 / 37 |

La longueur des cascades ne change pas (délais inchangés : 56 j. o. au plus, 19,2 en moyenne). Ce qui reste bloqué sans Einsatzleitung, ce sont les entrées terrain (`arbeitsunfall#1`, `problem_baustelle#1`, `wochenplan_bestaetigung#1`…) : seul un **remplaçant** (P4, §9) les débloque.

## 6. Toutes les étapes (251)

Colonnes : classe = classe de l'Ablauf / de l'étape (table du serveur) ; niveau visé = 3 sauf étape Lohn ou argent (1). « → » = déplacée.


**abwesenheit_ersatz** (classe Ablauf : paie ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Krankmeldung des Mitarbeiters erfassen und AU-Bescheinigung anfordern | Verwaltung & Versicherungen | paie | Personalverwaltung | = Verwaltung & Versicherungen | 1 | Lohn : reste où elle est (règle « ce qui va au Lohn reste au Lohn ») |
| 2 | Nachweise des Ersatzes prüfen (Führerschein, Schulungen) | Verwaltung & Versicherungen | plan | Personalverwaltung | = Verwaltung & Versicherungen | 3 | le métier correspond à la fonction : reste |
| 3 | Kunden über den Personalwechsel informieren | Einsatzleitung | kunde | Kundenkontakt Baustelle | = Einsatzleitung | 3 | contact client sur l'équipe du chantier : celui qui dirige le chantier informe le client |
| 4 | Abwesenheit für die Stundenprüfung vermerken | Personal & Lohn | paie | Lohn/Personalwesen | = Personal & Lohn | 1 | Lohn : reste où elle est (règle « ce qui va au Lohn reste au Lohn ») |

**arbeitsunfall** (classe Ablauf : paie ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Unfallmeldung aufnehmen, Baustelle und Ersatz sichern | Einsatzleitung | plan | Terrain : Erstmeldung, Ersatz | = Einsatzleitung | 3 | première prise en charge sur place, délai 0, remplacement : terrain |
| 2 | Baustelle koordinieren: Unfallort prüfen und Sicherung anpassen | Sicherung & Baustellenkoordination | plan | Sicherung vor Ort | = Sicherung & Baustellenkoordination | 3 | le métier correspond à la fonction : reste |
| 3 | Arbeitsunfall: Verbandbuch prüfen und Unfallanzeige an die BG senden | Verwaltung & Versicherungen | unumkehrbar | Personalverwaltung | = Verwaltung & Versicherungen | 3 | le métier correspond à la fonction : reste |
| 4 | Unfall als Nichtkonformität bewerten und Maßnahme festlegen | QM & Nachhaltigkeit | person | QM (Nichtkonformität) | = QM & Nachhaltigkeit | 3 | le métier correspond à la fonction : reste |
| 5 | Ausfallzeit für die Lohnabrechnung vermerken | Personal & Lohn | paie | Lohn/Personalwesen | = Personal & Lohn | 1 | Lohn : reste où elle est (règle « ce qui va au Lohn reste au Lohn ») |

**audit_probe** (classe Ablauf : kunde ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Fehlende LN zur Audit-Probe nachreichen | LN & Ausgangsrechnung | kunde | LN/Leistungsnachweis | = LN & Ausgangsrechnung | 3 | le métier correspond à la fonction : reste |

**auslagen** (classe Ablauf : paie ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Antrag und Beleg des Mitarbeiters aufnehmen | Verwaltung & Versicherungen | geld | Personalverwaltung (Antrag) | = Verwaltung & Versicherungen | 1 | le métier correspond à la fonction : reste |
| 2 | Auslage dem Einsatz zuordnen und bestätigen | Einsatzleitung | geld | Einsatz-Wissen (Bestätigung) | = Einsatzleitung | 1 | seule l'EL peut confirmer que la dépense appartient à l'Einsatz (argent, niveau 1) |
| 3 | Auslagenerstattung prüfen und mit der Lohnabrechnung erstatten | Personal & Lohn | paie | Lohn/Personalwesen | = Personal & Lohn | 1 | Lohn : reste où elle est (règle « ce qui va au Lohn reste au Lohn ») |
| 4 | Beleg in Lexoffice zuordnen | Bilanz & Eingangsrechnungen | geld | Buchhaltung (Buchung/Zahlung) | = Bilanz & Eingangsrechnungen | 1 | le métier correspond à la fonction : reste |
| 5 | Zahlung erfassen | Buchhaltung & Digitalisierung | geld | Buchhaltung (Buchung/Zahlung) | = Buchhaltung & Digitalisierung | 1 | le métier correspond à la fonction : reste |

**austritt** (classe Ablauf : paie ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Personalwesen: Kündigung und Austrittsdatum erfassen | Personal & Lohn | paie | Lohn/Personalwesen | = Personal & Lohn | 1 | Lohn : reste où elle est (règle « ce qui va au Lohn reste au Lohn ») |
| 2 | Mitarbeiter aus der Einsatzplanung nehmen und Ersatz einplanen | Einsatzleitung | plan | Einsatzplanung | = Einsatzleitung | 3 | retirer du planning et prévoir le remplacement : planification |
| 3 | Fahrzeugrückgabe prüfen (Rückgabeprotokoll) | Fuhrpark: Fahrzeugübergabe & Schäden | person | Fuhrpark | = Fuhrpark: Fahrzeugübergabe & Schäden | 3 | le métier correspond à la fonction : reste |
| 4 | Material und PSA zurücknehmen | Materialvorbereitung & Baustellenlogistik | person | Material/Lager | = Materialvorbereitung & Baustellenlogistik | 3 | le métier correspond à la fonction : reste |
| 5 | Auszug aus der Unterkunft abwickeln | Rechnung & Unterkunft | person | LN/Leistungsnachweis | = Rechnung & Unterkunft | 3 | le métier correspond à la fonction : reste |
| 6 | Offene Tankbelege und Rückzahlungen klären | Tank & Leistungsnachweise | geld | Buchhaltung (Buchung/Zahlung) | = Tank & Leistungsnachweise | 1 | le métier correspond à la fonction : reste |
| 7 | Austritt: Sozialversicherung abmelden und Personalakte archivieren | Verwaltung & Versicherungen | paie | Personalverwaltung | = Verwaltung & Versicherungen | 1 | Lohn : reste où elle est (règle « ce qui va au Lohn reste au Lohn ») |
| 8 | Austritt: Endabrechnung und Arbeitspapiere | Personal & Lohn | paie | Lohn/Personalwesen | = Personal & Lohn | 1 | Lohn : reste où elle est (règle « ce qui va au Lohn reste au Lohn ») |

**baustellenende** (classe Ablauf : kunde ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Baustellenende in der Einsatztabelle eintragen | Einsatzleitung | plan | Einsatzplanung | = Einsatzleitung | 3 | Einsatztabelle (Aufgabe 2 de l'EL) |
| 2 | Fahrzeugrückgabe der Baustelle prüfen (Protokoll) | Fuhrpark: Fahrzeugübergabe & Schäden | geld | Fuhrpark | = Fuhrpark: Fahrzeugübergabe & Schäden | 1 | le métier correspond à la fonction : reste |
| 3 | Schlussrechnung der Baustelle vorbereiten und schreiben | Rechnung & Unterkunft | kunde | Fakturierung | = Rechnung & Unterkunft | 3 | le métier correspond à la fonction : reste |
| 4 | Baustellendokumentation prüfen und archivieren | QM & Nachhaltigkeit | frei | Personalverwaltung | = QM & Nachhaltigkeit | 3 | le métier correspond à la fonction : reste |

**eingangsrechnung** (classe Ablauf : geld ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Rechnungsprüfung, Eingangsrechnung in Lexoffice zuordnen und Partner pflegen | Bilanz & Eingangsrechnungen | geld | Buchhaltung (Buchung/Zahlung) | = Bilanz & Eingangsrechnungen | 1 | le métier correspond à la fonction : reste |
| 2 | Rechnungsprüfung und Angaben in der Eingangsrechnungs-Übersicht | Steuer & Rechnungsprüfung | geld | Fakturierung | = Steuer & Rechnungsprüfung | 1 | le métier correspond à la fonction : reste |
| 3 | Zahlung in der Eingangs- und Ausgangsrechnungs-Tabelle erfassen | Buchhaltung & Digitalisierung | geld | Buchhaltung (Buchung/Zahlung) | = Buchhaltung & Digitalisierung | 1 | le métier correspond à la fonction : reste |

**einsatz_zur_rechnung** (classe Ablauf : kunde ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Einsatz abgeschlossen: Einsatztabelle aktualisieren | Einsatzleitung | plan | Einsatzplanung | = Einsatzleitung | 3 | Einsatztabelle (Aufgabe 2 de l'EL) |
| 2 | Schichtverfolgung abschließen und LN pflegen | LN & Ausgangsrechnung | kunde | LN/Leistungsnachweis | = LN & Ausgangsrechnung | 3 | le métier correspond à la fonction : reste |
| 3 | Aktuelle Leistungsnachweise verarbeiten und Eingang in der Einsatztabelle eintragen | Tank & Leistungsnachweise | kunde | Einsatzplanung | = Tank & Leistungsnachweise | 3 | le métier correspond à la fonction : reste |
| 4 | Rechnung vorbereiten und schreiben | Rechnungswesen | kunde | Fakturierung | = Rechnungswesen | 3 | le métier correspond à la fonction : reste |
| 5 | Ausgangsrechnungs-Tabelle pflegen | Rechnung & Unterkunft | kunde | Fakturierung | = Rechnung & Unterkunft | 3 | le métier correspond à la fonction : reste |
| 6 | Rechnung der Baustelle im Plan bestätigen (RE-Haken) | LN & Ausgangsrechnung | kunde | Fakturierung | = LN & Ausgangsrechnung | 3 | le métier correspond à la fonction : reste |
| 7 | Ausgangsrechnung in Lexoffice zuordnen (DB, Raten) und Zahlung verfolgen | Buchhaltung & Digitalisierung | kunde | Buchhaltung (Buchung/Zahlung) | = Buchhaltung & Digitalisierung | 3 | le métier correspond à la fonction : reste |
| 8 | Steuerberater: Rechnungen übermitteln | Steuer & Rechnungsprüfung | geld | Steuer/Abschluss | = Steuer & Rechnungsprüfung | 1 | le métier correspond à la fonction : reste |

**fahrgemeinschaft_ausfall** (classe Ablauf : plan ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Fahrgemeinschaften einteilen: neuen Fahrer bestimmen und Mitfahrer informieren | Einsatzleitung | plan | Fuhrpark | → **Fuhrpark: Fahrzeugübergabe & Schäden** | 3 | conducteur et véhicule = savoir du Fuhrpark (permis, remise du véhicule à l'étape 2) ; suit P3 (Aufgabe 9 au Fuhrpark) |
| 2 | Fahrzeug an den neuen Fahrer übergeben (Übernahmeprotokoll) | Fuhrpark: Fahrzeugübergabe & Schäden | plan | Fuhrpark | = Fuhrpark: Fahrzeugübergabe & Schäden | 3 | le métier correspond à la fonction : reste |
| 3 | Tankfreigabe auf den neuen Fahrer umstellen | Tank & Leistungsnachweise | geld | Tank | = Tank & Leistungsnachweise | 1 | le métier correspond à la fonction : reste |

**fahrzeug** (classe Ablauf : plan ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Fuhrpark: Anmeldung, TÜV oder Wartung terminieren | Lager & Fuhrpark | plan | Fuhrpark | = Lager & Fuhrpark | 3 | le métier correspond à la fonction : reste |
| 2 | Autoversicherung prüfen und aktualisieren | Verwaltung & Versicherungen | geld | Fahrzeugversicherung | → **Lager & Fuhrpark** | 1 | l'Autoversicherung est en double (Verwaltung 5 et Lager & Fuhrpark 5) ; Lager & Fuhrpark déclare déjà les sinistres à l'assurance (fahrzeug_schaden#3) ; allège la Verwaltung |
| 3 | Fahrten des Fahrzeugs bis zum TÜV absichern | Einsatzleitung | plan | Fuhrpark (TÜV, Verfügbarkeit) | → **Lager & Fuhrpark** | 3 | le rendez-vous TÜV et les trajets jusqu'au TÜV vont ensemble : Lager & Fuhrpark fixe le TÜV à l'étape 1 (son Aufgabe 4) ; variante au rapport Q-R (qui visait le Fuhrpark) pour ne pas créer un nouveau goulot au Fuhrpark |
| 4 | Kfz-Kosten des Fahrzeugs erfassen | Fuhrpark: Fahrzeugübergabe & Schäden | geld | Fuhrpark | = Fuhrpark: Fahrzeugübergabe & Schäden | 1 | le métier correspond à la fonction : reste |
| 5 | Werkstatt- oder Versicherungsrechnung in Lexoffice zuordnen | Bilanz & Eingangsrechnungen | geld | Buchhaltung (Buchung/Zahlung) | = Bilanz & Eingangsrechnungen | 1 | le métier correspond à la fonction : reste |
| 6 | Zahlung erfassen | Buchhaltung & Digitalisierung | geld | Buchhaltung (Buchung/Zahlung) | = Buchhaltung & Digitalisierung | 1 | le métier correspond à la fonction : reste |

**fahrzeug_nehmen** (classe Ablauf : plan ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Fahrzeuganfrage des Mitarbeiters bearbeiten und Fahrzeug zuordnen | Fuhrpark: Fahrzeugübergabe & Schäden | plan | Fuhrpark | = Fuhrpark: Fahrzeugübergabe & Schäden | 3 | le métier correspond à la fonction : reste |
| 2 | Fahrzeugübernahme prüfen (Protokoll, km, Tank, Fotos, Vorschäden) | Fuhrpark: Fahrzeugübergabe & Schäden | geld | Tank | = Fuhrpark: Fahrzeugübergabe & Schäden | 1 | le métier correspond à la fonction : reste |
| 3 | Fahrzeug in der Einsatzplanung vermerken | Einsatzleitung | plan | Einsatzplanung | → **Fuhrpark: Fahrzeugübergabe & Schäden** | 3 | la colonne Auto du plan est déjà tenue par le Fuhrpark (wochenplan_bestaetigung#2) ; les étapes 1 et 2 sont déjà au Fuhrpark |
| 4 | Tankkarte und Tankfreigabe für Fahrer und Fahrzeug einrichten | Tank & Leistungsnachweise | geld | Tank | = Tank & Leistungsnachweise | 1 | le métier correspond à la fonction : reste |

**fahrzeug_rueckgabe** (classe Ablauf : plan ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Fahrzeugrückgabe prüfen (Protokoll, km, Schäden, Fotos) | Fuhrpark: Fahrzeugübergabe & Schäden | geld | Fuhrpark | = Fuhrpark: Fahrzeugübergabe & Schäden | 1 | le métier correspond à la fonction : reste |
| 2 | Tankstand und Tankverlauf bei der Rückgabe abgleichen | Tank & Leistungsnachweise | geld | Tank | = Tank & Leistungsnachweise | 1 | le métier correspond à la fonction : reste |
| 3 | Fahrzeug in der Einsatzplanung wieder freigeben | Einsatzleitung | plan | Einsatzplanung | → **Fuhrpark: Fahrzeugübergabe & Schäden** | 3 | même logique ; l'étape 1 est déjà au Fuhrpark |

**fahrzeug_schaden** (classe Ablauf : paie ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Panne oder Schaden aufnehmen und Ersatzfahrzeug stellen | Fuhrpark: Fahrzeugübergabe & Schäden | plan | Fuhrpark | = Fuhrpark: Fahrzeugübergabe & Schäden | 3 | le métier correspond à la fonction : reste |
| 2 | Fahrzeugausfall in der Einsatzplanung berücksichtigen | Einsatzleitung | plan | Einsatzplanung | → **Fuhrpark: Fahrzeugübergabe & Schäden** | 3 | le Fuhrpark fournit le véhicule de remplacement à l'étape 1 ; l'EL reste prévenue par le signal fahrt_nach_planaenderung |
| 3 | Autoversicherung: Schaden melden und Werkstatt beauftragen | Lager & Fuhrpark | geld | Fuhrpark | = Lager & Fuhrpark | 1 | le métier correspond à la fonction : reste |
| 4 | Schuldfrage klären und Kfz-Kosten erfassen | Fuhrpark: Fahrzeugübergabe & Schäden | geld | Fuhrpark | = Fuhrpark: Fahrzeugübergabe & Schäden | 1 | le métier correspond à la fonction : reste |
| 5 | Lohnabzüge prüfen: Kostenbeteiligung des Mitarbeiters | Personal & Lohn | paie | Lohn/Personalwesen | = Personal & Lohn | 1 | Lohn : reste où elle est (règle « ce qui va au Lohn reste au Lohn ») |
| 6 | Werkstatt- oder Versicherungsrechnung in Lexoffice zuordnen | Bilanz & Eingangsrechnungen | geld | Buchhaltung (Buchung/Zahlung) | = Bilanz & Eingangsrechnungen | 1 | le métier correspond à la fonction : reste |
| 7 | Zahlung erfassen | Buchhaltung & Digitalisierung | geld | Buchhaltung (Buchung/Zahlung) | = Buchhaltung & Digitalisierung | 1 | le métier correspond à la fonction : reste |

**fuehrerschein_kontrolle** (classe Ablauf : person ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Führerscheine der Fahrer kontrollieren (Ablauf, Klasse) | Fuhrpark: Fahrzeugübergabe & Schäden | person | Fuhrpark | = Fuhrpark: Fahrzeugübergabe & Schäden | 3 | le métier correspond à la fonction : reste |
| 2 | Führerschein & Schulung: Nachweis in der Personalakte erneuern | Verwaltung & Versicherungen | person | Personalverwaltung | = Verwaltung & Versicherungen | 3 | le métier correspond à la fonction : reste |
| 3 | Fahrer für die betroffenen Schichten absichern | Einsatzleitung | plan | Einsatzplanung | → **Fuhrpark: Fahrzeugübergabe & Schäden** | 3 | le Fuhrpark contrôle le permis à l'étape 1 et connaît les conducteurs |

**jahresabschluss** (classe Ablauf : signatur ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Inventur: Lagerbestand erfassen | Materialvorbereitung & Baustellenlogistik | signatur | Material/Lager | = Materialvorbereitung & Baustellenlogistik | 3 | le métier correspond à la fonction : reste |
| 2 | Inventur: Fahrzeuge und Anlagen erfassen | Lager & Fuhrpark | signatur | Fuhrpark | = Lager & Fuhrpark | 3 | le métier correspond à la fonction : reste |
| 3 | Bilanz – Vorbereitung: Inventarliste und Unterlagen | Bilanz & Eingangsrechnungen | signatur | Steuer/Abschluss | = Bilanz & Eingangsrechnungen | 3 | le métier correspond à la fonction : reste |
| 4 | Konten abstimmen und offene Posten klären (Steuerberater) | Buchhaltung & Digitalisierung | geld | Steuer/Abschluss | = Buchhaltung & Digitalisierung | 1 | le métier correspond à la fonction : reste |
| 5 | Bilanz vorbereiten und mit dem Steuerberater abgeben (Jahresabschluss) | Steuer & Rechnungsprüfung | signatur | Steuer/Abschluss | = Steuer & Rechnungsprüfung | 3 | le métier correspond à la fonction : reste |

**ln_anforderung** (classe Ablauf : kunde ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | LN-Anforderungen an die Baustelle senden (Baustelle, Mitarbeiter) | LN & Ausgangsrechnung | kunde | LN/Leistungsnachweis | = LN & Ausgangsrechnung | 3 | le métier correspond à la fonction : reste |
| 2 | LN anmahnen und Unterschrift des Kunden einholen | LN & Ausgangsrechnung | signatur | LN/Leistungsnachweis | = LN & Ausgangsrechnung | 3 | le métier correspond à la fonction : reste |
| 3 | Eingegangenen LN verarbeiten und Einsatztabelle mit dem Eingang aktualisieren | Tank & Leistungsnachweise | kunde | Einsatzplanung | = Tank & Leistungsnachweise | 3 | le métier correspond à la fonction : reste |
| 4 | Abweichungen zwischen LN und Einsatztabelle klären | Einsatzleitung | kunde | LN-Pflege (Einsatztabelle) | → **LN & Ausgangsrechnung** | 3 | le rapprochement LN – Einsatztabelle est l'Aufgabe 6 de LN & Ausgangsrechnung ; l'EL n'est sollicitée qu'en cas d'écart réel |
| 5 | Alte Leistungsnachweise nachsuchen und ablegen | Tank & Leistungsnachweise | kunde | LN/Leistungsnachweis | = Tank & Leistungsnachweise | 3 | le métier correspond à la fonction : reste |

**material_qr** (classe Ablauf : geld ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | QR-Ausgabe des Mitarbeiters prüfen und Bestand buchen | Materialvorbereitung & Baustellenlogistik | frei | Material/Lager | = Materialvorbereitung & Baustellenlogistik | 3 | le métier correspond à la fonction : reste |
| 2 | QR-Rückgabe des Mitarbeiters prüfen und entscheiden (Zustand, Menge) | Materialvorbereitung & Baustellenlogistik | geld | Material/Lager | = Materialvorbereitung & Baustellenlogistik | 1 | le métier correspond à la fonction : reste |
| 3 | Lagerbestand verfolgen und Nachbestellung melden | Lager & Fuhrpark | geld | Material/Lager | = Lager & Fuhrpark | 1 | le métier correspond à la fonction : reste |

**material_verlust** (classe Ablauf : paie ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Nicht erhalten, Verlust und Defekt bearbeiten: Meldung prüfen | Materialvorbereitung & Baustellenlogistik | geld | Materiallogistik | = Materialvorbereitung & Baustellenlogistik | 1 | le métier correspond à la fonction : reste |
| 2 | Ersatzmaterial für die Baustelle sicherstellen | Einsatzleitung | geld | Materiallogistik | → **Materialvorbereitung & Baustellenlogistik** | 1 | la Materiallogistik traite déjà les étapes 1 et 3 (son Aufgabe 9) ; un relais de moins |
| 3 | Verlust buchen oder Defekt erledigen (Reparatur, Ersatz) | Materialvorbereitung & Baustellenlogistik | geld | Materiallogistik (Buchung) | = Materialvorbereitung & Baustellenlogistik | 1 | le métier correspond à la fonction : reste |
| 4 | Lohnabzüge prüfen: Kostenbeteiligung des Mitarbeiters | Personal & Lohn | paie | Lohn/Personalwesen | = Personal & Lohn | 1 | Lohn : reste où elle est (règle « ce qui va au Lohn reste au Lohn ») |
| 5 | Materialbestellung für den Ersatz auslösen | QM & Nachhaltigkeit | geld | Einkauf Lager | → **Lager & Fuhrpark** | 1 | même logique que materialbestellung#2 |

**materialbestellung** (classe Ablauf : geld ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Lagerbestand prüfen und Bedarf melden | Materialvorbereitung & Baustellenlogistik | frei | Lagerbestand | → **Lager & Fuhrpark** | 3 | le stock est l'Aufgabe 1 de Lager & Fuhrpark (doublon chez la Materiallogistik) ; étapes 1 à 3 d'une seule main |
| 2 | Materialbestellung auslösen | QM & Nachhaltigkeit | geld | Einkauf Lager | → **Lager & Fuhrpark** | 1 | commander du matériel est un métier du stock, pas de la QM ; suit l'Aufgabe 4 « Materialbestellung » de la QM vers Lager & Fuhrpark |
| 3 | Wareneingang prüfen und Lagerbestand verfolgen | Lager & Fuhrpark | frei | Material/Lager | = Lager & Fuhrpark | 3 | le métier correspond à la fonction : reste |
| 4 | Lieferantenrechnung in Lexoffice zuordnen | Bilanz & Eingangsrechnungen | geld | Buchhaltung (Buchung/Zahlung) | = Bilanz & Eingangsrechnungen | 1 | le métier correspond à la fonction : reste |
| 5 | Rechnungsprüfung | Steuer & Rechnungsprüfung | geld | Fakturierung | = Steuer & Rechnungsprüfung | 1 | le métier correspond à la fonction : reste |
| 6 | Zahlung erfassen | Buchhaltung & Digitalisierung | geld | Buchhaltung (Buchung/Zahlung) | = Buchhaltung & Digitalisierung | 1 | le métier correspond à la fonction : reste |

**mietmaterial** (classe Ablauf : geld ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Bedarf an Mietmaterial melden (Baustelle, Zeitraum) | Einsatzleitung | frei | Sicherung (Bedarf aus dem Plan) | → **Sicherung & Baustellenkoordination** | 3 | le besoin (barrières, signalisation) naît du Sicherungsplan ; « A » du rapport Q-R |
| 2 | Mietmaterial: anmieten, Preis und Kaution erfassen | Materialvorbereitung & Baustellenlogistik | geld | Material/Lager | = Materialvorbereitung & Baustellenlogistik | 1 | le métier correspond à la fonction : reste |
| 3 | Ausgabe & Rücknahme Baustellen: Mietmaterial zum Nutzungsende an den Vermieter zurückgeben | Lager & Fuhrpark | geld | Materiallogistik (Miete) | → **Materialvorbereitung & Baustellenlogistik** | 1 | la Materiallogistik fait les étapes 2 et 4 (location) ; « Ausgabe & Rücknahme » est son Aufgabe 2 ; étapes 2 à 4 d'une seule main |
| 4 | Mietmaterial: Rückgabe bestätigen und Kosten verfolgen | Materialvorbereitung & Baustellenlogistik | geld | Material/Lager | = Materialvorbereitung & Baustellenlogistik | 1 | le métier correspond à la fonction : reste |
| 5 | Mietrechnung in Lexoffice zuordnen | Bilanz & Eingangsrechnungen | geld | Buchhaltung (Buchung/Zahlung) | = Bilanz & Eingangsrechnungen | 1 | le métier correspond à la fonction : reste |
| 6 | Kosten der Baustelle zuordnen und Zahlung erfassen | Buchhaltung & Digitalisierung | geld | Buchhaltung (Buchung/Zahlung) | = Buchhaltung & Digitalisierung | 1 | le métier correspond à la fonction : reste |

**mitarbeitergespraech** (classe Ablauf : person ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Antrag aufnehmen und Termin mit der Geschäftsführung vereinbaren | Verwaltung & Versicherungen | person | Personalverwaltung | = Verwaltung & Versicherungen | 3 | le métier correspond à la fonction : reste |
| 2 | Termin mit dem Einsatz abstimmen | Einsatzleitung | plan | Einsatzplanung | = Einsatzleitung | 3 | caler le rendez-vous avec l'Einsatz : planification |
| 3 | Ergebnis in der Personalakte dokumentieren und dem Mitarbeiter antworten | Verwaltung & Versicherungen | person | Personalverwaltung | = Verwaltung & Versicherungen | 3 | le métier correspond à la fonction : reste |

**monatsabschluss_lohn** (classe Ablauf : paie ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Einsatztabelle des Monats abschließen | Einsatzleitung | paie | Einsatzplanung | = Einsatzleitung | 1 | LOHN : va au Lohn, reste inchangée (niveau 1) |
| 2 | Schichtverfolgung und LN des Monats abgleichen (Einsatz-T. – Pflege) | LN & Ausgangsrechnung | paie | LN/Leistungsnachweis | = LN & Ausgangsrechnung | 1 | Lohn : reste où elle est (règle « ce qui va au Lohn reste au Lohn ») |
| 3 | Rückzahlungen und Lohnabzüge aus Tank des Monats melden | Tank & Leistungsnachweise | paie | Lohn/Personalwesen | = Tank & Leistungsnachweise | 1 | Lohn : reste où elle est (règle « ce qui va au Lohn reste au Lohn ») |
| 4 | Stundenprüfung mit den Mitarbeitern | Personal & Lohn | paie | Lohn/Personalwesen | = Personal & Lohn | 1 | Lohn : reste où elle est (règle « ce qui va au Lohn reste au Lohn ») |
| 5 | Lohnabrechnung erstellen und Monatsabschluss schließen | Personal & Lohn | paie | Lohn/Personalwesen | = Personal & Lohn | 1 | Lohn : reste où elle est (règle « ce qui va au Lohn reste au Lohn ») |
| 6 | Kontoführung: Lohnzahlungen anweisen und abgleichen | Buchhaltung & Digitalisierung | paie | Lohn/Personalwesen | = Buchhaltung & Digitalisierung | 1 | Lohn : reste où elle est (règle « ce qui va au Lohn reste au Lohn ») |
| 7 | Steuerberater: Lohnjournal übermitteln | Steuer & Rechnungsprüfung | paie | Lohn/Personalwesen | = Steuer & Rechnungsprüfung | 1 | Lohn : reste où elle est (règle « ce qui va au Lohn reste au Lohn ») |

**nachtrag** (classe Ablauf : kunde ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Mehrleistung auf der Baustelle melden (Menge, Fotos, LN) | Einsatzleitung | kunde | Terrain : Aufmaß/Mehrleistung | = Einsatzleitung | 3 | la prestation supplémentaire se constate sur place (quantités, photos) ; « B » du rapport Q-R non retenu |
| 2 | Nachträge erfassen und prüfen | Rechnungswesen | kunde | Projekt/Kalkulation | = Rechnungswesen | 3 | le métier correspond à la fonction : reste |
| 3 | Brücke Einsatzleitung–Rechnungswesen: LN und Nachweise der Mehrleistung beifügen | LN & Ausgangsrechnung | kunde | Fakturierung | = LN & Ausgangsrechnung | 3 | le métier correspond à la fonction : reste |
| 4 | Nachtrag beim Kunden einreichen und der Geschäftsführung zur Entscheidung vorlegen | Rechnungswesen | kunde | Projekt/Kalkulation | = Rechnungswesen | 3 | le métier correspond à la fonction : reste |
| 5 | Verfolgung Nachträge: Entscheidung nachhalten und abrechnen | Rechnungswesen | kunde | Projekt/Kalkulation | = Rechnungswesen | 3 | le métier correspond à la fonction : reste |
| 6 | Ausgangsrechnungs-Tabelle pflegen | Rechnung & Unterkunft | kunde | Fakturierung | = Rechnung & Unterkunft | 3 | le métier correspond à la fonction : reste |
| 7 | Nachtragsrechnung in Lexoffice zuordnen | Buchhaltung & Digitalisierung | kunde | Buchhaltung (Buchung/Zahlung) | = Buchhaltung & Digitalisierung | 3 | le métier correspond à la fonction : reste |

**nachweis_ablauf** (classe Ablauf : plan ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Ablauf von Nachweisen überwachen: Dokument beim Mitarbeiter anfordern | Verwaltung & Versicherungen | person | Personalverwaltung | = Verwaltung & Versicherungen | 3 | le métier correspond à la fonction : reste |
| 2 | Betroffene Schichten bis zur Erneuerung absichern | Einsatzleitung | plan | Einsatzplanung | = Einsatzleitung | 3 | couvrir les postes : planification |
| 3 | Eingereichtes Dokument prüfen und freigeben | Verwaltung & Versicherungen | person | Personalverwaltung | = Verwaltung & Versicherungen | 3 | le métier correspond à la fonction : reste |
| 4 | Nachweis für Audit und Ecota ablegen | QM & Nachhaltigkeit | frei | QM | = QM & Nachhaltigkeit | 3 | le métier correspond à la fonction : reste |

**neue_baustelle** (classe Ablauf : kunde ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Angebot erstellen, Machbarkeit prüfen und Auftrag bestätigen | Rechnungswesen | kunde | Projekt/Kalkulation | = Rechnungswesen | 3 | le métier correspond à la fonction : reste |
| 2 | Sicherungspläne erstellen und Baustelle koordinieren | Sicherung & Baustellenkoordination | frei | Sicherung | = Sicherung & Baustellenkoordination | 3 | le métier correspond à la fonction : reste |
| 3 | Fahrzeugbedarf der neuen Baustelle decken | Fuhrpark: Fahrzeugübergabe & Schäden | plan | Fuhrpark | = Fuhrpark: Fahrzeugübergabe & Schäden | 3 | le métier correspond à la fonction : reste |
| 4 | Unterkunftsbedarf der neuen Baustelle prüfen und Unterkünfte buchen | Rechnung & Unterkunft | geld | Unterkunft | = Rechnung & Unterkunft | 1 | le métier correspond à la fonction : reste |
| 5 | Baustellencheckliste und Qualitätsvorgaben prüfen | QM & Nachhaltigkeit | frei | Sicherung | = QM & Nachhaltigkeit | 3 | le métier correspond à la fonction : reste |
| 6 | Baustellenstart bestätigen und Baustelle verfolgen | Einsatzleitung | kunde | Terrain : Baustellenstart | = Einsatzleitung | 3 | démarrage et suivi du chantier (Aufgabe 4 de l'EL) |

**neueinstellung** (classe Ablauf : paie ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Personalwesen: Vertrag erstellen | Personal & Lohn | person | Lohn/Personalwesen | = Personal & Lohn | 1 | Lohn : reste où elle est (règle « ce qui va au Lohn reste au Lohn ») |
| 2 | Stammdaten anlegen und Sozialversicherung anmelden | Verwaltung & Versicherungen | paie | Personalverwaltung | = Verwaltung & Versicherungen | 1 | Lohn : reste où elle est (règle « ce qui va au Lohn reste au Lohn ») |
| 3 | PSA & Materialbestellung: PSA bestellen | Personal & Lohn | geld | Material (PSA) – Lohn-Aufgabe 6 | = Personal & Lohn | 1 | Lohn : reste où elle est (règle « ce qui va au Lohn reste au Lohn ») |
| 4 | PSA und Arbeitsmaterial ausgeben | Materialvorbereitung & Baustellenlogistik | frei | Material/Lager | = Materialvorbereitung & Baustellenlogistik | 3 | le métier correspond à la fonction : reste |
| 5 | Unterkunft organisieren, falls nötig | Rechnung & Unterkunft | geld | Unterkunft | = Rechnung & Unterkunft | 1 | le métier correspond à la fonction : reste |

**nichtkonformitaet** (classe Ablauf : kunde ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Nichtkonformitäten bewerten und Maßnahmen festlegen | QM & Nachhaltigkeit | frei | QM | = QM & Nachhaltigkeit | 3 | le métier correspond à la fonction : reste |
| 2 | Maßnahme auf der Baustelle umsetzen und melden | Einsatzleitung | frei | Terrain : Maßnahme | = Einsatzleitung | 3 | appliquer la mesure sur le chantier ; la Sicherung en contrôle l'efficacité (étape 3) : pas d'auto-contrôle |
| 3 | Baustellencheck: Wirksamkeit der Maßnahme prüfen | Sicherung & Baustellenkoordination | frei | Sicherung | = Sicherung & Baustellenkoordination | 3 | le métier correspond à la fonction : reste |
| 4 | Nichtkonformität zum Abschluss vorlegen und dokumentieren | QM & Nachhaltigkeit | frei | Personalverwaltung | = QM & Nachhaltigkeit | 3 | le métier correspond à la fonction : reste |

**problem_baustelle** (classe Ablauf : frei ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Problemmeldung des Mitarbeiters aufnehmen und klären | Einsatzleitung | frei | Terrain : Erstkontakt | = Einsatzleitung | 3 | premier contact, délai 0 : terrain |
| 2 | Baustelle koordinieren: vor Ort klären und Sicherung anpassen | Sicherung & Baustellenkoordination | frei | Sicherung | = Sicherung & Baustellenkoordination | 3 | le métier correspond à la fonction : reste |
| 3 | Lösung umsetzen und dem Mitarbeiter antworten | Einsatzleitung | person | Terrain/Team | = Einsatzleitung | 3 | solution sur place et réponse au salarié : terrain / équipe |

**projekt_controlling** (classe Ablauf : paie ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Projekt-Budget und Soll/Ist pflegen | Rechnungswesen | geld | Projekt/Kalkulation | = Rechnungswesen | 1 | le métier correspond à la fonction : reste |
| 2 | Ist-Stunden und Einsätze je Projekt bestätigen | Einsatzleitung | paie | Lohn/Personalwesen | = Einsatzleitung | 1 | LOHN (heures réelles) : reste inchangée (niveau 1) |
| 3 | Kosten- und Erlös-Zuordnung je Baustelle prüfen | Buchhaltung & Digitalisierung | geld | Buchhaltung (Buchung/Zahlung) | = Buchhaltung & Digitalisierung | 1 | le métier correspond à la fonction : reste |
| 4 | Abweichungen Soll/Ist und mögliche Nachträge erkennen | Rechnungswesen | kunde | Projekt/Kalkulation | = Rechnungswesen | 3 | le métier correspond à la fonction : reste |
| 5 | Statistik: Rentabilität an die Geschäftsführung berichten | Buchhaltung & Digitalisierung | geld | Statistik | = Buchhaltung & Digitalisierung | 1 | le métier correspond à la fonction : reste |

**prozess_verbesserung** (classe Ablauf : frei ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Prozessautomatisierung: Verbesserung beschreiben | QM & Nachhaltigkeit | frei | QM | = QM & Nachhaltigkeit | 3 | le métier correspond à la fonction : reste |
| 2 | Optimierung der App und der Excel-Tabellen umsetzen (Verwaltungs-Cockpit) | Buchhaltung & Digitalisierung | frei | App/Tabellen | = Buchhaltung & Digitalisierung | 3 | le métier correspond à la fonction : reste |
| 3 | QM-Freigabe der Vorlagen, neuen Ablauf einführen und alle Beteiligten schulen | QM & Nachhaltigkeit | signatur | QM | = QM & Nachhaltigkeit | 3 | le métier correspond à la fonction : reste |

**qualitaet_baustelle** (classe Ablauf : person ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Baustellencheck planen (Ecota, Nachhaltigkeit) | QM & Nachhaltigkeit | frei | Sicherung | = QM & Nachhaltigkeit | 3 | le métier correspond à la fonction : reste |
| 2 | Baustellencheck mit der Baustellencheckliste durchführen | Sicherung & Baustellenkoordination | frei | Sicherung | = Sicherung & Baustellenkoordination | 3 | le métier correspond à la fonction : reste |
| 3 | Mängel aus dem Baustellencheck beheben | Einsatzleitung | frei | Terrain : Mängel beheben | = Einsatzleitung | 3 | corriger les défauts = terrain ; la Sicherung contrôle (étape 2) : pas d'auto-contrôle |
| 4 | Schulungsnachweise der Mitarbeiter prüfen | Verwaltung & Versicherungen | person | Personalverwaltung | = Verwaltung & Versicherungen | 3 | le métier correspond à la fonction : reste |
| 5 | Ergebnis dokumentieren und Ecota-Zertifikat pflegen | QM & Nachhaltigkeit | frei | Personalverwaltung | = QM & Nachhaltigkeit | 3 | le métier correspond à la fonction : reste |

**rechnung_verfolgung** (classe Ablauf : kunde ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Verfolgung Ausgangsrechnungen: offene Posten feststellen | Buchhaltung & Digitalisierung | kunde | Fakturierung | = Buchhaltung & Digitalisierung | 3 | le métier correspond à la fonction : reste |
| 2 | Ansprechpartner: Kunden wegen der offenen Rechnung kontaktieren | Rechnungswesen | kunde | Fakturierung | = Rechnungswesen | 3 | le métier correspond à la fonction : reste |
| 3 | Brücke Einsatzleitung–Rechnungswesen: fehlende LN oder Unterschrift nachreichen | LN & Ausgangsrechnung | signatur | Fakturierung | = LN & Ausgangsrechnung | 3 | le métier correspond à la fonction : reste |
| 4 | Zahlung erfassen oder Mahnung vorbereiten und berichten | Buchhaltung & Digitalisierung | kunde | Buchhaltung (Buchung/Zahlung) | = Buchhaltung & Digitalisierung | 3 | le métier correspond à la fonction : reste |

**schicht_tausch** (classe Ablauf : plan ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Tausch prüfen (Qualifikation, Fahrzeug, Unterkunft) und im Plan umsetzen | Einsatzleitung | plan | Einsatzplanung | = Einsatzleitung | 3 | échange de postes dans le plan : planification |
| 2 | Fahrzeugzuordnung nach dem Tausch anpassen | Fuhrpark: Fahrzeugübergabe & Schäden | plan | Fuhrpark | = Fuhrpark: Fahrzeugübergabe & Schäden | 3 | le métier correspond à la fonction : reste |
| 3 | Belegung der Unterkunft nach dem Tausch anpassen | Rechnung & Unterkunft | plan | Unterkunft | = Rechnung & Unterkunft | 3 | le métier correspond à la fonction : reste |
| 4 | Schichtverfolgung und LN-Zuordnung nach dem Tausch anpassen | LN & Ausgangsrechnung | plan | LN/Leistungsnachweis | = LN & Ausgangsrechnung | 3 | le métier correspond à la fonction : reste |

**sicherungsplan** (classe Ablauf : signatur ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Sicherungspläne erstellen und das Dossier zur Prüfung geben | Sicherung & Baustellenkoordination | kunde | Sicherung | = Sicherung & Baustellenkoordination | 3 | le métier correspond à la fonction : reste |
| 2 | Planprüfung der Sicherungspläne (Vier-Augen) | Einsatzleitung | signatur | Vier-Augen Sicherung | = Einsatzleitung | 3 | contrôle à quatre yeux (Aufgabe 10 de l'EL) ; la Sicherung est l'auteur, elle ne peut pas se contrôler |
| 3 | Betra-Antrag stellen und verfolgen | Sicherung & Baustellenkoordination | unumkehrbar | Sicherung | = Sicherung & Baustellenkoordination | 3 | le métier correspond à la fonction : reste |
| 4 | Einweisung der Mitarbeiter für die Baustelle vorbereiten | Einsatzleitung | frei | Sicherung (Einweisung) | → **Sicherung & Baustellenkoordination** | 3 | l'auteur du Sicherungsplan prépare l'instruction ; l'EL garde le contrôle à quatre yeux (étape 2) |
| 5 | Geprüften Sicherungsplan im Nachweis-Paket ablegen | QM & Nachhaltigkeit | frei | Sicherung | = QM & Nachhaltigkeit | 3 | le métier correspond à la fonction : reste |

**storno_ausgangsrechnung** (classe Ablauf : kunde ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Storno prüfen und erstellen | Rechnungswesen | kunde | Fakturierung | = Rechnungswesen | 3 | le métier correspond à la fonction : reste |
| 2 | Bearbeitung Storno in der Ausgangsrechnungs-Tabelle | Rechnung & Unterkunft | kunde | Fakturierung | = Rechnung & Unterkunft | 3 | le métier correspond à la fonction : reste |
| 3 | LN und Einsatztabelle anpassen | LN & Ausgangsrechnung | kunde | Einsatzplanung | = LN & Ausgangsrechnung | 3 | le métier correspond à la fonction : reste |
| 4 | Korrigierte Rechnung vorbereiten, schreiben und in der Ausgangsrechnungs-Tabelle eintragen | Rechnung & Unterkunft | kunde | Fakturierung | = Rechnung & Unterkunft | 3 | le métier correspond à la fonction : reste |
| 5 | Storno in Lexoffice zuordnen | Buchhaltung & Digitalisierung | kunde | Buchhaltung (Buchung/Zahlung) | = Buchhaltung & Digitalisierung | 3 | le métier correspond à la fonction : reste |
| 6 | Steuerberater informieren | Steuer & Rechnungsprüfung | geld | Steuer/Abschluss | = Steuer & Rechnungsprüfung | 1 | le métier correspond à la fonction : reste |

**strafzettel** (classe Ablauf : paie ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Strafzettelbrief scannen und erfassen | Verwaltung & Versicherungen | geld | Personalverwaltung (Post/Bußgeld) | = Verwaltung & Versicherungen | 1 | le métier correspond à la fonction : reste |
| 2 | Fahrer zur Tatzeit aus Zuordnung und Protokollen ermitteln | Fuhrpark: Fahrzeugübergabe & Schäden | person | LN/Leistungsnachweis | = Fuhrpark: Fahrzeugübergabe & Schäden | 3 | le métier correspond à la fonction : reste |
| 3 | Fahrer am Tattag in der Einsatztabelle bestätigen | Einsatzleitung | person | Einsatz-Wissen (Bestätigung vor Abzug) | = Einsatzleitung | 3 | confirmation indépendante du conducteur avant une retenue sur salaire (le Fuhrpark l'identifie à l'étape 2 : quatre yeux) |
| 4 | Anhörungsbogen beantworten | Verwaltung & Versicherungen | signatur | Personalverwaltung | = Verwaltung & Versicherungen | 3 | le métier correspond à la fonction : reste |
| 5 | Lohnabzüge prüfen: Bußgeld erstatten oder abziehen | Personal & Lohn | paie | Lohn/Personalwesen | = Personal & Lohn | 1 | Lohn : reste où elle est (règle « ce qui va au Lohn reste au Lohn ») |
| 6 | Zahlung erfassen | Buchhaltung & Digitalisierung | geld | Buchhaltung (Buchung/Zahlung) | = Buchhaltung & Digitalisierung | 1 | le métier correspond à la fonction : reste |

**tank_beleg_fehlt** (classe Ablauf : paie ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Fehlenden Tankbeleg beim Mitarbeiter anmahnen | Tank & Leistungsnachweise | geld | Tank | = Tank & Leistungsnachweise | 1 | le métier correspond à la fonction : reste |
| 2 | Fahrten und Einsatz am Tanktag bestätigen | Einsatzleitung | geld | Einsatz-Wissen (Bestätigung vor Abzug) | = Einsatzleitung | 1 | confirmation indépendante avant une retenue carburant (argent, niveau 1) |
| 3 | Belegverlust erfassen oder Rückzahlung und Lohnabzug vorschlagen | Tank & Leistungsnachweise | paie | Lohn/Personalwesen | = Tank & Leistungsnachweise | 1 | Lohn : reste où elle est (règle « ce qui va au Lohn reste au Lohn ») |
| 4 | Lohnabzüge prüfen: vorgeschlagenen Tank-Abzug entscheiden | Personal & Lohn | paie | Lohn/Personalwesen | = Personal & Lohn | 1 | Lohn : reste où elle est (règle « ce qui va au Lohn reste au Lohn ») |
| 5 | Rückzahlung oder Abzug in der Kontoführung abgleichen | Buchhaltung & Digitalisierung | geld | Buchhaltung (Buchung/Zahlung) | = Buchhaltung & Digitalisierung | 1 | le métier correspond à la fonction : reste |

**tank_kontrolle** (classe Ablauf : plan ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Tankverlauf und Verbrauch je Fahrzeug kontrollieren | Tank & Leistungsnachweise | geld | Tank | = Tank & Leistungsnachweise | 1 | le métier correspond à la fonction : reste |
| 2 | Kilometerstände der Übergabeprotokolle abgleichen | Fuhrpark: Fahrzeugübergabe & Schäden | geld | Tankkontrolle | → **Tank & Leistungsnachweise** | 1 | le contrôle de consommation est le métier de Tank & LN (Aufgabe 2), qui fait déjà les étapes 1 et 3 : étapes 1 à 3 d'une seule main ; allège le Fuhrpark |
| 3 | Tankgeld oder Unterkunft: Fahrtkosten mit der Einsatzleitung abwägen | Tank & Leistungsnachweise | geld | Tank | = Tank & Leistungsnachweise | 1 | le métier correspond à la fonction : reste |
| 4 | Einsatzplanung nach den Fahrtkosten anpassen | Einsatzleitung | plan | Einsatzplanung | = Einsatzleitung | 3 | adapter le planning : décision de planification |
| 5 | Statistik: Tankkosten je Baustelle prüfen | Buchhaltung & Digitalisierung | geld | Buchhaltung (Buchung/Zahlung) | = Buchhaltung & Digitalisierung | 1 | le métier correspond à la fonction : reste |

**tankbeleg** (classe Ablauf : geld ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Tankanfragen der Mitarbeiter prüfen und freigeben | Tank & Leistungsnachweise | geld | Tank | = Tank & Leistungsnachweise | 1 | le métier correspond à la fonction : reste |
| 2 | Tankbeleg prüfen (Betrag, OCR, Doppelbeleg) und für Lexoffice bereitstellen | Tank & Leistungsnachweise | geld | Buchhaltung (Buchung/Zahlung) | = Tank & Leistungsnachweise | 1 | le métier correspond à la fonction : reste |
| 3 | Tankrechnung in Lexoffice zuordnen | Bilanz & Eingangsrechnungen | geld | Buchhaltung (Buchung/Zahlung) | = Bilanz & Eingangsrechnungen | 1 | le métier correspond à la fonction : reste |
| 4 | Kontoführung: Zahlung abgleichen | Buchhaltung & Digitalisierung | geld | Buchhaltung (Buchung/Zahlung) | = Buchhaltung & Digitalisierung | 1 | le métier correspond à la fonction : reste |

**unterkunft** (classe Ablauf : plan ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Bedarf melden: Baustelle, Zeitraum, Anzahl Personen | Einsatzleitung | frei | Einsatzplanung (Bedarf) | = Einsatzleitung | 3 | le besoin (chantier, période, nombre) sort du planning ; étape 1 |
| 2 | Tankgeld oder Unterkunft: Fahrtkosten abwägen | Tank & Leistungsnachweise | geld | Tank | = Tank & Leistungsnachweise | 1 | le métier correspond à la fonction : reste |
| 3 | Unterkünfte suchen und buchen | Rechnung & Unterkunft | geld | Unterkunft (Buchung) | = Rechnung & Unterkunft | 1 | le métier correspond à la fonction : reste |
| 4 | Mietverträge, Kaution und Unterlagen ablegen | Rechnung & Unterkunft | signatur | Unterkunft | = Rechnung & Unterkunft | 3 | le métier correspond à la fonction : reste |
| 5 | Mitarbeiter einer Unterkunft zuweisen (Belegung) | Rechnung & Unterkunft | plan | Unterkunft | = Rechnung & Unterkunft | 3 | le métier correspond à la fonction : reste |
| 6 | Mitarbeitern die Unterkunft mitteilen | Einsatzleitung | plan | Unterkunft (Belegung) | → **Rechnung & Unterkunft** | 3 | Rechnung & Unterkunft envoie déjà l'adresse dans unterkunft_einzug#2 et attribue les lits à l'étape 5 |
| 7 | Rechnung der Unterkunft in Lexoffice zuordnen | Bilanz & Eingangsrechnungen | geld | Buchhaltung (Buchung/Zahlung) | = Bilanz & Eingangsrechnungen | 1 | le métier correspond à la fonction : reste |
| 8 | Zahlung erfassen | Buchhaltung & Digitalisierung | geld | Buchhaltung (Buchung/Zahlung) | = Buchhaltung & Digitalisierung | 1 | le métier correspond à la fonction : reste |

**unterkunft_auszug** (classe Ablauf : plan ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Belegung beenden, Auszug terminieren und Leerstand prüfen | Rechnung & Unterkunft | plan | Unterkunft | = Rechnung & Unterkunft | 3 | le métier correspond à la fonction : reste |
| 2 | Auszug, Schlüssel und Schäden abwickeln | Rechnung & Unterkunft | geld | LN/Leistungsnachweis | = Rechnung & Unterkunft | 1 | le métier correspond à la fonction : reste |
| 3 | Unterkunft: Kündigung des Mietvertrags und Rückzahlung der Kaution | Rechnung & Unterkunft | signatur | Lohn/Personalwesen | = Rechnung & Unterkunft | 3 | le métier correspond à la fonction : reste |
| 4 | Schlussrechnung der Unterkunft in Lexoffice zuordnen | Bilanz & Eingangsrechnungen | geld | Buchhaltung (Buchung/Zahlung) | = Bilanz & Eingangsrechnungen | 1 | le métier correspond à la fonction : reste |
| 5 | Kaution und Zahlungen in der Kontoführung abgleichen | Buchhaltung & Digitalisierung | geld | Buchhaltung (Buchung/Zahlung) | = Buchhaltung & Digitalisierung | 1 | le métier correspond à la fonction : reste |

**unterkunft_einzug** (classe Ablauf : plan ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Freies Bett suchen und Mitarbeiter zuweisen (Belegung) | Rechnung & Unterkunft | plan | Unterkunft | = Rechnung & Unterkunft | 3 | le métier correspond à la fonction : reste |
| 2 | Adresse, Schlüssel und Hausregeln an den Mitarbeiter senden | Rechnung & Unterkunft | frei | LN/Leistungsnachweis | = Rechnung & Unterkunft | 3 | le métier correspond à la fonction : reste |
| 3 | Fahrgemeinschaft ab der Unterkunft einteilen | Einsatzleitung | plan | Fuhrpark | → **Fuhrpark: Fahrzeugübergabe & Schäden** | 3 | covoiturage = véhicule + conducteur ; suit P3 |

**unterkunft_problem** (classe Ablauf : paie ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Probleme in der Unterkunft bearbeiten: Meldung übernehmen und mit dem Vermieter klären | Rechnung & Unterkunft | frei | Unterkunft | = Rechnung & Unterkunft | 3 | le métier correspond à la fonction : reste |
| 2 | Einsatz der betroffenen Mitarbeiter prüfen | Einsatzleitung | plan | Einsatzplanung | = Einsatzleitung | 3 | vérifier l'Einsatz des salariés touchés : planification |
| 3 | Schaden oder Mangel dokumentieren | Verwaltung & Versicherungen | frei | Personalverwaltung | = Verwaltung & Versicherungen | 3 | le métier correspond à la fonction : reste |
| 4 | Problem erledigen und dem Mitarbeiter antworten | Rechnung & Unterkunft | frei | Unterkunft | = Rechnung & Unterkunft | 3 | le métier correspond à la fonction : reste |
| 5 | Lohnabzüge prüfen: Kostenbeteiligung bei verursachtem Schaden | Personal & Lohn | paie | Lohn/Personalwesen | = Personal & Lohn | 1 | Lohn : reste où elle est (règle « ce qui va au Lohn reste au Lohn ») |

**unterweisung_schulung** (classe Ablauf : plan ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Schulungsbedarf feststellen (Ecota, Nachhaltigkeit) | QM & Nachhaltigkeit | frei | QM | = QM & Nachhaltigkeit | 3 | le métier correspond à la fonction : reste |
| 2 | Unterweisungen und Schulungen planen und ankündigen | Verwaltung & Versicherungen | plan | Personalverwaltung | = Verwaltung & Versicherungen | 3 | le métier correspond à la fonction : reste |
| 3 | Teilnehmer in der Einsatzplanung freistellen | Einsatzleitung | plan | Einsatzplanung | = Einsatzleitung | 3 | libérer les participants dans le planning : planification |
| 4 | Teilnahme und Zertifikat in der Personalakte ablegen | Verwaltung & Versicherungen | person | Personalverwaltung | = Verwaltung & Versicherungen | 3 | le métier correspond à la fonction : reste |
| 5 | Wirksamkeit dokumentieren und Ecota-Nachweis pflegen | QM & Nachhaltigkeit | frei | Personalverwaltung | = QM & Nachhaltigkeit | 3 | le métier correspond à la fonction : reste |

**urlaub_antrag** (classe Ablauf : paie ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Anträge der Mitarbeiter bearbeiten: Urlaubsantrag prüfen und zur Entscheidung vorlegen | Verwaltung & Versicherungen | paie | Lohn/Personalwesen | = Verwaltung & Versicherungen | 1 | Lohn : reste où elle est (règle « ce qui va au Lohn reste au Lohn ») |
| 2 | Urlaub mit dem Wochenplan abgleichen und Ersatz einplanen | Einsatzleitung | paie | Lohn/Personalwesen | = Einsatzleitung | 1 | Ablauf paie, étape classée paie : reste inchangée (niveau 1) |
| 3 | Entscheidung im Antrag eintragen und den Mitarbeiter informieren | Verwaltung & Versicherungen | paie | Personalverwaltung (Antrag) | = Verwaltung & Versicherungen | 1 | Lohn : reste où elle est (règle « ce qui va au Lohn reste au Lohn ») |
| 4 | Urlaub für die Lohnabrechnung vermerken | Personal & Lohn | paie | Lohn/Personalwesen | = Personal & Lohn | 1 | Lohn : reste où elle est (règle « ce qui va au Lohn reste au Lohn ») |

**ust_bwa** (classe Ablauf : geld ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Tankbelege des Monats für Lexoffice bereitstellen | Tank & Leistungsnachweise | geld | Buchhaltung (Buchung/Zahlung) | = Tank & Leistungsnachweise | 1 | le métier correspond à la fonction : reste |
| 2 | Eingangsrechnungen des Monats vollständig zuordnen und Umsatzsteuer-Voranmeldung vorprüfen | Bilanz & Eingangsrechnungen | geld | Steuer/Abschluss | = Bilanz & Eingangsrechnungen | 1 | le métier correspond à la fonction : reste |
| 3 | Ausgangsrechnungen des Monats in Lexoffice zuordnen | Buchhaltung & Digitalisierung | geld | Buchhaltung (Buchung/Zahlung) | = Buchhaltung & Digitalisierung | 1 | le métier correspond à la fonction : reste |
| 4 | Prüfung der Umsatzsteuer-Voranmeldung und BWA anfordern | Steuer & Rechnungsprüfung | geld | Steuer/Abschluss | = Steuer & Rechnungsprüfung | 1 | le métier correspond à la fonction : reste |

**vorschuss** (classe Ablauf : paie ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Vorschussanträge bearbeiten: prüfen und entscheiden | Personal & Lohn | paie | Lohn/Personalwesen | = Personal & Lohn | 1 | Lohn : reste où elle est (règle « ce qui va au Lohn reste au Lohn ») |
| 2 | Kontoführung: Vorschuss auszahlen und erfassen | Buchhaltung & Digitalisierung | paie | Lohn/Personalwesen | = Buchhaltung & Digitalisierung | 1 | Lohn : reste où elle est (règle « ce qui va au Lohn reste au Lohn ») |
| 3 | Vorschuss in der Lohnabrechnung verrechnen | Personal & Lohn | paie | Lohn/Personalwesen | = Personal & Lohn | 1 | Lohn : reste où elle est (règle « ce qui va au Lohn reste au Lohn ») |

**wochenplan_bestaetigung** (classe Ablauf : plan ; modèle prod 28.11)

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Wochenplan senden und Bestätigungen nachhalten (Absagen, offene Antworten) | Einsatzleitung | plan | Einsatzplanung | = Einsatzleitung | 3 | Wochenplan (Aufgabe 7 de l'EL), étape 1 |
| 2 | Fahrzeugbedarf aus dem Wochenplan decken (Spalte Auto) | Fuhrpark: Fahrzeugübergabe & Schäden | plan | Fuhrpark | = Fuhrpark: Fahrzeugübergabe & Schäden | 3 | le métier correspond à la fonction : reste |
| 3 | Unterkunftsbedarf aus dem Wochenplan prüfen und Mitarbeiter zuweisen | Rechnung & Unterkunft | plan | Unterkunft | = Rechnung & Unterkunft | 3 | le métier correspond à la fonction : reste |
| 4 | Materialvorbereitung der Woche je Baustelle | Lager & Fuhrpark | frei | Materialvorbereitung | → **Materialvorbereitung & Baustellenlogistik** | 3 | la préparation du matériel est le nom même de la Materiallogistik (Aufgabe 1) ; doublon chez Lager & Fuhrpark |
| 5 | Schichtverfolgung: jeden Morgen Anruf und Ankunft prüfen | LN & Ausgangsrechnung | plan | LN/Leistungsnachweis | = LN & Ausgangsrechnung | 3 | le métier correspond à la fonction : reste |

**ausschreibung_angebot** (classe Ablauf : kunde ; Q-E (nouveau))

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Vergabeportale und Ausschreibungen sichten: Vergabeunterlagen anfordern, Fristen erfassen, Teilnahme vorschlagen | Ausschreibungen & Qualitätsmanagement | kunde | Ausschreibung | = Ausschreibungen & Qualitätsmanagement | 3 | le métier correspond à la fonction : reste |
| 2 | Machbarkeit neuer Aufträge prüfen (Personal, Fahrzeuge, Zeitraum der Ausschreibung) | Rechnungswesen | kunde | Projekt/Kalkulation | = Rechnungswesen | 3 | le métier correspond à la fonction : reste |
| 3 | Sicherungspläne erstellen: Sicherungskonzept für das Angebot skizzieren | Sicherung & Baustellenkoordination | kunde | Projekt/Kalkulation | = Sicherung & Baustellenkoordination | 3 | le métier correspond à la fonction : reste |
| 4 | Angebot erstellen: Leistungsverzeichnis kalkulieren und Preise festlegen | Rechnungswesen | kunde | Projekt/Kalkulation | = Rechnungswesen | 3 | le métier correspond à la fonction : reste |
| 5 | Kontrolle der Einhaltung interner Vorgaben und Kundenanforderungen: Nachweise beifügen, zur Freigabe vorlegen | Ausschreibungen & Qualitätsmanagement | kunde | Ausschreibung/Kundenanforderungen | = Ausschreibungen & Qualitätsmanagement | 3 | le métier correspond à la fonction : reste |
| 6 | Angebotsunterlagen zusammenstellen und Abgabefristen überwachen: Angebot nach Freigabe der GF fristgerecht abgeben | Ausschreibungen & Qualitätsmanagement | kunde | Ausschreibung | = Ausschreibungen & Qualitätsmanagement | 3 | le métier correspond à la fonction : reste |

**qm_jahresbewertung** (classe Ablauf : frei ; Q-E (nouveau))

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Jährliche QM-Bewertung (Management-Review): Kennzahlen sammeln (Nichtkonformitäten, Audits, Reklamationen) | Ausschreibungen & Qualitätsmanagement | frei | QM-Bewertung | = Ausschreibungen & Qualitätsmanagement | 3 | le métier correspond à la fonction : reste |
| 2 | Nichtkonformitäten bewerten und Maßnahmen verfolgen: Jahresauswertung und offene Maßnahmen liefern | QM & Nachhaltigkeit | frei | QM | = QM & Nachhaltigkeit | 3 | le métier correspond à la fonction : reste |
| 3 | Umsetzung von Qualitätsverbesserungsmaßnahmen: Ziele und Maßnahmen der Geschäftsführung vorschlagen | Ausschreibungen & Qualitätsmanagement | frei | QM-Bewertung | = Ausschreibungen & Qualitätsmanagement | 3 | le métier correspond à la fonction : reste |
| 4 | QM-Freigabe der Vorlagen: beschlossene Änderungen freigeben und Beteiligte informieren | QM & Nachhaltigkeit | signatur | QM | = QM & Nachhaltigkeit | 3 | le métier correspond à la fonction : reste |

**steuer_finanzamt** (classe Ablauf : geld ; Q-E (nouveau))

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Steuerbescheide prüfen und Einspruchsfristen überwachen: Schreiben des Finanzamts aufnehmen, Frist erfassen | Projektmanagement, Altlasten & Steuern | geld | Steuer/Abschluss | = Projektmanagement, Altlasten & Steuern | 1 | le métier correspond à la fonction : reste |
| 2 | Steuerberater — allgemeine Fragen: Buchungsunterlagen zum Bescheid bereitstellen | Buchhaltung & Digitalisierung | geld | Steuer/Abschluss | = Buchhaltung & Digitalisierung | 1 | le métier correspond à la fonction : reste |
| 3 | Steuerangelegenheiten – Kommunikation mit Finanzamt und Steuerberater: Bescheid prüfen, Vorschlag an die GF | Projektmanagement, Altlasten & Steuern | geld | Steuer/Abschluss | = Projektmanagement, Altlasten & Steuern | 1 | le métier correspond à la fonction : reste |
| 4 | Steuerbescheide prüfen und Einspruchsfristen überwachen: Entscheidung umsetzen (Einspruch oder Zahlung) | Projektmanagement, Altlasten & Steuern | geld | Steuer/Abschluss | = Projektmanagement, Altlasten & Steuern | 1 | le métier correspond à la fonction : reste |
| 5 | Kontoführung: Steuerzahlung erfassen und abgleichen | Buchhaltung & Digitalisierung | geld | Steuer/Abschluss | = Buchhaltung & Digitalisierung | 1 | le métier correspond à la fonction : reste |

**altfall_klaerung** (classe Ablauf : unumkehrbar ; Q-E (nouveau))

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Altfälle-Liste führen und nachverfolgen: Altfall aufnehmen, Unterlagen sammeln und Ursache klären | Projektmanagement, Altlasten & Steuern | frei | Altfälle | = Projektmanagement, Altlasten & Steuern | 3 | le métier correspond à la fonction : reste |
| 2 | Erarbeitung und Umsetzung von Lösungsmaßnahmen: Lösung der Geschäftsführung zur Entscheidung vorlegen | Projektmanagement, Altlasten & Steuern | frei | Altfälle | = Projektmanagement, Altlasten & Steuern | 3 | le métier correspond à la fonction : reste |
| 3 | Erarbeitung und Umsetzung von Lösungsmaßnahmen: beschlossene Maßnahme umsetzen und Altfall abschließen | Projektmanagement, Altlasten & Steuern | unumkehrbar | Altfälle | = Projektmanagement, Altlasten & Steuern | 3 | le métier correspond à la fonction : reste |

**projekt_wochenstatus** (classe Ablauf : kunde ; Q-E (nouveau))

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 1 | Koordination und Überwachung der Projektabwicklung: Wochenstand erheben (Termine, Mengen, offene Punkte) | Projektmanagement, Altlasten & Steuern | frei | Projektleitung | = Projektmanagement, Altlasten & Steuern | 3 | le métier correspond à la fonction : reste |
| 2 | Projekt-Budget und Soll/Ist pflegen: Stand des Projekts liefern | Rechnungswesen | geld | Projekt/Kalkulation | = Rechnungswesen | 1 | le métier correspond à la fonction : reste |
| 3 | Projekt-Statusbericht an die Geschäftsführung: Risiken und mögliche Nachträge benennen | Projektmanagement, Altlasten & Steuern | kunde | Projektleitung | = Projektmanagement, Altlasten & Steuern | 3 | le métier correspond à la fonction : reste |

**neue_baustelle** (classe Ablauf : kunde ; Q-E (ajout X))

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 7 | Kontrolle der Einhaltung interner Vorgaben und Kundenanforderungen: Erstkontrolle nach dem Baustellenstart | Ausschreibungen & Qualitätsmanagement | kunde | QM/Kundenanforderungen | = Ausschreibungen & Qualitätsmanagement | 3 | le métier correspond à la fonction : reste |

**jahresabschluss** (classe Ablauf : signatur ; Q-E (ajout X))

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 6 | Koordination der Umsatzsteuer, Körperschaftsteuer und Gewerbesteuer: Jahreserklärungen mit dem Steuerberater abstimmen | Projektmanagement, Altlasten & Steuern | geld | Steuer/Abschluss | = Projektmanagement, Altlasten & Steuern | 1 | le métier correspond à la fonction : reste |

**nichtkonformitaet** (classe Ablauf : kunde ; Q-E (ajout X))

| Nr | Étape | Fonction actuelle | Classe étape | Métier réel | Fonction proposée | Niveau | Raison |
|---:|---|---|---|---|---|---:|---|
| 5 | Kontrolle der Einhaltung interner Vorgaben und Kundenanforderungen: Kundenbezug prüfen, Meldung vorbereiten | Ausschreibungen & Qualitätsmanagement | kunde | QM/Kundenanforderungen | = Ausschreibungen & Qualitätsmanagement | 3 | le métier correspond à la fonction : reste |

## 7. Aufgaben

| Fonction (actuelle) | Pos. | Aufgabe | Proposition | Raison |
|---|---:|---|---|---|
| Einsatzleitung | 9 | Fahrgemeinschaften und Fahrzeuge je Baustelle einteilen | **déplacer → Fuhrpark: Fahrzeugübergabe & Schäden** | P3 : déplacer (pas partager : le partage n'existe pas au Stamm). Suit les 3 étapes de covoiturage et 3 étapes véhicule ; le signal fahrt_nach_planaenderung part avec elle (verdrahten : signal_umgezogen, voulu) |
| QM & Nachhaltigkeit | 4 | Materialbestellung | **déplacer → Lager & Fuhrpark** | commander est un métier du stock ; suit materialbestellung#2 et material_verlust#5 |
| Verwaltung & Versicherungen | 5 | Autoversicherung | **retirer (« Entfällt ab »)** | doublon : reste chez Lager & Fuhrpark (Aufgabe 5) ; suit fahrzeug#2 |
| Lager & Fuhrpark | 2 | Materialvorbereitung | **retirer (« Entfällt ab »)** | doublon : reste chez la Materiallogistik (Aufgabe 1) ; suit wochenplan_bestaetigung#4 |
| Lager & Fuhrpark | 3 | Ausgabe & Rücknahme Baustellen | **retirer (« Entfällt ab »)** | doublon : reste chez la Materiallogistik (Aufgabe 2) ; suit mietmaterial#3 |
| Materialvorbereitung & Baustellenlogistik | 3 | Lagerbestand verfolgen | **retirer (« Entfällt ab »)** | doublon : reste chez Lager & Fuhrpark (Aufgabe 1) ; suit materialbestellung#1 |
| Steuer & Rechnungsprüfung | 9 | Lexoffice – Zuordnung der Eingangsrechnungen · Tank usw.) | **retirer (« Entfällt ab »)** | doublon : toutes les étapes correspondantes sont portées par Bilanz & Eingangsrechnungen (Aufgabe 4) |
| Steuer & Rechnungsprüfung | 10 | Verwaltung der Partner in der Eingangsrechnungs-T. | **retirer (« Entfällt ab »)** | doublon : reste chez Bilanz & Eingangsrechnungen (Aufgabe 5), qui porte eingangsrechnung#1 |
| Rechnung & Unterkunft | 4 | Steuerberater — Rechnungen | **retirer (« Entfällt ab »)** — à vérifier | doublon : l'étape einsatz_zur_rechnung#8 est chez Steuer (Aufgabe 1) |
| Tank & Leistungsnachweise | 8 | Rechnung – Vorbereitung + Schreiben | à vérifier / préciser | aucune étape d'Ablauf ; les factures sont écrites par Rechnungswesen et Rechnung & Unterkunft. À garder seulement si Tank & LN écrit vraiment des factures |
| Tank & Leistungsnachweise | 10 | Bearbeitung Storno | à vérifier / préciser | aucune étape d'Ablauf ; le Storno est porté par Rechnungswesen et Rechnung & Unterkunft |
| Personal & Lohn | 6 | PSA & Materialbestellung | à vérifier / préciser | métier = matériel, mais règle « ce qui va au Lohn reste au Lohn » : PAS déplacée, question seulement |
| Steuer & Rechnungsprüfung | 7 | Bilanz – Vorbereitung + Abgabe | à vérifier / préciser | recoupe Bilanz & Eingangsrechnungen 1 ; les Abläufe séparent déjà (préparation chez Bilanz & Eingang, dépôt chez Steuer) : préciser le titre en « Bilanz – Abgabe mit dem Steuerberater » |
| Steuer & Rechnungsprüfung | 8 | Prüfung der Umsatzsteuer-Voranmeldung | à vérifier / préciser | recoupe Bilanz & Eingangsrechnungen 2 ; les Abläufe séparent déjà (pré-contrôle / contrôle) : garder les deux, préciser les titres |

**P3 — Aufgabe 9 de l'Einsatzleitung** (« Fahrgemeinschaften und Fahrzeuge je Baustelle einteilen ») : **proposition : la déplacer au Fuhrpark**, avec les 3 étapes de covoiturage. Geste : Stamm › Fuhrpark › nouvelle Aufgabe du même titre (gültig ab = date choisie), puis Einsatzleitung › Aufgabe 9 › « Entfällt ab Datum » à la même date. Le signal `fahrt_nach_planaenderung` qu'elle porte part avec elle (verdrahten : `signal_umgezogen`, voulu). Le partage n'est pas proposé : aucun mécanisme de partage d'Aufgabe n'existe au Stamm.

Aufgaben de l'Einsatzleitung après : Einsatzleitung, Einsatztabelle, Baustelle disponieren, Baustelle verfolgen, Wochenplan, Abwesenheiten und Ersatz, Vier-Augen Sicherungspläne, + SPEZIALE / SONSTIGES (9 au lieu de 10). Les Aufgaben Q-E (12) restent comme saisies ; P1 et P5 restent ouverts.

Total Aufgaben ouvertes : 184 → 177 (avec les 12 Q-E).

## 8. Garde serveur et chemin d'application

| Chemin | Ce que dit le serveur | Conséquence |
|---|---|---|
| Jumeau › brouillon « Träger » › Übernehmen (`netz_reglage_anwenden`) | `netz_reglage_schutz` ne laisse passer qu'un pas **et** un Ablauf classés « frei », sans mot protégé ; tout le reste → **22023** | **les 19 déplacements sont refusés** (motif : 8 plan, 6 geld, 3 paie — Ablauf parent paie —, 1 kunde, 1 signatur ; voir JSON `uebernehmen_server`) |
| Abläufe › Bearbeiten › Funktion + Titel › Speichern (`tagesbericht_ablauf_schreiben`, Leitung) | aucune garde de classe ; contrôle fonction active, titre ≤ 120, Frist 0–30, ≤ 8 étapes | **accepté** ; nouvelle version du modèle, les Abläufe en cours gardent leur copie |
| Après l'édition | l'empreinte de l'étape (fonction + titre) change → classe « **neu** » → niveau ≤ 1 | **reclasser chaque étape déplacée** (Steuerung › Einstufung) avec sa classe d'avant : « frei » (avec confirmation) pour les 4 étapes qui l'étaient (materialbestellung#1, mietmaterial#1, sicherungsplan#4, wochenplan_bestaetigung#4), sinon plan / geld / kunde comme avant |

Aucun déplacement n'est donc « forcé » contre la garde : la garde du jumeau protège l'**automate** ; ces changements sont des décisions **humaines** de la Leitung, une par une, avec la nouvelle Einstufung derrière. Si M10 veut l'« Übernehmen » versionné et annulable (comme prévu dans ETAT), il faut un lot qui autorise le changement de porteur pour les classes plan / person / kunde / signatur **en gardant le refus pour paie et geld** — c'est une décision de M3.

## 9. Vertretungen proposées (fonction qui remplace)

État actuel : non lisible localement (les Zuordnungen ne sont pas dans l'export, volontairement : elles nomment des personnes). Seule l'absence de remplaçant pour l'Einsatzleitung est documentée (P4). Le palier 2 de l'escalade du moteur est la Vertretung : là où il n'y en a pas, l'escalade saute directement au palier « Leitung » — aujourd'hui l'Einsatzleitung pour toutes les fonctions.

| Fonction | Vertretung proposée | Raison / exception |
|---|---|---|
| Einsatzleitung | **Sicherung & Baustellenkoordination** | P4 : même Abteilung (einsatzleiter), connaît les chantiers ; EXCEPTION sicherungsplan#2 (quatre yeux) : en remplacement, à la GF, jamais à la Sicherung (son propre plan) |
| Sicherung & Baustellenkoordination | **Einsatzleitung** | même Abteilung, savoir du chantier ; après la décharge, l'EL porte 26 étapes au lieu de 38 |
| Fuhrpark: Fahrzeugübergabe & Schäden | **Lager & Fuhrpark** | savoir du parc (TÜV, entretien, assurance, inventaire des véhicules) |
| Lager & Fuhrpark | **Materialvorbereitung & Baustellenlogistik** | même Abteilung (material), savoir du stock et du matériel |
| Materialvorbereitung & Baustellenlogistik | **Lager & Fuhrpark** | même Abteilung (material) |
| Personal & Lohn | **Verwaltung & Versicherungen** | administration du personnel (SV, Personalakte, demandes) ; PAS la Buchhaltung : qui paie le salaire ne doit pas l'établir (quatre yeux monatsabschluss_lohn#5/#6). Le Lohn reste au niveau 1 : propositions seulement |
| Verwaltung & Versicherungen | **Personal & Lohn** | savoir du personnel ; attention à la charge (17 étapes) |
| Buchhaltung & Digitalisierung | **Bilanz & Eingangsrechnungen** | savoir Lexoffice ; EXCEPTION eingangsrechnung#3 : pas la même personne que #1 (quatre yeux), alors GF |
| Bilanz & Eingangsrechnungen | **Steuer & Rechnungsprüfung** | même Abteilung (verwaltung), mêmes Aufgaben (bilan, UStVA, factures fournisseurs) |
| Steuer & Rechnungsprüfung | **Bilanz & Eingangsrechnungen** | réciproque, même Abteilung |
| LN & Ausgangsrechnung | **Tank & Leistungsnachweise** | même Abteilung (lnb), les deux tiennent les LN |
| Tank & Leistungsnachweise | **LN & Ausgangsrechnung** | réciproque, même Abteilung |
| Rechnung & Unterkunft | **Tank & Leistungsnachweise** | même Abteilung (lnb) ; Tank & LN arbitre déjà « Tankgeld oder Unterkunft » |
| Rechnungswesen | **Projektmanagement, Altlasten & Steuern** | projet, Soll/Ist, Nachträge ; alternative : Rechnung & Unterkunft pour les seules factures |
| QM & Nachhaltigkeit | **Ausschreibungen & Qualitätsmanagement** | savoir QM (standards de qualité, exigences du client) |
| Ausschreibungen & Qualitätsmanagement | **QM & Nachhaltigkeit** | réciproque pour la QM ; délais d'appel d'offres : prévenir le Rechnungswesen |
| Projektmanagement, Altlasten & Steuern | **Steuer & Rechnungsprüfung** | le délai d'Einspruch (1 mois) ne doit pas se perdre ; partie projet : Rechnungswesen |

La Vertretung se pose au Stamm › Zuordnungen › Rolle « Vertretung » pour **la personne** qui tient la fonction proposée (geste de la Leitung, hors de ce document).

## 10. Fonction responsable de chaque Ablauf (palier « Leitung » de l'escalade)

Aujourd'hui, un seul réglage `leitung_funktion` = Einsatzleitung reçoit le 3e palier d'escalade de **tous** les Abläufe, y compris Lohn et argent. Proposition : une fonction responsable par Ablauf (le métier du résultat). L'Einsatzleitung reste responsable de 6 Abläufe au lieu de 53 :

| Fonction responsable | Abläufe |
|---|---|
| Einsatzleitung (6) | abwesenheit_ersatz, baustellenende, neue_baustelle, problem_baustelle, schicht_tausch, wochenplan_bestaetigung |
| Personal & Lohn (5) | auslagen, austritt, monatsabschluss_lohn, neueinstellung, vorschuss |
| Fuhrpark: Fahrzeugübergabe & Schäden (5) | fahrgemeinschaft_ausfall, fahrzeug_nehmen, fahrzeug_rueckgabe, fahrzeug_schaden, fuehrerschein_kontrolle |
| Verwaltung & Versicherungen (5) | mitarbeitergespraech, nachweis_ablauf, strafzettel, unterweisung_schulung, urlaub_antrag |
| QM & Nachhaltigkeit (4) | audit_probe, nichtkonformitaet, prozess_verbesserung, qualitaet_baustelle |
| Rechnungswesen (4) | einsatz_zur_rechnung, nachtrag, projekt_controlling, storno_ausgangsrechnung |
| Rechnung & Unterkunft (4) | unterkunft, unterkunft_auszug, unterkunft_einzug, unterkunft_problem |
| Materialvorbereitung & Baustellenlogistik (3) | material_qr, material_verlust, mietmaterial |
| Tank & Leistungsnachweise (3) | tank_beleg_fehlt, tank_kontrolle, tankbeleg |
| Projektmanagement, Altlasten & Steuern (3) | altfall_klaerung, projekt_wochenstatus, steuer_finanzamt |
| Sicherung & Baustellenkoordination (2) | arbeitsunfall, sicherungsplan |
| Lager & Fuhrpark (2) | fahrzeug, materialbestellung |
| Steuer & Rechnungsprüfung (2) | jahresabschluss, ust_bwa |
| Ausschreibungen & Qualitätsmanagement (2) | ausschreibung_angebot, qm_jahresbewertung |
| Bilanz & Eingangsrechnungen (1) | eingangsrechnung |
| LN & Ausgangsrechnung (1) | ln_anforderung |
| Buchhaltung & Digitalisierung (1) | rechnung_verfolgung |

Règle complémentaire : si l'étape en retard est portée par la fonction responsable elle-même, le palier « Leitung » va à la Geschäftsführung. Cela demande un lot de code (réglage par Ablauf au lieu d'un réglage global) — rien à saisir à l'écran aujourd'hui.

## 11. Niveaux visés (paie par étape, argent ≤ 1)

| Mesure | Étapes | Abläufe entièrement 3 / mixtes / entièrement 1 |
|---|---:|---|
| Aujourd'hui (classes §7 ≤ 1, paie 0) | 5 au niveau 3 (problem_baustelle#1/#2, prozess_verbesserung#1/#2, qm_jahresbewertung#2) | 2 Abläufe « frei » (problem_baustelle, prozess_verbesserung) ; tous les autres plafonnés |
| **Règle demandée** (Lohn et argent à 1, tout le reste à 3) | **144 au niveau 3 / 107 au niveau 1** | **19 / 24 / 10** |
| + plafond « kunde ≤ 1 » de T0 maintenu | 103 / 148 | 12 / 26 / 15 |
| + reclassement des 4 étapes « argent » sans flux d'argent (U-liste) | 148 / 103 | 19 / 25 / 9 |
| si la règle « l'Ablauf parent prime » (F1) restait pour les Abläufe argent | 140 / 111 | — |

Dans les 14 Abläufe « paie » (74 étapes) : **21 étapes passent à 3**, 31 étapes Lohn et 22 étapes argent restent à 1.

**Étapes qui restent au niveau 1 et pourquoi** :

| Ablauf | Étapes au niveau 1 |
|---|---|
| abwesenheit_ersatz | #1 Lohn, #4 Lohn |
| arbeitsunfall | #5 Lohn |
| auslagen | #1 argent, #2 argent, #3 Lohn, #4 argent, #5 argent |
| austritt | #1 Lohn, #6 argent, #7 Lohn, #8 Lohn |
| baustellenende | #2 argent |
| eingangsrechnung | #1 argent, #2 argent, #3 argent |
| einsatz_zur_rechnung | #8 argent |
| fahrgemeinschaft_ausfall | #3 argent |
| fahrzeug | #2 argent, #4 argent, #5 argent, #6 argent |
| fahrzeug_nehmen | #2 argent, #4 argent |
| fahrzeug_rueckgabe | #1 argent, #2 argent |
| fahrzeug_schaden | #3 argent, #4 argent, #5 Lohn, #6 argent, #7 argent |
| jahresabschluss | #4 argent, #6 argent |
| material_qr | #2 argent, #3 argent |
| material_verlust | #1 argent, #2 argent, #3 argent, #4 Lohn, #5 argent |
| materialbestellung | #2 argent, #4 argent, #5 argent, #6 argent |
| mietmaterial | #2 argent, #3 argent, #4 argent, #5 argent, #6 argent |
| monatsabschluss_lohn | #1 Lohn, #2 Lohn, #3 Lohn, #4 Lohn, #5 Lohn, #6 Lohn, #7 Lohn |
| neue_baustelle | #4 argent |
| neueinstellung | #1 Lohn, #2 Lohn, #3 Lohn, #5 argent |
| projekt_controlling | #1 argent, #2 Lohn, #3 argent, #5 argent |
| storno_ausgangsrechnung | #6 argent |
| strafzettel | #1 argent, #5 Lohn, #6 argent |
| tank_beleg_fehlt | #1 argent, #2 argent, #3 Lohn, #4 Lohn, #5 argent |
| tank_kontrolle | #1 argent, #2 argent, #3 argent, #5 argent |
| tankbeleg | #1 argent, #2 argent, #3 argent, #4 argent |
| unterkunft | #2 argent, #3 argent, #7 argent, #8 argent |
| unterkunft_auszug | #2 argent, #4 argent, #5 argent |
| unterkunft_problem | #5 Lohn |
| urlaub_antrag | #1 Lohn, #2 Lohn, #3 Lohn, #4 Lohn |
| ust_bwa | #1 argent, #2 argent, #3 argent, #4 argent |
| vorschuss | #1 Lohn, #2 Lohn, #3 Lohn |
| steuer_finanzamt | #1 argent, #2 argent, #3 argent, #4 argent, #5 argent |
| projekt_wochenstatus | #2 argent |

**U-liste — étapes classées « geld » sans flux d'argent (reclassement à décider)** :
- `material_qr#3` : signale seulement un besoin de réassort (l'étape équivalente materialbestellung#1 est « frei »)
- `material_verlust#2` : fournir le matériel de remplacement = logistique ; la commande (argent) est l'étape 5
- `mietmaterial#3` : rendre le matériel au loueur = logistique ; les coûts sont suivis à l'étape 4
- `tank_kontrolle#2` : comparer des kilométrages = contrôle sans flux d'argent

**Étapes signature / irréversibles qui passeraient au niveau 3** (le moteur relaie et rappelle seul ; l'acte reste fait par un humain) : `arbeitsunfall#3`, `jahresabschluss#1`, `jahresabschluss#2`, `jahresabschluss#3`, `jahresabschluss#5`, `ln_anforderung#2`, `prozess_verbesserung#3`, `rechnung_verfolgung#3`, `sicherungsplan#2`, `sicherungsplan#3`, `strafzettel#4`, `unterkunft#4`, `unterkunft_auszug#3`, `qm_jahresbewertung#4`, `altfall_klaerung#3`. Parmi elles, `arbeitsunfall#3` (Unfallanzeige BG), `sicherungsplan#3` (Betra-Antrag) et `altfall_klaerung#3` sont des actes irréversibles hors de l'app.

## 12. Risques

1. **Nouvelle Einstufung oubliée** : une étape déplacée sans reclassement reste « neu » (≤ 1) — l'automatisation baisse au lieu de monter. Faire l'Einstufung dans la même séance que l'édition.
2. **Droits de lecture (Q-V)** : le Fuhrpark doit écrire la colonne Auto du plan (`fahrzeug_nehmen#3`, `fahrzeug_rueckgabe#3`, `fahrzeug_schaden#2`) — il le fait déjà pour `wochenplan_bestaetigung#2` ; LN & Ausgangsrechnung doit lire l'Einsatztabelle pour `ln_anforderung#4` (condition B).
3. **Fuhrpark plus exposé** : 20 étapes, 2e en cascade (94) ; sans Vertretung (Lager & Fuhrpark proposée), son absence bloque 32 signaux.
4. **Vier-Augen** : en Vertretung, Sicherung ne doit jamais faire `sicherungsplan#2` ; Bilanz & Eingang ne doit pas payer ce qu'elle a affecté (`eingangsrechnung#1/#3`) ; Buchhaltung ne remplace pas Personal & Lohn.
5. **Faux positifs de mots** : « auslösen » (lu « Auslöse ») classe `materialbestellung#2` et `material_verlust#5` en paie au juge serveur ; les titres proposés l'évitent, mais la liste de mots serveur reste à corriger (hors de ce lot).
6. **Versions** : chaque édition crée une nouvelle version du modèle ; les dossiers en cours gardent leur copie (pas de rupture), les liens ne changent pas (numéros conservés).
7. **Charge réelle inconnue** : sans mesure par fonction ni fréquence réelle des signaux, l'équilibre est estimé (étapes, Fristen, cascade à poids 1). À revoir après 4 semaines de mesure (`netz_messung`).
8. **Q-E en prod** : les 5 Abläufe et X1–X3 sont comptés ; si la saisie Q-E n'a pas été exécutée en prod, les deux fonctions Q-E retombent à 0 étape.

## 13. Points que M10 doit trancher

1. **Chemin d'application** : éditeur Abläufe (Leitung, sans garde, + Einstufung) **ou** lot M3 qui ouvre « Übernehmen » aux classes non paie / non geld.
2. **P3** : Aufgabe 9 de l'Einsatzleitung → Fuhrpark (proposé) ; titre identique.
3. **P4** : Vertretung de l'Einsatzleitung = la fonction Sicherung (proposé), avec l'exception `sicherungsplan#2`.
4. `fahrzeug#3` à Lager & Fuhrpark (proposé, évite le goulot Fuhrpark) ou au Fuhrpark (Q-R).
5. `ln_anforderung#4` (condition B) : oui / non.
6. Autoversicherung : une seule fonction — Lager & Fuhrpark (proposé) ou Verwaltung (le nom « Verwaltung & Versicherungen » plaide pour elle).
7. Niveau des étapes Lohn : 0 (aujourd'hui pour les Abläufe paie) ou 1 (décision du 04.12 lue « restent au niveau 1 »).
8. Plafond « kunde ≤ 1 » de T0 : garder (148 étapes à 1) ou limiter à l'argent (107).
9. Étapes irréversibles / signature au niveau 3 : confirmer, ou les garder à 1 (3 actes hors app).
10. U-liste : reclasser 4 étapes « geld » sans flux d'argent.
11. Fonction responsable par Ablauf (§10) : lot de code oui / non.
12. P2 : Abteilung pour les deux fonctions Q-E — proposition : `projekt_altlasten_steuer` → projektmanager, `ausschreibung_qm` → qm ; ou « aucune, voulu » (visibles de la seule GF).
13. Aufgaben « à vérifier » : Rechnung & Unterkunft 4, Tank & LN 8 et 10, Personal & Lohn 6 (reste au Lohn par règle).
