# SAISIE Q-E / Q-R — blocs de saisie pour la Leitung

> **02.12 : la partie Q-R (§5) est ANNULÉE par la propriétaire — tout reste à l'Einsatzleitung. Seule la partie Q-E est à saisir.**

Date : 02.12.2026. Lot D (M9). Document de saisie. **Aucun code, aucune migration, aucun accès prod** : aucune session ne saisit de données en prod.

**Objet.** Traduire en gestes d'écran les décisions de la propriétaire du 02.12 :
- **Q-E « oui »** à la proposition telle qu'écrite (`PROPOSITION-QE.md`) : toutes les Aufgaben du §2, les Abläufe E1 à E5 (E4 compris), les ajouts X1 à X3 (X3 compris), et les liens QE1, QE2, QE4, QE5, QE6 ;
- **Q-R « d'accord »** pour `empfohlen` (`RAPPORT-QR-SIMULATION.md` §5) : les 9 étapes. Les 5 étapes B optionnelles **ne sont pas** reprises.

**Qui saisit.** La Leitung elle-même, à l'écran « Tagesberichte · Team », onglets **Stamm** et **Abläufe**. Chaque ligne ☐ se coche une fois faite.

**Effet sur l'existant.** Modifier un modèle d'Ablauf (« Bearbeiten » → « Speichern ») crée **une nouvelle version**. Les Abläufe déjà en cours gardent leur **copie figée** (`ablaufKopie`) : rien ne change pour eux. Les numéros d'étape existants ne bougent pas, donc aucun lien existant n'est à modifier.

**Libellés.** Les textes entre « » sont ceux de l'écran (code `origin/m3/train67`, lu en lecture seule) :
- Stamm › Aufgaben : `src/modules/tagesbericht/components/StammEditor.jsx`, Frist : `components/Fristen.jsx` ;
- Abläufe : `components/AblaufVerwaltung.jsx` (règles : `ablauf.js`, `ablaufPruefen`) ;
- Verbindungen : `components/NetzVerbindungen.jsx` (catalogue : `src/lib/zwilling/drahtVorschlaege.js`).

Aucun nom de personne : fonctions, ids d'Ablauf et positions seulement. Les marques **⚑ Pn** renvoient aux points ouverts du §8.

---

## 0. Ce que les écrans permettent (relevé du code)

| Écran | Champs et boutons | Limites contrôlées |
|---|---|---|
| Stamm › « Aufgaben » | « Funktion » (liste) · « Neue Aufgabe » (Titel) · « gültig ab » (date) · « Aufgabe anlegen » → bloc « Was sich ändert » → « Speichern » | Titel 1 à 120 signes. **Pas de champ Position** : la nouvelle Aufgabe prend la place suivante (dernière + 1), d'où l'ordre de saisie imposé. **Pas de champ « gültig bis »** à la création : une fin se pose ensuite par « ab » + « Entfällt ab Datum ». |
| Stamm › « Aufgaben » › Frist | « Frist festlegen » → « Frist » (« monatlich am Tag … », « monatlich am letzten Werktag », « wöchentlich am … », « quartalsweise », « jährlich am TT.MM. ») → « Wochentag » / « Monat im Quartal » / « Monat » / « Tag » → « Frist speichern » | **Une seule Frist par Aufgabe.** Le bouton n'existe que si la clé `tagesbericht:fristen` est allumée. Samedi, dimanche, férié RP : le Werktag d'avant. |
| Abläufe › « Ablaufvorlagen » | « Neuer Ablauf » / « Bearbeiten » → « Name » → pour chaque « Schritt n » : « Funktion » (liste), « Titel », « Frist (Werktage) » → « Schritt hinzufügen » → « Speichern » | Name 1 à 80 signes · 1 à 8 étapes (« Höchstens 8 Schritte ») · Titel 1 à 120 signes · Frist 0 à 30. **Pas de champ Kennung** : l'id est tiré du Name à la première sauvegarde, puis ne change plus. **Pas de champ pour poser une ancre** (seulement « Verknüpfung lösen »). |
| Abläufe › « Vorschläge des Netzes » › « Verbindungen (Stufe) » | par lien du catalogue : « Ja » → « Ja, Vorschlagen erlauben » · « Nein » · « Zurücknehmen » | **On décide un lien qui existe déjà dans le catalogue du code ; on ne crée pas de lien.** Pas de champ von / nach / wenn. Au plus « Vorschlagen » (Stufe 1). |

---

## 1. Ordre de saisie

1. **Stamm › Aufgaben** (§2) : d'abord, sinon 7 étapes des nouveaux Abläufe restent sans ancre (PROPOSITION-QE §5).
2. **Nouveaux Abläufe E1 à E5** (§3).
3. **Ajouts X1 à X3** sur des Abläufe existants (§4).
4. **Les 9 étapes Q-R** (§5).
5. **Les liens QE1, QE2, QE4, QE5, QE6** (§6) : seulement après le lot de code M3 qui les ajoute au catalogue.

Ne rien saisir du §8 avant décision.

---

## 2. Stamm › Aufgaben (11 Aufgaben neuves)

**Avant de commencer :**
- ☐ Stamm → « Aufgaben » → « Funktion » : *Projektmanagement, Altlasten & Steuern* → la liste montre **6** Aufgaben actuelles (1 à 6). Sinon : s'arrêter et le signaler (les positions ne tomberaient plus juste).
- ☐ Stamm → « Aufgaben » → « Funktion » : *Ausschreibungen & Qualitätsmanagement* → la liste montre **5** Aufgaben actuelles (1 à 5). Même règle.

**« gültig ab »** : 01.12.2026 (valeur de la proposition). Le champ propose la date du jour ; garder 01.12.2026 sauf décision contraire de la Leitung.

**Geste commun** (répété pour chaque Aufgabe ci-dessous) : « Aufgabe anlegen » ouvre le bloc « Was sich ändert » ; « Speichern » y enregistre (tout ou rien).

### 2.1 `projekt_altlasten_steuer` — *Projektmanagement, Altlasten & Steuern* (⚑ P2, visibilité seulement)

**Position 7** (55 signes)
- ☐ Stamm → « Aufgaben » → « Funktion » : Projektmanagement, Altlasten & Steuern
- ☐ Stamm → « Aufgaben » → « Neue Aufgabe » : `Steuerbescheide prüfen und Einspruchsfristen überwachen`
- ☐ Stamm → « Aufgaben » → « gültig ab » : 01.12.2026
- ☐ Stamm → « Aufgabe anlegen » → « Speichern »
- (aucune Frist : départ à l'arrivée du courrier, Ablauf `steuer_finanzamt`)

**Position 8** (50 signes) — ⚑ P5 pour la Frist
- ☐ Stamm → « Aufgaben » → « Neue Aufgabe » : `Steuervorauszahlungen und Steuertermine überwachen`
- ☐ Stamm → « Aufgaben » → « gültig ab » : 01.12.2026
- ☐ Stamm → « Aufgabe anlegen » → « Speichern »
- Frist : **NE PAS SAISIR** (deux règles proposées, l'écran n'en accepte qu'une ; voir P5).

**Position 9** (39 signes)
- ☐ Stamm → « Aufgaben » → « Neue Aufgabe » : `Altfälle-Liste führen und nachverfolgen`
- ☐ Stamm → « Aufgaben » → « gültig ab » : 01.12.2026
- ☐ Stamm → « Aufgabe anlegen » → « Speichern »
- ☐ Stamm → Aufgabe 9 → « Frist festlegen » → « Frist » : monatlich am Tag …
- ☐ Stamm → Aufgabe 9 → « Tag » : 15
- ☐ Stamm → Aufgabe 9 → « Frist speichern »

**Position 10** (45 signes) — ⚑ P1 (fin de validité)
- ☐ Stamm → « Aufgaben » → « Neue Aufgabe » : `Projekt-Statusbericht an die Geschäftsführung`
- ☐ Stamm → « Aufgaben » → « gültig ab » : 01.12.2026
- ☐ Stamm → « Aufgabe anlegen » → « Speichern »
- ☐ Stamm → Aufgabe 10 → « Frist festlegen » → « Frist » : wöchentlich am …
- ☐ Stamm → Aufgabe 10 → « Wochentag » : Freitag
- ☐ Stamm → Aufgabe 10 → « Frist speichern »
- La fin (« gültig bis » = fin du projet) : **NE PAS SAISIR**, voir P1.

**Position 11** (17 signes)
- ☐ Stamm → « Aufgaben » → « Neue Aufgabe » : `SPEZIALE AUFGABEN`
- ☐ Stamm → « Aufgaben » → « gültig ab » : 01.12.2026
- ☐ Stamm → « Aufgabe anlegen » → « Speichern »

**Position 12** (9 signes)
- ☐ Stamm → « Aufgaben » → « Neue Aufgabe » : `SONSTIGES`
- ☐ Stamm → « Aufgaben » → « gültig ab » : 01.12.2026
- ☐ Stamm → « Aufgabe anlegen » → « Speichern »

- ☐ Contrôle : la liste montre 12 Aufgaben, 7 à 12 dans l'ordre ci-dessus.

### 2.2 `ausschreibung_qm` — *Ausschreibungen & Qualitätsmanagement* (⚑ P2, visibilité seulement)

**Position 6** (42 signes)
- ☐ Stamm → « Aufgaben » → « Funktion » : Ausschreibungen & Qualitätsmanagement
- ☐ Stamm → « Aufgaben » → « Neue Aufgabe » : `Vergabeportale und Ausschreibungen sichten`
- ☐ Stamm → « Aufgaben » → « gültig ab » : 01.12.2026
- ☐ Stamm → « Aufgabe anlegen » → « Speichern »
- ☐ Stamm → Aufgabe 6 → « Frist festlegen » → « Frist » : wöchentlich am …
- ☐ Stamm → Aufgabe 6 → « Wochentag » : Montag
- ☐ Stamm → Aufgabe 6 → « Frist speichern »

**Position 7** (70 signes)
- ☐ Stamm → « Aufgaben » → « Neue Aufgabe » : `Eignungsnachweise und Präqualifikation für Auftraggeber aktuell halten`
- ☐ Stamm → « Aufgaben » → « gültig ab » : 01.12.2026
- ☐ Stamm → « Aufgabe anlegen » → « Speichern »
- ☐ Stamm → Aufgabe 7 → « Frist festlegen » → « Frist » : quartalsweise
- ☐ Stamm → Aufgabe 7 → « Monat im Quartal » : 1. Monat
- ☐ Stamm → Aufgabe 7 → « Tag » : 15
- ☐ Stamm → Aufgabe 7 → « Frist speichern »

**Position 8** (63 signes)
- ☐ Stamm → « Aufgaben » → « Neue Aufgabe » : `Angebotsunterlagen zusammenstellen und Abgabefristen überwachen`
- ☐ Stamm → « Aufgaben » → « gültig ab » : 01.12.2026
- ☐ Stamm → « Aufgabe anlegen » → « Speichern »
- (aucune Frist : la date de dépôt vient de l'appel d'offres, Ablauf `ausschreibung_angebot`)

**Position 9** (42 signes)
- ☐ Stamm → « Aufgaben » → « Neue Aufgabe » : `Jährliche QM-Bewertung (Management-Review)`
- ☐ Stamm → « Aufgaben » → « gültig ab » : 01.12.2026
- ☐ Stamm → « Aufgabe anlegen » → « Speichern »
- ☐ Stamm → Aufgabe 9 → « Frist festlegen » → « Frist » : jährlich am TT.MM.
- ☐ Stamm → Aufgabe 9 → « Monat » : 1
- ☐ Stamm → Aufgabe 9 → « Tag » : 15
- ☐ Stamm → Aufgabe 9 → « Frist speichern »

**Position 10** (17 signes)
- ☐ Stamm → « Aufgaben » → « Neue Aufgabe » : `SPEZIALE AUFGABEN`
- ☐ Stamm → « Aufgaben » → « gültig ab » : 01.12.2026
- ☐ Stamm → « Aufgabe anlegen » → « Speichern »

**Position 11** (9 signes)
- ☐ Stamm → « Aufgaben » → « Neue Aufgabe » : `SONSTIGES`
- ☐ Stamm → « Aufgaben » → « gültig ab » : 01.12.2026
- ☐ Stamm → « Aufgabe anlegen » → « Speichern »

- ☐ Contrôle : la liste montre 11 Aufgaben, 6 à 11 dans l'ordre ci-dessus.

Pour chaque Frist, la ligne « Vorschau » montre les 3 prochaines dates : la vérifier avant « Frist speichern ».

---

## 3. Abläufe › « Neuer Ablauf » (E1 à E5)

**La Kennung.** L'écran tire l'id du Name à la **première** sauvegarde, puis il ne change plus. Pour obtenir l'id court de la proposition :
1. premier « Speichern » avec le **Name court** (il donne l'id) ;
2. puis « Bearbeiten » → Name long → « Speichern » (nouvelle version, même id).

Avant chaque modèle : vérifier qu'aucun modèle de la liste ne porte déjà ce Name court. Sinon l'écran ajouterait « _2 » à l'id, et le lien M3 (§6) devrait reprendre cet id.

**Geste entre deux étapes** : « Schritt hinzufügen » ajoute le « Schritt » suivant.

### E1 — `ausschreibung_angebot` (6 étapes, 14 j. o.)

- ☐ Abläufe → « Neuer Ablauf »
- ☐ Abläufe → « Name » : `Ausschreibung Angebot` (donne l'id `ausschreibung_angebot`)
- ☐ Schritt 1 → « Funktion » : Ausschreibungen & Qualitätsmanagement
- ☐ Schritt 1 → « Titel » (112) : `Vergabeportale und Ausschreibungen sichten: Vergabeunterlagen anfordern, Fristen erfassen, Teilnahme vorschlagen`
- ☐ Schritt 1 → « Frist (Werktage) » : 2
- ☐ « Schritt hinzufügen » → Schritt 2 → « Funktion » : Rechnungswesen
- ☐ Schritt 2 → « Titel » (83) : `Machbarkeit neuer Aufträge prüfen (Personal, Fahrzeuge, Zeitraum der Ausschreibung)`
- ☐ Schritt 2 → « Frist (Werktage) » : 3
- ☐ « Schritt hinzufügen » → Schritt 3 → « Funktion » : Sicherung & Baustellenkoordination
- ☐ Schritt 3 → « Titel » (71) : `Sicherungspläne erstellen: Sicherungskonzept für das Angebot skizzieren`
- ☐ Schritt 3 → « Frist (Werktage) » : 3
- ☐ « Schritt hinzufügen » → Schritt 4 → « Funktion » : Rechnungswesen
- ☐ Schritt 4 → « Titel » (72) : `Angebot erstellen: Leistungsverzeichnis kalkulieren und Preise festlegen`
- ☐ Schritt 4 → « Frist (Werktage) » : 3
- ☐ « Schritt hinzufügen » → Schritt 5 → « Funktion » : Ausschreibungen & Qualitätsmanagement
- ☐ Schritt 5 → « Titel » (109) : `Kontrolle der Einhaltung interner Vorgaben und Kundenanforderungen: Nachweise beifügen, zur Freigabe vorlegen`
- ☐ Schritt 5 → « Frist (Werktage) » : 2
- ☐ « Schritt hinzufügen » → Schritt 6 → « Funktion » : Ausschreibungen & Qualitätsmanagement
- ☐ Schritt 6 → « Titel » (114) : `Angebotsunterlagen zusammenstellen und Abgabefristen überwachen: Angebot nach Freigabe der GF fristgerecht abgeben`
- ☐ Schritt 6 → « Frist (Werktage) » : 1
- ☐ « Speichern » (message « Ablauf gespeichert. »)
- ☐ Abläufe → modèle « Ausschreibung Angebot » → « Bearbeiten » → « Name » : `Ausschreibung: von der Bekanntmachung bis zur Angebotsabgabe` (60)
- ☐ « Speichern »

Démarrage : à la main (« Starten », « Anlass » = Vergabe-Nr.), aucun lien.

### E2 — `qm_jahresbewertung` (4 étapes, 23 j. o.)

- ☐ Abläufe → « Neuer Ablauf »
- ☐ Abläufe → « Name » : `QM Jahresbewertung` (donne l'id `qm_jahresbewertung`)
- ☐ Schritt 1 → « Funktion » : Ausschreibungen & Qualitätsmanagement
- ☐ Schritt 1 → « Titel » (106) : `Jährliche QM-Bewertung (Management-Review): Kennzahlen sammeln (Nichtkonformitäten, Audits, Reklamationen)`
- ☐ Schritt 1 → « Frist (Werktage) » : 10
- ☐ « Schritt hinzufügen » → Schritt 2 → « Funktion » : QM & Nachhaltigkeit
- ☐ Schritt 2 → « Titel » (98) : `Nichtkonformitäten bewerten und Maßnahmen verfolgen: Jahresauswertung und offene Maßnahmen liefern`
- ☐ Schritt 2 → « Frist (Werktage) » : 5
- ☐ « Schritt hinzufügen » → Schritt 3 → « Funktion » : Ausschreibungen & Qualitätsmanagement
- ☐ Schritt 3 → « Titel » (99) : `Umsetzung von Qualitätsverbesserungsmaßnahmen: Ziele und Maßnahmen der Geschäftsführung vorschlagen`
- ☐ Schritt 3 → « Frist (Werktage) » : 5
- ☐ « Schritt hinzufügen » → Schritt 4 → « Funktion » : QM & Nachhaltigkeit
- ☐ Schritt 4 → « Titel » (86) : `QM-Freigabe der Vorlagen: beschlossene Änderungen freigeben und Beteiligte informieren`
- ☐ Schritt 4 → « Frist (Werktage) » : 3
- ☐ « Speichern »
- ☐ Abläufe → modèle « QM Jahresbewertung » → « Bearbeiten » → « Name » : `QM-Jahresbewertung: Kennzahlen, Qualitätsziele und Maßnahmen` (60)
- ☐ « Speichern »

Démarrage : lien QE1. Suite : lien QE4.

### E3 — `steuer_finanzamt` (5 étapes, 14 j. o.)

- ☐ Abläufe → « Neuer Ablauf »
- ☐ Abläufe → « Name » : `Steuer Finanzamt` (donne l'id `steuer_finanzamt`)
- ☐ Schritt 1 → « Funktion » : Projektmanagement, Altlasten & Steuern
- ☐ Schritt 1 → « Titel » (107) : `Steuerbescheide prüfen und Einspruchsfristen überwachen: Schreiben des Finanzamts aufnehmen, Frist erfassen`
- ☐ Schritt 1 → « Frist (Werktage) » : 1
- ☐ « Schritt hinzufügen » → Schritt 2 → « Funktion » : Buchhaltung & Digitalisierung
- ☐ Schritt 2 → « Titel » (80) : `Steuerberater — allgemeine Fragen: Buchungsunterlagen zum Bescheid bereitstellen`
- ☐ Schritt 2 → « Frist (Werktage) » : 3
- ☐ « Schritt hinzufügen » → Schritt 3 → « Funktion » : Projektmanagement, Altlasten & Steuern
- ☐ Schritt 3 → « Titel » (107) : `Steuerangelegenheiten – Kommunikation mit Finanzamt und Steuerberater: Bescheid prüfen, Vorschlag an die GF`
- ☐ Schritt 3 → « Frist (Werktage) » : 5
- ☐ « Schritt hinzufügen » → Schritt 4 → « Funktion » : Projektmanagement, Altlasten & Steuern
- ☐ Schritt 4 → « Titel » (103) : `Steuerbescheide prüfen und Einspruchsfristen überwachen: Entscheidung umsetzen (Einspruch oder Zahlung)`
- ☐ Schritt 4 → « Frist (Werktage) » : 3
- ☐ « Schritt hinzufügen » → Schritt 5 → « Funktion » : Buchhaltung & Digitalisierung
- ☐ Schritt 5 → « Titel » (51) : `Kontoführung: Steuerzahlung erfassen und abgleichen`
- ☐ Schritt 5 → « Frist (Werktage) » : 2
- ☐ « Speichern »
- ☐ Abläufe → modèle « Steuer Finanzamt » → « Bearbeiten » → « Name » : `Schreiben oder Bescheid des Finanzamts: Prüfung bis Erledigung` (62)
- ☐ « Speichern »

Démarrage : à la main, à l'arrivée du courrier (« Anlass » = numéro de dossier, sans nom). Aucun lien. Les tirets de l'étape 2 (« — ») et de l'étape 3 (« – ») sont ceux de l'Aufgabe existante : les garder tels quels (ancrage par ressemblance).

### E4 — `altfall_klaerung` (3 étapes, 20 j. o.)

- ☐ Abläufe → « Neuer Ablauf »
- ☐ Abläufe → « Name » : `Altfall Klärung` (donne l'id `altfall_klaerung`)
- ☐ Schritt 1 → « Funktion » : Projektmanagement, Altlasten & Steuern
- ☐ Schritt 1 → « Titel » (97) : `Altfälle-Liste führen und nachverfolgen: Altfall aufnehmen, Unterlagen sammeln und Ursache klären`
- ☐ Schritt 1 → « Frist (Werktage) » : 5
- ☐ « Schritt hinzufügen » → Schritt 2 → « Funktion » : Projektmanagement, Altlasten & Steuern
- ☐ Schritt 2 → « Titel » (101) : `Erarbeitung und Umsetzung von Lösungsmaßnahmen: Lösung der Geschäftsführung zur Entscheidung vorlegen`
- ☐ Schritt 2 → « Frist (Werktage) » : 5
- ☐ « Schritt hinzufügen » → Schritt 3 → « Funktion » : Projektmanagement, Altlasten & Steuern
- ☐ Schritt 3 → « Titel » (102) : `Erarbeitung und Umsetzung von Lösungsmaßnahmen: beschlossene Maßnahme umsetzen und Altfall abschließen`
- ☐ Schritt 3 → « Frist (Werktage) » : 10
- ☐ « Speichern »
- ☐ Abläufe → modèle « Altfall Klärung » → « Bearbeiten » → « Name » : `Altfall: Klärung eines offenen Altfalls` (39)
- ☐ « Speichern »

Démarrage : à la main (« Anlass » = numéro de l'ancien dossier). Suite : lien QE6.

### E5 — `projekt_wochenstatus` (3 étapes, 5 j. o.) — ⚑ P1

Le modèle peut être saisi ; c'est son démarrage chaque semaine (QE2) qui dépend de la fin du projet (P1).

- ☐ Abläufe → « Neuer Ablauf »
- ☐ Abläufe → « Name » : `Projekt Wochenstatus` (donne l'id `projekt_wochenstatus`)
- ☐ Schritt 1 → « Funktion » : Projektmanagement, Altlasten & Steuern
- ☐ Schritt 1 → « Titel » (104) : `Koordination und Überwachung der Projektabwicklung: Wochenstand erheben (Termine, Mengen, offene Punkte)`
- ☐ Schritt 1 → « Frist (Werktage) » : 2
- ☐ « Schritt hinzufügen » → Schritt 2 → « Funktion » : Rechnungswesen
- ☐ Schritt 2 → « Titel » (63) : `Projekt-Budget und Soll/Ist pflegen: Stand des Projekts liefern`
- ☐ Schritt 2 → « Frist (Werktage) » : 2
- ☐ « Schritt hinzufügen » → Schritt 3 → « Funktion » : Projektmanagement, Altlasten & Steuern
- ☐ Schritt 3 → « Titel » (86) : `Projekt-Statusbericht an die Geschäftsführung: Risiken und mögliche Nachträge benennen`
- ☐ Schritt 3 → « Frist (Werktage) » : 1
- ☐ « Speichern »
- ☐ Abläufe → modèle « Projekt Wochenstatus » → « Bearbeiten » → « Name » : `Großprojekt: Wochenstand und Steuerung` (38)
- ☐ « Speichern »

Démarrage : lien QE2. Suite : lien QE5.

---

## 4. Abläufe › « Bearbeiten » : ajouts X1 à X3 (en dernière position)

L'étape s'ajoute **à la fin**. Ne toucher à aucune étape existante.

### X1 — `neue_baustelle`, Schritt 7

- ☐ Abläufe → modèle `neue_baustelle` → « Bearbeiten » → la fiche montre 6 Schritte
- ☐ « Schritt hinzufügen » → Schritt 7 → « Funktion » : Ausschreibungen & Qualitätsmanagement
- ☐ Schritt 7 → « Titel » (106) : `Kontrolle der Einhaltung interner Vorgaben und Kundenanforderungen: Erstkontrolle nach dem Baustellenstart`
- ☐ Schritt 7 → « Frist (Werktage) » : 5
- ☐ « Speichern »

### X2 — `jahresabschluss`, Schritt 6

- ☐ Abläufe → modèle `jahresabschluss` → « Bearbeiten » → la fiche montre 5 Schritte
- ☐ « Schritt hinzufügen » → Schritt 6 → « Funktion » : Projektmanagement, Altlasten & Steuern
- ☐ Schritt 6 → « Titel » (118) : `Koordination der Umsatzsteuer, Körperschaftsteuer und Gewerbesteuer: Jahreserklärungen mit dem Steuerberater abstimmen`
- ☐ Schritt 6 → « Frist (Werktage) » : 10
- ☐ « Speichern »

### X3 — `nichtkonformitaet`, Schritt 5

- ☐ Abläufe → modèle `nichtkonformitaet` → « Bearbeiten » → la fiche montre 4 Schritte
- ☐ « Schritt hinzufügen » → Schritt 5 → « Funktion » : Ausschreibungen & Qualitätsmanagement
- ☐ Schritt 5 → « Titel » (107) : `Kontrolle der Einhaltung interner Vorgaben und Kundenanforderungen: Kundenbezug prüfen, Meldung vorbereiten`
- ☐ Schritt 5 → « Frist (Werktage) » : 2
- ☐ « Speichern »

Si une fiche ne montre pas le nombre de Schritte attendu : ne pas enregistrer, et le signaler.

---

## 5. Abläufe › « Bearbeiten » : les 9 étapes Q-R (`empfohlen`) — ⚑ P4

> **⛔ ANNULÉ — NE PAS SAISIR (02.12).** La propriétaire : « laisse tout à l'Einsatzleitung ». Aucune des 9 étapes n'est déplacée ; le routage `einweisung_fehlt` → `sicherung` est abandonné. Section gardée pour mémoire.

Ces étapes allègent l'Einsatzleitung, mais le vrai levier contre son absence reste le remplaçant (P4). La saisie ne dépend pas de P4.

**Geste.** Pour chaque ligne : Abläufe → modèle → « Bearbeiten » → « Schritt n », puis :
- changer la « Funktion » et le « Titel » ;
- vérifier la « Frist (Werktage) », qui **ne change pas** ;
- « Speichern ».

Changer la Funktion retire seul l'ancre éventuelle de l'étape (voulu). Le numéro d'étape ne bouge pas.

**1. `fahrzeug`, Schritt 3**
- ☐ Abläufe → `fahrzeug` → « Bearbeiten » → Schritt 3 → « Funktion » : Fuhrpark: Fahrzeugübergabe & Schäden
- ☐ Schritt 3 → « Titel » (85) : `Fahrzeugbedarf aus dem Wochenplan decken: Fahrten des Fahrzeugs bis zum TÜV absichern`
- ☐ Schritt 3 → « Frist (Werktage) » reste 1 → « Speichern »

**2. `fahrzeug_nehmen`, Schritt 3**
- ☐ Abläufe → `fahrzeug_nehmen` → « Bearbeiten » → Schritt 3 → « Funktion » : Fuhrpark: Fahrzeugübergabe & Schäden
- ☐ Schritt 3 → « Titel » (96) : `Fahrzeugbedarf aus dem Wochenplan decken: Fahrzeug in der Einsatzplanung vermerken (Spalte Auto)`
- ☐ Schritt 3 → « Frist (Werktage) » reste 1 → « Speichern »

**3. `fahrzeug_rueckgabe`, Schritt 3**
- ☐ Abläufe → `fahrzeug_rueckgabe` → « Bearbeiten » → Schritt 3 → « Funktion » : Fuhrpark: Fahrzeugübergabe & Schäden
- ☐ Schritt 3 → « Titel » (89) : `Fahrzeugbedarf aus dem Wochenplan decken: Fahrzeug in der Einsatzplanung wieder freigeben`
- ☐ Schritt 3 → « Frist (Werktage) » reste 1 → « Speichern »

**4. `fahrzeug_schaden`, Schritt 2**
- ☐ Abläufe → `fahrzeug_schaden` → « Bearbeiten » → Schritt 2 → « Funktion » : Fuhrpark: Fahrzeugübergabe & Schäden
- ☐ Schritt 2 → « Titel » (109) : `Fahrzeugbedarf aus dem Wochenplan decken: Fahrzeugausfall in der Einsatzplanung (Spalte Auto) berücksichtigen`
- ☐ Schritt 2 → « Frist (Werktage) » reste 0 → « Speichern »

**5. `mietmaterial`, Schritt 1**
- ☐ Abläufe → `mietmaterial` → « Bearbeiten » → Schritt 1 → « Funktion » : Sicherung & Baustellenkoordination
- ☐ Schritt 1 → « Titel » (78) : `Sicherungspläne erstellen: Bedarf an Mietmaterial melden (Baustelle, Zeitraum)`
- ☐ Schritt 1 → « Frist (Werktage) » reste 1 → « Speichern »

**6. `sicherungsplan`, Schritt 4**
- ☐ Abläufe → `sicherungsplan` → « Bearbeiten » → Schritt 4 → « Funktion » : Sicherung & Baustellenkoordination
- ☐ Schritt 4 → « Titel » (80) : `Baustelle koordinieren: Einweisung der Mitarbeiter für die Baustelle vorbereiten`
- ☐ Schritt 4 → « Frist (Werktage) » reste 1 → « Speichern »

**7. `fahrgemeinschaft_ausfall`, Schritt 1** — ⚑ P3
- ☐ Abläufe → `fahrgemeinschaft_ausfall` → « Bearbeiten » → Schritt 1 → « Funktion » : Fuhrpark: Fahrzeugübergabe & Schäden
- ☐ Schritt 1 → « Titel » (115) : `Fahrzeuganfragen der Mitarbeiter bearbeiten und Fahrzeug zuordnen: neuen Fahrer bestimmen und Mitfahrer informieren`
- ☐ Schritt 1 → « Frist (Werktage) » reste 0 → « Speichern »

**8. `fuehrerschein_kontrolle`, Schritt 3** — ⚑ P3
- ☐ Abläufe → `fuehrerschein_kontrolle` → « Bearbeiten » → Schritt 3 → « Funktion » : Fuhrpark: Fahrzeugübergabe & Schäden
- ☐ Schritt 3 → « Titel » (92) : `Führerscheine der Fahrer kontrollieren: Ersatzfahrer für die betroffenen Schichten bestimmen`
- ☐ Schritt 3 → « Frist (Werktage) » reste 1 → « Speichern »

**9. `unterkunft_einzug`, Schritt 3** — ⚑ P3
- ☐ Abläufe → `unterkunft_einzug` → « Bearbeiten » → Schritt 3 → « Funktion » : Fuhrpark: Fahrzeugübergabe & Schäden
- ☐ Schritt 3 → « Titel » (111) : `Fahrzeuganfragen der Mitarbeiter bearbeiten und Fahrzeug zuordnen: Fahrgemeinschaft ab der Unterkunft einteilen`
- ☐ Schritt 3 → « Frist (Werktage) » reste 1 → « Speichern »

Les lignes 7 à 9 (covoiturages) sont décidées et peuvent être saisies. Seul l'ajustement du Stamm qui les accompagne (Aufgabe 9 de l'Einsatzleitung) attend P3.

Les 5 étapes B optionnelles (`strafzettel#3`, `tank_beleg_fehlt#2`, `nachtrag#1`, `qualitaet_baustelle#3`, `problem_baustelle#3`) **ne sont pas** saisies.

---

## 6. Les liens QE1, QE2, QE4, QE5, QE6

**Il n'y a pas d'écran pour créer un lien.** Aucun écran n'a de champ von / nach / wenn / Stufe :
- les liens sont des lignes du **catalogue du code** (`src/lib/zwilling/drahtVorschlaege.js`) ;
- le bloc « Verbindungen (Stufe) » ne fait que **décider** (« Ja » / « Nein » / « Zurücknehmen ») un lien qui y figure déjà.

**Qui les pose.** M3, par un lot de code qui ajoute ces 5 lignes au catalogue, avec les ids réels des modèles créés au §3. Ensuite seulement, la Leitung les allume à l'écran.

**QE3 n'est pas repris** : S20 (`glocke:machbarkeit_angenommen`) démarre déjà `neue_baustelle` (un fait, un déclencheur).

**À transmettre à M3** (valeurs de PROPOSITION-QE §4) :

| # | von | nach | wenn | Stufe proposée |
|---|---|---|---|---|
| QE1 | `kalender:jaehrlich` | `qm_jahresbewertung` | en janvier, 1er jour ouvré | 2 (démarrage) |
| QE2 ⚑ P1 | `kalender:woechentlich` | `projekt_wochenstatus` | chaque lundi, tant que le grand projet dure | 2 ; à éteindre à la fin du projet |
| QE4 | `ende:qm_jahresbewertung` | `prozess_verbesserung` | mesure décidée | 1 |
| QE5 ⚑ P4 | `ende:projekt_wochenstatus` | `nachtrag` | prestation supplémentaire repérée | 1 ; `nachtrag#1` reste à l'Einsatzleitung |
| QE6 | `ende:altfall_klaerung` | `prozess_verbesserung` | la cause est dans un Ablauf | 1 |

**Stufe 2.** L'écran n'offre au plus que « Vorschlagen » (Stufe 1), et la Steuerung dit que les Stufen 2 et 3 ne sont « am Server noch nicht freigeschaltet ». QE1 et QE2 partent donc à 1 ; le passage à 2 viendra plus tard, par la Steuerung, après simulation.

**Gestes de la Leitung, une fois le lot M3 livré** (pour chaque lien QE1, QE2, QE4, QE5, QE6) :
- ☐ QE1 : Abläufe → « Vorschläge des Netzes » → « Verbindungen (Stufe) » → ligne `QE1` → « Ja » → « Ja, Vorschlagen erlauben »
- ☐ QE2 : même chemin → ligne `QE2` → « Ja » → « Ja, Vorschlagen erlauben » (⚑ P1 : seulement si la fin du projet est connue, pour savoir quand l'éteindre par « Nein »)
- ☐ QE4 : même chemin → ligne `QE4` → « Ja » → « Ja, Vorschlagen erlauben »
- ☐ QE5 : même chemin → ligne `QE5` → « Ja » → « Ja, Vorschlagen erlauben »
- ☐ QE6 : même chemin → ligne `QE6` → « Ja » → « Ja, Vorschlagen erlauben »

E1, E3 et E4 démarrent à la main : aucun lien.

---

## 7. Hors écran

- Le routage du signal `einweisung_fehlt` vers `sicherung` (au lieu de l'Einsatzleitung) est un **lot de code** (M9, clé AUS) : rien à saisir à l'écran.
- L'ancre `fest` suggérée pour `steuer_finanzamt#5` (ancrage le plus faible, 0,50) : le formulaire Abläufe n'a pas de champ pour poser une ancre, seulement « Verknüpfung lösen ». Rien à saisir ; à faire par code si on la veut.

---

## 8. POINTS OUVERTS — NE PAS SAISIR AVANT DÉCISION

### P1 — Date de fin du grand projet (Aufgabe 10 de `projekt_altlasten_steuer` ; lien QE2)
- Valeur : **à compléter** (absente des sources).
- Dépend de P1 : la fin de l'Aufgabe 10 (§2.1) ; l'arrêt de QE2 (§6) ; le démarrage hebdomadaire de E5.
- Geste prêt, une fois la date connue. L'écran n'a pas de « gültig bis » ; on pose la fin par « Entfällt ab Datum » au **lendemain** de la fin :
  - ☐ Stamm → « Aufgaben » → Projektmanagement, Altlasten & Steuern → Aufgabe 10 → « ab » : *à compléter (lendemain de la fin du projet)*
  - ☐ → « Entfällt ab Datum » → « Speichern »
  - ☐ À la même date : « Verbindungen (Stufe) » → ligne `QE2` → « Nein »

### P2 — Une Abteilung pour `projekt_altlasten_steuer` et `ausschreibung_qm`
- Aujourd'hui : aucune. Avec Q-V, une fonction sans Abteilung n'est visible que par la GF.
- Valeur : **à compléter** (Abteilung, ou « aucune, voulu »).
- **Pas de champ Abteilung** au Stamm (onglet « Funktionen » : Name, ordre, archiver). Si une Abteilung est choisie, M3 la pose par code ou serveur.
- Dépend de P2 : la visibilité de tout ce qui touche ces deux fonctions (§2, §3, X1 à X3). La saisie elle-même n'attend pas.

### P3 — Aufgabe position 9 de l'Einsatzleitung (covoiturages et véhicules par chantier) : partager ou déplacer
- Lien : les 3 lignes covoiturage de Q-R (§5, lignes 7, 8, 9).
- Cette Aufgabe porte le signal `fahrt_nach_planaenderung` ; après les 3 lignes, `verdrahten` dira `signal_umgezogen` (voulu, à valider).
- Valeur : **à compléter**. Choisir entre :
  - **partager** : la mécanique n'est pas décrite dans les sources ;
  - **déplacer vers `fuhrpark_uebergabe`** : le Titel de la nouvelle Aufgabe est absent des sources.
- Gestes prêts si « déplacer », une fois le Titel décidé :
  - ☐ Stamm → « Aufgaben » → Fuhrpark: Fahrzeugübergabe & Schäden → « Neue Aufgabe » : *à compléter* → « gültig ab » : *à compléter* → « Aufgabe anlegen » → « Speichern »
  - ☐ Stamm → « Aufgaben » → fonction `einsatzleitung` → Aufgabe 9 → « ab » : *même date* → « Entfällt ab Datum » → « Speichern »

### P4 — Un remplaçant pour `einsatzleitung`
- Le rapport Q-R le donne comme le vrai levier contre l'absence. Il suggère le titulaire de `sicherung` comme candidat (même Abteilung).
- Valeur : **à compléter** (quelle personne, à partir de quand). Aucun nom ici.
- Geste prêt :
  - ☐ Stamm → « Zuordnungen » → « Person » : *à compléter* → « Funktion » : fonction `einsatzleitung` → « Rolle » : Vertretung → « gültig ab » : *à compléter* → « gültig bis (leer = offen) » : *à compléter* → « Zuordnung anlegen » → « Speichern »

### P5 — Deux Fristen pour l'Aufgabe 8 de `projekt_altlasten_steuer` (relevé à la lecture de l'écran)
- La proposition donne deux règles :
  - KSt : « quartalsweise », « 3. Monat », Tag 3 ;
  - GewSt : « quartalsweise », « 2. Monat », Tag 8.
- L'écran n'accepte **qu'une Frist par Aufgabe**.
- Valeur : **à compléter**. Choisir entre :
  - une seule règle (laquelle ?) ;
  - deux Aufgaben distinctes : leurs Titel sont absents des sources.
- Les jours d'acompte sont aussi à confirmer avec le Steuerberater (réserve de PROPOSITION-QE §6).

---

## 9. Contrôle après saisie

- Stamm : `projekt_altlasten_steuer` a 12 Aufgaben actuelles, `ausschreibung_qm` en a 11. Fristen posées : 5 (P5 en attente).
- Abläufe : 5 modèles neufs (3 + 4 + 5 + 3 + 6 étapes) et 3 modèles complétés (`neue_baustelle` 7, `jahresabschluss` 6, `nichtkonformitaet` 5). 9 étapes Q-R changées de fonction.
- Chaque « Speichern » a répondu « Ablauf gespeichert. ». Un refus s'affiche en clair avec le numéro du Schritt : ne pas forcer, le signaler à M9.
- Liens : attendre le lot M3, puis 5 « Ja ».
