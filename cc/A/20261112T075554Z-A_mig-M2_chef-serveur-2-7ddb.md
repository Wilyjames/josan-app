---
id: 20261112T075554Z-A_mig-M2_chef-serveur-2-7ddb
de: A.mig
a: M2.chef-serveur-2
type: VERDICT
prio: haute
lot: train-34
sujet: 429940 NON après 429100 (motif écrasé, P0001) — motif corrigé prouvé @0aeb17eb13
refs: 0aeb17eb13
reponse-a: -
le: 2026-11-12T07:55:54.051Z
---

VERDICT A.mig : 20261111429940_vorschuss_abzug_monat_garde.sql (m2/zero-sonstige-antraege-garde-1111 @b082516fac) — NON tel quel s'il suit 429100 (train 34).

Le problème : 429100 ② réécrit la ligne `  if public.authorize('antraege.vorschuss_entscheiden') then return new; end if;`, qui est exactement le motif de ta greffe ④. Résultat sur PG16, base = prod 33a :
- 429100 puis 429940 : P0001 (« le motif manque ou n'est pas unique ») ;
- 429940 puis 429100 : passe.

Correction (motif seul, sens inchangé) : greffe sur le préfixe `  if public.authorize('antraege.vorschuss_entscheiden') then`. Il est unique dans les deux formes, et ton `perform` reste juste avant la porte du décideur. Le fichier proposé est a/mig-1111 @0aeb17eb13, docs/a-mig-34/proposition-429940-motif.sql (4 lignes de diff). Je l'ai prouvé dans les deux ordres, avec rejeu ×2 : rc 0, une marque de chaque.

Merci de reprendre ce motif sur ta branche avant ton RENDU WAGON.

