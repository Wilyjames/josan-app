# Arbeitsfluss — Koordination, Qualitätsmanagement, Protokoll & Archiv, Verwaltung & System, Mein Konto, app Mitarbeiter

Lecture du code pour la fenêtre « refonte front » (W4, W7, W8, W9, 05.11.2026), groupe `koordination-qm-protokoll-system-konto-ma`. Rien n'est retiré, renommé, fusionné ni caché (n°60) : seuls l'ORDRE et la PLACE changent, et chaque chose existante est nommée avec sa destination. Chaque chiffre est mesuré (code ou capture) ; sinon « nicht gemessen » ou « hypothèse ». L'inventaire des écrans est dans `rapports/lesen-modul-schirme.md` (TeamleiterBereich 1 913 l., 9 titres, 44 boutons ; GfCockpit 8 titres ; patron B sans Kopf ni Bereiche pour Koordination : inventaire [8]-[9], problème [12]) et `rapports/lesen-mitarbeiter-app.md` (MA 557 l., MaPlan 729 l., Profil 16 sections, Anträge 9 tuiles) ; ils ne sont pas refaits.

Sources : `zentralen.js` l.22-201, 253-265 ; `roles.js` l.222-551, 617-672 ; `App.jsx` l.3430-3500 (NAVG), montages l.5683-6132 ; `kompass.js` l.148-200 ; `entscheidungen.js` (33 règles, l.238-843) ; `notifications/logic.js` l.255-300, 374-418 ; les modules du groupe ; quatre captures 1440 × 900 (`d-koord`, `d-qmcockpit`, `d-stamm`, `d-konto`). Convention (ENTSCHEIDUNGEN.md §1.3-1.4) : la scène = Ressortseite (tuiles avec compteurs, trois Kennzahlen, Satz, geste or) ; la Ressort-Leiste de chaque écran porte les mêmes tuiles.

---

## RESSORT 1 — KOORDINATION

### §1 Qui travaille ici et quand

Table (`zentralen.js:108-118`) : `eigner: "teamleiter"`, Satz « Koordination, alle Aufgaben, Ziele und Überwachung an einem Ort. », Glieder : koord, todosall, ziele, ueberwachung, gfcockpit (`leitung`), berichte (`leitung`), todos. NAVG (`App.jsx:3438-3448`) : KOORDINATION, GESCHÄFTSFÜHRUNG (gfcockpit, berichte), MEINE AUFGABEN (todos). La barre ne montre que le Ressort (`menueZentrale`, `zentralen.js:235-243`) ; la bande montre l'ordre des Glieder (d-koord y 250-385, 4 + 3).

| Profil | Glieder visibles | Atterrissage | Rythme mesuré |
|---|---|---|---|
| teamleiter (`roles.js:269`) | koord, todosall, ziele, ueberwachung, todos | Lage (`roles.js:671`), métier `koord` (`:620` ; `KOMPASS_HEIMAT`, `kompass.js:197`) | jour : radar, Anfragen, Tagesziele ; semaine : Wochenziele, Berichte ; Kompass `kompass.js:167-168` |
| chefin (`:223`), master (`:222`) | les 7 | Lage, métier `gfcockpit` (`:619`) ; foyer `gfcockpit` (`kompass.js:198-199`) | matin : Digest, Berichte (`bericht_kritisch`, `entscheidungen.js:462-465`) ; Kompass `kompass.js:161-162` |
| einsatzleiter (`:279`) | todosall, todos | Lage, métier `cockpit` | « Seulement attribuer des tâches » (QCM C5) |
| qm (`:540-551`) | les 7, lesend | Lage, métier `qmcockpit` | 27.10 : « QM sieht ALLE Menüs, nur lesend » |
| autres | todos (bande : Ersatz Protokoll, `zentralen.js:205-213`) | Lage | Mein Arbeitstag, Fristen, Bericht an die Leitung |

Le Teamleiter attend : ce qui bloque (radar), « Anfragen beantwortet ? » (`TeamleiterBereich.jsx:447-451`), « qui n'a pas réagi à ma tâche » (`:1695` ; sentinelle `KoordinationWaechter`, `App.jsx:5577`). La Chefin : la Gesamtlage en argent (`GfCockpit.jsx:509-535`) et ce qu'elle doit trancher (Digest).

### §2 Les tâches dans l'ordre du travail

| n° | Quand | Tâche | Écran › Bereich › geste | Source | AUJOURD'HUI | Chemin depuis la Lage |
|---|---|---|---|---|---|---|
| 1 | matin | Ouvrir ce qui bloque | Koordination › « ESKALATIONEN & RADAR (n) » › « Öffnen », « Alle Entscheidungen » (`TeamleiterBereich.jsx:458-466`) | `radarSicht` (`sichten.js`), monde `useKennzahlen` (`:101-130`) | d-koord : bande y 128-416, LAGE HEUTE y 440-700, radar y 745, premier « Öffnen » y 848 (94 %) | (1) → défiler → Öffnen (2) |
| 2 | matin | Anfragen répondues ? | Koordination › LAGE HEUTE › « Nicht alle Anfragen beantwortet: n Kraftstoff · n LN offen » (`:447-451`) | `kz.kraftstoffOffen`, `kz.lnOffen` | y 660, sans bouton | (1) → lire ; agir : radar (2) |
| 3 | plusieurs fois / jour | Donner une tâche | Alle Aufgaben › « + Aufgabe zuweisen » (`:1012-1022`, formulaire `:523`) | `ko.todoSpeichern` | sur koord le bouton ROUTE vers todosall (`:425-428`, y 464) | (1) → bouton (2, change d'écran) → Speichern (3) |
| 4 | Frist proposée | Accepter l'organisation | Überwachung › « ÜBERWACHUNG — ZUGEWIESENE AUFGABEN (n) » › « Organisation akzeptieren » (`:1695`, `:1731`) | `ORG_STATUS` (`logic.js:86`) | 2e section, sous la table ALLE ABTEILUNGEN (`:1597`) | (1) → (2) → défiler → bouton (3) |
| 5 | jour / lundi | Ziele | Ziele › « + Ziel anlegen » (`:1381`), « TAGESZIELE HEUTE » (`:1412`), « WOCHENZIELE » (`:1415`), « WEITERE OFFENE ZIELE (ANDERER ZEITRAUM) » (`:1419`) | `ko.ziele` | formulaire (`:1388-1406`) avant les listes | (1) → (2) → geste (3) |
| 6 | matin (Chefin) | Trancher | Zahlen-Cockpit › « Kompass » (`GfCockpit.jsx:500`) › « MORGEN-DIGEST (n) » › « Öffnen » (`:545-612`) | `digestSicht`, `kompassFuerProfil` (`kompass.js:388`) | Digest en 3e position (§4) | (1) → (2) → défiler → Öffnen (3) |
| 7 | rapport reçu | Lire un Bericht | Berichte › « BERICHTE DER ABTEILUNGEN (n) » › « Lesen » (`GfCockpit.jsx:922-938`) › « ALLE BERICHTE » (`:948-995`) › « ARCHIV » (`:1009-1031`) ; Teamleiter : `BerichteBlock` dans koord (`TeamleiterBereich.jsx:297-345`, monté `:492`) | `ko.berichte`, `BERICHT_ZIEL` (`logic.js:1488`) | lecture en tête ; Teamleiter : 3e section | (1) → (2) → carte (3) ; Teamleiter (1) → défiler (2) |
| 8 | soir (tous) | Mes tâches, rendre compte | Meine Aufgaben › `AufgabePanel` (`App.jsx:6122`) puis `TodoEcke` (`:6126`) : « + Aufgabe » (`TodoEcke.jsx:833`), « SYSTEM-VORSCHLÄGE » › « Übernehmen » (`:886-906`), « BERICHT AN DIE LEITUNG » › « Senden » (`:153`, `:303`) | `td.meine`, `vorschlaegeFuer` | deux composants sur le même magasin (`App.jsx:6118-6121`) ; ordre en §4 | (1) → (2) |

### §3 L'en-tête du Ressort (la scène)

| Rang | Aujourd'hui (`zentralen.js:111-117`) | Proposé | Pourquoi |
|---|---|---|---|
| 1 | Koordination | Koordination | poste du matin (tâches 1, 2, 7) |
| 2 | Alle Aufgaben | Alle Aufgaben | geste le plus fréquent ; cible de `aufgabe_ueberfaellig`, `aufgabe_blockiert` (`entscheidungen.js:306-309`, `:472-475`) |
| 3 | Ziele | Überwachung | tâche 4 attend une réponse |
| 4 | Überwachung | Ziele | jour/semaine, rarement bloquant |
| 5 | Zahlen-Cockpit | Zahlen-Cockpit | tuile 1 de la Chefin : hypothèse d'ordre par profil (la scène met en premier `KOMPASS_HEIMAT[profil]`, `kompass.js:196-200`, les Glieder restent écrits une fois) |
| 6 | Berichte | Berichte | lecture à la demande |
| 7 | Meine Aufgaben | Meine Aufgaben | fin de journée |

Kennzahlen (mesurées) : 1. « Eskalationen » = `radar.gesamt` (capture 19) + « n nicht gemessen » (`radar.stumm`) ; 2. « Aufgaben offen · überfällig » = `tz.offen` / `tz.ueberfaellig` (`:441-444`, 7 · 1) ; 3. « Ziele heute » = `zTag.erreicht/gesamt` (`:437-438`) — Chefin : « Gewinn » = `k.gewinn` (`GfCockpit.jsx:527`), « nicht gemessen » si `geldStumm` (`:514`). Satz inchangé. Geste or de la page : « + Aufgabe zuweisen » (seul geste de création, déjà routé `:425-428`). Par écran : Koordination « Öffnen » du premier fait ; Alle Aufgaben « + Aufgabe zuweisen » ; Ziele « + Ziel anlegen » ; Überwachung « Organisation akzeptieren » ; Zahlen-Cockpit « Öffnen » du Digest ; Berichte « Lesen » du premier non lu ; Meine Aufgaben « + Aufgabe » (ou « Übernehmen » si la liste est vide : hypothèse).

### §4 Sous l'en-tête, écran par écran

| Écran | AUJOURD'HUI | PROPOSÉ | Pourquoi | Où va l'existant |
|---|---|---|---|---|
| Koordination | 1 LAGE HEUTE (phrase « Läuft alles reibungslos? … », 4 tuiles, warnrow) `:423-453` · 2 RADAR `:458` · 3 BERICHTE + ARCHIV `:297, :345` | 1 RADAR · 2 LAGE HEUTE (warnrow + 4 tuiles en ligne) · 3 BERICHTE · 4 ARCHIV replié | premier « Öffnen » à y 848 | phrase en sous-titre ; « + Aufgabe zuweisen » dans le Kopf ; « Alle Entscheidungen » dans le sec-act |
| Alle Aufgaben | 1 tête + Kalender/Liste `:1017` · 2 KPI-filtres offen/überfällig/kritisch/erledigt `:514-517` · 3 neuf filtres `:1049-1085` · 4 liste par Abteilung · 5 « AUFGABEN AM … » `:1103` | 1 « + Aufgabe zuweisen » (or), formulaire EN PLACE · 2 KPI-filtres (« überfällig » posé si n > 0 : hypothèse) · 3 liste, vue Liste · 4 neuf filtres derrière « Filter (n aktiv) » · 5 AUFGABEN AM | donner, puis voir le retard | `startRolle` (`App.jsx:6076`, `:1783-1791`) devient chip « Abteilung: … » |
| Ziele | tête · formulaire · TAGESZIELE · WOCHENZIELE · WEITERE | inchangé ; formulaire fermé après « Speichern » | déjà jour → semaine | — |
| Überwachung | 1 ALLE ABTEILUNGEN `:1597-1690` · 2 ZUGEWIESENE AUFGABEN `:1695-1731` | 1 ZUGEWIESENE (vorgeschlagen, überfällig, en cours) · 2 ALLE ABTEILUNGEN | tâche 4 attend | « Fakten dieser Abteilung » (`:1612-1620`) et le repli (`:1640`) restent |
| Zahlen-Cockpit | Kompass `:500` · GESAMTLAGE `:509` · DIGEST `:545` · DASHBOARDS JE ABTEILUNG `:628` (8 Kacheln `logic.js:1690-1779`) · MITARBEITER-DASHBOARD `:685` · AUFGABE ZUWEISEN `:388-413`, monté `:728` | Kompass · DIGEST · GESAMTLAGE (montants = Kennzahlen) · AUFGABE ZUWEISEN · DASHBOARDS · MITARBEITER-DASHBOARD | décider avant de lire ; le geste est dernier | les Kacheln gardent `kachelRegel`, « Öffnen » |
| Berichte | non lus · ALLE · ARCHIV | inchangé | — | — |
| Meine Aufgaben | 1 `AufgabePanel` (« Aufgaben », filtres) · 2 `TodoEcke` : Kalender/Liste (`:829-831`), segments « Meine Aufgaben · Mein Arbeitstag · Fristen » (`:839-845`), calendrier, SYSTEM-VORSCHLÄGE, `MeineZiele` (`:927`), BERICHT AN DIE LEITUNG, zones « AUFGABEN AM … » (`:954-964`) | 1 segments « Mein Arbeitstag (n) · Fristen (n) · Meine Aufgaben (n) » (Wortlaut 18.07, `:836-838`) · 2 zone du jour + « + Aufgabe » · 3 SYSTEM-VORSCHLÄGE · 4 `AufgabePanel` replié « Alle meine Aufgaben » · 5 Kalender au bouton · 6 MeineZiele · 7 BERICHT | ma journée, les propositions, rendre compte | les deux composants restent montés ; ordre DOM par prop `ordnung` (hypothèse) ; Josan en pied (556) |

### §5 Le guidage

- File unique : `entscheidungenFuer` (`entscheidungen.js:1313`), tournée en radar / digest / Abteilung (`sichten.js`), rang `entscheidungRang` (`:1066`), tête `KOMPASS_SCHWERPUNKT` (`kompass.js:148-189`). Besitzer teamleiter : `schicht_problem` → plan, `aufgabe_ueberfaellig` / `aufgabe_blockiert` → todosall (`:306-309`, `:472-475`), `dokument_auffaelligkeit` → datencenter (`:840-843`) ; chefin : `bericht_kritisch` → berichte, `lohn_abrechnung_ungesehen` → durchfuehrung (`:494-497`). Chaque entrée porte `ziel` + `anker` (`zielMitAnker`) : la carte mène à la LIGNE (esquisse P8, gardée).
- Cloche : `aktionenFuer` (`notifications/logic.js:374-418`) : « Öffnen », « Zur Kenntnis genommen » (kritisch), « Erinnerung » ; aucune entrée `aufgabe_*` dans le registre typé (`:257-300`) : l'escalade (`KoordinationWaechter`) arrive avec « Öffnen » seul ; « Organisation akzeptieren » depuis la cloche : nicht gemessen.
- Compteurs : pastille du Ressort = `zaehlerFuerMenue` (`entscheidungen.js:1349`, `App.jsx:5314`) ; `radar.gesamt` ; `tz.ueberfaellig` rouge (`:443`) ; chips `statusInfo` (`logic.js:89`).
- Enchaînements : Überwachung → Alle Aufgaben filtré (`onAbteilung`, `:1478-1492`) ; `ln_fehlt` → Leistungsnachweise ; `kraftstoff_offen` → Kraftstoff ; warnrow Anfragen → sans porte ; « BERICHT AN DIE LEITUNG » → Berichte / koord (`BERICHT_ZIEL`) ; « Delegieren » (Entscheidungen) → todos (`uebernahmeAufgabe`, `:1392`).
- « Was heute zählt » : (1) trois faits du radar, « Öffnen » ; (2) « n Organisationen warten auf dein OK » (`vorgeschlagen`) ; (3) « Anfragen: n Kraftstoff · n LN offen » ; (4) « Ziele heute e/g » ; (5) « n Berichte ungelesen » (champ : hypothèse). Chefin : Digest, Berichte, Gewinn / nicht gemessen.

### §6 Chemins mesurés (Teamleiter)

| Tâche | Aujourd'hui | Proposé |
|---|---|---|
| Premier fait bloquant | (1) → défiler y 848 → Öffnen (2) | (1) → Öffnen au premier écran (2) ; page du Ressort › « Was heute zählt » (1) |
| Donner une tâche | (1) → bouton (2, écran) → Speichern (3) | page du Ressort › or (1) → Speichern (2) |
| Accepter une organisation | (1) → Überwachung (2) → défiler → bouton (3) | (1) → (2) → premier bouton (3) ; « Was heute zählt » (2) |

Barre du pouce : Teamleiter — Lage · Koordination · Mitteilungen · Alle Aufgaben · Mehr ; Chefin — Lage · Zahlen-Cockpit · Mitteilungen · Entscheidungen · Mehr (règle ENTSCHEIDUNGEN §1.6).

### §7 Ce qui ne doit pas bouger ; questions

Wortlaut 18.07 §2.7 (`App.jsx:3446-3448`) : coin todo de chaque profil, calendrier, journée + Fristen. D4 clause 219 (`sichten.js:1-13`) : radar et Digest = vues de la même file, aucune carte du Zahlen-Cockpit recopiée. Wortlaut #22 (`TeamleiterBereich.jsx:1572`) : Überwachung complète. 04.09 : Bericht cliquable (`logic.js:1490`). QCM C5. Bancs `koordination/__tests__` (mêmes ids dans les trois vues), `KOORD_ROLLEN` (`logic.js:40`). Questions (d-koord) : Q-K1 « Le radar passe-t-il au-dessus de LAGE HEUTE ? » Q-K2 « Scène de la Chefin commençant par Zahlen-Cockpit (ordre par profil) ? » Q-K3 « Dans Meine Aufgaben, le panneau à filtres sous la journée ? »

---

## RESSORT 2 — QUALITÄTSMANAGEMENT

### §1 Qui travaille ici et quand

Table (`zentralen.js:134-141`) : `eigner: "qm"`, Satz « QM-Übersicht, Abweichungen und Maßnahmen, Audit-Mappe. », Glieder qmcockpit, abweichungen, auditmappe ; NAVG QUALITÄT (`App.jsx:3484`) même ordre.

| Profil | Glieder | Atterrissage | Rythme |
|---|---|---|---|
| qm (`roles.js:540`) | les 3 ; écrit `nachfassen`, `qm_freigabe`, Audit-Mappe (`roles.js:1608`) | Lage, métier `qmcockpit` (`:647`, QCM C9) | jour : Nachfassen, Abweichungen ; semaine : Wirksamkeit ; avant audit : Mappe. Kompass `nk_wirksamkeit_offen`, `nk_frist_ueberschritten`, `pflicht_vor_einsatz`, `nachweis_laeuft_ab`, `einweisung_fehlt` (`kompass.js:187-188`) |
| master, chefin | les 3 | — | la Chefin tranche `nk_*` (`kompass.js:161-162`) |
| teamleiter | abweichungen (`STATS_BASE`, `:197`) ; `qm_freigabe` | — | signale |
| tous (`STATS_BASE`) | abweichungen (registre entier seulement pour `nichtkonformitaet`, `nkSichtbarFuer`, `roles.js:181-186`) | — | voir ce qu'il a signalé |

Le QM attend : « où en suis-je dans mes six Räume et trois phases » (infobulle `QmUebersicht.jsx:334`), « quelle Wirksamkeit prüfen » (filtre `NkRegister.jsx:90-91`), « qui n'a pas répondu » (Nachfassen `:164-219`, Nachfassen Urlaub `:282-320`).

### §2 Les tâches

| n° | Quand | Tâche | Écran › Bereich › geste | Source | AUJOURD'HUI | Chemin |
|---|---|---|---|---|---|---|
| 1 | matin | Lire la file par phase | QM-Übersicht › « Vor der Baustelle · Auf der Baustelle · Nach der Baustelle » › « Öffnen » (`:377-410`, `:71`) | `qmLage` (`qmLage.js:185`), `QM_PHASEN` (`:153-167`) | d-qmcockpit : bande y 128-351, « 48 offen · 8 nicht gemessen » y 382, trois phases y 415-680 (33 / 5 / 10, « Öffnen » dans chaque), six Räume y 690+ | (1) → Öffnen (2) |
| 2 | matin | Relancer qui n'a pas répondu | QM-Übersicht › « Nachfassen » › bouton par Anfrage (`:164-219`) ; « Nachfassen Urlaub » (`:282-320`) | `nachfassen.js` ; droit [master, chefin, qm] | en BAS, après Räume, « ohne Phase » (`:411`), « außerhalb » (`:484`), « ungeordnet » (`:495`) | (1) → défiler loin → bouton (2) |
| 3 | semaine | Faire avancer un dossier | Abweichungen & Maßnahmen › filtre « Offen · Wirksamkeit offen · Nicht wirksam · Geschlossen · Alle » (`NkRegister.jsx:86-95`, `:229-240`) › « Bewerten » (stark), « Sofortmaßnahme », « Ursachen festhalten », « Erklärung anfordern », « Maßnahme hinzufügen », « Wirksamkeit prüfen » (stark), « Dossier schließen » / « Wieder öffnen » (`:454-517`) | `nkStatus`, `nkFehlendeSchritte` | tête + infobulle six étapes (`:221-226`), filtre, « Abweichung erfassen » (`:248`), dossiers | (1) → Abweichungen (2) → geste (3) |
| 4 | à la découverte | Saisir un écart | « Abweichung erfassen » (`:248`) ; MA : `MaAbweichungMelden` (`App.jsx:19992`) | `nkGeste.js` | tête | (1) → (2) → (3) |
| 5 | avant audit | Préparer la Mappe | Audit-Mappe › Wahl / anlegen (`AuditMappe.jsx:335-355`) › « 1 Umfang » (« ziehen » `:391-429`) › « 2 Nachweiskette » (`:438-472`) › « 3 Lücken » (`:495-501`) › « 4 Nachweis-Paket » (« Datencenter » `:510-522`) | `mappeQuellen.js:127, :204` | déjà numéroté 1 → 4 | (1) → Mappe (2) → section (3) |

### §3 L'en-tête

Tuiles : QM-Übersicht · Abweichungen & Maßnahmen · Audit-Mappe, inchangé (matin, puis les deux règles du QM `entscheidungen.js:803-814`, puis saisonnier). Kennzahlen : 1. « offen » = `lage.offen` (`:340`, 48) + « nicht gemessen » = `lage.stumm` (8) ; 2. « Wirksamkeit offen » = `z["wirksamkeit"]` (`NkRegister.jsx:159-160`) ; 3. « Lücken der Mappe » = liste `auditmappe.luecken` (`:495-501`), nicht gemessen sans Mappe. Satz inchangé. Geste or de la page : « Öffnen » du premier fait de « Vor der Baustelle » (« noch vermeidbar », `qmLage.js:155-156`). Par écran : QM-Übersicht « Öffnen » ; Abweichungen « Abweichung erfassen » et, par dossier, le geste `stark` de l'étape manquante ; Audit-Mappe « ziehen » (`:429`) sinon « Datencenter ».

### §4 Sous l'en-tête

| Écran | AUJOURD'HUI | PROPOSÉ | Pourquoi | Où va l'existant |
|---|---|---|---|---|
| QM-Übersicht | 1 Kopf (`:330-345`) · 2 phases `:377` · 3 ohne Phase `:411` · 4 Räume `:420` · 5 außerhalb `:484` · 6 ungeordnet `:495` · 7 Nachfassen `:164` · 8 Nachfassen Urlaub `:282` | 1 Kopf (ses nombres = Kennzahlen) · 2 Nachfassen + Nachfassen Urlaub côte à côte (seul geste d'ÉCRITURE) · 3 phases · 4 Räume · 5 ohne Phase · 6 außerhalb · 7 ungeordnet | tâche 2 est un geste, le reste lecture ; geste en fin de page (px : hors capture) | ancres `qm.*` inchangées |
| Abweichungen | Kopf · filtres (Offen `:139`) · erfassen · refus `:259` · liste | inchangé ; filtre par défaut « Wirksamkeit offen » si > 0 pour qm (hypothèse : tête de Kompass) ; par dossier, geste `stark` premier, les autres en liens texte sur la ligne (juge Inhaber : pas de menu « … ») | tâche 3 | — |
| Audit-Mappe | Kopf · anlegen/zurück · 1-2-3-4 | inchangé ; « 3 Lücken » porte son compte | ordre = travail | — |

### §5 Le guidage

Règles QM `nk_wirksamkeit_offen`, `nk_frist_ueberschritten` (`:803-814`) ; `QM_ZIEL` / `QM_ZIEL_FILE` (`:277, :301, :333, :599`) redirigent vers sa vue `schicht_unbestaetigt`, `ma_nicht_planbar`, `kontrolle_offen`, `pflicht_vor_einsatz`. `qmLage` classe par `QM_RAEUME[].regeln` (`qmLage.js:34-80`) et `phaseVonRegel` (`:170`). Compteurs : `lage.offen/stumm`, `p.offen`, `r.offen`, `z[f.code]` ; `nk.fehlt` (`NkRegister.jsx:387-392`) nomme la prochaine étape du dossier. Enchaînements : Öffnen → écran propriétaire (`onGehZu`, `App.jsx:5709`) ; « Erklärung anfordern » → MA Anträge › `MaNkErklaerungen` (`App.jsx:20043`) ; Paket → Datencenter ; MA Heute › Abweichung melden → Abweichungen. « Was heute zählt » : (1) faits « Vor der Baustelle » (`p.offen`), (2) « n Anfragen ohne Antwort — nachfassen », (3) « n Wirksamkeiten zu prüfen », (4) « Mappe: n Lücken ».

### §6 Chemins mesurés (QM)

| Tâche | Aujourd'hui | Proposé |
|---|---|---|
| Premier fait | (1) → Öffnen (2) | idem ; page du Ressort (1) |
| Nachfassen | (1) → fin de page → bouton (2) | (1) → premier écran (2) |
| Wirksamkeit prüfen | (1) → Abweichungen (2) → filtre (3) → geste (4) | (1) → (2, filtre posé) → geste (3) |

Barre du pouce (qm) : Lage · QM-Übersicht · Mitteilungen · Abweichungen · Mehr.

### §7 Ne pas bouger ; question

27.10 QM lesend (`roles.js:540-551`, `App.jsx:5945`) ; clause 287 / QCM C9 (`roles.js:636-647`) ; QM3 Übersicht en tête (`App.jsx:3481-3484`) ; clause 396 Mappe en fin ; §0 bis 21 h 05 Nachfassen seul geste (`roles.js:1608`) ; 04.11 pleine largeur, défilement de page (`breiteFein.js`, `scrollFein.js`) ; bancs `audit/__tests__`. Q-Q1 (d-qmcockpit) : « Nachfassen sous le Kopf, avant les phases ? »

---

## RESSORT 3 — PROTOKOLL & ARCHIV

### §1 Qui travaille ici et quand

Table (`zentralen.js:83-90`) : `eigner: "teamleiter"`, Satz « Die Dokumentation jeder Abteilung und der Verlauf: wer hat was getan. », Glieder dokumentation, verlauf, berichte (`ersatz`), todos (`ersatz`) ; NAVG PROTOKOLL (`App.jsx:3485`) dokumentation, verlauf. Les `ersatz` ne s'affichent que si le profil ne voit pas deux Glieder de Koordination (`zentraleVon`, `:205-213`). teamleiter, chefin, master : dokumentation, verlauf (Verlauf quotidien, n°99 ; Dokumentation semaine/mois/an, `PERIODEN` `dokumentation/logic.js:85`) ; qm lesend ; tous les autres (`STATS_BASE`) : dokumentation + todos, et un Verlauf propre sous Stammdaten (`EIGENE_VERLAUF_DOMAENEN`, `App.jsx:6029-6030`).

### §2 Les tâches

| n° | Quand | Tâche | Écran › geste | Source | AUJOURD'HUI | Chemin |
|---|---|---|---|---|---|---|
| 1 | jour | Qui a fait quoi ; corriger | Verlauf › « VERLAUF — WER HAT WAS GETAN » › filtres Bereich / Person / Zeitraum (Tag · Woche (KW) · Monat · Jahr · alles) / Suche / Archiv (`VerlaufView.jsx:442-488`) › « richtigstellen » (Teamleiter `:627-643`) ; « CSV » (`:417`), « mehr » (`:661`) | `verlauf/repository.js`, `aktionen.js` | tête, filtres, corps | Protokoll (1 : atterrit sur Dokumentation) → Verlauf (2) → filtre (3) |
| 2 | fin de période | Produire la documentation | Dokumentation › « DOKUMENTATION DER ABTEILUNG » › pas 1 « Auswahl: Abteilung · Zeitraum · Datum · Fokus » · 2 « Vorschau: Inhalt anzeigen » · 3 « Als PDF herunterladen · Senden » (`DokumentationBereich.jsx:279-287`) ; « Inhalt anzeigen » (`:364`), PDF/Senden (`:409-424`), archive (`:433`) ; einsatzleitung « Schwellen speichern » (`:356`) | `ABTEILUNGEN` (`logic.js:224-273`), `buchZuDokument` (`buch.js:126`) | déjà un pas-à-pas numéroté | (1) → trois pas |

### §3 L'en-tête

Tuiles proposées : Verlauf · Dokumentation (aujourd'hui l'inverse) · Berichte, Meine Aufgaben (ersatz, inchangés) : quotidien avant périodique. Kennzahlen : 1. « Vorgänge heute » = entrées pour `fPeriode = "tag"` (`zaehler.js`, `VerlaufView.jsx:523`) ; 2. « Dokumente im Archiv » = `archiv.length` (`DokumentationBereich.jsx:231`) ; 3. « Korrekturen » : nicht gemessen. Satz inchangé. Geste or de la page : « Verlauf heute öffnen » ; Verlauf : aucun or (lecture ; « CSV » est un export) ; Dokumentation : « Inhalt anzeigen », puis « Als PDF herunterladen » quand `freigegeben`.

### §4 Sous l'en-tête

| Écran | AUJOURD'HUI | PROPOSÉ | Pourquoi |
|---|---|---|---|
| Verlauf | tête + CSV · filtres · corps · mehr | inchangé ; Tag par défaut (déjà `:455`) ; filtres collants (442/457) | tâche 1 |
| Dokumentation | Sec + pas 1-2-3 · Auswahl · meta · Schwellen (einsatzleitung) · action · Vorschau · PDF/Senden · Archiv | inchangé ; « Schwellen » descend sous l'archive (hypothèse de place, rien retiré) | déjà guidé |

### §5 Le guidage

Aucune des 33 règles ne vise `verlauf` ni `dokumentation` ; `beifahrer.js` ne vise pas `todos` (esquisse l.16) : la bande Josan n'y dit que « Lage öffnen ». Guidage interne : `dok-schritt on/done`, période par défaut. « Was heute zählt » : (1) « n Vorgänge heute », (2) « Letzte Dokumentation: Abteilung · Zeitraum », (3) nicht gemessen.

### §6 Chemins mesurés

| Tâche | Aujourd'hui | Proposé |
|---|---|---|
| Verlauf du jour | (1 : Dokumentation) → Verlauf (2) | tuile 1 (1) |
| Documentation du mois | (1) → Auswahl → anzeigen (2) → PDF (3) | identique |
| Corriger une trace | (1) → Verlauf (2) → richtigstellen (3) → Eintragen (4) | (1) → ligne (2) → Eintragen (3) |

Barre du pouce : « Mehr ».

### §7 Ne pas bouger ; question

n°99 (trois profils, `App.jsx:3474-3476`) ; 11.09 (Dokumentation pour chaque Abteilung) ; 05.11 doktrin [148] « Material › Verlauf … storniert ne se voit pas bien » (forme, pas ordre). Q-P1 : « Verlauf devant Dokumentation dans la bande ? »

---

## RESSORT 4 — VERWALTUNG & SYSTEM

### §1 Qui travaille ici et quand

Table (`zentralen.js:176-183`) : `eigner: "master"`, Satz « Stammdaten, Speicher und der Zustand des Systems. », Glieder stamm, speicher, diagnose ; NAVG VERWALTUNG (`App.jsx:3472`) speicher, stamm ; SYSTEM (`:3486`) diagnose. master : les 3 (embauche, droits, saturation, panne) ; chefin : stamm, speicher ; teamleiter (`:269`), verwaltung (`:339`), einsatzleiter (`:279`, lecture) : stamm (Mitarbeiter, Nachweise, Betriebsregeln `darfBetriebsregeln` `roles.js:1754`) ; lnb (`:356`) : speicher ; qm : les 3 lesend (`App.jsx:5945`).

### §2 Les tâches (master / verwaltung)

| n° | Quand | Tâche | Écran › section › geste | AUJOURD'HUI | Chemin |
|---|---|---|---|---|---|
| 1 | embauche | Compléter un Mitarbeiter | Stammdaten › Sprungleiste « Mitarbeiter · Nachweise · Kunden · Baustellen-Adressen · Funktionen · Regeln · Parameter · Rechte · Excel » (`stammSchirm.js:25-36`) › « MITARBEITER (n) » › suche, « + Mitarbeiter », `FicheLueckenHinweis` « n / n aktive Mitarbeiter-Fichen unvollständig — Pflichtangaben fehlen » (`App.jsx:19280-19308`) | d-stamm : bande y 128-351, Sprungleiste y 372, MITARBEITER y 447, suche y 515, « + Mitarbeiter » y 561, Hinweis y 606, « BÜRO-PERSONAL (0) » y 665 avec l'or sur « + Büro-Mitarbeiter » ; `STAMM_ORDNUNG` (`stammSchirm.js:17-21`) : Mitarbeiter -10, Demo 100, 17 sections dans l'ordre du source (`App.jsx:18931-19477`, §4) | (1) → ligne (2) |
| 2 | droit (master) | Régler un droit | « Rechte » › « SCHREIBRECHTE — WER DARF IN WELCHEM BEREICH SCHREIBEN » (`:19257`), « ALLE RECHTE — LESEN, SCHREIBEN, MENÜS, SONDERRECHTE » (`:19279`, `RechteMatrix.jsx`, `ModuleJeProfil.jsx`) | 13e-14e sections | (1) → Rechte (2) → case (3) |
| 3 | saturation | Libérer | Speicher › « SPEICHER-ÜBERSICHT » (Kpi `App.jsx:14931-14938`) › « freigeben » (`:14962-14965`) › « WARTUNG · CACHE & UPLOADS » (`:14969`) | ordre = tâche | (1) → (2) → (3) |
| 4 | panne (master) | Diagnostiquer | System-Health › « System-Health / Diagnose » (« neu prüfen », `DiagnoseView.jsx:1138-1156`) › « FEHLER & BUGS » `:1161` › « WARNUNGEN ALLER BEREICHE » `:1184` › « ZUSAMMENFASSUNG FEHLER-JOURNAL » `:1313` › `SystemLupe` `:1343` › `GateSweepTafel` `:1354` › « DATENSICHERUNG & WIEDERHERSTELLUNG » `:1357` › « ADMINISTRATOR — DASHBOARDS ZURÜCKSETZEN » `:1494` | AVANT tout : « MASTER-SCHALTER » / « Werksreset ausführen » (`:1088-1136`) | (1) → (2) |

### §3 L'en-tête

Tuiles : Stammdaten · Speicher · System-Health, inchangé. Kennzahlen : 1. « Fichen unvollständig » (`ficheLuecken.js`, capture 5 / 5) ; 2. « Speicher belegt » = `sizes.__tot` (`App.jsx:14933`) ou `speicher.prozent` (`DiagnoseView.jsx:1153`) ; 3. « Fehler · Warnungen » = `nurFehler.length`, `stufen.warn` (`:1151-1153`), nicht gemessen hors master. Satz inchangé. Geste or de la page : « + Mitarbeiter » ; Speicher « freigeben » de la plus grosse famille ; System-Health « neu prüfen ».

### §4 Sous l'en-tête

| Écran | AUJOURD'HUI | PROPOSÉ | Pourquoi | Où va l'existant |
|---|---|---|---|---|
| Stammdaten | Sprungleiste · MITARBEITER (suche, + Mitarbeiter, Hinweis, BÜRO-PERSONAL, table) · EXCEL · PARAMETER · SOZIALE MEDIEN · PAUSENREGEL · FUNKTIONEN · DOPPELFUNKTIONEN · KOMBINATIONEN · KUNDEN · BAUSTELLEN-ADRESSEN · NACHWEISE — SPERRREGEL · VORSCHAU — HORIZONT · SCHREIBRECHTE · ALLE RECHTE · Funktion einordnen · DISPOSITION-ZUGÄNGE · NACHWEISE & ZERTIFIKATE · PSA & SICHERHEIT · DEMO | Sprungleiste collante · MITARBEITER avec « + Mitarbeiter » et Hinweis AVANT « BÜRO-PERSONAL (0) » · NACHWEISE & ZERTIFIKATE · Funktion einordnen · KUNDEN · BAUSTELLEN-ADRESSEN · FUNKTIONEN / DOPPELFUNKTIONEN / KOMBINATIONEN · PAUSENREGEL · SPERRREGEL · VORSCHAU · PARAMETER · SOZIALE MEDIEN · PSA · SCHREIBRECHTE · ALLE RECHTE · DISPOSITION-ZUGÄNGE · EXCEL · DEMO | suivre la Sprungleiste (19-M2, `stammSchirm.js:4-6`) que `STAMM_ORDNUNG` n'applique qu'à deux sections | `STAMM_ORDNUNG` reçoit une entrée par section (CSS `order`) ; gardes `istAdmin`, `darfRegelnAendern`, `darfRechteRegeln` intactes |
| Speicher | ÜBERSICHT · WARTUNG | inchangé | — | — |
| System-Health | MASTER-SCHALTER · System-Health · FEHLER · WARNUNGEN · ZUSAMMENFASSUNG · SystemLupe · GateSweepTafel · DATENSICHERUNG · ADMINISTRATOR | System-Health en premier … MASTER-SCHALTER en DERNIER | le Werksreset est le dernier recours ; « AUTOMATISCHE PRÜFUNGEN » (`:230`) reste où le composant le rend | rien retiré |

### §5 Le guidage

Aucune règle ne vise stamm/speicher/diagnose. Guidage : `FicheLueckenHinweis` (champs nommés, `App.jsx:19308`), ligne « Sie können hier ändern: … Nur lesen: … » (`StammKopf.jsx`, 19-K4), `dg-gesamt` « Alles im grünen Bereich / Einige Punkte beachten / Kritische Punkte vorhanden » (`DiagnoseView.jsx:1149`). Enchaînements : PARAMETER › Kraftstoff → fuel (`onZiel`, `App.jsx:18970`) ; Verlauf propre sous Stammdaten (`App.jsx:6029`) ; Speicher LN-Dateien → ln. « Was heute zählt » : (1) « n Fichen unvollständig », (2) « Speicher n % », (3) « n Fehler · n Warnungen » (master).

### §6 Chemins mesurés

Fiche incomplète : (1) → Hinweis → ligne (2) → champ (3) ; proposé « Was heute zählt » › fiche (2). Droit : (1) → Rechte (2) → case (3), idem. Freigeben : (1) → (2) → (3), idem. Barre du pouce : « Mehr ».

### §7 Ne pas bouger ; question

27.10 droits = admin (`DARF_RECHTE_AENDERN`, `roles.js:1754`) ; CORRECTION 3 Diagnose master (+ QM lesend) ; 04.09 ronde 7 Teamleiter → Stammdaten ; n°24 Backup ; 19-K2 Demo en fin ; bancs `stammdaten`, `rechte`. Q-V1 (d-stamm) : « L'or de Stammdaten = « + Mitarbeiter », pas « + Büro-Mitarbeiter » ? »

---

## RESSORT 5 — MEIN KONTO

### §1 Qui travaille ici et quand

Table (`zentralen.js:184-189`) : `eigner: "einsatzleiter"`, `einzeln`, Glied konto ; la bande montre les ABSCHNITTE (`KONTO_ABSCHNITTE` `:253-258`, `kontoBand` `:261-265`, monté `App.jsx:17975`) : « Mein Zugang », « Benachrichtigungen » (`!demoOn`), « Anzeige » (`anzeige.write`, master), « Team & Rollen » (admin ou `kontenLesen`). Tous les profils ; `KEIN_PROFIL` atterrit ici (`roles.js:659`). Rythme : une fois (Passwort, Foto, Push), puis rarement ; le master gère les Zugänge.

### §2 Les tâches

| n° | Quand | Tâche | Section › geste (`App.jsx`) | AUJOURD'HUI |
|---|---|---|---|---|
| 1 | première connexion | Nom, Telefon, Foto, Passwort | « Mein Zugang » › « Speichern », « Passwort ändern », « Profil wechseln » (`:17984-18006`) | d-konto : bande y 128-351 (4 Bereiche), Mein Zugang y 398-790 (Foto, NAME, TELEFON, GEBURTSTAG, rôle, trois boutons, profils du compte) |
| 2 | une fois par appareil | Push | « BENACHRICHTIGUNGEN » › `PushOptIn` (`:18035`) | y 840 |
| 3 | master | Schrift/Größe pour tous | « ANZEIGE — STANDARD FÜR ALLE » (`:18042`) | sous Push |
| 4 | master | Einladen, Rolle, Passwort zurücksetzen, deaktivieren | « TEAM & ROLLEN » (`:18060` ; lesend `:18125`) › « Speichern » (`:18084`), « Passwort zurücksetzen » (`:17880-17897`) | dernière section |

### §3-§4 L'en-tête et l'écran

Ordre des Bereiche inchangé (déjà par fréquence). Kennzahlen : 1. « Push » = état de `PushOptIn` ; 2. « Profile des Kontos » = `droleList.length` (capture 15) ; 3. « Zugänge » = comptes lus (master), sinon nicht gemessen. Satz = celui de `kontoBand`. Geste or : « Speichern » quand un champ a changé, sinon « Benachrichtigungen aktivieren » si Push inactif (le concept déplace l'invitation push de la Lage vers la cloche et Mein Konto : esquisse P2, gardée). Sous l'en-tête : inchangé ; la Ressort-Leiste porte les quatre Bereiche (§1.4 : page du Ressort = écran du module).

### §5-§7 Guidage, chemins, bornes

Aucune règle ne vise konto. Guidage : « Dein Konto hat mehrere Profile: … » (y 735) ; le réglage « Ressortband : Leiste · volle Szene » (§1.3) vivrait dans « Anzeige » (hypothèse). Chemins : Push (1 → 2), Passwort (1 → 2), Einladen (1 → 3). Barre du pouce : « Mehr » (menu du compte dans la Kopfleiste). Bornes : 04.11 « Mein Konto doit avoir sa Zentrale également » (`zentralen.js:246-251`) ; Q06/Q41 ; n°297/302 (vue empruntée). Q-M1 : « Le réglage Ressortband dans « Anzeige » ou « Mein Zugang » ? »

---

## L'APP MITARBEITER (sept Reiter)

### §1 Qui travaille ici et quand

`MA_REITER` (`src/ma/maSchale.js:12`) : Heute · Plan · Stunden · Chat · Material · Anträge · Profil ; `MA_START_REITER = "plan"` (`:11`, `lib/maStartPlan.js`, 03.11) ; barre `App.jsx:19915`. Profil mitarbeiter (`schaleFuer`, `maSchale.js:27-31`) ; master/chefin « par ses yeux » (`viewAsMa`, `roles.js:674-690`, `nurLesen`). Rythme : veille et matin (Bestätigen, heure, Treffpunkt) ; sur la Schicht (Check-in, Zeiten, Problem) ; après (LN, Tankbeleg) ; mois (Stunden, Lohnabrechnung) ; occasionnel (Urlaub, Krankmeldung).

### §2 Les tâches

| n° | Quand | Tâche | Reiter › section › geste (`App.jsx`) | AUJOURD'HUI | Chemin |
|---|---|---|---|---|---|
| 1 | ouverture | Bestätigen | Plan › `MaWocheKalender` (7 jours + UNE action, `maWocheKalender.jsx:30-69`) ; carte rouge « NÄCHSTE SCHICHT » (`:20837`) ; tri-état `SchichtBestaetigung` (`:20921`) ; `GanzeWocheLeiste` (`:20882`) | ordre du Plan en §4 | Plan (0) → CTA (1) |
| 2 | après la Schicht | LN hochladen | Heute › `MaGrosseWarnung` « LEISTUNGSNACHWEIS FEHLT (n) » (`:20005`, dernier bloc) ; Plan › `MaLnZeile` (`maPlanSchirm.jsx:41`) ; Anträge › « Leistungsnachweise » (Sakra, `:21511`) ; cloche `ln_abgelehnt` « Korrigieren & neu hochladen » (`notifications/logic.js:278-280`) | « Jetzt zu tun » ne compte que Dokumente et LN (esquisse P15) ; ordre de Heute en §4 | Heute (1) → 4 écrans (esquisse l.12) → Hochladen (2) |
| 3 | sur place | Check-in, Zeiten, Problem | Plan › carte dépliée (≈ 21 contrôles) › « Zeiten erfassen » (`:21102`) ; Anträge › « Check-in · Ich bin vor Ort » (`:21528`) | Stunden renvoie au Plan (`onZuSchicht`) | Plan (0) → carte (1) → geste (2) |
| 4 | occasionnel | Urlaub, Krank, Vorschuss, Tausch, Gespräch | Anträge › 9 tuiles Kraftstoff, Leistungsnachweise, Urlaub, Krankmeldung, Gespräch, Sonstiger Antrag, Schicht-Tausch, Vorschuss, Check-in (`:21510-21528`) › « Meine Anträge » ; `MaStellungnahme` (`:20040`), `MaNkErklaerungen` (`:20043`) | tuiles, puis listes | (1) → tuile (2) → modal (3) |
| 5 | mois | Heures, Lohnabrechnung | Stunden › seg « Tag · Woche · Monat » (`:21264-21266`) › « VERLAUF » (`:21267`), « NETTO-STUNDEN JE WOCHE » (`:21281`), « URLAUB & STUNDENKONTO » (`:21285`) ; Profil › « MEINE LOHNABRECHNUNGEN » (`:21679`) | Profil : 16 sections (`:21657-21858`, `:20050-20058`), §4 | Stunden (1) ; Profil (1) → 3e section (2) |
| 6 | jour | Équipe / Dispo | Chat › seg « Schichten · Disposition » (`:21422-21424`), badge (`:19917`) | — | Chat (1) |
| 7 | semaine | Material | `MaterialMaBereich` (`:20044`) | — | Material (1) |

### §3 L'en-tête (barre des Reiter)

Les sept Reiter ne bougent pas (ENTSCHEIDUNGEN §4 ; Wortlaut 447/494/495). Kennzahlen du Kopf MA : 1. « Bestätigt n/m » = anneau (`MaBestZaehler`, `:22511`) ; 2. « Zu tun n » = cloche (devoirs) ; 3. « Stunden Woche » = `fmtH(total)` (`:20786`). Geste or par Reiter : Plan = CTA du Kalender (03.11 : une seule ligne d'action) ; Heute = « Hochladen » si LN fehlt, sinon « Bestätigen » ; Anträge = tuile la plus fréquente (nicht gemessen) ; Stunden = aucun (lecture, n°303 ⑳) ; Profil « Speichern » ; Chat « Senden » ; Material « QR scannen ».

### §4 Reiter par Reiter

| Reiter | AUJOURD'HUI | PROPOSÉ | Pourquoi | Où va l'existant |
|---|---|---|---|---|
| Heute | `LageMitarbeiter` (salutation, « Nächste Schicht », « Jetzt zu tun », « Deine nächsten 7 Tage », « Deine Lage », `LageMitarbeiter.jsx:152-261`) → PushEinladung → `SakraMappe` (`:19965`) → `AssistentFrage` (`:19985`) → `MaAbweichungMelden` (`:19992`) → `MaGrosseWarnung` (`:20005`) | salutation → Nächste Schicht → « Jetzt zu tun (n) » = TOUS les devoirs, LN fehlt PREMIER avec l'unique or « Hochladen » → 7 Tage → Deine Lage (repliée) → SakraMappe (repliée) → AssistentFrage → Abweichung melden → PushEinladung en dernier | LN fehlt à 86 % / 4 écrans ; P15 gardé par les deux juges | `MaGrosseWarnung` reste monté (c'est la `lnZeile` du Plan) ; Willkommen inchangé |
| Plan | WeekPicker (`:20785`) → Kalender → Zeiterfassung Sakra → carte rouge → `MaErinnerungen` (`:20865`) → `MaFreieTage` → `lnZeile` (`:20870`) → GanzeWocheLeiste → cartes par jour → Notfall (`:21175`) | WeekPicker → Kalender (tête COLLANTE, une action) → carte rouge → cartes (aujourd'hui + demain dépliées) → Zeiterfassung Sakra près de sa carte (hypothèse) → LN → Erinnerungen → Freie Tage → Notfall | la Schicht du jour avant les rappels | tout reste |
| Stunden | seg → VERLAUF → NETTO → URLAUB | chiffre du mois d'abord, puis seg, puis les trois sections | tâche 5 | lecture gardée (n°303 ⑳, Q10) |
| Chat | seg → fil | inchangé ; « gelesen & verstanden » visible | — | — |
| Material | `MaterialMaBereich` | « nichts offen » en un mot si tout est à zéro mesuré | — | — |
| Anträge | 9 tuiles → liste → LN angefordert → Stellungnahme → NK-Erklärungen | 9 tuiles (ordre actuel : usage nicht gemessen) → « Meine Anträge » avec « Eingereicht › In Prüfung › Entschieden » sur le premier écran → le reste | l'homme revient voir le suivi | — |
| Profil | PROFILFOTO, JOSAN FOLGEN, LOHNABRECHNUNGEN, MEINE DATEN, NACHWEISE, UNTERWEISUNGEN, ANZEIGE, GEBURTSTAG & NOTFALLKONTAKT, VERFÜGBARKEIT, BENACHRICHTIGUNGEN, Profil wechseln, Passwort ändern, Fahrzeug, Unterkunft, Fahrgemeinschaft, MeineUnterschriften | quatre groupes, sommaire collant : Ich (Foto, Daten, Geburtstag & Notfallkontakt, Passwort) · Arbeit (Verfügbarkeit, Nachweise, Unterweisungen, Unterschriften, Lohnabrechnungen) · Unterwegs (Fahrzeug, Unterkunft, Fahrgemeinschaft) · App (Anzeige, Benachrichtigungen, Profil wechseln, Josan folgen) (§4) | la Lohnabrechnung est 3e | les 16 `<Sec>` et ancres restent |

### §5 Le guidage

Prochain pas : `MaWocheKalender.aktion` (`maPlanLogik.js`), « Jetzt zu tun » (`lageMitarbeiter.js`), bande Josan `beifahrerMitarbeiterBand` (`:19574`, 556), cloche typée : `schicht_zuweisung` « Bestätigen / Ablehnen », `schicht_aenderung` « Neu bestätigen », `ln_abgelehnt` → Anträge › ln, `beleg_fehlt` « Tankbeleg hochladen » → Anträge › kraftstoff, `baustelle_storniert` « Zur Kenntnis » (`notifications/logic.js:269-288`, `ziel: {tab, bereich}`). Enchaînements : Urlaub → Abwesenheiten (`abwesenheit_offen`) → Wochenplan ; LN → Leistungsnachweise (`ln_ruecklauf_zu_pruefen`) → Lohn-Monat ; Kraftstoff → fuel → Tankbeleg → Lohn ; Abweichung melden → Abweichungen (QM) → « Erklärung anfordern » → Anträge › NK-Erklärungen. Compteurs : badge Chat (`dispoUnread`), Material, anneau, cloche. « Was heute zählt » (tête de Heute) : (1) « Schicht morgen 05:00 — noch nicht bestätigt », (2) « LN fehlt (n) », (3) « n Dokumente zu unterschreiben », (4) « Antrag wartet ».

### §6 Chemins mesurés (390)

| Tâche | Aujourd'hui | Proposé |
|---|---|---|
| Bestätigen | Plan (0) → CTA (1) | idem |
| LN hochladen | Heute (1) → 4 écrans → (2) ; ou Anträge (1) → LN (2) → (3) | Heute (1) → « Hochladen » premier écran (2) ; cloche (1) |
| Lohnabrechnung | Profil (1) → 3e section (2) | Profil (1) → « Arbeit » (2) → (3) ; `lohn_abrechnung_ungesehen` vise la Chefin, pas le MA |

Barre du pouce : les sept Reiter (plancher 360 px, §4).

### §7 Ne pas bouger ; questions

447/494/495 (sept onglets) ; 03.11 « tomber sur son planning » (`MA_START_REITER`, bancs `hotfix-0311-ma-woche`, `k3-ma-start-plan`) ; 01.11 « où est le rouge » (`:20837`) ; 01.11 « LN fehlt en bas des Freie Tage » (borne le PLAN, `:20870`, pas Heute) ; 557 ; n°303 ⑳ ; « Deine Woche » (pas de second plan). Q-MA1 : « LN fehlt dans « Jetzt zu tun » de Heute (Plan inchangé) ? » Q-MA2 : « Profil en quatre groupes avec sommaire ? »

---

Aucune écriture de données ni règle métier nouvelle ; hypothèses nommées : ordre par profil dans une scène, prop `ordnung` pour les deux composants de `todos`, filtre NK par défaut, place du réglage Ressortband, place de Zeiterfassung Sakra.
