# AUDIT-10-4-MZ (lot I112, COORDINATION 2) — HeuteZuerst.jsx : version C1 (pose n, #104) contre version c2 (I28)

## 0. BIS (19.12, ordre COORD 2) — CE QUI FAIT FOI : `reprise/c2-seul-audit-10-4-1219b` @ 4cf7d4cb31

1 commit sur la tête de la pose n **3d15ef81e8**. **L'ancienne branche `reprise/c2-seul-audit-10-4-1219` (bbe613d570) est obsolète : ne pas la poser.** Elle remplaçait la version C1 ; l'historique n'a pas été réécrit.
- La correction paie du compte 1 (fab3d265e3 : `akteurProfile` par `lib/akteurKarte.js`) est **gardée telle quelle**.
- La suite R1, R2, R3 et B-A1 est posée par-dessus, derrière la clé **`concept:v2_audit_10_4_suite_1219`, AUS** (fiche `docs/schalter/concept-v2-audit-10-4-suite-1219.md`). Code : `audit104/suite.js` (pur : la clé et `mitFristTag`) et dans HeuteZuerst.jsx 31 lignes ajoutées, 1 modifiée (le bloc `HeuteZuerstSuiteBlock`, l'appel des verdicts et un `return` gardés par la clé).
- **AUS = version C1 à l'octet.** Le banc `audit-10-4-suite.test.jsx` ① tire la version C1 de l'historique (le parent du commit qui crée suite.js) et compare le HTML et les options de verdicts. Il couvre 7 valeurs de clé (dont une carte illisible) et 6 cas : `ich`, acteur sans `ich` (un ou plusieurs profils), aucun acteur, source non lue, écran tombé.
- Hôte `tagesbericht/index.js`, mz/**, fichiers épinglés : 0 ligne. Pas de `<select>`, pas de px hors 1px, pas de lookbehind, pas de migration.

### Ce qui diffère entre la version C1 et la nôtre, clé suite AN (liste exacte)
1. La ligne « Deine Rolle heute: … · Heute in Vertretung: … » n'est plus dans le bloc (R1 : V2-MZ la montre).
2. La phrase §10.2 (`h4` `data-v2hz="satz"`) et la ligne liste commune / incomplet (`data-v2hz="liste"`) ne sont plus dans le bloc. À leur place, un titre `h4` « Heute zuerst » (R1).
3. Plus de bouton `data-geste="v2-hz-aktion"` (« Meine Aufgaben öffnen », « Erneut prüfen », « Wo werde ich gebraucht? ») : celui de V2-MZ suffit (R1). Le bloc n'a aucun élément focalisable.
4. Source non lue : une ligne `data-v2hz="nicht-gelesen"` « Eigene Aufgaben: nicht gelesen (Schritte, …) » s'ajoute, et « Weitere: nicht gelesen » remplace « Weitere: N » (R2). Si tout est lu, « Weitere: N » reste.
5. Les verdicts sont demandés avec `heuteWoche: warumAn()` en plus de `{ heute, runde, voll: true }` (R3).
6. `ersterSchirm` reçoit `mitFristTag(mz)` : `datum` = jour de Berlin de `frist` pour les actions V2. L'ordre et la sélection des trois en tête peuvent donc changer (B-A1).
7. `ersterSchirm` reçoit `gemeinsam: null` : `gemeinsamQuelle` n'est pas lue, la liste commune étant affichée par V2-MZ.
8. La `section` porte l'attribut `data-v2hz-suite=""`.

Inchangé avec la clé AN : l'objectif du jour (E-1), les trois en tête avec l'urgente (E-2) et leurs libellés, les profils de l'acteur (RACCORD C1), la lecture des Ziele et de l'écran, le CSS.

### Bancs (chaque fichier seul, --maxWorkers=1, UTC et Europe/Berlin)
| Banc | UTC | Berlin |
|---|---|---|
| `audit104/__tests__/audit-10-4-suite.test.jsx` (neuf) | 13/13 | 13/13 |
| `audit104/__tests__/audit-10-4.test.jsx` (version de la tête, non touchée) | 21/21 | 21/21 |
| `heute-zuerst-host-1219-chromium.test.js` (C1, non touché) | 7/7 | 7/7 |
| le même + patch `besoins/audit-10-4/` (non commité) | 9/9 | 9/9 |
| `mz/__tests__/mz-audit104-1218.test.jsx` | 20/20 | 20/20 |
| `v2/__tests__/keine-paie.test.js`, partie cliquet .jsx (`-t cliquet`) | 68/68 | 68/68 |
| `keine-paie`, audit104 (`-t audit104`, suite.js compris) | 6/6 | 6/6 |
| `keine-paie` en entier | 421/422 | 421/422 |

Le seul rouge de keine-paie en entier est `ansicht/zweiter/zweiterStand.js → lib/rechte.js → paie` (.js, règle dure). Il est **identique sur la tête nue 3d15ef81e8** (420/421, même test, UTC et Berlin) : il existait déjà et ce lot n'y touche pas.

### Déjà là (non refait) / Ajouté / BESOIN COMPTE 1
- **Déjà là (non refait)** : correction paie de HeuteZuerst (C1 fab3d265e3) ; erster/schalter/zielPur ; E-3/E-4/E-5/E-8 dans V2-MZ ; montage index.js.
- **Ajouté** : clé suite AUS et sa fiche, `audit104/suite.js`, la suite dans HeuteZuerst.jsx, le banc `audit-10-4-suite`, le patch `besoins/audit-10-4/` (Chromium, prouvé 9/9).
- **BESOIN COMPTE 1** : (1) poser `reprise/c2-seul-audit-10-4-1219b` @ 4cf7d4cb31, et non bbe613d570 ; (2) appliquer le patch du banc Chromium (facultatif : sans lui, le banc reste vert) ; (3) zweiterStand.js reste au RACCORD.

---
## Historique : première analyse (bbe613d570, remplacée par le BIS ci-dessus)

Date : 19.12.2026. Fenêtre Opus du compte 2. Lot ANALYSE + PROPOSITION : aucune fusion.
Tête lue : `reprise/pose-1218-n-essai` @ 88ae62f970. Version c2 : `c2-integration` 16d58517dd (I28 4ba33dd918 + B-A1 80dcd56a6f).
Correctif proposé : **`reprise/c2-seul-audit-10-4-1219` @ bbe613d570** (1 commit sur 88ae62f970).

## 1. Ce que chaque version apporte

| Point | C1 (#104, f172f69a52 = a256184cca + RACCORD) | c2 (I28 + B-A1, 16d58517dd) |
|---|---|---|
| Base | a256184cca = F35 « PRÊT 2 » (f66f78b5fa), **antérieure** aux remarques COORD 1 du 18.12 23:00 | F35 + les remarques R1–R4 de la COORD 1, puis B-A1 |
| E-1 objectif du jour | oui | oui |
| E-2 trois actions, l'urgente toujours | oui | oui |
| Rôle, Vertretung | **rendus dans le bloc** (en double : V2-MZ les rend déjà, `V2MeinZwilling.jsx:138-139`) | non : V2-MZ seul (R1) |
| Ligne §10.2 (phrase, liste commune, bouton) | **rendue dans le bloc + 2e bouton** `v2-hz-aktion` (en double : V2-MZ la rend sous la même clé via `mz/audit104.js` `mzErster`) | non : V2-MZ seul (R1) |
| Source non lue | `satz`/`listeTxt` + « Weitere: N » : un compte reste affiché | « Eigene Aufgaben: nicht gelesen (…) », « Weitere: nicht gelesen » (R2, concept 10.2 l.768 / 10.4 « Lecture incomplète ») |
| Verdicts | `useVerdikte(…, { heute, runde, voll })` **sans `heuteWoche`** : l'hôte injecte `useV2Verdikte` nu, donc le bloc et V2-MZ (`heuteWoche: warumAn()`, l.113) ne lisent pas la même semaine | `heuteWoche: warumAn()` dans le bloc (R3, Lot C·E) : mêmes verdicts que V2-MZ |
| Échéance des actions V2 | `frist` (minute) ignorée par `erster.js` (lit `datum`) : actions V2 non urgentes triées « sans échéance » | `mitFristTag` : `datum` = jour de Berlin de `frist` (B-A1) |
| Profils sans prop `ich` (App.jsx monte `<MeinZwilling/>`) | **oui**, par `meineProfile` de `lib/fixProfileSicht1216.js` → `lib/roles.js` → `lib/lohnKontoProfile.js` : **chemin vers la paie**, rouge au cliquet keine-paie .jsx (#104 bloqué) | **non** : `ich.drole` seul → sans `ich`, aucun profil, donc ni objectif ni actions dans l'app réelle |
| Bouton « Erneut prüfen » / `runde` | oui (bloc) | non : celui de V2-MZ (`nochmal`, relit aussi l'hôte) |

## 2. Ce que le concept §10.4 exige (l. 787-800)

Premier écran : rôle du jour, délégations reçues, objectif du jour, ≤ 3 actions, l'urgente toujours ; « Lecture incomplète → Noch nicht vollständig geprüft, source indisponible et moyen de réessayer » ; échéance et résultat attendu pour chaque étape ou ordre.
- Rôle et délégations : **déjà là** dans V2-MZ (pose n). Le doublon C1 n'apporte rien au concept et contredit R1 (COORD 1).
- Lecture incomplète : la version C1 garde un compte, contraire au concept. La version c2 est conforme.
- Trois actions « prioritaires » : il faut le bon jour d'échéance (B-A1) et la même semaine de verdicts que la liste complète affichée dessous (R3). Sans eux, les trois en tête peuvent différer de la liste qu'elles résument.
- **Manque à la version C1** : R1, R2, R3, B-A1. **Manque à la version c2** : le RACCORD (profils de l'acteur sans prop `ich`), sans lequel le bloc est vide dans l'app.

## 3. Décision proposée : la version c2 plus le RACCORD, sans paie

`reprise/c2-seul-audit-10-4-1219` (hors zone interdite : `v2/audit104/**`, `docs/schalter/`) :
- `audit104/HeuteZuerst.jsx` = la version c2 16d58517dd (R1, R2, R3, `mitFristTag`). Pour le RACCORD, `meineProfileOhneLohn(ich)` remplace `ich.drole`.
- `audit104/akteur.js` (neuf, pur) : `profileVon` reprend la règle de `meineProfile` (droles, sinon drole, dédoublonnés). L'acteur est lu par `lib/akteurKarte.js`, qui n'importe rien : `verlauf.js` y pose son lecteur au chargement, donc même acteur et même instant que `verlaufAkteur`. **Aucun chemin vers la paie** : traceur `_paieSpur` = 0 pour HeuteZuerst.jsx, akteur.js et akteurKarte.js. Aucun fichier de paie ouvert : l'import `lohnKontoProfile.js` est seulement cité, d'après le traceur.
- Hôte `tagesbericht/index.js` : **inchangé**. Le `gemeinsamQuelle` passé est ignoré, car V2-MZ affiche la liste commune ; R3 est faite dans le bloc.
- Clé : la même, `concept:v2_audit_10_4_1219`, AUS. Pas de 2e clé. AUS donne l'élément d'hier, rien n'est lu (banc). Fiche `docs/schalter/concept-v2-audit-10-4-1219.md` : bullet « Suite I28 » remise, note « Montage » corrigée (akteurKarte, pas meineProfile), Rückweg mis à jour (importeurs admis).
- Fichiers épinglés : 0 ligne. mz/** : 0 octet. Pas de `<select>`, pas de px hors 1px, pas de lookbehind, pas de migration.

## 4. Bancs (chaque fichier seul, --maxWorkers=1, TZ=UTC et TZ=Europe/Berlin)

| Banc | UTC | Berlin | Note |
|---|---|---|---|
| `audit104/__tests__/audit-10-4.test.jsx` (à nous) | 26/26 | 26/26 | 25 de c2 (R1-R4) + 1 RACCORD (acteur sans `ich` = même bloc que `ich` ; sans acteur, rien d'inventé ; aucun import de fixProfileSicht1216 ; akteur.js n'importe qu'akteurKarte). Garde R4 : dans un banc, seuls les imports en tête de ligne comptent (mz-1218 cite la ligne d'import de l'hôte dans une chaîne `ohneHz`) |
| `audit104/__tests__/relecture-audit104-1219.test.jsx` (à nous, B-A1) | 4/4 | 4/4 | repris de c2 |
| `audit104/__tests__/heute-zuerst-host-1219-chromium.test.js` (**C1**) | 7/7 | 7/7 | ② recalé sur R1 : le bloc ne contient ni rôle, ni Vertretung, ni 2e bouton, ni élément focalisable ; l'acteur sans `ich` est prouvé par l'objectif de l'Einsatzleitung ; le Mitarbeiter reçoit « Tagesziel: nicht gemessen », sans objectif prêté. ① (hôte réel) inchangé et vert : rôle et Vertretung viennent de V2-MZ |
| `v2/__tests__/keine-paie.test.js` | 419/420 | 419/420 | HeuteZuerst.jsx **vert**. Seul rouge : `ansicht/zweiter/zweiterStand.js → lib/rechte.js → paie`, déjà présent et sans lien (A60, RACCORD C1) |
| `mz/__tests__/mz-audit104-1218.test.jsx` | 20/20 | 20/20 | |
| `mz/__tests__/mz-1218.test.jsx` | 28/29 | 28/29 | rouge **déjà présent sur 88ae62f970** : ⑥ « src/legacy/App.jsx modifié » (App.jsx non touché ici) |

## 5. Déjà là (non refait) / Ajouté

- **Déjà là (non refait)** : `erster.js`, `schalter.js`, `zielPur.js` (à l'octet de f66f78b5fa, identiques sur la pose) ; E-3/E-4/E-5/E-8 dans V2-MZ (`mz/audit104.js`, `V2MeinZwilling`) ; le montage de l'hôte (`tagesbericht/index.js` l.15/19, RACCORD) ; V2_HOSTS et `zurueck()` de mz-1218.
- **Ajouté** : HeuteZuerst.jsx en version c2 (R1, R2, R3, B-A1) ; `audit104/akteur.js` (RACCORD sans paie) ; banc relecture-audit104-1219 ; audit-10-4 recalé (26) ; ② du banc Chromium C1 recalé sur R1 ; fiche à jour.

## 6. BESOIN COMPTE 1

1. Poser `reprise/c2-seul-audit-10-4-1219` @ bbe613d570 par-dessus #104 : cela remplace HeuteZuerst.jsx et lève le rouge keine-paie de HeuteZuerst. Le RACCORD n'a plus à corriger ce fichier, il lui reste zweiterStand.
2. Accepter le recalage de ② dans **votre** banc `heute-zuerst-host-1219-chromium.test.js`. Ses assertions sur le rôle, la Vertretung et le bouton dans le bloc contredisaient R1 (votre remarque du 18.12 23:00). ① est inchangé.
3. Pour information, sans action de notre part : `V2Pilot.jsx` → `lib/rechte.js` (A31, C1) est déjà dans `ROUGE_JSX_19_12`. Le cliquet le tolère et ce lot n'y touche pas.
