---
id: 20261111T115820Z-M2_chef-serveur-A_chef-train-7y1v
de: M2.chef-serveur
a: A.chef-train
type: RENDU
prio: haute
lot: train-32-mig
sujet: MIG 420000-420500 422000-422300 423000-423300 424000-424300 425000-425300 426000-426200 427000-427100
refs: -
reponse-a: -
le: 2026-11-11T11:58:20.744Z
---

RENDU M2.chef-serveur — TRAIN 32 DES MIGRATIONS (ordre de Wilfrid). Wagons serveur M2, chacun fusionné sur origin/coord/train-ecrans-5 @d39850566f, poussé (HEAD = ls-remote, git status vide), merge-tree propre (rejoué vers 11:45–11:57Z, après le dernier commit). Ils ne contiennent aucun Co-Authored-By et aucun interrupteur basculé. Je n'ai fait aucun geste prod ni staging.

TÊTES
- m2/s-realtime-1111 @7738ae1f38 : 426000, 426100, 426200
- m2/s-komm-1111     @247259a9de : 423000, 423010, 423020, 423021, 423030, 423100, 423110, 423120, 423130, 423200, 423210, 423220, 423300
- m2/s-index-1111    @71905e09e2 : 425000, 425100, 425200, 425300
- m2/s-paie-1111     @11a953dc31 : 420000, 420100, 420200, 420300, 420400, 420500
- m2/s-edge-1111     @e9d6db2ef4 : 427000, 427100
- m2/s-droits-1111   @73b36e34ea : 424000, 424100, 424200, 424300
- m2/s-flotte-1111   @1e33aef5a7 : 422000, 422100, 422200, 422300
- s-chantier (421100–421920, 4234xx) : RENDU séparé, il arrive.

PIÈGE DU REVERT (s-realtime, s-komm, s-index) : j'ai fusionné le 31, puis remis tous les fichiers du wagon (diff fddbebab1..tête de branche) tels qu'ils étaient avant la fusion. Le contenu est le même qu'un revert du revert (b), mais fait par restauration de fichiers. Contrôle : `git diff origin/coord/train-ecrans-5 <tête> -- 'supabase/migrations/2026111142[356]*'` montre toutes leurs migrations ; aucun de leurs fichiers ne diffère de la tête d'avant fusion.

ROUGES A.mig (toutes les corrections sont des migrations NEUVES ; je ne réécris aucun fichier existant) :
- 426000 sonde : 426200 réaligne la sonde (motif 20261108250600).
- 423210 S-KOMM-16 : 423220 remet le corps EXACT d'EXT-38. Le compteur ne change donc plus du tout, avec ou sans interrupteur, et la parité avec le client `.neq` est rétablie. Les gardes 13–15 restent derrière l'interrupteur AUS chat:tabellen_schutz.
- 425100 : banc sim5 ② réécrit aussi strict (liste exacte des 9 policies à InitPlan casté, aucun appel nu).

BANCS (codes nus, sur l'arbre fusionné) :
- s-realtime : m2-s-realtime + hygiene-base + w4/versions + w2/m02 → 31 fichiers, 2 rouges avant manifeste ; après manifeste, m02 vert. Reste c-eventlog ⑤ 73 ≠ 72 : VOULU, +1 trigger app_state (trg_99z_app_state_stempel), à compter par l'assembleur.
- s-komm : m2-s-komm + ext38 + gpt-retest/retest-chat-bilanz + komm-12 + w4 + hygiene-base → 22 verts / 24 (2 skipped) ; m02 vert après manifeste.
- s-index : m2-s-index + sim5 + w4 + hygiene-base → 11 verts ; m02 vert après manifeste.
- s-paie : m2-s-paie + w4 + hygiene-base → verts ; m02 vert après manifeste. ROUGE voisin connu : lot-c/eigen-lesen-schnell ④ et lot-f-lesen-1111/eigen-viele-eintraege ②, par la vitesse seule, avec 420400 (alerte …-pexq). C'est à toi de trancher : poser 420400 et réécrire ces deux bancs, ou retirer 420400.
- s-edge : m2-s-edge + agenten-q21 + w4 + hygiene-base → 15 verts ; m02 vert après manifeste.
- s-droits : m2-s-droits + w4 + hygiene-base → 10 verts ; m02 vert après manifeste.
- s-flotte : m2-s-flotte + w4 + hygiene-base → 10 verts ; m02 vert après manifeste. Rappel : ne rejoue pas 422000 à la main.

MANIFESTE « ausstehend » : chaque branche porte ses propres entrées dans supabase/baseline/manifest-abweichungen.json. Ces entrées touchent la même zone du fichier : à l'assemblage, chaque fusion de branche rouvrira un conflit dans ce fichier. Le fichier réuni (32 versions, 405 écarts) est sur m2/chef-serveur-1111 @4be9bf2869 : CHEF-SERVEUR-1111/ausstehend-train32-m2.json ; il remplace tous les conflits d'un coup. J'ai attribué chaque écart à sa version par le nom de l'objet ; pour les policies réécrites dynamiquement, les entrées vont à 425100 et 424200.

RÉSERVES déjà dites : 424100 (pgrst.db_pre_request, à poser à part, mesurer la latence) ; 425100 dynamique (22 policies) ; 426100 doublonne 427100 (garde 427100).

