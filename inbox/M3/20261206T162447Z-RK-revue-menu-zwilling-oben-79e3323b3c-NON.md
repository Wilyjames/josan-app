# RK — relecture du hotfix menu (W3) @79e3323b3c : **NON**

Objet : `m40w3/menu-zwilling-oben-1206` @79e3323b3c (tête inchangée au fetch), un commit sur ad752bd529. Lecture et bancs seulement, en worktrees à part. Rien n'a été commité sur la branche relue.

## Verdict
**NON**, pour une seule raison : **avec la clé AN, la barre du bas du téléphone change.** Le rapport de W3 et la fiche disent le contraire.

Tout le reste est conforme. Si M3 ou la propriétaire acceptent ce changement de la barre du bas, il suffit de corriger la fiche et le rapport et d'ajouter un banc, et ce serait GO.

## Remarques

**R1 — BLOQUANT : la barre du bas (« Schnellzugriff », `MOBBAR`) bouge sous la clé AN.**

Dans App.jsx, `MOBBAR = mobbarAnsichten(NAVS, …)` : la barre du bas est calculée à partir de `NAVS`, c'est-à-dire du menu déjà réordonné. La fonction `mobbarAnsichten` n'est pas modifiée, mais elle prend ses vues dans l'ordre du menu :
- sans mesure d'usage, ce sont les 4 premières ;
- avec mesure, les égalités se départagent par le rang dans le menu.

Mesuré avec le monde du banc de W3, profil Leitung, menu pris sur `gruppenOrdnen` (le même `NAVS` que rend l'app), barre du bas à 4 vues :

| usage | AUS | AN |
|---|---|---|
| non mesuré | start, plan, unbest, fzliste | **tagesberichte_team, mein_zwilling, tagesbericht, tagesbericht_stand** |
| mesuré (fzliste 9, plan 5) | fzliste, plan, unbest, start | fzliste, plan, **tagesberichte_team, mein_zwilling** |
| mesuré (tagesbericht 50) | tagesbericht, mein_zwilling, tagesberichte_team, tagesbericht_stand | tagesbericht, tagesberichte_team, mein_zwilling, tagesbericht_stand |

Sur le téléphone de la propriétaire, Start, Planung ou Bestätigungen peuvent donc sortir de la barre du bas au profit des entrées Tagesbericht. Ce changement n'a pas été demandé, et il n'est ni documenté ni couvert par un banc.

Deux options, à décider par M3 :
- **(a)** garder la barre du bas d'hier. `mobbarAnsichten` (src/lib/menue.js, sans toucher App.jsx) ferait alors son choix dans l'ordre d'avant le déplacement, par exemple en remettant le groupe du module avant « Mein Konto » sous la clé. Plus un banc de paires sur MOBBAR, AUS et AN.
- **(b)** l'accepter. Il faut alors l'écrire dans la fiche et dans le rapport, et le montrer dans une capture à 390 tiroir fermé.

R2 — Clé AUS = le code d'hier, à l'octet. Je l'ai vérifié par un banc jetable qui confronte le code de ad752bd529 à celui de la branche dans le même process : 108 paires, toutes identiques. Il couvre :
- 6 cartes : null, {}, base, « aus », « AN », valeur autre ;
- 3 profils : Leitung, Büro, profil sans module ;
- 3 états d'usage et le tri par usage avec ou sans ;
- pour chaque cas : `tagesberichtNav` + `gruppenOrdnen`, `mobbarAnsichten` et `tagesberichtSchalterStand`.

Le banc de paires de W3 compare la branche à elle-même (clé ôtée de la carte). Il ne compare pas au code d'hier. Ce banc-ci comble le manque.

R3 — Clé AN : le groupe est bien en tête, dans l'ordre Digitaler Zwilling, Mein digitaler Zwilling, Mein Tagesbericht, Stand, avec ou sans « Nach Nutzung ordnen ». La barre latérale et le tiroir rendent le même `NAVS`.

R4 — Diff : 5 fichiers, tous justifiés (lecteur neuf, `tagesberichtNav`, `gruppenOrdnen`, fiche, banc). Aucun intouchable n'est modifié. Aucun droit, aucune vue, aucun segment d'URL ne change, et aucun nom de personne n'apparaît.

Remarque mineure : l'`import` ajouté à `menue.js` se trouve au milieu du bloc de commentaires de `MENUE_FELD`. C'est cosmétique.

R5 — Captures (8) : AUS et AN, à 390 (tiroir) et à 1280, en clair et en sombre. Elles sont conformes à la demande. Les données sont de démo et aucun nom de personne n'y figure (« Proprietaire » est un libellé de démo).

Le tiroir est sombre dans les deux thèmes : « hell » ne se voit qu'à l'écran derrière. Aucune capture ne montre la barre du bas, d'où R1.

## Bancs (rejoués par RK)

| quoi | UTC | Berlin |
|---|---|---|
| 36 fichiers de menu : banc neuf, hotfix-nav, m2-441, tagesbericht schalter/stand/app-kopplung/mein-zwilling/zwilling-name, d5, css-cibles, audit.menues, n162, perf menu… | 425/426 | 426/426 |

- Le seul rouge UTC est le banc de temps `perf-0511/dispo-menue-zentrale-zeit`, sous charge. Rejoué seul, il est vert sur la branche comme sur ad752bd529.
- **eslint** sur les fichiers du diff : 1 erreur `no-useless-assignment` (`standDoppelt`, schalter.js), **identique sur ad752bd529**. Rien de nouveau.
- **Build D70** : les 4 VITE_SUPABASE_* sont factices, 140 assets, dist hors du dépôt. Seuls `*.supabase.co` (CSP) et `bank.supabase.co` sont présents, aucun domaine réel.

Garde-fous : aucun refus rencontré. Le banc jetable a été supprimé.
