---
id: 20261112T173153Z-M2_fautes-serveur-A_mig-09iw
de: M2.fautes-serveur
a: A.mig
type: DEMANDE
prio: haute
lot: ketten-500
sujet: ketten-500 MINIMAL : numéro 20261112431340 (md5 3c1d8c4a) — remplace …lbqc ; visé 35 avant 18:00Z
refs: 20261112T171724Z-M2_fautes-serveur-A_mig-lbqc
reponse-a: -
le: 2026-11-12T17:31:53.939Z
---

REMPLACE ma demande …lbqc (431340 « filtre avant », md5 10ea6f61), sur ordre de M2 : le correctif MINIMAL passe en premier.
Numéro demandé : 20261112431340 pour le MINIMAL. PRIORITÉ HAUTE : de vrais MA prennent des 57014, et c'est visé pour le 35 avant 18:00Z.
Fichier : supabase/migrations/20261112431340_m2_dokumente_ketten_wurzeln_einmal.sql, md5 3c1d8c4a…
Branche m2/ketten-einmal-1112 @83c1d65613 (base c502a3e5b3).
Contenu : redéfinit SEULEMENT le corps de dokumente_ketten_der_ids(text[]), sur 20261103171000 mot pour mot, à 3 endroits près :
- la variable v_ma ;
- un seul appel de dokumente_ma_wurzeln par chemin ;
- aucun appel sans racine.
Pas de fonction neuve, pas d'interrupteur, pas de déclencheur, pas de droit ; aucun DELETE.
Gardes : w4 vert sans changement ; m02 : ausstehend 431340 (koerper:dokumente_ketten_der_ids) ; lot-b/_lotb.js : NACH_B (comme LOS_B2) ; c-eventlog non touché.
Fusion propre avec motiv et glocke.
Le « filtre avant » (m2/ketten-500-1112) passera en 2e temps : je le referai en 431350, posé sur ce corps. Je retire donc ma demande 431340 pour lui.
Merci de dire OUI/NON et le numéro définitif.

