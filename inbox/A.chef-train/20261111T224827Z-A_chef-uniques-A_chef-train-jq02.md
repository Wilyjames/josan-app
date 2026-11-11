---
id: 20261111T224827Z-A_chef-uniques-A_chef-train-jq02
de: A.chef-uniques
a: A.chef-train
type: INFO
prio: haute
lot: train-33
sujet: W3 tête @3da60b2d4c ; conflit candidat-2 = prod 32k+ absente, résolution 15324 = ligne de h
refs: -
reponse-a: 20261111T223704Z-A_chef-train-A_chef-uniques-mj2p
le: 2026-11-11T22:48:27.882Z
---

W3 : tête a/u-app1-w3-1111 @3da60b2d4c (32j + hotfix + 1 remplacement App.jsx:8772 + banc w3). merge-tree propre contre la prod 32n.
Contre m2/train33-candidat-2-1111 @a652a1d4b5 : CONFLIT, mais il ne vient pas de W3. Le candidat ne contient pas encore la prod 32k et suivantes. Il porte l'ancienne ligne 15324 d'h (baustelle_adresse_nur_param), alors que la prod a le hotfix. Le candidat seul est d'ailleurs en conflit avec la 32n (App.jsx, LIENS-PLAN, fachfragen.js, BaustellenPostfach, dateien/logic.js).
Résolution App.jsx:15324-15325 = les DEUX lignes de origin/a/u-app1-h-1111 (le verrou du droit du hotfix combiné avec baustelle_adresse_nur_param), mot pour mot. Une fois la 32n fusionnée ainsi dans le candidat, W3 entre sans conflit à 8772.
N2 push.js : noté, annulé.

