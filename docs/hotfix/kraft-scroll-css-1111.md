# HOTFIX-KRAFT-SCROLL-CSS (11.11.2026) — « Hotfix..quand on scrolle pb de css »

Branche `m2/hotfix-kraft-scroll-css-1111`, partie de la prod `coord/train-ecrans-5 @59df7dbdb8` (32b).

## Bug
Kraftstoff › Leitstand › « Neu von Mitarbeitern », Ordnen nach Tag / KW / Monat : au défilement de la
liste, l'en-tête de groupe (« Mo 09.11.2026 … 1 Eintrag ») reste collé mais la carte qui passe dessous
(nom, « Beleg zu prüfen ») se lit À TRAVERS la date.

## Cause
`KraftstoffMaEingang.jsx` : l'en-tête collant (`.lnp-g-kopf.kme-tag`, `position:sticky; top:0`) avait
`background: var(--bg-karte, var(--bg))`. Aucune des deux variables n'existe dans l'app (`--bg` vit dans
`src/index.css`, qui n'est pas chargé) → fond calculé `rgba(0,0,0,0)`. Mesuré dans l'app (vite, `?demo=dispo`,
`/fuel/kw46-2026`) : transparent sur les 3 en-têtes, 412/390/1440, clair et sombre.
C'est le SEUL `var(--bg…)` de l'app, et le seul `.lnp-g-kopf` collant : aucune autre liste ne partage le défaut.

## Correctif (1 fichier source, aucune ligne de styles.js / App.jsx / roles.js)
- fond `var(--flaeche, #fff)` = fond réel de la carte `.lnp-gruppe` : #FFFFFF en clair, #1B222D en sombre ;
- `z-index: 2` : au-dessus des cartes (sans z-index), sous `.mainbar` (barre KW, 40) et la barre du bas ;
- `top: 0` gardé exprès : l'en-tête colle dans la LISTE (son propre conteneur `overflow-y:auto`, hauteur
  bornée), pas dans la page. La barre KW est dans le défilement de la page : un `top` égal à sa hauteur
  laisserait un trou en haut de la liste. Vérifié : la barre KW reste au-dessus de la liste quand la page défile.
- aucun changement de taille ni de marge : pas de saut de mise en page, pas de défilement horizontal.

## Preuves
- Banc `src/__tests__/hotfix-kraft-scroll-css-1111/kopf-klebt-deckend.test.js` (vite + chromium, feuilles
  réelles, données fictives « Muster N ») : 412×915, 390×844, 1440×900 × clair/sombre × Tag/KW/Monat —
  fond opaque = fond de la carte, une carte passe sous l'en-tête, `elementFromPoint` (10 %, 50 %, 90 %) =
  l'en-tête, la barre du haut au-dessus, 0 défilement horizontal. **Rouge 6/6 sur la prod, vert 6/6 après.**
- Bancs existants : `src/modules/kraftstoff`, `hotfix-kraft-css-1111`, `src/__tests__/gate-sweep*` : verts
  (1530 verts). `agenten-responsive-planung` : 2 rouges IDENTIQUES sur la prod @59df7dbdb8 (MaterialWocheRecap,
  minWidth/minHeight de KraftstoffAusgabeRueckgabe, `minHeight: 0` antérieur de KraftstoffMaEingang) — pas neufs,
  déjà routés (M1.zero-responsive). Aucun fichier BEWEIS / drehbuch / JOURS-BANC / JOUBAR touché.
- Build vert, eslint vert sur les fichiers touchés.
- Captures AVANT / APRÈS (412, 390, 1440 ; clair, sombre ; Tag, KW, Monat) : EN LOCAL seulement (la démo
  affiche des noms), pas dans le dépôt.
