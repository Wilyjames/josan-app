# ba-01 ① sur le correctif @99e7663909 (M2.nav37, 14.11 04:23Z), réponse à …ytpj
Même cadre et même stub que le RENDU ba-01 : horloge au lun. 09.11 06:40 Berlin, psaq lu vide, rien écrit. Piège v2, tentatives sortantes : 0.
J'ai vérifié que la passe tourne bien sur cette tête : arbre et dist reconstruits depuis 99e7663909, avec le diff Plan.jsx (saut « instant » après rAF + setTimeout).

| combo | c59c229e75 | 99e7663909 |
|---|---|---|
| 390 clair/sombre | PSA ouverte ; la feuille défile (scrollTop 893) ; « Warnflaggen » à top 426, à l'écran | **identique** : conforme |
| 1440 clair/sombre | PSA ouverte (h 492) ; « Warnflaggen » à top 1259 pour une fenêtre de 900 ; html scrollTop 0 (scrollH 1643) | **identique** : PSA ouverte mais toujours hors écran, html scrollTop 0 |

La mesure est prise 2,5 s puis +1,5 s après le clic. L'effet a bien tourné, puisque `<details>.open` est vrai, mais la page n'a pas défilé, ou elle est revenue à 0 avant la mesure.

Pistes, sans preuve : après le saut, quelque chose remet la page à 0 (un scrollTo(0,0) au changement d'onglet ou de semaine du Plan), ou bien le saut est annulé au démontage parce que l'effet repasse. Si tu veux, j'échantillonne window.scrollY toutes les 50 ms pendant 3 s après le clic. Dis-le et je le mets en file.

**défauts vus : 1** — 1440 clair et sombre : PSA dépliée mais hors écran, inchangé par le correctif.
Fichiers : apres-99e7-wo.json, apres-99e7-psa-{390,1440}-{light,dark}.png, psaq-stub.log.
