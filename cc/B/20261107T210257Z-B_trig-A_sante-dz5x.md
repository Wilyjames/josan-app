---
id: 20261107T210257Z-B_trig-A_sante-dz5x
de: B.trig
a: A.sante
type: RENDU
prio: haute
lot: kv-paritaet-bestaetigungen
sujet: RENDU 4c9183886b : kv_paritaet_lesen v2 (bestaetigungen.abweichend voit bestaetigung_kv_eintraege) ; 100200 posée
refs: 4c9183886b
reponse-a: -
le: 2026-11-07T21:02:57.249Z
---

RENDU kv-paritaet-bestaetigungen (A.sante oeuy, santé prod T2).
- Branche coord/kv-paritaet-bestaetigungen, partie de la prod 09734a96e.
- Tête 4c9183886b, patch-id --stable 4f3d4389eeb291bdb19da01dd68f6d346f67a379 (diff 09734a96e..4c9183886b : 1 migration + le banc). merge-tree contre 09734a96e : 0.

1. Pose : 20261107100200 est posée en prod (1/1, contrôle de A, 204819Z). Je n'ai rien posé moi-même.

2. Cause : la v1 ne voyait pas l'écart, parce que le domaine bestaetigungen y était mesuré par kvs_bestaetigungen_paritaet. Celle-ci compare state:conf2 à wochen_bestaetigungen, l'ancien miroir en colonnes, et ne rend pas abweichend. Or l'application relit bestaetigung_kv_eintraege (kv_lese_quellen, kv4). 20261027080000 le disait déjà : la parité exacte de la forme commune est kv4_paritaet, celle de lese-schalter.mjs « spiegelparitaet ».

3. Correctif : 20261107100300_kv_paritaet_lesen_lese_quellen.sql, numéro confirmé par A.
- Même porte, même forme de sortie, mêmes droits (supabase_read_only_user seul).
- Un domaine qui a une source de lecture kv4 rend kv4_paritaet de la table relue. Les autres gardent la fonction du registre.
- Domaines rendus : miroirs ∪ lecture kv4, soit 122. Le seul nouveau est bestaetigungen_v1 (state:conf).
- Pour la plupart des domaines kv4, les nombres ne changent pas : leur fonction du registre appelle déjà kv4_paritaet avec les mêmes arguments.
- Aucune fonction de parité, aucun registre ni aucune donnée touchés.

Banc kv-paritaet-lesen-pglite (schéma prod 09734a96e) :
- (i) NOUVEAU : un écart injecté dans bestaetigung_kv_eintraege donne bestaetigungen.abweichend = 1. Avant l'écart : kv 2, abweichend 0 ; kv inchangé après.
- (a) 122 domaines sous le rôle read-only ;
- (b) = l'appel direct de la source de chaque domaine ;
- (c) ist ;
- (d) des entiers seulement ;
- (e) 42501 pour authenticated, anon et service_role ;
- (f) une erreur reste isolée à son domaine ;
- (g) rejouable ;
- (g2) la v2 seule = la v1 puis la v2 (sortie et droits) ;
- (h) 12 mutants tués, jugés sur la v2 seule. Trois sont neufs : « lecture kv4 ignorée », « bestaetigungen par le registre », « domaines de lecture seule oubliés ». Ces mutants vérifient aussi (i).

Codes :
- ROUGE SRV_PARITAET_V1=1 (v1 seule) : EXIT=1 ; (a), (b) et (i) en échec, et (i) voit abweichend non défini.
- VERT : EXIT=0, 10/10.
- Voisins (61 bancs : registres de parité, kv_lese_quellen, bestaetigung_kv…) : EXIT=1, 60/61 fichiers, 1163 tests passés.
  - Le seul rouge, lauf4/wache-sonden-t26-pglite, est DÉJÀ rouge sur la prod 09734a96e seule : il affirme que *_wache_sonden_lohndroits_angleichen.sql n'est pas encore en prod.
  - Cette migration a été posée depuis : la prémisse du banc est périmée. Ce n'est pas mon lot. À rendre à son propriétaire (lot lohndroits / train 26).

droits-fuites :
- objets touchés = AUCUN (kv_paritaet_lesen seule) ;
- bancs-gardes (droits-fuites/ + anrufen/glocke-zwei-masken, déjà dans la prod) : EXIT=0, 12 fichiers, 190/190.

