# ma-chat-plus — B.ma2 (voie hotfix, Mitarbeiter-App, côté MA seulement)

Base : prod `coord/hotfix-accueil` @ 09734a96e (B, 07.11 : la prod a bougé depuis 6683a75aa).
Plage de migrations (A) : 20261108220000-221999. Team DISPO : en pause, non touché.

| tête | fonction | migration | banc pglite (mutant) | état |
|---|---|---|---|---|
| t-1 | statut personnel dans le chat (emoji fixe et/ou 60 signes, « nur heute ») | 20261108220000_ma_chat_status | src/__tests__/ma-chat-plus/status-pglite.test.js (STATUS_MUTANT=1 → ④ rouge) | RENDU |
| t-2 | sondages dans les fils | — | — | à faire |
| t-3 | messages vocaux | — | — | à faire |

## Lignes d'état
- 07.11 t-1 : migration + RPC (setzen / meiner / lesen, porte du fil), écran « Mein Status » en tête du chat MA, puce à côté du nom ; banc 9/9, mutant rouge ; responsive 14 tailles 0 rouge (scripts/css-mobil/ma-chat-plus-responsive-t1.json).
