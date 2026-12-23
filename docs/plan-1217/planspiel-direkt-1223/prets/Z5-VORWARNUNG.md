# Z5 : un cas et son préavis ne comptent plus pour deux

`c4/fix-vorwarnung-eine-zeile-1223` @ 4fb23fc8cc0 · base 3ad4ba9ac80 · aucune migration · clé `fix:vorwarnung_eine_zeile_1223` (éteinte : l'app d'hier) · défaut trouvé par Z4.

- **Enregistré d'abord** : les préavis partaient sans attendre les cas. Dans l'app montée, direction : préavis à 1,94 s, cas à 1,98 s ; Einsatzleitung : l'inverse.
- **Réparé** : les préavis partent après la première publication réussie des cas, l'écran ne les attend pas. Une publication tombée est refaite après une minute.
- **Une ligne** : le cas garde seul sa ligne, avec « Frist heute » ou « Frist morgen ». Un préavis dont le cas n'est pas visible pour ce profil garde la sienne. Rien ne change au serveur, aucune cloche n'est touchée.
- **Le menu** gardait ses anciens nombres quand la file du serveur changeait. Il faut `Z5-menu-z4.diff` dans `App.jsx` (Z4). Sans lui, les nombres du menu peuvent rester en retard.

| 15 profils du bureau, les deux ordres forcés | Éteinte | Allumée, avec la ligne d'App.jsx |
|---|---|---|
| profils dont un nombre dépend de l'ordre | 11 | 0 |
| Einsatzleitung, « Offene Aufgaben » | 7 ou 9 | 7 |
| préavis au serveur | 4 ou 6 | 6 |

Essais : 7 à moi, 1 909 voisins verts ; un rouge, `ueberwachung-r8`, aussi rouge sans mon lot. L'écran « Entscheidungen » n'a pas été ouvert, il lit la même file. Pas essayé : vraie base, vrai canal.
Fusion avec `c4/zwilling-smart-tete-1223` : à la fin de `zustand.js`, garder les deux côtés ; les deux fichiers générés se refont (`zwilling-fichen-index.mjs`, `messung-schalter-manifest.mjs`).
