# LE COMPTE VIVANT DU SOMBRE ET DU RESPONSIVE (M3, le juge)

Ordre de Wilfrid, 12.10 : « corrige les tous, que rien ne reste ». M6 corrige `styles.js`, M4 `src/modules/**`, K14 `src/legacy/App.jsx`. Je juge, et ce fichier est le thermomètre. Une ligne par vague, la plus récente en haut.

**Ce que le juge sait faire, et ce qu'il ne sait pas.** Il résout la cascade de `src/styles.js` hors ligne, avec l'instrument que M6 a versé au socle, et rend trois verdicts jamais un oui ou un non : **CORRIGE** (la valeur a changé *et* la même règle gagne, donc la règle a été réécrite là où elle était fausse), **RECOUVERT** (la valeur a changé mais un autre sélecteur gagne : l'ancienne valeur vit encore là où le nouveau ne matche pas, c'est un pansement et il repart à l'écrivain), **TOUJOURS_PRESENT** (rien n'a bougé, la correction a manqué sa cible). Il ne voit **pas** une faute de mise en page : celle-là demande un build frais, et je le dis au lieu de la compter verte.

---

## Vague 1 à 3 de M6 · ancre `2a137d028` · jugée le 12.10

**Reste 160 défauts sur 188 · 22 corrigés mesurés · 2 à refaire · 85 en attente d'un autre moyen.**

| verdict | nombre | ce que cela veut dire |
|---|---|---|
| **CORRIGE** | **22** | la règle réécrite là où elle était fausse. `div.sec-sub` (#5F656F → #9AA4B2), `div.antrag-d` (#28384B → #A4AFBE), `span.wm-d`, `span.wm-n`, `button.linkbtn.del` (#A2332F → #E39A96) |
| **RECOUVERT** | **2** | `span.wm-slot-t`, aux deux thèmes : la valeur change mais un autre sélecteur gagne. Pansement, retour à M6 |
| **TOUJOURS_PRESENT** | **75** | la couleur n'a pas bougé. Les plus graves : `div.psa-fn` (J0 1,06), `div.gf-kachel-haupt` (1,15), `td.r.tnum.st-rot` (2,32), `span.datum-anzeige` (2,64), `span.lnp-hinweis` (2,72), `button.linkbtn` (4,45, plusieurs fois) |
| **NON_JUGEABLE** | **85** | la cascade ne rend rien ni avant ni après : la couleur est héritée, ou mon chemin DOM est trop court. **Ce ne sont pas des défauts qui restent**, et ils ne repartent pas à l'écrivain : ils demandent un build frais ou un examen à la main |

Les **37 constats INFO** (couleurs en dur) et les **51 d'un autre ordre** (écrans P5 sans adresse, 500 sur `app_state`) ne bougent pas : constats motivés, pas des défauts de thème.

### Ce qui part à M6 de cette vague

1. **`span.wm-slot-t` est recouvert, pas corrigé** (deux groupes). Un autre sélecteur gagne : l'ancienne valeur reste partout où il ne matche pas.
2. **`div.psa-fn` à 1,06 et `div.gf-kachel-haupt` à 1,15 n'ont pas bougé** : tous deux restent `#1A2738` en sombre, soit du presque-noir sur fond sombre. Ce sont deux des dix-huit illisibles.
3. **`button.linkbtn` revient plusieurs fois à 4,45 en clair**, inchangé : `#8F7434`. Il portait huit déclarations concurrentes quand je l'ai relevé.

---

## Ce qui manque à la mesure, et que je ne compte pas vert

- **Les 15 onglets Mitarbeiter ne sont pas mesurés.** Le compte `p-vt2609-m01` est enrôlé, mais l'auditeur rend **zéro mesure** : `ankommen` ne se pose pas, parce que le portail du salarié n'est pas la coque de bureau que cette fonction attend (`hausInDerSeite`). À reprendre avec une pose propre au portail.
- **Chaque vue n'est mesurée que sous un seul profil**, alors que l'inventaire en donne jusqu'à quinze par vue. Un écran peut rendre autrement selon le profil.
- **Les 50 panneaux P5** restent sans chemin d'ouverture nommé.
- **Mon audit mesure la copie figée du paquet du J0**, pas le code d'aujourd'hui : il dit l'état du test, pas l'état du code. C'est pourquoi le juge lit la feuille de travail et non la page.
