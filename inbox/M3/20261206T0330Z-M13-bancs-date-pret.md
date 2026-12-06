# M13-bancs-date-pret 555a42e2a4

- Branche : **m13/bancs-date-1206** = c760c9b893 (prod) + 1 commit **555a42e2a4** (M13, sans ligne d'attribution).
- 4 fichiers, tous sous `__tests__` : aucun fichier src hors bancs, aucun intouchable. Lignes retirées : 2 imports seulement (+ beforeAll/afterAll/vi). Aucune assertion ni borne changée ; seules les gardes s'ajoutent.
- Modèle décision 139 : horloge figée sur la date de référence du banc, garde sur la date, `useRealTimers` dans afterAll. Pour les deux bancs navigateur, c'est l'horloge de la page qui est figée (`page.clock.setFixedTime`), puis une garde qui lit `new Date()` dans la page ; la page est refermée à chaque scène.

## Les bancs
| banc | cause | horloge figée |
|---|---|---|
| hotfix-zwilling-name-aus-1205 (18) | empreintes prises le 05.12, le rendu lit le jour (vert 05.12 seul) | Node, 05.12 12:00 Berlin |
| m12 fuhrpark-ziele-ikonen F5 ×2 | tag(n) de la scène = setDate + toISOString → la veille UTC entre 00:00 et 01:00 Berlin, « in 19 » | page, 05.12 12:00 Berlin |
| m12 lot3-fuhrpark J-20 | même tag(n) | page, 05.12 12:00 Berlin |
| **+ l1 kette-ersatz-bestaetigung** (même famille, trouvé au sondage) | semaine du 07.12 (DATUM 11.12) : C03 ② rouge **à partir du 12.12** | Node, 30.11 12:00 Berlin (date du banc) |

## Preuve (séquentielle, UTC puis Berlin ; base = c760c9b893 dans un worktree détaché, après = 555a42e2a4)
Dates : horloge réelle (06.12 ~03:00Z, soit ~04:00 Berlin), puis simulées 06.12 00:30 Berlin, 12.12 12:00 et 15.03.2027 12:00.
| banc | avant (UTC = Berlin) | après (UTC et Berlin) |
|---|---|---|
| hotfix-zwilling | 18 rouges aux 4 dates | 18/18 aux 4 dates |
| ziele-ikonen | vert à l'heure réelle, 12.12 et 15.03 ; **2 rouges au 06.12 00:30** | 22/22 aux 4 dates |
| lot3-fuhrpark | vert à l'heure réelle, 12.12 et 15.03 ; **1 rouge (J-20) au 06.12 00:30** | 15/15 aux 4 dates |
| kette-ersatz | vert à l'heure réelle et au 06.12 ; **1 rouge au 12.12 et au 15.03** | 4/4 aux 4 dates |
Avant cela (Berlin, simulé) : hotfix-zwilling vert les 05.12 00:30, 12:00 et 23:30, rouge les 04.12, 06.12 et 15.03 ; kette-ersatz vert les 08.12 et 11.12, rouge les 12.12 et 14.12.

## Sondage de la famille (17 candidats, Berlin, heure réelle + 06.12 00:30 + 15.03.2027)
- 12 restent verts aux 3 dates (l7-server, lexoffice kern-1201, bestand-prio-rouvre, lot4-emoji, ln-format, perf-timeouts, netz-schutz-erweitert, ausnahme-zuruecknehmen, stunden-konto-erklaerung, netz-verteilung, zwilling-rejeu-global, zwilling-was-waere).
- 1 de la famille : kette-ersatz (corrigé ci-dessus).
- 4 bancs PGlite sont **hors famille** : netz-motor-1201 (4 rouges), netz-motor-2 (2), netz-motor-3 (1), zwilling-signal-kanal-1204-gleich (1). Ils sont verts à l'horloge réelle et rouges sous simulation, **même quand la date simulée est l'heure réelle**. C'est un artefact de mon outil : il simule la Date de Node, mais le `now()` SQL de PGlite garde l'heure réelle. Je ne les ai pas touchés. Ils fixent leur jour par `tb.heute` et `berlinHeute()`. Cette méthode ne peut pas prouver qu'ils tiennent à une vraie date future.

## Garde-fou de permission (à signaler)
- `apt-get install faketime` a été **refusé** par le garde-fou de permission. Je ne l'ai pas contourné.
- J'ai utilisé à la place une date simulée hors dépôt (fichiers dans le scratchpad, jamais dans le dépôt). Une config vitest fusionne celle du dépôt avec un setupFile. Ce setupFile fige la Date de Node et appelle `page.clock.setFixedTime` sur chaque page Chromium.
- Avec faketime, une autre fenêtre pourrait rejouer les 4 bancs PGlite à une vraie date future.
