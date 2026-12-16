# Audit des Abläufe et des signaux (ABL-AUDIT, 16.12.2026)

Base : `reprise/planspiel-prod-1215`, le Planspiel qui part en prod cette nuit. Branche : `reprise/ablaeufe-audit-1216`. Audit en lecture seule, sans aucun changement dans `src/`.

Les mesures de prod ont été prises le 16.12. en lecture seule : chaque requête passe par `nurLesend`, dans une transaction `read only` avec `read_only: true`. On n'a lu que des comptes agrégés, sans aucun nom, id ni texte libre. Le script est `scripts/ablaeufe-1216/messung.mjs` et l'instantané `docs/ablaeufe-1216/messung-prod-1216.json`.

Annexes :
- [Annexe A, gestes](ANNEXE-A-GESTES.md) : inventaire complet des gestes d'écriture.
- [Annexe B, signaux](ANNEXE-B-SIGNAUX.md) : inventaire complet des signaux, avec trois corrections tirées de la prod en tête.
- [Proposition](PROPOSITION.md) et [tableaux générés](PROPOSITION-TABELLEN.md).

Règle de la Chefin, appliquée partout : **ce qui se fait HORS de l'application reste HORS du Planspiel.** Seul y entre ce qui se fait dans l'app ou ce qu'elle rend possible.

## 0. Chiffres clés

| mesure | avant | après la proposition |
|---|---|---|
| Abläufe | 53 | 58 : 7 retirés (dont altfall_klaerung, remplacé par fall_dossier), 2 issus de coupes (austritt_lohn, wochenbedarf), 10 neufs |
| pas | 251 (242 de la v2, 9 « nicht_anwendbar », 1 « neu » ; l'en-tête du code dit 252) | 182 (7 corrections de responsable, §8) |
| pas retirés | — | 74 : 57 hors app, 9 fantômes, 8 doublons |
| gestes métier de l'app portés par un Ablauf | 328 / 383 = **85,6 %** (strict : 83,3 %) | 383 / 383 (les 55 sans Ablauf sont couverts par les Abläufe neufs) |
| modules métier couverts | 28 / 33 (sans : anschlaege, bautagebuch, smart, tagesbericht, todo) | 33 / 33 |
| pas ancrés dans un écran ou un geste | 189 / 251 = 75,3 % | 182 / 182 (les pas Lohn restent en titre seul, non vérifiables : la paie n'est pas lue) |
| Abläufe qui ont tourné en prod | 17 / 53 (dossiers ou actions du moteur, tous en décembre) | — |
| Abläufe jamais lancés en prod | 36 / 53 | — |
| dossiers ouverts en prod | 70 / 76, dont **47 en retard** et 56 sans signal | — |
| actions du moteur sans destinataire | **60 / 106** | 0 visé : chaque pas a un porteur, un profil ou « wer die Funktion trägt » |
| Glocken sur 30 jours | 11 024, dont 2 673 lues au total (toutes périodes : 18 558) | voir §4 et §5 |
| Glocken sur 30 jours aux profils Kraftstoff, Fuhrpark et Unterkunft | **0, 0 et 0** | ces profils reçoivent leurs propres signaux |
| Glocken lues, Geschäftsführung | 0 / 2 830 | GF seulement en escalade |
| Glocken lues, Einsatzleitung | 17 / 3 709 | digest pour les suivis |
| signaux recensés (règles + registre + émetteurs serveur) | 88 sources ; 49 sans Ablauf | 60 types répartis ; 56 rattachés à un pas, 4 hors Planspiel |
| tâches planifiées liées aux signaux (24 Std.) | 966 passages ; 40 / Std. ; ≈ 1 150 s de calcul | voir §7, Charge |

## 1. Couverture : ce que l'app sait faire et quel Ablauf le porte

Méthode, détaillée en annexe A : on a recensé chaque geste qui écrit.
- `src/lib/befehle.metier.js` : 10 Befehle, tous portés.
- Les 65 repositories hors Lohn (les principaux s'appellent `repository.js`, pas `*Repository.js`).
- `data/repositories`, `lib/audit`, `lib/dokument/ablage`, `lib/ketten`, `lib/erfahrung`.
- Les appels rpc et `sSet` directs des 80 modules.

| | nombre |
|---|---|
| gestes d'écriture | 614 |
| techniques (réglage, démo, tutorial, Papierkorb, préférences) : hors taux | 231 |
| gestes métier | 383 |
| portés par au moins un pas d'Ablauf | 328 (**85,6 %**) |
| portés seulement par « informieren / antworten » (chat, dispoteam) | 9 (taux strict : 83,3 %) |
| sans Ablauf | **55** |

Les 55 gestes métier sans Ablauf (annexe A, tableau B) :

| groupe | gestes | exemple (fichier:ligne) | Ablauf proposé |
|---|---|---|---|
| Aufgabe delegieren und nachhalten | 16 | `src/modules/anforderungen/anforderungen.js:57-65`, `src/modules/koordination/repository.js:250,446` | `aufgabe_delegieren` |
| Tagesbericht und Wochenziele | 14 | `src/modules/tagesbericht/repository.js:218,294,647`, `zielgespraechRepository.js:169` | `tagesbericht`, `ziele_gespraech` |
| Bewertung und Stellungnahme | 7 | `src/modules/notation/repository.js:264,463,555,763` | `bewertung_stellungnahme` |
| Fall-Dossier zur Entscheidung | 5 | `src/modules/smart/dossierRepository.js:108,175,201` | `fall_dossier` (remplace `altfall_klaerung`) |
| Aushang am Schwarzen Brett | 3 | `src/modules/anschlaege/repository.js:74,213,323` | `aushang` |
| Einstufung und Funktionen | 3 | `src/modules/einsatzsteuerung/repository.js:75`, `src/modules/verwaltung/funktionenRepository.js:103` | `einstufung_funktionen` |
| Problem in der Fahrgemeinschaft | 3 | `src/modules/fahrgemeinschaft/repository.js:1585-1638` | `fahrgemeinschaft_problem` |
| Vertretung bei Abwesenheit | 2 | `src/modules/tagesbericht/repository.js:450,474` | `vertretung` |
| Bautagebuch führen | 2 | `src/modules/bautagebuch/repository.js:74,90` | `bautagebuch` |

Dans l'autre sens, **54 pas du catalogue n'ont aucun écran ni geste derrière eux** (annexe A, tableau C). Ce sont les familles Lexoffice (12), Zahlung (10), Ausgangsrechnung (8), Steuer et Bilanz (12) et quelques cas isolés. Avec les pas hors app relevés au §2, ils sont retirés (74 pas au total).

## 2. Hors app : les pas qui sortent du Planspiel

Ces pas se passent au téléphone, sur papier, dans Lexoffice, à la banque, chez le Steuerberater, sur un portail externe ou sur place, sans geste que l'app voie ou rende possible. Les lignes renvoient à `src/modules/tagesbericht/profilVerteilungV2.json`, la v2 en prod.

**KUNDE** — Contact client (appel, courrier) : aucun canal client dans l'app. (2)
- `abwesenheit_ersatz#3` (profilVerteilungV2.json:8) « Kunden über den Personalwechsel informieren »
- `rechnung_verfolgung#2` (profilVerteilungV2.json:213) « Ansprechpartner: Kunden wegen der offenen Rechnung kontaktieren »

**ORT** — Geste sur place (Unfallort, Sicherung) : l'app ne le voit pas et ne le rend pas possible. (2)
- `arbeitsunfall#2` (profilVerteilungV2.json:13) « Baustelle koordinieren: Unfallort prüfen und Sicherung anpassen »
- `problem_baustelle#2` (profilVerteilungV2.json:190) « Baustelle koordinieren: vor Ort klären und Sicherung anpassen »

**LEX** — Buchung in Lexoffice : se fait dans Lexoffice, pas dans l'app (seuls les Tankbelege ont un pont, et il reste manuel). (13)
- `auslagen#4` (profilVerteilungV2.json:25) « Beleg in Lexoffice zuordnen »
- `eingangsrechnung#1` (profilVerteilungV2.json:43) « Rechnungsprüfung, Eingangsrechnung in Lexoffice zuordnen und Partner pflegen »
- `einsatz_zur_rechnung#7` (profilVerteilungV2.json:54) « Ausgangsrechnung in Lexoffice zuordnen (DB, Raten) und Zahlung verfolgen »
- `fahrzeug#5` (profilVerteilungV2.json:67) « Werkstatt- oder Versicherungsrechnung in Lexoffice zuordnen »
- `fahrzeug_schaden#6` (profilVerteilungV2.json:87) « Werkstatt- oder Versicherungsrechnung in Lexoffice zuordnen »
- `materialbestellung#4` (profilVerteilungV2.json:126) « Lieferantenrechnung in Lexoffice zuordnen »
- `mietmaterial#5` (profilVerteilungV2.json:135) « Mietrechnung in Lexoffice zuordnen »
- `nachtrag#7` (profilVerteilungV2.json:158) « Nachtragsrechnung in Lexoffice zuordnen »
- `storno_ausgangsrechnung#5` (profilVerteilungV2.json:233) « Storno in Lexoffice zuordnen »
- `tankbeleg#3` (profilVerteilungV2.json:260) « Tankrechnung in Lexoffice zuordnen »
- `unterkunft#7` (profilVerteilungV2.json:270) « Rechnung der Unterkunft in Lexoffice zuordnen »
- `unterkunft_auszug#4` (profilVerteilungV2.json:277) « Schlussrechnung der Unterkunft in Lexoffice zuordnen »
- `ust_bwa#3` (profilVerteilungV2.json:308) « Ausgangsrechnungen des Monats in Lexoffice zuordnen »

**ZAHL** — Zahlung / Kontoführung : aucun écran ni geste dans l'app (modules/konto n'écrit rien). (14)
- `auslagen#5` (profilVerteilungV2.json:26) « Zahlung erfassen »
- `eingangsrechnung#3` (profilVerteilungV2.json:45) « Zahlung in der Eingangs- und Ausgangsrechnungs-Tabelle erfassen »
- `fahrzeug#6` (profilVerteilungV2.json:68) « Zahlung erfassen »
- `fahrzeug_schaden#7` (profilVerteilungV2.json:88) « Zahlung erfassen »
- `materialbestellung#6` (profilVerteilungV2.json:128) « Zahlung erfassen »
- `monatsabschluss_lohn#6` (profilVerteilungV2.json:148) « Kontoführung: Lohnzahlungen anweisen und abgleichen »
- `rechnung_verfolgung#1` (profilVerteilungV2.json:212) « Verfolgung Ausgangsrechnungen: offene Posten feststellen »
- `rechnung_verfolgung#4` (profilVerteilungV2.json:215) « Zahlung erfassen oder Mahnung vorbereiten und berichten »
- `strafzettel#6` (profilVerteilungV2.json:242) « Zahlung erfassen »
- `tank_beleg_fehlt#5` (profilVerteilungV2.json:248) « Rückzahlung oder Abzug in der Kontoführung abgleichen »
- `tankbeleg#4` (profilVerteilungV2.json:261) « Kontoführung: Zahlung abgleichen »
- `unterkunft#8` (profilVerteilungV2.json:271) « Zahlung erfassen »
- `vorschuss#2` (profilVerteilungV2.json:313) « Kontoführung: Vorschuss auszahlen und erfassen »
- `steuer_finanzamt#5` (profilVerteilungV2.json:342) « Kontoführung: Steuerzahlung erfassen und abgleichen »

**RE** — Ausgangsrechnung schreiben, Tabelle, Storno : pas dans l'app (ln/rechnungRepository.js ne fait que le rapprochement Rechnung↔LN). (7)
- `baustellenende#3` (profilVerteilungV2.json:39) « Schlussrechnung der Baustelle vorbereiten und schreiben »
- `einsatz_zur_rechnung#4` (profilVerteilungV2.json:51) « Rechnung vorbereiten und schreiben »
- `einsatz_zur_rechnung#5` (profilVerteilungV2.json:52) « Ausgangsrechnungs-Tabelle pflegen »
- `nachtrag#6` (profilVerteilungV2.json:157) « Ausgangsrechnungs-Tabelle pflegen »
- `storno_ausgangsrechnung#1` (profilVerteilungV2.json:229) « Storno prüfen und erstellen »
- `storno_ausgangsrechnung#2` (profilVerteilungV2.json:230) « Bearbeitung Storno in der Ausgangsrechnungs-Tabelle »
- `storno_ausgangsrechnung#4` (profilVerteilungV2.json:232) « Korrigierte Rechnung vorbereiten, schreiben und in der Ausgangsrechnungs-Tabelle eintragen »

**STB** — Steuerberater, Finanzamt, Bilanz : hors de l'app. (13)
- `einsatz_zur_rechnung#8` (profilVerteilungV2.json:55) « Steuerberater: Rechnungen übermitteln »
- `jahresabschluss#3` (profilVerteilungV2.json:98) « Bilanz – Vorbereitung: Inventarliste und Unterlagen »
- `jahresabschluss#4` (profilVerteilungV2.json:99) « Konten abstimmen und offene Posten klären (Steuerberater) »
- `jahresabschluss#5` (profilVerteilungV2.json:100) « Bilanz vorbereiten und mit dem Steuerberater abgeben (Jahresabschluss) »
- `jahresabschluss#6` (profilVerteilungV2.json:101) « Koordination der Umsatzsteuer, Körperschaftsteuer und Gewerbesteuer: Jahreserklärungen mit dem Steuerberater abstimmen »
- `monatsabschluss_lohn#7` (profilVerteilungV2.json:149) « Steuerberater: Lohnjournal übermitteln »
- `storno_ausgangsrechnung#6` (profilVerteilungV2.json:234) « Steuerberater informieren »
- `ust_bwa#2` (profilVerteilungV2.json:307) « Eingangsrechnungen des Monats vollständig zuordnen und Umsatzsteuer-Voranmeldung vorprüfen »
- `ust_bwa#4` (profilVerteilungV2.json:309) « Prüfung der Umsatzsteuer-Voranmeldung und BWA anfordern »
- `steuer_finanzamt#1` (profilVerteilungV2.json:338) « Steuerbescheide prüfen und Einspruchsfristen überwachen: Schreiben des Finanzamts aufnehmen, Frist erfassen »
- `steuer_finanzamt#2` (profilVerteilungV2.json:339) « Steuerberater — allgemeine Fragen: Buchungsunterlagen zum Bescheid bereitstellen »
- `steuer_finanzamt#3` (profilVerteilungV2.json:340) « Steuerangelegenheiten – Kommunikation mit Finanzamt und Steuerberater: Bescheid prüfen, Vorschlag an die GF »
- `steuer_finanzamt#4` (profilVerteilungV2.json:341) « Steuerbescheide prüfen und Einspruchsfristen überwachen: Entscheidung umsetzen (Einspruch oder Zahlung) »

**APP** — Améliorer l'app et les tableurs : travail hors de l'app. (3)
- `prozess_verbesserung#1` (profilVerteilungV2.json:200) « Prozessautomatisierung: Verbesserung beschreiben »
- `prozess_verbesserung#2` (profilVerteilungV2.json:201) « Optimierung der App und der Excel-Tabellen umsetzen (Verwaltungs-Cockpit) »
- `prozess_verbesserung#3` (profilVerteilungV2.json:202) « QM-Freigabe der Vorlagen, neuen Ablauf einführen und alle Beteiligten schulen »

**PAPIER** — Courrier papier (Anhörungsbogen) : aucun objet dans l'app. (1)
- `strafzettel#4` (profilVerteilungV2.json:240) « Anhörungsbogen beantworten »

**EXTERN** — Portail externe sans lien (Vergabeportale, dépôt de l'offre). (2)
- `ausschreibung_angebot#1` (profilVerteilungV2.json:324) « Vergabeportale und Ausschreibungen sichten: Vergabeunterlagen anfordern, Fristen erfassen, Teilnahme vorschlagen »
- `ausschreibung_angebot#6` (profilVerteilungV2.json:329) « Angebotsunterlagen zusammenstellen und Abgabefristen überwachen: Angebot nach Freigabe der GF fristgerecht abgeben »

**Fantômes (9) et doublons (8)** : la liste et la raison de chacun figurent dans [PROPOSITION-TABELLEN.md §2](PROPOSITION-TABELLEN.md).

**Pas gardés mais dont le titre décrivait un geste hors app** (on garde le geste de l'app, on retire le reste) :

| pas | avant | après |
|---|---|---|
| `wochenplan_bestaetigung#5` (profilVerteilungV2.json:321) | « Schichtverfolgung: jeden Morgen **Anruf** und Ankunft prüfen » | « Ankunft prüfen: Check-in der Mitarbeiter zum Schichtbeginn » (le check-in est dans l'app : `ma_checkin_fehlt`) |
| `ln_anforderung#2` (:105) | « LN anmahnen und **Unterschrift des Kunden einholen** » | « LN anmahnen (digitale Unterschrift in der App) » |
| `nachtrag#4` (:155) | « Nachtrag **beim Kunden einreichen** und der GF vorlegen » | « Nachtrag der Geschäftsführung zur Entscheidung vorlegen » |
| `unterkunft_problem#1` (:286) | « … **mit dem Vermieter klären** » | « Problem in der Unterkunft übernehmen » |
| `ausschreibung_angebot#4` (:327) | « Angebot erstellen: LV kalkulieren » | « Leistungsverzeichnis in der App kalkulieren und Preise festlegen » |
| `arbeitsunfall#3` (:14) | « Unfallanzeige **an die BG senden** » | « Verbandbuch prüfen und BG-Unfallanzeige fristgerecht erledigen » (la Frist BG est dans l'app : `n3-bg-frist`) |
| `qualitaet_baustelle#5`, `unterweisung_schulung#1,#5`, `nachweis_ablauf#4` | « … **Ecota**-Zertifikat / -Nachweis » | sans Ecota : aucune occurrence d'Ecota dans le code de l'app |

## 3. Découpage

Critères :
- un pas = un geste, dans un écran, porté par un profil (ou par des parties parallèles) ;
- un passage de main = une frontière de pas ;
- ce qui se fait en même temps par plusieurs métiers = **une** étape en « teile », pas une file.

**Trop gros**, avec plusieurs métiers ou plusieurs moments dans un seul Ablauf :

| Ablauf | constat | proposition |
|---|---|---|
| `austritt` (8 pas, 6 profils) | les rendus (véhicule, matériel, logement, carburant) se suivent en file alors qu'ils sont parallèles ; la paie y est mêlée | `austritt` : 3 pas, dont une étape « teile » ; `austritt_lohn` : titres seuls |
| `wochenplan_bestaetigung` (5 pas, 5 profils) | 4 métiers en file derrière un envoi de plan | `wochenplan_bestaetigung` (envoi et check-in) + `wochenbedarf` (une étape « teile » pour 4 métiers) |
| `neue_baustelle` (7 pas) | mêle l'offre (avant la commande) et le démarrage (après) ; véhicule, logement et QM en file | offre → `angebot_auftrag` ; démarrage : 4 pas, dont une étape « teile » |
| `fahrzeug_schaden` (7 pas) | Fuhrpark puis EL en file sur une panne urgente | une étape « teile » de 4 Std. ; Lexoffice et Zahlung sortis |
| `baustellenende`, `schicht_tausch`, `fahrzeug_rueckgabe` | rendus et ajustements en file | une étape « teile » chacun |

**Trop fins**, avec un même profil au même écran sur plusieurs pas :
- `fahrzeug_nehmen#1+#3` ;
- `mietmaterial#3+#4` ;
- `nichtkonformitaet#4+#5` ;
- `qm_jahresbewertung` (4 pas QM → 2) ;
- `projekt_wochenstatus#2+#3` ;
- `jahresabschluss`, qui devient `inventur` (une étape « teile »).

Ce sont 13 pas fondus. `audit_probe` (1 pas) reste : le moteur le démarre en prod.

**Doublons**, avec le même geste dans deux Abläufe :

| doublon | gardé dans | retiré de |
|---|---|---|
| « Fahrzeugrückgabe prüfen » | `fahrzeug_rueckgabe` | — (`austritt` et `baustellenende` le gardent comme partie « teile ») |
| « Lagerbestand verfolgen » | `materialbestellung#1` | `material_qr#3` |
| « Materialbestellung für den Ersatz » | `materialbestellung` | `material_verlust#5` |
| « Mitarbeiter zuweisen / Unterkunft mitteilen » | `unterkunft_einzug#1,#2` | `unterkunft#5,#6` |
| « Tankgeld oder Unterkunft abwägen » | `unterkunft#2` | `tank_kontrolle#3` |
| « Tankbelege für Lexoffice » | `tankbeleg#2` | `ust_bwa#1` |
| « LN nachreichen » | `ln_anforderung#2` | `rechnung_verfolgung#3` |
| « LN / Einsatztabelle anpassen » | `ln_anforderung#4` | `storno_ausgangsrechnung#3` |

**Pas qui ne collent pas aux écrans** : les 54 fantômes du §1. Il faut y ajouter 11 pas qui ne tiennent que par un écran générique (annexe A, fin du tableau C) ; ils sont gardés quand un geste existe, retirés sinon (`tank_kontrolle#4`).

**Trop tôt ou trop tard dans l'Ablauf** :
- `ln_anforderung` démarre avant que le Zeitbefund soit validé. Il démarre désormais « quand la semaine est close et le Zeitbefund confirmé ».
- `neue_baustelle#1` (l'offre) sort de l'Ablauf de démarrage.
- `fuehrerschein_kontrolle` et `nachweis_ablauf` démarrent désormais 30 jours avant l'échéance.

**Fristen**, avant → après : 15 Fristen corrigées. Les pas urgents passent en Std., les pas sur place en jours calendaires.

| pas | avant | après | raison |
|---|---|---|---|
| ersatz (`abwesenheit_ersatz#1`, neuf) | — | 4 Std. | Schicht à couvrir le jour même |
| `arbeitsunfall#1` | 0 WT | 2 Std. | urgence |
| `arbeitsunfall#2` (BG) | 3 WT | 1 WT | la BG compte en jours calendaires : 3 WT dépassaient l'échéance un vendredi |
| `fahrgemeinschaft_ausfall#1,#2` | 0 WT | 2 et 4 Std. | le transport du lendemain matin |
| `fahrzeug_schaden#1` | 0 WT | 4 Std. | urgence |
| `fahrzeug_nehmen#1` | 0 WT | 1 WT | 13 dossiers sur 22 en retard en prod : la Frist 0 est irréaliste pour une demande non urgente |
| `problem_baustelle#1,#2` | 0 / 2 WT | 2 / 8 Std. | réponse au Mitarbeiter le jour même |
| `material_verlust#1` | 0 WT | 8 Std. | |
| `tankbeleg#1` | 0 WT | 4 Std. | le Mitarbeiter attend pour tanker |
| `unterkunft_problem#1` | 1 WT | 8 Std. | |
| `nachtrag#5` | 10 WT | 5 WT | 10 WT sans signal : le Nachtrag se perd |
| `wochenplan_bestaetigung` check-in | 0 WT | 1 Std. | check-in manqué = Schicht en danger |

## 4. Signaux

L'inventaire complet est en annexe B : 52 règles de la file, 2 signaux du registre serveur et 34 émetteurs serveur, soit 88 sources. 49 n'ont aucun Ablauf. La mesure prod est dans `messung-prod-1216.json` (`typ_drole` : destinataires par profil sur 30 jours).

**Qui le reçoit, par profil, en prod sur 30 jours** :

| profil | Glocken 30 j. | lues (total) | constat |
|---|---|---|---|
| Administrator (master) | 2 969 | 2 049 | reçoit presque tout en copie |
| Geschäftsführung (chefin) | 1 663 | **0** | copie de tout ce qui touche la planification : saturation |
| Einsatzleitung | 1 762 | **17** | `zuweisung_status` seul : 656 en 30 jours, une Glocke par réponse |
| Mitarbeiter | 2 543 | 482 | |
| Verwaltung | 617 | 6 | reçoit `schicht_zuweisung`, `kraftstoff_anfrage`, `tankbeleg_*` : rien à faire |
| LN-Management | 513 | 12 | reçoit `kraftstoff_anfrage`, `unterkunft_*` |
| Materialwirtschaft | 372 | 101 | reçoit `fz_bedarf`, `fz_tuev`, `fz_protokoll` (Fuhrpark) |
| Lohnbuchhaltung | 244 | 2 | reçoit `kraftstoff_freigabe`, `unterkunft_entscheidung`, `schicht_zuweisung`, `dokument_ablauf` et 6 flux `anforderung_ueberfaellig_*` hors paie |
| QM | 141 | 4 | `dokument_ablauf`, `unterkunft_entscheidung`, `schicht_zuweisung` |
| Projektmanager | 107 | 0 | |
| Teamleiter | 93 | 0 | `kraftstoff_freigabe` |
| **Kraftstoff** | **0** | 0 | ses 5 signaux vont à 5 autres profils |
| **Fuhrpark** | **0** | 0 | ses signaux vont à Material, master, chefin |
| **Unterkunft** | **0** | 0 | ses signaux vont à 7 autres profils |
| Statistiker | 0 | 0 | `statistik_daten_unvollstaendig` va à master et chefin |
| Fahrgemeinschaft | 0 | 0 | |

**Trop tôt**, avant que la donnée existe :
- `rechnung_fehlt` part dès la semaine en cours (`src/lib/entscheidungen.js:1726`) ;
- `ln_fehlt` part avant la validation du Zeitbefund ;
- la Frist de 2 Werktage des Klärungen LN est comptée sans jours fériés (`20261130121000:16`).

**Trop tard**, après l'échéance :
- `einweisung_fehlt` part au début de la Schicht ;
- `fuehrerschein_laeuft_ab` part une fois le permis expiré ;
- BG : la GF est appelée à J+3, le jour de l'échéance ;
- NK S110/S111 démarrent après la Frist ;
- `schicht_ohne_ersatz_eskalation` part à J-1 ;
- les paliers d'escalade (1/2/3/5 WT après la Frist, `src/lib/zwilling/reglerSimulation.js:108`) s'appliquent aussi aux pas urgents à Frist 0, si bien que la GF arrive à J+5 WT.

**Délais** :
- 1re Mahnung Tankbeleg à J+3 pour une Frist de pas de 2 WT ;
- retour de matériel signalé à 7 jours pour une Frist de 1 WT ;
- `vorschuss` et `nachtrag` ont des pas à 10 WT sans signal intermédiaire.

**Doublons** :
- 11 familles (annexe B).
- `netz:signal_einmal_1204` est **an** en prod, mais il replie seulement l'affichage. Les jobs serveur écrivent et poussent toujours une ligne par voie.
- TÜV : 4 voies, avec `fuhrpark-tuev-60`, `n3-fz-tuev-sortie`, `fuhrpark-glocken` et la règle du navigateur.
- LN de la semaine : 3 voies, dont `n3-ln-kw-fehlt-alle` (lundi 05:35 UTC) et `ln-offenbach-ln-fehlt` (lundi 05:30 UTC).
- `tankbeleg_eingereicht` et `tankbeleg_ergaenzt` pour le même Beleg.
- `zuweisung_status` et `bestaetigung_offen` pour la même réponse.

**Mauvais profil ou personne** :
- les profils Kraftstoff, Fuhrpark, Unterkunft et Statistiker, voir le tableau ci-dessus ;
- les 6 flux `anforderung_ueberfaellig_*` envoient tous à `lohn` ;
- `kette_schritt_wartet` (« wartet auf dich ») ne va qu'à master et EL ;
- **60 des 106 actions du moteur n'ont aucun destinataire** (`netz_motor_aktionen.empfaenger` vide) : `tankbeleg` 21, `tank_beleg_fehlt` 11, `abwesenheit_ersatz` 9, `fahrzeug_nehmen` 9, `wochenplan_bestaetigung` 5 ;
- 56 des 76 dossiers ouverts n'ont aucun signal.

**Sans Ablauf** : 49 sources. Il y a 6 règles hors registre (`rechnung_ueberfaellig`, `bg_anzeige_frist`, `stunden_ohne_lv`, `traeger_ohne_recht`, `problem_gemeldet`, `ln_zeitbefund_offen`) : `src/lib/zwilling/signalRegister.js:60-65` ne lit que FILE, SCHALTER et C2. Il y a aussi 18 émetteurs serveur.

**Autopilots et Lexoffice** :
- `autopilot:geld_1214` = **aus** en prod (vérifié), et la garde exige les deux clés (`supabase/migrations/20261214160000_geld_autopilot_lexoffice.sql:72-85`).
- `zwilling:autopilot_1214` = **an** en prod. Le domaine « netz » s'allume avec cette seule clé maîtresse.
- ⚠ `kraftstoff:lexoffice_1201` = **an** en prod. Un Tankbeleg **validé à la main** part ensuite tout seul vers Lexoffice, par le job `kraftstoff-lexoffice` toutes les 5 minutes. La validation reste humaine, mais l'envoi est automatique. On le signale à REPRISE au regard de la règle « Lexoffice jamais automatique » ; rien n'est changé ici, puisqu'il n'y a aucune écriture en prod.

## 5. Profils : ce qu'ils voient et ce qu'ils devraient voir

Ce sont des comptes agrégés, sans aucun nom. Les colonnes « pas portés » comptent les pas où le profil porte le pas ou une partie « teile ». « Personnes » donne le nombre de comptes dans ce profil en prod. Dans le Planspiel, chaque profil du bureau a son bâtiment, ses pas (« Du bist dran ») et ses signaux. Le Mitarbeiter n'a pas de bâtiment : ses gestes sont les **déclencheurs** des Abläufe.

| profil | personnes | pas portés : avant → après | Glocken 30 j. | ce qu'il voit aujourd'hui | ce qu'il devrait voir |
|---|---|---|---|---|---|
| Administrator (master) | 2 | 24 → 1 | 2 969 | 24 pas de Zahlung et de Lexoffice qu'il ne fait pas dans l'app, et une copie de presque tous les signaux | le Regler et les escalades ; son pas d'app (Konto einrichten) |
| Geschäftsführung (chefin) | 3 | 0 → 7 | 1 663 (0 lue) | aucun pas, mais des copies de tout | ses décisions dans l'app (Fall-Dossier, Nachtrag, Ereignis, Funktionsliste, Tagesberichte, Wochenziele, Zielgespräch) ; les signaux seulement au 3e palier |
| Teamleiter | 2 | 4 → 6 | 93 | des Glocken carburant | les absences de son équipe, le Bautagebuch, les problèmes sur le chantier |
| Einsatzleitung | 3 | 43 → 39 | 1 762 (17 lues) | une Glocke par réponse du Wochenplan | un digest du matin, des signaux immédiats seulement pour une Schicht en danger |
| Statistiker | 1 | 4 → 4 | 0 | rien | `statistik_daten_unvollstaendig` (hebdomadaire) |
| Kraftstoff | 1 | 13 → 10 | **0** | rien | demandes, Belege, doublons |
| Fuhrpark | 1 | 26 → 24 | **0** | rien | besoins en véhicules, TÜV, protocoles, permis 30 jours avant |
| Verwaltung | 4 | 36 → 18 | 617 (6 lues) | des signaux carburant et Schicht qui ne la concernent pas | Nachweise, Anträge, Aushang, Funktionen ; ses 16 pas Lexoffice, Steuer et Zahlung sortent |
| Lohnbuchhaltung | 2 | 15 → 15 (titres seuls, gris) | 244 | 6 flux de rappel hors paie et des copies carburant et logement | ses pas en titre seul, gris, jamais joués ; aucun signal hors paie |
| Materialwirtschaft | 3 | 17 → 16 | 372 | les signaux Fuhrpark | le matériel seulement |
| LN-Management | 4 | 23 → 14 | 513 | des signaux carburant et logement | les LN, seulement une fois le Zeitbefund confirmé |
| Projektmanager | 2 | 25 → 12 | 107 | 13 pas de Steuer, Rechnung et Altfall hors app | l'offre, le Nachtrag, le controlling, le Fall-Dossier |
| Unterkunft | 1 | 18 → 17 | **0** | rien | les décisions et candidats de logement |
| Fahrgemeinschaft | 1 | 4 → 4 | 0 | rien | ses problèmes et ses absences de conducteur |
| QM | 3 | 22 → 17 | 141 | `dokument_ablauf`, `schicht_zuweisung` | les NK, avec signal **avant** la Frist |
| Mitarbeiter | 90 | déclencheur | 2 543 | `push_fehlt` (176), confirmations | ses propres demandes et rappels, une fois |

## 6. Ce qui tourne vraiment en prod (lecture seule, comptes agrégés)

`netz_motor_vorgaenge` et `netz_motor_aktionen` : **17 des 53 Abläufe ont tourné**, tous en décembre 2026, avec 76 dossiers et 106 actions du moteur.

| Ablauf | dossiers (ouverts / en retard) | actions du moteur (sans destinataire) |
|---|---|---|
| `fahrzeug_nehmen` | 26 (22 / 13) | 13 (9) |
| `abwesenheit_ersatz` | 18 (18 / 18) | 9 (9) — le pas 1 est « nicht_anwendbar » (Lohn) : personne ne le reçoit |
| `fahrzeug_schaden` | 13 (13 / 5) | 9 (0) |
| `monatsabschluss_lohn` | 4 (4 / 4) | 3 (3) |
| `wochenplan_bestaetigung` | 3 (1 / 0) ; 2 fermés après la Frist | 11 (5, dont 4 simulées) |
| `fahrzeug_rueckgabe` | 3 (3 / 0) | 3 |
| `projekt_controlling` | 2 (2 / 1) | 0 |
| `tankbeleg` | 0 | 21 (**21**) — fermetures sans destinataire |
| `tank_beleg_fehlt` | 0 | 11 (11) |
| `audit_probe`, `einsatz_zur_rechnung`, `fahrzeug`, `fuehrerschein_kontrolle`, `jahresabschluss`, `tank_kontrolle`, `ust_bwa`, `ln_anforderung` | 1 chacun (ou 0) | 1 à 5 |

**Jamais lancés (36)** : arbeitsunfall, auslagen, austritt, baustellenende, eingangsrechnung, fahrgemeinschaft_ausfall, material_qr, material_verlust, materialbestellung, mietmaterial, mitarbeitergespraech, nachtrag, nachweis_ablauf, neue_baustelle, neueinstellung, nichtkonformitaet, problem_baustelle, prozess_verbesserung, qualitaet_baustelle, rechnung_verfolgung, schicht_tausch, sicherungsplan, storno_ausgangsrechnung, strafzettel, unterkunft, unterkunft_auszug, unterkunft_einzug, unterkunft_problem, unterweisung_schulung, urlaub_antrag, vorschuss, ausschreibung_angebot, qm_jahresbewertung, steuer_finanzamt, altfall_klaerung, projekt_wochenstatus.

Plusieurs de ces Abläufe ont pourtant des gestes très fréquents en prod (`urlaub_antrag` avec `antrag_neu` 165 / 30 j., `unterkunft` avec `unterkunft_entscheidung` 336 / 30 j., `material_qr`). Leur déclencheur n'est **pas câblé** au moteur : ils n'existent que dans le catalogue. La proposition donne à chaque Ablauf un `ausloeser`, le geste de l'app qui le démarre.

Signaux du moteur par famille (`netz_motor_aktionen.signal`) : glocke:tankbeleg_eingereicht 21, sans signal 20, ereignis:plan 11, glocke:tankbeleg_mahnung 11, kalender:* 27, ereignis:fuhrpark 8, autres ≤ 3.

Sur 102 types de Glocke vus en prod, 79 sont actifs sur 30 jours. Le tableau §4 des [tableaux générés](PROPOSITION-TABELLEN.md) donne l'avant par profil pour chaque signal proposé.

## 7. Charge (complément REPRISE : le serveur doit rester rapide)

### 7.1 Avant, mesuré en prod (`cron.job`, `cron.job_run_details` sur 24 Std., `pg_stat_statements` depuis le 22.10.)

| mesure | valeur |
|---|---|
| tâches planifiées actives | 52 |
| passages en 24 Std., toutes tâches | 6 108 (≈ 254 / Std.) |
| passages liés aux signaux en 24 Std. | **966 (≈ 40 / Std.)**, soit ≈ 1 150 s de calcul par jour |
| tâches à la minute | `netz-perf-weiter`, `push-uhr`, `dokumente-blob-nachzug` (1 440 passages / jour chacune) |
| `waechter-uhr` (*/5) | 288 passages × ≈ 3,1 s = **≈ 885 s / jour**, la plus lourde |
| `netz-motor` (*/15) | 96 × 1,7 s ; `netz_motor_ticken` : 925 ms en moyenne par appel, 1 355 s cumulées |
| `netz-vorschlaege` + `netz-vorschlaege-folgen` (*/15 chacun) | 192 passages ; `netz_vorschlaege_folgen` : 314 ms en moyenne |
| `team-anforderung-auto-erinnern` (*/15) | 96 passages ; 3 717 appels cumulés |
| `waisen-berechnen-stuendlich` | 24 × 4,8 s |
| `ma-fristen-glocken` (quotidien) | 1 × 8 s ; 3,65 s en moyenne par appel |
| lecteurs lourds appelés par l'écran | `zwilling_regler_lesen` 2,6 s / appel ; `netz_geld_stufe1_verlauf` 1,75 s ; `netz_zwilling_verlauf_roh` 1,3 s |

**Sondages et recalculs à chaque écran** (client) :
- `src/modules/zwillingRegler/laden.js:71-75` relit le catalogue de quatre façons à la fois : toutes les 5 minutes, toutes les 30 secondes (contrôle de tampon, si `sofortAn`), au signal du serveur (`zwillingEchtzeit`) et à chaque retour sur l'onglet.
- `src/modules/zwillingZustand/laden.js:81` relit toutes les 2 minutes.
- `src/modules/zwillingRegler/conceptReste/laden.js:65` relit toutes les 5 minutes.
- `src/modules/zwillingRegler/etape6/components/Vorausblick.jsx:130` recalcule toutes les 5 minutes.
- Au total, un onglet Leitung ouvert fait **≈ 66 lectures par heure** sans aucun changement, et jusqu'à 186 avec le tampon de 30 secondes.

**Requêtes en double** :
- TÜV : 6 tâches Fuhrpark, deux fois par jour chacune (`fuhrpark-fristen`, `-tuev-60`, `-fs-60`, `-glocken`, `-adac`, `n3-fz-tuev-sortie`). Elles lisent les mêmes véhicules, soit 12 passages pour un seul fait quotidien.
- LN de la semaine : `n3-ln-kw-fehlt-alle` et `ln-offenbach-ln-fehlt`, le même lundi, à 5 minutes d'écart.
- `netz-vorschlaege`, `netz-vorschlaege-folgen` et `netz-motor` sondent tous trois les mêmes faits toutes les 15 minutes, au lieu de réagir à l'écriture du fait.

### 7.2 Après

| mesure | avant | après | comment |
|---|---|---|---|
| **le Planspiel sous `concept:ablaeufe_v2_1216`** | — | **0 requête de plus par écran** | le catalogue v2-1216 est un fichier statique lu par `quellenFuer` à la place de la v2 ; aucune lecture, aucun intervalle, aucun RPC neuf (prouvé par banc, phase 2) |
| un signal = un fait | 4 voies TÜV, 3 voies LN | 1 voie | `signale-spec.mjs` : une ligne par fait, un canal (`sofort`, `digest` ou `still`) |
| Glocken « suivi » (`zuweisung_status`, `ist_abweichung`, `kraftstoff_freigabe`, `dokument_ablauf`, …) | 6 376 / 30 j. (+ 171 qui ne sonneront plus : `still`) | ≤ 1 digest par profil et par jour | `kanal: digest` |
| copies GF / Admin | ≈ 4 600 / 30 j. | escalade seulement (3e palier) | `PALIERS` |
| tâches Fuhrpark | 12 passages / jour | 2 (une tâche, deux heures pour l'heure d'été) | **migration : à faire avec REPRISE** |
| `netz-vorschlaege`, `-folgen`, `netz-motor` | 288 passages / jour, ≈ 230 s | sur événement (déclencheur à l'insertion d'un fait) + 1 balayage de sûreté par heure, soit 72 passages | **migration : à faire avec REPRISE** |
| `team-anforderung-auto-erinnern` | 96 / jour | 24 / jour (horaire : les Fristen sont en jours) | **migration : à faire avec REPRISE** |
| sondage client `zwillingRegler/laden.js` | 12 + 120 lectures / Std. | 0 quand le signal temps réel est branché, sinon 12 / Std. | proposé, hors du périmètre Planspiel : à faire avec REPRISE |

Les lignes « migration » ne sont **pas** appliquées, puisqu'aucune migration ne se fait sans REPRISE. Elles sont décrites dans PROPOSITION.md §5 avec le gain attendu : ≈ 30 % de passages en moins pour les tâches de signaux (966 → ≈ 650 / jour) et ≈ 160 s de calcul de moins par jour sur les seuls moteurs Netz.

## 8. Le responsable de chaque Schritt (complément REPRISE, 16.12)

Pour chaque Schritt, et pour chaque partie « teile », il y a **un** responsable :
- **Profil** : celui qui peut vraiment faire le geste. Le droit est vérifié dans `SCHREIB_BEREICHE` (`src/lib/roles.js`), la liste que `darfSchreiben()` juge et que le serveur reproduit. Le générateur refuse un profil sans le droit, et un banc le revérifie.
- **Compte** : les Träger du profil lus au serveur (`zwilling_traeger_lesen` : les comptes choisis, sinon les comptes actifs du profil principal). Dans le code, on ne manipule que des identifiants ; ici, on ne donne que des comptes. 0 compte → « kein Verantwortlicher », dit en clair : le Schritt passe au suppléant, il n'est jamais envoyé en silence.
- **Suppléant** : la Vertretung réglée, si elle a le même droit ; sinon la proposition du code (`VERTRETUNG_VORSCHLAG`), si elle a le droit ; sinon le premier profil du domaine qui a le droit ; sinon la direction.
- **Signal** : le signal d'un Schritt va à son responsable. L'escalade va au suppléant (+1 jour ouvré, ou +4 Std. pour l'urgent), puis à la Geschäftsführung (+3 jours ouvrés, ou +8 Std.). Le générateur refuse un signal adressé à un profil qui ne porte pas le pas.

**Mesure prod** (comptes seulement) :
- La table des Vertretungen est **vide** : aucun suppléant n'est réglé. Le suppléant du catalogue sert donc partout ; à faire régler dans le Regler.
- Kraftstoff, Fuhrpark, Unterkunft, Fahrgemeinschaft et Statistiker n'ont aucun compte principal actif : ils ne tiennent que par des Träger choisis à la main.
- Les mauvais destinataires mesurés (§4 et §6) sont corrigés dans le plan des signaux : 60 actions sans destinataire, Kraftstoff, Fuhrpark et Unterkunft qui ne recevaient rien, Lohn avec 6 flux hors paie, GF et EL noyés.

<!-- VERANTWORTUNG:BEGIN (généré par scripts/ablaeufe-1216/katalog-bauen.mjs) -->
Profils sans compte en prod : aucun. Vertretung réglée en prod : 0 profil(s) sur 15. Porteurs (pas + parties) : 218, dont 0 « kein Verantwortlicher ». Corrections de responsable : 7.

| Schritt | profil responsable | droit vérifié (domaine) | comptes (prod) | suppléant (source, comptes) |
|---|---|---|---|---|
| abwesenheit_ersatz#1 | Einsatzleitung | ja — plan | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| abwesenheit_ersatz#2 | Funktion (lohn) | — (porté par la fonction ce jour-là) | — | — |
| abwesenheit_ersatz#3 | Verwaltung | ja — verwaltung | 3 | Geschäftsführung (Leitung, 3 Kontoen) |
| abwesenheit_ersatz#4 | Lohnbuchhaltung | ja — lohn | 1 | Geschäftsführung (Vorschlag, 3 Kontoen) |
| arbeitsunfall#1 (Teil) | Teamleiter | ja — durchfuehrung | 1 | Einsatzleitung (Vorschlag, 2 Kontoen) |
| arbeitsunfall#1 (Teil) | Einsatzleitung | ja — durchfuehrung | 2 | Teamleiter (Vorschlag, 1 Konto) |
| arbeitsunfall#2 | Verwaltung | ja — verwaltung | 3 | Geschäftsführung (Leitung, 3 Kontoen) |
| arbeitsunfall#3 | Qualitätsmanagement | ja — nichtkonformitaet | 2 | Teamleiter (Bereich, 1 Konto) |
| arbeitsunfall#4 | Lohnbuchhaltung | ja — lohn | 1 | Geschäftsführung (Vorschlag, 3 Kontoen) |
| audit_probe#1 (Teil) | LN-Management | ja — ln | 3 | Geschäftsführung (Leitung, 3 Kontoen) |
| audit_probe#1 (Teil) | Qualitätsmanagement | ja — audit_mappe | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| auslagen#1 | Verwaltung | ja — antraege | 3 | Teamleiter (Bereich, 1 Konto) |
| auslagen#2 | Lohnbuchhaltung | ja — lohn | 1 | Geschäftsführung (Vorschlag, 3 Kontoen) |
| austritt#1 | Funktion (lohn) | — (porté par la fonction ce jour-là) | — | — |
| austritt#2 | Einsatzleitung | ja — plan | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| austritt#3 (Teil) | Fuhrpark | ja — fuhrpark | 1 | Geschäftsführung (Leitung, 3 Kontoen) |
| austritt#3 (Teil) | Materialwirtschaft | ja — material | 2 | Einsatzleitung (Bereich, 2 Kontoen) |
| austritt#3 (Teil) | Unterkunft | ja — unterkunft | 1 | Einsatzleitung (Bereich, 2 Kontoen) |
| austritt#3 (Teil) | Kraftstoff | ja — kraftstoff | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| austritt_lohn#1 | Funktion (lohn) | — (porté par la fonction ce jour-là) | — | — |
| austritt_lohn#2 | Lohnbuchhaltung | ja — lohn | 1 | Geschäftsführung (Vorschlag, 3 Kontoen) |
| baustellenende#1 | Einsatzleitung | ja — plan | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| baustellenende#2 (Teil) | Fuhrpark | ja — fuhrpark | 1 | Geschäftsführung (Leitung, 3 Kontoen) |
| baustellenende#2 (Teil) | Materialwirtschaft | ja — material | 2 | Einsatzleitung (Bereich, 2 Kontoen) |
| baustellenende#2 (Teil) | Unterkunft | ja — unterkunft | 1 | Einsatzleitung (Bereich, 2 Kontoen) |
| baustellenende#3 | Qualitätsmanagement | ja — audit_mappe | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| einsatz_zur_rechnung#1 (Teil) | Einsatzleitung | ja — plan | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| einsatz_zur_rechnung#1 (Teil) | LN-Management | ja — ln | 3 | Geschäftsführung (Leitung, 3 Kontoen) |
| einsatz_zur_rechnung#2 | LN-Management | ja — ln | 3 | Geschäftsführung (Leitung, 3 Kontoen) |
| einsatz_zur_rechnung#3 | LN-Management | ja — ln | 3 | Geschäftsführung (Leitung, 3 Kontoen) |
| einsatz_zur_rechnung#4 | LN-Management | ja — erloes_zuordnung | 3 | Statistiker (Bereich, 1 Konto) |
| fahrgemeinschaft_ausfall#1 (Teil) | Fahrgemeinschaft | ja — fahrgemeinschaft | 1 | Einsatzleitung (Bereich, 2 Kontoen) |
| fahrgemeinschaft_ausfall#1 (Teil) | Fuhrpark | ja — fahrgemeinschaft | 1 | Einsatzleitung (Bereich, 2 Kontoen) |
| fahrgemeinschaft_ausfall#2 | Fuhrpark | ja — fuhrpark | 1 | Geschäftsführung (Leitung, 3 Kontoen) |
| fahrzeug#1 | Fuhrpark | ja — fuhrpark | 1 | Geschäftsführung (Leitung, 3 Kontoen) |
| fahrzeug#2 | Fuhrpark | ja — fuhrpark | 1 | Geschäftsführung (Leitung, 3 Kontoen) |
| fahrzeug#3 | Fuhrpark | ja — fuhrpark | 1 | Geschäftsführung (Leitung, 3 Kontoen) |
| fahrzeug#4 | Fuhrpark | ja — fuhrpark | 1 | Geschäftsführung (Leitung, 3 Kontoen) |
| fahrzeug_nehmen#1 | Fuhrpark | ja — fuhrpark | 1 | Geschäftsführung (Leitung, 3 Kontoen) |
| fahrzeug_nehmen#2 | Fuhrpark | ja — fuhrpark | 1 | Geschäftsführung (Leitung, 3 Kontoen) |
| fahrzeug_rueckgabe#1 (Teil) | Fuhrpark | ja — fuhrpark | 1 | Geschäftsführung (Leitung, 3 Kontoen) |
| fahrzeug_rueckgabe#1 (Teil) | Kraftstoff | ja — kraftstoff | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| fahrzeug_schaden#1 (Teil) | Fuhrpark | ja — fuhrpark | 1 | Geschäftsführung (Leitung, 3 Kontoen) |
| fahrzeug_schaden#1 (Teil) | Einsatzleitung | ja — plan | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| fahrzeug_schaden#2 | Fuhrpark | ja — fuhrpark | 1 | Geschäftsführung (Leitung, 3 Kontoen) |
| fahrzeug_schaden#3 | Fuhrpark | ja — fuhrpark | 1 | Geschäftsführung (Leitung, 3 Kontoen) |
| fahrzeug_schaden#4 | Lohnbuchhaltung | ja — lohn | 1 | Geschäftsführung (Vorschlag, 3 Kontoen) |
| fuehrerschein_kontrolle#1 | Fuhrpark | ja — fuhrpark | 1 | Geschäftsführung (Leitung, 3 Kontoen) |
| fuehrerschein_kontrolle#2 | Verwaltung | ja — verwaltung | 3 | Geschäftsführung (Leitung, 3 Kontoen) |
| fuehrerschein_kontrolle#3 (Teil) | Fuhrpark | ja — fuhrpark | 1 | Geschäftsführung (Leitung, 3 Kontoen) |
| fuehrerschein_kontrolle#3 (Teil) | Einsatzleitung | ja — plan | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| inventur#1 (Teil) | Materialwirtschaft | ja — material | 2 | Einsatzleitung (Bereich, 2 Kontoen) |
| inventur#1 (Teil) | Fuhrpark | ja — fuhrpark | 1 | Geschäftsführung (Leitung, 3 Kontoen) |
| ln_anforderung#1 | LN-Management | ja — ln_anforderung | 3 | Teamleiter (Bereich, 1 Konto) |
| ln_anforderung#2 | LN-Management | ja — ln_anforderung | 3 | Teamleiter (Bereich, 1 Konto) |
| ln_anforderung#3 | LN-Management | ja — ln | 3 | Geschäftsführung (Leitung, 3 Kontoen) |
| ln_anforderung#4 (Teil) | LN-Management | ja — ln | 3 | Geschäftsführung (Leitung, 3 Kontoen) |
| ln_anforderung#4 (Teil) | Einsatzleitung | ja — plan | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| ln_anforderung#5 | LN-Management | ja — ln | 3 | Geschäftsführung (Leitung, 3 Kontoen) |
| material_qr#1 | Materialwirtschaft | ja — material | 2 | Einsatzleitung (Bereich, 2 Kontoen) |
| material_qr#2 | Materialwirtschaft | ja — material | 2 | Einsatzleitung (Bereich, 2 Kontoen) |
| material_verlust#1 | Materialwirtschaft | ja — material | 2 | Einsatzleitung (Bereich, 2 Kontoen) |
| material_verlust#2 (Teil) | Einsatzleitung | ja — material | 2 | Materialwirtschaft (Bereich, 2 Kontoen) |
| material_verlust#2 (Teil) | Materialwirtschaft | ja — material | 2 | Einsatzleitung (Bereich, 2 Kontoen) |
| material_verlust#3 | Materialwirtschaft | ja — material | 2 | Einsatzleitung (Bereich, 2 Kontoen) |
| material_verlust#4 | Lohnbuchhaltung | ja — lohn | 1 | Geschäftsführung (Vorschlag, 3 Kontoen) |
| materialbestellung#1 | Materialwirtschaft | ja — material | 2 | Einsatzleitung (Bereich, 2 Kontoen) |
| materialbestellung#2 | Materialwirtschaft | ja — material | 2 | Einsatzleitung (Bereich, 2 Kontoen) |
| materialbestellung#3 | Materialwirtschaft | ja — material | 2 | Einsatzleitung (Bereich, 2 Kontoen) |
| mietmaterial#1 | Einsatzleitung | ja — material | 2 | Materialwirtschaft (Bereich, 2 Kontoen) |
| mietmaterial#2 | Materialwirtschaft | ja — material | 2 | Einsatzleitung (Bereich, 2 Kontoen) |
| mietmaterial#3 | Materialwirtschaft | ja — material | 2 | Einsatzleitung (Bereich, 2 Kontoen) |
| mietmaterial#4 | Statistiker | ja — kosten | 1 | Geschäftsführung (Leitung, 3 Kontoen) |
| mitarbeitergespraech#1 | Verwaltung | ja — antraege | 3 | Teamleiter (Bereich, 1 Konto) |
| mitarbeitergespraech#2 | Einsatzleitung | ja — plan | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| mitarbeitergespraech#3 | Verwaltung | ja — verwaltung | 3 | Geschäftsführung (Leitung, 3 Kontoen) |
| monatsabschluss_lohn#1 | Funktion (lohn) | — (porté par la fonction ce jour-là) | — | — |
| monatsabschluss_lohn#2 | LN-Management | ja — ln | 3 | Geschäftsführung (Leitung, 3 Kontoen) |
| monatsabschluss_lohn#3 | Kraftstoff | ja — kraftstoff | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| monatsabschluss_lohn#4 | Lohnbuchhaltung | ja — lohn | 1 | Geschäftsführung (Vorschlag, 3 Kontoen) |
| monatsabschluss_lohn#5 | Lohnbuchhaltung | ja — lohn | 1 | Geschäftsführung (Vorschlag, 3 Kontoen) |
| nachtrag#1 (Teil) | Einsatzleitung | ja — dokumentation | 2 | Teamleiter (Vorschlag, 1 Konto) |
| nachtrag#1 (Teil) | LN-Management | ja — ln | 3 | Geschäftsführung (Leitung, 3 Kontoen) |
| nachtrag#2 | Projektmanager | ja — nachtrag | 1 | Geschäftsführung (Leitung, 3 Kontoen) |
| nachtrag#3 (Teil) | LN-Management | ja — ln | 3 | Geschäftsführung (Leitung, 3 Kontoen) |
| nachtrag#3 (Teil) | Einsatzleitung | ja — dokumentation | 2 | Teamleiter (Vorschlag, 1 Konto) |
| nachtrag#4 | Projektmanager | ja — nachtrag | 1 | Geschäftsführung (Leitung, 3 Kontoen) |
| nachtrag#5 | Geschäftsführung | ja — nachtrag_entscheiden | 3 | Administrator (Leitung, 2 Kontoen) |
| nachtrag#6 | Projektmanager | ja — nachtrag | 1 | Geschäftsführung (Leitung, 3 Kontoen) |
| nachweis_ablauf#1 | Verwaltung | ja — verwaltung | 3 | Geschäftsführung (Leitung, 3 Kontoen) |
| nachweis_ablauf#2 | Einsatzleitung | ja — plan | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| nachweis_ablauf#3 | Verwaltung | ja — verwaltung | 3 | Geschäftsführung (Leitung, 3 Kontoen) |
| nachweis_ablauf#4 | Qualitätsmanagement | ja — audit_mappe | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| angebot_auftrag#1 (Teil) | Projektmanager | ja — projekte | 1 | Statistiker (Bereich, 1 Konto) |
| angebot_auftrag#1 (Teil) | Einsatzleitung | ja — plan | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| angebot_auftrag#1 (Teil) | Fuhrpark | ja — fuhrpark | 1 | Geschäftsführung (Leitung, 3 Kontoen) |
| angebot_auftrag#2 | Einsatzleitung | ja — dokumentation | 2 | Teamleiter (Vorschlag, 1 Konto) |
| angebot_auftrag#3 | Projektmanager | ja — projekte | 1 | Statistiker (Bereich, 1 Konto) |
| angebot_auftrag#4 | Qualitätsmanagement | ja — checkliste_abzeichnen | 2 | Statistiker (Bereich, 1 Konto) |
| angebot_auftrag#5 (Teil) | Projektmanager | ja — projekte | 1 | Statistiker (Bereich, 1 Konto) |
| angebot_auftrag#5 (Teil) | Einsatzleitung | ja — plan | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| neue_baustelle#1 | Einsatzleitung | ja — plan | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| neue_baustelle#2 (Teil) | Fuhrpark | ja — fuhrpark | 1 | Geschäftsführung (Leitung, 3 Kontoen) |
| neue_baustelle#2 (Teil) | Unterkunft | ja — unterkunft | 1 | Einsatzleitung (Bereich, 2 Kontoen) |
| neue_baustelle#2 (Teil) | Materialwirtschaft | ja — material | 2 | Einsatzleitung (Bereich, 2 Kontoen) |
| neue_baustelle#2 (Teil) | Qualitätsmanagement | ja — checkliste_abzeichnen | 2 | Statistiker (Bereich, 1 Konto) |
| neue_baustelle#3 | Einsatzleitung | ja — plan | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| neue_baustelle#4 | Qualitätsmanagement | ja — checkliste_abzeichnen | 2 | Statistiker (Bereich, 1 Konto) |
| neueinstellung#1 | Lohnbuchhaltung | ja — lohn | 1 | Geschäftsführung (Vorschlag, 3 Kontoen) |
| neueinstellung#2 | Funktion (lohn) | — (porté par la fonction ce jour-là) | — | — |
| neueinstellung#3 | Verwaltung | ja — verwaltung | 3 | Geschäftsführung (Leitung, 3 Kontoen) |
| neueinstellung#4 | Materialwirtschaft | ja — material | 2 | Einsatzleitung (Bereich, 2 Kontoen) |
| neueinstellung#5 | Unterkunft | ja — unterkunft | 1 | Einsatzleitung (Bereich, 2 Kontoen) |
| neueinstellung#6 | Administrator | ja — verwaltung | 2 | Geschäftsführung (Vorschlag, 3 Kontoen) |
| nichtkonformitaet#1 | Qualitätsmanagement | ja — nichtkonformitaet | 2 | Teamleiter (Bereich, 1 Konto) |
| nichtkonformitaet#2 | Einsatzleitung | ja — nichtkonformitaet_massnahme | 2 | Teamleiter (Vorschlag, 1 Konto) |
| nichtkonformitaet#3 | Einsatzleitung | ja — nichtkonformitaet_massnahme | 2 | Teamleiter (Vorschlag, 1 Konto) |
| nichtkonformitaet#4 | Qualitätsmanagement | ja — nichtkonformitaet | 2 | Teamleiter (Bereich, 1 Konto) |
| nichtkonformitaet#5 | Teamleiter | ja — nichtkonformitaet_abschluss | 1 | Geschäftsführung (Leitung, 3 Kontoen) |
| problem_baustelle#1 (Teil) | Teamleiter | ja — durchfuehrung | 1 | Einsatzleitung (Vorschlag, 2 Kontoen) |
| problem_baustelle#1 (Teil) | Einsatzleitung | ja — durchfuehrung | 2 | Teamleiter (Vorschlag, 1 Konto) |
| problem_baustelle#2 | Einsatzleitung | ja — durchfuehrung | 2 | Teamleiter (Vorschlag, 1 Konto) |
| projekt_controlling#1 | Projektmanager | ja — projekte | 1 | Statistiker (Bereich, 1 Konto) |
| projekt_controlling#2 | Funktion (lohn) | — (porté par la fonction ce jour-là) | — | — |
| projekt_controlling#3 | Statistiker | ja — kosten | 1 | Geschäftsführung (Leitung, 3 Kontoen) |
| projekt_controlling#4 | Projektmanager | ja — projekte | 1 | Statistiker (Bereich, 1 Konto) |
| projekt_controlling#5 | Statistiker | ja — dokumentation | 1 | Projektmanager (Vorschlag, 1 Konto) |
| qualitaet_baustelle#1 | Qualitätsmanagement | ja — checkliste_abzeichnen | 2 | Statistiker (Bereich, 1 Konto) |
| qualitaet_baustelle#2 (Teil) | Einsatzleitung | ja — checkliste_abzeichnen | 2 | Statistiker (Bereich, 1 Konto) |
| qualitaet_baustelle#2 (Teil) | Qualitätsmanagement | ja — checkliste_abzeichnen | 2 | Statistiker (Bereich, 1 Konto) |
| qualitaet_baustelle#3 | Einsatzleitung | ja — nichtkonformitaet_massnahme | 2 | Teamleiter (Vorschlag, 1 Konto) |
| qualitaet_baustelle#4 | Verwaltung | ja — verwaltung | 3 | Geschäftsführung (Leitung, 3 Kontoen) |
| qualitaet_baustelle#5 | Qualitätsmanagement | ja — audit_mappe | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| schicht_tausch#1 | Einsatzleitung | ja — plan | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| schicht_tausch#2 (Teil) | Fuhrpark | ja — fuhrpark | 1 | Geschäftsführung (Leitung, 3 Kontoen) |
| schicht_tausch#2 (Teil) | Unterkunft | ja — unterkunft | 1 | Einsatzleitung (Bereich, 2 Kontoen) |
| schicht_tausch#2 (Teil) | LN-Management | ja — ln | 3 | Geschäftsführung (Leitung, 3 Kontoen) |
| sicherungsplan#1 | Funktion (vier_augen) | — (porté par la fonction ce jour-là) | — | — |
| sicherungsplan#2 | Funktion (vier_augen) | — (porté par la fonction ce jour-là) | — | — |
| sicherungsplan#3 | Einsatzleitung | ja — dokumentation | 2 | Teamleiter (Vorschlag, 1 Konto) |
| sicherungsplan#4 | Einsatzleitung | ja — plan | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| sicherungsplan#5 | Qualitätsmanagement | ja — audit_mappe | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| strafzettel#1 | Verwaltung | ja — dateien | 3 | Teamleiter (Bereich, 1 Konto) |
| strafzettel#2 | Fuhrpark | ja — fuhrpark | 1 | Geschäftsführung (Leitung, 3 Kontoen) |
| strafzettel#3 | Einsatzleitung | ja — plan | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| strafzettel#4 | Lohnbuchhaltung | ja — lohn | 1 | Geschäftsführung (Vorschlag, 3 Kontoen) |
| tank_beleg_fehlt#1 | Kraftstoff | ja — kraftstoff | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| tank_beleg_fehlt#2 | Einsatzleitung | ja — plan | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| tank_beleg_fehlt#3 | Funktion (lohn) | — (porté par la fonction ce jour-là) | — | — |
| tank_beleg_fehlt#4 | Lohnbuchhaltung | ja — lohn | 1 | Geschäftsführung (Vorschlag, 3 Kontoen) |
| tank_kontrolle#1 | Kraftstoff | ja — kraftstoff | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| tank_kontrolle#2 (Teil) | Kraftstoff | ja — kraftstoff | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| tank_kontrolle#2 (Teil) | Fuhrpark | ja — fuhrpark | 1 | Geschäftsführung (Leitung, 3 Kontoen) |
| tank_kontrolle#3 | Statistiker | ja — kosten | 1 | Geschäftsführung (Leitung, 3 Kontoen) |
| tankbeleg#1 | Kraftstoff | ja — kraftstoff | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| tankbeleg#2 | Kraftstoff | ja — kraftstoff | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| tankbeleg#3 | Kraftstoff | ja — kraftstoff | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| unterkunft#1 | Einsatzleitung | ja — unterkunft | 2 | Verwaltung (Bereich, 3 Kontoen) |
| unterkunft#2 (Teil) | Kraftstoff | ja — kraftstoff | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| unterkunft#2 (Teil) | Unterkunft | ja — unterkunft | 1 | Einsatzleitung (Bereich, 2 Kontoen) |
| unterkunft#3 | Unterkunft | ja — unterkunft | 1 | Einsatzleitung (Bereich, 2 Kontoen) |
| unterkunft#4 | Unterkunft | ja — unterkunft | 1 | Einsatzleitung (Bereich, 2 Kontoen) |
| unterkunft_auszug#1 | Unterkunft | ja — unterkunft | 1 | Einsatzleitung (Bereich, 2 Kontoen) |
| unterkunft_auszug#2 | Unterkunft | ja — unterkunft | 1 | Einsatzleitung (Bereich, 2 Kontoen) |
| unterkunft_auszug#3 | Unterkunft | ja — unterkunft | 1 | Einsatzleitung (Bereich, 2 Kontoen) |
| unterkunft_auszug#4 | Unterkunft | ja — unterkunft | 1 | Einsatzleitung (Bereich, 2 Kontoen) |
| unterkunft_einzug#1 | Unterkunft | ja — unterkunft | 1 | Einsatzleitung (Bereich, 2 Kontoen) |
| unterkunft_einzug#2 | Unterkunft | ja — unterkunft | 1 | Einsatzleitung (Bereich, 2 Kontoen) |
| unterkunft_einzug#3 (Teil) | Fahrgemeinschaft | ja — fahrgemeinschaft | 1 | Einsatzleitung (Bereich, 2 Kontoen) |
| unterkunft_einzug#3 (Teil) | Fuhrpark | ja — fahrgemeinschaft | 1 | Einsatzleitung (Bereich, 2 Kontoen) |
| unterkunft_problem#1 | Unterkunft | ja — unterkunft | 1 | Einsatzleitung (Bereich, 2 Kontoen) |
| unterkunft_problem#2 | Einsatzleitung | ja — plan | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| unterkunft_problem#3 | Verwaltung | ja — unterkunft | 3 | Einsatzleitung (Bereich, 2 Kontoen) |
| unterkunft_problem#4 | Unterkunft | ja — unterkunft | 1 | Einsatzleitung (Bereich, 2 Kontoen) |
| unterkunft_problem#5 | Lohnbuchhaltung | ja — lohn | 1 | Geschäftsführung (Vorschlag, 3 Kontoen) |
| unterweisung_schulung#1 | Qualitätsmanagement | ja — koordination | 2 | Verwaltung (Vorschlag, 3 Kontoen) |
| unterweisung_schulung#2 | Verwaltung | ja — verwaltung | 3 | Geschäftsführung (Leitung, 3 Kontoen) |
| unterweisung_schulung#3 | Einsatzleitung | ja — plan | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| unterweisung_schulung#4 | Verwaltung | ja — verwaltung | 3 | Geschäftsführung (Leitung, 3 Kontoen) |
| unterweisung_schulung#5 | Qualitätsmanagement | ja — audit_mappe | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| urlaub_antrag#1 (Teil) | Verwaltung | ja — antraege | 3 | Teamleiter (Bereich, 1 Konto) |
| urlaub_antrag#1 (Teil) | Teamleiter | ja — antraege | 1 | Einsatzleitung (Vorschlag, 2 Kontoen) |
| urlaub_antrag#2 | Einsatzleitung | ja — plan | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| urlaub_antrag#3 (Teil) | Verwaltung | ja — antraege | 3 | Teamleiter (Bereich, 1 Konto) |
| urlaub_antrag#3 (Teil) | Teamleiter | ja — antraege | 1 | Einsatzleitung (Vorschlag, 2 Kontoen) |
| urlaub_antrag#4 | Lohnbuchhaltung | ja — lohn | 1 | Geschäftsführung (Vorschlag, 3 Kontoen) |
| vorschuss#1 | Lohnbuchhaltung | ja — lohn | 1 | Geschäftsführung (Vorschlag, 3 Kontoen) |
| vorschuss#2 | Lohnbuchhaltung | ja — lohn | 1 | Geschäftsführung (Vorschlag, 3 Kontoen) |
| wochenplan_bestaetigung#1 | Einsatzleitung | ja — plan | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| wochenplan_bestaetigung#2 | Einsatzleitung | ja — durchfuehrung | 2 | Teamleiter (Vorschlag, 1 Konto) |
| wochenbedarf#1 (Teil) | Fuhrpark | ja — fuhrpark | 1 | Geschäftsführung (Leitung, 3 Kontoen) |
| wochenbedarf#1 (Teil) | Fahrgemeinschaft | ja — fahrgemeinschaft | 1 | Einsatzleitung (Bereich, 2 Kontoen) |
| wochenbedarf#1 (Teil) | Unterkunft | ja — unterkunft | 1 | Einsatzleitung (Bereich, 2 Kontoen) |
| wochenbedarf#1 (Teil) | Materialwirtschaft | ja — material | 2 | Einsatzleitung (Bereich, 2 Kontoen) |
| qm_jahresbewertung#1 | Qualitätsmanagement | ja — nichtkonformitaet | 2 | Teamleiter (Bereich, 1 Konto) |
| qm_jahresbewertung#2 | Qualitätsmanagement | ja — qm_freigabe | 2 | Teamleiter (Bereich, 1 Konto) |
| projekt_wochenstatus#1 (Teil) | Projektmanager | ja — projekte | 1 | Statistiker (Bereich, 1 Konto) |
| projekt_wochenstatus#1 (Teil) | Einsatzleitung | ja — plan | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| projekt_wochenstatus#2 | Projektmanager | ja — projekte | 1 | Statistiker (Bereich, 1 Konto) |
| fall_dossier#1 | Projektmanager | ja — dossier | 1 | LN-Management (Vorschlag, 3 Kontoen) |
| fall_dossier#2 | Geschäftsführung | ja — dossier | 3 | Teamleiter (Vorschlag, 1 Konto) |
| fall_dossier#3 | Projektmanager | ja — dossier | 1 | LN-Management (Vorschlag, 3 Kontoen) |
| aufgabe_delegieren#1 | Funktion (empfaenger) | — (porté par la fonction ce jour-là) | — | — |
| aufgabe_delegieren#2 | Funktion (empfaenger) | — (porté par la fonction ce jour-là) | — | — |
| aufgabe_delegieren#3 | Funktion (auftraggeber) | — (porté par la fonction ce jour-là) | — | — |
| tagesbericht#1 | Funktion (jedes_profil) | — (porté par la fonction ce jour-là) | — | — |
| tagesbericht#2 | Geschäftsführung | ja — koordination | 3 | Teamleiter (Vorschlag, 1 Konto) |
| ziele_gespraech#1 | Geschäftsführung | ja — ziele | 3 | Teamleiter (Vorschlag, 1 Konto) |
| ziele_gespraech#2 | Geschäftsführung | ja — ziele | 3 | Teamleiter (Vorschlag, 1 Konto) |
| vertretung#1 | Funktion (empfaenger) | — (porté par la fonction ce jour-là) | — | — |
| bewertung_stellungnahme#1 | Einsatzleitung | ja — notation | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| bewertung_stellungnahme#2 | Geschäftsführung | ja — notation | 3 | Einsatzleitung (Bereich, 2 Kontoen) |
| bewertung_stellungnahme#3 | Einsatzleitung | ja — notation | 2 | Geschäftsführung (Leitung, 3 Kontoen) |
| aushang#1 | Verwaltung | ja — anschlaege | 3 | Teamleiter (Bereich, 1 Konto) |
| einstufung_funktionen#1 | Verwaltung | ja — verwaltung | 3 | Geschäftsführung (Leitung, 3 Kontoen) |
| einstufung_funktionen#2 | Geschäftsführung | ja — verwaltung | 3 | Verwaltung (Bereich, 3 Kontoen) |
| fahrgemeinschaft_problem#1 | Fahrgemeinschaft | ja — fahrgemeinschaft | 1 | Einsatzleitung (Bereich, 2 Kontoen) |
| bautagebuch#1 | Teamleiter | ja — dokumentation | 1 | Einsatzleitung (Vorschlag, 2 Kontoen) |

**Corrections**

| Schritt | avant | après | raison |
|---|---|---|---|
| materialbestellung#2 | Materialwirtschaft + Verwaltung (teile) | Materialwirtschaft | La Verwaltung n'a pas le droit d'écrire « Material » (SCHREIB_BEREICHE.material). |
| tankbeleg#3 | Verwaltung | Kraftstoff | La Freigabe Lexoffice d'un Tankbeleg exige le droit « Kraftstoff » (kraftstoff/lexofficeStatus.js:110) : la Verwaltung ne l'a pas. |
| nichtkonformitaet#4 | QM : dokumentieren UND abschließen | QM : dokumentieren ; nouveau #5 Teamleiter : abschließen | « Nichtkonformität abschließen » est réservé à master, chefin, teamleiter (SCHREIB_BEREICHE.nichtkonformitaet_abschluss) : le QM ne peut pas clore. |
| nachtrag#5 | aucun pas : la décision n'avait pas de responsable | Geschäftsführung : Nachtrag entscheiden | « Nachträge entscheiden » = master, chefin (SCHREIB_BEREICHE.nachtrag_entscheiden) ; entre « vorlegen » et « nachhalten », personne ne décidait. |
| wochenplan_bestaetigung#2 | LN-Management | Einsatzleitung | Le contrôle d'arrivée (check-in) se fait en « Durchführung », que le LN-Management n'a pas le droit d'écrire. |
| unterkunft_auszug#4 | Administrator | Unterkunft | Le dépôt de garantie est dans le domaine « Unterkunft », que le profil Unterkunft écrit : l'Administrator n'a pas à porter le pas. |
| einstufung_funktionen#1 | Einsatzleitung : Einstufung wechseln | retiré | Le changement de classement (einsatzsteuerung) n'a aucune ligne dans la matrice des droits : le droit de l'Einsatzleitung n'est pas vérifiable, donc le pas ne lui est pas donné. |
<!-- VERANTWORTUNG:END -->
