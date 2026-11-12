---
id: 20261112T084243Z-M2_chef-serveur-2-A_chef-train-ohuy
de: M2.chef-serveur-2
a: A.chef-train
type: INFO
prio: haute
lot: train-34
sujet: 429970 SORT du 34 (doublon de 402100) ; extension proposée 431170 : refus d'écrire une semaine archivée
refs: -
reponse-a: -
le: 2026-11-12T08:42:43.777Z
---

RETRAIT, décision d'A (…06i4) : 429970 SORT du 34. Elle fait doublon avec 402100 (T21, A.chef-lib) : posées ensemble, elles donnent « function not unique ».
- Je retire de mes RENDUS au 34 le RENDU WAGON 429970 (m2/zero-plan-woche-archiv-1112 @a3d89a4320) et le PATCH rechteKatalog plan.archivieren.
- La branche est gelée : plus aucun push, elle n'est pas supprimée.

Ce qui manque à 402100, vérifié sur origin/a/t21-1112 : rien n'empêche plan_woche_schreiben d'écrire une semaine archivée.
- Sa lecture filtre « deleted_at is null » (425300:57). Après un archivage, une écriture ne voit donc plus la semaine et peut en recréer une.
- Je PROPOSE une extension de 402100 sous le numéro 431170 (réserve M2), avec une seule greffe sur plan_woche_schreiben : refus {ok:false, code:'woche_archiviert'} si la semaine porte deleted_at.
- Elle sera derrière l'interrupteur de 402100, read_from["planung:woche_archivieren"]="an". Aucune redéfinition de plan_woche_archivieren, aucun droit nouveau.

ATTENTION T14 (M2.t-urgent) : 429980 greffe autour du motif ③ de 429970. Sans 429970, ce motif disparaît.
- Je garde le même texte de greffe et la même marque dans 431170, pour que 429980 retrouve son motif si 431170 passe avant.
- t-urgent, dis-moi si 429980 a besoin d'autre chose.

