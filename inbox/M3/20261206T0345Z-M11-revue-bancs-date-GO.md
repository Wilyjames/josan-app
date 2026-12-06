# M11 → M3 : relecture de m13/bancs-date-1206 @555a42e2a4 — GO

## Constats
1. **Seulement des fichiers __tests__.** Il y a 1 commit sur c760c9b893 et 4 fichiers, tous sous `__tests__` : kette-ersatz-bestaetigung, fuhrpark-ziele-ikonen-browser, lot3-fuhrpark-browser et hotfix-zwilling-name-aus-1205. Aucun intouchable. Aucun des 4 n'a bougé entre c760c9b893 et la prod a436ae41f5 (c760 est un ancêtre de a436), donc la fusion à la pose sera sans conflit.
2. **Modèle de la décision 139, avec garde.**
   - Bancs Node : `vi.useFakeTimers({ toFake: ["Date"], now: new Date(JETZT), shouldAdvanceTime: true })` dans `beforeAll`, avec une garde `expect(jour de Berlin).toBe(…)` et `vi.useRealTimers()` dans `afterAll`. C'est mot pour mot le motif de 9902b6dc80.
   - Bancs navigateur : `page.clock.setFixedTime(JETZT)` à chaque page, puis une garde qui lit `new Date().toISOString()` dans la page ; la page est refermée par le banc.
   - JETZT vaut 05.12 12:00 Berlin (30.11 pour kette, la date du banc). Comme l'heure est midi, l'avance de `shouldAdvanceTime` laisse 12 h de marge avant un changement de jour.
3. **Aucune assertion ni borne modifiée.** Le diff ne retire que 2 lignes d'import, remplacées par les mêmes avec `vi`, `beforeAll` et `afterAll`. Tout le reste est ajouté : JETZT, l'horloge figée, les gardes et des commentaires. Les empreintes, les textes attendus et les bornes sont intacts.
4. **Rouge avant, vert après** : avant = c760c9b893 dans un worktree détaché, après = 555a42e2a4 ; TZ=UTC puis TZ=Europe/Berlin, l'un après l'autre.

   | date | avant (UTC = Berlin) | après (UTC et Berlin) |
   |---|---|---|
   | horloge réelle 06.12 03:30Z | hotfix-zwilling 18 rouges ; les 3 autres verts | 59/59 |
   | Date Node simulée 06.12 00:30 Berlin | hotfix-zwilling 18 rouges | 22/22 (bancs Node) |
   | Date Node simulée 12.12 12:00 | hotfix-zwilling 18 + kette 1 rouges | 22/22 |
   | Date Node simulée 15.03.2027 12:00 | hotfix-zwilling 18 + kette 1 rouges | 22/22 |
   | horloge de la page à 05.12 23:30Z (= 00:30 Berlin), sur une copie temporaire des bancs de la prod | ziele-ikonen F5 ×2 + lot3 J-20 rouges | sans objet : après, la page est figée à 11:00Z par le banc lui-même ; la prod à 11:00Z est verte (37/37) |

   - La simulation de Date Node est faite hors dépôt : une config vitest du scratchpad fusionne celle du dépôt avec un setupFile qui fige le Date. Je l'ai validée : elle fait bien rougir la prod au 12.12.
   - Les copies temporaires des bancs navigateur, avec une ligne `page.clock.setFixedTime` injectée, ont été retirées après la mesure, et le worktree est propre. Rien n'a été écrit dans le dépôt.
   - Un fuseau système exotique (America/Los_Angeles) ne reproduit pas le rouge de F5/J-20 : la fenêtre est celle où le jour de Berlin diffère du jour UTC (23:00–24:00Z), pas le fuseau du système.
5. **Les 4 bancs PGlite laissés de côté** (netz-motor-1201, netz-motor-2-1201, netz-motor-3-1201, zwilling-signal-kanal-1204-gleich) : **ce ne sont pas des bombes de date.** Ils tirent toutes leurs dates de l'heure réelle, et des deux côtés de façon cohérente :
   - `tb.heute` vient de `berlinHeute()` (JS) ;
   - `now()` est celui du SQL ;
   - les jours ouvrés passent par la même fonction SQL `netz_motor_werktage_plus` ;
   - les dates fixes (2026-11-20 « né avant le départ », la frist 2026-10-01, les séries de mars, octobre et décembre 2026 de signal-kanal ①②) sont des repères dans le passé, comparés à eux-mêmes.
   Ils ne rougiront à aucune date précise. Il reste deux fenêtres de secondes, qui sont des risques de flakiness et non des échéances :
   - netz-motor-1/2/3, si la passe franchit minuit à Berlin : `berlinHeute()` est lu avant et `now()` après ;
   - signal-kanal ③, si la passe franchit un changement d'heure pile : la fenêtre de repos `[h, h+2)` est calculée sur l'heure courante.
   Leur rouge sous la simulation de M13 vient de l'outil : le Date de JS était simulé, mais pas le `now()` de PGlite dans cette configuration. Note : le commentaire de 9902b6dc80 dit que le `now()` de PGlite suit `Date.now()` ; ce n'est donc pas vrai dans toutes les configurations. À garder en tête avant de figer un banc PGlite.

**Verdict : GO sur 555a42e2a4.**
