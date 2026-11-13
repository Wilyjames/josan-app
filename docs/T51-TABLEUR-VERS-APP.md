# T51 — DU TABLEUR À L'APP : chaque élément du « Nachtrag-Tracker », EXISTE / PARTIEL / MANQUE

Branche `m1/t51-nachtrag-1112`. Sources : `docs/NACHTRAG-TRACKER-SPEC.md` (la spec, citée « § ») et `docs/T51-CARTE-APP.md` (la carte). Chaque `file:line` ci-dessous a été **relu dans le code** de ce worktree (pas recopié de la carte). Aucun nom réel, aucun montant réel : les exemples chiffrés sont fictifs.

Abréviations de chemins :
- `pj/` = `src/modules/projekte/` ; `pj/c/` = `src/modules/projekte/components/`
- `es/` = `src/modules/einsatzsteuerung/`
- `App.jsx` = `src/legacy/App.jsx` (lecture seule pour T51)

Verdicts :
- **EXISTE** : l'app fait la même chose, même règle (au libellé près).
- **PARTIEL** : une brique existe, mais la règle, la base de calcul, le seuil ou l'écran diffère (l'écart est écrit).
- **MANQUE** : rien dans l'app.

Wagons : **W1** projet dans le Wochenplan · **W2** Cockpit + vue Los · **W3** liste Nachträge + statuts · **W4** Alarm-Zentrale · **W5** NT-Antrag · **W6** Parameter / LV.

> **Trois constats avant le tableau** (ils expliquent la plupart des PARTIEL) :
> 1. **« Compté » n'a pas le même sens.** Tableur : une ligne LN ne baisse les positions et le budget qu'une fois **payée** par le maître d'ouvrage (date « Bezahlt … am », §3.1 règle 5). App : un Abruf compte dès que sa facture est **écrite au registre ET validée par le LN-Management** (`pj/lvLose.js:61` `abrufStatus`). Il n'y a aucune date de paiement dans le suivi LV.
> 2. **Le « % » affiché n'est pas le même.** Tableur : % **Rest** = Rest / gesamt (§3.3). App : `quote = ist / soll`, la part **consommée** (`pj/lvLose.js:141`, affichée `pj/c/LvLosePanel.jsx:118`). Le seuil, lui, est bien testé sur le reste (`pj/lvLose.js:73`).
> 3. **Un Nachtrag n'a pas la même forme.** Tableur : une ligne = un NT × une position, avec Menge beantragt **et** Menge genehmigt séparées (§2.5). App : un Nachtrag = un objet avec `positionen[]` et **une seule** Menge par position, qui sert de demande puis d'accord (`pj/repository.js:653-656`, lue `pj/lvLose.js:106`).

---

## 1. Les feuilles (§1.1, §1.3, §1.4)

| # | Élément du tableur (§) | Verdict | Où dans l'app (file:line) | Écart précis | Wagon |
|---|---|---|---|---|---|
| 1 | Feuille **Cockpit** (§1.1, §1.4) | PARTIEL | `pj/lvLose.js:179` `projektLvStand` ; en-tête « Alle Lose » `pj/c/LvLosePanel.jsx:200` ; tuile GF `src/modules/koordination/logic.js:2305` `lvKachel` | Pas d'écran Cockpit : une ligne de synthèse dans le panneau du projet + une tuile GF multi-projets. Pas de tuiles par Los, pas de 6 KPI Gesamt, pas de courbes, pas de Handlungsbedarf. | W2 |
| 2 | Feuille **Alarm-Zentrale** (§1.1, §4.4) | PARTIEL | cloches `pj/lvLose.js:247` `lvAlarme`, envoyées par `pj/c/LvWaechter.jsx:25` | Des cloches par Los en alarme, mais aucune vue classée des 17 positions, aucune colonne « Handlung », aucune prévision. | W4 |
| 3 | Feuille **Nachträge** (registre + Übersicht) (§1.1, §2.5) | PARTIEL | liste « NACHTRÄGE » `pj/c/ProjekteBereich.jsx:1028` ; synthèse `pj/nachtrag.js:266` `nachtragUebersicht` | Liste par **projet**, une carte par Nachtrag (pas une ligne par position), pas de colonne Los, pas de filtre, pas d'Übersicht par Los. | W3 |
| 4 | Feuille **NT-Antrag** (§1.1, §5) | PARTIEL | proposition `pj/lvLose.js:216` `nachtragVorschlagAusLos` ; PDF `pj/export.js:19` `nachtragDokument` | Proposition faite, mais formulaire absent ; le PDF imprime UNE ligne (Art · Betreff · Menge · Betrag), pas les 17 positions, pas l'en-tête du contrat, pas de totaux MwSt. | W5 |
| 5 | Feuilles **Los 010…013** (§1.1, §1.4, §8) | PARTIEL | `pj/lvLose.js:119` `losStand` ; `pj/c/LvLosePanel.jsx:82` `LosBlock` | Un bloc par Los existe (positions, Abrufe, budget, saisie LN). Manquent : KPI du Los (§3.4), colonnes O…W, prévision, statut LN, Nachträge du Los. | W2 |
| 6 | Feuille **LV** (§1.1, §2.2) | PARTIEL | import `pj/lvImport.js:81` `lvAusWorkbook` ; stockage `los.positionen[]` (`pj/lvImport.js:71`) | Les positions viennent de l'import ; aucun écran pour corriger un prix, une Menge LV ou la Menge NT manuelle. | W6 |
| 7 | Feuille **Parameter** (§1.1, §2.1, §6.1) | PARTIEL | `projekt.vertrag` (`pj/lvImport.js:91`) ; `projekt.lvSchwelle` lu `pj/lvLose.js:182` | En-tête du contrat importé, seuil lu mais **sans écran** ; pas de Warn, MwSt, Ziel-Rest, dates de prévision, budget par Los, NT manuel €, couleur. | W6 |
| 8 | Feuille **Anleitung** (§1.2) | MANQUE | — | Aucun mode d'emploi. À poser en texte d'aide repliable sur l'écran Tracker (corriger au passage le texte « doublon im selben Los », cf. écart E1). | W2 |
| 9 | Barre de navigation entre feuilles (§1.3) | PARTIEL | Bereiche `pj/pjBereiche.js:11` (3 Bereiche) | Ni « Cockpit », ni « Alarm-Zentrale », ni « NT-Antrag » comme Bereich ou onglet. Proposition : onglets internes à l'écran Tracker (dans `pj/`), pas de nouvelle route hôte. | W2 |
| 10 | Liens « ◂ Cockpit », « Alarm-Zentrale ▸ », « NT-Antrag erstellen ▸ », « Erfassung & Positionen öffnen ▸ » (§1.3) | MANQUE | — | Liens internes aux onglets du Tracker. | W2 |
| 11 | Lien « ＋ Neuen LN erfassen » (1re ligne vide) (§1.3, §9.3 R1) | PARTIEL | `pj/c/LvLosePanel.jsx:47` `LnErfassen` (volet repliable) | Le formulaire existe ; pas de bouton en tête de la vue Los qui y mène. | W2 |
| 12 | Graphiques 1–5 du Cockpit (§1.4) | MANQUE | — | Aucune courbe. Dépend de la vue mensuelle (lignes 124–133). | W2 |
| 13 | Logo sur chaque feuille ; slogan pied de page (§1.4) | MANQUE | — | Hors sujet métier ; ne pas reproduire (la coque de l'app a déjà son en-tête). | — |
| 14 | Libellé « Stand TT.MM.JJJJ » (§1.4, §7.3) | MANQUE | — | Afficher la date de calcul (jour de Berlin) en tête du Cockpit et de la vue Los. | W2 |

## 2. Parameter — chaque cellule (§2.1, §6.1)

| # | Élément du tableur (§) | Verdict | Où dans l'app (file:line) | Écart précis | Wagon |
|---|---|---|---|---|---|
| 15 | D5 Alarm-Schwelle (Rest ≤), type 25 % (§6.1) | PARTIEL | `pj/lvLose.js:29` `LV_REST_SCHWELLE` = 0,25 ; surcharge `projekt.lvSchwelle` `pj/lvLose.js:182` | Valeur identique, comparaison identique (`rest/soll ≤ s`, `pj/lvLose.js:73`). Manque l'écran de saisie. Les libellés « ≤ 25 % » sont **écrits en dur** (`pj/lvLose.js:241`, `pj/c/LvLosePanel.jsx:25,27,91`, `src/modules/koordination/logic.js:2311`) : ils mentiraient si le seuil change. | W6 |
| 16 | D6 Warn-Schwelle (Rest ≤), type 40 % (§6.1) | MANQUE | — | Aucun niveau « Achtung » dans `stufeAus` (`pj/lvLose.js:69`). | W6 |
| 17 | D7 MwSt.-Satz (§6.1) | MANQUE | — | Aucun taux de TVA dans `pj/` (le suivi LV est tout en netto, les factures viennent netto du registre). | W6 |
| 18 | D8 Projektbeginn (Monatsübersicht) (§6.1) | PARTIEL | `projekt.zeitraum.von` saisi `pj/c/ProjekteBereich.jsx:866` ; `los.zeitraum.von` importé `pj/lvImport.js:41` | Une date de début existe, mais elle n'alimente ni « Monate ab Start » ni une vue mensuelle. Choisir : date du projet (recommandé) ou paramètre propre au Tracker. | W6 |
| 19 | D9 NT-Vorschlag : Ziel-Rest, type 50 % (§6.1) | MANQUE | — | L'app ne vise pas un Ziel-Rest : elle propose la plus petite quantité qui sort du seuil (`pj/lvLose.js:205`). | W6 |
| 20 | D10 Projektende (Prognose) (§6.1) | PARTIEL | `projekt.zeitraum.bis` `pj/c/ProjekteBereich.jsx:869` | Date présente, aucune prévision ne l'utilise. | W6 |
| 21 | D12 Auftraggeber (§2.1) | EXISTE | `projekt.vertrag.auftraggeber` `pj/lvImport.js:91`, affiché `pj/c/LvLosePanel.jsx:199` | Rempli seulement par l'import (1re cellule non-méta, heuristique `pj/lvImport.js:60`) ; pas modifiable à l'écran. Les libellés « Bezahlt von <Auftraggeber> » doivent le lire (pas de texte en dur). | W6 |
| 22 | D13 Vergabe-Nr. (§2.1) | EXISTE | `projekt.vertrag.vergabeNr` `pj/lvImport.js:91` | Import seul, pas d'écran. | W6 |
| 23 | D14 Maßnahme (§2.1) | EXISTE | `projekt.vertrag.massnahme` `pj/lvImport.js:91` | Import seul, pas d'écran. | W6 |
| 24 | C18:C21 Los (clé « Los 010…013 ») (§2.1) | PARTIEL | `los.id` = `los_<projektNr>` `pj/lvImport.js:93` | La clé de l'app est la Projekt-Nr. du Los, pas un libellé « Los 0xx ». Nombre de Lose libre (pas fixé à 4). Ajouter un libellé court affichable. | W6 |
| 25 | D18:D21 Projekt-Nr. du Los (§2.1) | EXISTE | `los.projektNr` `pj/lvImport.js:93` | — | — |
| 26 | E18:E21 Projekt (désignation du Los) (§2.1) | EXISTE | `los.titel` `pj/lvImport.js:93` | — | — |
| 27 | F18:F21 Bestell-Nr. (« x » = vide) (§2.1) | EXISTE | `los.bestellNr` `pj/lvImport.js:94` (le « x » est déjà vidé) | Pas affiché dans `LosBlock`. | W2 |
| 28 | G18:G21 Zeitraum (texte libre) (§2.1) | EXISTE | `los.zeitraum {von,bis}` `pj/lvImport.js:41`, affiché `pj/c/LvLosePanel.jsx:89` | Mieux que le tableur (dates lues). | — |
| 29 | H18:H21 LV netto = Σ Preis × Menge LV (§2.1, §9.1) | PARTIEL | `betragSoll` `pj/lvLose.js:142`, somme `:147` | L'app somme Preis × (LV **+ NT**) ; le « LV netto hors NT » n'est calculé nulle part. | W6 |
| 30 | I18:I21 LV brutto = H × (1 + MwSt) (§2.1) | MANQUE | — | Pas de MwSt (ligne 17). | W6 |
| 31 | J18:J21 Budget netto (défaut = LV netto, **écrasable**) (§2.1) | MANQUE | — | Le budget du Los est **toujours** Σ Preis × soll (`pj/lvLose.js:147`) ; impossible de saisir le budget commandé par le maître d'ouvrage. (Le budget du projet `projekt.budget.gesamt`, `pj/c/ProjekteBereich.jsx:843`, est celui du suivi A « heures », pas celui d'un Los.) | W6 |
| 32 | K18:K21 NT genehmigt netto (manuel, hors registre) (§2.1) | MANQUE | — | Aucun montant NT manuel par Los. | W6 |
| 33 | L18:L21 Budget gesamt netto = J + K + Σ registre genehmigt (§2.1, §9.1) | PARTIEL | `pj/lvLose.js:135-147` | L'app élargit le budget par les **quantités** NT accordées × prix (implicitement), pas par J + K + Σ montants. Égal au tableur seulement si J = H et K = 0. | W6 |
| 34 | M18:M21 Farbe du Los (§2.1, §7.1) | MANQUE | — | Aucune couleur par Los. Proposer une palette fixe de 4 teintes dans le CSS du module (pas dans `styles.js`). | W6 |
| 35 | Constante 30,4375 j / mois (§6.1) | MANQUE | — | Aucun calcul en mois. | W2 |
| 36 | Constante 1 € (tolérance RE – LN) (§6.1) | PARTIEL | `pj/lvLose.js:30` `LV_ABWEICHUNG_SCHWELLE` = 2 % | Tolérance relative (2 % du Soll, par Los), pas 1 € par LN. | W2 |
| 37 | Constante 01.01.2000 (date minimale valide) (§6.1) | PARTIEL | `DatumFeld` (`pj/c/LvLosePanel.jsx:57`) | Le champ date de l'app refuse déjà une date mal formée ; pas de borne 2000 explicite. Suffisant. | — |
| 38 | Légende « champs blancs = saisie, gris = calcul » (§1.2) | PARTIEL | style `inp` vs texte | La séparation est faite par le composant (champ vs texte), pas par la couleur. Suffisant. | — |

## 3. LV (§2.2, §6.2)

| # | Élément du tableur (§) | Verdict | Où dans l'app (file:line) | Écart précis | Wagon |
|---|---|---|---|---|---|
| 39 | B Position OZ (avec point final) — clé (§2.2, §6.2) | EXISTE | `pos.nr` `pj/lvImport.js:68` ; normalisation sans point final `pj/lvLose.js:34` `nrKey` | L'app retire le point final pour comparer : plus robuste. | — |
| 40 | C Kurztext avec unité « [h] » (§2.2) | EXISTE | `pj/lvLose.js:38` `einheitAusKurztext` | — | — |
| 41 | D/G/J/M Preis € par Los (§2.2) | EXISTE | `pos.preis` par Los (`pj/lvImport.js:71`) | Stocké par (Los, Position) comme demandé §2.2. Pas d'écran d'édition. | W6 |
| 42 | E/H/K/N Menge LV par Los (§2.2) | EXISTE | `pos.mengeLV` `pj/lvImport.js:71` | Pas d'écran d'édition. | W6 |
| 43 | F/I/L/O Menge NT genehmigt **manuelle** (§2.2, §6.2) | PARTIEL | `pos.mengeNT` (colonne « Menge - NT » de l'import) `pj/lvImport.js:71` | Existe, mais seulement par import ; et l'app prend le **max** avec le registre au lieu de **l'addition** (ligne 68, écart E5). | W6 |
| 44 | Titre de bloc « Los 0xx · Projekt » (§2.2) | EXISTE | `pj/c/LvLosePanel.jsx:88` (Projekt-Nr. + titre) | — | — |
| 45 | Hilfstabelle prix transposée (§2.2) | EXISTE | inutile : prix lu par position `pj/lvLose.js:134` | Artifice Excel, à ne pas reproduire. | — |
| 46 | 17 positions fixes, identiques sur les 4 Lose (§2.2, §8) | EXISTE | `los.positionen[]` libre par Los | L'app accepte un LV différent par Los (plus large). | — |
| 47 | Lien LN → position **positionnel** (colonne K…AA) (§6.2) | EXISTE | `abruf.mengen{nr: menge}` `pj/lvImport.js:72`, `pj/c/LvLosePanel.jsx:74` | Lien par clé (mieux). Positions inconnues signalées `pj/lvLose.js:146`. | — |

## 4. Los — zone ERFASSUNG : colonnes de saisie (§2.3)

| # | Élément du tableur (§) | Verdict | Où dans l'app (file:line) | Écart précis | Wagon |
|---|---|---|---|---|---|
| 48 | B LN-Nr. (unique dans le Los) (§2.3) | PARTIEL | `abruf.ln` `pj/c/LvLosePanel.jsx:55` (obligatoire `:71`) | Saisie obligatoire, mais **aucun contrôle d'unicité**. | W2 |
| 49 | C Leistungszeitraum / Bemerkung (§2.3) | MANQUE | — | Pas de champ texte libre sur un Abruf. | W2 |
| 50 | D LN-Datum (§2.3) | EXISTE | `abruf.datum` `pj/c/LvLosePanel.jsx:57` | Pas encore utilisé dans un calcul (sert à « Letzter bez. LN », ligne 101). | W2 |
| 51 | E Rechnungs-Nr. (unique sur les 4 Lose) (§2.3) | PARTIEL | `abruf.rechnungNr` `pj/c/LvLosePanel.jsx:56`, posée après coup `:131-133` | Pas de contrôle de doublon. Un n° cité par un autre Los « lui appartient » (`pj/lvLose.js:91-98`) mais rien n'est signalé. | W2 |
| 52 | F Rechnung brutto (> 0) (§2.3) | PARTIEL | montant lu au registre : `r.netto` `pj/lvLose.js:151` | Pas de montant saisi sur le LN : l'app lit le **netto** de la facture au registre Rechnungsausgang. Plus fiable, mais pas la même source (écart E3). | W2 |
| 53 | G Bezahlt von <Auftraggeber> am (déclencheur « Bezahlt ») (§2.3) | MANQUE | — | Aucune date de paiement dans le suivi LV ni dans le registre lu (constat 1, écart E2). | W2 |
| 54 | H Status du LN (calculé) (§2.3, §3.1) | PARTIEL | `pj/lvLose.js:61` `abrufStatus` → `gezaehlt` + `grund` ; pastille `pj/c/LvLosePanel.jsx:130` | Deux états (abgezogen / offen + motif) au lieu de six (vide, LN fehlt, ⚠ Doppelt, RE fehlt, RE offen, Bezahlt). Détail lignes 59–66. | W2 |
| 55 | I LN-Wert brutto = Σ Menge × Preis × (1 + MwSt) (§2.3, §3.2) | PARTIEL | `betragIst` par position `pj/lvLose.js:142` ; Σ par Los `nachMengen` `:148` | Calcul en netto, agrégé par Los, **pas par LN**. | W2 |
| 56 | J Abweichung RE – LN (par LN, > 1 €) (§2.3, §3.2) | PARTIEL | `abweichung` `pj/lvLose.js:161`, message `pj/c/LvLosePanel.jsx:98` | Contrôle global par Los (> 2 % du Soll), pas par ligne LN ni en euros. | W2 |
| 57 | K…AA quantités par position (≥ 0) (§2.3) | EXISTE | `pj/c/LvLosePanel.jsx:61-66`, lecture décimale `pj/eingabe.js` `lnMengenAusEingabe` | Une quantité non numérique bloque l'envoi (`pj/c/LvLosePanel.jsx:71`). | — |
| 58 | Capacité 300 LN par Los (§2.3, §8) | EXISTE | `los.abrufe[]` sans limite | Pas de plafond (mieux). | — |

## 5. Statut d'un LN / d'une facture — chaque règle (§3.1, §4.2)

| # | Élément du tableur (§) | Verdict | Où dans l'app (file:line) | Écart précis | Wagon |
|---|---|---|---|---|---|
| 59 | Règle 1 : ligne vide → ignorée (§3.1) | EXISTE | un Abruf n'est créé qu'avec LN + au moins une Menge (`pj/c/LvLosePanel.jsx:71`) | — | — |
| 60 | Règle 2 : LN-Nr. vide → « LN fehlt » (§3.1) | PARTIEL | saisie refusée sans LN `pj/c/LvLosePanel.jsx:71` | Empêché à la saisie ; mais un Abruf **importé** porte toujours « LN n » (`pj/lvImport.js:66`), donc l'état ne peut pas exister. Pas de statut à afficher : OK. | — |
| 61 | Règle 3a : LN-Nr. en double dans le Los → « ⚠ Doppelt » (toutes les occurrences) (§3.1) | MANQUE | — | Aucun contrôle. Banc dédié. | W2 |
| 62 | Règle 3b : Rechnungs-Nr. en double **sur les 4 Lose** → « ⚠ Doppelt » (§3.1) | MANQUE | `pj/lvLose.js:91-98` (attribution, pas contrôle) | Aucun signal ; la portée (1 Los ou tous) est à trancher (E1). | W2 |
| 63 | Règle 4 : Rechnungs-Nr. vide ou brutto ≤ 0 → « RE fehlt » (§3.1) | PARTIEL | `grund: "ohne_rechnung"` `pj/lvLose.js:63` ; `rechnung_fehlt` (pas au registre) `:64` | Le « n° vide » existe ; le « montant ≤ 0 » n'a pas de sens dans l'app (montant au registre). | W2 |
| 64 | Règle 5 : date de paiement → « Bezahlt » (seul état qui défalque) (§3.1) | PARTIEL | `gezaehlt: true` `pj/lvLose.js:66` | L'app défalque à la **validation** de la facture, pas au paiement (constat 1, E2). | W2 |
| 65 | Règle 6 : sinon → « RE offen » (§3.1) | PARTIEL | `grund: "nicht_validiert"` `pj/lvLose.js:65` | État proche (facture écrite, pas encore « comptée »), mais sens différent : non validée ≠ non payée. | W2 |
| 66 | Les statuts d'erreur ne comptent nulle part ; « RE offen » alimente « offene RE » (§3.1) | EXISTE | `offen{}` `pj/lvLose.js:124-128` | Les Abrufe non comptés sont montrés (`p.offen`, `pj/c/LvLosePanel.jsx:112`), jamais déduits. | — |
| 67 | Pas de transition imposée (effacer la date repasse en « RE offen ») (§4.2) | EXISTE | statut recalculé à chaque lecture `pj/lvLose.js:123` | — | — |

## 6. Los — tableau Positionen (§2.4, §3.3)

| # | Élément du tableur (§) | Verdict | Où dans l'app (file:line) | Écart précis | Wagon |
|---|---|---|---|---|---|
| 68 | F Menge NT = manuel LV **+** Σ registre « Genehmigt » (§3.3, §9.4) | PARTIEL | `pj/lvLose.js:135` `Math.max(import, app)` ; Σ registre `pj/lvLose.js:106` | **Max** au lieu de **somme** (choix voulu : éviter le double compte quand le client reprend le NT dans son fichier). Écart E5. Le registre compte `genehmigt` **et** `abgerechnet`. | W6 |
| 69 | G Menge gesamt = LV + NT (§3.3) | EXISTE | `soll` `pj/lvLose.js:136` | — | — |
| 70 | H Betrag gesamt netto = Preis × gesamt (§3.3) | EXISTE | `betragSoll` `pj/lvLose.js:142` | — | — |
| 71 | I Menge bezahlt (LN « Bezahlt ») (§3.3) | PARTIEL | `ist` `pj/lvLose.js:137` | Base « validé » au lieu de « payé » (E2). | W2 |
| 72 | J Betrag bezahlt netto (§3.3) | PARTIEL | `betragIst` `pj/lvLose.js:142` | Même base que ligne 71. | W2 |
| 73 | K Rest Menge = gesamt − bezahlt (peut être < 0) (§3.3) | EXISTE | `rest` `pj/lvLose.js:137` | — | — |
| 74 | L Rest Betrag netto (§3.3) | MANQUE | — | Non calculé par position (seulement au niveau Los, `pj/lvLose.js:160`). | W2 |
| 75 | M % Rest = Rest / gesamt (§3.3) | PARTIEL | `quote = ist/soll` `pj/lvLose.js:141` ; affiché `pj/c/LvLosePanel.jsx:118` | L'écran montre la part **consommée** ; le tableur la part **restante** (constat 2). | W2 |
| 76 | N Status de la position (§3.3, §4.1) | PARTIEL | `stufe` `pj/lvLose.js:143` | Voir lignes 134–138 (pas d'« Achtung », un état « ueber » en plus). | W2 |
| 77 | O Menge in offenen RE (§3.3) | PARTIEL | `offen` `pj/lvLose.js:140` | `offen` mélange « sans facture », « facture absente » et « non validée » ; le tableur ne compte que « RE offen ». | W2 |
| 78 | P Rest nach offenen RE = K − O (§3.3) | MANQUE | — | — | W2 |
| 79 | Q Ø Menge je bez. LN (§3.3) | MANQUE | — | — | W2 |
| 80 | R NT-Vorschlag Menge (si Alarm/Erschöpft : ⌈gesamt × Ziel − Rest⌉, ≥ 0) (§3.3, §9.4) | PARTIEL | `pj/lvLose.js:205` `nachtragMindestMenge` | Autre formule : plus petit m tel que (rest + m)/(soll + m) > seuil. Le tableur vise Ziel-Rest (50 %), l'app juste au-dessus du seuil (25 %). Écart E6. | W5 |
| 81 | S NT beantragt (offen) = Σ Menge beantragt « Beantragt » (§3.3, §9.4) | MANQUE | — | Rien ne somme les `positionen[].menge` des Nachträge `eingereicht` (ou `pruefung`) par position. | W4 |
| 82 | T Ø Verbrauch / Monat = bezahlt / Monate ab Start (§3.3) | MANQUE | — | — | W4 |
| 83 | U Reichweite (Monate) = Rest / Ø Verbrauch, sinon « – » (§3.3) | MANQUE | — | — | W4 |
| 84 | V Erschöpft voraussichtl. = Letzter bez. LN + U × 30,4375 j (§3.3) | MANQUE | — | — | W4 |
| 85 | W NT-Bedarf bis Projektende (§3.3, §9.4) | MANQUE | — | — | W4 |
| 86 | X Clé de tri = % Rest + ligne / 10⁶ (§3.3) | MANQUE | — | Tri stable à écrire (ordre LV en départage). | W4 |
| 87 | Ligne SUMME : Σ H, J, L ; % global en € ; statut global (§3.3) | PARTIEL | `budget.soll / nachMengen / rest` `pj/lvLose.js:147-167` | Les sommes existent au niveau Los, pas affichées comme ligne SUMME ; le « Rest » du budget est calculé sur les **factures**, pas sur Σ L. | W2 |

## 7. Los — KPI (§3.4)

| # | Élément du tableur (§) | Verdict | Où dans l'app (file:line) | Écart précis | Wagon |
|---|---|---|---|---|---|
| 88 | G4 BUDGET NETTO (= Parameter L) (§3.4) | PARTIEL | `budget.soll` `pj/lvLose.js:147` | Voir ligne 33. | W2 |
| 89 | G8 BEZAHLT netto = Σ Rechnung brutto « Bezahlt » / (1 + MwSt) (§3.4) | PARTIEL | `budget.nachAbrechnung` `pj/lvLose.js:158` | Σ **netto** du registre des factures appariées à un Abruf compté (+ Gutschriften) : base facture comme le tableur, mais « validé » au lieu de « payé », et netto lu au lieu de brutto ÷ (1 + MwSt). | W2 |
| 90 | G5 REST NETTO = Budget − Bezahlt (§3.4) | EXISTE | `budget.rest` `pj/lvLose.js:160` | Même formule (sur la base ligne 89). | — |
| 91 | G6 / C5 % REST = Rest / Budget (§3.4) | PARTIEL | `budget.quote = nachAbrechnung/soll` `pj/lvLose.js:168` | Part consommée, pas part restante (constat 2). | W2 |
| 92 | G7 BUDGET-STATUS (mêmes seuils, « – » si Budget ≤ 0) (§3.4) | PARTIEL | `budget.stufe` `pj/lvLose.js:162` ; pastille `pj/c/LvLosePanel.jsx:90` | Pas d'Achtung ; « ohne LV » pour Budget 0. | W2 |
| 93 | C7 Barre █ (clamp % Rest × 86) (§3.4) | PARTIEL | `Balken` `pj/c/LvLosePanel.jsx:34` | Barre de **consommation**, pas de reste ; deux barres (factures / Mengen). | W2 |
| 94 | C8 « <Betrag> € von <Betrag> € netto » (§3.4) | PARTIEL | `pj/c/LvLosePanel.jsx:38` (« abgerechnet : x / y ») | Affiche consommé / soll, pas Rest / Budget. | W2 |
| 95 | I4 LN BEZAHLT (nombre) (§3.4) | MANQUE | — | Le nombre d'Abrufe comptés n'est pas affiché. | W2 |
| 96 | I5 RE OFFEN NETTO (§3.4) | MANQUE | — | Pas de somme des factures « écrites non comptées ». | W2 |
| 97 | I6 REST N. OFF. RE = Rest − RE offen (§3.4) | MANQUE | — | — | W2 |
| 98 | K4 POS. ALARM (Alarm + Erschöpft) (§3.4) | EXISTE | `alarmPositionen.length` `pj/lvLose.js:163`, affiché `pj/c/LvLosePanel.jsx:91` | Inclut aussi « ueber » (tableur : compté dans Erschöpft, même résultat). | — |
| 99 | K5 POS. ACHTUNG (§3.4) | MANQUE | — | Pas de niveau Achtung. | W2 |
| 100 | K6 NT-VORSCHLAG € = Σ Preis × NT-Vorschlag (§3.4) | PARTIEL | `nachtragVorschlagAusLos().betrag` `pj/lvLose.js:228` | Calculé seulement au clic « Nachtrag beantragen » ; formule différente (ligne 80). | W2 |
| 101 | M4 LETZTER BEZ. LN (max LN-Datum des payés, sinon max date de paiement) (§3.4) | MANQUE | — | — | W2 |
| 102 | M5 MONATE AB START = max(1, (M4 − Beginn)/30,4375) (§3.4) | MANQUE | — | — | W2 |
| 103 | M6 RE OFFEN (ANZ.) (§3.4) | MANQUE | — | — | W2 |
| 104 | Prévision neutralisée tant qu'aucun LN payé (§3.4) | MANQUE | — | À respecter dans les fonctions de prévision (banc : 0 LN payé → « – »). | W4 |
| 105 | « Rechnungen ohne LN » (non dans le tableur) | EXISTE (app seule) | `budget.ohneLn` `pj/lvLose.js:159`, `pj/c/LvLosePanel.jsx:97` | Contrôle propre à l'app, à garder. | — |

## 8. Cockpit — indicateurs (§1.4, §3.5, §4.4, §9.9)

| # | Élément du tableur (§) | Verdict | Où dans l'app (file:line) | Écart précis | Wagon |
|---|---|---|---|---|---|
| 106 | En-tête D3 (Auftraggeber · Maßnahme · Vergabe · Zeitraum · « Beträge netto ») (§1.4) | PARTIEL | `pj/c/LvLosePanel.jsx:199` | Sans Zeitraum ni mention « netto ». | W2 |
| 107 | Tuile par Los : titre-lien couleur du Los (§1.4) | MANQUE | — | — | W2 |
| 108 | Tuile : indicateur « n Alarme / Achtung / OK » (§4.4, §9.9 I10) | PARTIEL | « n Position(en) ≤ 25 % Rest » `pj/c/LvLosePanel.jsx:91` | Compte présent, pas la règle à trois issues (Alarm > Achtung > OK). | W2 |
| 109 | Tuile : nom du projet du Los, % Rest grand, barre ×80, « Rest von Budget », « Alarme : n » (§1.4) | PARTIEL | `LosBlock` `pj/c/LvLosePanel.jsx:86-96` | Infos voisines dans un bloc long ; pas de tuile compacte côte à côte. | W2 |
| 110 | GESAMT : Budget netto gesamt = Σ 4 G4 (§3.5) | EXISTE | `projektLvStand().soll` `pj/lvLose.js:184` | — | — |
| 111 | GESAMT : Bezahlt = Σ 4 G8 ; sous-ligne « n bezahlte LN » (§3.5) | PARTIEL | `nachAbrechnung` `pj/lvLose.js:185` | Somme présente (base E2) ; nombre de LN absent. | W2 |
| 112 | GESAMT : Rest-Budget ; sous-ligne « nach offenen RE » (§3.5) | PARTIEL | `rest` `pj/lvLose.js:186` | Sous-ligne absente. | W2 |
| 113 | GESAMT : % Rest pondéré = Σ Rest / Σ Budget (§3.5) | PARTIEL | `quote` `pj/lvLose.js:195` | Pondéré par montants (comme le tableur) mais part consommée. | W2 |
| 114 | GESAMT : Status gesamt (informatif) (§3.5) | PARTIEL | `gesamtStufe` `pj/lvLose.js:188` | Calculé **et** fait sonner une cloche (`pj/lvLose.js:267`) ; le tableur ne fait pas d'alarme sur le total (écart E7). | W4 |
| 115 | GESAMT : Rechnungen offen + « n Rechnung(en) gestellt, nicht bezahlt » (§3.5) | MANQUE | — | — | W2 |
| 116 | GESAMT : Positionen im Alarm + « in n Los(en) · NT-Vorschlag € » (§3.5) | PARTIEL | `alarmPositionen`, `alarmLose` `pj/lvLose.js:197-198` | Comptes présents ; NT-Vorschlag € total absent. | W2 |
| 117 | « Lose im Vergleich » (Budget / Bezahlt / Rest / % / Alarme + Gesamt) (§1.4) | MANQUE | — | Tableau à faire (données déjà dans `projektLvStand().lose`). | W2 |
| 118 | Bloc par Los : 6 KPI (Budget, Bezahlt, Rest, % Rest + Status, RE offen, Pos. Alarm + NT-Vorschlag) (§9.9 B43…AO44) | PARTIEL | `LosBlock` | Voir lignes 88–103. | W2 |
| 119 | Bloc par Los : Handlungsbedarf top 3 (priorité JETZT 4 / nachfassen 3 / einplanen 2 ; score) (§4.4) | MANQUE | — | Dépend de la colonne Handlung (W4). | W4 |
| 120 | Handlungsbedarf ligne 2 (« Rest x % · erschöpft am … · NT n beantragt » / « Prognose : Bedarf … nicht gedeckt ») (§4.4) | MANQUE | — | — | W4 |
| 121 | Handlungsbedarf vide : « Keine kritischen Positionen » / « OK » (§4.4) | MANQUE | — | — | W4 |
| 122 | Handlungsbedarf 4e ligne : 1re facture « RE offen » + « Zahlung prüfen » + « +n weitere » (§4.4) | MANQUE | — | Dépend de l'état « RE offen » (E2). | W4 |
| 123 | Tuile GF multi-projets « LV & Nachträge » (app seule) | EXISTE (app seule) | `src/modules/koordination/logic.js:2305` | Hors `pj/` : ne pas toucher dans T51 (sauf libellé « 25 % » en dur → FAUTE à A.chef-uniques si on veut le corriger). | — |

## 9. Vue mensuelle (§3.5 AX26:BP38, graphiques)

| # | Élément du tableur (§) | Verdict | Où dans l'app (file:line) | Écart précis | Wagon |
|---|---|---|---|---|---|
| 124 | AX mois m = Beginn + m mois, m = 0…12 (§3.5) | MANQUE | — | Mois « de Berlin », 1er du mois. | W2 |
| 125 | AY…BB payé dans le mois par Los (date de paiement) (§3.5) | MANQUE | — | Dépend de E2 (date de paiement). Sans elle, seule une variante « par date de validation » est possible. | W2 |
| 126 | BC…BF Rest-Budget fin de mois par Los (budget **actuel**) (§3.5, §9.10-4) | MANQUE | — | Reproduire la règle (budget actuel) ; un budget historisé serait une extension (E8). | W2 |
| 127 | BG…BJ Alarmgrenze € = Alarm × Budget (§3.5) | MANQUE | — | — | W2 |
| 128 | BK…BN % Rest fin de mois par Los (§3.5) | MANQUE | — | — | W2 |
| 129 | BO % Rest global = Σ Rest / Σ Budget (§3.5) | MANQUE | — | — | W2 |
| 130 | BP ligne Alarm (constante) ; libellé « Alarmgrenze 25 % » figé (§1.4) | MANQUE | — | Libellé à générer depuis le paramètre. | W2 |
| 131 | Fenêtre figée à 13 mois depuis Beginn (§3.5, §8) | MANQUE | — | Recommandé : de Beginn jusqu'à max(Ende, aujourd'hui), plafonné ; à trancher (E9). | W2 |
| 132 | Graphique 1 « Budgetverlauf gesamt » (lignes) (§1.4) | MANQUE | — | Composant graphique du module, sans nouvelle bibliothèque si l'app n'en a pas déjà une. | W2 |
| 133 | Graphiques 2–5 par Los (barres payé + ligne Rest + ligne Alarm) (§1.4) | MANQUE | — | — | W2 |

## 10. Statut d'une position et du budget (§4.1)

| # | Élément du tableur (§) | Verdict | Où dans l'app (file:line) | Écart précis | Wagon |
|---|---|---|---|---|---|
| 134 | Ordre 0 : gesamt ≤ 0 → « – » (§4.1) | EXISTE | `ohne_lv` `pj/lvLose.js:70` | Libellé « ohne LV ». | — |
| 135 | Ordre 1 : % Rest ≤ 0 → « Erschöpft – NT » (§4.1) | PARTIEL | `erschoepft` (rest = 0) et `ueber` (rest < 0) `pj/lvLose.js:71-72` | L'app sépare « dépassé » ; le tableur regroupe. Correspondance déclarée : erschoepft + ueber → « Erschöpft – NT ». | W2 |
| 136 | Ordre 2 : % Rest ≤ Alarm → « Alarm – NT beantragen » (§4.1) | EXISTE | `nachtrag` `pj/lvLose.js:73` | Même test (≤). Libellé app « Rest ≤ 25 % … — Nachtrag beantragen ». | W2 (libellé) |
| 137 | Ordre 3 : % Rest ≤ Warn → « Achtung » (§4.1) | MANQUE | — | — | W2 |
| 138 | Ordre 4 : sinon « OK » (§4.1) | EXISTE | `ok` `pj/lvLose.js:74` ; « im Rahmen » `pj/c/LvLosePanel.jsx:25` | — | — |
| 139 | Statut court du Cockpit (Erschöpft / Alarm / Achtung / OK) (§4.1) | MANQUE | — | Table de libellés courts. | W2 |
| 140 | Tests par sous-chaîne (« ALARM », « ERSCHÖPFT », « ACHTUNG ») (§4.1, §9.10-8) | EXISTE (mieux) | enum `stufe` `pj/lvLose.js:69` | L'app teste un code, pas un texte : garder l'enum, n'afficher le libellé exact du tableur que derrière l'interrupteur. | — |
| 141 | « Positionen im Alarm » inclut Erschöpft (§9.10-9) | EXISTE | `pj/lvLose.js:163` | — | — |

## 11. Registre Nachträge — colonnes (§2.5)

| # | Élément du tableur (§) | Verdict | Où dans l'app (file:line) | Écart précis | Wagon |
|---|---|---|---|---|---|
| 142 | B Los (liste des Lose) (§2.5) | PARTIEL | `ref: "lv:<losId>"` posé `pj/c/LvLosePanel.jsx:185` | Le Los n'existe que pour un Nachtrag né du bouton du Los ; un Nachtrag saisi à la main n'a pas de Los ; pas de colonne Los dans la liste. | W3 |
| 143 | C NT-Nr. (libre ; plusieurs lignes au même n°) (§2.5) | PARTIEL | `nr` « N-001 » par projet `pj/nachtragNummer.js:27` | Numéro tiré par l'app, par **projet** (pas par Los), non libre. Garder le numéro de l'app, permettre un « n° client » libre en plus (E10). | W3 |
| 144 | D Position (liste du LV) (§2.5) | PARTIEL | `positionen[].nr` `pj/repository.js:653` | Positions remplies par la proposition ; pas de choix d'une position dans une liste à la saisie manuelle. | W3 |
| 145 | E Kurztext (« ? » si inconnu) (§2.5) | EXISTE | `positionen[].kurztext` `pj/repository.js:654` | Copié à la création (pas relu au LV). | — |
| 146 | F Preis € du Los (§2.5) | EXISTE | `positionen[].preis` `pj/repository.js:655` | Copié à la création (figé). | — |
| 147 | G Menge beantragt (§2.5) | PARTIEL | `positionen[].menge` `pj/repository.js:655` | Une seule Menge (constat 3). Modifiable seulement en `erfasst`/`pruefung` (`pj/repository.js:764`) — et `nachtragAendern` ne touche pas `positionen[]` (Betreff, Menge, Einheit, Betrag, Begründung). | W3 |
| 148 | H Betrag beantragt netto = F × G (§2.5) | PARTIEL | `betrag` total `pj/lvLose.js:228` ; `positionen[].betrag` calculé `:222` mais **non stocké** (`pj/repository.js:653-656` ne garde que nr, kurztext, einheit, preis, menge) | Montant par position recalculable (preis × menge), pas stocké. | W3 |
| 149 | I beantragt am (§2.5) | PARTIEL | `eingereichtTs` posé à chaque pas `pj/repository.js:691` | Horodatage automatique (mieux que la saisie), mais pas modifiable (date réelle d'envoi au client). | W3 |
| 150 | J Status (Entwurf / Beantragt / Genehmigt / Abgelehnt) (§2.5) | PARTIEL | `status` `pj/logic.js:34` ; circuit `pj/nachtrag.js:144` | Sept statuts contre quatre : correspondance déclarée §A. | W3 |
| 151 | K Menge genehmigt (obligatoire si Genehmigt) (§2.5) | MANQUE | — | Pas de quantité accordée distincte de la quantité demandée (constat 3, E4). | W3 |
| 152 | L genehmigt am (§2.5) | PARTIEL | `genehmigtTs` `pj/repository.js:691` | Automatique (jour de la saisie de la décision dans l'app). | W3 |
| 153 | M Betrag genehmigt netto = F × K si Genehmigt (§2.5) | PARTIEL | `nachtragErloesCt` `pj/nachtrag.js:196` (montant total si genehmigt/abgerechnet) | Total du Nachtrag, pas par position ; dépend de K (ligne 151). | W3 |
| 154 | N Budget-Wirkung brutto = M × (1 + MwSt) (§2.5) | MANQUE | — | Pas de MwSt. | W3 |
| 155 | O Bemerkung (§2.5) | EXISTE | `begruendung` `pj/repository.js:650` | — | — |
| 156 | Capacité 200 lignes, filtre automatique, volets figés (§1.4) | PARTIEL | liste sans limite `pj/c/ProjekteBereich.jsx:1028` | Pas de filtre (Los, statut, position). | W3 |
| 157 | Ligne d'aide B11 (effets des statuts) (§2.5) | MANQUE | — | Texte d'aide sous la liste. | W3 |
| 158 | Pastille Los colorée dans la liste (§7.2 B14:B213) | MANQUE | — | — | W3 |

## 12. Registre Nachträge — « Übersicht je Los » (§2.5)

| # | Élément du tableur (§) | Verdict | Où dans l'app (file:line) | Écart précis | Wagon |
|---|---|---|---|---|---|
| 159 | C beantragt offen (Anz.) par Los (§2.5) | PARTIEL | compteurs par statut `pj/nachtrag.js:275-280` | Par projet, pas par Los. | W3 |
| 160 | D genehmigt (Anz.) par Los (§2.5) | PARTIEL | idem | Par projet. | W3 |
| 161 | F abgelehnt (Anz.) par Los (§2.5) | PARTIEL | idem | Par projet. | W3 |
| 162 | H Beantragt offen netto (§2.5) | PARTIEL | `offenCt` `pj/nachtrag.js:283` | Par projet ; inclut erfasst/pruefung (le tableur : seulement « Beantragt »). | W3 |
| 163 | M Genehmigt netto / N brutto (§2.5) | PARTIEL | `genehmigtCt` `pj/nachtrag.js:282` | Par projet ; inclut `abgerechnet` ; pas de brutto. | W3 |
| 164 | Pas de compteur « Entwurf » ; compte des **lignes** (§2.5) | PARTIEL | `pj/nachtrag.js:275` compte aussi erfasst | L'app compte des Nachträge (objets), pas des lignes. Garder l'objet ; afficher « n Nachträge · m Positionen ». | W3 |

## 13. Statuts d'un Nachtrag et effets (§4.3)

| # | Élément du tableur (§) | Verdict | Où dans l'app (file:line) | Écart précis | Wagon |
|---|---|---|---|---|---|
| 165 | (vide) → ligne ignorée (§4.3) | EXISTE | statut inconnu ignoré `pj/nachtrag.js:279` | — | — |
| 166 | **Entwurf** : aucun effet (§4.3) | EXISTE | `erfasst` (et `pruefung`) sans effet sur le LV `pj/lvLose.js:109` | Mais comptés dans `offenCt` (`pj/nachtrag.js:283`) et « Erlös möglich » (`pj/nachtrag.js:221`). | W3 |
| 167 | **Beantragt** : compte « beantragt offen » (§4.3) | PARTIEL | `eingereicht` compté `pj/nachtrag.js:280` | Par projet. | W3 |
| 168 | **Beantragt** : Menge → « NT beantragt (offen) » de la position (§4.3) | MANQUE | — | Ligne 81. | W4 |
| 169 | **Beantragt** : alarme → « NT läuft – nachfassen » (§4.3) | MANQUE | — | La cloche LV ne sait pas qu'un Nachtrag est en cours. | W4 |
| 170 | **Genehmigt** : Menge genehmigt → Menge NT, Rest ↑, alarme disparaît (§4.3) | EXISTE | `pj/lvLose.js:106-135` ; cloche rangée `pj/c/LvWaechter.jsx:41` | Avec la Menge **demandée** (pas de Menge accordée distincte, E4) et `max` au lieu de somme (E5). | W3 |
| 171 | **Genehmigt** : Betrag → Budget gesamt du Los ↑ (§4.3) | PARTIEL | indirect : soll × preis `pj/lvLose.js:142` | Le budget monte des quantités × prix, pas du montant accordé. Égal si montant = Σ preis × menge. | W6 |
| 172 | **Genehmigt** : cellule Menge genehmigt rouge si vide (§4.3) | MANQUE | — | Contrôle à la décision (W3). | W3 |
| 173 | **Abgelehnt** : seulement compté (§4.3) | EXISTE | `abgelehnt` exclu partout `pj/nachtrag.js:283`, `pj/lvLose.js:109` | — | — |
| 174 | Transitions libres (retour arrière possible), pas d'historique (§4.3) | PARTIEL (app plus stricte) | `NACHTRAG_UEBERGANG` `pj/nachtrag.js:144` ; `verlauf` `pj/repository.js:692` | L'app impose un circuit et garde l'historique : **on garde l'app** (voir §A). | W3 |
| 175 | Dates beantragt / genehmigt saisies à la main (§4.3) | PARTIEL | `<status>Ts` automatiques `pj/repository.js:691` | Voir lignes 149, 152. | W3 |

## 14. Alarm-Zentrale — règles (§4.4)

| # | Élément du tableur (§) | Verdict | Où dans l'app (file:line) | Écart précis | Wagon |
|---|---|---|---|---|---|
| 176 | Tri des 17 positions par % Rest croissant, départage ordre LV (§4.4) | MANQUE | — | — | W4 |
| 177 | Colonnes : Position, Kurztext, % Rest, Status, Rest Menge, Ø Verbrauch, Reichweite, Erschöpft, NT-Vorschlag, NT-Bedarf, NT beantragt (§4.4) | MANQUE | — | Seules Position, Kurztext, Status, Rest existent (`pj/lvLose.js:139-143`). | W4 |
| 178 | Ligne-titre du bloc « Los · Projekt · Budget-Rest x % · Status » (§4.4, §9.7) | PARTIEL | titre de cloche `pj/lvLose.js:264` | Présent dans la cloche, pas comme en-tête d'une vue. | W4 |
| 179 | **Handlung 1** : (Alarm ou Erschöpft) **et** NT beantragt > 0 → « NT läuft – nachfassen » ; seuil D5 (§4.4) | MANQUE | — | Banc A1. | W4 |
| 180 | **Handlung 2** : (Alarm ou Erschöpft) **et** NT beantragt = 0 → « ➜ NT jetzt beantragen » ; seuil D5 (§4.4) | PARTIEL | cloche `lv_alarm` « Nachtrag beantragen » `pj/lvLose.js:241` ; bouton `pj/c/LvLosePanel.jsx:147` | La cloche sonne même si un Nachtrag est déjà en cours (pas de distinction 1/2). Banc A2. | W4 |
| 181 | **Handlung 3** : NT-Bedarf bis Projektende > 0 → « Prognose : NT einplanen » ; D8, D10 (§4.4) | MANQUE | — | Banc A3. | W4 |
| 182 | **Handlung 4** : Achtung → « beobachten » ; seuil D6 (§4.4) | MANQUE | — | Banc A4. | W4 |
| 183 | **Handlung 5** : sinon « – » (§4.4) | MANQUE | — | Banc A5. | W4 |
| 184 | Marquage : date Erschöpft < Projektende → rouge (§4.4, §7.2) | MANQUE | — | Banc A6. | W4 |
| 185 | Marquage : NT-Vorschlag > 0 / NT-Bedarf > 0 → rouge (§4.4, §7.2) | MANQUE | — | — | W4 |
| 186 | Pas de classement inter-Lose (§8) | MANQUE | — | Pas de vue Alarm-Zentrale ; à respecter dans W4 : un bloc par Los, pas de tri entre Lose. | W4 |
| 187 | Alarmes toujours **par Los et par position**, pas d'alarme sur le total (§8) | PARTIEL | `pj/lvLose.js:257-270` | Par Los : oui (une cloche par Los, positions listées dans le texte). Total : l'app sonne en plus (E7). | W4 |
| 188 | Cloche (app seule) : destinataires Projektmanager + GF, priorité, réarmement au changement d'étage (§—) | EXISTE (app seule) | `pj/lvLose.js:240-253` ; `pj/c/LvWaechter.jsx:36-41` | Le tableur n'envoie rien. Garder ; les nouvelles Handlungen deviennent des étages de cloche (W4). | W4 |
| 189 | Délais (Entwurf qui dort ≥ 14 j, genehmigt non facturé ≥ 7 j) (app seule, §3.6 « Fristen absents ») | EXISTE (app seule) | `pj/nachtrag.js:266` `nachtragUebersicht` (`altAbTagen`) | Le tableur n'en a pas. Garder, sans les mêler aux Handlungen. | — |

## 15. Formulaire NT-Antrag (§5)

| # | Élément du tableur (§) | Verdict | Où dans l'app (file:line) | Écart précis | Wagon |
|---|---|---|---|---|---|
| 190 | C4 choix du Los (liste, obligatoire) (§5) | PARTIEL | bouton « Nachtrag beantragen » par Los `pj/c/LvLosePanel.jsx:147` | Le Los est implicite (bouton du bloc), visible seulement en alarme. | W5 |
| 191 | Aide D4 « eigene Mengen in K überschreiben ; bei Los-Wechsel K leeren » (§5) | MANQUE | — | Dans l'app, vider la saisie au changement de Los automatiquement. | W5 |
| 192 | C6–C8 Auftraggeber, Vergabe-Nr., Maßnahme (§5) | PARTIEL | `projekt.vertrag` `pj/lvImport.js:91` | Données présentes, pas dans le PDF (`pj/export.js:23-31` imprime Kunde, Projekt-Nr. du projet, Share-ID, SAP, A-Nummern). | W5 |
| 193 | C9–C12 Projekt-Nr., Projekt, Bestell-Nr., Zeitraum **du Los** (§5) | PARTIEL | `los.*` `pj/lvImport.js:93-94` | Présents ; le PDF imprime le Zeitraum **du projet** (`pj/export.js:29`), pas du Los. | W5 |
| 194 | M6 Nachtrag-Nr. (libre, non relié au registre) (§5) | PARTIEL | `n.nr` imprimé `pj/export.js:22` | L'app imprime son numéro N-… (relié : mieux). | W5 |
| 195 | M7 Datum = TODAY() (volatile) (§5, §9.10-6) | MANQUE | — | À **figer** à la génération (E11). | W5 |
| 196 | M8 Budget bisher netto (§5) | MANQUE | — | — | W5 |
| 197 | M9 Rest Budget netto (§5) | MANQUE | — | — | W5 |
| 198 | M10 % Rest Budget (§5) | MANQUE | — | — | W5 |
| 199 | M11 Budget-Status (§5) | MANQUE | — | — | W5 |
| 200 | M12 Budget neu (mit NT) netto = bisher + NACHTRAG NETTO (§5) | MANQUE | — | — | W5 |
| 201 | Tableau B–I : Position, Kurztext, Preis, Menge gesamt, bezahlt, Rest, % Rest, Status (§5) | PARTIEL | données `losStand().positionen` `pj/lvLose.js:133-145` | Données présentes ; le PDF n'a qu'une ligne (`pj/export.js:39-46`). | W5 |
| 202 | J Vorschlag Menge = max(NT-Vorschlag, NT-Bedarf bis Projektende) (§5) | PARTIEL | `nachtragMindestMenge` `pj/lvLose.js:205` | Ni Ziel-Rest ni prévision (lignes 80, 85). | W5 |
| 203 | K Menge NT (Eingabe) — surcharge (§5) | PARTIEL | « Bearbeiten » `pj/c/ProjekteBereich.jsx:1162` (`NachtragBearbeiten`) | On corrige après création, et seulement la Menge globale / le Betrag (pas `positionen[]`, `pj/repository.js:770`). | W5 |
| 204 | L Menge NT Antrag = K sinon J (§5) | MANQUE | — | — | W5 |
| 205 | M Betrag NT netto = Preis × L (§5) | PARTIEL | `betrag` par position `pj/lvLose.js:222` | Calculé, non stocké, non imprimé. | W5 |
| 206 | Totaux : NACHTRAG NETTO, MwSt., NACHTRAG BRUTTO (§5) | PARTIEL | « Summe » `pj/export.js:45` | Netto seul ; pas de MwSt / brutto. | W5 |
| 207 | Note B34 « Vorschlag = größerer Wert aus … » (§5) | MANQUE | — | — | W5 |
| 208 | Signatures « Ort, Datum · Auftragnehmer · Auftraggeber » (§5) | MANQUE | — | Bloc de signatures au PDF ; le nom de l'Auftragnehmer vient des réglages de l'app, jamais en dur. | W5 |
| 209 | Mise en page imprimable paysage (§1.4) | PARTIEL | `erzeugePremiumPdf` `pj/c/ProjekteBereich.jsx:417` | PDF existant (portrait, gabarit maison). | W5 |
| 210 | « Ins Register übernehmen » (amélioration suggérée §5) | PARTIEL | `nachtragErfassen` avec `positionen` `pj/c/LvLosePanel.jsx:185-188` | L'app **écrit déjà** au registre (mieux que le tableur) ; à brancher sur le formulaire (statut de départ : voir §A). | W5 |

## 16. Mises en forme conditionnelles significatives (§7.1, §7.2, §7.3)

| # | Élément du tableur (§) | Verdict | Où dans l'app (file:line) | Écart précis | Wagon |
|---|---|---|---|---|---|
| 211 | Palette statut OK / Achtung / Alarm / Erschöpft / erreur / Entwurf / beobachten (§7.1) | PARTIEL | pastilles `CHIP` `pj/c/LvLosePanel.jsx:30` (gris / orange / rouge) ; `STATUS_CHIP` `pj/c/ProjekteBereich.jsx:43` | Pas de vert pour OK (gris), pas de nuance Erschöpft foncé, pas de bleu « beobachten ». Utiliser les classes `kf-chip` existantes ; une teinte manquante se pose dans le CSS du module. | W2 |
| 212 | Statut position / budget coloré (G7, N11:N28) (§7.2) | PARTIEL | `pj/c/LvLosePanel.jsx:90, 113` | Couleurs, mais sans Achtung. | W2 |
| 213 | % Rest en police rouge ≤ D5 / ocre ≤ D6 (C5, G6, M11:M27) (§7.2) | MANQUE | — | — | W2 |
| 214 | Erschöpft voraussichtl. < Projektende → rouge (V11:V27) (§7.2) | MANQUE | — | — | W4 |
| 215 | K4 POS. ALARM > 0 → rouge (§7.2) | EXISTE | pastille orange `pj/c/LvLosePanel.jsx:91` | Orange au lieu de rouge. | W2 |
| 216 | R NT-Vorschlag > 0 fond rouge ; W NT-Bedarf > 0 fond ocre (§7.2) | MANQUE | — | — | W4 |
| 217 | Status LN : Bezahlt vert / RE offen ocre / erreurs rouge clair (H34:H333) (§7.2) | PARTIEL | `pj/c/LvLosePanel.jsx:130` (gris = abgezogen, orange = offen) | Deux couleurs, pas d'état « erreur ». | W2 |
| 218 | Abweichung en valeur absolue > 1 € → ocre (J34:J333) (§7.2) | PARTIEL | message global `pj/c/LvLosePanel.jsx:98` | Pas par ligne. | W2 |
| 219 | Nachträge : Los en couleur du Los (B14:B213) (§7.2) | MANQUE | — | — | W3 |
| 220 | Nachträge : statut Genehmigt vert / Beantragt ocre / Abgelehnt rouge / Entwurf gris (J14:J213) (§7.2) | EXISTE | `STATUS_CHIP` `pj/c/ProjekteBereich.jsx:43` | Même logique, sept statuts. | — |
| 221 | Nachträge : Menge genehmigt vide alors que Genehmigt → rouge (K14:K213) (§7.2) | MANQUE | — | Ligne 172. | W3 |
| 222 | Alarm-Zentrale : Handlung JETZT / nachfassen rouge plein, Prognose ocre, beobachten bleu (§7.2) | MANQUE | — | — | W4 |
| 223 | NT-Antrag : ligne demandée (L > 0) en ocre ; statut et % colorés (§7.2) | MANQUE | — | — | W5 |
| 224 | Cockpit : indicateur de tuile Alarm rouge / Achtung ocre / OK vert (§7.2) | PARTIEL | pastille projet `pj/c/LvLosePanel.jsx:196` | Un seul état par projet. | W2 |
| 225 | Cockpit : % Rest ≤ D5 rouge (tuiles, Gesamt, Vergleich) ; Alarme > 0 rouge / = 0 vert (§7.2) | MANQUE | — | — | W2 |
| 226 | Cockpit : badges Handlungsbedarf + liseré coloré (§7.2) | MANQUE | — | — | W4 |
| 227 | Couleur fixe par Los (titres, barres) (§7.1, §7.2) | MANQUE | — | Ligne 34. | W6 |
| 228 | Formats : montants `#,##0.00 €` (Cockpit sans décimales), zéro « – » ; quantités 1 déc. ; % 1 déc. ; dates TT.MM.JJJJ (§7.3) | PARTIEL | `euro()` (`src/lib/format.js`, lu), `de()` 3 déc. `pj/c/LvLosePanel.jsx:31`, `pct()` entier `:32` | % arrondis à l'entier (tableur : 1 décimale) ; zéro affiché « 0 ». | W2 |

## 17. Séparation des 4 Lose et agrégation (§8)

| # | Élément du tableur (§) | Verdict | Où dans l'app (file:line) | Écart précis | Wagon |
|---|---|---|---|---|---|
| 229 | Chaque Los tenu à part (LN, factures, positions, KPI) (§8) | EXISTE | `los.*` + `losStand` par Los `pj/lvLose.js:183` | — | — |
| 230 | Seuils, TVA, dates, Ziel-Rest **communs** (§8) | PARTIEL | `lvSchwelle` par projet `pj/lvLose.js:182` | Commun au projet : OK ; les autres paramètres manquent (W6). | W6 |
| 231 | Registre Nachträge unique, filtré par Los (§8) | PARTIEL | `state:nachtraege` unique `pj/logic.js:28`, filtre `ref === lv:<losId>` `pj/lvLose.js:109` | Filtre par Los seulement pour le calcul ; pas à l'écran. | W3 |
| 232 | Seul contrôle inter-Lose : unicité de la Rechnungs-Nr. (§8) | MANQUE | `pj/lvLose.js:91-98` attribue sans signaler | Ligne 62. | W2 |
| 233 | Un seul composant « Los » paramétré par l'identifiant (§8) | EXISTE | `LosBlock` `pj/c/LvLosePanel.jsx:82` | — | — |
| 234 | Totaux Cockpit = **sommes explicites** des Lose (§8) | EXISTE | `pj/lvLose.js:184-198` | Somme sur N Lose (pas figé à 4). | — |
| 235 | « in n Los(en) » = nombre de Lose avec alarme (§8) | EXISTE | `alarmLose` `pj/lvLose.js:197` | L'alarme d'un Los compte aussi le budget (`pj/lvLose.js:172`) ; le tableur ne compte que POS. ALARM > 0. Petit écart, à aligner derrière l'interrupteur. | W2 |
| 236 | Limites fixes (4 Lose, 17 positions, 300 LN, 200 lignes, 13 mois) (§8) | EXISTE (sans limite) | — | L'app n'a pas ces plafonds ; garder sans plafond. Le banc « 4 Lose » utilise un jeu fictif de 4 Lose × 17 positions. | — |

## 18. Hors tableur, demandé par T51 : le projet dans le Wochenplan (W1)

| # | Élément | Verdict | Où dans l'app (file:line) | Écart précis | Wagon |
|---|---|---|---|---|---|
| 237 | Einsatz → Projekt (pnr, sinon A-Nr., sinon Baustelle) | EXISTE | `pj/logic.js:75` `gehoertZuProjekt` | Ne regarde pas `los.projektNr` : un Einsatz qui porte la Projekt-Nr. **d'un Los** n'appartient à aucun projet. | W1 |
| 238 | Einsatz → Los | MANQUE | — | Fonction pure `einsatzZuordnung(e, projekte)` → `{ projekt, los (ou null) }` à écrire dans `pj/`. | W1 |
| 239 | Pastille Projekt / Los sur le Kasten | MANQUE | champ Projekt-Nr. `App.jsx:10282` | Le Kasten vit dans `PlanEdit` (`App.jsx:6934`) : poser la pastille exige `App.jsx` → **FAUTE à A.chef-uniques**. Le composant lui-même se fait dans `pj/c/`. | W1 |
| 240 | Filtre « Projekt / Los » dans le Wochenplan | MANQUE | facettes `App.jsx:11941-11945` (Kunde `:11942`) | Même règle : composant dans `pj/c/`, montage dans `App.jsx` → **FAUTE à A.chef-uniques**. | W1 |
| 241 | Heures planifiées du Los (suivi A × Los) | MANQUE | `pj/logic.js:139` `projektIst` (par projet) | Une fois W1 posé, `projektIst` peut être découpé par Los (extension, pas tableur). | W1 |

---

## A. Rapprochement des circuits — correspondance DÉCLARÉE

Les deux vocabulaires restent. Le code garde `NACHTRAG_UEBERGANG` (`pj/nachtrag.js:144`) comme **seule** table de transitions (le repository et l'écran la lisent déjà, `pj/repository.js:686`, `pj/c/ProjekteBereich.jsx:1076`). Le Tracker ne crée **pas** une seconde liste de statuts : il **lit** le statut de l'app et l'**affiche** sous le mot du tableur, par une table de correspondance déclarée (proposée : `TRACKER_STATUS_AUS_APP` dans un nouveau `pj/tracker.js`). Aucun des deux n'écrase l'autre : l'écran actuel (interrupteur AUS) montre toujours les sept mots de l'app.

### A.1 Statuts du Nachtrag

| Statut de l'app (`pj/nachtrag.js:138`) | Mot du tableur affiché (§4.3) | Effet « tableur » dans le Tracker | Remarque |
|---|---|---|---|
| `erfasst` (Erfasst) | **Entwurf** | aucun | — |
| `pruefung` (In Prüfung) | **Entwurf** (sous-mot « in Prüfung ») | aucun | Le tableur n'a pas d'étape de relecture interne (§3.6 « geprüft absent ») : c'est encore un brouillon vu du client. |
| `eingereicht` (Eingereicht) | **Beantragt** | Menge → « NT beantragt (offen) » ; Handlung « NT läuft – nachfassen » | « beantragt am » = `eingereichtTs`. |
| `genehmigt` (Genehmigt, décision GF) | **Genehmigt** | Menge accordée → Menge NT ; budget ↑ | « genehmigt am » = `genehmigtTs`. La décision reste réservée à la GF (`pj/nachtrag.js:161`). |
| `abgerechnet` (Abgerechnet) | **Genehmigt** (sous-mot « abgerechnet ») | comme Genehmigt | Le tableur facture au niveau LN, pas du NT (§3.6) ; l'app compte déjà abgerechnet comme accordé (`pj/lvLose.js:109`). |
| `abgelehnt` (Abgelehnt, décision GF) | **Abgelehnt** | compté seulement | — |
| `storniert` (Storniert) | *(non affiché dans le registre Tracker ; filtre « stornierte zeigen »)* | aucun | Pas d'équivalent tableur (une ligne effacée). |

Sens inverse (quand on agit depuis le Tracker) : « Entwurf » = créer (`erfasst`) ; « Beantragt » = passer le circuit `erfasst → pruefung → eingereicht` (deux pas, chacun permis par la table ; on ne saute pas `pruefung`) ; « Genehmigt / Abgelehnt » = pas `eingereicht → genehmigt/abgelehnt` (GF seulement). Les retours arrière libres du tableur (§4.3) ne sont **pas** repris : seul ce que la table permet est proposé.

Point de passage, NT-Antrag → registre : le formulaire crée le Nachtrag en `erfasst` (comme aujourd'hui, `pj/c/LvLosePanel.jsx:185`) ; il ne le pose **pas** directement en « Beantragt », puisque `erfasst → eingereicht` n'existe pas dans la table.

### A.2 Statuts LN / facture

| État du tableur (§3.1) | État de l'app (`pj/lvLose.js:61`) | Correspondance déclarée |
|---|---|---|
| (vide) | pas d'Abruf | = |
| LN fehlt | impossible (LN obligatoire, `pj/c/LvLosePanel.jsx:71`) | jamais affiché |
| ⚠ Doppelt | — | **nouveau contrôle** (W2), prioritaire sur les autres, comme au tableur |
| RE fehlt | `ohne_rechnung`, `rechnung_fehlt` | RE fehlt (sous-mot : « ohne Nr. » / « nicht im Register ») |
| RE offen | `nicht_validiert` **+** (validé mais pas payé, si E2 retient la date de paiement) | RE offen |
| Bezahlt | `gezaehlt` **+** date de paiement (si E2 = paiement) ; sinon `gezaehlt` seul | Bezahlt |

### A.3 Étages d'alarme

| Tableur (§4.1) | App (`pj/lvLose.js:69`) |
|---|---|
| « – » | `ohne_lv` |
| Erschöpft – NT | `erschoepft` **et** `ueber` |
| Alarm – NT beantragen | `nachtrag` |
| Achtung | *(nouvel étage `achtung`, seulement si l'interrupteur est AN ; sans cloche)* |
| OK | `ok` |

---

## B. Écarts à trancher par le propriétaire

| # | Écart | Ce que fait le tableur | Ce que fait l'app | Recommandation |
|---|---|---|---|---|
| E1 | Doublon de Rechnungs-Nr. : sur 1 Los ou sur les 4 ? (§9.10-2) | La formule contrôle sur **les 4 Lose** ; le texte d'aide dit « im selben Los ». | Aucun contrôle. | Contrôle **sur tous les Lose du projet** (la formule), et corriger le texte d'aide. Une facture ne peut appartenir qu'à un Los. |
| E2 | Quand un LN « compte » : payé par le maître d'ouvrage, ou facture validée ? | Date de paiement. | Facture écrite + validée par le LN-Management. | Ajouter la date de paiement sur l'Abruf (saisie dans la vue Los) et, sous l'interrupteur AN, compter **au paiement** comme le tableur ; montrer à part « validé, pas encore payé » (= RE offen). AUS : règle actuelle inchangée. |
| E3 | Deux bases : budget sur montants de factures, positions sur quantités LN (§9.10-3) ; TTC ÷ (1 + MwSt) vs netto | Budget = factures **TTC saisies** ÷ (1 + MwSt) ; positions = quantités ; contrôle d'écart à 1 € par LN. | Budget = **netto du registre** des factures appariées ; positions = quantités ; contrôle global à 2 %. | Garder les deux bases (le tableur aussi les garde) ; lire le **netto du registre** (pas de ressaisie du TTC, pas de MwSt dans le calcul du budget) ; ajouter l'écart **par LN** en euros (seuil 1 €, paramétrable). MwSt seulement pour l'affichage brutto et le NT-Antrag. |
| E4 | Menge genehmigt distincte de la Menge beantragt | Deux colonnes ; le client peut accorder moins. | Une seule Menge par position. | Ajouter `positionen[].mengeGenehmigt` saisie **à la décision** (pré-remplie = Menge demandée) ; c'est elle qui alimente le LV. Ancien Nachtrag sans ce champ : lu = Menge demandée (aucune migration). |
| E5 | Menge NT : somme (tableur) ou maximum (app) entre la NT manuelle du LV et le registre | Somme. | Max (pour ne pas compter deux fois un NT repris par le client dans son fichier). | Sous AN : **somme** de la NT manuelle saisie **dans l'app** + registre, et la colonne « Menge - NT » de l'import gardée à part, avec un avertissement si elle diffère. À trancher : le propriétaire saisit-il les NT hors registre ? |
| E6 | NT-Vorschlag : viser Ziel-Rest (50 %) ou juste sortir du seuil (25 %) | ⌈gesamt × Ziel − Rest⌉, seulement en Alarm / Erschöpft ; puis max avec la prévision au NT-Antrag. | Plus petit m qui sort du seuil. | Reprendre la formule du tableur **telle quelle** (approximation comprise, §3.3) sous AN ; garder `nachtragMindestMenge` pour l'écran AUS. |
| E7 | Alarme sur le total du projet | Aucune (« Status gesamt » informatif). | Cloche `gesamt` (`pj/lvLose.js:267`). | Garder la cloche (elle protège) mais l'**afficher** comme information dans le Cockpit ; à trancher si elle doit continuer de sonner. |
| E8 | Courbe mensuelle avec le budget **actuel** (NT inclus) pour les mois passés (§9.10-4) | Budget actuel. | — | Reproduire (simple, comme le tableur) ; mentionner sous la courbe « Budget heute, inkl. genehmigter NT ». Historiser plus tard si demandé. |
| E9 | Fenêtre de la courbe figée à 13 mois | 13 mois depuis Projektbeginn. | — | De Projektbeginn à Projektende (au moins jusqu'au mois courant), plafond 36 mois. |
| E10 | NT-Nr. : libre (tableur) ou tirée par l'app | Libre, plusieurs lignes au même n°. | « N-001 » par projet (serveur). | Garder le numéro de l'app (unique, sans collision) ; ajouter un champ libre « Nr. beim Auftraggeber ». |
| E11 | Date du NT-Antrag = TODAY() volatile (§9.10-6) | Change à chaque ouverture. | — | **Figer** la date à la génération du PDF et la stocker sur le Nachtrag (`antragDatum`) ; réimprimer garde la date. |
| E12 | Budget du Los commandé (J écrasable) et NT manuel en € (K) (§9.10-7) | Deux saisies manuelles indépendantes (Menge NT dans LV, montant dans Parameter K). | Budget = Σ prix × soll, pas de saisie. | Ajouter `los.budgetNetto` (vide = LV netto) et `los.ntManuellNetto` ; avertir quand la Menge NT manuelle et le montant manuel ne concordent pas (le tableur laisse l'utilisateur seul). |
| E13 | Libellés « 25 % » écrits en dur alors que le seuil est réglable | Libellé figé « Alarmgrenze 25 % » (§1.4). | `pj/lvLose.js:241`, `pj/c/LvLosePanel.jsx:25,27,91`, `src/modules/koordination/logic.js:2311`. | Générer le libellé depuis le paramètre (dans `pj/`) ; la tuile GF de `koordination` est hors périmètre → **FAUTE à A.chef-uniques** (ou laisser tant que le seuil reste 25 %). |
| E14 | % affiché : reste (tableur) ou consommé (app) | % Rest. | % consommé (`pj/lvLose.js:141`). | Sous AN : % **Rest** partout dans le Tracker ; AUS : inchangé. |
| E15 | Projektbeginn / Projektende : dates du projet ou paramètres propres | Paramètres D8 / D10. | `projekt.zeitraum` existe. | Lire `projekt.zeitraum` par défaut, surcharge possible dans Parameter du Tracker. |
| E16 | Nachträge sans Los (saisis à la main ou détectés par les heures) | N'existent pas : tout NT a un Los. | Possibles (`ref` vide ou autre). | Dans le registre Tracker : groupe « ohne Los » visible ; à la saisie manuelle dans le Tracker, Los obligatoire. |

---

## C. Plan de wagons W1–W6

Règles communes :
- **Fichiers** : uniquement `src/modules/projekte/` et `src/modules/einsatzsteuerung/`. `App.jsx`, `styles.js`, `roles.js`, `src/lib/` : **lecture seule**. Tout besoin d'hôte = « FAUTE à A.chef-uniques ».
- **Interrupteur** : `read_from["projekte:nachtrag_tracker"]`, lu par `schalterAn` (`src/data/backendFlag.js:169`, import en lecture). Constante `TRACKER_SCHALTER = "projekte:nachtrag_tracker"` dans `pj/tracker.js`. **AUS (absent ou autre valeur) = écran actuel strictement inchangé** (mêmes nœuds, mêmes `data-anker`, mêmes cloches). AN = onglets Tracker + règles du tableur.
- **Stockage** : clés KV existantes `state:projekte` et `state:nachtraege`. Les champs neufs sont **facultatifs** et lus avec une valeur par défaut → **aucune migration SQL**. Écriture par les portes existantes (`projekteRepository.aendern`, `nachtragErfassen`, `nachtragStatus`, `nachtragAendern`) — aucune porte neuve sauf mention.
- **Bancs** : `pj/__tests__/t51-*.test.js(x)`, jeu fictif commun `pj/__tests__/fixtures/t51-vier-lose.js` (4 Lose × 17 positions, prix et quantités inventés, LN et Nachträge fictifs, dates fictives). Chaque règle d'alarme a son banc ; un banc vérifie l'interrupteur AUS (rendu identique à l'actuel).

### W1 — Le projet dans le Wochenplan

| Rubrique | Contenu |
|---|---|
| Fichiers | `pj/einsatzProjekt.js` (neuf, pur : `einsatzZuordnung(e, projekte)` → `{ projekt, los (ou null) }`, élargit `gehoertZuProjekt` aux `los.projektNr`) ; `pj/c/EinsatzProjektChip.jsx` (neuf) ; `pj/c/ProjektLosFilter.jsx` (neuf) ; éventuellement `es/` pour un adaptateur de lecture du Kasten. `pj/logic.js:75` **non modifié** (la fonction neuve l'appelle). |
| Hôte | Montage de la pastille près de `App.jsx:10282` et de la facette près de `App.jsx:11942` → **FAUTE à A.chef-uniques** (remplacement d'un élément existant, aucune ligne insérée). |
| Migration | Non. |
| Interrupteur | AUS : ni pastille ni facette (le composant rend `null`). |
| Bancs | `t51-w1-einsatz-los.test.js` : Einsatz par pnr du projet, par pnr d'un Los, par A-Nr., par Baustelle, « ohne Los », deux projets qui se disputent un numéro ; `t51-w1-chip-aus.test.jsx` (AUS → rien). |
| Taille | S (pur + 2 petits composants ; l'hôte attend A.chef-uniques). |

### W2 — Cockpit + vue Los

| Rubrique | Contenu |
|---|---|
| Fichiers | `pj/tracker.js` (neuf, pur : `trackerLos(los, ctx)` = colonnes §2.4 F…X, KPI §3.4, statut LN à six états, doublons LN/RE, % Rest, Achtung ; `trackerProjekt(projekt, ctx)` = Gesamt §3.5, « Lose im Vergleich » ; `trackerMonate(…)` = vue mensuelle §3.5) ; `pj/c/TrackerCockpit.jsx`, `pj/c/TrackerLos.jsx`, `pj/c/TrackerKurve.jsx` (neufs) ; `pj/c/LvLosePanel.jsx` (bascule AN → onglets, AUS inchangé ; champs LN « Bemerkung » et « bezahlt am ») ; `pj/lvLose.js` (seulement exporter `stufeAus` / ajouter un paramètre `warn` facultatif, sans changer le résultat par défaut) ; CSS du module pour les teintes manquantes. |
| Hôte | Aucun si les onglets restent internes au panneau du projet. Si un Bereich « Nachtrag-Tracker » doit apparaître dans la navigation de la coque → **FAUTE à A.chef-uniques**. |
| Migration | Non (`abruf.bezahltAm`, `abruf.bemerkung` facultatifs). |
| Interrupteur | AUS : `LvLosePanel` rendu à l'identique (banc de non-régression sur les `data-testid` actuels). |
| Bancs | `t51-w2-ln-status.test.js` (six états, ordre des règles, ⚠ Doppelt sur LN dans le Los et RE sur tous les Lose, toutes occurrences marquées) ; `t51-w2-positionen.test.js` (F…X, SUMME, % Rest, Rest < 0) ; `t51-w2-kpi-los.test.js` (G4…M6, Letzter bez. LN avec et sans LN-Datum, Monate ab Start ≥ 1) ; `t51-w2-vier-lose-summen.test.js` (**totaux des 4 Lose sur le jeu fictif** : Budget, Bezahlt, Rest, % pondéré ≠ moyenne des %, RE offen, nb LN, POS. ALARM, « in n Los(en) », NT-Vorschlag €) ; `t51-w2-monate.test.js` (mois de Berlin, payé dans le mois, Rest fin de mois au budget actuel, % global) ; `t51-w2-aus.test.jsx`. |
| Taille | L (le plus gros : calculs + trois écrans). |

### W3 — Liste Nachträge + statuts

| Rubrique | Contenu |
|---|---|
| Fichiers | `pj/tracker.js` (table `TRACKER_STATUS_AUS_APP` §A.1, `uebersichtJeLos`) ; `pj/c/TrackerRegister.jsx` (neuf : une ligne par position, colonnes §2.5, filtres Los / statut / position, pastille Los, groupe « ohne Los ») ; `pj/repository.js` (`nachtragStatus` accepte `mengenGenehmigt` au pas `genehmigt` ; `nachtragAendern` accepte `positionen[]` en `erfasst`/`pruefung`) ; `pj/lvLose.js:106` (`nachtragMengenDesLos` lit `mengeGenehmigt ?? menge`) ; `pj/c/ProjekteBereich.jsx` (seulement le montage AN du registre ; liste actuelle intacte AUS). |
| Hôte | Aucun (droits existants `nachtrag` / `nachtrag_entscheiden`). |
| Migration | Non (`positionen[].mengeGenehmigt`, `nrKunde` facultatifs ; absent = Menge demandée). |
| Interrupteur | AUS : liste « NACHTRÄGE » actuelle ; `mengeGenehmigt` absent → calcul identique (banc). |
| Bancs | `t51-w3-statuskarte.test.js` (chaque statut app → mot tableur ; aucune transition hors `NACHTRAG_UEBERGANG`) ; `t51-w3-menge-genehmigt.test.js` (accord partiel → Menge NT = accordée ; vide au pas genehmigt → refus) ; `t51-w3-uebersicht-je-los.test.js` (compteurs et montants par Los sur 4 Lose fictifs, beantragt offen = seulement eingereicht) ; `t51-w3-aus.test.jsx`. |
| Taille | M. |

### W4 — Alarm-Zentrale

| Rubrique | Contenu |
|---|---|
| Fichiers | `pj/tracker.js` (`alarmZentrale(losStand, ctx)` : tri stable, colonnes §4.4, `handlung()` à cinq issues, prévision T/U/V/W, « NT beantragt (offen) » depuis les Nachträge `eingereicht` ; `handlungsbedarf()` top 3 + 1re facture RE offen) ; `pj/c/TrackerAlarm.jsx` (neuf, un bloc par Los) ; `pj/lvLose.js` `lvAlarme` (AN seulement : étage « NT läuft » qui ne réclame plus un nouveau Nachtrag, étage « Prognose » en priorité `info` ; AUS : cloches inchangées) ; `pj/c/LvWaechter.jsx` (passe l'interrupteur et les paramètres). |
| Hôte | Aucun (cloches par `notificationsRepository` existant). |
| Migration | Non. |
| Interrupteur | AUS : `lvAlarme` rend exactement les mêmes `meldungen` / `soll` (banc d'égalité sur le jeu fictif). |
| Bancs (un par règle) | `t51-w4-a1-nachfassen.test.js` (Alarm/Erschöpft + NT eingereicht > 0, seuil D5 au bord : = 25 % → alarme) ; `t51-w4-a2-jetzt-beantragen.test.js` (Alarm/Erschöpft + aucun NT en cours) ; `t51-w4-a3-prognose.test.js` (NT-Bedarf > 0 avec D8/D10 fictifs ; 0 LN payé → neutralisé) ; `t51-w4-a4-beobachten.test.js` (Achtung, seuil D6 au bord) ; `t51-w4-a5-nichts.test.js` (« – ») ; `t51-w4-a6-erschoepft-vor-ende.test.js` (date < Projektende) ; `t51-w4-tri.test.js` (égalité → ordre LV) ; `t51-w4-handlungsbedarf.test.js` (score, top 3, « Keine kritischen Positionen », 1re facture RE offen + « +n weitere ») ; `t51-w4-gesamt-info.test.js` (E7) ; `t51-w4-glocke-aus.test.js`. |
| Taille | M. |

### W5 — NT-Antrag

| Rubrique | Contenu |
|---|---|
| Fichiers | `pj/tracker.js` (`ntAntrag(los, ctx, eingaben)` : en-tête §5, J = max(R, W), L = K sinon J, M, totaux netto / MwSt / brutto, Budget neu) ; `pj/c/TrackerAntrag.jsx` (neuf : choix du Los, saisie K vidée au changement de Los, bouton « Ins Register übernehmen » → `nachtragErfassen` en `erfasst` avec `positionen`) ; `pj/export.js` (nouvelle fonction `ntAntragDokument` à côté de `nachtragDokument`, qui reste intacte ; date figée `antragDatum` ; signatures). |
| Hôte | Aucun (PDF par le gabarit existant, importé). Si le gabarit exige un format paysage absent de `src/lib/` → **FAUTE à A.chef-uniques** (sinon portrait). |
| Migration | Non (`antragDatum`, `nrKunde` facultatifs). |
| Interrupteur | AUS : bouton « Nachtrag beantragen » et PDF actuels inchangés. |
| Bancs | `t51-w5-vorschlag.test.js` (formule §3.3 ⌈gesamt × Ziel − Rest⌉, seulement Alarm/Erschöpft, plancher 0 ; max avec NT-Bedarf) ; `t51-w5-summen.test.js` (netto, MwSt, brutto, Budget neu, sur jeu fictif) ; `t51-w5-datum-fest.test.js` (deux générations à deux jours d'écart → même date) ; `t51-w5-ins-register.test.js` (une position par ligne L > 0, statut `erfasst`, ref `lv:<losId>`) ; `t51-w5-aus.test.jsx`. |
| Taille | M. |

### W6 — Parameter / LV

| Rubrique | Contenu |
|---|---|
| Fichiers | `pj/tracker.js` (`trackerParameter(projekt)` avec défauts : Alarm 0,25, Warn 0,40, MwSt 0,19, Ziel 0,50, Beginn/Ende = `projekt.zeitraum`, tolérance 1 €) ; `pj/c/TrackerParameter.jsx` (neuf : seuils, MwSt, dates, Auftraggeber / Vergabe / Maßnahme, table des Lose : libellé court, Bestell-Nr., budget commandé, NT manuel €, couleur parmi 4 teintes) ; `pj/c/TrackerLv.jsx` (neuf : édition Preis / Menge LV / Menge NT manuelle par Los) ; `pj/lvLose.js:182` (lire `projekt.tracker.alarm` si présent, sinon `lvSchwelle`) ; `pj/lvImport.js` (aucun changement de règle ; le ré-import ne doit pas écraser les saisies W6 : banc). |
| Hôte | Aucun. Libellé « 25 % » de la tuile GF (`src/modules/koordination/logic.js:2311`) → **FAUTE à A.chef-uniques** (E13). |
| Migration | Non (`projekt.tracker = { … }`, `los.budgetNetto`, `los.ntManuellNetto`, `los.farbe`, `los.kurz` facultatifs). |
| Interrupteur | AUS : onglet invisible, paramètres ignorés, `lvSchwelle` seul comme aujourd'hui. |
| Bancs | `t51-w6-parameter-defaut.test.js` (projet sans `tracker` → mêmes résultats qu'aujourd'hui) ; `t51-w6-budget-los.test.js` (J vide = LV netto ; J saisi ; L = J + K + Σ genehmigt du Los) ; `t51-w6-reimport.test.js` (ré-import garde budget, NT manuel, couleur) ; `t51-w6-libelle-seuil.test.js` (seuil 30 % → aucun « 25 % » dans les textes de `pj/`). |
| Taille | M. |

Ordre conseillé : **W6 → W2 → W3 → W4 → W5**, W1 en parallèle (pur + composants, en attente de l'hôte). W6 d'abord parce que tous les calculs lisent ses paramètres ; W4 après W3 parce que « NT läuft » lit le statut `eingereicht` et la Menge des positions.
