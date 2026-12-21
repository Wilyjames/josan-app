# RENDU · légende (M3, branche m3/tb-legende, base b06fb79635)

Deux demandes de la propriétaire (27.11.2026). Visuel sous la clé `tagesbericht:design` ; CSS dans
`src/styles/tagesbericht.js`, bloc « M3 · légende », sous `.tb-modul[data-design]` : aucun hex, aucun « gold » dans une
valeur, aucun `!important`, `z-index` ni sticky ; tailles en `--fs-*`, police `var(--jf)` ; longueurs en jetons locaux
`--tbm-*`. **Aucune** table ni fonction de paie, Urlaub-Daten, Abwesenheit, Zeitbefund ou Stundenzettel lue ou écrite :
« Urlaub », « Krank », « Schulung » sont des statuts du Tagesbericht.

## 1 · Les marqueurs (hotfix « les légendes doivent être vraiment différenciables »)

Un marqueur UNIQUE par état — forme + couleur + signe, lisible en noir et blanc. Règle et signes : `legende.js` ;
dessin et légende : `components/TagMarke.jsx`.

| État | Marqueur | Teinte (jetons) | Contraste du signe (clair / sombre) |
|---|---|---|---|
| Erfasst | rond plein vert, « ✓ » | `--tbd-ok` | 6,39 / 8,97 |
| Offen | anneau ambre VIDE, « ! » ambre | `--tbd-warn` sur la carte | 6,37 / 6,95 |
| Urlaub | carré arrondi turquoise, « U » | `color-mix(oklch, --tbd-info 50 %, --tbd-ok)` | 6,44 / 8,81 |
| Krank | carré arrondi rouge, « K » | `--tbd-gefahr` | 8,35 / 7,10 |
| Schulung | carré arrondi violet, « S » | `color-mix(oklch, --tbd-info 62 %, --tbd-gefahr)` | 7,63 / 7,82 |
| Frei | carré arrondi ardoise, « F » | `color-mix(oklab, --st-neutral 70 %, --tinte)` (sombre : `--st-neutral`) | 8,12 / 6,34 |
| Feiertag | carré arrondi brun-or, « FT » | `--tbd-or-tief` | 6,70 / 8,63 |
| Wochenende | pas de marqueur : colonne teintée d'un voile gris translucide | `--tbd-muted` 15 % | — |
| Heute | le filet or d'avant | `--tbd-or` | — |

Contrastes mesurés dans Chromium (canvas, WCAG) sur les cases rendues, clair puis `data-theme=dark` : tous ≥ 6,3:1.
Le signe est à la couleur de la carte (`--tbd-card`) sur l'aplat saturé, donc il tient dans les deux thèmes.
Hachures : impossibles, la feuille n'admet aucun dégradé (`styles.test` : « dégradé ») — le week-end est **teinté**.

- La case : 20 px (16 px dans le mini-mois du téléphone) ; la légende : les MÊMES marqueurs en 22 px avec le libellé.
- Le libellé : `title` (survol) = `aria-label` (lecteur d'écran), p. ex. « Ida Imker · 03.11.2026 · Urlaub »,
  « … · Büro · erfasst », « … · Wochenende » ; le marqueur est `aria-hidden`.
- Urlaub n'est plus vert : sous la clé, `--tb-st` de `tb-status-urlaub` prend la teinte turquoise (pastilles comprises).
- Plus de fond vert pâle sous une case saisie (Kalender Team, mini-mois, Monat), plus de fond ambre sous une case offen,
  plus de filet vert sur la carte KW saisie : le marqueur suffit.
- Les statuts de TRAVAIL (Büro, Einsatz, Außendienst, Bereitschaft, Homeoffice) n'ont pas de marqueur propre dans les
  grilles : le jour est ✓ ou ! ; le statut est dans le title. Dans Mein › KW, leur pastille de texte garde sa teinte.

### Où
| Vue | Données par jour ? | Fait |
|---|---|---|
| Kalender Team · KW, Monat | oui (`team.personen[].tage[].status`) | marqueur, title, légende |
| Kalender Team · Jahr ≥ 1025 px | oui (même grille) | marqueur, title, légende |
| Kalender Team · Jahr < 1025 px | **non** : douze cartes de mois (quote, n erfasst · m offen) | légende seule ; pas de jour à marquer |
| Kalender Team · téléphone (Monat, KW) | oui | marqueur sous le numéro, title |
| Mein / Lesen · Monat | oui (`bericht.tage`) | marqueur, title, légende |
| Mein / Lesen · KW | oui | marqueur en haut à droite de la carte, légende (neuve) |
| Mein / Lesen · Jahr | **non** : la vue ne montre que des agrégats par mois (heures, quote) | inchangée, sans invention |
| « Diese Woche » | oui (`wocheAnsicht`) | marqueur devant le mot de l'état |

Clé AUS : aucun de ces fichiers ne rend un marqueur, un title ni la légende neuve — les écrans d'hier au même octet
(bancs `*-aus-empreintes` verts sans remesure ; `legende-marken` ④).

## 2 · Schulung « saisi » côté serveur

- Migration : `supabase/migrations/20261127100000_tagesbericht_schulung_erfasst.sql` — redéfinit
  `public.tagesbericht_tag_erfasst(uuid)` (dernière définition : 20261126100000 ⑥ Kompakt) avec
  `g.status in ('urlaub', 'krank', 'frei', 'schulung')` ; tout le reste du corps à l'octet, SECURITY DEFINER,
  `search_path ''`, droits service_role seul. Garde : exige Kompakt. Effet : rappels, Stand, `tagesbericht_soll_tage`.
  Inchangés : `tag_schreiben` (`v_war_erfasst` / `v_nach`, le marqueur « nachgetragen »), `team`, `lesen`, `auskunft`.
- Inverse : `supabase/rollback/20261127100000_tagesbericht_schulung_erfasst_inverse.sql` (le corps de 20261126100000).
- **NON appliquée** : à appliquer à la main, staging puis prod.
- Banc : `schulung-erfasst-pglite.test.js` (avant offen, après saisi, Urlaub/Krank/Büro inchangés, soll_tage, texte =
  corps d'avant + 'schulung', droits, aller → retour → re-aller au md5).
- Listes « ohne » : la migration ajoutée aux 20 bancs PGlite qui excluent les migrations du 26.11 ; `vorrat-ruhe-pglite`
  (filtre par date) étendu au 27.11.

## 2bis · « Schulung = saisi » aligné partout (ajout de la coordinatrice)
La liste unique : `STATUS_ERFASST_OHNE_TEXT` = urlaub, krank, frei, schulung. **Feiertag n'y est pas** (ni dans
`logic.tagErfasst`, ni au serveur) : il n'est donc pas ajouté.
- Client : `teamTagErfasst` (TeamCockpit.jsx) lisait `STATUS_OHNE_BERICHT` (sans Schulung) → lit
  `STATUS_ERFASST_OHNE_TEXT` : Team-Cockpit (erfasst / offen / letzter Tag / matrices) et carte « Heute »
  (« Abgegeben », via `heuteListe`). « ohne Zeit » garde `STATUS_OHNE_BERICHT` : une Schulung a des heures.
  La démo (Stand, erinnern) passait déjà par `logic.tagErfasst`.
- Serveur (rappels) : `tagesbericht_stand`, `tagesbericht_erinnern` et `tagesbericht_soll_tage` appellent TOUS
  `tagesbericht_tag_erfasst` — aucune fonction de rappel n'a sa propre liste ; la migration unique ci-dessus suffit.
  Les autres listes « urlaub, krank, frei » du serveur disent l'absence (Vertretung, Dialog, Vorschlag), pas « saisi ».
- **Pas fait, à décider** : `tagesbericht_tag_schreiben` garde sa liste en dur pour le marqueur « nachgetragen »
  (`v_war_erfasst` / `v_nach`, et son miroir démo) — ce n'est pas un rappel ; l'aligner demande de redéfinir toute la
  fonction (≈ 200 lignes). Effet : une Schulung sans texte saisie plus de 7 jours après n'est pas marquée « nachgetragen ».
- Bancs : `schulung-erfasst-client.test.jsx` (Cockpit, Heute, règle = tagErfasst) ; `schulung-erfasst-pglite` ②bis
  (Stand ne la dit plus offen, `erinnern` la refuse en 22023, un Büro vide se rappelle toujours).
- Clé AUS : la règle vaut pour tous (comme train11) ; les empreintes « aus » ne bougent pas (la démo n'a pas de
  Schulung sans texte dans leurs fenêtres) — vérifié, vertes sans remesure.

## Empreintes « an » remesurées (`kompakt-aus-empreintes`, cartes « saisie an » et « saisie an, kompakt aus »)
`mein tag`, `mein gestern`, `mein band` (« Diese Woche » : le marqueur), `mein kw` (marqueurs + légende), `mein monat`
(marqueurs, title, légende), `team kalender` (marqueur, title, légende). Aucune empreinte « aus » touchée.

## Bancs adaptés
- `design3c-schirme` : « aucune infobulle » → title = aria-label (demande de la propriétaire), `data-marke` dans la case.
- `design8-miniwoche` : la marque de l'état peut être le marqueur `tb-marke`.
- `design3b-ecrans` (longueurs en dur) : `9rem` du hotfix Wochenvorrat (déjà rouge sur la base b06fb79635) passé en
  jeton local `--tbv-fall:9rem` — même rendu.

## Banc neuf : `src/modules/tagesbericht/__tests__/legende-marken.test.jsx` (13 tests)
① signes et libellés uniques, règle du marqueur ; ② Kalender Team : marqueur par case, title = aria-label, week-end
sans marqueur, mini-mois, légende = mêmes signes en grand ; ③ Monat, KW (+ légende), Diese Woche ; ④ clé AUS sans
trace ; ⑤ feuille : sous la clé, sans hex / gold / !important / z-index / sticky, `--fs-*`, `var(--jf)`, une teinte
par marqueur, légende ≥ 18 px, plus de point ::after ni de fond vert, aucun dégradé.

## Bancs
`timeout 1500 npx vitest run src/modules/tagesbericht src/__tests__/design.schrift-einheitlich.test.js src/__tests__/styles`
(état final, départ 08:47Z, 715 s) : 137 fichiers verts sur 138, 2833 tests verts, 1 ignoré ; le seul rouge,
`design-matrix-browser` ①, est un `page.goto` en délai dépassé (30 s) pendant qu'un autre worktree faisait tourner sa
propre suite sur la machine — relancé seul : 2/2 verts. Bancs neufs : `legende-marken` (13), `schulung-erfasst-pglite`
(5), `schulung-erfasst-client` (3).

## Captures (`docs/tagesbericht/captures-legende/`, avant = b06fb79635, après = cette branche)
`kalender-kw`, `kalender-monat`, `kalender-jahr`, `mein-monat`, `mein-kw`, `mein-tag`, `lesen-monat` à 1440 et 390 ;
`apres-diese-woche-*`, `apres-legende-*` (éléments). Démo `?demo=dispo`, Administrator, clés de la prod ; port 5323
(arrêté). Regardées : chaque état se distingue sans lire la légende (forme ronde pleine / anneau / carré à lettre).

droits : document de travail ; données de démo seulement ; aucun nom réel
