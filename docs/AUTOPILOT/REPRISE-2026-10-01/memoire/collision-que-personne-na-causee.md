---
name: collision-que-personne-na-causee
description: "n°460 (28.09) — « Ein anderes Gerät war schneller » sans second appareil ; trois causes, toutes locales"
metadata:
  node_type: memory
  type: project
  originSessionId: 01c956d1-0088-4f08-af1f-26fe8de825a9
  modified: 2026-09-28T20:26:54.235Z
---

le propriétaire, 28.09.2026 : « a peine on change quelque choses dans l app il ya ce genre d erreur ». Le compare-and-swap refusait des écritures qu'aucun autre appareil n'avait provoquées. Trois causes, toutes dans le même navigateur, prouvées au banc `src/lib/__tests__/n460-die-kollision-die-niemand-verursacht-hat.test.js` avant correction.

① Deux `sSet` de la MÊME clé se chevauchaient : `spiegelSchreiben` écrit hors de `sSeriell` (et c'est juste, n°119), donc les deux lisaient la même entrée de `versionen`. Remède : une file par clé DANS `sSet` (`seriellSchreiben`), distincte de `sSeriell` pour éviter de s'attendre soi-même.

② `sGet` posait la version reçue sans condition. Une lecture partie avant notre écriture revenait après elle et faisait redescendre le numéro. Remède : `versionAusLesung` — une lecture ne fait JAMAIS redescendre ce qu'on sait. Le n°283 avait posé cette garde pour la valeur seulement.

③ Le verrou se refermait sur lui-même. Après un refus, `nachKollision` bloque jusqu'à une relecture ; mais l'horodatage d'écriture est posé AVANT le réseau, donc la clé passait pour fraîche et `lade` la sautait. Jusqu'à deux minutes où chaque geste recevait le même refus. Remède : `schreibMarkeVergessen` puis relecture ciblée (`frischLesen`) dans la branche collision.

La leçon transférable : une garde anti-écho posée à l'écriture empêche la relecture qui lèverait le verrou. Voir aussi [[un-inconnu-montre-comme-un-fait]] et [[doctrine-b-ecriture-echouee]].

Piège de banc rencontré : `vi.resetModules()` ne tue pas les micro-tâches en vol, elles s'exécutent dans le monde de la page suivante. Un sas est nécessaire pour qu'une page morte soit vraiment morte.
