---
name: verification-navigateur-piege
description: "⚠ PIÈGE vérif navigateur : import('/src/lib/storage.js') crée une 2e instance — setDemo(true) ne protège PAS le vrai KV ; toujours sonder avant d'écrire"
metadata: 
  node_type: memory
  type: feedback
  originSessionId: 808717cc-176c-4494-a6b9-0982dc2e6c79
  modified: 2026-08-11T06:29:45.404Z
---

# Le piège des deux instances (découvert le 04.08.2026, Bloc 2)

En vérification navigateur (Vite dev), `import("/src/lib/storage.js")` peut
renvoyer une **instance différente** de celle que le graphe de l'app utilise
(URLs versionnées `?t=` après HMR). Conséquence vécue : `setDemo(true)` sur mon
instance, mais `logEreignis` (via SON instance, DEMO=false) a écrit **dans le
vrai KV d'équipe** — 4 entrées polluantes dans le vrai `state:eventlog`
(nettoyées chirurgicalement le jour même, ids retirés un à un, les 4 entrées
LN légitimes du 27.07 conservées).

**Why:** deux modules ES au même chemin ≠ même instance si les query-strings
diffèrent ; l'état module-level (DEMO, MEM) n'est pas partagé.

**How to apply:**
1. Avant TOUT probe qui écrit : sonde d'identité — écrire une sentinelle via le
   module importé puis vérifier qu'elle apparaît dans SON `MEM` **et pas** dans
   `window.storage`. Si `MEM` ne la voit pas → STOP, les écritures partent au réel.
2. Préférer vitest pour la logique à état ; au navigateur ne prouver que le pur
   (formateurs, calculs) ou passer par l'UI de l'app.
3. Après tout accident : lister les entrées, retirer par id exact, re-lire pour
   prouver l'état restauré. Lié : [[reprise-v2-etat]] (leçon cache modules ES).

# Le volet outil (09.08.2026) — piloter le Browser pane sur josan-cockpit.de

- **Les coordonnées de screenshot ne se lisent pas à l'œil.** Le pane rend en
  ~552×598 CSS avec un DPR 2, et l'image est rééchelonnée : lire une position
  sur la capture fait cliquer une ligne à côté (j'ai atterri sur
  « Fahrgemeinschaft » en visant « Einsatzleitung »). Méthode fiable : mesurer
  `getBoundingClientRect()` du bouton visé, multiplier par le facteur
  image/viewport, cliquer — et vérifier le résultat, jamais le supposer.
- **`resize_window` plus grand que la fenêtre réelle ne sert à rien** : le
  surplus est peint en blanc, l'app ne se remet pas en page.
- **Quand chaque clic expire à 30 s**, le canal d'entrée de l'onglet est mort
  (scroll et JS continuent de marcher, ce qui trompe) : `tabs_create` +
  `navigate` — la session localStorage suit, on ne perd rien.
- **Avant chaque clic sur le menu : remonter en haut de page.** Le burger n'est
  pas fixe ; après un changement de profil la vue garde le scroll précédent.
- L'onglet Disposition ne propose que **14 profils** — ni Mitarbeiter ni Sakra.
  Un Mitarbeiter n'est pas un profil : c'est une PERSONNE, compte à part
  (`role:"mitarbeiter"` + `mitarbeiter_id`). Cf. [[test-final-chaines]].

# Le volet et les clics (11.08.2026)

- **`visibilityState:"hidden"` MENT parfois** : les captures passaient très bien
  alors qu'il annonçait `hidden`. Ne pas s'arrêter sur cet indicateur — tenter
  la capture. `resize_window` avec des dimensions EXPLICITES (pas un preset)
  réveille le volet ; le preset l'a rendormi.
- **Le panneau de notifications couvre tout l'écran** (Dispo comme MA) et avale
  les clics de ce qui est derrière. Le fermer AVANT de viser autre chose.
- **`elementFromPoint` sur un élément hors viewport renvoie `null`** — ce qui
  ressemble à « couvert » sans l'être. Lire `getBoundingClientRect().y` d'abord.
- **Piloter l'état React par la fibre marche** : `root[__reactContainer$…]`,
  descendre jusqu'au composant, `hook.queue.dispatch(v)`. C'est ainsi que j'ai
  prouvé que `ladeFehler`/`versuch` vivaient dans le bundle déployé. La chaîne
  de hooks se lit dans l'ORDRE des `useState` du composant.
- **⚠ `supabase-js` capture `fetch` À LA CONSTRUCTION du client.** Un
  `window.fetch = …` posé après le démarrage n'atteint JAMAIS ses requêtes —
  on croit bloquer le réseau et on ne bloque que le reste de l'app. Pour tester
  une panne réseau sur une requête Supabase, il faut injecter AVANT le boot :
  je n'ai pas trouvé comment depuis ce harnais. Le dire plutôt que conclure.
- Deux `window.prompt()` survivent (`UnterkunftVertraege.beenden`,
  `FgVorschlaege.ablehnen`) : l'automatisation les refuse, le bouton paraît
  MORT. Les stubber (`window.prompt=()=>"motif"`) pour jouer ces chemins.

# ⚠ Vérifier le BUNDLE, pas le service worker (10.08.2026)

Après `wrangler deploy`, `fetch('/sw.js')` peut déjà rendre le nouveau
`BUILD = "…"` **alors que la page exécute encore l'ancien JS**. J'ai conclu
qu'un correctif ne marchait pas — il n'était simplement pas chargé.

**How to apply :** la seule preuve est le nom du chunk —
`[...document.querySelectorAll('script[src]')].map(x=>x.src.split('/').pop())`
doit donner `index-<BUILD>.js`. Vider les caches + `unregister()` + `reload()`
dans le MÊME appel JS ne suffit pas (le reload part avant que ce soit
effectif) : naviguer vers `https://josan-cockpit.de/?cb=<BUILD>` est fiable.
