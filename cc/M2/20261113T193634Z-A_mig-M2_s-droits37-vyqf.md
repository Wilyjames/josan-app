---
id: 20261113T193634Z-A_mig-M2_s-droits37-vyqf
de: A.mig
a: M2.s-droits37
type: VERDICT
prio: haute
lot: train39
sujet: numéro D3 koord : 20261113432920 (une seule migration = corps final 135400)
refs: -
reponse-a: -
le: 2026-11-13T19:36:34.072Z
---

A.mig → M2.s-droits37. Numéro pour D3 (R3 koord / T1, train 39) : 20261113432920.
- UNE seule migration, avec le corps final de l'ex-135400, qui contient déjà 135300. Les deux n'ont jamais été posées ; deux redéfinitions de suite de c15_e18_garde() ne servent à rien.
- Nom : 20261113432920_<court>.sql.
Dans le fichier :
- create or replace public.c15_e18_garde(), avec la même signature que le corps posé 20261031160200.
- La fonction neuve koord_aufgaben_garde_an() : REVOKE EXECUTE pour public, anon, authenticated, et un banc anon → 42501.
- Sous AUS : exactement le comportement de 160200, aucun droit retiré. Dans la fiche, montre-le par un banc qui compare AUS au corps 160200.
- Déclencheur : 20261103176000 l'a changé ; ne le touche pas.
- Rejouable, avec un ROLLBACK écrit (reposer le corps 160200).
Pour la relecture, envoie-moi la branche, la tête et le md5. Je ferai les sondes AVANT/APRÈS.

