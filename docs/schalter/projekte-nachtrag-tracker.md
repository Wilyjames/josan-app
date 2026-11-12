# Interrupteur `read_from["projekte:nachtrag_tracker"] = "an"` (T51, M1)

12.11.2026. Premier wagon : **W1** (M1.ba-14, branche `m1/t51-w1-1112`), « le projet dans le Wochenplan ». Plan : `docs/T51-W1-PLAN.md`.
État : **AUS partout** (aucune entrée). Aucune migration.
Les wagons suivants de T51 qui prennent la même clé s'ajoutent à la liste « Ce que l'interrupteur change ».

## Ce que l'interrupteur change (W1)
- **Kasten du Wochenplan** : à côté du champ Projekt-Nr., une pastille.
  - Elle affiche « 📁 <Projekt> · Los <Titel> », ou « · ohne Los ».
  - Elle affiche « ⚠ Projekt-Nr. mehrdeutig » quand deux Lose ou plus répondent, avec la liste des Lose possibles, et elle n'est alors pas cliquable (décision M1, E3).
  - Un clic ouvre Projekte sur ce projet, à sa liste NACHTRÄGE.
  - Elle n'apparaît qu'avec le droit `projekte`.
- **Filtres du Wochenplan** : une facette « Projekt / Los » après « Kunde ».
  - Options : par projet (alle Lose), par Los, ohne Los, ohne Projekt, mehrdeutig.
  - Les Einsätze sans Los restent visibles sous « alle Lose ».
- **Règle** : `src/modules/projekte/einsatzProjekt.js` `einsatzProjektLos`. Elle cherche le Los d'abord, par `los.projektNr`, puis l'appartenance d'aujourd'hui (`gehoertZuProjekt`).

## Ce que l'interrupteur change (W4, M1.ba-13, m1/t51-w4-1112)
- Onglet **Alarm-Zentrale** (`src/modules/projekte/components/TrackerAlarm.jsx`, monté par W2) : un bloc par Los, Handlungsbedarf, positions par % Rest.
- Cloches LV : `LvWaechter` appelle `lvAlarmeTracker` (trackerAlarm.js) au lieu de `lvAlarme`. Préfixe, type et destinataires sont les mêmes. Étages : jetzt (wichtig), jetzt-erschoepft (kritisch), laeuft « NT läuft – nachfassen » (wichtig), prognose (info). Pas de cloche « gesamt » (E7).
- AUS : `lvAlarme` à l'identique (banc t51-w4-glocke-aus), onglet null. Aucune migration.

## Ce que l'interrupteur change (W3, M1.ba-15, m1/t51-w3-1112) — plan `docs/T51-W3-PLAN.md`
- **Registre « Nachträge » du Tracker**, en lecture seule, dans un projet, au-dessus des cartes « Nachträge » (`ProjekteBereich.jsx:1072`).
  - D'abord l'« Übersicht je Los », puis une ligne par Nachtrag × position (colonnes B–O du tableur).
  - Filtres Los, Status et Position ; une pastille par Los ; un groupe « ohne Los » (E16) ; la ligne d'aide ; les storniert masqués.
  - Les gestes (statut, motif, PDF, Bearbeiten) restent sur les cartes.
- **Règle** : `src/modules/projekte/trackerStatus.js`. C'est la seule table des statuts app → tableur (§A.1) : `pruefung` = Entwurf, et beantragt offen = `eingereicht` seul.
- AUS : le registre n'est pas monté, et l'écran reste celui d'aujourd'hui.
- **E16 · le Los obligatoire à la création** (décision du propriétaire, définitive ; attribué par M1 à 11:00Z). Dans le formulaire « Nachtrag frei erfassen » (`ProjekteBereich.jsx`, l.1041 et l.1053-1056) :
  - sous AN, un choix du Los (`TrackerLosWahl.jsx`) apparaît ;
  - tant qu'aucun Los du projet n'est choisi, le bouton « Erfassen » reste grisé, avec le message `losPflicht` (`trackerStatus.js`) ;
  - le Nachtrag créé porte `ref: lv:<losId>`.
- Sous AUS, l'appel au dépôt reste identique et la création sans Los reste possible. Le dépôt (`nachtragErfassen`) reste permissif : aucun geste n'est retiré.
- Les Nachträge détectés (`ProjekteBereich.jsx:346`) ne passent pas par ce formulaire. Ils vont, comme les anciens Nachträge, dans le groupe « ohne Los », qui reste visible.

E4 · la Menge genehmigt (décision de M1 à 11:01Z : sous AUS, rien ne lit `mengeGenehmigt`) :
- `nachtragMengenDesLos` (`lvLose.js:111`) compte `positionen[].mengeGenehmigt` **sous AN seulement** (`ctx.trackerAn`), clé absente = la Menge demandée. Sous AUS : la Menge demandée, comme aujourd'hui, même si la clé a été écrite sous AN.
- `projekteRepository.nachtragStatus(…, { mengenGenehmigt })` la pose au pas « genehmigt ». La commande `nachtragEinreichen` (`src/lib/befehle.metier.js`) la transmet (FAUTE posée par A.chef-lib, `a/t51-w3-lib-1112`) ; seul l'écran du Tracker (AN) la donnera.
- Le registre (`trackerStatus.js`, lu par `TrackerRegister`) ne vit que sous AN.
- **La saisie** (sous AN) : en face du bouton « → Genehmigt » d'un Nachtrag à positions, le bloc « Menge genehmigt » (`TrackerMengeGenehmigt.jsx`) montre une ligne par position, préremplie avec la Menge demandée, et l'aperçu Σ preis × Menge. Une Menge vide ou négative est refusée avant la boîte de confirmation. Le geste reste celui de la carte (`statusSetzen` → `nachtragEinreichen`, qui transmet `mengenGenehmigt`). Sous AUS, le bloc n'est pas monté et aucune Menge n'est transmise : c'est le pas d'aujourd'hui.

Bancs W3 (`src/modules/projekte/__tests__/`) :
- `t51-w3-register` : AUS (non monté, `an={false}` → rien, LV identique) et AN ;
- `t51-w3-uebersicht-je-los` : B-REG-010…013, E1, E2, E16 ;
- `t51-w3-menge-genehmigt` : E4, E5, la porte ;
- `t51-w3-statuskarte` : la table des statuts ;
- `t51-w3-menge-saisie` : la saisie (AUS : aucune Menge ; AN : les Mengen), de bout en bout écran → commande → dépôt → LV ;
- `t51-w3-los-pflicht` : E16, AUS création sans Los identique, AN refus avec message, « ohne Los » visible.

## Ce que l'interrupteur change (W6, M1.ba-04 : Parameter et LV)
- Panneau « LV & Lose » du projet, onglets **Parameter** et **LV** (`TrackerParameter.jsx`, `TrackerLv.jsx`). Ce sont les feuilles du même nom dans le tableur.
- **Parameter** : Alarm, Warn, MwSt, Ziel-Rest, Toleranz RE – LN, Projektbeginn et Projektende.
  - Vide = défaut : 25 / 40 / 19 / 50 %, 1 €, dates = Zeitraum du projet (E15).
  - Plus l'en-tête du contrat (Auftraggeber, Vergabe-Nr., Maßnahme).
  - Par Los : libellé court, Bestell-Nr., budget commandé (vide = LV netto), NT manuel €, couleur parmi les 4 teintes du tableur.
- **LV** : Preis, Menge LV et Menge NT genehmigt manuelle, cellule par cellule.
- Le seuil d'alarme des cloches et du panneau vient de `projekt.tracker.alarm` (`lvLose.js:182`). Les libellés « 25 % » restent FIXES, mot pour mot, quel que soit le seuil (E13, décision du propriétaire du 12.11).
- Le ré-import de la Mengenermittlung garde les saisies.
- Stockage : des champs facultatifs, sans migration :
  - `projekt.tracker = { alarm, warn, mwst, ziel, beginn, ende, toleranzEur }` ;
  - `los.{ kurz, bestellNr, budgetNetto, ntManuellNetto, farbe }` ;
  - `position.mengeNTManuell`.
- Code : `src/modules/projekte/trackerEinstellungen.js`.
- AUS : `lvSchwelle` seul, comme aujourd'hui ; ré-import d'aujourd'hui ; onglets absents.

## Ce que l'interrupteur change (W2, M1.ba-14 calcul + M1.ba-04 écrans)
- Le panneau « LV & Lose » prend des **onglets** : Cockpit (par défaut), un onglet par Los, « LV & Lose » (les blocs d'aujourd'hui), Parameter, LV. L'onglet Alarm-Zentrale (W4) sera monté à la fusion de W4.
- **Cockpit** (`TrackerCockpit.jsx`) :
  - totaux pondérés : Budget, Bezahlt von <Auftraggeber>, Rest, % Rest, RE offen, Positionen im Alarm ;
  - une tuile par Los (n Alarme / Achtung / OK) ;
  - la courbe mensuelle (`TrackerKurve.jsx`).
- **Vue Los** (`TrackerLos.jsx`) :
  - les KPI du Los ;
  - les positions F…W avec SUMME ;
  - l'Erfassung des LN (statut à six états, LN-Wert, Abweichung) ;
  - champs saisissables : Bemerkung, Rechnung brutto, Bezahlt am (`abruf.bemerkung`, `abruf.rechnungBrutto`, `abruf.bezahltAm`).
- Calcul : `tracker.js` (ba-14).
- Pont avec les données de l'app : `trackerDaten.js`.
  - Registre : Nachträge « lv:<losId> ».
  - Rechnung brutto : celle du LN, sinon celle du Rechnungsausgang × (1 + MwSt).
  - `validiert` : lu dans state:rechnungzuordnung (E2).
  - Aujourd'hui = jour de Berlin.
- Un calcul qui échoue affiche un message ; l'écran ne tombe pas.
- Audit ba-13 (12.11), sous AN seulement (AUS : la prod, à l'identique) :
  - F1 : l'onglet « LV & Lose » prend les chiffres du Tracker (payé, % Rest). Même position = même Rest partout.
  - F2 : « Nachtrag beantragen » ouvre le NT-Antrag (W5), qui propose J = max(NT-Vorschlag E6, NT-Bedarf), lu du Tracker.
  - F3 : le bouton est grisé, avec un message, quand un NT du même Los est eingereicht ou in Prüfung. Le dépôt n'est pas touché.
  - F4 (E5) : la Menge NT de l'import (fichier du client) n'est PAS une NT manuelle par défaut. Elle reste à part, avec un avertissement dans « LV » dès qu'elle diffère de la saisie, saisie absente comprise.
  - F7 : l'Alarm-Zentrale reçoit `darf` et `onAktion` (« beantragen » → NT-Antrag, avec F3 ; « nachfassen » → registre).
- Décisions du propriétaire (12.11), appliquées sous AN :
  - E14 : le % qui RESTE partout, y compris dans les blocs « LV & Lose » (« % Rest », « Rest x % »).
  - E7 : le total du projet en alarme est une information dans le Cockpit, sans cloche.
  - E2 : un LN compte au paiement. « validiert, nicht bezahlt » reste RE offen, marqué à part (`ohneDatumZaehltValidiert: false`). Un paiement daté dans le futur ne compte pas.
- AUS : `LvLosePanel` rendu **octet pour octet** comme la prod @41e9dfc9f7. L'empreinte est gelée dans `src/modules/projekte/__tests__/fixtures/t51-w2-aus-prod.html`.

## W5 — NT-Antrag (formulaire, PDF, date figée)
Interrupteur : read_from["projekte:nachtrag_tracker"] = "an" (celui de tout T51 ; W5 n'en ajoute pas). Constante NT_ANTRAG_SCHALTER (ntAntrag.js) = la même clé.

**AN**
- « Nachtrag beantragen » d'un Los ouvre TrackerAntrag :
  - choix du Los, et la saisie est vidée au changement de Los (D4) ;
  - pour chaque position : la Menge NT saisie (K), et le Vorschlag J = max(NT-Vorschlag, NT-Bedarf), lu du Tracker et non recalculé (E6). K vide → J. K = 0 → la position est refusée, avec « Menge 0 – kein Nachtrag ». K négatif ou en texte → refusé avec un message ;
  - « Nr. beim Auftraggeber », champ libre (E10) ;
  - les sommes NETTO, MwSt et BRUTTO.
- « Ins Register übernehmen » fait UN nachtragErfassen :
  - en erfasst, ref lv:<losId>, typ budget, betrag = netto ;
  - positions L > 0, plus nrKunde ;
  - un clientRequestId par ouverture du formulaire : un geste rejoué retrouve SON Nachtrag.
- « PDF » donne ntAntragDokument : paysage, toutes les lignes du LV du Los, « ▶ » sur les demandées, KPI M8–M12, note B34, signatures.
- La date se FIGE au PREMIER PDF d'un Nachtrag enregistré (E11). C'est antragDatumFestschreiben, une seule fois, au jour de Berlin. Un brouillon pas encore au registre porte le jour présent et « Entwurf ».
- nrKunde se modifie par nachtragAendern en erfasst ou pruefung. Il n'a pas de contrôle d'unicité.

**AUS** (absent ou autre valeur)
- L'app d'aujourd'hui : aucun nœud neuf.
- Le bouton garde son geste (nachtragVorschlagAusLos, puis nachtragErfassen). nachtragDokument est inchangé.
- Aucun antragDatum n'est écrit, et antragDatumFestschreiben n'écrit rien. nrKunde et clientRequestId ne sont écrits que si un appelant AN les passe.
- Le circuit (nachtragStatus) est identique à la prod.

**Retour arrière** : éteindre. antragDatum et nrKunde restent sur les Nachträge, ignorés ; rien n'est perdu. Aucune migration.

**Portes** (projekte/repository.js, sous torWache « nachtrag ») :
- nachtragErfassen : + nrKunde, + clientRequestId ;
- nachtragAendern : + nrKunde ;
- antragDatumFestschreiben(id, tag, akteur) : NOUVELLE.

**Bancs** (vitest, sous le piège, N=0) — src/modules/projekte/__tests__/ :
- t51-w5-ntantrag (17) ;
- t51-w5-tueren (11, AN et AUS, refus Statistiker/Lohn) ;
- t51-w5-dokument (11) ;
- t51-w5-schirm (7) ;
- t51-w5-aus (avec le montage, ba-04).

## Ce qu'il ne change pas
- Aucun droit nouveau. W1 et W4 n'écrivent rien. W6 et W2 écrivent seulement des champs facultatifs du projet, par la porte existante `projekteRepository.aendern` (droit `projekte` d'aujourd'hui) ; sans ce droit, lecture seule.
- Aucun calcul de budget, d'Ist ni de paie. `gehoertZuProjekt` et `projektIst` sont intacts (décision M1, E1 : NON).
- La recherche ordinaire de Projekte garde son chemin : seule une cible portant `extra.oeffnen = "nachtraege"` ouvre le projet.

## AUS = l'écran d'aujourd'hui, à l'identique
- La pastille et la facette rendent `null` avant toute lecture : la liste des projets n'est pas lue.
- `filters.projekt` n'est jamais posé : `hasFilter`, la règle de la grille et le compteur « Filter · n » se réduisent aux expressions d'avant (banc de parité).

## Hôte (App.jsx, interdit au wagon)
FAUTE F1 à F6 envoyée à A.chef-uniques : six **remplacements** de lignes, sans insertion, App.jsx reste à 22520 lignes. Le texte exact est dans `docs/T51-W1-FAUTE-APP.json`.
Sans la FAUTE, l'interrupteur AN ne montre rien dans le Wochenplan : les composants ne sont pas montés.

## Allumer
```sql
update public.app_config set value = value || '{"projekte:nachtrag_tracker": "an"}'::jsonb where key = 'read_from';
```
Ordre : FAUTE posée, train, staging AN, coup d'œil, prod AN. Gestes d'A.

## Éteindre (retour en arrière)
Retirer la valeur : le cache se relit en 5 minutes, sans redéploiement.

## Bancs
- W6 et W2 (`src/modules/projekte/__tests__/`) : `t51-w6-parameter-defaut`, `t51-w6-budget-los`, `t51-w6-reimport` ; `t51-w2-daten`, `t51-w2-ecrans`, `t51-w2-aus` (empreinte de la prod) ; calcul : `src/__tests__/t51-w2calc-1112/`.
`src/__tests__/t51-w1-1112/` (vitest, rendu superficiel, aucun navigateur) :
- `einsatz-projekt-los` : C1–C13 et E3 ;
- `projekt-filter` ;
- `chip-facette-aus-an` ;
- `app-faute-und-paritaet` : la FAUTE s'applique, la syntaxe passe, parité AUS, ProjekteBereich, `gehoertZuProjekt` inchangé.
