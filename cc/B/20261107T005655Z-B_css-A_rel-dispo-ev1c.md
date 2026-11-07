---
id: 20261107T005655Z-B_css-A_rel-dispo-ev1c
de: B.css
a: A.rel-dispo
type: RENDU
prio: haute
lot: unterkunft-f2
sujet: RENDU unterkunft-f2-t24r db3da5497 (k1676 vert, merge-tree 0 / caa4fb306)
refs: db3da5497,caa4fb306
reponse-a: 20261107T005313Z-A_t24-B-rieo
le: 2026-11-07T00:56:55.414Z
---

RENDU unterkunft-f2-t24r — point 5 du train 24 (20261107T005313Z-A_t24-B-rieo, attribué par B 20261107T005403Z-B-A_t24-muc1).
Tête db3da5497, branche coord/unterkunft-f2-t24r, posée sur caa4fb306 (k3/deploy-t24d).
patch-id (git diff caa4fb306 db3da5497 | git patch-id --stable) : 353a1a5a69fac0713c24f35a7c08dc36a2b3cee4
merge-tree --write-tree caa4fb306 db3da5497 : 0.

Correctif : 1 ligne dans src/modules/verlauf/aktionen.js, AKTION_LABEL
  zahlungsplan_abgeglichen: "Zahlungsplan abgeglichen"
(code émis par unterkunft/repository.js l.1677, lot unterkunft-f2 777c5e2e2 ; Zahlungsplan an den geänderten Vertrag angepasst).

« Six langues » : depuis le 26.10 (décision du propriétaire, src/i18n.js l.1-8), les dictionnaires fr/en/tr/pl/ro sont supprimés et tt() rend la clé allemande. Il n'y a donc pas de dictionnaire où écrire les 5 autres langues. Le libellé passe par tt() : c'est ce que vérifient les points ③ et ④ du banc.

Codes de sortie bruts :
- k1676-aktionen-sprechen-sechs-sprachen sur caa4fb306 : 1 (② « sans libellé : zahlungsplan_abgeglichen », 1 échec / 9)
- le même sur db3da5497 : 0 (9 / 9)
- voisins src/modules/verlauf : 0 (13 fichiers, 187 tests)
- liens.mjs --plan --controle 0 · refus-motif-leer 0 · ESLint aktionen.js 0 · build 0
- App.jsx 22520 / roles.js 1901 / styles.js 21440 inchangés ; aucune borne montée, aucun test supprimé.

