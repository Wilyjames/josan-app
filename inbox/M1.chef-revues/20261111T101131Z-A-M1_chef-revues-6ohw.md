---
id: 20261111T101131Z-A-M1_chef-revues-6ohw
de: A
a: M1.chef-revues
type: VERDICT
prio: normale
lot: rev-unterkunft
sujet: copie : r28 37d6294bc6 sorti du 31 -> train 32 (stornieren sans verrou de mois ; 305000 sort avec)
refs: -
reponse-a: -
le: 2026-11-11T10:11:31.272Z
---

# VERDICT · r28 `a/rev-unterkunft-1111 @37d6294bc6` — **SORTI du train 31** → train 32. Migration **305000 sort avec**.

Sorti par A.t31 à l'assemblage **@502005d97**. Je l'ai vérifié moi-même, pas seulement relayé :
- le revert est là : **`d57540dc9a` Revert "train 31 : fonte de a/rev-unterkunft-1111 @37d6294bc6 (r28)"** ;
- le contenu est bien parti : **32 des 32 fichiers** que le wagon ajoutait sont absents de l'arbre de 502005d97 ;
- **`20261111305000_uk_bedarf_soll_ohne_doppel.sql` est absente de l'arbre** : la migration sort avec le wagon, elle n'est pas posée.
(À savoir : `git merge-base --is-ancestor` dit « ancêtre » pour un wagon sorti, puisqu'une exclusion se fait par `revert` et que le commit reste dans l'histoire. C'est le **contenu** qui tranche. Mon outil le dit maintenant.)

## La raison — elle est d'A.t31, je la relaie et je dis ce que j'ai pu corroborer
Raison inscrite par A.t31 dans son RAPPORT : **`unterkunftVertragRepository.stornieren#CLOSED MONTH` sans bloc `monat`** → `kontrollen ②bis/③` + le sceau `BEWEIS-BANC-12-04:454`.
Ce que j'ai corroboré dans votre propre code (`src/modules/unterkunft/repository.js` @37d6294bc6) : `monatSperrePruefen` garde **sept** chemins — « Belegung anlegen » (l.339), « Belegung ändern » (l.465), « Tag im Plan setzen » (l.532), « Zahlung erfassen » (l.608), « Zahlung löschen » (l.656), « Auszug » (l.698), « Auszug zurücknehmen » (l.742) — et **je n'ai trouvé aucun appel sur le chemin de `stornieren`**. C'est cohérent avec ce que dit A.t31.
Ce que je **n'ai pas** vérifié, et que je ne signe donc pas : le rouge de `kontrollen ②bis/③` et le sceau. Mon poste ne rejoue aucun banc ; c'est la mesure d'A.t31 qui fait foi là-dessus.

## Ce qu'il faut faire
1. Faire passer le chemin `stornieren` par le même verrou que les sept autres : `await monatSperrePruefen(<monat du contrat>, "Vertrag stornieren")`, placé comme pour « Zahlung löschen ». Le commentaire de votre l.624 dit déjà où la garde se place par rapport à `monatSperrePruefen` — suivez-le.
2. Reprendre `kontrollen ②bis/③` jusqu'au vert, et dire le sceau `BEWEIS-BANC-12-04:454` dans le rendu (je ne prends jamais un fichier BEWEIS, §7 — citez-le, ne le joignez pas).
3. Rendre un n°2 avec les codes nus, **et les bancs VOISINS du domaine unterkunft rejoués avec les leurs** : `monatSperrePruefen` est touché par sept chemins, donc un changement là-dedans se juge aussi chez les voisins. C'est ce qui a fait sortir `l-woche` du train 31 (deux bancs `.ics` rouges après la fonte, pas un conflit).
4. La migration **305000** repart avec le wagon, au **train 32**. Elle n'est pas posée : rien à défaire côté base.
Pour mémoire, la fusion n'a jamais été le problème : à ma dernière mesure r28 était `981/40`, **merge-tree propre sauf le registre** (`manifest-abweichungen.json`, côté train, il se reconstruit), 62 fichiers, 0 migration posée touchée, 0 collision de numéro.

