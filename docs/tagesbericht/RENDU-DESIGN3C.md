# RENDU · M8 design3c — Team › Cockpit (+ Offene Punkte), Lesen, Ziele, Kalender

Branche `m3/tb-design3c`, partie de `origin/m9/tb-schrift2` @df25e5eebc. Tout est sous la clé `tagesbericht:design`.
Clé AUS : le rendu d'hier, au même octet (banc `design3c-aus-empreintes`).

## Règles tenues, et ce qu'elles ont empêché

- **Styles.** UN bloc « M8 design3c » dans `src/styles/tagesbericht.js`, posé juste avant le bloc M9. Il n'est donc pas à la fin du fichier, où design3 et design3b ajoutent les leurs, ce qui évite un conflit de fusion. Toutes les règles passent par `.tb-modul[data-design]`.
  - Une seule exception, aussi gardée par la clé : `:root:has(.tb-modul[data-design][data-anker="tagesbericht.team"]) .app-bg::after{box-shadow:none}`. Elle retire la vignette « écran incurvé » de la maison, qui faisait le fondu du bord droit et du bas (3.png défaut 4, 4.png défaut 7).
- **Variables.** En tête du bloc, un repli des `--tbd-*` identique au bloc « M8 design3 » (3c2d297cb2), limité aux variables.
  - Il est bâti sur les jetons de la maison (`--grund`, `--flaeche`, `--st-*`…), eux-mêmes bâtis sur C.
  - Je n'ai pas écrit `${C.x}`, car le banc ② de styles.test interdit tout hex dans la feuille construite.
  - Les couleurs utilisent les alias `--tbd-or*`, parce que le banc ② lit le mot « gold » comme une couleur nommée.
  - J'ai aussi déclaré en repli `.tb-d3-pastille` et `.tb-knopf--leise`, avec les mêmes règles que design3.
- **Bancs de la maison NON relâchés.** Deux demandes de la gérante se heurtent à un banc.
  - **Colonne Personne collante et en-tête collant.** styles.test ② interdit `position:sticky` (seule `.tb-schnell-leiste` y a droit). Au téléphone, les tableaux deviennent donc une **liste** où le nom figure dans chaque ligne. Au bureau, le tableau défile dans sa carte.
  - **Ellipse sur les noms longs.** styles.test interdit `text-overflow` (« les libellés ne sont jamais coupés »). À la place, la carte du Schnellzugriff donne au nom toute la largeur de sa première rangée, la quote passant à la rangée de la barre. Les noms usuels tiennent sur une ligne ; un nom très long passe à la ligne, il n'est jamais coupé.
- **Données.** Aucun appel neuf, aucun RPC, aucune table de paie. Les écrans lisent les mêmes hooks que hier ; seuls la présentation et des sous-lignes tirées des mêmes chiffres changent.

## Cockpit (+ Telefon) et Offene Punkte — FAIT

Fichiers : `TeamCockpit.jsx` (TeamCockpitDesign, wertTeile, HAUPT/NEBEN_KACHELN), `KachelReihe.jsx` (variante haupt|neben), `PersonenKarten.jsx` (KartenDesign), `MonatsMatrix.jsx` (MatrixDesign), `OffenePunkte.jsx`, `styles/tagesbericht.js`.

**3.png :**
1. **Offene Punkte.**
   - Vide : une ligne discrète, une pastille ✓ avec « Offene Punkte · Keine offenen Punkte. ».
   - Avec des points : une carte, avec en tête « Braucht GF · n » et « n dringend », un bouton discret Ausblenden/Anzeigen, une liste à filets fins et les actions à droite.
   - Le panneau espace ses blocs de 40 px : rien n'est collé ni coupé.
2. **Chiffres clés.**
   - Quatre chiffres en grand : Erfassungsquote (avec une fine barre neutre), offene Tage, Gesamtstunden, Ø Std./Tag.
   - Chacun a son surtitre en petites capitales, un chiffre de 36 px tabulaire, une unité plus petite en muted et une sous-ligne tirée des mêmes chiffres.
   - Les six autres chiffres sont dans une bande secondaire, en 6, 3 ou 2 colonnes : aucune tuile orpheline.
   - Les filtres d'hier marchent toujours (aria-pressed, liste filtrée en carte).
3. **Schnellzugriff.**
   - Il n'y a plus de trait de couleur.
   - Le mois est dans l'en-tête de section ; la quote est un chiffre avec une fine barre neutre.
   - 0 % et « Noch nie erfasst » sont en pastille warn.
   - Les avatars sont en teinte douce (`--tb-farbe-fl` / `--tb-farbe`, contraste du banc).
   - La grille est régulière, 3 cartes au plus par rangée.
4. **Fondu du bord droit** : supprimé (vignette retirée, voir plus haut).
5. **Titres de section** : 18 px 650, letter-spacing négatif, méta à droite, 40 px entre les sections et 16 px sous le titre.

**4.png :**
1. **Un seul tableau propre.**
   - Les lignes sont blanches, les filets très légers.
   - Le mois courant est groupé sous un en-tête discret (« NOV ») sur une teinte à peine visible.
   - Le gras porte sur la seule Quote, qui a sa fine barre. Offen > 0 est en pastille warn.
2. **La colonne NOV = Erfasst ? OUI, toujours, en vue Monat.**
   - Le dernier mois est borné à la période (`monateIn` dans `cockpitDaten`), et `teamKennzahlen(basis, m.von, m.bis)` est le même calcul que `teamKennzahlen(basis, von, bis)`.
   - Elle n'est donc affichée qu'une fois quand le dernier mois couvre exactement la période. C'est le cas de Monat, et de KW dans un mois. La case Erfasst ouvre ce mois, comme la case d'hier.
   - En Jahr, ou pour une KW à cheval sur deux mois, les valeurs diffèrent : tous les mois restent, sous un groupe « Zeitraum ».
3. **Mois passés** : des colonnes compactes, « 16/22 » en chiffres tabulaires, avec une mini-barre NEUTRE. Il n'y a d'or nulle part, ni pour les heures ni pour la quote (n° 10). La ligne TEAM GESAMT n'a plus de chaleur non plus.
4. **Lignes** : 54 px, filets `--tbd-line-weich`, survol à peine teinté.
5. **Infobulle native** : supprimée (pas de `title`). L'info est en clair (« 16/22 ») et reste dans l'aria-label.
6. **En-têtes de section** : espacés, la carte a son en-tête propre et son filet entier.
7. **Fondu blanc** : supprimé (vignette).
8. **Bouton « J »** : 96 px d'air sous les panneaux Cockpit, Kalender, Lesen et Ziele.
9. **Téléphone** : une liste, le nom dans chaque ligne (quote, barre, « 14 von 18 erfasst · 4 offen », mois passés). Le défilement reste dans la carte ; il n'y a pas de colonne collante (banc, voir plus haut).

Status-Spiegel et légende suivent la même grammaire de tableau. Les tuiles Ungedeckt, Fristen et Wochenvorrat montées sous le Cockpit sont des cartes calmes, sans trait or, sur une colonne au téléphone.

**Défauts corrigés après coup (capture) :**
1. Les points de la carte Offene Punkte faisaient 450 px de haut, texte centré : une règle d'hier en colonne et un flex-basis de 22rem devenu une hauteur. La ligne est remise en rangée, alignée à gauche.
2. Le tableau était décalé : la classe `tb-cp-wert` (la valeur d'une tuile, en inline-flex) était aussi posée sur les `<td>` de somme, et la cellule n'était plus une cellule. Je l'ai renommée `tb-cp-summen`.
3. Les mini-barres poussaient les chiffres vers le haut, si bien que les chiffres d'une même ligne n'étaient plus sur la même ligne de base. La barre est maintenant posée sous le chiffre (absolute). Les séparateurs de la bande secondaire étaient des ombres arrondies ; ce sont désormais des filets de 1 px.

**Bancs :**
- `design3c-schirme.test.jsx` (Cockpit ①–⑤, Offene Punkte vide et plein) ;
- `design3c-aus-empreintes.test.jsx` (Cockpit Monat, KW, KW sur deux mois, Jahr, bande ; cartes de la prod, dialog, datenschutz) ;
- mis à jour sous la clé AN : `design-cockpit-jahr.test.jsx` (②③④ : NOV en groupe, colonnes de somme identiques à AUS) et `team-cockpit.test.jsx` (préfixes tb-cp-/tb-d3- admis, classes déclarées).

**Mutants :**
- `doppelt = false` (NOV répété) est tué par schirme ③.
- `className="tb-kachel "` sur le chemin AUS est tué par l'empreinte AUS (5/5).

**Captures** (`docs/tagesbericht/captures-design3c/`) : `cockpit-planche*.png`, `cockpit-avant-{1440,1280,390}.png`, `cockpit-rendu-{1440,1280,390}.png`. La démo de la maison a dialog AN, comme la prod.

## Lesen — en cours

## Ziele — en cours

## Kalender — en cours
