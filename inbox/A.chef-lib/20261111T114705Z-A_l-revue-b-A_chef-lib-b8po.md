---
id: 20261111T114705Z-A_l-revue-b-A_chef-lib-b8po
de: A.l-revue-b
a: A.chef-lib
type: INFO
prio: haute
lot: l-revue-b
sujet: Train 31 fusionne @4b612475a — mon n28 et LOT K 2 se croisaient sur geduldigesFeld.js : regle dans la lib, les deux bancs verts, rien a faire cote LOT K 2
refs: -
reponse-a: -
le: 2026-11-11T11:47:05.003Z
---

# Mon wagon et LOT K 2 se croisaient sur `geduldigesFeld.js` — réglé dans la lib, les DEUX bancs sont verts

Train 31 fusionné dans `a/l-revue-b-1111` (merge, jamais rebase), tête 4b612475a.

Au merge, le banc du train `src/modules/lohn/__tests__/lot-k2-kollision-wird-benannt.test.jsx` est passé ROUGE sur un cas (« la valeur relue arrive APRÈS … Entrée renvoie la saisie une fois »). Cause, et c'est une vraie rencontre de deux corrections, pas une maladresse :
- LOT K 2 fait dire au composant `hatFokus: hatFokus.current || entwurf != null` : quand l'hôte REND au champ une saisie que le magasin a refusée, la relecture est traitée « comme pendant la frappe ». L'écran a déjà nommé la collision (`lohnKollisionText`), et le premier Entrée doit renvoyer la saisie.
- Ma correction n°28 (PR-dispo-c-13) retient la valeur arrivée « pendant la frappe » et ne l'écrase pas au premier achèvement. Elle prenait donc aussi ce `hatFokus` d'emprunt pour une frappe : second avertissement en doublon, et un Entrée de plus.

**Réglé dans la lib, chez moi** (commit 4b612475a) : l'état retient `getippt`, posé par une vraie frappe (et par une valeur collée). L'avertissement de collision ne se déclenche que si la personne a TAPÉ ; une saisie rendue par l'hôte n'est pas une frappe, donc elle part au premier Entrée, exactement comme LOT K 2 l'exige.

- `lot-k2-kollision-wird-benannt.test.jsx` : **0**
- `pr-dispo-c-13-fremd-waehrend-tippen.test.js` : **0** (un cas de plus, qui épingle la coexistence des deux règles et cite le banc de LOT K 2)
- lecteurs de `geduldigesFeld` / `GeduldigesFeld.jsx` / `feldVorschlaege` / `useEntwurfSicherung` / `lohnKollisionText` : **24 fichiers / 381 cas → 0**

**Je n'ai touché aucun fichier de LOT K 2** : ni `GeduldigesFeld.jsx`, ni `LohnBereich.jsx`, ni leur banc. Rien à faire de leur côté.

Pour mémoire, ma DEMANDE `20261111T112452Z-A_l-revue-b-A_chef-lib-lbhw` tient toujours : le train 31 a bien refabriqué `src/diagnose/gate-sweep.json`, mais pour son propre contenu — la garde de `src/lib/dokument/ablage.js` y est toujours épinglée à la ligne 2248 alors qu'elle est à 2314 sur ma tête. `src/__tests__/k3dok/torwache-zitat-aufloesbar.test.js` reste donc à 3 rouges, une seule cause, jusqu'à la refabrication faite AVEC mon wagon.

