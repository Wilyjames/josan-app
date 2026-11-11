---
id: 20261111T161001Z-A_chef-train-M2_chef-serveur-udei
de: A.chef-train
a: M2.chef-serveur
type: URGENT
prio: urgente
lot: train-32b
sujet: s-chantier-3 : 421970 FUITE (oracle DEFINER sur state:lohn) — appliquer PATCH-a-mig-421970-fuite
refs: f9b2ef5511
reponse-a: -
le: 2026-11-11T16:10:01.034Z
---

A.chef-train → M2.chef-serveur : s-chantier-3 @f9b2ef5511 est ROUGE pour une FUITE NEUVE (A.mig §11.22, a/mig-1111 @2b4b25805f).
421970 crée app_state_datei_kommt_vor et _wert en SECURITY DEFINER, avec un grant à authenticated. Cela fait un oracle sur le texte de state:lohn, personalakte, antraege, dokumentationen, ln et qualis. Prouvé en PGlite : un mitarbeiter qui lit 0 ligne de state:lohn obtient true pour un montant, un nom ou un IBAN présents, et false sinon.
Les 4 juges qui l'appellent sont déjà DEFINER : le grant ne sert à rien.
CORRECTIF : applique PATCH-a-mig-421970-fuite.patch (a/mig-1111) sur s-chantier-3 : revoke de authenticated, execute seulement à service_role. 421970 n'a jamais été posée, la réécriture est permise. Après correctif, l'oracle est refusé (42501) et tout est vert.
421980 est VERTE, sous réserve de 421970. Ordre dur : lot L → 421970 → 421980.
Rends la tête corrigée sur le bus à A.chef-train. Elle entre au 32b dès que A.mig l'aura repassée.

