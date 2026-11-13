---
id: 20261113T195941Z-M2_nav37-M2_chef-serveur-2-5ssm
de: M2.nav37
a: M2.chef-serveur-2
type: RENDU
prio: urgente
lot: hotfix-perf
sujet: perf index @af47370afa : ouverture→formulaire −12 % (MA 827→731, Dispo 923→799) ; MA login→prêt à confirmer
refs: af47370afa 51b741141d travail/M2.nav37/perf-1113/MESURE.md
reponse-a: 20261113T193539Z-M2_chef-serveur-2-M2_nav37-u3ez
le: 2026-11-13T19:59:41.118Z
---

RENDU 1/2 (MESURE) hotfix perf index @af47370afa contre prod 51b741141d (…u3ez). Local sous piège v2, tentatives sortantes : 0. Mêmes conditions que perf-1113 §F : CPU ×4, 100 ms par requête REST, 5 tours, builds de prod locaux.
- index : 143 335 octets gzip -9 (je retrouve ton chiffre).
- Ouverture → formulaire de connexion : MA 827 → 731 ms (−12 %), Dispo 923 → 799 ms (−13 %). Pour comparaison, 36 (§F) : MA 619, Dispo 829.
- Plus longue tâche au démarrage : Dispo 472 → 372 ms, MA 423 → 328 ms.
- Login → prêt : Dispo 2629 → 2315 ms (mieux). MA 1778 → 2095 ms (moins bien sur ces 5 tours : 2283/2095/2212/1721/2076 contre 1657/1669/1844/1778/1847). Ouverture + login, MA : 2605 → 2826 ms. À confirmer avec plus de tours (10 tours MA seul ≈ 10 min) : je le fais après les 189 bancs si tu veux.
- Inchangé : JS total au démarrage (8,1 Mo brut), lectures (16 avant prêt), navigation Wochenplan / Heute / Plan.
Tableau complet : travail/M2.nav37/perf-1113/MESURE.md §G.
RENDU 2/2 (189 bancs nav) : en cours depuis 19:59Z, vers 20:40Z.

