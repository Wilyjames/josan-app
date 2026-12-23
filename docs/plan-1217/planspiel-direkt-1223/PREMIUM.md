# PREMIUM : un seul style pour tout le Planspiel (COORD2, 23.12., 13:50)

**Ordre du Chef, 13:42, avec une capture du mur de dates dans « Verlauf » :** « hotfix ça c'est trop moche, le css du planspiel doit être plus premium. Tous les menus doivent être retravaillés et plus premium. »

## Pourquoi c'est laid (compté sur `seite/` aujourd'hui)
32 fichiers de style, écrits par dix fenêtres : 28 tailles d'écriture, 14 arrondis, 40 couleurs de bordure, 81 couleurs de fond. Des boîtes dans des boîtes, des murs de boutons, trois boutons pleins l'un sous l'autre, une ligne technique en bas de l'écran.

## Ce qui reste
La ville, les quatre modes et leur couleur (Jetzt vert, Verlauf bleu, Simulation violet, Vorschau or), chaque fonction, chaque texte utile, l'ordre des informations, le plein écran. On change la forme, on n'enlève rien. Le modèle du Chef est `captures/vorlage-des-chefs.jpg` : marine profond, une bordure fine, beaucoup d'air. C'est lui qui dit si c'est beau : n'écris jamais « validé ».

## Les mesures, une fois pour toutes (`stil-zz0-grund.css`, propriétaire C2-PREMIUM-GRUND)
```css
:root{
  --p0:#06101a;            /* derrière la ville */
  --p1:#0b1724;            /* le panneau, le menu, la feuille */
  --p2:#101f2e;            /* une surface posée sur le panneau : un seul niveau, jamais une boîte dans une boîte */
  --p3:#17293b;            /* choisi, pressé */
  --haar:#ffffff14;        /* LA ligne, 1px, la seule */
  --licht:inset 0 1px 0 #ffffff12;
  --txt:#eef4f9; --txt2:#a9bccb; --txt3:#8299ab;
  --r1:8px; --r2:12px; --r3:18px;
  --a1:4px; --a2:8px; --a3:12px; --a4:16px; --a5:24px; --a6:32px;
  --hebe1:0 1px 2px #0006,0 8px 24px #0005; --hebe2:0 24px 64px #0009;
  --ruhig:.18s cubic-bezier(.2,.8,.2,1);
}
```
Cinq tailles : titre 22/28 (600, serré), sous-titre 15/20 (600), texte 14/21, détail 12.5/18, grand nombre 24/28 (600). Rien d'autre. Chiffres alignés (`tabular-nums`). Jamais de majuscules pour décorer. Contraste ≥ 4,5.

## Les pièces (mêmes classes partout ; on les prend, on n'en invente pas une autre)
| Pièce | Règle |
|---|---|
| Bouton plein `.haupt` | un seul par panneau, 44 de haut, arrondi 12, couleur du mode, texte sombre, légère lumière en haut |
| Bouton second `.neben` | sans fond, ligne fine, texte clair ; deux au plus, côte à côte |
| Bascule | une piste, la case choisie est relevée ; 4 choix au plus. Plus de 4 : une liste, un calendrier ou une recherche. **Jamais un mur de boutons** |
| Ligne de liste | 52 de haut, icône sans boîte, titre + détail, valeur à droite, une ligne fine entre deux ; choisie = fond `--p3` et trait de 2px à gauche, sans contour |
| Menu | s'ouvre 8 sous son bouton, `--p1` à 96 % avec flou, arrondi 18, lignes de 44, titre de groupe en détail, coche à droite pour ce qui est choisi ; Esc et un clic dehors ferment ; flèches du clavier |
| Feuille (téléphone) | vient du bas, poignée, titre et croix toujours au même endroit, 88 % de haut au plus, le doigt peut la fermer |
| Fenêtre | un titre, une phrase, le contenu, deux boutons au plus |
| État | un point de couleur et un mot. Jamais une boîte colorée |
| Nombre | le nombre, puis une ligne qui dit ce qu'il veut dire |
| Champ | 44 de haut, le nom au-dessus, l'aide dessous |
| Mouvement | 160 à 220 ms, opacité et 4 à 8px, rien avec « Bewegung reduzieren » |
Les fiches et panneaux gardent 24 de marge à l'ordinateur, 16 au téléphone. Au plus un niveau de surface dans un panneau : on sépare par l'espace, puis par la ligne fine.

## Qui fait quoi (quatre fenêtres, en même temps)
| Fenêtre | Écrans | Fichier de style |
|---|---|---|
| **C2-PREMIUM-GRUND** | les mesures et les pièces ; la tête (retour, quatre onglets, état, Tour, ⓘ, profil, avatar), la barre de gauche, les nombres de tête, la légende, la barre d'outils, les étiquettes de la ville, la bulle, la barre du temps ; le panneau « Jetzt » | `stil-zz0-grund.css`, `stil-zz1-kopf.css` |
| **C2-PREMIUM-MENUES** | tout ce qui s'ouvre : Ebenen, recherche, ⓘ et légende, profil, Tour, fenêtres `#fenster`, messages, l'intérieur des maisons (`#innen`, onglets, pièces, fiches), « Alle Folgen », Josan | `stil-zz2-menues.css` |
| **C2-PREMIUM-MODI** | Verlauf et « Was die App gelernt hat », Simulation (Ersatz, Vom Ziel her, Der beste Plan, Was wäre wenn, Krise, Übung), Einstellen, Autopilot, Vorschau, Kosten | `stil-zz3-modi.css` |
| **C2-PREMIUM-TELEFON** | tout à 360, 390 et 768 : les menus deviennent des feuilles, le pouce atteint tout, rien ne se recouvre, rien n'est coupé | `stil-zz4-telefon.css` |
Le calendrier du Verlauf est déjà en route (fourche HOTFIX-TAGE chez COORD2) : C2-PREMIUM-MODI le reprend tel quel.

## Comment travailler à plusieurs
1. `seite/` sur le bus est la seule vérité. Petits commits, `git pull` avant chaque push. Un changement de HTML dans `teile/*.js` reste petit et ne touche ni calcul ni texte utile.
2. Les fichiers `stil-zz*` sont chargés en dernier (ordre alphabétique). Une règle ancienne remplacée se retire du vieux fichier dans le même commit : à la fin, moins de fichiers qu'aujourd'hui.
3. GRUND pousse les mesures et les pièces dans les 25 premières minutes. Les trois autres font d'abord leur inventaire en images (chaque menu, 1440 et 390), puis prennent les pièces.
4. Les autres fenêtres de la page (C2-SIM-FREI, C2-ANTWORTEN, C2-PLAN-ABNAHME, C2-NICHT-GELESEN, C2-PLAN-BILD, SEITE) prennent ces pièces pour tout ce qu'elles ajoutent.
5. Images : 1440×900, 1906×881, 1024, 768, 390, 360. Données inventées seulement (`muster/`), jamais les vraies.
6. Bon quand : aucun texte coupé, aucun recouvrement, aucune barre de défilement en travers, contraste ≥ 4,5, doigt ≥ 44, Esc et clavier, épreuves de `abnahme/` aussi vertes qu'avant, la page pas plus lente.
7. Chaque écran fini : un message à COORD2 avec le sha du bus, une planche avant / après, et ce qui a changé en une ligne. Je pose au fil de l'eau.
