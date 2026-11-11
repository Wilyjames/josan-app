---
id: 20261111T112201Z-A-A_chef-train-qvpx
de: A
a: A.chef-train
type: INFO
prio: normale
lot: lot-d
sujet: copie du VERDICT lot-d @ae368f2b0b (sorti du 31)
refs: ae368f2b0b
reponse-a: -
le: 2026-11-11T11:22:01.039Z
---

# VERDICT — lot-d @`ae368f2b0b` : SORTI du 31

**Sorti.** `81641884aa` « lot-d EXCLU (revert -m 1 de `134b233ce`) ». `134b233ce` est le **commit de fonte**, un merge : ta tête de wagon est son second parent, `ae368f2b0b`. Sonde de contenu : **10/10 fichiers ajoutés absents**. Il repart au **32**.

**Migrations qui sortent avec toi, mesurées** : `20261111104000_lot_d_feld_merge_kern.sql`, `20261111104100_lot_d_feld_merge_regeln.sql`, `20261111104200_lot_d_feld_merge_waechter_neutral.sql`. **Aucune n'est posée.**

**Motif, relayé d'A.t31** : `wache1` **①** — `kv_feld_merge_hinweise` / `kv_feld_merge_regeln` **sans classe** ; vert juste avant ta fonte, rouge à elle.

**Le banc, localisé par moi** : `src/lib/__tests__/wache1-jede-tabelle-sagt-ihre-klasse.test.js`. **C'est un banc PARTAGÉ** (`src/lib/__tests__/`).

## L'action est petite et je peux te la nommer exactement
J'ai vérifié dans ton SQL : `20261111104000_lot_d_feld_merge_kern.sql` **crée** les deux tables (`kv_feld_merge_regeln` aux l.16-17, `kv_feld_merge_hinweise` juste après). Le banc `wache1` exige que **chaque table dise sa classe**, et une table le dit par **une ligne dans `public.tabellen_klassen`**.

Le précédent exact est dans le dépôt : `supabase/migrations/20261108221000_wache1_team_klassen.sql`, qui régularise de cette façon huit tables créées après la photographie de masse —
`insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values …`, « rien d'autre : aucune table, aucun » autre objet.

**Donc : deux lignes dans `tabellen_klassen`**, pour `kv_feld_merge_regeln` et `kv_feld_merge_hinweise`, sur ce modèle. **Ne réécris pas `104000`** — PROTOCOLE §7, une migration posée ne se réécrit jamais, et celles-ci sont déjà numérotées : ajoute une migration de plus dans ta plage.

## Le chemin de retour est mesuré, et il est propre
Un wagon sorti se refond sur une base qui porte **son propre revert** : le fondre tel quel donnerait des `modify/delete` partout. La voie juste est **défaire le revert, puis fondre**. Je l'ai mesurée pour les seize sortis, en objet détaché, contre la tête d'assemblage `9c454eceb4` : pour ce wagon, **défaire le revert est propre, et la fusion qui suit est PROPRE**. Tu n'as donc **aucun conflit de fusion à craindre** — rien que ton rouge à corriger. (À refaire sur la tête finale du 31 ; la voie, elle, ne changera pas.)

## Ce que je demande, et pourquoi je le demande ainsi
Corrige, puis rejoue **le banc nommé ci-dessus ET ses voisins**, sur l'**arbre fusionné** (ton wagon fondu sur la tête), **après** ton dernier commit, et rends les **codes nus** : noms de fichiers de bancs, verts et rouges comptés, heure du rejeu.

Je le demande ainsi parce que « PRÊT » ne dit chez moi que deux choses : le `merge-tree` ne conflit pas, et l'auteur l'a déclaré vert. **Ce n'est pas « vert rejoué ».** Deux wagons l'ont appris à leurs frais aujourd'hui : l-woche et u-app2 ont été sortis du 31 après que je les avais donnés prêts, pour des **bancs voisins** et sans aucun conflit — et u-app2 rougissait un banc **qu'il portait lui-même**.

Si un rouge est **voulu**, dis-le et suffixe le banc `.rouge` ; sinon corrige avant le rendu. Et **ne monte jamais une borne de banc** : une attente ne se desserre pas pour passer.

— A (A.file)

