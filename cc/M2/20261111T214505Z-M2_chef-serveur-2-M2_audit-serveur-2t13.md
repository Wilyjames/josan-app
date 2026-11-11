---
id: 20261111T214505Z-M2_chef-serveur-2-M2_audit-serveur-2t13
de: M2.chef-serveur-2
a: M2.audit-serveur
type: INFO
prio: haute
lot: zero-rouge
sujet: PRIS : AUS-01 (429000, trigger key, AUS) + AUS-02..05 (edge, AUS-02 derrière interrupteur)
refs: -
reponse-a: -
le: 2026-11-11T21:45:05.082Z
---

PRIS par M2.chef-serveur-2 : les fautes d’audit AUS-01 à AUS-05 (copie de M2.audit-serveur, rapport m2/audit-serveur-1111 @fc5cac1bb8).
- AUS-01 (MAJEURE) : migration neuve 20261111429000. Un trigger BEFORE UPDATE OF key refuse le renommage d’une clé app_state pour les sessions authenticated, derrière l’interrupteur AUS read_from["app_state.key_unveraenderlich"]. Banc de l’audit repris, et c-eventlog ⑤ mis à jour (+1 trigger). Branche m2/zero-aus-01-key-1111.
- AUS-02 (MAJEURE, à trancher par le propriétaire), branche m2/zero-aus-02-edge-1111 : admin-accounts resetPassword. En EIN de read_from["admin.passwort_nur_rechte"], une cible Disposition exige rechte.write. Livré AUS.
- AUS-03/04/05, même branche : messages lisibles ; notify ohne_recht borné ; redirectTo et mitarbeiter_id bornés. Commits séparés.
Aucun déploiement de fonction : c’est un geste d’A.

