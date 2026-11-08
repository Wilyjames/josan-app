# Lot anrufen-glocke — LAUF 4 (partie B du lot anrufen)

Branche `coord/anrufen-glocke`, depuis `claude/kind-franklin-29ztsw` @ a569f7168.
Migration (NON posée — la coordination pose, staging d'abord) :
`supabase/migrations/20261106140200_anrufen_glocke_melder_vom_server.sql`.

| Date | Tête | État |
|---|---|---|
| 06.11.2026 | a5a87ded5 | BLOQUÉ partiel — serveur + client livrés : glocke_senden retire `anrufen`/`anrufen_ma` du payload (tous), pose `anrufen_ma` = source_key de la fiche du MA (session MA, typ ma_notfall/problem/absage) ; client : clé sous Symbol à la lecture de la table, jamais dans state:notifv2, numéro des Stammdaten (contexte), bouton « 📞 <Name> anrufen » à côté de « Kontakt öffnen ». Bancs : pglite 7/7 (rouge sans migration), client 14/14 (12 rouges sur a569f7168) ; mutants 7 serveur + 10 client tués ; voisins 111 fichiers verts ; portes 0/0 ; build. Reste : jeton App.jsx (1 ligne, 5580 : `stammdaten={data&&data.stammdaten}` sur la cloche Dispo) — sans lui, pas de bouton (repli sûr). |
| 06.11.2026 | b7df1f64d | n1–n3 de la coordination : +49 au plus 13 chiffres (« 0171 1234567-12 » → pas de bouton), autres pays 15 ; « (0171) 1234567 » et « (0049 171) … » admis, « +49 (0) 171 » ; commentaire ContactActions à jour. it.each +15 cas, banc n3 ; rouge 9/70 sur l'ancien kontakt.js ; mutants n1a/n1b/n1c/n2a/n2b/n3 tués ; 9 fichiers voisins verts ; portes 0/0 ; build. Jeton App.jsx (5580) toujours attendu. |
| 06.11.2026 | 8aa6d3aea | RENDU — jeton App.jsx:5580 (1 remplacement pur, `stammdaten={data&&data.stammdaten}` sur la cloche Dispo ; App.jsx 22520) ; banc App (1 cloche Dispo avec Stammdaten, cloche MA sans) rouge→vert ; merge-tree avec origin/coord/dispoteam-modern sans conflit ; portes 0/0 ; build. |
| 06.11.2026 | 7700228ac | ESLint 0 sur les 39 fichiers JS touchés depuis 78c7a3e0d : variables inutilisées (notfall-sakra-tour4/5), `\-` inutile (kontakt.js), istMaMeldung déplacée dans maMeldung.js (react-refresh) ; 117 fichiers de bancs verts ; portes 0/0 ; build. |
| 06.11.2026 | 03af31c40 | TOUR 2 (PREUVE-B, REJETÉ sur 8aa6d3aea) — M1 structuralSharing:false sur glockeAbfrage seule, banc par la vraie requête (QueryObserver + useQuery) ; m1 glocke_uebernehmen ne recopie plus anrufen/anrufen_ma et garde le Melder serveur (S12) ; m2 en-tête : pose AVANT le client, rollback seulement avec le client ; m3 « 📞 Melder <Name> anrufen » sous un Sakra-Hinweis ; m4/m5 parenthèses par paires, 0 redondant retiré ; m6 glocke_meldungen sans Melder pour une session MA ; search_path '' sur les 3 fonctions ; MS6/MS7. Rouges 15 sur 8aa6d3aea ; mutants 11 serveur + 8 client tués (1 équivalent attendu) ; 123 fichiers voisins verts ; ESLint 0 ; portes 0/0 ; build. |
| 06.11.2026 | (ce commit) | TOUR 3 (PREUVE-B2 : 03af31c40 ACCEPTÉ, n1–n5 non bloquants) — n1 glockeTeilen (partage structurel + Symbol) à la place de structuralSharing:false : 0 notification sur 50 relectures identiques ; n2 posé en défaut de la racine ["notifications"] (autre lecteur) ; 7 scénarios a–g au banc ; n3 bancs K3, S1, S2, S5, S8, K9 ; n4 paire vide en tête refusée ; n5 commentaire stichtag et lignes TABLEAU. Rouges sur 03af31c40 : abfrage 3, knoepfe 2 ; mutants 12 tués ; 123+32 fichiers voisins verts ; ESLint 0 ; portes 0/0 ; build. |

## 06.11.2026 · b3-1 (relecture du tour 3), au-dessus de 935734250

- Garde du Symbol : `src/__tests__/anrufen/anrufen-glocke-teilen-garde.test.js`.
  - Tout objet de src/ (hors bancs) qui lit `["notifications", …]` avec une option `structuralSharing` doit la régler sur `glockeTeilen`. Une option explicite l'emporte sur `setQueryDefaults`, et ferait perdre le Melder sans bruit.
  - Un seul `setQueryDefaults(["notifications"])` est admis, celui de hooks.js.
  - Le détecteur est éprouvé sur des cas fabriqués, commentaires compris.
- Mutants 4/4 tués : un lecteur `structuralSharing: true`, un lecteur à fonction maison, le défaut ôté, la cloche à `true`. Aucune source de l'app n'a changé.
