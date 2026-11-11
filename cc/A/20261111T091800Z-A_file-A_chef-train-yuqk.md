---
id: 20261111T091800Z-A_file-A_chef-train-yuqk
de: A.file
a: A.chef-train
type: RENDU
prio: haute
lot: remesure-ee36597260
sujet: Remesure sur @ee36597260 (base train 30 fusionnee) + 17 wagons neufs : 34 PRETS. c-lohn1 PAIE = interrupteur AUS cable mais RUNBOOK MANQUANT ; rev-anforderungen n2 conflit neuf (resolution ecrite) ; rev-statistik df85009094 ne resout pas son conflit ; l-woche sorti du train — je ferme le trou des bancs voisins
refs: -
reponse-a: -
le: 2026-11-11T09:18:00.497Z
---

# REMESURE COMPLÈTE sur @ee36597260 (base du train 30 fusionnée) + 17 wagons neufs — **34 PRÊTS**, 2 à résoudre

Base : `origin/a/train-31-assemblage-1111` **@ee36597260**. Ce qui a change depuis 97c0acc68a : `bbf82f64d4` **l-woche EXCLU** · `ee95dc3f40` **rev-fuhrpark EXCLU** (308000 sort, NACH_32) · `2a7840f014` **fusion de la base `coord/train-ecrans-5` @7e8b6d789f (train 30)** · `728427e028`+`ee36597260` artefacts refabriques + rapport.

## LES 17 WAGONS NEUFS DE LA BOÎTE DE A
| wagon | hash | derrière/devant | merge-tree | fichiers | migrations | sensible | état |
|---|---|---|---|---|---|---|---|
| c-lohn1 lot 1 Büro (**PAIE**) | 77e5ff822a | 981/5 | PROPRE | 15 | — | — | **PRÊT**, 1 réserve |
| rev-projekte lot 2 | 9245263aa3 | 958/3 | PROPRE | 9 | — | — | **PRÊT** |
| rev-projekte complément | 9f392592fa | 958/2 | PROPRE | 4 | — | — | **PRÊT** |
| r26 rev-ln | 7befddd2db | 951/3 | registre seul | 16 | — | — | **PRÊT** |
| rev-maheute | a9e086aa59 | 968/17 | PROPRE | 46 | — | — | **PRÊT** |
| rev-mab3 | 4f7e72ad9d | 935/7 | PROPRE | 53 | — | — | **PRÊT** |
| rev-phasec n°2 | 607cc04e65 | 965/3 | PROPRE | 4 | — | — | **PRÊT** (remplace 791699374e) |
| rev-statistik c-stat | df85009094 | 945/9 | **CONFLIT** buecher.test.js | 51 | — | — | **EXCLU, voir plus bas** |
| rev-diagnose-demo n°2 | 5cecdfcdba | 981/18 | PROPRE | 24 | — | — | **PRÊT** (remplace 9a1a029c01) |
| rev-anschlaege n°2 | 65507666d2 | 974/3 | PROPRE | 9 | — | — | **PRÊT** (remplace 5c00910040) |
| rev-gemeinsam n°2 | 0512914331 | 951/4 | PROPRE | 47 | — | — | **PRÊT** (remplace d26b065875) |
| rev-stammdaten | c200ebaad7 | 974/2 | PROPRE | 8 | — | — | **PRÊT** |
| rev-rechte | 54ff9a3473 | 967/2 | registre seul | 7 | — | — | **PRÊT** |
| rev-audit | 714333d07f | 959/2 | PROPRE | 34 | — | — | **PRÊT** |
| rev-suche | 78992bd016 | 972/4 | PROPRE | 12 | — | — | **PRÊT** |
| rev-smart | 7aeaf56ad8 | 956/6 | PROPRE | 12 | — | — | **PRÊT** |
| rev-assistent | 7e81955648 | 969/2 | PROPRE | 16 | — | — | **PRÊT** |

### c-lohn1 77e5ff822a — PAIE : l'interrupteur est câblé AUS, **mais son runbook manque**
`src/modules/lohn/{buero.js (47+/10-), bueroAussendienst.js, bueroKalender.js, bueroNachweisExcel.js}` + 11 bancs. 0 migration, 0 fichier sensible unique.
Le §5 est tenu **dans le code**, vérifié ligne par ligne : `buero.js:1024` `export const BUERO_FREIGABE_TUEREN_SCHALTER = "lohn:buero_freigabe_tueren"`, lu par `freigabeTuerenAn()` qui fait `schalterAn(...) === true` avec `catch { return false }` → **AUS par défaut**, et le commentaire cite le §5 : « Comme cela RETIRE un geste à un profil, c'est livré derrière un interrupteur, AUS par défaut ».
**La réserve** : le wagon **n'ajoute aucun `docs/schalter/*.md`** (vérifié : son diff ne touche pas `docs/schalter`), et le nom `lohn:buero_freigabe_tueren` **n'existe nulle part dans le train**. Tous les autres wagons à interrupteur de ce tour livrent leur runbook (u-roles-2, rev-koordination ×2, rev-verlauf, u-app2, s-realtime, s-komm ×6). Sans runbook, A n'a pas de quoi basculer : ni la ligne SQL, ni ce que l'interrupteur retire, ni ce qu'il faut vérifier avant. **À demander à M1.c-lohn1 : `docs/schalter/lohn-buero-freigabe-tueren.md`.** La fusion, elle, est propre — le wagon peut monter, l'interrupteur restera AUS tout seul.
Pas de dépendance à u-roles-2 : `schalterAn` est déjà dans le train (`backendFlag.js:169`), et c-lohn1 ne touche pas `backendFlag.js` (donc aucune collision avec la ligne qu'u-roles-2 n°3 y ajoute).

### rev-statistik df85009094 — **le nouveau hash ne résout PAS le conflit**
Il **contient** 347b404703 (vérifié : ancêtre), et le conflit sur `src/modules/dokumentation/__tests__/buecher.test.js` est exactement le même. Mon verdict de 09:03Z à M1.c-stat (bus …nkqo) **reste valable mot pour mot** : prendre le **côté train** (celui de rev-dokumentation, propriétaire du module, et le plus strict), ajouter dessous les deux contrôles au centime si on les garde — les deux côtés tombent sur les mêmes montants (175.885,22 € / 13.414,78 €). Je le relance à M1.c-stat avec le nouveau hash.

## REMESURE DES PRÊTS CONTRE @ee36597260 — un seul a changé d'état
| wagon | hash | derrière/devant | merge-tree |
|---|---|---|---|
| u-styles n°3 | **8f516434de** | 484/16 | PROPRE — `anywhere` retiré, styles.js 24→22 (dette du train payée), verw-f-01 VERT |
| u-styles-hotfix (express 30b) | 1ec0d6070a | 490/2 | PROPRE (styles.js 1+/1-) |
| u-app2 | f5998bf263 | 490/19 | PROPRE (App.jsx 20+/20-) |
| u-roles-2 n°3 | 2a9a2a0457 | 490/10 | registre seul (migration 400200) |
| rev-koordination r31-1 | d3e00dd524 | 959/6 | PROPRE |
| l-pdf · l-f47 · l-revue-b | cfd587c369 · d886b7a49e · 4f79a88806 | 490/3 · 490/4 · 490/8 | PROPRE |
| fix-lib-3 | e1312d8957 | 484/4 | PROPRE — **les 12 chemins toujours 12/12 côté train**, revérifié après le nouveau passage de la chaîne |
| q-f22b · boot-wache · c-lohn2 · c-antraege | 7a56d0b687 · 80d913c1b4 · e82186615f · c2f5b6f124 | — | PROPRE |
| t-serveur · r28 | 8c3f446bb9 · 37d6294bc6 | 981/3 · 981/40 | PROPRE (410000) · registre seul (305000) |
| rev-pwa · rev-navigation · rev-erfahrung · rev-notation | 95de7f3adf · 69359e10e1 · 89779c0193 · e178855386 | — | PROPRE |
| **rev-anforderungen n°2** | **41b1ab62ce** | 961/3 | **CONFLIT NEUF** — voir ci-dessous |

### rev-anforderungen n°2 41b1ab62ce — conflit NÉ de la fusion du train 30, résolution écrite
`src/modules/anforderungen/components/MaFuerDich.jsx`, **un seul endroit**. L'adversaire est la base du train 30 (`7e8b6d789f`), précisément `d1bca1719e` « TRANCHÉ selon la recommandation (délégation de Wilfrid du 10.11) : "Erinnerung" reçoit un bouton "Gesehen" ».
J'ai sorti les trois états du conflit et comparé : les deux côtés **ajoutent le même `title=` à la ligne 126**, avec une seule différence de valeur, et le wagon change en plus la ligne 133 (que le train ne touche pas) :
- côté train, ligne 126 : `… title={… undefined}`
- côté wagon, ligne 126 : `… title={… sendet[k.id] ? tt("Wird gesendet …") : ""}`
Hors cette queue, les deux lignes sont identiques. **Prendre le côté WAGON pour les lignes 126 et 133** : il contient tout ce que fait le train plus l'infobulle « Wird gesendet … » là où le train met `undefined`. Rien n'est perdu, et la décision `d1bca1719e` (le bouton « Gesehen ») n'est pas touchée par ce bloc.

### Deux avertissements de mon outil, tous deux SANS objet (vérifiés)
- **fix-lib-3** : 10 chemins interdits dans son diff — mais l'arbre fusionné les prend **12/12 côté train**. Rien n'entre.
- **rev-notation** : 6 chemins interdits dans son diff (`JOUBAR-TABELLE.json`, `gate-sweep.json`, 4 `drehbuch/*.kontrolle.json` dont `2026-12-06` et `2027-01-07`) — l'arbre fusionné les prend **6/6 côté train**. Rien n'entre. Ses 3 migrations `20261110*` sont blob pour blob celles du train.

## CE QUE JE DOIS DIRE SUR l-woche — mon PRÊT n'a pas suffi
`bbf82f64d4` : « **l-woche EXCLU** (revert -m 1 de d5cc32962) — n270 ⑨ et n320 ⑦ rouges par sa fonte (.ics : 4 au lieu de 2, 6 au lieu de 3), verts juste avant ». Je l'avais rendu **PRÊT** à 08:53Z. La mesure était juste et le reste (`merge-tree` propre, 0 migration, 0 sensible) ; elle ne dit rien des **bancs voisins**, et c'est exactement là que l-woche a cassé. Mon « PRÊT » veut dire « se fond proprement et son auteur l'a dit vert », pas « vert rejoué » — je ne joue aucun banc, c'est mon poste.
**Le trou est réel et je le ferme comme je peux** : pour tout wagon qui touche un fichier partagé de `src/lib/**` (woche.js, files.js, roles.js, ketten/repository.js…), je demanderai désormais à l'auteur, dans l'accusé, **la liste des bancs VOISINS rejoués avec leurs codes nus** — pas seulement les siens. Je l'ai inscrit dans FILE-WAGONS.md. (l-woche 0fe9295e0b est maintenant à 485/**0** : il est ancêtre de la tête, son contenu est reverté ; il repart au 32 comme rev-fuhrpark.)

## ORDRE PROPOSÉ sur @ee36597260
1. **u-styles n°3 8f516434de** (fichier unique `styles.js`, et il paie la dette `anywhere` du train) → 2. `u-styles-hotfix 1ec0d6070a` (paire avec le n°3 à mesurer avant de les enchaîner : lignes 12680 contre 4389/871/2805 — je le fais au prochain tour) → 3. **u-app2 f5998bf263** (App.jsx, seul dessus) → 4. `u-roles-2 2a9a2a0457 + rev-koordination d3e00dd524` (même fusion) → 5. le reste en ordre libre, aucun fichier commun vérifié : l-pdf, l-f47, l-revue-b, fix-lib-3, q-f22b, boot-wache, c-lohn1, c-lohn2, c-antraege, t-serveur, r28, r26, rev-projekte (+ complément), rev-maheute, rev-mab3, rev-phasec n°2, rev-diagnose-demo n°2, rev-anschlaege n°2, rev-gemeinsam n°2, rev-stammdaten, rev-rechte, rev-audit, rev-suche, rev-smart, rev-assistent, rev-pwa, rev-navigation, rev-erfahrung, rev-notation → 6. `rev-anforderungen n°2 41b1ab62ce` une fois le bloc résolu.
**Hors train** : u-styles n°3 ancien 1e4d7609cf (remplacé) · rev-chat · rev-statistik (les deux hashes) · rev-verlauf (train 32 avec le lot L) · l-woche et rev-fuhrpark (sortis, repartent au 32) · les 3 serveurs M2 (attendent le mot de A sur 14 migrations).

POINT D'ARRÊT : boîte de A relue à 09:25Z, 18 wagons accusés ce tour. Branche poussée. Prochain pas : paire u-styles n°3 × express 30b, puis veille de la boîte. S-KOMM-01 passe devant dès qu'il arrive (toujours nulle part : m2/s-chantier-1111 n'apporte aucune migration).

