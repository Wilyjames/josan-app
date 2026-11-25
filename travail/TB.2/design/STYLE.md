# Charte des maquettes Tagesbericht « ultra premium » (TB.2)

Elle sert à tous les artboards du canevas. Le modèle à imiter fidèlement est `project/Main.dc.html` : coque, bande et cartes y sont déjà posées.

## Palette « Atelier » (jetons de la maison, valeurs du mode clair)
- Fond de page `#F6F4EE` · carte `#FFFFFF` · carte en relief `#FBFAF6` · ligne `#E6E1D6` · ligne douce `#EEEAE1` · ligne forte `#E2D9C8`
- Encre `#1C2027` · corps `#45505F` · secondaire `#5F6672` (≥ 5:1 sur blanc et sur l'ivoire)
- L'or `#C9A44C` sert seulement de fond ou de trait, **jamais de couleur de texte sur fond pâle**. Le texte or s'écrit `#6F5926` (ou `#7A6229` sur `#F8EFD8`). Or pâle `#F8EFD8`, or profond `#8A6A1F`.
- Bouton principal : `background: linear-gradient(180deg,#D4BC85,#C9A44C); color:#221A08; font-weight:800; border-radius:13px; box-shadow:0 6px 18px rgba(194,154,75,.35), inset 0 1px 0 rgba(255,255,255,.35)`
- Bouton secondaire : fond blanc, `border:1.5px solid #E2D9C8`, texte `#1C2027`, rayon 13 px. Bouton discret : fond transparent, texte `#6F5926`, gras.
- Statuts (texte / aplat) : ok `#2A6B45` / `#E6F1EA` · avertissement `#7A5A12` / `#F8EFD8` · danger `#8E2A2A` / `#F5E5E3` · **info = Vertretung** `#2E5C8A` / `#E7EEF6` · lilas `#5B3E7A` / `#F0EBF7`
- Menu latéral de la maison : `#1B2537`, survol `#243049`. Texte `#D9DEE7`, groupes `#9AA6B4` en petites capitales. L'entrée active a un trait or à gauche, un fond `#2F3C57` et un texte `#F6F0E0`.
- Bande du Ressort (en-tête de chaque écran du module) : `linear-gradient(180deg,#1b222d,#28323f)`, rayon 20 px, padding 22 px 28 px.
  - Surtitre `#D4BC85` en petites capitales, espacement 0.12em.
  - Titre `#F6F0E0` en 26 px, poids 650.
  - Phrase `#B9C2D0` en 14 px.
  - Pastilles (onglets) : hauteur 44 px, rayon 999. Inactive : bordure `#3A4656`, texte `#EFE6CE`. **Active : fond `#C9A44C`, texte `#221A08`, poids 700.** Chaque pastille a sa petite icône SVG au trait.
- Couleurs de registre des fonctions, en trait de 4 px à gauche d'un bloc ou en pastille : Türkisblau `#12808A` · Bernstein `#B7791F` · Kupfer `#B4562F` · Rubin `#9B2C4B` · Saphir `#2E5C8A` · Smaragd `#2A6B45` · Amethyst `#6B3FA0` · Schiefer `#5F6672`. Jamais de texte posé sur ces couleurs vives.

## Typographie
- **Inter seule** (`<link>` Google Fonts : Inter 400;500;600;700;800). Pas de serif.
- Échelle : 11 · 12 · 13 · 15 · 17 · 19 · 22 · 26 · 30 · 36 px. Corps 15 px, interligne 1,55. Les champs d'écriture font 16 px, interligne 1,6.
- Les chiffres ont `font-variant-numeric: tabular-nums`.
- Les petites étiquettes sont en 11 px, MAJUSCULES, espacement 0.08em, couleur `#5F6672`.

## Formes et rythme
- Rayons : 10 (petit), 14 (carte interne), 20 (carte), 13 (bouton), 999 (pastille).
- Ombre de carte : `0 1px 2px rgba(16,19,25,.05), 0 4px 16px rgba(16,19,25,.06)`. Ombre de surélévation : `0 8px 30px rgba(16,19,25,.12)`.
- Espacements : 4 / 8 / 12 / 16 / 24 / 32 / 48. L'espace est généreux, c'est ce qui fait le « premium » : de l'air, une hiérarchie nette, peu de couleurs, de l'or posé avec parcimonie.
- Icônes : SVG en ligne au trait (stroke 1.8, `currentColor`, 18–20 px), `aria-hidden="true"`. **Jamais d'emoji.**

## Coque de l'écran au bureau (PAGE, `expand: fill`)
- Une rangée `display:flex; flex-wrap:wrap` contient le menu latéral (`flex:0 0 248px`) et le contenu (`flex:999 1 900px; min-width:0`). Au téléphone, le menu passe au-dessus.
- Le contenu a un padding de 24 px 32 px et une `max-width` de 1440 px. Il commence par la bande du Ressort, puis les cartes.
- Côté employé, le menu met en valeur « Mein Tagesbericht ». Côté direction, il met en valeur « Tagesberichte Team ».
  - Les entrées du groupe TAGESBERICHT sont « Mein Tagesbericht » · « Tagesberichte Team » · « Tagesbericht · Stand ».
  - Les autres entrées sont des leurres neutres : Heute · Disposition · Meine Aufgaben · Team · Mein Konto.

## Règles d'accessibilité (tenues au dessin)
- Contraste ≥ 4,5:1 pour tout texte, cibles ≥ 44 px, de vrais `<button>`, `<a href>`, `<input>` et `<label>`. `aria-label` sur les boutons à icône seule.
- Jamais de couleur seule : une icône ou un mot doit accompagner chaque couleur.
- **Jamais de `<select>`.** Les listes sont des boutons « JosanWahl » : un bouton à libellé et chevron.

## Contenu (règles du produit, non négociables)
- Tous les textes d'écran sont en **allemand**, avec les libellés exacts de l'inventaire (`INVENTAIRE.md`). La personne est tutoyée, la direction est impersonnelle.
- Personnes fictives, prénoms seuls : Anna, Ben, Clara, David, Ela, Finn, Greta. Fonctions : Disposition, Qualitätsmanagement, Einkauf, Buchhaltung, Personal, Fuhrpark. Aucune donnée réelle, aucun montant, aucune paie.
- **Aucun motif d'absence** hors du jour de la personne elle-même. La Vertretung voit « Funktion zu vertreten ».
- **Aucun chiffre par personne mis en valeur** : pas de couleur de performance, pas de classement. Les jauges, les obstacles et les Aufträge se comptent par fonction. Une case remplie par une seule personne affiche « kleine Gruppe ».
- Les mentions fixes de l'inventaire C.5 restent visibles là où l'inventaire les place.
- Le vocabulaire suit `DECISIONS.md` : « Lernen » pour G3, « Anbieten … » pour B, « Aufgabe » plutôt que « Thema », « Übergabe-Notiz ».
- Le Leitsatz, « Ich werde Gespräche führen, bis wir gemeinsam unsere Ziele erreichen. », est en BAS de page, centré, en 13 px italique `#5F6672`.

## Format technique (rappel)
- Lire `artifact-type/reference/format.md`, déjà résumé ici. Un fichier = un artboard `.dc.html` complet.
- Tête : `<script src="./support.js"></script>` EXACTEMENT. `<x-dc>` contient `<helmet>` (le lien Google Fonts et `body{margin:0}`), puis le markup.
- Le script `<script type="text/x-dc" data-dc-script data-props='{"$preview":{"width":W,"height":H}}'>` contient `class Component extends DCLogic { renderVals(){ return {...}; } }`.
- Les trous `{{x}}` sont des chemins simples, jamais des expressions. Les répétitions passent par `<sc-for list="{{items}}" as="it" hint-placeholder-count="N">`. Les styles variables sont précalculés dans `renderVals()`.
- Fermer chaque élément et mettre chaque attribut entre guillemets. Styles en ligne seulement, sauf `<helmet><style>` pour `body`, `a` et `a:hover`.
- Une PAGE est fluide : pas de largeur fixe en px à la racine, `max-width` + `%`/`fr`/`flex`, et les tableaux larges dans un cadre `overflow-x:auto`.
- Un téléphone fait 390 px de large, à largeur fixe.
- Liens entre écrans : `<a href="Autre.dc.html">`.
