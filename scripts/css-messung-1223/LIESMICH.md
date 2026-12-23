# Mesure CSS de toute l'app (ordre du Chef, partie D point 1)

App montée (build de prod local), monde inventé, aucune vraie base. Chaque écran × largeur × clair et sombre, avec images.

```
git show origin/reprise/plan-1217:docs/plan-1217/controle/CLES-PROD-1223-H96.tsv > /tmp/cles.tsv
node scripts/css-messung-1223/gegenprobe.mjs                                   # 3 s : le script voit-il chaque défaut ?
node scripts/css-messung-1223/messen.mjs --karte /tmp/cles.tsv --aus /tmp/m     # chaque écran une fois + l'accueil de chaque profil
```

| Option | Effet |
|---|---|
| `--breiten 360,390` | largeurs (défaut : 360,390,768,1024,1440,1906) ; jusqu'à 414 = téléphone (doigt, clavier, cible 44, texte 12) |
| `--thema hell,dunkel` | clair, sombre |
| `--profile einmal` (défaut) / `alle` / `chefin,lohn` | chaque écran une fois chez son métier / tous les écrans de tous les profils / les profils nommés avec tous leurs écrans |
| `--seiten plan,fuel,ma/heute` | seulement ces écrans (`start` = l'accueil) |
| `--fenster 6` | essaie les boutons de chaque écran et mesure jusqu'à 6 fenêtres ouvertes (plus long ; à lancer écran par écran) |
| `--voll` | la scène pleine : longs noms de personnes et de chantiers, demandes avec plusieurs Schichten, pièce jointe, Rückfrage (`welt-lang.mjs`) |
| `--bild oben,ende,ganz` | images : haut, fin, page entière (jusqu'à 6000) ; défaut `oben,ende` |
| `--parallel 3` | parts en même temps ; `--dist <build>` : ne pas rebâtir ; `--an` / `--ohne` : clés en plus / en moins |

Résultat dans `--aus` : `TABELLE.md` (par contrôle et par écran), **`URSACHEN.md` (par élément, le plus répandu d'abord : c'est là qu'on corrige à la source)**, `ergebnis.jsonl`, `bilder/<profil>-<écran>-<largeur>-<thème>-<oben|ende>.jpg`.
Une correction : mesurer avant dans un dossier, après dans un autre, avec `--seiten` et `--breiten` (moins d'une minute).

**Les boutons et les noms écrasés** (capture du Chef, Anträge, 23.12. 12:26) : `knopf_zu_hoch` (plus haut que son texte et deux lignes de plus), `knopftext_unsichtbar`, `buchstabenweise` (moins de 3 signes par ligne), `name_schmal` (un nom replié dans moins de 10 signes), `josan_deckt_knopf` (le rond « J » sur un bouton, à chaque demi-écran de la page). Connus et voulus : `nav-faden-link` (une case de la barre du haut).

**`kontrast_verlauf` n'est pas un défaut prouvé** : il prend la couleur la plus sombre du dégradé, souvent l'ombre au bord d'un tableau, qui n'est pas sous le texte (23.12. : 3,97 annoncé, 4,99 à 5,31 mesurés sur les pixels). Vérifier à l'image avant de corriger.

Limites : le contraste sur une image ou sur un voisin en position absolue n'est pas jugé ; le sombre est posé sur la page ouverte (`data-theme`), comme le bouton de l'app ; un bandeau ou un message passager compte comme une barre fixe tant qu'il est là ; l'ouverture sans styles se mesure avec `scripts/c2-vitesse/start-schirme.mjs`. Un chiffre vert ne suffit pas : regarder l'image.

## Deux clics au plus
`node scripts/css-messung-1223/klicks.mjs <clés.tsv> [profils]` : pour chaque profil, les écrans permis qu'on n'atteint pas en deux clics (menu, puis onglet) depuis l'arrivée. `msgs` est l'ancien nom de `showroom`, `loehne` est fermé au QM exprès.
