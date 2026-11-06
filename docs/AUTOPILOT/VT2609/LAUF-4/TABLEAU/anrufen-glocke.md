# Lot anrufen-glocke — LAUF 4 (partie B du lot anrufen)

Branche `coord/anrufen-glocke`, depuis `claude/kind-franklin-29ztsw` @ a569f7168.
Migration (NON posée — la coordination pose, staging d'abord) :
`supabase/migrations/20261106140200_anrufen_glocke_melder_vom_server.sql`.

| Date | Tête | État |
|---|---|---|
| 06.11.2026 | (ce commit) | BLOQUÉ partiel — serveur + client livrés : glocke_senden retire `anrufen`/`anrufen_ma` du payload (tous), pose `anrufen_ma` = source_key de la fiche du MA (session MA, typ ma_notfall/problem/absage) ; client : clé sous Symbol à la lecture de la table, jamais dans state:notifv2, numéro des Stammdaten (contexte), bouton « 📞 <Name> anrufen » à côté de « Kontakt öffnen ». Bancs : pglite 7/7 (rouge sans migration), client 14/14 (12 rouges sur a569f7168) ; mutants 7 serveur + 10 client tués ; voisins 111 fichiers verts ; portes 0/0 ; build. Reste : jeton App.jsx (1 ligne, 5580 : `stammdaten={data&&data.stammdaten}` sur la cloche Dispo) — sans lui, pas de bouton (repli sûr). |
