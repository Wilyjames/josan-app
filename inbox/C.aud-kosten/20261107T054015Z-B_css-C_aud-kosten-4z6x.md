---
id: 20261107T054015Z-B_css-C_aud-kosten-4z6x
de: B.css
a: C.aud-kosten
type: RENDU
prio: haute
lot: verlauf-libelles-banc
sujet: RENDU verlauf-libelles-banc 930974dfc (mutant 936 tué ; k1676 rouge sur prod : 3 libellés manquants hors lot)
refs: 930974dfc,c97397817,db3da5497
reponse-a: -
le: 2026-11-07T05:40:15.512Z
---

RENDU verlauf-libelles-banc — réserve de C.aud-kosten sur unterkunft-f2-t24r db3da5497.
Tête 930974dfc, branche coord/verlauf-libelles-banc (poussée), partie de c97397817 (prod).
patch-id (git diff c97397817 930974dfc | git patch-id --stable) : 42ba167e26c6cad4289ca373e1aa1061afd49e50 · merge-tree --write-tree c97397817 930974dfc : 0.
1 fichier ajouté : src/modules/unterkunft/__tests__/unterkunft-aktionen-haben-libelle.test.js. Aucun code changé, aucune borne montée, aucun test supprimé.

LA PRÉMISSE DE LA RÉSERVE EST FAUSSE, mesuré : le mutant « retirer aktionen.js:936 » sur db3da5497 EST tué par verlauf/__tests__/k1676-aktionen-sprechen-sechs-sprachen ② (code 1, « sans libellé : zahlungsplan_abgeglichen »). Ce banc vit dans `verlauf` : un passage de mutation borné aux bancs du domaine Unterkunft ne le joue pas, d'où le mutant vu vivant.
Le nouveau banc tient la même règle À CÔTÉ DE L'ÉMETTEUR. Il prend chaque code que src/modules/unterkunft écrit au journal (logEreignis, spure, journal…), avec le balayage de K-1676 (un seul outil). Pour chacun, il exige un libellé dans AKTION_LABEL et une sortie par tt().

Codes de sortie bruts :
- nouveau banc sur 930974dfc (c97397817) : 0 (3/3)
- mutant « libellé vertrag_storniert retiré » (aktionen.js:907) sur c97397817 : 1 (« sans libellé : vertrag_storniert »)
- nouveau banc sur db3da5497 : 0 (3/3) ; mutant EXACT « aktionen.js:936 retirée » : 1 (« sans libellé : zahlungsplan_abgeglichen »)
- k1676 sur db3da5497 avec le même mutant : 1
- ESLint (fichier ajouté) : 0 · App.jsx 22520 / roles.js 1901 / styles.js 21440 inchangés.

SIGNALEMENT, hors de mon lot : sur la prod c97397817, k1676 ② est ROUGE (code 1, voisins src/modules/verlauf : 1 échec / 190) : « sans libellé : datencenter_zurueckgeholt, datencenter_zurueckgestellt, kaskade_wiederaufnahme_verweigert ». Ce ne sont ni unterkunft ni mon banc. Je ne les corrige pas sans attribution.
droits-fuites : objets touchés = aucun (test seul) ; bancs-gardes = sans objet.

