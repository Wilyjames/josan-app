# RENDU · Design3b — les planches TB.2 en prod (Stamm, Stand, Lernen, Vertretung, Aufträge, Abläufe, Zielgespräche, Bestätigungen)

Branche `m3/tb-design3b`, partie de `origin/m9/tb-schrift2` @df25e5eebc. Repris du travail non committé d'un premier agent
(gardé : en-tête du Stamm, `data-design` du Stand, les deux bancs), puis le CSS retravaillé en profondeur selon les quatre
messages de la GF relayés par la coordinatrice (« ultra premium », « aéré », « confortable »), puis une **2e passe**
demandée par la coordinatrice sur les captures (Stamm en une colonne, Signale, Stand en cartes de groupe, chasse aux
traits colorés, aux aplats beige et aux boîtes dans les boîtes).

Tout passe derrière `tagesbericht:design`. Clé AUS : rendu d'hier à l'octet (bancs d'empreintes ci-dessous). Les portes des
autres clés (vertretung, auftrag, ablauf, zielgespraech, ziele, lernen, erinnerung…) sont inchangées.

## 3e passe (27.11.2026) — la charte du Cockpit validé, sur tout le périmètre

La propriétaire a validé le Cockpit de référence (m3/tb-design3c) : « tous les écrans doivent suivre cette logique »
(charte : `bus/travail/M8/design/CHARTE-COCKPIT-VALIDEE.md`). Périmètre : Stamm, Signale, Stand, Lernen, Aufträge,
Abläufe, Vertretung, Zielgespräche. Bestätigungen : hors périmètre (M9).

**Fusion.** `m3/tb-design3` @266d2698a6 (sa tête, qui contient la couche montée 23755ec9a8) fusionnée dans design3b. Le
repli `--tbd-*` de design3b est retiré : un seul jeu de jetons, celui de design3 (`:root .tb-modul[data-design]`,
`--tbd-sektion` 64, `--tbd-grille-gap` 24, `--tbd-zeile` 56, `--tbd-zelle-x` 20 ; téléphone 40/16/12). Seules variables
locales : `--tb3b-feld` et `--tb3b-titel` (= `--fs-2xl` + 1 px = 20 px, aucune taille brute). Le bloc design3b reste le
dernier de la feuille. Hérité de design3 et corrigé à la fusion (banc schrift-einheitlich, vert sur design3b, rouge sur
design3) : 11 tailles brutes passées sur `--fs-*` (11/13/15/22/26 à l'identique, 14 → 13, 28 → 30 — `design3-browser`
attend désormais 30 px pour le titre Team) et `var(--tbd-font)` → `var(--jf)`.

| Écran | Fait |
|---|---|
| Socle (tous) | Titres de section 20/600 ; champs (et DatumFeld) de 44 ; libellés 13/600 au-dessus ; 24 px entre les champs d'une rangée. |
| Stamm + Signale | 64 px entre Stamm, Signale et Angaben (le panneau porte l'écart, plus de marge basse) ; nom de fonction en 18 px dans un champ de 44 ; une seule action or par bloc (Übergabe vorbereiten / Alle Vorschläge übernehmen / Speichern). |
| Stand | Période en contrôle segmenté plat (piste line-weich, actif blanc à ombre douce ; plus d'or) ; cartes de groupe à 24 px ; plus de retrait de 14 px (la vue, module à clé dans le module, reprenait la marge de page). |
| Lernen | Trois cartes par rangée sur la grille (largeur = (100 % − 2 × 24) / 3), même hauteur, orphelines centrées ; 2 au-dessous de 1024, 1 au téléphone ; « Ablehnen » sur la ligne de l'action. |
| Vertretung | La section est LA carte (filet doux, ombre seule) ; les trois chiffres en cellules séparées par un filet (plus de carte dans la carte) ; tableaux `table-layout:fixed`, 1re colonne 18 %, 10 colonnes de jours égales, en-têtes centrés sur leurs chiffres, aucun défilement à 1440 ni 1280 ; zéros de la Last en muted (`data-null`, posé sous la clé seulement) ; formulaire Person / Von / Bis sur 3 × 4 colonnes. Téléphone : le tableau défile dans sa région (plus de coupure lettre à lettre). |
| Aufträge | Formulaire sur 8 colonnes de 12, Frist Tag / Uhrzeit côte à côte, « Aufträge der letzten 60 Tage » sous un filet. |
| Abläufe | 24 px entre les deux cartes ; titres 20/600. |
| Zielgespräche | Titre 20/600, cartes à 24 px ; état vide en une ligne muted. |

**Mesures Playwright** (`cap3.mjs`, démo `?demo=dispo`, Administrator ; panneau du Team = 320 → 1400 à 1440, 320 → 1240 à 1280) :

| Écran | Bords G/D des rangées (1440 · 1280) | Écarts entre sections | Tableaux | scrollWidth − clientWidth |
|---|---|---|---|---|
| Stamm (6 onglets) | 320/1400 · 320/1240, identiques pour les 3 sections | 64, 64 | — | 0 |
| Stand | 320/1400 · 320/1240 (avant : 334/1386) | — (cartes à 24) | — | 0 |
| Lernen | 320/1400 · 320/1240 | — | — | 0 |
| Vertretung | 320/1400 · 320/1240 | — | 2 × fixed ; jours 83 px (1440) / 70 px (1280), tous égaux ; centre en-tête − centre chiffre ≤ 0,5 px ; table et région 0 (avant : région +74 et +51 px à 1440) | 0 |
| Aufträge, Abläufe | 320/1400 · 320/1240 | — | — | 0 |
| Ziele + Zielgespräche | 320/1400 · 320/1240 | 64 | (ZieleTeam, design3c) fixed, 0 | 0 |

À 390 : 0 px de débordement de page sur chaque écran.

**Captures** : `docs/tagesbericht/captures-design3b/p3/<écran>__avant_<1440|1280|390>.png` (7bff61e890, avant cette passe)
et `…__apres_…` (cette passe), souris hors de l'écran. La vue autonome « Stand » du menu n'existe plus après design3
(banc design3-stand-menue) : seule sa capture « avant » est gardée.

**Reste** : Signale garde sa ligne en flex (colonnes alignées par largeurs fixes, pas sur la grille de 12) ; HinweisAngaben
(sous le Stamm, hors périmètre) garde son titre de 13 px ; Zielgespräche et Abläufe sans données en démo (états vides seuls).

## Par planche

| Planche | État | Ce qui est fait / pourquoi |
|---|---|---|
| Team · Stamm · Funktionen | **fait** (écart voulu) | En-tête « Stammdaten Tagesbericht » + phrase (JSX sous la clé). **2e passe : UNE colonne** (en-tête, onglets, « Was sich ändert », carte de l'onglet, pleine largeur, 1200 au plus) — la grille 3fr · 2fr de la planche est abandonnée sur demande (liste étroite à droite d'un vide). Chaque fonction sur UNE ligne : le nom en 18 px dans un champ discret (cadre au survol/focus), ↑ ↓ « Umbenennen » « Archivieren » en fantômes à droite ; « Name » masqué à l'œil (lu par le lecteur d'écran) sauf « Name (archiviert) », qui dit l'état. « Neue Funktion » : champ + bouton sur une ligne. |
| Team · Stamm · Aufgaben | **fait** | Même grille ; le rang en petite pastille devant le titre, titre large, date et actions à droite, « Frist » dessous. |
| Team · Stamm · Zuordnungen | **fait** | Nom en gras sur sa ligne, le reste dessous, « endet ab » et « Beenden » à droite ; Vertretung = ligne teintée bleu très pâle (2e passe : plus de trait pointillé à gauche ; le mot « Vertretung » est dans la ligne). |
| Team · Stamm · Funktion übergeben | **fait** | Libellés 13 px au-dessus à 6 px du champ, quatre choix sur une ligne au bureau, la case « Die bisherige Person wird Vertretung » et son libellé sur une ligne, action principale or. |
| Team · Stamm · Personen | **fait** | Une ligne par personne au bureau : monogramme + nom à gauche, trois choix et « Übernehmen » fantôme à droite. |
| Team · Stamm · Einstellungen | **fait** | Même socle de formulaire. |
| Team · Stamm · Zustände | **fait** | En une colonne, « Gespeichert — n Änderungen » et les erreurs restent à leur place dans le flux (en tête, avant « Was sich ändert »). Conflit 40001 : texte et bouton existants. |
| Signale (dans le Stamm, M9) | **fait en CSS** (JSX de M9 intouché) | Carte blanche sans trait doré ; la proposition en titre 15 px (« Vorschlag: disposition · Schichten mit Problem klären »), le code `schicht_problem` en 12 px muted après ; « Aufgabe nicht im Stamm » / « archiviert » / « Vorschlag nicht im Stamm » en petite note muted à pastille ; seule la vraie erreur (`funktion_fehlt` d'une règle posée) reste en pastille rouge ; Funktion et Aufgabe en deux choix alignés ; « aktiv » en interrupteur (case redessinée, mot à côté) ; « Übernehmen » secondaire à droite — l'or reste à « Alle Vorschläge übernehmen ». **Reste (JSX de M9)** : le préfixe « Vorschlag: disposition · » est dans le même texte que le libellé humain ; le séparer demande le JSX. |
| Tagesbericht · Stand (+ Telefon) | **fait** | 2e passe : UNE carte par groupe (« Nicht auf dem Laufenden », « Auf dem Laufenden »), titre en petites capitales dedans, personnes en lignes à filet fin ; plus de trait coloré à gauche ; statut en pastille (« 2 Tage offen » warn, « Auf dem Laufenden » ok) à côté du nom ; jours en petites pastilles neutres ; « Erinnern » secondaire à droite (dessous au téléphone) ; l'aperçu « An: … » à plat sous un filet. |
| Vorschläge für feste Aufgaben (Lernen) | **fait** | Grille de cartes blanches sans trait coloré ; 2e passe : plus d'aplat beige — « Als Aufgabe übernehmen » secondaire blanc, « Ablehnen » fantôme muted. |
| Tagesberichte Team – Vertretung | **partiel** | Tableaux pleine largeur, en-têtes en petites capitales, lignes de 52 px, filets très légers, 1re colonne en gras ; tableaux, liste et formulaire « Heute vertreten » À PLAT dans la carte de l'écran (lot 7). **Pas fait** : « aujourd'hui marqué par un anneau fin » — les cellules ne portent aucun marqueur du jour (il faudrait un attribut JSX nouveau sous la clé ; reporté pour ne pas toucher au balisage AN verrouillé par le banc ②). Le tableau défile horizontalement DANS sa carte à 1440 (10 jours) : défilement confiné, inévitable. |
| Tagesberichte Team – Aufträge | **fait** | Carte blanche rayon 16, padding `--tbd-pad`, sans cadre ; 2e passe : la liste à plat (lignes à filet, sans cadre ni trait coloré) ; DatumFeld à 48 px, date centrée dans son champ. |
| Tagesberichte Team – Abläufe | **partiel** | Mêmes cartes ; la démo affiche « Abläufe sind in der Demo nicht verfügbar » : seules les cartes vides sont vérifiables en capture. |
| Tagesberichte Team – Zielgespräche | **partiel** | Titre 18 px, carte du Gespräch blanche rayon 16 sans cadre, statut en pastille douce. La démo n'a aucune personne (« Noch keine Person im Tagesbericht ») : les cartes ne sont pas visibles en capture. Termin : pas de calendrier propre dans ces composants. |
| Bestätigungen | **pas fait** | Les boîtes sont `src/components/Bestaetigen.jsx` / FrageHost (frage → FrageHost → Bestaetigen) : **hors de `src/modules/tagesbericht/**`**, fichier interdit au lot. Rien n'y est touché. |

## Cadre (à l'autre agent, m3/tb-design3) — noté, pas fait
- Marge de page 40/20 et largeur 1200 centrée : c'est le cadre ; la couche `.tb-modul[data-design]` de design3 le fait. Ici,
  seuls le Stamm et le Stand prennent `max-width:var(--tbd-breite)`.
- « Alle Vorschläge übernehmen » (Signale) garde le style or en relief de la maison : c'est la seule action or de la carte.
- Signale : à la fusion avec m9/tb-schrift2, mes règles visent `[data-anker="tagesbericht.signale"]` et les classes de M9
  (`.tb-signal-warnung`, `.tb-signal-notiz`, `data-warnung`) : si M9 renomme ces classes, les règles tombent sans casser.
- Le tableau de la Vertretung est dans la carte de l'écran du lot 7 ; si design3 pose « une carte par onglet », vérifier
  qu'il n'y a pas deux cartes empilées à la fusion.

## CSS : avant / après (bloc « M8 design3b » de `src/styles/tagesbericht.js`)

Mesure par `mess.py` (commentaires retirés) — avant = le bloc du premier agent (576bcf98e0), passe 1 = 3cbd59db36,
passe 2 = HEAD. La hausse vient des écrans ajoutés (Signale, Stand en groupes, Funktionen en ligne, interrupteur).

| | avant | passe 1 | passe 2 |
|---|---|---|---|
| règles | 34 | 101 | 148 |
| déclarations | 89 | 372 | 589 |
| hex en dur | 0 | 0 | 0 |
| longueurs en dur hors couche (filets 1–3 px, pastille 999 px, seuils @media et le masque 1 px compris) | 14 | 24 | 45 — dont **0** hors filets/pastilles/@media/interlettrage (banc) |
| `var(--…)` de la maison | 41 | 40 | 52 (dont 25 dans la couche de repli ; `--tap`, `--sh` via la couche) |
| `var(--tbd-…)` | 0 | 190 | 277 |
| traits colorés à gauche | 0 | 4 | **0** (banc) |

- (2e passe ; **retiré à la 3e passe**, voir plus haut) La couche `--tbd-*` était un **repli identique** au bloc « M8 design3 » de `origin/m3/tb-design3` @3c2d297cb2 (variables
  seulement, pas la mise en page du cadre). `${C.x}` n'est pas utilisable : la feuille construite ne peut porter aucun hex
  (styles.test ②, banc non relâché) ; les --tbd-* passent donc par les jetons de la maison bâtis sur C et suivent le sombre.
- Couleurs écrites `--tbd-or*` (le mot « gold » dans une valeur est lu comme couleur nommée, banc ②).
- Les classes utilitaires de design3 (`.tb-d3-karte`, `.tb-d3-pastille`…) ne sont pas sur cette branche : non utilisées
  (ajouter des classes au JSX changerait le balisage AN verrouillé) ; à reprendre après fusion si voulu.
- Règles `[data-design]` antérieures visant mes écrans (§§ lot 4/7, Signale) : **gardées**. Celle du lot 4
  `.tb-modul[data-design] .tb-stamm:has(>.tb-stamm-form){1 colonne}` couvre aussi AblaufVerwaltung (`.tb-stamm` sans
  `.tb-modul`) : la retirer changerait les Abläufe ; mon bloc la surcharge pour le seul StammEditor. Les autres
  (Signale, rang, geteilt) ne se contredisent pas avec le bloc. Hors `[data-design]` : rien de touché.
- Plafonds : aucun banc de plafond n'a bloqué ; styles.test vert sans retouche.

## Revue « directeur artistique » : 3 défauts corrigés après coup, par écran
- **Stamm** : (1) les onglets passaient la carte à droite quand « Was sich ändert » était fermé → placement par colonne ;
  (2) les listes JosanWahl étaient une boîte dans une boîte → le cadre passe au bouton ; (3) la dernière ligne gardait un
  filet doublé par celui de « Neue … » → plus de filet sur la dernière ligne ; aussi : lignes désalignées du libellé
  « Funktion » (marge négative), pointillé de la Vertretung collé au texte au téléphone.
- **Stand** : (1) cadre gris autour de chaque carte → ombre seule ; (2) trait de statut 4 px trop lourd → 3 px ;
  (3) jours en pastilles bordées → pastilles neutres pleines, chiffres tabulaires.
- **Lernen** : (1) une colonne de cartes de 1200 px de large → grille ; (2) six aplats d'or empilés → or pâle (une
  première version perdait en spécificité contre le socle : corrigé) ; (3) titres de groupe en gras gris → petites capitales.
- **Vertretung** : (1) tableaux en cartes dans la carte → à plat ; (2) DatumFeld : le calque et l'input se
  chevauchaient (le socle touchait l'input interne) → l'input de DatumFeld est exclu ; (3) « Heute vertreten » en
  carte → section séparée par un filet et 24 px.
- **Aufträge** : (1) même chevauchement de DatumFeld ; (2) liste « Funktion wählen » en double cadre ; (3) cartes de
  liste ombrées dans la carte → sans ombre.
- **Abläufe** : (1) carte au rayon 20 → 16 ; (2) padding 24 → `--tbd-pad` ; (3) titres 15 → 18.
- **Zielgespräche** : (1) titre 15 → 18 ; (2) carte bordée → ombre ; (3) statut à cadre → pastille douce.

## 2e passe — défauts relevés sur les captures et corrigés
- **Stamm** : (1) liste étroite à droite d'un grand vide → une colonne pleine largeur ; (2) un gros cadre de champ et
  « Name » répétés à chaque fonction → nom en 18 px dans un champ discret, libellé masqué à l'œil ; (3) au téléphone,
  les actions d'une fonction débordaient, rognées (nowrap plus fort que la règle du téléphone) → retour à la ligne, les
  quatre actions sur une ou deux lignes ; aussi : Zuordnungen, le champ « endet ab » s'étirait sur 400 px → champs à droite.
- **Signale** : (1) un bouton or par ligne → secondaire ; (2) encadrés rose et rouge → note muted à pastille, le rouge
  pour la vraie erreur ; (3) le code en titre gras monospace → libellé humain d'abord, code 12 px muted (et une coupure
  « Pro-blem » par césure → `hyphens:manual`).
- **Stand** : (1) traits colorés à gauche → aucun ; (2) une carte par personne → une carte par groupe à lignes ; (3)
  « Erinnern » perdu sous les jours → à droite, aligné.
- **Lernen** : (1) douze aplats beige → secondaire blanc ; (2) trait d'or à gauche → aucun ; (3) « Ablehnen » au même
  poids que l'action → fantôme muted.
- **Aufträge** : (1) la date collée en haut de son champ (calque de DatumFeld) → centrée ; (2) champ de date à 44 px
  quand les autres font 48 → 48 ; (3) cartes de liste encadrées → à plat.
- **Funktion übergeben** : (1) la case seule au-dessus de son libellé → sur une ligne ; (2)–(3) voir Stamm.
- **Zielgespräche** : (1) trait d'or à gauche → aucun ; (2) carte « zu » au trait gris → même carte, statut en pastille.

## Fichiers
- `src/modules/tagesbericht/components/StammEditor.jsx` — l'en-tête (STAMM_TITEL, STAMM_SATZ) sous la clé.
- `src/modules/tagesbericht/components/ErfassungsStand.jsx` — `data-design` sous la clé.
- `src/styles/tagesbericht.js` — le seul bloc « M8 design3b », à la fin.
- `src/modules/tagesbericht/__tests__/design3b-stamm.test.jsx`, `design3b-ecrans.test.jsx` — bancs.
- `docs/tagesbericht/captures-design3b/` — 69 PNG ; ce rendu.

Aucune migration, aucun App.jsx, aucun fichier hors périmètre, aucun appel réseau ni RPC nouveau.

## Bancs
- `design3b-stamm` : empreintes AUS des 6 onglets du Stamm × cartes de clés (df25e5eebc), AN = le rendu design d'hier
  + l'en-tête seulement.
- `design3b-ecrans` : empreintes AUS (6 cartes de clés × Stand, Lernen, Vertretung, Aufträge, Abläufe, Ziele, Stand
  autonome) ; AN : les onglets du Team au balisage d'hier, le Stand autonome avec `data-design` ; la feuille : un seul
  bloc, chaque sélecteur sous la clé (y compris chaque branche des `:is`), pas de hex, pas de « gold », pas de longueur
  en dur, la couche de repli, et la règle de chaque planche.
- Gardés verts : `styles.test` (129), `d-aus-empreintes`, `kompakt-aus-empreintes`, `design7-aus-teamziele`,
  `stamm-editor`, `erfassungs-stand`.
- **Deux bancs d'autres lots ajustés (à relire)** :
  - `signale-ansicht` ① comparait le Stamm « Modul + Design » aux octets de la base : l'en-tête du Stamm (planche) le
    changeait. L'en-tête `header.tb-stamm-kopf` est retiré avant l'empreinte (commentaire dans le banc) ; tout le reste
    reste aux octets de la base, et design3b-stamm verrouille que l'en-tête est le SEUL changement.
  - `parcours-complet` ⑧ (aucun sélecteur dans deux étapes) : la couche s'écrit `.tb-modul[data-design]:where(*)` (même
    élément, même spécificité) parce que la §31 pose déjà `.tb-modul[data-design]{…}`. **Risque à la fusion** : le bloc
    « M8 design3 » de m3/tb-design3 pose lui aussi `.tb-modul[data-design]{…}` — si ce bloc n'est pas dans la §31, ⑧ rougira
    de son côté ; la copie de repli de ce bloc-ci est à retirer à la fusion de toute façon.
- **Suite complète `src/modules/tagesbericht`** (2e passe, HEAD) : 120 fichiers, 2651 tests verts, 1 sauté (préexistant).

## Mutants (17, tous tués — `mut3.log`)
Stamm JSX en-tête sans clé · Stand JSX data-design sans clé · socle : une branche du `:is` hors clé · un hex · DatumFeld
de nouveau touché · « gold » dans une valeur · Stamm : longueur en dur · Stamm : la grille 3fr revient · Funktionen : le
champ du nom retrouve son cadre · Stand : trait coloré revenu · Stand : statut ok sans pastille · Lernen : l'action
redevient or · Signale : « Übernehmen » redevient or · Signale : la note redevient encadré · Vertretung : tableau redevenu
carte · Aufträge/Abläufe : padding 24 · Zielgespräche : titre 15.

## Captures (`docs/tagesbericht/captures-design3b/`)
Démo de la maison (`?demo=dispo`, Administrator, clés de la prod + `tagesbericht:*` des écrans), Chromium, 1440 × 900 et
390 × 844, deviceScaleFactor 1. Par écran : `<écran>__planche.png` (tranche de la planche), `<écran>__avant_1440/390.png`
(df25e5eebc), `<écran>__apres_1440/390.png`. Écrans : stamm_funktionen, stamm_vorschau (« Was sich ändert » ouvert),
stamm_aufgaben, stamm_zuordnungen, stamm_uebergabe, stamm_personen, stamm_einstellungen, stand, standmenu (vue autonome ;
planche Telefon), lernen, vertretung, auftraege, ablaeufe, ziele ; bestaetigungen (planche seule). Hauteur coupée à
2200/2600 px. Mesure sur chaque capture : aucun débordement horizontal (0 px partout). Cibles < 44 px : seules les cases
à cocher **dans** leur libellé (la cible est le libellé) — 38 dans la carte Signale (M9), 1 « Die bisherige Person wird
Vertretung », 3 sous Ziele (ZieleTeam, autre agent).

## Données absentes (non inventées)
- Stamm : la planche affiche les e-mails (`anna@demo.invalid`) — le code affiche les noms (FIX10) : rendu du code gardé.
- Stamm · Funktionen : la planche montre « Qualitätsmanagement, Einkauf, Buchhaltung, Fuhrpark (archiviert) » — la démo
  a Disposition, Abrechnung, Verwaltung ; aucune fonction archivée dans la démo.
- Stand : la planche montre un aperçu « An: Finn · über Team » ouvert et « Über Team gesendet » : état d'interaction, non
  monté en capture.
- Zielgespräche : aucune personne ni Gespräch dans la démo.
- Abläufe : non disponibles en démo.
- Vertretung : aucun marqueur « heute » dans le balisage (voir plus haut).

## Vote PAIE
**OUI** — aucune table ni fonction de paie (Lohn, Urlaub, Abwesenheit, Zeitbefund, Stundenzettel) touchée ; la
Vertretung lit les fenêtres d'absence existantes, sans motif, sans changement de données.
