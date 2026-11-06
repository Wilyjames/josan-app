# PREUVE-P34 · relecture adverse rappels-push P3/P4 (LAUF 4)

- Cible : coord/rappels-push, tête jugée **c7f509d98**, base 0da52d588. Pointe de branche 16163a605 : docs seulement (KIT-POSE, PLAN §8, requête Q3), aucun code.
- patch-id --stable de c7f509d98 : **22036c5af93e43ae** = l'annonce. Cumul base..c7f509d98 : b3c697d8c3dddbdf.
- Aucune connexion prod/staging. Worktrees jetables (scratchpad), node_modules en lien. TZ=Europe/Berlin.

## VERDICT : ACCEPTÉ (c7f509d98). 0 bloquant, 0 majeur, 7 mineurs.

## Chiffres
| Contrôle | Base 0da52d588 | Tête c7f509d98 |
|---|---|---|
| push-abdeckung-pglite | ROUGE (migration absente) | 14/14 |
| push-aufs-handy | ROUGE (module absent) | 11/11 |
| audit-schirm-rendu | n/a | 257/257 |
| lauf4/leser-anker-poser | 21/21 | 20/21, ⑬ rouge |
| flex-zeilen.sweep | 13/14 (même échec) | 13/14 |
| rappels-push-integration + push-einladung-fusion | n/a | 16 rouges (attendent le train, voir m7) |
| Porte liens.mjs --plan --controle | | 0 |
| Porte refus-motif-leer.mjs | | 0 |
| vite build | | 0 |
| ESLint sur les fichiers du diff | | 0 (3 erreurs ailleurs : NotificationCenter, PushEinladung, préexistantes) |
| Invariants App.jsx / roles.js / styles.js | | 22520 / 1901 / 21440 |
| merge-tree vs 0da52d588 et 78c7a3e0d (c7f509d98 et 16163a605) | | 0 conflit |

Rouges déclarés vérifiés :
- ⑬ : on a régénéré `ANKER-APP-A-POSER.md` dans le worktree jetable, sans commit. Seule la ligne `data-anker` littéral bouge : 2 901 → 2 904. Les 3 ancres sont start.push-handy, start.push-handy.spaeter et push.abdeckung. Le banc repasse alors à 21/21. C'est un artefact du train.
- flex-zeilen : le même test échoue sur la base. Préexistant.

## Mutants (les miens)
SQL, 13 tués sur 15, sur le banc push-abdeckung-pglite :
- tués : M1 lundi+mardi ; M4 pas de retrait si appareil ; M5 comptes test dans la cloche ; M6 verwaltung.write ; M7 « eigen » = tous les appareils ; M8 sans nur_glocke ; M9 dédoublonnage par type ; M10 300 j ; M11 semaines passées gardées ; M12 interrupteur ignoré ; M13 comptes test dans les chiffres de l'admin ; M14 cron « * * 1 » ; M15 grant authenticated sur ②.
- survit M2, jour UTC au lieu de Berlin : mutant ÉQUIVALENT sous « 37 7 * * * ». À 07:37 UTC, le jour de Berlin est le jour UTC (08:37 en hiver, 09:37 en été). La logique du jour est donc juste. La frontière dimanche 22–24 UTC n'est pas testée.
- survit M3, sans filtre de rôle → voir m1.

Client, 5 tués sur 6, sur le banc push-aufs-handy :
- tués : C1 URL entière dans le QR ; C2 un doute montre la carte ; C3 Später 70 j ; C4 carte sur mobile ; C6 ligne admin sans `alle`.
- survit C5, une panne RPC rend un objet → voir m2.

## Lecture
- push_abdeckung :
  - la partie « eigen » filtre sur auth.uid() ;
  - « alle » n'est rendu que si authorize('config.write'), soit administrator et geschaeftsfuehrung (seed_config:153-154) ;
  - rien que des agrégats, aucune identité ;
  - SECURITY DEFINER avec search_path public, pg_temp ; anon révoqué.
- push_abo_erinnern :
  - SECURITY DEFINER avec search_path ; execute réservé à service_role ; aucun DELETE (le retrait est un UPDATE zurueckgezogen_am) ;
  - dédoublonnage : unique (empfaenger_id, quelle_id) avec quelle « push-fehlt:IYYY-Www », plus le NOT EXISTS sur la quelle. Un compte reçoit une cloche par semaine au plus, et celle de la semaine passée est retirée chaque jour ;
  - nur_glocke est posée dans la même transaction, donc invisible à l'horloge ;
  - les ancres konto.benachrichtigungen (App.jsx:18035) et ma-profil.benachrichtigungen (App.jsx:21852) existent ;
  - charge : 95 comptes → au plus 95 appels à e6_glocke_setzen le lundi, et un UPDATE quotidien sur typ='push_fehlt'. Négligeable.
- Client :
  - App.jsx, PushEinladung.jsx et notifications/repository.js ne sont pas touchés ;
  - le QR porte origin + "/" seulement ;
  - si la RPC échoue, null : ni carte ni chiffre ;
  - contraste : les captures clair et sombre sont lisibles, et le QR est dessiné sur fond blanc ;
  - tt() est l'identité dans ce dépôt.

## Mineurs
- m1 `supabase/migrations/20261106150350_rappels_push_abdeckung.sql:142` : le filtre de rôle n'est pas gardé par le banc (M3 survit). Scénario : on le retire et administrator et GF sans appareil reçoivent la cloche ; le banc reste vert.
- m2 `src/modules/notifications/pushAbdeckung.js:21` : le repli « migration absente → null » n'est exécuté par aucun banc (C5 survit). Le code est juste à la lecture.
- m3 `...150350...sql:144` et `:77` : « connecté depuis 30 j » repose sur auth.users.last_sign_in_at. Si un renouvellement de jeton ne le met pas à jour (à vérifier sur Supabase), un PC resté connecté plus de 30 j est exclu de la cloche et de aktiv_30t.
- m4 `...150350...sql:31-35` : le ROLLBACK ne retire pas les cloches déjà posées. Scénario : après le retour arrière, les push_fehlt non lues restent à vie, puisque le job de retrait n'existe plus. Ajouter un UPDATE zurueckgezogen_am sur typ='push_fehlt', sous josan.intern.
- m5 `...150350...sql:89` : je_rolle d'un rôle à un seul compte (geschaeftsfuehrung) dit à l'admin si cette personne a le push. Lecteurs config.write seulement. Acceptable.
- m6 `src/modules/notifications/components/PushOptIn.jsx:117` : la phrase de l'admin est construite hors tt() (abdeckungSatz). Sans effet aujourd'hui, tt est l'identité.
- m7 `src/__tests__/rappels-push/rappels-push-integration-pglite.test.js` et `push-einladung-fusion.test.js` : 16 rouges sur la tête, qui attendent les lots voisins au train (PLAN §3-§4). Ils manquent à la liste des rouges du §7.
