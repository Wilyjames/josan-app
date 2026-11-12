# REVUE 26 — domaine « suche » (src/modules/ma-suche + src/modules/suche) — 11.11.2026

Branche : `a/rev-suche-1111`. Audit fusionné et jugé : `a/mod-suche-1111` @ 910f6cfeaa (aucun commit plus récent au dernier fetch).
Aucun banc rouge connu ; aucune faute connue restante dans le périmètre. Pas de migration, pas d'interrupteur.

## (a) Corrections de la revue

| id | gravité | fichier:ligne | entrée → obtenu → attendu | hash |
|---|---|---|---|---|
| R1 | moyenne | src/modules/suche/SucheKopf.jsx:25 | 2ᵉ cible pendant que la 1ʳᵉ se cherche → l'ancienne poursuite continue (peut marquer l'ancienne ligne) et sa minuterie survit au démontage → l'ancienne s'arrête, rien ne court après démontage | bfd7e2a6a6 |
| R2 | mineure (a11y) | src/modules/ma-suche/MaC2Suche.jsx:37 | aucun résultat → `aria-controls="mas-liste"` vers une liste absente → posé seulement quand la liste existe | ff3aa01903 |
| R3 | mineure | src/modules/ma-suche/MaC2Suche.jsx:67 | Échap déjà pris par une question au-dessus → la feuille se ferme aussi → elle reste (même règle que MaSearch, rev-components 4) | ff3aa01903 |
| R5 | mineure (téléphone/clavier) | src/modules/ma-suche/MaC2Suche.jsx:77 (+ auswahl.js `zeigen`) | ↑/↓ dans 40 résultats → l'option active sort de l'écran → elle reste visible (`scrollIntoView({block:"nearest"})`, comme ModulSuche.jsx:63-67) ; point K2 laissé par l'audit | f9be0a9544 |

Bancs neufs : src/modules/suche/__tests__/rev-suche-1111.test.jsx, src/modules/ma-suche/__tests__/rev-suche-1111.test.jsx (comportement ; 5 rouges avant, verts après).
Banc existant `ma-c2-suche.test.jsx` ④ réécrit aussi strict (texte du geste Échap = celui de MaSearch désormais).

## (b) Verdict sur les commits de l'audit

- a267237041 (↓ avant résultats) : BON.
- 4cd95b7e64 (« Wird geladen … ») : BON (`useMaterial().laedt` existe, hooks.js:38).
- 8546e2033e (aria-controls) : CORRIGÉ ff3aa01903 (lien vers une liste absente quand vide).
- eaaf8e1b49 (FilterSuche « × » / Échap) : BON.
- 910f6cfeaa (marque de la cible) : BON.
Rien hors périmètre, aucun droit touché, fichiers à invariant intacts.

## (c) Hors périmètre

- P010-5 (titre « urlaub » au lieu de « Urlaubsantrag », src/components/MaSearch.jsx:77) : déjà CORRIGÉE par la fenêtre propriétaire, rev-components f5293b0f01 ; non dupliquée ici (collision). La feuille de production (MaC2Suche) appelle la même `maSuchTreffer` et en profite.
- P082-3 REFUSÉE hors périmètre : propriétaire = fenêtre « lib » (src/lib/globalSuche.js). Faute vérifiée l.209-214 : les Anträge d'autrui sont ajoutés pour tout profil, le verrou ne fait que griser. Correction à livrer par lib DERRIÈRE UN INTERRUPTEUR AUS, l.209 :
  `for (const a of (allow.includes("antr") || !<interrupteur AN> ? antraege : [])) {` ;
  banc src/__tests__/parcours-082-1111/suche-zeigt-fremde-antraege.rouge.test.js à reprendre sans `.rouge`, vert avec l'interrupteur AN. POUR LE PROPRIÉTAIRE (cache une ligne visible aujourd'hui).
- À surveiller au train : rev-components réécrit aussi `ma-c2-suche.test.jsx` ② (lignes différentes de ④).

## (d) Bancs (`--maxWorkers=4`)

- src/modules/suche + src/modules/ma-suche + bancs lisant ces fichiers / MaSearch : 17 fichiers, 163 tests, code 0.
- src/__tests__/design.* et bancs a11y : 12 fichiers, 102 tests, verts.
- `npx eslint src/modules/suche src/modules/ma-suche` : 0.
- `git diff --numstat` App.jsx / styles.js / roles.js : vide.

## (f) Décisions

Aucune dans le périmètre. Hors périmètre : P082-3 pour le propriétaire (bascule de l'interrupteur côté lib).
