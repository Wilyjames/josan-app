# CAPSULE — Dynamische Einsatzsteuerung 360°

> Réécrite à chaque tick. Une fenêtre neuve doit pouvoir reprendre **avec ce
> seul fichier** + `docs/PROMPT-EINSATZSTEUERUNG-360.md` (le contrat) +
> `docs/KONZEPT-EINSATZSTEUERUNG-360-2026-08-14.md` (le fond).

## CURSEUR

**E0 ✅ · E1 ✅ · E2 ✅ (`83e6bbb`) · E3 ✅ CLOSE (`e91679c`) · E4 EN COURS.**

**U4.1 ✅ (`9843f75`) · U4.2 ✅ (`f74906f`) → U4.3 est la prochaine**, puis
**ETAPE_CLOSE E4**.

**E4 = DISTANZMATRIX.** Le contrat : « without it, §11 §12 §17 print invented
numbers. » Trois unités :

- **U4.1 ✅** — `MATRIX_ART` / `GEO_PAUSE_MS` / `distanzSchluessel` /
  `distanzEintrag` / `matrixLesen` / `matrixSchreiben` / `fehlendeStrecken` /
  `darfGeoAufrufen`. Banc `u4-1` : 11 cas.
  **Le nombre inventé du contrat est identifié** : `lib/geo.js:routeKm` rend
  `hav(a,b) × 1.3` quand OSRM échoue — un vol d'oiseau majoré de 30 %, rendu
  comme un nombre ordinaire, qui sert à calculer un remboursement de
  carburant. Le repli est raisonnable ; **le défaut est qu'il ne se déclare
  pas**. D'où `LAGE` sur chaque case.
  Décisions : Baustelle×Baustelle **symétrique** (assumée, ÷2 les appels) ;
  MA×Baustelle **non** ; la clé porte les **adresses**, pas des `lat,lon`,
  sinon U4.2 ne peut pas invalider.
- **U4.2 ✅** — `distanzSchluesselTeile` / `matrixInvalidieren` /
  `adresseGeaendert` / `adresseAktualisieren`. Banc `u4-2` : 8 cas.
  Invalidation **ciblée** : seules les cases touchant l'adresse partent, et
  la file redemande exactement celles-là. **Une modification cosmétique ne
  jette rien** (on compare la clé, pas la chaîne brute) — sinon une espace en
  trop coûterait des heures à 1100 ms la case. La clé est **parsée**, pas
  cherchée en sous-chaîne (« Hauptstr. 1 » ⊂ « Hauptstr. 12 »). Une clé
  étrangère au format n'est **pas** jetée.
- **U4.3 — LA PROCHAINE.** Une case manquante est `unbekannt`, **jamais
  zéro** ; le cockpit lit **uniquement** la matrice et ne géocode **jamais**
  pendant la planification.
  La moitié « jamais zéro » est déjà tenue par `matrixLesen` (U4.1).
  **Le terrain de l'autre moitié est déjà mesuré** — sites de géocodage
  vivants trouvés :
  · [`App.jsx:3331-3341`](src/legacy/App.jsx:3331) — panneau km carburant :
    boucle sur les lignes et appelle `distanceKm` **séquentiellement dans
    l'interface**, chaque appel = 2 géocodages + 1 route, chacun derrière
    `geoPause` (1100 ms). `calc(force)` **vide `akm` et recommence tout** :
    reconstruction en bloc.
    ⚠️ Et quand OSRM échoue, `routeKm` rend `hav × 1.3` — donc le compteur
    `fail` **ne la compte pas** : l'estimation passe pour une mesure, à son
    vrai site d'appel. C'est le défaut de U4.1 observé en situation.
  · [`lib/geld.js:131`](src/lib/geld.js:131) · [`kraftstoff/km.js:17`](src/modules/kraftstoff/km.js:17)
    · [`FgVorschlaege.jsx:71`](src/modules/fahrgemeinschaft/components/FgVorschlaege.jsx:71) (`geocode` direct)
  · `naehe()` est **synchrone et sans réseau** (heuristique PLZ) — c'est le
    seul chemin du scoring, et il est déjà conforme. Ne pas le casser.

⚠️ U4.3 est G2 sous une quatrième forme (après U0.3, U2.3, U3.2). Le module
a déjà `LAGE`/`darfRanken` (U0.3) : **une case inconnue doit sortir du calcul,
pas y entrer à zéro.** Réutiliser, ne pas réinventer.

### Ce que E3 a laissé

Les quatre unités (U3.1 clé dérivée · U3.2 le fait ferme · U3.3 échéance &
escalade · U3.4 répondre ≠ résoudre) sont **posées et inertes** : rien ne les
appelle encore. Le raccordement au producteur vivant `bestaetigung` touche de
vraies personnes (I4) et n'a pas été fait.

✅ **DÉFAUT n°154 — FERMÉ (14.08), les sept.** `todo/logic.js:autoTodos`
calculait ses sept échéances depuis `now` : elles poursuivaient
l'observateur, donc `istUeberfaellig` ne pouvait **jamais** être vrai pour
une proposition non reprise — jamais en retard, donc jamais d'escalade.

⚠️ **Et ma justification était fausse.** J'avais écrit que corriger exigeait
de changer les producteurs « car les anomalies ne portent pas de date
d'événement ». Vérification faite : `lnOffen` portait déjà `dd` (un `Date`),
`dokAblauf` portait `ablaufAm`, les Anfragen `createdAt`, `rechnungOffen`
itérait les jours du bloc, et `ub.zeilen` contenait les Einsätze eux-mêmes.
**Les producteurs avaient les dates ; ils ne les transmettaient pas.**

Sonde rejouée, Schicht du 19.08 : échéance **18.08 fixe** aux trois dates
d'observation, `überfällig` faux avant / **vrai** après. Banc
`n154-frist-am-ereignis` : 7 cas. Repli **déclaré** (`fristAusEreignis:
false`) si un producteur oublie sa date — jamais silencieux.

**Prochain défaut libre : n156** (le n°156 précédent a été retiré).

## ÉTAT VÉRIFIÉ (pas supposé)

| | |
|---|---|
| Suite | **6631 tests / 391 fichiers, 0 échec** · `LINT_EXIT=0` |
| i18n | 8/8, ni trou ni doublon |
| Prod | build **`BYnYdtt1`**, `https://josan-cockpit.de` (version `8b28fdf0`) |
| Commit | `f74906f` (U4.2) · branche `v2-socle` · arbre propre |
| Défauts | **n155 libre** (n152, n153, n154 consommés) |
| Profil | `master` / Administrator — **jamais changé** |
| `P-*` | **aucun objet** créé en production |

## LES INVARIANTS QUI ONT DÉJÀ COÛTÉ CHER

- **I9 · fil unique.** Pas d'Agent, pas de Workflow, pas de sous-agent.
  La revue de sécurité se fait à la main, dans le fil.
- **I3 · jamais taper un identifiant de connexion.** Pas une fois.
- **I1 · `src/legacy/App.jsx`** n'est touché que par la surface
  *appel + rendu* jusqu'à E6.
- **I2 · tout code neuf dans `mod/`**, jamais dans `src/lib/`.
- **I6 · une chaîne allemande neuve part avec ses 5 traductions**
  (fr/en/tr/pl/ro) — et on **vérifie qu'elle n'existe pas déjà** avant
  d'insérer : un doublon a déjà été créé en préfixant à l'aveugle.
- **I8 · balayage de famille** sur chaque défaut : on grep le **motif**,
  pas le fichier.
- **g4 · lire le code de sortie À NU**, jamais à travers un tube.
  `; echo EXIT=$?` a déjà masqué une suite à 6 échecs **et** un déploiement
  en échec réseau. Rediriger vers un fichier, lire `EXIT=` dedans.

## DETTES OUVERTES — à ne jamais habiller en « fait »

1. **G11 — REJOUÉE et VERTE (15.08).** ✅ Les deux moitiés tiennent :
   **0 requête** pendant la frappe, **médiane 26 ms · pic 29 ms**, aucune
   tâche longue. Douze frappes sur deux passes, page fraîche.
   ⚠️ **n°156 est RETIRÉ** : le gel d'~1 s mesuré le 14.08 venait d'une page
   que j'avais moi-même abîmée — la mesure suivait un appel d'outil expiré à
   30 s (`requestAnimationFrame` dans un onglet masqué). J'avais contrôlé le
   *minuteur* et conclu à tort que le temps venait de l'app : la variable
   contaminée était la *page*.
   **Contrôler son instrument ne suffit pas si l'on ne contrôle pas l'objet
   mesuré.** Les commits `56c0547` et `c7b6786` portent l'affirmation fausse.
   Route du Kasten (utile) : `Wochenplan` → **clic sur le TITRE du chantier**.
2. **G11 · point de veille** : un pic à 51,1 ms sur une frappe (médiane 24,4).
3. **U1.5 — ~~partielle~~ COMPLÈTE (14.08).** La dette inscrite ici était
   **fausse** : `qualis` et `verf` sont des props de `MaProfil` lui-même, et
   `antraege` est en portée au site de rendu. J'avais déclaré une contrainte
   sans l'exécuter. Les quatre sont câblés ; Scheine, absences, jours
   déclarés et heures s'affichent. Les heures sont **lues** de
   `allEinsaetze` (source unique), `unbekannt` si absentes — jamais 0.
4. **DÉFAUT n°155 — FAIT (14.08), les 11 sites.** Les Scheine s'écrivaient
   avec l'identifiant et se lisaient par `slug(nom)`. Sur 69 Mitarbeiter :
   64 concordaient **par accident**, 5 non — dont deux vraies personnes, au
   format d'identifiant des fiches récentes.
   ⚠️ **J'avais écrit le sens de la panne à l'envers.** `unbekannt` n'arrive
   que si la fonction n'a pas d'exigence ; liste vide → **`fehlt` = −400**.
   Donc un titre **valable** devenait « fehlt » : −400 au score **et**
   disparition de la liste (`freieKandidaten` filtre `=== "ja"`).
   *Le danger n'était pas de proposer un non-qualifié — c'était d'effacer un
   qualifié, en silence.*
   Corrigé : identifiant d'abord, slug ensuite (U0.1), 11 sites. U0.1 a payé —
   l'identifiant était déjà sur la cellule de Schicht. Banc `n°155` : 5 cas,
   dont **F4 qui a trouvé une passoire que je venais de créer** (`maId: ""`
   matchait tout le monde).
5. **`kandidatScore` lit toujours l'★ inerte** — c'est le chemin que
   l'application utilise réellement.
6. **Deux implémentations du score coexistent** (`scoreBeitraege` neuve et
   inerte, `kandidatScore` vivante). Le banc `u2-1 F7` garde leur égalité sur
   7 formes d'options ; **si elles doivent diverger un jour, ce sera une
   décision, pas un accident.**
7. **Droit de lecture** : le jour où `scoreBeitraege`/`notenBeitrag` seront
   branchées à un écran, elles exposeront la note d'une personne poste par
   poste. Le droit d'accès se pose **en même temps** que l'affichage, pas
   après. Condition d'entrée de l'unité qui les branchera.

## CE QUE E2 A LAISSÉ, ET CE QUE ÇA VEUT DIRE

Les quatre fonctions de E2 (`scoreBeitraege`, `notenBeitrag`,
`zuverlaessigkeitsDimension`, `bascheVergleich`) ne sont **appelées par
personne** hors module et bancs — mesuré, pas supposé. D'où le hash de build
inchangé quatre fois de suite. E2 est **posée et mesurée, pas appliquée**.

La mesure décisive de U2.4, sur les données réelles : **69 Mitarbeiter,
0 ★ ancienne renseignée (0 %), 3 événements de notation (4,3 %)**.
`GEWICHT.note = 8` multiplie zéro pour tout le monde. La divergence D1 vaut
donc **0** — et la raison n'est pas la concordance : **aucune des deux notes
ne pilote quoi que ce soit**. La bascule est sans risque aujourd'hui ; le
blocage est une question de **données, pas de code**.

## MÉTHODE — ce que le navigateur a appris

- **Un banc n'est pas un navigateur.** `PASS-JOUE` seulement si c'est prouvé
  à l'écran ; `PASS-MESURE` sinon, et écrit comme tel.
- **Le hash de build est un INSTRUMENT DE MESURE.** Tant qu'une unité est
  posée sans être branchée, le hash doit rester **identique**. S'il bouge,
  c'est que du code non appelé a été retenu — et il faut savoir pourquoi.
  C'est le hash qui a prouvé que les quatre fonctions de E2 étaient inertes.
  Piège déjà rencontré : **un `Object.values()` (ou tout appel) AU NIVEAU DU
  MODULE** ne se prouve pas sans effet de bord — le bundler le garde et
  emporte ses dépendances. Mettre l'appel *dans* la fonction.
  Corollaire : **c'est le hash qui prouve, pas un `grep` dans le bundle** —
  un mot allemand y est souvent déjà, venu d'un autre module.
- **Un résumé d'échec n'est pas un code de sortie.** Deux gates ont été
  annoncés « failed exit 1 » alors que `VITEST_EXIT=0` et `LINT_EXIT=0` :
  c'était `grep -c` qui sortait en 1 pour avoir trouvé **zéro** erreur.
  Lire les codes à nu, ligne par ligne.
  **Et supprimer la cause, pas s'y habituer** : ne jamais terminer une
  commande de gate par un `grep` nu — `grep … || true`. Le danger n'est pas
  la fausse alerte, c'est de s'y accoutumer et de laisser passer une vraie.
- **Après déploiement, naviguer avec un paramètre NEUF** (`?cb=X&v=N`).
  `location.reload()` sert l'ancien chunk depuis le service worker.
- **Ne pas faire `import('/src/...')` dans la page** : ça crée une 2ᵉ
  instance. Sonder avant d'écrire, sinon le vrai KV encaisse.
- **`shots/` reste vide** — non pas parce que le volet est masqué (il
  répond), mais parce que l'outil rend l'image *dans la conversation, pas sur
  le disque*. La preuve écran est consignée en **extraits de texte**.
- **Route vers l'Einsatzplanung** : `Profil wählen` → 👑Administrator →
  ☰ → `Wochenplan` → `✎ Bearbeiten`. La vue Mitarbeiter s'ouvre en cliquant
  le **nom d'une personne** sur une carte. Attention : le `×` des cartes
  **supprime** — ne jamais cliquer à l'aveugle dans la grille.

## LES TROIS FAMILLES DE DÉFAUTS DÉJÀ RENCONTRÉES

1. **La règle recopiée** (n≈75, U0.2) — quatre copies divergentes d'une même
   règle. Fermée par **une seule porte**, `darfEingeplantWerden`.
2. **L'identifiant écrit à contretemps** (n152) — il était écrit quand il ne
   servait à rien et jamais quand il fallait. Fermé par une liste qui
   distingue les homonymes **et seulement eux**.
3. **Le déclencheur manquant** (n153) — la règle est juste, calculée, lue…
   et rien ne l'appelle quand le fait arrive. Le tiroir vivait dans un
   panneau replié.

À quoi s'ajoute, découverte à la clôture E2 :

4. **Le commentaire qui ment.** Un commentaire au présent décrivant du code
   supprimé (`planbarGrund`/`absenzGrund`, morts depuis U0.2). Se grep comme
   du code, se croit comme du code.
