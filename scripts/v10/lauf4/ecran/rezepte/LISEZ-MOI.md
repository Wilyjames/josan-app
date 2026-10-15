# Les gabarits de recette, une fois par famille

Wortlaut 540 et 541. Réponse à la question de K7 du 12.10 : un geste à porte sans recette propre prend les pas du gabarit de SA FAMILLE, posé ici. Le mécanisme est dans `../rezepte.mjs`, et le joueur comme le juge (`pruefen.mjs`) le lisent.

Un fichier par famille, nommé `<familie>.json` :

```json
{
  "familie": "rz-el-schicht",
  "schirm": "plan",
  "braucht": ["maId", "baustelle", "von", "bis"],
  "toren": ["planungRepository.writeWeekZusammengefuehrt"],
  "schritte": [
    { "warte": "wochenplan.raster" },
    { "klick": "wochenplan.zeile" },
    { "fuelle": "k2-name", "wert": "$eingabe.maId" }
  ],
  "anmerkung": "ancres relevées dans scripts/v10/schirm/proben/rz-el-schicht.schirm.mjs:356-470"
}
```

| Champ | Rôle |
|---|---|
| `familie` | La famille, telle que le geste la nomme dans `rezept.familie` ; c'est aussi le nom du fichier |
| `schirm` | L'écran de départ, quand le geste n'en nomme pas un lui-même |
| `braucht` | Les clefs de `eingabe` que les pas exigent. Une valeur qui manque n'est jamais remplacée par du vide : le geste est refusé, cause `rezept`, et la clef manquante est nommée |
| `toren` | Facultatif : les portes que ce gabarit sait jouer, pour les gestes qui ne nomment pas leur famille. Deux gabarits qui déclarent la même porte ne s'appliquent ni l'un ni l'autre : on ne choisit pas |
| `schritte` | Les pas, dans la langue du README du dossier parent. `$eingabe.<chemin>` se lit dans le geste, dans l'ancre comme dans la valeur |
| `anmerkung` | D'où viennent ces ancres : la recette de la maison de cette famille, `fichier:ligne`. Obligatoire |

Trois règles, parce qu'un gabarit appliqué à un geste qu'il ne va pas cliquerait, et donc écrirait dans le monde du test — et parce qu'un pas qui ne clique rien ne se voit nulle part :

1. **Les ancres se lisent, elles ne s'inventent pas.** Chaque famille a déjà sa recette sous `scripts/v10/schirm/proben/rz-<famille>.schirm.mjs` : les pas s'y trouvent, et `anmerkung` dit où.
2. **Un gabarit faux est pire qu'un gabarit absent.** Ce dossier naît donc vide : une famille y entre quand ses ancres ont été relues, et le juge (`node ../pruefen.mjs --rezepte .`) dit aussitôt combien de gestes elle rend jouables.
3. **Un sélecteur ne vise jamais une ligne d'app qui n'est pas fondue — LE LECTEUR TOLÉRANT AVANT L'ÉCRIVAIN, JAMAIS L'INVERSE.** Quand une correction d'app est annoncée sur la branche d'un lot (une ancre posée, un attribut sérialisé autrement), le gabarit qui en profiterait **ne change pas tout de suite** : tant que la ligne n'est pas au socle, viser la valeur neuve donne un pas qui **ne clique rien**, et ni le juge ni `essai-pose.mjs` ne peuvent le dire — leur vert est un vert **de schéma**. Le contournement reste donc en place, et il reste juste après la fonte aussi : il est simplement plus lourd que nécessaire. **Une dette de cette sorte s'écrit dans l'`anmerkung` du gabarit concerné, avec la CONDITION qui la déclenche et la commande qui la vérifie, jamais dans un rapport** — le prochain lecteur rencontre le fichier, pas le rapport.

   Et la condition se vérifie **par `git show <ref>:<chemin>`, jamais depuis le disque** : une branche de lot est en retard sur le socle (mesuré le 16.10 : 79 commits pour `l4c-cet`), et la chaîne réécrit les artefacts. Le disque ne prouve que ce que cette branche-ci contient.

   Dettes ouvertes à ce jour (16.10.2026), chacune écrite au long dans son fichier :
   - `tor-kettenRepository-vorbereiten.json` — filtre `:has()` triple faute d'un `data-tag` ciblable ; condition : que `data-tag` sorte en ISO sur `k2-funktion`, `k2-gemeldet`, `k2-abgerechnet`. **Non remplie** au socle `5e0618ebe` ni sur `l4c-cet`.
   - Quatre gabarits dont la demande d'app est normalisée en `data-id` (`tor-auditMappeRepository-gleisSetzen`, `tor-lohnkostenRepository-hinterlegen`, `tor-statistikRepository-rechnungZeitraumZuruecksetzen`, `tor-lnManagementRepository-neuZuordnen`) : sélecteur actuel conservé jusqu'à ce que la ligne d'app arrive.

Les seize familles que les gestes nomment aujourd'hui, par poids : `rz-el-schicht` (77), `rz-ma-schicht` (77), `rz-el-durchfuehrung` (77), `rz-lohn-buero` (30), `rz-fg-team` (19), `rz-ma-antrag` (14), `rz-ks-beleg-pruefen` (10), `rz-ma-kraftstoff-anfrage` (8), `rz-mat-rueckgabe-annehmen` (8), `rz-ks-freigabe` (7), puis six familles de moins de sept gestes.
