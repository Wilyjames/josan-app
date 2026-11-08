# Interactions Mitarbeiter ⇄ Disposition dans les maquettes

Relevé en lecture seule des maquettes du propriétaire (8 novembre 2026). Aucun fichier du dépôt n'a été modifié.

## 0. Sources, abréviations, mécanique de la maquette

| Abrév. | Fichier (sous `ueb/maquettes/`) | Ce qu'il montre |
|---|---|---|
| **MA** | `ma-mitarbeiter-app.html` | L'app MA complète : Heute, Plan, Stunden, Team (iframe), Tank, Material, Profil, Glocke, panneaux. Les numéros de ligne renvoient au fichier HTML. |
| **TA** | `kommunikation/p/team-app.html` | Le « Team » complet. Avec `#ma`, c'est l'écran « Mitarbeiter-Handy » de MA-13, chargé dans l'onglet Team de MA. Sans `#ma`, c'est le Team côté Disposition. Les numéros de ligne renvoient à ce fichier. |
| (TA) | `team.html` | Même code JS que team-app.html, seule la palette diffère (vérifié par diff). Les lignes sont décalées d'environ 180. |
| **WA** | `kommunikation/p/11-WhatsApp.html` | Côté Dispo : envoi du plan de la semaine. |
| **BE** | `kommunikation/p/12-Bestätigungen4.html` | Côté Dispo : qui n'a pas confirmé, relances, réponses saisies à la main. |
| **DU** | `kommunikation/p/13-Durchführung.html` | Côté Dispo : constat d'exécution des Schichten, contrôle de présence, Zeiterfassung. |
| **AB** | `kommunikation/p/16-Abwesenheiten.html` | Côté Dispo : vue d'ensemble des absences. |
| 10-Team | `kommunikation/p/10-Team.html` | Seulement le cadre du Cockpit avec l'iframe `team-app.html`. Aucun contenu propre. |

Pour WA, BE, DU et AB, le comportement des boutons est décrit dans le JSON `<script id="fb-spec">` : champ `c` = confirmation, champ `r` = résultat. Je l'ai cité sous la forme « spec ».

**Comment la maquette simule les deux côtés.** Le pont entre les deux apps passe par `postMessage` :
- **MA → Team** (`tCmd`, MA l.1973) : `meldung{art,schicht,text}`, `docSigned`, `docKorr`, `rueck`, `tankAdd`, `foto`, `ns`, `moment`, `open`, `form`. Côté TA, `wMeldung` (TA l.3209) poste chaque `meldung` comme message de MA-13 dans le bon chat d'Abteilung (table `MELD`, TA l.3194). Une réponse automatique arrive environ 2,6 s plus tard. Le message est aussi ajouté aux non-lus Dispo (`dispoIn`).
- **Team → MA** (MA l.1983-1992) : `ev:'sent'`, `'tank'`, `'antrag'`, `'unterweisung'`, `'notice'`, `'mat'`, `'tab'`, `'pf'`. Ces événements alimentent la Glocke MA (`bellAdd`), le Plan, Tank, les Nachweise et Material.
- Dans `#ma`, aucune Dispo n'est à l'écran : la « zuständige Stelle » décide seule au bout de quelques secondes (`antrAuto`, TA l.1965 ; réponses `REPLY`/`PREPLY`). Le Team côté Dispo (même fichier, sans `#ma`) montre l'autre face : Postfach, Anträge, Anforderungen, Aufgaben, Eingänge.
- Personnage MA : **MA-13, Sakra (150 SA) sur BS-014**. Dans le Team MA, le DM `m13` s'affiche sous le titre « Disposition » : c'est le « Posteingang der Mitarbeiter ».

Variante non affichée : MA contient encore un ancien Team interne (`teamOld`, `TCH`/`TM`/`TF`/`SUBS`, MA l.1411-1530). Il n'est plus rendu, puisque `team()` renvoie le slot de l'iframe. Ses libellés reprennent les mêmes interactions (« Für dich », « Gesendet », « Eingang bestätigt », « Bitte erledigen / Erledigt melden », « Gelesen »). Je le signale là où il apporte un libellé.

---

## 1. Plan, Schichten et Bestätigungen (PL)

**PL-01 · La Dispo envoie le plan de la semaine**
- Déclencheur : Dispo. WA « 📨 Plan an alle senden ». La boîte de dialogue nomme les 28 destinataires. Autres voies : Anforderung « Wochenplan senden » (TA REQT l.1808), message Dispo « Plan KW 47 ist freigegeben. Bitte deine Schichten bestätigen. » avec lien « Zum Plan » (MA TM l.1428).
- Côté MA : mitteilung dans l'app, dans la langue du dossier personnel. Le Plan affiche la semaine. Dans Für dich, carte auto « Dein Wochenplan · KW 46 » avec le bouton « Gesehen » (TA l.1609). Avant l'envoi, une semaine vide affiche « Sobald die Einsatzplanung dir den Plan schickt, steht die Woche hier » (MA l.1238 environ).
- Cycle : l'envoi lance le délai des Bestätigungen (spec WA : « state:wa erhält die Sendezeit »). Les absents (AU confirmée, Urlaub accordé) et ceux qui ont refusé ne reçoivent pas le plan (WA : « AUD-D05-G2-008 »). Une réponse « Gesehen » laisse côté Dispo REQDONE « Gesehen » et un Eingang « Einsatzplan ».
- Données : KW, destinataires, texte du plan (Einsatz n, Baustelle, Funktion, Arbeitszeit, Auftraggeber/A-Nr., Treffpunkt, Route, Ansprechpartner, « Du bist Sakra », Team avec téléphones, Fahrgemeinschaft, Fahrzeug, Material, « Bitte kurz bestätigen »), heure d'envoi.

**PL-02 · Le MA confirme une Schicht**
- Déclencheur : MA. Dans Plan, « ✓ Bestätigen » ou « Neu bestätigen » (MA `shiftCard` l.1217, `confirm` l.2049). Ou bouton « Bestätigen » d'une carte Für dich `k:'schicht'` (TA `wTodoBtns` l.3256).
- Côté Dispo : message urgent-non dans Einsatzleitung « ✅ Schicht bestätigt · Mi., 11.11. · BS-021 », avec une réaction 👍 au bout de 2 s (MELD `bestaetigt`). BE : le compteur « n/m Schichten bestätigt » passe à « vollständig ». WA : « ✓ best. ». Eingang « Einsatzplan · Bestätigungen » (TSCR).
- Cycle : offen → bestätigt. MA voit « Die Einsatzleitung sieht deine Antwort sofort » (l.1238). La règle « Es gilt immer die ZULETZT getroffene Entscheidung (WhatsApp oder App) ; der Mitarbeiter kann jederzeit erneut ändern » est affichée en BE.
- Données : Schicht (jour, heure, Baustelle, Funktion), statut, horodatage.

**PL-03 · « ✓✓ Ganze Woche bestätigen »**
- Déclencheur : MA, bandeau du Plan « n Schichten warten auf deine Antwort » (MA l.1238, `confirmAll` l.2108).
- Côté Dispo : rien n'est envoyé. L'état change seulement en local (pas de `tCmd`). C'est un **trou** de la maquette : il faudrait la même trace que PL-02.
- Cycle : bandeau « Woche bestätigt · Danke. Änderungen kommen hier und in der Glocke an. »

**PL-04 · « ⏳ Noch unsicher »**
- Déclencheur : MA, Plan (`unsure` l.2050).
- Côté Dispo : Einsatzleitung « ❔ Schicht noch unsicher · … », réponse auto MA-4 « Danke. Wir klären das mit dir, bevor die Schicht fest wird. »
- Cycle : statut `unsicher` (« Noch unsicher »), qui compte toujours comme à confirmer.

**PL-05 · Le MA refuse une Schicht (« ✕ Ablehnen »)**
- Déclencheur : MA, Plan, panneau « Schicht ablehnen ». Grund obligatoire, 140 caractères au plus (MA `doAbl` l.2052).
- Côté Dispo : Einsatzleitung « ❌ Schicht abgelehnt · … · Grund: … », réponse « Deine Ablehnung ist angekommen. Die Einsatzleitung plant um. » BE : « abgelehnt — Ersatz nötig · verfügbar: MA-1, MA-5, MA-8 » et un cas de planification (« PLANUNGS-FÄLLE … als entschieden markieren »). WA : « abgelehnt — Ersatz nötig, ein Refus wird ersetzt, nicht erinnert ».
- Cycle : abgelehnt → la Dispo replanifie. Côté MA : « Abgelehnt · Grund: … · die Einsatzleitung plant um ».
- Données : Grund, Schicht.

**PL-06 · La Dispo modifie une Schicht déjà planifiée**
- Déclencheur : Dispo (modification du plan). Données de démo : `s7` (diff Treffpunkt), `s6` (`uhr.alt`). Carte auto « Schicht bestätigen · geändert : Mi., 11.11. · 06:30–15:00 (vorher 07:00–15:30) » (TA l.1608).
- Côté MA : carte « Geändert: Treffpunkt — bitte neu bestätigen », tableau avant/après barré, statut « neu zu bestätigen ». Si seule l'heure change : « 🕒 Uhrzeit geändert: ~~06:30 – 15:30~~ → 07:00 – 16:00 · Bestätigung bleibt gültig » avec le bouton « Verstanden » (MA `uhrBand`). Pastille sur l'onglet Plan.
- Cycle : changement de fond → nouvelle confirmation nécessaire. Changement d'heure seul → la confirmation reste valable. « Verstanden » est seulement local.

**PL-07 · Schicht ajoutée après la confirmation**
- Côté MA : « Diese Schicht kam NACH deiner Bestätigung dazu. Bitte auch diese bestätigen. » (MA SH `nach`, `shiftDetail`).

**PL-08 · Schicht annulée ou Ausfallschicht**
- Côté MA : « Storniert » (« kein Leistungsnachweis nötig ») ou « Ausfallschicht bezahlt » (« Leistungsnachweis trotzdem Pflicht », « Die Schicht wird trotzdem bezahlt »). MA SH l.1185.

**PL-09 · Rectification et marquage par la Dispo**
- « Richtiggestellt: „war NICHT ausgefallen“ · MA-2, 07.11. » (MA l.1191).
- « Einsatz als kritisch markiert · Besondere Vorsicht ».
- État de l'Einweisung tenu par l'Einsatzleitung : zu tun / geplant / erfolgt / Unterschrift ausstehend / Nachweis erhalten. Panneau MA « den Stand setzt die Einsatzleitung · erledigt erst mit „Nachweis erhalten“ » (MA `EINW`, sheet `einw`).

**PL-10 · La Dispo demande une confirmation (Anforderung « Schicht bestätigen lassen »)**
- Déclencheur : Dispo, chat, ＋ → « Anforderung an Mitarbeiter », type « Schicht bestätigen lassen » (TA `reqModal`/`reqSend` l.2219).
- Côté MA : carte Für dich « Schicht bestätigen » avec les boutons « Bestätigen » et « Ablehnen ».
- Retour : état « Bestätigt » ou « Abgelehnt ». Message du MA « … : Bestätigt ✅ ». Eingang « Einsatzplan · Bestätigungen ».

**PL-11 · Relances de confirmation par la Dispo**
- Déclencheur : Dispo. BE « ⏰ Alle erinnern (3) ». La boîte nomme MA-18, MA-42 et MA-64, et précise « Wer den Plan noch nicht bekommen hat, wird nicht erinnert ». Ou « WhatsApp » ligne par ligne. Depuis WA, « ⏰ Unbestätigte erinnern (3) » renvoie vers BE.
- Côté MA : mitteilung dans l'app (relance).
- Cycle : chaque relance augmente la « Stufe » d'un cran et repousse la Deadline (spec BE : `rueckRepository.erinnern`). La ligne affiche « 📤 Plan gesendet vor 9 h · ⏳ Deadline So., 06:18 · Eskalation Stufe 1 ». Un refus n'est jamais relancé : il est remplacé.

**PL-12 · La Dispo saisit une réponse reçue par WhatsApp ou par téléphone**
- Déclencheur : Dispo. BE « 💬 Rückmeldung erfassen », champ « Antwort des Mitarbeiters übernehmen ». Quelle : App / WhatsApp / Telefon / manuell erfasst / Zusage beim Schichttausch. Puis « ✓ Ganze Woche bestätigt » ou « ✕ Ganze Woche abgelehnt ».
- Cycle : réponse saisie → « WHATSAPP-RÜCKMELDUNGEN — VALIDIERUNG EINSATZLEITUNG » → « ✓ Validieren & übernehmen », qui vaut une confirmation dans l'app, ou « ✕ Verwerfen » avec Grund obligatoire. Les décisions vont ensuite dans « ENTSCHIEDEN », avec « ↩ Rückgängig ». Schicht passée : « ⌛ … nur der Einsatzleiter kann noch nachtragen », Grund obligatoire.
- Côté MA : la Schicht apparaît confirmée ou refusée. Le MA peut encore changer sa réponse.

**PL-13 · La Dispo annule une confirmation (semaine ou jour)**
- Déclencheur : Dispo. WA « ↩ zurücknehmen », Grund obligatoire, bloqué si le mois est clôturé. Ou « ↩ Tag zurücknehmen » pour un seul jour.
- Côté MA : spec WA « der Mitarbeiter erhält eine Benachrichtigung „bitte diesen Tag erneut bestätigen“ ». La semaine (ou le jour) revient à « offen ».

**PL-14 · « ✋ Kann nicht — Einsatzleitung informieren »**
- Déclencheur : MA, détail de la Schicht. Panneau « Kann nicht » avec « Was ist los? » obligatoire (MA `doCant` l.2111).
- Côté Dispo : message **urgent** dans Einsatzleitung « ✋ Kann nicht — Einsatzleitung informieren · … : Auto springt nicht an… ». Réponse « Danke für die Info. Wir suchen Ersatz und melden uns bei dir. »
- Cycle : la Schicht reste en place jusqu'à la replanification (« Deine Schicht bleibt bestehen, bis die Einsatzleitung umplant »). Puce MA « ✋ Einsatzleitung informiert ».

**PL-15 · Constat d'exécution par la Dispo (Durchführung)**
- Déclencheur : Dispo. DU « ✓ Durchgeführt », « ✗ Nicht durchgeführt » (Grund au choix : Nicht erschienen / Krank gemeldet / Zu spät / Durch andere Person ersetzt / Einsatz kurzfristig storniert / Sonstiges), « ✓ Alle offenen als durchgeführt bestätigen (57) ».
- Côté MA : spec DU « die Schicht wird nicht vergütet, der Mitarbeiter ist benachrichtigt » (bouton « ✓ Speichern & Mitarbeiter informieren »). Cela agit sur la paie et les Stunden.
- Cycle : Noch nicht festgestellt → durchgeführt ou nicht durchgeführt. Schicht jamais confirmée : « ⚠ Schicht nicht bestätigt – Lohn erst nach Bestätigung ». Mois clôturé : correction seulement avec Grund. Schichten annulées : « nicht feststellbar ».

---

## 2. Présence, Check-in, statut, Zeiterfassung de l'équipe (PR)

**PR-01 · Check-in « 📍 Ich bin vor Ort »**
- Déclencheur : MA. Quatre entrées possibles : héros de Heute (MA l.979), bloc « Heute » du détail de Schicht, barre de Schicht du chat Baustelle (ancien Team), héros du Team MA « Ich bin da » (TA l.2759, `w-checkin` l.3332).
- Côté Dispo :
  - Einsatzleitung « 📍 Ich bin vor Ort · Mo., 09.11. · BS-014 : 📍 vor Ort 06:40 · pünktlich », avec 👍.
  - En-tête du chat Baustelle « Vor Ort n/m », info-bulle « MA-14: da seit 06:52 · … noch nicht da » (TA l.2372).
  - Postfach › Aktionen › « CHECK-IN-PROTOKOLL » avec Soll et Check-in.
  - Eingang « Angekommen auf BS-014 · Arbeitsbeginn hh:mm » → « Einsatzplan · Anwesenheit ».
- Cycle : l'heure est comparée à 07:00 : pünktlich / knapp (≤ 5 min) / verspätet +n′ (`PK`). Côté MA : « Vor Ort seit 06:52 · pünktlich », toast « Ankunft an die Disposition gemeldet ».
- Données : MA, Baustelle, jour, heure Soll, heure du Check-in.

**PR-02 · Statut du jour : 🚗 unterwegs / 🟢 vor Ort / 🏁 feierabend**
- Déclencheur : MA, détail de la Schicht, bloc « Heute · nur am Tag der Schicht » (MA `pres` l.2061).
- Côté Dispo : message « Meldung · Mo., 09.11. · BS-014: 🚗 unterwegs » dans Einsatzleitung, réponse « Danke, ist bei der Einsatzleitung angekommen. » (branche par défaut de `wMeldung`). « vor Ort » déclenche aussi un Check-in (PR-01).

**PR-03 · La Dispo corrige un Check-in**
- Déclencheur : Dispo (Administrator, GF, Einsatzleitung). Postfach › MA-13 › « Aktionen » › « ↩ Check-in korrigieren ». Heure juste + Grund obligatoire (TA `ckSave` l.2022).
- Côté MA : message dans Einsatzleitung « ↩ Dein Check-in wurde korrigiert: BS-014 Nordring · Fr., 06.11. · 07:24 → 07:02 Uhr · Grund: … ». Notice → Glocke MA « Dein Check-in wurde korrigiert », toast, et l'heure du Check-in mise à jour (MA l.1991).
- Cycle : l'ancienne heure reste dans l'historique (« ~~07:24~~ 07:02 · korrigiert von … »).

**PR-04 · Le Sakra déclare la présence de son équipe**
- Déclencheur : MA (Sakra). Heute, tâche « Präsenz deines Teams melden » → « Zeiterfassung — mein Team ». « 🟢 anwesend / 🔴 abwesend » par personne, ou « 🟢 Alle anwesend » (MA `zePr`/`zeAll` l.2062).
- Côté Dispo : « 👥 Präsenz mein Team (Zeiterfassung) · … : MA-14: 🟢 anwesend » dans Einsatzleitung, réponse « Danke, die Präsenz deines Teams ist eingetragen. » DU › « PRÄSENZ-KONTROLLE — PLAN ⇄ REALITÄT » : « Der SAKRA meldet, die Einsatzleitung korrigiert, bestätigt und schließt ab ».
- Cycle : à faire au début de la Schicht. « abwesend · Einsatzleitung und Lohn sehen es ».

**PR-05 · Le Sakra saisit les Ist-Zeiten de son équipe**
- Déclencheur : MA (Sakra). Même panneau, champs « Ist von / bis » puis « Speichern » (`zeSave`). Tâche Heute « Ist-Zeiten deines Teams eintragen » (à la fin de la Schicht).
- Côté Dispo : « … MA-14 Ist 07:00 – 16:00 » dans Einsatzleitung. Côté MA : « Abweichung ±… », « Abrechnung (Lohn-Manager) offen ». « Einsatzleitung und Lohn-Manager sehen es sofort. »

**PR-06 · Contrôle de présence et clôture par la Dispo**
- Déclencheur : Dispo. DU « 🟢 anwesend », « 🔴 abwesend » (Grund obligatoire : « Ohne Grund ist eine Abwesenheit kein Befund »), « ✓ Situation bestätigen », « 🔒 Kontrolle abschließen ». Par lot : « Alle anwesend », « Planzeiten übernehmen », « Kasten durchgeführt ».
- Effet pour le MA : les Ist-Zeiten et les présences sont verrouillées et partent en paie (« Ohne ausdrückliches Wiederöffnen ist dieser Schritt endgültig »). Cela se voit dans Stunden.

**PR-07 · Confirmer PSA et tenue**
- Déclencheur : MA, « PSA vollständig — hiermit bestätigt » (MA `psaOk` l.2134).
- Côté Dispo : **rien n'est transmis** (état local seulement). Trou à combler si la Dispo doit le voir.

---

## 3. Stunden, Ist-Zeiten, paie (ST)

**ST-01 · Le MA saisit ses Ist-Zeiten**
- Déclencheur : MA. Plan › Schicht passée › « Zeiten erfassen / ändern ». Ou Stunden › tuile « Ist-Zeit fehlt → Jetzt nachtragen ›», ou panneau du jour (MA `doIst` l.2113).
- Côté Dispo : « Meldung · … : Ist 07:00 – 16:30 · automatisch bestätigt » (ou « · wird geprüft ») dans Einsatzleitung.
- Cycle : écart d'au plus 15 min avec le plan → « automatisch bestätigt ». Sinon « wird geprüft » (« Mehr als 15 Min. neben dem Plan: die Einsatzleitung prüft. Bis dahin zählt der Plan. », MA l.1402). Pastilles de ligne : Ist / abgerechnet / wird geprüft / Ist fehlt / geplant.
- Données : von, bis, écart, statut.

**ST-02 · La paie arrête (« abgerechnet ») ou corrige des heures**
- Déclencheur : Lohnbuchhaltung (MA-23). Données `korr` (MA SH s4, OKT o4).
- Côté MA : pastille « abgerechnet ». Panneau du jour : « Stunden vom Lohn-Manager abgerechnet — Pause 60 Min. laut Leistungsnachweis · MA-23 · Lohnbuchhaltung ». Message dans le chat Lohnbuchhaltung « Fr., 06.11.: 8:00 h abgerechnet (…) ». Envoi correspondant de l'ancien Team : « Korrektur Fr., 06.11. » → résultat « Übernommen ».
- Cycle : ordre de priorité « vom Lohn-Manager abgerechnete Stunden zuerst, dann bestätigte Ist-Zeiten, sonst der Plan ».

**ST-03 · Stundenzettel, Lohn freigegeben, Lohnabrechnung**
- Côté MA (Glocke, MA l.1148-1160) : « Stundenzettel bereit · Oktober 2026 · bitte prüfen », « Lohn freigegeben », « Deine Lohnabrechnung ist da · Lohnbuchhaltung ». Profil › « MEINE LOHNABRECHNUNGEN » avec la pastille « neu », « bereitgestellt am … », « Von der Lohnbuchhaltung hochgeladen » (l.1050). Pour les questions : « Team › Abteilungen › Lohnbuchhaltung ».

**ST-04 · Mois clôturé**
- Dispo : DU/AB « Monat abschließen » (« danach nur Korrekturen mit Grund »).
- MA : « Monat abgeschlossen: keine Änderung mehr möglich. Fehlt etwas, schreib der Lohnbuchhaltung in Team. »

**ST-05 · Urlaubskonto et Stundenkonto**
- MA Stunden › « Urlaub & Stundenkonto » : « Stand aus der Urlaubs-Verwaltung ». Un Urlaub accordé est décompté. Un jour de congé passé en maladie est « verdrängt ». Le TA garde un compteur commun `UK.rest`, partagé avec la décision Dispo (EI-09). Bouton « Urlaub beantragen » → EI-02.

---

## 4. « Für dich » et Anforderungen de la Dispo (AN)

**AN-01 · Mécanique générale d'une Anforderung**
- Déclencheur : Dispo. Dans le chat (Baustelle, DM, groupe), ＋ → « Anforderung an Mitarbeiter ». Types : Schicht bestätigen lassen, Leistungsnachweis anfordern, Tankbeleg anfordern, Verfügbarkeit abfragen, Aushang mit Lesebestätigung, Wochenplan senden, et Baustellen-Checkliste dans le code. Champs : Details, Frist (datetime), interrupteur « Automatisch erinnern » (TA l.2214). Encadré « Geht an n Mitarbeiter: … ».
- Côté MA : onglet « Für dich », segment « Offen », pastille avec le total. Groupes « Dringend / Heute & morgen / Später », triés par Frist. Puce de délai `wDue` : « Überfällig », « in n Min. », « in n Std. », « heute hh:mm », « morgen », date (TA l.3238). Héros du Team : « n offene Punkte · x überfällig ». Section « Erledigt » une fois traité. Texte vide : « Was die Disposition von dir braucht, erscheint hier. »
- Côté Dispo : carte dans le chat (`reqCard`, l.2232). Une puce par MA (offen / überfällig / REQDONE / zurückgenommen / erneut lesen), barre « x von n erledigt », « n× erinnert », « Auto-Erinnerung an ». Panneau « Anforderungen » (rail, pastille rouge = en retard), filtres Alle / Überfällig / Heute & morgen, sections Offen et Erledigt.
- Cycle : offen → (überfällig) → état REQDONE : « Bestätigt », « Gesendet », « Verfügbar », « Gelesen & verstanden », « Abgeschlossen », « Gesehen ». En démo, d'autres MA répondent en 2 à 8 s. Démo « Zeit um 6 Std. vorspulen » (`w-skip`) : les Fristen passent « Überfällig ».
- Données : type, titre, lignes, échéance, destinataires, réponses par MA, nombre de relances, auto oui/non.

**AN-02 · Relance automatique**
- « Automatisch erinnern — 2 Std. vor der Frist und wenn sie überschritten ist ». Côté MA, les cartes auto portent le libellé « ⏰ Automatische Erinnerung » (TA l.2802). Exemples : LN abgelehnt, Tankbeleg seit einer Woche offen, Schicht geändert, Verfügbarkeit KW 47.

**AN-03 · Relance manuelle (« Die Disposition hat erinnert »)**
- Déclencheur : Dispo. « 🔔 Erinnern » sur une puce, « Offene erinnern (n) » (l.2239), « Alle Überfälligen erinnern (n) » dans Anforderungen (l.2269). Pour une Aufgabe : « Erinnern ».
- Côté MA : push dans l'app, message remis en non-lu, et sur la carte « 🔔 Die Disposition hat erinnert » (TA l.3254). Toast Dispo « Erinnerung an n Mitarbeiter gesendet ».

**AN-04 · Verfügbarkeit demandée par la Dispo**
- Déclencheur : Dispo, « Verfügbarkeit abfragen » (boutons « Verfügbar / Nicht verfügbar »). Données de démo : « Verfügbarkeit für KW 47 melden · bis Mi., 11.11. », boutons « Ganze Woche verfügbar / Nicht verfügbar » (TA l.1613). Variante de l'ancien Team : « Verfügbarkeit KW 48 · Frist morgen 12:00 », panneau des jours Mo–Fr → « Senden » → « Verfügbar KW 48: Mo, Di… ». « Neu in Team » : « Bitte bis morgen 12:00 deine Verfügbarkeit für KW 48 angeben. »
- Retour : état « Verfügbar » ou « Nicht verfügbar ». Eingang « Einsatzplan · Verfügbarkeiten ». Une Verfügbarkeit saisie dans le Profil (AV-01) clôt aussi la carte : « Verfügbarkeit gespeichert ».

**AN-05 · Baustellen-Checkliste demandée**
- Déclencheur : Dispo, type `check` (une ligne = un point). Exemple de l'ancien Team : « Baustellen-Checkliste · Arbeitsbeginn · 6 Punkte · Frist heute 07:00 ».
- Côté MA : cases à cocher, puis « Checkliste abschließen » ou « Senden (n von m erledigt) » (TA l.3265).
- Retour : « Abgeschlossen (n/m) » ou « Mit offenen Punkten gesendet (n/m) ». Eingang « Baustelle BS-014 · Checklisten ».

**AN-06 · « Bitte erledigen » : tâche confiée au MA**
- Déclencheur : Dispo, type « Aufgabe » dans un DM ou un chat, avec « Zuweisen », Frist et Priorität. Exemples : « Bitte die Betra fotografieren und hier schicken. » (DM m13), « Bitte ein Foto der ATWS-Aufstellung hier schicken. » (Baustelle, ancien Team).
- Côté MA : bulle libellée « Bitte erledigen », « Für dich · Heute », bouton « Erledigt melden ». Elle entre aussi dans Für dich (`wTaskTodo`).
- Retour : le MA envoie « Erledigt ✅ » en réponse. La bulle passe à « Erledigt gemeldet ». L'Aufgabe `A-xxxx` du module Aufgaben passe à « erledigt · zu prüfen » (`w-done` l.3358).
- Suite côté Dispo (`aufgModal` l.2121) : « Prüfen und abschließen » (« Geprüft und abgeschlossen ✅ ») ou « Unzureichend » (« Noch nicht ausreichend, bitte nachbessern. »), ou « Stornieren », ou « Erinnern ». Chaque réponse est poussée au MA (`aufgDo`). « Dieselbe Aufgabe wie im Modul Aufgaben: ändert sich der Status dort, im Chat oder auf dem Handy, gilt er überall. » Étapes : zugewiesen → in Bearbeitung → erledigt → geprüft (plus unzureichend et storniert).

**AN-07 · Question (« Frage ») de la Dispo**
- Côté MA : réponses rapides « Ja / Nein / Ich übernehme » (TA l.2815) → réponse en citation. Côté Dispo : bloc « answers » sous la question, et filtre « Aufgaben » (questions sans réponse). Exemple : « Seid ihr morgen zu viert auf BS-014? »

**AN-08 · « Erinnerung » de la Dispo**
- Côté MA : bouton « Gesehen » → « ✓ Gesehen ». **Seulement local** (`wack`), la Dispo ne voit pas cet accusé : trou. Côté Dispo, il existe « Als erledigt markieren » pour ses propres collègues.

---

## 5. Einreichen : « ＋ Anträge & Belege », « Gesendet », décisions (EI)

**EI-01 · Mécanique générale d'un envoi**
- Déclencheur : MA, Team › « ＋ Anträge & Belege » (TA l.2763). Panneau « Häufig » (LN, Tankbeleg, Krankmeldung, Urlaub), « Schicht & Baustelle » (Tausch, Problem, Material), « Weitere Anträge » (Vorschuss, Gespräch, Sonstiges). Dans un chat d'Abteilung, un groupe « Hier im Chat · … » s'ajoute. Également accessible depuis MA (Heute, Stunden, Tank) via `teamGo({cmd:'form'})`.
- Côté Dispo :
  1. Message « sub » de MA-13 dans le chat de l'Abteilung destinataire. Non-lu dans le Postfach, regroupé par MA, et Glocke de l'Abteilung.
  2. Réponse automatique libellée « ✓✓ Empfangsbestätigung » : « Empfang bestätigt. Liegt jetzt bei X zur Bearbeitung. »
  3. Carte dans « Eingänge von Mitarbeitern » : « Eingang · Urlaubsantrag … ✓✓ Empfang automatisch bestätigt », puis « Antrag öffnen und entscheiden › » ou « Bearbeiten in: Kraftstoff-Leitstand · Belege › » (TA `wRcpt` l.2976). Ce chat est en lecture seule : « Hier kommen nur Empfangsbestätigungen an. Bearbeitet wird in den gewohnten Bereichen. »
- Côté MA : panneau final « Gesendet — X ist an Y gegangen » avec étapes et « Zum Chat ». Für dich › « Gesendet » regroupé par Abteilung, étapes `wSteps` : Gesendet → In Bearbeitung / statut → Antwort / statut. Rouge = Abgelehnt, orange = Rückfrage. Bas de panneau : « Die Antwort kommt im Chat der zuständigen Stelle und unter „Für dich › Gesendet“. »
- Endroit d'arrivée côté Dispo (`SCR`, TA l.2974) : LN → « LN-Management · LN-Postfach » ; Tank → « Kraftstoff-Leitstand · Belege » ; Urlaub → « Anträge · Verwaltung » ; Krank → « Anträge · Einsatzleitung (dringend) » ; Vorschuss → « Anträge · Lohnbuchhaltung » ; Tausch → « Anträge · Einsatzleitung » ; Gespräch et Sonstiges → « Anträge · Geschäftsführung » ; Problem → « Meldungen · zuständige Stelle » ; Material → « Materialwirtschaft (zur Info) ».

**EI-02 · Urlaub / Abwesenheit**
- Formulaire MA (TA FORMS l.2916) : Art (Urlaub / Unbezahlt frei / Fortbildung / Sonstiges), Von*, Bis, note « Urlaubskonto: 11 Tage · beantragt: n Arbeitstage · Rest danach » (avertissement si négatif, il faut cliquer deux fois), Anmerkung, Dokument.
- Contrôles : chevauchement avec une demande du même type (« Für diese Schicht läuft schon ein Antrag. »). Bis ≥ Von.
- Côté Dispo : Anträge « Urlaub / Abwesenheit », état « offen ». Vérification du plan : « Im Zeitraum eingeplant · die Einsatzleitung muss die Schichten zuerst freigeben » ou « nicht eingeplant ». Si un document est joint, il faut d'abord « 📎 Dokument herunterladen ». Décision par la GF ou l'Administrator.
- Cycle et retour : EI-09. Si accordé : « ✅ Dein Urlaub ist genehmigt. n Tage vom Urlaubskonto abgebucht, Rest n Tage. » Côté MA : Glocke « Urlaub genehmigt » ; Plan « Urlaub · genehmigt · Einsatzleitung plant um » (MA l.1989) ; AB « URLAUB (GENEHMIGT) … wirkt auf Planung und Lohn ».

**EI-03 · Krankmeldung (AU) et AU nachreichen**
- Formulaire MA : Krank von*, Bis (voraussichtlich), AU (photo ou PDF), Anmerkung. « Geht sofort als dringend an die Einsatzleitung. Sie plant deine Schichten um. » Ancien Team : « an Verwaltung und Disposition — Die Disposition sieht die Abwesenheit sofort im Plan ».
- Côté Dispo : Anträge « Krankmeldung (AU) ». Vérification « Eingeplant … · Ersatz nötig ». Il faut d'abord « AU öffnen » (verrou). Décision par l'Einsatzleitung ou la GF : « Bestätigen ».
- Sans AU : carte auto au MA « AU nachreichen · Bitte die AU-Bescheinigung schicken », échéance au lendemain 12:00. Bouton « 📎 AU nachreichen » sous la carte Gesendet (TA l.3188). Le MA envoie la photo ou le PDF : message « AU-Bescheinigung nachgereicht » avec pièce jointe, ligne « AU nachgereicht ».
- Retour : « ✅ Deine Krankmeldung ist bestätigt. Du stehst im Plan als abwesend. Gute Besserung! » AB « 🤒 Krank bestätigte Krankmeldungen ». Le Plan MA marque « Krank ».

**EI-04 · Vorschuss**
- Formulaire MA : Betrag*, Grund, Dokument. « Genehmigt wird der Vorschuss am 15. vom Lohn abgezogen. Pro Tag ist ein offener Vorschuss-Antrag möglich. »
- Côté Dispo : le montant n'est visible que pour Lohn, GF et Admin (« Du siehst ihn ohne Betrag »). États : beantragt → in Prüfung → genehmigt / abgelehnt / Rückfrage.
- Démo : sans Grund, « Rückfrage: Wofür brauchst du den Vorschuss? » (EI-10). Si accordé : notice `lohnabzug` → Glocke MA « Vom Lohn abgezogen » ; AST « vom Lohn abgezogen ».

**EI-05 · Mitarbeitergespräch** : Thema* → GF (« Sie meldet sich bei dir »). Ancien Team : « Du bekommst einen Termin in den Chat » → « Termin steht ».

**EI-06 · Sonstiger Antrag** : Anliegen* et fichier → GF ou Admin.

**EI-07 · Problem melden (orienté selon la catégorie)**
- Formulaire MA : « Worum geht es? » (Baustelle / Unterkunft / Fahrzeug / Material / Abweichung), Baustelle, « Was ist los? »*.
- Destination (`PKAT`) : Einsatzleitung, Unterkunft (+ Verwaltung et EL informées), Fuhrpark, Materialwirtschaft, Qualitätsstelle.
- Réponses (`PREPLY`) :
  - EL : « … kümmert sich und meldet sich gleich » → In Bearbeitung.
  - Unterkunft : « ✓ Gemeldet — informiert: Unterkunft, Verwaltung, Einsatzleitung » → notice.
  - Fuhrpark : « 🔧 Reparatur veranlasst. Wir melden uns mit dem Termin. » → notice `reparatur`.
  - Materialwirtschaft : « Danke, ist notiert. »
  - QM : « Die Qualitätsstelle prüft die Abweichung. » → In Prüfung.
- Ancien Team : catégories Material fehlt / Gerät defekt / Unfall / Personal fehlt / Sonstiges, et « Bei Unfall bitte zusätzlich anrufen ».

**EI-08 · Material (Info)** : Baustelle, « Was und wie viel? »*, « Bis wann? » → Materialwirtschaft, « nur zur Info » → « Zur Kenntnis » (« Danke für die Info, ist notiert. »).

**EI-09 · Décision de la Dispo sur un Antrag**
- Déclencheur : Dispo, rail « Anträge » (pastille = à décider), filtres « Zu entscheiden / Wartet / Erledigt / Alle », fenêtre (TA `antrModal` l.1903).
- Actions : « Genehmigen » (« Bestätigen » pour Krank), « Ablehnen » (Begründung obligatoire), « In Prüfung nehmen », « Rückfrage stellen » (seulement Tausch et Vorschuss en Prüfung), « Stornieren » d'un Urlaub déjà accordé (Grund obligatoire), « Im Plan tauschen » (Tausch accordé).
- Qui décide (`ENTSCH_TXT`) : Urlaub, Gespräch, Sonstiges → GF ou Admin ; Krank → EL ou GF ; Tausch → EL, après l'accord du collègue ; Vorschuss → Lohn, GF ou Admin. Le Teamleiter ne décide aucun Antrag. Sans le droit : « Diesen Antrag entscheidet: … ».
- Côté MA : « Deine Entscheidung geht sofort an MA-13: im Chat, in der Glocke und unter „Gesendet“. »
  - Message de réponse cité dans le chat de l'Abteilung : « ⏳ Dein Antrag ist in Prüfung. », « ❓ Rückfrage … », « ✅ … », « ❌ Dein Antrag wurde abgelehnt · Art: Grund », « ↩ Dein Antrag wurde storniert: … ».
  - Le statut de la carte Gesendet change.
  - L'app MA reçoit l'événement `antrag` (TA l.1938, MA l.1989) : Glocke « Urlaub genehmigt / abgelehnt / · Rückfrage », et entrée d'absence dans le Plan si Urlaub ou Krank est accordé.
- Cycle : historique daté par étape (`hist`). États AST : offen, in Prüfung, beantragt, wartet auf Kollegen, Rückfrage, genehmigt / bestätigt, abgelehnt, storniert, vom Lohn abgezogen, Im Plan getauscht, entfallen, zurückgezogen.

**EI-10 · Rückfrage, puis réponse du MA**
- Côté MA : sous la carte Gesendet, « Rückfrage: … » et le bouton « Antworten » (TA `wSubActs` l.3182). Panneau « Rückfrage beantworten » (l.3149).
- Côté Dispo : message « Antwort auf die Rückfrage: … ». L'Antrag revient « in Prüfung ». La fenêtre affiche « Rückfrage: … · Antwort: … ». Un Antrag en Rückfrage ne peut pas être accordé directement.

**EI-11 · Absence saisie par la Dispo pour le MA (« ☎ telefonisch gemeldet »)**
- Déclencheur : Dispo, Postfach › MA › Aktionen › « ☎ Abwesenheit erfassen » : Art (Krankmeldung / Urlaub / Sonstige), Von, Bis, Notiz (TA `abwSave` l.2032). Droit : Admin, GF, EL, Unterkunft, Fahrgemeinschaft, Verwaltung, Lohn.
- Côté MA : message de la Dispo « ☎ Krankmeldung: Krank ab … » dans l'Abteilung concernée. Carte Gesendet « ☎ telefonisch gemeldet — erfasst von Einsatzleitung · EINGEREICHT ». Côté Dispo, l'Antrag porte « ☎ telefonisch gemeldet — erfasst von … ». La suite est la même qu'en EI-09.

**EI-12 · Ancien Team de MA (variante)**
- `tfSend` (MA l.2029) : bulle « Eingang bestätigt » avec étapes Eingereicht → In Bearbeitung (1,6 s) → résultat (4,2 s).
- Résultats : ln Geprüft, tank Gebucht, urlaub Genehmigt, krank Erfasst, vorschuss In Prüfung, tausch Bestätigt, gespraech Termin steht, sonst Erhalten, problem In Bearbeitung, material Zur Kenntnis.
- Réponse de l'Abteilung : « Gute Besserung! Die Disposition ist informiert. », etc.

---

## 6. Échange de Schicht (TS)

**TS-01 · Le MA demande un échange**
- Formulaire MA « Schicht-Tausch » : Meine Schicht (seulement ses Schichten de la semaine encore à venir), « Tauschen mit » (collègues de ses Baustellen), Grund*. « Zuerst sagt dein Kollege zu. Dann entscheidet die Einsatzleitung und trägt den Tausch im Plan ein. »
- Côté Dispo : Antrag « Schicht-Tausch · wartet auf Kollegen ». Vérification « MA-17 · Funktion und Einweisung bitte prüfen ». Chez le MA demandeur : « WARTET AUF DIE ZUSAGE DES KOLLEGEN ».
- Démo : au bout de 8 s, « Kollege hat zugesagt », message « MA-x hat dem Tausch zugesagt. Jetzt entscheidet die Einsatzleitung. », puis en Prüfung, puis genehmigt.
- Ancien Team : « Die Disposition bestätigt den Tausch im Plan ».

**TS-02 · Le collègue reçoit la demande (MA ⇄ MA)**
- Côté MA-13 : Glocke « Schichttausch — deine Zusage fehlt · MA-16 fragt dich · in Team › Für dich » (MA l.1157). Für dich › « TAUSCH-ANFRAGEN AN MICH (n) » : carte « 🔄 MA-16 · Mi., 11.11. · BS-021 … », Grund « Arzttermin am Vormittag », « Es ist deine Schicht, die sich ändern würde — ohne deine Zusage passiert nichts. » (TA l.2747). La pastille Für dich compte ces demandes.
- Réponses :
  - « ✓ Ich tausche mit dir » → message dans Einsatzleitung « ✓ Ich tausche mit MA-16 · … ». L'Antrag passe « beantragt », « der Kollege hat zugesagt ». MA : « ✓ Zusage gesendet — die Einsatzleitung entscheidet jetzt ».
  - « ✕ Geht bei mir nicht » (Grund obligatoire, « Dein Kollege muss wissen, was er suchen soll ») → « ✕ Tausch mit MA-16 · Geht bei mir nicht: … ». L'Antrag passe « abgelehnt ».
- Côté Dispo BE : Quelle « Zusage beim Schichttausch ».

**TS-03 · Décision de l'EL et inscription au plan**
- Dispo : « Genehmigen », puis « ⇄ Im Plan tauschen » → « umgesetzt ».
- Les deux MA reçoivent un message dans Einsatzleitung. Collègue : « ✅ Der Tausch mit MA-16 ist genehmigt / im Plan eingetragen: … ». Demandeur : « ✅ Der Tausch ist genehmigt. Die Einsatzleitung trägt ihn im Plan ein. »
- MA collègue : « ✅ Tausch genehmigt » ou « Tausch abgelehnt ».

**TS-04 · Le demandeur retire sa demande**
- Bouton « ↩ Zurückziehen » (états kollege et beantragt), panneau « Tausch zurückziehen », Grund obligatoire. « Der Antrag wird geschlossen. Dein Kollege und die Einsatzleitung werden benachrichtigt. »
- Effet : message « ↩ Tausch-Antrag zurückgezogen · Grund: … ». État « zurückgezogen ».

---

## 7. Verfügbarkeit et absences (AV)

**AV-01 · Le MA renseigne sa Verfügbarkeit (3 semaines)**
- Déclencheur : MA. Profil › « MEINE VERFÜGBARKEIT — NÄCHSTE 3 WOCHEN » (MA l.1070) ou panneau. Un appui fait tourner frei → ✚ « möchte gern zusätzlich arbeiten » → ✕ « nicht verfügbar ». Les jours planifiés et les jours d'Urlaub sont verrouillés. Tâche Heute « Verfügbarkeit pflegen ». Une semaine sans Einsatz renvoie vers « Meine Verfügbarkeit ».
- Côté Dispo : envoi automatique 0,9 s après chaque appui, et à « Speichern ». Message dans le Posteingang (DM Disposition, Thema Allgemein) « 🗓 Verfügbarkeit gespeichert · 16.11. – 06.12.: 21.11. ✕, 28.11. ✚ » avec 👍. La carte « Verfügbarkeit melden » ouverte est close.
- Promesse affichée : « Die Disposition sieht das live bei der Planung », « Gilt sofort für die Einsatzplanung ». AB « ⛔ NICHT VERFÜGBAR (SELBST GEMELDET) — „kann nicht“-Tage der Mitarbeiter ».
- Données : jour → état (frei / plus / nein). « Kein Ersatz für einen Urlaubsantrag! »

**AV-02 · Les absences agissent sur la planification**
- AB : « Alles hier WIRKT bereits: Abwesende erscheinen nicht im Planungs-Vorschlag, werden bei der Zuweisung markiert, das Cockpit warnt — und der Lohn folgt den Regeln ». Quelle « vom Mitarbeiter beantragt ».
- MA Plan : « Urlaub · genehmigt · Einsatzleitung plant um ».
- WA : les absents ne reçoivent pas le plan.
- Dispo DU/AB : « Abwesenheit über einen Zeitraum ».

**AV-03 · Schulung** : un jour de Schulung bloque la planification (« An einem Schulungstag wirst du nicht für Schichten eingeplant », MA). Côté Dispo : « Gruppenschulung: das ganze Team ist an diesem Tag nicht planbar ». Voir AU-07.

---

## 8. Kraftstoff, Tank (TK)

**TK-01 · Le MA demande du carburant**
- Déclencheur : MA. Tank › « Erst anfragen, dann tanken » › « Neue Anfrage » (MA `nkSheet` l.1698). Cinq étapes :
  1. Schicht, seulement si confirmée (« ⛔ nicht bestätigt … erst bestätigen »), ou course hors plan (Materialabholung / Werkstatt / Fahrt für das Büro / Sonstiges, avec motif et adresse d'arrivée).
  2. Start, avec « ↩ Adresse aus dem Profil übernehmen ».
  3. Umwege, chacun avec une raison obligatoire.
  4. Fahrzeug (le véhicule dont le TÜV est échu n'est pas sélectionnable) ou véhicule privé, aller-retour ou aller simple.
  5. Récapitulatif : « Geschätzter Betrag — Vorschlag — wird von der Disposition geprüft · inkl. Weg-Toleranz +5 % », jusqu'à 10 documents joints.
- Côté Dispo : file Kraftstoff, état « eingereicht ». Le Leitstand Kraftstoff n'est pas maquetté dans TA. Côté MA : « Anfrage gesendet — die Disposition prüft ». Compteur « in Prüfung ». « Eine gesendete Anfrage kann man nicht ändern. »
- Données : KA-n°, type, Schicht ou motif, itinéraire, km, véhicule, consommation, montant proposé, documents.

**TK-02 · La Dispo (Kraftstoff) libère ou refuse**
- Côté MA :
  - Toast « Kraftstoff freigegeben: x € · Bitte Tankbeleg einreichen. »
  - Dans le Team, chat Kraftstoff, message de MA-22 « Kraftstoff freigegeben: … Gesendet: … Bitte Tankbeleg einreichen. » avec carte « Tankbeleg einreichen » (`tankAdd`, TA l.2195).
  - Détail : « ✓ Freigegeben · gesendet am … », « Abweichung zum Vorschlag +3,43 € · Grund: Weiterfahrt BS-040 abends ».
  - Refus : « ✕ Ablehnungsgrund: Die Fahrt wurde schon mit KA-095 abgerechnet. »
- Avant la décision : « Die Disposition prüft. Sobald sie freigibt, bekommst du das Geld und eine Nachricht. » (MA l.1826).
- Cycle : eingereicht → angenommen / ausgezahlt → Beleg erhalten → abgeschlossen, ou abgelehnt (frise du détail).

**TK-03 · Le MA envoie le Tankbeleg**
- Déclencheur : MA. Tank › carte « Tankbeleg fehlt (n) » › « Senden ». Ou Für dich « Beleg jetzt senden ». Ou ＋ Tankbeleg. Ou pièce jointe dans le chat Kraftstoff.
- Formulaire : Anfrage (seulement celles qui sont angenommen sans Beleg ; les autres sont listées sous « Nicht möglich » avec la raison), Betrag laut Beleg, photos ou PDF, km, Baustellen, Strecke. Avertissement « Datei(en) ohne lesbaren Betrag — Kraftstoff liest den Betrag vom Beleg ».
- Côté Dispo : « Kraftstoff-Leitstand · Belege ». Accusé « Beleg zu KA-118 erhalten, Kraftstoff prüft ihn. ». Si le Beleg est inférieur : « Der Beleg liegt x € unter dem gesendeten Betrag. Die Differenz wird mit deinem Konto verrechnet. ». S'il est supérieur : « Kraftstoff prüft die Korrektur ».
- Cycle : Beleg erhalten. Au bout de 4,5 s, « ✅ Beleg geprüft. Die Anfrage KA-118 ist abgeschlossen. ». MA Tank passe abgeschlossen (`ev:'tank'`, MA l.1985). Carte de relance « Gesendet ».

**TK-04 · Relances pour Beleg manquant**
- Déclencheur : automatique (Kraftstoff). Seuils à 3, 7 et 14 jours : « Tankbeleg fehlt noch », « seit einer Woche offen », « seit zwei Wochen offen » (MA `tkMahn`, TA `mahn`).
- Côté MA :
  - Messages auto de MA-22 dans Kraftstoff avec cartes « Tankbeleg seit einer Woche offen · KA-118 · 68,40 € gesendet am Mo., 02.11. · Bitte Foto vom Beleg schicken. » (TA l.1607).
  - Glocke « Tankbeleg fehlt · KA-118 · bitte einreichen ».
  - Tâche Heute (« Dringend » au-delà de 7 jours).
  - Pastille Tank et compteur « Belege offen ».
  - Bandeau du héros Heute.
- Dispo : la carte Anforderung est « überfällig ».

**TK-05 · Beleg nachreichen (deuxième Beleg)** : depuis l'état Beleg erhalten avec Beleg eingereicht, « ＋ Beleg nachreichen ». Accusé « Zweiter Beleg zu KA-109 erhalten » → « ✅ Zweiter Beleg geprüft ».

**TK-06 · Compte carburant et retenue sur salaire**
- MA « Mein Kraftstoff-Konto » (l.1675) : « Tankbeleg-Differenz », « Vom Lohn abgezogen ». Mention « LOHNABZUG VORGESCHLAGEN — Die Kraftstoff-Stelle schlägt vor, die offene Differenz mit der nächsten Lohnabrechnung zu verrechnen. Fragen dazu im Chat Kraftstoff. »
- Notice Dispo `lohnabzug` → Glocke « Vom Lohn abgezogen ». « Rest = ausgezahlt − Beleg » dans « Meine Woche · Kraftstoff ».

**TK-07 · Messages libres sur le carburant** : « Nachrichten zum Tankbeleg » et « Chat Kraftstoff ». Exemple MA-15 → Kraftstoff : « Den Tankbeleg für KA-131 habe ich im Fahrzeug vergessen, ich reiche ihn morgen nach. » (TA). Côté Dispo : Abteilungs-Postfach, accusé « deliv ».

---

## 9. Leistungsnachweis et documents à signer (LN)

**LN-01 · LN demandé ou refusé par le LN-Management**
- Déclencheur : LN-Management (MA-21) ou Dispo (Anforderung « Leistungsnachweis anfordern »).
- Côté MA :
  - Cartes auto « Leistungsnachweis fehlt · BS-021 · Di., 03.11. · Du warst Sakra dieser Schicht. Vom LN-Management angefordert. » (DM) et « LN abgelehnt · bitte korrigieren · Grund: Unterschrift fehlt » (LN-Management, TA l.1607).
  - Glocke « Leistungsnachweis zur Unterschrift · vom LN-Management angefordert ».
  - Tâche Heute « n Leistungsnachweise offen · überfällig ».
  - Puces du Plan « LN fehlt / abgelehnt: Unterschrift fehlt ».
  - Sakra-Kanal : « An die Sakras von BS-021: Für Di., 03.11. fehlt noch der LN. »
- États LN : fehlt, angefordert, abgelehnt (Grund), heute (seulement après la fin de la Schicht), geplant, eingereicht (« in Prüfung · neue Datei ersetzt die alte »), akzeptiert, storniert.

**LN-02 · Le MA envoie un LN (PDF)**
- Déclencheur : MA. Formulaire « Leistungsnachweis senden » : Schicht (seulement les Schichten travaillées et confirmées, et les Ausfallschichten), période dans la « Baustellenbox », un ou plusieurs PDF* (« Nur PDF, Fotos nimmt das LN-Management nicht an »). Entrées : Plan « 📤 hochladen » ou « Korrigieren & neu hochladen », Für dich « LN jetzt senden ».
- Côté Dispo : « LN-Management · LN-Postfach ». Accusé « Leistungsnachweis erhalten. Das LN-Management prüft ihn. »
- Cycle : eingereicht → « ✅ Akzeptiert: LN auf der Baustelle gesetzt. » ou refus avec Grund (« Dort wird er akzeptiert oder mit Grund abgelehnt »). MA : le statut de la Schicht devient « hochgeladen · das LN-Management prüft », puis « ✓ geprüft » (`ev:'sent'` → `lnOffen`).

**LN-03 · Signature dans l'app (« Zur Unterschrift »)**
- Déclencheur : la Dispo prépare (« Die App bereitet Leistungsnachweis, Checkliste und Kontrollbogen aus dem Plan vor », MA l.935). Le Kontrollbogen porte « Vorbereitet von MA-6 · Disposition », « QM-Freigabe MA-1 ».
- Côté MA : carte « Zur Unterschrift (n) » avec états unterschreiben / wartet (« Deine Unterschrift folgt, sobald diese Pflichtangaben vorliegen: … ») / andere / fertig. « Ganz lesen und unterschreiben » (l.1752), signature au doigt, « Unterschrift speichern ». Le statut « n/m unterschrieben » montre les signatures des collègues (MA-15 et MA-17, avec date).
- Côté Dispo quand toutes les zones sont signées (`docSigned`) :
  - LN : message de MA-21 « ✅ Leistungsnachweis BS-… · in der App von allen Zonen unterschrieben. Das PDF ist bei uns angekommen — wir prüfen es. » LN passe eingereicht.
  - Checkliste ou Kontrollbogen : dans le chat Baustelle « ✅ … alle Zonen unterschrieben · PDF im Baustellen-Postfach ».
- Données : zones (Mitarbeiter, Bauüberwacher/Kunde, Einsatzleitung, Lagerist, Kontrolleur, firmenintern), signature, date, appareil.

**LN-04 · Le Bauüberwacher signe sur l'appareil du Sakra** : « Bauüberwacher unterschreiben lassen » (l.1747). Nom en capitales (repris des contacts de la Schicht), Firma, signature. Note « auf dem Gerät des Sakra ».

**LN-05 · « ⚑ Angaben stimmen nicht » (demande de correction)**
- Déclencheur : MA, Grund obligatoire. « Der Leistungsnachweis-Manager entscheidet über die Korrektur. Es wird keine Zelle überschrieben. »
- Côté Dispo : dans LN-Management « ✏️ Korrektur angefordert · … : Ende am 09.11. war 16:30… ». Réponse « Danke, wir schauen es uns an. Es wird keine Zelle überschrieben — du bekommst eine neue Version. » Côté MA : « Angeforderte Korrekturen · 1 — … ».

**LN-06 · « ↩ An den LN-Manager zurück »**
- MA : renvoi une fois ses zones et celle du Bauüberwacher signées. Info « Zurück an den LN-Manager — Die firmeninterne Zone unterschreibt die Einsatzleitung ».
- Dispo : message « Meldung · … zurück an den LN-Manager ». Au bout de 4 s, l'EL (MA-2) signe, puis « alle Zonen unterschrieben — PDF an das LN-Management ».

**LN-07 · Feststellungen du Kontrolleur**
- Le Kontrollbogen reste « wartet » tant que le Kontrolleur (MA-4) n'a pas saisi ses constats (« Feststellungen des Kontrolleurs »). Puis sa zone est signée (10:40) et le MA peut signer.

**LN-08 · LN sur papier** : « Unterschriebenes PDF hochladen » (l.1748), qui ouvre le même formulaire que LN-02.

---

## 10. Material (MT)

**MT-01 · Remise sur le chantier par le dépôt**
- Déclencheur : Lager (MA-5) dépose du matériel, avec photo de l'emplacement, état et message (« Liegen auf LKW 7, Ladefläche hinten. »).
- Côté MA :
  - Material › « Übergabe am Einsatzort bestätigen (n) » (MA l.1853). « Foto des Ablageorts ansehen (zuerst öffnen) », obligatoire avant toute réponse.
  - « Nachricht vom Lager » avec « Antworten in Team ».
  - Choix « ✓ Alles annehmen », « ◐ Nur teilweise … » (quantité, photo, Grund obligatoire) ou « ✗ Ablehnen » (Grund obligatoire).
  - Heute › Material affiche « Übergabe offen ».
- Côté Dispo : « Übergabe bestätigt / Teilannahme bestätigt / Übergabe abgelehnt · Materialwirtschaft informiert ». L'historique note « Teilannahme: … » ou « Übergabe abgelehnt ».

**MT-02 · « Nicht erhalten »**
- MA : Heute › « Material für heute » › « Nicht erhalten » → « ✕ nicht erhalten · gemeldet ». « „Nicht erhalten“ geht sofort an die Materialwirtschaft. »
- Dispo : toast seulement (pas de `tCmd`). Trou.

**MT-03 · Retour au dépôt avec photo**
- Déclencheur : MA, carte « Noch bei mir » ou scan QR → « ↩ Zurückbringen ». Baustelle, quantité, photo obligatoire, état (Einsatzbereit / Gebraucht / Beschädigt / Unvollständig / Defekt), Notiz → « ✓ Zur Prüfung senden ».
- Côté Dispo : Materialwirtschaft « 📷 Rückgabe gesendet: 4 × Absperrgitter von BS-007 · zur Prüfung ». Carte Anforderung « Zur Prüfung eingereicht · Lager prüft das Foto ».
- Cycle : « Rückgabe wird geprüft · Bestand noch unverändert » → (6 s) « ✅ Rückgabe akzeptiert: … Danke! » (Prüfer MA-5). Ou « Rückgabe abgelehnt · Foto unscharf, bitte erneut senden ». « Der Lagerbestand wird erst nach der Freigabe durch den Material-Manager aktualisiert. » La Dispo voit « Rückgaben in Prüfung ».

**MT-04 · Rendu demandé par la Materialwirtschaft**
- Déclencheur : MW. Carte auto « Material-Rückgabe · Absperrgitter · 4 Stück · BS-007 · bis Fr., 13.11. ins Lager · mit Foto » (TA l.1614). MA Material : « zurück bis Fr., 13.11. ».
- Côté MA : « Jetzt zurückbringen » (ouvre MT-03 dans l'app) ou « Bitte abholen ».
- Retour : `ev:'mat' st:'abholen'` → puce « Abholung angefragt » (MA l.1859). Eingang « Materialwirtschaft · Rückgaben ».

**MT-05 · Prise de matériel par QR (« Mitnehmen »)** : Baustelle (« Aus Einsatzplan übernommen »), quantité, état, Notiz → historique « mitgenommen ». Le stock du dépôt baisse. Visible par la MW dans son module, non maquetté dans TA.

**MT-06 · Messages du dépôt** : « Deine Handschuhe Größe 10 liegen im Lager bereit. » (Materialwirtschaft → MA).

---

## 11. Véhicule et Fuhrpark (FZ)

**FZ-01 · Prise en charge d'un véhicule (QR)** : MA, Profil › « QR am Fahrzeug scannen · ➡ Übernahme ». Contrôle « 🪪 Führerschein: gültig », km*, Tank, deux cases, signature. → Fuhrpark « Meldung · FZ-11 · Ford Transit: Übernahme · km … ». Garde-fou : « Gib zuerst FZ-07 zurück » (pas deux véhicules à son nom).

**FZ-02 · Restitution et procès-verbal** : km*, Tank, Zustand*, signature → « Rückgabe unterschrieben — das Protokoll ist beim Fuhrpark. ». Message « Meldung · …: Rückgabe · km … · Tank ¾ · … ».

**FZ-03 · Panne**
- MA : « ⚠ Panne melden », « Was ist passiert? » obligatoire. « Geht an den Fuhrpark, die Einsatzleitung wird informiert. »
- Dispo : Fuhrpark, message **urgent** « 🚐 Panne am Fahrzeug · FZ-07: … ». Réponse « 🔧 Reparatur veranlasst. Bleib beim Fahrzeug, wir melden uns mit dem Termin. »
- Retour MA : notice `reparatur` et Glocke « Reparatur veranlasst · Ersatzfahrzeug folgt ». Profil « Panne gemeldet — der Fuhrpark wurde benachrichtigt · Reparatur veranlasst ».

**FZ-04 · Demande de véhicule** : MA, Profil « Fahrzeug anfragen » (Fahrzeug au choix, Grund obligatoire) → « Fahrzeug-Anfrage gesendet — der Fuhrpark meldet sich » (l.1086). Côté Dispo : « Meldung · Fahrzeug-Anfrage: … ».

**FZ-05 · Problème de véhicule via Einreichen** → Fuhrpark (EI-07).

---

## 12. Unterkunft (UK)

**UK-01 · Logement attribué** : la Dispo (Abteilung Unterkunft) réserve.
- MA : Glocke « Unterkunft zugewiesen · Pension am Bahnhof Lindenweg · 14.11. → 15.11. ». Profil « MEINE UNTERKUNFT » (Zeitraum, Adresse, Kontakt, Zimmer, « Für … Nachtschicht », « Ohne Beträge »). Détail de la Schicht « Unterkunft ». Message Unterkunft « Für Sa./So. ist ein Zimmer … gebucht (Zimmer 4). ». Notice `unterkunft`.

**UK-02 · Problème au logement**
- MA : Profil « ⚠ Problem in der Unterkunft melden », photo facultative.
- Dispo : chat Unterkunft « 🏠 Problem mit der Unterkunft · …: Heizung … ». Ce chat devient aussi lisible par Verwaltung et Einsatzleitung (`auch`).
- Réponse « ✓ Gemeldet — informiert: Unterkunft, Verwaltung, Einsatzleitung ». Notice → Glocke MA.

---

## 13. Fahrgemeinschaft (FG)

**FG-01 · Covoiturage attribué**
- Dispo (planification et Abteilung Fahrgemeinschaft) attribue.
- MA : Plan « Meine Fahrgemeinschaft » (Rolle, 🕓 Abfahrt = début − 45 min, 📍 Treffpunkt Depot Nord Halle 2, Fahrer ou Mitfahrer). Héros Heute « Fahrgemeinschaft: MA-14 fährt ». Profil « MEINE FAHRGEMEINSCHAFT ». « Du fährst diese Woche 2× ». Texte WA « 🚗 Fahrgemeinschaft: mit MA-13 » et « Du fährst (Auto) — bitte Fahrgemeinschaft koordinieren ».
- Tâche Heute « Fahrgemeinschaft: Ich komme? · Di., 10.11. · MA-14 fährt · Abfahrt 06:15 · bis heute Abend ».
- MA ⇄ MA dans le chat Baustelle : « Bin um 06:15 am Depot und hole dich ab 🚗 » (MA-14).

**FG-02 · « ✓ Ich komme »** → Fahrgemeinschaft « 🚗 Fahrgemeinschaft · …: ✓ Ich komme », réponse « Danke, ist eingetragen. ». MA : « ✓ Bestätigt — gute Fahrt! ».

**FG-03 · « ✗ Kann nicht mitfahren »**
- Grund obligatoire. « Der Fahrer erfährt sofort, dass er nicht auf dich wartet. Deine Schicht bleibt davon unberührt. »
- Message « Kann nicht mitfahren: … ». MA : « Du hast abgesagt · … — Die Einsatzleitung organisiert neu. ».

**FG-04 · « ↩ Doch nicht mitfahren »** (retrait de l'accord, Grund obligatoire) → « Zusage zurückgezogen — der Fahrer ist informiert. ».

**FG-05 · « Problem melden »** (retard, Treffpunkt, véhicule) → la Fahrgemeinschaft passe « Problem ». « Gemeldet — die Einsatzleitung organisiert neu ».

États (Profil et panneau) : wartet auf deine Zusage / ✓ du kommst / abgesagt / zurückgezogen / Problem gemeldet / du fährst.

---

## 14. Aushänge, Schwarzes Brett, Unterweisung, Schulung (AU)

**AU-01 · La Dispo publie un Aushang**
- Déclencheur : Dispo. Chat « Schwarzes Brett » › « Neuen Aushang veröffentlichen ». Droit `anschlaege` : Admin, GF, Teamleiter, Einsatzleitung, Material, Unterkunft, Verwaltung, Projektmanager. Champs : Titel, Text, Zielgruppe (Alle / Alle Mitarbeiter / Sakras / Disposition), Gültig bis, interrupteur « Lesebestätigung verlangen — Erscheint beim Mitarbeiter unter „Für dich“. Du siehst, wer noch nicht gelesen hat. », « Bestätigen bis » (TA l.1827).
- Côté MA : Schwarzes Brett (« nur lesen »), push, non-lu. Avec Lesebestätigung : carte Für dich « Aushang: … · Für: Alle Mitarbeiter · gültig bis … ». MA Heute : « Aushänge zu bestätigen » avec le badge « Lesen » (exemple « Sicherheitsunterweisung Winterbetrieb · Geschäftsführung · gültig bis 31.12.2026 », MA l.1021).
- Fin : après « gültig bis », l'Aushang n'est plus visible du MA. Côté Dispo : « Abgelaufen · für Mitarbeiter nicht mehr sichtbar ».

**AU-02 · Lecture confirmée (« Gelesen & verstanden »)**
- MA : bouton « Gelesen & verstanden » (TA l.3260). Dans l'app MA, panneau « gelesen & verstanden » → « bestätigt am … ».
- Dispo : la puce MA passe à « Gelesen & verstanden ». Barre « x von n erledigt ». Eingang « Aushänge · Lesebestätigungen ». Depuis l'app MA, en plus : Einsatzleitung « Meldung · Schwarzes Brett: gelesen & verstanden ✓ · … ».
- Ancien Team : « Gelesen » → « Gelesen bestätigt », toast « Lesebestätigung gesendet ».

**AU-03 · Le MA retire sa confirmation**
- MA : « ↩ » ou « ↩ Bestätigung zurückziehen », Grund obligatoire. « Die Unterschrift „gelesen & verstanden“ wird entfernt. Sie entsteht nur durch erneutes Bestätigen wieder, mit dem heutigen Datum. »
- Dispo : « ↩ MA-13 hat die Bestätigung zurückgenommen · Grund ». Puce « zurückgenommen ». L'Aushang revient chez le MA (« der Aushang steht wieder bei dir »).

**AU-04 · La Dispo modifie un Aushang**
- « Bearbeiten », Grund de modification obligatoire. « Ändert sich Titel oder Text, gilt die bisherige Lesebestätigung nicht mehr: alle müssen erneut bestätigen. »
- MA : « ✎ Geändert am … · … · Bitte erneut lesen », push. Dispo : puces « erneut lesen ».

**AU-05 · Unterweisung avec Lesebestätigung (groupe)**
- Déclencheur : Dispo crée un groupe de type « Unterweisung » (« mit Lesebestätigung „gelesen & verstanden“ ») puis « Lesebestätigung anfordern » (Titel, Text, Bestätigen bis ; TA l.1980). « Jedes Mitglied bestätigt „gelesen & verstanden“. Du siehst, wer noch fehlt, und kannst erinnern. »
- Côté MA : groupe « Unterweisung Gleisbereich ». Carte « Unterweisung: Arbeiten im Gleisbereich ». Tâche Heute « Unterweisung lesen und bestätigen · bis Di., 10.11. ». Profil › Unterweisungen « Lesebestätigung offen · In Team lesen und bestätigen › ».
- Retour : `ev:'unterweisung' st:'bestaetigt'` (MA l.1990). Profil « ✓ gelesen & verstanden · 09.11. hh:mm ». La Unterweisung s'ajoute aux Nachweise « bestätigt am … ». Glocke « Unterweisung bestätigt · steht jetzt in Meine Nachweise ». Si retrait : « ↩ Bestätigung zurückgenommen · Grund », retirée des Nachweise.

**AU-06 · La Dispo crée une Schulung**
- Déclencheur : Dispo (droit Verwaltung, GF, Admin). Postfach › Aktionen › « ＋ Schulung » : Thema, Datum, MA, case « Unterweisungs-Gruppe dazu anlegen (mit Lesebestätigung) » (TA `schulSave` l.2050).
- Côté MA :
  - Message Verwaltung « ＋ Schulung angelegt: … · Gruppe „Schulung: …“ » avec le bouton « Zur Gruppe › ».
  - Notice → Glocke « Schulung angelegt ».
  - Profil « Schulung: ATWS-Bedienung · Di., 24.11. · 8 Std. · bezahlt · neu ».
  - Nouveau groupe avec la carte Lesebestätigung « Bitte vor dem Termin am … lesen und bestätigen ».

**AU-07 · Rendez-vous (Termin) et participation** : la Dispo poste un événement (« Sicherheitsunterweisung · Do., 14. Nov. · 07:00 · Halle 1 »). Le MA répond « Zusagen » ou « Zugesagt ✓ ». Le compteur « n Zusagen » est visible côté Dispo.

---

## 15. Nachweise, documents demandés, données personnelles (NW)

**NW-01 · La Dispo demande un document**
- Déclencheur : Dispo (Verwaltung, GF, Admin). Postfach › Aktionen › « 📨 Dokument anfordern » : Dokument (Führerschein, Gesundheitszeugnis, Sicherheitspass, Bankverbindung, Sonstiges), Frist, Hinweis (TA `dokSave` l.2041).
- Côté MA :
  - Carte Für dich « Dokument angefordert · Hochladen in der App: Profil › Meine Nachweise » avec le bouton « In Meine Nachweise hochladen ».
  - Notice → Glocke « Dokument angefordert ».
  - Bandeau Profil « Dokument angefordert · … · von der Verwaltung » (MA l.1054), libellé prérempli.
- Retour : le MA téléverse (NW-02). La carte passe « Eingereicht · die Verwaltung prüft ». Dispo : « 📎 Datei », puis « Übernehmen › » → « ✓ Geprüft » ou « Unklar » (Grund obligatoire).
- Suite côté MA : message « ✓ Dein Nachweis „…“ ist geprüft. » ou « … ist unklar: Rückseite fehlt. Bitte unter Profil › Meine Nachweise neu hochladen. ». Notice `nachweisGeprueft` → le statut du Nachweis passe « ✓ geprüft » ou « unklar · Grund ». Carte « Zuletzt unklar: … ».

**NW-02 · Le MA téléverse un Nachweis**
- MA : Profil › Nachweise, Bezeichnung, Ablaufdatum, fichier → « Speichern ».
- Dispo : Verwaltung « 📎 Nachweis hochgeladen · Profil: Führerschein … · gültig bis … », réponse « Danke … Wir prüfen ihn. ». Le statut passe « eingereicht · wird geprüft ».
- La Dispo est prévenue automatiquement 30 jours avant l'échéance (« Mit Ablaufdatum hinterlegen — die Disposition wird 30 Tage vor Ablauf automatisch gewarnt »). Côté MA : « noch n Tage », « Josan denkt mit: Dein Führerschein-Nachweis läuft am 30.11. ab ».

**NW-03 · Adresse et téléphone**
- MA : Profil « Meine Daten » › « Speichern ». « die Änderung landet sofort in den Stammdaten der Disposition (auch Basis der Kraftstoff-Berechnung) ».
- Dispo : « Meldung · Profil: Startpunkt: … » dans Einsatzleitung. Côté MA : « Startpunkt aktualisiert — Stammdaten angepasst ✓ ». Nom, date de naissance et banque ne sont modifiables que par la Verwaltung.

**NW-04 · Photo de profil**
- MA : « Foto ändern » ou « Foto entfernen » → `tCmd foto` (MA l.2095).
- Dispo : la photo apparaît partout : chats, Postfach, listes. « Dein Foto sehen deine Kolleginnen und Kollegen im Team-Chat sowie die Disposition. »

**NW-05 · Personne à prévenir** : seules GF, EL et Admin y ont accès (« für den Ernstfall »). Pas de message. Donnée de fiche.

**NW-06 · Date de naissance** (premier paramétrage) : « Damit dein Team dir gratulieren kann. Freiwillig. »

---

## 16. Qualité, signalements, urgence (QM)

**QM-01 · Le MA signale une Abweichung**
- MA : Heute › « Abweichung melden — Geht an die Qualitätsstelle (QM) ». Champs : Was ist passiert* / Wo (repris de la Schicht) / Wann / photo (MA l.1581).
- Dispo : Qualitätsstelle « 🔍 Abweichung gemeldet · BS-014: … », réponse MA-25 « Danke. Die Qualitätsstelle prüft deine Angabe. ». Lisible par QM, EL et TL (« die Einsatzleitung liest mit »).
- Cycle visible côté MA (« Deine Meldungen ») : offen → Maßnahmen festgelegt → Geschlossen / Wirksamkeit bestätigt, ou abgelehnt. L'interface Dispo qui fait avancer ces états n'est pas maquettée.

**QM-02 · « Deine Erklärung ist gefragt »**
- Déclencheur : Qualitätsstelle. Carte « Abweichung · BS-014 Nordring · Do., 05.11.: Absperrung nicht wie im Plan … bitte kurz erklären », échéance 11.11. 12:00 (TA l.1611).
- Côté MA : Glocke « Deine Erklärung ist gefragt · Qualitätsstelle · Abweichung vom 03.11. ». Für dich « Erklärung senden ».
- Retour : « Erklärung: … ». État « ✓ Erklärung gesendet ». Côté Dispo : « Antwort von MA-13: „…“ ». Chat QM : « hier fragt QM nach Abweichungen. Antworten gehen nur an QM ».

**QM-03 · « ✍ Stellungnahme erbeten »**
- Déclencheur : Einsatzleitung (MA-4). « Fr., 06.11. · BS-014 Nordring · Verspätung (Check-in 07:24 statt 07:00) · bitte schildere kurz, was passiert ist », échéance 10.11. 12:00 (TA l.1610). Lien direct avec le Check-in (PR-01).
- Côté MA : Glocke « Stellungnahme erbeten · Einsatzleitung · Fr., 06.11. · BS-014 ». Für dich « Antworten » → panneau « ✍ Stellungnahme ».
- Retour : « ✍ Stellungnahme: … ». État « ✓ Stellungnahme beantwortet ». Réponse visible sur la carte Dispo.
- Remarque : seule la donnée de démo existe. Aucun écran Dispo ne permet de *créer* une Stellungnahme ou une Erklärung (REQT ne propose pas ces types). Le module « Notation & Stellungnahme » figure dans le menu du Cockpit.

**QM-04 · Urgence**
- MA : panneau « Notfall » : « 112 anrufen », « Geschäftsführung anrufen », « 📍 Meinen Standort senden » (MA l.1576).
- Dispo : Einsatzleitung, message **urgent** « 📍 Notfall-Standort · Mo., 09.11. · BS-014: 📍 Notfall-Standort · 06:40 ». Réponse « 🚨 Standort ist angekommen. Wir rufen dich sofort an. »
- Promesse affichée : « Der Standort geht mit Uhrzeit an die Einsatzleitung und die Geschäftsführung. Danach im Schicht-Chat kurz schreiben ». Ce message passe à travers « Nicht stören ».

**QM-05 · « ⚠ Problem auf dieser Baustelle melden » (détail de la Schicht)**
- MA : panneau « Geht sofort an die Einsatzleitung ».
- Dispo : **toast seulement** (`doProblem` l.2116), aucun message. Trou : la voie équivalente qui transmet vraiment est EI-07.

---

## 17. Chats et messagerie (CH)

**CH-01 · Chat de Baustelle**
- Membres = personnes planifiées (« Die Mitglieder kommen aus dem Einsatzplan »). Nom repris du plan (« ändert sich nur dort »).
- MA : « Alle, die auf dieser Baustelle eingeplant sind, sehen diesen Chat. Nach dem Ende der Baustelle wird er archiviert. »
- Écriture côté Dispo réservée à Einsatzleitung, Materialwirtschaft, GF et Admin. Teamleiter et QM lisent seulement (« Nur lesen: … »).
- MA ⇄ MA ⇄ Dispo : « Signalhorn für Posten 2 fehlt noch. », « Sperrpause ab 07:20 bestätigt … ». Raccourci MA « Heute · 07:00–16:00 · BS-014 » et « Schicht-Chat BS-014 · neue Nachrichten (3) » dans Heute. Le Sakra a le bouton « Chat » dans le détail de la Schicht.
- Fin du chantier : « Baustelle abgeschlossen am … Der Chat ist archiviert und nur noch lesbar » des deux côtés (Archiv).

**CH-02 · Postfach d'Abteilung (MA → Abteilung)**
- MA : chats Einsatzleitung, Lohnbuchhaltung, Kraftstoff, Materialwirtschaft, Fuhrpark, Verwaltung, LN-Management, Unterkunft, Fahrgemeinschaft, Geschäftsführung. « Deine Nachricht geht an die Abteilung X. Nur sie und die Geschäftsführung lesen mit. » Chat vide : « Schreib der Abteilung … ».
- Dispo : Postfach groupé par MA, « Abteilungs-Postfach · nur X und die Geschäftsführung lesen mit » (TA l.2370). GF et Admin lisent tout, mais la Glocke ne sonne que pour l'Abteilung. Seule l'Abteilung peut répondre (« Nur lesen: antworten kann nur die Abteilung … »).
- Exemple MA-17 → Einsatzleitung : « Am Donnerstag habe ich um 14 Uhr einen Arzttermin. Kann ich früher gehen? ».

**CH-03 · « Posteingang der Mitarbeiter » (MA → Disposition, avec Thema)**
- MA : chat « Disposition », sélecteur « Thema » (Allgemein / Problem / Lohn / Kraftstoff / Material / LN). « Posteingang der Mitarbeiter: alle Büro-Profile lesen mit. Wähle ein Thema, damit die richtige Stelle antwortet. » (TA l.2776).
- Dispo : Postfach « Posteingang der Mitarbeiter · alle Büro-Profile lesen mit · mit Thema ». La pastille « Thema: Lohn » s'affiche. La Glocke sonne selon le Thema et le profil (`ROLE_TOPICS` : Lohn → lohn, Kraftstoff → kraftstoff…). La Dispo répond avec un Thema. Profil sans Thema : lecture seule.
- Exemple : MA-17 « Wo finde ich die neue Lohnabrechnung? » (Thema Lohn, « deliv »).

**CH-04 · Canal « Alle Mitarbeiter »** : « Dispo und Baustelle: jeder kann schreiben, alle lesen mit ». Exemple Dispo **Dringend** « Morgen ist Glatteis angekündigt: Arbeitsbeginn … erst um 8 Uhr. » Réactions 👍 de MA-13, 14, 15, 16, 19 ; réponse MA-13 « Verstanden, gebe ich an meine Kolonne weiter. ». Erinnerung de la GF « Sicherheitsschuhe und Helm … Kontrolle ab Mittwoch ».

**CH-05 · Sakra-Kanal** : « LN-Management und alle Sakras ». Le LN-Management écrit à tous les Sakras, message épinglé « Leistungsnachweise bitte spätestens am Folgetag bis 12 Uhr hochladen ». Les Sakras répondent (« BS-033 ist hochgeladen. »). Pièce jointe « Betra-Vorlage_KW47.pdf » (ancien Team). On peut y joindre un LN directement.

**CH-06 · Groupes créés par la Dispo**
- Dispo : « Neue Gruppe » (membres, chips par rôle, nom, type Allgemein / Unterweisung / Projekt), « Umbenennen », « hinzufügen », « entfernen », « Gruppenbild ». Droits : créateur, Admin, GF, Teamleiter.
- MA : chaque événement apparaît comme message système et push (« Du hast die Gruppe … erstellt », « … umbenannt », « … hinzugefügt »). « Alle Mitglieder sehen den neuen Namen sofort, in der Dispo und auf dem Handy. » « Die Disposition hat das Gruppenbild geändert ». Le MA voit l'« Info » du groupe, membres et Disposition compris.
- MA → Dispo : « Gruppe verlassen » → « MA-13 hat die Gruppe verlassen » (`w-gleave` l.3303).

**CH-07 · Accusés d'envoi et de lecture**
- Coches : envoyé ✓ / remis ✓✓ / lu ✓✓ bleu, des deux côtés.
- Côté MA, un message à une Abteilung ou au Posteingang passe « lu » quand la Dispo ouvre le fil (`wAbtLiest`, `openConv`). Les autres chats : environ 2,5 s.
- Dispo : « Nachrichteninfo » avec les listes « Gelesen » et « Zugestellt » par membre (TA l.2487). Barre « n ungelesene Nachrichten ».

**CH-08 · Réactions** : la Dispo réagit par le menu du message. Le MA réagit par appui long, clic droit, ☺ ou double clic (👍), avec la liste étendue `WRX_ALL`. Réactions visibles des deux côtés, avec les noms en info-bulle côté Dispo. Une réaction 👍 automatique accompagne Check-in, Bestätigung et Verfügbarkeit.

**CH-09 · Messages vocaux** : enregistrement et envoi des deux côtés (« Aufnahme läuft … »), lecture avec forme d'onde et durée.

**CH-10 · Photos et documents** : le MA joint un Dokument, une photo (Kamera) ou une image (Galerie), plus des formulaires contextuels (« Leistungsnachweis — nur PDF · geht ins LN-Postfach », « Tankbeleg — geht in den Leitstand »). Côté Dispo : Dokument, Fotos, Kamera, Kontakt, glisser-déposer. Panneau « Medien, Links und Doks ».

**CH-11 · Sondages** : la Dispo crée « Umfrage erstellen » (question, options, réponses multiples). Le MA vote (`w-vote`). Côté Dispo : compteurs, barres, « Stimmen anzeigen » par personne.

**CH-12 · Modifier ou supprimer dans les 30 minutes**
- « Bearbeiten · noch n Min. » → mention « Bearbeitet ». « Löschen · noch n Min. » → tout le monde voit « Gelöscht » (« Löschen geht nur bei eigenen Nachrichten in den ersten 30 Minuten »).
- Le MA peut aussi supprimer pendant 30 min (`w-del`).

**CH-13 · Message épinglé** : réservé à GF, Teamleiter et Admin. Le MA voit « 📌 Angeheftet » en haut du chat.

**CH-14 · Message « Dringend »** : la Dispo a le bouton « Dringend ». Côté MA : bulle urgente, pastille rouge, « Dringend: » dans Mitteilungen. Ces messages passent à travers « Nicht stören » (NO-02). Les signalements du MA sont aussi urgents : Kann nicht, Panne, Standort.

**CH-15 · Types de messages Dispo** : Nachricht, Frage, Aufgabe, Empfehlung, Erinnerung, Verweis (carte « Baustelle · in der Disposition öffnen »), Kontakt, Baustelle anfügen. Côté MA : « Bitte erledigen » pour Aufgabe, Verweis en carte, Kontakt en carte.

**CH-16 · Aufgaben internes à la Dispo, à destination des Abteilungen** (hors MA) : « Kommt in die Aufgaben der Abteilung … ». Simulation « Übernehme ich für die Lohnbuchhaltung ». Mentionné pour mémoire, aucun MA concerné.

**CH-17 · Statut Info et Stories (interne Dispo)** : Info « Verfügbar / Auf der Baustelle / In Besprechung / Pause / Nicht stören » (« Dein Team sieht diese Info neben deinem Namen »). Statuts éphémères de 24 h, réponse en DM. Rien de tout cela n'est montré côté MA.

**CH-18 · Indicateur « schreibt … »** dans les DM et chats Dispo. Côté MA, non maquetté.

---

## 18. Notifications, pastilles, Nicht stören, hors connexion (NO)

**NO-01 · Glocke du MA**
- MA : en-tête 🔔 avec pastille = nombre de non-lus (MA BELL0 l.1148, `bellAdd`). Entrées de démo : LN zur Unterschrift, message de MA-2, Lohnabrechnung, Stundenzettel, Lohn freigegeben, Schulung angelegt, Dokument angefordert, Unterkunft zugewiesen, Schichttausch, Stellungnahme erbeten, Erklärung gefragt, Tankbeleg fehlt.
- Ajouts dynamiques : Antrag genehmigt / abgelehnt / Rückfrage, Unterweisung bestätigt, Check-in korrigiert, Nachweis geprüft, Vom Lohn abgezogen, Unterkunft, Reparatur veranlasst.
- « Alle als gelesen markieren ». Un clic mène à l'écran concerné. Dans le Team MA, l'onglet « Mitteilungen » liste tous les messages reçus (« Dringend: »).

**NO-02 · Push et « 🌙 Nicht stören außerhalb meiner Schichten »**
- MA : Profil, interrupteur (MA l.1076) → `tCmd ns`. « Kommt trotzdem sofort: Notfall, Änderungen an deiner Schicht von heute oder morgen, als „Dringend“ markierte Nachrichten. Alles andere liegt in der Glocke, wenn du wieder im Dienst bist. » En-tête un jour libre : « So., 08.11.2026 · KW 45 · 🌙 Nicht stören ».
- Côté Team : `wPush` supprime le push si NS est actif et que le MA est libre, sauf urgent, dringend ou Notfall (compteur `nsStill`, TA l.3224). Les toasts de notice sont aussi coupés (MA l.1991).
- « 🔔 Push aufs Handy » : « Neue Schichten, Änderungen, Unterschriften, Anträge ». Bandeau Team MA « Benachrichtigungen aus · Einschalten ».

**NO-03 · Notifications côté Dispo**
- Rail « Mitteilungen » avec filtres Alle / Ungelesen / Erwähnungen / Aufgaben. Carte push (5 s) et cloche qui tremble.
- Les règles `nSichtbar` décident (Abteilung, Thema, chats en sourdine). Pastilles du rail : Chats, Mitteilungen, Postfach, Aufgaben, Anträge, Anforderungen (rouge = en retard).
- Le statut « Nicht stören » coupe le push (« Ein, aber stumm wegen „Nicht stören“ »).

**NO-04 · Pastilles côté MA**
- Barre MA : Plan = Schichten à confirmer, Team = non-lus de tous les chats, Tank = Belege manquants, Material = positions chez soi.
- Team MA : Chats = fils non lus, Für dich = cartes + demandes d'échange, Mitteilungen = total. Pastille rouge si un message urgent n'est pas lu.

**NO-05 · Hors connexion et file d'attente**
- MA : démo « Netz: Kein Netz ». Bandeau « Kein Netz · Deine Eingaben werden gespeichert und später gesendet. ». Sont mis en file : `meldung`, `docSigned`, `docKorr`, `rueck`, `tankAdd`, `foto` (`OFFQ`). Toast « Noch nicht gesendet — wird übertragen, sobald wieder Netz da ist. »
- Retour du réseau : « Wieder online · n Eingaben warten · Prüfen & senden » → « n Eingaben gesendet ». À la déconnexion : « Noch nicht gesendete Eingaben bleiben auf dem Gerät … ».
- Côté Dispo : les messages arrivent seulement après « Prüfen & senden ».

**NO-06 · « Eingänge von Mitarbeitern » (Dispo)** : fil système, une carte par envoi ou réponse d'un MA (EI-01, PR-01, AN-01). Une carte = un accusé automatique et un lien vers le module qui traite.

**NO-07 · « Team online » (Dispo, sur WA, BE, DU et AB)** : présence des collègues Dispo connectés. Interne à la Dispo.

---

## 19. Récapitulatif chiffré

| Domaine | Nb |
|---|---|
| 1. Plan, Schichten, Bestätigungen (PL) | 15 |
| 2. Présence, Check-in, Zeiterfassung d'équipe (PR) | 7 |
| 3. Stunden, paie (ST) | 5 |
| 4. Für dich, Anforderungen (AN) | 8 |
| 5. Einreichen, Anträge, décisions (EI) | 12 |
| 6. Échange de Schicht (TS) | 4 |
| 7. Verfügbarkeit, absences (AV) | 3 |
| 8. Kraftstoff, Tank (TK) | 7 |
| 9. LN, documents à signer (LN) | 8 |
| 10. Material (MT) | 6 |
| 11. Fahrzeug, Fuhrpark (FZ) | 5 |
| 12. Unterkunft (UK) | 2 |
| 13. Fahrgemeinschaft (FG) | 5 |
| 14. Aushänge, Unterweisung, Schulung (AU) | 7 |
| 15. Nachweise, données personnelles (NW) | 6 |
| 16. Qualité, signalements, urgence (QM) | 5 |
| 17. Chats et messagerie (CH) | 18 |
| 18. Notifications, pastilles, hors connexion (NO) | 7 |
| **Total** | **130** |

## 20. Trous et incohérences repérés dans les maquettes

Actions du MA sans trace côté Dispo :
1. « ✓✓ Ganze Woche bestätigen » (PL-03) n'envoie rien, alors que « Bestätigen » envoie un message (PL-02).
2. « PSA vollständig — hiermit bestätigt » (PR-07) reste local.
3. « ⚠ Problem auf dieser Baustelle melden » dans Plan (QM-05) n'affiche qu'un toast. La version Team (EI-07) transmet bien.
4. Material « Nicht erhalten » (MT-02) n'affiche qu'un toast, alors que le texte promet « geht sofort an die Materialwirtschaft ».
5. « Gesehen » sur une Erinnerung (AN-08) et « Verstanden » sur un changement d'heure (PL-06) restent locaux.

Fonctions sans écran de création côté Dispo :

6. Stellungnahme et Erklärung (QM-02, QM-03) existent comme données de démo, mais aucun écran Dispo ne les crée.
7. Le Leitstand Kraftstoff (libération, refus, retenue) n'est pas maquetté dans TA. Il n'est simulé que par `tankAdd` et les relances automatiques.
8. Le suivi des Abweichungen (Maßnahmen festgelegt, etc.) est affiché chez le MA, sans écran Dispo.

Recoupements entre maquettes :

9. Deux routes pour les relances de confirmation : WA renvoie vers BE (« hier wird nichts geschrieben »). Seul BE relance.
10. L'ancien Team interne de MA (`teamOld`) double le Team iframe avec d'autres libellés (« Eingang bestätigt » contre « Empfangsbestätigung », « Gelesen » contre « Gelesen & verstanden »). Seul le Team iframe (team.html#ma) fait foi.
