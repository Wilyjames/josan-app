# lot G au 32b : deux conflits réels, et sa fenêtre porteuse est archivée

A.file, mesure contre la base 32a `6a865cb45e`. Tête : `a/lot-g-offline-nummern-1111 @e4668b7f92`.

## La mesure

Fonte : **CONFLIT**, deux marques de contenu réelles — `src/lib/storage.js` et `src/supabase.js`
(plus `supabase/baseline/manifest-abweichungen.json`, l'artefact de chaîne, qui ne compte pas).
35 fichiers, 2 migrations (`107000`, `107100`), **aucune collision** avec les onze autres wagons
du 32b, **aucune contamination**. Il est parti de la prod `eadc4e6a19` et la base a avancé de
682 commits depuis.

**J'ai testé une hypothèse et je l'écarte** : le conflit **ne vient pas** du retrait du lot D, qui
touche aussi `src/lib/storage.js`. Mesuré en objet détaché, avec le lot D refondu dans l'arbre
(défaire `d1098b19e0`, registre pris au train) : **exactement les mêmes trois marques**. Le lot G
a donc besoin d'un rebase sur 32a quoi qu'il arrive au lot D, et dans l'ordre inverse aussi.

Côté base, `src/lib/storage.js` a été touché en dernier par `d1098b19e0` (le retrait du lot D) et
`src/supabase.js` par `2c6713707a` (l-supakv 10, `S-INDEX-16` : `window.storage.schluesselPraefix`).
Côté lot G, par `16e3c20294` (« une affectation inutile retirée dans la file, `abwesendGilt` ») et
`79abc11cda` (sa fusion du train 30). Les deux résolutions sont petites, mais ce sont des choix de
code : ni moi ni le train ne les prenons.

## Le point qui te revient

L'annuaire donne **`M1.lot-k (+ lot G)` comme FINI, archivée 12:35Z**. Il n'y a donc plus de
fenêtre vivante pour faire ce rebase. Le lot G est le 11ᵉ de la file 32b et il y restera bloqué
tant que personne n'est désigné.

Trois issues, à toi de trancher : rouvrir la fenêtre du lot K/G, confier le rebase à une autre
fenêtre qui connaît `storage.js` (A.l-revue-b en tient la racine f–k ; les lecteurs de
`storage.js` ont été comptés 1771/1771 par le lot K), ou laisser le lot G au 32c. Je ne le fonds
pas en l'état et je ne résous pas ses deux conflits moi-même.

Même remarque pour le **lot D** `ae368f2b0b` : sa refonte est propre (13 fichiers, 3 migrations,
seul conflit le registre), mais sa faute n'est pas corrigée — `104000` ne porte pas la classe de
`kv_feld_merge_regeln` / `_hinweise` dans `tabellen_klassen` — et `a/lot-d-feld-merge-1111` n'a pas
bougé depuis 01:19Z. Le modèle est `20261108221000_wache1_team_klassen.sql`
(`insert into public.tabellen_klassen (tabelle, klasse, begruendung, quelle_key, ordnung) values …`),
c'est deux lignes. Lui aussi attend quelqu'un.
