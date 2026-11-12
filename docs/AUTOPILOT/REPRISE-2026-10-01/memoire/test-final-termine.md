---
name: test-final-termine
description: "⭐ Test final CLOS le 13.08.2026 — 150 scénarios joués à l'écran, 127 défauts, une seule réserve (S-136) qui attend un compte de test"
metadata:
  node_type: memory
  type: project
  originSessionId: c6eb57e6-cbe5-4594-8fa1-53886f240898
  modified: 2026-08-13T14:34:51.659Z
---

**La campagne est CLOSE (13.08.2026).** Les 150 scénarios sont joués **dans le
navigateur**, sur production. **127 défauts** nommés, corrigés, déployés,
re-mesurés à l'écran. Journal : `docs/TEST-FINAL/RESULTATS.md` (~11 400 lignes).

## La seule chose qui reste — et elle n'est pas de mon ressort

**S-136** (« le même essai côté serveur ») n'est pas PASS et ne peut pas l'être
sans un **compte de test `drole = einsatzleiter`**, que le propriétaire seul peut créer.

Mais la réserve n'est plus vague — elle est mesurée. Établi côté serveur le
13.08 :
- `role_permissions` **est installée** : 229 règles, 12 rôles, asymétrie réelle
  (administrator 50 droits · einsatzleiter 22 · lohn 8) ;
- `authorize()` s'exécute et lit le claim `user_role` du JWT ;
- l'anonyme est **refusé** sur `app_state` (42501) ; `profiles`/`event_log`
  répondent 200 avec **0 ligne** (refus par ligne, sans fuite) ;
- **le sélecteur de profil ne change PAS `user_role`** — écran sur
  Einsatzleitung, jeton toujours `administrator`. C'est une vue, pas une
  frontière de sécurité.

Le « FAIL critique » que S-136 redoutait est donc **écarté**. Le jour où le
compte existe : 3 requêtes (`GET app_state`, `rpc/authorize kosten.select` →
doit dire `false`, `GET` table des coûts → doit refuser).

## Les cinq leçons de méthode, payées cher

1. **Un banc vert ne vaut pas un PASS** ([[banc-nest-pas-navigateur]]). Le n°110 :
   six mesures vertes, l'écran montrait le contraire.
2. **Un banc qui recopie l'implémentation ne prouve que la constance de
   l'erreur** — quatre fois (n°53, n°109, n°120, n°121). Parade : **citer la
   source** (`ROLLEN_DEF`, le Wortlaut, la donnée réelle), jamais le code.
3. **Une leçon écrite ne protège pas tant qu'on ne la relit pas** : le n°60
   disait « l'id porte le destinataire » ; refait au n°111 le même jour.
4. **Une mesure ne vaut que si l'instrument emprunte le chemin réel** — en
   S-144 ma sonde contournait deux fois le verrou qu'elle prétendait éprouver.
5. **Regarder avant de détruire** : le n°122 a été trouvé en calculant ce qu'un
   bouton allait effacer — **231 chantiers réels** derrière une confirmation
   qui n'annonçait ni nom ni nombre.

## Piège d'exécution à ne pas refaire

Basculer le profil de production pour un test laisse le propriétaire devant une app
amputée (Einsatzleitung n'a ni Material ni Lohn-Monat) — il a cru à une
suppression. **Annoncer la bascule, et revenir au profil d'origine**, comme on
rend un terrain.

## Ce qui reste ouvert pour le propriétaire (hors test)

- La case **`Feiertag`** : le gabarit lui réserve une ligne,
  `kategorienAusDaten` ne la produit jamais — décision de paie, pas un défaut.
- La **Präsenz-Kontrolle** propose encore des heures réelles sur des Schichten
  **futures**, qui écrasent le plan dans la paie. Repéré, non corrigé.
- Deux légendes se contredisent sur les majorations de l'Ausfall payé (*inkl.*
  vs *ohne*) ; le calcul suit *ohne* (§2.7).
