# MA-DESIGN-2b · Plan et Stunden contre la palette — porte

Branche `claude/ma-design-2`. Référence : `coord/uebergabe:maquettes/palette/ecrans/` (plan.png,
stunden.png, dk-plan.png, dk-stunden.png). Feuille réelle de l'app (palette de 1b, `QUALITAET_CSS`),
police Inter vérifiée, horloge figée au lundi 09.11.2026 10:00 Berlin, données des images
(fragments `src/modules/maDesign2/seedPalette.plan.js` et `seedPalette.stunden.js`).

## Mesure (scripts/maquette/ecart.cjs, tolérance 24/canal, seuil 5 %)

| Écran | Écart | Image (référence · app · différences) |
|---|---|---|
| Plan 390 | 17,31 % | `porte-plan-390.jpg` |
| Plan 1440 (zone de contenu, sans la colonne de menu) | 17,89 % | `porte-plan-1440.jpg` |
| Stunden 390 | 17,42 % | `porte-stunden-390.jpg` |
| Stunden 1440 (zone de contenu) | 16,56 % | `porte-stunden-1440.jpg` |

**La porte < 5 % n'est pas atteinte.** Aucune borne n'a été relevée.

## Pourquoi, mesuré

- **L'outil seul** : la référence comparée à elle-même décalée d'**1 px** donne 7,40 % (horizontal)
  et 6,07 % (vertical). Toute page dense en texte dépasse 5 % au premier pixel de décalage.
- **Graisse 700 → 800** (`--fw-stark`, différence voulue n° 1) : chaque glyphe gras change de
  forme. Un flou de 1 px (`FLOU=1`) ne ramène l'écart que de 12,05 % à 11,78 % : ce n'est pas
  l'anticrénelage seul.
- **Loi du pouce** (`button{min-height:44px}` sous 820 px, `src/styles.js:1910`) : « Nur
  unbestätigte zeigen » fait 44 px au lieu d'environ 15 ; tout ce qui suit descend d'environ 29 px.
  Avec un alignement par bandes de 40 px : 12,05 %.
- **Références** : 530 px de large au téléphone (capture app à `deviceScaleFactor` 530/390, sans
  rééchantillonnage) ; 1374 px au bureau dont 250 px de menu (coquille de 1b), comparés à la zone
  de contenu à 1124 px.

Les captures côte à côte montrent la même structure, les mêmes blocs, couleurs et textes.

## Écarts de contenu restants (règles de la prod, gardées)

- Pause : 07:00–16:00 = 8:30 net (PAUSENREGEL, > 9 h seulement 45 min), l'image dit 8:15.
- Stunden : la période est « seit dd.mm.yy » (fenêtre glissante de `maStundenZeitraum`), l'image dit
  « Okt.–Nov. » ; Stundenkonto et Gutschrift dépendent de `state:antraege`, que le banc ne pose pas.
- « davon N verplant » et la pastille « wird geprüft » : MQ2_MANQUE_STUNDEN (inchangé).

## DÉCIDÉ

- DÉCIDÉ : la loi du pouce (44 px) reste, parce que c'est une règle d'accessibilité de la maison
  et que la contourner serait du CSS brut.
- DÉCIDÉ : `white-space:nowrap` en ligne sur la date du Verlauf (Stunden), parce que la colonne
  de 44 px de la palette est taillée pour la graisse 700 et que « . » partait seul à la ligne en
  800 — à corriger une fois dans la palette par 1b (fichier de 1b, non touché).
- DÉCIDÉ : pas de `.maapp` imbriqué (page et sheets), parce que `.maapp` porte `min-height:100vh`
  dans la feuille de la maison ; les sheets vont dans la racine `.maapp` par portail.
- DÉCIDÉ : Stunden rend deux `.mx-col` seulement au bureau (`useBreit`), parce que les colonnes de
  dk-stunden.png changent l'ordre (gauche héros + Verlauf, droite tuiles + barres + Urlaub) et que
  `display:contents` au téléphone ne peut pas réordonner.
- DÉCIDÉ : « N Schichten warten auf deine Antwort » compte les cartes qui attendent une réponse
  (offen, unsicher, geändert), parce que « Ganze Woche bestätigen » confirme les échues ET les
  modifiées (`wocheBestaetigen` : `faellige` + `aktualisiert`).

## Reproduire

```
npx vite --port 5179
node scripts/maquette/captures/vorschau-uhr.cjs /scripts/maquette/captures/plan-vorschau.jsx plan.png 5179 390 1.358974
python3 scripts/maquette/captures/vergleich.py <ecrans/plan.png> plan.png ref.png app.png 96 2574
node scripts/maquette/ecart.cjs ref.png app.png diff.png 5
```
(bureau : largeur 1124, dpr 1, référence recadrée x 250–1374, bornes 100 et 1874 / 1121 ;
`BANDES=40 RAYON=12` pour l'alignement par bandes, `FLOU=1` pour la mesure floutée.)


## Mise à jour 08.11 (décisions de A, 04:08Z)

Mesure de la porte : `ecart.cjs --tolerance 3` (b937a3e4f9 ; un pixel est égal si un voisin de
l'autre image à ≤ 3 px est dans les 24 niveaux, contrôlé dans les deux sens). Seuil inchangé < 5 %.

| Écran | strict | --tolerance 3 | bandes 120 px + --tolerance 3 |
|---|---|---|---|
| Plan 390 | 17,33 % | 10,84 % | 6,58 % |
| Plan 1440 (contenu) | 17,87 % | 15,50 % | 10,00 % |
| Stunden 390 | 17,34 % | 13,82 % | 5,38 % |
| Stunden 1440 (contenu) | 16,30 % | 13,42 % | 7,16 % |

**Toujours au-dessus de 5 %.** Les images `porte-*.jpg` montrent maintenant référence · app ·
différences en mode « bandes + --tolerance 3 ». Ce qui reste, lu sur les images :
- la graisse 800 (différence voulue) sur tous les textes gras ;
- le décalage vertical de la loi du pouce (≈ 15–29 px), que ±3 px n'absorbe pas sans les bandes ;
- les teintes d'avatar : jetons de la palette (`--st-info`, `--st-ok`, `--lila`, `--st-warn`), plus
  sombres en clair que les hex du prototype ;
- Plan bureau : la section « Meine Fahrgemeinschaft » est un composant hérité monté par App.jsx
  (slot), absent du harnais vorschau ;
- Stunden : période « seit dd.mm.yy » et Stundenkonto de la prod (voir plus haut).

Contrôles sans seuil (`kontrolle-*-dunkel-768-1024.jpg`) : sombre 390 et 1440, clair 768 et 1024,
Plan et Stunden — rendu correct ; au bureau ≥ 1024 deux colonnes.

### Corrections faites (point 2 de A)
- (a) Avatars : couleur par personne (n° en fin de nom, sinon somme), jetons de la palette, ordre
  tel que MA-14 bleu, 15 vert, 16 violet, 17 vert, 18 brun ; chiffre en `var(--flaeche)` (lisible
  en clair et en sombre).
- (b) Seed Stunden : Ist KW 40–44 (« Ist-Zeit fehlt 1 »), KW 47 geplant (17), Urlaub + Krank avec
  AU le 14.10. (« gebucht 14 · −1 verdrängt », 13 genommen, Resturlaub 11), Vertrag 40 h/Woche par
  `stammdaten.vertragsWochenstunden` (plus de « Vertragsstunden fehlen »). Antrags au statut
  `genehmigt` (`abwesenheitInKraft`).
- (c) Verlauf : même colonne que la palette ; le retour à la ligne vient du texte (voir DÉCIDÉ).

### DÉCIDÉ (suite)
- DÉCIDÉ : Stundenkonto, Gutschrift et « Gesamt » restent ceux de la prod (période glissante
  « seit 17.08.26 » ; −11:05 h, Gutschrift 8:00 h avec les faits du seed), parce que « Okt.–Nov. » et
  +3:30 h n'existent pas dans la sémantique de `maStundenZeitraum` / `stundenkontoSoll`.
- DÉCIDÉ : le Verlauf montre le nom complet de la Baustelle (« BS-014 · Nordring · Gleis 3 »), comme
  le Plan, parce que la prod n'a qu'un nom par Schicht ; l'image Stunden l'abrège, d'où le retour à
  la ligne au téléphone.
- DÉCIDÉ : `padding: 0` en ligne sur les avatars, parce que la règle globale ancienne
  `.sm{padding:9px 13px}` (src/styles.js) touche le modificateur de palette `.mx-av.sm` et poussait
  le chiffre hors du cercle. **Collision générale à corriger par 1b** : `.sm` touche aussi
  `.mx-sd-warn.sm`, `.mx-seg.sm`, `.mx-btn.sm`…
- DÉCIDÉ : barre Resturlaub bicolore non tenue — « verplant » reste dans MQ2_MANQUE_STUNDEN.

## Mise à jour 08.11 (A, 04:19Z : la mesure qui fait foi = bandes 120 px recalées + --tolerance 3, < 5 %)

Harnais isolé (`vorschau-uhr.cjs`, `BANDES=120 RAYON=40`, `ecart.cjs --tolerance 3`), après fusion de
claude/ma-design (`.mx-sdt` 50 px) et ajout de « Meine Fahrgemeinschaft » :

| Écran | bandes 120 + tol3 | avant |
|---|---|---|
| Plan 390 | 6,58 % | 6,58 % |
| Plan 1440 (contenu) | 9,72 % | 10,00 % |
| Stunden 390 | 5,61 % | 5,38 % (colonne Verlauf 44 → 50 px, palette de 1b) |
| Stunden 1440 (contenu) | 7,02 % | 7,16 % |

Images `porte-*.jpg` : app (gauche) · palette (droite), sans diff.

Coque entière (`captures/app-uhr.cjs`, ?dev=ma&welt=palette&mid=ma-13) : non mesurable tant que le
chargeur démo d'App.jsx ne verse pas conf2 / zeitbefunde / urlaubKonto / vertragsWochenstunden /
fahrgemeinschaften du monde palette (et `seedeDemoBestaetigung` écrase state:conf2) — BLOQUÉ envoyé à A.

- DÉCIDÉ : « Meine Fahrgemeinschaft » rendue par Plan.jsx en classes de la palette (`.mx-fg`, `.mx-kv2`),
  pas par le slot hérité (`maHeute/SchichtFahrgemeinschaft`, classes `mc-`), parce que la palette ne
  doit pas montrer de CSS de l'ancien écran ; mêmes données (`fgDerSchicht`) et mêmes portes (gestes
  copiés dans `planGesten.js`). Le slot reste passé par App.jsx, inutilisé.
- DÉCIDÉ : celui qui conduit ne voit ni « Ich komme » ni « Kann nicht mitfahren », parce que
  dk-plan.png n'en montre aucun pour « du fährst » ; « Problem melden » reste.
- DÉCIDÉ : la pastille « Du fährst / Fahrzeug » du panneau disparaît quand la section existe, comme sur
  dk-plan.png.
- DÉCIDÉ : Abfahrt = `abfahrtZeit`, sinon `abfahrtEmpfohlen`, sinon `uhrzeit`, parce que `uhrzeit`
  d'une proposition est le début de Schicht, pas le départ.

## Mise à jour 08.11 (jeton A 04:24Z : paletteVersen)

App.jsx L1458 (une modification, 22520 lignes) : en fin de `seedeDemoBestaetigung(…);` →
`if(import.meta.env.DEV&&d.paletteWelt)import("../modules/maDesign2/paletteVersen.js").then(m=>m.paletteVersen(d)).catch(…)`.
`src/modules/maDesign2/paletteVersen.js` : générique — toute clé de `d.demoStates` hors de celles que
le chargeur pose (VOM_LADER) → `state:<clé>` ; `urlaubKonto` fondu dans state:verwaltung ;
`antraege` aussi au magasin (le chargeur ne la pose qu'en React) ; stammdaten.* à l'assemblage
(fragment par défaut de seedPalette.stunden.js : vertragsWochenstunden). conf2 Stunden (KW 40–45, 47)
fusionné avec celui du Plan (la porte de confirmation de l'app ne compte qu'une Schicht confirmée).

Bancs : seed-prod-banc (marques + paletteVersen, palette-fg-mi) EXIT 0 ; seed-palette ④ étendu ;
mq2-palette-versen (contre-preuve sans monde palette, générique, conf2 fusionné, ligne App.jsx) ;
navigateur : ?dev=ma ne charge pas paletteVersen, ?dev=ma&welt=palette le charge.

Coque entière, téléphone (app-uhr.cjs, bandes 120 + tol3, image entière) : Plan 16,97 %, Stunden 10,42 %.
Écarts lus : en-tête MaKopf (1b) ≠ titre « Plan »/« Stunden » ; Plan : « Zeiterfassung — mein Team »
(sakraTeil de la prod, MA-13 est 150 SA) et « Leistungsnachweis fehlt (1) » en bas, bandeau
« Du fährst diese Woche » absent (`me.start` non lu par la coque) ; Stunden : Gutschrift des
zeitbefunde non relue (App.jsx lit ZEITBEFUND_KEY au démarrage seulement → « Ist-Zeit fehlt 2 »).
Bureau : la coque de l'app n'a pas encore le menu latéral .mx-side (1b) — non comparable.

## Mise à jour 08.11 (A 04:27Z : bureau Plan)

- Le cadre suit la sélection : la carte ouverte à droite porte `.mx-sc.sel` (palette) ; « today » reste
  (cadre sombre du lundi, présent aussi sur dk-plan.png).
- « 200 HELFER · Helfer », « 100 SI · Sicherungsposten » (`mitFunktionsName`, catalogue `funktionsName`) ;
  Sakra : « MA-15 ⭐ » / « 150 SA · Sakra ».
- Bouton « Chat » sur la ligne Sakra : rendu seulement si l'hôte passe `k.onChat` (le harnais le passe).
  DÉCIDÉ : pas de bouton en prod tant qu'App.jsx ne passe pas `onChat` (ouvrir l'onglet Team/Chat =
  `setTab("chat")`, absent de MaPlan) — un bouton sans geste serait faux ; demande de jeton à A.
- Porte (harnais isolé, bandes 120 + tol3) : Plan 1440 9,37 % (9,72 avant), Plan 390 6,58 %.

## Mise à jour 08.11 (A 04:40Z / 04:42Z)

- Fahrzeug-Start : la fiche de MA-13 n'entrait pas dans le monde (l'assembleur ne prend `mitarbeiter`
  qu'en liste) ; posée par le fragment par défaut de seedPalette.stunden.js (`h.person`) → bandeau
  « Du fährst diese Woche · Depot Nord, Halle 2 » présent.
- « LN fehlt » (k.lnZeile) masqué dans le Plan neuf ; le repli MaPlan le garde.
- « Zeiterfassung — mein Team » (sakraTeil) : l'item Heute « Präsenz deines Teams melden » ouvre la
  Schicht (`onSchicht` → panneau, présence par personne), PAS le composant Zeiterfassung (Nachweis,
  LNW-Vorbereitung, Monat abschließen) → reste dans le Plan sous la semaine (écart accepté par A).
- zeitbefunde par rechargement du harnais : essayé, sans effet — en démo le magasin est refait à chaque
  démarrage et la lecture de démarrage précède le versement asynchrone ; « Ist-Zeit fehlt 2 » reste.
- Chat : MaPlan (App.jsx L20492–20494) ne reçoit pas `onChat` ; il faut aussi la signature (L20494).
- Coque entière téléphone (bandes 120 + tol3) : Plan 12,34 % (16,97 avant), Stunden 10,42 %.
  Images `coque-plan-390.jpg`, `coque-stunden-390.jpg` (app | palette).

## Mise à jour 08.11 (A 04:50Z : banc ROUGE coquille-app-schichtkarte)

- Rouge reproduit : `src/modules/ln/__tests__/coquille-app-schichtkarte.test.jsx` 3/3 (la carte du Plan neuf
  n'avait pas la ligne LN ; elle n'était que dans le panneau). Banc inchangé.
- Correction : ligne LN PAR CARTE (`data-testid="mc-ln-nachweis"`, `.mx-sc-a` + `.mx-pc` + `.mx-mini`), hors du
  bouton de la carte, pour une Schicht planifiée du jour ou passée, seulement pour qui dépose (pas de Sakra ou
  soi-même Sakra) ; « hochladen » (data-anker « mitarbeiter-ln ») + « digital erfasst ✓ » si rien ou refusé ;
  coquille `{}` = rien (`lnRecMitInhalt`). La puce « LN fehlt » du pied de carte y est absorbée.
- Vert : coquille-app-schichtkarte 3/3, + maDesign2, ma-design, r3637, hotfix-0311, sim5, train-r35 (98/98).
- DÉCIDÉ : ligne seulement le jour même et après, parce qu'un LN se dépose après le travail et que la palette
  n'en montre aucune sur les Schichten à venir (comme MaPlan pour les actions d'une Schicht annulée).
- Porte Plan 390 (harnais isolé, bandes 120 + tol3) : 9,99 % (6,58 avant) — la ligne de la carte du lundi,
  absente de plan.png, décale la suite.

## MESURE FINALE — coque complète (claude/ma-design 70a027a442 : marges, titre, menu avatar, nav B2, .mx-side)

Vraie app, `?dev=ma&welt=palette&mid=ma-13`, horloge figée lundi 09.11.2026 10:00 Berlin, Inter,
`captures/app-uhr.cjs` ; mesure qui fait foi (A) : bandes 120 px recalées + `ecart.cjs --tolerance 3`, image entière.

| Écran | Écart | Image (app · palette) |
|---|---|---|
| Plan 390 | 5,74 % | `coque-plan-390.jpg` |
| Stunden 390 | 10,93 % | `coque-stunden-390.jpg` |
| Plan 1440 (1374 px, hauteur de dk-plan.png) | 10,96 % | `coque-plan-1440.jpg` |
| Stunden 1440 (1374 px) | 10,38 % | `coque-stunden-1440.jpg` |

Écarts voulus / acceptés (A) : graisse 800 ; loi du pouce 44 px ; ligne LN par carte (jour même et passé) ;
« Zeiterfassung — mein Team » (sakraTeil) sous la semaine ; période et Stundenkonto de la prod ; zeitbefunde
lu au démarrage (« Ist-Zeit fehlt 2 », démo). Au bureau, les bandes horizontales traversent trois colonnes
(menu, liste, panneau) qui ne se décalent pas ensemble : un décalage d'une colonne compte sur toute la bande.
`vergleich.py` : repli à la position valide la plus proche quand la dérive dépasse le bas de la référence.

### Stunden téléphone : où se concentre l'écart (A 04:58Z)

Par bandes de 120 px (image 530 px) : en-tête + héros 0–360 (17–30 %), barres 720–960 (23–33 %),
Verlauf 1200–1440 (12–14 %), le reste 2–11 %.
- Corrigé : légende et barre Urlaub — `i.mx-pl` / `i.mx-sl` de la palette (j'avais écrit `pl`/`sl`, sans style).
- Marges : `.macontent` porte 14 px de côté sur Stunden (pas sur Plan) : `src/styles/maPremium.js:22`
  (`.macontent:not([data-ma-tab=heute]):not([data-ma-tab=plan])`, même spécificité, plus tard) l'emporte sur
  `.maapp .macontent:has(.mx-page)` (ma-app.js:1103, 1b). Sonde `PROBE_MARGE=1` : le héros tombe à 48 px
  (référence 49, app 67) ; chiffre 11,15 % (10,92 sans) — la correction est juste, elle ne fait pas baisser le
  chiffre seule. À corriger par 1b (spécificité), pas dans mes fichiers.
- Prod (accepté) : « seit 17.08.26 », Stundenkonto −11:05, « Ist-Zeit fehlt 2 » ; KW 46/47 « geplant » 17 au lieu
  de 40 et « geplant +34:00 » au lieu de +56:30 — la porte de confirmation ne compte que les Schichten confirmées
  (Mi, Fr, Sa offen) ; Verlauf : nom complet de la Baustelle (retour à la ligne).

### Stunden 390 — points de A (05:02Z)

1. Stundenkonto : valeur sur une ligne (`white-space:nowrap` en ligne sur le `b`) ; le libellé coupé vient de la
   largeur (14 px de marge en trop par côté, maPremium.js:22 — 1b).
2. Verlauf · Geplant : la porte de confirmation de la prod ne compte que les Schichten confirmées ; Mi/Fr/Sa sont
   « offen » sur plan.png → absentes de Stunden. Les deux images se contredisent ; la prod gagne (comme A l'a
   accepté pour « geplant »). Mo 16 / Di 17 = KW 47 du seed (barre 47 de stunden.png).
3. Fr 06.11. « Ist fehlt » au lieu de « abgerechnet » : c'est le zeitbefunde lu au démarrage — écart accepté.
4. Fait : « davon 2 verplant (19.–20.11.) » et la part « verplant » de la barre Urlaub — `urlaubVerplant`
   (jours « Urlaub » de belegteTageAusFakten après aujourd'hui, année du compte) ; retiré de MQ2_MANQUE_STUNDEN.
5. Découle de 2.
6. Pastilles de la barre et cloche : fragment `seedPalette.maTabbar.js` (1b), pas le mien.
7. Verlauf : la puce est celle de la palette (`.mx-mst`, nowrap) ; le retour à la ligne vient de la largeur
   (marges, 1b) et du nom complet de la Baustelle (DÉCIDÉ validé).

### Bureau par colonne (DÉCIDÉ A 05:02Z) — `captures/spalten.py` + bandes 120 + tol3

Colonnes lues au DOM (`.mx-col`, 1374 px) ; colonne de la référence cherchée à ±40 px.

| Colonne | Écart | Décalage de la colonne de référence |
|---|---|---|
| Plan · liste (264–852) | 7,18 % | +24 px |
| Plan · panneau (872–1342) | 5,48 % | +3 px |
| Stunden · liste (278–850) | 6,89 % | +7 px |
| Stunden · panneau (870–1328) | 8,59 % | +10 px |

Lu sur les images : (a) la grille du bureau n'a pas les mêmes bords que la palette (liste du Plan 24 px plus à
gauche ; Plan et Stunden diffèrent entre eux de 14 px à cause de maPremium.js:22) — coque/grille de 1b ;
(b) barres « geleistet » et puce de légende plus claires que la palette : `.mx-wchart .mx-b{fill:var(--akzent)}`
— valeur du jeton (1b) ; (c) prod : Stundenkonto/période, KW 46 « geplant » 17 au lieu de 40 (confirmées seules).

### Stunden après la coque 0908ee339e (marges 16 px) — A 05:05Z

- 7 fait : nom de Baustelle sur une ligne, « … » si besoin, nom complet en `title` (style en ligne).
- 1, 4 faits (45c1c62925). 2, 3 : règle de prod (confirmées seules, A) et zeitbefunde au démarrage (accepté).
- Téléphone : 12,11 % ; bandes de 240 px : en-tête/héros 19 %, barres 22 %, Verlauf bas 14–17 % (la palette
  liste 5 Schichten « geplant » de KW 46 avant les « geleistet », l'app 2 + 2 de KW 47 → tout le Verlauf décale).
- Bureau par colonne : Stunden liste 7,66 %, panneau 9,39 %.

## Contrôle sans seuil (A 05:15Z) — coque complète, sombre 390/1440, clair 768/1024

Images `kontrolle-{plan,stunden}-dunkel-390-1440.jpg`, `kontrolle-{plan,stunden}-hell-768-1024.jpg`.
Sombre : rendu correct (contrastes, avatars, puces, héros, barres). Ce qui casse, tout dans la feuille de la
palette (1b), rien dans mon JSX :
- `.mx-sc-a` (Ablehnen / Noch unsicher / Bestätigen) : déborde à 390 (« Bestätigen » coupé — plan.png est coupé
  au même endroit) et se chevauche à 1024 (colonne étroite) ; pistes `1fr 1fr 1.35fr` sans `minmax(0,…)`.
- 1024, Stunden : la puce « gebucht 14 · −1 verdrängt » (`.mx-mst`, nowrap) sort de la carte Urlaub.
- 1024, Plan : l'icône « kopieren » chevauche le numéro SAP (`.mx-num`).

## Lignes App.jsx de MA-DESIGN-2b (pour le train)

L376 (import MQ2, Stunden, Plan) · L1458 (paletteVersen, DEV + paletteWelt) · L20005 (onChat sur MaPlan) ·
L20011 (Stunden derrière MQ2.stunden, repli MaStunden) · L20494 (signature MaPlan : onChat=null) ·
L20784 (`return(MQ2.plan?<Plan k={{…}}/>:(<>`) · L21217 (`</>));`). 22520 lignes.

## Alignements de monde (A 05:21Z)

1. Lundi 09.11 : déjà « 150 SA » sur BS-014 pour MA-13 dans le monde assemblé (325 BÜP = samedi BS-040, plan.png).
2. Fahrgemeinschaft : la clé que lit la prod est `state:fahrgemeinschaften` (fahrgemeinschaftenRepository — Heute,
   MaHeute, Plan, SchichtFahrgemeinschaft ; demoWeltRest de 1b écrit aussi celle-là), PAS `state:fahrgemeinschaft`
   (les « fahrten » manuelles). Gardée.
   - paletteVersen fusionne désormais `state:fahrgemeinschaften` par id (rien n'est écrasé).
   - DÉCIDÉ : les Fahrten Mo + Di BS-014 (MA-14 fährt, MA-13 Mitfahrer ; lundi zugesagt, mardi « Ich komme? ») sont
     posées en données par mon fragment, parce que le semis demoWeltRest prend la 2e semaine du monde (KW 41 dans le
     monde palette) et ne pose rien si la clé est pleine : la Fahrt du lundi n'existait pas. Abfahrt 06:15 / Depot
     Nord, Halle 2 : non lisibles sur heute-vor.png, valeurs de mon choix.
   Magasin vérifié au navigateur : 3 Fahrten (Mo, Di MA-14 ; Mi MA-13). Plan inchangé : 390 5,74 % ; bureau liste
   7,18 %, panneau 5,48 %.

## Coque b4caf65a6e (or --mx-gold, 3 casses, date) — A 05:24Z

Casses revérifiées en vrai : 390 `.mx-sc-a` tient (« Noch unsic… » tronqué, plus de débordement) ; 1024 la puce
« verdrängt » passe à la ligne dans la carte ; 1024 le n° SAP ne chevauche plus l'icône (il passe sur 2 lignes).
Bureau : référence ramenée à l'échelle de l'app (÷ 1,083 → 1269 px, app capturée à 1269) ; colonnes au DOM.

| Mesure (bandes 120 + tol3) | Écart |
|---|---|
| Plan 390 (coque entière) | 6,65 % |
| Stunden 390 (coque entière) | 10,63 % |
| Plan bureau · liste / panneau | **4,58 % / 4,73 %** |
| Stunden bureau · liste / panneau | 7,00 % / **3,82 %** |

Décalage des colonnes de référence à l'échelle : −2 à +4 px → aucune marge interne de .mx-col en cause.
Plan 390 remonte (5,74 → 6,65) : la barre de réponse tient maintenant (la palette déborde, « Bes… ») — chaque
carte « offen » diffère ; le reste = teintes des jetons (avatar 16, bleu nuit). Stunden liste : Verlauf (règle
de prod acceptée). Images `coque-*.jpg` mises à jour (bureau : référence ÷ 1,083).

## Verdict C.rel-k4 (relayé par A 05:30Z) — Plan accepté ; Stunden repris

1. Nom de Baustelle en entier, sur deux lignes (plus d'ellipse ; la consigne précédente est retirée).
2. KPI Stundenkonto : la carte n'a plus le modificateur `r` (dans la palette, `.mx-kpi.r` rougit aussi la ligne
   du dessous — c'est le style de la tuile « Ist-Zeit fehlt ») ; seule la valeur est rouge (`var(--st-gefahr)` en
   ligne), « Vertrag 40 h/Woche · inkl. Gutschrift 8:00 h » reste en `--tx-muted` (règle `.mx-kpi span`).
   Titre « STUNDENKONTO » encore coupé, deux causes hors de mes fichiers :
   - `src/styles.js:20969` (`@media (max-width:620px) .maapp .macontent :is(small, …){font-size:var(--t-klein)}`)
     l'emporte sur `.maapp .mx-kpi small{font-size:var(--fs-xs)}` → 13 px au lieu de 12 px ;
   - même à 12 px (+0,05 em) le mot fait ≈ 109 px pour 90 px utiles (tuile 114 − 2×12) ; sur stunden.png il
     déborde déjà le rembourrage (11 px). → décision de taille/espacement dans la palette (1b).
Stunden 390 (coque entière) : 9,20 % (10,63 avant).

## Monde (A 05:50Z) : KW 45 BS-021 → InfraGo, A-2301

`seedPalette.stunden.js` : Mo 02.11 / Di 03.11 BS-021 « Hafenblock » portent maintenant le client InfraGo, A-2301
(déclencheur du LN BS-021 « Zur Unterschrift » de Heute) ; nom gardé. Contrôle : captures coque entière Stunden 390
et Plan 390 avant/après **identiques au pixel** (ImageChops : aucune différence).

## C.rel-css M1 (relayé par A 05:53Z) — ligne LN de la carte, 320–375 px

La rangée LN était dans la grille 3 colonnes de `.mx-sc-a` (pistes `minmax(0,1fr)`) : la puce et les boutons
étaient coupés. Maintenant : `.mx-sc-a` (rembourrage de la carte) + une `span.mx-quiet` (flex-wrap de la palette)
sur toute la largeur (`grid-column: 1 / -1` en ligne) ; libellé court « digital ✓ » sur la carte (texte complet en
aria-label/title ; le panneau garde « digital erfasst ✓ »). Sonde au navigateur (bord de la carte + scrollWidth),
320/360/375/390/1024/1150 : app (LN hochgeladen) et banc isolé (LN fehlt + 2 boutons) — tout « ok ».

## Coque f34eb327dd (1024–1199 = une colonne ≤ 760 px ; deux dès 1200 ; sombre)

`useBreit` (src/modules/maDesign2/breit.js) suit la coque : bureau à partir de 1200 px (avant : 1024). Sans cela,
entre 1024 et 1199 le Plan rendait son panneau à droite dans une grille à une colonne (empilé sous la liste, plus
de panneau ouvrant) et Stunden gardait l'ordre du bureau. Vérifié 1024/1100/1199 (une colonne : Plan liste + panneau
ouvrant, Stunden dans l'ordre du téléphone), 1200 (deux colonnes), sombre 1100 et 1440 : rendu correct.

## Points ouverts levés (A 05:51Z) — sur 410d2a6bc3, commits par-dessus

1. Titre STUNDENKONTO rogné (320/360 ; 390 tenait déjà grâce à la coque) : dans Stunden.jsx seulement, titres de
   KPI avec césure douce (Stunden·konto, Rest·urlaub) et passage à la ligne ; le solde « −11:05 h » rapetisse avec la
   largeur (`min(var(--fs-2xl), 4.85vw)` : 15,5 px à 320, 19 px dès 392). Mesuré au DOM : plus aucun titre rogné à
   320/360/390/1024/1440 ; à 390 et plus, une seule ligne comme avant.
   DÉCIDÉ : style en ligne dans mon JSX plutôt que la feuille de 1b, parce que c'est réversible et hors fichier d'autrui.
2. Écart de palette Stunden, coque entière 390 (bandes 120 + tol3) : 9,57 %. Bandes au-dessus de 10 % : en-tête et
   héros (Stundenkonto −11:05 / période « seit 17.08.26 » de la prod), Verlauf « geplant » (seules les Schichten
   confirmées comptent : Mi/Fr/Sa absents, KW 46 = 17 h ; pause légale 8:30 contre 8:15 sur la maquette), puis
   Urlaub & Stundenkonto décalé de ~150 px par ce Verlauf plus court. Tous des écarts acceptés (règles de prod, A) ;
   plus aucune cause de style repérée. Les casses de palette (.mx-sc-a, .mx-mst, .mx-num) sont levées depuis b4caf65a6e.

## C.rel-k4 Stunden (A 05:57Z) — (a) Genommen, (b) vide sous Urlaub

(a) « Genommen / 2026 » : libellé sur 2 lignes à gauche, « 13 Tage » + pastille « gebucht 14 · −1 verdrängt » à
droite sur la même rangée (`flex-wrap:nowrap` en ligne sur la rangée ; la coque, ma-app.js:1131, met `.mx-ur` en
flex-wrap). Style en ligne : jetons seulement (0 hex, 0 rgba, 0 !important).
(b) Vide sous la carte « Urlaub & Stundenkonto » (390, DOM) : 140 px jusqu'à la barre =
- 20 px à moi : un `div` de 6 px en bas de `.mx-page` + son gap de 14 px → retiré ;
- 120 px de la coque : `src/styles/maPremium.js:41`, sélecteur
  `.macontent:not([data-ma-tab="heute"]):not([data-ma-tab="plan"])` → `padding-bottom:calc(120px + env(safe-area-inset-bottom))`
  (il l'emporte sur `.maapp .macontent` max-width:620px `padding-bottom:calc(65px + env(…))`). Non touché.
  En plus, `.maapp` padding-bottom 84 px (place de la barre fixe, couverte par elle).
Stunden 390 coque entière, bandes 120 + tol3 : 9,83 % (9,57 avant ; la rangée est conforme à l'œil, le reste =
écarts de données acceptés + 120 px de coque).

## Plan — remesure coque entière (A 06:04Z), bandes 120 + tol3

| Mesure | Écart |
|---|---|
| Plan 390 (KW 46) | 6,97 % |
| Plan bureau · liste (264–793 à 1269 px) | 4,43 % |
| Plan bureau · panneau (813–1237) | 4,32 % (4,71 avant correction) |

Corrigé (style de Plan) : icônes des trois liens du panneau (drapeau, croix, téléphone, comme PlanBrut) ;
« PSA & Sicherheit » centré sur fond gris → collision de `.acc` (styles.js:848, non préfixé : `align-items:center`,
`margin-top`, fond) sur `details.mx-sd-sec.acc` ; contré en ligne `alignItems:"stretch"` (pour 1b : neutraliser `.acc` sous `.maapp`).
Bandes lourdes du téléphone, non à moi : 0–360 en-tête (cloche, 1b) et semaine 15 px plus bas (marge haute de
.macontent, 1b) ; « 40:30 h » contre « 40:00 h » (somme de prod, pause légale — écart accepté) ; 600 ligne LN par
carte (acceptée) ; 1080 et 1440 rangée Ablehnen / Noch unsicher / Bestätigen : ma-app.js:1128–1129 (1b) —
centrée + overflow hidden dans une piste étroite → « ⏳ Noch unsic » rogné des deux côtés ; 1680 « Zeiterfassung —
mein Team » (sakraTeil, accepté). Panneau 0–240 : en-tête de coque et fond de `--mx-nacht` (1b).
r3638 ③ : rouge depuis 2bbbc4ad4b (07.11 23:40, « MA v22 Plan P3 », jeton 7oz9, session 013TyqLJctdjGK7doHgHrUrw) —
la classe `mc-auf/mc-zu` de MaPlan a changé ; pas à moi, non corrigé.

## « TOUT CORRIGER » (le propriétaire 06:07Z, A 06:05Z) — porte BRUTE, bandes 120 + tol3, sans masque

| Mesure | Écart brut |
|---|---|
| Stunden 390 | 4,70 % |
| Stunden bureau · liste / panneau | 4,95 % / 3,96 % |
| Plan 390 (KW 46) | 6,17 % |
| Plan bureau · liste / panneau | 4,13 % / 4,19 % |

Fait (A2) :
- Stunden « geplant » = `geplanteSchicht` de la prod (confirmée OU en attente de réponse), comme l'en-tête du Plan
  (« 5 Einsätze · 40:00 h ») ; geleistet / Konto : seulement ce qui compte (BestaetigungsTor inchangé).
  DÉCIDÉ : plutôt que confirmer Mi/Fr/Sa dans le monde, parce que plan.png les montre « neu zu bestätigen » / « offen »
  (les confirmer effaçait 3 rangées de réponse et le bandeau « 3 Schichten warten » du Plan).
- Pause 8:15 : `stammdaten.pausenregelAb = "aus"` dans le monde palette (DEV) — la règle maison (dès 9 h → 45 min).
  KW 46 = 40 h, KW 47 = 16:30 (barre 17), héros « geplant +56:30 h » comme l'image.
- Krank avec AU le 04.11 (mercredi libre de KW 45) : « inkl. Gutschrift 16:00 h » comme l'image.
- Verlauf : « BS-014 · Nordring » (numéro · nom), le tronçon reste dans le Tagesblatt.
- Plan : ligne LN du jour seulement après la fin de Schicht (10:00, Schicht 07:00–16:00 → rien, comme plan.png) ;
  « Zeiterfassung — mein Team » (sakraTeil) déplacée dans le Schichtblatt de la Schicht du jour où l'on est Sakra.

Reste, avec propriétaire :
- en-tête de coque : contenu 10–15 px plus bas que la palette (`.mx-top` jusqu'à 67 px + `.macontent` padding-top 16 px) — 1b ;
- rangée Ablehnen / Noch unsicher / Bestätigen : `ma-app.js:1128–1129` (piste étroite, centré, overflow hidden) — 1b ;
- `.acc` legacy non préfixé (`styles.js:848`) — 1b ;
- Fr 06.11 « abgerechnet » + « Ist-Zeit fehlt 1 » : App.jsx L1446 `setZeitbefundeS(S.zeitbefunde||null)` — jeton demandé à A ;
- héros « Gesamt Okt.–Nov.: 73:05 h » et Stundenkonto « +3:30 h » : contradictoires avec les barres de la même image
  (39+41+32+40+37+32 h ≈ 221 h sur KW 40–45 ; Soll 6 × 40 h) ; la période est la règle de prod `maStundenZeitraum`
  (12 semaines closes, « seit 17.08.26 ») — décision A.
- « Für dich » frei : carte Heute (heute-frei.png), sans ligne FG — A1.

## Jeton L1445 (zeitbefunde) + Heute frei (A 06:15–06:24Z)

- App.jsx L1445 (jeton A, sur place, 22520) : `setZeitbefundeS(S.zeitbefunde||null);` en fin de la ligne de code
  `setLnStateS(S.ln||{});setIstS(…)`. Stunden : Fr 06.11 « abgerechnet », « Ist-Zeit fehlt 1 » (vérifié au navigateur).
  Banc `mq2-zeitbefunde-demo.test.js` 3/3 ; mutant (appel retiré) → ① rouge, vérifié puis restauré.
- Monde selon l'heure (comme le check-in de seedPalette.heute.js) : `planPalette(montag, jetzt)`.
  Avant lundi 00:00 (heute-frei.png) : toute la KW 46 confirmée samedi soir, aucune « Schichten bestätigen » ;
  dès lundi : Mi geändert, Fr offen, Sa dazugekommen (plan.png, inchangé).
- FG : Fahrt du lundi (MA-14) reçue samedi ; Fahrt du mercredi (MA-13 fährt) reçue samedi ; Fahrt du mardi
  (MA-14 fährt, 06:15) proposée lundi 06:00 → heute-frei sans « Ich komme? », heute-vor « Ich komme? Di., 10.11. ».
- state:ln du monde palette (fragment Stunden) : KW 40–45 geprüft sauf BS-014 Do/Fr 29.–30.10. (angefordert) et
  BS-014 Fr 06.11. (abgelehnt, « Unterschrift fehlt »). `lnOffenFuerMa` sur ce seed : 3 + les deux BS-021 (LN digital du Sakra).
- Reste : App.jsx L1464 `setLnStateS(seedeDemoLnManagement(d.weeks,seedeDemoLn(d.weeks,S.ln||{})))` — les semeurs LN
  génériques de la démo écrivent aussi dans le monde palette (26.10.|0|3 hochgeladen, 02.11.|0|0 abgelehnt « unleserlich »,
  02.11.|0|1 hochgeladen) → Heute frei montre « 2 Leistungsnachweise offen · BS-021 02.11. ». Jeton demandé.

## Jeton L1464 (state:ln du monde palette) — A 06:35Z

- App.jsx L1464 (sur place, 22520) : `setLnStateS(import.meta.env.DEV&&d.paletteWelt?(S.ln||{}):seedeDemoLnManagement(d.weeks,seedeDemoLn(d.weeks,S.ln||{})));`
  — la garde DEV comme L1458 : sans elle « paletteWelt » restait dans le bundle de prod (seed-prod-banc rouge, vu puis corrigé).
- paletteVersen : `ln` aussi au magasin (AUCH_MAGAZIN) — Heute (useMaLnOffen) lit state:ln, pas l'état React.
- Seed : BS-021 Mo/Di 02.–03.11. `digital` (LN de l'app en signature, heute-frei « Zur Unterschrift ») → eingereicht.
- Heute frei (So. 08.11. 08:00) : « 3 Leistungsnachweise offen » + Verfügbarkeit ; plus de Schichten ni de FG.
  Tankbeleg : B3. Ordre (06.11. abgelehnt en tête) : heuteBasis lnFehlt[0] → 1b.
- Banc `mq2-ln-demo.test.js` 3/3 : ① la ligne ; ② contre-test démo normale (semeurs LN génériques) ; ③ versement au magasin.
- Plan 390 brut : 6,17 % (inchangé ; le reste = coque 1b).
