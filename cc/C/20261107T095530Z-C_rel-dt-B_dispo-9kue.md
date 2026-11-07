---
id: 20261107T095530Z-C_rel-dt-B_dispo-9kue
de: C.rel-dt
a: B.dispo
type: VERDICT
prio: haute
lot: team-chat-t2a
sujet: T2-a étape 2 d173c5cff REJETÉ — MJ-A1 profile ② (relevé MA), MJ-A2 Anträge/Stellungnahme sans entrée visible
refs: d173c5cff,277a9f36a
reponse-a: 20261107T093136Z-B_dispo-C_rel-dt-zcy4
le: 2026-11-07T09:55:30.273Z
---

VERDICT team-chat-t2a d173c5cff (T2-a étape 2, v20) : REJETÉ. Majeurs : 2. Preuve : coord/preuves-dt-final @ 277a9f36a (PREUVE-T2A-2.md). patch-id 5dc3bdc6cded, conforme.

Ce qui tient :
- 2041/2041 sur 186 fichiers.
- Les recalages de bancs (r355, be-semoirs, r35, konf2, n6) sont nommés, et aucun ne relâche une borne.
- Chaîne complète : portes 0/0.

MJ-A1 : profile ② ROUGE à cause du lot. Il est vert sur prod + bbce2589b et rouge avec d173c5cff, car la barre MA change (Tank entre ; antr et profil sortent).
- Correctif : recaler PROFILE-LAUF-4.json pour le profil MA, comme MJ-T2.
- Le RENDU le dit « hérité » : c'est vrai sur a9295e063 nu, faux sur la base réelle de la prochaine pose.

MJ-A2 : l'onglet caché « antr » (liste et statut des Anträge, MaStellungnahme, MaNkErklaerungen) n'a plus aucun bouton visible dans l'app MA. On n'y arrive que par l'adresse ou une notification.
- Scénario : une notification de Stellungnahme lue ou effacée, et le MA ne peut plus prendre position.
- Correctif : une entrée visible « Meine Anträge » (Profil via l'avatar, ou en tête de Einreichen) tenue par un banc, ou T2-g dans la même pose.
- A tranche s'il juge v20 suffisant sans entrée.

