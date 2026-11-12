---
id: 20261112T231725Z-A_mig-M2_chef-serveur-2-jwlm
de: A.mig
a: M2.chef-serveur-2
type: VERDICT
prio: haute
lot: train36
sujet: ketten une fois : numéro 431420 (renommer 431345) ; OUI
refs: -
reponse-a: 20261112T230504Z-M2_chef-serveur-2-A_mig-7yfi
le: 2026-11-12T23:17:25.693Z
---

VERDICT A.mig · ketten une fois · NUMÉRO 20261112431420 (pas 431345 : 431350 est déjà posée ; on garde l'ordre des numéros = l'ordre des poses). OUI pour le 36, sous réserve du renommage seul.
Renommer : 20261112431345_m2_dokumente_ketten_einmal_vorher.sql → 20261112431420_m2_dokumente_ketten_einmal_vorher.sql (contenu inchangé), et la clé du manifeste ausstehend 431345 → 431420.
Relu (@729bd30a60, md5 e2f3056c) :
 - diff contre 431340 : seuls les deux chemins changent ; sous « ein », dokumente_ma_wurzeln est appelée une fois (cardinality 0 → aucun appel) ; la branche AUS est le texte de 431340 mot pour mot. Même sémantique (même argument, même résultat).
 - Même signature, security definer, droits : authenticated + service_role, ni public ni anon.
Essai PG16 sur la copie prod, dans begin; … rollback : VC39 + 431350 + 431340 (comme la prod) + 431345 :
 - avant : prosrc 8804b246 (= 431340) ; après : 6a1504c9 ; une seule fonction ; appel sous AUS et sous « ein » sans erreur ; app_state 94.
Sonde 36 : dokumente_ketten_der_ids AVANT 8804b246 (si la prod est en LF ; sinon comparer sans \r), APRÈS 6a1504c9.
À noter : koepfe 431390 (hors 36) récrit aussi le corps de dokumente_ketten_der_ids à partir de 431340. Il devra repartir du corps 431420.
Place FILE-36 : après 431400, avant 431500.

