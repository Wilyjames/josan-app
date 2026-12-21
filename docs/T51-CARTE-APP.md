# T51 — CARTE DE L'APP : ce que l'app sait déjà faire pour le suivi des Nachträge

Auteur : M1.ba-04 · 12.11.2026 · base prod 33b @ed6b4c7ad0 · branche `m1/t51-nachtrag-1112`.
Inventaire SANS code, pour la correspondance « tableur → app » (concepts/T51.md, étape 1). Aucun nom réel, aucun montant réel.
Les chemins sont relatifs à `src/modules/projekte/` sauf mention contraire. `file:line` = ligne de la déclaration au commit de base.

## 0. Vue d'ensemble — deux suivis parallèles qui ne se parlent qu'à un endroit

| Suivi | Source | Unité | Seuil | Cloche |
|---|---|---|---|---|
| **A. Budget du projet** (heures du Wochenplan × Preiskatalog) | `logic.js` `projektIst` / `budgetStand` | € | ≥ 80 % « warnung », ≥ 100 % « ueber » | **aucune** (bandeau à l'écran seulement) |
| **B. LV & Lose** (positions LV, Abrufe LN + facture) | `lvLose.js` `losStand` / `projektLvStand` | Menge et € netto | Rest ≤ 25 % « nachtrag », = 0 « erschoepft », < 0 « ueber » | `lv_alarm` → Projektmanager + GF |
| **C. Nachträge** (le circuit) | `nachtrag.js` + `repository.js` | € (`betrag`) | Entwurf qui dort ≥ 14 j, genehmigt non facturé ≥ 7 j | `nachtrag_eingereicht` / `_entschieden` / `_abrechenbar` |

**Le seul pont B ↔ C** : un Nachtrag de référence `ref: "lv:<losId>"` au statut `genehmigt` ou `abgerechnet` ajoute ses `positionen[].menge` à la Menge-NT du Los (`lvLose.js:106` `nachtragMengenDesLos`, lu par `losStand` `lvLose.js:132`).
**Le seul pont A ↔ C** : les Nachträge `genehmigt`/`abgerechnet` élargissent le cadre du budget (`logic.js:346` `budgetStand`, via `nachtragErloesCt` `nachtrag.js:196`).
Il n'existe **aucun lien Einsatz → Los** (voir §8).

---

## 1. `lvLose.js` — le suivi par positions LV et par Los (pur, sans stockage)

### 1.1 Données (sur le projet, `state:projekte`)
| Champ | Sens | Écrit par |
|---|---|---|
| `projekt.vertrag` `{ auftraggeber, vergabeNr, massnahme }` | en-tête du contrat (≈ « Parameter » du tableur) | import xlsx `lvImport.js:81` |
| `projekt.lose[]` | un Los par feuille importée | import + `LvLosePanel` |
| `los.id` | `los_<projektNr>` | `lvImport.js:91` |
| `los.projektNr`, `los.titel`, `los.zeitraum {von,bis}`, `los.bestellNr` | identité et période du Los | import |
| `los.positionen[]` `{ nr, kurztext, einheit, preis, mengeLV, mengeNT }` | le LV (prix × quantité) | import |
| `los.abrufe[]` `{ ln, datum, rechnungNr, mengen{nr:menge}, ausImport }` | les Leistungsnachweise (colonnes « LN n » ou saisie) | import + `LnErfassen` (LvLosePanel) |
| `los.rechnungsSchluessel[]` | clés supplémentaires pour reconnaître les factures du Los (Objekt/Baustelle) | LvLosePanel (champ texte) |
| `projekt.lvSchwelle` | seuil propre au projet (sinon 0,25) | **aucun écran ne le saisit** (lu `lvLose.js:182`) |

### 1.2 Fonctions
| Fonction | file:line | Calcul / règle | Statut |
|---|---|---|---|
| `LV_REST_SCHWELLE` | `lvLose.js:29` | 0,25 (25 % de reste) | seuil d'alarme par défaut |
| `LV_ABWEICHUNG_SCHWELLE` | `lvLose.js:30` | 0,02 | écart factures ↔ Mengen signalé au-delà de 2 % du Soll |
| `einheitAusKurztext` | `lvLose.js:38` | « [h] Text » → einheit `h` | |
| `bestaetigteRechnungsNr` | `lvLose.js:45` | factures validées par le LN-Management (`state` de rapprochement) | |
| `abrufStatus` | `lvLose.js:61` | un Abruf ne **compte** que si sa Rechnung existe (registre, ni storno ni Gutschrift) ET est validée ; sinon `grund` = `ohne_rechnung` / `rechnung_fehlt` / `nicht_validiert` | |
| `stufeAus` (interne) | `lvLose.js:69` | `ohne_lv` (Soll 0) · `ueber` (Rest < 0) · `erschoepft` (Rest = 0) · `nachtrag` (Rest/Soll ≤ seuil) · `ok` | les 5 états d'alarme |
| `rechnungenDesLos` | `lvLose.js:88` | factures du registre rattachées : n° cité par un Abruf du Los, sinon clé (projektNr / rechnungsSchluessel ↔ anr/baustelle/objekt) ET Leistungszeitraum dans le Zeitraum du Los ; un n° cité par un AUTRE Los lui appartient | |
| `nachtragMengenDesLos` | `lvLose.js:106` | Σ `positionen[].menge` des Nachträge `ref = lv:<losId>`, statut `genehmigt`/`abgerechnet` | **pont B↔C** |
| `losStand` | `lvLose.js:119` | par position : `soll = mengeLV + max(mengeNT import, mengeNT app)`, `ist` = Σ Mengen des Abrufe comptés, `offen` = non comptés, `rest = soll − ist`, `quote = ist/soll`, `betragSoll = preis × soll`, `betragIst = preis × ist`, `stufe`. Budget du Los : `soll = Σ betragSoll`, `nachAbrechnung` = Σ netto des factures **appariées** (Abruf compté) + Gutschriften, `nachMengen` = Σ betragIst, `rest`, `quote`, `stufe`, `abweichung` (> 2 %), `ohneLn` (factures du Los sans LN). `alarm` = une position OU le budget en `nachtrag/erschoepft/ueber` | ≈ feuille « Los » |
| `projektLvStand` | `lvLose.js:179` | agrège les Lose : `soll`, `nachAbrechnung`, `nachRechnungen`, `rest`, `quote`, `gesamtStufe` (25 % de la somme de TOUS les Lose), `stufe` (= le pire Los, rang ok < nachtrag < erschoepft < ueber), `alarmLose`, `alarmPositionen` | ≈ « Cockpit / Lose im Überblick » |
| `nachtragMindestMenge` | `lvLose.js:205` | plus petit entier m > 0 tel que (rest + m)/(soll + m) > seuil | proposition chiffrée |
| `nachtragVorschlagAusLos` | `lvLose.js:216` | préremplit un Nachtrag : `art: nicht_geplante_leistung`, titre « Nachtrag LV <projektNr> », une ligne par position en alarme (menge proposée × preis LV), `betrag` = somme | ≈ « NT-Antrag » prérempli |
| `LV_ALARM_PRAEFIX` / `LV_ALARM_TYP` | `lvLose.js:238-239` | `lv-alarm:` / `lv_alarm` | |
| `LV_ALARM_EMPFAENGER` | `lvLose.js:240` | `dispo:projektmanager`, `dispo:chefin` | **destinataires** |
| `lvAlarme` | `lvLose.js:247` | une cloche par Los en alarme (id `lv-alarm:<projekt>:<los>:<stufe>`, titre « <Projekt> · Los <Nr>: ≤ 25 % Rest — Nachtrag beantragen / ausgeschöpft / überschritten », texte = budget + positions), + une cloche « Gesamtsumme » par projet si `gesamtStufe` en alarme. Priorité `wichtig` (nachtrag) / `kritisch` (erschoepft, ueber). Changer d'étage sonne à nouveau ; revenir dans le cadre range la cloche | ≈ « Alarm-Zentrale » (partielle) |

### 1.3 Qui fait sonner
`components/LvWaechter.jsx:10` — lit `lvCockpitLesen`, calcule `lvAlarme`, envoie le lot (`sendeAlle`) et range les cloches périmées (`raeumeAuf`, préfixe `lv-alarm:`). Monté **dans la coque**, `koordination/components/KoordinationWaechter.jsx:115` (`return <LvWaechter />`), actif pour tout profil qui a le droit `projekte`.

---

## 2. `nachtrag.js` — le Nachtrag : détection, statuts, circuit, prévision (pur)

| Élément | file:line | Contenu |
|---|---|---|
| `NACHTRAG_ARTEN` | `nachtrag.js:27` | 8 arts §9.3 : mehrstunden, mehr_personal, verlaengerung, kundenaenderung, sondermaterial, zusatzfahrzeug, zusatzunterkunft, nicht_geplante_leistung |
| `NACHTRAG_WORT` | `nachtrag.js:30` | libellés allemands des 8 arts |
| `NACHTRAG_REGELN_STANDARD` | `nachtrag.js:38` | `stundenToleranz` 0,05 (5 %) ; `mindestBetragCt` 5000 (50 €) |
| `nachtragErkennen` | `nachtrag.js:54` | compare plan ↔ ist : heures > plan × 1,05 ; personnes, fin réelle > fin prévue (jours), demandes du client (texte), Sondermaterial, véhicules, places d'Unterkunft, prestations hors plan ; `summeCt`, `lohntSich` (≥ 50 €), `sicherheit` gemessen/hinweis | 
| `NACHTRAG_STATUS_WORT` | `nachtrag.js:138` | Erfasst · In Prüfung · Eingereicht · Genehmigt · Abgelehnt · Abgerechnet · Storniert |
| `NACHTRAG_UEBERGANG` | `nachtrag.js:144` | le circuit (voir §10) |
| `nachtragUebergangFehler` | `nachtrag.js:154` | refuse un pas hors table ; genehmigt/abgelehnt **réservé à la GF** (`istGf`) ; genehmigt à 0 € refusé sans motif |
| `betragCtVon` | `nachtrag.js:190` | lit `betragCt` (candidat) OU `betrag` € × 100 (stocké) |
| `nachtragErloesCt` | `nachtrag.js:196` | **l'Erlös n'existe que si `genehmigt` ou `abgerechnet`**, sinon 0 |
| `forecast` | `nachtrag.js:213` | Budget, Ist, Restkosten, `rahmenCt = budget + NT genehmigt`, `budgetQuote`, `ueberBudget`, Erlös sicher / möglich (NT offen hors abgelehnt/storniert), Marge sicher / möglich, `hinweis` « … noch nicht genehmigt » |
| `nachtragUebersicht` | `nachtrag.js:266` | compteurs par statut, `genehmigtCt`, `offenCt` (hors abgelehnt/storniert), `liegenGeblieben` : erfasst/pruefung **≥ 14 jours** (`altAbTagen`), genehmigt non abgerechnet **≥ 7 jours** (moitié) ; texte de synthèse | ≈ alarmes de délai (affichage seulement, **aucune cloche**) |
| `P15_SCHALTER` | `nachtrag.js:325` | `read_from["projekte:marge-ohne-erloes"]` : sans Erlös saisi, la marge est « nicht messbar » |
| `projektForecast` | `nachtrag.js:326` | `forecast` à partir du projet (`budget.basis`, `verbraucht`, `projekt.erloes`) |

**Absents** (à rapprocher du tableur) : aucune notion de délai VOB/B §2 Abs. 5/6 ni §650b BGB ; pas de montants « angemeldet / angeboten / geprüft / beauftragt » distincts — un seul `betrag` qui traverse le circuit ; pas de date d'Angebot ni de délai de réponse du client.

---

## 3. `logic.js` (partie Nachtrag / budget) et `repository.js` (le circuit écrit)

| Élément | file:line | Contenu |
|---|---|---|
| `PROJEKTE_KEY` / `NACHTRAG_KEY` | `logic.js:27-28` | `state:projekte` / `state:nachtraege` (app_state, KV) |
| `NACHTRAG_STATUS` | `logic.js:34` | la liste des 7 statuts (la même que `NACHTRAG_UEBERGANG`) |
| `NACHTRAG_TYP` | `logic.js:35` | types d'origine : stunden, funktion_fremd, material, zeitraum, ausfall, **budget** (= Nachtrag LV), frei |
| `gehoertZuProjekt` | `logic.js:75` | Einsatz ∈ projet : `e.pnr == projekt.pnr`, sinon `e.anr ∈ projekt.anrs`, sinon `e.baustelle ∈ projekt.baustellen` ; jamais par Kunde seul |
| `projektIst` | `logic.js:139` | heures du plan par fonction × prix (projet, sinon catalogue Kunde), jusqu'à `heute` ; Ausfall à part ; périodes KW/mois/an |
| `mitIstKorrektur` | `logic.js:283` | Ist corrigé à la main (n°109) |
| `budgetStand` | `logic.js:346` | `gesamt = budget.gesamt + NT genehmigt/abgerechnet` ; `quote = verbraucht/gesamt` ; `stufe` : ok · **warnung ≥ 0,8** · **ueber ≥ 1** · offen (pas de budget) · ohne_preis |
| `nachtragKandidaten` | `logic.js:370` | candidats : `st:` heures > Soll par fonction, `ff:` fonction hors Soll, `mat:`/`matf:` matériel, `zt:` Einsatz hors Zeitraum, `af:` Ausfallschicht bezahlt ; ref stable, un candidat déjà erfasst (non abgelehnt) ne revient pas |
| `budgetHinweis` | `logic.js:467` | bandeau « 80 % des Budgets erreicht » / « Budget überschritten » — **écran seulement** |
| `naechsteNachtragNr` | `logic.js:483` | repli local « N-001 » (nombre de Nachträge du projet + 1) |
| `nachtragErfassen` | `repository.js:624` | pose un Nachtrag `erfasst` ; Betreff obligatoire, Betrag ≥ 0 ; anti-doublon (même ref/typ/betreff/betrag/menge, saisi à l'instant) ; `positionen` pour un Nachtrag LV ; Verlauf `nachtrag_erfasst` |
| `nachtragStatus` | `repository.js:678` | applique `nachtragUebergangFehler` ; `abgerechnet` exige `rechnungNr` (`NACHTRAG_RECHNUNG_FEHLT` `repository.js:280`) ; horodate `<status>Ts`, ajoute au `verlauf` du Nachtrag ; Verlauf `nachtrag_<status>` ; cloches (§3.1) |
| `NACHTRAG_AENDERBAR` / `nachtragAendern` | `repository.js:764`, `:770` | modifier Betreff/Menge/Einheit/Betrag/Begründung tant que `erfasst`/`pruefung` |
| Portes | `repository.js:741`, `:807` | `nachtragErfassen`/`nachtragStatus`/`nachtragAendern` sous le droit `nachtrag` (master, chefin, projektmanager) ; décider sous `nachtrag_entscheiden` |
| Commande | `src/lib/befehle.metier.js:214` `nachtragEinreichen` | l'écran passe par elle : motif obligatoire pour abgelehnt/storniert, `istGf` = droit `nachtrag.entscheiden` (défaut master, chefin), Rechnungs-Nr. pour abgerechnet |

### 3.1 Cloches du circuit (`repository.js:707-729`, envoi groupé `sendeAlle`)
| Pas | Type | Destinataires | Priorité |
|---|---|---|---|
| → eingereicht | `nachtrag_eingereicht` | `NACHTRAG_EINGEREICHT_EMPFAENGER` `repository.js:278` = chefin (GF), statistiker | wichtig |
| → genehmigt / abgelehnt | `nachtrag_entschieden` | dispo:projektmanager | wichtig / info |
| → genehmigt | `nachtrag_abrechenbar` | `NACHTRAG_ABRECHENBAR_EMPFAENGER` `repository.js:281` = lnb (LN-Management, vue `ln`), projektmanager | wichtig |
| erfasst, pruefung, abgerechnet, storniert | — | aucune cloche | — |

---

## 4. `lvCockpit.js` — la lecture et la synthèse multi-projets

| Élément | file:line | Contenu |
|---|---|---|
| `LV_COCKPIT_QK` | `lvCockpit.js:12` | clé de requête partagée (LvWaechter, GfCockpit) |
| `lvCockpitLesen` | `lvCockpit.js:14` | lit `state:projekte`, `state:rechnreg`, le rapprochement des factures, `state:nachtraege` |
| `lvCockpitStand` | `lvCockpit.js:20` | sur tous les projets avec Lose : nombre de projets, de Lose, `alarmLose`, `alarmPositionen`, `ueber`, et le **Los le plus serré** (`knappster` : projet, Los, restQuote) |
| Tuile GF « LV & Nachträge » | `koordination/logic.js:2305` `lvKachel` (montée `:1813`, écran `koordination/components/GfCockpit.jsx:294`) | « n Lose im Alarm », Positionen ≤ 25 %, überschritten, knappstes Los ; couleur rot / orange / grün |

---

## 5. `nachtragNummer.js` — le numéro N-…

| Élément | file:line | Contenu |
|---|---|---|
| `nachtragBoden` | `nachtragNummer.js:18` | plus haut N-… vu localement pour le projet |
| `nachtragAnfrage` | `nachtragNummer.js:24` | une demande par geste (le rejeu de la file garde le même numéro) |
| `nachtragNrVergeben` | `nachtragNummer.js:27` | numéro tiré au serveur (`src/lib/serverNummer.js` `nummerZiehen`, domaine `nachtrag`, bereich = projektId) ; repli local `naechsteNachtragNr` ; format `N-001` — **par projet**, pas par Los |

---

## 6. `lvImport.js` — l'import « Mengenermittlung » xlsx (≈ feuilles « LV & Parameter »)

| Élément | file:line | Contenu |
|---|---|---|
| Règle | `lvImport.js:1-10` | une **feuille = un Los** ; en-tête cherché dans les 40 premières lignes (Positionen · Kurztext · Preis · Menge - LV [· Menge - NT] · LN n) ; méta à gauche : Vergabe-Nr., Maßnahme, Projekt-Nr., Projekt, Zeitraum, Bestell-Nr. ; contacts NON lus ; Rest-LV du fichier NON lu (recalculé) |
| `blattZeilen` | `lvImport.js:20` | lecture directe d'une feuille SheetJS |
| `zeitraumAus` | `lvImport.js:41` | « TT.MM.JJJJ – TT.MM.JJJJ » → `{von, bis}` |
| `lvAusWorkbook` | `lvImport.js:81` | → `{ vertrag, lose[], fehler[] }` (`kein_lv_kopf`, `keine_positionen`) |
| `loseZusammenfuehren` | `lvImport.js:102` | ré-import : même Projekt-Nr. → garde les Abrufe saisis et la Rechnungs-Nr./date posées dans l'app ; un Los absent du nouveau fichier reste |

---

## 7. `export.js` — les PDF

| Élément | file:line | Contenu |
|---|---|---|
| `nachtragDokument` | `export.js:19` | PDF d'UN Nachtrag pour le client : méta Kunde, Projekt-Nr., Share-ID, SAP-Nr., A-Nummern, Zeitraum (du projet), Status ; KPI Nachtrag/Menge/Betrag ; une ligne POSITION (Art, Betreff, Menge, Betrag) + Summe ; Begründung ; mention « von Hand erfasst » / « automatisch erkannt » ≈ **NT-Antrag** (partiel : une seule ligne, pas les `positionen[]` d'un Nachtrag LV, pas de Los, pas de base contractuelle) |
| `P16_SCHALTER` | `export.js:10` | `read_from["projekte:pdf-ohne-namen"]` : Betreff sans noms pour les types zeitraum/ausfall |
| `projektDokument` | `export.js:59` | export du projet Soll/Ist par période (KW/mois/an) |

---

## 8. Écrans

### 8.1 `components/ProjekteBereich.jsx` (1202 l.)
| Élément | file:line | Contenu |
|---|---|---|
| Droits | `:154` `darfSchreiben` = `nachtrag` · `:159` `darfProjekt` = `projekte` · `:162` `darfEntscheiden` = `nachtrag_entscheiden` | |
| Pastilles de statut | `:43` `STATUS_CHIP` | erfasst gris, pruefung/eingereicht orange, genehmigt vert, abgelehnt rouge, abgerechnet bleu, storniert gris |
| Libellés des pas | `:44` `AKTION_LABEL` | einreichen, genehmigt (Kunde), abgelehnt (Kunde), abgerechnet, zurück zu erfasst, zur Prüfung geben, stornieren |
| Liste des projets (étage 1) | `:431` et suivantes | cartes : Budget %, Kein Budget/Kein Preis, ✎ korrigiert, « n Nachtrag offen », « € genehmigt », Verbraucht, Soll, Ist, Abweichung ; compteur des Nachträge ouverts (erfasst/pruefung/eingereicht) |
| Candidats | `:214` `kandidaten` ; section `:966` « NACHTRAG-KANDIDATEN » ; bouton `:1018` « Als Nachtrag erfassen » (`erfassen` `:344`) ; `nachtragErkennen` `:972` | |
| Bandeau budget | `:221` `budgetHinweis` | 80 % / überschritten |
| Prévision | `:752` `projektForecast` | Marge sicher / möglich |
| Panneau LV & Lose | `:786` `<LvLosePanel … darf={darfProjekt} darfNachtrag={darfSchreiben}>` | |
| Liste « NACHTRÄGE » | `:1028` (`data-anker="projekte.nachtraege"`) ; synthèse `nachtragUebersicht` `:1032` ; saisie libre ; une carte par Nachtrag (`data-anker="chefin-nachtrag"`) : N°, statut, Betreff, Betrag, Menge, Typ, Begründung, Rechnungs-Nr. ; boutons des pas permis `:1076` (filtrés par `darfEntscheiden`) `:1129` ; champ « Grund der Entscheidung » ; PDF `:1127` ; Bearbeiten (`NachtragBearbeiten` `:1162`) ; motif décidé relu | ≈ feuille « Nachträge » (sans filtres ni colonnes de délai) |
| Pas avec confirmation | `statusSetzen` `:355` | « Bist du sicher? » pour genehmigt/abgelehnt/abgerechnet/storniert ; abgerechnet demande la Rechnungs-Nr. ; passe par `nachtragEinreichen` |
| Ressort | `pjBereiche.js` | 3 Bereiche : Projekte & Nachträge · Baustellen-Register · Preiskatalog — **pas de Bereich « Cockpit » ni « Alarm-Zentrale »** |

### 8.2 `components/LvLosePanel.jsx` (216 l.)
| Élément | file:line | Contenu |
|---|---|---|
| `LvLosePanel` | `:155` | lit registre + rapprochement + Nachträge, calcule `projektLvStand` ; en-tête : Auftraggeber · Vergabe-Nr. · Maßnahme ; « Alle Lose : abgerechnet / Soll · Rest · état » ; une carte par Los |
| `LosBlock` | `:82` | Projekt-Nr., titre, Zeitraum, pastille Budget, « n Positionen ≤ 25 % Rest », 2 barres (abgerechnet LN+Rechnung / nach LN-Mengen), « Rechnungen ohne LN », écart, positions inconnues ; tableau Position · Soll (dont NT) · Ist · Rest · % avec pastille ; liste des Abrufe (abgezogen / offen + motif) ; saisie de Rechnungs-Nr. ; clés de factures ; saisie d'un LN (`LnErfassen`) ; bouton « Nachtrag beantragen » si alarme `:149` |
| Import | `importieren` `:168` | xlsx → `lvAusWorkbook` → `loseZusammenfuehren` |
| Nachtrag depuis un Los | `nachtrag` `:178` | `nachtragVorschlagAusLos` → `nachtragErfassen({ ref: "lv:<losId>", typ: "budget", positionen, betrag, begruendung })` |

### 8.3 `components/LvWaechter.jsx` (46 l.)
Voir §1.3 — sans rendu (`return null`), le moteur des cloches `lv_alarm`.

---

## 9. (a) LE WOCHENPLAN — où un Einsatz connaît son Projekt et son Los

### 9.1 Ce qui existe
- **La cellule jour d'un Kasten porte les numéros de facturation** : `D.pnr` (Projekt-Nr.), `D.anr` (A-Nr.), `D.kunde`, `D.shareId`, `D.sap` — modèle `src/lib/woche.js:570` (`leererTag`), compactage `:454`, relecture `:576`.
- **Saisie à l'écran** : `src/legacy/App.jsx` dans `PlanEdit` (`:6934`) — A-Nr. `:10247`, Projekt-Nr. `:10282` (`ankerName="kasten-pnr"`), Share-ID/SAP juste après (bloc « 🧾 Rechnungsnummern »).
- **L'Einsatz calculé** (`src/lib/woche.js:806` `weekEinsaetze`) porte `pnr`, `anr`, `baustelle` (titre du Kasten), `shareId`, `sap` (`:843`).
- **Einsatz → Projekt** : `logic.js:75` `gehoertZuProjekt` (pnr, sinon A-Nr., sinon nom de Baustelle rattaché à la main `projekt.baustellen`). Utilisé par `projektIst` et le Baustellen-Register (`logic.js:494`).
- **Filtres existants du Wochenplan** : `src/legacy/App.jsx:11936-11946` — recherche libre (Baustelle · A-Nr. · Mitarbeiter) + facettes Status, **Kunde**, Mitarbeiter, Funktion, « mit Auto ». **Aucune facette Projekt ni Los.**

### 9.2 Ce qui MANQUE
- **Einsatz → Los : aucun lien.** Un Los a `los.projektNr` (de l'xlsx) ; un Einsatz a `D.pnr`. Rien ne compare les deux. Et `gehoertZuProjekt` ne regarde que `projekt.pnr` : si les 4 Lose portent chacun leur Projekt-Nr. (cas du tableur) et que le plan écrit la Projekt-Nr. du Los, l'Einsatz **n'appartient à aucun projet** tant que la Projekt-Nr. du Los n'est pas aussi dans `projekt.anrs`/`baustellen`.
- **Aucune pastille** projet/Los sur le Kasten, aucun lien vers le projet.

### 9.3 Où poser la pastille et le filtre (proposition, sans code)
1. **Une fonction pure** (dans `src/modules/projekte/`, par ex. un `einsatzProjekt.js`) : `einsatzZuordnung(e, projekte)` → `{ projekt, los | null }` : projet par `gehoertZuProjekt` **élargi** aux `los.projektNr` de chaque projet, puis Los par `e.pnr == los.projektNr` (sinon « ohne Los »). Bancs sur un jeu fictif de 4 Lose.
2. **La pastille** : dans le Kasten, à côté du champ Projekt-Nr. (`src/legacy/App.jsx:10282`). App.jsx = remplacement seulement : un composant `<EinsatzProjektChip day={D} … />` venu de `src/modules/projekte/components/` remplace un élément existant de la même ligne (aucune ligne insérée), derrière `read_from["projekte:nachtrag_tracker"]`. Clic → `zuSchirm("projekte", …)` (le mécanisme de `suche/ziel.js` déjà importé par ProjekteBereich.jsx:13).
3. **Le filtre** : une facette « Projekt / Los » à côté de « Kunde » (`src/legacy/App.jsx:11942`), même règle de remplacement ; les Einsätze sans Los restent visibles, marqués « ohne Los ».
4. Le module `src/modules/einsatzsteuerung/` n'héberge aujourd'hui ni le Kasten ni ses filtres (ils vivent dans `PlanEdit`) : le travail de T51 y passera par un composant importé, pas par une copie du plan.

---

## 10. (b) LE CIRCUIT `NACHTRAG_UEBERGANG` complet

Source unique : `nachtrag.js:144` (lue par l'écran `ProjekteBereich.jsx:1076`, la commande `befehle.metier.js:214` et le repository `repository.js:686`).

```
                ┌──────────── storniert (fin) ◄────────────┐
                │                                          │
 erfasst ──► pruefung ──► eingereicht ──► genehmigt ──► abgerechnet (fin)
   ▲  │         │  ▲          │   │
   │  └─────────┘  │          │   └──► abgelehnt ──► pruefung
   └── (zurück) ───┘          └──► pruefung (zurück)
```

| De | Vers | Qui | Condition | Effet | Cloche |
|---|---|---|---|---|---|
| (neu) | erfasst | droit `nachtrag` | Betreff, Betrag ≥ 0 ; anti-doublon | numéro N-… (serveur), Verlauf `nachtrag_erfasst` | — |
| erfasst | pruefung | `nachtrag` | — | `pruefungTs`, verlauf | — |
| erfasst | storniert | `nachtrag` | **motif obligatoire** | fin ; ne compte plus comme créance | — |
| pruefung | eingereicht | `nachtrag` | — | devient « Erlös möglich » (forecast) | `nachtrag_eingereicht` → GF, Statistiker |
| pruefung | erfasst | `nachtrag` | — | retour | — |
| pruefung | storniert | `nachtrag` | motif obligatoire | fin | — |
| eingereicht | genehmigt | **GF seulement** (`nachtrag_entscheiden`, `istGf`) | Betrag > 0 ou motif ; confirmation « Bist du sicher? » | **compte à l'Erlös** et au cadre du budget ; Menge-NT du Los si `ref lv:` | `nachtrag_entschieden` → Projektmanager ; `nachtrag_abrechenbar` → LN-Management, Projektmanager |
| eingereicht | abgelehnt | **GF seulement** | **motif obligatoire** ; confirmation | ne compte pas | `nachtrag_entschieden` (info) → Projektmanager |
| eingereicht | pruefung | `nachtrag` | — | retour pour retravailler | — |
| abgelehnt | pruefung | `nachtrag` | — | un refus se retravaille | — |
| genehmigt | abgerechnet | `nachtrag` | **Rechnungs-Nr. obligatoire** ; confirmation (irréversible) | `rechnungNr` posée ; fin | — |
| abgerechnet / storniert | — | — | aucun pas | fin | — |

Modification du contenu : seulement en `erfasst` / `pruefung` (`repository.js:764`). Délais affichés (pas de cloche) : erfasst/pruefung ≥ 14 j, genehmigt non abgerechnet ≥ 7 j (`nachtrag.js:266`).

**À rapprocher du tableur (et à DÉCLARER, sans écraser)** : le circuit n'a pas d'étapes « angemeldet » (annonce au client, VOB/B §2 Abs. 5/6 / §650b BGB), « Angebot » ni « beauftragt » distinctes de « genehmigt », et un seul montant traverse tout le circuit.

---

## 11. Résumé pour la correspondance tableur → app (ce que M1 pourra cocher)

| Feuille du tableur | Dans l'app | Verdict provisoire |
|---|---|---|
| Cockpit (Lose im Überblick, état par Los) | `projektLvStand` + en-tête de `LvLosePanel` ; tuile GF `lvKachel` | PARTIEL (pas de vue « Cockpit » dédiée ; pas de « n Alarme / Achtung / OK » par Los, un seul état) |
| Feuille par Los | `losStand` + `LosBlock` | PARTIEL (positions, Abrufe, budget : oui ; Nachträge du Los listés à part : non) |
| Alarm-Zentrale | `lvAlarme` (LV) ; `budgetHinweis` et `nachtragUebersicht` (écran) | PARTIEL (cloches LV seulement ; budget et délais sans cloche ; pas de vue centrale) |
| Nachträge | liste « NACHTRÄGE » de ProjekteBereich | PARTIEL (pas de filtres, pas de colonnes de délais, pas de Los) |
| NT-Antrag | `nachtragVorschlagAusLos` + `nachtragDokument` | PARTIEL (PDF une ligne ; positions LV non imprimées) |
| LV & Parameter | `lvImport.js` + `projekt.vertrag` | PARTIEL (seuil `lvSchwelle` sans écran ; pas de délais paramétrables) |
| Projekt dans le Wochenplan | `D.pnr` / `D.anr` + `gehoertZuProjekt` | MANQUE (Los, pastille, filtre) |
