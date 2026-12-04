# Refonte visuelle Projekte + LN — cahier commun (M3, 04.12)

Ordre de la propriétaire, 04.12, fenêtre M3 (verbatim) : « retravaille tous les écrans de Projekte et LN en profondeur, en rendant le CSS plus harmonieux et plus premium… tout doit être harmonieux, premium et raffiné… corrige tout ». Avant cela : « c'est catastrophique », « tu bâcles le code express ».

## Qui fait quoi
Chacun touche UNIQUEMENT son périmètre, pour éviter les conflits.

| Poste | Périmètre |
|---|---|
| M9 | Bannière des puces (App.jsx, `.geld-banner .wchip`), PlanungsPanel `.pa2-leer`, barre d'onglets sombre du module LN (« Zu prüfen / Fehlend 9 / Abrechnung 8 / Woche / Archiv ») |
| M11 | Projekte : liste et Baustellen-Register, carte Preiskatalog, détail du projet → grille SOLL, Nachträge, Register |
| M12 | Projekte : détail du projet → en-tête et chiffres clés, LN-Modus, Machbarkeit prüfen ; écran LN-Versand (E-Mail) |
| M13 | Module LN : onglets Zu prüfen, Fehlend, Abrechnung, Woche, Archiv ; écran « RE setzen / Rechnungen / Tankbelege » |

## Le style cible
La référence est le Planungsassistant. Les règles suivantes valent pour tous les écrans ci-dessus.

1. **Une seule échelle typographique.** Utiliser les jetons `--t-*`/`--fs-*` et `--fw-*` existants, jamais de px en dur.
   - Titre de carte : 1 niveau. Titre de ligne : 1 niveau en dessous. Méta (dates, numéros, fichiers) : `--t-klein`, `--tx-muted`.
   - **Au plus 2 graisses par carte.** Jamais un titre de ligne plus gros que le titre de la carte (exemple d'erreur : « Mo 23.11.26 · Infrago · A867441 » en ~20 px gras dans RE setzen).
2. **Espacements sur la grille `--sp-*`.**
   - Même marge intérieure pour toutes les cartes. Aucun contenu ne touche le bord : LN-Versand est coupé à gauche aujourd'hui.
   - Hauteur de ligne de liste régulière et compacte : le Baustellen-Register a ~75 px entre deux lignes aujourd'hui.
3. **Champs.**
   - Hauteur unique pour input, select et date. Largeur selon le contenu (pas un select pleine largeur pour 3 options).
   - Libellé au-dessus, aligné sur la grille. Une case à cocher sur la même ligne que son libellé, libellé cliquable.
   - Les boutons d'une ligne de champs sont alignés sur la ligne de base des champs.
4. **Puces et pastilles.**
   - Une seule taille de puce dans toute l'app, la `.pa2-chip` du Planungsassistant.
   - Une couleur de texte par puce. Fond pâle + texte de la même famille de teinte.
   - Les jours (« Mo 30.11.26 », « Tage ohne LN ») sont des puces normales, pas des boutons géants à bordure épaisse.
5. **Boutons.**
   - Les 3 variantes existantes seulement (primaire, secondaire, discret), à la hauteur des champs.
   - Pas de bouton-pilule géant. Pas de bouton beige pâle qui a l'air désactivé quand il ne l'est pas.
6. **Tableaux.**
   - En-tête discret (`--t-klein`, majuscules légères ou non, `--tx-muted`). Chiffres alignés à droite, tabulaires.
   - Les colonnes de toutes les lignes s'alignent.
   - Une table vide affiche UN état vide propre, pas des en-têtes nus.
   - En 390 px : présentation empilée (carte par ligne), jamais un défilement horizontal géant.
7. **Encadrés d'aide et d'état.**
   - Une seule forme : `tb-hinweis` ou la note du Planungsassistant.
   - Pas d'empilement de boîtes en pointillés. Les encadrés d'attente (« Wartet auf den Leistungsnachweis des Sakra ») sont discrets, avec des actions en boutons secondaires normaux.
8. **Répétitions.** Ne pas afficher deux fois la même information (« Arge Stölting · Arge Stölting » : quand Kunde = Baustelle, une seule fois).
9. **Icônes.** Les icônes du design system, alignées sur le texte, à la même taille partout. Pas d'emoji isolés de tailles diverses (📎 🛠 ⭐ ⌛ 💶).
10. **Clair ET sombre** se vérifient tous les deux. Contraste AA au minimum.

## Contraintes
- Présentation seulement : aucun calcul, aucune donnée, aucun droit, aucun texte métier ne change, sauf la règle 8 (affichage).
- `design.schrift-einheitlich` reste vert. Pas de lookbehind. MAX_ASSETS 140 n'est pas relevé.
- Branche `<poste>/…-format-1204` à partir de `origin/m3/train14-1204` @5a569445de.

## Preuve exigée (sans elle, M3 ne pose rien)
- Captures Chromium AVANT et APRÈS de chaque écran du périmètre, en 390 et 1280, clair et sombre, avec des données réalistes.
  - Dépôt : `travail/<poste>/captures-format-1204/`.
  - Noms de personnes masqués ou inventés dans les captures.
- Le poste regarde lui-même chaque image et écrit un tableau « défaut → corrigé, capture X ».
- Bancs Chromium d'alignement : bornes des colonnes égales, aucun débordement horizontal en 390, case à cocher et libellé sur la même ligne, au plus 2 graisses par carte.
- M3 regarde les captures avant de poser.
