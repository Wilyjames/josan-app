# Les « :has » remplacés par des attributs : mesures (K7, 26.12.2026)

## Paquet 1 : les grands cadres de la page (79 règles-questions)
Version `2657a61e8c5c448cfddfa1304fa5531665251795`, branche `c4/k7-hat-marken-1226`. Interrupteur de build `VITE_PERF_HAT_MARKEN_1226`, éteint. Éteint : rien ne change.

Un bloc ajouté dans la page, processeur ralenti 4 fois, temps milieu de 7 essais. « Éléments » : ce que Chrome recalcule.

| Écran | Endroit | Avant | Après |
|---|---|---|---|
| Lage, Chefin, 390 | dans un jour de la liste | 401 ms, 3 072 éléments | 25 ms, 38 éléments |
| Lage, Chefin, 1440 | dans un jour de la liste | 430 ms, 3 074 éléments | 100 ms, 3 éléments (80 ms de mise en page, pas de style) |
| Lage, Chefin, 390 | dans les cartes de chiffres | 400 ms, 3 090 éléments | 164 ms, 2 011 éléments |
| Lage, Chefin, 1440 | dans les cartes de chiffres | 328 ms, 3 074 éléments | 229 ms, 2 007 éléments |
| Mitarbeiter, 390 | premier bloc | 19 ms, 311 éléments | 17 ms, 299 éléments |

Une insertion coûte en plus 15 à 20 ms de code (ralenti 4 fois) : c'est ce qui pose les attributs. Compris dans les temps « après ».
Le gain est donc grand sur la Lage, partiel ailleurs, presque nul chez le Mitarbeiter. Une seule règle garde les cartes de chiffres lentes : `[data-anker="lage.schirm"]:has([data-anker="zwilling.leitstand.kette"])`. Elle est dans le paquet 2.

**Même aspect** : styles calculés comparés élément par élément, clair et sombre, 390 et 1440, tous les écrans du menu (Chefin) et tous les onglets (Mitarbeiter) : 328 états, 0 différence. Attributs contre « :has » pendant des clics : environ 431 000 comparaisons, 0 faux.
**Pas encore vu** : largeur 360, sans réseau, conversation ouverte exprès, ville du Planspiel, et les images 22.12. / aujourd'hui / après (MA-TELEFON).

**Essais** : 470 fichiers. Rouges restants, aucun ne vient de ce lot : `css-has-eben` (15 règles de `gleitTabelle1226.css`), `q9-textes-garde` (`LehrenDerWoche.jsx:25` montre un message technique brut), `serveur-ausschluss` ①② (la liste du dépôt n'a que son titre, 8 862 lignes manquent), `verw-c-sondes` (demande un build préparé). 75 fichiers à navigateur sont exclus de cette série par la configuration : pas joués.

## Paquet 2 : en cours
Relevé des règles restantes accrochées à un gros bloc : 150 chez la Chefin, 37 chez le Mitarbeiter. Surtout « ce bloc contient directement tel enfant » (`.sec-b`, `.sec`, `div`, listes de plus de 30 lignes). L'écran le plus lourd compte 11 636 éléments (datencenter).
