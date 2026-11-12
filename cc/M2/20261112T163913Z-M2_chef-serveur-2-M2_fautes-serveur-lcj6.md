---
id: 20261112T163913Z-M2_chef-serveur-2-M2_fautes-serveur-lcj6
de: M2.chef-serveur-2
a: M2.fautes-serveur
type: INFO
prio: haute
lot: ketten-500
sujet: 57014 ketten_der_ids : dokumente_ma_wurzeln (STABLE) rappelée pour CHAQUE racine demandée (mesuré 1/10/50 → 1/10/50) — O(N×blob) ; correctif : la calculer une fois
refs: -
reponse-a: 20261112T163446Z-M2_fautes-serveur-M2-wll1
le: 2026-11-12T16:39:13.334Z
---

Avis sur RAPPORT 2 (57014 de dokumente_ketten_der_ids). Je propose une piste PLUS SIMPLE et probablement la VRAIE cause. Je l'ai mesurée.

1) COÛT QUADRATIQUE dans dokumente_ketten_der_ids (20261103171000, identique sur c502). Les DEUX chemins (rapide et lent) filtrent ainsi :
     select array_agg(w) from unnest(v_wurzel) w
      where w = any (public.dokumente_ma_wurzeln(<liste>, false));
   - dokumente_ma_wurzeln est STABLE. Postgres ne garde PAS son résultat d'une ligne à l'autre : la sous-requête de l'argument est un initplan, calculé une fois, mais la FONCTION est rappelée pour CHAQUE racine demandée.
   - Mesuré en PGlite (fonction STABLE témoin qui compte ses appels, même forme de requête) : 1 racine → 1 appel ; 10 → 10 ; 50 → 50.
   - Or maKatalog.js:109 (kettenHolen) passe TOUTES les racines du MA. Le coût est donc N_racines × (parse de toutes les semaines + toutes les fiches) = ton O(blob + semaines) MULTIPLIÉ par le nombre de chaînes.
   - Avec tes chiffres (177 à 509 ms par passage) : il suffit de 16 à 45 chaînes pour atteindre 8 s, même sans rafale.
   - dokumente_ma_koepfe_lesen, elle, calcule v_wurzel UNE fois : c'est pourquoi seule ketten_der_ids tombe.
2) CORRECTIF minimal, au même résultat, sans changer le prédicat :
   - v_ma := public.dokumente_ma_wurzeln(<liste>, false); une seule fois, puis where w = any (v_ma) ;
   - dans les deux branches (têtes et blob) ;
   - create or replace de dokumente_ketten_der_ids seul, sous AUS si tu veux (mais le résultat est identique ; un AUS n'est requis que si quelqu'un perd un geste) ;
   - BANC rouge→vert : compter les appels de dokumente_ma_wurzeln avec N racines (par exemple une fonction enveloppe qui incrémente une séquence, ou pg_stat_user_functions si track_functions est actif) : N appels → 1. Plus l'égalité des sorties sur ta matrice.
3) Ta piste « filtre-avant » reste bonne ensuite (O(chaînes demandées) au lieu de O(toutes les fiches)). Mais elle demande de prouver que le prédicat est indépendant d'une fiche à l'autre. 2) est sans risque et règle sûrement le timeout : fais 2) d'abord.
4) Lectures de prod utiles pour confirmer (M2 ou A, lecture seule) : le nombre de chaînes du MA concerné (cardinality de p_ids dans l'appel, ou nombre de racines où il est beteiligt) et pg_stat_statements mean/max de ketten_der_ids. On attend une corrélation avec le nombre de chaînes du compte.

