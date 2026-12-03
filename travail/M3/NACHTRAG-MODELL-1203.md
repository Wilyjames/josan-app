# NACHTRAG-MODELL-1203 — spécification extraite du classeur « Nachtrag-Tracker »

Source : classeur Excel fourni par le propriétaire (`nt.xlsx`, version interne « nt_v12 »), lu en lecture seule (formules + valeurs en cache).
Date d'analyse : 03.12.2026. Valeurs en cache calculées le 10.11.2026 (cellules « Stand … »).
Consigne du propriétaire : **le calcul des Nachträge et les écrans doivent suivre UNIQUEMENT ce modèle.**

Conventions de ce document : `Los X!G4` = cellule G4 de la feuille « Los X ». « Los » = sous-projet (lot). Tous les montants sont **nets** sauf mention « brutto ». `MwSt` = TVA.

État des données : le classeur est un **gabarit vide** — aucun LN (Leistungsnachweis), aucune facture, aucun Nachtrag saisi. Seuls LV, Parameter et les formules sont renseignés.

---

## 0. Correction importante par rapport aux hypothèses initiales

- `Parameter!D7` n'est **pas** un supplément/majoration : c'est le **taux de TVA (MwSt.) = 19 %**. `(1+Parameter!D7)` sert uniquement à passer de net à brut (et brut → net en divisant).
- Il n'y a **aucun coefficient de majoration** dans le modèle : prix Nachtrag = prix unitaire LV du lot, sans surcharge.
- Les feuilles référencées `LV` et `Parameter` **existent bien** (visibles). Aucune référence cassée (#REF!), aucun classeur externe, aucune feuille masquée, aucune ligne/colonne masquée.

---

## 1. Inventaire des feuilles

11 feuilles, toutes visibles, dans cet ordre :

| # | Feuille | Rôle |
|---|---|---|
| 1 | Cockpit | Tableau de bord : 4 lots en tuiles, vue globale, courbes, « Handlungsbedarf » par lot |
| 2 | Alarm-Zentrale | Liste de priorité par lot (17 positions triées par % reste croissant) + action recommandée |
| 3 | Nachträge | Registre des Nachträge (1 ligne = 1 Nachtrag × 1 position) + synthèse par lot |
| 4 | NT-Antrag | Formulaire imprimable « Mengenermittlung Nachtrag » pour un lot choisi |
| 5–8 | Los 010, Los 011, Los 012, Los 013 | Une feuille par lot : KPI, tableau des 17 positions, saisie LN + factures (300 lignes) |
| 9 | LV | Leistungsverzeichnis : prix et quantités LV par lot + matrice d'aide prix (Los × Position) |
| 10 | Parameter | Seuils, TVA, dates projet, données d'attribution, lots & budgets |
| 11 | Anleitung | Mode d'emploi (8 étapes + légende) |

Noms définis : seulement `_FilterDatabase` (autofiltre `Nachträge!B13:O213`) et `Print_Area` (`'NT-Antrag'!A1:M41`).
Volets figés : Nachträge C14, Los 0xx C4, LV D8.
Chaque feuille porte en ligne 3 une barre de navigation (liens internes vers toutes les feuilles) et une cellule « Stand JJ.MM.AAAA » = `TODAY()` formaté.
Légende commune : cellules blanches encadrées = saisie ; cellules grises = calculées (ne pas écraser).

### 1.1 Parameter

| Cellule | Libellé | Valeur actuelle | Sens |
|---|---|---|---|
| D5 | Alarm-Schwelle (Rest ≤) | 0,25 | Reste ≤ 25 % → ALARME : demander un Nachtrag (exigence) |
| D6 | Warn-Schwelle (Rest ≤) | 0,40 | Pré-alerte « Achtung » (hypothèse, modifiable) |
| D7 | MwSt.-Satz | 0,19 | TVA 19 % |
| D8 | Projektbeginn (Monatsübersicht) | 01.12.2026 | 1er mois de l'aperçu mensuel du Cockpit et base du calcul « mois depuis début » |
| D9 | NT-Vorschlag: Ziel-Rest | 0,50 | Quantité NT proposée pour ramener le reste à 50 % |
| D10 | Projektende (Prognose) | 31.12.2027 | Horizon de projection du besoin |
| D12 | Auftraggeber | DB InfraGo | |
| D13 | Vergabe-Nr. | 26FEI88159 | |
| D14 | Maßnahme | SbaD uPVA - FFM und Offenbach | |

Tableau des lots (lignes 18–21, en-têtes ligne 17) :

| Col | En-tête | Type | Formule / valeur |
|---|---|---|---|
| C | Los | saisie | Los 010 / 011 / 012 / 013 (clé de lot partout) |
| D | Projekt-Nr. | saisie | G011513010 / …011 / …012 / …013 |
| E | Projekt | saisie | BS FFM uPVA Mühlberg / BS OFFM uPVA Kaiserlei / BS OFF uPVA Ledermuseum / BS OFF uPVA Marktplatz |
| F | Bestell-Nr. | saisie | « x » (placeholder) |
| G | Zeitraum | saisie (texte) | « 01.12.2026 - 31.12.2027 » |
| H | LV netto | calcul | `SUMPRODUCT(LV prix du lot, LV Menge LV du lot)` = 732 600 € par lot |
| I | LV brutto | calcul | `H × (1+D7)` = 871 794 € |
| J | Budget netto (DB) | saisie avec défaut | défaut `=H` ; commentaire : « à écraser par le budget net commandé par la DB » |
| K | NT genehmigt netto (manuell) | saisie | 0 ; commentaire : « uniquement pour des NT absents du registre Nachträge » |
| L | Budget gesamt netto | calcul | `J + K + Σ Nachträge!M (Betrag genehmigt netto) où Nachträge!B = Los` |
| M | Farbe | — | vide (couleurs de lot codées en dur dans les formats conditionnels) |

Couleurs de lot (format conditionnel Nachträge!B) : Los 010 #0157A2, Los 011 #2B7A78, Los 012 #8A6D1D, Los 013 #6B4C9A.

### 1.2 LV

- En-têtes de bloc ligne 6 (fusions D6:F6, G6:I6, J6:L6, M6:O6) : `Parameter!C1x & " · " & Parameter!E1x`.
- Ligne 7 en-têtes ; lignes 8–24 = 17 positions.

| Col | En-tête | Type |
|---|---|---|
| B | Position | saisie (clé, ex. « 01.01.0010. » — avec point final) |
| C | Kurztext | saisie (l'unité est en préfixe entre crochets) |
| D / G / J / M | Preis € (Los 010/011/012/013) | saisie |
| E / H / K / N | Menge LV (Los 010/011/012/013) | saisie |
| F / I / L / O | Menge NT genehmigt (Los 010/011/012/013) | **saisie, valeur 0** (non liée au registre — voir écarts) |

Matrice d'aide « Hilfstabelle · Preise je Los (für den LN-Wert) » lignes 28–32 :
- C29:C32 = noms de lot (`=Parameter!C18..C21`) ; D28:T28 = clés position (constantes, même ordre que B8:B24) ;
- D29:T32 = prix (`=D8..D24` pour Los 010, `=G8..` Los 011, `=J8..` Los 012, `=M8..` Los 013) — matrice transposée 4 × 17.

### 1.3 Los 010 … Los 013 (structure identique ; seules changent la ligne Parameter 18/19/20/21, la colonne LV et la ligne de matrice LV 29/30/31/32)

En-tête :
- B1 = `Los & " · " & Projekt` ; B2 = « Projekt <Nr> · Vergabe <Nr> · Zeitraum <G1x> · Beträge netto · Abzug erst nach Zahlung der DB » ; R1 = lien « ＋ Neuen LN erfassen » vers la 1re ligne de saisie libre (`B(34+COUNTA(B34:B333))`) ; P1 lien Cockpit.

Bloc KPI (lignes 4–8) — libellé → cellule :

| Libellé | Cellule | Formule |
|---|---|---|
| REST-BUDGET (grand %) | C5 (fusion C5:D6) | `=G6` |
| barre | C7 | `REPT("█", ROUND(clamp(G6,0,1)×86,0))` |
| texte | C8 | `FIXED(G5,0) € von FIXED(G4,0) € netto` |
| BUDGET NETTO | G4 | `=Parameter!L1x` (Budget gesamt netto) |
| REST NETTO | G5 | `G4 − G8` |
| % REST | G6 | `IF(G4=0, 0, G5/G4)` |
| BUDGET-STATUS | G7 | statut budget (voir §2.6) |
| BEZAHLT VON DB NETTO | G8 | `Σ F (Rechnung brutto) des lignes Status="Bezahlt" / (1+D7)` |
| LN BEZAHLT | I4 | nombre de lignes Status="Bezahlt" |
| RE OFFEN NETTO | I5 | `Σ F des lignes Status="RE offen" / (1+D7)` |
| REST N. OFF. RE | I6 | `G5 − I5` |
| POS. ALARM | K4 | nb positions dont N contient « ALARM » + nb contenant « ERSCHÖPFT » (rouge si > 0) |
| POS. ACHTUNG | K5 | nb positions dont N contient « ACHTUNG » |
| NT-VORSCHLAG (€) | K6 | `SUMPRODUCT(D11:D27, R11:R27)` (prix × quantité proposée au seuil) |
| LETZTER BEZ. LN | M4 | voir §2.7 |
| MONATE AB START | M5 | voir §2.7 |
| RE OFFEN (ANZ.) | M6 | nombre de lignes Status="RE offen" |

Tableau des positions (en-têtes ligne 10, lignes 11–27 = 17 positions, ligne 28 = SUMME) :

| Col | En-tête | Type | Formule (ligne r, position p) |
|---|---|---|---|
| B | Position | calc | `=LV!B(r−3)` |
| C | Kurztext | calc | `=LV!C(r−3)` |
| D | Preis € | calc | prix LV du lot |
| E | Menge LV | calc | quantité LV du lot |
| F | Menge NT | calc | `LV!MengeNTgenehmigt(lot) + Σ Nachträge!K (Menge genehmigt) où Los=lot ∧ Position=B ∧ Status="Genehmigt"` |
| G | Menge gesamt | calc | `E + F` |
| H | Betrag gesamt netto | calc | `D × G` |
| I | Menge bezahlt | calc | `Σ (colonne quantité de la position dans la saisie K..AA) des lignes Status="Bezahlt"` (I11↔K, I12↔L … I27↔AA) |
| J | Betrag bezahlt netto | calc | `D × I` |
| K | Rest Menge | calc | `G − I` |
| L | Rest Betrag netto | calc | `D × K` |
| M | % Rest | calc | `IF(G=0, 0, K/G)` |
| N | Status | calc | statut position (§2.6) |
| O | Menge in offenen RE | calc | même somme que I mais Status="RE offen" |
| P | Rest nach offenen RE | calc | `K − O` |
| Q | Ø Menge je bez. LN | calc | `IF(I4=0, 0, I / I4)` |
| R | NT-Vorschlag Menge | calc | §2.8 (rouge si > 0) |
| S | NT beantragt (offen) | calc | `Σ Nachträge!G (Menge beantragt) où Los ∧ Position ∧ Status="Beantragt"` |
| T | Ø Verbrauch / Monat | calc | `IF(M5>0, I / M5, 0)` |
| U | Reichweite (Monate) | calc | `IF(T>0, K / T, "–")` |
| V | Erschöpft voraussichtl. | calc | `IF(T>0, M4 + U × 30,4375, "–")` (date) |
| W | NT-Bedarf bis Projektende | calc | §2.8 (ocre si > 0) |
| X | (clé de tri, non titrée) | calc | `M + ROW()/1 000 000` (départage) |

Ligne 28 « SUMME » : H28, J28, L28 = sommes ; M28 = `IF(H28=0,0,L28/H28)` ; N28 = statut (même règle sur M28/H28).

Saisie « Erfassung · Leistungsnachweis + Rechnung » (en-têtes ligne 33, lignes 34–333 = 300 LN) :

| Col | En-tête | Type | Validation |
|---|---|---|---|
| B | LN-Nr. | saisie | — |
| C | Leistungszeitraum / Bemerkung | saisie | — |
| D | LN-Datum | saisie | date > 01.01.2000 |
| E | Rechnungs-Nr. | saisie | — |
| F | Rechnung brutto | saisie | décimal ≥ 0 |
| G | Bezahlt von DB am | saisie | date > 01.01.2000 |
| H | Status | calc | §2.5 |
| I | LN-Wert brutto | calc | `IF(H="", "", SUMPRODUCT(K:AA, LV!D2x:T2x du lot) × (1+D7))` |
| J | Abweichung RE – LN | calc | `IF(H="" OR N(F)=0, "", F − I)` ; ocre si |J| > 1 € |
| K … AA | 17 colonnes quantité, une par position (en-tête = clé position ; commentaire = clé + Kurztext) | saisie | décimal ≥ 0 |

### 1.4 Nachträge

- Synthèse par lot (en-têtes ligne 5, lignes 6–9) :

| Col | En-tête | Formule |
|---|---|---|
| B | Los | `=Parameter!C18..C21` |
| C | beantragt offen (Anz.) | COUNTIFS(Los, Status="Beantragt") |
| D | genehmigt (Anz.) | COUNTIFS(Los, Status="Genehmigt") |
| E | Projekt | `=Parameter!E1x` |
| F | abgelehnt (Anz.) | COUNTIFS(Los, Status="Abgelehnt") |
| H | Beantragt offen netto | SUMIFS(H, Los, Status="Beantragt") |
| M | Genehmigt netto | SUMIFS(M, Los) (M vaut déjà 0 hors « Genehmigt ») |
| N | Genehmigt brutto | `M × (1+D7)` |

- Texte d'aide B11 : « Status Genehmigt + Menge genehmigt → Menge der Position UND Budget des Loses steigen automatisch. Status Beantragt → erscheint in der Alarm-Zentrale als ‹NT läuft›. Beispiel : Los 010 · NT-01 · 01.01.0010. · 3.000 · 15.03.2027 · Beantragt ».
- Registre (en-têtes ligne 13, lignes 14–213 = 200 lignes, autofiltre B13:O213) :

| Col | En-tête | Type | Validation / formule |
|---|---|---|---|
| B | Los | saisie | liste = `Parameter!C18:C21` |
| C | NT-Nr. | saisie (texte libre, ex. « NT-01 ») | — |
| D | Position | saisie | liste = `LV!B8:B24` |
| E | Kurztext | calc | `IF(D="","", IFERROR(INDEX(LV!C8:C24, MATCH(D, LV!B8:B24, 0)), "?"))` |
| F | Preis € | calc | `IF(B="" OR D="", "", IFERROR(INDEX(LV!D29:T32, MATCH(B, LV!C29:C32,0), MATCH(D, LV!B8:B24,0)), 0))` |
| G | Menge beantragt | saisie | décimal ≥ 0 |
| H | Betrag beantragt netto | calc | `IF(F="", "", F × N(G))` |
| I | beantragt am | saisie | date > 01.01.2000 (non utilisée dans les calculs) |
| J | Status | saisie | liste : **Entwurf, Beantragt, Genehmigt, Abgelehnt** |
| K | Menge genehmigt | saisie | décimal ≥ 0 ; **rouge si J="Genehmigt" et K vide** |
| L | genehmigt am | saisie | date > 01.01.2000 (non utilisée dans les calculs) |
| M | Betrag genehmigt netto | calc | `IF(J="Genehmigt" AND ISNUMBER(F), F × N(K), 0)` |
| N | Budget-Wirkung brutto | calc | `M × (1+D7)` |
| O | Bemerkung | saisie | — |

Couleurs statut (J) : Entwurf gris (#E5E7EB/#4B5563), Beantragt ocre (#FBF1DC/#7A5300), Genehmigt vert (#E6F4EC/#1E6B43), Abgelehnt rouge (#C53030/blanc).

### 1.5 NT-Antrag (formulaire, zone d'impression A1:M41)

- C4 : choix du lot (liste `Parameter!C18:C21`, obligatoire) ; N4 = index du lot `IFERROR(MATCH(C4, Parameter!C18:C21, 0), 1)` (défaut Los 010).
- En-tête gauche : Auftraggeber C6 (=D12), Vergabe-Nr. C7 (=D13), Maßnahme C8 (=D14), Projekt-Nr. C9, Projekt C10, Bestell-Nr. C11, Zeitraum C12 (INDEX sur Parameter D/E/F/G 18:21).
- En-tête droit : Nachtrag-Nr. M6 (**saisie libre**), Datum M7 = TODAY(), Budget bisher netto M8 (= Los!G4), Rest Budget netto M9 (=G5), % Rest Budget M10 (=G6), Budget-Status M11 (=G7), Budget neu (mit NT) netto M12 = `M8 + M33`.
- Tableau « Mengenermittlung Nachtrag · <Los> » (en-têtes ligne 15, lignes 16–32 = 17 positions) :

| Col | En-tête | Formule |
|---|---|---|
| B, C | Position, Kurztext | `=LV!B, LV!C` |
| D | Preis € | Los!D |
| E | Menge gesamt (LV + NT) | Los!G |
| F | Menge bezahlt | Los!I |
| G | Rest Menge | Los!K |
| H | % Rest | Los!M (rouge ≤ D5, ocre ≤ D6) |
| I | Status | Los!N |
| J | Vorschlag Menge | `MAX(Los!R, Los!W)` |
| K | Menge NT (Eingabe) | **saisie** (prioritaire sur J ; à vider en cas de changement de lot) |
| L | Menge NT Antrag | `IF(K<>"", K, J)` |
| M | Betrag NT netto | `D × L` |

- Totaux : M33 NACHTRAG NETTO = Σ M16:M32 ; M34 MwSt. = M33 × D7 ; M35 NACHTRAG BRUTTO = M33 + M34.
- Note B34 : « Vorschlag = größerer Wert aus Schwellen-Vorschlag (Rest wieder auf Ziel-Anteil) und Prognose-Bedarf bis Projektende. »
- Bloc signature ligne 40 : « Ort, Datum » · « Auftragnehmer (Josan GmbH) » · « Auftraggeber ».
- Le formulaire **n'écrit rien** dans le registre Nachträge : le report est manuel (étape 6 de l'Anleitung).

### 1.6 Alarm-Zentrale

4 blocs identiques (Los 010 : titre B4, en-têtes ligne 5, lignes 6–22 ; Los 011 : B25 / 26 / 27–43 ; Los 012 : B46 / 47 / 48–64 ; Los 013 : B67 / 68 / 69–85).
Titre de bloc : `Los · Projekt · Budget-Rest ROUND(G6×100,1) % · G7`.

| Col | En-tête | Source (Los!col de la position classée) |
|---|---|---|
| B | Rang | 1…17 (constante) |
| C | Position | B |
| D | Kurztext | C |
| E | % Rest | M (rouge ≤ D5, ocre ≤ D6) |
| F | Status | N |
| G | Rest Menge | K |
| H | Ø Verbrauch / Monat | T |
| I | Reichweite (Monate) | U |
| J | Erschöpft voraussichtl. | V (mis en évidence si date < Projektende D10) |
| K | NT-Vorschlag (Schwelle) | R (rouge si > 0) |
| L | NT-Bedarf bis Projektende | W (rouge si > 0) |
| M | NT beantragt (offen) | S |
| N | Handlung | §3.3 (rouge si contient « JETZT ») |
| P | (aide) index | `MATCH(SMALL(Los!X11:X27, rang), Los!X11:X27, 0)` |

Liens : J1 Cockpit, L1 Nachträge, N1 NT-Antrag.

### 1.7 Cockpit — voir §4. Zone d'aide masquée visuellement (colonnes AX–BP, lignes 26–38 et 140–233).

### 1.8 Anleitung (résumé)
1 LN + facture : saisir dans la feuille du lot (LN-Nr., LN-Datum, Rechnungs-Nr., Rechnung brutto, quantités). 2 Paiement DB : date « Bezahlt von DB am » ; **ce n'est qu'alors que positions et budget diminuent**. 3 Lire le Cockpit. 4 Alarm-Zentrale. 5 NT-Antrag. 6 Saisir le Nachtrag (Status « Beantragt ») → Alarm-Zentrale « NT läuft – nachfassen ». 7 « Genehmigt » + Menge genehmigt → position et budget augmentent, l'alarme disparaît. 8 Seuils & budget dans Parameter.
Contrôles : « ⚠ Doppelt » = même Rechnungs-Nr. ou même LN-Nr. (non comptée) ; écart RE–LN orange = facture ≠ valeur LN. Prognose : Ø consommation/mois = quantité payée ÷ mois depuis le début du projet (jusqu'au dernier LN payé).

---

## 2. Algorithme de calcul complet (pseudo-code)

Notation : `L` ∈ {Los 010, 011, 012, 013}, `p` ∈ 17 positions LV, `MWST = Parameter.D7 = 0,19`, `ALARM = D5 = 0,25`, `WARN = D6 = 0,40`, `ZIEL = D9 = 0,50`, `START = D8`, `ENDE = D10`, `MOIS = 30,4375` jours.

### 2.1 Référentiel prix (LV)
```
prix(L, p)      = LV.prix[L][p]                 # matrice 4 lots × 17 positions (aujourd'hui identique pour les 4 lots)
mengeLV(L, p)   = LV.mengeLV[L][p]
mengeNT_LV(L,p) = LV.mengeNTgenehmigt[L][p]     # saisie manuelle, actuellement 0
kurztext(p)     = LV.kurztext[p]
LV_netto(L)     = Σ_p prix(L,p) × mengeLV(L,p)  # 732 600 € par lot
LV_brutto(L)    = LV_netto(L) × (1+MWST)        # 871 794 €
```

### 2.2 Ligne du registre Nachträge (n)
```
kurztext_n = (pos vide) ? "" : (pos ∈ LV ? kurztext(pos) : "?")
ep_n       = (los vide ou pos vide) ? "" : (los,pos trouvés ? prix(los,pos) : 0)     # IFERROR → 0
betrag_beantragt_n = (ep_n == "") ? "" : ep_n × num(menge_beantragt)                 # num(x) = x si nombre sinon 0
betrag_genehmigt_n = (status == "Genehmigt" et ep_n est un nombre) ? ep_n × num(menge_genehmigt) : 0
budgetwirkung_brutto_n = betrag_genehmigt_n × (1+MWST)
```
Aucun arrondi. Aucune majoration. Prix toujours relu dans le LV (pas figé au moment de la demande).

### 2.3 Budget du lot
```
budget_DB(L)      = Parameter.J (défaut = LV_netto(L), à remplacer par le budget commandé)
NT_manuel(L)      = Parameter.K (NT approuvés hors registre)
budget_gesamt(L)  = budget_DB(L) + NT_manuel(L) + Σ_{n: los=L} betrag_genehmigt_n
```

### 2.4 Quantités par position
```
mengeNT(L,p)     = mengeNT_LV(L,p) + Σ_{n: los=L, pos=p, status="Genehmigt"} menge_genehmigt_n
menge_gesamt     = mengeLV + mengeNT
betrag_gesamt    = prix × menge_gesamt
menge_bezahlt    = Σ_{LN de L avec statutLN="Bezahlt"} qte_LN[p]
betrag_bezahlt   = prix × menge_bezahlt
rest_menge       = menge_gesamt − menge_bezahlt
rest_betrag      = prix × rest_menge
pct_rest         = (menge_gesamt == 0) ? 0 : rest_menge / menge_gesamt
menge_offeneRE   = Σ_{LN statutLN="RE offen"} qte_LN[p]
rest_nach_offRE  = rest_menge − menge_offeneRE
avg_par_LN       = (nb_LN_bezahlt == 0) ? 0 : menge_bezahlt / nb_LN_bezahlt
NT_beantragt_off = Σ_{n: los=L, pos=p, status="Beantragt"} menge_beantragt_n
```

### 2.5 Statut d'une ligne LN (feuille du lot, colonne H) — ordre de priorité
```
si toutes les cellules B..G et K..AA sont vides            → ""          (ligne ignorée)
sinon si LN-Nr vide                                         → "LN fehlt"
sinon si LN-Nr apparaît >1 fois dans CE lot
     ou (Rechnungs-Nr non vide et apparaît >1 fois sur l'ENSEMBLE des 4 lots) → "⚠ Doppelt"
sinon si Rechnungs-Nr vide ou num(Rechnung brutto) ≤ 0      → "RE fehlt"
sinon si "Bezahlt von DB am" est une date/nombre            → "Bezahlt"
sinon                                                       → "RE offen"
LN_wert_brutto = (statut == "") ? "" : Σ_p qte[p] × prix(L,p) × (1+MWST)
abweichung     = (statut == "" ou num(RE brutto) == 0) ? "" : RE_brutto − LN_wert_brutto   # alerte si |écart| > 1 €
```
Seules les lignes « Bezahlt » réduisent quantités et budget ; seules les « RE offen » alimentent les montants/quantités « offen ». « LN fehlt », « RE fehlt », « ⚠ Doppelt » ne comptent nulle part (toutes les occurrences d'un doublon sont exclues, y compris la première).

### 2.6 Agrégats du lot et statuts
```
bezahlt_netto(L)  = Σ_{LN Bezahlt} RE_brutto / (1+MWST)       # basé sur la FACTURE, pas sur la valeur LN
rest_netto(L)     = budget_gesamt(L) − bezahlt_netto(L)
pct_rest_budget   = (budget_gesamt == 0) ? 0 : rest_netto / budget_gesamt
RE_offen_netto    = Σ_{LN RE offen} RE_brutto / (1+MWST)
rest_nach_offRE   = rest_netto − RE_offen_netto
nb_LN_bezahlt, nb_RE_offen = comptages de statut
nb_pos_alarm      = #positions dont statut contient "ALARM" + # contenant "ERSCHÖPFT"
nb_pos_achtung    = #positions dont statut contient "ACHTUNG"
NT_vorschlag_EUR  = Σ_p prix × NT_vorschlag_menge(p)            # seuil uniquement (pas la prévision)

statut(x, base) :                      # x = pct ; base = budget (G4) ou menge_gesamt (G) ou H28
    si base ≤ 0     → "–"
    si x ≤ 0        → "Erschöpft – NT"
    si x ≤ ALARM    → "Alarm – NT beantragen"
    si x ≤ WARN     → "Achtung"
    sinon           → "OK"
```
Statut budget (G7) = statut(pct_rest_budget, budget_gesamt). Statut position (N) = statut(pct_rest, menge_gesamt). Statut SUMME (N28) = statut(L28/H28, H28).
Variante Cockpit (X44 etc., X22 global) : mêmes seuils, libellés courts « Erschöpft / Alarm / Achtung / OK », sans le cas « – ».
Comparaisons insensibles à la casse (SEARCH/COUNTIF) : « ALARM » trouve « Alarm – NT beantragen ».

### 2.7 Prévision (rythme de consommation)
```
dernier_LN_payé(L) = si nb_LN_bezahlt == 0 : 0
                     sinon si max(LN-Datum des LN Bezahlt) > 0 : ce max
                     sinon max(date de paiement des LN Bezahlt)
mois_depuis_start  = (dernier_LN_payé == 0) ? 0 : max(1, (dernier_LN_payé − START) / 30,4375)
conso_mois(p)      = (mois_depuis_start > 0) ? menge_bezahlt / mois_depuis_start : 0
reichweite(p)      = (conso_mois > 0) ? rest_menge / conso_mois : "–"            # en mois
erschoepft_am(p)   = (conso_mois > 0) ? dernier_LN_payé + reichweite × 30,4375 : "–"   # date ; à partir du dernier LN payé, PAS d'aujourd'hui
```

### 2.8 Proposition de quantité Nachtrag
```
NT_vorschlag_menge(p) = (statut position contient "ALARM" ou "ERSCHÖPFT")
                        ? max(0, ROUNDUP(menge_gesamt × ZIEL − rest_menge, 0)) : 0   # ramener le reste à 50 %
NT_bedarf_ende(p)     = (conso_mois > 0)
                        ? max(0, ROUNDUP(conso_mois × max(0, (ENDE − dernier_LN_payé)/30,4375) − rest_menge, 0)) : 0
Vorschlag NT-Antrag(p) = max(NT_vorschlag_menge, NT_bedarf_ende)
Menge NT Antrag(p)     = saisie_utilisateur(p) si renseignée sinon Vorschlag
Betrag NT netto(p)     = prix × Menge NT Antrag
NACHTRAG NETTO = Σ ; MwSt = NETTO × 0,19 ; BRUTTO = NETTO + MwSt
Budget neu = budget_gesamt + NACHTRAG NETTO
```
ROUNDUP(…,0) = arrondi à l'entier supérieur (vers +∞ pour les positifs).

### 2.9 Agrégations
- **Par lot** : tout ce qui précède (budgets, payé, reste, %, compteurs, NT).
- **Par statut Nachtrag** (Nachträge B6:N9) : nb Beantragt, nb Genehmigt, nb Abgelehnt, montant Beantragt (net), montant Genehmigt (net, brut). « Entwurf » n'est ni compté ni sommé.
- **Global (4 lots)** : sommes simples de budget, payé, reste, RE offen, alarmes, NT-Vorschlag €, LN payés, RE offen (nb), reste après RE ouvertes ; % global = Σ reste / Σ budget ; nombre de lots en alarme = #lots avec nb_pos_alarm > 0.
- **Par période (mois)**, 13 mois m = EDATE(START, 0..12) (déc. 2026 → déc. 2027) :
```
bezahlt_im_monat(L,m) = Σ_{LN Bezahlt, date paiement ∈ [m, m+1 mois)} RE_brutto / (1+MWST)
rest_fin_mois(L,m)    = budget_gesamt(L) − Σ_{LN Bezahlt, date paiement < m+1 mois} RE_brutto / (1+MWST)
pct_rest(L,m)         = (budget == 0) ? 0 : rest_fin_mois / budget
pct_rest_global(m)    = Σ_L rest_fin_mois / Σ_L budget
ligne_alarme(L)       = ALARM × budget_gesamt(L) ; ligne_alarme_% = ALARM
```
Le mois de rattachement est la **date de paiement DB**, pas la date du LN. Le budget utilisé est le budget actuel (NT ultérieurs inclus rétroactivement).

### 2.10 Arrondis, formats, erreurs
- Aucun arrondi des montants (calcul plein). Arrondis : ROUNDUP entier des quantités proposées ; affichage FIXED(…,0) pour les €, %, 1 décimale (ROUND(×100,1) / FIXED(×100,1)).
- Gestion d'erreur : Kurztext introuvable → « ? » ; prix introuvable → 0 ; divisions protégées (dénominateur 0 → 0) ; prévision sans consommation → « – » ; NT-Antrag lot inconnu → lot 1 ; Cockpit facture ouverte introuvable → 0 (« Keine offenen Rechnungen »).
- `N(x)` : texte/vide traité comme 0.

---

## 3. Modèle de statuts / workflow

### 3.1 Statut Nachtrag (liste de validation Nachträge!J14:J213)
`Entwurf → Beantragt → Genehmigt | Abgelehnt`

| Statut | Effet sur les calculs |
|---|---|
| Entwurf | aucun |
| Beantragt | compté « beantragt offen » ; montant H dans « Beantragt offen netto » ; quantité G dans `NT beantragt (offen)` de la position → Alarm-Zentrale « NT läuft – nachfassen » |
| Genehmigt | quantité K ajoutée à Menge NT de la position (→ Menge gesamt, reste, % reste ↑) ; montant M ajouté au budget du lot (Parameter L) ; compté « genehmigt » |
| Abgelehnt | compté « abgelehnt » uniquement |

Aucune transition n'est contrôlée (choix libre dans la liste). Les dates « beantragt am » / « genehmigt am » sont saisies mais **non exploitées** (pas de vieillissement ni d'échéance sur les Nachträge).

### 3.2 Statut LN/facture (calculé) : `"" | LN fehlt | ⚠ Doppelt | RE fehlt | RE offen | Bezahlt` (cf. §2.5). Couleurs : Bezahlt vert, RE offen ocre, LN fehlt/RE fehlt/⚠ Doppelt rouge clair.

### 3.3 Règles d'alarme (Alarm-Zentrale et feuilles Los)

Statut de position (N) : seuils §2.6 — Erschöpft (reste ≤ 0, rouge foncé #7F1D1D), Alarm (reste ≤ 25 %, rouge #C53030), Achtung (≤ 40 %, ocre), OK (vert).

Colonne « Handlung » (exactement) :
```
si statut contient "ALARM" ou "ERSCHÖPFT" :
     si NT beantragt (offen) > 0  → "NT läuft – nachfassen"
     sinon                        → "➜ NT jetzt beantragen"
sinon si NT-Bedarf bis Projektende > 0 → "Prognose: NT einplanen"
sinon si statut contient "ACHTUNG"     → "beobachten"
sinon                                   → "–"
```
Autres signaux visuels :
- % Rest ≤ 25 % rouge, ≤ 40 % ocre (Alarm-Zentrale E, NT-Antrag H, Los M, Cockpit tuiles).
- « Erschöpft voraussichtl. » mis en évidence si date < Projektende (31.12.2027).
- NT-Vorschlag > 0 et NT-Bedarf > 0 : rouge (Alarm-Zentrale), R rouge / W ocre (Los).
- POS. ALARM > 0 : rouge.
- Écart facture – LN > 1 € : ocre.
- Nachträge : Genehmigt sans Menge genehmigt → rouge.
Ordre d'affichage : par lot, positions triées par % reste croissant (égalité → ordre LV). Pas de seuil d'âge sur les factures ouvertes (seulement « Zahlung prüfen » tant qu'une RE est ouverte).

---

## 4. Cockpit (définit les écrans cibles)

Ordre des sections (de haut en bas) :

**4.0 En-tête** — D2 « Nachtrag-Tracker · Cockpit » ; D3 « Auftraggeber · Maßnahme · Vergabe … · Zeitraum START – ENDE · Beträge netto » ; AS2 « Stand » ; AD2 « LOSE » + liens Los 010…013 ; ligne 5 navigation (Cockpit, 4 lots, Alarm-Zentrale, Nachträge, NT-Antrag, LV & Parameter). Logo (image).

**4.1 « LOSE IM ÜBERBLICK »** (ligne 7, sous-titre « Jedes Los wird getrennt geführt · Beträge netto wie in der Mengenermittlung ») — 4 tuiles côte à côte (colonnes B, M, X, AI) :
- titre « ■ Los 0xx » (lien vers la feuille) + nom de projet ;
- pastille d'état (I10/T10/AE10/AS10) : `nb_pos_alarm>0 ? "<n> Alarm(e)" : (nb_pos_achtung>0 ? "Achtung" : "OK")` — rouge / ocre / vert ;
- grand « Rest-Budget » % = pct_rest_budget (rouge si ≤ 25 %) ;
- barre `█` sur 80 caractères proportionnelle au % ;
- texte « <reste> € von <budget> € » ; « Alarme: n ».

**4.2 « GESAMT · ALLE 4 LOSE »** (ligne 17 ; « Summe der 4 Lose – zur Gesamtsicht; Steuerung und Alarme bleiben je Los getrennt ») — 6 KPI (libellé ligne 20, valeur 21, sous-texte 22) :

| KPI | Valeur | Sous-texte |
|---|---|---|
| BUDGET NETTO GESAMT | Σ budget_gesamt | « 4 Lose · LV + genehmigte Nachträge » |
| BEZAHLT VON DB | Σ bezahlt_netto | « n bezahlte LN » |
| REST-BUDGET | Σ rest_netto | « nach offenen RE: Σ rest_nach_offRE € » |
| % REST-BUDGET | Σ reste / Σ budget (rouge ≤ 25 %) | « Status gesamt: Erschöpft/Alarm/Achtung/OK » |
| RECHNUNGEN OFFEN | Σ RE_offen_netto | « n Rechnung(en) gestellt, nicht bezahlt » |
| POSITIONEN IM ALARM | Σ nb_pos_alarm | « in k Los(en) · NT-Vorschlag Σ NT_vorschlag_EUR € » |

**4.3 Graphique « Budgetverlauf gesamt · % Rest-Budget je Los »** (ligne 25, « alle 4 Lose in einer Kurve – Alarmgrenze bei 25 % ») : courbes sur 13 mois — Los 010, 011, 012, 013, Gesamt (% reste fin de mois) + « Alarmgrenze 25 % » (pointillé rouge).

**4.4 Tableau « Lose im Vergleich »** (AD25, lignes 27/29/31/33 + Gesamt 35) : colonnes Los (lien) · Budget · Bezahlt · Rest · % Rest (rouge ≤ 25 %) · Alarme.

**4.5 Une section par lot** (Los 010 lignes 39–55, Los 011 58–74, Los 012 77–93, Los 013 96–112), dans l'ordre :
1. Bandeau « ■ LOS 0xx · PROJEKT » (majuscules) + « Projekt <Nr> · nur von der DB bezahlte Rechnungen werden abgezogen » + lien « Erfassung & Positionen öffnen ▸ ».
2. 6 KPI : BUDGET NETTO (G4, « LV + genehmigte Nachträge ») · BEZAHLT VON DB (G8, « n bezahlte(r) LN ») · REST-BUDGET (G5, « nach offenen RE: I6 € ») · % REST-BUDGET (G6, rouge ≤ 25 %, « Status: … ») · RECHNUNGEN OFFEN (I5, « gestellt, noch nicht bezahlt ») · POSITIONEN IM ALARM (K4, « NT-Vorschlag netto K6 € »).
3. Graphique « Budgetverlauf · Los 0xx » : barres « Bezahlt im Monat » (bleu clair) + courbe « Rest-Budget » (bleu #0157A2) + « Alarmgrenze 25 % » (= 25 % × budget, pointillé rouge), 13 mois.
4. Encadré « Handlungsbedarf » (+ lien « Alarm-Zentrale ▸ ») : jusqu'à 3 positions critiques + 1 ligne factures.
   - Pour chaque position (copie de l'Alarm-Zentrale) : `prio = 4 si Handlung contient "JETZT", 3 si "nachfassen", 2 si "einplanen", sinon 0` ; `score = prio×10 + (1 − clamp(%rest,0,1)) + ligne/100000` (si prio>0, sinon 0).
   - Lignes 1–3 = positions de plus grand score > 0 : titre « <Position> <Kurztext> » ; action (pastille) : prio 2 → « NT einplanen » (ocre #B7791F), 3 → « NT nachfassen », 4 → « NT beantragen » (rouges #C53030) ; détail : « Rest x,x % » + (prio=2 ? « · Prognose: Bedarf von <NT-Bedarf> bis Projektende nicht gedeckt » : date prévue ? « · voraussichtlich erschöpft am JJ.MM.AAAA ») + (NT beantragt > 0 ? « · NT <qté> beantragt »).
   - Si aucune : ligne 1 = « Keine kritischen Positionen » / « Alle Positionen über der Warn-Schwelle, Prognose gedeckt » / pastille « OK » (vert #1E6B43).
   - Ligne 4 (factures) : première ligne « RE offen » de la feuille du lot → « Rechnung <Nr> (<LN-Nr>) » / « <montant> € brutto · LN vom JJ.MM.AAAA · Zahlung der DB ausstehend · +n weitere » / pastille « Zahlung prüfen » (bleu #0157A2) ; sinon « Keine offenen Rechnungen » / « Alle gestellten Rechnungen sind von der DB bezahlt » / « OK ».
   - Note : les positions « beobachten » (Achtung sans besoin prévisionnel) n'apparaissent pas dans Handlungsbedarf.

**4.6 Pied** : « Josan-Bahnbetrieb · Rund um die Bahn » ; « Statusfarben: Rot = Alarm · Ocker = Achtung · Grün = OK · alle Beträge netto ».

Palette : rouge alarme #C53030, rouge foncé épuisé #7F1D1D, ocre #FBF1DC/#7A5300, vert #E6F4EC/#1E6B43, bleu #0157A2.

---

## 5. Structure du LV (identique pour les 4 lots)

Clé = n° de position (format « AA.BB.CCCC. », point final inclus). Unité = préfixe du Kurztext. Matrice prix : 4 lots × 17 positions (prix identiques aujourd'hui, mais le modèle permet des prix par lot).

| # | Position | Unité | Kurztext | Prix € | Menge LV (par lot) | Montant net par lot € |
|---|---|---|---|---|---|---|
| 1 | 01.01.0010. | h | Einsatz Sicherungsaufsicht | 26,00 | 13 750 | 357 500,00 |
| 2 | 01.01.0020. | ZSS | Zulage Sicherungsaufsicht, Nebenkosten | 30,00 | 1 375 | 41 250,00 |
| 3 | 01.01.0030. | h | Zulage Sicherungsaufsicht, Nachtarbeit | 4,20 | 4 250 | 17 850,00 |
| 4 | 01.01.0040. | h | Zulage Sicherungsaufsicht, Sonntag | 8,95 | 1 375 | 12 306,25 |
| 5 | 01.01.0050. | h | Zulage Sicherungsaufsicht, gesetzlicher Feiertag | 26,00 | 687,5 | 17 875,00 |
| 6 | 01.02.0010. | h | Einsatz Sicherungspersonal | 25,00 | 8 750 | 218 750,00 |
| 7 | 01.02.0020. | ZSS | Zulage Sicherungspersonal, Nebenkosten | 30,00 | 875 | 26 250,00 |
| 8 | 01.02.0030. | h | Zulage Sicherungspersonal, Nachtarbeit | 4,20 | 2 500 | 10 500,00 |
| 9 | 01.02.0040. | h | Zulage Sicherungspersonal, Sonntag | 8,95 | 875 | 7 831,25 |
| 10 | 01.02.0050. | h | Zulage Sicherungspersonal, Feiertag | 25,00 | 437,5 | 10 937,50 |
| 11 | 03.01.0010. | St | Schutzhaltsignal (Sh2), auf- und abbauen | 10,00 | 50 | 500,00 |
| 12 | 03.01.0020. | d | Schutzhaltsignal (Sh 2), vorhalten und betreiben | 1,00 | 500 | 500,00 |
| 13 | 03.01.0030. | St | Schutzhaltsignal (Sh 2), umsetzen | 1,00 | 100 | 100,00 |
| 14 | 03.01.0040. | St | Schutzhaltsignal (Sh 2), außer/in Betrieb setzen | 4,00 | 50 | 200,00 |
| 15 | 03.02.0010. | ZSS | Zulage Bahnerdungsberechtigter | 20,00 | 250 | 5 000,00 |
| 16 | 03.02.0020. | d | Erdungsvorrichtung | 15,00 | 250 | 3 750,00 |
| 17 | 03.02.0030. | d | zusätzliches Erdungsseil einsetzen | 6,00 | 250 | 1 500,00 |
| | | | **Total par lot** | | | **732 600,00** (brut 871 794,00) |

Total 4 lots : 2 930 400,00 € net. Menge NT genehmigt (LV F/I/L/O) = 0 partout.
Unités : h = heure, St = pièce, d = jour, ZSS = (à confirmer, voir questions). Groupes : 01.01 Sicherungsaufsicht, 01.02 Sicherungspersonal, 03.01 Schutzhaltsignal Sh 2, 03.02 Bahnerdung.

---

## 6. Écarts / questions

1. **D7 = TVA, pas une majoration** : confirmer qu'aucun supplément (Zuschlag) ne s'applique aux Nachträge — le modèle valorise au prix LV pur.
2. **Double saisie possible de la quantité NT** : `LV!F/I/L/O` (« Menge NT genehmigt », saisie, 0) s'ajoute au registre Nachträge. De même `Parameter!K` (NT manuel €) s'ajoute au budget sans quantité correspondante. Garder ces deux champs « hors registre » dans l'appli ou les supprimer ?
3. **Deux « reste » non cohérents** : le budget payé = factures brutes / 1,19 (montant facturé) alors que les positions déduisent des quantités (valeur LN). Et `budget_DB` peut être écrasé par le budget commandé ≠ LV netto. Le % budget (G6) et le % positions (M28) peuvent donc diverger. Lequel fait foi pour l'alarme ? (Le modèle : alarmes et Handlung sur les positions ; statut de lot affiché sur le budget.)
4. **Doublons** : l'Anleitung dit « même Rechnungs-Nr. ou LN-Nr. dans le même lot », mais la formule contrôle la Rechnungs-Nr. **sur les 4 lots**. Et toutes les occurrences d'un doublon sont exclues (pas seulement la 2ᵉ). Comportement à reproduire tel quel ?
5. **Dates Nachtrag inutilisées** : « beantragt am » / « genehmigt am » ne servent à rien (pas de délai, pas de relance par âge, pas de période). Faut-il un vieillissement (ex. Beantragt depuis > N jours) ? Pas dans le modèle actuel.
6. **« Entwurf »** n'est compté nulle part (ni Cockpit ni synthèse). OK ?
7. **NT-Vorschlag incohérent entre écrans** : Cockpit/Los K6 = Σ prix × quantité « seuil » (R) seulement ; NT-Antrag propose `max(R, W)` (seuil ou prévision). Les montants affichés diffèrent.
8. **Date « erschöpft voraussichtlich »** calculée à partir du dernier LN payé, pas d'aujourd'hui ; « mois depuis début » plancher 1, base 30,4375 j ; si dernier LN avant START → 1 mois.
9. **Tri Alarm-Zentrale** : une position à Menge gesamt = 0 a % reste = 0 et remonte en tête alors que son statut est « – ».
10. **NT-Antrag → registre** : aucun lien automatique ; « Nachtrag-Nr. » libre ; la saisie manuelle colonne K doit être vidée à chaque changement de lot (risque d'erreur). L'appli doit-elle créer les lignes du registre depuis le formulaire ?
11. **Prix relu en direct** : le montant d'un Nachtrag (même Genehmigt) change si le prix LV change ; pas de figement du prix à la demande/approbation.
12. **Capacités fixes** : 200 lignes Nachträge, 300 LN par lot, 17 positions, 13 mois d'historique, 4 lots — limites Excel à lever dans l'appli ?
13. **Pas de transition contrôlée** des statuts (on peut passer d'Entwurf à Genehmigt directement, ou revenir en arrière).
14. **Courbe mensuelle** : rattachement au mois de paiement DB (pas au mois du LN) et budget actuel appliqué rétroactivement à tous les mois.
15. **Unité « ZSS »** (Zulage … Nebenkosten / Bahnerdungsberechtigter) : signification exacte (par service/« Schicht » ?) à confirmer.
16. **Données de référence** : Bestell-Nr. = « x » (placeholder) pour les 4 lots ; Zeitraum en texte libre (non lié à D8/D10) ; Cockpit affiche la période depuis D8/D10.
17. **Positions avec point final** (« 01.01.0010. ») : l'en-tête de saisie LN affiche « 01.01.\n0010 » sans point ; la correspondance colonne K..AA ↔ position est purement positionnelle (ordre LV), pas par clé.
18. Aucune feuille manquante, aucune référence cassée ; aucune feuille ni colonne masquée. Le classeur ne contient aucune donnée de saisie (gabarit vide) : aucun cas réel pour valider le calcul.

## 7. Décisions M3 (03.12) — appliquer le modèle « uniquement », avec les optimisations demandées par la propriétaire
- D1 : aucune majoration ; D7 = MwSt 19 % (brut = net × 1,19). Arrondi d'affichage au cent seulement (calcul exact en cents entiers).
- D2 : la quantité NT vient du SEUL registre Nachträge (champs hors registre LV!F/I/L/O et Parameter!K : non repris ; un NT historique se saisit comme ligne de registre « Genehmigt »).
- D3 : fait foi = le registre des positions (quantités) ; le budget € est dérivé (Σ positions × prix) ; « budget DB » saisi = information comparée, avec écart signalé.
- D4 : doublon = même n° de facture dans le MÊME lot ; seule la 2ᵉ occurrence est marquée « ⚠ Doppelt » et exclue.
- D5 : vieillissement ajouté (optimisation) : « Beantragt » sans décision > 14 jours → Alarm-Zentrale « nachfassen ».
- D6 : « Entwurf » = brouillon, compté nulle part sauf dans un compteur « Entwürfe ».
- D7 : proposition NT € identique partout = max(seuil 50 %, besoin prévisionnel), arrondi entier supérieur.
- D8 : date d'épuisement calculée depuis AUJOURD'HUI (consommation mesurée jusqu'au dernier LN payé).
- D9 : position à quantité totale 0 = « – » et hors classement.
- D10 : NT-Antrag ÉCRIT dans le registre (statut Entwurf→Beantragt), n° Nachtrag automatique par lot (NT-<lot>-NNN).
- D11 : prix FIGÉ dans la ligne de Nachtrag au moment du « Beantragt » (un changement de LV ne modifie pas un NT déjà demandé/approuvé).
- D12 : aucune limite fixe (lots, positions, NT, LN, mois dynamiques).
- D13 : transitions contrôlées : Entwurf→Beantragt→Genehmigt|Abgelehnt ; Genehmigt→Storniert (motif) ; décision réservée aux droits existants (schreiben.nachtrag_entscheiden).
- D14 : courbes par mois de paiement DB, budget du mois = budget connu à cette date (historisé).
- D15 : « ZSS » : libellé conservé tel quel (question ouverte à la propriétaire, sans effet sur le calcul).
- D16 : n° de commande par lot = champ réel (Bestellnummer), période = date début/fin.
- D17 : quantités LN rattachées par CLÉ de position, jamais par ordre de colonne.
Périmètre : projets du cluster « SbaD uPVA FFM-Offenbach » (lots 010–013) ; pour eux, l'écran Projekte & Nachträge ne montre QUE les vues du modèle (Cockpit, Alarm-Zentrale, Nachträge, NT-Antrag, Los 010–013, LV, Parameter) ; les anciens calculs (Kandidaten h×prix, nachtragErkennen, forecast séparé) ne s'affichent plus pour eux ; aucune donnée supprimée. Clé : projekte:nachtrag_modell_1203 (AUS).
