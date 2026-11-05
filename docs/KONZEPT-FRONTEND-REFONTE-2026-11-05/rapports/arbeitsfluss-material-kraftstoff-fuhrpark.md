# Arbeitsfluss — Material · Kraftstoff · Fuhrpark

Lecture du code pour la fenêtre « refonte front », groupe `material-kraftstoff-fuhrpark`, 05.11.2026. Bornes : W4, W7, W8, W9 (Wilfrid, 05.11) ; règle n°60 (rien n'est retiré, renommé ni fusionné ; aucun écran caché). Ce rapport change l'ORDRE et la PLACE ; ni écriture de données ni règle métier nouvelle. Tout chiffre vient d'une ligne de code ou d'une capture ; sinon « nicht gemessen » ou « hypothèse ».

Sources : `zentralen.js`, `roles.js`, `App.jsx` (NAVG l.3458/3470 ; `KraftstoffFuelView` l.14983 ; `MaterialView` l.15411) ; `modules/material`, `modules/kraftstoff`, `modules/fuhrpark` ; `lib/entscheidungen.js`, `lib/kompass.js`, `lib/menue.js`, `lib/waechterGate.js`, `lib/vorschau/*.js`, `notifications/logic.js` ; rapports `lesen-modul-schirme.md` [MS l.] et `lesen-wortlaut-doktrin.md` [WD n°] ; `WOERTER-msgs-fzliste-lohnmonat.md` [WÖ] ; esquisse `entwerfen-aufgabe-zuerst.md` [AZ Pn] et ses jugements ; captures 1440 × 900 `d-material`, `d-fuel`, `d-fzliste`, `d-fzwartung`. Les lignes sans fichier renvoient au composant nommé en tête de la table (App.jsx pour MaterialView, FuhrparkBereich.jsx pour le Fuhrpark).

## 0 Commun aux trois Ressorts

| Fait | Où |
| --- | --- |
| Tout profil entre par la Lage (clause 384) ; `DROLE_START` : material → `material`, kraftstoff → `fuel`, fuhrpark → `fzliste` | roles.js:627-630, 650-668 |
| NAVG : « MATERIAL » = Material, Material-QR ; « KRAFTSTOFF » = Kraftstoff ; « FUHRPARK » = Fahrzeugliste, Auto ↔ Mitarbeiter, Übergabe-Protokolle, Fahrzeugpostfach, Führerscheine, ADAC, TÜV & Wartung, Ereignisse, Fahrten je Fahrzeug, Versicherung, Kfz-Kosten | App.jsx:3458, 3470 |
| Zentralen : `material` (2 modules, `band: false`, chaque module porte son `ModulKopf`) ; `kraftstoff` (`einzeln`, Zentrale dans `fuel`) ; `fuhrpark` (11 modules, `ZentraleBand`, aucun `ModulKopf`) | zentralen.js:28-47, 83-88, 225-231 ; [MS l.153-159, 304] |
| Pastille de menu = file de décisions par `ziel` (`zaehlerFuerMenue`) ; « — » si une source est muette | entscheidungen.js:1349-1361 ; menue.js:121, 152-170 |
| Gestes d'une notification : « Öffnen », « Zur Kenntnis genommen », « Erinnerung » ; `beleg_fehlt` → « Tankbeleg hochladen » (MA) ; `tankbeleg_fehlt` → « Mitarbeiter erinnern » | notifications/logic.js:281-293, 374-425 |
| Barre du pouce ≤ 430 px : 2 entrées + « Mehr » (écran courant, puis usage ; sans mesure : ordre du menu) | App.jsx:4244-4258 ; menue.js:343-365 |
| Scène validée : titre, phrase, trois chiffres, tuiles avec compteur ; un seul module : tuiles = Bereiche ; page « Was heute zählt » | PROMPT-REPRISE-REFONTE.md §4 ; UEBERGABE-K2.md §2 |
| Rejeté : repli automatique, « Tag abschließen », Alt+lettre, montant accepté par Entrée, balayage. Gardé : [AZ P3] geste armé dans la ligne, [AZ P12] l'anneau cite la file, [AZ P16] champ né rempli | jugements nutzer-vor-ort / auge-des-inhabers |

---

## A — Ressort Material (`material`, `matverfolgung`)

### A§1 Qui travaille ici et quand

| Profil | Droit | Source |
| --- | --- | --- |
| **material** (eigner) | voit `STATS_BASE, material, matverfolgung, msgs, todos, konto, showroom` ; écrit le domaine `material` (`MATERIAL_SCHREIBT`) | roles.js:355, 930, 1097 |
| einsatzleiter | voit et écrit les deux (Wortlaut 264) | roles.js:278-279, 930 |
| teamleiter | voit les deux, lecture seule (ordre du 24.10) | roles.js:269, 930 |
| master, chefin | tout | roles.js:222-223 |

Fiche : « nur Material je Woche » (roles.js:86). Kompass : `material: ["material_nicht_bereit"]`, Heimat `material` (kompass.js:170, 198). Rythme (lu dans les sources) : **jour** — Rückgaben eingereicht prüfen (`rueckgabenInPruefung`, matBereiche.js:33), Engpass vor Einsatz (lagerBedarf.js:157 ; App.jsx:15641), scanner et buchen (MaterialVerfolgung.jsx:831) ; **semaine** — Material je Baustelle und Tag pour la KW du sélecteur de tête (`week`, App.jsx:15648 ; capture « KW 45 · 02.11-08.11.26 »), Lager-Abgleich ; **mois** — Lage & Analyse, Bericht je Baustelle, Verlauf. En ouvrant : « ce qui manque pour les Schichten de la semaine, ce qui est revenu à contrôler ».

### A§2 Les tâches dans l'ordre du travail

| n° | quand | tâche | écran › Bereich › geste | source | AUJOURD'HUI à cet endroit | clics |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | jour | Rückgaben der Mitarbeiter prüfen | Material-QR › Prüfen & Entscheiden › « Prüfung » › « RÜCKGABEN PRÜFEN (n) » › gestes de la ligne | `mat.rueckgaben` status `pruefung` | geste Kopf « 1 Rückgabe prüfen → » mène à `setSeg("ar")`, la liste Ausgabe · Rückgabe (MaterialModulKopf.jsx:21), pas à la Prüfung (MaterialVerfolgung.jsx:1134) ; bande « Neue Rückgaben von Mitarbeitern (1) » AVANT les Reiter (App.jsx:15613, « oben ») | 3 |
| 2 | jour | Engpass vor Einsatz lösen | Material › Planung & Ausgabe › « Woche (bearbeiten) » › bloc rouge « Materialprüfung vor Einsatz erforderlich » › `mat.engpass.position` | `engpass` ; règle `material_nicht_bereit` | y ≈ 760 px sous Kopf, tuiles, bande, Reiter, storno-warn (capture) ; geste Kopf « 2 Engpässe ansehen » sans ancre (MaterialModulKopf.jsx:22) | 1 + défiler |
| 3 | semaine | Material je Baustelle und Tag planen | « Woche (bearbeiten) » › `Sec` « 01 BAUSTELLE … » par bloc, `LagerWarnung` par position | `data.weeks`, `mat.inventar` | App.jsx:15648-15734 (anker `mat.baustelle`) | 1 + défiler |
| 4 | jour | Ausgabe / Rückgabe buchen, scannen | chip « ⇄ Ausgabe · Rückgabe » ; Material-QR › « 📷 Scannen » ; Bestand › « Rückgabe erfassen » | `mat.bewegungen` | App.jsx:15630 (`mat-volet-ausgabe-rueckgabe`) ; MaterialVerfolgung.jsx:831 ; App.jsx:15948 | 2 |
| 5 | jour | Überfällige Rückgaben nachfassen | Material-QR › Überblick › « Übersicht » › « RÜCKGABEN OFFEN (n) » › « Sammel-Rückgabe » | `offeneRueckgaben` ; règle `material_rueckgabe_ueberfaellig` | après KPIs, `MaterialBaustellen`, « ECHTZEIT-ÜBERSICHT » (MaterialVerfolgung.jsx:850-1000) | 1 + défiler |
| 6 | semaine | Vorschläge des Radars annehmen | Material-QR › « Vorschläge » | `vorschlaege` | geste Kopf fantôme « 🤖 n Vorschläge » (829) | 2 |
| 7 | semaine | Lager : Mindest, Nachbestellung, Abgleich | Material › Lager & Bestand › « Bestand & Radar » (INVENTAR — LAGERBESTAND, NACHBESTELL-RADAR, RÜCKGABE-RADAR) ; « Lager-Abgleich » | `inventar.mindest` | App.jsx:15828, 15902, 15912, 15640 ; tuile = `artikelUnterMindest` (MaterialModulKopf.jsx:30) | 2 |
| 8 | mois | Lage, Verbrauch, Kosten | « Material-Lage mit Verbrauch », « Lage & Analyse » (BESTANDSLAGE › VOR DEM NEU-AUSGEBEN › WAS DAS MATERIAL UMSONST KOSTET) ; Material-QR › « Bericht » (BERICHT JE BAUSTELLE) | verbrauch | MaterialLage.jsx:93, 116, 146 ; MaterialVerfolgung.jsx:1229 | 2 |
| 9 | rare | Verlauf, Journal, Artikel & QR | « Verlauf » (MATERIAL-VERLAUF) ; Material-QR › « Journal », « Artikel » | bewegungen | App.jsx:15745 ; MaterialVerfolgung.jsx:1267, 1629 | 2 |

### A§3 L'en-tête du Ressort

Aujourd'hui, deux Köpfe et pas de bande : **Material** — ueber « Material · KW 45 », Satz « 8 Positionen · 2 Engpässe · 1 Rückgabe zu prüfen · 36 Artikel im Inventar », anneau `total` « Positionen », gestes « n Rückgaben prüfen → » (sombre), « n Engpässe ansehen », « QR-Verfolgung » (MaterialModulKopf.jsx:13-27) ; tuiles Planung & Ausgabe (`knapp + pruef`) · Lager & Bestand (`unterMindest`) · Lage & Verbrauch · QR-Verfolgung & Verlauf (matBereiche.js:12-17). **Material-QR** — titre « QR-Zentrale », Satz « n Artikelarten draußen · n Stück · n Baustellen · n überfällig », anneau « Stück draußen », gestes « n Rückgaben prüfen → », « 🤖 n Vorschläge » ; tuiles Überblick · Prüfen & Entscheiden (compteur) · Journal & Artikel (MaterialVerfolgung.jsx:829 ; matBereiche.js:24-28).

Proposé (scène du Ressort à deux tuiles, le Kopf du module ouvert soudé dessous) :
- **Tuiles** : « Material » puis « Material-QR » (DROLE_START, roles.js:630 ; planifier précède vérifier). Compteurs : Material = `knapp + pruef` ; Material-QR = `offenePruefungen.length + vorschlaege.length` (déjà calculés).
- **Bereiche** : ordre inchangé dans les deux modules (jour → semaine → mois → rare) ; l'Überblick de Material-QR reste la porte (Inhaber 30.10 « Hauptansicht gruppiert nach Baustelle », MaterialVerfolgung.jsx:846).
- **Trois Kennzahlen** : « Engpässe » = `engpass.length` (MaterialModulKopf.jsx:13) ; « Rückgaben zu prüfen » = `rueckgabenInPruefung` (matBereiche.js:33) ; « Überfällig » = `kz.ueberfaellig` (MaterialVerfolgung.jsx:829 ; source vorschau/material.js:18-33). « Positionen » reste l'anneau de Material, « Stück draußen » celui de Material-QR ; « — » tant que `mat` n'est pas lu.
- **Satz** : « Material je Woche, Lager, Ausgabe und Rückgabe, QR-Verfolgung. » (zentralen.js:84).
- **Geste or** : page → « n Rückgaben prüfen → » (existe) visant Material-QR › Prüfung (1134) et non `ar` ; sinon « n Engpässe ansehen » avec l'ancre `mat.engpass.liste` (App.jsx:15645). Par écran : Woche → première position du bloc Engpass ; Bestand & Radar → « Rückgabe erfassen » (15948) ; Material-QR Übersicht → « 📷 Scannen » (831) ; Prüfung → geste de la première ligne ; Vorschläge → accepter le premier ; Ausgabe · Rückgabe, Lage, Verbrauch, Verlauf, Journal, Artikel → aucun (lecture) ; Lager-Abgleich → nicht gemessen.

### A§4 Sous l'en-tête, écran par écran

| écran | AUJOURD'HUI | PROPOSÉ | pourquoi | où va chaque chose |
| --- | --- | --- | --- | --- |
| Material, Reiter (App.jsx:15616-15630) | DOM : Woche (bearbeiten) · Verlauf · Bestand & Radar · Material-Lage mit Verbrauch · QR-Verfolgung · Lage & Analyse · Lager-Abgleich + chip « Ausgabe · Rückgabe » ; le CSS ne montre que ceux du Bereich actif | DOM = Bereiche : Woche (bearbeiten) · Ausgabe · Rückgabe ‖ Bestand & Radar · Lager-Abgleich ‖ Material-Lage mit Verbrauch · Lage & Analyse ‖ QR-Verfolgung · Verlauf | clavier et lecteur d'écran suivent le DOM | 8 Reiter, mêmes ancres `mat-volet-*` ; le chip devient un Reiter du Bereich Planung |
| Material › Woche | Kopf › tuiles › « Neue Rückgaben von Mitarbeitern (1) » (15613) › Reiter › storno-warn (15635) › Engpass (15641) › Sec par Baustelle (15650) | Kopf › tuiles › Reiter › **Engpass** › Sec par Baustelle › « Neue Rückgaben » repliée sur une ligne avec son compte (chevron existant) › storno-warn à sa place | la tâche est planifier ; l'Engpass bloque la Schicht ; les Rückgaben se décident dans Material-QR › Prüfung | tout reste ; la bande était « oben » le 31.10 (K1) : question A§7 |
| Material › Bestand & Radar | INVENTAR — LAGERBESTAND (15828, filtres « Alle · Baustellen-Lager · … ») › NACHBESTELL-RADAR (15902) › RÜCKGABE-RADAR (15912, « Rückgabe erfassen » 15948) | NACHBESTELL-RADAR › RÜCKGABE-RADAR › INVENTAR | les radars sont « ce qui attend » ; l'inventaire (36 articles) est long | ancres `mat.inventar`, `mat.nachbestellen`, `mat.rueckgabe-radar` inchangées |
| Material › Lage & Analyse | BESTANDSLAGE › VOR DEM NEU-AUSGEBEN › WAS DAS MATERIAL UMSONST KOSTET | inchangé | du constat vers le coût | — |
| Material-QR › Reiter (MaterialVerfolgung.jsx:819-826) | Übersicht · Prüfung (n) · Vorschläge (n) · Bericht · Journal · Artikel | Übersicht · Bericht ‖ Prüfung · Vorschläge ‖ Journal · Artikel | DOM = `MATQR_BEREICHE.segs` | 6 Reiter, mêmes libellés |
| Material-QR › Übersicht | Kopf › tuiles › hint rouge « Rückgabe ohne Ausgabe » › Scannen + Reiter › KPIs › `MaterialBaustellen` › ECHTZEIT-ÜBERSICHT (850) › RÜCKGABEN OFFEN (898) | … › KPIs › `MaterialBaustellen` › **RÜCKGABEN OFFEN** › ECHTZEIT-ÜBERSICHT ; hint rouge en tête | Kacheln (01.11) et Baustelle für Baustelle (30.10) sont des bornes ; les retours en souffrance avant le tableau à huit colonnes | deux sections permutent |
| Material-QR › Prüfung, Vorschläge, Bericht, Journal, Artikel | une section chacun | inchangé | une tâche par Reiter | — |

### A§5 Le guidage

- **Règles** : `material_nicht_bereit` (ziel `material`, besitzer `material`, trois textes « Material nicht erhalten — … » selon l'Eigentümer, entscheidungen.js:378-395) ; `material_rueckgabe_ueberfaellig` (orange, ziel `matverfolgung`, l.737-742 ; source `materialRueckgabeQuelle`, vorschau/material.js:18-33). Clôtures kompass.js:93, 120.
- **Ancres d'arrivée** : `material_nicht_bereit` → `material-engpass-avant-einsatz` (entscheidungen.js:882 ; présente App.jsx:15640) ; `material_rueckgabe_ueberfaellig` sans ancre (l.877-888) → la porte tombe en haut de `matverfolgung`. Proposition front : viser « RÜCKGABEN OFFEN » (898 ; ancre à poser) ou « Prüfung » quand la quantité est `inPruefung`.
- **Kompass** : seul `material_nicht_bereit` (kompass.js:170) ; l'Einsatzleiter le porte aussi (l.154). Angle mort du jugement : « profils sans Schwerpunkt … Material » → « nicht gemessen » si `mat` n'est pas lu.
- **Compteurs** : Kopf Material (Positionen, Engpässe, Rückgabe zu prüfen, Artikel im Inventar), Kopf QR (Artikelarten draußen, Stück, Baustellen, überfällig), Reiter « Prüfung (n) », « Vorschläge (n) ». Pastille « Material 3 » (capture) par `ziel` ; somme `material` + `matverfolgung` pour le Ressort : nicht gemessen.
- **Enchaînements** : Wochenplan (matériel du Kasten en Detail) → Material › Woche → Ausgabe (chip, Scannen) → onglet « Material » du Mitarbeiter (`MaterialMaBereich.jsx`, non lu) → « Rückgabe eingereicht » → Material-QR › Prüfung → Journal ; Engpass → Einsatzleiter (même règle, même écran) ; « Material nicht erhalten » (nichterhalten.js) → Fremdfirma ; Lage & Analyse → Statistiker (hypothèse, non vérifié).
- **« Was heute zählt »** : (1) faits `material_nicht_bereit`, (2) « Rückgaben zu prüfen » = `rueckgabenInPruefung`, (3) « überfällig » = `materialRueckgabeQuelle`, (4) « unter Mindestbestand » = `artikelUnterMindest`, (5) « Vorschläge » = `vorschlaege.length` ; chaque ligne avec « Öffnen » vers son ancre.

### A§6 Chemins mesurés

| tâche | aujourd'hui | proposé |
| --- | --- | --- |
| Rückgabe prüfen | Lage → Material (1) → geste Kopf (2) atterrit sur « Ausgabe · Rückgabe » ; la décision est dans Material-QR → tuile (3) → « Prüfung » (4) → geste (5) | porte de la Lage ou geste Kopf → Material-QR › Prüfung, première ligne (1) → geste (2) |
| Engpass lösen | Lage → Material (1) → défiler ≈ 760 px → position (2) | geste Kopf → ancre `mat.engpass.liste` (2) ; premier contenu sous les Reiter |
| Scannen | Lage → Material-QR (1) → « Scannen » (2) | inchangé (2) |

Barre du pouce (material) : « Material », « Material-QR » + Mehr ; hypothèse : « Scannen » comme geste de la tuile quand Material-QR est ouvert (bouton existant, 831).

### A§7 Ce qui ne doit pas bouger, questions

Bornes : [WD 17] « restaure les menus … Material / Material QR » (origine de n°60) ; [WD 126] « le QR code c'est seulement pour les articles » ; [WD 26] « storniert » doit se voir au Verlauf ; Inhaber 30.10 (Baustelle für Baustelle) ; K1-BAU-MATUX 01.11 (Kacheln, l.836) ; K1-AUSGABE-RUECKGABE 31.10 (« Neue Rückgaben … oben », App.jsx:15613) ; AUD-D09-302 « Rückgabe ohne Ausgabe ». Ancres : `mat-volet-*`, `material.kopf-*`, `material-qr.kopf-*`, `material-qr-scannen`, `mat.engpass.*`, `mat.inventar`, `mat.nachbestellen`, `mat.rueckgabe-radar`, `material-sammel-rueckgabe`. Banc : `material-bereiche.test.js`.

Questions : (1) d-material : « Neue Rückgaben von Mitarbeitern » reste au-dessus des Reiter ou passe sous le bloc Engpass, repliée avec son compte ? (2) le geste « Rückgabe prüfen » du Kopf mène-t-il à Material-QR › Prüfung (où l'on décide) plutôt qu'à « Ausgabe · Rückgabe » ? (3) troisième chiffre : « Überfällig » ou « Stück draußen » ?

---

## B — Ressort Kraftstoff (`fuel`)

### B§1 Qui travaille ici et quand

| Profil | Droit | Source |
| --- | --- | --- |
| **kraftstoff** (eigner) | voit `fuel`, les 11 `fz*` EN LECTURE, `STATS_BASE, msgs, todos, konto, showroom` ; écrit `kraftstoff`, `tankbeleg_zuordnung` ; Stammdaten groupe `kraftstoff` ; au Wochenplan seule la colonne « mit Auto » | roles.js:300-321, 161, 966, 1255, 1304 |
| lohn | voit `fuel` (retenue carburant, règle ⑧) | roles.js:348-354 |
| teamleiter | voit `fuel`, lecture | roles.js:269 |
| lnb | écrit `tankbeleg_zuordnung` (même Baustellenkasten) | roles.js:1304 |
| fuhrpark, einsatzleiter | ne voient PAS `fuel` | roles.js:279, 329 |

Fiche : « Kraftstoff-Anfragen · Belege & Konten · Bericht · Wochenplan (nur Lesen, Spalte „mit Auto“) » (roles.js:83). Pas de ligne `kraftstoff` dans `KOMPASS_SCHWERPUNKT` (kompass.js:148-190) : Lage dans l'ordre brut de la file. Rythme : **jour** — Anfragen freigeben « älteste offene Anfrage zuerst » (LeitstandAnfragen.jsx:845), Belege prüfen (OCR, LeitstandBelege.jsx:110), Tankbeleg fehlt mahnen (KraftstoffLeitstand.jsx:104-130) ; **semaine** — Tankbelege → Baustellenkasten, Ausgabe · Rückgabe je Baustelle und KW (l.171), Verbrauch über Schwelle (clauses 416/419) ; **mois** — Rückzahlungen, Salden → Lohn, Bericht ; **rare** — Einstellungen. En ouvrant : « combien d'Anfragen attendent, combien de Belege manquent ».

### B§2 Les tâches dans l'ordre du travail

| n° | quand | tâche | écran › Bereich › geste | source | AUJOURD'HUI à cet endroit | clics |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | jour | Anfragen freigeben / ablehnen | Anfragen & Ausgabe › « Anfragen » › « ANFRAGEN — FREIGABE (n offen) » › carte › « Annehmen & senden » / « ✕ Ablehnen » ; « Zusammen bearbeiten » | `offen` (KraftstoffLeitstand.jsx:96) ; règle `kraftstoff_offen` | sous : commutateur « Leitstand / Auswertung » (App.jsx:15044-15049), Kopf, tuiles, bandeau « Tankbeleg FEHLT », VerbrauchAlarm, Doppelbelege, « Neu von Mitarbeitern: 3 Anfragen · 2 Belege (5) », Reiter — la section est sous 900 px (capture) ; Hochrechnung (LeitstandAnfragen.jsx:774-789) avant la liste | 1 + défiler ; jugement : 5 gestes |
| 2 | jour | Belege prüfen | Belege & Geld › « Belege & Konten » › « BELEG ERHALTEN — PRÜFUNG » › « übernehmen » (bst-ok) | `a.beleg.status` (l.97-98) | troisième des quatre phases (LeitstandBelege.jsx:408-413) ; geste Kopf fantôme « Belege prüfen » | 2 + défiler |
| 3 | jour | Tankbeleg fehlt mahnen | bandeau « n Tankbeleg FEHLT — Tankgeld freigegeben (Auszahlung außerhalb der App): … → Belege & Konten » ; ligne › `kraftstoff.beleg-erinnern` | `belegFehlt` (l.104-130) ; règle `beleg_fehlt` | bandeau en tête (n°110, Q13c) ; « erinnern » dans FREIGEGEBEN (LeitstandBelege.jsx:353) | 2 |
| 4 | semaine | Tankbelege zuordnen | « Zuordnung » › « 🔗 Alle automatischen Vorschläge übernehmen (n) » ; « ✕ Zuordnung aufheben » | `tankbelegeLeitstand` (l.99-102) ; si `kannZuordnen` (l.92) | bouton en bas (LeitstandZuordnung.jsx:200) ; hint « dieselbe Quelle wie im LN-Management » (225) | 3 |
| 5 | semaine | Ausgabe · Rückgabe je Baustelle und KW | « Ausgabe · Rückgabe » ; bande `MaAnfragen` | `kraftstoffAusgabeRueckgabe` (l.92) | Reiter premier du DOM (l.137) ; bande au-dessus des Reiter (l.136) | 2 |
| 6 | semaine | Verbrauch über Schwelle | Verbrauch & Bericht › « Verbrauch » (« ⚠ über der Schwelle ») ; « Navigation » Baustelle par Baustelle | `VerbrauchWoche`, `kraftstoffNavigation` | `VerbrauchAlarm` en tête (clause 419 ④, l.135) ; Navigation (ordre 30.10) | 2 |
| 7 | mois | Rückzahlungen | « Rückzahlungen » › ERKANNTE FÄLLE — GELD MUSS ZURÜCK (btn-prim) › BELEGDIFFERENZEN › OFFENE › ERLEDIGTE | `rueckOffen` (l.94-95) ; Durchführung « nicht_durchgefuehrt » (l.86-91) | LeitstandRueckzahlungen.jsx:147-262 | 3 |
| 8 | mois | Salden & Aufrechnung → Lohn | « Belege & Konten » › « MITARBEITER-KONTEN — SALDEN & AUFRECHNUNG » › « Aufrechnung », chip « ⏳ Lohnabzug vorgeschlagen » | `saldenListe` | dernière section (LeitstandBelege.jsx:565-600) ; décidé dans Lohn › Abzüge (LohnabzuegeTab.jsx:621) | 2 + défiler |
| 9 | mois | Bericht, Auswertung | « Bericht » (BERICHT — BAUSTELLEN vs BESONDERHEITEN, Tag/Woche/Monat/Jahr) ; « Auswertung (Wochen-Tabelle) » | `lt.anfragen` ; `state:fuelwk` | LeitstandBericht.jsx:82-100 ; v1 derrière le commutateur au-dessus de la scène (App.jsx:15049) | 2 |
| 10 | rare | Einstellungen | « Toleranz: Abweichung Schätzung ↔ Tankgeld » › speichern | `verbrauchRegeln` | KraftstoffEinstellungen.jsx:54-65 | 2 |

### B§3 L'en-tête du Ressort

Aujourd'hui (KraftstoffLeitstand.jsx:102) : Satz « 3 neue Anfragen · 3 Belege offen · 2 zuzuordnen » ou « Alles erledigt. », anneau `offen + zuPruefen + fehlt + offeneZuordnung + rueckOffen` « offen » (8 ; pastille du menu 4 = `KRAFTSTOFF_MENUE_QUELLEN` kraftstoffOffen + belegeFehlen, waechterGate.js:38 — le « 4/3/8/5 » de [AZ]), gestes « n Anfragen prüfen → » (sombre), « Belege prüfen », « Rückzahlungen ». Tuiles Anfragen & Ausgabe (`offen`) · Belege & Geld (`zuPruefen + fehlt + offeneZuordnung + rueckOffen`) · Verbrauch & Bericht · Einstellungen (kfBereiche.js:9-14). Au-dessus de tout, « Leitstand (Anfragen & Belege) / Auswertung (Wochen-Tabelle) » (App.jsx:15044-15049) : le seul module dont un Reiter précède la scène.

Proposé :
- **Tuiles** (Bereiche) : ordre inchangé = jour → semaine → mois → rare. Ajouter sur Verbrauch & Bericht le nombre « über der Schwelle » (compté par `VerbrauchAlarm`, VerbrauchWoche.jsx:242 ; forme nicht gemessen).
- **Trois Kennzahlen** : « Anfragen offen » = `offen` (l.96) ; « Belege offen » = `zuPruefen + fehlt` (l.97-98) ; « Rückzahlungen offen » = `rueckOffen` (l.94-95). « zuzuordnen » reste dans le Satz et sur la tuile. L'anneau cite la file ([AZ P12]) : `jeTuer.fuel`, avec la définition de l'écart.
- **Satz** : « Tankanfragen, Belege, Rückzahlungen, Verbrauch. » (zentralen.js:29).
- **Geste or** : page → « n Anfragen prüfen → » (existe) vers la première carte `kraftstoff.anfrage` ; Anfragen → « Annehmen & senden » de la plus ancienne (LeitstandAnfragen.jsx:589-590) ; Belege & Konten → « übernehmen » de la première Prüfung (LeitstandBelege.jsx:197) ; Zuordnung → « Alle automatischen Vorschläge übernehmen » (200) ; Rückzahlungen → btn-prim de « ERKANNTE FÄLLE » (164) ; Einstellungen → « speichern » (65) ; Ausgabe · Rückgabe, Verbrauch, Navigation, Bericht → aucun.
- **Commutateur** : « Auswertung (Wochen-Tabelle) » devient un Reiter du Bereich Verbrauch & Bericht, à côté de « Bericht » ; rien n'est retiré (question B§7).

### B§4 Sous l'en-tête, écran par écran

| écran | AUJOURD'HUI | PROPOSÉ | pourquoi | où va chaque chose |
| --- | --- | --- | --- | --- |
| Zone de tête (App.jsx:15044-15058 ; KraftstoffLeitstand.jsx:102-150) | commutateur › [FAHRGEMEINSCHAFT WIDERSPRICHT ANFRAGEN (n)] (15051) › Kopf › tuiles › « Tankbeleg FEHLT » (+ « gilt nicht als erledigt ») › VerbrauchAlarm › Doppelbelege › « Neu von Mitarbeitern » › Reiter | Kopf › tuiles › Reiter › bandeaux rouges sur une ligne chacun › VerbrauchAlarm (reste en tête, clause 419 ④) › contenu du Reiter › « Neu von Mitarbeitern » repliée avec son compte | le travail commence sous 900 px (capture) ; la scène est l'en-tête (W7), la liste à traiter avant la bande de nouveautés | tout reste ; la bande garde ses cartes (K1 31.10 « oben » : question B§7) |
| Reiter (l.137-150) | DOM : Ausgabe · Rückgabe · Anfragen · Belege & Konten · Zuordnung · Rückzahlungen · Verbrauch · Navigation · Bericht · Einstellungen (défaut `anfragen`, l.47) | Anfragen · Ausgabe · Rückgabe ‖ Belege & Konten · Zuordnung · Rückzahlungen ‖ Verbrauch · Navigation · Bericht · Auswertung (Wochen-Tabelle) ‖ Einstellungen | DOM = `KF_BEREICHE.segs` ; le Reiter par défaut en premier | ancres `kraftstoff.reiter-*` inchangées |
| Anfragen (LeitstandAnfragen.jsx:740-850) | titre + « Unterkunft prüfen » › ANFRAGEN OHNE SCHICHT › Hochrechnung › « Zusammen bearbeiten » › liste › hint | titre › « Zusammen bearbeiten » › liste › ANFRAGEN OHNE SCHICHT › Hochrechnung › hint | freigeben est la tâche ; l'estimation du mois se lit après | la carte ne bouge pas (chips TÜV l.335, « Schicht schon bezahlt ») |
| Belege & Konten (LeitstandBelege.jsx:454-600) | NOCH NICHT FREIGEGEBEN › FREIGEGEBEN — BELEG NOCH NICHT DA › BELEG ERHALTEN — PRÜFUNG › ABGESCHLOSSEN › PAPIERKORB › TATSÄCHLICHER VERBRAUCH › SALDEN & AUFRECHNUNG | PRÜFUNG › BELEG NOCH NICHT DA › NOCH NICHT FREIGEGEBEN (renvoi « Reiter „Anfragen“ ») › ABGESCHLOSSEN › SALDEN › TATSÄCHLICHER VERBRAUCH › PAPIERKORB | geste (prüfen), puis mahnen, puis constat ; corbeille en dernier | sept sections, ancres `kraftstoff.belege-phase`, `kraftstoff.salden` ; question B§7 |
| Zuordnung (LeitstandZuordnung.jsx:160-226) | groupes › Pauschale › bouton « Alle automatischen … » › hints | bouton en tête du groupe `auto` › groupes › Pauschale › hints | le geste de masse avant la lecture | — |
| Rückzahlungen, Verbrauch, Navigation, Bericht, Einstellungen | une section chacun | inchangé | — | — |
| Mitarbeiter (KraftstoffBereich.jsx:24-43) | « ⛽ Meine Anfragen » / « + Neue Anfrage » ; `VerbrauchMeineWoche` | inchangé | — | — |

### B§5 Le guidage

- **Règles** : `kraftstoff_offen` (orange, geld, ziel `fuel`, entscheidungen.js:282-287) ; `beleg_fehlt` (l.290-295). Clôture : « Die Kraftstoff-Anfrage ist entschieden. » (kompass.js:83).
- **Ancres fausses pour ce profil** : `kraftstoff_offen` → `lohn-abzuege-kraftstoff-decide` (entscheidungen.js:880) vit dans le module LOHN (LohnabzuegeTab.jsx:621) ; `beleg_fehlt` → `mitarbeiter-kraftstoff-beleg` (l.881) = écran du Mitarbeiter (MeineAnfragen.jsx:470). Les deux portes retombent en haut de `fuel`. Proposition front : viser `kraftstoff.anfrage` + `data-id` (LeitstandAnfragen.jsx:283) et `kraftstoff.beleg` (LeitstandBelege.jsx:279).
- **Kompass** : `fuhrpark: ["kraftstoff_offen", "beleg_fehlt"]` (kompass.js:159) alors que le Fuhrpark n'a pas `fuel` (roles.js:329) et que `kraftstoff` n'a pas de ligne : la tête de liste est sur le mauvais profil (question B§7).
- **Cloches** : `tankbeleg_fehlt` → « Mitarbeiter erinnern » ; côté MA « Tankbeleg hochladen » ; `KraftstoffWaechter.jsx` (non lu) ; Doppelbelege (R3.2) ; « FAHRGEMEINSCHAFT WIDERSPRICHT ANFRAGEN » (App.jsx:15051).
- **Enchaînements** : Wochenplan « mit Auto » (seule écriture du profil, roles.js:161) → MA « Neue Anfrage » (nomme son véhicule, test K036) → freigeben (TÜV abgelaufen = refus, décision n°11, logic.js:91-95 ; Unterkunft lue avant, Wortlaut 269, KraftstoffLeitstand.jsx:52-70) → Auszahlung → Beleg (MA) → Prüfung → Zuordnung → Baustellenkasten (LN-Management, LeitstandZuordnung.jsx:225) → Statistik ; Durchführung → Rückzahlung (l.86-91) ; Salden → Lohn › Abzüge ; Fahrten je Fahrzeug relit les Anfragen (FuhrparkBereich.jsx:1941).
- **« Was heute zählt »** : (1) `kraftstoff_offen` (älteste zuerst), (2) `beleg_fehlt` avec la somme « ruhend » (Q13c), (3) « zuzuordnen » = `offeneZuordnung`, (4) « Rückzahlungen offen » = `rueckOffen`, (5) « über der Schwelle », (6) Doppelbelege ; chaque ligne avec le geste armé [AZ P3] et « Öffnen ».

### B§6 Chemins mesurés

| tâche | aujourd'hui | proposé |
| --- | --- | --- |
| Anfrage freigeben | Lage → Kraftstoff (1) → défiler → carte → « Annehmen & senden » (2) → `frage()` (3) ; jugement : 5 avec Bereich et ligne | porte « Freigeben 24,80 € » (1) → « Übernehmen » au clic (2) ; dans le module : geste Kopf → première carte (2) |
| Beleg prüfen | Lage → Kraftstoff (1) → tuile (2) → défiler à la troisième phase → « übernehmen » (3) | geste Kopf « Belege prüfen » → première section = PRÜFUNG (2) |
| Tankbelege zuordnen | Lage → Kraftstoff (1) → tuile (2) → Reiter (3) → bouton en bas (4) | tuile avec compteur → Reiter (2) → bouton en tête (3) ; ≤ 2 par la porte de la Lage |

Barre du pouce (kraftstoff) : « Kraftstoff », « Mitteilungen » + Mehr (hypothèse ; les `fz*` en lecture ne sont pas des gestes).

### B§7 Ce qui ne doit pas bouger, questions

Bornes : [WD 135] « deux profils différents » ; [WD 134] ; clause 419 ④ (alarme en tête) et 416 ; Wortlaut 269 ; Inhaber 30.10 (Navigation Baustelle par Baustelle) ; 18.07 (Zuordnung manuel/auto/pauschal) ; Q13c 04.11 ; n°110 ; décision n°11 ; « Reihenfolge: älteste offene Anfrage zuerst » ; AUD-D11-304/404. Ancres : `kraftstoff.kopf-*`, `kraftstoff.reiter-*`, `kraftstoff.anfrage`, `kraftstoff.beleg-pruefung`, `kraftstoff.beleg-erinnern`, `kraftstoff.salden`, `kraftstoff.verbrauch-*`, `kraftstoff.doppelbelege`, `kraftstoff.leitstand`. Banc : `kraftstoff-bereiche`.

Questions : (1) d-fuel : « Auswertung (Wochen-Tabelle) » peut-il devenir un Reiter de « Verbrauch & Bericht » au lieu du commutateur au-dessus de la scène ? (2) « Neu von Mitarbeitern » : au-dessus des Reiter (K1 31.10) ou sous la liste, repliée ? (3) Belege & Konten : phases chronologiques ou la Prüfung en premier ? (4) Kompass : les règles Kraftstoff en tête du profil Fuhrpark qui ne voit pas `fuel` — voulu ?

---

## C — Ressort Fuhrpark (11 modules)

### C§1 Qui travaille ici et quand

| Profil | Droit | Source |
| --- | --- | --- |
| **fuhrpark** (eigner) | voit `fahrgemeinschaft, STATS_BASE`, les 11 `fz*`, `msgs, todos, konto, showroom` ; écrit `fuhrpark` (`FUHRPARK_SCHREIBT`) ; Wochenplan en lecture | roles.js:322-329, 1071, 1098 |
| kraftstoff | les 11 `fz*` en lecture ; « Nur-Lese-Zugriff: Du siehst den kompletten Fuhrpark, kannst aber nichts ändern. » | roles.js:321 ; FuhrparkBereich.jsx:95, 2340 |
| einsatzleiter | 9 `fz*` (sans Versicherung, Kfz-Kosten) | roles.js:279 |
| verwaltung | `fzversicherung`, `fzkosten` (08.08) | roles.js:334-339 |
| fahrgemeinschaft | `fzliste`, `fzzuord` | roles.js:294 |

Fiche : « Fahrzeugliste · Zuordnung Auto↔MA · TÜV & Wartung · Ereignisse · Fahrten je Fahrzeug · Kfz-Kosten · Wochenplan (Lesen) » (roles.js:84). `DROLE_START`, `KOMPASS_HEIMAT` : `fzliste` (roles.js:628 ; kompass.js:197). Rythme : **jour** — Fahrzeug-Anfragen der Mitarbeiter beantworten (FuhrparkBereich.jsx:1291-1312), Übergabe/Rückgabe (1343 ; Inhaber 03.11 « Übergabe ordnet zu », l.74), Fahrer sofort (886), Panne « an Leitung » (1882) ; **semaine** — TÜV J-60/J-30 (1575-1577), Führerscheine (962-972) ; **mois** — Kfz-Kosten (2124), Versicherung (2047), Fahrten (`monat` par défaut, 1905), Effizienz (509) ; **rare** — ADAC, Verbrauch-Einstellungen. En ouvrant : « quel véhicule ne peut pas rouler, qui attend une réponse ».

### C§2 Les tâches dans l'ordre du travail

| n° | quand | tâche | écran › section › geste | source | AUJOURD'HUI à cet endroit | clics |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | jour | Fahrzeug-Anfragen beantworten | Übergabe-Protokolle › « FAHRZEUG-ANFRAGEN DER MITARBEITER (n) » › « ✓ Beantworten » | `offeneAnfragen` | première section de `fzprotokoll` (1290-1312) ; troisième tuile | 3 |
| 2 | jour | Übergabe / Rückgabe protokollieren | « ÜBERGABE / RÜCKGABE JE FAHRZEUG (n) » › « 📝 Protokoll unterschreiben » / « Papier-Protokoll hochladen » / QR-Etiketten ; « … — PROTOKOLLE (n) » | `fp.protokolle` ; `protokollAnlegen` → `zuordnen` (l.74) | 1319-1356 ; liste des PV (1237) après | 3 |
| 3 | jour | Wer fährt welches Auto | Auto ↔ Mitarbeiter › carte › « Aktueller Fahrer (sofort) » ; « ➕ Neue Periode (von–bis) » ; « 🕓 Historie » ; chip Führerschein | `fp.zuordnungen` ; serrures TÜV (logic.js:97), Führerschein (S45) | 1486-1512 ; tri `fahrzeugeSortiert` = stillgelegt en queue puis Kennzeichen (logic.js:561-565) | 3 |
| 4 | semaine | TÜV fällig / Datum eintragen | TÜV & Wartung › « TÜV FÄLLIG / DEMNÄCHST (n) » › ligne › `frage` « Neues TÜV-Datum eintragen » › « ALLE TÜV-TERMINE » › « WARTUNGEN & TÜV-EREIGNISSE » | `wartungFaellig` (logic.js:615 ; 60/30 l.600) ; règle `fahrzeug_tuev_laeuft_ab` | déjà en tête (1574-1641 ; capture « GG-JS 305 · Opel Corsa · TÜV IN 21 TAGEN ») ; nurLesen : « wird im Menü „Fahrzeugliste“ … geändert » (1555) | 4 |
| 5 | semaine | Führerscheine prüfen | Führerscheine › « FÜHRERSCHEIN-DATENBANK (erfasst/gesamt) » › chips « n abgelaufen », « n ohne Führerschein » › ligne › « Speichern » | `bestand` ; règle `fuehrerschein_laeuft_ab` | 961-1019 ; hint « ohne gültigen Führerschein keine Fahrzeug-Übernahme (auch nicht per QR) » (964) | 3 |
| 6 | événement | Ereignis, Panne | Ereignisse › « EREIGNISSE (n) » › ajouter › « Speichern » ; Panne : « schätzen », « Rechnung anhängen », « an Leitung » (btn-prim), « ✓ Erledigt » | `panneStatusInfo` (gemeldet, geschaetzt, an_leitung, erledigt ; logic.js:1186) | 1795-1887 | 3 |
| 7 | mois | Kfz-Kosten | Kfz-Kosten › « KFZ-KOSTEN (n) » › ajouter › « Gesamt » + par Art › table | `kfzKostenSumme`, `kfzKostenNachArt` | 2123-2185 ; « fließen in die Statistik (Statistiker) und sind für die Verwaltung sichtbar » (2135) | 3 |
| 8 | mois | Versicherung | « FAHRZEUGVERSICHERUNG (n) » › « Speichern » | → statistik/hooks.js:70 | 2047-2060 | 3 |
| 9 | mois | Fahrten je Fahrzeug | « FAHRTEN JE FAHRZEUG » › période › une section par véhicule | plan « mit Auto » + Kraftstoff-Anfragen (1941) | 1935-1973 | 2 |
| 10 | mois | Effizienz, Stammdaten | Fahrzeugliste › [WAS DER FUHRPARK UNNÖTIG KOSTET (n)] › EINSTELLUNGEN — VERBRAUCH (AUTO & BUS) › FUHRPARK — FAHRZEUGE (n) + « ＋ Fahrzeug hinzufügen » › carte (Status, ADAC, TÜV-Ampel, Verbrauch, Fahrer, Effizienz ; Bearbeiten · Löschen) | `fp.fahrzeuge`, `unnoetigeFahrzeuge` | 506-556 ; [WÖ §2] ; capture : Einstellungen à y ≈ 540-740 px, la liste à 790 px | 1 + défiler |
| 11 | rare | ADAC, Fahrzeugpostfach | « ADAC-SCHUTZ — ÜBERSICHT (mit/n) » › bearbeiten, « ADAC-Ausweis hochladen » ; « FAHRZEUGPOSTFACH — JE FAHRZEUG » › « Postfach öffnen » › hochladen | Postfach | 1434-1463 ; 1392-1407 ; 1070-1163 | 3 |

### C§3 L'en-tête du Ressort

Aujourd'hui (capture d-fzliste ; zentralen.js:33-47) : « RESSORT · 11 MODULE », « Fuhrpark », Satz, 11 tuiles dans l'ordre du menu, sans compteur ; aucun `ModulKopf`, aucun chiffre, aucun geste ([MS l.158-159] ; [WÖ] « ModulKopf : aucun »).

Proposé :
- **Ordre des tuiles** (jour → semaine → mois → rare) : 1 Fahrzeugliste (Heimat, état de chaque véhicule : TÜV-Ampel, Fahrer, Status) · 2 Übergabe-Protokolle (les Anfragen des Mitarbeiter attendent ici) · 3 Auto ↔ Mitarbeiter · 4 TÜV & Wartung · 5 Führerscheine · 6 Ereignisse · 7 Fahrzeugpostfach · 8 ADAC · 9 Fahrten je Fahrzeug · 10 Kfz-Kosten · 11 Versicherung. Le menu latéral garde son ordre (n°60). Compteurs : Übergabe-Protokolle = `offeneAnfragen.length` (1291) ; TÜV & Wartung = `wartungFaellig(...).length` (1575) ; Führerscheine = `bestand.abgelaufen + bestand.fehlt` (971-972) ; Ereignisse = Pannen non « erledigt » (hypothèse de champ, logic.js:1186) ; les autres sans.
- **Trois Kennzahlen** : « TÜV fällig » = `wartungFaellig` (logic.js:615) ; « Fahrzeug-Anfragen offen » = `offeneAnfragen.length` (1291) ; « Führerscheine abgelaufen / ohne » = `bestand.abgelaufen + bestand.fehlt` (971-972). « Fahrzeuge » (`fp.fahrzeuge.length`, 524) et « in der Werkstatt » (status `werkstatt`, logic.js:20 ; compté nulle part : nicht gemessen) dans le Satz mesuré.
- **Satz** : « Fahrzeuge, Fahrer, Übergaben, Fristen und Versicherung an einem Ort. » (zentralen.js:34).
- **Geste or** : page → « n Anfragen beantworten → » (navigation vers 1291 ; bouton par ligne 1312), sinon « Neues TÜV-Datum eintragen » (1556), sinon « ＋ Fahrzeug hinzufügen » (526). Par écran : Fahrzeugliste → « ＋ Fahrzeug hinzufügen » ; Auto ↔ Mitarbeiter → « Aktueller Fahrer (sofort) » / « ✓ Periode speichern » (911) ; Übergabe-Protokolle → « ✓ Beantworten » puis « 📝 Protokoll unterschreiben » ; Fahrzeugpostfach → « Postfach öffnen » ; Führerscheine, ADAC, Versicherung, Kfz-Kosten, Ereignisse → « Speichern » (988, 1458, 2060, 2164, 1833) ; TÜV & Wartung → « Neues TÜV-Datum eintragen » ; Fahrten → aucun.
- **Un Kopf de module** sur chaque écran (patron A, [MS l.398] : table `fpBereiche.js`, le `switch(view)` reste) : titre = mot du menu, anneau = compteur de la tuile, un geste or.

### C§4 Sous l'en-tête, écran par écran

| écran | AUJOURD'HUI | PROPOSÉ | pourquoi | où va chaque chose |
| --- | --- | --- | --- | --- |
| Fahrzeugliste (506-556) | [WAS DER FUHRPARK UNNÖTIG KOSTET] › EINSTELLUNGEN — VERBRAUCH › FUHRPARK — FAHRZEUGE (n) + « ＋ Fahrzeug hinzufügen » › cartes › hint TÜV-Ampel | FUHRPARK — FAHRZEUGE › WAS DER FUHRPARK UNNÖTIG KOSTET › EINSTELLUNGEN — VERBRAUCH | la flotte est la lecture du jour ; « Auto 8 · Bus 12 » se règle une fois | trois sections, ancre `fp.unnoetig` ; « Verbrauch speichern » reste |
| Auto ↔ Mitarbeiter (1486-1512) | une carte par véhicule › ProtokollListe | inchangé ; hypothèse : cartes « niemand zugeordnet » en premier (tri logic.js:561 à décider) | le véhicule sans conducteur est la tâche | rien ne bouge |
| Übergabe-Protokolle (1290-1356) | ANFRAGEN › ÜBERGABE / RÜCKGABE JE FAHRZEUG › PROTOKOLLE | inchangé | déjà geste d'abord | — |
| TÜV & Wartung (1574-1641) | TÜV FÄLLIG › ALLE TÜV-TERMINE › WARTUNGEN | inchangé ; poser une ancre sur la première section (aucune aujourd'hui) | déjà geste d'abord | — |
| Führerscheine (961-1019) | DATENBANK + chips › formulaire › table | inchangé ; hypothèse : « abgelaufen » et « ohne » en tête du tableau | la validité est la tâche | — |
| Ereignisse (1795-1887) | EREIGNISSE + « hinzufügen » › formulaire › liste | inchangé ; hypothèse : Pannen non « erledigt » en tête | — | — |
| Fahrten je Fahrzeug (1935-1973) | titre › hint › période › sections | période › sections › hint | la période précède la lecture | — |
| Kfz-Kosten, Versicherung, ADAC, Fahrzeugpostfach | une section chacun | inchangé | — | — |

### C§5 Le guidage

- **Règles** : `fahrzeug_tuev_laeuft_ab` (orange, sicherheit, ziel `fzwartung`, variante « TÜV-Datum eines Fahrzeugs fehlt », entscheidungen.js:709-721 ; source `fahrzeugTuevQuelle`, horizon 30 j, stillgelegt exclus, vorschau/fuhrpark.js:27-59) ; `fuehrerschein_laeuft_ab` (rot, ziel `fzfuehrerschein`, l.723-734 ; source l.64). Aucune ancre dans `ENTSCHEIDUNG_ANKER` (l.877-888) : la porte ouvre la vue en haut.
- **Kompass** : `fuhrpark: ["kraftstoff_offen", "beleg_fehlt"]` (kompass.js:159) — règles du profil Kraftstoff, cible `fuel` invisible au Fuhrpark ; ses deux règles propres ne sont pas en tête (question C§7).
- **Cloches** : `FuhrparkWaechter` — TÜV « in weniger als 2 Monaten / 1 Monat / 1 Woche » (60/30/7, FuhrparkWaechter.jsx:3-5, 18), Fuhrpark-Manager + Leitung, retrait automatique (n°266) ; geste « Öffnen ». Pastille « Fuhrpark 1 » (capture) : hypothèse = le fait TÜV de GG-JS 305 par `ziel fzwartung`.
- **Enchaînements** : Wochenplan « mit Auto » → Auto ↔ Mitarbeiter → Kraftstoff-Anfrage nomme le véhicule (`listeFuerAnfrage`, K036) ; TÜV abgelaufen → Zuordnung bloquée (logic.js:97) et Anfrage refusée (n°11) ; Übergabe-Protokoll → Zuordnung (l.74) ; Führerschein ↔ Dokumente (banc « der-schein-wohnt-in-den-dokumenten ») ; Fahrten ← plan + Anfragen (1941) ; Kfz-Kosten, Versicherung → Statistik (statistik/hooks.js:51, 70 ; firmenkosten.js:186, EXT-01) et Verwaltung ; Mitarbeiter : « Fahrzeug-Anfrage », `MaFahrzeugPanel` (`meinFahrzeug`, index.js) ; Fahrgemeinschaft lit `fzliste`, `fzzuord`.
- **« Was heute zählt »** : (1) `fuehrerschein_laeuft_ab` (rot), (2) `fahrzeug_tuev_laeuft_ab` (y compris « Datum fehlt »), (3) « Fahrzeug-Anfragen offen » (1291), (4) Pannen « an Leitung » / non erledigt (hypothèse de champ), (5) véhicules « niemand zugeordnet » (libellé [WÖ] ; compte nicht gemessen).

### C§6 Chemins mesurés

| tâche | aujourd'hui | proposé |
| --- | --- | --- |
| Fahrzeug-Anfrage beantworten | Lage → Fuhrpark (`fzliste`) (1) → tuile (2) → « ✓ Beantworten » (3) | porte ou tuile avec compteur → section (1-2) → Beantworten (2-3) ; ≤ 2 par la porte avec l'ancre existante `fuhrpark-anfrage-beantworten` |
| Neues TÜV-Datum eintragen | Lage → Fuhrpark (1) → TÜV & Wartung (2) → ligne (3) → saisie (4) | porte `fzwartung` + ancre (1) → ligne (2) → saisie (3) |
| Fahrer zuordnen | Lage → Fuhrpark (1) → Auto ↔ Mitarbeiter (2) → select « sofort » (3) | inchangé (le select est le geste) ; carte sans conducteur en tête |

Barre du pouce (fuhrpark) : écran courant et « Übergabe-Protokolle » ; hypothèse, `nutzung` non mesurée.

### C§7 Ce qui ne doit pas bouger, questions

Bornes : [WD 15] 23.07 « menus principaux … pas cacher … tout le paquet Fuhrpark … même chez le Mitarbeiter un Anfrage » ; 17.07/18.07 profil séparé, « menus ultra détaillés » (roles.js:322-328) ; [WD 135] ; 23.07 TÜV « 2 mois, 1 mois, 1 semaine » ; 289 TÜV sperre ; décision n°11 ; 08.08 Versicherung/Kosten pour Verwaltung ; 03.11 « Übergabe ordnet zu » ; EXT-01 28.10 ; les six langues du refus (banc A8). Ancres : `fzzuord`, `fzprotokoll`, `fzpostfach`, `fzfuehrerschein`, `fzadac` (jt-tor, 2321-2326), `fuhrpark-anfrage-beantworten`, `fuhrpark-protokoll-*`, `fuhrpark-postfach-hochladen`, `fuhrpark-panne-*`, `fuhrpark-adac-*`, `fuhrpark-periode-loeschen`, `fuhrpark.fuhrpark.*`, `fp.unnoetig`. Bancs : `modules/fuhrpark/__tests__/` (70 fichiers).

Questions : (1) d-fzliste : tuiles de la scène dans l'ordre du travail (Übergabe-Protokolle en deuxième) ou du menu ? (2) Fahrzeugliste : « EINSTELLUNGEN — VERBRAUCH » après la flotte ? (3) Kompass du Fuhrpark : TÜV et Führerschein en tête à la place des règles Kraftstoff ? (4) un Kopf de module (anneau, geste or) sur chacun des 11 écrans, comme Kraftstoff ?
