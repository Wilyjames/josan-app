# L'app du Mitarbeiter : le total (fenêtre MA-RECETTE)

État le 23.12., 12:45. MA-RECETTE n'écrit aucune correction. Avant = 630a1ddafe2 (h96e, en production). App montée, données inventées, clés de production (`CLES-PROD-1223-H96.tsv`). Banc : `scripts/ma-recette-1223/`, branche `c4/ma-recette-1223`.

**En une phrase : les corrections rejouées des trois premiers lots tiennent, sauf une incomplète chez MA-1 ; 37 écrans sur 103 n'ont pas encore été ouverts, donc rien n'est FINI.**

## Le tour « avant »
- Cinq personnes : Schicht aujourd'hui ; aucune Schicht cette semaine ; nuit avec Unterkunft ; conducteur avec véhicule et Tank ; compte neuf.
- 180 vues à 360, 390, 1024 et 1440 : 0 erreur de page, 0 page trop large, 1 refus du serveur par personne et par largeur (D1).
- 1 443 essais de boutons et de champs à 360, sans autre refus du serveur. Les gestes ne sont pas encore joués à 390, 1024 et 1440.

## Verdicts, avant et après, mêmes gestes à 360
| Lot | Point | Avant | Après | Verdict |
|---|---|---|---|---|
| MA-1 @ b0fb348bb10 | Ouvrir Heute | refus 403 | aucun refus | BON |
| | Présence déjà notée au Plan | Heute et Team redemandent | « Vor Ort seit 11:03 », « Vor Ort gemeldet » | **PAS BON en entier** : plus bas dans Heute, la même Schicht dit encore « noch nicht vor Ort gemeldet » |
| | Schichten des semaines suivantes | chiffre rouge sans explication | « KW 53: 4 Schichten warten auf deine Antwort » | BON ; la pastille dit 4, les deux lignes font 8 (elle ne compte pas KW 1) |
| | Schicht refusée | « abgelehnt » | « Du hast abgelehnt. Die Einsatzleitung plant um. » | BON |
| | « Kann nicht » | plus aucune trace en revenant | « Absage gemeldet 12:23 » reste | BON |
| | Pièce valable encore 9 jours | « ist abgelaufen » | « läuft bald ab » | BON |
| | « Treffpunkt: Treffpunkt … » | deux fois le mot | une fois | BON |
| MA-2 @ ad2eb54d182 | Ouvrir Heute | refus 403 | aucun refus | BON |
| | Heure déclarée, lue dans Stunden | « Ist fehlt », alors que le Plan dit « wird geprüft » | « wird geprüft » partout | BON |
| | LN pendant la Schicht | « fehlt » | « nach der Schicht » | BON |
| | LN en photo | le téléphone ne propose que le PDF | « Foto oder PDF », photo envoyée | BON |
| | Liste des LN (88 acceptés) | 49 463 de haut | 7 538, puis « Alle zeigen (88) » | BON |
| | Un fichier .txt comme Nachweis | accepté | « Bitte ein Foto oder ein PDF auswählen. » | BON |
| | Bautagebuch du Sakra | pas de bouton | bouton et feuille ; enregistrer pas essayé | BON |
| | Pièce valable encore 9 jours | « ist abgelaufen » | « läuft bald ab » | BON |
| MA-3 @ a14846c274f | « Speichern » sans changement | rien ne se passe | « Nichts geändert — es ist schon so gespeichert. » | BON |
| | Suche « Lohn », « Urlaub », « Unterkunft » | « Nichts gefunden. » | l'écran est trouvé | BON |
| | Vorschuss envoyé | « Noch keine Anträge. » | la demande est dans la liste | BON |

Le tour des 180 vues a été refait sur les trois lots, sans régression vue : aucune erreur de page, aucune page trop large. Bancs rejoués ici sur les premiers commits : MA-1 13 verts (de35fc94cb9), MA-2 16 verts (821cf1db41d).

**Deuxième passage, 12:36.** RECETTE a signalé que le banc commun écrivait la cloche dans l'ancien magasin : un refus ne se serait pas vu. Banc corrigé, mêmes gestes rejoués sur la production, MA-1 @ 4c0edfec7ec, MA-2 @ 29a0c612be0 et MA-3 : tous les verdicts tiennent, aucun nouveau refus. Les 180 vues et les essais de boutons, eux, datent d'avant cette correction.

**Ne pas prendre MA-2 @ d462826b148 :** d'après MA-2, le Plan y tombe à partir de 1024 ; corrigé dans 29a0c612be0. La production et ad2eb54d182 ne sont pas touchés.

**Pas rejoués :** les autres points de ces lots (Panne, Push, Unterkunft, Tutorial, nuit après minuit, Dokumente am anderen Kasten, Übergabe, PSA signée), et les points nouveaux des commits arrivés depuis (« Ich komme? » du conducteur, raison d'une Ist refusée, 8-h-Minimum, mes accidents déclarés). MA-TELEFON et MA-CSS : pas encore rejoués par cette fenêtre.

## Défauts trouvés ici, en production
| # | Défaut | Pour | État |
|---|---|---|---|
| D1 | Refus 403 (`bautagebuch_liste`) à chaque ouverture de Heute | MA-1, MA-2 | corrigé deux fois, de deux façons |
| D2 | Heute se contredit sur « vor Ort » (voir plus haut) | MA-1 | MANQUE |
| D3 | « Kann nicht — Einsatzleitung informieren » offert sur une Schicht passée ; la question s'ouvre | MA-1 | MANQUE |
| D4 | Après « Ich bin vor Ort » dit à Heute, la même page dit « vor Ort seit 12:23 · Anwesenheit noch nicht gemeldet » | MA-1 | MANQUE |
| D5 | Bas des Anträge à 360 : la phrase de Josan est écrasée, on lit « E i. » | MA-CSS | MANQUE |
| D6 | Mots techniques montrés : « (NotFoundError) » (Kamera), « (kein_schluessel) » (Push), « Eigentum der Maßnahme nicht gelesen » (Material nicht erhalten) | MA-2, MA-3 | MANQUE ; le Push est annoncé corrigé par MA-3 au Profil, pas rejoué |
| D7 | Deux personnes écrivent en même temps : « Absage im Chat gespeichert — Benachrichtigung nicht gesendet » ; avec MA-1 l'écran dit quand même « Absage gemeldet » | MA-1 | vu dans un seul essai chargé, sur les trois versions ; à reproduire |
| D8 | Bautagebuch : le mot « Frost » dépasse à 360 | MA-CSS | MANQUE (visible depuis le lot de MA-2) |

## Pour la réunion : conflits de fusion
- MA-1 et MA-2 : `beifahrerMitarbeiter.js`, `Plan.jsx`, `vorbei.js`.
- MA-TELEFON avec MA-1 (un test, `fichenIndex.json`), avec MA-2 (`PsaAusgabeUnterschreiben.jsx`, `psaAusgabe.js`, `fichenIndex.json`), avec MA-3 (`App.jsx`, `MaSonstigeAntraege.jsx`, `fichenIndex.json`).
- MA-CSS : aucun conflit avec les trois.

## Images pour le Chef
`ma-1223/planche-360-avant-apres.jpg` : cinq corrections, avant en haut, après en bas, données inventées.

## La liste des écrans, tirée du code
Les tableaux de MA-1, MA-2 et MA-3 ne sont pas encore sur le bus : pas de comparaison possible pour l'instant.

**103 écrans et fenêtres ; 66 ouverts, 37 MANQUE.**

| Fenêtre | Total | Ouverts | MANQUE |
|---|---|---|---|
| MA-1 | 30 | 20 | 10 |
| MA-2 | 27 | 17 | 10 |
| MA-3 | 46 | 29 | 17 |

| Pour | Écran ou fenêtre | Dans le code | Ouvert avant |
|---|---|---|---|
| MA-1 | Anmeldung | `AuthGate.jsx` | FAIT |
| MA-1 | Passwort vergessen | `AuthGate.jsx` | MANQUE |
| MA-1 | Neues Passwort (lien reçu) | `AuthGate.jsx` | MANQUE |
| MA-1 | Kein Netz à l'ouverture | `AuthGate.jsx` | MANQUE |
| MA-1 | Première ouverture (coque) | `ma/MaSchlank.jsx` | FAIT |
| MA-1 | Ersteinrichtung, étape 1 | `App.jsx FirstLogin` | FAIT |
| MA-1 | Ersteinrichtung, étape 2 | `App.jsx FirstLogin` | MANQUE |
| MA-1 | Heute | `MaHeute.jsx` | FAIT |
| MA-1 | Heute › Kontakte | `MaHeute.jsx` | FAIT |
| MA-1 | Heute › Hinweise | `MaHeute.jsx` | FAIT |
| MA-1 | Heute › Arbeit & Sicherung | `MaHeute.jsx` | FAIT |
| MA-1 | Heute › Dokumente | `MaHeute.jsx` | FAIT |
| MA-1 | Heute › Material | `MaHeute.jsx` | FAIT |
| MA-1 | Heute › Abweichung melden | `MaAbweichungMelden` | FAIT |
| MA-1 | Plan, semaine | `Plan.jsx` | FAIT |
| MA-1 | Plan › Schicht ouverte | `Plan.jsx` | FAIT |
| MA-1 | Schicht › Problem melden | `Plan.jsx` | FAIT |
| MA-1 | Schicht › Kann nicht | `planGesten.js` | FAIT |
| MA-1 | Schicht › Ablehnen, avec raison | `planGesten.js` | FAIT |
| MA-1 | Schicht › Nicht mitfahren | `planGesten.js` | MANQUE |
| MA-1 | Schicht › Problem der Fahrt | `planGesten.js` | MANQUE |
| MA-1 | Plan › Notfall | `Plan.jsx` | FAIT |
| MA-1 | Entzogene Schichten | `EntzogeneSchichten.jsx` | MANQUE |
| MA-1 | Demande d'Ersatz reçue | `MaPlan / cloche` | MANQUE |
| MA-1 | Team › Chats | `TeamChats.jsx` | FAIT |
| MA-1 | Team › Für dich | `TeamFuerDich.jsx` | FAIT |
| MA-1 | Team › Gesendet | `TeamGesendet.jsx` | MANQUE |
| MA-1 | Team › Gruppe d'une Baustelle | `TeamGruppe.jsx` | FAIT |
| MA-1 | Team › Sakra-Kanal | `TeamSakra.jsx` | FAIT |
| MA-1 | Team › Schwarzes Brett | `TeamBrett.jsx` | MANQUE |
| MA-2 | Stunden | `Stunden.jsx` | FAIT |
| MA-2 | Stunden › Tag | `Stunden.jsx` | FAIT |
| MA-2 | Stunden › Welche Wochen? | `Stunden.jsx` | FAIT |
| MA-2 | Stunden › Tag nachmelden | `Stunden.jsx` | FAIT |
| MA-2 | Stunden › Reklamieren | `Stunden.jsx` | MANQUE |
| MA-2 | Schicht › Zeiten erfassen | `Plan.jsx` | FAIT |
| MA-2 | Tagesbericht (tous les statuts) | `tagesbericht/` | MANQUE |
| MA-2 | Schicht › équipe du Sakra, anwesend/abwesend | `Plan.jsx` | FAIT |
| MA-2 | Schicht › Bautagebuch | `BautagebuchEintrag.jsx` | FAIT |
| MA-2 | LN › hochladen | `Plan.jsx` | FAIT |
| MA-2 | LN › ma liste (Sakra) | `SakraLnSuivi.jsx` | FAIT |
| MA-2 | Document ouvert, lire et signer | `MaDokument` | MANQUE |
| MA-2 | Checkliste | `SakraMappe` | MANQUE |
| MA-2 | PSA › liste de la Schicht | `Plan.jsx` | FAIT |
| MA-2 | PSA › Ausgabe unterschreiben | `PsaAusgabeUnterschreiben.jsx` | MANQUE |
| MA-2 | Meine Unterschriften | `MeineUnterschriften.jsx` | FAIT |
| MA-2 | Material | `MaterialMa.jsx` | FAIT |
| MA-2 | Material › Scannen | `MaterialScan.jsx` | FAIT |
| MA-2 | Material › nach Baustelle | `MaterialBlattBs.jsx` | FAIT |
| MA-2 | Material › in Prüfung | `MaterialBlattPr.jsx` | FAIT |
| MA-2 | Material › photo du retour | `MaterialBlattFoto.jsx` | MANQUE |
| MA-2 | Material › Übergabe | `MaterialBlattUebergabe.jsx` | MANQUE |
| MA-2 | Material › Verlust melden | `VerlustMaMelden.jsx` | MANQUE |
| MA-2 | Arbeitsunfall melden | `ArbeitsunfallMelden.jsx` | MANQUE |
| MA-2 | Verbandbuch | `Verbandbuch.jsx` | MANQUE |
| MA-2 | Qualifikationen, Nachweis ajouté | `ProfilMaquette.jsx` | FAIT |
| MA-2 | Nachweis entfernen | `ProfilMaquette.jsx` | FAIT |
| MA-3 | Anträge | `MaAntraege` | FAIT |
| MA-3 | Urlaub | `AntragModal` | FAIT |
| MA-3 | Urlaub ändern | `MaUrlaubAenderung.jsx` | MANQUE |
| MA-3 | Antrag zurückziehen | `MaAntragZurueckziehen.jsx` | MANQUE |
| MA-3 | Krankmeldung | `MaC2Einreichen.jsx` | FAIT |
| MA-3 | AU nachreichen | `MaAuNachreichen.jsx` | MANQUE |
| MA-3 | Gespräch | `MaC2Einreichen.jsx` | FAIT |
| MA-3 | Gespräch, dates proposées | `GespraechTerminMaZeile.jsx` | MANQUE |
| MA-3 | Sonstiger Antrag | `MaC2Einreichen.jsx` | FAIT |
| MA-3 | Vorschuss | `MaSonstigeAntraege.jsx` | FAIT |
| MA-3 | Schicht-Tausch | `MaSonstigeAntraege.jsx` | MANQUE |
| MA-3 | Check-in depuis Anträge | `MaSonstigeAntraege.jsx` | MANQUE |
| MA-3 | Stellungnahme | `MaStellungnahme` | MANQUE |
| MA-3 | Erklärung zur Qualität | `MaNkErklaerungen` | MANQUE |
| MA-3 | Tank | `TankMa.jsx` | FAIT |
| MA-3 | Tank › Neue Anfrage | `TankBlattNeu.jsx` | FAIT |
| MA-3 | Tank › Ohne Anfrage getankt | `TankNachtraeglich.jsx` | FAIT |
| MA-3 | Tank › Mein Konto | `TankBlattKonto.jsx` | FAIT |
| MA-3 | Tank › Detail d'une demande | `TankBlattDetail.jsx` | FAIT |
| MA-3 | Tank › Beleg senden | `TankBlattBeleg.jsx` | FAIT |
| MA-3 | Tank › Chat Kraftstoff | `TankBlattFil.jsx` | FAIT |
| MA-3 | Tank › Beleg ouvert | `TankBelegAkte.jsx` | MANQUE |
| MA-3 | Profil | `ProfilMaquette.jsx` | FAIT |
| MA-3 | Lohnabrechnung ouvrir, télécharger | `ProfilMaquette.jsx` | MANQUE |
| MA-3 | Meine Dokumente, ouvrir | `meineDokumente.js` | MANQUE |
| MA-3 | Unterkunft | `ProfilMaquette.jsx` | FAIT |
| MA-3 | Fahrgemeinschaft | `ProfilMaquette.jsx` | FAIT |
| MA-3 | Fahrzeug › Übernahme et Rückgabe | `FahrzeugProtokollSheet` | FAIT |
| MA-3 | Fahrzeug › Schaden melden | `ProfilMaquette.jsx` | FAIT |
| MA-3 | Sprache, ro, pl, tr | `i18n.js` | MANQUE |
| MA-3 | Fil avec une Abteilung | `TeamFil.jsx` | FAIT |
| MA-3 | Dispo-Faden | `DispoFaden.jsx` | FAIT |
| MA-3 | Neue Nachricht | `NeuNachrichtBlatt.jsx` | FAIT |
| MA-3 | Fil › Sprachnachricht | `SpracheAufnahme` | MANQUE |
| MA-3 | Fil › pièce jointe ouverte | `DateiVorschau` | MANQUE |
| MA-3 | Umfrage et Termin dans un fil | `ChatUmfrage, ChatTermin` | MANQUE |
| MA-3 | Vollbild | `TeamVollbild.jsx` | MANQUE |
| MA-3 | Benachrichtigungen (cloche) | `NotificationBell.jsx` | FAIT |
| MA-3 | Push aktivieren | `pwa/` | FAIT |
| MA-3 | Menü du nom | `MaKopfTor.jsx` | FAIT |
| MA-3 | Deine Lage | `MaKopfTor.jsx` | FAIT |
| MA-3 | Mein digitaler Zwilling | `ZwillingMaAnsicht.jsx` | FAIT |
| MA-3 | Frag Josan | `AssistentFrage` | FAIT |
| MA-3 | Suchen | `MaC2Suche.jsx` | FAIT |
| MA-3 | Tutorial de la page | `SeitenFuehrung.jsx` | FAIT |
| MA-3 | Installation de l'app | `pwa/` | MANQUE |
