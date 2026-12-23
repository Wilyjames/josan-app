# C2-PLAN-BILD · ligne 5 · Teile `bau`, `bsplan`, `bs_alt`

PRÊT · bau · c2/direkt-bau-1223 @ 1a2aa2fc3e4 · égalité 34/34 lieux, sur 3 mondes inventés (normal, semaine sans plan, aucun véhicule) · 6 000 ms contre 23 000 (réseau simulé 80 ms par requête), 199 requêtes contre 421
PRÊT · bsplan, bs_alt · c2/direkt-bau-1223 @ 42ed26e282c · égalité 6/6 Baustellen (monde « semaine sans plan »), 0/0 sur les deux autres · 1 ms ; 1 100 ms contre 4 900

Tests : `direkt/__tests__` 21/21, en Berlin et en UTC. `bsplan` et `bs_alt` attendent EINZEL (n° 6) ; prouvés avec la sortie de s3.js.
`ms` est exclu de la comparaison (une durée). Rien n'est écrit par ces Teile (compté par Postgres).

## Écart voulu
- `bsplan` : une Baustelle dont la lecture a échoué n'est plus prise pour vide. Avant, elle recevait une vieille semaine.

## À réutiliser
- `scripts/planspiel-direkt-1223/kern-bank.mjs` : `ausfuhr/kern.mjs` adapté au dépôt (monde inventé, heure figée, latence réglable, `info.tabellen` = tables vraiment lues, `info.geschrieben` = tables écrites). Exemple : `gleich-bau.mjs`.
- `direkt/hilfe/innenLauf.js` : `buendel` (n lectures à la fois) et `innenLeser(K)` (innenLesen avec la mémoire d'un passage). N° 6 : s3.js relit les mêmes sources pour chaque Baustelle et chaque personne.

## Trouvé en route
1. **`quellen` écrit.** Une lecture de s1.js change des lignes dans `zwilling_fakten`, `zwilling_messung_beginn` et `netz_wort_memo_1221`. Elle appelle `zwilling_vorwarnung_melden` et `zwilling_mein_zwilling_spiegeln` (l'app d'aujourd'hui le fait déjà à l'ouverture). En direct : contraire à « lecture seule », et une boucle si `zwilling_fakten` déclenche une relecture. → n° 1 (C2-PLAN-QUELLEN) et n° 2.
2. **Le temps réel n'annonce pas les tables.** Dans les migrations, la publication `supabase_realtime` ne contient que `app_state_signal` (la clé changée) et `role_permissions`. Mes Teile portent donc aussi `schluessel: ['state:…']`, à côté de `tabellen`. → n° 2 : filtrer par clé. Pas vérifié sur staging ni prod.
3. **`K.einmal` ne s'oublie pas entre deux passages** du même contexte : au deuxième passage, l'ancienne valeur sortirait. Mes Teile ne s'en servent pas. → n° 1.
4. **Paie, à trancher par COORD2.** `finanzen`, `profil/chefin` et `profil/statistiker` passent par la lecture existante « Kosten & Erlöse », qui lit `state:lohnsaetze`, `state:lohnsonderfall` et `state:personalakte`. s2.js le fait déjà. Je n'ai trouvé aucun taux ni salaire d'une personne dans BAU (recherche par mots, monde inventé), mais ces clés sont lues dans le navigateur.
5. Il reste environ 6 s pour `bau` : la suite de lectures de `finanzen` (3,4 s à elle seule) fixe le plancher. → n° 3.
