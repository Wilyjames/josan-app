# Lot anrufen-glocke — LAUF 4 (partie B du lot anrufen)

Branche `coord/anrufen-glocke`, depuis `claude/kind-franklin-29ztsw` @ a569f7168.
Migration (NON posée — la coordination pose, staging d'abord) :
`supabase/migrations/20261106140200_anrufen_glocke_melder_vom_server.sql`.

| Date | Tête | État |
|---|---|---|
| 06.11.2026 | (ce commit) | BLOQUÉ partiel — serveur + client livrés : glocke_senden retire `anrufen`/`anrufen_ma` du payload (tous), pose `anrufen_ma` = source_key de la fiche du MA (session MA, typ ma_notfall/problem/absage) ; client : clé sous Symbol à la lecture de la table, jamais dans state:notifv2, numéro des Stammdaten (contexte), bouton « 📞 <Name> anrufen » à côté de « Kontakt öffnen ». Bancs : pglite 7/7 (rouge sans migration), client 14/14 (12 rouges sur a569f7168) ; mutants 7 serveur + 10 client tués ; voisins 111 fichiers verts ; portes 0/0 ; build. Reste : jeton App.jsx (1 ligne, 5580 : `stammdaten={data&&data.stammdaten}` sur la cloche Dispo) — sans lui, pas de bouton (repli sûr). |
| 06.11.2026 | b7df1f64d | n1–n3 de la coordination : +49 au plus 13 chiffres (« 0171 1234567-12 » → pas de bouton), autres pays 15 ; « (0171) 1234567 » et « (0049 171) … » admis, « +49 (0) 171 » ; commentaire ContactActions à jour. it.each +15 cas, banc n3 ; rouge 9/70 sur l'ancien kontakt.js ; mutants n1a/n1b/n1c/n2a/n2b/n3 tués ; 9 fichiers voisins verts ; portes 0/0 ; build. Jeton App.jsx (5580) toujours attendu. |
| 06.11.2026 | 8aa6d3aea | RENDU — jeton App.jsx:5580 (1 remplacement pur, `stammdaten={data&&data.stammdaten}` sur la cloche Dispo ; App.jsx 22520) ; banc App (1 cloche Dispo avec Stammdaten, cloche MA sans) rouge→vert ; merge-tree avec origin/coord/dispoteam-modern sans conflit ; portes 0/0 ; build. |
| 06.11.2026 | (ce commit) | ESLint 0 sur les 39 fichiers JS touchés depuis 78c7a3e0d : variables inutilisées (notfall-sakra-tour4/5), `\-` inutile (kontakt.js), istMaMeldung déplacée dans maMeldung.js (react-refresh) ; 117 fichiers de bancs verts ; portes 0/0 ; build. |
