---
name: port-ouvert-navigateur-mort
description: "17.08 23h05 — un port qui écoute ne prouve pas un navigateur vivant ; le drapeau BROWSER-WEDGED et la relance forcée, écrits à l'aveugle et validés par les faits"
metadata: 
  node_type: memory
  type: project
  originSessionId: 536ef563-6e05-4d83-9dcb-5054d1ff76c4
  modified: 2026-08-21T20:52:07.606Z
---

Quatrième forme de panne du MARATHON v6, découverte par un worker lui-même le
17.08.2026 vers 23h05 : **le serveur Playwright ÉCOUTAIT (port 8931 ouvert)
mais son backend ne répondait plus** — 5 appels MCP en timeout de 30 s, sur
3 outils différents. Or `ensure-browser-server.ps1` ne sondait que le port :
il répondait `READY`, et chaque worker aurait brûlé un tick entier contre un
navigateur mort, indéfiniment, sans jamais lever de drapeau.

**La parade** (commit `3ccc86d`, « un port ouvert ne prouvait pas un navigateur
vivant ») : seul le worker sait si le backend répond. Il dépose
`docs/AUTOPILOT/local/BROWSER-WEDGED` ; `ensure-browser-server.ps1` lit ce
drapeau, **force** la relance de l'arbre dédié (même `user-data-dir`, donc
session retrouvée sur disque), et n'efface le drapeau **que** quand le nouveau
serveur écoute. Tant que la relance échoue, le drapeau reste et le superviseur
réessaie toutes les 120 s au lieu de gaspiller des ticks d'API.

**Ce que ça enseigne au-delà du cas** : une sonde de liveness qui teste le
canal (le port) et non le service (une vraie réponse) fabrique exactement le
faux vert que [[banc-nest-pas-navigateur]] dénonce ailleurs.

**Cinquième forme, mesurée le 18.08 ~20h45 : le serveur ne se contente plus de
se figer, il MEURT — et c'est la campagne qui l'a tué.** Symptôme différent
(`MCP server is not connected`, la session ne s'établit même plus, là où un
backend figé répond encore au TCP), cause nommée : la **suite complète de
vitest tournait dans le même tick**, 38 min de mur, `import` 26 235 s cumulées,
tous les cœurs pris — et le serveur navigateur partagé vivait sur ce même
processeur. **Règle qui en sort** : ne jamais lancer `npx vitest run` complet
dans un tick qui doit mesurer un écran de production ; et quand il faut le
lancer, `--testTimeout=25000`, navigateur au repos. Une suite affamée
n'absout ni ne condamne — elle est NON CONCLUANTE, et 44 rouges sur 45 y sont
des `Test timed out in 5000ms`.

**Sixième forme, mesurée deux fois le 21.08 dans un même tick : le serveur est
VIVANT, mais les outils ne visent plus la même page.** `browser_navigate`
répondait `Page URL: https://josan-cockpit.de` **pendant que
`browser_evaluate` s'exécutait sur `about:blank`** ; `browser_tabs list` ne
montrait qu'un seul onglet, mort. Puis, en plein `browser_press_key`, le
transport a lâché (`transport dropped mid-call`) et **l'onglet Josan a
disparu de la liste**. Ce n'est **pas** un `BROWSER-WEDGED` : les appels
répondaient tous, vite. **Remède mesuré, qui marche du premier coup :
`browser_tabs({action:"new", url})`** — la page neuve retrouve la session
**sur disque**, sans `AUTH_BOOTSTRAP`. Ne jamais lever le drapeau
`BROWSER-WEDGED` avant d'avoir essayé un onglet neuf. ⚠ Et si un flip de
données est ouvert en production quand ça arrive, **la restauration passe
avant toute autre mesure** — c'est ce qui a été fait.

Le worker a écrit ce correctif **sans pouvoir l'exécuter** (le script n'est pas
dans ses `--allowedTools`) et l'a honnêtement signalé dans la capsule : « relues
ligne à ligne, jamais éprouvées ». Les faits l'ont validé dans l'heure —
drapeau effacé tout seul, serveur relancé (pid 5912 → 16976), fenêtre revenue
sur Einsatzplanung, workers de nouveau productifs. Lint PS 5.1 : propre.
Voir [[marathon-v6]].
