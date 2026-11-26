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

## Lesen (Tagesbericht lesen, Person wählen, Jahr · Monat · KW) — FAIT

Fichiers : `PersonLeser.jsx` (deux panneaux sous la clé), `styles/tagesbericht.js` (portée `.tb-lz` et `.tb-lz-bericht` seulement ; MeinTagesbericht, TagEditor et les vues Jahr/Monat/KW de « Mein » ne sont PAS modifiés).

- **Deux panneaux.**
  - À gauche, la liste aérée : surtitre « Wessen Bericht lesen? », monogramme en teinte douce, nom et « n Funktionen ».
  - La personne active est nette (`aria-current`, fond or pâle et filet or).
  - À droite, le rapport ; sans personne choisie, un état vide calme et impersonnel, sans « Sie » ni « du » (n° 11).
- **Typographie de lecture.**
  - Interligne 1,65 et 70 signes au plus par ligne. La taille reste celle de « Schrift / Größe », le choix du lecteur.
  - Les tâches sont séparées par l'espace et un filet fin, sans boîte. La fonction est en surtitre, précédée d'un point.
  - Erledigt et Geplant ont leur libellé de 13 px au-dessus du texte.
- **Zielbezug** : la clé `kompakt` est AN en prod, donc le champ n'est pas rendu (décision de clé, pas de code).
- **Rückmeldung** (dialog AN) : un fil sous sa tâche, avec un trait fin à gauche et un bouton discret ; « Rückmeldungen zum Tag » est en carte.
- **Jahr, Monat, KW lus** : il n'y a plus de chaleur or par mois sur la personne lue (n° 10). Les cartes sont blanches, le mois courant est marqué d'un trait d'encre, et la légende des chaleurs est retirée. Le Monat a des cases blanches et des week-ends muted ; les absences gardent leur teinte douce.
- **Téléphone** : la liste d'abord ; une fois la personne choisie, le rapport seul avec « ‹ Andere Person ».
- **Écart 6 de l'audit**, « 3 colonnes Erledigt / Geplant / Zielbezug » : PARTIEL, par choix. La consigne plus récente (lecture à 65–75 signes, 16 px) l'emporte : trois colonnes dans un panneau de 800 px couperaient chaque ligne vers 25 signes.

**Défauts corrigés après coup (capture) :**
1. Le liseré d'encre de 3 px de la personne active suivait le rayon de la ligne et faisait une virgule : remplacé par un filet or d'1 px tout autour.
2. Les libellés Erledigt et Geplant, en MAJUSCULES espacées, criaient au-dessus d'un texte de lecture : passés en 13 px, 600, casse normale.
3. Au téléphone, le retrait des champs (36 px) mangeait la ligne, et « ‹ Andere Person » était centré : retrait supprimé, bouton aligné à gauche.

**Banc :** `design3c-schirme` Lesen (choix ; une personne lue, une seule `aria-current`). **Mutant :** `aria-current={undefined}` est tué. **AUS** : les empreintes « team lesen », « lesen wahl », « lesen wahl laedt », « lesen tag|kw|monat|jahr ».

**Captures :**
- `lesen-planche.png` (Person wählen), `lesen-tag-planche.png`, `lesen-jmk-planche.png` ;
- `lesen-{avant,rendu}-{1440,1280,390}.png` (choix), `lesen-tag-…`, `lesen-jahr-…`, `lesen-monat-…`, `lesen-kw-…`.

## Ziele (Team) — FAIT

Fichiers : `ZieleTeam.jsx` (mise en page sous la clé), `ZielKarte.jsx` (variante design, passée par ZieleTeam seulement ; MeineZiele ne change pas), `styles/tagesbericht.js`.

- **Grandes cartes calmes**, 3 au plus par rangée.
  - Fonction en surtitre et période. Titre en 18 px.
  - Le stand en grand chiffre, 36 px : la part de l'objectif, puis le texte de mesure d'hier (« 12 → 7 → 4 offen »).
  - Jauge fine bleu nuit, jamais une couleur de performance. Le temps en jauge plus discrète.
  - Pied : « n Bezüge in Berichten » et le Messpunkt.
  - Les gestes (Messpunkt, Meilensteine, Abschließen, Archivieren) sont repliés sous « Bearbeiten ».
- **Hindernis-Tafel** en carte (2/3), à côté d'une **carte d'appel « Neues Ziel »** en bleu nuit (1/3). Celle-ci contient le formulaire d'hier, replié ; ouverte, elle devient claire pour que les champs restent lisibles.
- **Entwicklungsziele** en carte, une ligne par objectif : nom, titre, dates, pastille « Stand ». Le formulaire d'hier suit.
- **Données absentes** : la planche (maquette Ziele) montre une pastille « Auf Kurs / Knapp / Hinter Plan » et « Ziel 10 % ». Ni ce jugement ni une valeur cible séparée n'existent dans le code (`messStand` rend une part et un texte). Je ne les ai pas inventés.

**Défauts corrigés après coup (capture) :**
1. L'en-tête de la Hindernis-Tafel coupait les mots (« RÜCK-MEL-DUNG »), en petites capitales sur 4 lignes : casse normale, sans césure, aligné en bas.
2. La ligne « kleine Gruppe » d'une fonction était coupée (« klei ») et alignée à droite : alignée à gauche, en italique muted, sur toute la ligne.
3. La rangée « Team gesamt » gardait l'aplat beige du tableur : fond transparent et filet au-dessus.

**Banc :** `design3c-schirme` Ziele. **Mutant :** ZielKarte sans `variante="design"` est tué. **AUS** : les empreintes « team ziele » et « ziele ».

**Captures :** `ziele-planche.png`, `ziele-{avant,rendu}-{1440,1280,390}.png`.

## Kalender (+ Telefon) — FAIT

Fichiers : `TeamKalender.jsx` (KalenderDesign sous la clé), `styles/tagesbericht.js`, `__tests__/personen-farbe.test.jsx`.
- Sous la clé, le monogramme du Kalender est lu dans la colonne des noms (`data-profil-name`).

**Bureau :**
- **Grille personnes × jours aérée.** Cases de 42 × 52 px, filets très légers.
- **Aujourd'hui** : une colonne à peine teintée (or pâle) et la date dans un rond bleu nuit.
- **Week-ends** en muted.
- **États en pastilles douces** :
  - erfasst : point vert plein de 10 px sur un fond de case vert très doux ;
  - offen : anneau plein de 2 px, warn, 10 px ;
  - Urlaub, Krank, Frei, Feiertag : pastille dans leur teinte douce ;
  - un jour de travail (Büro, Einsatz…) n'est qu'un point « erfasst », sans aplat de couleur.
- **Survol** de ligne et de colonne subtil. La colonne est gérée par `:has` sur les 32 premières colonnes, ce qui couvre Monat et KW ; en Jahr, la ligne seule.
- **Légende discrète**, réduite aux états et aux absences.
- **Aucune infobulle native** : le lecteur d'écran garde « Nom · Datum · État ».
- **Colonne Personne et en-tête collants : PAS FAIT tel quel, banc ② (sticky interdit, non relâché).**
  - La colonne des noms vit à côté du cadre qui défile : elle reste donc à l'écran pendant le défilement horizontal, sans `position:sticky`. Chaque rangée garde son nom (`role=rowheader`, masqué à l'œil).
  - L'en-tête des jours ne colle pas au défilement vertical. Avec quelques personnes, la grille tient à l'écran.

**Téléphone** : une vraie vue, une carte par personne (nom, « n erfasst · n offen », son mois en 7 colonnes Mo–So à partir du bon jour). Chaque jour est un bouton de 44 px qui ouvre le jour.

**Défauts corrigés après coup (capture) :**
1. Tous les jours saisis portaient une pastille bleue « Büro », puisque chaque statut de travail est un statut de la maison : la grille redevenait un aplat. La pastille est réservée aux absences ; le travail saisi n'a plus qu'un point.
2. La légende disait « Feiertag » deux fois et listait tous les statuts de travail : réduite aux états et aux trois absences.
3. La légende ne ressemblait pas à la grille (Feiertag en point or, Heute en anneau or) : pastille et rond bleu nuit, comme dans les cases.

**Banc :** `design3c-schirme` Kalender. **Mutant :** décalage du premier jour à 0 est tué. **AUS** : les empreintes « team kalender » et « kalender ».

**Captures :** `kalender-planche.png`, `kalender-planche-telefon.png`, `kalender-{avant,rendu}-{1440,1280,390}.png`.

## Retours de la coordinatrice (27.11), après les captures

- **Ziele** : ZielKarte (variante design) et la mise en page de ZieleTeam sont livrées. Cartes 3/2/1 colonnes, chiffre de 36 px, jauges fines, Hindernis-Tafel et carte d'appel côte à côte, Entwicklungsziele en lignes. Revérifié à 1440, 1280 et 390.
- **Offene Punkte** : trois « Öffnen » or à la suite, c'était trop d'or.
  - « Öffnen » passe en secondaire (`tb-knopf tb-cp-oeffnen`, contour neutre, encre ; or pâle au survol).
  - « Erledigt » passe en fantôme (`tb-knopf--leise`, muted).
  - Banc : `design3c-schirme` Offene Punkte. Mutant : « Öffnen » remis en `tb-knopf-prim` est tué.
- **Kalender** : les points étaient trop pâles et trop petits.
  - Ils font 10 px au bureau et 8 px au téléphone, au lieu de 8 et 6 px.
  - erfasst : plein, vert de la maison (6,4:1 sur la carte).
  - offen : anneau plein de 2 px, ambre de la maison (5,6:1), au lieu d'un pointillé de 1,5 px.
  - Le fond de case « erfasst » est vert très doux (`--tbd-ok-fl` à 55 % sur la carte), sans aplat criard.
  - Le week-end garde son fond muted : sa règle vient après « erfasst », au même poids.
  - La légende suit (points de 10 px, anneau « offen »).
  - Banc : `design3c-schirme` Kalender (règles CSS). Mutant : l'anneau « offen » remis en pointillé est tué.
- **Lesen, rapport ouvert** (`lesen-tag-rendu-*`) : la typographie de lecture est en place.
  - Titre du jour, étiquettes de 13 px, texte de 16 px à 1,65, au plus 70 ch, tâches séparées par l'espace et un filet.
  - Le fil de la Rückmeldung est un trait à gauche ; « Rückmeldung schreiben » reste l'action, en contour.
  - Défaut corrigé : « Erledigt ohne Antwort » sortait de l'alignement du fil et pesait autant que la Rückmeldung. Il s'aligne maintenant sur le fil, en fantôme.
- **Toast « Aus dem Wochenplan abgeleitet… »** : il chevauche la carte Josan en bas à droite (visible sur `kalender-rendu-1440` et `ziele-rendu-1440`). Ce n'est **pas** de mon périmètre (toast de la maison, hors `tagesbericht/**`) et je n'y ai pas touché. À reprendre par le propriétaire du toast ou de la carte Josan.
- **Bancs remesurés, à dessein** :
  - Sous la clé design, `kompakt-aus-empreintes` (cartes « saisie an » et « saisie an, kompakt aus » : team cockpit, kalender, lesen) et `fixtures/signale-aus-empreintes.json` (cartes Modul + Design : team cockpit ; « team vertretung » rend le Cockpit quand Vertretung est éteinte) épinglent le rendu design **AN** de mes écrans.
  - Ces empreintes sont remesurées par leurs propres bancs, avec une note de source. Les autres sont inchangées.
  - La clé design AUS reste au même octet (`design3c-aus-empreintes`).
- **Banc ⑧ de parcours-complet** (aucun sélecteur dans deux sections) : mon repli `.tb-modul[data-design]{--tbd-*}` doublait le sélecteur nu de la Stufe A. Il s'écrit maintenant `.tb-modul[data-design]:where(*)` : même poids, autre écriture. Le banc n'est pas relâché.

## Écart 15 (« Nur lesen » de l'Admin sans dialog) — PAS FAIT, sans objet en prod

- `AdminLeseQuelle` (NurLesen.jsx) lit `usePunkteOffen`, c'est-à-dire le RPC du dialog. Elle n'est montée que sous `designAn() && dialogAn()` (TagesberichteTeam.jsx).
- En prod, dialog est AN : la vue est donc déjà active.
- La rendre indépendante de dialog ajouterait un appel réseau quand dialog est AUS, ce que le brief interdit. Cela toucherait aussi le cadre Team (TagesberichteTeam.jsx), qui appartient à design3.
- Je n'y ai pas touché.

## Données absentes

- Ziele : la pastille d'état « Auf Kurs / Knapp / Hinter Plan » et la valeur cible chiffrée (voir § Ziele). Elles ne sont pas inventées.

## Vote PAIE

**OUI** : rien de paie n'est touché. Aucune table, fonction ou écran de paie ; aucune migration ; aucun appel réseau ni RPC neuf.
