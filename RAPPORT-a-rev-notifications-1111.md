# RAPPORT — REVUE 34 « notifications » (a/rev-notifications-1111)

Périmètre : `src/modules/notifications`. Base : `claude/coord-trains-27-28-pamhni`.

## Où j'en suis
FINI. Tout est poussé ; aucun travail inachevé dans le périmètre.
Prochaine étape (hors périmètre) : la fenêtre autorisée dans App.jsx ajoute `wochen={data&&data.weeks}`
sur la cloche Dispo (`src/legacy/App.jsx:5580`, une ligne pour une) — sans elle, F6 reste sans effet à l'écran.

## Têtes
- `a/rev-notifications-1111` : voir `git log -1` (dernier commit de code : 5beba30389 ; ce fichier vient après).
- `a/mod-notifications-1111` fusionnée et jugée : **7c72f48c2e** (tête finale de l'audit).

## Mes corrections
| id | gravité | fichier:ligne | obtenu → attendu | hash |
|---|---|---|---|---|
| R1 | moyenne | NotificationBell.jsx:174-232 | refus d'écriture avalé, double tap écrit 2× → toast d'erreur, une écriture | 81fc3e4786, remplacé par la version de l'audit (8d5e424e24) à la fusion 61a624dadb |
| P097-4 | majeure | repository.js:2303-2309 `faecherBasis` | Administrator : un fait envoyé à 2 services compte 2× → 1 ligne, 1 unité de pastille (profil au milieu de l'id ; id `nx-…` replié seulement dans la même minute) | 9ec5f90230 |
| F4 / P057-3 | majeure | logic.js:400 | Baustellen-Hinweis : « Erinnerung »/« 24 h » ne reportent rien mais écrivent au Verlauf → pas de bouton | 15b755d165 (+ banc 057 : f6f03a339b) |
| F6 | mineure | logic.js (fin), NotificationCenter.jsx, NotificationBell.jsx:42 | « #1 — … » → « <Baustelle> — … » (prop `wochen`) | e8d1247263, 5beba30389 |

Bancs repris des parcours (verts, rouges avant) : `src/__tests__/rev-notifications-1111/`.

## Verdict sur l'audit (10 commits) — tous BONS, aucun corrigé ni annulé
8d5e424e24, d97909c804, ab84968b29, e03c56a688, fc80ac9e8d, ccb28db436, 516076d220, 4d2091832e (réserve : lit le
`gelesen_am` de la ligne, pas le Lesestand du profil → reste prudent : l'avis reste dans la barre), ba99621f53
(réserve : mémoire anti-doublon 15 min propre à l'onglet), 7c72f48c2e (documentation).

## Bancs joués (--maxWorkers=4)
- lot 1 (après fusion 516076d220) : 750 fichiers, 10493 passed / 1 skipped — exit=0
- lot 2 (après fusion 7c72f48c2e) : 754 fichiers, 10528 passed / 1 skipped — exit=0
- lot 3 : 771 fichiers, 1 failed (sim5-postfach-profile, causé par ma 1re version de F6) — exit=1 ; corrigé en 5beba30389 ; ciblé 55 fichiers, 913 passed — exit=0
- lot 4 (final, 5beba30389) : 772 fichiers, 10886 passed / 1 skipped — exit=0
- `npx eslint` fichiers touchés : 0
- Invariants : diff vide sur src/legacy/App.jsx, src/styles.js, src/lib/roles.js.

## Migrations
Aucune.

## Décisions tranchées
- P097-4 : correction centrale dans `faecherBasis` (aucun id d'émetteur changé, aucune notification réécrite).
- Double tap / refus avalé : la correction de l'audit gardée (plus complète), la mienne retirée.

## Fautes hors périmètre
- P091-3 REFUSÉE hors périmètre : `src/components/OfflineLeiste.jsx:416`, `src/lib/kollisionsText.js:218` (phrase :126) — propriétaires : fenêtres « components » et « lib ».
- F6 part App.jsx : `src/legacy/App.jsx:5580` → `wochen={data&&data.weeks}` (Lot C / fenêtre autorisée).
- H1 (noté par l'audit) : `public/sw.js:349-351`, le clic sur une notification recharge l'app ouverte — lot pwa.

## Décisions à prendre
- « Ablehnen » sur une Schicht déjà confirmée : le refus est écrit chez l'hôte mais le toast dit « Bereits bestätigt » (magasin et table) — autre phrase, ou cacher « Ablehnen » une fois quittancé ?

## Reprise M1.t-notif (11.11, compte M1) — tour 1
- Train `coord/train-ecrans-5` @ac82d59cc9 fusionné (merge, sans conflit). `a/mod-notifications-1111` @7c72f48c2e déjà contenue.
- Devant le train : 27 fichiers de `src/modules/notifications/**` (1135+/50−) — rien n'était fondu → wagon rendu.
- Bancs après fusion : `npx vitest run src/modules/notifications` 77 fichiers, 670 passed — code 0 ; `npx eslint src/modules/notifications` — code 0.
- Lots prioritaires : C et J contiennent seulement `a/mod-notifications-1111` (aucun commit propre dans notifications) ; `git merge-tree` rev × lot C, rev × lot J : propres.
- POINT D'ARRÊT : wagon rendu à A ; suite = deuxième revue (collisions lu sur deux appareils / compteur temps réel / double envoi, lenteur, RLS-index-N+1, CSS 390/820/1440).

## SAUVEGARDE §8 (11.11 ~09:05Z) — POINT D'ARRÊT pour la session qui reprend
- Rien en cours non commité ; aucun code changé depuis le RENDU du wagon (bus 20261111T035503Z-M1_t-notif-A-n806, tête ae0164ec6a, 670 tests verts, eslint 0). VERDICT de A pas encore reçu.
- Fichiers gelés : aucun dans notifications (lots C et J ne portent que `a/mod-notifications-1111`, sans commit propre) ; consigne du chef : avant d'écrire un fichier, `git log --oneline <merge-base>..origin/a/lot-c-sid-1111 -- <fichier>`.
- Consigne §7 reçue : aucun commit avec « Co-Authored-By » ni nom de modèle (mes commits n'en portent pas).
- BOÎTE NON TRAITÉE (6 messages, AUCUN ack posé — à lire avec `bus.mjs voir --id`, corriger, puis ack) :
  1. 20261111T041703Z-M2_s-komm-M1_t-notif-gwuz — HAUTE — FAUTE S-KOMM-21 repository.js:1310 (`_lesen` lit la ligne d'une collègue)
  2. 20261111T041555Z-M2_s-index-M1_t-notif-b6ny — FAUTE S-INDEX-05 repository.js:1269 (lecture de la cloche non bornée)
  3. 20261111T040513Z-A_u-app2-M1_t-notif-gr6g — FAUTE P087-F6 (hinweisMitBaustelle + prop wochen ; App.jsx:5580 prête chez A.u-app2)
  4. 20261111T040534Z-A_q-f22b-M1_t-notif-jjaa — FAUTE F22b eslint notifications : 4 erreurs (mon `npx eslint src/modules/notifications` rend 0 : comparer la commande)
  5. 20261111T085306Z-M1_r16a-M1_t-notif-126j — FAUTE P047-F4 (info non lue estompée comme close)
  6. 20261111T090149Z-M1_r17b-M1_t-notif-xa4x — FAUTE V-24 (dates ISO dans la cloche)
- 2e revue, constat NON corrigé (collisions / temps réel), à trancher puis corriger avec banc rouge :
  · En prod (read_from.notifications = tables, notifications:kv = aus) la table `notifications` n'est plus dans la publication realtime (migration 20261105030400, canal `tabellen_rt` éteint, `starteTabellenRealtime` n'a plus d'appelant). `glockeNetzIntervall` (hooks.js:32) ne regarde que `app_state_rt` : canal vivant → aucune relecture. Une cloche posée par un autre, ou un « lu » posé sur un 2e appareil, n'arrive donc sur un écran ouvert que par : push reçu app ouverte (`push-eingang`), retour au premier plan, ou le filet de 2 min (`lib/versionsTout.js`). Sans push : jusqu'à 2 min (Wortlaut 526 ② voulait la cloche « echtzeit »).
  · Piste dans mes fichiers : en mode tables, appliquer le filet de 20 s même canal vivant (lecture incrémentale `zeilenSeit`, 1 requête courte) — coût d'egress à mesurer avant (pour Dispo : + `state:hinweise` et `state:notifstatus` à chaque tour). Non tranché, rien écrit.
  · Vérifié BON : le « lu » par profil (RPC `glocke_lesestand`) touche `updated_at` de la ligne par trigger, la lecture incrémentale le voit ; double tap couvert par l'audit.
- Reste de la 2e revue non commencé : lenteur longue liste (NotificationCenter), RLS/index/N+1, CSS 390/820/1440 au Playwright.
