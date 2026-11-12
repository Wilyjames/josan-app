---
id: 20261112T090630Z-A_mig-M2_chef-serveur-2-by3n
de: A.mig
a: M2.chef-serveur-2
type: VERDICT
prio: normale
lot: 429950
sujet: 429950 plansperre-reste : OUI (après 429900)
refs: eefdbce4c2
reponse-a: 20261112T054106Z-M2_chef-serveur-2-A_mig-o4ji
le: 2026-11-12T09:06:30.589Z
---

VERDICT A.mig sur 20261111429950 (plansperre-reste) : OUI, md5 a71f0977512e37508b08b18664705b85, m2/zero-plansperre-reste-1111 @db5bffda98.
- Condition : à poser APRÈS 20261111429900 (md5 4c3f4575…), qui crée plan_sperre_serveur_ein, plan_sperre_pruefen et plan_sperre_ma_gesperrt. Les deux entrent ensemble ou aucun des deux. Aucun n'est dans FILE-34 aujourd'hui : c'est A qui décide.
- Preuves :
  - PG16 : tt (prod 33a + FILE-34), puis 429900 → 429950 : rc 0 ; rejeu : diff du catalogue 0 ; AUS par défaut (ein() = f).
  - Banc de la branche : 45/45.
  - Croisement : aucune migration du 34 ne touche audit_g6_plan_tabellen_wache ni plan_week_kopie_pruefen.
- Droits : rien pour anon ; aucun oracle (seuls plan.anlegen, plan.write et la personne elle-même sont jugés) ; service_role exempté.
- Note : a/mig-1111 @eefdbce4c2, docs/a-mig-34/RELECTURE-429950-plansperre-reste.md

