# RENDU · Design3b — les planches TB.2 en prod (Stamm, Stand, Lernen, Vertretung, Aufträge, Abläufe, Zielgespräche, Bestätigungen)

Branche `m3/tb-design3b`, partie de `origin/m9/tb-schrift2` @df25e5eebc. Repris du travail non committé d'un premier agent
(gardé : en-tête du Stamm, `data-design` du Stand, les deux bancs), puis le CSS retravaillé en profondeur selon les quatre
messages de la GF relayés par la coordinatrice (« ultra premium », « aéré », « confortable »).

Tout passe derrière `tagesbericht:design`. Clé AUS : rendu d'hier à l'octet (bancs d'empreintes ci-dessous). Les portes des
autres clés (vertretung, auftrag, ablauf, zielgespraech, ziele, lernen, erinnerung…) sont inchangées.

## Par planche

| Planche | État | Ce qui est fait / pourquoi |
|---|---|---|
| Team · Stamm · Funktionen | **fait** | En-tête « Stammdaten Tagesbericht » + phrase (JSX sous la clé). ≥ 1024 px : deux colonnes 3fr · 2fr **placées** (en-tête et onglets à gauche ; « Was sich ändert » puis la carte de l'onglet à droite), comme la planche. Onglets en mot souligné d'or. Carte blanche rayon 16, sans cadre, padding `--tbd-pad` (32/20). Lignes ≥ 52 px, filet très léger, survol doux. Actions de ligne discrètes (fantômes en or profond, cadre au survol/focus). Flèches rondes de 44 px. |
| Team · Stamm · Aufgaben | **fait** | Même cadre ; le rang en pastille d'or pâle seule sur sa ligne. La planche montre un bandeau pleine largeur : gardé en petite pastille (« l'or est rare », consigne GF). |
| Team · Stamm · Zuordnungen | **fait** | Nom en gras sur sa ligne ; Vertretung = ligne teintée bleu très pâle + trait pointillé `--tbd-info` (planche « Zeile gestrichelt », n° 17 ; le mot « Vertretung » reste dans la ligne). |
| Team · Stamm · Funktion übergeben | **fait** | Formulaire : libellés 13 px au-dessus, à 6 px du champ, champs 48 px, listes JosanWahl sans boîte dans la boîte, action principale en or alignée. |
| Team · Stamm · Personen | **fait** | Monogramme rond + nom sur une ligne, trois listes dessous, « Übernehmen » fantôme. Le monogramme ovale de la planche (artefact de flex) n'est pas reproduit. |
| Team · Stamm · Einstellungen | **fait** | Même socle de formulaire. |
| Team · Stamm · Zustände | **fait** | « Gespeichert — n Änderungen » et les erreurs du lot en tête de la colonne de droite (≥ 1024 px). Conflit 40001 : texte et bouton existants, inchangés. |
| Tagesbericht · Stand (+ Telefon) | **fait** | La vue autonome porte `data-design` sous la clé (JSX). Personnes en cartes blanches sans cadre, statut en trait de 3 px + mot ; titres de groupe en petites capitales ; jours en pastilles neutres à chiffres tabulaires ; filtre en pastilles. Téléphone 390 : aucune page plus large que l'écran. |
| Vorschläge für feste Aufgaben (Lernen) | **fait** | Grille de cartes (auto-fill, ≥ 24 rem), trait d'or fin, « Als Aufgabe übernehmen » en or pâle (plus de rangée d'aplats d'or), « Ablehnen » fantôme. |
| Tagesberichte Team – Vertretung | **partiel** | Tableaux pleine largeur, en-têtes en petites capitales, lignes de 52 px, filets très légers, 1re colonne en gras ; tableaux, liste et formulaire « Heute vertreten » À PLAT dans la carte de l'écran (lot 7). **Pas fait** : « aujourd'hui marqué par un anneau fin » — les cellules ne portent aucun marqueur du jour (il faudrait un attribut JSX nouveau sous la clé ; reporté pour ne pas toucher au balisage AN verrouillé par le banc ②). Le tableau défile horizontalement DANS sa carte à 1440 (10 jours) : défilement confiné, inévitable. |
| Tagesberichte Team – Aufträge | **fait** | Carte blanche rayon 16, padding `--tbd-pad`, sans cadre ; cartes de liste sans ombre (pas de boîte dans la boîte) ; DatumFeld et listes au socle. |
| Tagesberichte Team – Abläufe | **partiel** | Mêmes cartes ; la démo affiche « Abläufe sind in der Demo nicht verfügbar » : seules les cartes vides sont vérifiables en capture. |
| Tagesberichte Team – Zielgespräche | **partiel** | Titre 18 px, carte du Gespräch blanche rayon 16 sans cadre, statut en pastille douce. La démo n'a aucune personne (« Noch keine Person im Tagesbericht ») : les cartes ne sont pas visibles en capture. Termin : pas de calendrier propre dans ces composants. |
| Bestätigungen | **pas fait** | Les boîtes sont `src/components/Bestaetigen.jsx` / FrageHost (frage → FrageHost → Bestaetigen) : **hors de `src/modules/tagesbericht/**`**, fichier interdit au lot. Rien n'y est touché. |

## Cadre (à l'autre agent, m3/tb-design3) — noté, pas fait
- Marge de page 40/20 et largeur 1200 centrée : c'est le cadre ; la couche `.tb-modul[data-design]` de design3 le fait. Ici,
  seuls le Stamm et le Stand prennent `max-width:var(--tbd-breite)`.
- La carte « Signale » (M9, sous l'onglet Stamm) garde ses gros boutons or : composant hors de ma liste.
- Le tableau de la Vertretung est dans la carte de l'écran du lot 7 ; si design3 pose « une carte par onglet », vérifier
  qu'il n'y a pas deux cartes empilées à la fusion.

## CSS : avant / après (bloc « M8 design3b » de `src/styles/tagesbericht.js`)

Mesure par `mess.py` (commentaires retirés) — avant = le bloc du premier agent (576bcf98e0), après = HEAD.

| | avant | après |
|---|---|---|
| règles | 34 | 101 |
| déclarations | 89 | 372 |
| hex en dur | 0 | 0 |
| longueurs en dur hors couche (filets 1–3 px, pastille 999 px et seuils @media compris) | 14 | 24 — dont **0** hors filets/pastilles/@media/interlettrage (banc) |
| `var(--…)` de la maison | 41 | 40 (dont 25 dans la couche de repli, qui mappe --tbd-* sur les jetons) |
| `var(--tbd-…)` | 0 | 190 |

- La couche `--tbd-*` est un **repli identique** au bloc « M8 design3 » de `origin/m3/tb-design3` @3c2d297cb2 (variables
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
- **Suite complète `src/modules/tagesbericht`** : 120 fichiers, 2649 tests verts, 1 sauté (préexistant).

## Mutants (14, tous tués)
Stamm JSX en-tête sans clé · Stand JSX data-design sans clé · socle : une branche du `:is` hors clé · un hex · DatumFeld
de nouveau touché · « gold » dans une valeur · Stamm : carte en colonne 1 · Vertretung sans pointillé · longueur en dur ·
Stand : cadre rendu · Lernen : or plein · Vertretung : tableau redevenu carte · Aufträge/Abläufe : padding 24 ·
Zielgespräche : titre 15.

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
