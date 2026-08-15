# CAPSULE — Dynamische Einsatzsteuerung 360°

> Réécrite à chaque tick. Une fenêtre neuve doit pouvoir reprendre **avec ce
> seul fichier** + `docs/PROMPT-EINSATZSTEUERUNG-360.md` (le contrat) +
> `docs/KONZEPT-EINSATZSTEUERUNG-360-2026-08-14.md` (le fond).

## CURSEUR

**E0…E5 ✅ · E6 ✅ CLOSE → ENTRER DANS E7.** ⚠️ **I1 est LEVÉE.**

**E7 = STRATÉGIES ET BARÈME.** Quatre unités :

- **U7.1** — `Ausgewogen` · `Günstig` · `Wenigste Änderungen` ·
  `Benutzerdefiniert`. **UN seul moteur, plusieurs jeux de poids** —
  `GEWICHT` et `SCHEIN_GEWICHT` existent déjà (`lib/planungsAssistent.js`) :
  les paramétrer, ne pas les dupliquer.
- **U7.2** — chaque proposition acceptée enregistre **l'ID du barème
  utilisé**. Un changement de barème ne s'applique **qu'aux futures**
  propositions. *(Même doctrine que la note qui ne réécrit pas le passé,
  U2.2.)*
- **U7.3** — séparer techniquement les **préférences** du GF des
  **interdictions obligatoires**. ⚠️ **Le GF ne doit jamais pouvoir
  transformer un blocage légal en préférence.** `darfEingeplantWerden` (U0.2)
  est la frontière : ce qui passe par elle n'est pas négociable.
- **U7.4** — le barème actif est **affiché** dans le cockpit ; tout
  changement est annoncé, daté, attribué. **Le classement ne change jamais
  silencieusement.**

### Ce que E6 a laissé

Les cinq unités sont posées ; **U6.5 est la seule branchée** — `setP` appelle
désormais `zellenEntscheidung`. U6.1–U6.4 attendent l'écran de simulation.

⚠️ **La garantie de U6.3 s'arrête à la frontière de l'unité** : l'appelant
qui *appliquera* un plan aura les moyens de notifier. C'est son métier — mais
c'est là que la vigilance se reporte.

## ÉTAT VÉRIFIÉ (pas supposé)

| | |
|---|---|
| Suite | **6707 tests / 400 fichiers, 0 échec** · `LINT_EXIT=0` |
| i18n | 8/8, ni trou ni doublon |
| Prod | build **`BEvllJx6`**, `https://josan-cockpit.de` |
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
