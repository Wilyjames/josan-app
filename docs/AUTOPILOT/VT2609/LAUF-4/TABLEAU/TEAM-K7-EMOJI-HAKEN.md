# TEAM-K7-EMOJI-HAKEN · ✅ dans les emojis permis (paquet KOMM serveur, 260700) · ligne d'état

Branche `coord/team-dispo-server-k7`, base `0167b28ad0`. Fenêtre B.perf, demande de A relayée par B.
`20261108260700_team_reaktion_alle.sql` n'est posée nulle part : éditée sur place.

**08.11 · RENDU** ·
- ⑤ : ✅ ajouté dans team_reaktion_setzen ET dans la CHECK de table team_reaktionen_emoji_check
  (203100, posée en prod : six emojis) — remplacée de façon rejouable, comme schluessel_check.
  Sans la CHECK, ✅ rendrait 23514 (sonde). Null reste admis (retrait Alle). Rollback noté en tête.
- Banc reaktion-alle-pglite ⑤ : CHECK = exactement les sept ; les sept acceptés (fil Alle) ; ✅ sur
  chat:konv ; sosies (✔️ ✔ ☑️ ✅✅ ✅️) → 22023.
- Contre-preuve sur 0167b28ad0 : ⑤ rouge ; sonde : ✅ → 22023 (avant), 23514 (fonction seule), ok (⑤).
- manifest-abweichungen : ausstehend 260700 + constraint:team_reaktionen.team_reaktionen_emoji_check.
- Bancs : M02 + team-dispo-server-k7 + team-reaktionen + droits-fuites + audit-droits + rollen-inventar
  EXIT=0 (29 fichiers, 318 cas) ; ESLint EXIT=0.
- Hors lot (non touché) : les listes client REAKTIONEN (src/modules/chat/reaktionen.js:13) et
  REAKTIONEN_SCHNELL (src/modules/dispoteam/modern.js:172) restent à six — ✅ n'est pas encore proposé.
