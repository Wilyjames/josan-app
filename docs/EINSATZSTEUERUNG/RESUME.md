# CAPSULE — Dynamische Einsatzsteuerung 360°

> Réécrite à chaque tick. Une fenêtre neuve doit pouvoir reprendre **avec ce
> seul fichier** + `docs/PROMPT-EINSATZSTEUERUNG-360.md` (le contrat) +
> `docs/KONZEPT-EINSATZSTEUERUNG-360-2026-08-14.md` (le fond).

## CURSEUR

**E0 ✅ · E1 ✅ · E2 ✅ (close, `83e6bbb`) · E3 EN COURS.**

**U3.1 ✅** (`e6a46d9`) · **U3.2 ✅** (`e50c712`) · **U3.3 ✅**
→ **U3.4 est la prochaine** : l'Abteilung répond **dans** le cas ;
la réponse ne le ferme pas (c'est U3.2 qui ferme).

⚠️ **DÉFAUT n°154 — ouvert, partiellement traité.** `todo/logic.js:autoTodos`
calcule ses **sept** échéances depuis `now`. Sonde exécutée, Schicht du 19.08 :
radar le 30.09 → échéance 01.10, `überfällig: false`. L'échéance poursuit
l'observateur ; et comme une proposition non reprise n'est persistée nulle
part, elle est re-dérivée avec une échéance neuve à chaque rendu. **Elle ne
peut jamais être en retard, donc jamais escalader.** Le mécanisme a l'air de
marcher — c'est ça le piège.
→ **Chantier nommé** : faire porter à chacune des sept anomalies sa date
d'événement (les producteurs sont dans `App.jsx` et ailleurs), puis brancher
`fristAusSchicht`. **Tant que ce n'est pas fait, les sept propositions de
`autoTodos` restent inescaladables.** U3.3 n'a corrigé que le chemin des
Aufgaben issues d'un Fall.
**Prochain défaut libre : n155.**

⚠️ Leçon de U3.2 à ne pas réapprendre : **ne jamais garder une règle par un
`grep` sur le code source.** Le mien est tombé sur ma propre chaîne « nicht
angeklickt » — le texte qui *énonce* la doctrine. Un grep confond ce qui est
dit avec ce qui est fait. Garder par le comportement (déterminisme, absence
de mutation, point fixe), et faire des motifs des **codes** rendus par `tt`,
jamais des phrases allemandes dans la logique (sinon I6 saute).

E3 = **FALL + AUFGABEN**. ⚠️ Le contrat dit `state:planungsfaelle` « exists
and is empty » — c'est **inexact** : le store a déjà un producteur vivant,
`bestaetigung/repository.js:437` (cas d'absence, `id: uid()` aléatoire,
anti-doublon ad-hoc par `quelle`). Vérifié, pas supposé.

- **U3.1 ✅** — `fallSchluessel` / `fallAnlegen` / `fallEinordnen` /
  `schluesselKonflikt` / `FALL_ART` / `FALL_STATUS` / `istFallStatus`,
  dans `mod/einsatzsteuerung/logic.js`. Banc `u3-1` : 12 cas verts.
  **`id` EST la clé** ; dix ouvertures d'écran → un cas ; rouvrir fusionne
  les `betroffene` sans écraser statut/reprise/réponse.
  Décision à connaître : la normalisation est **volontairement minimale**,
  parce qu'une clé dérivée d'un texte libre peut **fusionner** deux
  chantiers — et *fusionner est pire que dupliquer*. D'où
  `schluesselKonflikt`, qui rend la fusion visible.
  **Non raccordé** au producteur existant : le faire touche de vraies
  personnes (I4) et relève de U3.2/U3.4.
- **U3.2 ✅** — `FAKT` / `fallFakt` / `faelleAbgleichen` / `gegenstandslos` /
  `jugeableArten` / `FALL_GRUND` / `fallGrundText`. Banc `u3-2` : 12 cas.
  Doctrine héritée de `lib/aktionen.js` (la cloche), pas réinventée.
  **`geloest` ≠ `hinfaellig`** : résolu vs devenu sans objet — les confondre
  dirait à un service « vous avez réglé ça » alors que la Schicht a sauté.
  **TOUS ou personne** : 3 logés sur 4 ne ferme rien. **Réversible**, pas à
  cliquet ; seul `uebernommen` survit tant que le fait tient.
  ⚠️ **Trou NOMMÉ, volontaire** : pas de vérificateur pour `abwesenheit` —
  producteur vivant, vraies personnes (I4), fait non lisible d'ici. Ces cas
  ne se ferment **jamais** tout seuls. F8 le fige.
- **U3.3** — les Aufgaben sont **proposées** (motif `autoTodos`), reprises par
  un propriétaire nommé. Échéance calculée depuis la **date de la Schicht**,
  jamais depuis aujourd'hui. La proposition meurt quand sa cause meurt. Une
  proposition non reprise **escalade** après N jours — elle ne meurt jamais
  en silence.
- **U3.4** — l'Abteilung répond **dans** le cas. La réponse ne le ferme pas
  (c'est U3.2 qui ferme).

## ÉTAT VÉRIFIÉ (pas supposé)

| | |
|---|---|
| Suite | **6535 tests / 382 fichiers, 0 échec** · `LINT_EXIT=0` |
| i18n | 8/8, ni trou ni doublon |
| Prod | build **`JnbjELS-`**, `https://josan-cockpit.de` |
| Commit | `83e6bbb` · branche `v2-socle` · arbre propre |
| Défauts | **n154 libre** (n152, n153 consommés) |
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

1. **G11 non rejouée à la clôture E2.** Le champ de saisie du Kasten n'a pas
   été atteint. Ce qui est vrai : E2 ne touche aucun chemin de rendu et le
   build est identique à celui mesuré (médiane 24,4 ms, delta réseau 0).
   **Ce n'est pas un PASS.**
2. **G11 · point de veille** : un pic à 51,1 ms sur une frappe (médiane 24,4).
3. **U1.5 partielle** : `qualis` et `antraege` ne sont pas chargés dans l'app
   Mitarbeiter (écran : « Noch keine Nachweise hinterlegt »). `meineAngaben`
   n'y signale donc que l'adresse manquante. Changement d'accès aux données,
   hors I1.
4. **Chantier nommé** : re-clé de `qualis` et `arbzg` par identifiant au lieu
   du nom (touche `planungsAssistent`, `App.jsx`, 4 bancs).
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
- **Un résumé d'échec n'est pas un code de sortie.** Un gate a été annoncé
  « failed exit 1 » alors que `VITEST_EXIT=0` et `LINT_EXIT=0` : c'était
  `grep -c` qui sortait en 1 pour avoir trouvé **zéro** erreur. Lire les
  codes à nu, ligne par ligne.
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
