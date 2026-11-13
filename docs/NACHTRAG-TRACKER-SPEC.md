# Spécification structurelle — « Nachtrag-Tracker » (module « Projekte & Nachtrag »)

Source analysée : classeur Excel à 11 feuilles (lu en `data_only=False` pour les formules et `data_only=True` pour les valeurs en cache, plus XML brut pour les extensions `x14:conditionalFormatting` / `x14:dataValidation`, commentaires, graphiques et hyperliens). Aucune macro (pas de `vbaProject.bin`).

Conventions de ce document :
- Toutes les données réelles sont remplacées : `<Person>`, `<Firma>`, `<Ort>`, `<Vergabe-Nr>`, `<Betrag>`, `<Menge>`, `<Datum>`. Les noms de projets / Maßnahme / numéros de projet et de commande deviennent `<Projekt>`, `<Projekt-Nr>`, `<Bestell-Nr>`.
- Le maître d'ouvrage (Auftraggeber) apparaît en abrégé dans plusieurs **libellés fixes** du classeur (p. ex. l'en-tête de colonne « Bezahlt von `<Firma>` am », « Abzug erst nach Zahlung der `<Firma>` »). Dans l'app, ce libellé doit être construit à partir du paramètre « Auftraggeber » (court), pas codé en dur.
- Les textes, statuts, seuils (%) et paramètres de logique sont repris tels quels.
- « netto » = HT, « brutto » = TTC, « MwSt. » = TVA.

> **Constat majeur (à lire avant tout)** : malgré son nom, ce classeur **n'implémente aucune logique VOB/B (§ 2 Abs. 5/6), § 650b BGB, ni aucun délai en jours (Fristen)**. Aucune chaîne « VOB », « BGB », « §650 », « Frist », « Tage », « angemeldet », « angeboten », « geprüft », « beauftragt », « abgerechnet » n'existe dans le classeur, et aucune formule de type `TODAY()-x`, `NETWORKDAYS`, `WORKDAY`, `DATEDIF`. Le tracker est un **suivi de consommation de quantités / budget par position LV**, alimenté par des *Leistungsnachweise* (LN) et des factures (RE), qui **déclenche** un Nachtrag (NT) quand le reste d'une position passe sous un seuil (%), puis réinjecte les quantités NT **genehmigt** dans le budget. Le seul axe temporel est en **mois** (consommation moyenne/mois, portée, date d'épuisement prévisionnelle, courbe mensuelle). Les états de montant réellement présents sont : **LV (Soll)**, **NT beantragt**, **NT genehmigt**, **RE offen** (facturé non payé), **bezahlt** (payé par le maître d'ouvrage), **Rest**. Voir §3.6 pour la correspondance avec le vocabulaire « angemeldet / angeboten / geprüft / beauftragt / abgerechnet ».

---

## 1. Vue d'ensemble

### 1.1 Rôle de chaque feuille

| # | Feuille | Rôle | Saisie ? |
|---|---|---|---|
| 1 | **Cockpit** | Tableau de bord : 4 Lose en tuiles, total des 4 Lose (KPI + courbe commune), puis un bloc par Los (KPI, graphique budget mensuel, « Handlungsbedarf » top 3 + facture ouverte). Contient aussi des zones auxiliaires de calcul (colonnes AX:BP) pour graphiques et classements. | Non (entièrement calculé) |
| 2 | **Alarm-Zentrale** | Liste de priorités par Los : les 17 positions triées de la plus critique (plus petit % Rest) à la moins critique, avec prévision et « Handlung » recommandée. 4 blocs empilés. | Non |
| 3 | **Nachträge** | Registre des Nachträge (une ligne = un NT × une position LV) + synthèse par Los. Statuts Entwurf → Beantragt → Genehmigt / Abgelehnt. | **Oui** (registre) |
| 4 | **NT-Antrag** | Formulaire imprimable « Nachtrags-Antrag / Mengenermittlung » pour un Los choisi, avec proposition de quantités et surcharge manuelle. | **Oui** (choix du Los, n° NT, quantités) |
| 5–8 | **Los 010 / 011 / 012 / 013** | Une feuille par Los, structure identique : KPI budget, tableau des 17 positions (LV + NT, payé, reste, statut, prévision), puis zone ERFASSUNG des LN + factures (300 lignes). | **Oui** (zone Erfassung) |
| 9 | **LV** | Leistungsverzeichnis : 17 positions, par Los : Preis €, Menge LV, Menge NT genehmigt (manuel). + table auxiliaire de prix transposée. | **Oui** |
| 10 | **Parameter** | Seuils, TVA, dates projet, données de Vergabe, table des 4 Lose (n° projet, budget, NT manuel, couleur). | **Oui** |
| 11 | **Anleitung** | Mode d'emploi de l'auteur (8 étapes + légende). | Non (texte) |

### 1.2 Intention de l'auteur (feuille Anleitung, résumée fidèlement)

| Étape | Titre | Contenu |
|---|---|---|
| 1 | LN + Rechnung erfassen | Feuille du Los → zone ERFASSUNG : LN-Nr., LN-Datum, Rechnungs-Nr., Rechnung brutto, quantités par position. |
| 2 | Zahlung der `<Firma>` | Dès paiement : date dans « Bezahlt von `<Firma>` am ». **Ce n'est qu'alors** que positions et budget diminuent (statut « Bezahlt »). |
| 3 | Cockpit lesen | En haut les 4 Lose, puis la vue globale (somme + courbe commune), puis par Los KPI, budget et Handlungsbedarf. Tous montants netto. |
| 4 | Alarm-Zentrale | Par Los, les positions les plus critiques d'abord, avec portée, date d'épuisement prévue et action. |
| 5 | NT-Antrag | Choisir le Los → Mengenermittlung avec proposition ; quantités propres en colonne K ; imprimer / PDF. |
| 6 | Nachtrag eintragen | Feuille Nachträge : une ligne par position, statut « Beantragt ». L'Alarm-Zentrale affiche alors « NT läuft – nachfassen ». |
| 7 | Nachtrag genehmigt | Statut « Genehmigt » + Menge genehmigt : la position et le budget du Los augmentent automatiquement, l'alarme disparaît. |
| 8 | Schwellen & Budget | Parameter : Alarm 25 %, Warnung 40 %, MwSt., début/fin de projet, budget par Los (montant libéré par le maître d'ouvrage). |
| — | Statusfarben | ● OK · ▲ ACHTUNG (Rest ≤ Warn-Schwelle) · ■ ALARM – NT beantragen (Rest ≤ 25 %) · ✖ ERSCHÖPFT (Rest ≤ 0) |
| — | Kontrollen | ⚠ Doppelt = même Rechnungs-Nr. ou même LN-Nr. « im selben Los » (non compté). Abweichung RE – LN orange = facture ≠ valeur LN. |
| — | Prognose | Ø Verbrauch je Monat = quantité payée ÷ mois depuis Projektbeginn (jusqu'au dernier LN payé). D'où portée et besoin jusqu'à Projektende. |

Légende générale (Parameter B26) : « weiße Felder mit Rahmen = Eingabe · graue Felder = berechnet (nicht überschreiben) ». Aucune protection de feuille n'est active (tout est déverrouillable) : la séparation saisie/calcul est purement visuelle.

### 1.3 Navigation

**Barre de navigation** présente sur chaque feuille (ligne 3 ; ligne 5 sur Cockpit) : cellules hyperliens internes vers `'<Feuille>'!A1` pour Cockpit, Los 010, Los 011, Los 012, Los 013, Alarm-Zentrale, Nachträge, NT-Antrag, LV, Parameter, Anleitung (sur Cockpit : « LV & Parameter » → LV). L'onglet courant est présent dans la barre (lien vers soi-même).

Liens spécifiques :

| Feuille | Cellule | Libellé | Cible |
|---|---|---|---|
| Cockpit | AH2 / AL2 / AO2 / AQ2 | Los 010…013 | feuille du Los |
| Cockpit | B10 / M10 / X10 / AI10 | « ■  Los 0xx » (titre de tuile) | feuille du Los |
| Cockpit | AD27 / AD29 / AD31 / AD33 | Los 0xx (tableau « Lose im Vergleich ») | feuille du Los |
| Cockpit | AO39 / AO58 / AO77 / AO96 | « Erfassung & Positionen öffnen ▸ » | feuille du Los |
| Cockpit | AO47 / AO66 / AO85 / AO104 | « Alarm-Zentrale ▸ » | Alarm-Zentrale |
| Alarm-Zentrale | J1 / L1 / N1 | « ◂ Cockpit » / « Nachträge ▸ » / « NT-Antrag erstellen ▸ » | resp. |
| Nachträge | L1 | « ◂ Cockpit » | Cockpit |
| NT-Antrag | J1 | « ◂ Alarm-Zentrale » | Alarm-Zentrale |
| Los 0xx | P1 | « ◂ Cockpit » | Cockpit |
| Los 0xx | R1 (formule `HYPERLINK`) | « ＋  Neuen LN erfassen » | **première ligne vide** de la zone Erfassung : ligne `34 + nombre de LN-Nr. non vides dans B34:B333` (suppose un remplissage continu) |

**Dépendances inter-feuilles (flux de données)** :

```
Parameter ──► LV (titres de blocs) ──► Los 0xx (prix, Menge LV, NT manuel)
Parameter ──► tout (seuils D5/D6, MwSt D7, dates D8/D10, Ziel-Rest D9, en-têtes)
Nachträge ──► Los 0xx (F: Menge NT genehmigt ; S: NT beantragt offen)
Nachträge ──► Parameter L18:L21 (Budget gesamt = Budget + NT manuel + NT genehmigt €)
Parameter L ──► Los 0xx G4 (Budget netto)
Los 0xx ──► Alarm-Zentrale (tri + Handlung) ──► Cockpit (Handlungsbedarf)
Los 0xx ──► Cockpit (KPI, courbes mensuelles) ; Los 0xx ──► NT-Antrag (via CHOOSE sur le Los choisi)
Los 0xx (colonne E, RE-Nr.) ◄──► les 3 autres Los (contrôle doublon facture)
```

### 1.4 Disposition par feuille (blocs / zones)

**Cockpit** (A1:CM273, grille masquée, zoom 90 %, 230 fusions)

| Zone | Lignes / colonnes | Contenu |
|---|---|---|
| En-tête | D2 titre « Nachtrag-Tracker · Cockpit » ; D3 ligne d'info (Auftraggeber · Maßnahme · Vergabe · Zeitraum Projektbeginn–Projektende · « Beträge netto ») ; AD2 « LOSE » + 4 liens ; AS2 « Stand TT.MM.JJJJ » (date du jour) | |
| Navigation | ligne 5 | |
| LOSE IM ÜBERBLICK | lignes 7–14, 4 tuiles côte à côte : B:K (010), M:V (011), X:AG (012), AI:AU (013) | titre-lien, indicateur (« n Alarme / Achtung / OK »), nom du projet, % Rest (grand), barre █, « `<Betrag>` € von `<Betrag>` € », « Alarme: n » |
| GESAMT · ALLE 4 LOSE | lignes 17–22, 6 KPI : B (Budget netto gesamt), H (Bezahlt), Q (Rest-Budget), X (% Rest-Budget), AD (Rechnungen offen), AO (Positionen im Alarm) | valeur (ligne 21) + sous-ligne (22) |
| Budgetverlauf gesamt | ligne 25, graphique 1 (ancré C26) | courbes % Rest des 4 Lose + Gesamt + Alarmgrenze |
| Lose im Vergleich | AD26:AU36 | tableau Los / Budget / Bezahlt / Rest / % Rest / Alarme, lignes 27, 29, 31, 33 (cellules fusionnées sur 2 lignes) + Gesamt ligne 35 |
| Bloc Los 010 | lignes 39–55 | titre « ■ LOS 010 · `<Projekt>` » (majuscules), info projet, lien Erfassung ; 6 KPI lignes 42–44 ; graphique 2 (ancré C48) ; « Handlungsbedarf » AD47:AT55 (3 positions + 1 facture ouverte) |
| Bloc Los 011 | lignes 58–74 (même gabarit, pas de 19 lignes) | graphique 3 |
| Bloc Los 012 | lignes 77–93 | graphique 4 |
| Bloc Los 013 | lignes 96–112 | graphique 5 |
| Pied | B115 slogan `<Firma>` ; AD115 « Statusfarben: Rot = Alarm · Ocker = Achtung · Grün = OK · alle Beträge netto » | |
| Auxiliaire mensuel | AX26:BP38 (13 mois) | séries des graphiques |
| Auxiliaire Handlungsbedarf | AY140:BG156 (Los 010), AY160:BG176 (011), AY180:BG196 (012), AY200:BG216 (013) | miroir de l'Alarm-Zentrale + score |
| Auxiliaire factures ouvertes | AX230:AX233 | rang de la 1re facture « RE offen » par Los |

**Los 0xx** (A1:AM373, volets figés en C4)

| Zone | Lignes | Contenu |
|---|---|---|
| En-tête | 1–3 | B1 « Los 0xx · `<Projekt>` » ; B2 « Projekt `<Projekt-Nr>` · Vergabe `<Vergabe-Nr>` · Zeitraum … · Beträge netto · Abzug erst nach Zahlung der `<Firma>` » ; P1 retour Cockpit ; R1 lien nouveau LN ; X2 Stand ; ligne 3 navigation |
| KPI | 4–8 | jauge C4:D8 (C5 % Rest en grand, C7 barre █ ×86, C8 « `<Betrag>` € von `<Betrag>` € netto ») ; colonne E/G : BUDGET NETTO, REST NETTO, % REST, BUDGET-STATUS, BEZAHLT VON `<Firma>` NETTO ; H/I : LN BEZAHLT, RE OFFEN NETTO, REST N. OFF. RE ; J/K : POS. ALARM, POS. ACHTUNG, NT-VORSCHLAG ; L/M : LETZTER BEZ. LN, MONATE AB START, RE OFFEN (ANZ.) |
| Positionen | 9 (titre), 10 (en-têtes), 11–27 (17 positions), 28 (SUMME) | colonnes B:W + X (clé de tri cachée en gris) |
| Erfassung | 31 (titre), 32 (aide), 33 (en-têtes), 34–333 (300 LN) | colonnes B:J + K:AA (une colonne par position LV, en-tête « 01.01.\n0010 », commentaire de cellule = n° + Kurztext) |

**Alarm-Zentrale** : 4 blocs de 19 lignes — Los 010 lignes 4–22, Los 011 25–43, Los 012 46–64, Los 013 67–85. Chaque bloc : ligne-titre (B4/B25/B46/B67), ligne d'en-têtes (5/26/47/68), 17 lignes classées (rang 1…17), colonne P auxiliaire (index de ligne trié, fond gris).

**Nachträge** : titre B1–B2 ; navigation ligne 3 ; « Übersicht je Los » B4:N9 ; ligne d'aide B11 ; « Register » titre B12, en-têtes ligne 13, **200 lignes de saisie 14–213** (filtre automatique B13:O213, volets figés C14).

**NT-Antrag** (zone d'impression A1:M41, paysage) : sélecteur de Los ligne 4 ; bloc d'en-tête du contrat B6:C12 (gauche) et J6:M12 (droite) ; tableau Mengenermittlung lignes 14–32 (17 positions) ; totaux J33:M35 ; note B34 ; signatures ligne 40 (« Ort, Datum » / « Auftragnehmer (`<Firma>`) » / « Auftraggeber »).

**LV** : en-têtes ligne 7 ; 17 positions lignes 8–24 ; 4 blocs de 3 colonnes (D:F Los 010, G:I Los 011, J:L Los 012, M:O Los 013) avec titre de bloc ligne 6 ; « Hilfstabelle · Preise je Los (für den LN-Wert) » C28:T32 (volets figés D8).

**Parameter** : « Schwellen & Steuer » C4:E10 ; « Vergabe » C11:D14 ; « Lose & Budgets » C16:M21 ; légende C26.

**Graphiques** (tous sur Cockpit) :

| # | Position | Type | Séries (catégorie = mois AX26:AX38) | Couleurs |
|---|---|---|---|---|
| 1 | Budgetverlauf gesamt | lignes | Los 010 = BK, Los 011 = BL, Los 012 = BM, Los 013 = BN (% Rest fin de mois), Gesamt = BO, « Alarmgrenze 25 % » = BP | 0157A2, 2B7A78, 8A6D1D, 6B4C9A, 0B2E59, C53030 (pointillé) |
| 2–5 | Budgetverlauf Los 010…013 | barres + lignes | « Bezahlt im Monat » (barres, AY/AZ/BA/BB), « Rest-Budget » (ligne, BC/BD/BE/BF), « Alarmgrenze 25 % » (ligne, BG/BH/BI/BJ, en €) | barres 9CC3E8 ; ligne = couleur du Los ; alarme C53030 pointillé |

Le libellé de série « Alarmgrenze 25 % » est un texte figé (il ne suit pas Parameter D5) : à générer dynamiquement dans l'app.

Un logo (image unique, identique sur les 11 feuilles) est ancré en haut à gauche.

---

## 2. Colonnes de saisie, par feuille

Légende « Oblig. » : Excel n'impose aucune saisie obligatoire ; « implicite » = la logique ne compte pas la ligne / affiche un statut d'erreur si vide.

### 2.1 Parameter

| Cellule | Libellé | Sens | Type | Liste / validation | Oblig. | Saisie / calcul |
|---|---|---|---|---|---|---|
| D5 | Alarm-Schwelle (Rest ≤) | seuil ALARM sur % Rest | % (0,0 %) | — | oui (logique) | saisie |
| D6 | Warn-Schwelle (Rest ≤) | seuil ACHTUNG | % | — | oui | saisie |
| D7 | MwSt.-Satz | TVA | % | — | oui | saisie |
| D8 | Projektbeginn (Monatsübersicht) | 1er mois de la courbe ; origine du calcul « Monate ab Start » | date | — | oui | saisie |
| D9 | NT-Vorschlag: Ziel-Rest | part de reste visée par la proposition NT | % | — | oui | saisie |
| D10 | Projektende (Prognose) | horizon de projection du besoin | date | — | oui | saisie |
| D12 | Auftraggeber | nom (court) du maître d'ouvrage → `<Firma>` | texte | — | non | saisie |
| D13 | Vergabe-Nr. | → `<Vergabe-Nr>` | texte | — | non | saisie |
| D14 | Maßnahme | intitulé de la mesure → `<Projekt>` | texte | — | non | saisie |
| C18:C21 | Los | identifiant « Los 010 » … « Los 013 » ; **sert de clé** partout (listes, SUMIFS) | texte | — | oui | saisie (fixe) |
| D18:D21 | Projekt-Nr. | → `<Projekt-Nr>` | texte | — | non | saisie |
| E18:E21 | Projekt | désignation du Los → `<Projekt>` | texte | — | non | saisie |
| F18:F21 | Bestell-Nr. | → `<Bestell-Nr>` (placeholder « x » dans le modèle) | texte | — | non | saisie |
| G18:G21 | Zeitraum | période affichée, **texte libre** « TT.MM.JJJJ - TT.MM.JJJJ » | texte | — | non | saisie |
| H18:H21 | LV netto | Σ Preis × Menge LV du Los (LV) | € | — | — | **calcul** |
| I18:I21 | LV brutto | H × (1 + MwSt) | € | — | — | **calcul** |
| J18:J21 | Budget netto (`<Firma>`) | budget commandé par le maître d'ouvrage ; **formule par défaut `=H`** (commentaire : « Standard = LV netto (wie Mengenermittlung). Mit dem von der `<Firma>` bestellten Netto-Budget überschreiben. ») | € | — | — | calcul **écrasable** |
| K18:K21 | NT genehmigt netto (manuell) | NT approuvés **hors registre** (commentaire : « Nur für Nachträge, die NICHT im Blatt Nachträge stehen. Genehmigte Nachträge aus dem Register werden automatisch addiert. ») | € | — | non (0) | saisie |
| L18:L21 | Budget gesamt netto | J + K + Σ « Betrag genehmigt netto » du registre pour ce Los | € | — | — | **calcul** |
| M18:M21 | Farbe | couleur d'identification du Los (remplissage seul, pas de valeur) : 010 = #0157A2, 011 = #2B7A78, 012 = #8A6D1D, 013 = #6B4C9A | couleur | — | — | format |

### 2.2 LV

| Colonnes | Libellé | Sens | Type | Oblig. | Saisie / calcul |
|---|---|---|---|---|---|
| B8:B24 | Position | n° OZ (format « 01.01.0010. », point final inclus) — **clé** de jointure avec Nachträge!D et la liste déroulante | texte | oui | saisie |
| C8:C24 | Kurztext | libellé ; commence par l'unité entre crochets ([h], [ZSS], [St], [d]) | texte | oui | saisie |
| D / G / J / M | Preis € (Los 010 / 011 / 012 / 013) | prix unitaire netto | € | oui | saisie |
| E / H / K / N | Menge LV | quantité du LV | quantité (1 déc.) | oui | saisie |
| F / I / L / O | Menge NT genehmigt | quantité NT approuvée **saisie à la main** (hors registre) ; s'ajoute aux NT du registre | quantité | non (0) | saisie |
| D6 / G6 / J6 / M6 | titre de bloc « Los 0xx · `<Projekt>` » | | texte | — | calcul (Parameter) |
| C29:C32 | Los | = Parameter C18…C21 | | | calcul |
| D28:T28 | n° de position (en-têtes transposés) | | texte | | saisie (doit refléter B8:B24 dans l'ordre) |
| D29:T32 | prix par Los, transposés | = D8…D24 (Los 010), G8…G24 (011), J… (012), M… (013) | € | | calcul |

Les 17 positions (structure LV, sans quantités ni prix) :

| OZ | Kurztext | OZ | Kurztext |
|---|---|---|---|
| 01.01.0010. | [h] Einsatz Sicherungsaufsicht | 01.02.0040. | [h] Zulage Sicherungspersonal, Sonntag |
| 01.01.0020. | [ZSS] Zulage Sicherungsaufsicht, Nebenkosten | 01.02.0050. | [h] Zulage Sicherungspersonal, Feiertag |
| 01.01.0030. | [h] Zulage Sicherungsaufsicht, Nachtarbeit | 03.01.0010. | [St] Schutzhaltsignal (Sh2), auf- und abbauen |
| 01.01.0040. | [h] Zulage Sicherungsaufsicht, Sonntag | 03.01.0020. | [d] Schutzhaltsignal (Sh 2), vorhalten und betreiben |
| 01.01.0050. | [h] Zulage Sicherungsaufsicht, gesetzlicher Feiertag | 03.01.0030. | [St] Schutzhaltsignal (Sh 2), umsetzen |
| 01.02.0010. | [h] Einsatz Sicherungspersonal | 03.01.0040. | [St] Schutzhaltsignal (Sh 2), außer/in Betrieb setzen |
| 01.02.0020. | [ZSS] Zulage Sicherungspersonal, Nebenkosten | 03.02.0010. | [ZSS] Zulage Bahnerdungsberechtigter |
| 01.02.0030. | [h] Zulage Sicherungspersonal, Nachtarbeit | 03.02.0020. | [d] Erdungsvorrichtung |
| | | 03.02.0030. | [d] zusätzliches Erdungsseil einsetzen |

Dans le modèle, les 4 Lose ont un LV identique (mêmes positions, mêmes prix et quantités) mais **chaque Los a ses propres colonnes** : l'app doit stocker prix/quantités par (Los, Position).

### 2.3 Los 0xx — zone ERFASSUNG (lignes 34–333, une ligne par LN)

| Col. | En-tête | Sens | Type | Validation | Oblig. | Saisie / calcul |
|---|---|---|---|---|---|---|
| B | LN-Nr. | n° du Leistungsnachweis ; unique dans le Los | texte | — | **implicite** (sinon « LN fehlt ») | saisie |
| C | Leistungszeitraum / Bemerkung | période / remarque | texte | — | non | saisie |
| D | LN-Datum | date du LN | date | date > 01.01.2000, message « Bitte ein gültiges Datum (TT.MM.JJJJ). » | non (sert à « Letzter bez. LN ») | saisie |
| E | Rechnungs-Nr. | n° de facture ; unique **sur les 4 Lose** | texte | — | **implicite** (sinon « RE fehlt ») | saisie |
| F | Rechnung brutto | montant TTC facturé | € | décimal ≥ 0, « Nur Zahlen ≥ 0. » | **implicite** (> 0, sinon « RE fehlt ») | saisie |
| G | Bezahlt von `<Firma>` am | date de paiement par le maître d'ouvrage ; **déclencheur** du statut « Bezahlt » | date | date > 01.01.2000 | non (vide = pas payé) | saisie |
| H | Status | statut du LN (voir §4.2) | liste calculée | — | — | **calcul** (fond gris) |
| I | LN-Wert brutto | Σ quantités × prix du Los × (1 + MwSt) | € | — | — | **calcul** |
| J | Abweichung RE – LN | Rechnung brutto − LN-Wert brutto | € | — | — | **calcul** |
| K…AA | 01.01.0010 … 03.02.0030 (17 colonnes) | quantité livrée par position dans ce LN (commentaire de cellule en-tête = « OZ  Kurztext ») | quantité | décimal ≥ 0 | non | saisie |

Capacité : 300 LN par Los. Le classeur livré est **vide** (aucun LN, aucun NT saisi).

### 2.4 Los 0xx — tableau Positionen (lignes 11–27) : entièrement calculé

| Col. | En-tête | Type | Source |
|---|---|---|---|
| B | Position | texte | LV B |
| C | Kurztext | texte | LV C |
| D | Preis € | € | LV prix du Los |
| E | Menge LV | qté | LV Menge LV du Los |
| F | Menge NT | qté | LV « Menge NT genehmigt » + Σ registre genehmigt |
| G | Menge gesamt | qté | E + F |
| H | Betrag gesamt netto | € | D × G |
| I | Menge bezahlt | qté | Σ colonne de la position, LN « Bezahlt » |
| J | Betrag bezahlt netto | € | D × I |
| K | Rest Menge | qté | G − I |
| L | Rest Betrag netto | € | D × K |
| M | % Rest | % | K / G |
| N | Status | texte | seuils (§4.1) |
| O | Menge in offenen RE | qté | Σ colonne de la position, LN « RE offen » |
| P | Rest nach offenen RE | qté | K − O |
| Q | Ø Menge je bez. LN | qté | I / nb LN payés |
| R | NT-Vorschlag Menge | qté | §3.3 |
| S | NT beantragt (offen) | qté | Σ registre « Beantragt » |
| T | Ø Verbrauch / Monat | qté | I / Monate ab Start |
| U | Reichweite (Monate) | nombre (0,0) | K / T |
| V | Erschöpft voraussichtl. | date | Letzter bez. LN + U × 30,4375 j |
| W | NT-Bedarf bis Projektende | qté | §3.4 |
| X | (sans en-tête) clé de tri | nombre | M + n° de ligne / 1 000 000 |
| Ligne 28 | SUMME | € / % / statut | H, J, L sommés ; M28 = L28/H28 ; N28 statut global en € |

### 2.5 Nachträge — Register (lignes 14–213, une ligne = un NT × une position)

| Col. | En-tête | Sens | Type | Liste / validation | Oblig. | Saisie / calcul |
|---|---|---|---|---|---|---|
| B | Los | Los concerné | liste | **liste = Parameter!C18:C21** (validation x14) ; erreur « Bitte einen Wert aus der Liste wählen. » | **implicite** (sinon pas de prix) | saisie |
| C | NT-Nr. | n° du Nachtrag (libre, p. ex. « NT-01 ») ; un NT multi-positions = plusieurs lignes au même n° | texte | — | non (non utilisé dans les calculs) | saisie |
| D | Position | position LV | liste | **liste = LV!B8:B24** (validation x14) | **implicite** | saisie |
| E | Kurztext | | texte | — | — | calcul (« ? » si position introuvable) |
| F | Preis € | prix de la position **dans le Los choisi** | € | — | — | calcul (0 si introuvable) |
| G | Menge beantragt | quantité demandée | qté | décimal ≥ 0 | non | saisie |
| H | Betrag beantragt netto | F × G | € | — | — | calcul |
| I | beantragt am | date de dépôt | date | date > 01.01.2000 | non (informatif) | saisie |
| J | Status | Entwurf / Beantragt / Genehmigt / Abgelehnt | liste | **liste littérale « Entwurf,Beantragt,Genehmigt,Abgelehnt »** | **implicite** | saisie |
| K | Menge genehmigt | quantité approuvée | qté | décimal ≥ 0 | **obligatoire si Genehmigt** (cellule rouge sinon) | saisie |
| L | genehmigt am | date d'approbation | date | date > 01.01.2000 | non (informatif) | saisie |
| M | Betrag genehmigt netto | F × K si Genehmigt, sinon 0 | € | — | — | calcul |
| N | Budget-Wirkung brutto | M × (1 + MwSt) | € | — | — | calcul |
| O | Bemerkung | | texte | — | non | saisie |

Ligne d'aide B11 : « Status „Genehmigt“ + Menge genehmigt → Menge der Position UND Budget des Loses steigen automatisch. Status „Beantragt“ → erscheint in der Alarm-Zentrale als „NT läuft“. Beispiel: Los 010 · NT-01 · 01.01.0010. · `<Menge>` · `<Datum>` · Beantragt ».

« Übersicht je Los » (lignes 6–9, une ligne par Los, entièrement calculé) :

| Col. | En-tête | Règle |
|---|---|---|
| B | Los | Parameter C18…C21 |
| C | beantragt offen (Anz.) | nb lignes du Los au statut Beantragt |
| D | genehmigt (Anz.) | nb lignes Genehmigt |
| E | Projekt | Parameter E |
| F | abgelehnt (Anz.) | nb lignes Abgelehnt |
| H | Beantragt offen netto | Σ H (Betrag beantragt) des lignes Beantragt |
| M | Genehmigt netto | Σ M du Los |
| N | Genehmigt brutto | M × (1 + MwSt) |

(Pas de compteur « Entwurf ». Les compteurs comptent des **lignes**, pas des n° de NT distincts.)

### 2.6 NT-Antrag

| Cellule | Libellé | Type | Liste / validation | Saisie / calcul |
|---|---|---|---|---|
| C4 | LOS ▸ | liste | **Parameter!C18:C21** (x14, vide non autorisé, « Bitte ein Los wählen. ») | saisie |
| M6 | Nachtrag-Nr. | texte | — | saisie (libre, non relié au registre) |
| K16:K32 | Menge NT (Eingabe) | qté | — | saisie (surcharge de la proposition) |
| tout le reste | | | | calcul (§5) |

### 2.7 Cockpit, Alarm-Zentrale, Anleitung : aucune saisie.

---

## 3. Calculs (règles lisibles)

Notation : `MwSt` = Parameter D7 ; `Alarm` = D5 ; `Warn` = D6 ; `Ziel` = D9 ; `Beginn` = D8 ; `Ende` = D10 ; `MOIS` = 30,4375 jours (constante, = 365,25/12).

### 3.1 Statut d'un LN (Los 0xx, H34:H333) — évalué dans cet ordre

1. Ligne entièrement vide (B:G et K:AA) → vide (ligne ignorée).
2. LN-Nr. vide → **« LN fehlt »**.
3. LN-Nr. présente plus d'une fois dans **ce Los**, **ou** Rechnungs-Nr. non vide présente plus d'une fois **sur l'ensemble des 4 Lose** → **« ⚠ Doppelt »** (toutes les occurrences, y compris la première, sont marquées).
4. Rechnungs-Nr. vide ou Rechnung brutto ≤ 0 (ou non numérique) → **« RE fehlt »**.
5. « Bezahlt von … am » contient une date (numérique) → **« Bezahlt »**.
6. Sinon → **« RE offen »**.

Seules les lignes « Bezahlt » réduisent positions et budget ; seules les lignes « RE offen » alimentent « offene RE ». Les statuts d'erreur ne sont comptés nulle part.

> Écart doc/formule : l'Anleitung dit « gleiche Rechnungs-Nr. … im selben Los » ; la formule contrôle la Rechnungs-Nr. **sur les 4 Lose**. Reproduire la formule (contrôle global), corriger le texte d'aide.

### 3.2 Montants d'un LN

| Champ | Règle |
|---|---|
| LN-Wert brutto (I) | si statut non vide : Σ (quantité position × prix de la position **dans ce Los**) × (1 + MwSt) |
| Abweichung RE – LN (J) | si statut non vide et Rechnung brutto ≠ 0 : Rechnung brutto − LN-Wert brutto ; signalée si |écart| > 1 € |

### 3.3 Positions (par Los, par position)

| Grandeur | Règle |
|---|---|
| Menge NT | quantité NT manuelle du LV + Σ « Menge genehmigt » des lignes du registre (même Los, même position, statut **Genehmigt**) |
| Menge gesamt | Menge LV + Menge NT |
| Betrag gesamt netto | Preis × Menge gesamt |
| Menge bezahlt | Σ des quantités de la position sur les LN au statut **Bezahlt** |
| Betrag bezahlt netto | Preis × Menge bezahlt |
| Rest Menge | Menge gesamt − Menge bezahlt (peut être négatif) |
| Rest Betrag netto | Preis × Rest Menge |
| % Rest | Rest Menge / Menge gesamt (0 si Menge gesamt = 0) |
| Status | §4.1 |
| Menge in offenen RE | Σ quantités de la position sur les LN « RE offen » |
| Rest nach offenen RE | Rest Menge − Menge in offenen RE |
| Ø Menge je bez. LN | Menge bezahlt / nombre de LN payés du Los (0 si aucun) |
| **NT-Vorschlag Menge** | uniquement si Status contient « ALARM » ou « ERSCHÖPFT » : arrondi supérieur à l'entier de (Menge gesamt × Ziel − Rest Menge), plancher 0 ; sinon 0. (Ramène le reste **absolu** à Ziel × l'ancien total ; la part réelle après NT = (Rest + NT)/(gesamt + NT), donc < Ziel — approximation de l'auteur, à conserver telle quelle.) |
| NT beantragt (offen) | Σ « Menge beantragt » des lignes du registre (même Los, même position, statut **Beantragt**) |
| Ø Verbrauch / Monat | si Monate ab Start > 0 : Menge bezahlt / Monate ab Start ; sinon 0 |
| Reichweite (Monate) | si Ø Verbrauch > 0 : Rest Menge / Ø Verbrauch ; sinon « – » |
| Erschöpft voraussichtl. | si Ø Verbrauch > 0 : Letzter bez. LN + Reichweite × 30,4375 jours ; sinon « – » |
| **NT-Bedarf bis Projektende** | si Ø Verbrauch > 0 : arrondi supérieur de (Ø Verbrauch × max(0, (Ende − Letzter bez. LN)/30,4375) − Rest Menge), plancher 0 ; sinon 0 |
| Clé de tri | % Rest + n° de ligne / 10⁶ (départage stable par ordre LV) |
| Ligne SUMME | Σ Betrag gesamt, Σ Betrag bezahlt, Σ Rest Betrag ; % Rest global en € = Σ Rest / Σ gesamt ; statut global avec les mêmes seuils |

### 3.4 KPI du Los (Los 0xx, lignes 4–8)

| KPI | Règle |
|---|---|
| BUDGET NETTO (G4) | Parameter « Budget gesamt netto » du Los = Budget netto (défaut LV netto) + NT manuel € + Σ « Betrag genehmigt netto » du registre pour ce Los |
| BEZAHLT VON `<Firma>` NETTO (G8) | Σ « Rechnung brutto » des LN « Bezahlt » / (1 + MwSt) — **basé sur la facture, pas sur la valeur LN** |
| REST NETTO (G5) | Budget − Bezahlt |
| % REST (G6, repris en C5) | Rest / Budget (0 si Budget = 0) |
| BUDGET-STATUS (G7) | mêmes seuils que §4.1 appliqués à % Rest du budget (« – » si Budget ≤ 0) |
| Barre (C7) | caractère █ répété round(clamp(% Rest, 0, 1) × 86) fois (×80 sur le Cockpit) |
| Texte (C8) | « `<Betrag>` € von `<Betrag>` € netto » (Rest / Budget arrondis à l'euro, séparateur de milliers) |
| LN BEZAHLT (I4) | nombre de LN « Bezahlt » |
| RE OFFEN NETTO (I5) | Σ « Rechnung brutto » des LN « RE offen » / (1 + MwSt) |
| REST N. OFF. RE (I6) | Rest netto − RE offen netto |
| POS. ALARM (K4) | nb de positions dont le statut contient « ALARM » + nb contenant « ERSCHÖPFT » (insensible à la casse) |
| POS. ACHTUNG (K5) | nb de positions « Achtung » |
| NT-VORSCHLAG (K6) | Σ (Preis × NT-Vorschlag Menge) → € netto |
| LETZTER BEZ. LN (M4) | si aucun LN payé : 0 ; sinon max des LN-Datum des LN payés ; si tous ces LN-Datum sont vides : max des dates de paiement |
| MONATE AB START (M5) | si M4 = 0 : 0 ; sinon max(1, (M4 − Beginn) / 30,4375) |
| RE OFFEN (ANZ.) (M6) | nombre de LN « RE offen » |

Conséquence : tant qu'aucun LN n'est payé, toute la prévision (Ø Verbrauch, Reichweite, Erschöpft, NT-Bedarf) est neutralisée (0 / « – »).

Note de cohérence : le budget du Los baisse selon les **factures** (TTC/1+MwSt) alors que les positions baissent selon les **quantités LN** ; le contrôle « Abweichung RE – LN » sert à détecter l'écart.

### 3.5 Totaux projet (Cockpit) et vue mensuelle

| Grandeur | Règle |
|---|---|
| Budget netto gesamt | Σ des 4 BUDGET NETTO |
| Bezahlt von `<Firma>` | Σ des 4 BEZAHLT |
| Rest-Budget | Σ des 4 REST |
| % Rest-Budget | Σ Rest / Σ Budget (0 si 0) — **pondéré par les montants**, pas moyenne des % |
| Status gesamt | seuils §4.1 sur % Rest gesamt (textes « Erschöpft / Alarm / Achtung / OK ») |
| Rechnungen offen | Σ des 4 RE OFFEN NETTO ; sous-ligne « n Rechnung(en) gestellt, nicht bezahlt » (Σ des 4 RE OFFEN (ANZ.)) |
| Positionen im Alarm | Σ des 4 POS. ALARM ; sous-ligne « in n Los(en) · NT-Vorschlag `<Betrag>` € » (n = nb de Lose avec POS. ALARM > 0 ; Σ des 4 NT-VORSCHLAG) |
| sous-ligne Bezahlt | « n bezahlte LN » (Σ des 4 LN BEZAHLT) |
| sous-ligne Rest | « nach offenen RE: `<Betrag>` € » (Σ des 4 REST N. OFF. RE) |

**Vue mensuelle** (Cockpit AX26:BP38, 13 mois) :

| Colonne | Règle |
|---|---|
| AX (mois m = 0…12) | 1er jour du mois = Beginn + m mois (EDATE) |
| AY / AZ / BA / BB | payé dans le mois, par Los : Σ Rechnung brutto des LN « Bezahlt » dont la **date de paiement** ∈ [mois, mois+1[ , / (1 + MwSt) |
| BC / BD / BE / BF | Rest-Budget fin de mois, par Los : Budget actuel − Σ payé avec date de paiement < mois+1 (le budget utilisé est le budget **actuel**, NT inclus, pas un budget historisé) |
| BG / BH / BI / BJ | Alarmgrenze en € par Los : Alarm × Budget |
| BK / BL / BM / BN | % Rest fin de mois par Los : BC…BF / Budget |
| BO | % Rest global : Σ BC:BF / Σ Budgets |
| BP | Alarm (constante, ligne horizontale) |

La fenêtre est figée à 13 mois depuis Projektbeginn (pas liée à Projektende).

### 3.6 Correspondance avec le vocabulaire Nachtrag demandé

| Terme demandé | Équivalent réel dans le classeur |
|---|---|
| angemeldet | **absent** (pas de Mehrkostenanzeige / Anmeldung) ; « Entwurf » est l'état le plus proche (préparé, non déposé) |
| angeboten / beantragt | **Beantragt** : Menge beantragt, Betrag beantragt netto (Preis × Menge), « beantragt am » |
| geprüft | **absent** (pas d'état de vérification) |
| beauftragt / genehmigt | **Genehmigt** : Menge genehmigt, Betrag genehmigt netto, Budget-Wirkung brutto, « genehmigt am » |
| abgelehnt | **Abgelehnt** : seulement compté |
| abgerechnet | **pas au niveau du NT** ; la facturation est au niveau du LN : « RE offen » (facturé) puis « Bezahlt » (payé) — les quantités NT genehmigt sont consommées par les LN comme les quantités LV |
| Fristen / Tage | **absents** ; les seules dates de NT (beantragt am, genehmigt am) sont informatives, aucun calcul ni alarme de délai |

---

## 4. Cycle de vie et règles d'alarme

### 4.1 Statut d'une position (et du budget) — seuils sur « % Rest »

| Ordre | Condition | Statut affiché (position / Los G7) | Statut court (Cockpit) | Paramètre |
|---|---|---|---|---|
| 0 | Menge gesamt ≤ 0 (resp. Budget ≤ 0) | « – » | — | — |
| 1 | % Rest ≤ 0 | « Erschöpft – NT » | « Erschöpft » | constante 0 |
| 2 | % Rest ≤ Alarm | « Alarm – NT beantragen » | « Alarm » | **Parameter D5** (valeur-type 25 %) |
| 3 | % Rest ≤ Warn | « Achtung » | « Achtung » | **Parameter D6** (valeur-type 40 %) |
| 4 | sinon | « OK » | « OK » | — |

Les tests ultérieurs se font par **recherche de sous-chaîne insensible à la casse** (« ALARM », « ERSCHÖPFT », « ACHTUNG ») : garder les libellés exacts ou passer à un enum.

### 4.2 Statut d'un LN / d'une facture

```
(vide) ──saisie──► LN fehlt ──LN-Nr.──► RE fehlt ──RE-Nr.+brutto>0──► RE offen ──date paiement──► Bezahlt
                     ▲                                       ▲
                     └──────────── ⚠ Doppelt (prioritaire si LN-Nr. dupliquée dans le Los ou RE-Nr. dupliquée sur 4 Lose)
```

Aucune transition n'est imposée : le statut est recalculé à partir des champs (effacer la date de paiement repasse en « RE offen »).

### 4.3 Statut d'un Nachtrag (registre)

| Statut | Effet |
|---|---|
| (vide) | ligne ignorée (sauf Kurztext/Preis affichés) |
| **Entwurf** | aucun effet de calcul ; non compté dans l'Übersicht |
| **Beantragt** | compté « beantragt offen » ; Menge beantragt → colonne S « NT beantragt (offen) » du Los ; transforme l'alarme de la position en « NT läuft – nachfassen » ; Betrag → « Beantragt offen netto » |
| **Genehmigt** | Menge genehmigt → Menge NT de la position (Menge gesamt ↑, Rest ↑, % Rest ↑) ; Betrag genehmigt (Preis × Menge genehmigt) → Budget gesamt du Los ↑ ; plus compté en « beantragt offen » ; cellule Menge genehmigt rouge tant qu'elle est vide |
| **Abgelehnt** | compté « abgelehnt » ; aucun effet |

Transitions prévues (texte B2) : Entwurf → Beantragt → Genehmigt / Abgelehnt. Aucune contrainte technique (liste libre, retour arrière possible). Pas d'historique de statut ; dates « beantragt am » / « genehmigt am » saisies à la main. Le NT approuvé « disparaît » de l'alarme parce que le % Rest remonte au-dessus des seuils (pas par un drapeau).

### 4.4 Règles de l'Alarm-Zentrale

**Tri** : pour chaque Los, les 17 positions classées par clé croissante (% Rest + ligne/10⁶) → la position avec le plus petit % Rest est au rang 1 ; égalité → ordre LV. Les colonnes reprennent, pour la position de rang k : Position, Kurztext, % Rest, Status, Rest Menge, Ø Verbrauch / Monat, Reichweite (Monate), Erschöpft voraussichtl., « NT-Vorschlag (Schwelle) » (= NT-Vorschlag Menge), NT-Bedarf bis Projektende, NT beantragt (offen).

Ligne-titre du bloc : « Los 0xx · `<Projekt>` · Budget-Rest `<x,x>` % · `<Budget-Status>` ».

**Handlung** (colonne N), évaluée dans cet ordre :

| # | Condition | Handlung | Seuil / paramètre |
|---|---|---|---|
| 1 | Status contient ALARM ou ERSCHÖPFT **et** NT beantragt (offen) > 0 | « NT läuft – nachfassen » | D5 (via statut) |
| 2 | Status contient ALARM ou ERSCHÖPFT **et** NT beantragt (offen) = 0 | « ➜ NT jetzt beantragen » | D5 (via statut) |
| 3 | NT-Bedarf bis Projektende > 0 (prévision : le reste ne couvre pas la consommation moyenne jusqu'à Projektende) | « Prognose: NT einplanen » | D10 (Projektende), D8 (Projektbeginn) |
| 4 | Status contient ACHTUNG | « beobachten » | D6 |
| 5 | sinon | « – » | — |

Marquages complémentaires (couleurs, voir §7) : % Rest rouge ≤ D5 / ocre ≤ D6 ; date « Erschöpft voraussichtl. » en rouge si **antérieure à Projektende (D10)** ; NT-Vorschlag et NT-Bedarf en rouge si > 0.

**Handlungsbedarf du Cockpit** (top 3 par Los, à partir de l'Alarm-Zentrale) :

| Priorité (BF) | Handlung source contient | Badge affiché |
|---|---|---|
| 4 | « JETZT » | « NT beantragen » |
| 3 | « nachfassen » | « NT nachfassen » |
| 2 | « einplanen » | « NT einplanen » |
| 0 | « beobachten » ou « – » | (non listé) |

Score = priorité × 10 + (1 − clamp(% Rest, 0, 1)) + ligne/10⁵ ; on affiche les 3 plus grands scores > 0. Pour chacun : ligne 1 « `<OZ>` `<Kurztext>` » + badge ; ligne 2 « Rest x,x % » puis : si priorité 2 → « · Prognose: Bedarf von `<Menge>` bis Projektende nicht gedeckt » ; sinon → « · voraussichtlich erschöpft am TT.MM.JJJJ » (si date) et « · NT `<Menge>` beantragt » (si NT en cours). Si aucun : 1re ligne « Keine kritischen Positionen », badge « OK », 2e ligne « Alle Positionen über der Warn-Schwelle, Prognose gedeckt » ; lignes 2 et 3 vides.

4e ligne du Handlungsbedarf : **première** facture « RE offen » du Los (ordre de saisie) → « Rechnung `<RE-Nr>` (`<LN-Nr>`) », badge « Zahlung prüfen », détail « `<Betrag>` € brutto · LN vom TT.MM.JJJJ · Zahlung der `<Firma>` ausstehend · +n weitere » ; sinon « Keine offenen Rechnungen » / « OK » / « Alle gestellten Rechnungen sind von der `<Firma>` bezahlt ». (Pas de délai de paiement : aucun calcul d'ancienneté de facture.)

**Indicateur de tuile Cockpit** (« n Alarme / Achtung / OK ») : si POS. ALARM > 0 → « 1 Alarm » ou « n Alarme » ; sinon si POS. ACHTUNG > 0 → « Achtung » ; sinon « OK ». (ERSCHÖPFT est compté dans les alarmes.)

---

## 5. Formulaire NT-Antrag

Index du Los : N4 = rang de C4 dans Parameter C18:C21 (1 par défaut si introuvable) ; toutes les valeurs du Los sont prises par `CHOOSE(index, Los 010, Los 011, Los 012, Los 013)`.

**En-tête**

| Champ | Cellule | Origine |
|---|---|---|
| Titre « Nachtrags-Antrag » / « Mengenermittlung Nachtrag · druckfertig je Los » | B1/B2 | fixe |
| LOS ▸ | C4 | **saisie** (liste des Lose) ; aide D4 : « Der Antrag wird für dieses Los aufgebaut. Eigene Mengen in Spalte K überschreiben den Vorschlag (bei Los-Wechsel Spalte K leeren). » |
| Auftraggeber | C6 | Parameter D12 |
| Vergabe-Nr. | C7 | Parameter D13 |
| Maßnahme | C8 | Parameter D14 |
| Projekt-Nr. | C9 | Parameter D (ligne du Los) |
| Projekt | C10 | Parameter E (ligne du Los) |
| Bestell-Nr. | C11 | Parameter F (ligne du Los) |
| Zeitraum | C12 | Parameter G (ligne du Los) |
| Nachtrag-Nr. | M6 | **saisie libre** |
| Datum | M7 | date du jour (**volatile** : change à chaque ouverture ; dans l'app, figer la date à la génération/impression) |
| Budget bisher netto | M8 | Los G4 |
| Rest Budget netto | M9 | Los G5 |
| % Rest Budget | M10 | Los G6 |
| Budget-Status | M11 | Los G7 |
| Budget neu (mit NT) netto | M12 | Budget bisher + NACHTRAG NETTO |

**Tableau Mengenermittlung** (lignes 16–32, titre B14 « Mengenermittlung Nachtrag · Los 0xx »)

| Col. | En-tête | Origine |
|---|---|---|
| B | Position | LV B |
| C | Kurztext | LV C |
| D | Preis € | Los D (prix du Los) |
| E | Menge gesamt (LV + NT) | Los G |
| F | Menge bezahlt | Los I |
| G | Rest Menge | Los K |
| H | % Rest | Los M |
| I | Status | Los N |
| J | Vorschlag Menge | **max(NT-Vorschlag Menge (R), NT-Bedarf bis Projektende (W))** — note B34 : « Vorschlag = größerer Wert aus Schwellen-Vorschlag (Rest wieder auf Ziel-Anteil) und Prognose-Bedarf bis Projektende. » |
| K | Menge NT (Eingabe) | **saisie** |
| L | Menge NT Antrag | K si K non vide, sinon J |
| M | Betrag NT netto | D × L |

**Totaux** : NACHTRAG NETTO = Σ M ; MwSt. = NETTO × D7 ; NACHTRAG BRUTTO = NETTO + MwSt.

**Signatures** (ligne 40) : « Ort, Datum » · « Auftragnehmer (`<Firma>`) » · « Auftraggeber ».

Le formulaire **n'écrit rien** dans le registre : après impression, l'utilisateur ressaisit les lignes dans Nachträge (statut Beantragt). Dans l'app, prévoir un bouton « Ins Register übernehmen » (une ligne par position avec Menge NT Antrag > 0, même NT-Nr., statut Beantragt, beantragt am = date du formulaire) — amélioration suggérée, absente du classeur.

---

## 6. Parameter et LV

### 6.1 Paramètres de logique

| Cellule | Nom | Sens | Unité | Valeur-type | Utilisé par |
|---|---|---|---|---|---|
| D5 | Alarm-Schwelle (Rest ≤) | « Rest ≤ 25 % → ALARM: Nachtrag beantragen (Vorgabe) » | % | 25 % | statuts positions/budget, CF rouge, ligne Alarmgrenze des graphiques |
| D6 | Warn-Schwelle (Rest ≤) | « Frühwarnung – Annahme, frei anpassbar » | % | 40 % | statut Achtung, CF ocre |
| D7 | MwSt.-Satz | « Umsatzsteuer 19 % » | % | 19 % | brutto ↔ netto partout |
| D8 | Projektbeginn (Monatsübersicht) | « Erster Monat der Zahlungsübersicht im Cockpit » ; origine des « Monate ab Start » | date | `<Datum>` | Cockpit mensuel, Ø Verbrauch |
| D9 | NT-Vorschlag: Ziel-Rest | « NT-Menge so, dass der Rest wieder diesen Anteil erreicht (Annahme) » | % | 50 % | NT-Vorschlag Menge |
| D10 | Projektende (Prognose) | « Bis zu diesem Datum wird der Mengenbedarf hochgerechnet » | date | `<Datum>` | NT-Bedarf, CF date d'épuisement |
| — | constante 30,4375 | jours par mois | jours | 30,4375 | conversions mois ↔ jours |
| — | constante 1 € | tolérance d'écart RE – LN | € | 1 | CF Abweichung |
| — | constante 01.01.2000 | date minimale valide (validation) | date | — | validations de dates |

Paramètres descriptifs : D12 Auftraggeber, D13 Vergabe-Nr., D14 Maßnahme ; table des Lose C18:M21 (voir §2.1).

### 6.2 Lien LV-Positionen ↔ Nachträge ↔ LN

- **Clé** : (Los, Position OZ). La position est la chaîne OZ exacte de LV!B (point final compris). Le Los est le libellé de Parameter!C.
- Registre → prix : `Preis = Hilfstabelle LV[Los, Position]` (ligne du Los dans LV!C29:C32, colonne de la position dans LV!B8:B24 — l'ordre des colonnes D:T de la Hilfstabelle **doit** suivre l'ordre des lignes 8–24).
- Registre → Los : par position, Σ Menge genehmigt (Genehmigt) → Menge NT ; Σ Menge beantragt (Beantragt) → NT beantragt (offen) ; par Los, Σ Betrag genehmigt netto → Budget gesamt (Parameter L).
- LV « Menge NT genehmigt » (manuel) s'ajoute à Menge NT mais **pas** au budget (le pendant budgétaire manuel est Parameter K « NT genehmigt netto (manuell) ») : les deux saisies manuelles sont indépendantes et doivent être tenues cohérentes par l'utilisateur.
- LN → positions : la colonne K…AA de l'Erfassung correspond à la position de rang 1…17 (lien **positionnel**, pas par clé). Dans l'app, stocker les quantités LN par (LN, Position).
- LV netto par Los (Parameter H) = Σ Preis × Menge LV (hors NT).

---

## 7. Couleurs

### 7.1 Palette

| Rôle | Texte | Fond |
|---|---|---|
| OK | #1E6B43 gras | #E6F4EC |
| Achtung / RE offen / Beantragt / avertissement | #7A5300 gras | #FBF1DC |
| Alarm / Abgelehnt / NT nachfassen / JETZT | #FFFFFF gras | #C53030 |
| Erschöpft | #FFFFFF gras | #7F1D1D |
| Erreur de saisie (LN fehlt, RE fehlt, Doppelt) | #9B1C1C gras | #FBE4E4 |
| Entwurf | #4B5563 gras | #E5E7EB |
| beobachten / Zahlung prüfen | #0157A2 gras | #E8F1FA |
| % ≤ Alarm (police seule) | #C53030 gras | — |
| % ≤ Warn (police seule) | #B7791F gras | — |
| Los 010 / 011 / 012 / 013 | #FFFFFF gras | #0157A2 / #2B7A78 / #8A6D1D / #6B4C9A |
| Texte standard / cellule calculée | #0F1B2D | #F4F6F9 ou #F7F9FB (gris) |

### 7.2 Mises en forme conditionnelles (règles « classiques » + extensions x14)

Ordre = priorité Excel (la première vraie l'emporte ; dans les blocs statut, ERSCHÖPFT est testé avant ALARM, ce qui compte car « Erschöpft – NT » ne contient pas « ALARM »).

**Los 0xx** (identique sur les 4 feuilles)

| Plage | Condition | Format | Sens métier |
|---|---|---|---|
| G7 (Budget-Status) | contient ERSCHÖPFT / ALARM / ACHTUNG / = « OK » | Erschöpft / Alarm / Achtung / OK | état du budget du Los |
| N11:N28 (Status positions + SUMME) | idem | idem | état de chaque position |
| C5 (grand %) [x14] | ≤ D5 | police rouge 24 pt gras | jauge en alarme |
| G6 (% Rest) [x14] | ≤ D5 → rouge ; sinon ≤ D6 → ocre | police | |
| M11:M27 (% Rest) [x14] | ≤ D5 → rouge ; ≤ D6 → ocre | police | |
| V11:V27 (Erschöpft voraussichtl.) [x14] | date < D10 | police rouge | épuisement avant la fin du projet |
| K4 (POS. ALARM) | > 0 | police rouge | |
| R11:R27 (NT-Vorschlag) | > 0 | fond rouge | NT à demander |
| W11:W27 (NT-Bedarf) | > 0 | fond ocre | NT à planifier |
| H34:H333 (Status LN) | = Bezahlt → OK ; = RE offen → ocre ; ∈ {LN fehlt, RE fehlt, ⚠ Doppelt} → erreur | | |
| J34:J333 (Abweichung) | numérique et \|x\| > 1 | ocre | facture ≠ LN |

**Nachträge**

| Plage | Condition | Format |
|---|---|---|
| B14:B213 | = Los 010 / 011 / 012 / 013 | fond couleur du Los, texte blanc |
| J14:J213 | Genehmigt / Beantragt / Abgelehnt / Entwurf | OK / ocre / rouge plein / gris |
| K14:K213 | Status = Genehmigt et Menge genehmigt vide | fond rouge (saisie manquante) |

**Alarm-Zentrale** (répété pour les 4 blocs : lignes 6–22, 27–43, 48–64, 69–85)

| Plage | Condition | Format |
|---|---|---|
| F (Status) | ERSCHÖPFT / ALARM / ACHTUNG / OK | palette statut |
| E (% Rest) [x14] | ≤ D5 rouge ; ≤ D6 ocre | police |
| J (Erschöpft voraussichtl.) [x14] | < D10 | police rouge |
| K:L (NT-Vorschlag, NT-Bedarf) | > 0 | police rouge |
| N (Handlung) | contient « JETZT » → rouge plein ; contient « nachfassen » → rouge plein ; contient « Prognose » → ocre ; = « beobachten » → bleu clair | |

**NT-Antrag**

| Plage | Condition | Format |
|---|---|---|
| M11 (Budget-Status) | ERSCHÖPFT / ALARM / ACHTUNG / OK | palette statut |
| I16:I32 (Status) | idem | idem |
| H16:H32 (% Rest) [x14] | ≤ D5 rouge ; ≤ D6 ocre | police |
| L16:L32 (Menge NT Antrag) | > 0 | ocre (ligne demandée) |

**Cockpit** (42 blocs)

| Plage | Condition | Format | Sens |
|---|---|---|---|
| I10:J10, T10:U10, AE10:AF10, AS10:AT10 (indicateur de tuile) | contient « Alarm » → rouge plein ; = « Achtung » → ocre ; = « OK » → vert | | n Alarme / Achtung / OK |
| B12, M12, X12, AI12 (% Rest tuile) [x14] | ≤ D5 | police rouge | |
| X21 (% Rest gesamt), X43, X62, X81, X100 (% Rest par Los) [x14] | ≤ D5 | police rouge | |
| AR27, AR29, AR31, AR33, AR35 (% Rest « Lose im Vergleich ») [x14] | ≤ D5 | police rouge | |
| AT27:AU36 (Alarme « Lose im Vergleich ») | > 0 rouge ; = 0 vert | police | |
| AO21, AO43, AO62, AO81, AO100 (Positionen im Alarm) | = 0 | police verte | |
| AS48, AS50, AS52, AS54 (+ blocs 67…73, 86…92, 105…111) (badge Handlungsbedarf) | NT beantragen / NT nachfassen → rouge plein ; NT einplanen → ocre ; Zahlung prüfen → bleu clair ; OK → vert | | |
| AD48:AD49, AD50:AD51, AD52:AD53, AD54:AD55 (+ équivalents) (barre latérale de la ligne Handlungsbedarf) | même badge → fond plein #C53030 / #B7791F / #0157A2 / #1E6B43 | | liseré coloré |

Couleurs « statiques » (non conditionnelles) : titre de tuile et barre █ dans la couleur du Los ; Parameter M18:M21 = couleur du Los.

### 7.3 Formats de nombre

- Montants : `#,##0.00 €`, zéro affiché « – » (Cockpit : `#,##0 €` sans décimales).
- Quantités : `#,##0.0`, zéro « – ».
- Pourcentages : `0.0 %`, zéro « 0,0 % ».
- Dates : `TT.MM.JJJJ` ; « Letzter bez. LN » et « Monate ab Start » affichent « – » si 0.
- Libellé « Stand TT.MM.JJJJ » (date du jour) en haut de chaque feuille.

---

## 8. Séparation des 4 Lose et agrégation

**Séparation** (« Jedes Los wird getrennt geführt ») :
- Chaque Los a sa feuille (LN, factures, positions, KPI), ses colonnes de prix/quantités dans LV, sa ligne dans Parameter (budget, NT manuel), son bloc dans l'Alarm-Zentrale et dans le Cockpit.
- Seuils, TVA, dates, Ziel-Rest sont **communs** (Parameter D5:D10).
- Le registre Nachträge est **unique** et filtré par la colonne Los dans tous les SUMIFS/COUNTIFS.
- Seul contrôle inter-Lose : unicité de la Rechnungs-Nr. sur les 4 Lose.
- Les alarmes sont **toujours calculées par Los et par position** ; la vue totale ne génère pas d'alarme propre (« Steuerung und Alarme bleiben je Los getrennt »), seulement un « Status gesamt » informatif.

**Vérification « 4 feuilles Los identiques »** (comparaison cellule à cellule, formules + CF + validations) : les feuilles Los 011/012/013 sont identiques à Los 010 à l'exception de 373 cellules, toutes des **références de Los** :

| Cellules | Différence |
|---|---|
| B1, B2, B31 | ligne Parameter 18→19/20/21 et libellé « Los 0xx » |
| R1 | nom de feuille dans le lien « Neuen LN erfassen » |
| G4 | Parameter L18 → L19/L20/L21 |
| D11:D27, E11:E27 | colonnes LV D/E → G/H, J/K, M/N |
| F11:F27 | colonne LV F → I/L/O, critère Los Parameter C18 → C19/C20/C21 |
| S11:S27 | critère Los C18 → C19/C20/C21 |
| I34:I333 | ligne de prix Hilfstabelle LV 29 → 30/31/32 |

Mises en forme conditionnelles et validations : identiques (seuls les identifiants internes de style diffèrent). → Dans l'app : **un seul composant « Los »** paramétré par l'identifiant du Los.

**Agrégation** :

| Où | Méthode |
|---|---|
| Parameter L | budget par Los = budget + NT manuel + NT genehmigt (registre filtré par Los) |
| Nachträge Übersicht | COUNTIFS / SUMIFS par Los et statut |
| Alarm-Zentrale | 4 blocs indépendants, chacun trié sur sa feuille Los ; pas de classement inter-Lose |
| Cockpit tuiles | lecture directe des KPI de chaque feuille Los (G4, G5, G6, K4, K5) |
| Cockpit Gesamt | **sommes explicites des 4 Lose** (Budget, Bezahlt, Rest, RE offen, nb LN, nb RE, POS. ALARM, NT-Vorschlag €) ; % global = Σ Rest / Σ Budget ; « in n Los(en) » = nombre de Lose avec alarme |
| Cockpit Lose im Vergleich | une ligne par Los + ligne Gesamt (mêmes sommes) |
| Cockpit courbe globale | % Rest mensuel par Los + global (Σ Rest mois / Σ Budget) |
| Cockpit Handlungsbedarf | top 3 **par Los** (pas global) + 1re facture ouverte par Los |
| NT-Antrag | un Los à la fois (sélecteur) |

Limites fixes du modèle (à lever dans l'app ou à reproduire) : 4 Lose, 17 positions identiques par Los, 300 LN par Los, 200 lignes de registre, 13 mois de courbe.

---

## 9. Annexe — formules types (références de cellules, sans valeurs)

Les formules sont données pour la ligne type (Los 010, première ligne). Remplacements pour les autres Lose : voir §8.

### 9.1 Parameter

| Cellule | Formule |
|---|---|
| H18 | `=SUMPRODUCT(LV!$D$8:$D$24,LV!$E$8:$E$24)` (Los 011 : G/H, 012 : J/K, 013 : M/N) |
| I18 | `=H18*(1+$D$7)` |
| J18 | `=H18` (écrasable) |
| L18 | `=J18+K18+SUMIFS(Nachträge!$M$14:$M$213,Nachträge!$B$14:$B$213,C18)` |

### 9.2 LV

| Cellule | Formule |
|---|---|
| D6 / G6 / J6 / M6 | `=Parameter!$C$18&" · "&Parameter!$E$18` (lignes 18…21) |
| C29 | `=Parameter!$C$18` (C30…C32 → C19…C21) |
| D29 … T29 | `=D8` … `=D24` (ligne 30 : G8…G24 ; 31 : J… ; 32 : M…) |

### 9.3 Los 0xx — en-tête et KPI

| Cellule | Formule |
|---|---|
| B1 | `=Parameter!$C$18&" · "&Parameter!$E$18` |
| B2 | `="Projekt "&Parameter!$D$18&" · Vergabe "&Parameter!$D$13&" · Zeitraum "&Parameter!$G$18&" · Beträge netto · Abzug erst nach Zahlung der <Firma>"` |
| R1 | `=HYPERLINK("#'Los 010'!B"&(34+COUNTA(B34:B333)),"＋  Neuen LN erfassen")` |
| X2 (et « Stand » de chaque feuille) | `="Stand "&RIGHT("0"&DAY(TODAY()),2)&"."&RIGHT("0"&MONTH(TODAY()),2)&"."&YEAR(TODAY())` |
| G4 | `=Parameter!$L$18` |
| G8 | `=SUMIFS($F$34:$F$333,$H$34:$H$333,"Bezahlt")/(1+Parameter!$D$7)` |
| G5 | `=G4-G8` |
| G6 | `=IF(G4=0,0,G5/G4)` |
| C5 | `=G6` |
| G7 | `=IF(G4<=0,"–",IF(G6<=0,"Erschöpft – NT",IF(G6<=Parameter!$D$5,"Alarm – NT beantragen",IF(G6<=Parameter!$D$6,"Achtung","OK"))))` |
| C7 | `=REPT("█",ROUND(MAX(0,MIN(1,G6))*86,0))` |
| C8 | `=FIXED(G5,0)&" € von "&FIXED(G4,0)&" € netto"` |
| I4 | `=COUNTIF($H$34:$H$333,"Bezahlt")` |
| I5 | `=SUMIFS($F$34:$F$333,$H$34:$H$333,"RE offen")/(1+Parameter!$D$7)` |
| I6 | `=G5-I5` |
| K4 | `=COUNTIF(N11:N27,"*ALARM*")+COUNTIF(N11:N27,"*ERSCHÖPFT*")` |
| K5 | `=COUNTIF(N11:N27,"*ACHTUNG*")` |
| K6 | `=SUMPRODUCT(D11:D27,R11:R27)` |
| M4 | `=IF(I4=0,0,IF(SUMPRODUCT(MAX(($H$34:$H$333="Bezahlt")*$D$34:$D$333))>0,SUMPRODUCT(MAX(($H$34:$H$333="Bezahlt")*$D$34:$D$333)),SUMPRODUCT(MAX(($H$34:$H$333="Bezahlt")*$G$34:$G$333))))` |
| M5 | `=IF(M4=0,0,MAX(1,(M4-Parameter!$D$8)/30.4375))` |
| M6 | `=COUNTIF($H$34:$H$333,"RE offen")` |

### 9.4 Los 0xx — positions (ligne 11 ; la colonne Erfassung avance avec la ligne : ligne 11 → K, 12 → L, …, 27 → AA)

| Col. | Formule |
|---|---|
| B / C / D / E | `=LV!B8` / `=LV!C8` / `=LV!D8` / `=LV!E8` |
| F | `=LV!F8+SUMIFS(Nachträge!$K$14:$K$213,Nachträge!$B$14:$B$213,Parameter!$C$18,Nachträge!$D$14:$D$213,B11,Nachträge!$J$14:$J$213,"Genehmigt")` |
| G | `=E11+F11` |
| H | `=D11*G11` |
| I | `=SUMIFS($K$34:$K$333,$H$34:$H$333,"Bezahlt")` |
| J | `=D11*I11` |
| K | `=G11-I11` |
| L | `=D11*K11` |
| M | `=IF(G11=0,0,K11/G11)` |
| N | `=IF(G11<=0,"–",IF(M11<=0,"Erschöpft – NT",IF(M11<=Parameter!$D$5,"Alarm – NT beantragen",IF(M11<=Parameter!$D$6,"Achtung","OK"))))` |
| O | `=SUMIFS($K$34:$K$333,$H$34:$H$333,"RE offen")` |
| P | `=K11-O11` |
| Q | `=IF(I$4=0,0,I11/I$4)` |
| R | `=IF(OR(ISNUMBER(SEARCH("ALARM",N11)),ISNUMBER(SEARCH("ERSCHÖPFT",N11))),MAX(0,ROUNDUP(G11*Parameter!$D$9-K11,0)),0)` |
| S | `=SUMIFS(Nachträge!$G$14:$G$213,Nachträge!$B$14:$B$213,Parameter!$C$18,Nachträge!$D$14:$D$213,B11,Nachträge!$J$14:$J$213,"Beantragt")` |
| T | `=IF($M$5>0,I11/$M$5,0)` |
| U | `=IF(T11>0,K11/T11,"–")` |
| V | `=IF(T11>0,$M$4+U11*30.4375,"–")` |
| W | `=IF(T11>0,MAX(0,ROUNDUP(T11*MAX(0,(Parameter!$D$10-$M$4)/30.4375)-K11,0)),0)` |
| X | `=M11+ROW()/1000000` |
| H28 / J28 / L28 | `=SUM(H11:H27)` etc. |
| M28 | `=IF(H28=0,0,L28/H28)` |
| N28 | comme N, appliqué à H28 / M28 |

### 9.5 Los 0xx — Erfassung (ligne 34)

| Col. | Formule |
|---|---|
| H | `=IF(COUNTA(B34:G34,K34:AA34)=0,"",IF(B34="","LN fehlt",IF(OR(COUNTIF($B$34:$B$333,B34)>1,AND(E34<>"",COUNTIF('Los 010'!$E$34:$E$333,E34)+COUNTIF('Los 011'!$E$34:$E$333,E34)+COUNTIF('Los 012'!$E$34:$E$333,E34)+COUNTIF('Los 013'!$E$34:$E$333,E34)>1)),"⚠ Doppelt",IF(OR(E34="",N(F34)<=0),"RE fehlt",IF(ISNUMBER(G34),"Bezahlt","RE offen")))))` |
| I | `=IF(H34="","",SUMPRODUCT(K34:AA34,LV!$D$29:$T$29)*(1+Parameter!$D$7))` (Los 011 : ligne 30, 012 : 31, 013 : 32) |
| J | `=IF(OR(H34="",N(F34)=0),"",F34-I34)` |

### 9.6 Nachträge

| Cellule | Formule |
|---|---|
| E14 | `=IF(D14="","",IFERROR(INDEX(LV!$C$8:$C$24,MATCH(D14,LV!$B$8:$B$24,0)),"?"))` |
| F14 | `=IF(OR(B14="",D14=""),"",IFERROR(INDEX(LV!$D$29:$T$32,MATCH(B14,LV!$C$29:$C$32,0),MATCH(D14,LV!$B$8:$B$24,0)),0))` |
| H14 | `=IF(F14="","",F14*N(G14))` |
| M14 | `=IF(AND(J14="Genehmigt",ISNUMBER(F14)),F14*N(K14),0)` |
| N14 | `=M14*(1+Parameter!$D$7)` |
| B6 / E6 | `=Parameter!$C$18` / `=Parameter!$E$18` |
| C6 / D6 / F6 | `=COUNTIFS($B$14:$B$213,$B6,$J$14:$J$213,"Beantragt")` (resp. "Genehmigt", "Abgelehnt") |
| H6 | `=SUMIFS($H$14:$H$213,$B$14:$B$213,$B6,$J$14:$J$213,"Beantragt")` |
| M6 | `=SUMIFS($M$14:$M$213,$B$14:$B$213,$B6)` |
| N6 | `=M6*(1+Parameter!$D$7)` |

Validations : B14:B213 liste `Parameter!$C$18:$C$21` ; D14:D213 liste `LV!$B$8:$B$24` ; J14:J213 liste `"Entwurf,Beantragt,Genehmigt,Abgelehnt"` ; G14:G213 et K14:K213 décimal ≥ 0 ; I14:I213 et L14:L213 date > 36526.

### 9.7 Alarm-Zentrale (bloc Los 010, ligne 6 = rang 1)

| Col. | Formule |
|---|---|
| B4 | `=Parameter!$C$18&"  ·  "&Parameter!$E$18&"   ·   Budget-Rest "&ROUND('Los 010'!$G$6*100,1)&" %   ·   "&'Los 010'!$G$7` |
| B | rang 1…17 (constante) |
| P | `=MATCH(SMALL('Los 010'!$X$11:$X$27,1),'Los 010'!$X$11:$X$27,0)` (2e argument de SMALL = rang) |
| C / D / E / F / G / H / I / J / K / L / M | `=INDEX('Los 010'!$B$11:$B$27,$P6)` avec respectivement les colonnes B, C, M, N, K, T, U, V, R, W, S de la feuille Los |
| N | `=IF(OR(ISNUMBER(SEARCH("ALARM",F6)),ISNUMBER(SEARCH("ERSCHÖPFT",F6))),IF(M6>0,"NT läuft – nachfassen","➜ NT jetzt beantragen"),IF(L6>0,"Prognose: NT einplanen",IF(ISNUMBER(SEARCH("ACHTUNG",F6)),"beobachten","–")))` |

### 9.8 NT-Antrag

| Cellule | Formule |
|---|---|
| N4 | `=IFERROR(MATCH($C$4,Parameter!$C$18:$C$21,0),1)` |
| C6 / C7 / C8 | `=Parameter!$D$12` / `$D$13` / `$D$14` |
| C9 … C12 | `=INDEX(Parameter!$D$18:$D$21,$N$4)` (colonnes D, E, F, G) |
| M7 | `=TODAY()` |
| M8 … M11 | `=CHOOSE($N$4,'Los 010'!$G$4,'Los 011'!$G$4,'Los 012'!$G$4,'Los 013'!$G$4)` (G4, G5, G6, G7) |
| M12 | `=M8+M33` |
| B14 | `="Mengenermittlung Nachtrag · "&$C$4` |
| B16 / C16 | `=LV!B8` / `=LV!C8` |
| D16 … I16 | `=CHOOSE($N$4,'Los 010'!$D$11,'Los 011'!$D$11,'Los 012'!$D$11,'Los 013'!$D$11)` (colonnes D, G, I, K, M, N) |
| J16 | `=MAX(CHOOSE($N$4,'Los 010'!$R$11,…),CHOOSE($N$4,'Los 010'!$W$11,…))` |
| L16 | `=IF(K16<>"",K16,J16)` |
| M16 | `=D16*L16` |
| M33 / M34 / M35 | `=SUM(M16:M32)` / `=M33*Parameter!$D$7` / `=M33+M34` |

### 9.9 Cockpit

| Cellule | Formule |
|---|---|
| D3 | `=Parameter!$D$12&" · "&Parameter!$D$14&" · Vergabe "&Parameter!$D$13&" · Zeitraum "&<Beginn TT.MM.JJJJ>&" – "&<Ende TT.MM.JJJJ>&" · Beträge netto"` |
| I10 (tuile Los 010 ; T10, AE10, AS10) | `=IF('Los 010'!$K$4>0,'Los 010'!$K$4&IF('Los 010'!$K$4=1," Alarm"," Alarme"),IF('Los 010'!$K$5>0,"Achtung","OK"))` |
| B11 | `=Parameter!$E$18` |
| B12 | `='Los 010'!$G$6` |
| B13 | `=REPT("█",ROUND(MAX(0,MIN(1,'Los 010'!$G$6))*80,0))` |
| B14 | `=FIXED('Los 010'!$G$5,0)&" € von "&FIXED('Los 010'!$G$4,0)&" €"` |
| I14 | `="Alarme: "&'Los 010'!$K$4` |
| B21 / H21 / Q21 / AD21 / AO21 | `=('Los 010'!$G$4+'Los 011'!$G$4+'Los 012'!$G$4+'Los 013'!$G$4)` (resp. G8, G5, I5, K4) |
| X21 | `=IF(ΣG4=0,0,ΣG5/ΣG4)` |
| H22 | `=FIXED(ΣI4,0)&" bezahlte LN"` |
| Q22 | `="nach offenen RE: "&FIXED(ΣI6,0)&" €"` |
| X22 | `="Status gesamt: "&IF(X21<=0,"Erschöpft",IF(X21<=Parameter!$D$5,"Alarm",IF(X21<=Parameter!$D$6,"Achtung","OK")))` (le classeur répète l'expression de X21 en entier) |
| AD22 | `=FIXED(ΣM6,0)&" Rechnung(en) gestellt, nicht bezahlt"` |
| AO22 | `="in "&(('Los 010'!$K$4>0)+('Los 011'!$K$4>0)+('Los 012'!$K$4>0)+('Los 013'!$K$4>0))&" Los(en) · NT-Vorschlag "&FIXED(ΣK6,0)&" €"` |
| AF27 / AK27 / AO27 / AR27 / AT27 | `='Los 010'!$G$4` / `$G$8` / `$G$5` / `$G$6` / `$K$4` (Gesamt ligne 35 = sommes) |
| B39 | `="■  "&UPPER(Parameter!$C$18&" · "&Parameter!$E$18)` |
| N39 | `="Projekt "&Parameter!$D$18&" · nur von der <Firma> bezahlte Rechnungen werden abgezogen"` |
| B43 / H43 / Q43 / X43 / AD43 / AO43 | `='Los 010'!$G$4` / `$G$8` / `$G$5` / `$G$6` / `$I$5` / `$K$4` |
| H44 | `=FIXED('Los 010'!$I$4,0)&IF('Los 010'!$I$4=1," bezahlter LN"," bezahlte LN")` |
| X44 | `="Status: "&IF('Los 010'!$G$6<=0,"Erschöpft",IF('Los 010'!$G$6<=Parameter!$D$5,"Alarm",IF('Los 010'!$G$6<=Parameter!$D$6,"Achtung","OK")))` |
| AO44 | `="NT-Vorschlag netto "&FIXED('Los 010'!$K$6,0)&" €"` |
| AX26 (m = 0…12) | `=EDATE(Parameter!$D$8,m)` |
| AY26 | `=SUMIFS('Los 010'!$F$34:$F$333,'Los 010'!$H$34:$H$333,"Bezahlt",'Los 010'!$G$34:$G$333,">="&AX26,'Los 010'!$G$34:$G$333,"<"&EDATE(AX26,1))/(1+Parameter!$D$7)` |
| BC26 | `='Los 010'!$G$4-SUMIFS('Los 010'!$F$34:$F$333,'Los 010'!$H$34:$H$333,"Bezahlt",'Los 010'!$G$34:$G$333,"<"&EDATE(AX26,1))/(1+Parameter!$D$7)` |
| BG26 | `=Parameter!$D$5*'Los 010'!$G$4` |
| BK26 | `=IF('Los 010'!$G$4=0,0,BC26/'Los 010'!$G$4)` |
| BO26 | `=IF(ΣG4=0,0,SUM(BC26:BF26)/ΣG4)` |
| BP26 | `=Parameter!$D$5` |
| AY140 … BE140 | `='Alarm-Zentrale'!$C$6`, `$D$6`, `$E$6`, `$J$6`, `$L$6`, `$M$6`, `$N$6` (OZ, Kurztext, % Rest, Erschöpft, NT-Bedarf, NT beantragt, Handlung) |
| BF140 | `=IF(ISNUMBER(SEARCH("JETZT",BE140)),4,IF(ISNUMBER(SEARCH("nachfassen",BE140)),3,IF(ISNUMBER(SEARCH("einplanen",BE140)),2,0)))` |
| BG140 | `=IF(BF140=0,0,BF140*10+(1-MIN(1,MAX(0,N(BA140))))+ROW()/100000)` |
| AE48 (k = 1…3, lignes 48/50/52) | `=IF(LARGE($BG$140:$BG$156,k)>0,INDEX($AY$140:$AY$156,MATCH(LARGE($BG$140:$BG$156,k),$BG$140:$BG$156,0))&" "&INDEX($AZ$140:$AZ$156,MATCH(…)),IF(k=1,"Keine kritischen Positionen",""))` |
| AS48 | `=IF(LARGE($BG$140:$BG$156,k)>0,CHOOSE(INDEX($BF$140:$BF$156,MATCH(…))-1,"NT einplanen","NT nachfassen","NT beantragen"),IF(k=1,"OK",""))` |
| AE49 | `=IF(LARGE(…,k)>0,"Rest "&FIXED(INDEX($BA…)*100,1)&" %"&IF(INDEX($BF…)=2," · Prognose: Bedarf von "&FIXED(INDEX($BC…),0)&" bis Projektende nicht gedeckt",IF(ISNUMBER(INDEX($BB…))," · voraussichtlich erschöpft am "&<TT.MM.JJJJ>,"")&IF(INDEX($BD…)>0," · NT "&FIXED(INDEX($BD…),0)&" beantragt","")),IF(k=1,"Alle Positionen über der Warn-Schwelle, Prognose gedeckt",""))` |
| AX230 (…AX233) | `=IFERROR(MATCH("RE offen",'Los 010'!$H$34:$H$333,0),0)` |
| AE54 | `=IF($AX$230=0,"Keine offenen Rechnungen","Rechnung "&INDEX('Los 010'!$E$34:$E$333,$AX$230)&" ("&INDEX('Los 010'!$B$34:$B$333,$AX$230)&")")` |
| AS54 | `=IF($AX$230=0,"OK","Zahlung prüfen")` |
| AE55 | `=IF($AX$230=0,"Alle gestellten Rechnungen sind von der <Firma> bezahlt",FIXED(INDEX('Los 010'!$F$34:$F$333,$AX$230),0)&" € brutto"&IF(ISNUMBER(INDEX('Los 010'!$D$34:$D$333,$AX$230))," · LN vom "&<TT.MM.JJJJ>,"")&" · Zahlung der <Firma> ausstehend"&IF('Los 010'!$M$6>1," · +"&('Los 010'!$M$6-1)&" weitere",""))` |

Blocs suivants du Cockpit : Los 011 → lignes +19 (helpers AY160:BG176, AX231), Los 012 → +38 (AY180:BG196, AX232), Los 013 → +57 (AY200:BG216, AX233) ; l'Alarm-Zentrale source avance de 21 lignes par Los (6, 27, 48, 69).

### 9.10 Points d'attention pour la reconstruction

1. Aucune logique VOB/B / BGB / délais : si le module doit les ajouter, c'est une **extension** (nouveaux champs : Anzeige-/Anmeldedatum, Angebotsdatum, Prüfung, Fristen), pas une reproduction.
2. Contrôle doublon facture **global aux 4 Lose** (formule) vs « im selben Los » (texte d'aide).
3. Budget payé = factures TTC / (1 + TVA) ; positions payées = quantités LN : deux bases différentes, d'où le contrôle d'écart à 1 €.
4. Courbe mensuelle calculée avec le budget **actuel** (NT inclus) pour tous les mois passés.
5. NT-Vorschlag ramène le reste absolu à Ziel × ancien total (approximation).
6. Date du NT-Antrag volatile (`TODAY()`).
7. Deux saisies manuelles NT hors registre indépendantes (quantité dans LV, montant dans Parameter K).
8. Statuts testés par sous-chaînes ; conserver les libellés exacts (« Erschöpft – NT », « Alarm – NT beantragen », « Achtung », « OK », « – », « ➜ NT jetzt beantragen », « NT läuft – nachfassen », « Prognose: NT einplanen », « beobachten »).
9. Le compteur « Positionen im Alarm » inclut les positions épuisées.
10. Les statuts « Entwurf » et « Abgelehnt » n'ont aucun effet de calcul.
