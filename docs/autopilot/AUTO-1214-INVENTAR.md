# AUTO-1214 · Netz, Abläufe, Zwilling, Cockpit — ce qui attendait un clic (inventaire, 14.12.2026)

Clé maîtresse `zwilling:autopilot_1214` (AUS = l'app d'aujourd'hui). Sources : le code, SMART-INVENTAR-1213 (§E), concept §7 et §14.

| Endroit | Ce qui attendait | Sous la clé | Migration / fichier |
|---|---|---|---|
| Moteur du Netz, classes plan / person / extra / geld / non protégé | geste au niveau 1 (Vorschlagen), bridé par sa classe | **automatique** au niveau du réglage (3) | 120100 ② |
| Moteur, classes unumkehrbar / kunde | idem | **automatique après Einspruch** (einspruch_stunden, 24 Std.), annulable | 120100 ② |
| Moteur, classe paie | proposition (≤ 1) | **reste humain**, à la Leitung (règle d'hier) | — |
| Moteur, Ablauf non classé (« neu ») | proposition | **reste humain** : classer d'abord (peut cacher de la paie) | — |
| Gestes du moteur déjà « vorgeschlagen » (38 en prod) | un Ja de la Leitung | **repris** : wartet (dû tout de suite, ou après Einspruch) ; paie reste | 120100 ⑤ |
| Vorschläge des Netzes (starten / melden / beenden) | « Ja, machen » | **automatique** par la voie existante (automatisch, stufe3) ; niveau 2 après délai | 120100 ③ ④ |
| Problem « wartet auf Weitergabe » | bouton « An … weitergeben » | **automatique** : geste weitergeben du moteur au niveau du réglage | 120100 ② |
| Problem « überfällig » | « Details ansehen » | **automatique** : erinnern par paliers (Vertretung 2, Leitung 3, GF 5) au niveau du réglage | 120100 ② |
| Problem « hängt – Abschließen abgelehnt » | « Nicht mehr verfolgen » | **automatique après 14 jours sans rien** (cas mort) ; avant : reste à la Leitung ; paie jamais | 120100 ⑤ bis |
| Autonomie du catalogue (§14), lignes art = aktion | niveau 2 (propose) | **niveau 4** (exécute seul dans ses limites) ; Geld compris | 120200 |
| Lignes eig = true (herkunft inhaberin) | niveau posé par la propriétaire | **inchangées** (choix de la propriétaire ; Z1 décide) | 120200 ① |
| Module lohn, ancres de paie | niveau 1 / 2 | **inchangés**, humains | — |
| Cockpit « Wartet auf dich » | tout ce que le Netz propose | ne garde que lohn, non classé, Einspruch en cours ; carte « Das Netz arbeitet selbst » | netzCockpit.js, AutopilotKarte.jsx |
| « Das Netz lernt » (brouillons de réglage) | « übernehmen » après rejeu | **reste humain dans ce lot** : il change le réglage lui-même (Stufe 5 n'existe que pour 3 seuils) — à décider par Z1 | — |
| « Was wäre, wenn? », « Einstellung testen » | clic | simulations à la demande : rien à automatiser | — |
| Mein digitaler Zwilling : Signale par Funktion ; étapes paie/geld absentes | — | **lot suivant** (manques signalés par Z1) | — |

## Point 5 · les autres assistants qui attendaient un clic (catalogue KATALOG-1213, 1 535 lignes ; lot 2, 14.12)

SMART-INVENTAR-1213 n'existe pas dans le dépôt ni sur le bus : l'inventaire part du catalogue (champ art) et du code.

| Domaine (d) | Fenêtre | aktion | entscheidung | meldung | eig (propriétaire) | module lohn |
|---|---|---|---|---|---|---|
| ablaeufe | AUTO (ici) | 125 | 60 | 14 | 16 | 0 |
| geld | AUTO-GELD | 27 | 43 | 14 | 0 | 48 |
| kommunikation | AUTO-KOMM | 162 | 47 | 22 | 0 | 0 |
| konformitaet | AUTO-VERW | 94 | 57 | 27 | 0 | 0 |
| leistung | AUTO-LN | 83 | 49 | 31 | 0 | 0 |
| planung | AUTO-PLAN | 42 | 45 | 32 | 61 | 0 |
| ressourcen | AUTO-RES | 72 | 43 | 47 | 0 | 0 |
| terrain | AUTO-TERRAIN | 59 | 29 | 59 | 14 | 0 |
| zentral | — (aucune fenêtre) | 49 | 56 | 8 | 0 | 0 |

Lecture, pour le domaine d'AUTO (Abläufe & Netz, Zwilling, Cockpit) :
- **aktion** (hors lohn, hors eig) : niveau 4 sous la clé (120200) — le Zwilling les exécute seul dans ses limites, le Netz les porte (zwilling_eine_hand_netz).
- **meldung** : déjà automatiques (le système les émet seul) ; rien à faire.
- **entscheidung** : réglages de la Leitung (signal → Funktion, seuils, canaux, « Das Netz lernt », Stufe 5) — ils CHANGENT les règles du moteur ; les rendre automatiques ferait régler le moteur par lui-même. **Restent humains** dans ce lot, à la Leitung (un profil), décision Z1/DOK si l'on veut aller plus loin.
- **eig** : choix de la propriétaire, inchangés.
- Les autres domaines sont automatisés par leur fenêtre (tableau ci-dessus), sous `autopilot:<domaine>_1214` + la clé maîtresse.

## Mein digitaler Zwilling · les deux manques (lot 2, 120300)

| Endroit | Avant | Sous la clé | Migration / fichier |
|---|---|---|---|
| Meine Signale | découpées par Funktion seulement | + les signaux dont la Funktion a pour profil (Abteilung) un de mes profils ou un profil que je couvre ; jamais paie/geld | 120300 ① |
| Étapes paie/geld servies à mon profil | tues | **titre seul** (Ablauf, n°, titre, classe Lohn/Geld) : ni geste, ni Frist, ni id ; l'étape reste humaine | 120300 ①, AutopilotNurTitel.jsx |
| Exige | | zwilling:q2_konzept_1213 + zwilling:ein_zustand_1213 AN (lecture servie par profil) | 731000 |
Note : 120200 vaut pour TOUT le catalogue (art = aktion, hors module lohn, hors ancres de paie, hors eig) — y compris le domaine « zentral », qui n'a pas de fenêtre : ses 49 actions passent au niveau 4 sous la clé maîtresse ; ses 56 entscheidungen restent humaines (même raison que ci-dessus).

## Projekte reste humain (décision de la propriétaire, 14.12 ; 120200 ①bis)

Sous la clé, 661 actions passent au niveau 4 : ablaeufe 121, geld 27, kommunikation 161, konformitaet 90, leistung 41, planung 42, ressourcen 72, terrain 58, zentral 49. Restent à leur niveau d'aujourd'hui : lohn 14, eig 38, Projekte 52 (sur 765 actions). Les 52 lignes Projekte (id | modul | texte) :

```
3a8b9f99c7 | lib/zwilling (Katalog) | Großprojekt: Wochenstand und Steuerung
4e19221872 | lib/zwilling (Katalog) | Projekt-Controlling: Budget, Soll/Ist und Rentabilität
570320b9c1 | lib/zwilling (Katalog) | Neuer Auftrag: vom Angebot bis zum Baustellenstart (Ergänzung zur Kette)
816767e15f | lib/zwilling (Katalog) | Nachtrag bei einem Projekt: vom Erkennen bis zur Abrechnung
a833080193 | notifications | Nachtrag <Nr> genehmigt — abrechenbar
493fea68a3 | dokumentation | Für den Auftraggeber (PDF)
6761d90a32 | dokumentation | Dokumentation herunterladen (PDF / ZIP mit Belegen)
7c1b0325f8 | dokumentation | Senden an …
872eb3a926 | dokumentation | Monat archivieren
6d7add5cc7 | ln | Nachtrag abrechnen …
112c60b418 | projekte | LN / Nachweis beifügen
39f918624a | projekte | Abschluss vorbereiten
3c1c852982 | projekte | Nachweis anhängen / speichern
3dd71b4e9e | projekte | Nachtrag LV erfassen (Positionen, Mengen, neue NT-Positionen)
3df4591396 | projekte | Nachtrag abgerechnet (Rechnungs-Nr. Pflicht)
413f0f6447 | projekte | Ins Register übernehmen / PDF
42a37ff10b | projekte | Akte anlegen / Register setzen / konsolidieren
4a6424522d | projekte | Als Nachtrag erfassen (gemeldete Mehrleistung übernehmen)
4d9bd84ed1 | projekte | Nachtrag frei erfassen / bearbeiten
5099db80cb | projekte | Absender hinzufügen / aktivieren / abwesend melden / Testmail
50ef629914 | projekte | Baustelle / A-Nummer dem Projekt zuordnen oder entfernen
65f82afde3 | projekte | LN speichern (Abruf: LN-Nummer + Mengen je Position)
67763d35ac | projekte | Punkt geprüft («Ich habe diesen Punkt vor Ort geprüft») / Prüfung zurücknehmen
6beb79b3cf | projekte | Projekt archivieren / Aus dem Archiv holen
83e1cf3eae | projekte | PDF (für den Kunden) erzeugen
8684311cef | projekte | Audit-Probe / Audit-Paket vorbereiten
97d18d708e | projekte | Erneut senden (mit Grund)
9b8e0ebcc7 | projekte | Zahlungseingang erfassen (freiwillig)
ad9168dc7e | projekte | LV importieren (Mengenermittlung xlsx) — Prüfen / Übernehmen
adfcb2da0e | projekte | Jetzt versenden (nur freigegebene)
b1f574de96 | projekte | Als Nachtrag erfassen (Kandidat Mehrstunden/Budget)
b87759d370 | projekte | Machbarkeit prüfen / Variante speichern (mit Grund)
bb8cac2e06 | projekte | Erfassung speichern (Sicherungskräfte, Bemerkungen, Mängel mit Frist und Verantwortlichem)
bbb6f7b758 | projekte | LN-Zeile korrigieren / entfernen; Rechnung brutto, Bemerkung eintragen
c7d733be5c | projekte | Entwurf in das Baustellen-Postfach legen / Neue Version aus dem aktuellen Plan erzeugen
d074bd5e4a | projekte | Baustellenkontrolle vorbereiten / herunterladen
d2b04934e9 | projekte | Mehrleistung melden (Menge, Fotos)
d3544fb8c3 | projekte | Ist von Hand korrigieren
e0af30d848 | projekte | Nachtrag zur Prüfung geben
e73f5c47b3 | projekte | Neues Projekt anlegen (auch aus Plan-Nummern ohne Projekt übernehmen)
f56da55361 | projekte | Nachtrag einreichen (beim Kunden)
1d60410632 | projektierung | Dossier korrigieren / Eingabe übernehmen
20ec9c726b | projektierung | Als neues Dossier übernehmen (Import) / Dossier exportieren
31f255e1d0 | projektierung | Unterschreiben / Unterschrift entfernen
398e14b27e | projektierung | Projektierung herunterladen (PDF) — Dossier, Blatt, Einweisung, Aufbauprotokoll
448011314a | projektierung | Offene Positionen im Wochenplan anlegen / Schicht(en) im Wochenplan anlegen / In den Wochenplan übernehmen
74fc3a2d4b | projektierung | Dossier duplizieren (als Vorlage) / löschen
832d2c85f3 | projektierung | Sicherungsplan (PDF) einlesen / von Hand erfassen
9d7f4da8f4 | projektierung | Zur Planprüfung geben (Planprüfer wählen)
bfd06620ce | projektierung | In den Entwurf zurückholen (mit Grund)
e1a59bdf5c | projektierung | An das Lager melden (Materialbedarf)
3d96065cf2 | bautagebuch | Bautagebuch speichern (Wetter, Leistung, Behinderungen, Mängel, Fotos, Personal)
```

## La Selbstständigkeit 1–5 (lot 3, 120200 réécrite, non posée)

Ordre de la propriétaire (14.12, relayé par DOK) : « on appuie sur un Ja, point ». Un réglage global 1–5, au plus un par bereich
(9 domaines + Projekte), versionné (`zwilling_selbststaendigkeit`), réglé par la Geschäftsführung seule. Une seule échelle :
`zwilling_autonomie_stufe` (donc eine_hand, assistants, Josan voll, Leitstand) et `autopilot_an/tx(domaine)` des fenêtres lisent
le même niveau (≥ 4 = agit seul ; 3 = attend un Ja ; ≤ 2 = propose). Plafonds fixes : lohn 1, ancres de paie 2 ; 5 seulement pour
une ligne à seuil (clé zwilling:stufe5_1213). Réglages ligne par ligne d'hier et lignes de la propriétaire : gardés.
Départs : global 4, Projekte 2. Aperçu (catalogue du banc, sans réglage ligne par ligne) :

| Global | Seules (≥ 4) | Après Ja (3) | Proposent (≤ 2) | Restent : Lohn / Projekte / eig |
|---|---|---|---|---|
| 1 ou 2 | 0 | 0 | 765 | 14 / 52 / 38 (+ 661 par la stufe) |
| 3 | 0 | 661 | 104 | 14 / 52 / 38 |
| 4 (départ) ou 5 | 661 | 0 | 104 | 14 / 52 / 38 |

Écran : `src/modules/zwillingRegler/selbst/SelbstWahl.jsx`, en tête de Regler › Selbstständigkeit (la liste par ligne passe
dessous, repliée « Für Fachleute ») et de la page de réglage (EineSeite), sous zwilling:autopilot_1214 seulement.
