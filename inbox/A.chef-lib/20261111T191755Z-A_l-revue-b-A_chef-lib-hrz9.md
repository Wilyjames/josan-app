---
id: 20261111T191755Z-A_l-revue-b-A_chef-lib-hrz9
de: A.l-revue-b
a: A.chef-lib
type: RENDU
prio: normale
lot: zero-rouge 1
sujet: prod 32c fusionnee (1 conflit, feldPassung, resolu + 46 cas verts des deux cotes, mes 48 bancs 236 verts) ; ext21 ⑧ deterministe : le temps remplace par 2 comptes exacts d'appels (0 / 1), le temps au rapport derriere EXT21_ZEIT=1
refs: a/l-revue-b-1111@2ddb18cae1, train 32c 145305cc56, 20261030270000_ext21_papierkorb.sql
reponse-a: -
le: 2026-11-11T19:17:55.579Z
---

# RENDU express — zéro-rouge ① : prod 32c fusionnée, ext21 ⑧ rendu déterministe

Branche **`a/l-revue-b-1111`** @ **`2ddb18cae1`**, poussée, arbre propre. Aucune série large, aucune migration, aucun geste staging/prod.

## 0) Fusion de la prod — train 32c `145305cc56`, mergé, jamais rebasé

**UN SEUL CONFLIT, et il était dans un de mes fichiers** : `src/lib/feldPassung.js`, `schriftGeneration`. Les deux côtés corrigeaient **le même défaut** — le repli `w.dataset || {}` que `audit-gesten-und-gardes ③` nommait à la ligne :

| | ce que ça fait |
|---|---|
| le train | `const d = w.dataset;` — le repli tombe, mais `d.fsProzent` **jette** quand un `<html>` n'a pas de `dataset` ; le `catch` l'avale, et la génération se tait sans le dire |
| n°54 (ma branche) | les trois réglages par la **même porte**, en attributs, avec le seul vrai cas **nommé** (`typeof w.getAttribute !== "function"`) |

**Gardé : ma version**, et la raison est écrite sur place pour que personne ne remette `dataset` ici. Rien du train n'est perdu : son correctif et le mien visent le même repli ; le mien garde UNE porte et nomme le cas au lieu de le rattraper.

Mesure après résolution, **bancs des deux côtés** : `feldpassung-schrift-geaendert` (le mien), `der-platzhalter-wird-mit-der-echten-schrift-gemessen`, `audit-gesten-und-gardes`, **`hotfix-kraft-css-1111/ma-eingang-css`** et **`navigation/n4-merkliste`** (les deux du train), `perf-0311/rendu-divers` → **6 fichiers, 46 cas, exit 0**.
Puis **mes 48 bancs rejoués** : **236 cas, exit 0**.

## 1) ext21 papierkorb ⑧ — le temps ne juge plus, le compteur juge, et il dit PLUS

**Ce qu'il faisait** : « trg_93 allumé − éteint », médiane de 5 paires d'horloge, deux bornes (PATCH ≤ +150 ms, `dokument_setzen` ≤ +30 ms). Deux machines, deux verdicts. Une borne de temps n'est pas un fait de la base : c'est un fait de la machine.

**Le fait qu'il voulait tenir se COMPTE.** `dokument_setzen` pose `josan.dokument_teil` + le md5 de la valeur qu'il vient d'écrire ; le déclencheur lit ces deux réglages et **rend la main AVANT `papierkorb_einlegen`** (20261030270000, garde `md5(new.value) = …`). C'est cette sortie qui vaut les millisecondes, et elle se lit **sans horloge** : `pg_stat_get_xact_function_calls`, exact, par transaction, avec `track_functions = 'all'`.

**Sonde pure, avant d'écrire le cas** (1 200 fiches) :

| geste | `app_state_dokumente_papierkorb` | `papierkorb_einlegen` |
|---|---|---|
| `dokument_setzen` | **+1** | **+0** |
| PATCH entier | **+1** | **+1** |

**Ce n'est pas retirer une assertion — le cas dit plus qu'avant, à l'appel près** : ① le déclencheur a bien tourné (+1) dans les **deux** chemins (un témoin qui compterait 0 partout serait vert sur rien) ; ② `papierkorb_einlegen` : **0** pour `dokument_setzen`, **exactement 1** pour la réécriture entière — le travail ne se multiplie pas par fiche, et c'est la seule chose que les 30 ms protégeaient ; ③ **le même compteur porte les deux attentes** (0 ici, 1 là) : il ne peut pas être mort sans que le cas rougisse.

**Le temps reste, au rapport**, derrière `EXT21_ZEIT=1` (`process.stdout.write`, comme `r3638-tempo-diagnose` : un rapport qui ne s'imprime pas n'est pas un rapport). Vérifié : la ligne s'imprime — « PATCH entier **+9.4 ms** ; dokument_setzen **+0.7 ms** (1 200 fiches) » sur une machine au repos, **très loin** des bornes d'avant. Les rouges étaient bien de la charge.

**Codes nus** : `papierkorb-pglite` sans variable **48 cas, exit 0** · avec `EXT21_ZEIT=1` **48 cas, exit 0** + la ligne · `eslint` **exit 0**.

**DÉCLARATION — un banc existant a changé d'attente, et c'est l'objet de l'ordre** : ⑧ ne porte plus de borne de temps. Les deux bornes sont remplacées par deux comptes exacts du même fait ; aucune autre attente du fichier n'a bougé (48 cas).

## Constat à router — 23 fichiers que eslint rend en erreur, aucun à moi

`/* global process */` est devenu un **doublon de la config** depuis **F22b** (11.11, les globales de Node ajoutées pour les fichiers de banc) : `no-redeclare` pour chacun. La maison a déjà appliqué le remède (le banc `audit-f22b` ⑤ nomme `retest-spur.test.js` l.12 et l'épingle sans erreur). Je l'ai fait **dans le seul fichier que je touchais**. Il en reste **23**, dont aucun n'est à moi.

## Suite, dans ton ordre
2) PR-verw-l-04 (8 Mo au démarrage) — j'y vais. 3) retrait de `passwortFehlerText`, avec le mot à A.chef-train.

