# RAPPORT M2.s-edge — fonctions edge (supabase/functions/) — 11.11.2026

Branche `m2/s-edge-1111`, partie de `origin/claude/coord-trains-27-28-pamhni` @2a8b95bc09. Chef : M2.chef-serveur.
Tout est prouvé EN LOCAL (vitest, PGlite). Aucun appel au staging ni à la prod. Aucun déploiement de ma part.

## Exception de bon sens (en tête)
Aucune faille « non-authentifié ou profil sans droit → action d'administration » n'a été trouvée.
Chaque fonction a été jouée sans jeton, avec un jeton inconnu, avec un Mitarbeiter et avec un compte désactivé :
401 / 403 partout, zéro écriture (bancs « ce qui reste vrai »). Donc pas de BLOQUE/URGENT.

## Ce que j'ai tranché seul, et pourquoi
1. **Abonnement push mort : déplacé dans une table d'archive, pas « marqué » sur place.** Quinze fonctions SQL
   (M2.s-komm) lisent `exists (select 1 from push_subscriptions …)` pour savoir si un homme a un appareil. Une
   ligne morte laissée sur place fausserait ces quinze lectures. L'archive garde la trace (PROTOCOLE §7 « on
   archive »), le circuit ne porte que le vivant. Les clés p256dh/auth ne sont pas archivées (adresse morte).
2. **backfill : derrière un interrupteur AUS** (`edge_backfill_streng`). Refuser `loeschen:true` et les
   Konto-Bewegungen retire un geste à la Geschäftsführung : règle dure → interrupteur, A bascule.
3. **admin-accounts sans interrupteur** : valider une entrée (uuid, booléen, Kontoart) ne retire aucun droit ;
   `drole` sur un compte Mitarbeiter contredit le Wortlaut 390 (« SEULEMENT LES MITARBEITER, PAS LES GÉRANTS DES
   PROFILS »). Aucun appelant de l'app n'envoie ces formes (App.jsx l.17817, 17858, 18754 relues).
4. **assistent-ki : noircissement côté serveur** (e-mail, IBAN, téléphone, montant en euros). L'en-tête de la
   fonction dit « ce qui arrive ici est déjà pseudonymisé » ; rien ne retenait ce que l'utilisateur tape lui-même.
5. **Deux bancs existants touchés, une ligne chacun** (AGENTS §4 : un banc va au propriétaire du module qu'il
   teste) : `src/__tests__/push-kette-notify-tor.test.js:39` (FAUTE F22b de A.q-f22b, import inutile) et
   `src/__tests__/sim5-abw-push-geraet-anmeldung-pglite.test.js:270` (le banc exigeait le texte du DELETE ; il
   exige maintenant l'appel d'archive, commentaires exclus). Aucune borne montée.

## Fautes (une ligne par faute)
| n° | fonction | fichier:ligne (après) | faute | état | preuve |
|---|---|---|---|---|---|
| S-EDGE-01 | push-dispatch | push-dispatch/index.ts:441 + migration 20261111427000 | abonnement mort effacé par un DELETE nu | corrigée | push-dispatch.test.js (2), push-dispatch-archiv-pglite.test.js (3) |
| S-EDGE-02 | push-dispatch | index.ts:49, 392 | envoi sans délai d'attente ; un tour pouvait dépasser la réservation de 3 min → double push | corrigée | push-dispatch.test.js (2) |
| S-EDGE-03 | push-dispatch | index.ts:232, 317, 428 | comptes rendus en file (N+1) | corrigée | push-dispatch.test.js (1) |
| S-EDGE-04 | push-dispatch | index.ts:298, 346, 473 | texte brut de la base dans la réponse 500 | corrigée | push-dispatch.test.js (2) |
| S-EDGE-05 | notify | notify/index.ts:84, 409 | un appel par destinataire, en file | corrigée | notify.test.js (1) |
| S-EDGE-06 | notify | index.ts:414 | erreur d'écriture avalée, réponse 200 « ok » même si tout échoue | corrigée | notify.test.js (3) |
| S-EDGE-07 | admin-accounts | admin-accounts/index.ts:183, 608 | `drole` écrit sur un compte Mitarbeiter ; Kontoart libre | corrigée | admin-accounts.test.js (2) |
| S-EDGE-08 | admin-accounts | index.ts:162, 273, 336 | userId non-uuid, `!!aktiv`, mot de passe sans type, corps non-objet → 500 | corrigée | admin-accounts.test.js (4) |
| S-EDGE-09 | admin-accounts | index.ts:715 | renvoi d'invitation : toutes les pages d'Auth à chaque appel | corrigée | admin-accounts.test.js (3) |
| S-EDGE-10 | admin-accounts | index.ts:195, 1011 et 13 retours `dbFehlerAntwort` | texte brut Postgres / exception dans la réponse (400/500) | corrigée | admin-accounts.test.js (2) |
| S-EDGE-11 | assistent-ki | assistent-ki/index.ts:93, 183 | e-mail, IBAN, téléphone, montant partaient chez le fournisseur ; `sprache` libre dans la consigne | corrigée | assistent-ki.test.js (3) |
| S-EDGE-12 | assistent-ki | index.ts:195, 233 | délai ne couvrait pas le corps ; délai dépassé = 500 ; exception avalée | corrigée | assistent-ki.test.js (3) |
| S-EDGE-13 | backfill | backfill/index.ts:133, 186, 737 | DELETE de Schichten (`loeschen`) et écriture de `ma_konto_bewegungen` par ce chemin | corrigée DERRIÈRE interrupteur AUS | backfill.test.js (4) |
| S-EDGE-14 | konfig | konfig/index.ts:188 | `rollen_setzen` : une écriture par compte | corrigée | konfig.test.js (1) |
| S-EDGE-15 | backfill | backfill/index.ts:251, puis les trois `frei(…)` des phases 2, 5, 6 | phases 2, 5, 6 réécrivent les tables depuis le KV sans regarder si le domaine lit déjà les tables (la garde de la phase 1 leur manquait) : un LN accepté redevient « angefordert », un Tankbeleg clos se rouvre | corrigée DERRIÈRE le même interrupteur AUS | backfill.test.js (4) |
| S-EDGE-16 (= PR-gf-c-04, ex-R1) | konfig | konfig/index.ts `setzen` + migration 20261111427100 | `setzen` réécrivait la carte read_from entière : deux bascules simultanées, l'une perdue | corrigée : RPC atomique `konfig_read_from_setzen` ; RPC absente → ancien chemin ; autre erreur → 500 sans repli | konfig.test.js (3), konfig-read-from-atomar-pglite.test.js (5), banc rouge de m2/p-gf-c-1111 gf-c-04 → vert |
| S-EDGE-17 (= PR-gf-c-03, part edge) | admin-accounts | admin-accounts/index.ts `setDroles` | la liste entière écrasait un profil ajouté entre-temps par un autre admin | corrigée : si l'appel porte `vorher_droles`, comparaison en ensemble, sinon 409 `veraltet` ; sans `vorher_droles` rien ne change (pas d'interrupteur). Lignes hors du diff du lot L | admin-accounts.test.js (3) |
| S-EDGE-R2 | admin-accounts | index.ts `delete` et `ersetzt` (invite) | suppression réelle d'un compte (Auth + profil) | RESTANTE, non touchée : c'est le bouton « Löschen » décidé par le propriétaire ; le retirer = retirer un droit → décision de A | — |
| S-EDGE-R3 | notify | index.ts:440 | un avis SANS `id` n'a pas de clé : rejoué, il s'écrit deux fois | RESTANTE côté fonction (inventer une clé changerait le sens) ; l'app envoie toujours `id` (notifyKoerper) | notify.test.js « même clé » |
| S-EDGE-R4 | backfill | phases 3 et 4 | un appel par destinataire / message (N+1) | RESTANTE : outil d'admin joué une fois, pas un chemin d'utilisateur | — |
| S-EDGE-I1 | SQL (M2.s-komm) | 20260925090000:315, 322, 353 | `push_geraet_anmelden` / `_austragen` effacent des abonnements | INFO envoyée à M2.s-komm : `push_abos_archivieren` existe | — |

kartenlink : relu ligne par ligne (index.ts + regeln.js), aucune faute. Porte (JWT, compte actif), plafond en base,
taille bornée, hôtes en liste fermée à chaque saut, délai 4 s, aucun contenu rendu. Ses bancs existants sont verts.

## Chiffres avant / après (requêtes par appel)
| chemin | avant | après |
|---|---|---|
| notify, 25 destinataires | 25 appels en file (25 attentes) | 25 appels, 3 vagues (10 en même temps) |
| push-dispatch, résumé de 5 lignes | 5 comptes rendus en file | 5 comptes rendus, 1 vague |
| push-dispatch, service push muet | attente sans limite | 10 s par envoi, 100 s par tour |
| admin-accounts reinvite | ⌈comptes/200⌉ pages Auth, 200 comptes complets lus par page | 1 ligne `profiles` + 1 compte Auth (0 page) |
| konfig rollen_setzen, 17 comptes, 2 rôles | 17 écritures | 2 écritures |
| assistent-ki | corps de la réponse sans délai | 10 s pour l'appel entier |

## Versions (chaque fonction changée monte)
| fonction | avant | après |
|---|---|---|
| admin-accounts | v14 (staging) | **v15** |
| notify | v10 (staging) | **v11** |
| push-dispatch | (sans numéro) | **2026-11-11.1** — à déployer avec `--no-verify-jwt`, comme avant |
| assistent-ki | (sans numéro) | **2026-11-11.1** |
| backfill | 13 (`stats.version`) | **14** |
| konfig | (sans numéro) | **2026-11-11.1** |
| kartenlink | inchangée | inchangée |

## Migrations (ma plage 20261111427000–427999)
- `20261111427000_s_edge_push_abos_archiv.sql` : table `push_subscriptions_archiv` (RLS, aucun droit aux comptes,
  classée « system »), fonction `push_abos_archivieren(uuid[], text)` (service_role seul). Non posée.

## Interrupteurs
- `edge_backfill_streng` (app_config), **AUS**. Fiche : `docs/schalter/edge-backfill-streng.md`.

## Bancs (liste + codes nus)
| banc | code | tests |
|---|---|---|
| src/__tests__/m2-s-edge/push-dispatch.test.js | 0 | 10 |
| src/__tests__/m2-s-edge/push-dispatch-archiv-pglite.test.js | 0 | 3 |
| src/__tests__/m2-s-edge/notify.test.js | 0 | 9 |
| src/__tests__/m2-s-edge/admin-accounts.test.js | 0 | 16 |
| src/__tests__/m2-s-edge/assistent-ki.test.js | 0 | 10 |
| src/__tests__/m2-s-edge/backfill.test.js | 0 | 11 (RENDU n°2 ; 7 au RENDU n°1) |
| src/__tests__/m2-s-edge/konfig.test.js | 0 | 6 |
| les 87 bancs existants qui lisent une fonction edge ou les migrations (dont 26 PGlite) + les miens | 0 | 94 fichiers, 1434 tests |
| `npx eslint` sur mes bancs et les 2 bancs touchés | 0 | — |

Rouge avant (mêmes bancs joués contre le code @2a8b95bc09, variable `S_EDGE_WURZEL`) : push-dispatch 7 rouges / 10,
notify 3 / 9, admin-accounts 9 / 16, assistent-ki 6 / 10, backfill 4 / 7 (6 / 11 après S-EDGE-15), konfig 1 / 6 — code 1 pour chacun.
Les tests verts des deux côtés sont ceux de « ce qui reste vrai » (portes, droits) : ils doivent l'être.

## RENDU n°1 (wagon)
- **Branche** `m2/s-edge-1111`, **tête** : celle du commit de ce rapport (donnée dans le message du bus).
- **Sur `origin/coord/train-ecrans-5`** : derrière 0, devant 496 (490 de la candidate du train 30 + 6 à moi).
- **`git merge-tree --write-tree origin/coord/train-ecrans-5 HEAD`** : propre (code 0, aucun conflit).
- **Fichiers** : supabase/functions/{admin-accounts,notify,push-dispatch,assistent-ki,backfill,konfig}/index.ts,
  push-dispatch/README.md, 1 migration, 1 fiche d'interrupteur, 7 bancs neufs + `_welt.js`, 2 bancs existants (1 ligne chacun).
- **Bancs joués** : tableau ci-dessus, tous code 0.
- **Variables d'environnement NOUVELLES** : aucune.
- **Migration** : 20261111427000.
- **Interrupteur** : `edge_backfill_streng`, AUS.
- **Ordre de pose** : ① migration 20261111427000 (staging puis prod) ; ② push-dispatch (`--no-verify-jwt`) ;
  ③ notify v11, admin-accounts v15, assistent-ki, backfill v14, konfig dans n'importe quel ordre (aucune ne dépend
  de la migration). push-dispatch posée AVANT la migration ne casse rien : elle marque le mort (`abgelehnt_am`) et
  ne supprime pas.
- **Retour arrière** : redéployer la fonction depuis @2a8b95bc09 (chaque fonction est indépendante) ;
  migration : `drop function if exists public.push_abos_archivieren(uuid[], text);` (la table d'archive reste).
  Interrupteur : fiche, section « Zurück ».
- **À vérifier par A après pose en staging** (je ne lis aucune base) : `select count(*) from
  public.push_subscriptions_archiv;` après un tour avec un appareil mort ; `letzte_zahlen` de `push_uhr` porte
  `aufgeschoben` ; `stats.version = 14` sur un `{"phase":1,"trocken":true}` du backfill.
- **Effet visible pour un profil** : aucun droit retiré. Nouveaux refus = entrées invalides seulement (400).
  Nouveaux codes : notify 500 quand aucune ligne n'est écrite (avant : 200), assistent-ki 504 au délai (avant : 500),
  admin-accounts 500 `grund: "datenbank"` sur panne de base (avant : 400 avec le texte brut). L'app lit déjà ces
  cas comme des échecs (repository.js notifyAntwortLesen, ki.js, kontenFehler.js).

## RENDU n°2 (wagon) — S-EDGE-15, backfill seul
Après le RENDU n°1 j'ai fini de lire backfill (au RENDU n°1 je n'en avais lu qu'une partie : la phrase « relues en
entier » n'était vraie pour backfill qu'à partir d'ici).
- **Branche** `m2/s-edge-1111`, **tête** : commit de ce rapport (dans le message du bus). Derrière 0 sur
  `origin/coord/train-ecrans-5`. `git merge-tree --write-tree` : propre.
- **Changé** : `supabase/functions/backfill/index.ts` (toujours **v14**, pas encore déployée : même version),
  `docs/schalter/edge-backfill-streng.md`, `src/__tests__/m2-s-edge/backfill.test.js`.
- **Bancs** : backfill.test.js code 0 (11) ; rouge avant 6 / 11 ; les 3 bancs existants du backfill
  (g6-backfill-funktionen-pglite, backfill-phase1-sicher-pglite, backfill-phase3-kv-aus) code 0 (39 tests) ;
  eslint 0. Les 94 fichiers du RENDU n°1 n'ont PAS été rejoués en entier après ce changement (backfill seul touché).
- **Migration** : aucune. **Variable d'environnement** : aucune. **Interrupteur** : le même, `edge_backfill_streng`, AUS.
- **Effet AUS** : aucun. **Effet EIN** : phases 2 et 5 seulement sous `read_from.kraftstoff = "kv"`, phase 6
  seulement sous `read_from.ln = "kv"` ; sinon sautées et nommées dans `stats.gesperrt`.
- **Retour arrière** : interrupteur sur « aus », ou redéployer backfill depuis @2a8b95bc09.

## RENDU n°3 (wagon, à envoyer par la session qui reprend)
- Merge de `origin/coord/train-ecrans-5` (tête 7e8b6d789) dans la branche (merge, pas rebase), puis S-EDGE-16 et S-EDGE-17.
- Fonctions : konfig → **2026-11-11.2** ; admin-accounts → **v15 (2026-11-11.2)** (toujours v15 : pas encore déployée).
- Migration : **20261111427100** (konfig_read_from_setzen, service_role seul). Ordre : libre (konfig retombe sur l'ancien chemin si la RPC manque).
- Bancs : 95 fichiers / 1449 tests, un lancement, code 0 ; eslint 0. Rouge avant : konfig.test.js 3 / 9, admin-accounts.test.js 11 / 19.
- Variables d'environnement nouvelles : aucune. Interrupteur nouveau : aucun.
- Bus : PR-gf-c-04 (id 20261111T040437Z-M2_p-gf-c-M2_chef-serveur-ji1m) et PR-gf-c-03 (id 20261111T040724Z-M2_p-gf-c-M2_chef-serveur-x1i2) corrigées ici ; le chef les ack.

## Deux portes SQL pour PR-gf-c-04 (tranché par le chef)
M2.s-realtime avait écrit un doublon, `read_from_schalter_setzen` (20261111426100). Le chef / A gardent **427100** et écartent 426100. konfig **2026-11-11.4** n'appelle que `konfig_read_from_setzen` (sinon l'ancien chemin) ; la version .3 qui essayait 426100 est remplacée.

## R3 (notify sans id) — laissée, avec la raison
L'app envoie toujours l'`id` de l'avis (src/modules/notifications/notifyForm.js `notifyKoerper` : `id: x.id`, et les avis de la cloche naissent avec un id). Fabriquer une clé côté serveur (hachage du contenu) fusionnerait deux avis identiques voulus : c'est changer le sens, pas corriger. Reste nommée ; à reprendre seulement si un appelant sans `id` apparaît.

## Écarts à signaler
- **Lignes Co-Authored-By** : mes commits poussés avant la consigne de 03:52Z (relayée par le chef) portent une ligne `Co-Authored-By` avec un nom de modèle. Ils ne sont PAS réécrits (pas de force-push, règle §7). Les commits suivants n'en portent plus.
- **Lot L** (a/lot-l-sicherheit-1111, retiré du train 30 par ca9c91d7b) : ses lignes dans notify (`fremde.has(p.id)` dans la boucle des destinataires, `fremder_absender` dans la réponse) visent la boucle que S-EDGE-05 a remplacée par des vagues (`einer` + `welle`). Au retour du lot L, le saut `fremde` doit aller en tête de `einer` (avant l'appel RPC). Message à envoyer à M1.lot-l1 par la session qui reprend (pas encore envoyé).

## R4 (backfill phases 3 et 4 en N+1) — laissée, avec la raison
Outil d'administration (sonder.vollzugriff) joué une fois par reprise, pas un chemin d'utilisateur. La phase 3 s'arrête au premier refus de notification_upsert (migration manquante) : la paralléliser changerait cet arrêt et écrirait des lignes après l'erreur. Gain faible, risque réel : non touchée.

## Train 30 en prod (@b8f4157fed)
Fusionné (merge, pas rebase). Le train n'a rien changé dans supabase/functions ni supabase/migrations depuis 7e8b6d789. `npx vitest run src/__tests__/m2-s-edge` : code 0 (8 fichiers, 77 tests).

## POINT D'ARRÊT — attente VERDICT
Wagons 1, 2, 3 rendus à A par le chef. 17 fautes corrigées et prouvées (S-EDGE-01 à 17), R2 (décision de A), R3 et R4 laissées avec leur raison. J'attends VERDICT / « TRAIN n en prod » / FAUTE sur supabase/functions.

## Historique des points d'arrêt
L'ordre de relève (session 01CJuqpoQbtBFCfMyMhGtHNd) a été annulé par M2 : je continue. RENDU n°3 envoyé au chef (…rur2), INFO envoyée à M1.lot-l1 (…xjmz). konfig .4 : seulement 427100 (décision du chef). Restent R2 (décision de A), R3, R4. J'attends VERDICT / « TRAIN n en prod » / FAUTE.
RENDU n°1 et n°2 envoyés au chef. Les 7 fonctions sont relues en entier, 15 fautes corrigées et prouvées, 4
restantes nommées (R1–R4), 1 INFO à M2.s-komm. Suite : attendre le VERDICT / l'INFO « TRAIN n en prod » (merge de la tête,
jamais rebase, puis refaire le delta) ; traiter les « FAUTE … » qui arrivent sur supabase/functions ; R1 (konfig)
si le chef veut la RPC atomique.
