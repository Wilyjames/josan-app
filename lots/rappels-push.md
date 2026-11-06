# Passation — lot `rappels-push` (LAUF 4, josan-app) — 06.11.2026

Mandat : (1) une relance ou une Erinnerung sonne à l'heure exacte, envoyée par le serveur ; (2) le Web Push sur le téléphone pour les rappels, la messagerie Dispo et la cloche. On ne refait rien de ce que couvrent ma-erreichbarkeit et dispoteam-modern.
Wilfrid a ordonné dans cette fenêtre : « ok fait p3 et p4 ». Skill à charger : `lauf4-lot`. Plan complet : `docs/AUTOPILOT/VT2609/LAUF-4/RAPPELS-PUSH/PLAN.md` (§1 à §12).

## 0. Têtes (tout est poussé, arbres propres)
| Branche | Tête | patch-id --stable | Contenu |
|---|---|---|---|
| `coord/rappels-push` (A) | `80aeabc47` | `fc62972819c5b762` | P3 (carte QR « aufs Handy »), P4 (cloche hebdo `push_fehlt` + ligne admin), m1 à m7, n1 à n4 |
| `coord/rappels-p2` (B) | `8c7144316` | `c274eafd11fc520c` | A (fusionné, sans rebase) + P2 (ligne « bloqué ») + rythme de l'invite + plafond 1/jour + Relecture P2 (M1, n5 à n8) |

B contient A. Au train, il suffit de prendre B. `git merge-tree --write-tree origin/v2-socle <tête>` donne 0 pour les deux.

## 1. Migrations (réservation 20261106150350 à 150399)
- **150350** `rappels_push_abdeckung` : **POSÉE en prod** (06.11, 19:06Z ; cron 10 → 11). Ne plus jamais la modifier.
- **150351** `rappels_push_aktivitaet` : l'activité vient de `last_sign_in_at` ou de `auth.sessions.refreshed_at`/`updated_at`. **Pose à faire par le coordinateur** (staging, puis prod), avec `KIT-POSE-150350.md` §6. Cette fenêtre n'a reçu aucune confirmation de pose.
  - Effet mesuré : +0 aujourd'hui ; au plus 57 cloches le lundi 09.11.
- Retour en arrière : `rollback-150350.sql`. Il retire les cloches sans rien supprimer, rejouable, et garde la date des cloches déjà retirées.

## 2. Relecture P2 (preuve `coord/preuves-rappels` 56b413414) : tout est traité, à relire chez le compte C
- A, n1 à n4 : les survivants S6, S8, S9, R5 et S10 sont tués. La note sur le fuseau est dans PLAN §11.
- B :
  - M1 : la fenêtre Team ne note pas le jour de l'accueil. Banc vivant : `push-einladung-team-m1`.
  - n5 : la ligne « bloqué » est hors du rythme de l'invite.
  - n6 : plafond commun par « pas », un par jour : au plus 7 invites en 30 jours, que l'invite soit ignorée ou refusée.
  - n7 : `einladungEntscheid`, fonction pure.
  - n8 : la marche à suivre pour débloquer dépend de l'endroit (navigateur, PWA Android, PWA iPhone). Le lien `/download/` est retiré.
  - Mutants : 15 tués sur B, et M1 tué sur l'union. Détail dans PLAN §12.

## 3. Rouges ATTENDUS (ne pas corriger)
- Sur B seul :
  - `rappels-push-integration-pglite` (9) : attend 120600, 140000, 140200 et 150200 des voisins ;
  - `push-einladung-fusion` (7 sur 10) et `push-einladung-team-m1` (1 sur 2) : attendent l'union. Tout passe au vert sur l'union : 10/10 et 2/2.
- Hors du lot :
  - `leser-anker-poser` ⑬ : artefact ANKER à refabriquer au train ;
  - `flex-zeilen` : déjà rouge sur la base ;
  - ESLint `NotificationCenter.jsx:156` : déjà présent.

## 4. PIÈGES pour le train (K3)
- **PushEinladung.jsx, union à 3** (rappels-p2 × ma-erreichbarkeit × dispoteam-modern) :
  - le fichier final exact est `RAPPELS-PUSH/PushEinladung.union.jsx.txt` (sha256 tronqué `6cd60b92f03bfb7c`) ;
  - le diff contre B est `PushEinladung.union-vs-rappels-p2.diff` ;
  - les lignes à prendre sont dans PLAN §9.
- **Lignes réinjectées en silence** : git remet en silence 3 lignes de ma-erreichbarkeit : le commentaire D5, `const sichtbar = !weg && …` et son `useEffect`. Il faut les SUPPRIMER. Il doit rester UN seul `const sichtbar = !(ruheTage > 0) && (ios || art === "einladung");`.
- `audit-schirm-rendu.test.js` : le conflit est déjà présent sur la base (PLAN §9).
- `App.jsx` : non touché, invariants intacts (22520 / 21440 / 1901 / 178 / 1441).

## 5. Ce qui reste
- Poser 150351 (coordinateur).
- Relecture de la Relecture P2 chez le compte C.
- Train : union PushEinladung (§4).
- Après le train : vérifier en prod, le lundi 09.11 à 08:37 Berlin, le premier passage de `push-abo-erinnerung`, avec `lecture-m3-aktivitaet.sql` (lecture seule, comptes seulement).
- Q3 (comptes test destinataires des cloches Dispo) : tranché en archivage R8, aucun code.

## 6. Prompt de reprise
« Lot rappels-push du LAUF 4. Charge le skill lauf4-lot. Lis origin/coord/uebergabe:lots/rappels-push.md puis RAPPELS-PUSH/PLAN.md. Branches coord/rappels-push (80aeabc47) et coord/rappels-p2 (8c7144316) : commits au-dessus seulement, jamais de force-push, ni stash, ni PR. Règle VITESSE : seulement les bancs du lot et leurs voisins directs, jamais la suite entière. »
