# Tagesbericht · INVENTAIRE COMPLET DES ÉCRANS (base du redesign « ultra premium »)

TB.2 · 25.11.2026 · lecture seule (aucun commit, aucune pose, aucune capture). Aucune donnée réelle : les personnes sont désignées par leur rôle ; libellés allemands **tels que dans le code**.

**Sources lues**
- Concept v7 (§0 décisions du propriétaire, additifs jusqu'à 08:12Z), fiches A-ersatz / A+ / F1, axes T1–T9 (T9 lu en entier : rôles et maquettes).
- Code à **e7448b1dd1** (Stufe A + lot 5 Stand + A+1a/A+1b/A+2 Datenschutz + F1 Schnell + G3 Lernen), `VERTRAG-STUFE-A.md`, `docs/schalter/tagesbericht-*.md`, `src/styles/tagesbericht.js`, `src/styles/tokens.js`, `gemeinsam/enteteModell.js`.
- Lots non intégrés (rendu + diff, sans checkout) :

| Lot | Où (tête lue) | Clé(s) |
|---|---|---|
| B Dialog + E Ziele + A+3 (DSGVO des étapes) | `2c7b702064` (= arbre de la tête `claude/pensive-fermat-3zt4wa` 2b088865ae) ; B seul : 1c7a4a286c | `:dialog`, `:ziele` |
| D0–D3 Vertretung + FIX8 | patchs `bus/travail/M8.ctrl/handoff-tb2/d-int/0001–0011` (appliqués à blanc sur une copie de e7448b1dd1, hors dépôt) | `:vertretung` |
| C Vorrat r3 | `origin/m3/tb-c-vorrat-r3` f2eb263fe2 | `:vorrat` |
| D4 Übergabe r1b | `origin/m3/tb-d4-uebergabe-r1b` c4935c3b9b | `:uebergabe` (+ `:vertretung`) |
| E4 Zielgespräch r1 | `origin/ersatz/tb-e4-zielgespraech-r1` dc850d28f4 | `:zielgespraech` (+ `:ziele`) |
| F2 Vorschlag r2 | `origin/ersatz/tb-f2-vorschlag-r1` 68c7fdc1b6 (RENDU 2cza : b0069216fc) | `:vorschlag` |
| F3 Josan / F4 Diktat r3 | `origin/ersatz/tb-f3f4-josan-diktat-r2` c90275dd58 (RENDU jkog) | `:josan`, `:diktat` |
| G1 Auftrag r2 (temps 1) | `origin/ersatz/tb-g1-auftrag-r2` 711357a970 (RENDU zbhr) | `:auftrag` |
| G2 Ablauf r1 | `origin/ersatz/tb-g2-ablauf-r1` d34f1ba1d2 (RENDU uh17 : 95b3df5915) | `:ablauf` |
| G3 Lernen | **dans e7448b1dd1** | `:lernen` |
| A+2b Art. 13 Angaben | `tb2/a2b` 0396a3c513 (= patchs `TB.2/a2b-patches/`) | aucune (sous `:modul`) |
| FIX9 Schnell | `tb2/fix9` 9410571e8c | (sous `:schnell`) |

Toutes les clés sont `app_config.read_from["tagesbericht:<x>"] = "an"`, **effectives seulement avec `tagesbericht:modul`** ; absente / « aus » / autre valeur = AUS = l'écran d'avant **à l'octet** (bancs d'empreintes sha256). La bande du Ressort dépend en plus de `ui:entete_alle_1123`.

---

## A. Rôles et parcours

### A.1 Qui voit quoi (droits réels du code)

| Rôle | Comment il est reconnu | Ce qu'il a | Ce qu'il n'a jamais |
|---|---|---|---|
| **Mitarbeiter·in Disposition** (compte bureau, `role = "disposition"`, **profil principal** `profiles.drole`) | `istHauptprofil(account, drole)` | Menu « Mein Tagesbericht » (vue `tagesbericht`) : Jahr · Monat · KW · Tag, et tout ce que les étapes y montent | Le rapport d'un collègue, le cockpit, un statut/motif d'autrui |
| Même compte, **profil secondaire** | idem, faux | Rien du module (on n'écrit son rapport qu'une fois) ; garde le « Bericht an die Leitung » Tag (A-ersatz) | — |
| **Vertretung** (le même Mitarbeiter, quand il porte la fonction d'un absent) | serveur (`traeger_am`, D1) | « Funktion zu vertreten: … », les tâches de la fonction, la note d'Übergabe, les Funktionsziele de la fonction couverte, les Aufträge après 4 h | Statut, motif, fenêtre d'absence, texte, heures, nom/uuid du titulaire |
| **Geschäftsführung** (GF) — « leitung » | `sonder.vollzugriff` | « Tagesberichte Team » (vue `tagesberichte_team`) : tous les onglets, **écrit** Rückmeldung, Ziele, Zielgespräch, Aufträge, Abläufe, Stamm, Lernen (décide), « Heute vertreten », Schwärzen d'autrui, Angaben Art. 13 | Paie (aucune), classement, note |
| **Administrator** — « leitung » | `sonder.vollzugriff` | Comme la GF en **lecture** ; **écrit** Stamm, Ziele (décision k97p 4), Aufträge, Abläufe ; **lit seulement** le Dialog (aucun bouton, rien marqué lu, aucune cloche), Lernen (sans gestes), Zielgespräch | Idem GF |
| **Qualitätsmanagement** (QM) | droit neuf `sonder.tagesbericht_stand` (GF, QM, admin — additif « gf qm admin ») | Vue « Tagesbericht · Stand » seule (`tagesbericht_stand`, sous `:erinnerung`) : qui est en retard, dates seules, « Erinnern » via Team | Texte, statut, heure d'un rapport |
| **Teamleiter** | — | **Plus rien** du Tagesbericht des bureaux basculés (« Teamleiter ne lit plus », additif 00:20Z) | Tout |
| Mitarbeiter (compte terrain) | — | Rien (42501) | Tout |

### A.2 Journée type — Mitarbeiter Dispo au bureau, sur PC (cas principal)

1. **Matin (≈ 7:30–9:00)** — ouvre « Mein Tagesbericht » (menu, groupe TAGESBERICHT, juste avant « Mein Konto ») ; arrive sur l'onglet **Tag d'aujourd'hui** (onglet gardé dans le navigateur). Première fois : carte « Datenschutzhinweis zum Tagesbericht » → « Verstanden » (n'empêche jamais de saisir).
2. Au-dessus du jour, selon les clés : **Meine Vertretung** (« Funktion zu vertreten: … » si elle porte une fonction aujourd'hui ; note d'Übergabe « Für dich »), **Aufträge** à ses fonctions (« Übernehmen »), **Meine Ablauf-Schritte**, bandeau « Nicht gesendete Entwürfe auf diesem Gerät ».
3. **Statut** en puces (Büro · Homeoffice · Außendienst · Urlaub · « Mehr … ») ; heure **« Wie immer · 09:00–17:30 »** en un clic (jamais posée seule).
4. **« Seit deinem letzten Bericht (Fr 21.11.) »** : reprend d'un clic le Geplant de la veille (Erledigt / Noch offen / Entfällt, ou « Alles wie geplant »).
5. Pendant la journée : écrit par tâche dans les trois champs (**Erledigt — was genau? Ergebnis? · Geplante Tätigkeiten · Zielbezug & Hindernisse**), grand champ ≥ 8 lignes, barre de forme, « Groß schreiben » (feuille plein écran), Vorschau. Enregistrement automatique après 1,5 s ; Strg/Cmd+S. Sous chaque tâche (clés) : **Bezug zu Ziel / Hindernis**, **Braucht GF**, **Weitergeben …**, fil de **Rückmeldungen**, micro **Diktieren** (seulement si reconnaissance locale — rare sur PC).
6. **Panneau « Aus dem Cockpit »** (F2, replié) : comptes de ses propres actes → « Übernehmen » / « Anhängen ».
7. **Après 16 h** : carte **« Josan · Dein Tag »** (F3) → « In den Tagesbericht ».
8. **Fin de journée** : barre basse « ✓ Gespeichert · 17:42 · 4 von 5 Themen » → **« Tag fertig »** → éventuellement « Nächster offener Tag: Mo 24.11. ».
9. **Lundi / en semaine** : onglet **KW** (bande de 7 jours + **Wochenvorrat** C : faits de la file des décisions par fonction → « In Geplant übernehmen » / « Als Aufgabe ») ; onglet **Monat** (calendrier, rattrapage des jours « offen ») ; **Jahr** (12 mois, quote).
10. **Absence connue** : « Ich bin abwesend » (von/bis, **sans motif**) + **Übergabe-Notiz** par fonction ; ou statut Urlaub/Frei à l'avance (≤ J+90). Au retour : lit seulement l'Übergabe.
11. **Réponse de la GF** : cloche neutre (Team « Mitteilungen ») → ouvre le jour, lit la Rückmeldung, répond ou « Stellungnahme ».
12. **Une fois par an** : panneau « Mein Zielgespräch » (préparer privé → « Für das Gespräch freigeben » → après l'entretien « Protokoll bestätigen » ou « Stellungnahme senden », 14 jours).

### A.3 Même personne au téléphone (secondaire, < 640 px)
- Une colonne. Les tâches **se replient** en une ligne « {nr} · {Titel} · {aperçu Erledigt | „noch leer“} » ; « Alle aufklappen » / « Zuklappen » ; jamais repliée : celle qui a le focus, une erreur 22023, une saisie proposée après 40001.
- Barre basse collante (au-dessus de `.mobbar` + zone sûre, FIX9) ; redevient statique quand un champ a le focus (clavier).
- Usage typique : statut + heure + « Alles wie geplant » en 30 s ; dictée si l'appareil la fait en local ; « Ich bin abwesend » le matin.
- Les champs ne rétrécissent jamais (ordre A11) : on replie, on ne compresse pas.

### A.4 Leitung (GF, Admin) — lit et pilote (bureau surtout)
- **Matin** : « Tagesberichte Team » → **Cockpit** : en tête **Offene Punkte** (« Braucht GF », Dringend d'abord) → « Öffnen » (jour dans Lesen, fil déplié) → Rückmeldung / « Erledigt ». Cloches « … ungedeckt » → onglet **Vertretung** → **« Heute vertreten »** (l'appel « je suis malade », sans motif).
- **Semaine** : **Kalender** (une ligne par personne), **Lesen** d'un rapport, **Aufträge an Funktion**, **Abläufe** (chaînes), **Vorschläge** (G3, GF décide).
- **Trimestre** : **Ziele** (Funktionsziele, Messpunkt, Hindernis-Tafel), **Zielgespräche** (planen, protokoll, abschließen).
- **Référentiel** (surtout l'Admin) : **Stamm** (Funktionen, Aufgaben, Zuordnungen, Funktion übergeben, Personen, Einstellungen) et **Angaben Art. 13** (GF).
- **QM** : vue « Tagesbericht · Stand » → « Erinnern » → aperçu → « Über Team senden ».

---

## B. Liste exhaustive des écrans et sous-écrans

Notations : **Lot** · **Clé** (« modul » = `tagesbericht:modul` seule) · **Rôle** · **Contenu** · **États** · **Actions** · **Règles**. Les états communs à presque tout : chargement « … wird geladen … » (`role=status`), erreur (`tb-fehler`, `role=alert`, message du serveur **tel quel**), 42501 « Kein Zugriff … », conflit de version 40001 (jour) ou **PT409** (toutes les étapes après FIX6) → « Ein anderes Gerät war schneller — bitte neu laden. » + « Neu laden », clé AUS = l'écran d'avant à l'octet, lecture seule `nurLesen` = aucun champ ni bouton d'écriture.

### B.0 Coque et entrées

| # | Écran | Lot / clé | Contenu |
|---|---|---|---|
| 0.1 | **Menu** groupe `TAGESBERICHT` | A3/A10 · modul (+ `:erinnerung` pour Stand) | Entrées « Mein Tagesbericht » (profil principal bureau), « Tagesberichte Team » (leitung), « Tagesbericht · Stand » (GF/QM/admin, clé `:erinnerung`). Placé juste avant « Mein Konto ». Clé AUS : menu identique. |
| 0.2 | **Bande du Ressort** (ZentraleBand, bande nuit, pastilles, active en or) | A10 · `ui:entete_alle_1123` | Vues `tagesbericht`, `tagesberichte_team`, `tagesbericht_stand` dans `ENTETE_ALLE_VIEWS`. Zentrale : titre « Mein Tagesbericht » / « Tagesberichte · Team », `satz` = fonctions du jour ou Leitsatz. Pastilles = onglets (Bereiche avec icône + sous-titre, voir chaque écran). **Repli** (bande absente) : ligne `tb-kopf` discrète + rangée `tb-reiter` (`role=tablist`, flèches/Pos1/Ende). |
| 0.3 | **Cloches** (Team « Mitteilungen », adresse `konto:<id>`) | B4, D4, E4 (patchs hors module, jeton) | Types : `tagesbericht_rueckmeldung`, `_antwort`, `_braucht_gf`, `_weitergabe`, `_weitergabe_entschieden`, `_zielgespraech`, `_vertretung` (« Funktion X heute zu vertreten »), `_ungedeckt` (« Funktion X am TT.MM. ungedeckt »). Geste unique « Öffnen » (nav). **Jamais** de texte du rapport, de nom de personne dans le titre, de motif ; jamais `state:dispomsgs`. Pas de cloche à l'Admin ; pas de push à un absent. |
| 0.4 | **A-ersatz** (hors module : Meine Aufgaben / GF « Berichte ») | fiche 1 · modul | Formulaire « ＋ Bericht » : seule la puce « 🗓 Wochenbericht » + « Deinen Tagesbericht schreibst du jetzt in „Mein Tagesbericht“. » + bouton « Zu „Mein Tagesbericht“ ». GF « Berichte » : « Die täglichen Berichte der Büros stehen unter „Tagesberichte Team“. » + lien. (Statut d'intégration non vérifié ici ; hors module.) |

---

### B.1 « Mein Tagesbericht » (vue `tagesbericht`, `MeinTagesbericht.jsx`)

**Cadre commun** (A5 · modul · profil principal bureau ; aussi monté en lecture par la leitung dans Lesen, `nurLesen`)
- Onglets / pastilles : **Jahr** (« Zwölf Monate, Quote und Stunden. »), **Monat** (« Der Kalender des Monats mit den Kalenderwochen. »), **KW** (« Die sieben Tage der Woche. »), **Tag** (« Der Bericht des Tages. »). Ouverture : Tag d'aujourd'hui ; onglet gardé (`localStorage tagesbericht:ansicht`, `:lesen` en lecture).
- Repli sans bande : titre « Mein Tagesbericht » (ou le nom en lecture) + sous-ligne = fonctions du jour « Funktion A · Funktion B (Vertretung) » + « Nur lesen ».
- **Leitsatz** `tb-leitsatz` : « Ich werde Gespräche führen, bis wir gemeinsam unsere Ziele erreichen. » (aujourd'hui **en haut**, sous l'en-tête — voir D).
- **Case du Hinweis** (une seule case, FIX8) : clé `:datenschutz` AUS → bouton « Wer liest meinen Bericht? » (déplie : « Deinen Tagesbericht lesen nur du und die Geschäftsführung (sowie die Administration). Vertretungen sehen nur, dass du abwesend bist — nie den Grund. Geänderte Texte werden nicht aufbewahrt. Die Stunden gehen in keine Lohnabrechnung. ») ; AN → `DatenschutzHinweis` (B.1.12). La même case porte le bandeau des brouillons (F1) et « Meine Ablauf-Schritte » (G2).
- **PeriodenNavi** : ‹ « Vorheriger Tag / Vorherige Kalenderwoche / Vorheriger Monat / Vorheriges Jahr » · libellé · › « Nächster … » · « Heute » (« Zu heute springen »), `aria-label` « Zeitraum wählen ».
- États : « Tagesbericht wird geladen … » ; « Der Tagesbericht konnte nicht geladen werden. » ; 42501 « Kein Zugriff auf diesen Tagesbericht. ».
- Ordre des blocs montés **au-dessus du jour** selon les clés (intégration à arbitrer, voir D) : MeineVertretung (D3) → UebergabeNotiz (D4) → AuftraegeBlock (G1) → éditeur du jour → MeineZiele (E2) → MeinZielgespraech (E4).

#### B.1.1 Tag — éditeur du jour (`TagEditor` ; A4 · modul ; + F1, A+2, B, C, E, F2, F3, F4)
- **En-tête du jour** `tb-tag-kopf` : date longue allemande (« Dienstag, 25. November 2026 »), « KW 48 », badge **« Nachgetragen »** (écrit > 7 jours après), **Status** (JosanWahl, jamais de `<select>` natif : « — kein Status — » + 10 statuts : Büro, Einsatz, Außendienst, Bereitschaft, Schulung, Homeoffice, Urlaub, Krank, Frei, Feiertag ; chacun sa teinte), **Von / Bis** (`ZeitWahl`, « Uhrzeit als HH:MM, z. B. 08:15 », 05:00–23:00 au quart d'heure), heures calculées.
- Proposition d'heure : « Vorschlag: 09:00–17:30 » + « Übernehmen » (Stufe A) ; F1 : bouton **« Wie immer · {von}–{bis} »** (visible si Von et Bis vides, jour non futur, statut avec heures).
- **Blocs par fonction** (`themenAmTag`) : bord couleur de registre (12 teintes : Türkisblau, Bernstein, Kupfer, Rubin, Magenta, Amethyst, Saphir, Smaragd, Olivgrün, Himbeere, Bronze, Schiefer) ; bloc de remplacement `tb-funktion--vertretung` + mot « Vertretung » ; B : bloc `tb-funktion--weitergabe` pour une tâche reçue et acceptée.
- **ThemaKarte** par tâche : n°, titre, trois champs `FELDER` avec libellé lié + aide (« Pro Thema konkret, mit Bezug und Ergebnis » · « Was steht als Nächstes an? Bis wann? » · « Beitrag zu den Abteilungszielen · Was blockiert? »), compteur jusqu'à 20 000.
- **SchreibFeld** (A11) : ≥ 8 lignes, grandit, police ≥ 16 px, interligne 1,6 ; barre `role=toolbar` : Fett, Kursiv, Unterstrichen, Textmarker (Gelb, Grün, Blau, Rosa), Aufzählung, Nummerierung, Checkliste, Absatz, Vorschau, Groß schreiben ; « Groß schreiben » = `<dialog>` plein écran (« Fertig », Échap ; Vorschau à côté ≥ 900 px) ; vide : « Noch nichts geschrieben » ; texte = **syntaxe légère, jamais d'HTML** ; coller = texte nu.
- **Bas** (Stufe A) : état `role=status` (« Gespeichert » · « Nicht gespeichert » · « Wird gespeichert … » · « Offline — wird gesendet, sobald Verbindung besteht ») + bouton « Speichern ».
- **États** :
  - vide : « Für diesen Tag sind keine Aufgaben hinterlegt. » ;
  - **jour futur ≤ J+90** : « Abwesenheit im Voraus eintragen — Aufgaben erst am Tag selbst » (statut Urlaub/Frei seul, ni heures ni tâches) ; **> J+90** : lecture seule « Zukünftiger Tag — Planung bitte unter „Geplant“ am heutigen Tag » ;
  - **hors ligne** : brouillon local par (profil, jour), renvoi à `online`, effacé après envoi réussi ; reprise au montage ;
  - **conflit 40001** (Stufe A) : « Ein anderes Gerät war schneller — bitte neu laden. » + « Neu laden » ; après relecture, la saisie non enregistrée est montrée **sous chaque champ** (« Deine nicht gespeicherte Eingabe » + « Übernehmen » / « Verwerfen ») et le message « Nicht gespeicherte Eingaben — bitte unter den Feldern prüfen und übernehmen. » ;
  - erreurs 22023 sous le champ concerné ; heure : « Von und Bis gehören zusammen », « Bis muss nach Von liegen » ;
  - lecture (leitung) : texte formaté ou « — », statut en pastille, aucun bouton.
- **Règles** : rien n'est posé sans geste (ni statut, ni heure, ni texte) ; un champ rempli n'est jamais écrasé ; aucun envoi sans écran ouvert (pas de worker, pas de sendBeacon) ; les heures ne vont dans aucun calcul de paie.

#### B.1.2 Tag — saisie éclair (F1 · `:schnell`, + FIX9)
- **StatusPuecke** `role=radiogroup` : Büro · Homeoffice · Außendienst · Urlaub (jour futur : Urlaub, Frei) + « Mehr … » (les autres + « — kein Status — ») ; statut du dernier rapport **entouré** (« wie zuletzt »), jamais choisi ; puce choisie en `--akzent-tx` (FIX9).
- **GeplantBlock** « Seit deinem letzten Bericht ({Wochentag TT.MM.}) » : « Geplant: … » par point → **Erledigt** (ajouté à l'Erledigt d'aujourd'hui) · **Noch offen** (ajouté au Geplant) · **Entfällt** (caché, rien écrit) ; « Alles wie geplant » → boîte maison « {n} geplante Punkte als erledigt übernehmen? » / « 1 geplanten Punkt als erledigt übernehmen? » (FIX9, sans rouge) + « Übernehmen » / « Abbrechen ». Jamais l'Erledigt, le Zielbezug, le statut ni l'heure d'hier.
- **Repli des tâches** au téléphone (< 640 px), voir A.3 ; aperçu replié : Erledigt, puis Geplant, puis Zielbezug (FIX9).
- **SchnellLeiste** (barre basse collante, seule exception `position: sticky` de la feuille) : « ✓ Gespeichert · {hh:mm} · {x} von {n} Themen » (FIX9 : « Noch nichts gespeichert » sur un jour jamais enregistré) ; **« Tag fertig »** (enregistre tout de suite) ; « Nächster offener Tag: {Wochentag TT.MM.} » (un bouton, pas de navigation imposée) ; 40001 : message + « Neu laden » **seuls** (FIX9 : pas de « Tag fertig » désactivé).
- **Conflit 40001 en deux colonnes** `tb-konflikt-zwei` : « Auf dem Server » | « Deine Eingabe (dieses Gerät) » + « Meine übernehmen » / « Server behalten ». Aucune fusion automatique.
- **Brouillons d'autres jours** (en tête du module) : « Nicht gesendete Entwürfe auf diesem Gerät: » + boutons « {TT.MM.} öffnen » (profil propre, ≤ 14 jours, effacés à la déconnexion voulue).
- Lecture 14 jours avant la grille (dernier rapport, « Nächster offener Tag »).

#### B.1.3 Tag — dialogue avec la GF (B2 · `:dialog`, `DialogTagRahmen` remplace `TagEditor`)
- **Sous chaque tâche** (`themaZusatz`, réuni avec E dans le même `zusatz`) : fil de la tâche (DialogFaden), **BrauchtGf**, **Weitergeben**.
- **Sous le jour** : « Rückmeldungen zum Tag » (fil du jour), « Braucht GF » pour le jour, **« Angebotene Aufgaben »** (offres reçues : « Annehmen » / « Ablehnen »).
- **DialogFaden** : chaque message = auteur (« Geschäftsführung » ou le prénom), art (**Rückmeldung · Antwort · Stellungnahme · Braucht GF**), heure ; texte TextAnzeige ; « korrigiert » ; « zurückgenommen » (texte plus rendu) ; l'auteur « Korrigieren » ≤ 15 min, puis seulement « Zurücknehmen ». La personne : « Antworten » (« Deine Antwort ») ou Stellungnahme, « Senden ». Aucun « weiterleiten ».
- **BrauchtGf** : bouton « Braucht GF » → « Worum geht's? (freiwillig) » (≤ 280) + case « Dringend » + « An die GF » ; ouvert : « Braucht GF · offen » (+ « dringend ») + « Zurückziehen ». Limite : 10 points ouverts ; sous une tâche borné −30 … +14 jours.
- **Weitergeben** : « Weitergeben … » → « An wen? » (JosanWahl « — bitte wählen — ») + « Notiz (freiwillig) » + « Anbieten » (désactivé dit pourquoi : « Bitte zuerst eine Person wählen. ») ; texte fixe **« Die Person sieht nur die Aufgabe, den Tag und deine Notiz — nie deinen Bericht. »** ; offre faite : « Weitergegeben an … · angeboten » + « Zurückziehen ». États : angeboten · angenommen · abgelehnt · zurückgezogen · verfallen.
- Lecture GF (dans Lesen) : « Rückmeldung schreiben » + case « „Braucht GF“ damit erledigt » ; « Erledigt ohne Antwort » ; l'Admin : « Nur lesen », aucun bouton.
- Règles : ouvrir le jour marque le fil lu ; le collègue/remplaçant ne voit jamais statut ni texte d'autrui ; rien dans Team Dispo sauf la cloche neutre.

#### B.1.4 Tag — objectifs sous la tâche (E2 · `:ziele`, `ZielBezugWahl`)
- Sous les trois champs : **« Bezug zu Ziel »** (un au plus ; « — kein Bezug — » ; Funktionsziele de la fonction de la tâche + ses Entwicklungsziele ; « (abgeschlossen) ») ; case **« Hindernis »** + **« Art des Hindernisses »** (Rückmeldung fehlt · Information/Unterlage fehlt · Technik/System · Kapazität/Zeit · Extern (Kunde, Baustelle, Behörde) · Sonstiges).
- Écrit tout de suite (« Gespeichert »), sans changer la version du jour ; Hindernis exige un texte : « Bitte kurz im Feld „Zielbezug & Hindernisse“ beschreiben. ».
- Remplaçant : seulement les Funktionsziele de la fonction couverte.

#### B.1.5 Tag — brouillon proposé « Aus dem Cockpit » (F2 · `:vorschlag`, `VorschlagPanel`)
- Replié : « Vorschlag ansehen » (ne lit le serveur qu'ouvert) / « Vorschlag ausblenden ». Étiquette **« Vorschlag – nicht gespeichert »**.
- Sections : « Aus dem Cockpit-Verlauf » (« Einsatzplanung: 14 Vorgänge im Cockpit » — **des comptes**), « Josan » (« Aufträge an Josan erledigt »), « Seit deinem letzten Bericht » (absent si F1 allumé : `ohneLetzten`). Sources illisibles : « Cockpit-Verlauf: nicht gelesen », « Aufträge an Josan: nicht gelesen » (jamais « 0 ») ; vides : « An diesem Tag keine Vorgänge im Cockpit erfasst », « An diesem Tag keine erledigten Aufträge an Josan », « Kein geplanter Punkt in den letzten 14 Tagen. », « An diesem Tag gibt es keinen Vorschlag. », « Kein Vorschlag für dieses Konto. ».
- Gestes : choisir « Aufgabe » (« — Aufgabe wählen — », « Bitte zuerst eine Aufgabe wählen ») → « Übernehmen » (champ vide) / **« Anhängen »** · « An „Erledigt“ anhängen » (champ rempli) ; « Erledigt » / « Noch offen » / « Entfällt » ; « Weg ».
- Après reprise, sur la ThemaKarte : marque **« aus Vorschlag »** (title « aus Vorschlag, bearbeitet ») — la GF ne la voit pas.
- **Opposition Art. 21** : « Vorschlag abschalten » → « Vorschlag abschalten? » « Dann wird für deinen Bericht nichts mehr aus dem Cockpit gelesen. Du kannst ihn jederzeit wieder einschalten. » ; éteint : « Du hast den Vorschlag abgeschaltet. » + « Wieder einschalten ». Ligne fixe : « Nur deine eigenen Vorgänge, nur Zahlen. Niemand sonst sieht diesen Vorschlag. »
- Règles : jamais en lecture, jamais un jour futur, > 7 jours, ni Urlaub/Krank/Frei ; aucun texte du rapport vers un modèle de langue ; **aucun compte Lohn** (P2 NON, F2b supprimé ; codes `ln_*` retirés).

#### B.1.6 Tag — carte du soir de Josan (F3 · `:josan`, `JosanAbendKarte`)
- Son jour d'aujourd'hui, **à partir de 16 h** (Berlin), hors Urlaub/Krank/Frei. Titre « Josan · Dein Tag », replié : « Vorschlag ansehen » / « Vorschlag schließen ».
- Ouverte : « Wird gelesen … » ; « Heute erledigt — für „Erledigt“ » ; « Noch offen — für „Geplant“ » ; par ligne « Aufgabe für diese Zeile » (« — Aufgabe wählen — ») + **« In den Tagesbericht »** (fermé : « Zuerst die Aufgabe wählen ») → « Übernommen — wird mit deinem Bericht gespeichert » (prend le focus). Vides/erreurs : « Heute hat Josan nichts vorzuschlagen. », « Josans Auftragsbuch wurde nicht gelesen. ».
- Texte fixe : **« Josan schlägt nur vor: Nichts kommt ohne deinen Klick in den Tagesbericht. Status und Zeiten setzt du selbst. »**
- Règles : aucune porte d'écriture ; jamais statut/heure/autre jour ; filtre paie par racines (urlaub, krank…, lohn, gehalt, abrechnung, AU, netto/brutto… ; exception « Krankenhaus ») — « Tourabrechnung » et « Krankenwagen » écartés.

#### B.1.7 Tag — dictée (F4 · `:diktat`, `DiktatKnopf`)
- Micro sous chaque champ **seulement** si la reconnaissance tourne sur l'appareil (`processLocally` « available ») ; sinon **aucun bouton** (ni gris, ni explication).
- Sans accord : « Diktieren » ouvre « Die Spracherkennung läuft nur auf diesem Gerät. Es wird kein Ton gespeichert oder gesendet. » → « Zustimmen und diktieren » / « Abbrechen ». Écoute : « Ich höre zu … (nur auf diesem Gerät) », texte provisoire gris, « Diktat beenden » ; « Diktierter Text eingefügt. ».
- Une seule ligne « Diktat auf diesem Gerät » + « Zustimmung zurückziehen » par écran (→ « Zustimmung zurückgezogen — „Diktieren“ fragt wieder. »).
- Motifs : « Das Mikrofon ist für diese Seite gesperrt. », « Kein Mikrofon gefunden. », « Nichts gehört — bitte noch einmal. », « Diese Sprache erkennt das Gerät nicht. », « Die Spracherkennung auf diesem Gerät ist nicht bereit — es wird nichts gesendet. », « Die Spracherkennung wurde beendet. ». Toujours de-DE. Une seule région `role=status`.

#### B.1.8 Tag — « Meine Vertretung » (D3 · `:vertretung`, `MeineVertretung`, au-dessus du jour, jamais en lecture)
- **« Funktion zu vertreten: {Funktion} »** — bloc couleur `--st-info` (le bleu = Vertretung partout), période, « Themen der Funktion », « Offene Punkte », bouton **« Kann nicht vertreten »** (sans motif, aujourd'hui … +90) → « Du hast gemeldet: Kann nicht vertreten. Die nächste Vertretung ist dran. » + **« Doch vertreten »** (→ « Du vertrittst wieder. »).
- **« Vertretung (nicht dran) »** — `details` replié : « Du bist an diesem Tag nicht an der Reihe. Schreiben kannst du trotzdem. »
- **« Demnächst »** : jours à venir où elle porte une fonction.
- **« Meine Abwesenheiten »** : pour chaque fonction tenue, ses remplaçants et leur « Rang » (l'affectation, jamais qui porte tel jour ; « noch niemand » en alerte).
- **« Ich bin abwesend »** : « Von », « Bis » (ou Ende offen ; « Zuerst „Von“ wählen »), « Eintragen » → « Abwesenheit eingetragen. » ; texte fixe **« Ohne Grund: niemand sieht, warum. Das ist kein Antrag und zieht keine Tage ab. »** ; rétroactif > 7 jours : « Abwesenheit rückwirkend eintragen? » « Der Beginn liegt mehr als 7 Tage zurück. Die Abwesenheit wird als rückwirkend vermerkt. Trotzdem eintragen? » → « Rückwirkend eintragen ». Vide : « Keine Abwesenheit eingetragen. » ; « Vertretung wird geladen … ».
- Libellés réservés « Übergabe » / « Rückgabe » (D1 ne livre pas de note : affichés par D4).
- Règles (banc DOM) : **aucun libellé de statut, aucun motif, aucune source de fenêtre, aucune date de pose** dans le DOM d'un remplaçant ; noms des remplaçants pris dans la liste des comptes de la maison, jamais du serveur D.

#### B.1.9 Tag — Übergabe-Notiz (D4 · `:uebergabe` + `:vertretung`, `UebergabeNotiz`, pour soi)
- **« Für dich — Funktion zu vertreten »** (remplaçant) : la note par fonction portée + « Zu vertreten am {Tage} » (jamais fenêtre, nom/uuid du titulaire, statut).
- **« Meine Übergaben »** (titulaire) : « Abwesenheit wählen » (si plusieurs fenêtres) / « Abwesenheit {Zeitraum} » ; par fonction « Übergabe-Notiz für {Funktion} » (≤ 500, compteur, placeholder « Was ist offen? Wo liegt was? Was ist bis wann zu tun? »), « Speichern », « Ändern », « Archivieren », « Abbrechen » ; rappel fixe **« Bitte keinen Grund der Abwesenheit angeben. »** ; vide : « In dieser Abwesenheit hältst du keine Funktion. » ; « Nichts geändert ».
- **« Übergaben (Leitung) »** : la leitung lit les notes actives (lecture seule) — voir D (où ?).
- Erreur : « Übergabe konnte nicht geladen werden. ». Bouton refusé = `title` avec la raison.

#### B.1.10 Tag — Aufträge (G1 · `:auftrag`, `AuftraegeBlock`, au-dessus du jour)
- « Aufträge » « an deine Funktionen » : par Auftrag : titre (du todo), fonction, « Frist », état ; « Vertretung » pour un remplaçant (jamais la raison).
- « Übernehmen » (aujourd'hui seulement) → « Wird übernommen … » → « Übernommen — die Aufgabe steht in Meine Aufgaben. » ; états « Von dir übernommen » / « Von der Vertretung übernommen ».
- Rien rendu sans Auftrag (vide par dessein) ; erreur : « Aufträge konnten nicht geladen werden. » + « Erneut versuchen ».
- Règle : remplaçant voit l'Auftrag si la fonction est « zu vertreten » **ou** après 4 h d'horloge sans quittance ; « Erledigt melden » se fait dans **Meine Aufgaben** (cycle todo existant).

#### B.1.11 Case du Hinweis — « Meine Ablauf-Schritte » (G2 · `:ablauf`, `MeineAblaufSchritte`)
- Nom de la chaîne, « Schritt n von N », titre, « Frist ».
- Deux gestes : **« Erledigt melden »** (→ « Als erledigt gemeldet. ») et **« Erledigt melden und an ‹Funktion› weitergeben »** (→ « Erledigt und weitergegeben. » / « … Im Ablauf trägt es die Geschäftsführung nach. »).
- Rien sans étape ouverte. P5 : fonction suivante = **texte**, aucun lien, même vers la paie ; jamais le nom d'un autre porteur.

#### B.1.12 Datenschutzhinweis (A+2 · `:datenschutz` ; A+2b : texte rempli par la GF)
- Carte **« Datenschutzhinweis zum Tagesbericht »** tant que la Fassung en vigueur n'est pas confirmée : paragraphes « Kopf: Text » (Verantwortlich · Wozu · Wer sieht was · Wie lange · KI · Deine Rechte · signature), « Fassung {n} », un seul bouton **« Verstanden »** (information, **pas consentement** ; la saisie n'est jamais bloquée ; la carte est au-dessus de l'éditeur, ne le couvre pas). Erreur : « Nicht gespeichert — bitte erneut versuchen. ».
- Ensuite deux liens : **« Datenschutzhinweis »** (relire, « Schließen ») · **« Meine Daten »**.
- A+2b : les trous « […] » deviennent les Angaben de la GF ; chaque texte complet modifié = Fassung neuve = la carte revient chez chacun. La clé ne s'allume qu'Angaben complètes.

#### B.1.13 Meine Daten (A+2 · `:datenschutz` ; A+3 sections des étapes)
- Titre **« Meine Daten im Tagesbericht »** ; « Hier steht alles, was der Tagesbericht über dich speichert. »
- Sommaire : « Datenschutzhinweis gelesen am … » / « … noch nicht bestätigt », « Fassung » ; « Eigene Standardzeit », « Farbe » ; « Funktionen » (Hauptfunktion / Vertretung, « ab … bis … », « archiviert ») ; « Erinnerungen » (« über Team gesendet », « über Team nicht zugestellt », « Versand ausstehend » — **jamais qui a rappelé**) ; années « Jahr {jjjj} · {n} Tage » + « Anzeigen ».
- Année dépliée : par jour, statut (« Kein Status »), heures (« ohne Uhrzeit »), entrées par « Funktion »/« Aufgabe », « Nachgetragen », **« Änderungsvermerke »** : « Status geändert, vorher: … », « Zeit geändert, vorher: … », « Text geändert (alter Text nicht aufbewahrt) », « Geschwärzt am … — von dir / von der Geschäftsführung ». Vides : « Noch keine Tage gespeichert. », « Keine Tage in diesem Jahr. ».
- **« Als Datei herunterladen »** (Art. 20 : le JSON tel quel ; erreur « Die Datei konnte nicht gespeichert werden. »).
- **« Verlauf schwärzen »** (Art. 17) sur un jour à anciennes valeurs : « Verlauf dieses Tages schwärzen? » « Frühere Status- und Zeitangaben dieses Tages werden endgültig gelöscht. Der Vermerk „geschwärzt“ bleibt. » → « Schwärzen » / « Abbrechen ».
- **A+3 MeineDatenStufen** (seulement si le serveur rend la section ; clés `:dialog`, `:ziele`, `:vertretung`) : « Rückmeldungen und Antworten » (art, « von dir » / « von der Geschäftsführung », « im Bericht einer anderen Person », « zurückgenommen — kein Text mehr gespeichert ») ; « Braucht GF » (« Dringend », « ganzer Tag », « erledigt am ») ; « Gelesene Fäden » ; « Weitergaben » (« Weitergegeben für » / « Erhalten für » — **ni à qui ni de qui**) ; « Entwicklungsziele » (« Stand », « Notiz zum Stand »), « Notizen zu Messpunkten » (« Wert ») ; « Abwesenheitsfenster » (« bis auf Weiteres »), « Kann nicht vertreten », « Rang als Vertretung » ; « Schwärzen » / « Notiz schwärzen » → « Diesen Text schwärzen? » « Der Text wird endgültig gelöscht. Der Vermerk „geschwärzt“ bleibt. » → marque « — geschwärzt — ».
- Règle : soi seul (aucun paramètre de profil) ; l'auteur d'autrui = un rôle, jamais un nom.

#### B.1.14 Meine Ziele (E2 · `:ziele`, sous le jour, replié, jamais en lecture)
- « Meine Ziele » du trimestre : ses **Funktionsziele** (ZielKarte, sans aucun compte ; titulaire d'un objectif Messpunkt → peut saisir « Messpunkt vom … » « Wert », « Notiz », « Messpunkt übernehmen ») et ses **Entwicklungsziele** : « Mein Stand » (offen · in Arbeit · erledigt · zurückgestellt) + « Notiz » + « Stand speichern », Meilensteine à cocher.
- Vide : « Für dieses Quartal sind keine Ziele hinterlegt. » ; « Ziele werden geladen … ».
- **ZielKarte** (commune) : titre, fonction ou « Entwicklungsziel », période, barre « Zeit vergangen », jauge « Stand des Ziels » (Messpunkt « Start → dernier → Ziel », Meilensteine « n / m », Ja/Nein « offen / erfüllt ») + mention fixe **« Stand der Arbeit, nicht der Person. »** ; « führt die Person selbst » ; « Zeitraum vorbei — bitte abschließen. ».

#### B.1.15 Mein Zielgespräch (E4 · `:zielgespraech` + `:ziele`, replié)
- « Zielgespräch am … » ou « Kein Zielgespräch geplant. ».
- Préparation **privée** : « Privat — die Geschäftsführung sieht deine Vorbereitung erst, wenn du sie freigibst. » ; objectifs « Ansprechen » ; « Meine Punkte (Unterstützung, Wünsche, Weiterbildung) » ; « Speichern » ; **« Für das Gespräch freigeben »** → « Vorbereitung freigegeben am … ».
- Après clôture : protocole en quatre parties (**Rückblick · Hindernisse & Unterstützung** (« wer », « bis ») **· Entwicklungsziele (vereinbart mit der Bestätigung) · Vereinbarungen**) ; « Bitte bis … bestätigen oder eine Stellungnahme anfügen. Ohne Antwort gilt das Protokoll als „nicht bestätigt“ — ohne Folgen. » ; **« Protokoll bestätigen »** ou « Stellungnahme (statt Bestätigung) » / « Meine Stellungnahme » + « Stellungnahme senden ».
- Règles : aucune note, échelle, classement, lien prime.

#### B.1.16 KW (A5 · modul, `KwLeiste` ; + C `WochenVorrat`)
- En tête : progression « x / n Tage » (n = jours ouvrés sans férié) et heures de la semaine ; 7 jours lundi–dimanche : statut, heures, ● erfasst · ○ offen · ▶ heute ; clic/Entrée → Tag. Clavier ← → Pos1/Ende. `aria-label` « Tage der Woche ».
- **Wochenvorrat** (C1-c · `:vorrat`, hors lecture) : « Wochenvorrat » de la **KW en cours** seulement (« Vorrat nur für die laufende KW. » / « … — Wochenplan auf … ») ; par fonction portée (titulaire, puis « Vertretung am … »), par tâche fixe (ou « Ohne feste Aufgabe ») : texte de la règle, nombre, objets, « Frist », « offen », « Aufgabe läuft », « Quelle stumm — nicht gemessen » ; pied « Quelle: Entscheidungen ».
  - Gestes (sur clic seulement) : **« In Geplant übernehmen »** (« Tag wählen » par JosanWahl ; ouvre le jour, ajoute une ligne au Geplant ; jamais un jour futur ; → « In Geplant übernommen am … ») ; **« Als Aufgabe »** (→ « Aufgabe angelegt. » ; absent si une tâche existe).
  - États : « Wochenvorrat wird geladen … », « Wochenvorrat konnte nicht geladen werden. », « Vorrat nicht gemessen. », « Vorrat nicht gemessen — die Quellen haben nicht geantwortet. », « Keine offenen Punkte für deine Funktionen in dieser KW. », « Die Aufgaben-Tür ist auf diesem Schirm nicht angeschlossen — nichts wurde geschrieben. », « Dieser Fakt trägt keine gültige Kennung — es wurde keine Aufgabe erstellt. », « Die Aufgabe wurde nicht gespeichert. ».
  - Règles : **zéro cloche, zéro pastille**, rien créé sans clic, Erledigt jamais prérempli ; règles de paie exclues (garde serveur de l'op `signal`, P3) ; dédoublonnage par id, jamais par texte.

#### B.1.17 Monat (A5 · modul, `MonatKalender`)
- `table role=grid` lundi d'abord, un bouton par jour avec état (erfasst ●, offen ○, heute ▶, Wochenende, Feiertag, Urlaub, Krank, Frei), colonne **KW** à droite (progression « x / n Tage », heures, « Woche öffnen ») ; légende (« Legende ») ; « Arbeitstagen erfasst ». Clavier : flèches, Pos1/Ende, Entrée/Espace ; un seul jour tabulable.
- Ancien bloquant B3 (cases 16–27 px, KW et légende dans la grille) : à vérifier au banc à chaque tête.

#### B.1.18 Jahr (A5 · modul, `JahrAnsicht`)
- « Jahresübersicht » : 12 mois en cartes de chaleur (`tb-heat-0..4`), par mois heures + « Quote » + « … von … Tagen erfasst » ou « kein Soll » ; clic → Monat (« Monat öffnen ») ; légende « 100 % · 80–99 % · 50–79 % · unter 50 % ». Ancien bloquant B4 (« 0 % » coupé).

---

### B.2 « Tagesberichte · Team » (vue `tagesberichte_team`, leitung, `TagesberichteTeam.jsx`)

**Cadre** : bande (zentrale « Tagesberichte · Team », satz = Leitsatz) ; repli : « **Tagesberichte · Team** · Leitsatz » + `tablist` « Bereiche ». **Barre de période commune** (Cockpit, Kalender, Lesen sans personne) : Jahr · Monat (défaut) · KW, ‹ « Zurück » · libellé (« November 2026 », « KW 48 · 2026 ») · « Weiter » › · « Heute ». Masquée pour Stamm, Stand, Vorschläge, Ziele (et dans Lesen quand une personne est ouverte : une seule barre, un seul en-tête). Noms : liste des comptes de la maison (sinon tirés de l'adresse). Onglet hors liste (clé éteinte) → Cockpit.

**Ordre des onglets** (chaque onglet sous sa clé, ajouté en dernier) : Cockpit · Kalender · Lesen · Stamm · [Stand] · [Vertretung] · [Ziele] · [Aufträge] · [Abläufe] · [Vorschläge] — ordre exact à arbitrer à l'intégration (voir D).

| Onglet (pastille, sous-titre de bande) | Lot · clé |
|---|---|
| Cockpit — « Quoten, Stunden und offene Tage des Teams. » | A6 · modul |
| Kalender — « Eine Zeile je Person, ein Feld je Tag. » | A7 · modul |
| Lesen — « Den Tagesbericht einer Person lesen. » | A7 · modul |
| Stamm — « Funktionen, Themen und Zuordnungen. » | A8 · modul (+ A+2b Angaben) |
| Stand — « Wer ist mit dem Tagesbericht nicht auf dem Laufenden? » | A12 · `:erinnerung` |
| Vertretung — « Wer welche Funktion an welchem Tag trägt. » | D3 · `:vertretung` |
| Ziele — « Funktionsziele, Hindernisse je Funktion, Entwicklungsziele. » | E3 · `:ziele` (+ E4) |
| Aufträge — « Aufträge an Funktionen: senden und verfolgen. » | G1 · `:auftrag` |
| Abläufe — « Ketten von Funktionen: Vorlagen und laufende Abläufe. » | G2 · `:ablauf` |
| Vorschläge — « Wiederkehrende Texte als feste Aufgaben übernehmen. » | G3 · `:lernen` |

#### B.2.1 Cockpit (A6 · modul, `TeamCockpit`) — ordre du classeur
0. **Offene Punkte** (B3 · `:dialog`, au-dessus) : tuile « Braucht GF » + liste « Offene Punkte » (Dringend d'abord, puis le plus ancien) ; une ligne = personne, jour, tâche ou « ganzer Tag », « seit », « dringend », l'anliegen ; « Öffnen » (jour dans Lesen, fil déplié), « Erledigt » (GF seule). Vide : « Keine offenen Punkte. ». **Aucune statistique par personne.**
1. **Tuiles** `KachelReihe` (« Kennzahlen des Teams », chacune filtre la liste — « Liste nach dieser Kennzahl zeigen », « Filter aufheben ») : Mitarbeiter · erfasste Tage · Soll bis heute · offene Tage · Einsatztage · Gesamtstunden · Ø Std./Tag · Erfassungsquote · ohne Zeit · nachgetragen. Liste filtrée « Gefiltert: … » (Person, valeur, « Tage ») ; vides : « Keine offenen Tage — alles erfasst. », « Kein erfasster Tag ohne Zeit. », « Kein Tag nachgetragen. », « Keine Einträge. ».
2. **Schnellzugriff** `PersonenKarten` : une carte par personne (monogramme et bord en couleur de registre, rotation stable), quote du mois, « Zuletzt erfasst » (« noch nie »), fonctions (« Keine Funktion ») ; clic « Tagesbericht öffnen » → Lesen.
3. **Erfasste Tage je Monat** (`MonatsMatrix`, cadre qui défile) : Person × mois + « TEAM GESAMT » ; « Monat öffnen ».
4. **Arbeitsstunden je Monat** (idem, « Std. »).
5. **Status-Spiegel** : par personne jours × 10 statuts + Themeneinträge, geplante Einträge, **Zielbezüge** (colonne retirée sous `:ziele`), erfasste/offene Tage, barre empilée « Verteilung » ; « Kein Status erfasst ».
6. **Legende** (Feiertag, Urlaub, Krank, Frei, « Eintrag fehlt », « Heute »).
- États : « Lade Tagesberichte … », « Die Tagesberichte konnten nicht geladen werden. », 42501 « Kein Zugriff auf die Tagesberichte des Teams. », « Keine Daten im Zeitraum. », « Noch keine Person mit Funktion im Zeitraum. ».
- Règle : aucun lien paie ; **chiffres par personne déjà présents (§87, voir D)**.

#### B.2.2 Kalender (A7, `TeamKalender`)
- « Teamkalender » : une ligne par personne (nom, monogramme en couleur), une colonne par jour de la période ; case = classe de statut + état (Erfasst · Offen · Wochenende · Feiertag · Heute) ; clic → Lesen sur ce jour. Cadre `tb-teamkal` qui défile à l'horizontale. Légende. Vide : « Keine Personen mit Tagesbericht in diesem Zeitraum. ».

#### B.2.3 Lesen (A7, `PersonLeser` → `MeinTagesbericht nurLesen`)
- Choix : « Wessen Tagesbericht möchten Sie lesen? » — une carte par personne (« Person wählen », « Tagesbericht lesen ») ; « Personen werden geladen … » ; vide : « Keine Personen mit Tagesbericht in diesem Zeitraum. ».
- Ouvert : « ‹ Andere Person » + le rapport complet en lecture (titre = nom, « Nur lesen », ses onglets Jahr/Monat/KW/Tag et sa propre barre de période).
- Sous `:datenschutz` : **« Schwärzen »** sous chaque champ non vide → « Diesen Text endgültig schwärzen? » « Er wird gelöscht und kann nicht wiederhergestellt werden. Die Person sieht unter „Meine Daten“, dass die Geschäftsführung geschwärzt hat. » (rouge, `gefahr`) → « — geschwärzt — » ; erreur « Nicht geschwärzt — bitte erneut versuchen. ».
- Sous `:dialog` : fils, « Rückmeldung schreiben », « Erledigt ohne Antwort » (GF) ; Admin lit.
- Règle : ne jamais montrer la marque « aus Vorschlag » à la GF ; aucune écriture du rapport d'autrui.

#### B.2.4 Stamm (A8, `StammEditor` ; FIX8 sans `tb-kopf`)
- Intro : « Funktionen, Aufgaben und Zuordnungen. Nichts wird gelöscht: Änderungen gelten ab einem Datum, die Vergangenheit bleibt. » (titre « Stammdaten Tagesbericht » porté par la bande / `aria-label`).
- Sections : **Funktionen** (« Neue Funktion », « Funktion anlegen », « Funktion umbenennen » « Umbenennen ab Datum », « Funktion archivieren », « Funktion wieder aktiv », « Farbe », « Reihenfolge der Funktionen » Nach oben/Nach unten ; vide « Noch keine Funktion angelegt. ») · **Aufgaben** par fonction (« Neue Aufgabe », « Aufgabe anlegen », « Aufgabe umbenennen », « Aufgabe entfällt » « Entfällt ab Datum », « Reihenfolge der Aufgaben », « Frühere Aufgaben (bleiben in den alten Berichten sichtbar) », « Keine aktuelle Aufgabe in dieser Funktion. ») · **Zuordnungen** (« Neue Zuordnung », Person/Konto, Funktion, « Rolle » Haupt/Vertretung, « gültig ab », « gültig bis (leer = offen) », « Zuordnung beenden » « Beenden ab Datum » ; « Noch keine Zuordnung. ») · **Funktion übergeben** (« Übergabe vorbereiten » : « Die Funktion geht ab dem Datum an die neue Person. Die bisherige Zuordnung endet am Vortag; die alten Berichte bleiben unverändert. », case « Die bisherige Person wird Vertretung ») · **Personen** (« Standard von/bis », couleur ; « Keine Büro-Konten bekannt. ») · **Einstellungen** (« Standardzeit des Büros: gilt für jede Person ohne eigene Standardzeit. »).
- Chaque geste → aperçu **« Was sich ändert »** (« {n} Änderungen … werden zusammen gespeichert (alles oder nichts) ») → « Übernehmen » / « Verwerfen » → « Gespeichert ». Erreurs serveur telles quelles. Choix : JosanWahl (« — Person wählen — », « — Funktion wählen — », « — keine — »). Large écran ≥ 1024 px : liste + formulaire en deux colonnes.
- **Manque** : Rang des remplaçants et case « geteilte Funktion » (D1 serveur, aucune UI ; voir D).

#### B.2.5 Stamm — Angaben Art. 13 (A+2b, `HinweisAngaben`, sous `:modul` seule, avant `:datenschutz`)
- Titre de section (h3) « Datenschutzhinweis · Angaben der Geschäftsführung (Art. 13 DSGVO) » ; état **« Art. 13 vollständig »** ou « noch offen: … » ; « Die Datenschutz-Information wird erst angezeigt, wenn der Datenschutzhinweis eingeschaltet ist. ».
- Six champs : « Verantwortlicher (Unternehmen, Anschrift) » (300) · « Kontakt für Datenschutzfragen » (200) · « KI-Dienstleister und Vertrag nach Art. 28 DSGVO » (500) · « Prüfung der Rechtsgrundlagen » (300) · « Unterschrift der Geschäftsführung » (200) · « Datum der Unterschrift » ; une ligne chacun.
- « Speichern » (« Wird gespeichert … » → « Gespeichert. » / « Gespeichert — Art. 13 vollständig. » / « Gespeichert — neue Fassung » / « Keine Änderung — der gespeicherte Stand ist schon so. ») ; avertissement « Ist der Text vollständig, ergibt jede weitere Änderung eine neue Fassung: Alle bestätigen den Hinweis dann erneut. » ; « Fassung », « zuletzt gespeichert am », « unterschrieben am », « noch nichts gespeichert » ; PT409 → « Neu laden » (« „Neu laden“ holt den gespeicherten Stand; die Eingaben hier gehen dabei verloren. ») ; **« Vorschau »** / « Vorschau schließen » (le texte tel que chacun le lira).
- Règle : aucun nom technique de clé à l'écran ; jamais de donnée réelle dans le dépôt (saisi dans l'app par la GF).

#### B.2.6 Stand (A12 · `:erinnerung` ; aussi vue autonome « Tagesbericht · Stand » pour GF/QM/admin, `ErfassungsStand`)
- Titre « Tagesbericht · Stand » / « Wer ist mit dem Tagesbericht nicht auf dem Laufenden? » ; filtre « Zeitraum » : **Diese Woche · Dieser Monat · Letzte 30 Tage** ; « offen zählt bis gestern ».
- Groupes : « Nicht auf dem Laufenden » (le plus de jours ouverts en haut) puis « Auf dem Laufenden ». Par personne : nom, « {n} Tage offen » + dates en pastilles (« Offene Tage »), « Zuletzt erfasst » (« noch nichts »), « Zuletzt erinnert » (« noch nie »).
- **« Erinnern »** (44 px) → « Vorschau der Erinnerung » (« Erinnerung: Bitte trage deinen Tagesbericht für … nach. », « An … ») → **« Über Team senden »** / « Abbrechen » → « Wird gesendet … » → « Über Team gesendet. » ; échec Team : message + « Erneut versuchen ». Désactivé avec sa raison visible : « Heute schon erinnert », « Das bist du — dein eigener Bericht ».
- États : « Wird geladen … », « Tagesbericht-Stand konnte nicht geladen werden. », « Im Zeitraum ist niemand zugeordnet. ».
- Règle : **jamais** un texte, un statut, une heure de travail — seulement des dates.

#### B.2.7 Vertretung — Vertretungsplan (D3 · `:vertretung`)
- « Vertretungsplan » sur **deux semaines** de Werktage (« Zeitraum », ‹ Zurück · Weiter ›, « Heute ») ; « Vertretungsplan wird geladen … ».
- **« Hinweise »** : « ungedeckt — niemand vertritt » (rouge), « zwei Hauptverantwortliche, Funktion nicht geteilt — bitte eine Zuordnung beenden », « Abwesenheiten ohne Ende » ; « Jede Funktion ist in diesem Zeitraum gedeckt. ».
- **Matrice « Funktionen und Tage »** (Funktion × Werktag, indexée par date) : porteur (gehalten), « vertreten durch X » + Rang, **UNGEDECKT**, « geteilt », « zwei Inhaber » ; compteurs « Tage ungedeckt (ab heute) », « Tage in Vertretung (ab heute) ».
- **« Last je Person »** / « Last: Funktionen je Person und Tag » : le **nombre** de fonctions portées (≥ 3 en ambre) — jamais une note.
- **« Abwesenheiten »** de la période : « abwesend seit », von/bis, « selbst eingetragen » / « eingetragen von der Leitung », « rückwirkend eingetragen » ; vide « Keine Abwesenheit in diesem Zeitraum. ».
- **« Heute vertreten »** : choisir « Person » (« — Person wählen — », désactivé : « Zuerst eine Person wählen »), Von/Bis → « Eingetragen. Die Vertretung sieht: Funktion zu vertreten. » ; texte fixe **« Ohne Grund. Die Vertretung sieht nur: Funktion zu vertreten. »** ; rétroactif = confirmation ; PT409 → « Neu laden ».
- Règles : jamais un statut du jour, jamais un motif ; aucun lien Abwesenheit/Lohn (P6 NON).

#### B.2.8 Ziele (E3 · `:ziele`, `ZieleTeam`) + Zielgespräche (E4 · `:zielgespraech`)
- Trimestre « ‹ Q4 2026 › » (« Quartal », Zurück/Weiter/Heute).
- **« Zielkarten »** : une par Funktionsziel, triées par fonction ; jauge de l'objectif ; « Zielbezüge im Zeitraum » **par fonction** (< 2 auteurs : « kleine Gruppe — im Teamwert enthalten » ; « Team gesamt ») ; gestes : Messpunkt, Meilensteine, « Als erfüllt markieren » / « Als offen markieren », **« Abschließen »** (« Ergebnis festhalten » : erreicht · teilweise erreicht · nicht erreicht + « Warum — woran lag es? (bei „teilweise“ oder „nicht erreicht“) »), « Archivieren » ; vide « Für dieses Quartal sind keine Funktionsziele hinterlegt. ».
- **« Hindernis-Tafel »** : Funktion × Art, jours distincts, marque « wiederkehrend » (≥ 3 jours ouvrés sur 10) ; texte fixe **« Tage mit diesem Hindernis je Funktion — um es zu beheben, nicht um zu fragen, wer es gemeldet hat. »** ; clic → « Auszüge » (date, tâche, texte, **sans auteur**) ; vide « Keine Hindernisse in diesem Quartal. ».
- **« Entwicklungsziele »** : titre, personne, Stand (tenu par la personne) — « Ohne Ergebnis, ohne Bewertung: den Stand führt die Person selbst. » ; vide « Keine Entwicklungsziele in diesem Zeitraum. ».
- Formulaires : **« Funktionsziel anlegen »** (Funktion, Titel, Beschreibung, « Messart » : Messpunkt (Zahl, von Hand) · Meilensteine · Ja/Nein ; « Einheit (Stand der Arbeit, z. B. „offene Rückfragen“) », « Startwert », « Zielwert », « Richtung » höchstens/mindestens ; « Meilensteine (einer je Zeile, höchstens 12) » ; « Ziel anlegen ») ; **« Entwicklungsziel festhalten (mit der Person vereinbart) »** (« Mit der Person vereinbart; den Stand führt sie selbst. Kein Ergebnis, keine Bewertung, kein Vergleich. » ; « Festhalten »). Messwert : « Bitte eine ganze Zahl von 0 bis 1.000.000 eingeben. ».
- **Zielgespräche** (E4, sous Ziele) : vue d'ensemble par personne « Letztes » / « Nächstes » / statut (**des dates, aucun chiffre**, ordre des noms) ; « Öffnen » une personne : **« Zielgespräch planen »** (« Datum des Zielgesprächs »), « Verschieben » (« Neues Datum »), « Absagen » ; « Vorbereitung der Person (freigegeben) » ou « Die Vorbereitung ist noch nicht freigegeben. » ; **Protokoll** : « Protokoll in vier Teilen: Rückblick, Unterstützung, Entwicklungsziele, Vereinbarungen. Die Person sieht es nach dem Abschließen. » — « Rückblick hinzufügen » (« Ziel » « — Ziel wählen — », « Stand in einem Satz »), « Hindernisse & Unterstützung » (« Maßnahme hinzufügen », « Wer », « Bis (freiwillig) »), « Entwicklungsziel vorschlagen » (« Entwicklungsziele (entstehen erst, wenn die Person bestätigt) »), « Vereinbarungen », « Entfernen » ; « Entwurf speichern » ; « Antwort der Person bis » ; **« Gespräch abschließen »** ; « Stellungnahme der Person ». Vide : « Noch keine Person im Tagesbericht. ».
- Règles (banc « Brandmauer ») : **aucun objectif chiffré par personne, aucune note, aucun classement, aucun tri/couleur/comparaison entre personnes, aucun export par personne, aucun lien prime** (P4) ; RPC de jauge sans `profil_id` ; Admin lit le Zielgespräch (aucun bouton), mais **écrit** les Ziele.

#### B.2.9 Aufträge (G1 · `:auftrag`, `AuftraegeLeitung`)
- **« Auftrag an Funktion »** : « Funktion » (« — Funktion wählen — »), « Abteilung der Funktion » (« — Abteilung wählen — », « Abteilung speichern » → « Abteilung gespeichert. », posée une fois), « Titel », **« Frist · Tag » + « Frist · Uhrzeit » obligatoires**, « Beschreibung (optional) » ; ligne « Heute: der Titular / die Titulare / die Vertretung » ou « Heute nicht besetzt » ; « Die Person des Tages erhält ihn: Titular, sonst Vertretung. » ; « Auftrag senden » → « Wird gesendet … » → « Auftrag gesendet. » ; « Aufgabe fehlt — bitte erneut senden ».
- **Tuile par fonction** : offen · ohne Quittung · überfällig · übernommen — « Je Funktion, nie je Person. ».
- **Liste « Aufträge der letzten 60 Tage »** : état + réception (« Übernommen vom Titular » / « Übernommen von der Vertretung », rôle et date) ; vide « Noch keine Aufträge. » ; erreur + « Erneut versuchen ».
- Prüfen / Unzureichend / Zurückziehen : dans Meine Aufgaben / Koordination (hors module).

#### B.2.10 Abläufe (G2 · `:ablauf`, `AblaufVerwaltung`)
- **« Ablaufvorlagen »** : « Neuer Ablauf » / « Ablauf bearbeiten » : « Name », 1 à 8 étapes (« Schritt », « Funktion » « — wählen — », « Titel », « Frist (Werktage) », « Schritt hinzufügen », « Schritt entfernen », « Höchstens 8 Schritte ») ; « Speichern » (→ « Ablauf gespeichert. »), « Archivieren » / « Wieder aktiv », « Starten » avec « Anlass » (→ « Ablauf gestartet. » ; même modèle + même Anlass = même dossier). Vide « Noch kein Ablauf. ».
- **« Laufende Abläufe »** : chaque dossier et ses étapes : **Erledigt · Offen · Wartet auf Weitergabe · Später · Storniert** ; gestes « An ‹Funktion› weitergeben » (→ « Weitergegeben. » ; refus « vorgaenger_offen »), « Weitergaben eintragen » (→ « Weitergaben eingetragen. »), « Ablauf abbrechen » + « Grund » (→ « Ablauf abgebrochen. ») ; vide « Kein Ablauf läuft. » ; « Abläufe werden geladen … ».
- Règles : fonctions = **texte** (P5, jamais un lien, même vers la paie) ; aucun nom de porteur affiché.

#### B.2.11 Vorschläge (G3 · `:lernen`, `LernVorschlaege`)
- « Vorschläge für feste Aufgaben » ; intro : « Texte, die sich in den Berichten einer Funktion wiederholen (an 3 verschiedenen Tagen in 4 Wochen). » + **« Nie je Person; Texte mit Beträgen oder Namen werden nie vorgeschlagen. »** ; groupes par fonction ; par proposition : texte, méta.
- GF : **« Als Thema übernehmen »** (« Titel der festen Aufgabe (gilt ab heute) », 1–120 car.) → « Übernehmen » → « Als feste Aufgabe übernommen. » ; **« Ablehnen »** (« Grund (Pflicht) », 3–300) → « Abgelehnt — dieser Vorschlag kommt nicht wieder. ». Admin : « Nur die Geschäftsführung entscheidet über Vorschläge. » (pas de gestes). Boutons désactivés disent pourquoi.
- États : « Vorschläge werden berechnet … », « Lernvorschläge konnten nicht geladen werden. », « Keine Vorschläge — nichts wiederholt sich gerade. », « Nicht entschieden — bitte erneut versuchen. ».
- Zéro cloche, zéro pastille.

#### B.2.12 Übergaben (Leitung) — lecture des notes D4
- Dans le code r1b : bloc « Übergaben (Leitung) » de `UebergabeNotiz`, monté **dans Mein Tagesbericht** (pour soi) ; aucun onglet Team. Voir D.

---

### B.3 Vue « Tagesbericht · Stand » (vue `tagesbericht_stand`)
- Même écran que B.2.6, monté seul (QM, GF, admin), sous `:modul` **et** `:erinnerung`, avec sa propre annonce à la bande. Le QM n'a que cela.

### B.4 Josan / Diktat (récapitulatif)
- Josan ne vit **que** dans la carte du soir (B.1.6) et comme source du brouillon F2 (« Josan », comptes d'ordres soldés). Aucune porte d'écriture, aucun écran Josan propre dans le module. Le rond Josan de la maison reste à sa place (FIX9 règle la barre basse au-dessus).
- Dictée : B.1.7, sous chaque champ, appareil seul.

### B.5 Ce qui n'a PAS d'écran (et ne doit pas en avoir)
- Purge de conservation (`tagesbericht_aufbewahrung_purgen`, clé `:aufbewahrung_loeschen`) : service_role, à blanc par défaut — **aucun écran**.
- Job des cloches D4 (`tagesbericht_uebergabe_glocken`) : cron de M8.
- Brouillons sur l'appareil : seulement le bandeau F1 et la reprise.

---

## C. Contraintes de design non négociables

### C.1 Coque et en-tête
- **Pas de gros en-tête propre, jamais de `tb-kopf` en scène** : la **bande du Ressort** (ZentraleBand : bande nuit, titre du Ressort en or, pastilles = onglets, l'active en or) porte titre et onglets via `useModulBandMelden(view, { bereiche, aktiv, onWahl, zentrale })`. Repli seulement si la bande est absente (`ui:entete_alle_1123` AUS) : une ligne de titre discrète + `tablist`. Les maquettes T9 à gros en-tête sombre sont **écartées** (v7 §5).
- En lecture (`nurLesen`, Stand monté en onglet) rien n'est annoncé : la bande appartient à l'écran d'équipe. Une seule barre de période et un seul en-tête à l'écran (correctif Lesen).
- `src/legacy/App.jsx`, `styles.js`, `roles.js`, `enteteModell.js`, notifications, dispoteam, todo : **hors module, jeton du coordinateur**, remplacement de lignes seulement. Le redesign doit tenir **dans `src/styles/tagesbericht.js` et les composants du module**.
- **Clé AUS = octet pour octet** : chaque changement visuel sous une clé ; bancs d'empreintes (sha256) et `useId` stables (une case unique pour Hinweis / brouillons / Ablauf-Schritte, FIX8).

### C.2 Feuille et jetons
- Feuille `src/styles/tagesbericht.js` : **seulement des jetons** (`var(--…)`, `color-mix`) ; aucun hex, rgba, dégradé, `!important` ; aucune position fixe/collante (exception nommée : `.tb-schnell-leiste`), aucun `z-index`, `transform`, filtre ; pas de bloc d'impression. Composants : **seulement des classes `tb-*`** du contrat §4, aucune couleur en ligne (largeur de segment en ligne tolérée).
- Sections de la feuille (ordre de cascade, à respecter) : 1 couleurs locales · 2 cadre · 3 navigation de période · 4 année · 5 mois · 6 KW · 7 jour · 8 tuiles · 9 personnes · 10 matrices · 11 Status-Spiegel · 12 calendrier d'équipe · 13 Stamm · 16 champ d'écriture · 14 téléphone · 15 mouvement réduit · 18 Datenschutz · 21 Lernen · 19 Schnell · 17 Stand (toujours la dernière) ; lots à venir : §16 bis Ziele, §18 Dialog (B dit §22), §20 Vertretung, §19 Vorrat (C, conflit de numéro), §25 Ablauf, §26 Auftrag, §28 Übergabe, §29 Angaben.
- **Jetons de la maison** (palette « Atelier » : ivoire chaud + or profond) : surfaces `--grund` (clair `#F6F4EE`, sombre `#141922`), `--flaeche` (`#FFFFFF` / `#1B222D`), `--linie` (`#E6E1D6` / `#28323F`), encre `--tinte` (`#1C2027` / `#E4EAF2`), `--tx-body`, `--tx-muted` ; accent `--akzent` (or `#C9A44C`, **jamais porteur de texte sur fond pâle** : 2,73:1), texte or = `--akzent-tx` (`#6F5926` clair) ; statuts `--st-info` (bleu = **Vertretung**), `--st-ok`, `--st-warn`, `--st-gefahr`, `--st-neutral` (s'inversent en sombre). Ombres `--sh-1`, `--sh-2` (suivent le thème). Rayons `--r-s/m/l` 10/14/20, `--r-knopf` 13, `--r-voll`. Espacements `--sp-1…7` = 4/8/12/16/24/32/48. Typo : `var(--jf)` = Inter, system-ui… ; mono `--jf-mono` ; échelle `--fs-3xs…5xl` (9 · 10 · 11 · 12 · 13 · 15 · 17 · 19 · 22 · 26 · 30 px au cran 100 %, recalculée au cran de lecture choisi) ; le corps du module = `--fs-md`, titres `--fs-xl` poids 650. Serif éditorial de la maison réservé aux grands affichages, **jamais aux données opérationnelles**.
- 12 couleurs de registre et 10 statuts = **variables locales** posées par classe (`.tb-farbe-<key>` → `--tb-farbe`, `--tb-farbe-fl` ; `.tb-status-<key>` → `--tb-st`, `--tb-st-fl`, `--tb-st-rand`), mélanges des jetons de statut ; aplat 14 % clair / 22 % sombre.
- Sombre : `[data-theme=dark]` (pas `prefers-color-scheme` dans l'app).

### C.3 Accessibilité et mesures du banc
- Contraste **≥ 4,5:1** de tout texte (placeholders compris), sur sa surface **et** sur son aplat, clair **et** sombre (mesuré au banc `styles.test.js` et au banc visuel).
- Cibles **≥ 44 × 44 px** (`tb-knopf`, `button.tb-hinweis`, `tb-schwaerzen`, puces, `summary`, onglets, flèches, cases du calendrier).
- Largeurs **360 / 390 / 1500 px** : `scrollWidth ≤ innerWidth` (aucun débord ; matrices et calendrier défilent dans **leur** cadre, jamais la page), console propre, pas de `undefined`/`NaN`/« Invalid Date »/`[object Object]`.
- Champs : police ≥ 16 px (pas de zoom iOS) ; `role=tablist/tab/tabpanel`, `radiogroup`, `grid`, `toolbar` avec flèches ; un seul arrêt de Tab par groupe ; focus toujours visible et rendu au bon bouton après un geste ; une seule région `role=status` par éditeur ; `prefers-reduced-motion` respecté.
- **Jamais de liste native** `<select>` : JosanWahl (Wortlaut 459). Boîtes de confirmation : `frage()` de la maison (rouge `gefahr` seulement pour l'irréversible : Schwärzen). Un bouton désactivé dit pourquoi (`title`, S38/FIX7).

### C.4 Desktop d'abord (décision du propriétaire), téléphone aussi
- Les Mitarbeiter remplissent surtout au **PC** : l'écran Tag doit être pensé pour 1280–1500 px (deux colonnes possibles : travail | contexte — KW, Vertretung, Josan, Vorschlag ; largeur de lecture confortable des champs de 8 lignes), puis dégradé en une colonne < 640 px (repli des tâches, barre basse). Raccourcis clavier existants (Strg/Cmd+S, Strg+B/I/U, Échap) à rendre visibles au bureau.

### C.5 Règles DSGVO et paie visibles à l'écran
- **Paie : interdite** — aucun lien, aucun montant, aucune heure vers la paie ; « Die Stunden gehen in keine Lohnabrechnung. » ; pas de compteur Lohn (P2 NON) ; pas de fiche Personal pour les bureaux (P6 NON) ; liens de chaîne vers la paie = texte (P5).
- **Motif d'absence : nulle part** hors du jour de la personne. Remplaçant : « Funktion zu vertreten », jamais Urlaub/Krank/Frei, jamais fenêtre, source, date de pose, nom/uuid du titulaire. Textes fixes à garder visibles : « Ohne Grund: niemand sieht, warum. … », « Bitte keinen Grund der Abwesenheit angeben. », « Ohne Grund. Die Vertretung sieht nur: Funktion zu vertreten. ».
- **Par fonction, jamais par personne** pour toute mesure (jauges, Hindernisse, réserve, apprentissage, Aufträge) ; seuil 2 auteurs (« kleine Gruppe ») ; mentions fixes « Stand der Arbeit, nicht der Person. », « Je Funktion, nie je Person. », « Nie je Person; … ».
- **Proposer ≠ écrire** : étiquettes « Vorschlag – nicht gespeichert », « aus Vorschlag », « Josan schlägt nur vor … » ; rien sans geste ; jamais d'écrasement.
- **Information Art. 13** (carte, « Verstanden », pas consentement) ; Art. 15/20 « Meine Daten » / « Als Datei herunterladen » ; Art. 17 « Schwärzen » / « Verlauf schwärzen » / « — geschwärzt — » ; Art. 21 « Vorschlag abschalten », « Zustimmung zurückziehen » ; Zielgespräch privé jusqu'à « freigeben ».
- Texte utilisateur = **texte brut** (petite syntaxe), **jamais d'HTML**.
- Aucune cloche/pastille neuve hors celles listées (B.0.3) ; « Zéro cloche » pour C et G3.

### C.6 Textes allemands
- Tout texte d'écran en allemand par `tt()` ; tutoiement « du » pour la personne (« Deine Antwort », « Mein Tagesbericht ») ; vocabulaire du classeur (Erledigt, Geplant, Zielbezug & Hindernisse, KW, Soll, Quote, Nachgetragen). Pas de nom technique de clé ni de code d'erreur à l'écran (sauf message serveur 22023 en allemand). Dates allemandes (« Dienstag, 25. November », « TT.MM. »), fuseau Europe/Berlin, fériés RP.

---

## D. Points ouverts et contradictions (concept ↔ code ↔ lots)

1. **Desktop d'abord vs T9** : T9 posait « le téléphone d'abord pour écrire, le bureau pour lire » et les maquettes 1–2 sont pensées 390 px ; le propriétaire dit **PC d'abord** pour la saisie. Le Tag actuel n'a aucune mise en page deux colonnes (seul le Stamm ≥ 1024 et la feuille « Groß schreiben » ≥ 900). À dessiner.
2. **Leitsatz** : v7 et annexe UX tranchées « **en bas de page** » ; le code le rend **en haut** (`<p class="tb-leitsatz">` juste après l'en-tête, et dans le `satz` de la bande quand il n'y a pas de fonction). Contradiction à corriger dans le redesign.
3. **Ordre des blocs au-dessus du jour** : D3 (MeineVertretung), D4 (UebergabeNotiz, « après le panneau » ; D3 doit l'absorber), G1 (AuftraegeBlock), G2 (case du Hinweis), F1 (bandeau brouillons, même case), A+2 (Hinweis, même case) — chaque lot a choisi sa place seul ; aucun ordre commun n'est écrit. À fixer (proposition : Hinweis → Vertretung/Übergabe → Aufträge/Ablauf → jour → Ziele → Zielgespräch).
4. **Ordre des onglets Team** : chaque lot « s'ajoute en dernier » (Stand, Vertretung, Ziele, Aufträge, Abläufe, Vorschläge) ; B+E impose « …, Vertretung, Ziele, Vorschläge » ; G1/G2 ne connaissent pas Ziele/Vertretung. **10 onglets** possibles : la bande à pastilles doit tenir 10 entrées à 1500 px et au téléphone (libellés courts).
5. **Bits de repeinte de la coque en collision** : B+E (`2c7b702064`) : `tagesberichtSchalterStand` = 1|2 + 4 (dialog) + 8 (ziele), bit 16 réservé à vertretung ; **D (patchs d-int) ajoute `+2` pour vertretung**, qui recouvre `:erinnerung` (2) et produit 4 = « dialog » (modul+erinnerung+vertretung). À aligner à l'intégration (bit 16).
6. **Rang des remplaçants et « geteilte Funktion »** (Q6) : D1 serveur les a ; **aucune UI** (StammEditor inchangé, `stamm_schreiben` « übergeht » rang/geteilt). Où la leitung les pose-t-elle ? Écran manquant au Stamm.
7. **Übergabe/Rückgabe-Notiz** : concept D (« Rückgabe-Notiz au retour », « Gelesen und übernommen ») non livré ; D4 r1b ne fait que la note liée à une fenêtre ; MeineVertretung porte des libellés « Übergabe »/« Rückgabe » sans contenu. Et **« Übergaben (Leitung) » n'est monté que dans Mein Tagesbericht** (pour soi) : la GF/l'Admin sans profil principal bureau ne le voient nulle part → il faut un lieu dans Team (Vertretungsplan ?).
8. **Deux façons de déclarer une absence future** : statut Urlaub/Frei à l'avance (Tag, ≤ J+90, Stufe A) **et** « Ich bin abwesend » (fenêtre D1, sans motif). Le statut révèle la catégorie (Urlaub) à la GF ; la fenêtre non. Le redesign doit hiérarchiser (la fenêtre d'abord ?) — décision à prendre.
9. **Collisions de vocabulaire** : « Vorschlag » = proposition d'heure (Tag), brouillon F2 « Aus dem Cockpit », carte Josan, onglet G3 « Vorschläge », « Vorschläge aus dem Cockpit » (C) ; « Offene Punkte » = Braucht GF (B) et rubrique de MeineVertretung, « Keine offenen Punkte » (C) ; « Übergabe » = « Funktion übergeben » (Stamm, dauerhaft) et Übergabe-Notiz (D4) ; « Weitergeben » = offrir une tâche à un collègue (B) et relais de chaîne (G2) ; « Aufgabe » vs « Thema » (Stamm dit Aufgaben, bande dit « Themen », SchnellLeiste « Themen »). À unifier dans les textes.
10. **Mesures par personne déjà présentes (§87)** : le principe 4 « par fonction, jamais par personne » contredit le Team-Cockpit de la Stufe A (tuiles filtrables par personne, PersonenKarten avec quote, matrices par personne, Status-Spiegel par personne ; seule la colonne Zielbezüge part sous `:ziele`) et le Vertretungsplan (« Last je Person », admis par v7 en nombre de fonctions). Pas de Betriebsrat (Q1), mais le redesign ne doit **pas** renforcer ces chiffres (pas de classement, pas de couleur de performance).
11. **Tutoiement / vouvoiement** : la personne est tutoyée ; le Lesen de la GF vouvoie (« Wessen Tagesbericht möchten Sie lesen? »), le reste de la leitung est impersonnel. À harmoniser.
12. **Admin** : lit seulement le Dialog et Lernen, mais **écrit** les Ziele (décision k97p 4) et le Stamm ; v7 annexe B « l'Admin lit seulement » (Rückmeldungen). Les écrans doivent montrer clairement « Nur lesen » par onglet pour l'Admin.
13. **Codes de conflit** : le jour garde 40001, toutes les étapes PT409 ; même texte à l'écran, mais F1 propose deux colonnes alors que les étapes proposent seulement « Neu laden » (A+2b : la saisie locale est perdue). Comportement à unifier visuellement.
14. **Dictée sur PC** : la reconnaissance « sur l'appareil » sera rarement disponible au bureau → aucun bouton ; ne pas réserver de place.
15. **Josan à 16 h** : au bureau, la carte paraît en fin d'après-midi seulement ; une minuterie unique. Le F2 « Josan » (comptes d'ordres) double partiellement la carte F3.
16. **F2 et F1 doublonnent** « Seit deinem letzten Bericht » (géré par `ohneLetzten`) : un seul bloc à dessiner.
17. **Weitergabe vs « Weitergabe »-bloc** : la tâche reçue s'écrit dans le rapport du **receveur** (bloc `tb-funktion--weitergabe`) — distinguer visuellement des blocs Vertretung (bleu) et des siennes.
18. **G2 DSGVO** : `ablauf_empfaenger` rend au bureau l'uuid du porteur (révèle indirectement l'absence du titulaire) — ouvert (RENDU uh17) ; et question propriétaire : écriture du dossier par les porteurs.
19. **G1 temps 2** : `traegerAm` encore en stub (« Heute bei » dépend de D1) ; « Erledigt melden » vit dans Meine Aufgaben (deux lieux) ; délai de 4 h = horloge serveur, jour ouvré non modélisé (17:00 → visible par la Vertretung à 21:00).
20. **F3 filtre paie** : « Tourabrechnung » et « Krankenwagen » désormais écartés (exception seulement sur décision).
21. **C** : la file des décisions vient de la coque (`vorratWelt`, patch C-APP-PATCH, jeton) ; sans elle « Vorrat nicht gemessen ». Pas de photo du lundi (C3 non programmé), pas de charge par personne (T9 maquette 4 refusée).
22. **T9 « Rückmeldung (3) »** (pastille compteur dans la bande) : non retenu par le code (règle « zéro pastille neuve » ; la tuile « Braucht GF » au cockpit suffit). Le redesign ne doit pas réintroduire de compteur.
23. **Anciens bloquants B3/B4** (Monat 16–27 px, Jahr « 0 % » coupé) et « Lesen deux barres » : à re-mesurer au banc visuel à chaque tête intégrée ; ce sont les deux vues les plus fragiles.
24. **A-ersatz** (Teamleiter ne lit plus) : hors module, intégration non vérifiée ici ; le bouton « Zu „Mein Tagesbericht“ » et le lien GF doivent suivre le même style premium (classes de la maison `hint`, `linkbtn`).
25. **Clé `:uebergabe`** exige trois clés (modul + vertretung + uebergabe) ; **`:zielgespraech`** exige ziele ; G1/G2 attendent D1 en prod. Le redesign doit prévoir chaque combinaison partielle (écran cohérent quand seule une partie est allumée).

---
Fichiers de travail (copies à blanc, hors dépôt) : `scratchpad/inv/` (base e7448b1dd1, B+E `be/`, D appliqué `dint/`, composants des lots `x/`).
