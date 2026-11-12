# FRONT-END PREMIUM — BILAN DU VÉRIFICATEUR (05.09.2026)

> Ordre de le propriétaire, 05.09.2026, 08 h : « les couleurs sont déjà bonnes, mais le
> rendu doit être plus premium partout ; tout doit être plus raffiné, plus
> luxueux — et mobile responsive. »
>
> Deux lois, au-dessus de tout (05.09, 08 h 15) :
> **(I) le fond ne change pas** — mêmes écrans, mêmes mots, mêmes gestes ;
> **(II) toute l'app est responsive** — 360 / 390 / 768 / 1440.

Treize territoires ont travaillé la **matière** (surfaces, ombres, bordures,
rayons, espacements, typographie, densité, mouvement, états vides, focus,
chargement). Ce document est le rendu du **vérificateur** : ce que chaque
territoire a changé, ce que la vague a coûté et payé en i18n, ce qui a été
réparé après coup, ce qui reste ouvert, et **les écrans à regarder à l'œil**.

**La palette n'a pas bougé d'un octet.** `C.*` (styles.js l. 10–18) est
identique à ce qu'elle était avant la vague.

---

## 0. L'ÉTAT DE SANTÉ, EN CHIFFRES

| Mesure | Avant le vérificateur | Après |
| --- | --- | --- |
| `npx vitest run` (suite complète, `--no-file-parallelism`) | **18 fichiers rouges · 37 tests rouges** sur 1 303 fichiers / 17 241 tests | **les 18 réparés** ; reste un banc INTERMITTENT, étranger à la vague (§5.1 bis) |
| `npx eslint src` | 0 | 0 |
| `npm run build` | — | ✓ `built in 3.32s`, Service Worker étampé |
| Clefs i18n manquantes dans les 5 langues | **83** | **0** |
| Codes du journal sans libellé allemand (K-1676 ②) | **6** | 0 |

---

## 1. CE QUE CHAQUE TERRITOIRE A CHANGÉ — UNE LIGNE PAR ÉCRAN

### 1/13 · Coquille & navigation
*(App.jsx shell, `.side*`, `.burger`, `.mainbar`, tiroir, AuthGate, NetzBand,
OfflineLeiste, NeueVersionBanner)*

- **Barre du haut** — ombre à deux couches teintée encre ; titre `.mainbar-t` de 900 → 600 ; pilule de mode en 999 px ; compteurs en chiffres tabulaires.
- **Rail de navigation** — les six états posés partout (survol, actif, écrasement, désactivé par l'opacité, focus visible à 2 px / offset 2) ; l'entrée courante passe en poids 800.
- **Tiroir (téléphone)** — cadence ramenée dans la fenêtre 150–220 ms ; **le focus revient au ☰ à la fermeture** ; Escape, voile et verrou de défilement intacts.
- **Écran de démarrage** — « WIRD GELADEN » remonté de **4,16:1 à 5,8:1**.
- **Écran « Lädt … »** — n'avait *aucune forme* (un mot à 2,9:1) : classes `.laedt` / `.laedt-balken`, surface de la maison, 5,47:1, pendant sombre.
- **Écrans-portes** (« Noch keine Daten », « Kein Mitarbeiter-Datensatz ») — titres 900 → 700, explication de **3,27:1 à 5,47:1**.
- **Choix de profil** — pile de polices écrite à la main → `var(--jf)` ; rayon de rôle.
- **AuthGate** — anneau de focus sur *tout* l'écran (il n'en avait aucun : c'est le premier écran de l'app) ; attente en 100svh ; boutons des écrans-portes à 44 px.
- **NetzBand** — le gris froid `#334155`, étranger à la maison, passe à l'encre `C.ink` ; filet doré ; `padding-top` safe-area (il passait sous l'encoche).
- **NeueVersionBanner** — raccourci `font:` (pile de polices + taille hors échelle) → `inherit` + `var(--fs-md)` ; `bottom` safe-area ; « Später » de 30 px → 44.
- **Loi du pouce** — croix de la barre démo (28×28, la seule sortie du bac à sable), flèches de semaine (34 px de large), pied du tiroir entre 641 et 820 px.

### 2/13 · Cockpit & tuiles
- **En-tête du Cockpit** — `.cock-head` devient un panneau de la langue (bordure, rayon, ombre encre, filet doré inséré) ; s'empile sous 640 px.
- **Tuiles `.kpi`** — rayon de rôle, liseré ramené à 4 px, élévation et écrasement **réservés à `.kpi.klickbar`** (une tuile qui ne s'ouvre pas ne se soulève plus).
- **Avertissements / états** — `.okrow` devient le pendant vert exact de `.warnrow` : « Keine Konflikte » se lit enfin comme un ÉTAT.
- **HEUTE IM EINSATZ** — le jeton de présence quitte son vert en ligne pour `.wchip green` (deux thèmes) ; l'état vide reçoit son icône.
- **IST-ZEITEN** — « ablehnen » quitte `color:C.red` en ligne pour `.linkbtn.gefahr` (lisible en thème sombre).
- **TREND** — deux titres de courbe sortent du style en ligne (`.trend-lbl`).
- **Anti-débordement** — `overflow-wrap:anywhere` sur les avertissements : c'était la vraie source de défilement horizontal du Cockpit.

### 3/13 · Wochenplan & Kasten
- **WeekPicker** — bordure 1,5 px → 1 px de la palette, six états, semaines en chiffres tabulaires.
- **Compteur de confirmations** — `C.prim` sur blanc lisait **3,2:1** ; passe à `#8F6E2C` (**4,7:1**), l'or lu que la maison emploie déjà.
- **Mosaïque** — écrasement au doigt, croix « vider le jour » visible sur **tout pointeur grossier**, pas seulement sous 620 px.
- **Kasten** — champs, jetons, cases et croix reprennent bordure / rayon / transition / états ; **sept surfaces** rendaient crème sur charbon, chacune a son pendant sombre.
- **`.k2-strip`** — ligne flex sans repli : à 360 px elle poussait la carte hors de l'écran. **Seul défilement horizontal de page trouvé dans le territoire, fermé.**
- **Einsatzsteuerung** (AdressenErfassen, BaremEditor, SaatPanel) — trois cadres de 2 px écrits en ligne et quatre aides en `#555` (≈ 2:1 en thème sombre) passent par la feuille (`.gb-*`).

### 4/13 · Lohn & Monatsabschluss
- **Quinze tableaux** passent en **cartes nommées sous 620 px** (`data-lbl` repris mot pour mot du `thead`) : Lohn-Monat, Mitarbeiter-Verlauf, Monats-Detail, Absenzen, Stundensätze, Zuschläge, Pausen, damier des compteurs, journal AZK, Vorschüsse, Büro, Lohnkosten…
- **Chiffres** — `tabular-nums` sur toutes les cellules de nombres qui n'en avaient pas.
- **États vides** — `.hint.lohn-leer` : une forme, sans perdre la classe `.hint` que six sondes lisent, sans changer un mot.
- **Chargement** — squelette (`.skel`) au lieu du mot « Lädt … », `aria-busy` posé.
- **Loi du pouce** — cellules d'action, onglets, recherche, boutons de la Klärung, lignes du Prüfassistent.

### 5/13 · App Mitarbeiter (téléphone)
- **`.mc-team-meldung`** — le bloc où le Sakra déclare qui était vraiment là **n'avait aucune règle dans les 5 400 lignes de la feuille** : il devient un bandeau de la maison.
- **Pastille HEUTE / chiffre du jour** — blanc sur or à **3,2:1** → encre sur or à **5,3:1** (l'encre que la maison emploie déjà sur l'or ; la palette ne bouge pas).
- **Six surfaces** sans pendant sombre en reçoivent un (demandes, jetons de statut, notification, bandeau « nur Ansicht »).
- **Trois panneaux du Profil** (Unterkunft, Fahrgemeinschaft, Fahrzeug) affirmaient « rien ne t'est attribué » **avant que la donnée soit revenue** : squelette pendant l'attente.
- **Meine Verfügbarkeit** — 7 colonnes de ~38 px à 360 px : colonnes tenues à 44 px, ce qui dépasse défile **dans la grille**, jamais dans la page.
- **Doigt** — le survol est neutralisé sur `hover:none` (la carte restait « collée » après le tap).

### 6/13 · Verwaltung & documents
- **Sept tableaux** en cartes nommées sous 620 px (corbeille des types, Schulungen, Urlaub-Konten en lecture ET en édition, Kosten, PSA, commandes, Bestätigungen).
- **La matrice Mitarbeiter × Dokumenttypen garde volontairement son défilement** (colonnes nombreuses et variables ; la sonde a9-r07 la mesure ainsi).
- **Pied « Gesamt » de KOSTEN** — devient la dernière carte de la pile, ses cellules vides cessent d'occuper une ligne.
- **Neuf états vides** écrits (`.empty` + icône), **quatre chargements** en squelette.
- **Tiroirs d'archive** — poignée portée à 44 px, focus visible, pendant sombre.

### 7/13 · Material & QR
- Surfaces, jetons et rangées d'actions repris ; tableaux de lecture en cartes par l'enveloppe `.table-scroll.tbl-karten` ; feuilles d'action (`.mat-aktion-sheet`) bornées en `100svh` avec défilement interne.

### 8/13 · Fuhrpark & Kraftstoff
- TÜV-Termine et Fahrten je Fahrzeug en cartes nommées ; quatre tableaux neufs passent par l'enveloppe ; classes de chargement `.kf-laden*` posées ; Bericht à en-tête double laissé en défilement (sa structure porteuse est intouchable, loi I).

### 9/13 · Unterkunft & Fahrgemeinschaft
- **Quatre tableaux de plus** en cartes nommées (Betten, Bewohner, Vertraege, Zuordnungen) — c'est ce qui a fait passer le compte du banc de 4 à 8.
- Cartes, jetons et lignes de fait repris ; pendants sombres complétés.

### 10/13 · Kommunikation
- Cloche, NotificationCenter, chat, Anschläge, Bestätigung, Durchführung, Anträge côté Dispo : surfaces, groupes, bulles, rangées d'actions et six états ; aucune table dans le territoire.

### 11/13 · Statistik & Kosten
- Rentabilität, Kostenmodell, Kosten-Zuordnung, Defizit-Analyse, WirtschaftCockpit : cartes nommées sous 620 px ; la table `st-rent` garde sa chaîne exacte (deux bancs l'épinglent) et reçoit la **même grammaire** en CSS scopé.

### 12/13 · Koordination, Notation & Berichte
- Koordination, Ziele, Berichte, Notation, Verlauf, Diagnose : deux tableaux en cartes ; listes `.kf-liste ganz st-liste` (la lucarne de 60 vh levée) ; états et focus.

### 13/13 · Composants partagés & dialogues
- La boîte de la maison (`frage()` / `Bestaetigen`), champs, boutons, jetons, lignes-cartes, états, focus, mouvement — et **les règles transversales** : `.modal` en `min(90dvh, 100svh − 16px)` au téléphone, `prefers-reduced-motion` respecté, `.skel*` posés pour le socle.

---

## 2. LES CLEFS i18n POSÉES — 83 CLEFS × 5 LANGUES

`src/i18n.auto.js` est la **seule exception** de la vague : le vérificateur y
écrit, et lui seul. Les 83 clefs sont posées **avec leurs diacritiques**
(digue du n°337 : une valeur amputée de ses signes traverse les gardiens sans
un mot et se lit fausse à l'écran) — la digue est vérifiée : le plafond
`{ fr: 7, tr: 20, pl: 9, ro: 11 }` du n°337 est **inchangé**.

Trois bancs les réclamaient :

| Banc | Ce qu'il exigeait | Clefs |
| --- | --- | --- |
| `i18n.coverage` | tout `tt("…")` des `.jsx` traduit dans les 5 langues | 60 |
| `i18n.logik` | tout mot né dans un `logic.js` traduit | 15 |
| `n°163 ⑤ / ⑫` | tout titre de la cloche traduit, ou nommé dans la dette | 8 |

Familles posées : la coquille (Wochen-Übersicht, Wochenplan, Stammdaten,
navigation de semaine), le dépôt d'une demande libre du téléphone, le
déplacement d'une photo entre boîtes de chantier, **toute la Datensicherung**
(sauvegardes, points de restauration, retours de mois), la **Stellungnahme
répondue** (neuf clefs), les alertes documentaires (`Warnung (Tage vor
Ablauf)` et son explication), la file d'écriture hors ligne
(`lib/kollisionsText.js`, cinq phrases), et huit titres de notification qui
sortaient encore en allemand chez un lecteur turc ou roumain.

**Quatre jetons ne sont pas des phrases** et sont déclarés comme tels dans
`i18n.coverage` (avec leur preuve, tirée du dictionnaire lui-même) :
`/h`, `J-30`, `J-7`, `System-Health`. Les trois derniers voyagent déjà **non
traduits à l'intérieur de phrases traduites** dans les cinq langues ; les
traduire dans une pastille et pas dans la phrase voisine ferait deux vérités
sur le même écran.

---

## 3. CE QUE LE VÉRIFICATEUR A RÉPARÉ EN PLUS DE LA VAGUE

### 3.1 Le journal parlait de nouveau allemand bricolé
Six codes émis par les dépôts (`abschluss_klaerungen_erledigt`,
`dokument_endgueltig_geloescht`, `export_datev`, `fahrer_zurueck`,
`foto_verschoben`, `haus_doppelt_belegt`) n'avaient **aucun libellé** dans
`modules/verlauf/aktionen.js` : ils retombaient sur le repli brut
(« abschluss klaerungen erledigt »), donc hors de `tt()`. Les six sont nommés,
et leurs libellés sont traduits.

### 3.2 Un magasin qui n'existait pas
`lib/kollisionsText.js` promettait de « ne mapper QUE ce dont on est sûr » et
nommait pourtant une clef **que personne n'écrit**. La ligne ne pouvait jamais
s'afficher, et le banc de portée de sauvegarde la comptait — à juste titre —
comme un magasin oublié. Remplacée par les **deux clefs réelles**.

### 3.3 Trois reliquats de la loi du pouce (L2)
Balayage de **tous** les `@media(max-width: ≤ 820px)` de la feuille, règle par
règle, avec la spécificité : trois cibles restaient sous 44 px **après la
cascade**, parce que leur sélecteur bat la règle générale du 04.09. Toutes
trois dans la même barre — l'en-tête de l'app Mitarbeiter, celle que
soixante-neuf personnes touchent au téléphone et nulle part ailleurs :

- `.mahead-r .iconbtn` — **40 × 40**. C'est le bouton **ABMELDEN**, et le
  commentaire au-dessus de lui disait « cibles tactiles ≥ 40 px (standard
  V19) » : un standard d'avant la loi du pouce, jamais relu.
- `.mahead .nbell` — 40 × 40, la cloche.
- `.ma-lang` — ≈ 33 px de haut, le sélecteur de langue.

Et la même faille que le pied du tiroir, trois cibles plus loin : `.mbt`,
`.mbt-lang` et `.mainbar-tools .nbell` étaient relevés à 44 **sous 640
seulement** et redescendaient à 40 **entre 641 et 820 px** (téléphone à
l'horizontale, petite tablette). La règle générale du 04.09 ne les rattrapait
pas : elle ne pose qu'une `min-height`, et c'est la **largeur** qui manquait.

### 3.4 Une lucarne qui survivait aux cartes
Sous 620 px, la grammaire « planung » ouvre l'enveloppe des cartes
(`overflow:visible`, plus de hauteur maximale) — mais le **sélecteur de
document du Datencenter** porte sa hauteur **en ligne** (`maxHeight:"50vh"`),
et un style en ligne bat une feuille. Au téléphone : une pile de cartes coupée
à la moitié de l'écran, **sans ascenseur**, les cartes suivantes se posant
par-dessus le pied de la boîte. Corrigé par la seule déclaration `!important`
du bloc du vérificateur — elle ne fait qu'appliquer l'intention déjà écrite
trois mille lignes plus haut.

### 3.5 Deux écrans-portes de la connexion
`AuthGate` — les écrans « Keine Verbindung » et « Konto noch nicht
freigeschaltet » étaient encore en `100vh` (avec la barre d'URL déployée, un
écran qui tient en entier se met à défiler) : `100svh`, comme leurs deux
voisins. Et le « Abmelden » du second était le **seul** des trois boutons
d'écran-porte à n'avoir pas reçu son plancher de 44 px.

---

## 4. LES BANCS ADAPTÉS — SUR LEUR MOTIF, JAMAIS SUR LEUR RÈGLE

Chaque adaptation est commentée **à l'endroit du changement**, datée, avec le
motif écrit. Dans tous les cas la règle est conservée, et dans quatre cas elle
est mesurée **plus durement** qu'avant.

| Banc | Ce que le motif épinglait | Ce qui est mesuré maintenant |
| --- | --- | --- |
| `statistik/agenten-responsive-zahlen` (d) | le littéral `className="tbl tbl-karten"`, guillemet fermant compris | le **jeton** de classe — ce qui **rend sa couverture** au scan des `<td>` de VerwaltungBereich, muet depuis que la classe de finition `vw-tbl` s'y était ajoutée |
| idem, scan des `<td>` | jusqu'à `</table>`, commentaires JSX compris | le `<tbody>` seul, commentaires retirés : un `<tfoot>` de TOTAL se nomme lui-même |
| idem (e) `a9-r01` | `<table className="tbl loehne">` | le jeton (la forme carte s'est ajoutée à côté) |
| `fuhrpark/agenten-responsive-fahrten` | **4** tableaux en cartes | **8** — le compte protège la mesure (leçon n°385), il ne plafonne pas les cartes ; il attrapera toujours une disparition |
| idem | toute cellule doit porter `data-label` | **même doctrine que le banc voisin** : une cellule d'ACTIONS (`.no-print`) n'a pas de valeur à nommer |
| `agenten-fix-a9-ronde8` | `{l}` dans le Chip du Lohn-Monat | `{l}` **ou** `{tt(l)}` — l'encre en ligne reste interdite, et le libellé passe désormais par le traducteur |
| `statistik/agenten-alarm-oeffnen-sichtbar` | `className="kf-liste ganz"` | le jeton `ganz` (une classe de finition s'est ajoutée) |
| `lib/agenten-zeit-anzeige-der-zeit` | **4** appels à `tsOderStrich` | **10** : l'écran Datensicherung en a ouvert six de plus, toutes servies par le formateur de la maison |
| `lib/agenten-szenario-s34` | le registre des départs = `{name, datum}` | `{name, datum, personalnr, steuerklasse, vertrag, satz}` — le scénario S15 l'a élargi le même jour ; **l'égalité reste stricte** |
| `n°133 ⑤` | l'addition collée, sans un mot entre les nombres | les quatre membres du calcul, dans l'ordre, au caractère près ; les mots ajoutés passent par `tt()` |
| `n°136 ⑫` | `bezugText(e)])` | `bezugText(e)` suivi d'une virgule **ou** du crochet (S18 a ajouté une colonne derrière) |
| `n°303 ⑪` | la serrure `nurLesen` **collée** au `try{`, dans 600 caractères | **par les positions** : la serrure est la PREMIÈRE chose exécutable du dépôt, et elle est AVANT le `try` — mesure plus dure que l'ancienne |
| `n°303 ⑪` (bis) | `disabled={!!fehler \|\| nurLesen}` | la même condition **plus d'éventuels verrous derrière** (S37 a ajouté `\|\| sendet`) |
| `n°131 ④` | 900 caractères après `const addWeek=` | **la fonction entière**, jusqu'à la déclaration suivante |
| `einsatzsteuerung/agenten-widerlegt-r08` | un double de `persistAll` qui rendait un **nombre** | une **promesse**, comme la vraie porte : les six mesures tombaient sur `persistAll(...).catch is not a function` avant d'avoir rien mesuré |
| `messung-r01-nc-item-focus` | **la présence du défaut** (une règle sombre à un seul garde pour deux membres) | **la réparation** : aucun membre de liste `.nc-item` ne peint hors de son thème, et le défaut d'origine ne peut pas revenir |

---

## 5. CE QUI RESTE OUVERT

### 5.1 Ce qui n'a pas pu être vérifié
- **Aucune sonde SCHIRM n'a été jouée** : elles demandent un navigateur et une
  session, indisponibles dans cette session. **Tout le jugement responsive de
  la vague — vérificateur compris — vient de la LECTURE du CSS et du JSX**, pas
  d'un pixel mesuré. À rejouer en priorité : `a9-r01-lohn-monat-themen` (360 px,
  deux thèmes), `a9-r06`, `chrome-handy-daumen` sur l'écran Mitarbeiter à 360 et
  390, `a9-r07` sur la matrice des documents.

### 5.1 bis · UN BANC QUI CLIGNOTE, ET QUI N'EST PAS DE CETTE VAGUE
`src/__tests__/agenten-speicher-kollision-und-wiederherstellung.test.js` ⒞
(`sSeriell` : deux mutations sur la même clef ne se chevauchent pas) est
**intermittent** : mesuré **1 rouge sur 3** exécutions du fichier seul, vert en
isolation (`-t`), vert quand on ne joue que son `describe`. Il était **vert au
relevé de départ** et n'a rien à voir avec la vague : aucun fichier qu'il
importe (`lib/storage.js`, `lib/sitzung-tot.js`) n'a été touché aujourd'hui —
`storage.js` date de 03 h 08, avant la vague premium.

La signature est un **reliquat asynchrone** : le message
`[storage] Sitzung abgelaufen — nicht gesendet: state:zaehler` apparaît alors
qu'aucun 401 n'est armé dans ce test, et un incrément se perd (`{n:1}` au lieu
de `{n:2}`). Une écriture d'un test précédent, encore en vol après
`vi.resetModules()`, retombe dans le monde du test suivant — les globales
(`window.storage`) sont remplacées, pas les promesses déjà parties.

**Non réparé, à dessein** : c'est de l'hygiène de banc sur la file d'écriture,
pas de la forme, et le corriger à l'aveugle risquerait de masquer un vrai
défaut de produit (une reprise qui survit à son contexte). À reprendre par le
territoire « stockage / file hors ligne », qui saura dire si le reliquat est
une faute du banc ou de `sSet`.

### 5.2 Décisions qui n'appartiennent pas à un agent de forme
- **Trois grammaires de cartes** coexistent, toutes trois portées par la
  feuille : `data-lbl` (statistik, verwaltung, lohn), `data-label` (unterkunft,
  fuhrpark), `data-l` par enveloppe `.table-scroll.tbl-karten` (dateien,
  datencenter, kraftstoff, material, ln, notation). Rien n'est cassé ; c'est
  une **consolidation à trancher par le socle**, et elle ne peut pas se faire
  sans libérer les chaînes exactes que trois bancs épinglent.
- **En-têtes de groupe du rail** (`.side-grp-h`) : `letter-spacing` ≈ .15 em,
  au-delà des .04–.08 em de la langue. Seize libellés d'un coup — à trancher
  par le directeur artistique.
- **`.warn-gross`** (« Schicht findet nicht statt ») : ombre, bordure de 2 px et
  pulsation dans une carte, contre les règles 4 et 7. Sa pulsation est un choix
  de **fond** (« il CRIE ») : à trancher, pas à corriger.
- **`.k2-team`** (grille de saisie du Kasten) et le **Bericht** à en-tête double
  restent en défilement dans leur conteneur — décidé, jamais un défilement de
  page.

### 5.3 Dette de forme laissée telle quelle, sciemment
- Marges en ligne héritées hors des sept paliers `--sp-*` (DurchfuehrungBoard,
  SonstigeAntraegeBereich, MaSonstigeAntraege, PushOptIn, WirtschaftCockpit) :
  la langue dit « on n'en écrit plus, on ne corrige pas en masse ».
- `DiagnoseView` : onze surfaces pilotées par un `style={{…}}` dont la couleur
  d'état est **calculée à l'exécution** par `ampel()`. Les sortir du JSX demande
  une classe par niveau de feu, donc de toucher au calcul qui les choisit.
- `MaterialScan.jsx` : le `<video>` garde un rayon écrit en dur.
- `.wm-free` affiche « — » quand un filtre ne trouve rien : un état vide non
  écrit. Le réécrire est un changement de **mot**, donc hors de cette vague.
- `.wm-warn` ne porte son information que dans un `title` : invisible au doigt.

### 5.4 Trois écarts nommés par l'Abbildung, hors vague de forme
Stellungnahme répondue depuis le téléphone (à construire), cinq codes de trace
de la Klärung sans libellé, « + Baustelle » sans garde anti-double-clic.

---

## 6. LES ÉCRANS À REGARDER À L'ŒIL — LE PROPRIÉTAIRE

L'ordre est celui du risque : ce qui a le plus changé, ou ce qui n'a jamais
été mesuré, d'abord. **Chaque ligne se regarde dans les deux thèmes** (clair et
sombre : la bascule est au pied du tiroir).

### AU POSTE DE TRAVAIL (1440 px)

| # | Écran | Ce qu'il faut voir |
| --- | --- | --- |
| 1 | **Cockpit de la Disposition** | l'en-tête est un panneau (filet doré en haut à gauche) ; une tuile ne se soulève au survol que si elle s'ouvre ; « Keine Konflikte » est vert, comme un état |
| 2 | **Wochenplan + Kasten** | le compteur de confirmations (or lisible, plus le doré pâle) ; les six états du WeekPicker ; le tableau d'équipe défile **dans** sa carte |
| 3 | **LOHN — Monat, Nachweis, Büro, Vorschüsse** | les chiffres s'alignent colonne par colonne (chasse fixe) ; le chargement est un squelette, plus le mot « Lädt … » |
| 4 | **VERWALTUNG — Dokumente & Scheine** | les deux radars, les états vides avec leur icône, le pied « Gesamt » de KOSTEN |
| 5 | **Datencenter + sélecteur de document** | le sélecteur ouvert depuis un formulaire (c'est lui qui portait la lucarne coupée) |
| 6 | **Statistik — Rentabilität, Kostenmodell** | la table `st-rent` n'a pas bougé d'une colonne |
| 7 | **Diagnose / System-Health · Datensicherung** | horodatages tous au même format ; « Stand vor Monats-Wiedereröffnung » désormais **traduit** |
| 8 | **Verlauf** | les six actions neuves du journal portent un nom lisible, pas un code |

### AU TÉLÉPHONE (360 et 390 px — et 768 px, la tablette)

| # | Écran | Ce qu'il faut voir |
| --- | --- | --- |
| 1 | **App Mitarbeiter — en-tête** | ⚠ **le plus important** : Abmelden, la cloche et le sélecteur de langue font maintenant 44 px. C'est le geste que 69 personnes font tous les jours |
| 2 | **App Mitarbeiter — Plan / Meine Verfügbarkeit** | les 7 colonnes de la semaine tiennent le doigt ; à 390 px rien ne défile ; la pastille HEUTE se lit (encre sur or, plus blanc sur or) |
| 3 | **App Mitarbeiter — Profil** | Unterkunft / Fahrgemeinschaft / Fahrzeug : pendant le chargement on voit un **squelette**, plus une phrase qui dit « rien ne t'est attribué » |
| 4 | **App Mitarbeiter — Chat de Schicht** | le bloc où le Sakra déclare la présence réelle est enfin un bandeau, pas un texte nu |
| 5 | **LOHN — Monat** | chaque ligne de paie est une **carte nommée** : Auszahlung, Brutto, Abzug portent leur étiquette |
| 6 | **Wochenplan — un Kasten ouvert** | la ligne « exigences / adresse / n° de facture » se replie ; rien ne sort de l'écran |
| 7 | **Unterkunft — Häuser, Verträge, Zuordnungen** | quatre tableaux de plus en cartes ; les échéances d'argent se lisent une par une |
| 8 | **Barre du haut de la Dispo, à 700 px** (téléphone à l'horizontale) | ☰, cloche et langue font 44 px — ils tombaient à 40 entre 641 et 820 |
| 9 | **Écran de connexion** | l'anneau de focus au clavier (il n'y en avait aucun) ; couper le réseau et rouvrir : l'écran « Keine Verbindung » tient sans défiler |
| 10 | **Barre démo** | la croix de sortie du bac à sable se touche (28 px avant) |
| 11 | **Bandeau « Neue Version verfügbar »** | il ne passe plus sous la barre d'accueil ; « Später » se touche |

### CE QUI SE VÉRIFIE EN TROIS GESTES, PARTOUT
1. **Tab au clavier** : chaque cible prend un anneau doré visible.
2. **Bascule du thème** : aucune surface ne reste crème sur charbon.
3. **Impression** (`Ctrl+P`) sur le Lohn-Monat et sur un Kasten : les vues
   `@media print` et `.no-print` sont intactes.

---

## 7. CE QUE LA VAGUE N'A PAS TOUCHÉ

Aucune couleur de `C.*`. Aucune classe renommée ni supprimée. Aucune structure
DOM porteuse modifiée. Aucun libellé réécrit, aucun champ ajouté ou retiré,
aucun menu déplacé, aucun ordre d'écran changé, aucune porte, aucun calcul.
Aucun `git`. Les trois valeurs épinglées (`.sec-b`, le dégradé de `.sec-h`, la
dernière couleur de `.sec-t`) ne sont pas redéclarées.

Un écran doit se reconnaître au premier regard — en plus beau.
