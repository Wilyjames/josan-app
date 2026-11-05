# Arbeitsfluss — Ressorts « Kommunikation » et « Leistungsnachweise »

Lecture du code pour la fenêtre « refonte front » (W4, W7, W8, W9, 05.11.2026), groupe `kommunikation-ln`. Rien n'est retiré, renommé, fusionné ni caché (n°60) : ce rapport ne propose que l'ORDRE et la PLACE, et dit où va chaque chose existante. Chaque chiffre est mesuré dans le code ou sur une capture ; sinon « nicht gemessen » ou « hypothèse ». L'inventaire des écrans et primitives est dans `rapports/lesen-modul-schirme.md` (patron A, inventaire [30] ; doublon LnBereiche/ModulBereiche, problemes [3]) et n'est pas refait.

Sources : `zentralen.js`, `roles.js` (DISPO_ALLOW l.198-359, DROLE_START l.617-648, startAnsicht l.650-672), `App.jsx` l.3430-3500 (NAVG) et montages l.5719-6136, `kompass.js` l.148-200, `entscheidungen.js`, `notifications/logic.js`, les modules du groupe, quatre captures (`d-msgs`, `d-ln`, `d-unbest`, `d-durchfuehrung`, 1440 × 900).

---

## RESSORT 1 — KOMMUNIKATION

### §1 Qui travaille ici et quand

La table du Ressort (`zentralen.js:118-128`) : `eigner: "einsatzleiter"`, Satz « Mitteilungen, Bestätigungen, Anträge und Abwesenheiten — alles, was mit dem Team gesprochen wird. », sept Glieder dans cet ordre : msgs, wa, unbest, durchfuehrung, antr, abwesenheiten, showroom. Le menu latéral (NAVG, `App.jsx:3463`) range le groupe KOMMUNIKATION autrement : wa, unbest, durchfuehrung, msgs, antr, abwesenheiten ; showroom est dans le groupe TEAM (`App.jsx:3497`). Comme le menu replie une Zentrale sur son premier Glied visible (`menueZentrale`, `zentralen.js:235-243`), c'est l'ordre de `ZENTRALEN.glieder` que l'usager voit dans la bande, pas celui de NAVG.

| Profil | Glieder visibles (DISPO_ALLOW) | Atterrissage | Rythme mesuré dans le code |
|---|---|---|---|
| einsatzleiter (`roles.js:279`) | wa, unbest, durchfuehrung, msgs, antr, abwesenheiten, showroom — les 7 ; PAS `ln` | Lage (`roles.js:671`), métier `cockpit` (`DROLE_START`, `roles.js:621`), foyer du Kompass `unbest` (`kompass.js:196`) | jour : Anfragen, Krankmeldung « le matin même » (`App.jsx:13164-13165`), relances 24 h (`UnbestaetigtBoard.jsx:4-6`), constat du soir (`DurchfuehrungBoard.jsx:2-5`) ; semaine : envoi du plan WhatsApp |
| teamleiter (`roles.js:269`) | les 7 + ln | Lage, métier `koord` | surveille, tranche Urlaub/Sonstige (`App.jsx:13166-13171`) |
| lohn (`roles.js:354`) | unbest, durchfuehrung, antr, abwesenheiten, msgs, showroom (pas wa) | Lage, métier `lohnauto` | Zeiterfassung (volet « Zeiterfassung » de Durchführung et d'Abwesenheiten, `App.jsx:5771`, `5863`), Vorschuss |
| verwaltung (`roles.js:339`) | antr, abwesenheiten, msgs, showroom | Lage, métier `dokumente` | Urlaub, AU, « Einsatz freigeben » (`AbwesenheitenView.jsx:183`), besitzer de `abwesenheit_offen` (`entscheidungen.js:344`) |
| lnb (`roles.js:356`) | msgs, showroom (2 Glieder : la bande se montre, `zentralen.js:216`) | Lage, métier `ln` | file de Mitteilungen : arts `nachricht` et `ln` (`warteschlange.js:62-82`) |
| unterkunft, fahrgemeinschaft, material, kraftstoff, fuhrpark, statistiker, projektmanager | msgs, showroom (+ abwesenheiten pour unterkunft/fahrgemeinschaft) | Lage | répondent aux fils `allgemein`/`problem` ou à leur seul sujet (`ROLE_TOPICS`, `roles.js:1029-1038`) |

Ce que l'Einsatzleiter attend en ouvrant le Ressort : « qui m'attend » (`warteschlange.js:287`), « qui n'a pas bestätigt » (son foyer, `kompass.js:196` ; règle `schicht_unbestaetigt`, deuxième de son Kompass, `kompass.js:154-155`), et le soir « qui a fait sa Schicht ».

### §2 Les tâches dans l'ordre du travail (Einsatzleiter)

| n° | Quand | Tâche | Écran › Bereich › geste (mots exacts) | Donnée source | Ce que l'écran montre AUJOURD'HUI à cet endroit | Chemin actuel depuis la Lage |
|---|---|---|---|---|---|---|
| 1 | chaque jour, plusieurs fois | Répondre à ce qu'un Mitarbeiter attend | Mitteilungen › « Anfragen der Mitarbeiter » › chips « Alle · Nachrichten · Abwesenheiten · Anträge · Kraftstoff · Material · Leistungsnachweise · Unterkunft · Stellungnahmen » › « Öffnen » / « Antworten » (`warteschlange.js:135, 234`) | `anfragenWarteschlange` (`warteschlange.js:287`), `useQuellen` (`MitteilungenZentrale.jsx:59-100`) | d-msgs : pastilles y 128-172, TEAM ONLINE y 192-355, Kopf « 36 WARTEN » y 380-548, cartes de Bereich y 565-648, chips + « Mitarbeiter suchen » y 680-830, PREMIÈRE ligne (Fabian Nack, LN, DRINGEND) y 855 : le travail commence à 95 % du premier écran | Lage → menu « Kommunikation » (1 clic, atterrit sur msgs = premier Glied) → défiler → ligne (2) |
| 2 | chaque matin tant que n < m | Relancer qui n'a pas confirmé | Bestätigungen › « WER HAT NICHT BESTÄTIGT » › « Alle erinnern (n) » (`UnbestaetigtBoard.jsx:581-582`) | `useUnbestaetigt` (`ub.statusMap`, `App.jsx:5744`), `standProPerson` (`bestaetigung/logic.js:423`) | d-unbest : bande y 128-444 (316 px), TEAM ONLINE y 466-626, « Stand der ganzen Woche » (filtres « Alle · Noch nicht vollständig · Vollständig bestätigt », « 1/5 ») y 655, premiers noms y 753 ; « WER HAT NICHT BESTÄTIGT » et son bouton sous le premier écran (page de 2 671 px, `richten-nutzer:19`) | Lage → Kommunikation (1) → tuile Bestätigungen (2) → défiler → « Alle erinnern » (3) |
| 3 | lundi (et après chaque changement) | Envoyer le plan | WhatsApp › barre `.wax-bar` › « Plan an alle senden » (`App.jsx:13067`, sous `darfConf`), « Unbestätigte erinnern (… » (`13069`), « Alle Texte kopieren », « TXT » (`13075-13076`) ; par homme « zurücknehmen », « Kopieren », aperçu « Text » / « Bild » (`13104-13135`) | `waState`, `planErinnerung` (`lib/planNachricht.js`) | barre d'envoi, liste `.wax-row` (un homme par ligne), aperçu — pas de capture lue | Lage → Kommunikation (1) → WhatsApp (2) → « Plan an alle senden » (3) |
| 4 | chaque soir | Constater la Schicht faite | Durchführung › volet « Durchführungs-Board » › « DURCHFÜHRUNG DER SCHICHTEN » › « Alle offenen als durchgeführt bestätigen (n) » (`DurchfuehrungBoard.jsx:501-505`), exception « Nicht durchgeführt festhalten » (`:269`), filtre `df.filter-offen` | `df.alleDurchgefuehrt` (`:313`), `ist`/`anwesen` | huit sections (ordre en §4, lignes `:343-644`) ; capture d-durchfuehrung : bande y 128-444, TEAM ONLINE y 466-626, volet y 655-698, « KLÄRUNGEN DES LN-MANAGEMENTS (1) » y 741 avec « Antworten » y 884 (les sections vides ne se peignent pas) ; le bouton du soir est hors du premier écran | Lage → Kommunikation (1) → Durchführung (2) → défiler → « Alle offenen … » (3) |
| 5 | le matin même | Décider une Krankmeldung ; trancher un Tausch | Anträge › groupe « OFFEN (n) » (`App.jsx:13500` `["eingereicht","Offen"]`, `13532`) › « Genehmigen » (« Bestätigen » pour krank) / « Ablehnen » (`App.jsx:13595`, `13365`) ; Tausch → SonstigeAntraegeBereich « offen » (`SonstigeAntraegeBereich.jsx:482`) | `antraege`, `darfEntscheiden` (`App.jsx:13166-13171` : krank → einsatzleiter/chefin/teamleiter/master ; urlaub → chefin/teamleiter/master/lohn/verwaltung ; sonstige → chefin/teamleiter/master) | premier bloc : Sec « TELEFONISCH GEMELDET — ABSENZ ERFASSEN » (`App.jsx:13504`), puis les groupes par statut, puis Sonstige (par type), « PAPIERKORB » (`:509`), « CHECK-IN-PROTOKOLL » (`:523`) | Lage → Kommunikation (1) → Anträge (2) → ligne OFFEN → geste (3) |
| 6 | avant de planifier ; quand un Urlaub touche une Schicht | Libérer l'Einsatz, réclamer l'AU | Abwesenheiten › « Übersicht » › « EINSATZ FREIGEBEN — GENEHMIGTER URLAUB TRIFFT GEPLANTE SCHICHT » (`AbwesenheitenView.jsx:183`, décideur `:216`), « KRANKMELDUNG OHNE AU-BESCHEINIGUNG » (`:414`), « ABWESENHEITEN — WER FEHLT WANN » + « Heute abwesend » (`:517, :528`), « MONATSÜBERSICHT » (`:548`) | `abwesenheitsListe`, `heuteAbwesend`, `krankOhneAU` (`abwesenheit/logic.js`), `AbwesenheitWaechter` 3/7/14 j (`App.jsx:5568`) | l'ordre suit déjà la tâche (décision, manque, lecture) | Kommunikation (1) → Abwesenheiten (2) → décideur (3) |
| 7 | occasionnel | Parler au bureau | Showroom › « NEUE NACHRICHT » (`App.jsx:18214`), « TEAM-FEED » (`:18242`), « PRIVATE NACHRICHTEN » (`:18247`) | `showroom`, `dispoMsgs` | rédaction en premier, lecture après | Lage → Kommunikation (1) → Showroom (2) |

Nachrichten (Bereich 2), ordre DOM (`App.jsx:5810-5824`) : DispoChatFaeden (Baustellen-Chat), DispoPosteingang (Posteingang der Abteilung), MsgsView (fil par Mitarbeiter, sujets `ROLE_TOPICS`) avec le SchwarzesBrett (`App.jsx:13765`) ; montés sous « Anfragen », seulement masqués (`MitteilungenZentrale.jsx:14-19`).

### §3 L'en-tête du Ressort (la scène)

Ordre des tuiles proposé, par la tâche et sa fréquence (Einsatzleiter) :

| Rang | Aujourd'hui (`zentralen.js:121-127`) | Proposé | Pourquoi |
|---|---|---|---|
| 1 | Mitteilungen | Mitteilungen | la file « qui m'attend » est le premier geste du jour et de chaque heure (36 warten sur d-msgs) ; EIGENER_KOPF la fait entrer avec son propre Kopf (`zentralen.js:225`) |
| 2 | WhatsApp | Bestätigungen | foyer du Kompass de l'Einsatzleiter (`kompass.js:196`), règle `schicht_unbestaetigt` (`entscheidungen.js:274-280`), geste quotidien jusqu'à n = m ; la cloche y mène déjà (« Erinnerung senden », `notifications/logic.js:290`) |
| 3 | Bestätigungen | WhatsApp | l'envoi du plan précède la relance dans le temps mais se fait une à deux fois par semaine ; sa relance « Unbestätigte erinnern » (`App.jsx:13069`) renvoie au même fait que la tuile 2 |
| 4 | Durchführung | Durchführung | le constat du soir, pendant du « avant » (Wortlaut 24.07, `App.jsx:5745-5746`) |
| 5 | Anträge | Anträge | décisions ; la Krankmeldung urgente arrive aussi par la file de Mitteilungen (art `abwesenheit` → `antr`, `warteschlange.js:41`) |
| 6 | Abwesenheiten | Abwesenheiten | lecture et libération d'Einsatz ; besitzer `verwaltung` (`entscheidungen.js:344`) |
| 7 | Showroom | Showroom | occasionnel |

Bande de `lohn` (pas de wa) : Mitteilungen · Bestätigungen · Durchführung · Anträge · Abwesenheiten · Showroom ; `verwaltung` : Mitteilungen · Anträge · Abwesenheiten · Showroom ; `lnb` : Mitteilungen · Showroom. Seul changement : l'échange WhatsApp ↔ Bestätigungen, posé en question (§7).

Les trois Kennzahlen de la scène (mesurées) :

| Kennzahl | Source |
|---|---|
| « n warten » (Anfragen offen) | `warteschlangeZahlen(zeilen).gesamt` (`warteschlange.js:334`), déjà la Kennzahl du ModulKopf de Mitteilungen (`MitteilungenZentrale.jsx:210`) |
| « n/m bestätigt » (hommes vollständig) | `standProPerson` (`bestaetigung/logic.js:423`) rendu par BestaetigungsStand (« 1/5 » sur d-unbest) ; le Kompass compte le fait Schicht par Schicht (`schichtUnbestaetigt`, `entscheidungen.js:276`) — dire lequel la pastille porte |
| « n ungelesene Nachrichten » | `zahlen.ungeleseneNachrichten` (`MitteilungenZentrale.jsx:105`, compteur du Bereich « Nachrichten » `:212`) |

Quatrième candidat, nicht an der Szene gemessen : « n Schichten offen (Durchführung) » = `machbareOffene.length` (`DurchfuehrungBoard.jsx:505`), calculé dans le board, non exposé.

Satz : celui de la table (`zentralen.js:119`), inchangé. Geste principal (or) de la page du Ressort : le premier pas du Kompass du profil (`startseite.js:136`, liste `KOMPASS_SCHWERPUNKT[profil]`, `kompass.js:154-155`) avec son verbe (P3 retenu par les deux juges : `schicht_unbestaetigt` → « Erinnern », `abwesenheit_offen` → « Genehmigen » / « Ablehnen ») ; repli mesurable : « Alle erinnern (n) » (`UnbestaetigtBoard.jsx:582`) tant que `zuErinnern.length > 0`. Geste or de chaque écran : Mitteilungen → le geste de la ligne `zahlen.vorn` (« am dringendsten », `MitteilungenZentrale.jsx:108-111`) ; WhatsApp → « Plan an alle senden » ; Bestätigungen → « Alle erinnern (n) » ; Durchführung → « Alle offenen als durchgeführt bestätigen (n) » ; Anträge → « Genehmigen » de la première ligne OFFEN ; Abwesenheiten → le décideur « EINSATZ FREIGEBEN » ; Showroom → l'envoi de « NEUE NACHRICHT ».

### §4 Sous l'en-tête, écran par écran

| Écran | Ordre AUJOURD'HUI | Ordre PROPOSÉ | Pourquoi (la tâche) | Où va chaque chose existante |
|---|---|---|---|---|
| Mitteilungen | pastilles → TEAM ONLINE (DispoTeamLeiste, `App.jsx:5719`, sur tout écran de la Zentrale `kommunikation`, `DispoTeamLeiste.jsx:23`) → Kopf « 36 warten » → cartes « Anfragen der Mitarbeiter » / « Nachrichten » → chips + recherche → liste | pastilles → Kopf → cartes de Bereich → chips + recherche → liste (première ligne ≈ y 560, hypothèse) → TEAM ONLINE après la liste, dans « Nachrichten » (son bouton dit « Team & Nachrichten ») | « rapidement traiter leur demande » (`MitteilungenZentrale.jsx:4-6`) : la première ligne au premier écran | TEAM ONLINE descend, entier (P18 « popover » rejeté deux fois, `richten-nutzer:76`, `richten-auge:76`) ; chips `ART_REIHE` inchangées ; « Noch nicht gelesen : … » (`:258`) sous la liste |
| Mitteilungen › Nachrichten | Baustellen-Chat → Posteingang der Abteilung → Mitteilungen (fil MA) → Schwarzes Brett | Posteingang der Abteilung → Baustellen-Chat → Mitteilungen → Schwarzes Brett | ce qui est adressé à MON Abteilung passe avant les fils de chantier (c'est la source `posteingang` de la file, `MitteilungenZentrale.jsx:61-62`) ; le Brett se publie une fois par semaine | les trois Bausteine restent montés (brouillon, fil ouvert gardés, `:14-19`) ; seul l'ordre DOM change |
| Bestätigungen | bande → TEAM ONLINE → « Stand der ganzen Woche » (`BestaetigungsStand.jsx:79-81`) → « WER HAT NICHT BESTÄTIGT » + « Alle erinnern (n) » (`UnbestaetigtBoard.jsx:575-582`) → « Entschieden » (`:783`) → « WHATSAPP-RÜCKMELDUNGEN — VALIDIERUNG EINSATZLEITUNG » (`:838`, « Validieren & übernehmen » / « Verwerfen ») → « PLANUNGS-FÄLLE » (`:866`) | bande (rail collé après défilement, forme stable retenue `richten-nutzer:73`) → « WER HAT NICHT BESTÄTIGT » + « Alle erinnern (n) » → « WHATSAPP-RÜCKMELDUNGEN — VALIDIERUNG » → « Stand der ganzen Woche » → « Entschieden » → « PLANUNGS-FÄLLE » → TEAM ONLINE | le geste du matin d'abord ; la validation attend ma décision ; le Stand est une lecture (« ne calcule rien », `BestaetigungsStand.jsx:7-9`), son « 1/5 » monte en Kennzahl | rien ne disparaît ; le Stand garde ses filtres ; question à Wilfrid (panneau demandé le 23.10, `BestaetigungsStand.jsx:4-5`) |
| WhatsApp | barre « Plan an alle senden · Unbestätigte erinnern · Alle Texte kopieren · TXT » → liste des hommes → aperçu « Text / Bild » | identique ; aperçu ouvert sur « Bild » (clause 100, image du plan, `lesen-wortlaut-doktrin.md:993-1000`) — hypothèse | envoyer, puis vérifier par homme | « Unbestätigte erinnern » reste (même fait que la tuile Bestätigungen, une seule relance, `App.jsx:13068-13070`) |
| Durchführung | volet « Durchführungs-Board / Zeiterfassung » → ABSCHLUSS (`:343`) → WAS ANDERS WAR (`:370`) → WIDERSPRÜCHE (`:402`) → KLÄRUNGEN DES LN-MANAGEMENTS (`:419`) → KLÄRUNGEN DES LOHNBÜROS (`:448`) → DURCHFÜHRUNG DER SCHICHTEN (`:475`) → BEENDETE SCHICHTEN (`:513`) → PRÄSENZ-KONTROLLE — PLAN ⇄ REALITÄT (`:644`) | volet → KLÄRUNGEN DES LN-MANAGEMENTS → KLÄRUNGEN DES LOHNBÜROS (quelqu'un attend une réponse : « Antworten ») → DURCHFÜHRUNG DER SCHICHTEN (le geste du soir, or) → WAS ANDERS WAR → WIDERSPRÜCHE → PRÄSENZ-KONTROLLE → BEENDETE SCHICHTEN → ABSCHLUSS (geste de fin de semaine, en bas) | « le cas NORMAL est “tout le monde était là” » (`DurchfuehrungBoard.jsx:7-9`) : le bouton d'un coup doit être au premier écran ; l'ABSCHLUSS est hebdomadaire | toutes les sections restent, y compris ABSCHLUSS (déplacé en bas) ; le volet Zeiterfassung reste second (clause 226, `App.jsx:5750-5755`) |
| Anträge | « TELEFONISCH GEMELDET — ABSENZ ERFASSEN » (formulaire) → « OFFEN (n) » → autres statuts → Sonstige par type → PAPIERKORB → CHECK-IN-PROTOKOLL | « OFFEN (n) » (Urlaub/Krank, décideur) → Sonstige « offen » (Tausch/Vorschuss) → « TELEFONISCH GEMELDET — ABSENZ ERFASSEN » (formulaire, aussi par un bouton sombre du Kopf) → autres statuts → PAPIERKORB → CHECK-IN-PROTOKOLL | décider ce qui est déposé avant de saisir ; la Krankmeldung du matin est « OFFEN » | le formulaire reste entier, plus bas ; corbeille et protocole en fin |
| Abwesenheiten | volet « Übersicht / Zeiterfassung » → EINSATZ FREIGEBEN → KRANKMELDUNG OHNE AU → « Heute abwesend » + WER FEHLT WANN → MONATSÜBERSICHT | identique | l'ordre suit déjà décision → manque → lecture → mois | rien ne bouge ; la bande TEAM ONLINE descend sous le mois comme ailleurs |
| Showroom | NEUE NACHRICHT → TEAM-FEED → PRIVATE NACHRICHTEN | PRIVATE NACHRICHTEN (ce qui m'est adressé) → TEAM-FEED → NEUE NACHRICHT (le formulaire, atteignable par un bouton dans le Kopf) — hypothèse, aucun compteur « non lu » mesuré ici | lire avant d'écrire | les trois sections restent |

### §5 Le guidage

Le prochain pas vient de la file (`ENTSCHEIDUNG_REGELN`, `entscheidungen.js:235-858` : 33 règles mesurées au `grep regel:`, pas 15) filtrée par `KOMPASS_SCHWERPUNKT` (`kompass.js:148-160`) ; règles qui atterrissent ici : `schicht_unbestaetigt` → `unbest` (`:274-280`), `abwesenheit_offen` → `abwesenheiten` (`:341-347`), `lohn_abrechnung_ungesehen` → `durchfuehrung` (besitzer chefin, `:494-500`). La cloche sait déjà : `bestaetigung_offen` → « Erinnerung senden » → unbest (`notifications/logic.js:290`), `nachricht` → « Antworten » → msgs (`:296`), repli « Öffnen » (`:388`), « Erinnerung » (`:392`) ; `msgs` + `konvId` ouvre LE fil (`App.jsx:4758`).

Compteurs : « n warten » et chaque chip (`warteschlangeZahlen`, `warteschlange.js:334`), « seit 3 Tagen » / « frisch · wartet · lange » (`wartestufe`, `:84-92`), « DRINGEND » (`dringlichkeit`, `:125`), « n/m » par homme (`standProPerson`), « Alle erinnern (n) », « Alle offenen … (n) », pastilles du menu (`gruppenZaehler`, `lib/menue.js:190` : Kommunikation 12, Leistungsnachweise 9 sur les captures).

Enchaînements entre Ressorts : WhatsApp « Plan an alle senden » → Bestätigungen (ancienneté lue dans `state:wa`, `UnbestaetigtBoard.jsx:4-6`) → cloche « Erinnerung senden » ; Antrag Urlaub « Genehmigen » → Abwesenheiten « EINSATZ FREIGEBEN » (`abwesenheit_offen`) → Wochenplan ; Krankmeldung → `AbwesenheitWaechter` 3/7/14 j (`App.jsx:5568`) → « KRANKMELDUNG OHNE AU-BESCHEINIGUNG » ; Durchführung → « KLÄRUNGEN DES LOHNBÜROS » (`DurchfuehrungBoard.jsx:448`) → Lohn-Monat (`lohn_abrechnung_ungesehen`) ; Durchführung → « KLÄRUNGEN DES LN-MANAGEMENTS » (`:419`) ← Leistungsnachweise (Präsenz plan ⇄ réalité, `LnManagementView.jsx:1330`).

« Was heute zählt » (sources mesurées) : 1) `schicht_unbestaetigt` ; 2) Anfragen « warten » et « am dringendsten » (`kopfSatz`) ; 3) `abwesenheit_offen` ; 4) ungelesene Nachrichten ; 5) chefin/teamleiter : `lohn_abrechnung_ungesehen` ; 6) Durchführung offen : nicht an der Szene gemessen (`machbareOffene`).

### §6 Chemins mesurés (Einsatzleiter)

| Tâche | Aujourd'hui | Proposé |
|---|---|---|
| Relancer qui n'a pas bestätigt | Lage → Kommunikation (1) → tuile Bestätigungen (2) → défiler ≈ 780 px (bande + Team online + Stand) → « Alle erinnern » (3) | Lage : carte Nächster Schritt « Erinnern » (1) → « Übernehmen » (2) [P2/P3 retenus] ; ou Kommunikation (1) → Bestätigungen (2) : « Alle erinnern » au premier écran |
| Répondre au plus urgent de la file | Kommunikation (1) → défiler ≈ 700 px → « Öffnen » (2) → « Antworten » (3) | Kommunikation (1) → première ligne au premier écran → « Antworten » (2) |
| Constater la Schicht du soir | Kommunikation (1) → Durchführung (2) → défiler (bande + Team online + Klärungen) → « Alle offenen … » (3) | Kommunikation (1) → Durchführung (2) → le bouton or au premier écran ; depuis la Lage, geste inline « Alle bestätigen » = hypothèse (aucune règle de la file ne porte ce fait) |

Barre du pouce (téléphone, Dispo) : le tiroir avec un groupe « JETZT » (≤ 3) est retenu (`richten-auge:46`) ; pour ce profil : « Erinnern (n) », « Anfrage öffnen », « Schicht bestätigen (n) » — hypothèse ; aucune barre du pouce Dispo dans le code (celle à sept onglets est du Mitarbeiter, `lesen-wortlaut-doktrin.md:113`).

### §7 Ce qui ne bouge pas — questions

Bornes : « le chemin retour doit pouvoir se faire » (12.10, `UnbestaetigtBoard.jsx:508`) ; « le nom bestätigt doit être vert … storniert ne se voit pas bien » (clause 160) ; « ce n'est pas beau du tout cette fenêtre » (Baustellen-Chat / Mitteilungen, clause 149 : un seul défilement, prénoms) ; « on doit pouvoir scrollen ici » (Mitteilungen › Anfragen, clause 152) ; la bande de la Zentrale du 03.11 : pas de repli automatique au défilement (P21 rejeté deux fois). Bancs : `zentralen`, ancres `mitteilungen.filter.*`, `mitteilungen.schlange`, `mitteilungen.faden`, `df-volet-*`, `abw-volet-*`, `bestaetigung.rueck-*`, `df.alle-bestaetigen`, `einsatzleiter-freigabe-decider` (jamais changer une valeur d'ancre, `lesen-modul-schirme.md:475`).

Questions à Wilfrid : (1) image des deux bandes — Bestätigungen avant WhatsApp ? (2) image de Mitteilungen avec TEAM ONLINE sous la liste — le bloc peut-il descendre (il reste entier) ? (3) image de Bestätigungen — « WER HAT NICHT BESTÄTIGT » au-dessus du « Stand der ganzen Woche » que tu as demandé le 23.10 ? (4) image de Durchführung — ABSCHLUSS en bas, le bouton du soir en haut ?

---

## RESSORT 2 — LEISTUNGSNACHWEISE

### §1 Qui travaille ici et quand

Table (`zentralen.js:151-155`) : `eigner: "lnb"`, `einzeln: true` (un seul module → la bande devient les Bereiche du module, `zentraleBand`, `zentralen.js:227-231`), Satz « Ausgabe, Eingang, Prüfung und Zuordnung der Leistungsnachweise. », Glied `ln` « Alle Leistungsnachweise der Woche. ». Menu : `ln` est dans PLANUNG (`App.jsx:3455`), d'où le fil d'Ariane « PLANUNG › Leistungsnachweise › KW 45 » sur d-ln. Profils : lnb (`roles.js:356`, métier `ln`, foyer `ln` `kompass.js:196`), teamleiter, master, chefin, qm ; PAS einsatzleiter ni lohn. La LN-Management voit en plus `msgs` et `showroom` (bande Kommunikation à deux tuiles) et `speicher`.

Rythme : lundi — préparer et envoyer (LNW-Vorbereitung, Sakra-Kanal) ; chaque jour — ce qui revient (Rückgaben, Postfach, « Neue LN von Mitarbeitern ») : prüfen, annehmen, Korrektur anfordern ; fin de semaine — anmahnen, Zuordnung, Rechnungen, Tankbelege, Präsenz ; mois — Sakra-Qualität, Dateien, Verlauf. Les huit règles de son Kompass (`kompass.js:150-152`) : `ln_scan_ohne_zuordnung`, `ln_ruecklauf_zu_pruefen`, `ln_unterschrift_fehlt`, `ln_fehlt`, `ln_zuordnung_abweichung`, `ln_korrektur_angefordert`, `ln_freigabe_ohne_empfaenger`, `ln_abgelehnt` — toutes → `ln` (`entscheidungen.js:255-269, 523-566, 633-639`).

### §2 Les tâches dans l'ordre du travail (LN-Management)

| n° | Quand | Tâche | Écran › Bereich › Reiter › geste | Donnée source | AUJOURD'HUI à cet endroit | Chemin depuis la Lage |
|---|---|---|---|---|---|---|
| 1 | chaque jour | Prüfen ce qui est revenu | Leistungsnachweise › « Eingang & Prüfung » › « Ausgabe · Rückgabe » (seg `ar`) ; Kopf : « n Rückgaben prüfen → » (`LnKopf.jsx:21-22`) ; section « Zurückgemeldete Leistungsnachweise » (`LnManagementView.jsx:1183`, « Öffnen, prüfen und annehmen oder eine Korrektur anfordern ») ; « Neue LN von Mitarbeitern » (`:1189`) | `ar.rueckgabe` status `zurueck` (`:1146`), `lnDossiers`, `lnAusgabeRueckgabe` | d-ln : Kopf y 128-298 (« 4 Schichten ohne LN · 4 Rückgaben zu prüfen · 0/16 Tage komplett », anneau 0 %, or « 4 Rückgaben prüfen → », « Fehlende anmahnen »), KPIs y 312-385 (4 · 16 · 2 · 0/16), Bereiche y 402-505, Reiter y 520-556 (Bereich actif Zuordnung, seg par défaut `zeitraum`, `:132`), deux bandeaux rouges y 573-690, « WOMIT ANFANGEN (5) » y 712, « Neue LN von Mitarbeitern (1) » y 790 : le contenu du Reiter est sous le premier écran | Lage → menu « Leistungsnachweise 9 » (1) → « 4 Rückgaben prüfen → » (2) → ligne → « Annehmen » (3) |
| 2 | chaque jour | Classer un Eingang (quelle, Baustelle, KW) | › « Eingang & Prüfung » › « Postfach » (`LnEingangTafel`, `ModulNavigation` commune, `LnEingangTafel.jsx:14-20`) | `eingangNavigation.js` (lecture pure, « ein Wort je Eingang ») | Sec « 266 LEISTUNGSNACHWEIS-POSTFACH » (`:1287`) | (1) → Bereich Eingang (2) → Postfach (3) |
| 3 | fin de semaine | Réclamer les LN manquants | › « Zuordnung » › « Ohne LN (Zeitraum) » (seg `zeitraum`, Sec « 06 BAUSTELLENBOXEN OHNE LN · KW », `:1248`) › « Fehlende anmahnen » (toolbar `:1241`, Kopf `LnKopf.jsx:38`) ; pastille « k/g Boxen komplett » (`:1242`) | `boxBilanz`, `mgmt.anmahnen()` | Reiter par défaut ; bandeau rouge « n Schicht(en) OHNE Leistungsnachweis … → Ohne LN (Zeitraum) » (`:1154-1158`) dit la même chose que le Kopf | (1) → écran ouvert sur Zeitraum → « Fehlende anmahnen » (2) |
| 4 | fin de semaine | Zuordnen (Baustelle, Leistungszeitraum) | › « Zuordnung » › « LN-Dossier » (`:1558`), « Klassisch » (lecture, `App.jsx:5926-5928`) ; « Nach Tag » (seg `offen`, Sec « 07 BAUSTELLEN OHNE LN/RE · KW » `:1310`, « OFFENE KLÄRUNGEN — SCHICHT BEREITS VOLLSTÄNDIG » `:1320`) | `lnZiel` deep-link avec `unteransicht` (`App.jsx:4754-4755`) | KPIs « Ohne LN · Ohne RE · Zu prüfen » ouvrent TOUS `offen` (`:1192-1194`) | (1) → Bereich Zuordnung (2) → Reiter (3) |
| 5 | lundi | Préparer et envoyer | › « Vorbereitung & Versand » › « LNW-Vorbereitung » (Sec « LNW LEISTUNGSNACHWEIS VORBEREITEN » `:1262`), « Sakra-Kanal » (`:1407`) | `LnwVorbereitung`, `SakraKanal` | Bereich sans compteur (`bereichZahlen` vorbereitung = 0, `lnBereiche.js:50`) | (1) → Vorbereitung (2) → LNW (3) |
| 6 | semaine / mois | Abrechnen | › « Abrechnung & Belege » › « Rechnungen » (RechnungAbgleich + ErloesSchirm `:1380-1382`), « Tankbelege » (« TANKBELEGE OHNE KASTEN — ZUORDNEN » `:1775`, « … PRO BAUSTELLENKASTEN » `:1783`), « Präsenz » (« PRÄSENZ — PLAN ⇄ REALITÄT · KW » `:1330`) | `rgBilanz` (vorschlag + manuell), tankbelege | compteur de Bereich = rechnungen + tankbelege (`lnBereiche.js:50`) : 6 sur d-ln | (1) → Abrechnung (2) → Reiter (3) |
| 7 | mois | Qualité, archive | › « Qualität & Archiv » › « Sakra-Qualität » (`:1414`), « Dateien » (`:1440`), « Verlauf » (`:1511`) | verlauf, dateien | sans compteur | (1) → Archiv (2) → Reiter (3) |

Ordre visuel d'aujourd'hui, fixé par CSS (`styles/lnModul.js:47-50`) : LnKopf (order -5) → `.kpis` (-4) → LnBereiche (-3) → `.plan-toolbar` Reiter (-2) ; puis dans l'ordre du DOM (`LnManagementView.jsx:1146-1244`) : bandeau « OHNE Leistungsnachweis » → bandeau « in ANDEREN Wochen » (`:1161-1167`) → LnPlanLuecken → LnPruefPanel « WOMIT ANFANGEN » (`:1176`) → « Zurückgemeldete Leistungsnachweise » (conditionnel) → « Neue LN von Mitarbeitern » → le contenu du seg. Quatorze Reiter, cinq Bereiche (`lnBereiche.js:13-28`), aucun retiré.

### §3 L'en-tête du Ressort (la scène = les Bereiche)

| Rang | Aujourd'hui | Proposé | Pourquoi |
|---|---|---|---|
| 1 | Eingang & Prüfung | Eingang & Prüfung | chaque jour ; le Kopf y envoie en premier (« Rückgaben prüfen », `LnKopf.jsx:21`) ; quatre des huit règles du Kompass lnb y vivent (`ln_ruecklauf_zu_pruefen`, `ln_unterschrift_fehlt`, `ln_scan_ohne_zuordnung`, `ln_korrektur_angefordert`) |
| 2 | Zuordnung | Zuordnung | `ln_fehlt` (rot, `entscheidungen.js:255-261`), `ln_zuordnung_abweichung` (rot) ; « Fehlende anmahnen » |
| 3 | Vorbereitung & Versand | Vorbereitung & Versand | hebdomadaire ; `ln_freigabe_ohne_empfaenger` |
| 4 | Abrechnung & Belege | Abrechnung & Belege | semaine / mois |
| 5 | Qualität & Archiv | Qualität & Archiv | mois |

L'ordre des cinq tuiles suit déjà la tâche ; ce qui ne la suit pas, c'est l'ATTERRISSAGE : le seg par défaut est `zeitraum` (Bereich 2) alors que le Kopf dit « 4 Rückgaben prüfen » (Bereich 1). Proposé : ouvrir sur le seg que `schritt` désigne (`LnKopf.jsx:20-25` : `ar` si `zuPruefen > 0`, sinon `zeitraum`), et sur `lnZiel.unteransicht` quand un lien l'apporte (`:317`) — rien de nouveau n'est calculé.

Trois Kennzahlen de la scène, mesurées dans le Kopf (`LnKopf.jsx:16-19, 30-33`) : « n Rückgaben zu prüfen » (`ar.rueckgabe` status `zurueck`), « n Schichten ohne LN » (`bilanz.ohneLn`), « k/g Tage komplett » (`bilanz.komplett / bilanz.gesamt`, anneau %). La rangée KPI reste, mais AUD-D08-410 (`LnKopf.jsx:12-18`) a montré trois ensembles sous un mot : Kopf « 4 Rückgaben » ≠ KPI « 2 Zu prüfen » (jours) ; les juges retiennent la définition au survol et « lequel est son chiffre » (`richten-nutzer:51` ; P12/P17 : l'anneau = la pastille du menu, 9, source `gruppenZaehler`).

Satz : celui du Kopf d'aujourd'hui (`LnKopf.jsx:31-33`), mesuré. Geste or de la page : le bouton `ln.kopf-schritt` (« n Rückgaben prüfen → » / « n Baustellen ohne LN bearbeiten »), sombre « Fehlende anmahnen » ; proposé : la porte mène à la LIGNE (P8 retenu), pas seulement au Reiter. Geste or par Bereich : Eingang → « Annehmen » de la première Rückgabe (`LnNachweisListe`, ancre `ln.zurueckgemeldet`) ; Zuordnung → « Fehlende anmahnen » ; Vorbereitung → l'envoi de LNW-Vorbereitung ; Abrechnung → le premier « Vorschlag » de RechnungAbgleich ; Archiv → aucun (lecture).

### §4 Sous l'en-tête

| Zone | AUJOURD'HUI | PROPOSÉ | Pourquoi | Où va chaque chose |
|---|---|---|---|---|
| Sous le Kopf | KPIs → Bereiche → Reiter → 2 bandeaux rouges → LnPlanLuecken → WOMIT ANFANGEN → Zurückgemeldete → Neue LN von Mitarbeitern → contenu du Reiter | Kopf (avec ses deux lignes d'alerte « n Schicht(en) OHNE Leistungsnachweis … » et « … in ANDEREN Wochen », même fait que le Satz) → KPIs → Bereiche → Reiter → contenu du Reiter → blocs transversaux | le Reiter choisi au premier écran (sur d-ln il est sous y 900) | les deux `warn-gross` (role=alert) restent entiers, sous le Satz du Kopf, avec LnPlanLuecken |
| « WOMIT ANFANGEN » (LnPruefPanel, `:1176`) | au-dessus de tout, replié « 5 » | premier bloc de « Eingang & Prüfung », cible du bouton or du Kopf (ancre de sa première ligne) ; replié ailleurs, visible | le guidage §8.1 (`:1169-1173`) | rendu sur tous les Bereiche ; place : en tête de l'Eingang |
| « Zurückgemeldete Leistungsnachweise » (`:1183`), « Neue LN von Mitarbeitern » (`:1189`) | avant le contenu du Reiter, quel que soit le Bereich | dans « Eingang & Prüfung », au-dessus du Reiter « Ausgabe · Rückgabe » ; la tuile Eingang compte zuPruefen + zurück + maAnfragen (`bereichZahlen`, `lnBereiche.js:49-51`, lecture seule) | ce sont des Eingänge | montés ; atteints par la tuile Eingang (1 clic) |
| KPIs (`:1192-1195`) | les trois premiers ouvrent `offen` | « Ohne LN » → `zeitraum` (comme le bandeau), « Ohne RE » → `rechnung`, « Zu prüfen » → `offen`, « Tage komplett » → `offen` ; définition au survol | chaque chiffre mène à sa liste | aucun KPI retiré |
| Reiter de l'Eingang | ar → postfach → offen (`lnBereiche.js:16`) | ar → postfach → offen (inchangé) | prüfen, puis classer, puis lire par jour | — |
| Reiter de la Zuordnung | zeitraum → dossier → klassisch | zeitraum → dossier → klassisch (inchangé) ; « Klassisch » reste la lecture (décision 15, `App.jsx:5920-5922`) | — | — |
| Toolbar | « Fehlende anmahnen » seulement sur `offen`/`zeitraum` (`:1241`) + pastilles « Boxen komplett » / « Tage komplett » | identique ; le Kopf porte déjà le même bouton (`LnKopf.jsx:38`) | — | — |

### §5 Le guidage

Prochain pas : `LnKopf.schritt` (`LnKopf.jsx:20-25`) et les huit règles lnb ; côté Mitarbeiter `ln_abgelehnt` porte « Korrigieren & neu hochladen » (`notifications/logic.js:277-280`). Compteurs : pastille du menu (9), anneau « % Tage komplett », `bereichZahlen`, chip « LN » de la file de Mitteilungen (même source `lnAusgabeRueckgabe`, `MitteilungenZentrale.jsx:38, 92-96`). Enchaînements : Kasten → `lnLeistungOhneNachweis` (`ln_fehlt`) → « Fehlende anmahnen » ; Mitarbeiter « Hochladen » → « Neue LN von Mitarbeitern » / Postfach ; Sakra signe → « Zurückgemeldete » → « Annehmen » ; Präsenz → « KLÄRUNGEN DES LN-MANAGEMENTS » (`DurchfuehrungBoard.jsx:419`) ; Rechnungen → `ErloesSchirm` → Lohn-Monat (`monat_nicht_abschliessbar`, `entscheidungen.js:745-748`). « Was heute zählt » : les huit règles dans l'ordre de `KOMPASS_SCHWERPUNKT.lnb`, puis « Neue LN von Mitarbeitern (n) » (`ar.maAnfragen`), « Rechnungen (n) » (`rgBilanz`).

### §6 Chemins mesurés (LN-Management)

| Tâche | Aujourd'hui | Proposé |
|---|---|---|
| Prüfen une Rückgabe | Lage → « Leistungsnachweise » (1) → « 4 Rückgaben prüfen → » (2, change le seg en `ar`) → défiler sous bandeaux + WOMIT ANFANGEN + Neue LN → ligne → « Annehmen » (3) | (1) → écran ouvert sur Eingang, première ligne au premier écran → « Annehmen » (2) ; depuis la Lage : « Annehmen » inline (P3) → « Übernehmen » (2) |
| Anmahnen les LN manquants | (1) → « Fehlende anmahnen » (2) | identique (déjà ≤ 2) |
| Classer un Eingang du Postfach | (1) → Bereich Eingang (2) → « Postfach » (3) → ligne (4) | (1) → Eingang (2) → Postfach (3) ; ≤ 2 seulement par la Lage (`ln_scan_ohne_zuordnung` + ancre de ligne, `lnZiel.unteransicht`, `App.jsx:4754`) |

Barre du pouce (hypothèse) : « Prüfen (n) », « Anmahnen (n) », « Postfach », loupe ; la forme 390 px du Postfach est celle de `ModulNavigation` (une ligne + Filter-Sheet, `LnEingangTafel.jsx:19-20`).

### §7 Ce qui ne bouge pas — questions

Bornes : clause 270 (« onglets LN sur cinq lignes à 375 px », `lesen-wortlaut-doktrin.md:609`) ; 03.11 « très très beau, très premium … réorganise tous les menus sans rien oublier » (`styles/lnModul.js:32-33` : cinq Bereiche, quatorze Reiter) ; clause 475 « voir le Leistungsnachweis dans toute sa taille » (`DokumentLeser.jsx`) ; 30.10 « bien unterscheiden les Leistungsnachweis reçus … bien classé … système de recherche » (`eingangNavigation.js:5-7`) ; « jamais un zéro inventé » (`laedt`, `LnKopf.jsx:20`). Bancs : `ln-navigation-bleibt-fest` (ancres `ln.bereiche`, `ln.bereich-<id>`, `ln-volet-*`, `ln.kopf-schritt`, `ln.kopf-anmahnen`, `ln.zurueckgemeldet`, `ln.postfach`), digue Wortlaut 444 (jetons seulement dans `lnModul.js`).

Questions à Wilfrid : (1) image de l'écran ouvert sur « Eingang & Prüfung » quand des Rückgaben attendent — d'accord pour que l'atterrissage suive le Kopf plutôt que « Ohne LN (Zeitraum) » toujours ? (2) image des deux bandeaux rouges collés sous le Satz du Kopf — c'est bien la même alerte ? (3) image des quatre KPIs avec leur définition — lequel est TON chiffre pour la pastille « 9 » du menu : Rückgaben, Schichten ohne LN, ou Tage ? (4) image de « Neue LN von Mitarbeitern » et « Zurückgemeldete » rangés dans l'Eingang — tu les retrouves là ?
