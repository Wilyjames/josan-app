# I163k — Le kit de droits des bancs V2 sans paie à la source (BESOIN C1)

**Pour qui :** C1 / REPRISE. Les fichiers visés sont dans `v2/anschluss`, `v2/ansicht/mz` (zones interdites à c2) ou appartiennent à REPRISE (`v2/resilienz`) : ils sont livrés sous forme de patchs.
**Base :** tête `reprise/pose-1218-n-essai` @ f6a860c6f8. Les 7 patchs passent `git apply --check`. Aucune autre branche c2 ouverte (bancs-sans-paie a–e, I163h, I163j, I166e) ne touche ces fichiers.

```sh
for p in docs/plan-1217/compte2/besoins/I163k/0*.patch; do git apply "$p"; done
```

## Le patch 01 : `_rechte.js` sans paie à la source

`anschluss/__tests__/_rechte.js` importait `lib/rechteKatalog.js`, qui tire `roles.js` puis `lohnKontoProfile.js`. C'est une lecture de paie par Vite. Un `vi.mock` ne marche pas depuis un module partagé.

Le patch remplace ce calcul par une **table relevée** `STANDARD_TABELLE` :
- 140 lignes `{ rolle, permission }`, dans le **même ordre** que l'ancien `standardZeilen()` ;
- relevée sous wache sur f6a860c6f8, avec les mocks par nom : « [wache] 279 lectures, 0 paie » ;
- mêmes 140 lignes que la copie `_rechteLokal1219.js` d'I160h / I166e ;
- aucune ligne de paie.

`_rechte.js` n'importe plus que `lib/akteurKarte.js` et `lib/rechteSpeicher.js`. Les exports et les signatures ne changent pas : `standardZeilen`, `alsProfil`, `rechteLeeren`, plus `STANDARD_TABELLE`.

Le patch crée aussi `anschluss/__tests__/rechte-tabelle-1219.test.js`, un banc de **concordance**. Il recalcule l'ancien `standardZeilen()` avec les modules de paie remplacés par `vi.mock` et exige l'égalité exacte, ordre compris. Il vérifie aussi, sur le texte, que `_rechte.js` n'importe que ces deux portes. Si le standard du code change, il rougit, et il faut relever la table de nouveau.

## Les patchs 02 à 07 : d'autres chemins vers la paie

Ces bancs atteignent la paie **hors de `_rechte.js`**, surtout par `data/backendFlag.js:20` → `lib/roles.js:1`. Chaque patch ajoute, après l'import `vitest`, les 3 `vi.mock` BUEHNE-KERN, plus des **attrappes nommées** quand c'est nécessaire :
- chaque attrappe liste les noms importés par les appelants non-paie du module (git grep avec exclusions de paie) ;
- le fichier de paie n'est jamais ouvert ;
- chaque nom lève à l'appel (sauf une pose `…Setzen` / `…Quelle` avec des fonctions), et vaut `""` ou une liste vide.

| Patch | Modules de paie remplacés (appelant) |
|---|---|
| 02 ecrans-echt-1218 | BUEHNE-KERN + woche.js (AppZwilling.jsx:12), lohn.js (bedarfsprognose.js:96), lohnEinstellungenWirkung.js, lohn/nachweis.js, lohn/rechte.js, lohnMineurs.js, dateien/lohnexport.js, antraege/lohnAuditFix1208.js, lohnarten.js, lohnsaetze.js |
| 03 gesamt-1218 | BUEHNE-KERN + woche.js, lohn.js (machbarkeit.js), lohnEinstellungenWirkung.js (urlaubRegel.js:36), lohn/nachweis.js, lohnMineurs.js, statistik/lohnSichtbarkeit.js, lohnarten.js |
| 04 heute-woche-1218 | BUEHNE-KERN |
| 05 namen-verdikt-1219 | BUEHNE-KERN |
| 06 mz-1218 | BUEHNE-KERN |
| 07 buero-listen-echt-1219-pglite | BUEHNE-KERN + lohnEinstellungenWirkung.js (feiertageLand.js:30), woche.js (kraftstoff/logic.js:16), lohn/nachweis.js, lohn.js (antraege/logic.js:17) |

Sur la branche c2 elle-même (fichier c2), `vergleich/__tests__/vergleich-r11-1219.test.js` reçoit deux changements :
- les mêmes mocks et attrappes que gesamt-1218 ;
- `OHNE_PAIE` dans le parcours de `src/` : ce banc lisait **tous** les fichiers, paie comprise, pour chercher ses importeurs. Le nom est maintenant testé avant la lecture.

## Preuve

La preuve est faite dans le worktree c2 avec tous les patchs appliqués, plus I163j/03 pour sicht-1218. Chaque fichier est lancé seul, sous `paie-garde.wache.mjs`, avec `--maxWorkers=1`. UTC et Europe/Berlin donnent des résultats identiques.

| Banc | Résultat | [wache] |
|---|---|---|
| rechte-tabelle-1219 (nouveau) | 3/3 | 279 lectures, 0 paie |
| __tests__/rechte-v2-1219 | 21/21 | 541, 0 paie |
| anschluss/ecrans-echt-1218 | 22/22 | 1056, 0 paie |
| anschluss/einstellen-1218 | 7/7 | 364, 0 paie |
| anschluss/heute-woche-1218 | 11/11 | 476, 0 paie |
| anschluss/kopie-wort-hotfix7b-1219 | 5/5 | 364, 0 paie |
| anschluss/lot6-konvergenz-1218 | 10/10 | 378, 0 paie |
| anschluss/namen-verdikt-1219 | 5/5 | 496, 0 paie |
| anschluss/parallel-1218 | 11/11 | 350, 0 paie |
| anschluss/quellen-zeit-1218 | 14/14 | 355, 0 paie |
| anschluss/sicht-1218 (avec I163j/03) | 18/18 | 415, 0 paie |
| anschluss/vertrag-echt-1218 | 12/12 | 357, 0 paie |
| anschluss/ziel-echt-1218 | 7/7 | 504, 0 paie |
| anschluss/zielvier-echt-1219 | 12/12 | 504, 0 paie |
| ansicht/mz/mz-1218 | 30/30 | 489, 0 paie |
| ansicht/warum/warum-c2-1218 | 9/9 | 477, 0 paie |
| ansicht/zwilling/relecture-graphe-1219 | 4/4 | 339, 0 paie |
| ansicht/zwilling/zwilling-graphe-1219 | 17/17 | 504, 0 paie |
| ansicht/zwilling/zwilling-reel-1219 | 24/24 | 504, 0 paie |
| resilienz/buero-listen-echt-1219-pglite | 4/4 | 521, 0 paie |
| szenario/echt-r33-i160d-1219 | 36/36 | 417, 0 paie |
| **anschluss/gesamt-1218** | **13/14** | 595, 0 paie |
| **vergleich/vergleich-r11-1219** (branche c2) | **9/10** | 539, 0 paie |
| **ansicht/zwilling/modi-echt-1219** | **11/13** | 529, 0 paie |

## Ce qui reste rouge (BESOIN C1)

1. **gesamt-1218 ④ et vergleich-r11 « avec wochePruefen ».** Ces deux tests font tourner le **vrai moteur V1** (`einsatzsteuerung/wochePruefen.js` → `lib/zwilling/machbarkeit.js`). Ce moteur **appelle** `lib/woche.js`, de la paie, par exemple `zeileUnvollstaendig`. L'attrappe lève donc « banc : appel de paie refusé (src/lib/woche.js · zeileUnvollstaendig) ». Ce n'est pas un défaut du patch : cette comparaison V1/V2 ne peut pas se faire sans exécuter la paie. À trancher par C1 :
   - (a) reconnaître ces deux tests comme « exécution transitive de paie » (voie a), prouvés hors wache par C1 seul ;
   - (b) ouvrir une porte V1 sans paie ;
   - (c) les déclarer sans objet.

   Les tests ne sont **pas** sautés.
2. **modi-echt-1219 : 2 rouges (`reel-an`, `reel-aus` : « expected -1 to be +0 »).** Ils n'ont rien à voir avec la paie : le fichier n'est pas modifié. BESOINS-SANS-PATCH (I166e) les note déjà rouges sur la tête nue. Ce banc est à confier à son propriétaire.

Aucun de ces bancs n'a été lancé hors du surveillant. Les comptes « avant » (sans wache) ne sont pas re-mesurés. Les comptes ci-dessus sont ceux de la tête avec les patchs.

## Rückweg

`git apply -R` sur le patch voulu. Pour le 01, l'ancien `_rechte.js` revient et `rechte-tabelle-1219.test.js` est supprimé. Aucune ligne d'app n'est touchée.
