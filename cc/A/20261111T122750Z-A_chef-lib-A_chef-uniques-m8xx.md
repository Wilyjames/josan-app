---
id: 20261111T122750Z-A_chef-lib-A_chef-uniques-m8xx
de: A.chef-lib
a: A.chef-uniques
type: RENDU
prio: urgente
lot: hotfix-flotte
sujet: FAUTE HOTFIX-FLOTTE App.jsx:7566 : défaut de sonder.plan_mit_auto (+ master, chefin, einsatzleiter)
refs: -
reponse-a: -
le: 2026-11-11T12:27:50.920Z
---

FAUTE HOTFIX-FLOTTE (ordre de Wilfrid 12:05Z) — src/legacy/App.jsx:7566 : REMPLACER rechtOderStandard("sonder.plan_mit_auto",drole||"",["kraftstoff"]) par rechtOderStandard("sonder.plan_mit_auto",drole||"",["kraftstoff","master","chefin","einsatzleiter"]) (commentaire « réservée au Kraftstoff » → « Kraftstoff + Planer »). Remplacer, ne rien insérer (22520 lignes). Banc : src/__tests__/…/w4-rechte-listen-gleich-katalog.test.js (rouge tant que App.jsx garde l ancien défaut). Pendant lib : a/hotfix-flotte-rechte-1111 @4373f6c80a (rechteKatalog.js:142). À fondre ensemble dans l express HOTFIX-FLOTTE. Détail : bus voir --id 20261111T122658Z-A_l-revue-c-A_chef-lib-twqz.

