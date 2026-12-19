# AUDIT-10-4-MZ (lot I112, COORDINATION 2) — HeuteZuerst.jsx : version C1 (pose n, #104) contre version c2 (I28)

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
