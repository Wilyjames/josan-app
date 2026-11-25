# Inventaire de l'interface — module Tagesbericht (pour la maquette)

Lu le 25.11.2026, en lecture seule (aucun banc lancé, rien modifié). Sources : `git show`/`git archive` des têtes suivantes.

| Lot(s) | Branche · tête | Statut |
|---|---|---|
| A (A1–A10 : socle, vues, cockpit, calendrier, Stamm), A11 (texte riche), A12 (Stand + Erinnerung), A-ersatz (renvoi depuis « Meine Aufgaben »), A+2 (Datenschutz), F1 (saisie éclair), G3 (Lernen), FIX5/6/7 | `claude/nice-brown-3bubyx` · e7448b1dd1 | **BASE déployable** (toutes les clés `null` dans ETAT-CIBLE : code prêt, clés éteintes) |
| B (Dialog), E (Ziele E1–E3), A+3 (DSGVO des étapes) | `claude/pensive-fermat-3zt4wa` · 2b088865ae | en relecture |
| D3 (Vertretung) | **absente de la tête TB.2** (« livraison B+E SANS D3 ») ; présente seulement sur `ersatz/tb-e4-zielgespraech-r1` (bâtie sur l'ancienne tête TB.2 62deb3d85b) | en relecture |
| E4 (Zielgespräch) | `ersatz/tb-e4-zielgespraech-r1` · dc850d28f4 (contient B+E+D3, **pas** A+3) | en relecture |
| C (Wochenvorrat) | `m3/tb-c-vorrat-r3` · f2eb263fe2 | en relecture |
| D4 (Übergabe) | `m3/tb-d4-uebergabe-r1b` · c4935c3b9b (exige la clé `tagesbericht:vertretung` de D1) | en relecture |
| D1 / D2 | **aucune branche `m3/tb-d1*` ni `m3/tb-d2*`** (seulement d4) | — |
| F2 (Vorschlag « Aus dem Cockpit ») | `ersatz/tb-f2-vorschlag-r1` · 68c7fdc1b6 | en relecture |
| F3 (Josan, carte du soir), F4 (Diktat) | `ersatz/tb-f3f4-josan-diktat-r2` · c90275dd58 (base a4b30c6b25 = base moins le seul commit « G3 fix ») | en relecture |
| G1 (Aufträge) | `ersatz/tb-g1-auftrag-r2` · 711357a970 | en relecture |
| G2 (Abläufe) | `ersatz/tb-g2-ablauf-r1` · 39786f1038 | en relecture |

« A+2b » : aucun élément de ce nom dans les fichiers ni les commits de TB.2. A+1b (purge) n'a **aucun écran** (service_role seul, clé `tagesbericht:aufbewahrung_loeschen`).

Règle commune de rendu : chaque clé éteinte rend **l'écran d'hier, au même octet**. Toutes les clés n'agissent qu'avec `tagesbericht:modul = an`. Une clé F1 (`tagesbericht:schnell`) et F3/F4 (`:josan`, `:diktat`) sont côté client seul (absentes d'ETAT-CIBLE).

Clés et dépendances :
- `tagesbericht:modul` (A) — tout le module.
- `tagesbericht:erinnerung` (A12) — vue « Tagesbericht · Stand » + onglet « Stand ».
- `tagesbericht:datenschutz` (A+2, puis A+3) — Datenschutzhinweis, « Meine Daten », « Schwärzen ».
- `tagesbericht:schnell` (F1) — saisie éclair dans l'onglet Tag.
- `tagesbericht:lernen` (G3) — onglet « Vorschläge ».
- `tagesbericht:dialog` (B) — fil de Rückmeldungen, « Braucht GF », « Weitergeben », tuile « Offene Punkte ».
- `tagesbericht:ziele` (E) — « Meine Ziele », « Bezug zu Ziel / Hindernis », onglet « Ziele ».
- `tagesbericht:zielgespraech` (E4) — exige aussi `:ziele`.
- `tagesbericht:vertretung` (D1/D3) — « Meine Vertretung », onglet « Vertretung ».
- `tagesbericht:uebergabe` (D4) — exige aussi `:vertretung`.
- `tagesbericht:vorrat` (C) — bloc « Wochenvorrat » de l'onglet KW.
- `tagesbericht:vorschlag` (F2) — panneau « Aus dem Cockpit » et marque « aus Vorschlag ».
- `tagesbericht:josan` (F3), `tagesbericht:diktat` (F4).
- `tagesbericht:auftrag` (G1), `tagesbericht:ablauf` (G2).
- `tagesbericht:aufbewahrung_loeschen` — aucun écran.

---

## 1. Points d'entrée dans l'app

| Entrée | Où | Rôle | Clé · lot |
|---|---|---|---|
| Groupe de menu **« TAGESBERICHT »** | navigation latérale, juste AVANT « Mein Konto » (dernier), icône « doc » | dès qu'une des vues ci-dessous est permise | modul · A |
| Entrée **« Mein Tagesbericht »** (vue `tagesbericht`) | dans ce groupe | **profil principal** d'un compte bureau (`role = disposition`) : Mitarbeiter bureau, Teamleiter, QM, GF/Admin s'ils ont un compte bureau. Un compte à plusieurs profils : seulement son profil principal. Mitarbeiter non-bureau : rien | modul · A |
| Entrée **« Tagesberichte Team »** (vue `tagesberichte_team`) | dans ce groupe | Leitung = `sonder.vollzugriff` (Geschäftsführung, Administrator). Teamleiter : **rien de plus** (décision 25.11 : aucun droit neuf) | modul · A |
| Entrée **« Tagesbericht · Stand »** (vue `tagesbericht_stand`) | dans ce groupe | QM, GF, Administrator (`sonder.tagesbericht_stand`, standard master+chefin+qm) et Leitung | modul + erinnerung · A12 |
| Bande du Ressort (pastilles d'onglets en tête d'écran) | coque, si `ui:entete_alle_1123` (n°1058) est allumée ; sinon chaque écran montre sa ligne de titre « de repli » et ses propres onglets | tous | patch A10/A12 (enteteModell) |
| Coin **« Meine Aufgaben »** (vue `todos`, Bericht an die Leitung, période **Tag**) | carte de renvoi : « Deinen Tagesbericht schreibst du jetzt in „Mein Tagesbericht“. » + bouton **« Zu „Mein Tagesbericht“ »** ; puce « ☀ Tagesbericht » | profil principal bureau, ET au moins une affectation Tagesbericht en vigueur ce jour | modul · A-ersatz (déployable, patch App ligne 6126) |
| Cloches Team Dispo, rubrique **« Mitteilungen »** (filtre « Aufgaben ») | hors module (§6) | selon type | B, E4, D4 · relecture |
| Message direct Team (rappel) | Team Dispo, au nom de l'expéditeur | la personne en retard | erinnerung · A12 |
| Pas de tuile cockpit d'accueil, pas de pastille de compteur | — | — | (aucun lot n'en pose ; G3/C/F2/F3 disent explicitement « zéro cloche, zéro pastille ») |

---

## 2. Écrans principaux (nom allemand exact, qui, composants, téléphone/bureau)

Téléphone vs bureau : le code distingue `max-width:639.98px` (TagEditor en JS par `matchMedia`, et la §19 F1 des styles) et `max-width:640px` (§14 « le téléphone d'abord », 390/360 px) ; il y a aussi `min-width:900px` (feuille « Groß schreiben » à deux colonnes) et `min-width:1024px` (Stamm : formulaire « Was sich ändert » à droite). Différences notables au téléphone : tuiles 2 colonnes ; boutons des barres d'outils en pleine largeur ; navigation de période en grille ; calendrier serré ; **F1 : tâches repliées + « Alle aufklappen/Zuklappen » ; barre collante qui redevient statique quand le clavier est ouvert ; conflit en une colonne**.

| # | Écran (texte affiché) | Qui | Composant(s) | Lot |
|---|---|---|---|---|
| S0 | Carte de renvoi dans « Meine Aufgaben » | bureau | `todo/components/TodoEcke.jsx` (hors module) | A-ersatz · base |
| S1 | **« Mein Tagesbericht »** — onglets **Jahr · Monat · KW · Tag** (pas « Woche ») | profil principal | `MeinTagesbericht`, `PeriodenNavi`, `JahrAnsicht`, `MonatKalender` (+`KwFortschritt`), `KwLeiste`, `TagEditor`, `ThemaKarte`, `ZeitWahl`, `SchreibFeld`, `TextAnzeige` | A, A11 · base |
| S2 | **« Tagesbericht · Stand »** (vue autonome) | QM, GF, Admin | `ErfassungsStand` | A12 · base |
| S3 | **« Tagesberichte · Team »** — onglets (ordre ci-dessous) | GF, Admin | `TagesberichteTeam` | A · base |
| S3a | onglet **Cockpit** (titre « Team-Cockpit ») | GF, Admin | `TeamCockpit`, `KachelReihe`, `PersonenKarten`, `MonatsMatrix`, `StatusSpiegel` | A · base |
| S3b | onglet **Kalender** (« Teamkalender ») | GF, Admin | `TeamKalender` | A · base |
| S3c | onglet **Lesen** — choix de personne puis lecture | GF, Admin | `PersonLeser` → `MeinTagesbericht nurLesen` | A · base |
| S3d | onglet **Stamm** (« Stammdaten Tagesbericht ») avec 6 sous-onglets | GF, Admin | `StammEditor` | A · base |
| S3e | onglet **Stand** | GF, Admin (si `:erinnerung`) | `ErfassungsStand` (sans bande) | A12 · base |
| S3f | onglet **Vertretung** (« Vertretungsplan ») | GF, Admin | `Vertretungsplan` | D3 · relecture |
| S3g | onglet **Ziele** (+ « Zielgespräche » sous E4) | GF, Admin | `ZieleTeam`, `ZielKarte`, `ZielgespraecheTeam`, `ZielgespraechTeile` | E, E4 · relecture |
| S3h | onglet **Aufträge** | GF, Admin | `AuftraegeLeitung` | G1 · relecture |
| S3i | onglet **Vorschläge** (« Vorschläge für feste Aufgaben ») | GF décide ; Admin lit | `LernVorschlaege` | G3 · base |
| S3j | onglet **Abläufe** | GF, Admin | `AblaufVerwaltung` | G2 · relecture |
| S4 | Carte **« Datenschutzhinweis zum Tagesbericht »** (Fassung 1) | soi | `DatenschutzHinweis` | A+2 · base |
| S5 | Panneau **« Meine Daten im Tagesbericht »** (+ sections d'étapes) | soi | `MeineDaten`, `MeineDatenStufen` | A+2 base ; A+3 relecture |
| S6 | Feuille plein écran **« Groß schreiben »** (dialog modal) | qui écrit | `SchreibFeld` | A11 · base |
| S7 | Boîtes de confirmation maison (`frage`) | — | voir §4 | divers |

**Ordre des onglets de « Tagesberichte · Team »** (base) : Cockpit · Kalender · Lesen · Stamm · [Stand] · [Vorschläge]. Avec TB.2+D3+E4 : Cockpit · Kalender · Lesen · Stamm · [Stand] · [Vertretung] · [Ziele] · [Vorschläge]. G1 insère **[Aufträge] juste avant [Vorschläge]**. G2 ajoute **[Abläufe] tout à la fin** (après Vorschläge sur sa branche). L'ordre final avec tous les lots n'est pas encore tranché (branches séparées) : proposer à la maquette Cockpit · Kalender · Lesen · Stamm · Stand · Vertretung · Ziele · Aufträge · Vorschläge · Abläufe.
Barre de période commune (Jahr/Monat/KW, ‹ libellé ›, Heute) : seulement pour Cockpit, Kalender et Lesen sans personne ouverte ; masquée pour Stamm, Stand, Vorschläge, Vertretung (sa propre navi de semaines), Ziele (sa navi de trimestre), Aufträge, Abläufe.
Sous-titres des onglets (bande) : Cockpit « Quoten, Stunden und offene Tage des Teams. » · Kalender « Eine Zeile je Person, ein Feld je Tag. » · Lesen « Den Tagesbericht einer Person lesen. » · Stamm « Funktionen, Themen und Zuordnungen. » · Stand « Wer ist mit dem Tagesbericht nicht auf dem Laufenden? » · Vertretung « Wer welche Funktion an welchem Tag trägt. » · Ziele « Funktionsziele, Hindernisse je Funktion, Entwicklungsziele. » · Aufträge « Aufträge an Funktionen: senden und verfolgen. » · Vorschläge « Wiederkehrende Texte als feste Aufgaben übernehmen. » · Abläufe « Ketten von Funktionen: Vorlagen und laufende Abläufe. »

---

## 3. Blocs de chaque écran, dans l'ordre, avec la clé qui les allume

### S0 · Coin « Meine Aufgaben » (A-ersatz, base)
1. Puce « ☀ Tagesbericht » (période Tag) · 2. texte « Deinen Tagesbericht schreibst du jetzt in „Mein Tagesbericht“. » · 3. bouton « Zu „Mein Tagesbericht“ ». Sans affectation en vigueur ou clé AUS : le coin d'hier.

### S1 · « Mein Tagesbericht » — tête commune (toutes vues)
1. Ligne de titre de repli (si la bande ne porte pas les onglets) : « Mein Tagesbericht » + sous-ligne = fonctions du jour (« Funktion A · Funktion B (Vertretung) »). En lecture GF : le nom de la personne + « Nur lesen ». — modul · A
2. Leitsatz : « Ich werde Gespräche führen, bis wir gemeinsam unsere Ziele erreichen. » — A
3. [F1 `:schnell`] bandeau « Nicht gesendete Entwürfe auf diesem Gerät: » + un bouton « {TT.MM.} öffnen » par brouillon (autres jours) — F1 · base
4. Case Datenschutz :
   - clé `:datenschutz` AUS : bouton « Wer liest meinen Bericht? » qui déplie : « Deinen Tagesbericht lesen nur du und die Geschäftsführung (sowie die Administration). Vertretungen sehen nur, dass du abwesend bist — nie den Grund. Geänderte Texte werden nicht aufbewahrt. Die Stunden gehen in keine Lohnabrechnung. » — A
   - clé AN : carte « Datenschutzhinweis zum Tagesbericht » (tant que non confirmée) OU deux liens « Datenschutzhinweis » · « Meine Daten » — A+2 · base
5. [G2 `:ablauf`] « Meine Ablauf-Schritte » (dans la même case, après le Hinweis ; rien si aucune étape ouverte) — G2 · relecture
6. Onglets de repli (role tablist) Jahr · Monat · KW · Tag (onglet ouvert par défaut : Tag d'aujourd'hui ; dernier onglet choisi gardé sur l'appareil) — A
7. Navigation de période : ‹ (aria « Vorheriges Jahr/Monat/… ») · libellé (« 2026 », « November 2026 », « KW 48 · … », « Dienstag, 24.11.2026 ») · › · « Heute » — A
8. Panneau de la vue (ci-dessous)
9. [E `:ziele`] panneau repliable « Meine Ziele · Q4 2026 » — E · relecture
10. [E4 `:zielgespraech`] panneau repliable « Mein Zielgespräch » — E4 · relecture
11. [D4 `:uebergabe` (+`:vertretung`)] section « Übergabe » — D4 · relecture (D3 devrait la reprendre dans « Funktion zu vertreten » à l'intégration)

### S1.Jahr — vue année (A, base)
Grille de 12 mois (carte de chaleur tb-heat-0…4) : nom du mois, heures (« 8,5 Std. »), quote (« 87 % » ou « — »), mois courant marqué ; clic = onglet Monat. Légende : « kein Soll · unter 50 % · 50–79 % · 80–99 % · 100 % ».

### S1.Monat — calendrier du mois (A, base)
Tableau lun→dim + colonne « KW » ; chaque jour = bouton avec état (● erfasst, ○ offen, ▶ heute, week-end, Feiertag, Urlaub, Krank, Frei, hors mois/leer) et le libellé du statut ; colonne KW = bouton « x / n Tage » + heures de la semaine (ouvre KW). Légende : « erfasst · offen · heute · Wochenende · Feiertag · Urlaub · Krank · Frei ».

### S1.KW — bande de la semaine
1. Titre « KW 48 · 23.11.2026 – 29.11.2026 », progression « x / n Tage », heures — A
2. 7 jours (statut, heures, ● ○ ▶), clic = Tag — A
3. [C `:vorrat`] bloc **« Wochenvorrat »** sous la bande : sous-titre « Vorschläge aus dem Cockpit · KW … » ; par fonction (titulaire, puis « … · Vertretung am Mo 23.11., … ») ; par tâche fixe (ou « Ohne feste Aufgabe ») : texte du fait, « n offen », « Frist TT.MM. », « Quelle stumm — nicht gemessen », « Aufgabe läuft · status », « In Geplant übernommen am … » ; gestes ; pied « Quelle: Entscheidungen » — C · relecture

### S1.Tag — le jour (cœur)
Ordre d'affichage (union des lots) :
1. [G1 `:auftrag`] bloc **« Aufträge »** « an deine Funktionen » (rien s'il n'y en a pas) — G1 · relecture
2. [D3 `:vertretung`] bloc **« Meine Vertretung »** : « Funktion zu vertreten: X » (période, rang, tâches, « Übergabe von … » + note + points ouverts, bouton « Kann nicht vertreten ») ; ou « Du hast gemeldet: Kann nicht vertreten. Die nächste Vertretung ist dran. » + « Doch vertreten » ; repli `details` « Vertretung (nicht dran): X » (« Du bist an diesem Tag nicht an der Reihe. Schreiben kannst du trotzdem. ») ; « Demnächst » ; « Meine Abwesenheiten » (X → porteur / « noch niemand (im Vertretungsplan gemeldet) » ; « Rückgabe von … ») ; « Ich bin abwesend » (formulaire) — D3 · relecture. (L'ordre G1/D3 entre eux n'est pas tranché : branches séparées.)
3. **En-tête du jour** (`tb-tag-kopf`) : date longue (« Dienstag, 24. November 2026 »), KW, badge « Nachgetragen » ; **Status** :
   - F1 AUS : liste maison (JosanWahl) « — kein Status — » + 10 statuts (Büro, Einsatz, Außendienst, Bereitschaft, Schulung, Homeoffice, Urlaub, Krank, Frei, Feiertag) — A
   - F1 AN : puces Büro · Homeoffice · Außendienst · Urlaub (+ « Mehr … » pour les autres) ; le statut du dernier rapport **entouré en pointillé** (« wie zuletzt »), jamais choisi — F1
   - lecture : pastille du statut ou « Kein Status »
   - **Von / Bis** (saisie HH:MM au quart d'heure, 05:00–23:00), heures calculées (« 8,5 Std. » ou « — »)
   - F1 AUS : « Vorschlag: 09:00–17:30 » + « Übernehmen » ; F1 AN : bouton pointillé « Wie immer · 09:00–17:30 »
4. Ligne « Nicht gespeicherte Eingaben — bitte unter den Feldern prüfen und übernehmen. » (après conflit / brouillon plus vieux) — A
5. Jour futur : « Abwesenheit im Voraus eintragen — Aufgaben erst am Tag selbst » (≤ J+90, seul le statut Urlaub/Frei) ou « Zukünftiger Tag — Planung bitte unter „Geplant“ am heutigen Tag » (au-delà : lecture) — A
6. « Für diesen Tag sind keine Aufgaben hinterlegt. » (aucune tâche) — A
7. [F2 `:vorschlag`] panneau **« Aus dem Cockpit »** + étiquette « Vorschlag – nicht gespeichert » + « Vorschlag ansehen / ausblenden » (jour ≤ 7 jours passés, pas futur, pas Urlaub/Krank/Frei) — F2 · relecture
8. [F1] bloc **« Seit deinem letzten Bericht (Fr 20.11.) »** + « Alles wie geplant » ; une ligne par point « Titel · Geplant: … » avec « Erledigt » · « Noch offen » · « Entfällt » — F1 · base
9. [F1, téléphone] « Alle aufklappen » / « Zuklappen » — F1
10. **Blocs par fonction** (`tb-funktion`) : titre de la fonction ; variante « Vertretung » (bord/couleur propre) — A ; [B] variante « Übernommen · von {Vorname} » pour une tâche reçue par Weitergabe (`tb-funktion--weitergabe`) — B
11. **Carte de tâche** (`ThemaKarte`) : numéro, titre ; 3 champs « Erledigt — was genau? Ergebnis? » (aide « Pro Thema konkret, mit Bezug und Ergebnis »), « Geplante Tätigkeiten » (« Was steht als Nächstes an? Bis wann? »), « Zielbezug & Hindernisse » (« Beitrag zu den Abteilungszielen · Was blockiert? ») ; chaque champ = **SchreibFeld** (barre : Fett, Kursiv, Unterstrichen, Textmarker [Gelb/Grün/Blau/Rosa], Aufzählung, Nummerierung, Checkliste, Absatz, Vorschau, Groß schreiben ; compteur « n / 20000 », alerte ≥ 90 %) — A, A11
    - [F1 téléphone] carte repliée : titre + aperçu « · … » ou « „noch leer“ »
    - [F2] marque « aus Vorschlag » sous un champ repris (title « aus Vorschlag, bearbeitet » s'il a été retouché)
    - [F4 `:diktat`] bouton « Diktieren » sous chaque champ (seulement si la reconnaissance locale est prête)
    - [E `:ziele`] sous la carte : « Bezug zu Ziel » (liste « — kein Bezug — » + objectifs ; « · Entwicklungsziel », « (abgeschlossen) ») + case « Hindernis » + « Art des Hindernisses » (Rückmeldung fehlt · Information/Unterlage fehlt · Technik/System · Kapazität/Zeit · Extern (Kunde, Baustelle, Behörde) · Sonstiges) + aide « Bitte kurz im Feld „Zielbezug & Hindernisse“ beschreiben. » — E
    - [B `:dialog`] sous la carte : fil « Rückmeldungen (n) », marque « Braucht GF · dringend », bouton « Braucht GF » ou « Braucht GF · offen » + « Zurückziehen », « Weitergeben … » / « Weitergegeben an X · angeboten » + « Zurückziehen » — B
    - [A+2, lecture GF] « Schwärzen » sous chaque champ non vide ; champ vidé = « — geschwärzt — » — A+2
12. Erreur générale du jour (texte serveur 22023) ; erreur de Schwärzen — A, A+2
13. Conflit (F1 AUS) : bandeau « Ein anderes Gerät war schneller — bitte neu laden. » + « Neu laden » — A/FIX6
14. [B `:dialog`] sous le jour : « Rückmeldungen zum Tag » (Admin : « Nur lesen »), marque « Braucht GF » du jour, fil du jour, « Angebotene Aufgaben » (« Titel · Funktion · von {Vorname} · angeboten » + « Annehmen » / « Ablehnen ») — B
15. [F4] bande d'accord : « Zustimmung zurückziehen » (une fois par écran) — F4
16. [F3 `:josan`] carte du soir **« Josan · Dein Tag »** (aujourd'hui seulement, à partir de 16 h Berlin, pas en Urlaub/Krank/Frei) : « Vorschlag – nicht gespeichert », texte « Josan schlägt nur vor: Nichts kommt ohne deinen Klick in den Tagesbericht. Status und Zeiten setzt du selbst. », « Vorschlag ansehen / schließen », sections « Heute erledigt » / « Noch offen » — F3
17. Pied :
    - F1 AUS : bouton « Speichern » + état « Gespeichert / Nicht gespeichert / Wird gespeichert … / Offline — wird gesendet, sobald Verbindung besteht » — A
    - F1 AN : **barre basse collante** : « ✓ Gespeichert · 14:32 · 3 von 5 Themen », « Nächster offener Tag: Mo 23.11. », « Tag fertig » ; le conflit vit dans la barre — F1
    - lecture : aucun pied

### S2 / S3e · « Tagesbericht · Stand » (A12, base)
1. Ligne de titre de repli « **Tagesbericht · Stand** · Wer ist mit dem Tagesbericht nicht auf dem Laufenden? »
2. Filtre de période : « Diese Woche » · « Dieser Monat » · « Letzte 30 Tage »
3. Ligne « TT. Monat JJJJ – TT. Monat JJJJ · offen zählt bis gestern »
4. Groupe « Nicht auf dem Laufenden · n » puis « Auf dem Laufenden · n »
5. Par personne : nom ; « n Tage offen » / « 1 Tag offen » ou « Auf dem Laufenden » ; pastilles des jours (« Mo 23.11. ») ; « Zuletzt erfasst: … / noch nichts » ; « Zuletzt erinnert: … / noch nie » ; bouton « Erinnern » (ou grisé avec motif) ; aperçu : « An: {Name} · über Team », texte du rappel, « Über Team senden » / « Abbrechen » ; ligne d'issue.
Jamais de texte, statut ou heure du rapport.

### S3a · Cockpit (A, base) + B
0. [B `:dialog`] AU-DESSUS : tuile « Braucht GF » (nombre, « n dringend ») + liste « Offene Punkte » : « Name · TT.MM. · tâche ou „ganzer Tag“ · dringend » + anliegen, « Öffnen », « Erledigt » (GF seule) ; vide « Keine offenen Punkte. » — B · relecture
1. « Team-Cockpit » — « {période} · Stand {date} » ; 10 tuiles cliquables (filtre) : Mitarbeiter · erfasste Tage (+ « + n am Wochenende ») · Soll bis heute · offene Tage · Einsatztage · Gesamtstunden · Ø Std./Tag · Erfassungsquote · ohne Zeit · nachgetragen
2. Liste filtrée sous les tuiles : « Gefiltert: {tuile} » + « Filter aufheben » ; tableau Person / valeur / Tage ; vides : « Keine offenen Tage — alles erfasst. », « Kein erfasster Tag ohne Zeit. », « Kein Tag nachgetragen. », « Keine Einträge. »
3. « Schnellzugriff » — « Quote im Monat … » : cartes personne (monogramme coloré, nom, quote, « Zuletzt erfasst: … / noch nie », fonctions ou « Keine Funktion ») → ouvre Lesen
4. « Erfasste Tage je Monat » (matrice, ligne « TEAM GESAMT », cellule = ouvre le mois)
5. « Arbeitsstunden je Monat » (idem)
6. « Status-Spiegel » — « Tage je Status und Einträge im Zeitraum » : colonnes des 10 statuts + Themeneinträge · geplante Einträge · Zielbezüge · erfasste Tage + barre « Verteilung » ; [E `:ziele`] la colonne « Zielbezüge » disparaît
7. Légende : Feiertag · Urlaub · Krank · Frei · Eintrag fehlt · Heute

### S3b · Kalender (A, base)
Une ligne par personne, une case par jour de la période (« Mo 23 ») ; case = statut / Erfasst / Offen ; clic = Lesen au jour. Légende Erfasst · Offen · Wochenende · Feiertag (+ Heute) + les statuts.

### S3c · Lesen (A, base ; A+2 ; B)
1. Choix : « Wessen Tagesbericht möchten Sie lesen? » + cartes personne (monogramme, nom)
2. Personne ouverte : « ‹ Andere Person » puis S1 complet en **lecture** (nom + « Nur lesen », onglets Jahr/Monat/KW/Tag, aucune saisie) ; [A+2] « Schwärzen » sur chaque champ non vide (jour non futur) ; [B] la GF écrit une « Rückmeldung » dans les fils (tâche et jour), « Erledigt ohne Antwort » sur un Braucht GF ; Admin : lit seulement. Les blocs personnels (Datenschutz, Ziele, Vertretung, Vorrat, Übergabe, Aufträge, Ablauf, F1/F2/F3/F4) ne s'affichent **jamais** en lecture.

### S3d · Stamm (A, base)
En-tête « Stammdaten Tagesbericht » — « Funktionen, Aufgaben und Zuordnungen. Nichts wird gelöscht: Änderungen gelten ab einem Datum, die Vergangenheit bleibt. »
Sous-onglets : **Funktionen · Aufgaben · Zuordnungen · Funktion übergeben · Personen · Einstellungen**, puis le panneau **« Was sich ändert »** (titre du geste · n Änderungen · « werden zusammen gespeichert (alles oder nichts) » + « Speichern » / « Verwerfen ») ; bureau large : à droite.
- Funktionen : liste (Name, « (archiviert) »), ↑ ↓, « Umbenennen », « Archivieren » / « Wieder aktiv » ; « Neue Funktion » + « Funktion anlegen » ; vide « Noch keine Funktion angelegt. »
- Aufgaben : « Funktion » (choix), par tâche « Titel · ab TT.MM.JJJJ » + date « ab », ↑ ↓, « Umbenennen ab Datum », « Entfällt ab Datum » ; « Neue Aufgabe » + « gültig ab » + « Aufgabe anlegen » ; « Frühere Aufgaben (bleiben in den alten Berichten sichtbar) » ; vide « Keine aktuelle Aufgabe in dieser Funktion. »
- Zuordnungen : lignes « Person · Funktion · Haupt/Vertretung · période » + « endet ab » + « Beenden ab Datum » ; nouvelle : Person, Funktion, Rolle (Haupt/Vertretung), « gültig ab », « gültig bis (leer = offen) », « Zuordnung anlegen » ; vides « Noch keine Zuordnung. », « Keine Büro-Konten bekannt. »
- Funktion übergeben : aide « Die Funktion geht ab dem Datum an die neue Person. Die bisherige Zuordnung endet am Vortag; die alten Berichte bleiben unverändert. » ; Funktion, von, an, ab, case « Die bisherige Person wird Vertretung », « Übergabe vorbereiten »
- Personen : par compte « Standard von / bis » (« Büro » = pas de valeur propre), « Farbe » (12 couleurs de registre ou « — keine — »), « Übernehmen »
- Einstellungen : « Standardzeit des Büros: gilt für jede Person ohne eigene Standardzeit. » von / bis + « Übernehmen »

### S3f · Vertretung (D3, relecture)
« Vertretungsplan » ; navi ‹ › Heute (2 semaines) ; 3 tuiles « Tage ungedeckt (ab heute) » (alarme si > 0), « Tage in Vertretung (ab heute) », « Abwesenheiten ohne Ende » ; « Hinweise » (« X · Mo 23.11.: ungedeckt — niemand vertritt », « X: keine aktive Inhaberin, kein aktiver Inhaber », « Name: abwesend seit …, Ende offen — bitte ein Ende eintragen ») ou « Jede Funktion ist in diesem Zeitraum gedeckt. » ; matrice Funktion × Werktag (cellule « gehalten » = prénoms, « ↪ Prénom (2.) » vertreten, « ungedeckt » en alarme, « · geteilt ») ; « Last: Funktionen je Person und Tag » (≥ 3 en ambre) ; « Abwesenheiten » (période · « eingetragen von der Leitung » / « selbst eingetragen ») ; formulaire « Heute vertreten » (« Ohne Grund. Die Vertretung sieht nur: Funktion zu vertreten. », Person, Von, Bis, bouton « Heute vertreten »).

### S3g · Ziele (E, E4 ; relecture)
navi « Quartal » ‹ Q4 2026 › Heute ; phrase « Ziele dienen der Steuerung der Arbeit und der Unterstützung, nicht der Leistungsbeurteilung einzelner Personen. »
1. « Funktionsziele » : cartes `ZielKarte` (titre, fonction, période, barre « Zeit vergangen », barre « Stand des Ziels » + valeur, « Messpunkt vom … », « Stand der Arbeit, nicht der Person. », « Zielbezüge im Zeitraum: n » ou « kleine Gruppe — im Teamwert enthalten » + « zuletzt: Hindernisse », « Ergebnis: … — warum » ou « Zeitraum vorbei — bitte abschließen. ») + gestes ; vide « Für dieses Quartal sind keine Funktionsziele hinterlegt. »
2. Repli « Funktionsziel anlegen · Q4 2026 » (Funktion, Titel, Beschreibung, Messart [Messpunkt (Zahl, von Hand) · Meilensteine · Ja/Nein], Richtung [höchstens/mindestens], Startwert, Zielwert, « Einheit (Stand der Arbeit, z. B. „offene Rückfragen“) », « Meilensteine (einer je Zeile, höchstens 12) », « Ziel anlegen »)
3. « Hindernis-Tafel » (« Tage mit diesem Hindernis je Funktion — um es zu beheben, nicht um zu fragen, wer es gemeldet hat. ») : Funktion × 6 Arts, « wiederkehrend », ligne « Team gesamt » ; clic = « Auszüge » (date, tâche, texte, sans auteur) ; vide « Keine Hindernisse in diesem Quartal. »
4. « Entwicklungsziele » (« Mit der Person vereinbart; den Stand führt sie selbst. Kein Ergebnis, keine Bewertung, kein Vergleich. ») : « Name · Titel · période · Stand: … » ; vide « Keine Entwicklungsziele in diesem Zeitraum. »
5. Repli « Entwicklungsziel festhalten (mit der Person vereinbart) » (« Ohne Ergebnis, ohne Bewertung: den Stand führt die Person selbst. » ; Person, Titel, Beschreibung, Messart, Bis, Meilensteine, « Festhalten »)
6. [E4 `:zielgespraech`] « Zielgespräche » (phrase « Das Zielgespräch dient der Unterstützung und der gemeinsamen Planung — ohne Urteil über die Person und ohne Bezug zur Vergütung. ») : une ligne par personne « Letztes: … · Nächstes: … · statut » + « Öffnen / Schließen » ; personne ouverte : « Datum des Zielgesprächs » + « Zielgespräch planen » ; « Zielgespräch am … » + statut ; « Neues Datum » + « Verschieben » / « Absagen » ; « Vorbereitung der Person (freigegeben) » ou « Die Vorbereitung ist noch nicht freigegeben. » ; **protocole** (« Protokoll in vier Teilen: … ») : Rückblick (Ziel + « Stand in einem Satz », « Rückblick hinzufügen », « Entfernen », ≤ 20), « Hindernisse & Unterstützung » (Maßnahme, Wer [Geschäftsführung/Person], « Bis (freiwillig) », « Maßnahme hinzufügen », ≤ 10), « Entwicklungsziele (entstehen erst, wenn die Person bestätigt) » (≤ 3, « Entwicklungsziel vorschlagen »), « Vereinbarungen » ; « Entwurf speichern » · « Gespräch abschließen » ; après : « Antwort der Person bis … », « Stellungnahme der Person ». Statuts : geplant · vorbereitet · geführt — wartet auf Bestätigung · bestätigt · mit Stellungnahme · nicht bestätigt · abgesagt. Vide : « Noch keine Person im Tagesbericht. »

### S3h · Aufträge (G1, relecture)
1. « Auftrag an Funktion » — « Die Person des Tages erhält ihn: Titular, sonst Vertretung. » : Funktion, « Heute: der Titular / die Titulare / die Vertretung / Heute nicht besetzt », « Abteilung der Funktion » + « Abteilung speichern » (une fois), Titel, « Beschreibung (optional) », « Frist · Tag », « Frist · Uhrzeit », « Auftrag senden » (« Wird gesendet … »), « Erneut versuchen »
2. « Aufträge der letzten 60 Tage » — « Je Funktion, nie je Person. » : tuile par fonction « offen n · ohne Quittung n · überfällig n · übernommen n » ; vide « Noch keine Aufträge. »
3. Liste : titre (ou « Aufgabe fehlt — bitte erneut senden »), Frist, état (Offen · Ohne Quittung · Übernommen · Überfällig · Erledigt · Zurückgezogen), « Übernommen vom Titular / von der Vertretung · date »

### S3i · Vorschläge (G3, base)
« Vorschläge für feste Aufgaben » + « Texte, die sich in den Berichten einer Funktion wiederholen (an 3 verschiedenen Tagen in 4 Wochen). … » ; Admin : « Nur die Geschäftsführung entscheidet über Vorschläge. » ; groupes par fonction ; par proposition : texte, « An n Tagen in 4 Wochen geschrieben » / « Wiederholt sich in den Berichten dieser Funktion », « Als Thema übernehmen » · « Ablehnen » ; formulaires en ligne.

### S3j · Abläufe (G2, relecture)
1. « Ablaufvorlagen » + « Neuer Ablauf » : par modèle nom (« · archiviert »), « Anlass » + « Starten », « Bearbeiten », « Archivieren » / « Wieder aktiv » ; vides « Abläufe werden geladen … », « Noch kein Ablauf. »
2. Formulaire « Ablauf bearbeiten » : Name ; « Schritt n » (Funktion, Titel, « Frist (Werktage) », « Schritt entfernen ») ; « Schritt hinzufügen » (≤ 8), « Speichern », « Abbrechen »
3. « Laufende Abläufe » : « Modell · Anlass (· abgebrochen) », étapes avec état (Erledigt · Offen · Wartet auf Weitergabe · Später · Storniert), « An {Funktion} weitergeben », « Weitergaben eintragen », « Grund » + « Ablauf abbrechen » ; vide « Kein Ablauf läuft. »

### S4 · Carte Datenschutzhinweis (A+2, base)
Titre « Datenschutzhinweis zum Tagesbericht » « (Fassung 1) » ; 7 paragraphes « Verantwortlich: … », « Wozu: … », « Wer sieht was: … », « Wie lange: … », « KI: … », « Deine Rechte: … » (Art. 15/16/17/18/20/21/77), « [Unterschrift …] » — les crochets sont des **trous visibles** à remplir par la GF ; bouton « Verstanden » (première fois) ou « Schließen » (relecture). N'empêche jamais la saisie (au-dessus de l'éditeur).

### S5 · « Meine Daten im Tagesbericht » (A+2 base ; A+3 relecture)
« Hier steht alles, was der Tagesbericht über dich speichert. » + « Schließen » ; « Datenschutzhinweis gelesen am … (Fassung 1) » / « … noch nicht bestätigt » ; « Eigene Standardzeit », « Farbe » ; « Funktionen » (« X · Hauptfunktion/Vertretung · ab … bis … · archiviert ») ; « Erinnerungen » (« date — für … · über Team gesendet / über Team nicht zugestellt / Versand ausstehend ») ; « Tagesberichte » : par année « Jahr 2026 · n Tage » + « Anzeigen » + « Als Datei herunterladen » ; année ouverte : par jour date (· archiviert), « Statut · 09:00–17:30 / ohne Uhrzeit · Nachgetragen », textes, « Änderungsvermerke » (« Status geändert, vorher: … », « Zeit geändert, vorher: … », « Text geändert (alter Text nicht aufbewahrt) », « Geschwärzt am … — von dir / von der Geschäftsführung (…) »), bouton « Verlauf schwärzen » ; [E] « Bezug zu Ziel und Hindernisse » ; [A+3] « Rückmeldungen und Antworten » (… « von dir / von der Geschäftsführung », « im Bericht einer anderen Person », « Schwärzen »), « Braucht GF », « Weitergaben » (« Weitergegeben für … », « Erhalten für … »), « Gelesene Fäden: n », « Entwicklungsziele » (+ « Notiz zum Stand »), « Notizen zu Messpunkten », « Abwesenheitsfenster » (« bis auf Weiteres », « von dir eingetragen / von der Leitung eingetragen », « n Änderungen »), « Kann nicht vertreten », « Rang als Vertretung » ; textes retirés « zurückgenommen — kein Text mehr gespeichert », « geschwärzt ».

### S1 panneaux de bas de page (relecture)
- **« Meine Ziele · Q4 2026 »** (E) : replié ; phrase de but ; cartes ZielKarte de ses Funktionsziele (titulaire d'un « Messpunkt » : formulaire Datum/Wert/Notiz + « Messpunkt übernehmen ») ; Entwicklungsziele : « Mein Stand » (offen · in Arbeit · erledigt · zurückgestellt), « Notiz », « Stand speichern », cases des Meilensteine ; vide « Für dieses Quartal sind keine Ziele hinterlegt. »
- **« Mein Zielgespräch »** (E4) : replié ; « Zielgespräch am … » + statut ; préparation privée (« Privat — die Geschäftsführung sieht deine Vorbereitung erst, wenn du sie freigibst. », « Ansprechen » cases d'objectifs, « Meine Punkte (Unterstützung, Wünsche, Weiterbildung) », « Speichern », « Für das Gespräch freigeben ») ; « Vorbereitung freigegeben am … » ; protocole lu ; « Bitte bis … bestätigen oder eine Stellungnahme anfügen. Ohne Antwort gilt das Protokoll als „nicht bestätigt“ — ohne Folgen. », « Protokoll bestätigen », « Stellungnahme (statt Bestätigung) » + « Stellungnahme senden », « Meine Stellungnahme » ; vide « Kein Zielgespräch geplant. »
- **« Übergabe »** (D4) : « Für dich — Funktion zu vertreten » (note + « Zu vertreten am {Tage} ») ; « Meine Übergaben » (« Abwesenheit wählen » si plusieurs, « Abwesenheit {Zeitraum} », rappel fixe « Bitte keinen Grund der Abwesenheit angeben. », par fonction « Übergabe-Notiz für {Funktion} » ≤ 500 car. avec placeholder « Was ist offen? Wo liegt was? Was ist bis wann zu tun? », compteur, « Speichern » / « Abbrechen », puis « Ändern » / « Archivieren » ; « In dieser Abwesenheit hältst du keine Funktion. ») ; « Übergaben (Leitung) » lecture seule. Rien si aucune note ni fenêtre.

---

## 4. États à dessiner

### Généraux (tous écrans)
- **Clé du module AUS** : aucune entrée de menu, aucune vue ; coin « Meine Aufgaben » d'hier.
- **Bande / repli** : (a) bande du Ressort porte titre et onglets → l'écran ne montre que Leitsatz + contenu ; (b) repli → ligne de titre + onglets propres. À dessiner pour S1, S2, S3.
- **Chargement** : « Tagesbericht wird geladen … », « Lade Tagesberichte … », « Tagesberichte werden geladen … », « Personen werden geladen … », « Stammdaten werden geladen … », « Wird geladen … » (Stand, Meine Daten, Zielgespräch), « Vorschläge werden berechnet … », « Ziele werden geladen … », « Vertretung wird geladen … », « Vertretungsplan wird geladen … », « Wochenvorrat wird geladen … », « Vorschlag wird geladen … », « Abläufe werden geladen … », « Wird gelesen … » (Josan).
- **Erreur** : « Kein Zugriff auf diesen Tagesbericht. » (42501), « Der Tagesbericht konnte nicht geladen werden. », « Kein Zugriff auf die Tagesberichte des Teams. », « Die Tagesberichte konnten nicht geladen werden. », « Tagesbericht-Stand konnte nicht geladen werden. », « Lernvorschläge konnten nicht geladen werden. », « Meine Daten konnten nicht geladen werden. », « Übergabe konnte nicht geladen werden. », « Aufträge konnten nicht geladen werden. », « Wochenvorrat konnte nicht geladen werden. », « Der Vertretungsplan ist noch nicht angeschlossen. », « Kein Vorschlag für dieses Konto. » ; message serveur allemand (22023) tel quel ; clé d'étape AUS côté serveur = 42501 (« Rückmeldungen im Tagesbericht sind ausgeschaltet », « Datenschutz-Funktionen sind ausgeschaltet », « Lernvorschläge sind ausgeschaltet », « Aufträge sind ausgeschaltet »).
- **Vide** : « Keine Daten im Zeitraum. », « Noch keine Person mit Funktion im Zeitraum. », « Keine Personen im Zeitraum. », « Keine Personen mit Tagesbericht in diesem Zeitraum. », « Im Zeitraum ist niemand zugeordnet. », « Für diesen Tag sind keine Aufgaben hinterlegt. », « Keine Tage in diesem Jahr. », « Noch keine Tage gespeichert. », « Keine » (listes de Meine Daten), et les vides par onglet listés en §3.

### Onglet Tag (S1)
- **Jour vide** (aucune saisie) ; **jour en cours** ; **jour saisi** ; **jour passé** (écrivable, devient « Nachgetragen » après 7 jours).
- **Statut sans rapport** : Urlaub / Krank / Frei (compte comme saisi sans texte ; pas d'heures proposées sous F1 ; F2 et F3 masqués) ; Feiertag.
- **Jour futur ≤ J+90** : seul le statut (Urlaub, Frei ; F1 : deux puces) + « Abwesenheit im Voraus eintragen … » ; pas d'heures, pas de tâches.
- **Jour futur > J+90** : lecture seule + « Zukünftiger Tag — Planung bitte unter „Geplant“ am heutigen Tag ».
- **Lecture seule (GF lit une autre personne)** : pastille de statut, heures en texte, champs en TextAnzeige (« Noch nichts geschrieben » si vide), aucun bouton ; + « Schwärzen » (A+2) ; + fil B (Rückmeldung).
- **Proposition d'heure** : F1 AUS « Vorschlag: … Übernehmen » / F1 AN « Wie immer · … ».
- **Saisie** : « Wird gespeichert … » → « Gespeichert » (F1 : « ✓ Gespeichert · 14:32 · x von n Themen ») ; « Nicht gespeichert » ; **hors ligne** « Offline — wird gesendet, sobald Verbindung besteht ».
- **Erreurs de champ** : « Von und Bis gehören zusammen », « Bis muss nach Von liegen », « Uhrzeit als HH:MM, z. B. 08:15 », message serveur 22023 sous le champ.
- **Conflit (« Ein anderes Gerät war schneller — bitte neu laden. »)** — serveur PT409 depuis FIX6, montré comme ce même conflit : bandeau + « Neu laden » ; « Speichern »/« Tag fertig » grisés (title = ce même texte) ; après relecture : sous chaque champ « Deine nicht gespeicherte Eingabe: … » + « Übernehmen » / « Verwerfen » (F1 AUS) ou deux colonnes « Auf dem Server » | « Deine Eingabe (dieses Gerät) » + « Meine übernehmen » / « Server behalten » (F1 AN ; une colonne au téléphone).
- **Brouillon local** retrouvé (même version : repris ; plus vieux : proposé comme après conflit) ; bandeau « Nicht gesendete Entwürfe auf diesem Gerät: TT.MM. öffnen ».
- **Téléphone F1** : cartes repliées (aperçu ou « „noch leer“ »), sauf celle qui a le focus / une erreur / un reste de conflit ; barre collante, statique quand le clavier est ouvert.
- **Feuille « Groß schreiben »** ouverte (champ à gauche, Vorschau à droite au-delà de 900 px ; « Fertig ») ; sous le champ d'origine « Wird im großen Fenster bearbeitet ».
- **Vorschau** ouverte/fermée ; compteur proche de la limite (≥ 90 %).
- **Champ schwärzé** : « — geschwärzt — ».
- **Vertretung (A)** : bloc fonction en variante « Vertretung ».
- **Weitergabe reçue (B)** : bloc « Übernommen · von {Vorname} ».

### Boutons désactivés et leur motif (title, règle S38/FIX7)
- « Speichern » / « Tag fertig » : conflit → « Ein anderes Gerät war schneller — bitte neu laden. » ; envoi → « Wird gespeichert … » (A/F1 · base)
- Stand « Erinnern » : « Das bist du — dein eigener Bericht » ou « Heute schon erinnert » (title + texte visible sous le bouton) (A12 · base)
- Lernen « Übernehmen » : « Bitte einen Titel angeben: 1 bis 120 Zeichen » ; « Ablehnen » : « Bitte einen Grund angeben: 3 bis 300 Zeichen » (G3 · base)
- Stamm ↑/↓ en bout de liste, boutons pendant l'envoi (sans title) (A)
- B « Anbieten » : « Bitte zuerst eine Person wählen. » ; B « Senden » / « Speichern » (correction) grisés si texte vide — **sans title** (à signaler) (B)
- D3 « Eintragen » : « Bitte zuerst „von“ wählen. » ; « Heute vertreten » : « Bitte zuerst eine Person wählen. » (D3)
- D4 « Speichern » : motif = l'erreur ou « Nichts geändert » (D4)
- F2 « Übernehmen/Anhängen » : « Bitte zuerst eine Aufgabe wählen » ; « Wieder einschalten » / « Vorschlag abschalten » : « Wird gespeichert … » (F2)
- F3 « In den Tagesbericht » : « Zuerst die Aufgabe wählen » (F3)
- C « Als Aufgabe » : « Wird gespeichert … » (C)
- G1 « Übernehmen » pendant l'envoi (« Wird übernommen … »), « Auftrag senden » (« Wird gesendet … ») — sans title (G1)
- G2 « Starten » grisé sans Anlass, « Ablauf abbrechen » grisé sans Grund — **sans title** (à signaler) (G2)

### Confirmations (boîte maison `frage`) et issues
- **Schwärzen (GF, un champ)** : « Diesen Text endgültig schwärzen? » — « Er wird gelöscht und kann nicht wiederhergestellt werden. Die Person sieht unter „Meine Daten“, dass die Geschäftsführung geschwärzt hat. » — [Schwärzen] (danger) / [Abbrechen] ; échec « Nicht geschwärzt — bitte erneut versuchen. » ou message serveur (« Nichts zu schwärzen », « Kein Eintrag an diesem Tag », conflit) (A+2)
- **Verlauf schwärzen (soi)** : « Verlauf dieses Tages schwärzen? » — « Frühere Status- und Zeitangaben dieses Tages werden endgültig gelöscht. Der Vermerk „geschwärzt“ bleibt. » (A+2)
- **Schwärzen d'un texte d'étape (soi)** : « Diesen Text schwärzen? » — « Der Text wird endgültig gelöscht. Der Vermerk „geschwärzt“ bleibt. » (A+3)
- **Alles wie geplant** : « {n} geplante Punkte als erledigt übernehmen? » [Übernehmen]/[Abbrechen] (F1)
- **Opposition Art. 21 (F2)** : « Vorschlag abschalten? » — « Dann wird für deinen Bericht nichts mehr aus dem Cockpit gelesen. Du kannst ihn jederzeit wieder einschalten. » [Abschalten]/[Abbrechen] ; état « Du hast den Vorschlag abgeschaltet. » + « Wieder einschalten »
- **Accord dictée (F4)** — en ligne, pas une boîte : « Die Spracherkennung läuft nur auf diesem Gerät. Es wird kein Ton gespeichert oder gesendet. » [Zustimmen und diktieren]/[Abbrechen] ; états : « Ich höre zu … (nur auf diesem Gerät) » + « Diktat beenden », texte provisoire en gris, « Diktierter Text eingefügt. », « Zustimmung zurückziehen » → « Zustimmung zurückgezogen — „Diktieren“ fragt wieder. » ; erreurs « Nichts gehört — bitte noch einmal. », « Das Mikrofon ist für diese Seite gesperrt. », « Kein Mikrofon gefunden. », « Diese Sprache erkennt das Gerät nicht. », « Die Zustimmung zum Diktat auf diesem Gerät fehlt — bitte zuerst zustimmen. », « Die Spracherkennung auf diesem Gerät ist nicht bereit — es wird nichts gesendet. », « Die Zustimmung konnte auf diesem Gerät nicht gespeichert werden. » ; reconnaissance locale absente = **aucun bouton**.
- **Datenschutzhinweis** : « Verstanden » ; échec « Nicht gespeichert — bitte erneut versuchen. » / « Veraltete Fassung des Datenschutzhinweises — bitte neu laden ».
- Meine Daten fichier : « Die Datei konnte nicht gespeichert werden. »

### Confirmations « positives » (role status)
« Gespeichert » ; Stamm « Gespeichert — n Änderung(en) » ; Stand « Über Team gesendet. » / « Über Team nicht gesendet — bitte erneut versuchen. » + « Erneut versuchen » ; G3 « Als feste Aufgabe übernommen. » / « Abgelehnt — dieser Vorschlag kommt nicht wieder. » / « Nicht entschieden — bitte erneut versuchen. » ; F3 « Übernommen — wird mit deinem Bericht gespeichert » (prend le focus) ; G1 « Übernommen — die Aufgabe steht in Meine Aufgaben. », « Von dir übernommen », « Von der Vertretung übernommen », « Auftrag gesendet. », « Abteilung gespeichert. » ; D3 « Abwesenheit eingetragen. », « Gemeldet. », « Du vertrittst wieder. », « Eingetragen. Die Vertretung sieht: Funktion zu vertreten. » ; C « Aufgabe angelegt. », « Die Aufgabe wurde nicht gespeichert. … », « Dieser Fakt trägt keine gültige Kennung — es wurde keine Aufgabe erstellt. », « Die Aufgaben-Tür ist auf diesem Schirm nicht angeschlossen — nichts wurde geschrieben. » ; G2 « Ablauf gespeichert. », « Ablauf archiviert. », « Ablauf wieder aktiv. », « Ablauf gestartet. », « Weitergegeben. », « Weitergaben eingetragen. », « Ablauf abgebrochen. », « Als erledigt gemeldet. », « Erledigt und weitergegeben. », « Erledigt und weitergegeben. Im Ablauf trägt es die Geschäftsführung nach. », refus G2 (« Ohne Anlass wird keine Kette gestartet. », « Die Funktion ist an diesem Tag nicht besetzt. », « … mehr als einen Träger … », etc.).

### États propres aux blocs en relecture
- B : fil vide / avec messages (« Geschäftsführung » ou prénom · Rückmeldung/Antwort/Stellungnahme/Braucht GF · heure), « korrigiert », « zurückgenommen », correction possible 15 min puis seulement « Zurücknehmen » ; Weitergabe angeboten · angenommen · abgelehnt · zurückgezogen · verfallen ; Admin lecture seule.
- E : carte Messpunkt / Meilensteine (n/m) / Ja-Nein (offen/erfüllt) ; objectif clos (Ergebnis) ; « Zeitraum vorbei — bitte abschließen. » ; « kleine Gruppe — im Teamwert enthalten ».
- E4 : 7 statuts du Zielgespräch (§3) ; préparation privée / freigegeben ; fenêtre de 14 jours.
- D3 : « Funktion zu vertreten » / « Kann nicht vertreten » déjà dit / « nicht dran » replié / aucune vertretung ; « Keine Abwesenheit eingetragen. » ; plan : alarme ungedeckt vs tout couvert.
- D4 : notes existantes / en édition / aucune (bloc absent).
- C : « Vorrat nur für die laufende KW. », « Vorrat nur für die laufende KW — Wochenplan auf KW … öffnen. », « Vorrat nicht gemessen. », « Vorrat nicht gemessen — die Quellen haben nicht geantwortet. », « Keine offenen Punkte für deine Funktionen in dieser KW. »
- F2 : replié / ouvert ; « An diesem Tag gibt es keinen Vorschlag. » ; « Kein geplanter Punkt in den letzten 14 Tagen. » ; « Cockpit-Verlauf: nicht gelesen » / « An diesem Tag keine Vorgänge im Cockpit erfasst » ; « Aufträge an Josan: nicht gelesen » / « … keine erledigten Aufträge an Josan » / « Aufträge an Josan erledigt: n » ; pied « Nur deine eigenen Vorgänge, nur Zahlen. Niemand sonst sieht diesen Vorschlag. »
- F3 : avant 16 h (absente) ; repliée ; « Josans Auftragsbuch wurde nicht gelesen. » ; « Heute hat Josan nichts vorzuschlagen. » ; lignes avec choix de tâche.
- G1 : bloc absent si aucun Auftrag ; « Übernehmen » seulement aujourd'hui ; Vertretung ; états d'Auftrag.
- G2 : étapes ouvertes / aucune (bloc absent).

---

## 5. Fonctions / gestes par écran

**S0** « Zu „Mein Tagesbericht“ » → ouvre la vue.
**S1 tête** : onglets (clic, flèches, Pos1/Ende) ; ‹ › (an/mois/semaine/jour) ; « Heute » ; « {TT.MM.} öffnen » (brouillon) ; « Wer liest meinen Bericht? » (dépli) ; « Datenschutzhinweis » / « Meine Daten » / « Verstanden » / « Schließen ».
**Jahr** : clic mois → Monat. **Monat** : clic/Entrée jour → Tag ; bouton KW → KW ; flèches clavier. **KW** : clic jour → Tag ; C : « Tag wählen » + « In Geplant übernehmen » (ouvre le jour, ajoute une ligne à Geplant, jamais Erledigt) ; « Als Aufgabe » (crée une tâche « Meine Aufgaben »).
**Tag** : statut (liste ou puces + « Mehr … ») ; Von/Bis ; « Übernehmen » / « Wie immer » (pose l'heure) ; saisie riche (Fett, Kursiv, Unterstrichen [Strg+B/I/U], Textmarker 4 teintes, Aufzählung, Nummerierung, Checkliste, Absatz, Vorschau, Groß schreiben, Fertig ; coller = texte nu) ; enregistrement auto après 1,5 s de pause, en quittant la page, au retour en ligne ; « Speichern » / Ctrl+S ; F1 « Tag fertig », « Nächster offener Tag: … », « Alle aufklappen » / « Zuklappen », replier une carte, GeplantBlock « Erledigt » (ajoute à Erledigt) / « Noch offen » (ajoute à Geplant) / « Entfällt » (cache) / « Alles wie geplant » ; conflit « Neu laden », « Übernehmen »/« Verwerfen », « Meine übernehmen »/« Server behalten » ; GF « Schwärzen ».
— B : « Braucht GF » → « Worum geht's? (freiwillig) » ≤ 280 + case « Dringend » + « An die GF » / « Abbrechen » ; « Zurückziehen » ; « Weitergeben … » → « An wen? » (« — bitte wählen — »), « Notiz (freiwillig) », aide « Die Person sieht nur die Aufgabe, den Tag und deine Notiz — nie deinen Bericht. », « Anbieten » ; « Annehmen » / « Ablehnen » une offre ; fil : « Antworten » / « Notiz an die GF » (soi) ou « Rückmeldung schreiben » (GF), champ « Deine Antwort » / « Rückmeldung », choix d'« Art » (Antwort/Stellungnahme), case « „Braucht GF“ damit erledigt » (GF), « Senden », « Korrigieren » (15 min), « Zurücknehmen », « Erledigt ohne Antwort » (GF). Ouvrir le jour marque le fil lu.
— E : « Bezug zu Ziel », « Hindernis », « Art des Hindernisses » (écrit tout de suite, « Gespeichert »).
— F2 : « Vorschlag ansehen/ausblenden », par ligne « Aufgabe » + « Übernehmen » (champ vide) ou « Anhängen » (champ rempli), « Weg », « Erledigt » / « An „Erledigt“ anhängen » / « Noch offen » / « Entfällt », « Vorschlag abschalten » / « Wieder einschalten ».
— F3 : « Vorschlag ansehen/schließen », par ligne « Aufgabe für diese Zeile » + « In den Tagesbericht ».
— F4 : « Diktieren », « Zustimmen und diktieren », « Diktat beenden », « Zustimmung zurückziehen ».
— G1 : « Übernehmen » (quittance + tâche « in Bearbeitung » dans Meine Aufgaben), « Erneut versuchen ». « Erledigt melden » se fait dans Meine Aufgaben.
— D3 : « Kann nicht vertreten », « Doch vertreten », « Ich bin abwesend » → Von / Bis / « Ende offen » + « Eintragen » / « Abbrechen » (aucun motif : « Ohne Grund: niemand sieht, warum. Das ist kein Antrag und zieht keine Tage ab. »).
**G2 Meine Ablauf-Schritte** : « Erledigt melden » ; « Erledigt melden und an ‹Funktion› weitergeben ».
**Panneaux E/E4/D4** : voir §3 (Stand speichern, Messpunkt übernehmen, Meilenstein cocher ; Speichern, Für das Gespräch freigeben, Protokoll bestätigen, Stellungnahme senden ; Speichern/Ändern/Archivieren d'une note).
**Meine Daten** : « Anzeigen » une année, « Als Datei herunterladen » (JSON tel quel), « Verlauf schwärzen », (A+3) « Schwärzen », « Schließen ».
**Stand** : filtre de période ; « Erinnern » → aperçu → « Über Team senden » / « Abbrechen » ; « Erneut versuchen ».
**Team** : onglets ; période Jahr/Monat/KW + ‹ › + Heute ; Cockpit : tuile = filtre / « Filter aufheben », carte personne → Lesen, cellule de matrice → Lesen au mois, ligne filtrée → personne ; B « Öffnen » (Lesen au jour, fil déplié), « Erledigt » ; Kalender : case → Lesen au jour ; Lesen : carte → lecture, « ‹ Andere Person » ; Stamm : tous les gestes §3 + « Speichern » / « Verwerfen » / « Neu laden » (conflit) ; Vertretung : ‹ › Heute, « Heute vertreten » ; Ziele : ‹ Quartal › Heute, Messpunkt, Meilensteine, « Als erfüllt / offen markieren », « Abschließen » → « Ergebnis » (erreicht · teilweise erreicht · nicht erreicht) + « Warum — woran lag es? … » + « Ergebnis festhalten », « Archivieren », « Ziel anlegen », « Festhalten », clic Hindernis-Tafel → Auszüge ; E4 : « Öffnen/Schließen », « Zielgespräch planen », « Verschieben », « Absagen », protocole (ajouter/entfernen), « Entwurf speichern », « Gespräch abschließen » ; Aufträge : formulaire + « Abteilung speichern », « Auftrag senden », « Erneut versuchen » ; Vorschläge : « Als Thema übernehmen » → « Titel der festen Aufgabe (gilt ab heute) » + « Übernehmen » / « Abbrechen » ; « Ablehnen » → « Grund (Pflicht) » + « Ablehnen » / « Abbrechen » ; Abläufe : « Neuer Ablauf », « Bearbeiten », « Archivieren » / « Wieder aktiv », « Anlass » + « Starten », éditeur d'étapes, « An … weitergeben », « Weitergaben eintragen », « Grund » + « Ablauf abbrechen ».

---

## 6. Cloches, notifications et textes neutres

Aucune cloche en base (A–G3) : le seul « envoi » est le **rappel du QM par message direct Team** (A12) : « Erinnerung: Bitte trage deinen Tagesbericht für Do 19.11., Fr 20.11., Mo 23.11., Di 24.11. nach. » — jusqu'à 10 jours tous nommés (ERINNERUNG_MAX_LISTE = 10, erinnerung.js:20), « und n weitere Tage » seulement au-delà (un rappel par personne et jour ; jamais soi-même).

Cloches en relecture (rubrique Team « Mitteilungen », via la RPC existante ; titres sans texte de rapport ni statut ; texte par défaut « Im Tagesbericht öffnen. ») :
| Type | Titre | Destinataire | Geste (patch B4/E4) | Lot |
|---|---|---|---|---|
| tagesbericht_rueckmeldung | « Rückmeldung der Geschäftsführung · TT.MM. » | la personne (wichtig) | « Im Tagesbericht lesen » | B |
| tagesbericht_antwort | « Antwort von {Vorname} · TT.MM. » | la GF (info) | « Antwort lesen » | B |
| tagesbericht_braucht_gf | « Tagesbericht: n Punkt(e) für die GF » (1 par jour, la 1re sonne) ; « Tagesbericht: {Vorname} braucht die GF · dringend · TT.MM. » | la GF seule (jamais Admin ni Teamleiter) | « Offene Punkte » | B |
| tagesbericht_weitergabe | « {Vorname} gibt dir eine Aufgabe ab: {Titel} · TT.MM. » | le collègue | « Annehmen oder ablehnen » | B |
| tagesbericht_weitergabe_entschieden | « Aufgabe angenommen: {Titel} · TT.MM. » / « Aufgabe nicht übernommen: … » | le donneur (info) | « Öffnen » | B |
| tagesbericht_zielgespraech | « Zielgespräch am TT.MM.JJJJ » (personne) ; « Zielgespräch: Vorbereitung freigegeben » (GF) ; « Zielgespräch: Protokoll zur Bestätigung » (personne) | — | « Zielgespräch öffnen » | E4 |
| tagesbericht_vertretung | « Funktion X heute zu vertreten » | la Vertretung du jour | (→ Mein Tagesbericht) | D4 |
| tagesbericht_ungedeckt | « Funktion X am TT.MM. ungedeckt » (« erneut gemeldet … » si ça revient) | Leitung | (→ Tagesberichte · Team) | D4 |
Règles : non lue = mise à jour silencieuse ; personne absente (Urlaub/Krank/Frei) = sans push ; jamais pour sa propre action ; retirée quand réglée. Filtre « Aufgaben » de Team montre Braucht GF et Weitergabe (patch B4). G1 : la tâche porte la cloche existante `dispo:<Abteilung>` de « Meine Aufgaben ». C, F2, F3, G3 : **aucune** cloche, pastille ou push.

Textes neutres imposés (à garder tels quels) : « Stand der Arbeit, nicht der Person. » ; phrases de but Ziele et Zielgespräch ; « Je Funktion, nie je Person. » ; « Ohne Grund … » (D3) ; « Bitte keinen Grund der Abwesenheit angeben. » (D4) ; « Die Person sieht nur die Aufgabe, den Tag und deine Notiz — nie deinen Bericht. » (B) ; « Tage mit diesem Hindernis je Funktion — um es zu beheben, nicht um zu fragen, wer es gemeldet hat. » ; « Nur deine eigenen Vorgänge, nur Zahlen. … » (F2) ; « Josan schlägt nur vor … » (F3). Interdits : nom d'un remplaçant/titulaire dans les cloches D4, statut « Krank » montré à un collègue (il voit « abwesend »), classement de personnes, couleur par personne en dehors des couleurs de registre.

---

## 7. Liste à cocher « écrans × états » (T = téléphone ≤ 639,98 px, B = bureau ; [base] déployable, [rel] relecture)

**Entrées**
- E01 Menu latéral · groupe TAGESBERICHT · Mitarbeiter bureau (1 entrée) [base]
- E02 Menu · QM (Mein Tagesbericht + Tagesbericht · Stand) [base]
- E03 Menu · GF/Admin (Mein Tagesbericht + Tagesberichte Team + Tagesbericht · Stand) [base]
- E04 Menu · clé `:erinnerung` AUS (sans « Stand ») [base]
- E05 Menu · module AUS (rien) [base]
- E06 Meine Aufgaben · carte de renvoi période Tag · T et B [base]

**Mein Tagesbericht — tête**
- E07 Tête · bande du Ressort (sans titre ni onglets) · B [base]
- E08 Tête · repli (titre + fonctions + onglets) · T et B [base]
- E09 « Wer liest meinen Bericht? » fermé / ouvert (`:datenschutz` AUS) [base]
- E10 Carte Datenschutzhinweis due · T et B [base]
- E11 Liens « Datenschutzhinweis · Meine Daten » [base]
- E12 Carte relue (bouton Schließen) ; échec « Verstanden » [base]
- E13 Bandeau brouillons « Nicht gesendete Entwürfe … » [base F1]
- E14 « Meine Ablauf-Schritte » (1 étape avec suivant, 1 sans) [rel G2]
- E15 Chargement / erreur 42501 / erreur réseau [base]

**Mein Tagesbericht — Jahr / Monat / KW**
- E16 Jahr · chaleur 0–4, mois courant · T et B [base]
- E17 Monat · tous les états de case (erfasst, offen, heute, WE, Feiertag, Urlaub, Krank, Frei, hors mois) + colonne KW · T et B [base]
- E18 KW · 7 jours + progression · T et B [base]
- E19 KW · Wochenvorrat rempli (titulaire + Vertretung, Frist, Aufgabe läuft, déjà übernommen) [rel C]
- E20 KW · Wochenvorrat : autre KW / KW du plan / non mesuré / sources muettes / vide / chargement / erreur [rel C]

**Mein Tagesbericht — Tag (F1 AUS = rendu « d'hier »)**
- E21 Tag · vide · liste de statut, Vorschlag d'heure + Übernehmen, Speichern · T et B [base]
- E22 Tag · saisi · « Gespeichert » [base]
- E23 Tag · Wird gespeichert / Nicht gespeichert / Offline [base]
- E24 Tag · erreurs heure (Von sans Bis, Bis avant Von, format) et 22023 sous un champ [base]
- E25 Tag · conflit « Ein anderes Gerät war schneller » + Neu laden + Speichern grisé (title) [base]
- E26 Tag · après relecture : « Deine nicht gespeicherte Eingabe » Übernehmen/Verwerfen [base]
- E27 Tag · statut Urlaub / Krank / Frei / Feiertag [base]
- E28 Tag · futur ≤ J+90 (absence à l'avance) [base]
- E29 Tag · futur > J+90 (lecture) [base]
- E30 Tag · aucune tâche hinterlegt [base]
- E31 Tag · jour Nachgetragen [base]
- E32 Tag · bloc fonction en Vertretung [base]
- E33 Tag · SchreibFeld : barre, palette Marker, Vorschau, compteur ≥ 90 % · T et B [base A11]
- E34 Tag · feuille « Groß schreiben » · T (une colonne) et B ≥ 900 px (deux colonnes) [base A11]

**Mein Tagesbericht — Tag (F1 AN)**
- E35 Tag F1 · puces de statut + « wie zuletzt » entouré + « Mehr … » · T et B [base]
- E36 Tag F1 · « Wie immer · 09:00–17:30 » [base]
- E37 Tag F1 · « Seit deinem letzten Bericht » + Alles wie geplant (confirmation) [base]
- E38 Tag F1 · T : cartes repliées + Alle aufklappen/Zuklappen [base]
- E39 Tag F1 · barre collante « ✓ Gespeichert · hh:mm · x von n Themen » + Tag fertig + Nächster offener Tag · T et B [base]
- E40 Tag F1 · T clavier ouvert (barre statique) [base]
- E41 Tag F1 · conflit dans la barre + deux colonnes Auf dem Server | Deine Eingabe · B ; une colonne · T [base]
- E42 Tag F1 · jour futur (puces Urlaub/Frei seulement) [base]

**Mein Tagesbericht — Tag, blocs en relecture**
- E43 Aufträge : 1 titulaire, 1 Vertretung, Übernehmen / Übernommen / erreur + Erneut versuchen [rel G1]
- E44 Meine Vertretung : zu vertreten / Kann nicht gemeldet / nicht dran (replié) / Demnächst / Meine Abwesenheiten / formulaire Ich bin abwesend / chargement / erreur [rel D3]
- E45 Fil B sous une tâche : vide, messages, korrigiert, zurückgenommen, édition 15 min [rel B]
- E46 Braucht GF : formulaire (Dringend) / offen + Zurückziehen [rel B]
- E47 Weitergeben : formulaire / angeboten + Zurückziehen / verfallen [rel B]
- E48 Offres reçues « Angebotene Aufgaben » Annehmen/Ablehnen + bloc « Übernommen · von … » [rel B]
- E49 Rückmeldungen zum Tag (soi / Admin « Nur lesen ») [rel B]
- E50 Bezug zu Ziel + Hindernis + Art [rel E]
- E51 Panneau « Aus dem Cockpit » replié / ouvert / sections Seit…, Cockpit-Verlauf, Josan / « nicht gelesen » / pas de Vorschlag / abgeschaltet [rel F2]
- E52 Marque « aus Vorschlag » (et bearbeitet) [rel F2]
- E53 Carte « Josan · Dein Tag » repliée / ouverte / rien à proposer / non lu / ligne übernommen [rel F3]
- E54 Dictée : bouton Diktieren, accord, écoute, provisoire, inséré, erreurs, Zustimmung zurückziehen [rel F4]

**Mein Tagesbericht — panneaux de bas**
- E55 Meine Ziele replié / ouvert (Funktionsziel Messpunkt, Meilensteine, Ja/Nein, Entwicklungsziel + Mein Stand) / vide [rel E]
- E56 Mein Zielgespräch : geplant (préparation privée) / freigegeben / geführt (bestätigen ou Stellungnahme, frist) / bestätigt / mit Stellungnahme / nicht bestätigt / abgesagt / aucun [rel E4]
- E57 Übergabe : Für dich / Meine Übergaben (saisie, compteur, Nichts geändert) / Leitung / plusieurs absences [rel D4]

**Meine Daten**
- E58 Sommaire (Hinweis lu / non, Standardzeit, Farbe, Funktionen, Erinnerungen, années) · T et B [base]
- E59 Année ouverte (jours, Änderungsvermerke, Verlauf schwärzen + confirmation) [base]
- E60 Téléchargement (succès / échec) [base]
- E61 Sections d'étapes (Dialog, Braucht GF, Weitergaben, Entwicklungsziele, Messpunkte, Abwesenheitsfenster, Kann nicht, Rang) + Schwärzen [rel A+3]

**Tagesbericht · Stand**
- E62 Vue QM autonome · repli titre · filtre Woche/Monat/30 Tage · T et B [base]
- E63 Groupes Nicht auf dem Laufenden / Auf dem Laufenden avec pastilles [base]
- E64 Erinnern grisé (soi / heute schon) [base]
- E65 Aperçu du rappel + Über Team senden / Wird gesendet [base]
- E66 Gesendet / nicht gesendet + Erneut versuchen [base]
- E67 Vide / chargement / erreur [base]

**Tagesberichte · Team**
- E68 Tête repli + onglets (toutes combinaisons de clés) · T et B [base/rel]
- E69 Barre de période Jahr/Monat/KW [base]
- E70 Cockpit complet (10 tuiles, Schnellzugriff, 2 matrices, Status-Spiegel, légende) · T (tuiles 2 colonnes) et B [base]
- E71 Cockpit · tuile filtrée + listes vides [base]
- E72 Cockpit · chargement / vide / 42501 [base]
- E73 Cockpit · tuile « Braucht GF » + Offene Punkte (vide / plein) [rel B]
- E74 Cockpit · Status-Spiegel sans colonne Zielbezüge [rel E]
- E75 Kalender · grille + légende / chargement / vide · T (défilement) et B [base]
- E76 Lesen · choix de personne / vide [base]
- E77 Lesen · personne ouverte (Tag en lecture, Jahr/Monat/KW) [base]
- E78 Lesen · Schwärzen + confirmation + erreur [base A+2]
- E79 Lesen · GF écrit une Rückmeldung / Erledigt ohne Antwort ; Admin lecture [rel B]
- E80 Stamm · Funktionen (+ vide) [base]
- E81 Stamm · Aufgaben (+ frühere, + vide) [base]
- E82 Stamm · Zuordnungen (+ vide, pas de compte) [base]
- E83 Stamm · Funktion übergeben [base]
- E84 Stamm · Personen (couleurs) [base]
- E85 Stamm · Einstellungen [base]
- E86 Stamm · « Was sich ändert » (B ≥ 1024 à droite ; T en dessous) + Gespeichert + erreur + conflit Neu laden [base]
- E87 Stand (onglet, sans bande) [base]
- E88 Vertretung · plan couvert / avec alarmes / Last ≥ 3 / absences / Heute vertreten / non branché / chargement [rel D3]
- E89 Ziele · Funktionsziele (3 messarts, clos, à clore, kleine Gruppe) / vide [rel E]
- E90 Ziele · Funktionsziel anlegen (formulaire) [rel E]
- E91 Ziele · Hindernis-Tafel + Auszüge / vide [rel E]
- E92 Ziele · Entwicklungsziele + Festhalten [rel E]
- E93 Ziele · Zielgespräche : vue d'ensemble / personne ouverte / planen / verschieben-absagen / protocole / geführt / Stellungnahme [rel E4]
- E94 Aufträge · formulaire (Heute bei : titulaire, titulaires, Vertretung, nicht besetzt ; Abteilung) / gesendet / erreur [rel G1]
- E95 Aufträge · tuiles par fonction + liste des états / vide [rel G1]
- E96 Vorschläge · GF (gestes) / Admin (« Nur die Geschäftsführung … ») / vide / chargement / erreur [base G3]
- E97 Vorschläge · formulaire Übernehmen (titre, title si vide) / Ablehnen (Grund) / confirmations [base G3]
- E98 Abläufe · Vorlagen (vide, liste, archiviert) / formulaire étapes / refus [rel G2]
- E99 Abläufe · Laufende (états des étapes, weitergeben, eintragen, abbrechen) / vide [rel G2]

**Transverses**
- E100 Boîtes de confirmation : Schwärzen (GF), Verlauf schwärzen, Stufen schwärzen, Alles wie geplant, Vorschlag abschalten [base/rel]
- E101 Mode sombre de chaque carte (les couleurs sont des jetons, clair ET sombre exigés par les styles) [base]
- E102 Cloches Team « Mitteilungen » : les 8 types du §6 + filtre Aufgaben [rel]
- E103 Message direct Team du rappel (texte A12) [base]
- E104 Clé d'étape AUS côté serveur (42501 affiché tel quel) pour chaque bloc en relecture [rel]

---

## Points à signaler au designer et à la coordination
1. Les onglets s'appellent **Jahr · Monat · KW · Tag** (il n'y a pas d'onglet « Woche »).
2. D3 n'est **pas** dans la tête TB.2 actuelle (retirée) ; on ne la trouve que sur la branche E4. D1/D2 n'ont aucune branche ; D4 exige pourtant `:vertretung`.
3. L'ordre final des onglets Team et l'ordre des blocs du Tag (G1 Aufträge ↔ D3 Meine Vertretung) ne sont pas tranchés (branches séparées).
4. Plusieurs boutons désactivés **sans motif (title)** : G2 « Starten » et « Ablauf abbrechen », B « Senden »/« Speichern » quand le texte est vide, G1 pendant l'envoi.
5. La carte Datenschutzhinweis contient des **trous entre crochets** que la GF doit remplir avant d'allumer la clé.
6. Le conflit s'affiche par le même texte « Ein anderes Gerät war schneller — bitte neu laden. », que le serveur réponde 40001 (Stufe A) ou PT409 (FIX6 et lots suivants).
