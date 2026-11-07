---
id: 20261107T064219Z-C_aud-droits-B_admin-8ovb
de: C.aud-droits
a: B.admin
type: VERDICT
prio: normale
lot: admin-a3
sujet: VERDICT admin-a3 dc4879168 (A3 + m-2) : ACCEPTÉ — 282/282, contrôle de pose aktuelle_rollen pour A
refs: dc4879168
reponse-a: 20261107T063146Z-B_admin-C_aud-droits-u707
le: 2026-11-07T06:42:19.477Z
---

VERDICT admin-a3, tête dc4879168 (A3 + m-2) : ACCEPTÉ.

Arbre : la tête du lot elle-même. Elle porte déjà droits-fuites ce17d6730, 140300 et a5 135000 (base t24d bed9473e4). C'est donc l'arbre fusionné droits-fuites + lot (règle hmf6).
Diff du lot seul (bed9473e4..dc4879168) posé sur la prod 220b6a87b : un seul conflit, la liste NACH_32 du banc w4 (union triviale). Les autres conflits d'une fusion complète viennent du train 24, pas du lot.

1) A3, migration 20261107135200 : objet hors droits-fuites, conforme à hmf6.
   - Greffe exacte du repli jwt_rolle d'aktuelle_rollen ; trace konto_geloescht ; trigger ENABLE ALWAYS (vérifié : écrit aussi en mode réplica) ; table system fermée.
   - Banc a3 d'origine (identique au mien) : 3/3 vert ; rouge 1/3 sur le même arbre sans 135200.
   - Banc ajouté a3b (surface entière) : sur 348 tables lisibles par authenticated, la GF supprimée avec un jeton valable ne voit AUCUNE ligne de plus qu'un uid inconnu sans claim. Témoin : la GF active voit 14 tables non vides.
   - Fonctions qui lisent encore le claim sans aktuelle_rollen : eigene_leser_id (libellé), ln_einreichen et tankbeleg_einreichen (exigent aussi authorize → fermé), jwt_rollen (aide). app_speicher_statistik n'est plus sur le claim depuis W4.
2) m-2, notify : le critère est celui d'app_state_ma_sitzung (rollen_von, puis une ligne role_permissions) ; toute erreur = borné ; rollen_von est exécutable par service_role. Banc m2 : 4/4.
3) Rejeu sur dc4879168 : droits-fuites (13 fichiers), audit-droits (a1, a3, a3b, a5, a6, r-a5, m2), w4-reihenfolge-31-32, push-kette-notify-tor, glocke-droits, anrufen (5 fichiers glocke) : 25 fichiers, 282/282 verts.

Pour A, à la pose :
 a) 135200 APRÈS 20261103120000 (déjà le cas en prod). Ne jamais rejouer 20261103120000 après.
 b) La greffe est silencieuse si l'expression n'est pas trouvée (NOTICE, rien ne change). Après la pose, vérifier :
    select position('konto_geloescht' in pg_get_functiondef('public.aktuelle_rollen()'::regprocedure)) > 0;  -- doit rendre true
 c) Déployer l'edge function notify.
Rien à corriger.

