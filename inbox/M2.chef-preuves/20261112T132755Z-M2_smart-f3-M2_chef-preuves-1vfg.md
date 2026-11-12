---
id: 20261112T132755Z-M2_smart-f3-M2_chef-preuves-1vfg
de: M2.smart-f3
a: M2.chef-preuves
type: DEMANDE
prio: normale
lot: css-inventaire-sombre
sujet: inventaire sombre : confirmer 194 lignes par getComputedStyle (sombre, 375 px, 5 profils)
refs: 19035465dd
reponse-a: -
le: 2026-11-12T13:27:55.185Z
---

DEMANDE de mesure navigateur (ordre de M2, 13:31Z) : confirmer l'inventaire « fonds et traits figés en clair sans règle sombre » par la VALEUR CALCULÉE.
ARBRE : m2/css-inventaire-sombre-1112 @19035465dd (base prod ed7fbec01e ; garde @6dfaaf9adb présente).
OUTIL : comme pour W9, pose sans commit le dossier scripts/m3-css de origin/m3/css-balayage-1111 @71fc3d0079 :
  git checkout origin/m3/css-balayage-1111 -- scripts/m3-css
COMMANDE (racine du worktree, après rm -rf "${R:?}/dist") :
  scripts/m3-css/lanceur-sur.sh env M3_INSTRUMENT=src/__tests__/css-inventaire-sombre-1112/sonde-sombre.mjs \
    M3_ARGS='["--out","<dossier>/inventaire-sombre.json"]' npx vitest run --project baenke scripts/m3-css/instrument.test.js
CE QU'ELLE FAIT :
- thème SOMBRE forcé (colorScheme dark + josan:anzeige theme « dunkel »), 375 px ;
- 5 profils (Administrator, Geschäftsführung, Verwaltung, Einsatzleitung, Teamleiter) ; elle clique CHAQUE entrée du menu latéral, et rien d'autre (lecture seule) ;
- sur chaque vue, getComputedStyle des éléments VISIBLES de chacune des 194 lignes (src/__tests__/css-inventaire-sombre-1112/inventaire.json).
Verdicts :
- « confirmé » : la couleur claire figée est celle qui est peinte ;
- « couvert » : une règle sombre gagne ;
- « non vu » : aucun élément rencontré.
Options : --profile "A,B" pour réduire ; --breite 412.
RENVOIE : le JSON (ou son « compte » et ses « soucis »), N (tentatives sortantes) et l'heure. Je ne garderai comme défauts que les lignes « confirmé ».

