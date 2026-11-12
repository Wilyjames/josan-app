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

## Wagon 2 — revue en profondeur des deux fichiers
Sondes jouées sur le vrai `frageStellen` / `lesen` + `zuAuftrag` (phrases voisines), puis :
| n° | faute (obtenu → attendu) | correction | 
|---|---|---|
| W2-1 | « Vergleiche den Lohn / den Kraftstoff / die Kosten / den Urlaub Oktober mit September » → comparaison des HEURES DU PLAN → refus `nicht_gemessen` | fachfragen.js : `fremdesThema` (mots entiers), jugé avant le droit et avant toute lecture |
| W2-2 | « Ist beim Lohn / Material / Urlaub etwas auffällig? » → série des heures du plan → refus | idem |
| W2-3 | « Sind die Leistungsnachweise auffällig? » : `massAus` dit LN, `anomalieFrage` le ramenait aux heures → refus | fachfragen.js, anomalieFrage |
| W2-4 | le refus F2 du wagon 1 (`tank\w*`) avalait « Sind die Stunden beim Tanklager Nord auffällig? » → la mesure NOMMÉE gagne ; « Tanklager », « Materiallager » ne sont pas des sujets | `GEMESSEN_WORT` passe d'abord ; mots Kraftstoff resserrés |
| W2-5 | « Zeig mir die Tankbelege » / « Zeig mir den Urlaub » ouvraient le PLAN sous « Den Schirm öffnen, der das zeigt » → vue `fuel` / `abwesenheiten` | auftragKatalog.js `zielVon` (+2 entrées) |

Banc : `src/__tests__/parcours-083-1111/p083-w2-fremdes-thema-und-zeig-ziel.test.js` — AVANT (sources de la tête du wagon 1) → 1 ; 12 rouges, 6 témoins verts. APRÈS → 0 ; 18 tests.

Tranché (PROTOCOLE §5) :
- Pas d'interrupteur : aucune de ces phrases ne recevait une mesure de son sujet ; le refus remplace une réponse d'un autre domaine (par analogie avec P083-F2, routée sans interrupteur).
- Urlaub → `abwesenheiten` par analogie avec `kette: "abwesenheiten"` (même fichier) ; un profil sans la vue reçoit le refus de `go` (dit « gescheitert » une fois la FAUTE App.jsx posée).
- NON touché, décision existante : le texte de l'étape « Den Schirm öffnen, der das zeigt » pour un objet inconnu (ouvre le plan) est figé par `src/modules/assistent/__tests__/handbuch-neben-oeffnen-und-zeigen.test.js:121` (« ne change pas ») et traduit dans `scripts/smart/katalog-sprachen-10.json` (pas mes fichiers).
- Vu, sans faute : simulation sans personne (« Was wäre wenn der Diesel teurer wird? ») → `person_fehlt`, honnête ; procédures : droit jugé avant lecture.

Fautes routées (pas mes fichiers) :
- A.u-app2 — « FAUTE P083-F1 reste App.jsx » (oeffneZiel rend false quand go refuse ; 3 lignes).
- A.u-app2 — « FAUTE P083-W2 App.jsx » : la porte gehZu du bureau reçoit `{tab:"antr",bereich|modal}` (ordres tankbeleg-hochladen, urlaub-beantragen) et n'ouvre rien ; la porte du Mitarbeiter (App.jsx:19987) reçoit `{view}` (ordre oeffnen) et n'ouvre rien ; les deux étapes se disent « durchgeführt ».

Bancs du wagon 2 (codes nus) : parcours-083-1111 → 0 (3 fichiers, 31 tests) ; src/lib/assistent + src/modules/assistent + src/lib/smart + lecteurs → 0 (65 fichiers, 981 tests) ; eslint → 0 ; `npm run build` → 0. Migrations : aucune.

## POINT D'ARRÊT
Wagons 1 et 2 rendus à A.chef-lib. Poste fini de mon côté ; reste à fondre. À chaque INFO « TRAIN n en prod » : merge de origin/coord/train-ecrans-5 dans la branche.
