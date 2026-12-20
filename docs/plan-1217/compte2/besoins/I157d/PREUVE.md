# I157d · preuve (19.12.2026, compte 2)

Arbre jetable : `reprise/c2-seul-sicht-ma-nur-ich-tete-1219b` @ ba7bf41a33. C'est l'essai `reprise/pose-1218-n-essai`
@ aa60adad16, qui contient déjà la fondue c289c74294 (fusion C1 dbafd239ef) ; diff essai → ba7bf41a33 = 0 ligne.
Les deux patchs ont été posés par-dessus, plus le banc `preuve-i157d.test.js.txt`.

| Contrôle | Résultat |
|---|---|
| `git apply --check` 01, 02, puis les deux ensemble | OK, OK, OK |
| App.jsx et autres fichiers épinglés | 0 ligne (aucun diff hors de meineSchicht.js, bestaetigung/logic.js, bestaetigung/repository.js) |
| Lookbehind, migration, clé neuve | aucun |
| Banc `preuve-i157d`, avec les patchs | 6/6 en UTC, 6/6 en Europe/Berlin ; grep `failed\|skipped\|:: *$` vide |
| AUS à l'octet | Les sorties AUS (JSON, 6296 o) sont identiques avec et sans patch (`cmp`), en UTC et en Berlin. Elles couvrent alleSchichtenVon avec et sans maId, istMeineSchicht (5 cas), et les gestes cloche/befehle, Ganze Woche, cache optimiste et procuration, via le vrai magasin en démo. |
| AN : 0 fuite | Cloche, befehle l. 223, Ganze Woche, cache optimiste : 0 Schicht de l'homonyme dépliée ; les 5 du MA le sont. istMeineSchicht = [false, true, false, false, false]. |
| Contre-épreuve | Le même banc SANS les patchs : 4 rouges sur 6, exactement les 4 tests AN (en UTC et en Berlin). Le banc mord. La procuration du bureau sous AN reste égale à AUS. |
| Voisins | 264 fichiers de test qui importent bestaetigung/{logic,repository,befehle,hooks,index,planTor}, meineSchicht, sakraMaId, homonymRestMaId ou nurIch1219 (fichiers de paie exclus du grep). Chacun joué seul, `--maxWorkers=1`, en UTC et en Berlin : 7424 tests verts. Deux écarts, **déjà présents SANS patch** sur aa60adad16 (rejoués dans l'arbre nu) : `lot6-konvergenz-1218` ④ (1 rouge, « /supabase.js »), et `av-11-bloecke-verschieben-ohne-ruf.rouge` (2 skips voulus). |
| Bancs Chromium (porte A61 remplie : import * as FaulerBildschirm/rechte/fixProfileSicht1216, « faul est une fonction », écran monté non vide) | `sicht-ma-hors-v2` 24/24 et `post-pose` 11/11, en UTC et en Berlin, avec les patchs |
| Build factice | Toutes les `VITE_SUPABASE_*` à https://faux.supabase.co. rc=0, 170 assets (≤ 400), seul hôte Supabase dans dist : faux.supabase.co (0 hôte réel). |

Limite : il n'y a pas de scène Chromium propre à la cloche, car App.jsx est épinglé et la cloche vit dans `function MA`. Le
chemin de la cloche est prouvé au niveau du magasin, avec la même forme d'appel qu'App.jsx l. 19884 (`alleSchichtenVon(w, name)`
sans maId, `maId: e.maId`).
