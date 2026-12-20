# ln:postfach_design_1212 (client) — le LN-Postfach refait, et les LN de projets à part
Ordre de la propriétaire, 12.12 (deux captures du Postfach « Eingang ») : « what is this LN screen? what is this CSS? » — cartes pleine largeur au rembourrage énorme, bandeaux gris, ligne brute « A867441 · Infrago · 23.11.26 – 24.11.26 · KW 48 / 2026 · Alex · ….pdf », rangée de chips qui défile avec une barre, « Prüfen » mal aligné. Puis : niveau « premium », et les LN de PROJETS Büro séparés, faciles à trouver, jamais mêlés aux autres.
Clé lue par `schalterAn` (`src/lib/schalterKarte.js`) dans `src/modules/ln/lnPostfachDesign1212.js` ; AN seulement si la carte dit `"an"`. Elle reprend la langue de `ln:design_1211` (sous AN, la tafel porte aussi `ln-d1211` et ses deux gestes : zustand vide en une ligne, chips Baustelle réunies).

## AN — le design (`src/modules/ln/lnPostfachDesign1212.css`, chaque sélecteur sous `.ln-p1212`)
- la section `.lnp` et la racine de la tafel Eingang portent `ln-p1212` ; la section porte aussi `data-sicht` ;
- onglets = commande segmentée (compte sur « Projekte ») ; barre des comptes = tuiles fines ;
- recherche 44 px avec anneau de focus ; filtres : libellé à gauche, pastilles qui PASSENT À LA LIGNE (plus de barre de défilement) ; « Gruppieren nach » segmenté ; KW-Schalter = barre d'outil ; sources = pastilles de stat ;
- section par zustand : point de couleur, titre, compte, phrase ; zustand vide = une ligne ;
- une CARTE par Baustelle (icône, nom, A-Nr ou Projekt-Nr, compte), la KW en sous-titre, puis une LIGNE par Nachweis : bande de couleur du zustand, numéro de LN, période, KW, zustand ; puis source (icône du module), personne, A-/Projekt-Nr, client ; puis le fichier (tronqué) ; l'action dans sa colonne à droite (« Prüfen », sombre pour « Eingegangen, zu prüfen » ; « Öffnen » pour un LN vorbereitet) ;
- Zu tun / Nach Zeitraum / Deckung : mêmes cartes et pastilles resserrées (aucun geste retiré) ;
- 390 px : une colonne, action pleine largeur (40 px), Sheet des filtres en pile ; sombre : jetons de la maison (`--tinte`, `--linie*`, `--flaeche`, `--akzent*`, `--st-*`, `--lila*`) ; `prefers-reduced-motion` respecté.

## AN — trois lectures corrigées (aucune donnée réécrite)
- (a) une Baustelle de projet sans A-Nummer (Offenbach…) se regroupe sur les semaines par son repère : Projekt-Nr du plan (`days[].pnr`), sinon `lnProjekt` du LN, sinon la lettre de son numéro F/K/L/M-AAAA-NNNN. La phrase « Name oder A-Nummer fehlt — … nicht zusammengelegt » ne tombe plus sur elle ; une Baustelle sans A-Nr ET sans repère la garde (`eingangNavigation.js#baustelleIdent`).
- (b) un LN né dans l'app, `zustand` « Entwurf » / « zu ergänzen », sans signature, sans papier rendu, sans Einreichung et sans décision = nouveau zustand de la tafel « Vorbereitet · zu ergänzen » (avant « Akzeptiert », non `offen`) — il n'est plus compté sous « Eingegangen, zu prüfen » ni dans le compte « Postfach · Eingang (noch nicht in der Liste oben) » de « Zu prüfen » (qui lit `eingangOffen`). Le zustand stocké reste « zu ergänzen ».
- (c) la lecture du Postfach pose sur chaque dossier `lnNummer`, `lnProjekt` (du document) et `pnr` (du plan) (`postfach.js#postfachLesen` → `dossiersAnreichern`) ; le numéro de LN est en tête de ligne.

## AN — l'onglet « Projekte » (`LnProjektTafel.jsx`, lecture `lnProjektPostfach.js`)
- LN de projet = dossier qui porte `lnProjekt`, OU dont le Kasten appartient à un projet `ln_modus = infrago_buero` (règle d'OF-1 `istBueroProjekt` + `gehoertZuProjekt` ; lue seulement si la liste des projets est là, clé `ln:projekt_buero_1203`).
- Décision : ces LN vivent dans « Projekte » SEUL. « Zu tun », « Nach Zeitraum », « Deckung » et « Eingang » lisent la lecture SANS eux (comptes refaits) ; la barre des comptes porte une seule puce-lien « N Projekt-LN → Projekte ». La Deckung affichée et les tâches « LN fehlt » de « Zu tun » laissent de côté les attentes des Kästen de projet. La clôture d'une semaine (`abschlussDeck`) lit toujours la lecture ENTIÈRE : la vérité ne change pas, seul l'endroit où on la regarde change.
- Contenu : en-tête (comptes par zustand), puis une carte par projet (titre, Projekt-Nr, LN-Serie, client, sites, compte, pastilles par zustand), puis par KW (la plus récente d'abord), une ligne par LN : numéro, site, période, zustand du parcours Büro (Vorbereitet · zu ergänzen / Ausgefüllt · zur Unterschrift / Büro unterschrieben · zu versenden / Freigegeben · zur Unterschrift / Versendet · wartet auf Unterschrift / Unterschrieben · zu prüfen / In Korrektur / Abgelehnt / Akzeptiert / Archiviert), « Öffnen » déplie la ligne complète du Postfach (tous ses gestes) sous la ligne.
- Écran Projekte (`src/modules/projekte`) : `AkteAnsicht` n'a qu'un résumé LN (complet / jours sans LN) et `LnVersandSchirm` liste des envois (périodes de mail), pas les LN un par un — aucune seconde liste de LN à aligner ; l'onglet Projekte du Postfach est la seule liste.

## AN — correctif « capture 28 » (colonne de ~930 px à côté du panneau de droite)
- La mise en page suit la COLONNE, pas l'écran : `container: p12-lnp` sur la racine `.lnp`, `container: p12-col` sur Projekte et la tafel Eingang ; plus aucune media query sur les lignes (seule reste celle du padding mobile et de la feuille d'aperçu).
- Ligne de projet en zones de grille : ≥1100 px une ligne (numéro · site · période · zustand · action) ; 720–1100 deux lignes (numéro + site + période, puis zustand + action alignés à droite) ; <720 en pile. `min-width:0` sur chaque enfant, ellipses, aucune marge négative, l'action n'est jamais positionnée.
- L'aperçu s'ouvre en volet qui glisse par-dessus (position fixe, droite) : la liste garde toute sa colonne.
- La carte dépliée lit le numéro F/K/L/M-2026-… comme la ligne (`lnNummerVon`), plus de « ohne Nummer ».
- LN archivés repliés par projet (`<details>` « Archiviert n »), ouverts seulement si le LN choisi est archivé.

## AUS
Le Postfach et la tafel d'hier à l'octet (cinq empreintes au banc, UTC et Berlin) ; `postfachLesen` ne pose aucun champ ; les feuilles sont chargées mais aucune règle ne s'applique ; « projekte » demandé à l'ouverture retombe sur « Zu tun ».
Allumage : `value || jsonb_build_object('ln:postfach_design_1212','an')`. Retour : `'aus'` (ou retirer la clé). Paie : rien (aucun fichier lohn, aucun calcul).
Banc : `src/modules/ln/__tests__/ln-postfach-design-1212.test.jsx` (monde : `_ln-postfach-1212-welt.js`).
