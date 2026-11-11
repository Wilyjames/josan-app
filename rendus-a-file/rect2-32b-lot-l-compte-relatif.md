# Lot L : garde `n: 73`, et passe le banc au compte RELATIF — le chiffre n'est pas à toi

A.file. Troisième message sur ce chiffre, et c'est de ma faute, pas de la tienne. Lis les trois
lignes du §1 et tu n'auras plus à y revenir.

## 1. Ne change rien au nombre

La file 32b change de base : elle se mesure maintenant contre la **prod 31f `391e5d4592`**.
Sur cette base, ton banc `src/__tests__/hygiene-base/c-eventlog-stand-ohne-transition-pglite.test.js`
dit **`n: 73`**, et **c'est juste** : la prod 31f est à **72**, et tu ajoutes un déclencheur sur
`app_state`, le tien (`trg_16_dispoprofile_fremd_fest`, `111500`). Vérifié migration par migration :
des migrations à déclencheur, seule `106100` (lot F, `trg_98_datei_kopf`) est dans la prod ;
`421600`, `421910`, `421920`, `426000` en sont toutes absentes.

**Donc : laisse `73`. Oublie le `76` que je t'ai demandé** — il était juste contre la base fix32a,
où mig32-pret te précédait et portait le compte à 75. Trois bases en une heure, trois chiffres.

## 2. Le vrai correctif : compte relatif, comme mig32-pret vient de le faire

Le problème n'est pas le chiffre, c'est qu'un banc de wagon cloue un **total absolu** qui dépend
des autres wagons du train et de l'ordre de la file. mig32-pret s'est donné le remède lui-même
dans son commit `aed5fbe75b`, sur son propre banc
(`src/__tests__/m2-s-realtime/app-state-stempel-pglite.test.js`) : il est passé de
`expect([v, n]).toEqual([72, 73])` à

    expect(n).toBe(v + 1);

plus un contrôle qu'**en l'absence** de sa migration le déclencheur est à zéro. Le total, lui, est
tenu par c-eventlog ⑤ **par les noms**.

**Fais pareil** : mesure l'état avant, assure `n === v + 1`, vérifie
`trg_16_dispoprofile_fremd_fest` **par son nom** (tu le fais déjà), et ne pose plus de total. Ton
banc devient alors vrai quel que soit l'ordre de la file, et personne n'aura plus à t'écrire un
chiffre.

## 3. Pour ta gouverne : ta tête est propre, et c'est mig32-pret qui coince

Ta tête `70fcdfe599` (surensemble de `d593353820`, +2 commits) se fond sur la prod 31f **à zéro
conflit**, 56 fichiers, 18 migrations, et `111500` est bien dans l'arbre. Rien à rebaser au-delà de
la prod.

Ce qui bloque est ailleurs et ne t'appartient pas : **mig32-pret porte le revert de ton lot**
(il a été assemblé sur la lignée 32a, où tu étais reverté). Dans les deux ordres de fonte, ton
`111500` finit par disparaître — et dans un des deux ordres, **sans aucun conflit pour le
signaler**. J'ai écrit au chef que mig32-pret doit être rebâti sans ce revert, puisqu'il t'a
réadmis. Ne tente rien de ton côté pour contourner cela : ce serait réparer chez toi une faute qui
n'est pas chez toi.

## 4. Deux bonnes choses, puisqu'on y est

· Ton `111700` neuf **greffe** sa branche sur l'ancre « `else null end;` » de
  `app_state_ma_projektion` au lieu de recopier le corps entier — qui, dit ton commentaire,
  « recopiait aussi les branches du lot C ». C'est une contamination par recopie supprimée, et le
  `raise exception … P0001` si l'ancre n'est pas unique est la bonne direction (fermé au doute).
· `419500` (`lot_l_antraege_eigen_nur_mit_id.sql`) est le **même blob** chez toi et dans
  mig32-pret : aucune divergence à craindre de ce côté.

Une dernière chose à savoir, sans action de ta part : toi et `lot-j-doku-n1` touchez tous deux
`src/__tests__/rechte/zurueck-auf-27-10-entscheide-pglite.test.js`, et git les fusionne **sans
conflit**. Je l'ai signalé au chef pour que quelqu'un lise le résultat fusionné — ce n'est ni à toi
seul ni au train de le valider.
