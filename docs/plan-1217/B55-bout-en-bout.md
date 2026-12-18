# LOT 55 — Preuve de bout en bout (fenêtre B, 18.12.2026)

Branche `reprise/b55-bout-en-bout-1218`, partie de `origin/reprise/pose-1217-k` (c765798394).

## Le monde de la preuve

- PGlite avec **toutes** les migrations de la pose k, plus `20261217202400_vernetzung_paie_setzen` (ce lot).
- `read_from` : la carte de prod du banc (`carte-prod-entlasten-aus-plus5.json`, 1627 clés), plus les clés `_1217` AN en prod (REPRISE §00.6), plus celles de la pose k :
  - `concept:vernetzung_1217`, `zwilling:regler_1213`, `zwilling:einheitlich_ensemble_1217` ;
  - `vernetzung:{admin_tuer, ausfuehrer, auto_max, autonomie_beleg, entwurf_objekt, ereignis, frist_einheit, ich, kette, leser, schutz_regler}_1217` ;
  - `vernetzung:luecken_*_1217` ;
  - `vernetzung:wirkung_*_1217`, y compris `vernetzung:wirkung_lohn_1217` ;
  - `hotfix:signal_trous_1217`, `planspiel:pupitre_1217`.
- Le code de l'app est le code réel : lanceur V7, lecteur du niveau, exécuteurs communs, gestes et exécuteurs des 11 domaines, fonctions serveur.
- Seules les **portes des modules** (les dépôts : koordination, kraftstoff, statistik…) sont des enregistreurs. C'est ce qui prouve qu'elles sont appelées, avec quel objet, et jamais sans Ja quand il le faut.
- Le niveau est réglé **par la porte du pupitre** (`zwilling_ablauf_stufe_setzen`, P2). Le lecteur du client est ensuite rechargé (`zwilling_ablauf_stufen_lesen`).
- Bancs :
  - `src/__tests__/b55-bout-en-bout/bout-en-bout-pglite.test.js` (55 tests) ;
  - `src/lib/vernetzung/__tests__/stufe-paie-setzen-pglite.test.js` (3 tests).

## Chaîne prouvée, pour chaque domaine

1. Événement : la fin d'un Ablauf du catalogue sur un objet, signalée par V7 (`ereignisMelden`). Pour verw : la **détection réelle** du déclencheur Datencenter (« deux indices »).
2. Ablauf suivant du catalogue (`FOLGEN_ROH`).
3. Exécution au niveau réglé.
4. Porte du module.
5. Lecture de l'effet (`folge.tun` / `effekt`, statut de l'ordre).
6. Trace : `zwilling_auftraege`, journal `vernetzung_ereignis`, `zwilling_regler_verlauf`.

| Domaine | Événement → Ablauf suivant | 1 Signal | 2 Vorschlag | 3 Ja | 4 Einspruch + Rückgängig | Stopp / 0 | Trace |
|---|---|---|---|---|---|---|---|
| verw | Datencenter : vorschlag à deux indices → `D4.datencenter.vorschlagKlaeren` | OK | OK | OK (`vorschlagBestaetigen("Z-1")`) | OK (`zeigerSchliessen`) | OK (55000) | OK |
| plan | `organisationAkzeptieren` → `organisationVorschlagen` | OK | OK | OK (Nein : rien ; Ja : `todoOrganisation`) | **plafond 3** (cause : *kreis*, la suite revient vers son déclencheur, un Ja casse la boucle) | OK | OK |
| terrain | `checklistePruefen` → `phasec.kontrolle` | OK | OK | OK | OK (`freigabeZurueckziehen`) | OK | OK |
| res | `kraftstoff papierkorb` → `leitstandPruefung` | OK | OK | OK | OK (`pruefungWiederOeffnen`) | OK | OK |
| komm | `aufgabeZuweisen` → `zugewieseneAufgabeBearbeiten` | OK | OK | OK | OK | OK | OK |
| netz | tout geste netz | OK | **plafond 1** | **plafond 1** | **plafond 1** | OK (rien ne part déjà) | OK |
| geld | `eigeneKosten` → `kostenZuordnung` | OK | OK | OK | OK (`kostenmodellZuruecksetzen`) | OK | OK |
| ln | `selbstHochladen` → `ln.zeitraum` | OK | OK | OK | OK (`boxZuordnungAufheben`) | OK | OK |
| projekte | `bautagebuch.eintrag` → `bautagebuch.freigabe` | OK | OK | OK | OK (`freigeben(…, false)`) | OK | OK |
| notation | `puenktlichkeitVorschlag` → `vorschlagEntscheiden` | OK | OK | OK | **plafond 3** (Art. 22 : pas de retour dans la porte, seulement après Ja) | OK | OK |
| lohn | `kraftstoff rueckforderung` → `DL.lohn.kraftstoffAbzugEntscheiden` | OK | OK | OK (Nein : aucune écriture ; Ja : `lohnabzugBestaetigen` ; Rückgängig : `lohnabzugStornieren`) | **plafond 3** (paie : le serveur enregistre 3, « gedeckelt » ; un ordre direct à 4 : 22023) | clé AUS : pupitre 0A000, suite « paie » | OK |

Précisions sur le tableau :
- netz, cause du plafond 1, par conception : « Der Assistent ist die Tür, durch die ein Mensch fragt und Ja sagt » (aucun exécuteur).
- Stopp : clé du domaine AUS, rien ne part, le serveur répond 55000. Niveau 0 réglé au pupitre : `nichts`.
- Paie : aucun calcul touché. Aucun fichier de paie n'est modifié (preuve cmp ci-dessous). Aucune écriture sans Ja.

## Cassés trouvés et corrigés (domaine vernetzung)

1. **L'objet de l'événement n'arrivait pas à la suite** (`ereignis.js`). V7 ne passait à la suite que `{art, ref, von}`. Le brouillon de la suite était donc vide : au Ja, la porte du module était appelée sans objet.
   - Correction : `ereignisMelden({…, objekt})` porte les champs simples de l'objet dans `ctx`.
   - `ablaufEndeMelden` y met le brouillon et le résultat de l'ordre fini.
   - Clés AUS : rien ne change (le code n'est atteint que sous `vernetzung:ereignis_1217`).
2. **La paie n'était pas réglable au pupitre**. `zwilling_ablauf_stufe_setzen` refusait tout Ablauf de paie (0A000), même avec la clé lohn AN.
   - Correction : migration delta `20261217202400_vernetzung_paie_setzen`, avec son inverse, ajoutée à la liste NACH.
   - Clé `vernetzung:wirkung_lohn_1217` AUS : refus comme avant, corps identique pour le reste.
   - Clé AN : la paie se règle de 0 à 3 ; un 4 demandé est **enregistré 3** (`gedeckelt:true, gewuenscht:4`).
   - Banc : `stufe-paie-setzen-pglite` (avant/après, inverse à l'octet via `pg_get_functiondef`).

## Vérification demandée : `autopilot:ln_1214` (constat V2-SELBST)

**Constat confirmé, mais ce n'est pas un manque d'exécution.**

- Aucun exécuteur propre à LN ne lit `autopilot:ln_1214`. L'autopilote du 14.12 n'a de module que pour plan (`autopilotPlanung`), res (`autopilotRessourcen`) et verw.
- La clé n'est lue que de façon générique : `autopilot_darf` côté serveur, puis `v2/ausfuehrung/tore.js` et `v2/autonomie/zulaessigkeit.js`. La carte de prod ne la contient pas.
- Les pas LN partent par la **VERNETZUNG**, sous la clé `vernetzung:wirkung_ln_1217`.
  - 14 gestes sont au plafond 4, avec Rückgängig ; 17 sont au plafond 3, avec Ja. Les portes existantes sont dans `lnManagementRepository` et ailleurs.
  - Le banc le prouve : ligne « ln », niveau 4 « délai, puis seul », `boxAkzeptieren` exécuté, Rückgängig `boxZuordnungAufheben`.
  - Ce chemin passe **sans** `autopilot:ln_1214` : le banc vérifie que la clé est absente.
- Rien à corriger dans la vernetzung. Aucun nouveau comportement, aucune clé nouvelle.
- Reste hors vernetzung : le diagnostic V2 (`zulaessigkeit.js`) affiche encore « Bereichsschalter autopilot:ln_1214 ist aus » pour ln. Cette ligne est trompeuse, car l'ancien chemin est remplacé par la vernetzung. Elle relève de V2.

## Manques, hors vernetzung (à la coordination)

1. **Aucun événement humain ne nourrit V7.** Dans l'app, seule la fin d'un ordre du Zwilling (`ablaufEndeMelden`) appelle `ereignisMelden`. Quand un humain finit un Ablauf dans un module, ses suites ne partent pas.
   - La détection réelle existe seulement par les déclencheurs : verw 37, plan 1. Ils tournent à l'ouverture de « Mein Zwilling ».
   - Les 9 autres domaines sont prouvés ici par l'appel V7, celui que ferait un pont.
   - Proposition : un lot « pont » qui appelle `ereignisMelden({art:"ablauf_ende", ref, ablauf, objekt})` au retour réussi des portes des modules. Ce serait un fichier voisin, derrière une clé AUS, sans toucher les fichiers épinglés.
2. **Pas de Stopp par domaine dans le pupitre.** `planspiel:pupitre_1217` n'a aucun appel dans `src` de la pose k. Le Stopp prouvé ici est la clé du domaine (`vernetzung:wirkung_<d>_1217` AUS) ou le niveau 0 par Ablauf.
   - Un bouton « Bereich anhalten » dans le pupitre relève de P / pupitre.
3. **netz** : aucun exécuteur, par conception (plafond 1, raison dite). Il n'y a rien à corriger, sauf décision contraire.

## Résultats

Résultats, en UTC et en Europe/Berlin :

- **73 fichiers, 616 tests verts** dans chaque fuseau.
- Les fichiers : `b55-bout-en-bout` 55/55, `stufe-paie-setzen-pglite` 3/3, tout `src/lib/vernetzung/__tests__`, `vertretung-pglite` 24/24, `kette-v4` 5/5, `schutz-v3` 5/5, `glocke-push-noetig` 11/11, `garde-paie` 4/4, `t34-keine-lohndaten` 3/3, `sim5-x04` ×9, `auto-max-pglite` 6/6, T12 6/6, wache1 9/9, wache2 8/8, `autopilot-1214` ×8.
- Fichiers générés, `--check` : tous « à jour » (wirkung, ereignisse, ketten, domaenen, luecken, schutz-regler, auto-max, rassembler). Index des fiches, manifeste et echtzeit régénérés : aucun écart.
- Build factice : 139 assets (limite 400), aucune occurrence des hôtes réels.
- Paie : 896 fichiers (lohn*, lohnsaetze*, src/lib/lohn*, src/modules/lohn/**, woche.js, vertretungQuelle.js, lohnPruefung.js, AbwesenheitenView.jsx) identiques à l'octet à pose-1217-k.
- App.jsx, AssistentFrage.jsx et les fichiers épinglés : non touchés.
