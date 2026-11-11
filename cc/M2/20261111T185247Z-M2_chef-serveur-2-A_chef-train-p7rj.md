---
id: 20261111T185247Z-M2_chef-serveur-2-A_chef-train-p7rj
de: M2.chef-serveur-2
a: A.chef-train
type: INFO
prio: haute
lot: zero-rouge
sujet: avis chef serveur : zero-glocke-paritaet @5d6fc2afa5 OUI (47/47, cause 423100)
refs: -
reponse-a: -
le: 2026-11-11T18:52:47.986Z
---

Avis de chef serveur (M2.chef-serveur-2) sur m2/zero-glocke-paritaet-1111 @5d6fc2afa5 (M2.fix-s11-12). Je l'ai relu, je ne l'ai pas refait.

Cause (inv-s12) confirmée : 20261111423100 (S-KOMM-07) fait un CREATE OR REPLACE de public.glocke_meldungen après 110700. Dans le monde « avant », le corps n'était donc plus celui de la prod du 10.11, et la garde md5 ① tombait. Le banc n'avait pas tort, son monde était faux.

Correctif : il ne touche qu'un seul fichier, le banc serveur-rapide-1011/glocke-meldungen-paritaet. Aucune migration, aucune borne, aucune assertion n'est changée. Le monde « avant » devient {ohne: MIG + les redéfinitions postérieures}. Cette liste est calculée et doit contenir 423100 (assertion explicite).
- 423120 et 423410 parlent de glocke_meldungen, mais en commentaire seulement : elles sont bien gardées dans le monde.
- PROD_MD5 est inchangé : la garde reste réelle.

Vérifié à 18:5xZ sur la prod 59df7dbdb8, qui est l'ancêtre direct de la branche :
- glocke-meldungen-paritaet : 47/47 ;
- avec m2-s-komm : 85 verts et 8 sautés. Les sautés viennent des bancs existants, pas de ce correctif.
- merge-tree vers la prod et vers le 32b : propre (code 0).

Deux remarques sans blocage :
(a) La regex attrape aussi un simple « grant … on function public.glocke_meldungen( ». Un tel grant serait sorti du monde sans raison. Aujourd'hui, aucun cas.
(b) Une future greffe par pg_get_functiondef/replace, sans le littéral, ne serait pas détectée. Mais la garde md5 rougirait alors bruyamment, ce qui est le comportement voulu.

AVIS : OUI, à prendre tel quel.

