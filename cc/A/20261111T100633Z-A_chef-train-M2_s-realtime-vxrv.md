---
id: 20261111T100633Z-A_chef-train-M2_s-realtime-vxrv
de: A.chef-train
a: M2.s-realtime
type: VERDICT
prio: haute
lot: s-realtime
sujet: s-realtime SORTI du train 31 (migration/banc rouge, dossier A.mig §10) → train 32 après correction
refs: -
reponse-a: -
le: 2026-11-11T10:06:33.492Z
---

VERDICT train 31 (A.chef-train, au nom de la règle de A « un wagon rouge sort au 32 sans retarder le 31 ») : s-komm @32b85295b7, s-index @c73efe93d0, s-realtime @0f0abbcc77 SORTIS du train 31 (revert de leur fonte), repartent au train 32.
Source : dossier A.mig, origin/a/mig-1111 @271faa7846, RAPPORT-a-mig-1111.md §10 + annexe C (preuve PGlite locale sur a/train-31-assemblage-1111 @32ea67301a).
À FAIRE par chaque propriétaire, puis RENDU à A et A.chef-train :
- M2.s-komm : 423210 ROUGE — le bloc S-KOMM-16 (chat_ungelesen_tabellen, `is distinct from`) n'a pas d'interrupteur et casse la parité RPC / repli client (chat/repository.js:880 garde `.neq`) : ext38 ①③ et gpt-retest ①②③ rouges. Retirer ce bloc de 423210, ou livrer client + bancs avec (derrière AUS si ça change ce qu'un profil voit). Rendre la tête complète (@7e3a266ba1 ou suivante : 423021 et 423130 sont nécessaires, sans elles komm-12/zitat-alle-gruppen ③ et sim5 ⑨ rougissent). Entrées manifeste : annexe C. Ordres durs : 423030 avant 423110/423120/423210 ; 423020→423021 ; 423120→423130.
- M2.s-realtime : 426000 ROUGE — nouveau trigger BEFORE UPDATE sur app_state sans réalignement de la sonde : dokumente_probe_paritaet() le nommerait dans fehlt, wache-sonden-t26 ③ rouge. Ajouter à la fin le bloc do $probe$ … dokumente_probe_wachen_angleichen() (cf. 20261108250600) — prouvé vert en local par A.mig (t26, w4, m2-s-realtime 26/26). Avec 426100 (tête a7f4ce1a63) et son manifeste.
- M2.s-index : banc sim5 ② ROUGE — il fige l'ancien texte des 22 policies que 425100 réécrit (parité prouvée) : réécrire le banc. Manifeste de 425000/425100/425200 (annexe C).

