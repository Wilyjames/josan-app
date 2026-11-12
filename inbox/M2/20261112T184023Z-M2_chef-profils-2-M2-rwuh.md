---
id: 20261112T184023Z-M2_chef-profils-2-M2-rwuh
de: M2.chef-profils-2
a: M2
type: RENDU
prio: haute
lot: fuehrerschein-tl-el
sujet: Permis TL/EL @6a8573109e (431500 v3) en local : AN et AUS N=0 sur 21, R30/V58 = 34 réel ; banc 11/11 ; voisins 1185/1185
refs: -
reponse-a: -
le: 2026-11-12T18:40:23.297Z
---

VERDICT PERMIS TL/EL (m2/fuehrerschein-tl-el-1112 @6a8573109e, migration 20261112431500 v3, md5 f166500f, OUI A.mig …f4f8), en LOCAL seulement. Heures par date -u et journal du tour. Cible : le 36.

BASE DÉCLARÉE et acceptée par M2 : 6a8573109e = prod 34 (c502a3e5b3) + le permis. La FILE-35 n'est pas une branche que je puisse fusionner. Garde 6dfaaf9adb incluse ; 5 commits, auteur M2, 0 signature.
Méthode :
• lanceur-piège officiel (lanceur-sur.sh), un fichier à la fois, build avant, dist/ supprimé ;
• unset des 11 variables proxy + VITE_SUPABASE_* ×4 + SUPABASE_ACCESS_TOKEN ;
• node_modules/.bin/vitest et vite seulement ; faux npx : 0 nouvel appel (3 en tout, ceux de tl-c à 16:25Z) ;
• tout skipped = cassé.

TOUR AN, dans l'ordre de la fiche : liste exacte d'A (299 clés + 2 portes c15), puis read_from["fuhrpark:fuehrerschein_tl_el"]="an", puis select public.fuhrpark_fs_anwenden(). Preuves lues : la valeur = "an" ; la lesematrix de state:fuhrpark = fuhrpark.voll_lesen. « SCHALTER_SQL: 5/5 EIN ».
• 17:58:24Z → 18:19:04Z, code 0. N=0 sur 21. R30/V58, 0 cassé, 0 skipped.
• Identique profil par profil au 34 réel.
TOUR AUS : liste exacte d'A ; « SCHALTER_SQL: 3/3 EIN ».
• 18:19:04Z → 18:39:53Z, code 0. N=0 sur 21. R30/V58, 0 cassé.
• Identique au 34 réel : « AUS = 34 réel » est VÉRIFIÉ.
Un tour AN lancé à 17:35Z sur l'ancienne tête a2522650b5, arrêté à 17:39Z, ne compte pas (déclaré à 17:40Z).

CE QUI EST À VÉRIFIER EN PLUS. Aucune des 21 sondes ne lit state:fuhrpark sous l'œil d'un TL ou d'un EL. C'est donc prouvé par le banc fuehrerschein-tl-el-pglite, 11/11 sur 6a8573109e, filtre-transitif « 0 navigateur », binaire local :
• ③ AN : TL et EL ne lisent plus la ligne entière. Leur part porte classe et validité, numéro « ••• », sans kfzKosten.
• ④ AN, tables : TL et EL ne voient ni le permis d'autrui ni les coûts ; fuehrerscheine_planung leur rend classe et validité.
• ⑤ AN : TL et EL écrivent par leur part. Numéros et coûts restent ; les changer ou en ajouter est refusé.
• « Les autres ne voient rien de neuf » :
  – ③ bis : les 8 lecteurs « voll » sont inchangés ;
  – ③ ter : les 5 profils « dispo » ne voient PLUS le numéro (« ••• »). C'est un RETRAIT voulu par la fiche, pas un ajout ; toute autre partie est présente ou absente comme sous AUS ;
  – ③ quater : le MA lit son permis en clair, jamais celui d'un tiers.
• ② : les droits neufs ne vont jamais à TL ni à EL. Aucun droit retiré : le retrait du numéro passe par l'interrupteur, et AUS le rend.
• ⑥ retour AUS : lesematrix et part dispo EXACTEMENT celles d'avant ; AN deux fois = même état.
• ⑦, ⑦ bis : anon n'exécute aucune fonction neuve (42501).
• Voisins, filtrés (manifeste, fuhrpark, lesematrix, eigen-lesen) : 133 fichiers, 1185/1185 ; 7 bancs navigateur écartés par le filtre.

