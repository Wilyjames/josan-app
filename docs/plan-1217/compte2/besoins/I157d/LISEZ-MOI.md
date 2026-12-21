# I157d · patchs pour deux zones interdites (BESOIN COMPTE 1) — **remplace I157/01-02**

`besoins/I157/01` et `besoins/I157/02` ont été écrits sur `reprise/c2-seul-ma-nur-id-1219`, que C1 a **abandonnée** le
19.12 à 05:18Z. Ils lisaient la clé `fix:ma_nur_id_1219` et le module `src/lib/maNurId1219.js`, qui n'existent plus.
**Ne les appliquez pas, et ne fusionnez jamais cette ancienne branche.**

Ces patchs passent par la clé unique `ma:sicht_nur_ich_1219`, et seulement par `src/modules/maHeute/nurIch1219.js`
(`nurIchAn`, `meineId`). Aucune nouvelle clé, aucune nouvelle fiche, aucune migration. `App.jsx` : 0 ligne.

Base de la preuve : `reprise/c2-seul-sicht-ma-nur-ich-tete-1219b` @ ba7bf41a33. C'est l'essai
`reprise/pose-1218-n-essai` @ aa60adad16, fondue c289c74294 comprise (fusion C1 dbafd239ef), à 0 ligne près.

| Patch | Zone | Fichiers | AN (clé allumée) | AUS |
|---|---|---|---|---|
| `01-einsatzsteuerung-istMeineSchicht.patch` | einsatzsteuerung | `src/modules/einsatzsteuerung/meineSchicht.js` (+2) | Une case sans maId, ou une fiche sans id, n'est plus « ma » Schicht : plus de repli au nom. | Identique. |
| `02-bestaetigung-alleSchichtenVon-cloche.patch` | bestaetigung | `src/modules/bestaetigung/logic.js` (+17 −2), `src/modules/bestaetigung/repository.js` (+5) | Voir ci-dessous : un geste du MA ne déplie plus une confirmation v1 sur une Schicht de l'homonyme. | Identique : même forme et même référence (aucun champ ajouté). |

## Le trou que ferme 02, et par où passe la cloche
Il existe une confirmation v1 de la semaine (`state:conf`, sous le **nom**). À la première réponse, `materialisiereLegacy`
(repository.js) marque « bestaetigt » **chaque** Schicht de `alleSchichten`. Or `alleSchichtenVon(week, name)` cherche par
le nom. Elle ramène donc aussi les cases de l'homonyme sans maId : ses Schichten sont confirmées sous la clé du MA.

Quatre chemins y mènent :
- **la cloche**, App.jsx l. 19884 : `alleSchichten: bstAlleSchichten(w, e.name)`, sans maId (`bstAlleSchichten` = alias de
  `alleSchichtenVon`, App.jsx l. 409). Le même appel passe `maId: e.maId` au magasin ;
- **« Bestätigen »**, befehle.js l. 223 (`schichtBestaetigen`, chemin non stellvertretend) : même forme, `maId: einsatz.maId` ;
- **le cache optimiste**, logic.js l. 570 (`optimistischeAntwort`, hooks.js l. 105 et l. 136) ;
- **« Ganze Woche »**, befehle.js l. 272 : `alleSchichtenVon(week, name, maId)`. Le filtre M3 y gardait la case sans maId.

Comme App.jsx est épinglé, la correction se fait en aval de la cloche, dans la zone bestaetigung :
1. `alleSchichtenVon`, si AN :
   - avec un maId d'appelant, seules les cases à **ce** maId (`meineId`) ;
   - chaque Schicht porte le `maId` de sa case (`null` si la case n'en a pas).
2. `eigeneSchichtenVon(alle, maId)` (nouvelle, logic.js) :
   - AN : garde seulement les Schichten dont le maId est celui du geste ; un geste sans maId ne garde rien ;
   - une Schicht calculée sous AUS (file hors ligne d'avant l'allumage) n'a pas de champ maId : elle passe comme hier ;
   - AUS, ou rien retiré : même référence.
3. Le magasin applique `eigeneSchichtenVon` :
   - dans `antwort`, au geste du MA lui-même (`!stellvertretend` et `quelle` absente ou `"app"`). C'est le cas de la cloche et
     de befehle l. 223 ;
   - dans `wocheBestaetigen`, hors procuration.

   La procuration du bureau et le geste Dispo « dispo-tag » (App.jsx l. 12922) ne changent pas.
4. `optimistischeAntwort` (l. 570) : `eigeneSchichtenVon(alleSchichtenVon(week, e.name), e.maId)`.

`befehle.js` n'est pas modifié : son appel l. 223 arrive dans `antwort` avec `maId: einsatz.maId`, et y est trié.

## Lecteurs de 01 (istMeineSchicht), hors des zones de paie
`MaPlan.jsx` l. 206 (sous `mae:client`, quand la clé est AUS) ; `src/lib/homonymRestMaId.js` l. 34 et 47 ; `src/lib/sakraMaId.js`
l. 30, 44, 51 (Sakra d'une case, sous sa propre clé et seulement avec un maId de session).
**À vérifier par C1 avant d'allumer** : je n'ai pas pu prouver si un fichier de paie (`src/lib/woche.js` ou `src/lib/lohn*`) lit
`istMeineSchicht` ou `sakraMaId`. Le compte 2 n'ouvre pas ces fichiers. Voir « Écart » plus bas.

## Appliquer et prouver
```
git apply --check docs/plan-1217/compte2/besoins/I157d/01-einsatzsteuerung-istMeineSchicht.patch docs/plan-1217/compte2/besoins/I157d/02-bestaetigung-alleSchichtenVon-cloche.patch
git apply docs/plan-1217/compte2/besoins/I157d/01-einsatzsteuerung-istMeineSchicht.patch
git apply docs/plan-1217/compte2/besoins/I157d/02-bestaetigung-alleSchichtenVon-cloche.patch
cp docs/plan-1217/compte2/besoins/I157d/preuve-i157d.test.js.txt src/__tests__/c2-ma-nur-id-1219/preuve-i157d.test.js
TZ=UTC           npx vitest run src/__tests__/c2-ma-nur-id-1219/preuve-i157d.test.js --maxWorkers=1
TZ=Europe/Berlin npx vitest run src/__tests__/c2-ma-nur-id-1219/preuve-i157d.test.js --maxWorkers=1
```

## Mesuré (19.12, arbre jetable = essai aa60adad16 + fondue + ces patchs)
Voir `PREUVE.md` (dans ce dossier) pour les chiffres : apply --check, bancs AUS/AN, contre-épreuve, voisins, build factice.

## Ce qui n'est PAS patché
- `src/lib/sakraMaIdRein.js` (l. 12) : copie sans dépendance de la règle de `istMeineSchicht`. Zone libre, hors du lot ; elle
  garde le repli au nom.
- `befehle.js` l. 474 (`ablehnungKorrigieren`, bureau, garde `rechte.fehler`) et App.jsx l. 12922 (Dispo « dispo-tag ») :
  côté bureau, inchangés par décision (la clé est `ma:`).
- `bestaetigteSchichtSchutz.js` `istPerson` (inventaire I157c, 11a) : zone libre, hors du lot.

## Écart (à signaler)
Pendant l'inventaire, un `git grep -l` du compte 2 a balayé par erreur `src/lib/woche.js` et un banc de `src/modules/lohn/__tests__/`,
au lieu de les exclure. Il n'a rendu que deux noms de fichiers, sans aucune ligne de contenu, et aucun de ces fichiers n'a été
ouvert. Le motif cherché était `sakraMaId|homonymRestMaId|meineSchicht`, et ces deux fichiers sont sortis.
Ce résultat ne prouve pas que la paie lise `istMeineSchicht` : le motif attrape aussi un mot comme `meineSchichten`.
**BESOIN COMPTE 1** : avant d'allumer `ma:sicht_nur_ich_1219` avec 01, vérifiez si `src/lib/woche.js` importe
`einsatzsteuerung/meineSchicht.js` ou `sakraMaId.js`. Si oui, décidez si la paie doit suivre la règle stricte, ou garder le repli
au nom.
