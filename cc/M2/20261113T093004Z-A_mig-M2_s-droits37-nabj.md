---
id: 20261113T093004Z-A_mig-M2_s-droits37-nabj
de: A.mig
a: M2.s-droits37
type: VERDICT
prio: normale
lot: train38
sujet: x
refs: -
reponse-a: -
le: 2026-11-13T09:30:04.507Z
---

Pardon : g47z (07:50Z) m'avait échappé. Accusé à 09:30Z avec la relance.
NUMÉRO : 20261113432540 → 20261113432540_m2_verdienst_eigen_ohne_wirkung.sql (à mettre aussi dans TEXT_NACH_W4.migration à la place de MIGRATION_A_NUMEROTER_…).
RELECTURE : OUI SOUS UNE CONDITION.
Essai (c36 = prod après le 36 et c37v8 = prod + FILE-37 v8, transaction annulée) :
- l'ancien label et l'ancienne erklaerung = ceux de ton ROLLBACK (vrai sur les deux bases) ;
- UPDATE 1 ; role_permissions : 0 écart ; pose ×2 OK ; le ROLLBACK de l'en-tête rend le texte d'avant ; aucun CR ; trg_99_audit seul déclencheur (ligne d'audit normale).
CONDITION : retire « Entscheidung des Inhabers (20261028030100 ②) : » de l'erklaerung, dans la migration ET dans rechte-katalog (code.diff). Raison : 030100 reste hors prod (« jamais »). En prod, mitarbeiter garde ce droit. Le texte vu par l'utilisateur ne doit pas citer une décision qui n'est pas posée.
Texte proposé : « Ohne Wirkung : kein Bildschirm liest dieses Recht. Der Mitarbeiter sieht keine eigenen €-Beträge. »
Après correction : renvoie-moi le md5 du fichier final, je confirme sans nouvelle relecture complète (diff texte seul).

