# Gel 39 @f09c18d6d6 — rouges des bancs de porte, comparés (M4)
Mesure M4 : mêmes fichiers joués sur la prod (86cba9abef), l'ancienne tête (cad00277cf) et la tête (f09c18d6d6).

| banc | prod | cad00277cf | f09c18d6d6 | porteur | décision |
|---|---|---|---|---|---|
| kontrollen ① ⑦ | vert | rouge | rouge | M5 B | à corriger AU GEL (DIAG : pas la famille E71) |
| kontrollen ③ | vert | vert | ROUGE NEUF | M5 B | neuf avec B : unterkunftZuordnungRepository.beenden#MISSING REASON attendu « gruen », reçu « ohne » |
| kontrollen-motif ④ ⑤ | vert | vert | ROUGE NEUF | M5 B | neuf avec B : GESTEN.length = 0 (attendu > 3000), aucune collision |
| liens ④ ⑩ | vert | rouge | vert | — | fermés par le gate-sweep de B |
| liens ⑧ | vert | rouge | rouge | RAPPELS | au gel, branche m4/t39-liens-1114 |
| liens ⑦ | ROUGE | rouge | rouge | — | dette de prod, déclarée |
| leser-anker-poser ⑬ | ROUGE | rouge | rouge | — | dette de prod, déclarée |
| t36 e1-maplan, e1-stammdaten | vert | rouge | rouge | M3 (design-stamm5) | empreintes à régénérer au gel |
| w2-datenschicht P04 ×2 | vert | rouge | rouge | — | il faudrait régénérer echtzeitKarte.js ; la règle dure « jamais dans un lot » l'interdit ; rouge DÉCLARÉ, question posée au propriétaire. Conséquence : quelques clés relancent toutes les requêtes (au plus une fois par 15 s), pas de faute de donnée |
| verw-c-sondes | absent | rouge | rouge | nav37 / porte | banc de lanceur (lanceur-sur.sh + SONDES_DIST), famille E66, ne se joue pas dans un vitest ordinaire |
Build : vert.
- 12:49Z : rollen-inventar-wache fermé au gel (m4/t39-rollen-1114 @158a2eebc2, quatre yeux SOCLE, 13/13). Gel = @cb0202b0ba.
- 12:58Z : a1-stamm-konten-404 fermé au gel (nav37 @f4b69218c2, 3/3). Gel = @e5aa6faa42.
- 13:02Z : t36 e1 ×2 fermés au gel (M5 s-maplan37 @192241bef1, fixtures régénérées, t36 39/39). Gel = @2e374e8ba3.
| lauf4/rueckweg-im-passage ×3 | vert | vert | ROUGE NEUF (f09c18d6d6 → 2e374e8ba3) | DIAG (branche kontrollen) | même cause probable que kontrollen ③ / motif ④⑤ : régénération du gate-sweep par M5 B (0a577fedab) ; source : s-wagons37b @8aefe73c3c |
- 13:30Z : domaene Tankbeleg = non-défaut ; banc témoin VERLAUF @055d0426d1 fusionné. Gel = @8c2971bf27.
- 13:36Z : w2-datenschicht P04 fermé au gel (echtzeitKarte.js régénéré une fois, accord du propriétaire 13:35Z, 23/23). Gel = @1d36fd43c5.
