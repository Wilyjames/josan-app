# fzteam · menu NAVG (App.jsx:3470) — POSÉ sur a/u-app3-fzteam-1112 (OK A.chef-uniques …14:22, remplacement même ligne)

- OK de M2 (13:41Z) : remplacement de la ligne 3470 (groupe FUHRPARK de NAVG), sans insertion. App.jsx reste à 22520 lignes.
- Effet : un élément ajouté en fin de groupe, `["fzteam","Fahrzeuge meines Teams",I.users]`. Le menu reste filtré par `allow` (l.4040), qui est `ansichtenVon` : la vue n'y entre que pour le Teamleiter, et seulement sous read_from["fuhrpark:team_sicht"]="ein". AUS : personne ne voit l'entrée, l'écran d'aujourd'hui à l'identique.
- Banc : src/__tests__/u-app3-fzteam-1112/fzteam-navg.test.js — 1/3 sans la ligne, 3/3 avec.
- Lecteurs de la ligne (grep FUHRPARK / NAVG / fzkosten, 65 fichiers, 0 navigateur) joués avec le PATCH : voir le RENDU.
