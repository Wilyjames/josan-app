# R9 · personal:lese_reprise_1122 (n°145) — staging seul, 22.11.2026 (rapport écrit à 18:50Z)

**Verdict : IMPOSSIBLE.** Le compte réservé r9-buero n'a pas l'écran Verwaltung › Personal. Aucun rôle n'a été changé.

- Valeur avant : **absente** (AUS). Valeur après : **absente**. Elle n'a jamais été basculée : il n'y avait rien à jouer à l'écran. Relue en base à 18:49Z : toujours absente.
- Build servi : index-yqskQKpH.js (T1 @444f0ee967), vérifié au chargement.
- Compte : r9-buero-1118 (profil « Disposition », droles = [fuhrpark] seulement), 1280 px.

## Ce que j'ai vu
- Menu de r9-buero : Assistenz, Controlling, Disposition, Kommunikation, Fahrgemeinschaften, Fuhrpark, Qualitätsmanagement, Protokoll & Archiv, Mein Konto. **Pas de « Verwaltung »**, donc pas d'écran Personal.
- Pas de choix de profil (« Profil wählen » absent) : ce compte n'a qu'un profil.
- La recherche (« Suchen ») pour « Personal » ne propose que « Josan fragen : Personal → », aucun écran.
- Cela suit le code : `src/lib/roles.js:329`, la liste des vues du profil fuhrpark ne contient ni Verwaltung ni Personal.

## AUS vs AN
Non joué : (a), (b) et (c) demandent l'écran Personal.

## Écritures relues en base
Aucune écriture de ma part. Pendant l'exploration, seules des lectures sont parties (kv_zeilen_lesen, kv_tabellen_lesen, glocke_meldungen en lecture, app_state_eigen_viele_lesen). Aucune cloche envoyée, aucun DELETE.

## Pour le rejouer
Il faut un compte R9 qui porte le profil Verwaltung, Administrator ou Geschäftsführung. Au staging, seul r9-m6-1117 (master, avec verwaltung) l'a, et il est réservé à un autre agent ce soir. Le script du banc est prêt à écrire : il faut un `page.route` qui répond 503 aux GET `app_state` dont la clé est `state:verwaltung` ou `state:personalakte`, avec une mesure du temps jusqu'à `role="alert"` (AN) contre la fin du squelette (AUS).

## Fichiers
`/tmp/claude-0/-home-user-josan-app/2e98bbe7-def5-599f-a6c2-f5f188e5ee30/scratchpad/r9-1122/s7/explore.cjs`, `explore3.cjs`, captures `/tmp/claude-0/-home-user-josan-app/2e98bbe7-def5-599f-a6c2-f5f188e5ee30/scratchpad/r9-1122/s7/shots/explore.png`, `explore3-Personal.png`.
