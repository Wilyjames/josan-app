# `schale:qcm_p1_schirm` — la part écran du QCM P1, posée et éteinte

**Lot** T44 · 41 P47 · branche `m3/t44-41-p47-1116` · base `8b2c35a640`
**État livré** ÉTEINT

## Ce qui est mesuré

Les **18 lignes** de `travail/M4/lignes/T41/P3-P47.txt` n'étaient pas posées
(0/18). Les **modules sont au gel** et prouvés — `ErsatzListe.jsx`,
`ersatzListe.js`, `praesenzSchlag.js`, `postAufbewahrung.js` — mais n'étaient
importés nulle part. Quatre décisions du QCM du 30.10.2026 restaient muettes :

| | la décision | ce qui manquait |
|---|---|---|
| **PK.1** | « seulement la liste des remplaçants » | la liste n'était rendue nulle part |
| **W1K.3** | rendre l'indication de présence aux profils en lecture seule | le refus du SETZEN mangeait le LESEN (une seule chaîne) |
| **F15** | ouverture directe sur le Plan, **en option dans son profil, désactivée par défaut** | `startWahl.js` absent du gel, aucune coche |
| **PK.2** | la durée de conservation de la post Dispo | la phrase n'était affichée nulle part |

## Une seule clé, et pourquoi

`schale:qcm_p1_schirm`, **ÉTEINTE**. Les quatre gestes sont la part **écran**
d'un même jeton : ils se posent d'un bloc ou pas du tout. Une clé par geste
aurait donné quatre interrupteurs pour un seul acte de pose.

- **AUS** (absente, autre valeur, carte illisible) : l'écran du gel, ligne
  pour ligne. La liste n'est pas rendue ; la chaîne de la présence reste celle
  d'avant (le refus du SETZEN mange encore le LESEN, et une liste non-tableau
  redevient `[]` comme avant) ; la coche du profil n'existe pas **et n'est
  jamais écrite** — la carte du profil part intacte, ni haken posé ni haken
  retiré ; la phrase de conservation n'est pas affichée.
- **AN** : les quatre gestes du jeton.

**Ce que la clé ne garde pas, parce qu'il n'y a rien à garder** :
`roles.js#startAnsicht(drole, wahl)` gagne un second paramètre. Sans `wahl` —
et personne ne le passe sous AUS — la fonction rend exactement ce qu'elle
rendait ; le jeton le dit lui-même. Mettre une clé sur une signature inerte
aurait été du décor. Le banc le mesure (cas ⑥).

## La pose : remplacement seul, zéro insertion

App.jsx et roles.js sont **cités par numéro de ligne** par le LAUF 4. Les 18
lignes sont des **remplacements** ; les deux fichiers gardent leur compte du
gel — 22521 et 1902 lignes, les chiffres du jeton lui-même, gelés par le banc
(cas ④).

**Un recalage, déclaré.** Le jeton visait les lignes 7063-7065 d'**avant** le
hotfix du 15.11.2026, qui a déplacé le battement de la présence dans
`lib/planPraesenzTakt.js` : `schlag` **rend** désormais la liste au lieu de la
poser, et la région ne compte plus que deux lignes. Le geste W1K.3 est le
même, son point de pose a bougé : il tient en une ligne, et la ligne du
`praesenzLesen` reste la sienne — c'est ce que le registre LIENS ancre, et ce
que le banc du jeton vérifie (`qcm-w1k-3` ⑦). L'ordre le prévoyait : « si une
ligne du jeton ne correspond plus, pars de la ligne telle qu'elle est ».

Les trois autres lignes marquées RECALÉE par le jeton (436, 525, 17775) se
sont posées telles quelles ; 17999 et roles.js:663 ont été ancrées sur leur
voisine, leur texte seul apparaissant plusieurs fois dans le fichier.

## Où

- **neuf** `src/modules/schale/qcmP1Schirm.js` — la clé, rien d'autre.
- **cueilli** `src/modules/schale/startWahl.js` (@0f9e1de2c1, tel quel) : il
  était absent du gel. Il est déjà « éteint par défaut » par sa propre
  conception — le champ `startPlan` absent vaut non.
- `src/legacy/App.jsx` (15 lignes), `src/lib/roles.js` (3 lignes).

## Les bancs

**Cueillis avec les lignes** (@0f9e1de2c1, rouges sans elles — c'est pourquoi
ils n'étaient sur aucune branche) :
`qcm-pk-1-ersatz-liste.test.jsx`, `qcm-w1k-3-praesenz-lesen-ohne-schreiben.test.jsx`,
`qcm-f15-start-auf-dem-plan.test.jsx`. **32 cas, verts.**

Deux clauses de `qcm-f15` ont reçu un **recalage motivé**, écrit dans le
fichier : elles épinglaient `startPlanDa=startPlanMoeglich(drole)` et
`startWahlSetzen({`. Elles sont **renforcées** — le lien au module est
toujours épinglé, **et** la garde qui l'éteint l'est désormais aussi, y
compris le fait que sous AUS la carte du profil part intacte. Rien n'est
devenu permis ; aucune assertion n'a été retirée.

**Neuf** : `src/__tests__/t44-p47/p47-qcm-p1-schirm-aus.test.js`, 6 cas — ce
que les bancs du jeton ne disent pas : que chaque geste est GARDÉ, et
qu'aucune ligne n'a été gagnée.

**Rouge d'abord, pour la bonne raison** : sur la base `8b2c35a640` avec le
seul module d'interrupteur greffé, ②, ③, ⑤ et ⑥ tombent — les lignes n'y sont
pas. Vert sur la branche : 6/6.

Voisinage vert : 11 fichiers, 119 cas (les trois bancs du jeton, tout
`modules/schale/__tests__`, la garde des rôles, l'harmonie qui cite ces
lignes, w3f). `App.jsx` passe l'analyseur (esbuild, 0 erreur).
