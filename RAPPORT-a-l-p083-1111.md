# RAPPORT a/l-p083-1111 — poste « P083-F1, P083-F2 » (A.l-p083, chef A.chef-lib)

Base : origin/claude/coord-trains-27-28-pamhni @2a8b95bc09 (candidate du train 30 ; au départ origin/coord/train-ecrans-5 @ac82d59cc ne la contenait pas).

## Fait (wagon 1)
| faute | état sur la candidate | correction | banc |
|---|---|---|---|
| P083-F1 (part. catalogue) | encore là (3 clauses rouges) | `src/lib/assistent/auftragKatalog.js` l.163, 174, 206 remplacées une pour une : `view` ajouté à côté de `ziel` (`ziel` gardé : lu par smart-d-auftraege.test.js:83) | `src/__tests__/parcours-083-1111/p083-1-josan-oeffnen-oeffnet-nichts.test.js` (ex-.rouge) |
| P083-F2 | encore là (3 clauses rouges) | `src/lib/assistent/fachfragen.js` l.270 remplacée une pour une : refus `nicht_gemessen` pour Kraftstoff/Tank/Sprit/Diesel/Benzin, avant toute lecture du plan | `…/p083-2-josan-kraftstoff-auffaellig-antwortet-mit-plan.test.js` (ex-.rouge, + 5 clauses : code du refus, pas de réponse, témoin Abweichungen) |

Tranché (PROTOCOLE §5) : le refus F2 vaut pour TOUS les profils, Kraftstoff-Manager compris. Raison : le catalogue du même écran (`smart/katalog.js:200`, fuel-f5) dit de cette phrase « noch nicht lesbar » ; répondre par les heures du plan est une réponse fausse, pas un droit. Ce n'est PAS un droit retiré (aucun profil ne recevait une mesure du Kraftstoff) : pas d'interrupteur.

Reste de F1 hors de mes fichiers : `src/legacy/App.jsx` (`oeffneZiel` rend `undefined` quand `go()` refuse) → RENDU « FAUTE P083-F1 reste App.jsx » envoyé à A.u-app2 (remplacement exact + banc rouge dans le message).

## Méthode (les deux fichiers)
- Fonction : voir tableau. Serveur : aucun appel (fonctions pures, pas de RLS/index/N+1). Lenteur : une regex de plus sur une phrase déjà normalisée, un champ de plus par étape — non mesurable. Collisions : aucune écriture, aucun état. CSS : aucun écran touché.
- Migrations : aucune.

## Bancs (codes nus)
- AVANT : `TZ=Europe/Berlin npx vitest run src/__tests__/parcours-083-1111` (2 fichiers .rouge) → 1 ; 6 rouges, 2 témoins verts.
- APRÈS : même commande → 0 ; 2 fichiers, 13 tests.
- `TZ=Europe/Berlin npx vitest run src/lib/assistent src/modules/assistent src/lib/smart` + lecteurs (`git grep -l -E "auftragKatalog|fachfragen|auftragLauf" -- src`) → 0 ; 64 fichiers, 963 tests.
- `npx eslint` des 2 sources + du dossier de banc → 0.
- `npm run build` → 0.

## POINT D'ARRÊT
Wagon 1 rendu à A.chef-lib. Suite : revue en profondeur des deux fichiers (autres ordres « durchgeführt » sans effet, autres questions hors mesure / hors droit), un banc par faute, second wagon.
