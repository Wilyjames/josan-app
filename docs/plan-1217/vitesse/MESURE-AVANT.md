# VITESSE 1218 — MESURE AVANT (base origin/reprise/pose-1217-k 104d32ce51)

Mesuré le 18.12.2026 par V2-SELBST (lot VITESSE). Rien d'inventé : chaque chiffre sort de `scripts/vitesse-1218/messen.mjs`, fichiers bruts `mesure-avant-1280.json` et `mesure-avant-390.json` à côté.

## Conditions

- Build RÉEL (`vite build`, interrupteurs de build-schalter.json comme `npm run build`), adresses Supabase factices, servi en local avec gzip (comme la production).
- Supabase = double PGlite du banc r33 (toutes les migrations, RLS), servi par un vrai serveur HTTP local : le ralentissement réseau touche statiques ET Supabase. Toute autre adresse est refusée (0 sortie).
- Chromium : CPU ×4 ralenti, réseau « Fast 3G » de DevTools (562,5 ms, 180 Ko/s descendant, 84 Ko/s montant), cache froid, Service Worker bloqué.
- Compte : Geschäftsführung (chefin). Clés `read_from` : les 275 clés de la production (docs/plan-1217/etude-v2/PROD-STAND-1218.md) sur la carte du banc r33.
- Écran de départ de la Chefin = la Lage (elle porte le Leitstand, Mein Zwilling (accueil), les vues Planspiel et la tête V2) : « ouvrir la Lage » est mesuré en y revenant depuis le Wochenplan.

## Tableau AVANT

| mesure | 390 | 1280 |
|---|---|---|
| Connexion : formulaire affiché | 4,6 s | 4,0 s |
| Connexion : LCP | 3,8 s | 3,8 s |
| Connexion : interaction possible (fin des tâches longues) | 36,1 s | 39,9 s |
| Connexion : JS reçu (Ko sur le fil, préchargement de l'app compris) / fichiers | 4135 Ko / 9 | 4133 Ko / 8 |
| Après connexion : menu affiché | 6,2 s | 6,8 s |
| Après connexion : JS / requêtes jusqu'au menu | 770 Ko / 48 | 770 Ko / 50 |
| Après connexion : calme (3 s sans requête) | 126,2 s | 126,8 s |
| Après connexion : JS / requêtes jusqu'au calme | 5179 Ko / 317 | 5179 Ko / 323 |
| Après connexion : tâches longues (nombre / somme / max) | 47 / 7,8 s / 567 ms | 50 / 8,8 s / 601 ms |
| Wochenplan : ouverture (jusqu'au calme, plafond 90 s) | 90,7 s | 90,5 s |
| Wochenplan : JS / requêtes / tâches longues (somme) | 35 Ko / 100 / 3,8 s | 35 Ko / 94 / 5,7 s |
| Lage (Leitstand, Mein Zwilling, Planspiel, V2) : ouverture (plafond 90 s) | 89,5 s | 89,7 s |
| Lage : JS / requêtes / tâches longues (somme) | 0 Ko / 191 / 5,3 s | 0 Ko / 197 / 5,1 s |

Lecture : « 90 s » = le plafond du banc. L'écran ne se calme jamais : des requêtes continuent sans geste.

## Requêtes Supabase du démarrage (390), relues plusieurs fois

Total : 280 requêtes Supabase jusqu'au calme.

- 72× app_state
- 18× rpc/plan_wochen_lesen
- 16× rpc/app_state_eigen_viele_lesen
- 16× rpc/kv_zeilen_lesen
- 16× app_state[state:eventlog]
- 12× rpc/zwilling_fakten_melden
- 10× plan_wochen
- 10× app_state[state:dokumente]
- 6× rpc/zwilling_fakten_lesen
- 6× app_state[state:eventlog_stand]
- 6× rpc/zwilling_kette_woche_schreiben
- 6× rpc/zwilling_verteilung_stempel
- 4× role_permissions
- 4× rpc/zwilling_fristen_wirksam
- 4× rpc/app_state_eigen_lesen
- 4× rpc/zwilling_soll_lesen
- 4× app_state[state:unterkunft_entscheidungen]
- 4× app_state[plan:index]
- 2× token
- 2× app_config
- 2× rechte_katalog
- 2× profiles
- 2× rpc/zwilling_ablauf_stufen_lesen
- 2× rpc/zwilling_schutz_regler_lesen
- 2× rpc/autopilot_stufen_lesen
