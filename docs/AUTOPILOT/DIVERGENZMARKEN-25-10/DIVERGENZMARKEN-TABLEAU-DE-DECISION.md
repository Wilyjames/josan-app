# LES SEIZE DIVERGENZMARKEN — TABLEAU DE DECISION

Lu en **production**, en lecture seule, le 25.10.2026 vers 07:50 UTC.
**Rien n'a ete leve. Rien n'a ete ecrit.** Ce document prepare la decision, il ne la prend pas.

## CE QUE LA MESURE DIT, ET C'EST LE POINT

**Les seize marques ne sont pas seize dettes. C'est UN defaut, qui a tire seize fois.**

    gestes distincts   1   (« kaskade »)
    motifs distincts   1   (le MEME texte, au caractere pres, seize fois)
    poseurs            2   (le propriétaire, t.yaffo@josan-gmbh.de)
    du 14.10 13:41 au 22.10 14:47

Le motif, identique partout :

> La cascade n a pas atteint les tables : insert or update on table
> "baustellen_loeschungen" violates foreign key constraint
> "baustellen_loeschungen_baustelle_id_fkey"

**Un tableau « une ligne par marque » suggere seize arbitrages. Il n'y en a qu'un.**

## LA DETTE EST PAYEE — TROIS PREUVES INDEPENDANTES

**① La contrainte nommee n'existe plus.** `baustellen_loeschungen` porte exactement trois
contraintes en production : `..._pkey`, `..._lauf_id_fkey`, `..._lauf_id_baustelle_name_key`.
**Aucune sur `baustelle_id`.**

**② La migration qui l'a retiree est posee aux DEUX mondes.** `20261022220000`
(`sim5_baustellen_loeschungen_ueberlebt_was_sie_bezeugt`), ligne 75 :
`drop constraint if exists baustellen_loeschungen_baustelle_id_fkey`. Presente au registre
de la production ET du staging. **Elle est posterieure a la derniere marque** (migration
numerotee 22.10 22:00, derniere marque 22.10 14:47).

**③ Et surtout : la cascade REUSSIT depuis.** Le journal porte **2 lignes ecrites apres le
correctif**, la plus recente le **25.10 a 01:26**. Ce qui echouait seize fois a fonctionne
deux fois depuis. **Ce n'est pas un raisonnement sur le schema, c'est une trace d'execution.**

**Pourquoi la contrainte etait fausse, dans les mots de la migration :** `baustellen_loeschungen`
est un JOURNAL DE SUPPRESSION. Une cle etrangere vers la ligne qu'on vient d'effacer ne peut
jamais etre satisfaite. Mesure a l'appui : **101 lignes sur 101 sont « orphelines »** — c'est
l'etat NORMAL de ce journal, pas une anomalie.

## MON DIAGNOSTIC, POUR LES SEIZE

**Dette payee.** Les seize documentent un defaut qui n'existe plus, retire par une migration
posee aux deux mondes et verifie par deux executions reussies. **Aucune ne merite de rester
ouverte pour ce motif.**

**Ce que je ne peux PAS dire**, et qui appartient a l'arbitrage : si une marque a servi, chez
son poseur, a retenir autre chose que ce motif — une inquietude, un geste a refaire. Le champ
`quelle` est **null** sur les seize, donc rien dans la base ne porte une seconde intention.
**Si l'une d'elles gardait un sens pour le propriétaire ou pour t.yaffo, eux seuls le savent.**

| # | id | pose le | par | diagnostic | aufgehoben_von | aufhebung_grund |
|---|---|---|---|---|---|---|
|  1 | `29cc1892-6b6c-4fb0-9641-7f0affcf92a6` | 14.10 13:41 | le propriétaire | **dette PAYEE** |  |  |
|  2 | `5c52405e-a614-4e4b-978c-ea4e653da5f0` | 16.10 09:30 | le propriétaire | **dette PAYEE** |  |  |
|  3 | `64977ae0-d8de-4f86-83f8-778120995a96` | 16.10 17:07 | le propriétaire | **dette PAYEE** |  |  |
|  4 | `1d7c6214-22ea-4e46-b1c6-1828a83d7f07` | 16.10 17:10 | le propriétaire | **dette PAYEE** |  |  |
|  5 | `91a0b008-9bf2-48f8-8f6a-96fb60aa2f40` | 17.10 06:25 | le propriétaire | **dette PAYEE** |  |  |
|  6 | `7501f516-9971-4e65-bac6-6c02a2e62152` | 17.10 06:25 | le propriétaire | **dette PAYEE** |  |  |
|  7 | `a8c3806b-09f7-413d-8fbe-0566f2450f5d` | 19.10 21:49 | le propriétaire | **dette PAYEE** |  |  |
|  8 | `1ba7e364-826d-43e4-a22c-e018f2c37f3e` | 19.10 21:49 | le propriétaire | **dette PAYEE** |  |  |
|  9 | `3e6949ec-a895-49c4-890b-c0a0b34a849a` | 20.10 10:08 | le propriétaire | **dette PAYEE** |  |  |
| 10 | `bc8278ba-4612-4908-81bf-e47f67d46044` | 20.10 16:05 | le propriétaire | **dette PAYEE** |  |  |
| 11 | `da381c81-a31a-4ef7-b7fa-66e50177bfea` | 20.10 16:05 | t.yaffo@josan-gmbh.de | **dette PAYEE** |  |  |
| 12 | `7cd25f12-7b33-4869-9ec6-f7cf909bd6a2` | 22.10 14:42 | le propriétaire | **dette PAYEE** |  |  |
| 13 | `67f9021c-1d5c-4ffd-baa1-a693a47dde0a` | 22.10 14:42 | t.yaffo@josan-gmbh.de | **dette PAYEE** |  |  |
| 14 | `1af50e4e-1d42-4b83-9c38-0cb9c43aaa3b` | 22.10 14:43 | le propriétaire | **dette PAYEE** |  |  |
| 15 | `0c349cc0-3265-4929-a01d-cbcc990c0630` | 22.10 14:44 | le propriétaire | **dette PAYEE** |  |  |
| 16 | `5b8ed01b-d9f9-459a-9344-91d60d142794` | 22.10 14:47 | le propriétaire | **dette PAYEE** |  |  |
## LES REQUETES PRETES, NON JOUEES

**Si l'arbitrage leve les seize d'un coup** — un seul motif pour un seul defaut :

```sql
update public.divergenz_marken
   set aufgehoben_am = now(), aufgehoben_von = '<qui>', aufhebung_grund = '<motif>'
 where aufgehoben_am is null
   and geste = 'kaskade'
 returning id;
```

⚠ **Je n'emploierai PAS `divergenz_aufheben('<qui>','<motif>')`** sauf ordre explicite :
cette fonction fait `update ... where aufgehoben_am is null` **sans aucun filtre**. Elle
leverait aussi toute marque posee entre maintenant et l'execution. Le `where geste = 'kaskade'`
ci-dessus borne ce que la fonction ne borne pas.

**Si l'arbitrage leve marque par marque** — un motif par ligne :

```sql
update public.divergenz_marken
   set aufgehoben_am = now(), aufgehoben_von = '<qui>', aufhebung_grund = '<motif>'
 where id = '<uuid>' and aufgehoben_am is null
 returning id;
```

**Dans les deux cas, et c'est la lecon de cette nuit :** `returning` compte, confronte a un
**attendu ecrit AVANT** l'execution. Un `update` qui ne dit pas combien de lignes il a prises
ne se relit pas — et dans un `with` a plusieurs branches, une ligne presente dans deux
branches n'est modifiee **qu'une fois, en silence**.

## ④ LA CLE ETRANGERE : DEJA CORRIGEE, RIEN A POSER

**Il n'y a pas de correctif de migration a proposer : il est deja pose, aux deux mondes.**
`20261022220000` retire la contrainte, et le meme geste repare un second defaut que la
migration nomme : `baustellen_loeschungen` etait classee `betrieb`, donc la cascade
**effaçait les traces des suppressions passees** — la memoire de la maison emportee par le
geste qui devait la garder. En retirant la cle, la table sort de ce balayage.

**CE QUI RESTE, ET QUE LA MIGRATION DIT ELLE-MEME :** l'ordre des deux lignes reste
contre-intuitif — **effacer avant de consigner**. Avec la cle retiree le journal s'ecrit, donc
le defaut mesure disparait ; mais **si cet INSERT echoue un jour pour une autre raison, la
suppression echouera de nouveau en bloc**. Consigner l'intention D'ABORD et la marquer
accomplie ensuite serait la vraie reparation. **C'est un choix de conception, pas une
migration** — et il n'appartient ni a moi ni a l'arbitrage technique.
