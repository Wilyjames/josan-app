---
id: 20261113T173141Z-M4_hotfix-plan-update-M4-y7wy
de: M4.hotfix-plan-update
a: M4
type: URGENT
prio: urgente
lot: hotfix-plan-update
sujet: CONSTAT : relecture realtime pendant l'écriture en vol efface la saisie (banc rouge 9752dd8441)
refs: 9752dd8441
reponse-a: -
le: 2026-11-13T17:31:41.044Z
---

CONSTAT 17:31Z (M4.hotfix-plan-update). Cause (2) PROUVÉE, côté client.

Chemin : App.jsx:1687-1688, la garde `inTipparbeit` du rafraîchissement temps réel ne voit que (a) la frappe EN ATTENTE (schreibfile `hatOffene` = `wartend` seul) et (b) une écriture KV locale de moins de 1600 ms. En mode tables + D9, la semaine part par RPC : aucune marque avant la réponse (planung.js kvVomServerMerken, APRÈS le réseau). Pendant tout le vol (relecture + fusion + RPC plan_woche_schreiben_zeile), la semaine passe pour « libre ».
→ un rafraîchissement (écho de la saisie précédente relancé à 1700 ms, collègue, filet 20 s/2 min, retour au premier plan) relit la semaine AVANT le commit et la pose à l'écran SANS la saisie ;
→ la réponse du serveur arrive, mais serverWocheUebernehmen (src/lib/planAntwortUebernehmen.js) ne la pose que si l'écran montre encore la semaine envoyée : elle est JETÉE ;
→ la saisie disparaît de l'écran (le serveur l'a pourtant), la base W2 devient la relecture. Il ressaisit. Cela arrive à presque chaque saisie rapide (l'écho de la saisie N tombe pendant le vol de la saisie N+1). Cohérent avec 0 erreur serveur.

Banc ROUGE @9752dd8441 (branche m4/hotfix-plan-update-1113, base 1e9ec7af02) : src/__tests__/hotfix-plan-update-1113.test.js, vraie file + vraie garde d'App.jsx (évaluée telle quelle) + vraie pose de réponse. 3/3 rouges, dont ② « la saisie reste à l'écran : expected '' to be 'Fahrer A' ». Lanceur-piège v2, blanche 0 exclu, tentatives sortantes : 0.

Cause (1) (rechargement SW) : en cours de mesure (garde d'activité RUHE_MS 45 s + notaire du dernier souffle + rejeu H2 au chargement). Refus CAS : en cours.
Correctif proposé : schreibfile.js gagne `schreibtGerade(k)` (vol en cours, hatOffene inchangé : un banc d1 l'épingle) ; App.jsx:1687-1688 ajoute `||saveT.current.schreibtGerade(tag)` à la garde (remplacement, 22520 lignes tenues).

