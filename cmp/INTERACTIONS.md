# Carte de câblage MA ⇄ Disposition (maquettes × code)

Fusion de `ueb/cmp/INTERACTIONS-MAQUETTES.md` (130 interactions, ids conservés) et de `cmp/INTERACTIONS-CODE.md` (code prod, worktree `wt-hf`, commit `d74040e7a0`). Relevé en lecture seule, 8 novembre 2026. Quelques points vérifiés par grep dans `wt-hf` ; les cases marquées « (à vérifier) » sont déduites et non relues ligne à ligne.

## 0. Légende

**Statuts**
- **BRANCHÉ** : existe des deux côtés et fonctionne.
- **À MOITIÉ** : un seul des deux côtés est branché (MA ou Dispo).
- **MORT** : serveur et client (dépôt, RPC) existent, aucun écran ne les appelle.
- **DOUBLON** : plusieurs chemins coexistent pour le même fait.
- **MANQUE ÉCRAN** : le serveur existe, il manque l'écran (des deux côtés, ou l'écran qui porte la fonction).
- **MANQUE SERVEUR** : rien côté serveur.

**Fenêtres** : A1 (MA Heute + en-tête) · A2 (MA Plan + Stunden) · KOMM-DESIGN (Team Dispo, `src/modules/dispoteam`, vue `showroom`) · B1 (Team MA : Chats, Für dich, Gesendet) · B2 (barre du bas MA, Brett, groupes, Sakra, Unterweisung MA) · B3 (MA Tank + Material) · C1 (MA Profil) · C2 (MA Einreichen, formulaires, panneaux) · SERVEUR (nouvelle migration) · DISPO-AUTRE (écran Dispo hors Team, non couvert par les fenêtres).

Une seule fenêtre **principale** par ligne (celle qui porte le reste à faire) ; les fenêtres associées sont citées entre parenthèses.

**Règle absolue** : rien n'est supprimé. Un chemin écarté passe en **lecture seule / archivé** : on garde la clé ou la table, on cesse d'y écrire, les lecteurs historiques continuent de la lire.

Abréviations : `App` = `src/legacy/App.jsx` ; « msgs » = `state:msgs` ; « Abt-Faden » = `chat:konv:a_*` ; « Bau-Faden » = `chat:konv:b_*`.

---

## 1. Plan, Schichten, Bestätigungen (PL)

| id | interaction | statut | chemin retenu | côté MA | côté Dispo | fenêtre | test aller-retour |
|---|---|---|---|---|---|---|---|
| PL-01 | Dispo envoie le plan de la semaine | BRANCHÉ | `planAnAlleSenden` → msgs (Mitteilung « plan ») + `state:wa` + cloches ; `state:wa` reste le verrou de visibilité (`weltFuerMa`). Carte Für dich « Wochenplan · Gesehen » absente (option : via AF-1 plus tard). | MaPlan lit `weltFuerMa(…, waState)` ; segment Disposition affiche la Mitteilung | vue `wa` `WhatsAppExport` « Plan an alle senden » | A2 (DISPO-AUTRE) | Dispo envoie KW+1 → le MA voit la semaine apparaître dans Plan et la Mitteilung, la cloche sonne. |
| PL-02 | MA confirme une Schicht | DOUBLON | Écriture unique par `bestaetigungRepository.antwort` (`state:conf2`, ou RPC `schicht_bestaetigen` selon `backendFuer`). `state:conf` (projection `setConf`) = lecture seule, ne plus l'alimenter à terme. | `SchichtBestaetigung` (MaPlan) et cloche `onEntscheidung` → `useBestaetigung().antworten` | vue `unbest` `BestaetigungsStand`/`UnbestaetigtBoard`, couleurs du plan, pastille `ubBadge` | A2 | MA confirme → la ligne passe « bestätigt » dans `unbest` sans recharger ; pastille −1. |
| PL-03 | « Ganze Woche bestätigen » | BRANCHÉ | `bestaetigungRepository.wocheBestaetigen` (RPC `woche_bestaetigen` en tables). Le code fait mieux que la maquette (trace côté Dispo). | `GanzeWocheLeiste` (MaPlan) | `unbest` : compteur « vollständig » | A2 | MA confirme la semaine → `unbest` affiche n/n et le MA disparaît des relances. |
| PL-04 | « Noch unsicher » | BRANCHÉ | statut `pendeln` dans `state:conf2` (même dépôt que PL-02). | `SchichtBestaetigung` bouton « Noch unsicher » | `unbest` : compte comme à confirmer | A2 | MA choisit « unsicher » → `unbest` le liste toujours comme ouvert, avec l'état « unsicher ». |
| PL-05 | MA refuse une Schicht (Grund) | BRANCHÉ | `bestaetigungRepository.antwort` statut `abgelehnt` + message « ✕ ABGELEHNT » dans msgs (App L20713) ; `planungs_fall` côté Dispo. | `SchichtBestaetigung` / cloche, Grund obligatoire | `unbest` (« Ersatz nötig »), msgs, Cockpit | A2 | MA refuse avec Grund → `unbest` montre « abgelehnt — Ersatz nötig » et le Grund ; pas de relance pour ce MA. |
| PL-06 | Dispo modifie une Schicht planifiée | BRANCHÉ | `bestaetigung/versionierung.js` (version → « neu zu bestätigen ») ; heure seule → `uhrzeitGlocke.js`, confirmation conservée. | `SchichtBestaetigung` « Uhrzeit geändert » / « bitte neu bestätigen » | Plan (édition), `unbest` | A2 | Dispo change le Treffpunkt → MA voit avant/après et doit reconfirmer ; changer seulement l'heure → confirmation reste valable. |
| PL-07 | Schicht ajoutée après confirmation | BRANCHÉ | même versionierung ; libellé dans `GanzeWocheLeiste`. | `GanzeWocheLeiste` « kam nach deiner Bestätigung » | Plan | A2 | Dispo ajoute une Schicht à une semaine confirmée → MA voit la nouvelle Schicht à confirmer, les autres restent confirmées. |
| PL-08 | Schicht annulée / Ausfallschicht | BRANCHÉ | statut de Schicht du plan (`Ausfallschicht`) + `state:durchfuehrung`. | MaPlan chips (App ~L20902) | Plan / Durchführung | A2 | Dispo passe une Schicht en Ausfall → MA voit « Ausfallschicht bezahlt, LN Pflicht ». |
| PL-09 | Rectification, « kritisch », Einweisung | À MOITIÉ | Richtigstellung = `verlauf` (migration 20261101572000) ; Einweisung = `einsatzsteuerung/zusatz.js`. Côté MA : seul « kritisch » est rendu ; état d'Einweisung non affiché au MA (à vérifier). | MaPlan détail de Schicht : ajouter panneau Einweisung (lecture) | Plan `SchichtDetail` (« Einweisung offen ») | A2 | Dispo pose « Einweisung geplant » → le MA le voit dans le détail de la Schicht. |
| PL-10 | Anforderung « Schicht bestätigen lassen » | MANQUE ÉCRAN | AF-1 `team_anforderung_stellen` type `schicht_bestaetigen`, **réponse routée vers `bestaetigungRepository`** (beleg `bestaetigung`) : la vérité reste `state:conf2`. | `MaFuerDich` carte Bestätigen/Ablehnen (existe) | Pas d'écrivain : formulaire Anforderung dans Team Dispo | KOMM-DESIGN (B1) | Dispo crée l'Anforderung → carte dans Für dich → MA confirme → `unbest` ET la puce de la carte Dispo passent « Bestätigt ». |
| PL-11 | Relances de confirmation | BRANCHÉ | `rueckRepository.erinnern` (`state:erinner`, stufe) + `planErinnerung` dans msgs ; RPC `bestaetigung_erinnern` côté serveur. | segment Disposition + cloche | vue `unbest` « Alle erinnern » / par MA | DISPO-AUTRE | Dispo relance 3 MA → chacun reçoit Mitteilung + cloche, la stufe passe à 1, un MA ayant refusé n'est pas relancé. |
| PL-12 | Dispo saisit une réponse WhatsApp/Telefon | BRANCHÉ | `state:warueck` → validation Einsatzleiter → `quelle:"whatsapp"` (bestaetigung/befehle.js porte aussi `whatsapp_rueckmeldung_*`). Réponse app prioritaire, conflit → `state:planungsfaelle`. | MaPlan montre la Schicht confirmée, MA peut rechanger | `unbest` « Rückmeldung erfassen » + validation | DISPO-AUTRE | Dispo saisit « bestätigt (WhatsApp) », EL valide → MA voit « bestätigt » ; MA refuse ensuite → le refus l'emporte. |
| PL-13 | Dispo annule une confirmation (semaine/jour) | BRANCHÉ | WhatsAppExport L12920/L12925 + cloche `bestaetigung_zurueckgenommen` à `ma:` ; blocage mois clos. | cloche + Schicht revient « offen » | vue `wa` « zurücknehmen », Grund | DISPO-AUTRE | Dispo retire un jour → cloche MA « bitte erneut bestätigen », la Schicht redevient à confirmer. |
| PL-14 | « Kann nicht — EL informieren » | BRANCHÉ | msgs « ✋ ABSAGE · … » + `maMeldungSenden` (cloche `schreiben.plan`). Voir décision D1 (canal). | MaPlan « ✋ Kann nicht » (App L21120) | vue `msgs`, Cockpit (ABSAGE non lues), cloche | A2 | MA envoie « Kann nicht » → cloche chez l'EL, ligne ABSAGE dans le Cockpit, la Schicht reste planifiée. |
| PL-15 | Constat Durchführung | BRANCHÉ | `durchfuehrungRepository.setzen`/`alleDurchgefuehrt` (`state:durchfuehrung`), cloches `schicht_nicht_durchgefuehrt`/`schicht_erfasst`. | MaPlan + MaStunden + cloche | vue `durchfuehrung` `DurchfuehrungBoard` | DISPO-AUTRE | Dispo marque « nicht durchgeführt · Krank » → cloche kritisch chez le MA, Stunden sans paie pour ce jour. |

## 2. Présence, Check-in, Zeiterfassung d'équipe (PR)

| id | interaction | statut | chemin retenu | côté MA | côté Dispo | fenêtre | test aller-retour |
|---|---|---|---|---|---|---|---|
| PR-01 | Check-in « Ich bin vor Ort » | DOUBLON | Voir D2. Recommandé : **porte unique `checkinAusfuehren`** (maHeute/checkin.js) qui écrit `state:sonstige_antraege.checkins` (horodatage serveur) + `ma_checkin_status` (vor Ort) **et** `state:anwesen` (st `vorort`) pour que Durchführung voie le même fait. Aucun des trois n'est supprimé. | `HeuteHeld`, `MaTeamHeld`, `MaSonstigeAntraege` Check-in, MaPlan bouton vorort → tous via `checkinAusfuehren` | `antr` `SonstigeAntraegeBereich` + `StatusHeute`, `durchfuehrung` `PraesenzKontrolle`, Notation | A1 (A2, B1) | MA fait « vor Ort » depuis Heute → l'heure apparaît dans `antr` (StatusHeute) ET dans `durchfuehrung` (Präsenz) avec la même minute et la ponctualité. |
| PR-02 | Statut du jour unterwegs / vor Ort / feierabend | DOUBLON | `ma_checkin_status` (RPC `ma_status_melden`) = vérité du statut du jour ; `state:anwesen.st` alimenté par la même porte pour Durchführung (D2). | MaPlan boutons (App L20958) aujourd'hui → `mutiereAnwesen` seul ; à passer par `statusMelden` | `StatusHeute` (lu seulement avec `schreiben.plan`) ; `PraesenzKontrolle` | A2 | MA « unterwegs » dans le Plan → `StatusHeute` affiche 🚗 ; « feierabend » → 🏁 visible dans les deux vues Dispo. |
| PR-03 | Dispo corrige un Check-in | BRANCHÉ | `checkinKorrigieren` (antraege/repository.js, aktion `checkin_korrigiert`) ; ancienne heure gardée dans le Verlauf. | cloche « Check-in korrigiert » (à vérifier), heure mise à jour | `antr` `SonstigeAntraegeBereich` | DISPO-AUTRE | Dispo corrige 07:24 → 07:02 avec Grund → MA voit 07:02 et une cloche ; l'historique garde 07:24. |
| PR-04 | Sakra déclare la présence de son équipe | BRANCHÉ | `state:anwesen` (anwesend/abwesend) + `durchfuehrungRepository.sakraMeldung`. | MaPlan (App L21003/L21015) ; tâche Heute à ajouter | `durchfuehrung` `PraesenzKontrolle` | A2 (A1) | Sakra « Alle anwesend » → `PraesenzKontrolle` affiche l'équipe en vert, source « Sakra ». |
| PR-05 | Sakra saisit les Ist-Zeiten de l'équipe | MANQUE ÉCRAN | `state:ist` (même magasin que ST-01) écrit pour chaque membre ; `PraesenzKontrolle` sait déjà les lire. Pas de formulaire Sakra « Ist von/bis » pour l'équipe (grep vide). | Ajouter dans le panneau Präsenz du Sakra (MaPlan) | `PraesenzKontrolle`, Zeiterfassung | A2 | Sakra saisit 07:00–16:00 pour MA-14 → la ligne MA-14 dans `durchfuehrung` montre l'Ist et l'écart. |
| PR-06 | Contrôle de présence et clôture | BRANCHÉ | `PraesenzKontrolle` « Kontrolle abschließen » (durchfuehrung/logic.js) → Zeitbefund / Lohn. | MaStunden en lecture | vue `durchfuehrung` | DISPO-AUTRE | Dispo clôt la Kontrolle → le MA ne peut plus modifier son Ist (message mois/contrôle clos). |
| PR-07 | Confirmer PSA et tenue | À MOITIÉ | `state:psaq` (MA écrit, aucun lecteur Dispo). Ajouter la lecture dans `PraesenzKontrolle` (colonne PSA). | MaPlan case PSA (App L21127) | rien → à ajouter | DISPO-AUTRE | MA coche PSA → la Dispo voit « PSA ✓ hh:mm » sur la ligne du MA dans Durchführung. |

## 3. Stunden, paie (ST)

| id | interaction | statut | chemin retenu | côté MA | côté Dispo | fenêtre | test aller-retour |
|---|---|---|---|---|---|---|---|
| ST-01 | MA saisit ses Ist-Zeiten | BRANCHÉ | `state:ist` via `rueckmeldung` ; cloche `ist_abweichung` hors tolérance ; mois clos → `state:lohnklaerung`. | MaPlan `saveIst` (App L20580) ; tuile Stunden « nachtragen » | `PraesenzKontrolle`, Zeiterfassung, Lohn-Monat | A2 | MA saisit 07:00–16:30 (écart > 15 min) → cloche EL `ist_abweichung`, ligne « wird geprüft » des deux côtés. |
| ST-02 | Paie arrête / corrige les heures | BRANCHÉ | `state:zeitbefunde` (Zeiterfassung) → MaStunden ; priorité Lohn > Ist > Plan. | `MaStunden` (lecture) | Zeiterfassung (volet lohn) | A2 (DISPO-AUTRE) | Lohn corrige la pause → MaStunden affiche « abgerechnet » avec la valeur Lohn. |
| ST-03 | Stundenzettel, Lohn freigegeben, Lohnabrechnung | À MOITIÉ | `lohn/repository.js` + `sammelfreigabe.js` (cloches) ; Profil « MEINE LOHNABRECHNUNGEN » (App L21679). Pastille « neu » et cloche « Lohnabrechnung ist da » à vérifier. | Profil section Lohnabrechnungen ; cloche | vue Lohn (upload, Freigabe) | C1 (DISPO-AUTRE) | Lohn téléverse la Lohnabrechnung d'octobre → cloche MA + entrée « neu » dans le Profil. |
| ST-04 | Mois clôturé | BRANCHÉ | clôture Lohn ; Ist après clôture → `lohnKlaerungRepository.anlegen` + cloche `lohn_klaerung`. | MaPlan / MaStunden message « Monat abgeschlossen » | Lohn-Monat (Klärungen) | A2 | Mois clos, MA saisit un Ist → Klärung créée chez Lohn, le MA lit « keine Änderung mehr ». |
| ST-05 | Urlaubskonto / Stundenkonto | BRANCHÉ | compte d'Urlaub de `abwesenheitWirkung` ; MaStunden lit `state:antraege`. | `MaStunden` « Urlaub & Stundenkonto » | `antr` / `abwesenheiten` | A2 | Urlaub de 3 jours accordé → MaStunden montre le reste −3. |

## 4. Für dich, Anforderungen (AN)

| id | interaction | statut | chemin retenu | côté MA | côté Dispo | fenêtre | test aller-retour |
|---|---|---|---|---|---|---|---|
| AN-01 | Mécanique d'une Anforderung | À MOITIÉ | tables `team_anforderung*` (migration 20261108203000), `anforderungenRepository`. Lecteur MA prêt, **aucun écrivain Dispo**. | `MaFuerDich`, `MaTeamHeld`, `FuerDichPlatz` (Heute) | à créer : ＋ « Anforderung an Mitarbeiter » dans un chat + panneau « Anforderungen » (lit `team_anforderungen_lesen`) | KOMM-DESIGN (B1) | Dispo pose une Anforderung à 3 MA → 3 cartes dans Für dich → une réponse → « 1 von 3 erledigt » sur la carte Dispo. |
| AN-02 | Relance automatique | À MOITIÉ | `team_anforderung_auto_erinnern` existe (service_role) mais **aucun cron** : migration à ajouter (pg_cron ou edge planifiée). | `MaFuerDich` libellé « Automatische Erinnerung » (à vérifier) | puce « Auto-Erinnerung an » | SERVEUR | Frist à J+1 avec auto → 2 h avant la Frist, la carte MA porte « ⏰ Automatische Erinnerung » et la cloche sonne. |
| AN-03 | Relance manuelle « Die Disposition hat erinnert » | MANQUE ÉCRAN | RPC `team_anforderung_erinnern` (1 relance / 10 min). | `MaFuerDich` repasse la carte en non-lu | boutons « Erinnern », « Offene erinnern (n) », « Alle Überfälligen erinnern » à créer | KOMM-DESIGN | Dispo « Erinnern » → carte MA « 🔔 Die Disposition hat erinnert », compteur « 1× erinnert » côté Dispo ; 2e clic avant 10 min refusé. |
| AN-04 | Verfügbarkeit demandée | DOUBLON | Vérité = `state:verf` (VF-1). L'Anforderung `verfuegbarkeit_abfragen` sert seulement d'invitation ; la réponse écrit `state:verf` (beleg `verfuegbarkeit`) et clôt la carte. | `MaFuerDich` « Ganze Woche verfügbar / Nicht verfügbar » ; Profil Verfügbarkeit clôt aussi la carte | écrivain Anforderung à créer ; Plan lit `state:verf` | KOMM-DESIGN (C1, B1) | Dispo demande KW 47 → MA répond via le Profil → la carte se ferme et le Plan Dispo voit les jours. |
| AN-05 | Baustellen-Checkliste demandée | À MOITIÉ | AF-1 type `checkliste` (beleg `checkliste`) ; écrivain Dispo absent. | `MaFuerDich` cases + « Checkliste abschließen » | écrivain à créer ; lecture des réponses | KOMM-DESIGN | Dispo envoie 6 points → MA en coche 5 et envoie → Dispo voit « Mit offenen Punkten (5/6) ». |
| AN-06 | « Bitte erledigen » (Aufgabe au MA) | MORT | `todo/teamAufgabe.js` (`maKarte`, `teamAufgabeKarte`, `teamAufgabeAusNachricht`) sur `state:koordination.todos` : prêts, zéro appelant. Voir D7 (Aufgabe = todos, pas un type d'Anforderung). | à monter dans Für dich + bulle « Erledigt melden » | à monter dans le chat Team + vues `todos` (statut « erledigt · zu prüfen ») | KOMM-DESIGN (B1) | Dispo crée une Aufgabe pour MA-13 → carte « Bitte erledigen » → MA « Erledigt melden » → la même Aufgabe passe « zu prüfen » dans `todos`. |
| AN-07 | Question (Ja / Nein / Ich übernehme) | MANQUE ÉCRAN | Réutiliser `ma_chat_umfrage_*` (sondage à options fixes) ; pas de nouveau type serveur. | `UmfrageKarte` existe (MaChatSchichten) | Dispo ne peut ni créer ni voir une Umfrage (`DispoChatFaeden` ne monte pas `UmfrageKarte`) | KOMM-DESIGN | Dispo pose « Seid ihr morgen zu viert ? » → MA répond « Ja » → Dispo voit la réponse sous la question. |
| AN-08 | Erinnerung « Gesehen » | MANQUE ÉCRAN | AF-1 type `erinnerung` répondu par `team_anforderung_antworten` (état « Gesehen ») — corrige le trou de la maquette. | `MaFuerDich` bouton « Gesehen » | panneau Anforderungen montre « Gesehen » | B1 (KOMM-DESIGN) | Dispo envoie une Erinnerung → MA « Gesehen » → la puce Dispo passe « Gesehen ». |

## 5. Einreichen, Anträge, décisions (EI)

| id | interaction | statut | chemin retenu | côté MA | côté Dispo | fenêtre | test aller-retour |
|---|---|---|---|---|---|---|---|
| EI-01 | Mécanique d'un envoi (＋ Anträge & Belege) | À MOITIÉ | `chat/einreichen.js` délègue aux formulaires existants (pas de transport propre). Accusé « Empfangsbestätigung » + « Eingänge » = `team_eingaenge` **MORT** (voir NO-06). Gesendet ne lit que `state:antraege`. | `MaChat` ＋ Einreichen → modal/bereich ; panneau final « Gesendet » | chaque module (antr, ln, fuel, material) ; Eingänge absent | C2 (B1, KOMM-DESIGN) | MA envoie un Urlaub par ＋ → le panneau « Gesendet » s'affiche, la Dispo reçoit l'Antrag dans `antr` et une ligne dans Eingänges (après câblage NO-06). |
| EI-02 | Urlaub / Abwesenheit | BRANCHÉ | `abwesenheitTor.erfassen` → `state:antraege` ; décision `abwesenheitTor.entscheiden` ; suites `abwesenheitWirkung`. Routage : D5. | `MaAntraege` → `AntragModal` → `submit` | vue `antr` `Antraege` ; `abwesenheiten` | C2 | MA demande 3 jours → `antr` « offen » → GF accorde → message + cloche MA, Plan MA « Urlaub · genehmigt », compte −3. |
| EI-03 | Krankmeldung + AU nachreichen | À MOITIÉ | Krank : même chemin (cloche einsatzleiter kritisch, AU via `anhangOderOhneNetz`). « AU nachreichen » : règles dans `abwesenheit/regeln.js` et `AbwesenheitenView`, **pas de bouton MA** pour joindre l'AU après coup (à vérifier). | `AntragModal` krank ; à ajouter : « 📎 AU nachreichen » sous l'Antrag (MaAntraege / Gesendet) | `antr` (verrou « AU öffnen ») ; `abwesenheiten` | C2 (B1) | MA déclare Krank sans AU → carte « AU nachreichen » → MA joint la photo → Dispo voit « AU nachgereicht » et peut confirmer. |
| EI-04 | Vorschuss | BRANCHÉ | `sonstigeAntraegeRepository.antragStellen` (`state:sonstige_antraege`), `vorschuss_entscheiden`, `vorschussAbziehen`. Absent de Gesendet (voir D6). | `MaSonstigeAntraege ansicht="vorschuss"` | `antr` `SonstigeAntraegeBereich` | C2 | MA demande 200 € → Lohn accorde → cloche MA ; au 15, statut « abgezogen ». |
| EI-05 | Mitarbeitergespräch | DOUBLON | Stockage `state:antraege` (OK) ; routage divergent : `ANTRAG_ZIELE` sans entrée (repli verwaltung) ≠ `ENTSCHEID_RECHT` (chefin/teamleiter/master) ≠ `team_einreichen_ziel` (verwaltung). Retenir `ENTSCHEID_RECHT` (D5). | `AntragModal` gespraech | `antr` | C2 (DISPO-AUTRE) | MA demande un Gespräch → la cloche sonne chez un profil qui **peut** décider (GF), pas chez la Verwaltung. |
| EI-06 | Sonstiger Antrag | DOUBLON | idem EI-05 : cloche teamleiter (`ANTRAG_ZIELE`), décision chefin/teamleiter/master, Einreichen-Ziel verwaltung. Retenir `ENTSCHEID_RECHT`. | `AntragModal` sonstige | `antr` | C2 (DISPO-AUTRE) | MA envoie un Sonstiger Antrag avec fichier → cloche chez un décideur → décision visible chez le MA. |
| EI-07 | Problem melden (par catégorie) | DOUBLON | Aujourd'hui « Problem » → msgs topic `problem` sans cloche ; catégories spécialisées existent ailleurs (`unterkunftProblemMelden`, `fp.panneMelden`, `MaAbweichungMelden`). Retenir : formulaire Problem à catégories qui **délègue** (Unterkunft → UK-02, Fahrzeug → FZ-03, Abweichung → QM-01, Material → Abt-Faden material, Baustelle → Abt-Faden einsatzleitung avec cloche). msgs topic problem = lecture seule pour l'historique. | Einreichen « Problem » (à transformer en formulaire) | modules respectifs ; Posteingang EL | C2 | MA signale « Unterkunft : Heizung » → arrive dans `unterkunft` (cloche UNTERKUNFT_PROBLEM_EMPFAENGER) ; « Baustelle » → cloche EL dans le Posteingang. |
| EI-08 | Material (Info) | BRANCHÉ | Einreichen material → Abt-Faden `material` avec début de message (cloche au rôle material). | `MaChatSchichten` fil d'Abteilung | `DispoPosteingang` (vue `msgs`) | C2 | MA envoie « 20 Bakens bis Freitag » → cloche Material, réponse visible dans le fil MA. |
| EI-09 | Décision Dispo sur un Antrag | DOUBLON | Décision BRANCHÉE (`abwesenheitTor.entscheiden`, `antragBearbeiten`, `tauschUmsetzen`), mais 3 tables de routage (D5). Retenir `ENTSCHEID_RECHT`/`antragGlockenEmpfaenger` (antraege/logic.js) comme source ; `ANTRAG_ZIELE` (App L19742) et `team_einreichen_ziel` en lecture seule, alignés dessus. | statut `st-chip`, message msgs, cloche `antrag_entschieden` | vue `antr` | DISPO-AUTRE (SERVEUR si `team_einreichen_ziel` doit être réaligné) | Pour chaque type, l'Antrag sonne chez le profil qui a le droit de décider ; un profil sans droit lit « Diesen Antrag entscheidet: … ». |
| EI-10 | Rückfrage puis réponse du MA | À MOITIÉ | statut `rueckfrage` existe ; le MA ne voit qu'un `st-chip` (App L21556), **pas de bouton « Antworten »**. Réponse = message dans le fil d'Abteilung du décideur + champ réponse sur l'Antrag (dépôt antraege, à vérifier). | ajouter « Antworten » sous l'Antrag (MaAntraege / Gesendet) | `antr` affiche « Rückfrage / Antwort », repasse en Prüfung | C2 (B1, DISPO-AUTRE) | Lohn pose une Rückfrage sur un Vorschuss → MA répond → `antr` montre la réponse et l'Antrag revient « in Prüfung ». |
| EI-11 | Absence saisie par la Dispo (téléphone) | BRANCHÉ | AB-2 : `state:antraege` statut `genehmigt` depuis Zeiterfassung (`durchfuehrung`/`abwesenheiten`) ; suites `abwesenheitWirkung`. Libellé « telefonisch gemeldet » présent (App, 3 occurrences). | `MaAntraege`, MaPlan, cloche | volet Zeiterfassung | DISPO-AUTRE | Dispo saisit « Krank ab lundi (Telefon) » → MA voit l'absence et le message « erfasst von … ». |
| EI-12 | Ancien Team MA (variante) | BRANCHÉ | Ne pas reproduire `teamOld`. Équivalent existant : `MaGesendet` en 3 étapes (`gesendetAnsicht.js`). | `MaGesendet` | — | B1 | Un Antrag envoyé montre Eingereicht → In Bearbeitung → Ergebnis dans Gesendet. |

## 6. Échange de Schicht (TS)

| id | interaction | statut | chemin retenu | côté MA | côté Dispo | fenêtre | test aller-retour |
|---|---|---|---|---|---|---|---|
| TS-01 | MA demande un échange | DOUBLON | Voir D3. Retenir **`state:sonstige_antraege` (TS-1)**, seul chemin avec décision Dispo et écriture du plan (`tauschAnwenden`). `team_tausch*` = archivé lecture seule ; `state:antraege` typ `tausch` = lecture seule. | `MaSonstigeAntraege ansicht="tausch"` ; Einreichen « Tausch » y mène | `antr` `SonstigeAntraegeBereich` | C2 | MA-16 demande l'échange avec MA-13 → Antrag « wartet auf Kollegen » côté Dispo, cloche `tausch_anfrage` chez MA-13. |
| TS-02 | Le collègue reçoit et répond | DOUBLON | Réponse par `tauschKollegeAntwort` (TS-1). `MaFuerDich` lit aujourd'hui `team_tausch_lesen` (toujours vide, personne n'y écrit) → le faire lire les Anträge TS-1 au statut `kollege` dont il est le collègue. | `MaFuerDich` « TAUSCH-ANFRAGEN AN MICH » + Grund obligatoire au refus | `antr` passe « beantragt » / « abgelehnt » | B1 | MA-13 voit la demande dans Für dich, « Ich tausche » → `antr` passe « beantragt · Kollege hat zugesagt ». |
| TS-03 | Décision EL + inscription au plan | BRANCHÉ | `antragBearbeiten` + `tauschUmsetzen` (TS-1). `team_tausch_entscheiden` = MORT, archivé. | cloches `genehmigt` / `tausch_umgesetzt` aux deux MA | `antr` « Genehmigen », « Im Plan tauschen » | DISPO-AUTRE | EL accorde puis « Im Plan tauschen » → les deux MA voient leur Plan mis à jour et une cloche. |
| TS-04 | Le demandeur retire sa demande | BRANCHÉ | statut `zurueckgezogen` (TS-1) ; bouton présent (à vérifier : Grund obligatoire). | `MaSonstigeAntraege` « Zurückziehen » | `antr` | C2 | MA-16 retire → l'Antrag passe « zurückgezogen » côté Dispo, MA-13 est prévenu, sa carte Für dich disparaît. |

## 7. Verfügbarkeit, absences (AV)

| id | interaction | statut | chemin retenu | côté MA | côté Dispo | fenêtre | test aller-retour |
|---|---|---|---|---|---|---|---|
| AV-01 | MA renseigne sa Verfügbarkeit (3 semaines) | BRANCHÉ | `state:verf` (`cycVerf`). Pas de message ni de cloche (lecture « live » au Plan) : conforme à la promesse ; clôture d'une Anforderung verfügbarkeit à ajouter (AN-04). | Profil « MEINE VERFÜGBARKEIT » (App L21578) | Plan (PlanEdit, ErsatzKette), Cockpit, `abwesenheiten` | C1 | MA marque le 21.11 ✕ → le Plan Dispo signale « nicht verfügbar » sur ce jour et le Cockpit un conflit s'il est planifié. |
| AV-02 | Les absences agissent sur la planification | BRANCHÉ | `state:antraege` lu par Plan, Cockpit, WA, Lohn. | MaPlan « Urlaub · genehmigt » | Plan, `abwesenheiten`, WA | DISPO-AUTRE | Urlaub accordé → le MA n'apparaît plus dans les propositions et ne reçoit pas le plan de cette semaine. |
| AV-03 | Jour de Schulung bloque la planification | À MOITIÉ | `public.schulungen` (vue `schulungen`) ; MA les lit au Profil. Blocage dans le Plan (`planbar`) à vérifier. | Profil « MEINE UNTERWEISUNGEN » | vue `schulungen` ; Plan | DISPO-AUTRE | Schulung le 24.11 → le Plan refuse (ou avertit) l'affectation du MA ce jour-là. |

## 8. Kraftstoff, Tank (TK)

| id | interaction | statut | chemin retenu | côté MA | côté Dispo | fenêtre | test aller-retour |
|---|---|---|---|---|---|---|---|
| TK-01 | MA demande du carburant | BRANCHÉ | `kraftstoffRepository.einreichen` (`state:fuelreq` / RPC `kraftstoff_anfrage_einreichen`). | onglet `tank` → `KraftstoffBereich` | vue `fuel` Leitstand | B3 | MA envoie KA-118 → la file `fuel` la montre « eingereicht », MA voit « in Prüfung ». |
| TK-02 | Kraftstoff libère ou refuse | BRANCHÉ | cloches `kraftstoff_anfrage_angenommen/abgelehnt/revision`, `kraftstoff_freigabe`. | Tank détail + cloche | `fuel` | B3 (DISPO-AUTRE) | Kraftstoff libère 68,40 € → cloche MA « bitte Tankbeleg einreichen », Tank compte un Beleg manquant. |
| TK-03 | MA envoie le Tankbeleg | DOUBLON | Retenir `belegEinreichen` (RPC `tankbeleg_einreichen`). Einreichen « Tankbeleg » ouvre aujourd'hui le fil d'Abteilung kraftstoff → le rediriger vers le formulaire Beleg de `KraftstoffBereich`. Abt-Faden kraftstoff reste pour les questions. | Tank « Senden » ; Einreichen tankbeleg (à rediriger) | `fuel` « Belege » `belegPruefen` | B3 (C2) | MA envoie le Beleg depuis ＋ Einreichen → il arrive dans `fuel` Belege (pas comme message de chat), pastille Tank −1. |
| TK-04 | Relances Beleg manquant | BRANCHÉ | `tankbeleg_mahnung` (seuils 3/7/14 j à vérifier) ; `TankPastille`, `MaGrosseWarnung`. | cloche, pastille Tank, Heute | `fuel` | B3 | Beleg absent 7 jours → cloche « seit einer Woche offen » + tâche Heute « Dringend ». |
| TK-05 | Beleg nachreichen (2e Beleg) | BRANCHÉ | `belegErgaenzen`. | Tank « ＋ Beleg nachreichen » | `fuel` | B3 | MA ajoute un 2e Beleg → `fuel` voit deux pièces sur KA-109. |
| TK-06 | Compte carburant et retenue sur salaire | BRANCHÉ | `kraftstoff/logic.js` (konto), `LeitstandRueckzahlungen`, cloche lohnabzug (à vérifier). | `MeineAnfragen` « Mein Kraftstoff-Konto » | `fuel` Rückzahlungen ; Lohn | B3 | Beleg 5 € sous le montant → le compte MA montre −5 € puis « vom Lohn abgezogen » après la paie. |
| TK-07 | Messages libres sur le carburant | DOUBLON | 3 chemins : `TransaktionsChat` (dans la transaction), Abt-Faden kraftstoff, msgs topic kraftstoff. Retenir : **TransaktionsChat** pour ce qui touche une KA, **Abt-Faden kraftstoff** pour le reste ; msgs topic kraftstoff en lecture seule (D1). | Tank détail ; Team fil Kraftstoff | `fuel` transaction ; `DispoPosteingang` | B3 (B1) | MA écrit sur KA-131 → visible dans la transaction côté `fuel` ; question générale → Posteingang Kraftstoff. |

## 9. LN, documents à signer (LN)

| id | interaction | statut | chemin retenu | côté MA | côté Dispo | fenêtre | test aller-retour |
|---|---|---|---|---|---|---|---|
| LN-01 | LN demandé ou refusé | DOUBLON | Retenir `state:lnanfragen` (`lnAnfrageRepository`, cloche `ln_angefordert`) + `ln_abgelehnt`. Type Anforderung `ln_anfordern` : ne pas l'ouvrir dans le formulaire Dispo, ou le router vers `lnAnfrageRepository` (D4). | `MaAntraege` « Leistungsnachweis angefordert » ; cloche ; MaPlan puces | vue `ln` « LN anfordern / Erneut erinnern » | B2 (DISPO-AUTRE) | LN-Management demande le LN du 03.11 → cloche Sakra + ligne « angefordert » ; refus avec Grund → « abgelehnt: Unterschrift fehlt ». |
| LN-02 | MA envoie un LN (PDF) | DOUBLON | Retenir `lnRepository.einreichen` (`state:ln` + RPC `ln_einreichen` en tables). Le formulaire MaPlan `lnForm` (`setLnState` direct, App L20528) doit passer par ce dépôt ; écriture directe = abandonnée, données lues telles quelles. | `SakraLnBereich` ; MaPlan « 📤 hochladen » | vue `ln` `LnManagementView` / Postfach | B2 (A2) | Sakra téléverse depuis le Plan → `ln` Postfach le montre, `ln_einreichen` est appelé en mode tables. |
| LN-03 | Signature dans l'app | BRANCHÉ | `ln/zurUnterschrift.js` (cloche + relances J+2/J+4), tables `dokumente_*`. | `SakraMappe`, `MaDokument` (Heute), `MeineUnterschriften` | vue `ln`, Dokument-Schirm | A1 | Dispo demande la signature → MA signe → le document passe « alle Zonen unterschrieben » côté `ln`. |
| LN-04 | Bauüberwacher signe sur l'appareil du Sakra | BRANCHÉ | `VorlageUnterschrift` / `KundenModus` / `padInSicht`. | `MaDokument` mode client | `ln` voit la zone signée | A1 | Bauüberwacher signe sur le téléphone du Sakra → sa zone apparaît signée avec nom et Firma. |
| LN-05 | « Angaben stimmen nicht » | BRANCHÉ | `korrektur_angefordert` (MaDokument → LnPostfach). | `MaDokument` | `LnPostfach` | A1 | MA demande une correction → `LnPostfach` montre « Korrektur angefordert », le MA voit « Angeforderte Korrekturen · 1 ». |
| LN-06 | « Zurück an den LN-Manager » | À MOITIÉ | logique dans `ln/kastenNachweise.js` / `LnNachweisListe` (à vérifier) ; geste MA non trouvé tel quel. | `MaDokument` : bouton à confirmer | `ln` | A1 (DISPO-AUTRE) | MA renvoie après signature → la zone firmeninterne attend l'EL, puis « PDF an das LN-Management ». |
| LN-07 | Feststellungen du Kontrolleur | À MOITIÉ | `lib/kontrolle.js`, `KontrolleVorbereiten` (Dispo/QM) ; état « wartet » côté MA à vérifier. | `MaDokument` état « wartet » | projets / QM | DISPO-AUTRE (A1) | Tant que le Kontrolleur n'a rien saisi, le MA ne peut pas signer le Kontrollbogen ; après, il peut. |
| LN-08 | LN sur papier | BRANCHÉ | même dépôt que LN-02. | « Unterschriebenes PDF hochladen » | `ln` | B2 | Le PDF papier téléversé arrive dans le Postfach LN comme LN-02. |

## 10. Material (MT)

| id | interaction | statut | chemin retenu | côté MA | côté Dispo | fenêtre | test aller-retour |
|---|---|---|---|---|---|---|---|
| MT-01 | Remise sur chantier, Übergabe confirmée | BRANCHÉ | `bewegungBuchen` → `uebergabeBestaetigen` (`state:material`), annahme voll/teil, Mängel, photo. | `MaterialMaBereich` | vue `material` | B3 | Lager dépose 4 grilles → MA « Nur teilweise 3 » avec photo → `material` voit « Teilannahme ». |
| MT-02 | « Nicht erhalten » | BRANCHÉ | `materialRepository.nichtErhaltenMelden`, cloche kritisch `material_nicht_erhalten` (le code comble le trou de la maquette). | `SakraMappe onNichtErhalten` (Heute) | `material`, MitteilungenZentrale, Koordination | B3 (A1) | MA « nicht erhalten » → cloche kritisch chez Material, ligne dans la Zentrale. |
| MT-03 | Retour au dépôt avec photo | BRANCHÉ | `rueckgabeEinreichen` (RPC `material_rueckgabe_einreichen`) → `rueckgabeEntscheiden`. | `MaterialMaBereich` « Zurückbringen » | `material` | B3 | MA renvoie 4 grilles avec photo → `material` « in Prüfung » → accepté → stock mis à jour, MA voit « akzeptiert ». |
| MT-04 | Rendu demandé par la Materialwirtschaft | À MOITIÉ | puce « Abholung » dans `material/maKartenPuces.js` ; geste Dispo « Rückgabe anfordern » et « Bitte abholen » MA à vérifier. | `MaterialMaBereich` « zurück bis … », « Bitte abholen » | `material` | B3 (DISPO-AUTRE) | MW demande le retour d'ici vendredi → carte MA ; « Bitte abholen » → puce « Abholung angefragt » côté MW. |
| MT-05 | Prise de matériel par QR (Mitnehmen) | BRANCHÉ | `MaterialMaBereich` mitnehmen (à vérifier : écriture `bewegungBuchen`). | `MaterialMaBereich` scan | `material` stock | B3 | MA scanne et prend 2 lampes → le stock du dépôt baisse de 2. |
| MT-06 | Messages du dépôt | BRANCHÉ | Abt-Faden `material` (CH-4). | `MaChatSchichten` fil Materialwirtschaft | `DispoPosteingang` | B1 | Material écrit « Handschuhe bereit » → le MA le voit dans le fil Materialwirtschaft avec pastille. |

## 11. Fahrzeug, Fuhrpark (FZ)

| id | interaction | statut | chemin retenu | côté MA | côté Dispo | fenêtre | test aller-retour |
|---|---|---|---|---|---|---|---|
| FZ-01 | Prise en charge par QR | BRANCHÉ | `MaFahrzeugPanel` Übernahme (fuhrpark repository). | Profil `MaFahrzeugPanel` (App L20339) | `fzprotokoll`, `fzpostfach` | C1 | MA scanne FZ-11 → `fzprotokoll` montre l'Übernahme avec km. |
| FZ-02 | Restitution et procès-verbal | BRANCHÉ | Rückgabe QR (`FahrzeugProtokollSheet`). | `MaFahrzeugPanel` | `fzprotokoll` | C1 | MA restitue avec km et Tank → protocole visible au Fuhrpark. |
| FZ-03 | Panne | BRANCHÉ | `fp.panneMelden`. Retour « Reparatur veranlasst » au MA à vérifier. | `MaFahrzeugPanel` « Panne melden » | `fzereignis` / `fzpostfach` | C1 | MA signale une panne → Fuhrpark reçoit l'événement ; « Reparatur veranlasst » → cloche MA. |
| FZ-04 | Demande de véhicule | BRANCHÉ | `fp.fahrzeugAnfrageStellen` (App L20421). | Profil « Fahrzeug anfragen » | `FuhrparkBereich` | C1 | MA demande un véhicule avec Grund → la demande apparaît chez le Fuhrpark. |
| FZ-05 | Problème véhicule via Einreichen | DOUBLON | Einreichen Problem catégorie Fahrzeug → déléguer à `fp.panneMelden` (D1/EI-07). | Einreichen Problem | Fuhrpark | C2 | Problème « Fahrzeug » depuis ＋ → arrive dans `fzereignis`, pas dans msgs. |

## 12. Unterkunft (UK)

| id | interaction | statut | chemin retenu | côté MA | côté Dispo | fenêtre | test aller-retour |
|---|---|---|---|---|---|---|---|
| UK-01 | Logement attribué | BRANCHÉ | vue `unterkunft` + cloche `unterkunft_zugewiesen`. | `MaUnterkunftPanel` (App L20087) | vue `unterkunft` | C1 | Dispo réserve 14–15.11 → cloche MA + Profil « MEINE UNTERKUNFT » rempli. |
| UK-02 | Problème au logement | BRANCHÉ | `unterkunftProblemMelden`, cloche `unterkunft_problem`. | `MaUnterkunftPanel` « Problem melden » | vue `unterkunft` | C1 | MA signale « Heizung » → cloche chez Unterkunft/Verwaltung/EL. |

## 13. Fahrgemeinschaft (FG)

| id | interaction | statut | chemin retenu | côté MA | côté Dispo | fenêtre | test aller-retour |
|---|---|---|---|---|---|---|---|
| FG-01 | Covoiturage attribué | BRANCHÉ | `state:fahrgemeinschaft(en)` (`FahrgemeinschaftBereich`). | `SchichtFahrgemeinschaft` (Plan), `MaFahrgemeinschaftPanel` (Profil) | vue `fahrgemeinschaft` | C1 (A2) | Dispo attribue MA-14 conducteur → MA-13 voit « MA-14 fährt · Abfahrt 06:15 ». |
| FG-02 | « Ich komme » | BRANCHÉ | `empfangBestaetigen`. | panneau FG | `fahrgemeinschaft` | C1 | MA confirme → la Dispo voit « ✓ kommt ». |
| FG-03 | « Kann nicht mitfahren » | BRANCHÉ | `mitfahrtAbsagen` (motif obligatoire), cloches `dispo:fahrgemeinschaft`. | panneau FG | `fahrgemeinschaft` | C1 | MA refuse avec Grund → cloche FG, le conducteur est informé. |
| FG-04 | « Doch nicht mitfahren » | À MOITIÉ | retrait d'une Zusage non trouvé (grep vide) ; passer par `mitfahrtAbsagen` depuis l'état « kommt ». | panneau FG : bouton à ajouter | `fahrgemeinschaft` | C1 | MA ayant dit « Ich komme » retire avec Grund → la Dispo voit « zurückgezogen ». |
| FG-05 | « Problem melden » | BRANCHÉ | `fgProblemRepository.melden` (`state:fahrgemeinschaft_probleme`). | panneau FG | `FgProbleme` | C1 | MA signale un retard → ligne dans `FgProbleme` + cloche. |

## 14. Aushänge, Unterweisung, Schulung (AU)

| id | interaction | statut | chemin retenu | côté MA | côté Dispo | fenêtre | test aller-retour |
|---|---|---|---|---|---|---|---|
| AU-01 | Dispo publie un Aushang | DOUBLON | Retenir `state:anschlaege` (`anschlaegeRepository`). `state:brett`/`state:brettack` = lecture seule (déjà migrés). Type Anforderung `aushang_lesebestaetigung` : ne pas ouvrir (D4). `SchwarzesBrett` reste monté dans `MsgsView` ; le monter **aussi** dans Team Dispo. | `MaAnschlaege` (Heute + MaChat) | `SchwarzesBrett` (vue `msgs`) ; Team (à ajouter) | B2 (KOMM-DESIGN) | Dispo publie avec Lesebestätigung pour « Sakras » → seuls les Sakras le voient, compteur « 0 / N ». |
| AU-02 | « Gelesen & verstanden » | BRANCHÉ | `state:anschlag_lesungen` (seulement si `quittiert`). | `MaAnschlaege` | compteur « x / N » | B2 | MA confirme → compteur Dispo +1 ; en viewAs rien n'est écrit. |
| AU-03 | MA retire sa confirmation | BRANCHÉ | `anschlaege/repository.js` (Bestätigung zurückziehen, Grund). | `MaAnschlaege` « ↩ » | `SchwarzesBrett` puce « zurückgenommen » | B2 | MA retire avec Grund → compteur −1, l'Aushang redevient à confirmer chez lui. |
| AU-04 | Dispo modifie un Aushang | BRANCHÉ | `anschlaegeRepository.aendern` (« erneut lesen »). | `MaAnschlaege` « Bitte erneut lesen » | `SchwarzesBrett` | B2 | Dispo change le texte → toutes les confirmations tombent, les MA voient « erneut lesen ». |
| AU-05 | Unterweisung en groupe avec Lesebestätigung | À MOITIÉ | `team_gruppen*` + `team_gruppe_bestaetigen` + `team_gruppen_meine_nachweise` (migration 20261108203200). Dispo OK ; **aucun écran MA** (`GruppenNachweise` non monté). Voir D8 (3 supports). | à monter : groupes dans Team MA + carte Unterweisung + `GruppenNachweise` au Profil | `TeamGruppen` (Team) | B2 (C1, KOMM-DESIGN) | Dispo crée le groupe Unterweisung et demande la confirmation → MA confirme → la Dispo voit qui manque, le MA voit la Unterweisung dans ses Nachweise. |
| AU-06 | Dispo crée une Schulung | BRANCHÉ | `public.schulungen` (vue `schulungen`) → Profil « MEINE UNTERWEISUNGEN ». Option « Gruppe dazu anlegen » absente (dépend de AU-05). | Profil (App L21609/L21771) | vue `schulungen` | C1 (DISPO-AUTRE) | Verwaltung crée « ATWS-Bedienung 24.11 » → le MA la voit dans son Profil. |
| AU-07 | Termin et Zusage | MANQUE SERVEUR | rien (grep `termin_zusage` vide). Nouvelle table `team_termine` + `team_termin_zusagen` ou extension de `team_gruppen_nachrichten`. | carte Termin « Zusagen » (Team MA) | création + compteur « n Zusagen » | SERVEUR (KOMM-DESIGN, B1) | Dispo poste un Termin → MA « Zusagen » → compteur Dispo +1. |

## 15. Nachweise, données personnelles (NW)

| id | interaction | statut | chemin retenu | côté MA | côté Dispo | fenêtre | test aller-retour |
|---|---|---|---|---|---|---|---|
| NW-01 | Dispo demande un document | À MOITIÉ | `verwaltungRepository.dokumentAnfordern` → cloche `dokument_angefordert` (cible `konto`). Retour « geprüft / unklar » au MA absent (pas de `nachweis_geprueft`). | cloche → Personalakte ; bandeau Profil à ajouter | `VerwaltungBereich` | C1 (DISPO-AUTRE) | Verwaltung demande le Führerschein → cloche MA → upload → Verwaltung « geprüft » → le MA voit « ✓ geprüft ». |
| NW-02 | MA téléverse un Nachweis | BRANCHÉ | `setQualis` (`state:qualis`) ; alerte d'échéance au Cockpit. | Profil « Meine Nachweise » | Cockpit, vue `dokumente`, `planbar` | C1 | MA téléverse avec échéance → la vue `dokumente` le montre ; 30 j avant l'échéance le Cockpit avertit. |
| NW-03 | Adresse et téléphone | BRANCHÉ | `updMe` → `app:stammdaten`. | `MaProfil` | Stammdaten, Kraftstoff (distances) | C1 | MA change son Startpunkt → la distance Kraftstoff suivante l'utilise. |
| NW-04 | Photo de profil | À MOITIÉ | trace de photo dans App (à vérifier) ; diffusion aux chats Dispo non confirmée. | `MaProfil` « Foto ändern » | avatars chats / Postfach | C1 (KOMM-DESIGN) | MA change sa photo → elle apparaît dans le Posteingang Dispo et les fils de chantier. |
| NW-05 | Personne à prévenir | BRANCHÉ | `updMe` (contact d'urgence), lecture GF/EL/Admin. | `MaProfil` | Stammdaten | C1 | MA saisit un contact → visible pour GF, invisible pour un profil Material. |
| NW-06 | Date de naissance | BRANCHÉ | `FirstLogin` / `updMe` ; message d'anniversaire (`dispoUnread`). | FirstLogin, Profil | Stammdaten | C1 | MA saisit sa date → le jour J, message d'anniversaire dans son fil Disposition. |

## 16. Qualité, signalements, urgence (QM)

| id | interaction | statut | chemin retenu | côté MA | côté Dispo | fenêtre | test aller-retour |
|---|---|---|---|---|---|---|---|
| QM-01 | MA signale une Abweichung | BRANCHÉ | `MaAbweichungMelden` → `state:nichtkonformitaeten`. | Heute (App L19991) | vue `abweichungen` | A1 | MA signale → la vue `abweichungen` la liste « offen » ; QM passe « Maßnahmen » → le MA voit l'état. |
| QM-02 | « Deine Erklärung ist gefragt » | BRANCHÉ | `MaNkErklaerungen` (`erklaerungAbgeben`). | Heute (App L20042) | QM / `abweichungen` | A1 | QM demande une Erklärung → MA répond → la réponse apparaît sur la NK côté QM. |
| QM-03 | « Stellungnahme erbeten » | BRANCHÉ | `bitteUmStellungnahme` → `MaStellungnahme` (`state:notation`) ; le code a l'écran Dispo que la maquette n'a pas. | `MaStellungnahme` (App L20039) | vue `notation`, MitteilungenZentrale | C2 (DISPO-AUTRE) | EL demande une Stellungnahme sur le retard → MA répond → `notation` affiche la réponse. |
| QM-04 | Urgence (Standort) | BRANCHÉ | msgs « 🚨 NOTFALL-STANDORT » + `maMeldungSenden` (+ Sakra via `notfallSakra.js`). Passage à travers « Nicht stören » à vérifier dans `push-dispatch`. | MaPlan « 📍 Standort senden » (App L21186) | vue `msgs`, cloche, Cockpit | A2 | MA envoie sa position → cloche kritisch chez EL et Sakra, même en Nicht stören. |
| QM-05 | « Problem auf dieser Baustelle » (détail Schicht) | DOUBLON | msgs « ⚠ PROBLEM » + cloche (BS-3) **et** Einreichen Problem (EI-07, sans cloche). Retenir BS-3 pour le détail de Schicht (cloche EL), aligner EI-07 « Baustelle » sur la même cible (D1). | MaPlan « ⚠ Problem » (App L20741) | vue `msgs`, Cockpit | A2 | Problème depuis le Plan → cloche EL + ligne Cockpit ; idem depuis ＋ Einreichen catégorie Baustelle. |

## 17. Chats et messagerie (CH)

| id | interaction | statut | chemin retenu | côté MA | côté Dispo | fenêtre | test aller-retour |
|---|---|---|---|---|---|---|---|
| CH-01 | Chat de Baustelle | BRANCHÉ | Bau-Faden (`chatRepository.senden` / `dispoSenden`), membres = plan. Lecteur Dispo dans vue `msgs` (`DispoChatFaeden`) ; à monter aussi dans Team. `team_faden_runde` = MORT (à brancher pour « Bauleitung visible »). Archivage fin de chantier à vérifier. | `MaChatSchichten` segment Schichten | `DispoChatFaeden` (vue `msgs`) → Team | KOMM-DESIGN (B1) | MA écrit dans BS-014 → cloche aux profils plan, la Dispo répond, le MA voit la réponse avec pastille. |
| CH-02 | Postfach d'Abteilung | BRANCHÉ | Abt-Faden `a_<abt>_<slug>` ; anomalie slug (deux MA homonymes) à corriger par l'id. teamleiter/qm/statistiker/projektmanager sans Posteingang (choix à confirmer). | `MaChatSchichten` fils d'Abteilung | `DispoPosteingang` (vue `msgs`) → Team | KOMM-DESIGN (B1) | MA-17 écrit à l'Einsatzleitung → cloche EL seulement, GF lit sans cloche, EL répond. |
| CH-03 | Posteingang « Disposition » avec Thema | DOUBLON | Voir D1. msgs topic ≈ Abt-Faden. Recommandé : le sélecteur Thema **écrit dans l'Abt-Faden correspondant** (lohn → lohn, kraftstoff → kraftstoff, allgemein/problem → einsatzleitung), avec cloche ; msgs reste pour les Mitteilungen Dispo → MA (plan, relances, décisions) et en lecture seule pour l'historique MA → Dispo. | `MaChat` segment Disposition `sendDispo` | `MsgsView` / `DispoPosteingang` | B1 (KOMM-DESIGN) | MA choisit Thema Lohn → le message arrive dans le Posteingang Lohn avec cloche Lohn (aujourd'hui : pas de cloche). |
| CH-04 | Canal « Alle Mitarbeiter » | BRANCHÉ | `team_alle_*` (migration 20261108202200), même composant `AlleMitarbeiterKanal` des deux côtés. Pas de cloche (décision migration). viewAs lit avec le compte Dispo. | `MaChat` | `TeamChat` (showroom) | B1 (KOMM-DESIGN) | Dispo écrit « Glatteis » → tous les MA le voient, compteur « N Dispo · M Baustelle » ; une réponse MA apparaît côté Dispo. |
| CH-05 | Sakra-Kanal | BRANCHÉ | `state:sakrakanal` (ln/kanalRepository.js). | `SakraLnBereich` L275 | `LnManagementView` L1410 | B2 | LN-Management écrit aux Sakras → chaque Sakra le voit, une réponse revient côté `ln`. |
| CH-06 | Groupes créés par la Dispo | À MOITIÉ | `team_gruppen*` / `team_gruppe_*`. Dispo crée ; **aucun écran MA** (lire, quitter, Info). « Gruppe verlassen » côté MA : RPC absente (grep vide) → à ajouter (SERVEUR). Gruppenbild : 1 trace seulement. | à monter : liste et fil de groupe dans Team MA | `TeamGruppen` (Team) | B2 (KOMM-DESIGN, SERVEUR) | Dispo crée « Kolonne Nord » avec 3 MA → les 3 voient le groupe et le message système ; un MA écrit → visible côté Dispo. |
| CH-07 | Accusés d'envoi et de lecture | À MOITIÉ | msgs : `rd`/`rm` ; chats : `alsGelesen`. Coches ✓/✓✓ et « Nachrichteninfo » non affichées côté MA/Dispo (à vérifier). | `MaChatSchichten` | `DispoFaden` | B1 (KOMM-DESIGN) | Dispo ouvre le fil → le message MA passe ✓✓ bleu chez le MA. |
| CH-08 | Réactions | BRANCHÉ | `team_reaktion_setzen` / `team_reaktionen_lesen`, clé `reaktionSchluessel(konvId)`. | `MaChatSchichten` L36/L724 | `DispoChatFaeden` L74/L436 | B1 | MA met 👍 sur un message Dispo → la Dispo voit la réaction avec le nom. |
| CH-09 | Messages vocaux | À MOITIÉ | `ma_chat_sprache_*`. MA enregistre/écoute ; Dispo voit un texte de remplacement. | `SpracheAufnahme` / `SpracheBlase` | monter `SpracheBlase` (et enregistrement) dans `DispoChatFaeden` | KOMM-DESIGN | MA envoie un vocal → la Dispo l'écoute avec durée ; la Dispo répond en vocal → le MA l'écoute. |
| CH-10 | Photos et documents | BRANCHÉ | pièces jointes chat (`ChatAnhang`, `dateiId`). Formulaires contextuels (LN, Tankbeleg) via Einreichen. Panneau « Medien » à vérifier. | `MaChatSchichten` anhang | `DispoChatFaeden` | B1 (KOMM-DESIGN) | MA joint une photo → la Dispo l'ouvre en aperçu. |
| CH-11 | Sondages | À MOITIÉ | `ma_chat_umfrage_*`. MA crée/vote ; Dispo ne voit que « 📊 Umfrage: … ». | `UmfrageErstellen` / `UmfrageKarte` | monter `UmfrageKarte` + création dans `DispoChatFaeden` | KOMM-DESIGN | Dispo crée un sondage → MA vote → barres et « Stimmen anzeigen » côté Dispo. |
| CH-12 | Modifier / supprimer sous 30 min | À MOITIÉ | MA : msgs (App L21436) et chats (`konv.bearbeiten`, `zurueckziehen`). Dispo dans les fils MA : à vérifier. | `MaChatSchichten` L700/L702 | `DispoFaden` | KOMM-DESIGN (B1) | MA modifie dans les 30 min → la Dispo voit « Bearbeitet » ; après 30 min le bouton disparaît. |
| CH-13 | Message épinglé | MANQUE SERVEUR | épinglage seulement dans `dispoteam` (interne). Rien pour les fils MA (tables `nachrichten` sans champ). | « 📌 Angeheftet » en tête du fil | menu « Anheften » (GF, TL, Admin) | SERVEUR (KOMM-DESIGN, B1) | GF épingle dans le Sakra-Kanal / un fil → le MA le voit en haut. |
| CH-14 | Message « Dringend » | À MOITIÉ | MA → Dispo : priorité `kritisch` des cloches `maMeldung`. Dispo → MA : aucun drapeau « Dringend » sur un message de fil ni sur `team_alle` (à ajouter, probable migration). | bulle urgente, pastille rouge | bouton « Dringend » | SERVEUR (KOMM-DESIGN) | Dispo envoie « Dringend » → push au MA même en Nicht stören, bulle rouge. |
| CH-15 | Types de messages Dispo (Frage, Aufgabe, Verweis, Kontakt…) | MANQUE ÉCRAN | Aufgabe → AN-06 ; Frage → AN-07 (Umfrage) ; Erinnerung → AN-08 ; Verweis/Kontakt = carte dans le texte du message (sans migration si stockés en métadonnée KV, à vérifier en mode tables). | rendu des cartes dans `MaChatSchichten` | menu ＋ dans `DispoFaden` | KOMM-DESIGN (B1) | Dispo envoie une carte Baustelle → le MA voit la carte et l'ouvre dans son Plan. |
| CH-16 | Aufgaben internes Dispo → Abteilungen | BRANCHÉ | `state:koordination.todos` + « aufgabe » dans `state:dispomsgs` (interne). Hors MA. | — | `todos`, `koord`, Team | KOMM-DESIGN | Dispo crée une Aufgabe pour Lohn → elle apparaît dans les Aufgaben Lohn. |
| CH-17 | Statut Info et Stories (interne Dispo) | À MOITIÉ | présence Realtime Dispo-Team existe ; statut texte et Stories 24 h absents. Hors MA. | — | `DispoTeamPanel` | KOMM-DESIGN | Dispo pose « In Besprechung » → les collègues Dispo le voient à côté de son nom. |
| CH-18 | Indicateur « schreibt … » | MANQUE ÉCRAN | Realtime broadcast (pas de migration) ; traces seulement dans `dispoteam/gruppe.js`. | (non maquetté MA) | DM et chats Dispo | KOMM-DESIGN | Un collègue Dispo tape → « schreibt … » s'affiche chez l'autre. |

## 18. Notifications, pastilles, hors connexion (NO)

| id | interaction | statut | chemin retenu | côté MA | côté Dispo | fenêtre | test aller-retour |
|---|---|---|---|---|---|---|---|
| NO-01 | Glocke du MA | BRANCHÉ | table `notifications` (`ma:<id>`), `maZielTab`. | `NotificationBell who={art:"ma"}` (App L19833) | émetteurs divers | A1 | Une décision d'Antrag → cloche MA → clic → ouvre l'écran Anträge ; « alle gelesen » vide la pastille. |
| NO-02 | Push + « Nicht stören » | BRANCHÉ | `push_geraet_eintragen`, `nicht_stoeren_setzen`, `push-dispatch` (`push_nicht_stoeren_lage`). Dispo ne voit pas les avis retenus (choix produit). | `PushOptIn` / `NichtStoerenZeile` (Profil), `KopfZeile` | `PushErreichbarkeit` (cloche Dispo) | C1 (A1) | MA libre + NS actif : un avis ordinaire n'envoie pas de push, un Notfall oui ; l'en-tête affiche 🌙. |
| NO-03 | Notifications côté Dispo | BRANCHÉ | `NotificationBell who=glockeWer` (`dispo:<drole>`, `konto:`). Exception : msgs MA → Dispo sans cloche (corrigé par D1). | — | cloche en-tête Dispo, MitteilungenZentrale | DISPO-AUTRE (KOMM-DESIGN) | Un Antrag Krank → cloche kritisch chez l'EL connecté. |
| NO-04 | Pastilles MA | BRANCHÉ | `TeamPastille` (msgs + `useSchichtUnread`), `TankPastille`, `maMatOffen`, pastille Plan (à confirmer). À compléter : Für dich (AF-1 + Tausch TS-1). | `MaCab` barre du bas | — | B2 | Un message Dispo non lu → pastille Team ; un Beleg manquant → pastille Tank. |
| NO-05 | Hors connexion et file d'attente | BRANCHÉ | `notifications/warteschlange.js`, `lib/ehrlicheRueckmeldung.js` (`wartetInSchlange`), `anhangOderOhneNetz`. Liste des gestes mis en file à confronter à la maquette (`OFFQ`). | bandeau « Kein Netz », écran de file (App ~L3859) | reçoit après envoi | A1 | MA hors ligne envoie un Ist → bandeau « wartet » → réseau revenu → l'Ist apparaît côté Dispo. |
| NO-06 | « Eingänge von Mitarbeitern » | MORT | `team_eingaenge` (`team_eingang_melden` / `team_eingaenge_lesen`, migration 20261108202100), `teamServer.eingangMelden/eingaengeLesen` sans appelant. À appeler depuis chaque dépôt d'envoi MA (antraege, sonstige, kraftstoff, ln, material, checkin) et à afficher dans Team Dispo. | (indirect : chaque envoi appelle `eingangMelden`) | fil système Eingänge dans Team | KOMM-DESIGN (C2, B1) | MA envoie un Urlaub → carte « Eingang · Urlaubsantrag ✓✓ Empfang bestätigt » dans Team avec lien vers `antr`. |
| NO-07 | « Team online » | BRANCHÉ | présence Realtime Dispo-Team. Interne Dispo. | — | `TeamChat` / `DispoTeamPanel` | KOMM-DESIGN | Deux Dispo connectés → chacun voit l'autre « online ». |

---

## 19. Récapitulatif

### 19.1 Par statut

| statut | nb |
|---|---|
| BRANCHÉ | 77 |
| À MOITIÉ | 24 |
| DOUBLON | 18 |
| MANQUE ÉCRAN | 7 |
| MORT | 2 |
| MANQUE SERVEUR | 2 |
| **total** | **130** |

Remarque : « BRANCHÉ » inclut des lignes où un détail reste « à vérifier » ou à compléter (libellé, cloche de retour) ; le circuit principal fonctionne. Plusieurs trous de la maquette (PL-03, MT-02, QM-05, QM-03) sont déjà comblés par le code.

### 19.2 Par fenêtre principale × statut

| fenêtre | BRANCHÉ | À MOITIÉ | DOUBLON | MORT | MANQUE ÉCRAN | MANQUE SERVEUR | total |
|---|---|---|---|---|---|---|---|
| A1 | 7 | 1 | 1 | · | · | · | 9 |
| A2 | 14 | 1 | 3 | · | 1 | · | 19 |
| KOMM-DESIGN | 4 | 6 | 1 | 2 | 5 | · | 18 |
| B1 | 5 | 1 | 2 | · | 1 | · | 9 |
| B2 | 6 | 2 | 3 | · | · | · | 11 |
| B3 | 9 | 1 | 2 | · | · | · | 12 |
| C1 | 17 | 4 | · | · | · | · | 21 |
| C2 | 5 | 3 | 5 | · | · | · | 13 |
| SERVEUR | · | 2 | · | · | · | 2 | 4 |
| DISPO-AUTRE | 10 | 3 | 1 | · | · | · | 14 |
| **total** | **77** | **24** | **18** | **2** | **7** | **2** | **130** |

Les fenêtres associées (entre parenthèses dans les tableaux) ne sont pas comptées. DISPO-AUTRE (14 lignes, dont 4 avec du travail : PR-07, EI-09, AV-03, LN-07) n'est couvert par aucune fenêtre : à attribuer.

---

## 20. Décisions à prendre par le propriétaire

**D1 · Les 5 canaux MA → bureau** (msgs + Thema ; Abt-Faden ; Bau-Faden ; Alle Mitarbeiter ; Sakra-Kanal).
Recommandation : garder les cinq **rôles**, mais une seule voie par rôle.
- Question à un service → **Abt-Faden** (cloche à l'Abteilung). Le sélecteur « Thema » du segment Disposition écrit dans l'Abt-Faden correspondant ; msgs MA → Dispo passe en lecture seule (historique, Cockpit).
- msgs reste le canal **Dispo → MA** des Mitteilungen système (plan, relances, décisions).
- Signalements urgents (Kann nicht, Problem, Notfall) : garder msgs + cloche `maMeldung` tant que le Cockpit les parse ; à terme, les porter en Abt-Faden einsatzleitung avec un type et non un préfixe de texte.
- Bau-Faden, Alle Mitarbeiter, Sakra-Kanal : inchangés.

**D2 · Les 3 « vor Ort »** (`state:anwesen`, `sonstige_antraege.checkins`, `ma_checkin_status`).
Recommandation : une porte client unique (`checkinAusfuehren`) qui écrit les trois ; `checkins` = horodatage de référence (serveur), `ma_checkin_status` = statut du jour, `state:anwesen` = présence par Schicht pour Durchführung/Lohn. Aucun magasin supprimé. Plus tard : `PraesenzKontrolle` lit `checkins` en priorité.

**D3 · Les 3 Tausch** (`state:antraege` typ tausch, `state:sonstige_antraege` TS-1, `team_tausch`).
Recommandation : garder **TS-1** (seul chemin avec décision Dispo et écriture du plan). `team_tausch` → archivé en lecture seule ; `MaFuerDich` lit les demandes TS-1 au lieu de `team_tausch_lesen`. `state:antraege` typ tausch : lecture seule.

**D4 · Anforderung contre circuits existants** (types `schicht_bestaetigen`, `wochenplan_senden`, `ln_anfordern`, `aushang_lesebestaetigung`, `verfuegbarkeit_abfragen`).
Recommandation : l'Anforderung est une **enveloppe** ; sa réponse écrit toujours dans le magasin métier (`conf2`, `lnanfragen`, `anschlag_lesungen`, `verf`). Ouvrir d'abord seulement `verfuegbarkeit`, `checkliste`, `erinnerung`, `schicht_bestaetigen` ; ne pas proposer `wochenplan_senden` (= vue `wa`) ni `aushang_lesebestaetigung` (= Brett) dans le formulaire.

**D5 · Les 3 tables de routage des Anträge** (`ANTRAG_ZIELE` App L19742, `ENTSCHEID_RECHT`/`antragGlockenEmpfaenger`, `team_einreichen_ziel`).
Recommandation : source unique = `antraege/logic.js` (qui décide = qui reçoit la cloche). `ANTRAG_ZIELE` lit cette source (gespraech et sonstige corrigés) ; `team_einreichen_ziel` réaligné par une migration de données (SERVEUR), l'ancienne valeur archivée. À confirmer par le propriétaire : qui décide Urlaub (maquette : GF/Admin ; code : aussi Lohn, Verwaltung, Teamleiter).

**D6 · « Gesendet » contre `team_eingaenge`**.
Recommandation : `team_eingaenge` devient le **journal** de tous les envois MA (écrit par chaque dépôt), lu par Gesendet (MA) et par Eingänge (Dispo Team). Le statut détaillé reste lu dans chaque magasin métier. Gesendet couvre alors Tausch, Vorschuss, Kraftstoff, LN, Material.

**D7 · « Bitte erledigen »** : Aufgabe Dispo → MA dans `state:koordination.todos` (modèle `todo/teamAufgabe.js` prêt) ou nouveau type d'Anforderung ?
Recommandation : `todos` (une seule Aufgabe partout, comme la maquette le promet) ; la carte Für dich est une vue, pas un second magasin.

**D8 · Les 3 supports d'Unterweisung** (`public.schulungen`, Aushang, groupe `unterweisung`).
Recommandation : Schulung = événement planifié (`schulungen`) ; Unterweisung avec preuve de lecture = **groupe `unterweisung`** (justificatif serveur `team_gruppen_meine_nachweise`) ; Aushang « Unterweisung » en lecture seule pour les anciens. Nécessite les écrans MA de groupe (B2).

**D9 · Anciens Showroom / Dispo ↔ Dispo** (`state:showroom` non monté, `state:dispomsgs`, `dispo_gruppe_*`, `team_gruppen`).
Recommandation : `state:showroom` archivé en lecture seule (ne plus le charger au boot si aucun lecteur ; ne pas l'effacer). Team Dispo = `dispo_nachricht_*` + `dispo_gruppe_*` + `team_gruppen` (mixte Dispo/MA).

**D10 · Où vit la messagerie MA côté Dispo** : aujourd'hui `MsgsView`, `DispoChatFaeden`, `DispoPosteingang`, `SchwarzesBrett` sont dans la vue `msgs` ; la maquette met tout dans **Team**.
Recommandation : KOMM-DESIGN monte ces composants dans Team ; la vue `msgs` reste accessible (lecture et réponse) pendant la transition, puis devient un raccourci vers Team.

**D11 · Choix produit restants** : Posteingang pour teamleiter / qm / projektmanager (aujourd'hui aucun) ; cloche sur « Alle Mitarbeiter » (aujourd'hui aucune, décision migration) ; la Dispo doit-elle voir le statut de chat et le « Nicht stören » du MA ; épinglage et « Dringend » côté MA (migration).

---

## 21. Ordre de câblage

Principe : **serveur avant écran** ; **KOMM-DESIGN et B1 ensemble** (même interaction, deux faces) ; les décisions D1–D5 avant le câblage qu'elles conditionnent.

**Étape 0 — décisions** : D1, D2, D3, D4, D5, D10 (bloquantes). D6–D9, D11 peuvent suivre.

**Étape 1 — SERVEUR (migrations)**
1. Cron `team_anforderung_auto_erinnern` (AN-02).
2. Réalignement `team_einreichen_ziel` sur `ENTSCHEID_RECHT` (D5, EI-05/06/09).
3. RPC « Gruppe verlassen » + lecture des groupes côté MA si absente (CH-06).
4. Drapeau « Dringend » sur les messages de fil / `team_alle` et prise en compte par `push-dispatch` (CH-14).
5. Épinglage dans les fils MA (CH-13).
6. Termine + Zusagen (AU-07) — basse priorité.

**Étape 2 — portes uniques côté client (sans écran nouveau)**
- D2 : `checkinAusfuehren` écrit les trois magasins (A1 + A2 ensemble) → PR-01, PR-02.
- LN-02 : MaPlan passe par `lnRepository.einreichen` (A2 + B2).
- TK-03 : Einreichen tankbeleg → formulaire Beleg (C2 + B3).
- EI-07 / FZ-05 / QM-05 : Problem à catégories qui délègue (C2, A2).
- NO-06 / D6 : chaque dépôt d'envoi appelle `eingangMelden` (C2 ; dépend de rien côté serveur, la RPC existe).

**Étape 3 — KOMM-DESIGN + B1 (en binôme, même sprint)**
1. Montage dans Team Dispo de `DispoChatFaeden`, `DispoPosteingang`, `SchwarzesBrett` (D10) ↔ B1 vérifie les fils MA (CH-01, CH-02, CH-03 selon D1).
2. Écrivain Anforderung + panneau Anforderungen + relances (AN-01, AN-03, AN-04, AN-05, AN-08, PL-10) ↔ B1 `MaFuerDich` (après étape 1.1 pour AN-02).
3. Tausch dans Für dich sur TS-1 (TS-02, D3) — B1 seul, `antr` inchangé.
4. Eingänge dans Team (NO-06) ↔ Gesendet élargi (EI-01, D6).
5. Aufgabe « Bitte erledigen » (AN-06, D7) ↔ carte Für dich.
6. Umfrage, vocaux, édition côté Dispo (AN-07, CH-09, CH-11, CH-12, CH-15) ↔ B1 rendu des cartes.
7. Accusés de lecture (CH-07).

**Étape 4 — B2 (après étape 1.3)** : groupes et Unterweisung côté MA (CH-06, AU-05), `GruppenNachweise` au Profil avec C1 ; pastille Für dich (NO-04) ; Sakra et LN (LN-01, LN-02).

**Étape 5 — fenêtres MA indépendantes** (parallélisables)
- A1 : LN-06, NO-05 (liste des gestes en file).
- A2 : PR-05 (Ist du Sakra pour l'équipe), PL-09 (Einweisung au MA).
- B3 : MT-04.
- C1 : NW-01 (retour geprüft/unklar, avec DISPO-AUTRE Verwaltung), NW-04, FG-04, ST-03.
- C2 : EI-03 (AU nachreichen), EI-10 (réponse à une Rückfrage, avec DISPO-AUTRE `antr`).

**Étape 6 — DISPO-AUTRE (hors fenêtres, à attribuer)** : PR-07 (PSA dans Durchführung), EI-09 (routage unique), AV-03 (blocage Schulung), LN-07, MT-04 côté Material, NW-01 côté Verwaltung, EI-10 côté `antr`.

**Contrôle final** : rejouer chaque « test aller-retour » avec un compte MA et un compte Dispo réels (jamais en viewAs : en viewAs les lectures RPC se font avec le compte Dispo et rien n'est écrit).

## DÉCISIONS DE WILFRID (08.11, 02:50Z) pour la carte cmp/INTERACTIONS.md
- D1 A, D2 A, D3 A, D5 B (Verwaltung), D7 A, D9 A, D10 A.
- D11 : a oui, b non, c oui, d oui.
- #14 A ; Bearbeiten : non.
- Menu de gauche sur bureau : .mx-side repris (A).
- Onglet d ouverture : EN ATTENTE.
- Onglet d ouverture : PLAN, comme aujourd hui (Wilfrid, 02:51Z). MA_START_REITER="plan" reste inchangé.
