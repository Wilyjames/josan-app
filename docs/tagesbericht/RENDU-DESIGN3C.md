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

## 2e passe Cockpit (GF : « bâclé », « écran des années 80 ») — FAIT, puis la même grille sur Kalender, Lesen et Ziele

**Couche de design3.** `m3/tb-design3` @23755ec9a8 est fusionné. Ses jetons sont repris : `--tbd-sektion` 64, `--tbd-grille-gap` 24, `--tbd-zeile` 56 et `--tbd-zelle-x` 20. Mon repli de jetons et d'utilitaires est **supprimé**, il n'y a donc plus de doublon.

**Défauts corrigés :**
1. **Barre de période** (Cockpit, Kalender, Lesen ; elle vit dans le cadre, sous `.tb-modul[data-design]`, et je l'ai refaite en CSS seul, sans balise neuve) :
   - à gauche, un contrôle segmenté plat de 320 px : piste `--tbd-line-weich`, 40 px de haut, rayon 10, marge 4 ;
   - le segment actif en carte, encre, graisse 600, sans or ni dégradé ;
   - à droite, un seul groupe « ‹ Nov 2026 › » (boutons de 36 px, titre de 16 px en 600) suivi d'un « Heute » discret ;
   - le tout sur une ligne, sur les verticales de la grille.
2. **Grille unique de 12 colonnes au pas de 24, 1200 px au plus, centrée.**
   - Kennzahlen : 4 cartes de 3 colonnes.
   - Bande secondaire : 6 cellules de 2 colonnes. Le filet tombe au milieu de la gouttière et chaque chiffre commence sur une colonne, à +32 px. Sous 1060 px de contenu, la bande passe à 3 × 4 colonnes.
   - Schnellzugriff : **4 cartes de 3 colonnes**, pile sous les Kennzahlen, à 1440 comme à 1280. Au-delà de 4 personnes, des rangées complètes.
   - 64 px entre les sections, 24 px entre un titre et son contenu comme entre deux cartes ; les cartes d'une rangée ont la même hauteur.
3. **Tableaux « Erfasste Tage » et « Arbeitsstunden »** : une carte par tableau, titre et sous-titre dedans, padding de 32.
   - `table-layout:fixed`, Person sur 28 %, colonnes numériques de même largeur.
   - En-tête et cellules ont la même marge droite (20 px), et le dernier bord est à 32 px, comme le titre.
   - Plus aucune mini-barre : « 3 / 22 » en chiffres tabulaires, le dénominateur en muted ; « 79 % » seul.
   - « Nov » centré sur son groupe, sans teinte.
   - **Offen** en chiffre simple. Seul un écart réel (5 jours ou plus) prend `--tbd-warn`, en texte, sans pastille.
   - TEAM GESAMT sous un filet plus marqué (`--linie-stark`), sans aplat.
   - En vue Jahr (12 mois et 4 totaux), la table prend la largeur de ses chiffres et défile dans sa carte. Le banc « aucune largeur > 360 px » n'est pas relâché.
4. **Status-Spiegel** : il tient dans sa carte à 1440 et 1280, sans défilement.
   - Person sur 18 %, Verteilung sur 10 %, et les 12 colonnes numériques à parts égales.
   - Les colonnes sont groupées en familles, Präsenz, Abwesenheit et Einträge, avec un filet entre les familles.
   - Les en-têtes passent sur deux lignes aux bonnes césures (traits d'union conditionnels, en allemand seulement ; le nom accessible reste le libellé entier). Sous « Einträge », les libellés courts sont « Aufgaben » et « geplant ».
   - Les chiffres sont centrés, et les zéros en muted.
   - « erfasste Tage » et « offene Tage » quittent le Spiegel sous la clé. Le tableau « Erfasste Tage » juste au-dessus les montre déjà (Erfasst, Offen). Hors clé, rien ne change.
   - Au téléphone, le tableau défile dans sa carte.
5. **Offene Punkte** : 24 px par ligne ; une colonne d'actions de 11,5 rem, alignée, avec « Öffnen » en contour et « Erledigt » en texte.
6. **Blocs du bas** (Ungedeckte Funktionen, Fristen, Wochenvorrat) : mêmes cartes (padding de 32, 24 px sous le titre), 64 px entre eux, tuiles chiffrées sur 4 colonnes au pas de 24.
7. **Ziele** : 3 cartes de 4 colonnes. La Hindernis-Tafel et l'appel « Neues Ziel » sont pleine largeur : l'appel devient une bannière, texte à gauche et bouton à droite, et la Hindernis-Tafel est en `table-layout:fixed`.
   **Lesen** : la liste sur 3 colonnes (la largeur d'une Kennzahl) et le rapport sur 9.
   **Kalender** : 24 px entre la carte et la légende.

**Mesures Playwright** (démo de la maison, Chromium, deviceScaleFactor 1) :

| | 1440 | 1280 |
|---|---|---|
| Kennzahlen x | 320–572 · 596–848 · 872–1124 · 1148–1400 | 320–532 · 556–768 · 792–1004 · 1028–1240 |
| Schnellzugriff x | 320–572 · 596–848 · 872–1124 · 1148–1400 (identique) | 320–532 · 556–768 · 792–1004 · 1028–1240 (identique) |
| Hauteurs (Kennzahlen, Schnellzugriff) | 184 ×4, 185 ×4 | 184 ×4, 224 ×4 |
| Écarts entre sections | 64 ×8 | 64 ×8 |
| En-tête / cellule, bord droit (Erfasste Tage) | 732/732 · 862/862 · 991/991 · 1120/1120 · 1250/1250 · 1367/1367 | 668/668 · 778/778 · 889/889 · 999/999 · 1109/1109 · 1207/1207 |
| En-tête / cellule, bord droit (Arbeitsstunden) | 758/758 · 913/913 · 1069/1069 · 1224/1224 · 1367/1367 | 690/690 · 822/822 · 955/955 · 1087/1087 · 1207/1207 |
| Largeurs des colonnes numériques | 129 ×6 ; 155 ×5 | 110 ×6 ; 132 ×5 |
| Status-Spiegel scrollWidth / clientWidth | 1078 / 1078 | 918 / 918 |

**Bancs :** `design3c-schirme` ⑥ (chiffres seuls, Offen ≥ 5 en warn, familles du Spiegel sans doublon, zéros muted, piste du segmenté, 4 colonnes de Schnellzugriff, Spiegel fixe).
**Mutants tués :**
- seuil d'Offen à 1 ;
- Spiegel avec « erfasste Tage » et « offene Tage » remis.

**Empreintes design AN remesurées** (Cockpit) : `kompakt-aus-empreintes` et `fixtures/signale-aus-empreintes.json`. La clé AUS reste au même octet.

**Captures :**
- `cockpit-avant2-{1440,1280}.png` : le rendu jugé « bâclé » ;
- `cockpit-rendu-{1440,1280,390}.png` ;
- `{kalender,lesen,lesen-tag,ziele}-rendu-{1440,1280,390}.png`.

## 3e passe : « encore plus premium », puis la charte validée (CHARTE-COCKPIT-VALIDEE.md) sur tous mes écrans — FAIT

**Cockpit :**
- **Titres de section** en 20 px et 600, le sous-titre en muted 13 px sur la même ligne de base.
- **Kennzahlen :**
  - le chiffre en 40 px et 600, tabulaire, à -0,02 em ; l'unité en 15 px muted ;
  - le surtitre en 12 px, 600, 0,06 em ;
  - la jauge de 4 px en `--tbd-ink`, sur une piste line-weich.
- **Cartes :** padding de 28 au bureau (`--tbd-pad` local aux quatre panneaux), filet line-weich, rayon 16. Une seule ombre très douce, posée par un jeton local `--tb3c-schatten` : 0 1 2 et 0 8 24, sur `--schleier` à faible part.
- **Tableaux :** en-têtes en 12 px, 600, 0,06 em, en capitales (césure possible sur deux lignes). Ligne TEAM GESAMT en 600, sur un fond line-weich très léger, sous un filet supérieur.
- **Aucune carte dans une carte :** les tuiles de « Ungedeckte Funktionen » et de « Wochenvorrat » deviennent des cellules à filets. Elles tombent sur les verticales des Kennzahlen : la rangée court d'un bord de la carte à l'autre, sur 4 colonnes au pas de 24, chaque cellule à +28.
- **« Fristen der Woche » vide :** une ligne (titre et semaine, texte muted, flèches à droite), 102 px au lieu d'une carte haute.
- **Infobulle noire :** c'est le toast de la maison, « Aus dem Wochenplan abgeleitet… », qui s'affiche quelques secondes au chargement, sans survol. Les captures attendent maintenant qu'il disparaisse, souris hors de l'écran. Le toast lui-même n'est pas de mon ressort.

**Kalender :**
- Les colonnes de jours sont en `minmax(20px,1fr)` : le mois entier tient à 1440 (862/862) et à 1280 (702/702), comme la KW.
- Grille blanche, week-ends à peine teintés. « Heute » est marqué d'un filet `--tbd-or-tief` de 2 px en haut de la colonne, sans aplat ni rond.
- Points pleins de 8 px ; légende en 13 px, 24 px entre les items.
- Plus de grand vide : panneau sans marge basse, 65 px de la légende à la citation.

**Josan denkt mit et la citation :**
- 64 px au-dessus de chacune.
- La carte Josan prend le même style (filet line-weich, rayon 16, ombre douce) et la même verticale que le contenu.
- Un seul filet or de 2 px, celui de la maison (`::before`). Le mien faisait double filet et a été retiré.
- Je règle ce style depuis `tagesbericht.js`, gardé par `:root:has(.tb-modul[data-design][data-anker="tagesbericht.team"])`. Ailleurs, rien ne change.

**Lesen :**
- Lecture en 16 px, interligne 1,7, au plus 72 ch.
- Le mois lu forme une seule carte blanche, les jours en cellules à filets : week-end teinté, « Heute » en filet or de 2 px, KW à plat.
- Flèches de 36 px.

**Banc 390 de la maison (non relâché) :** au téléphone, la barre de période garde trois segments qui se partagent la piste, puis « ‹ période › Heute ».

**Mesures finales (Playwright, souris hors écran) :**

| | 1440 | 1280 |
|---|---|---|
| Kennzahlen = Schnellzugriff (x) | 320–572 · 596–848 · 872–1124 · 1148–1400 | 320–532 · 556–768 · 792–1004 · 1028–1240 |
| Surtitre des Kennzahlen = valeur des tuiles du bas (x du texte) | 349 · 625 · 901 / 349 · 625 · 900 | 349 · 585 · 821 / 349 · 585 · 820 |
| Écarts entre sections (Cockpit) | 64 ×8 | 64 ×8 |
| En-tête / cellule, Erfasste Tage | égaux au pixel (732 … 1371) | égaux (668 … 1211) |
| En-tête / cellule, Arbeitsstunden | égaux (758 … 1371) | égaux (690 … 1211) |
| Status-Spiegel sw / cw | 1078 / 1078 | 918 / 918 |
| Kalender Monat et KW sw / cw | 862 / 862 | 702 / 702 |
| Lesen (Tag, KW, Monat, Jahr) sw / cw | 804 / 804 (Monat 786 / 786) | 684 / 684 (Monat 666 / 666) |
| Ziele, Hindernis-Tafel sw / cw | 1022 / 1022 | 862 / 862 |
| Écarts entre sections (Lesen, Ziele) | 64 | 64 |

**Ce qui reste :**
- **Kalender Jahr :** 365 colonnes de jours, qui défilent dans la carte (7310 / 862). Faire tenir l'année demanderait une autre vue (12 mois agrégés) : PAS FAIT.
- **Bouton flottant « J » (`.jd-knopf`, maison, fixé à 16 px du coin) :** il recouvre le bord droit des cartes pendant le défilement, et ne recouvre plus rien en fin de page. L'éviter partout demanderait une marge droite réservée sur tout le module.
- **Tailles brutes de 16, 20 et 40 px** (la charte les demande ; l'échelle `--tbd-t-*` n'a pas ces valeurs) : aucun banc tagesbericht ne les refuse.
- **design-matrix-browser ①** (MonatsMatrix classique sous la clé, en-tête « collé à droite » à 0,01 px près) échoue déjà sur `m3/tb-design3` @23755ec9a8 seul. C'est la base des tableaux de design3, pas mon bloc : je n'y ai pas touché.

**Captures** (`docs/tagesbericht/captures-design3c/`), prises souris hors écran : `{cockpit,kalender,kalender-kw,kalender-jahr,lesen,lesen-tag,lesen-kw,lesen-monat,lesen-jahr,ziele}-rendu-{1440,1280,390}.png`. L'état d'avant cette passe est dans `cockpit-avant2-{1440,1280}.png`.

## Écart 15 (« Nur lesen » de l'Admin sans dialog) — PAS FAIT, sans objet en prod

- `AdminLeseQuelle` (NurLesen.jsx) lit `usePunkteOffen`, c'est-à-dire le RPC du dialog. Elle n'est montée que sous `designAn() && dialogAn()` (TagesberichteTeam.jsx).
- En prod, dialog est AN : la vue est donc déjà active.
- La rendre indépendante de dialog ajouterait un appel réseau quand dialog est AUS, ce que le brief interdit. Cela toucherait aussi le cadre Team (TagesberichteTeam.jsx), qui appartient à design3.
- Je n'y ai pas touché.

## Données absentes

- Ziele : la pastille d'état « Auf Kurs / Knapp / Hinter Plan » et la valeur cible chiffrée (voir § Ziele). Elles ne sont pas inventées.

## Vote PAIE

**OUI** : rien de paie n'est touché. Aucune table, fonction ou écran de paie ; aucune migration ; aucun appel réseau ni RPC neuf.
