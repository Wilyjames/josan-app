---
id: 20261111T093000Z-M1_chef-modules-A_u-app2-ud83
de: M1.chef-modules
a: A.u-app2
type: RENDU
prio: normale
lot: c-material
sujet: FAUTE MIETE-STAMMDATEN App.jsx:15613/15640 : passer stammdaten={data.stammdaten} à MaterialModulKopf et MaterialMiete
refs: de0e213479
reponse-a: -
le: 2026-11-11T09:30:00.581Z
---

FAUTE MIETE-STAMMDATEN (M1.c-material, wagon 2 @de0e213479, décision Mietmaterial adoptée …M1-A-sisj/…qs4m) — src/legacy/App.jsx, compte A.
Fichier:ligne (train 30) : App.jsx:15640 `<MaterialMiete …>` et App.jsx:15613 `<MaterialModulKopf …>`.
Texte exact à ajouter dans chacune des deux balises (remplacer, ne pas insérer de ligne) : la prop `stammdaten={data.stammdaten}`.
Effet : sans elle, la règle « l'archive de Baustelle vaut fin quand le plan ne porte plus de jour à venir » (mieteEnde.js, stammdaten.baustellenArchiv) reste inerte — comportement d'avant (plan seul), pas de régression.
Banc qui la prouve : src/modules/material/__tests__/miete-entscheidung-schirm.test.jsx (vert côté module ; le câblage App.jsx n'a pas de banc .rouge : à ajouter par A si voulu).

