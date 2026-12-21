# RENDU train7 (m3/tb-train7, sur 7d70fab38e)

Tout est sous la clé `tagesbericht:design`, en CSS seul. Aucun JSX n'est modifié au final, donc la clé éteinte donne les mêmes octets, et la clé allumée garde les empreintes existantes. Aucune migration, aucun SQL, aucune RPC, rien de la paie. Pas de hex ni de « gold », pas de sticky ajouté, et les tailles restent sur l'échelle --fs-* / --tbd-t-*.

## Fait
1. **Barre basse « Tag fertig ».** Quand rien n'est enregistré, la pastille d'état passe en `--tbd-warn-fl` avec un texte foncé ; une fois enregistré, elle passe en ok (`--tbd-ok-fl` / `--tbd-ok`).
   - J'avais d'abord posé un attribut `data-nie` dans `SchnellLeiste.jsx`. Je l'ai retiré : avec la clé design allumée, il changeait les empreintes de `kompakt-aus-empreintes` (cartes « saisie an »).
   - L'état se lit maintenant par `:has()` sur la pastille de l'en-tête du même `.tb-tag` (`.tb-d3-gespeichert[data-ton=ok]`).
   - Mesure à 1440 et 390 : fond rgb(248,239,216), soit warn-fl, sans attribut neuf.
2. **Mein › Tag, colonne de droite.**
   - « Aus dem Cockpit » devient une carte compacte : filet plein au lieu des pointillés, icône ▦ teintée nacht, bouton secondaire compact sur la ligne du titre. « Vorschlag – nicht gespeichert » passe en ligne fine muted, au lieu de la pastille. Ces règles sont dans la §30, que le banc styles ⑮ réserve à tb-vorschlag*.
   - « Meine Vertretung » : icône ⇄ teintée info, « Ich bin abwesend » compact sur la ligne du titre. Il passe à la ligne si la colonne est trop étroite. Règles dans la §20 (banc ⑪).
   - Entre « Meine Ziele » et « Mein Zielgespräch », il y avait 60 px de vide : le `margin-top` de section de `.tb-zg`. C'est ramené à 0. Toutes les cartes de la colonne sont maintenant à 20 px (mesuré à 1440 et 390).
3. **Status.** Le contrôle segmenté teinté existait déjà depuis le lot 2 (F2). Vérifié, rien à ajouter.
4. **Mein › Monat et Jahr en couleur.**
   - Monat : erfasst en ok doux avec liseré ok, offen en warn-fl doux, heute en or, week-end muted, heures en chip info. Dans la colonne KW, « x / n Tage » est en ok et les heures en chip.
   - Jahr : chaque mois est teinté selon sa quote (100 % ok, 80–99 ok doux, 50–79 warn, < 50 rouge très doux, sans Soll muted), avec un liseré, les heures en chip info, la quote teintée et le mois courant en or.
   - Jahr se pose en grille 6 × 2 (bureau) et 4 × 3 (tablette) : il n'y a plus de rangée orpheline de deux mois.
5. **Team › Ziele.** La règle F1 du lot 2 était battue par `.tb-navi>:not(...){flex:1 1 10rem}` : le libellé s'étirait, et les flèches et Heute partaient aux bords. Le libellé est maintenant à `flex:0 0 auto`, et ‹ Q4 2026 › Heute tiennent sur une ligne, à gauche. L'intro était déjà en 13 px muted (mesuré).
6. **Kalender à 360.** Les cases du mois par personne passent à 44,6 × 44 (41 avant) : à ≤ 400 px, padding latéral de la carte à 4 et gouttières de 1 px. Pas de défilement horizontal (scrollWidth 360).

7. **Plus de cartes en pointillés (sous la clé).**
   - L'attente de Lesen (« Wessen Bericht lesen? ») passe en filet plein, à la hauteur de son contenu (et non plus une carte de 22rem).
   - L'état vide du Kalender (`tb-tk-leer`) devient une ligne fine.
   - Passent aussi en filet plein : la Funktion en Weitergabe et sa marque, les jours KW `--leer` et la carte Heute d'une personne `--offen`.

## Reste
- 7. La revue des 27 écrans n'est pas faite en entier. J'ai seulement revu Tag, KW, Monat, Jahr, Ziele, Cockpit et Lesen (390 et 1440) et Kalender (360).
- Au téléphone, la colonne de contexte de Mein › Tag (Vertretung, Übergabe) passe AVANT le jour. Ça va contre « le Tagesbericht du jour doit être rapidement disponible ». C'est à arbitrer avec le lot heute.
- Sous le jour, la barre collante réserve sa place dans le flux (~100 px à 1440). C'est inhérent au sticky.

## Captures (`docs/tagesbericht/captures-train7/`)
`avant-*` vient de l'état du lot 2 (captures-responsive), `apres-*` de cette branche. Écrans : mein-tag, mein-kw, mein-monat, mein-jahr, ziele, cockpit et lesen à 390 et 1440, plus kalender-monat à 360.

## Bancs
`timeout 1500 npx vitest run src/modules/tagesbericht src/__tests__/design.schrift-einheitlich.test.js src/__tests__/styles` : 133 fichiers et 2780 tests verts, 1 ignoré. Les 3 rouges datés connus (pglite) sont passés verts aussi. Aucun banc n'a été modifié, aucune empreinte remesurée.

droits : document de travail ; données de démo seulement
