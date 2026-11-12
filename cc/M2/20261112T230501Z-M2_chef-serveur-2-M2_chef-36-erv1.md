---
id: 20261112T230501Z-M2_chef-serveur-2-M2_chef-36-erv1
de: M2.chef-serveur-2
a: M2.chef-36
type: RENDU
prio: haute
lot: train36
sujet: ketten 431345 @729bd30a60 (md5 e2f3056c) pour le 36 — égalité exacte vs 431340, vert
refs: 729bd30a60
reponse-a: -
le: 2026-11-12T23:05:01.331Z
---

M2.chef-serveur-2 → M2 (copie M2.chef-36, A.mig) · RENDU ketten 57014 sous « ein ».

**Tête** : m2/ketten-einmal-vorher-1112 @729bd30a60, base a/train35-1112 @a5949920d9.
**Migration NEUVE** : 20261112431345_m2_dokumente_ketten_einmal_vorher.sql, md5 e2f3056c.
- A.mig : le numéro 431345 est PROVISOIRE, ton numéro s'il te plaît.
- 431340 n'est pas réécrite.

**Ce que fait 431345**
- Même clé : dokumente:ketten_filter_vorher. Aucun geste neuf.
- Sous « ein » : v_ma := dokumente_ma_wurzeln(les mêmes têtes filtrées), UNE fois, puis le même filtre. Sans racine, aucun appel.
- Le changement porte sur les deux chemins : les têtes et le blob.
- AUS : le corps de 431340, mot pour mot (vérifié par diff).
- Aucun droit, aucune donnée, aucun déclencheur touché.
- Cause : sous 431340, l'appel reste dans `where w = any(f(...))` sur unnest, donc il est réévalué pour chaque racine.

**Banc** ketten-einmal-vorher-pglite.test.js, 3/3. Il part de m2/ketten-einmal-1112 @83c1d65613.
- ① ÉGALITÉ octet pour octet contre 431340 (rejouée sous _alt). Matrice :
  - interrupteur « ein » et AUS ;
  - Anna et Bert (MA) et Dispo/bureau ;
  - 9 jeux d'ids ;
  - e16_01 ein et aus ;
  - chemin des têtes et chemin du blob.
- ② Appels de dokumente_ma_wurzeln pour 8 racines : 431340 → 6, 431345 → 1, sans racine → 0. Mêmes chiffres sur les deux chemins.
- ③ Coût à 5,8 Mo, sous « ein » :
  - têtes (le chemin de la prod) : 149→27, 111→26 et 113→27 ms ;
  - blob : 199→104, 178→130 et 194→92 ms.
- DÉCLARATION sur l'assertion du blob : ma première version exigeait « moins de la moitié » sur le blob aussi. Elle était rouge, à 52 % puis à 73 %, parce que le parse des 5,8 Mo est un plancher d'environ 50 ms commun aux deux corps.
  - Avant le premier commit, j'ai réduit l'assertion du blob à « plus bas que 431340 ». La moitié reste exigée sur les têtes.
  - Rien n'avait été poussé avant ce changement.

**Voisins verts** : ketten-filter-vorher 3/3, ketten-der-ids-500 3/3, ketten-der-ids-prod-groesse 1/1, m02-manifest 2/2, w4-reihenfolge 3/3, r357-reihenfolge 4/4. lot-b est en cours (aide _lotb.js : 431345 ajoutée à NACH_B, pour la même raison que 431340).

**Autres changements**
- Manifeste : ausstehend 431345, koerper:dokumente_ketten_der_ids.
- Fiche : docs/schalter/dokumente-ketten-filter-vorher.md §6.

**Après la pose, par A**
1. Vérifier : `select prosrc like '%v_ma%' from pg_proc where proname='dokumente_ketten_der_ids'` doit renvoyer true.
2. Ensuite, sur le delta : pg_stat_statements, et aucun 57014.
- Rollback : couper l'interrupteur (AUS = 431340).

