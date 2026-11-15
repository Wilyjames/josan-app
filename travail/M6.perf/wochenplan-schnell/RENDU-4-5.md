RENDU M6.PERF · wochenplan-schnell · ÉTAPE 4 (rendu de même version) et ÉTAPE 5 (sentinelle, mesure) · aucun code
Tête inchangée : f36fcfbba2.

ÉTAPE 4 — DÉJÀ EN PLACE, RIEN À CODER (preuve dans le code, App.jsx non touché, pas de jeton demandé) :
- Relecture d'UNE semaine (App.jsx l.1715) : if (wochenGleich(d.weeks[i], w)) return d. Une semaine identique ne change pas l'état, donc PlanEdit ne se redessine pas.
- Relecture complète (App.jsx l.1736) : nachher = wochenBehalten(d.weeks, misch) ; si rien n'a changé, return d (« W2 P03 : une semaine inchangée garde son objet ; rien de changé, rien de redessiné »).
- wochenGleich (lib/refreshLauf.js l.80) compare le CONTENU entier (JSON), ce qui est plus strict que la version : même version ⇒ même contenu ⇒ pas de rendu.
- Au banc, 40 s au repos sur le plan : 3 petites mutations de 10 nœuds, pas de rendu complet. Les 677 ms mesurées en (a) sont le PREMIER montage au clic, pas un remontage.
- Ce qui redessine encore pendant une salve, ce sont les AUTRES morceaux d'état relus (stammdaten, etc.) : l'étape 2 en retire la plus grande part au 1er filet.

ÉTAPE 5 — MESURE (b) COMPLÈTE (banc 95ba3e3d1e, CPU ×4, +300 ms, scripts : wp-bc.mjs, données : wp-bc.json) :
- Frappe dans la seule case de texte du Wochenplan (recherche « Suchen — Baustelle · A-Nr. · Mitarbeiter »), 6 touches : 188, 90, 129, 119, 85, 145 ms de la touche au DOM (médiane ≈ 124 ms).
  6 tâches longues, 792 ms en tout (max 219 ms) : CHAQUE frappe refait le rendu du plan filtré. À CPU ×1 (bureau), ≈ 30 ms par frappe.
- Réseau pendant la frappe : 5 appels EN SÉRIE (≈ 1,9 s à +300 ms), qui ne bloquent pas la saisie (asynchrones) :
  POST app_state (une écriture déjà en attente), puis la SENTINELLE (lib/sentinelle.js, poste S1) qui vide sa file au PREMIER geste : pour chaque constat, sGet puis sSet de state:sentinelle (l.74-97), soit kv_tabellen_lesen → kv_zeilen_setzen → kv_tabellen_lesen_versioniert → kv_zeilen_setzen pour 2 constats.
  Une fois par session (au premier geste), pas à chaque frappe.
- Remède possible, NON codé (à décider) : écrire les constats de la file en UNE écriture au lieu d'une par constat (−2 allers par constat après le 1er), ou les différer après la saisie. Gain : ≈ −0,6 s de réseau en série, une fois par session. Petit.
- Le gain plus gros est côté rendu : la recherche refiltre et redessine tout le plan à chaque touche. Remède possible : attendre ≈ 150 ms après la dernière touche avant de filtrer. À décider par M4 : c'est un autre lot.
(c) ENREGISTREMENT : « ＋ Früh » ouvre une saisie et n'écrit rien tout de suite (0 appel). L'écriture de la semaine part plus tard, à la validation. Je ne l'ai pas mesurée : il faut parcourir la saisie d'une Schicht au banc. À faire si M4 le veut.

ÉTAT DE LA BRANCHE m4/hotfix-1115-wochenplan-schnell @f36fcfbba2 :
① 38132c072f (clé AUS pwa:neuladen_nur_fremder_build) · ② 0f0243b5b9 (clé AUS versions_tout:gezielt) · fusion de 34562ee3b0 = 5b8488adeb · ③ f36fcfbba2 (sans clé). ④ rien à coder. ⑤ mesure seulement.
Prête pour le contrôle CTRL. Les deux clés s'allument avec la phrase du propriétaire.
