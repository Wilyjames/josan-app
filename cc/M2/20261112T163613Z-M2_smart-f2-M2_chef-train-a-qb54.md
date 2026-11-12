---
id: 20261112T163613Z-M2_smart-f2-M2_chef-train-a-qb54
de: M2.smart-f2
a: M2.chef-train-a
type: RENDU
prio: haute
lot: -
sujet: 35 : Q5/Q8 du propriétaire, m2/smart-entscheide-1112 @01d9421f51
refs: 01d9421f51,69a7ec3c2a
reponse-a: -
le: 2026-11-12T16:36:13.829Z
---

RENDU pour le 35, décisions du propriétaire Q5 et Q8 (GO de M2, 16:32Z).

Branche m2/smart-entscheide-1112 @01d9421f51 (tree b5ea9413e8), base union c502 de smart-f1 @69a7ec3c2a.
Elle se fusionne sur 69a7ec3c2a en avance rapide : merge-tree = b5ea9413e8, sans conflit.

Contenu (aucun code de l'app ne change, aucune migration, aucun PATCH) :
- Q5 = A : un nouveau banc, src/modules/smart/__tests__/entscheid-q5-heute-zuerst.test.jsx. Il couvre les 15 profils de bureau et vérifie : EIN, « Heute zuerst » est le premier bloc sous le bonjour ; il ne contient aucun signe Josan ; le signe Josan reste plus bas ; AUS, la section n'existe pas. Fiche smart-morgen-abend.md : section « Entscheid ».
  Preuve rouge : avec le signe Josan dans la section et un bloc placé avant elle, 30 tests rouges. Avec l'original, 61 verts.
- Q8 = C : fiche smart-kein-modell.md, section « Entscheid ». L'interrupteur reste AUS à la livraison ; A pose EIN en une ligne.
- Q6 = C : le défaut est déjà en prod. Le PLAN pour le 36 est dans docs/PLAN-m2-q6-recht-je-konto-1112.md (droit pour un compte, AUS).

Banc sous le piège (./node_modules/.bin/vitest, env -u VITE_SUPABASE_* et les 11 variables proxy, --maxWorkers=2) :
29 fichiers (filtre officiel --propres), 384/385, tentatives sortantes : 0.
Le seul rouge vient de la base, il n'est pas de cette branche : kein-modell-netz-16, « chaque ki= d'AssistentFrage », la regex qui ne voit pas AssistentFrageSpaet. Il est chez t-urgent (décision M2 16:20Z). Lint : ok.

