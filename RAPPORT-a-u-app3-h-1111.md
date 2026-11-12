# RAPPORT a/u-app3-h-1111 — 2e fenêtre App.jsx, wagon h

Base : le wagon g (a/u-app3-g-1111 → f → la prod 33 8ccb1e3112 avec m1/ba-02-ersatz-1111). On y a fusionné
m1/ba-05-suite-1111 (@03c1cd677a, M1, qui contient déjà la 33) en local, sans conflit, pour ses deux lectures.
Le wagon part au train avec m1/ba-05-suite, ou après elle.
Fichiers : `src/legacy/App.jsx` (remplacements seuls, 22520 lignes), `src/__tests__/u-app3-h-1111/` et ce rapport.

## Fait (faute → correction)
| # | Faute | Correction (App.jsx) | Banc |
|---|---|---|---|
| 1 | AB2-0 (VT2609, Flotte §5b) : le MA déclarait une panne ou demandait un véhicule, puis ne pouvait plus les relire | l.20340 : `meineMeld=meineMeldungen(fp,{maId,maName})` sur `useFuhrpark()`, la même source que la fiche, donc aucune lecture de plus. l.20450 : bloc « Meine Meldungen » (pannes avec leur statut « Kosten geschätzt » / « bei der Leitung » / …, demandes avec la réponse du Fuhrpark), sans bouton. Import sur la l.438. | u-app3-h-1111/ab11-ab2-0-meine-meldungen-app (3b8e8380f0 rouge → 88f77daa3e vert) |
| 2 | AB-11 (part FG) : le problème de covoiturage signalé ne se relisait jamais | l.20188 : `useQuery(["fahrgemeinschaft","meine-probleme",name], fgProblemRepository.liste)` puis `meineFgMeldungen(…,{maName:name})`. La clé est rafraîchie par `invalidiereAlles` du dépôt après un signalement. l.20336 : bloc « Meine Meldungen » (« offen » / « geklärt »), sans bouton. Import sur la l.468. Vérifié : `melden` et `mitfahrtAbsagen` passent bien le NOM (`von`). | idem |

Le banc vérifie aussi, sur des données inventées, que le MA revoit les siens et pas ceux d'un autre.
Le droit serveur (la part « ma ») est prouvé par les bancs pglite de M1 : ba05-meine-meldungen et ba05-fg-probleme-eigene.
Limite connue, celle du projecteur FG : un cas FG se reconnaît au NOM, donc deux homonymes se voient.

Interrupteurs : aucun. Pourquoi : on ajoute une lecture seule de ses propres signalements, et rien n'est réduit.
Transposition : aucune. La lecture a d'abord été posée sur la ligne `const meins=` ; le banc ABW-FUHRPARK-03 lit cette ligne jusqu'à son `;`. Elle a été déplacée sur `const fp=useFuhrpark();`, et la ligne `meins` reste celle de la prod.

## POINT D'ARRÊT
Sans navigateur ni suite entière (STOP du 12/11 06:07Z). Bancs ciblés lancés sans les variables VITE_SUPABASE_*.
eslint App.jsx : 0 erreur ; un avertissement l.4492, déjà présent avant le changement.
